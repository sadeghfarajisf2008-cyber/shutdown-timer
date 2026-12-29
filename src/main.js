const { invoke } = window.__TAURI__.core;

const countdownEl = document.querySelector("#countdown");
const ringProgress = document.querySelector("#ring-progress");
const statusEl = document.querySelector("#status");
const slider = document.querySelector("#slider");
const minutesInput = document.querySelector("#minutes-input");
const startBtn = document.querySelector("#start-btn");
const cancelBtn = document.querySelector("#cancel-btn");
const presetBtns = document.querySelectorAll(".preset-btn");
const modeBtns = document.querySelectorAll(".mode-btn");

const RING_CIRCUMFERENCE = 553;
const MODE_LABELS = {
  shutdown: "Shutdown",
  restart: "Restart",
  sleep: "Sleep",
};

let currentMode = "shutdown";
let totalSeconds = 0;
let remainingSeconds = 0;
let timerId = null;

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function render() {
  countdownEl.textContent = formatTime(remainingSeconds);
  const fraction = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - fraction);
}

function stopCountdown() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startCountdown(minutes) {
  stopCountdown();
  totalSeconds = minutes * 60;
  remainingSeconds = totalSeconds;
  render();

  timerId = setInterval(() => {
    remainingSeconds -= 1;
    if (remainingSeconds <= 0) {
      remainingSeconds = 0;
      stopCountdown();
      statusEl.textContent = `${MODE_LABELS[currentMode]} now...`;
    }
    render();
  }, 1000);
}

async function schedule(minutes) {
  try {
    await invoke("schedule_action", { mode: currentMode, minutes });
    statusEl.textContent = `⏳ ${MODE_LABELS[currentMode]} in ${minutes} minutes`;
    startCountdown(minutes);
  } catch (error) {
    statusEl.textContent = `⚠ ${error}`;
  }
}

modeBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    modeBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentMode = btn.dataset.mode;
  });
});

slider.addEventListener("input", () => {
  minutesInput.value = slider.value;
});

minutesInput.addEventListener("input", () => {
  const value = Number(minutesInput.value);
  if (value >= 1 && value <= 180) {
    slider.value = value;
  }
});

presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const minutes = Number(btn.dataset.minutes);
    minutesInput.value = minutes;
    if (minutes <= 180) slider.value = minutes;
    schedule(minutes);
  });
});

startBtn.addEventListener("click", () => {
  const minutes = Number(minutesInput.value);
  if (!Number.isInteger(minutes) || minutes <= 0) {
    statusEl.textContent = "⚠ Please enter a valid number of minutes";
    return;
  }
  schedule(minutes);
});

cancelBtn.addEventListener("click", async () => {
  try {
    await invoke("cancel_action");
    stopCountdown();
    totalSeconds = 0;
    remainingSeconds = 0;
    countdownEl.textContent = "--:--:--";
    ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE;
    statusEl.textContent = "✓ Cancelled";
  } catch (error) {
    statusEl.textContent = `⚠ ${error}`;
  }
});