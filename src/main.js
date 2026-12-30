// Shutdown Timer v2 - frontend logic
// Sections: i18n, state, helpers, preview, timer engine, actions, event wiring

const { invoke } = window.__TAURI__.core;
const { listen, emit } = window.__TAURI__.event;

const $ = (id) => document.getElementById(id);
const CIRCUMFERENCE = 2 * Math.PI * 96;

// --- Language (English / Persian), theme, and saved settings ---
const I18N = {
  en: {
    shutdown: "Shutdown", restart: "Restart", sleep: "Sleep",
    hibernate: "Hibernate", lock: "Lock",
    countdown: "Countdown", atTime: "At time", actionTime: "Action time",
    automation: "Automation", weekly: "Weekly repeat",
    weeklyHint: "Repeat the exact-time schedule on selected days.",
    idle: "Idle detection",
    idleHint: "Run the action after no mouse or keyboard input.",
    idleFor: "Idle for", minutesUnit: "minutes", minUnit: "min",
    battery: "Battery rule",
    batteryHint: "Run the action when battery falls to this level.",
    batteryAt: "Battery at",
    autostart: "Start with Windows",
    autostartHint: "Launch quietly in the tray when you sign in. Hotkey: Ctrl+Shift+S",
    autoOff: "Automation is off.",
    ready: "Ready", running: "Timer running",
    choose: "Choose a time and press Start",
    start: "⏻ Start", pause: "Pause", resume: "Resume", cancel: "Cancel",
    plus10: "+10 min",
    warningText: "⚠ Action in less than 1 minute",
    footnote: "Closing the window keeps the timer running in the system tray.",
    cancelled: "Cancelled", paused: "Paused", scheduled: "scheduled",
    now: "now…",
    today: "today", tomorrow: "tomorrow",
    at: "at", inWord: "in",
    dayShort: "d",
    day0: "Su", day1: "Mo", day2: "Tu", day3: "We", day4: "Th", day5: "Fr", day6: "Sa",
    noBattery: "no battery",
    idleLimitReached: "Idle limit reached",
    batteryLimitReached: "Battery limit reached",
    noTimerMini: "No timer running",
    errorPrefix: "Error",
    autoErrorPrefix: "Automation error",
    watching: (idleMin, batteryText) => `Watching: idle ${idleMin} min · ${batteryText}.`,
    batteryText: (pct, charging) => `battery ${pct}%${charging ? " (charging)" : ""}`,
    triggerMsg: (reason, modeName) => `${reason}. ${modeName} in 60 seconds.`,
    langTitle: "Language", themeTitle: "Theme", miniTitle: "Show floating mini timer",
  },
  fa: {
    shutdown: "خاموشی", restart: "ری‌استارت", sleep: "خواب",
    hibernate: "هایبرنیت", lock: "قفل",
    countdown: "شمارش معکوس", atTime: "ساعت دقیق", actionTime: "ساعت اجرا",
    automation: "اتوماسیون", weekly: "تکرار هفتگی",
    weeklyHint: "تکرار زمان‌بندی ساعت دقیق در روزهای انتخابی هفته.",
    idle: "تشخیص بی‌کاری",
    idleHint: "اجرای عملیات پس از مدتی بدون حرکت موس و کیبورد.",
    idleFor: "بی‌کاری به مدت", minutesUnit: "دقیقه", minUnit: "دقیقه",
    battery: "قانون باتری",
    batteryHint: "اجرای عملیات وقتی شارژ به این درصد برسد.",
    batteryAt: "شارژ روی",
    autostart: "شروع با ویندوز",
    autostartHint: "هنگام ورود به ویندوز بی‌صدا در Tray اجرا شود. میانبر: Ctrl+Shift+S",
    autoOff: "اتوماسیون خاموش است.",
    ready: "آماده", running: "تایمر در حال اجراست",
    choose: "زمان را انتخاب کن و شروع را بزن",
    start: "⏻ شروع", pause: "توقف", resume: "ادامه", cancel: "لغو",
    plus10: "+۱۰ دقیقه",
    warningText: "⚠ اجرا در کمتر از ۱ دقیقه",
    footnote: "با بستن پنجره، تایمر در System Tray فعال می‌ماند.",
    cancelled: "لغو شد", paused: "متوقف شد", scheduled: "زمان‌بندی شد",
    now: "در حال اجرا…",
    today: "امروز", tomorrow: "فردا",
    at: "ساعت", inWord: "تا",
    dayShort: "روز",
    day0: "ی", day1: "د", day2: "س", day3: "چ", day4: "پ", day5: "ج", day6: "ش",
    noBattery: "بدون باتری",
    idleLimitReached: "حد بی‌کاری تکمیل شد",
    batteryLimitReached: "حد باتری رسید",
    noTimerMini: "تایمری فعال نیست",
    errorPrefix: "خطا",
    autoErrorPrefix: "خطای اتوماسیون",
    watching: (idleMin, batteryText) => `در حال پایش: بی‌کاری ${idleMin} دقیقه · ${batteryText}.`,
    batteryText: (pct, charging) => `باتری ${pct}%${charging ? " (در حال شارژ)" : ""}`,
    triggerMsg: (reason, modeName) => `${reason}. ${modeName} تا ۶۰ ثانیه دیگر.`,
    langTitle: "تغییر زبان", themeTitle: "تغییر تم", miniTitle: "نمایش مینی‌تایمر شناور",
  },
};

