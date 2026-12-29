// Shutdown Timer v2 - frontend logic
// Sections: state, helpers, preview, timer engine, actions, event wiring

const { invoke } = window.__TAURI__.core;
const { listen, emit } = window.__TAURI__.event;

const $ = (id) => document.getElementById(id);
const CIRCUMFERENCE = 2 * Math.PI * 96;
const MODE_LABELS = {
  shutdown: "Shutdown",
  restart: "Restart",
  sleep: "Sleep",
  hibernate: "Hibernate",
  lock: "Lock",
};

let currentMode = "shutdown";
let scheduleType = "countdown"; // "countdown" | "atTime"
let state = "idle"; // "idle" | "running" | "paused"
let totalSeconds = 30 * 60;
let deadlineMs = null;
let pausedRemainingMs = null;
let tickTimer = null;
let warned = false;

function formatHMS(totalSec) {
  totalSec = Math.max(0, Math.ceil(totalSec));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

function formatClock(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function setRing(fraction) {
  const f = Math.min(1, Math.max(0, fraction));
  const progress = $("ringProgress");
  progress.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - f));
  // Hide the round line cap dot while the ring is still empty.
  progress.style.opacity = f === 0 ? "0" : "1";
}

// Send the current countdown to the floating mini timer window.
function emitMiniState() {
  let countdownText = $("countdown").textContent;
  let progress = 0;
  let urgent = false;

  if (state === "running" && deadlineMs) {
    const remainingSec = Math.max(0, (deadlineMs - Date.now()) / 1000);
    progress = Math.min(1, Math.max(0, 1 - remainingSec / totalSeconds));
    urgent = remainingSec <= 60;
  }

  emit("timer-state", {
    status: $("status").textContent,
    countdown: countdownText,
    progress,
    urgent,
    paused: state === "paused",
  });
}

function selectedMinutes() {
  const value = parseInt($("minutesInput").value, 10);
  return Number.isFinite(value) ? Math.min(10080, Math.max(1, value)) : 30;
}

// Returns { seconds, target: Date, dayLabel } for the "At time" picker.
function atTimePlan() {
  const [hh, mm] = ($("timeInput").value || "23:30").split(":").map(Number);
  const now = new Date();
  const target = new Date(now);
  target.setHours(hh || 0, mm || 0, 0, 0);
  let dayLabel = "today";
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
    dayLabel = "tomorrow";
  }
  return {
    seconds: Math.max(1, Math.round((target.getTime() - now.getTime()) / 1000)),
    target,
    dayLabel,
  };
}

function refreshIdlePreview() {
  if (state !== "idle") return;
  if (scheduleType === "countdown") {
    totalSeconds = selectedMinutes() * 60;
    $("countdown").textContent = formatHMS(totalSeconds);
    $("targetText").textContent = "";
  } else {
    const plan = atTimePlan();
    totalSeconds = plan.seconds;
    $("countdown").textContent = formatHMS(plan.seconds);
    $("atTimeHint").textContent =
      `${MODE_LABELS[currentMode]} ${plan.dayLabel} at ${formatClock(plan.target)} · in ${formatHMS(plan.seconds)}`;
    $("targetText").textContent = "";
  }
  setRing(0);
  $("status").textContent = "Choose a time and press Start";
}

function setControls() {
  const running = state === "running";
  const paused = state === "paused";
  $("startBtn").disabled = running || paused;
  $("pauseBtn").disabled = !(running || paused);
  $("pauseBtn").textContent = paused ? "Resume" : "Pause";
  $("addBtn").disabled = !running;
  $("cancelBtn").disabled = !(running || paused);
  document.querySelectorAll(".mode, .preset, .schedule-tab").forEach((el) => {
    el.disabled = running || paused;
    el.style.opacity = running || paused ? ".55" : "";
  });
  $("minutesSlider").disabled = running || paused;
  $("minutesInput").disabled = running || paused;
  $("timeInput").disabled = running || paused;
}

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  } catch (_) { /* sound is optional */ }
}

function tick() {
  if (state !== "running" || !deadlineMs) return;
  const remainingMs = deadlineMs - Date.now();
  const remainingSec = remainingMs / 1000;
  $("countdown").textContent = formatHMS(remainingSec);
  setRing(1 - remainingSec / totalSeconds);

  if (remainingSec <= 60 && remainingSec > 0) {
    $("ringWrap").classList.add("urgent");
    $("warning").hidden = false;
    if (!warned) { warned = true; beep(); }
  }

  emitMiniState();

  if (remainingMs <= 0) {
    stopTicking();
    state = "idle";
    $("status").textContent = `${MODE_LABELS[currentMode]} now…`;
    $("warning").hidden = true;
    setControls();
  }
}

function startTicking() {
  stopTicking();
  tick();
  tickTimer = setInterval(tick, 250);
}

function stopTicking() {
  if (tickTimer) clearInterval(tickTimer);
  tickTimer = null;
}

