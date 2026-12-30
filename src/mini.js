// Shutdown Timer v2 - floating mini timer logic
// The main window sends "timer-state" events; this window only displays
// them and sends button presses back as "mini-action" events.

const { invoke } = window.__TAURI__.core;
const { listen, emit } = window.__TAURI__.event;

const statusEl = document.getElementById("miniStatus");
const countdownEl = document.getElementById("miniCountdown");
const barFillEl = document.getElementById("miniBarFill");
const pauseBtn = document.getElementById("miniPause");

// Receive countdown updates from the main window.
listen("timer-state", (event) => {
  const data = event.payload;

  if (data.dir) {
    document.documentElement.dir = data.dir;
  }
  statusEl.textContent = data.status;
  countdownEl.textContent = data.countdown;
  countdownEl.classList.toggle("urgent", data.urgent);
  barFillEl.style.width = `${Math.round(data.progress * 100)}%`;
  pauseBtn.textContent = data.paused ? "▶" : "⏸";
});

// Send button presses to the main window, which owns the timer.
document.getElementById("miniPause").addEventListener("click", () => {
  emit("mini-action", "pause");
});

document.getElementById("miniAdd").addEventListener("click", () => {
  emit("mini-action", "add");
});

document.getElementById("miniCancel").addEventListener("click", () => {
  emit("mini-action", "cancel");
});

// Hiding the mini timer is handled directly by Rust.
document.getElementById("miniHide").addEventListener("click", () => {
  invoke("hide_mini");
});

// Ask the main window for the latest timer state once ready.
emit("mini-ready");