let language = localStorage.getItem("language") || "en";
let theme = localStorage.getItem("theme") || "dark";

function t(key) {
  return I18N[language][key] ?? I18N.en[key] ?? key;
}

function modeLabel(mode) {
  return t(mode);
}

let currentMode = "shutdown";
let scheduleType = "countdown"; // "countdown" | "atTime"
let state = "idle"; // "idle" | "running" | "paused"
let totalSeconds = 30 * 60;
let deadlineMs = null;
let pausedRemainingMs = null;
let tickTimer = null;
let warned = false;
let weeklyRearmTimer = null;
let lastTooltipUpdate = 0;
let miniVisible = false;
let saveSettingsTimer = null;

function formatHMS(totalSec) {
  totalSec = Math.max(0, Math.ceil(totalSec));
  const days = Math.floor(totalSec / 86400);
  const rem = totalSec % 86400;
  const h = Math.floor(rem / 3600);
  const m = Math.floor((rem % 3600) / 60);
  const s = rem % 60;
  const hms = [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
  return days > 0 ? `${days}${t("dayShort")} ${hms}` : hms;
}

function formatClock(date) {
  return date.toLocaleTimeString(language === "fa" ? "fa-IR" : undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function setReadyBadge(text) {
  const ready = $("readyText");
  ready.innerHTML = "";
  const dot = document.createElement("span");
  dot.className = "dot";
  ready.appendChild(dot);
  ready.appendChild(document.createTextNode(` ${text}`));
}

function setRing(fraction) {
  const f = Math.min(1, Math.max(0, fraction));
  const progress = $("ringProgress");
  progress.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - f));
  // Hide the round line cap dot while the ring is still empty.
  progress.style.opacity = f === 0 ? "0" : "1";
}

function updateTrayTooltip(force = false) {
  const now = Date.now();
  if (!force && now - lastTooltipUpdate < 1000) return;
  lastTooltipUpdate = now;

  let text = "Shutdown Timer";
  if (state === "running" && deadlineMs) {
    const remainingSec = Math.max(0, (deadlineMs - now) / 1000);
    text = `Shutdown Timer — ${modeLabel(currentMode)}: ${formatHMS(remainingSec)}`;
  } else if (state === "paused") {
    text = `Shutdown Timer — ${t("paused")}`;
  }
  invoke("set_tray_tooltip", { text }).catch(() => {});
}

// Send the current countdown to the floating mini timer window (only when visible).
function emitMiniState(force = false) {
  if (!force && !miniVisible) return;
  const countdownText = state === "idle" ? "--:--:--" : $("countdown").textContent;
  const statusText = state === "idle" ? t("noTimerMini") : $("status").textContent;
  let progress = 0;
  let urgent = false;

  if (state === "running" && deadlineMs) {
    const remainingSec = Math.max(0, (deadlineMs - Date.now()) / 1000);
    progress = Math.min(1, Math.max(0, 1 - remainingSec / totalSeconds));
    urgent = remainingSec <= 60;
  }

  emit("timer-state", {
    status: statusText,
    countdown: countdownText,
    progress,
    urgent,
    paused: state === "paused",
    dir: language === "fa" ? "rtl" : "ltr",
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
  const locale = language === "fa" ? "fa-IR" : undefined;

  for (let offset = 0; offset <= 7; offset++) {
    const target = new Date(now);
    target.setDate(target.getDate() + offset);
    target.setHours(hh || 0, mm || 0, 0, 0);

    if (target.getTime() <= now.getTime()) continue;
    if (weekly && days.length > 0 && !days.includes(target.getDay())) continue;

    const dayLabel =
      offset === 0 ? t("today") :
      offset === 1 ? t("tomorrow") :
      target.toLocaleDateString(locale, { weekday: "long" });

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
    dayLabel: t("tomorrow"),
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
      `${modeLabel(currentMode)} ${plan.dayLabel} ${t("at")} ${formatClock(plan.target)} · ${t("inWord")} ${formatHMS(plan.seconds)}`;
    $("targetText").textContent = "";
  }
  setRing(0);
  $("status").textContent = t("choose");
}

function setControls() {
  const running = state === "running";
  const paused = state === "paused";
  const locked = running || paused;

  $("startBtn").disabled = locked;
  $("pauseBtn").disabled = !locked;
  $("pauseBtn").textContent = paused ? t("resume") : t("pause");
  $("addBtn").disabled = !running;
  $("cancelBtn").disabled = !locked;

  document.querySelectorAll(
    ".mode, .preset, .schedule-tab, #amBtn, #pmBtn, #clockHour, #clockMinute, #dayChips button"
  ).forEach((el) => {
    el.disabled = locked;
    el.style.opacity = locked ? ".55" : "";
  });

  $("minutesSlider").disabled = locked;
  $("minutesInput").disabled = locked;
  $("timeInput").disabled = locked;
  $("weeklyToggle").disabled = locked;
  $("clockDial").style.opacity = locked ? ".55" : "";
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
    osc.onended = () => ctx.close().catch(() => {});
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  } catch (_) { /* sound is optional */ }
}

function clearWeeklyRearm() {
  if (weeklyRearmTimer) {
    clearTimeout(weeklyRearmTimer);
    weeklyRearmTimer = null;
  }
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
  updateTrayTooltip(false);

  if (remainingMs <= 0) {
    const shouldRearmWeekly =
      scheduleType === "atTime" &&
      $("weeklyToggle").checked &&
      selectedDays().length > 0 &&
      ["lock", "sleep", "hibernate"].includes(currentMode);

    stopTicking();
    state = "idle";
    deadlineMs = null;
    $("status").textContent = `${modeLabel(currentMode)} ${t("now")}`;
    $("warning").hidden = true;
    $("ringWrap").classList.remove("urgent");
    setReadyBadge(t("ready"));
    setControls();
    emitMiniState();
    updateTrayTooltip(true);

    // Re-arm the next weekly occurrence after the action fires (for lock/sleep/hibernate).
    if (shouldRearmWeekly) {
      clearWeeklyRearm();
      weeklyRearmTimer = setTimeout(() => {
        weeklyRearmTimer = null;
        if (
          state === "idle" &&
          scheduleType === "atTime" &&
          $("weeklyToggle").checked &&
          selectedDays().length > 0
        ) {
          schedule(atTimePlan().seconds).catch(() => {});
        }
      }, 5000);
    }
  }
}

function startTicking() {
  stopTicking();
  tick();
  tickTimer = setInterval(tick, 1000);
}

function stopTicking() {
  if (tickTimer) clearInterval(tickTimer);
  tickTimer = null;
}

async function schedule(seconds) {
  clearWeeklyRearm();
  await invoke("schedule_action", { mode: currentMode, seconds });
  totalSeconds = seconds;
  deadlineMs = Date.now() + seconds * 1000;
  warned = seconds <= 60;
  state = "running";
  const target = new Date(deadlineMs);
  $("status").textContent = `${modeLabel(currentMode)} ${t("scheduled")}`;
  $("targetText").textContent = `${t("at")} ${formatClock(target)}`;
  setReadyBadge(t("running"));
  setControls();
  startTicking();
  updateTrayTooltip(true);
}

async function start() {
  try {
    const seconds = scheduleType === "countdown"
      ? selectedMinutes() * 60
      : atTimePlan().seconds;
    await schedule(seconds);
  } catch (err) {
    $("status").textContent = `${t("errorPrefix")}: ${err}`;
  }
}

async function cancel() {
  clearWeeklyRearm();
  try { await invoke("cancel_action"); } catch (_) { /* already idle */ }
  stopTicking();
  state = "idle";
  deadlineMs = null;
  pausedRemainingMs = null;
  $("warning").hidden = true;
  $("ringWrap").classList.remove("urgent");
  setReadyBadge(t("ready"));
  setControls();
  refreshIdlePreview();
  $("status").textContent = t("cancelled");
  emitMiniState();
  updateTrayTooltip(true);
}

async function pauseOrResume() {
  try {
    if (state === "running") {
      pausedRemainingMs = Math.max(1000, deadlineMs - Date.now());
      await invoke("cancel_action");
      stopTicking();
      state = "paused";
      $("status").textContent = t("paused");
      $("warning").hidden = true;
      $("ringWrap").classList.remove("urgent");
      setControls();
      emitMiniState();
      updateTrayTooltip(true);
    } else if (state === "paused") {
      const seconds = Math.ceil(pausedRemainingMs / 1000);
      pausedRemainingMs = null;
      await schedule(seconds);
    }
  } catch (err) {
    $("status").textContent = `${t("errorPrefix")}: ${err}`;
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
    $("status").textContent = `${t("errorPrefix")}: ${err}`;
  }
}

// --- Mode tabs ---
document.querySelectorAll(".mode").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentMode = btn.dataset.mode;
    refreshIdlePreview();
    saveSettings();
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
$("countdownTab").addEventListener("click", () => {
  setScheduleType("countdown");
  saveSettings();
});
$("atTimeTab").addEventListener("click", () => {
  setScheduleType("atTime");
  saveSettings();
});

// --- Countdown inputs ---
document.querySelectorAll(".preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".preset").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    $("minutesInput").value = btn.dataset.minutes;
    $("minutesSlider").value = Math.min(480, Number(btn.dataset.minutes));
    refreshIdlePreview();
    saveSettings();
  });
});
$("minutesSlider").addEventListener("input", (e) => {
  $("minutesInput").value = e.target.value;
  document.querySelectorAll(".preset").forEach((b) =>
    b.classList.toggle("active", b.dataset.minutes === e.target.value));
  refreshIdlePreview();
});
$("minutesInput").addEventListener("input", () => {
  const mins = String(selectedMinutes());
  $("minutesSlider").value = Math.min(480, selectedMinutes());
  document.querySelectorAll(".preset").forEach((b) =>
    b.classList.toggle("active", b.dataset.minutes === mins));
  refreshIdlePreview();
});
$("timeInput").addEventListener("input", refreshIdlePreview);

