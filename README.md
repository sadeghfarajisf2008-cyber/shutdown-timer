<p align="center">
  <img src="docs/hero.png" alt="Shutdown Timer" width="100%" />
</p>

# Shutdown Timer

**English** · [فارسی](README.fa.md)

A lightweight, offline Windows desktop utility for scheduling shutdown, restart, sleep, hibernate, and lock actions.

If you leave a download running overnight, render a video, or fall asleep during a movie, Shutdown Timer executes the selected power action cleanly on your schedule—without ads, accounts, or background CPU overhead.

---

## Install and Run

Download the latest Windows build (x64) from the [Releases](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/latest) page:

- **Setup (NSIS):** Standard installer for Windows 10/11.
- **MSI:** Installer for managed or enterprise environments.
- **Portable:** Standalone executable (`shutdown-timer.exe`), no installation required.

> Binaries are currently unsigned, so Windows SmartScreen may show a warning. Click **More info → Run anyway**, or build from source below.

---

## Features

- **Power actions:** Shutdown, Restart, Sleep, Hibernate, and Lock. Shutdown and Restart run without `/f`, so open applications can prompt you to save unsaved work.
- **Countdown mode:** Quick presets (`5`, `15`, `30`, `60`, `120` min), slider, and custom duration up to 7 days.
- **Exact time mode:** Analog clock picker with AM/PM toggle and multi-day countdown preview.
- **Safety controls:** 60-second warning banner, audio alert, **+10 min** snooze, pause/resume, and instant cancel. Power-action errors (for example, if hibernation is disabled) are reported directly in the UI.
- **Automation rules:**
  - **Weekly repeat:** Re-arms exact-time schedules on selected weekdays for Lock, Sleep, and Hibernate.
  - **Idle detection:** Triggers a 60-second countdown after a configured period without mouse or keyboard input (`GetLastInputInfo`).
  - **Battery rule:** Triggers a 60-second countdown when battery drops to your threshold while unplugged (`GetSystemPowerStatus`).
- **System tray and hotkey:** Closing the window hides it to the tray with a live countdown tooltip. Press `Ctrl+Shift+S` anywhere in Windows to toggle the window.
- **Floating mini timer:** Always-on-top compact widget, created lazily only when opened and positioned inside the monitor work area so it does not cover the taskbar.
- **Start with Windows:** Optional per-user startup entry via the native Win32 Registry API (`HKCU\Software\Microsoft\Windows\CurrentVersion\Run`) using `--minimized` so it starts quietly in the tray (no administrator rights required).
- **Localization and themes:** English and Persian (Farsi) with RTL layout across both windows, dark and light themes, and automatic persistence of user settings in local storage.
- **Offline and lightweight:** Built with Rust, Tauri v2, and vanilla HTML/CSS/JS. No network requests, telemetry, or continuous polling while a timer waits (`Condvar` + monotonic `Instant`).

---

## Usage

1. Choose a power mode: **Shutdown**, **Restart**, **Sleep**, **Hibernate**, or **Lock**.
2. Select **Countdown** or **At time** and pick when the action should run.
3. Click **Start**.
4. Optionally close the window; the timer continues running in the system tray.
5. Use **Pause**, **+10 min**, or **Cancel** from the main window, mini timer, or tray menu.
6. Expand **Automation** to configure weekly repeat, idle detection, battery rules, or start with Windows.

### Troubleshooting

- **Hibernate does nothing:** Hibernation may be disabled in Windows. Run `powercfg /hibernate on` in an Administrator terminal.
- **Closing the window did not stop the timer:** This is intentional. Right-click the tray icon and choose **Quit** to exit completely.

---

## Screenshots

| Countdown | Analog clock picker |
| --- | --- |
| <img src="docs/screenshots/screenshot-main.png" alt="Countdown" width="100%" /> | <img src="docs/screenshots/screenshot-clock.png" alt="Analog clock picker" width="100%" /> |

| Automation | Floating mini timer |
| --- | --- |
| <img src="docs/screenshots/screenshot-automation.png" alt="Automation" width="100%" /> | <img src="docs/screenshots/screenshot-mini.png" alt="Floating mini timer" width="100%" /> |

---

## Build from Source

### Prerequisites

- [Rust](https://www.rust-lang.org) (2024 edition)
- [Node.js](https://nodejs.org)
- Microsoft C++ Build Tools (MSVC + Windows SDK)

### Commands

```powershell
git clone https://github.com/sadeghfarajisf2008-cyber/shutdown-timer.git
cd shutdown-timer
npm install

npm run tauri dev     # run in development mode
npm run tauri build   # build release executable, MSI, and NSIS installers
```

### Project Structure

```text
shutdown-timer/
├── src/                        # Frontend (HTML, CSS, vanilla JS)
│   ├── index.html              # Main window markup
│   ├── styles.css              # Dark/light theme and analog clock styles
│   ├── main.js                 # Timer state, automation, i18n, tray/mini sync
│   ├── mini.html               # Floating mini timer markup
│   ├── mini.css                # Mini timer styles
│   └── mini.js                 # Mini timer IPC and RTL sync
├── src-tauri/                  # Rust backend (Tauri v2)
│   ├── src/lib.rs              # Win32 APIs, Condvar scheduler, tray, hotkey
│   ├── src/main.rs             # Windows binary entrypoint
│   ├── capabilities/           # Tauri permission capabilities
│   ├── icons/                  # Application icons
│   ├── Cargo.toml              # Dependencies and release profile
│   └── tauri.conf.json         # Window, CSP, and bundle metadata
└── docs/                       # Banner and screenshots
```

---

## Contributing

Contributions are welcome. You can open an [issue](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/issues) to report bugs or propose improvements, or submit a pull request from a feature branch.

Before submitting changes:

- Run `node --check src/main.js` and `node --check src/mini.js`.
- Run `cargo check --manifest-path src-tauri/Cargo.toml`.
- Keep changes focused and consistent with the existing zero-framework architecture.

## License

Released under the [MIT License](LICENSE).
