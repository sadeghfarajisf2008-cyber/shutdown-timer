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

// Days selected for weekly repeat, as JS weekday numbers (0 = Sunday).
function selectedDays() {
  return [...document.querySelectorAll("#dayChips button.active")]
    .map((btn) => Number(btn.dataset.day));
}

// Returns { seconds, target: Date, dayLabel } for the "At time" picker.
// With weekly repeat on, it finds the next selected weekday at that time.
function atTimePlan() {
  const [hh, mm] = ($("timeInput").value || "23:30").split(":").map(Number);
  const now = new Date();
  const weekly = $("weeklyToggle").checked;
  const days = selectedDays();

  for (let offset = 0; offset <= 7; offset++) {
    const target = new Date(now);
    target.setDate(target.getDate() + offset);
    target.setHours(hh || 0, mm || 0, 0, 0);

    if (target.getTime() <= now.getTime()) continue;
    if (weekly && days.length > 0 && !days.includes(target.getDay())) continue;

    const dayLabel =
      offset === 0 ? "today" :
      offset === 1 ? "tomorrow" :
      target.toLocaleDateString([], { weekday: "long" });

    return {
      seconds: Math.max(1, Math.round((target.getTime() - now.getTime()) / 1000)),
      target,
      dayLabel,
    };
  }

  // Fallback: tomorrow at the chosen time.
  const target = new Date(now);
  target.setDate(target.getDate() + 1);
  target.setHours(hh || 0, mm || 0, 0, 0);
  return {
    seconds: Math.max(1, Math.round((target.getTime() - now.getTime()) / 1000)),
    target,
    dayLabel: "tomorrow",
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
setInterval(() => {
  if (scheduleType === "atTime" && state === "idle") {
    refreshIdlePreview();
    emitMiniState();
  }
}, 1000);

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

// --- Automation: idle detection and battery rule ---
let automationArmed = false;
let automationTriggered = false;

function automationEnabled() {
  return $("idleToggle").checked || $("batteryToggle").checked;
}

function setAutoStatus(text) {
  $("autoStatus").textContent = text;
}

async function checkAutomation() {
  if (!automationEnabled()) {
    setAutoStatus("Automation is off.");
    return;
  }

  let status;
  try {
    status = await invoke("system_status");
  } catch (err) {
    setAutoStatus(`Automation error: ${err}`);
    return;
  }

  const idleLimit = Math.max(1, Number($("idleMinutes").value) || 30) * 60;
  const batteryLimit = Math.min(100, Math.max(1, Number($("batteryPercent").value) || 15));

  const idleHit = $("idleToggle").checked && status.idle_seconds >= idleLimit;
  const batteryHit =
    $("batteryToggle").checked &&
    status.battery_percent !== null &&
    status.battery_percent <= batteryLimit &&
    !status.ac_connected;

  const batteryText = status.battery_percent === null
    ? "no battery"
    : `battery ${status.battery_percent}%${status.ac_connected ? " (charging)" : ""}`;
  setAutoStatus(
    `Watching: idle ${Math.floor(status.idle_seconds / 60)} min · ${batteryText}.`
  );

  if ((idleHit || batteryHit) && state === "idle" && !automationTriggered) {
    automationTriggered = true;
    const reason = idleHit ? "Idle limit reached" : "Battery limit reached";
    setAutoStatus(`${reason}. ${MODE_LABELS[currentMode]} in 60 seconds.`);
    try {
      await schedule(60);
    } catch (err) {
      setAutoStatus(`Automation error: ${err}`);
    }
  }

  // Re-arm once the condition clears, so it can trigger again later.
  if (!idleHit && !batteryHit) {
    automationTriggered = false;
  }
}

function refreshAutomation() {
  automationArmed = automationEnabled();
  if (automationArmed) {
    checkAutomation();
  } else {
    setAutoStatus("Automation is off.");
  }
  refreshIdlePreview();
}

$("weeklyToggle").addEventListener("change", refreshIdlePreview);
$("idleToggle").addEventListener("change", refreshAutomation);
$("batteryToggle").addEventListener("change", refreshAutomation);
$("idleMinutes").addEventListener("input", refreshAutomation);
$("batteryPercent").addEventListener("input", refreshAutomation);

document.querySelectorAll("#dayChips button").forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.classList.toggle("active");
    refreshIdlePreview();
  });
});

// Poll Windows idle time and battery every 5 seconds while armed.
setInterval(() => {
  if (automationArmed) checkAutomation();
}, 5000);

// --- Analog clock picker (Google Clock style) ---
let clockMode = "hour"; // "hour" | "minute"
let clockHour12 = 11;
let clockMinuteValue = 30;
let clockPeriod = "PM";
let clockDragging = false;