async function schedule(seconds) {
  await invoke("schedule_action", { mode: currentMode, seconds });
  totalSeconds = seconds;
  deadlineMs = Date.now() + seconds * 1000;
  warned = seconds <= 60;
  state = "running";
  const target = new Date(deadlineMs);
  $("status").textContent = `${MODE_LABELS[currentMode]} scheduled`;
  $("targetText").textContent = `at ${formatClock(target)}`;
  $("readyText").innerHTML = '<span class="dot"></span> Timer running';
  setControls();
  startTicking();
}

async function start() {
  try {
    const seconds = scheduleType === "countdown"
      ? selectedMinutes() * 60
      : atTimePlan().seconds;
    await schedule(seconds);
  } catch (err) {
    $("status").textContent = `Error: ${err}`;
  }
}

async function cancel() {
  try { await invoke("cancel_action"); } catch (_) { /* already idle */ }
  stopTicking();
  state = "idle";
  deadlineMs = null;
  pausedRemainingMs = null;
  $("warning").hidden = true;
  $("ringWrap").classList.remove("urgent");
  $("readyText").innerHTML = '<span class="dot"></span> Ready';
  setControls();
  refreshIdlePreview();
  $("status").textContent = "Cancelled";
  emitMiniState();
}

async function pauseOrResume() {
  try {
    if (state === "running") {
      pausedRemainingMs = Math.max(1000, deadlineMs - Date.now());
      await invoke("cancel_action");
      stopTicking();
      state = "paused";
      $("status").textContent = "Paused";
      $("warning").hidden = true;
      $("ringWrap").classList.remove("urgent");
      setControls();
      emitMiniState();
    } else if (state === "paused") {
      const seconds = Math.ceil(pausedRemainingMs / 1000);
      pausedRemainingMs = null;
      await schedule(seconds);
    }
  } catch (err) {
    $("status").textContent = `Error: ${err}`;
  }
}

async function addMinutes(minutes) {
  if (state !== "running") return;
  try {
    const remaining = Math.max(1, Math.ceil((deadlineMs - Date.now()) / 1000));
    await schedule(remaining + minutes * 60);
    $("warning").hidden = true;
    $("ringWrap").classList.remove("urgent");
  } catch (err) {
    $("status").textContent = `Error: ${err}`;
  }
}

// --- Mode tabs ---
document.querySelectorAll(".mode").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentMode = btn.dataset.mode;
    refreshIdlePreview();
  });
});

// --- Schedule type tabs ---
function setScheduleType(type) {
  scheduleType = type;
  $("countdownTab").classList.toggle("active", type === "countdown");
  $("atTimeTab").classList.toggle("active", type === "atTime");
  $("countdownPanel").hidden = type !== "countdown";
  $("atTimePanel").hidden = type !== "atTime";
  refreshIdlePreview();
}
$("countdownTab").addEventListener("click", () => setScheduleType("countdown"));
$("atTimeTab").addEventListener("click", () => setScheduleType("atTime"));

// --- Countdown inputs ---
document.querySelectorAll(".preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".preset").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    $("minutesInput").value = btn.dataset.minutes;
    $("minutesSlider").value = Math.min(480, Number(btn.dataset.minutes));
    refreshIdlePreview();
  });
});
$("minutesSlider").addEventListener("input", (e) => {
  $("minutesInput").value = e.target.value;
  document.querySelectorAll(".preset").forEach((b) =>
    b.classList.toggle("active", b.dataset.minutes === e.target.value));
  refreshIdlePreview();
});
$("minutesInput").addEventListener("input", () => {
  $("minutesSlider").value = Math.min(480, selectedMinutes());
  refreshIdlePreview();
});
$("timeInput").addEventListener("input", refreshIdlePreview);

// --- Actions ---
$("startBtn").addEventListener("click", start);
$("cancelBtn").addEventListener("click", cancel);
$("pauseBtn").addEventListener("click", pauseOrResume);
$("addBtn").addEventListener("click", () => addMinutes(10));
$("snoozeBtn").addEventListener("click", () => addMinutes(10));

// Keep the "At time" preview fresh while idle.
setInterval(() => { if (scheduleType === "atTime") refreshIdlePreview(); }, 1000);

// --- Mini window and tray wiring ---
$("miniBtn").addEventListener("click", async () => {
  try {
    await invoke("show_mini");
    emitMiniState();
  } catch (err) {
    $("status").textContent = `Error: ${err}`;
  }
});

// Buttons pressed inside the mini window.
listen("mini-action", (event) => {
  if (event.payload === "pause") pauseOrResume();
  if (event.payload === "add") addMinutes(10);
  if (event.payload === "cancel") cancel();
});

// "Cancel timer" chosen from the system tray menu.
listen("tray-cancel", () => {
  if (state !== "idle") cancel();
});

setControls();
refreshIdlePreview();
emitMiniState();