// --- Actions ---
$("startBtn").addEventListener("click", start);
$("cancelBtn").addEventListener("click", cancel);
$("pauseBtn").addEventListener("click", pauseOrResume);
$("addBtn").addEventListener("click", () => addMinutes(10));
$("snoozeBtn").addEventListener("click", () => addMinutes(10));

// Keep the "At time" preview fresh while idle and visible.
setInterval(() => {
  if (!document.hidden && scheduleType === "atTime" && state === "idle") {
    refreshIdlePreview();
    emitMiniState();
  }
}, 1000);

// --- Mini window and tray wiring ---
$("miniBtn").addEventListener("click", async () => {
  try {
    await invoke("show_mini");
    miniVisible = true;
    emitMiniState(true);
  } catch (err) {
    $("status").textContent = `${t("errorPrefix")}: ${err}`;
  }
});

listen("mini-visibility", (event) => {
  miniVisible = Boolean(event.payload);
  if (miniVisible) emitMiniState(true);
});

listen("mini-ready", () => {
  miniVisible = true;
  emitMiniState(true);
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

// Surface backend power-action errors (e.g., hibernate disabled on Windows).
listen("action-error", (event) => {
  $("status").textContent = `${t("errorPrefix")}: ${event.payload}`;
  emitMiniState();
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
    setAutoStatus(t("autoOff"));
    return;
  }

  let status;
  try {
    status = await invoke("system_status");
  } catch (err) {
    setAutoStatus(`${t("autoErrorPrefix")}: ${err}`);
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

  const batteryStr = status.battery_percent === null
    ? t("noBattery")
    : I18N[language].batteryText(status.battery_percent, status.ac_connected);
  setAutoStatus(
    I18N[language].watching(Math.floor(status.idle_seconds / 60), batteryStr)
  );

  if ((idleHit || batteryHit) && state === "idle" && !automationTriggered) {
    automationTriggered = true;
    const reason = idleHit ? t("idleLimitReached") : t("batteryLimitReached");
    setAutoStatus(I18N[language].triggerMsg(reason, modeLabel(currentMode)));
    try {
      await schedule(60);
    } catch (err) {
      setAutoStatus(`${t("autoErrorPrefix")}: ${err}`);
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
    setAutoStatus(t("autoOff"));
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
    saveSettings();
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
  const radius = Math.round((dial.clientWidth || 232) * 0.379);
  const center = Math.round((dial.clientWidth || 232) / 2);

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
  if (state !== "idle") return;
  clockDragging = true;
  $("clockDial").setPointerCapture(event.pointerId);
  setClockFromPointer(event);
});
$("clockDial").addEventListener("pointermove", (event) => {
  if (clockDragging) setClockFromPointer(event);
});
$("clockDial").addEventListener("pointerup", () => {
  if (!clockDragging) return;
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

function applyLanguage() {
  document.documentElement.lang = language === "fa" ? "fa" : "en";
  document.documentElement.dir = language === "fa" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  $("langBtn").textContent = language === "fa" ? "EN" : "فا";
  $("langBtn").title = t("langTitle");
  $("themeBtn").title = t("themeTitle");
  $("miniBtn").title = t("miniTitle");
  $("startBtn").textContent = t("start");
  $("cancelBtn").textContent = t("cancel");
  $("pauseBtn").textContent = state === "paused" ? t("resume") : t("pause");

  if (state === "running" && deadlineMs) {
    setReadyBadge(t("running"));
    $("status").textContent = `${modeLabel(currentMode)} ${t("scheduled")}`;
    $("targetText").textContent = `${t("at")} ${formatClock(new Date(deadlineMs))}`;
  } else if (state === "paused") {
    setReadyBadge(t("paused"));
    $("status").textContent = t("paused");
  } else {
    setReadyBadge(t("ready"));
    refreshIdlePreview();
  }

  if (automationArmed) {
    checkAutomation();
  } else {
    setAutoStatus(t("autoOff"));
  }

  localStorage.setItem("language", language);
  emitMiniState();
  updateTrayTooltip(true);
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

function scheduleSaveSettings() {
  if (saveSettingsTimer) clearTimeout(saveSettingsTimer);
  saveSettingsTimer = setTimeout(() => {
    saveSettingsTimer = null;
    saveSettings();
  }, 200);
}

document.addEventListener("change", saveSettings);
document.addEventListener("input", scheduleSaveSettings);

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
    $("status").textContent = `${t("errorPrefix")}: ${err}`;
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
updateTrayTooltip(true);