function syncClockToInput() {
  let hour24 = clockHour12 % 12;
  if (clockPeriod === "PM") hour24 += 12;
  $("timeInput").value =
    `${String(hour24).padStart(2, "0")}:${String(clockMinuteValue).padStart(2, "0")}`;
}

function syncClockFromInput() {
  const [hh, mm] = ($("timeInput").value || "23:30").split(":").map(Number);
  clockPeriod = hh >= 12 ? "PM" : "AM";
  clockHour12 = hh % 12 === 0 ? 12 : hh % 12;
  clockMinuteValue = mm || 0;
  renderClock();
}

function renderClock() {
  $("clockHour").textContent = String(clockHour12);
  $("clockMinute").textContent = String(clockMinuteValue).padStart(2, "0");
  $("clockHour").classList.toggle("active", clockMode === "hour");
  $("clockMinute").classList.toggle("active", clockMode === "minute");
  $("amBtn").classList.toggle("active", clockPeriod === "AM");
  $("pmBtn").classList.toggle("active", clockPeriod === "PM");

  const dial = $("clockDial");
  dial.querySelectorAll(".clock-number").forEach((el) => el.remove());

  const values = clockMode === "hour"
    ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  const selected = clockMode === "hour" ? clockHour12 : clockMinuteValue;
  const radius = 88;
  const center = 116;

  values.forEach((value, index) => {
    const angle = (index * 30 - 90) * Math.PI / 180;
    const el = document.createElement("div");
    el.className = "clock-number" + (value === selected ? " selected" : "");
    el.textContent = clockMode === "minute" ? String(value).padStart(2, "0") : String(value);
    el.style.left = `${center + radius * Math.cos(angle)}px`;
    el.style.top = `${center + radius * Math.sin(angle)}px`;
    dial.appendChild(el);
  });

  const handAngle = clockMode === "hour"
    ? (clockHour12 % 12) * 30
    : clockMinuteValue * 6;
  $("clockHand").style.transform = `rotate(${handAngle}deg)`;

  const knobAngle = (handAngle - 90) * Math.PI / 180;
  $("clockKnob").style.left = `${center + radius * Math.cos(knobAngle)}px`;
  $("clockKnob").style.top = `${center + radius * Math.sin(knobAngle)}px`;

  syncClockToInput();
  refreshIdlePreview();
}

function setClockFromPointer(event) {
  if (state !== "idle") return;
  const rect = $("clockDial").getBoundingClientRect();
  const x = event.clientX - rect.left - rect.width / 2;
  const y = event.clientY - rect.top - rect.height / 2;
  let angle = Math.atan2(y, x) * 180 / Math.PI + 90;
  if (angle < 0) angle += 360;

  if (clockMode === "hour") {
    const hour = Math.round(angle / 30) % 12;
    clockHour12 = hour === 0 ? 12 : hour;
  } else {
    clockMinuteValue = Math.round(angle / 6) % 60;
  }
  renderClock();
  saveSettings();
}

$("clockDial").addEventListener("pointerdown", (event) => {
  clockDragging = true;
  $("clockDial").setPointerCapture(event.pointerId);
  setClockFromPointer(event);
});
$("clockDial").addEventListener("pointermove", (event) => {
  if (clockDragging) setClockFromPointer(event);
});
$("clockDial").addEventListener("pointerup", () => {
  clockDragging = false;
  // After choosing the hour, move on to minutes like Google Clock.
  if (clockMode === "hour") {
    clockMode = "minute";
    renderClock();
  }
});

$("clockHour").addEventListener("click", () => {
  clockMode = "hour";
  renderClock();
});
$("clockMinute").addEventListener("click", () => {
  clockMode = "minute";
  renderClock();
});
$("amBtn").addEventListener("click", () => {
  clockPeriod = "AM";
  renderClock();
  saveSettings();
});
$("pmBtn").addEventListener("click", () => {
  clockPeriod = "PM";
  renderClock();
  saveSettings();
});

// --- Language (English / Persian), theme, and saved settings ---
const I18N = {
  en: {
    shutdown: "Shutdown", restart: "Restart", sleep: "Sleep",
    hibernate: "Hibernate", lock: "Lock",
    countdown: "Countdown", atTime: "At time", actionTime: "Action time",
    automation: "Automation", weekly: "Weekly repeat",
    idle: "Idle detection", battery: "Battery rule",
    autostart: "Start with Windows",
    autostartHint: "Launch quietly in the tray when you sign in. Hotkey: Ctrl+Shift+S",
    ready: "Ready", running: "Timer running",
    choose: "Choose a time and press Start",
    start: "⏻ Start", pause: "Pause", resume: "Resume", cancel: "Cancel",
    cancelled: "Cancelled", paused: "Paused", scheduled: "scheduled",
  },
  fa: {
    shutdown: "خاموشی", restart: "ری‌استارت", sleep: "خواب",
    hibernate: "هایبرنیت", lock: "قفل",
    countdown: "شمارش معکوس", atTime: "ساعت دقیق", actionTime: "ساعت اجرا",
    automation: "اتوماسیون", weekly: "تکرار هفتگی",
    idle: "تشخیص بی‌کاری", battery: "قانون باتری",
    autostart: "شروع با ویندوز",
    autostartHint: "هنگام ورود به ویندوز بی‌صدا در Tray اجرا شود. میانبر: Ctrl+Shift+S",
    ready: "آماده", running: "تایمر در حال اجراست",
    choose: "زمان را انتخاب کن و شروع را بزن",
    start: "⏻ شروع", pause: "توقف", resume: "ادامه", cancel: "لغو",
    cancelled: "لغو شد", paused: "متوقف شد", scheduled: "زمان‌بندی شد",
  },
};

let language = localStorage.getItem("language") || "en";
let theme = localStorage.getItem("theme") || "dark";

function t(key) {
  return I18N[language][key] || I18N.en[key] || key;
}

function applyLanguage() {
  document.documentElement.lang = language === "fa" ? "fa" : "en";
  document.documentElement.dir = language === "fa" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  $("langBtn").textContent = language === "fa" ? "EN" : "فا";
  $("startBtn").textContent = t("start");
  $("cancelBtn").textContent = t("cancel");
  $("pauseBtn").textContent = state === "paused" ? t("resume") : t("pause");
  localStorage.setItem("language", language);
  refreshIdlePreview();
}

function applyTheme() {
  document.body.classList.toggle("light", theme === "light");
  $("themeBtn").textContent = theme === "light" ? "☾" : "☀";
  localStorage.setItem("theme", theme);
}

$("langBtn").addEventListener("click", () => {
  language = language === "fa" ? "en" : "fa";
  applyLanguage();
});

$("themeBtn").addEventListener("click", () => {
  theme = theme === "light" ? "dark" : "light";
  applyTheme();
});

// Save and restore the user's choices between launches.
function saveSettings() {
  const settings = {
    mode: currentMode,
    scheduleType,
    minutes: $("minutesInput").value,
    time: $("timeInput").value,
    weekly: $("weeklyToggle").checked,
    days: selectedDays(),
    idleOn: $("idleToggle").checked,
    idleMinutes: $("idleMinutes").value,
    batteryOn: $("batteryToggle").checked,
    batteryPercent: $("batteryPercent").value,
  };
  localStorage.setItem("settings", JSON.stringify(settings));
}

function loadSettings() {
  try {
    const settings = JSON.parse(localStorage.getItem("settings") || "null");
    if (!settings) return;

    currentMode = settings.mode || currentMode;
    document.querySelectorAll(".mode").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === currentMode);
    });
    if (settings.minutes) {
      $("minutesInput").value = settings.minutes;
      $("minutesSlider").value = Math.min(480, Number(settings.minutes));
    }
    if (settings.time) $("timeInput").value = settings.time;
    $("weeklyToggle").checked = Boolean(settings.weekly);
    if (Array.isArray(settings.days)) {
      document.querySelectorAll("#dayChips button").forEach((btn) => {
        btn.classList.toggle("active", settings.days.includes(Number(btn.dataset.day)));
      });
    }
    $("idleToggle").checked = Boolean(settings.idleOn);
    if (settings.idleMinutes) $("idleMinutes").value = settings.idleMinutes;
    $("batteryToggle").checked = Boolean(settings.batteryOn);
    if (settings.batteryPercent) $("batteryPercent").value = settings.batteryPercent;
    if (settings.scheduleType) setScheduleType(settings.scheduleType);
  } catch (_) {
    // Corrupt saved settings are ignored; defaults are used.
  }
}

document.addEventListener("change", saveSettings);
document.addEventListener("input", saveSettings);

// --- Start with Windows (registry Run key, handled in Rust) ---
async function refreshAutostart() {
  try {
    $("autostartToggle").checked = await invoke("get_autostart");
  } catch (_) {
    $("autostartToggle").checked = false;
  }
}

$("autostartToggle").addEventListener("change", async (event) => {
  try {
    await invoke("set_autostart", { enabled: event.target.checked });
  } catch (err) {
    event.target.checked = !event.target.checked;
    $("status").textContent = `Error: ${err}`;
  }
});

// Ctrl+Shift+S anywhere in Windows shows or hides the main window.
listen("hotkey-toggle", async () => {
  try {
    await invoke("toggle_main");
  } catch (_) { /* window already in the desired state */ }
});

loadSettings();
syncClockFromInput();
applyTheme();
applyLanguage();
refreshAutostart();
refreshAutomation();
setControls();
refreshIdlePreview();
emitMiniState();
