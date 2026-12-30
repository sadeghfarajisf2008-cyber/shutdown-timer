<p align="center">
  <img src="docs/hero.png" alt="Shutdown Timer" width="100%" />
</p>

<h1 align="center">Shutdown Timer</h1>

<p align="center">
  <strong>English</strong> · <a href="README.fa.md">فارسی</a>
</p>

<p align="center">
  <strong>Your PC, on your schedule.</strong><br />
  A lightweight, offline-first Windows power timer for shutdown, restart, sleep, hibernate, and lock.
</p>

<p align="center">
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/latest"><img src="https://img.shields.io/github/v/release/sadeghfarajisf2008-cyber/shutdown-timer?style=for-the-badge&color=e94560&label=release" alt="Latest release" /></a>
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases"><img src="https://img.shields.io/github/downloads/sadeghfarajisf2008-cyber/shutdown-timer/total?style=for-the-badge&color=ff7a59&label=downloads" alt="Total downloads" /></a>
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/stargazers"><img src="https://img.shields.io/github/stars/sadeghfarajisf2008-cyber/shutdown-timer?style=for-the-badge&color=ffb199&label=stars" alt="Stars" /></a>
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-0078D6?style=for-the-badge" alt="Windows 10 and 11" />
  <img src="https://img.shields.io/badge/license-MIT-green?style=for-the-badge" alt="MIT license" />
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#download">Download</a> ·
  <a href="#getting-started">Getting Started</a> ·
  <a href="#automation">Automation</a> ·
  <a href="#security--privacy">Security</a> ·
  <a href="#troubleshooting">Troubleshooting</a> ·
  <a href="#development">Development</a>
</p>

---

## Overview

Left a download running overnight or fell asleep during a movie? Shutdown Timer handles the rest cleanly and quietly.

Choose a power action, pick a countdown or exact clock time on the analog dial, and let it run in the system tray. A 60-second warning banner with **+10 min** snooze, pause/resume, and instant cancel keeps you in control before anything happens.

- **Local-first & private** — no accounts, no telemetry, no ads, no network calls.
- **Native Windows core** — built with Rust and Tauri v2 (~1.4 MB installer).
- **Efficient by design** — `Condvar`-based monotonic scheduler (zero-CPU polling), lazy-loaded mini timer, and lightweight CSS rendering.

<p align="center">
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/latest"><strong>Download Latest Release →</strong></a>
  ·
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/issues">Report an Issue</a>
</p>

## Features

| Category | Details |
| --- | --- |
| **Power modes** | Shutdown, Restart, Sleep, Hibernate, and Lock (via native Win32 APIs) |
| **Countdown** | Presets (5, 15, 30, 60, 120 min), slider, and custom input up to 7 days |
| **Exact time** | Google Clock style analog picker with AM/PM and multi-day formatting |
| **Automation** | Weekly repeat (re-arms for Lock/Sleep/Hibernate), idle detection, and battery rule |
| **Safety** | 60-second warning banner, sound alert, snooze (+10 min), pause/resume, instant cancel |
| **System tray** | Closing the window hides it to the tray with a live countdown tooltip |
| **Mini timer** | Floating always-on-top widget, created lazily only when opened |
| **Localization** | Full English and Persian (Farsi) UI with RTL support, including the mini timer |
| **Themes & state** | Dark and light modes with automatic settings persistence |
| **Hotkey & startup** | Global `Ctrl+Shift+S` toggle and optional per-user Windows autostart (no admin needed) |

## Screenshots

| Countdown | Analog clock picker |
| --- | --- |
| <img src="docs/screenshots/screenshot-main.png" alt="Countdown" width="100%" /> | <img src="docs/screenshots/screenshot-clock.png" alt="Analog clock picker" width="100%" /> |

| Automation | Floating mini timer |
| --- | --- |
| <img src="docs/screenshots/screenshot-automation.png" alt="Automation" width="100%" /> | <img src="docs/screenshots/screenshot-mini.png" alt="Floating mini timer" width="100%" /> |

## Download

Direct links below point to the latest published release (**v2.0.0**). Check the [Releases page](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases) for newer builds and checksums.

| Package | Link | Best for |
| --- | --- | --- |
| **Setup (x64)** | [![Setup x64](https://img.shields.io/badge/Setup-x64-0550ae?style=flat-square&logo=windows&logoColor=white)](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/download/v2.0.0/Shutdown.Timer_2.0.0_x64-setup.exe) | Recommended installer for most Windows 10/11 PCs |
| **MSI (x64)** | [![MSI x64](https://img.shields.io/badge/MSI-x64-0550ae?style=flat-square&logo=windows&logoColor=white)](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/download/v2.0.0/Shutdown.Timer_2.0.0_x64_en-US.msi) | Managed or enterprise deployments |
| **Portable (x64)** | [![Portable x64](https://img.shields.io/badge/Portable-x64-0969da?style=flat-square&logo=windows&logoColor=white)](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/download/v2.0.0/Shutdown-Timer-v2-Portable.exe) | Direct run with no installation |

> **Note:** Binaries are not yet code-signed, so Windows SmartScreen may show an unknown publisher prompt. Click **More info → Run anyway**, or build directly from source.

## Getting Started

1. Select a power mode: **Shutdown**, **Restart**, **Sleep**, **Hibernate**, or **Lock**.
2. Choose **Countdown** for a duration or **At time** to pick an exact clock time.
3. Click **Start** to begin the countdown.
4. Optionally close the window — the timer continues running quietly in the system tray.
5. Use **Pause**, **+10 min**, or **Cancel** anytime from the main window, mini timer, or tray menu.

## Automation

Expand **Automation** to enable hands-free rules:

- **Weekly repeat** — runs an exact-time schedule on selected weekdays (automatically re-arms after **Lock**, **Sleep**, and **Hibernate**).
- **Idle detection** — triggers after a chosen number of minutes with no mouse or keyboard input (`GetLastInputInfo`).
- **Battery rule** — triggers when battery drops to your threshold while unplugged (`GetSystemPowerStatus`).
- **Start with Windows** — launches via `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` without requiring administrator rights.

Every automation rule starts a visible 60-second countdown first so nothing happens unexpectedly.

## Security & Privacy

- **100% offline** — no accounts, analytics, ads, or external network requests.
- **Local storage only** — preferences stay on your device in local app storage.
- **Restricted CSP** — Tauri Content Security Policy limits scripts and IPC strictly to local resources (`ipc:` / `http://ipc.localhost`).
- **Graceful actions** — Shutdown and Restart do not pass `/f`, allowing open apps to prompt you to save unsaved work.
- **Native Win32 calls** — Sleep, Hibernate, and Lock invoke `SetSuspendState` and `LockWorkStation` directly instead of `rundll32`.

## Troubleshooting

<details>
<summary><strong>Windows SmartScreen shows a warning</strong></summary>

The executable is not code-signed yet. Click **More info → Run anyway**, or inspect and compile the source code yourself.
</details>

<details>
<summary><strong>An antivirus flags the installer</strong></summary>

Unsigned NSIS installers occasionally trigger false positives. Try the MSI or Portable build, or build from source.
</details>

<details>
<summary><strong>Hibernate does nothing</strong></summary>

Ensure hibernation is enabled on your system by running this command in an Administrator terminal:

```powershell
powercfg /hibernate on
```
</details>

<details>
<summary><strong>Closing the window did not stop the timer</strong></summary>

By design, closing the main window hides it to the system tray so active timers keep running. Right-click the tray icon and choose **Quit** to exit completely.
</details>

## Development

### Prerequisites

- [Rust](https://www.rust-lang.org) (2024 edition)
- [Node.js](https://nodejs.org)
- Microsoft C++ Build Tools (MSVC + Windows SDK)

### Build & Run

```powershell
git clone https://github.com/sadeghfarajisf2008-cyber/shutdown-timer.git
cd shutdown-timer
npm install

npm run tauri dev     # run in development mode
npm run tauri build   # build release installers and portable exe
```

Release outputs are placed in:
- Portable: `src-tauri/target/release/shutdown-timer.exe`
- NSIS Setup: `src-tauri/target/release/bundle/nsis/`
- MSI Installer: `src-tauri/target/release/bundle/msi/`

### Project Structure

```text
shutdown-timer/
├── src/                        # Frontend (HTML, CSS, vanilla JS)
│   ├── index.html              # Main window markup
│   ├── styles.css              # Optimized dark/light theme & analog clock
│   ├── main.js                 # Timer engine, automation, i18n, tray sync
│   ├── mini.html               # Floating mini timer markup
│   ├── mini.css                # Mini timer styles
│   └── mini.js                 # Mini timer IPC & RTL sync
├── src-tauri/                  # Rust backend (Tauri v2)
│   ├── src/lib.rs              # Win32 APIs, Condvar scheduler, tray, hotkey
│   ├── src/main.rs             # Windows binary entrypoint
│   ├── capabilities/           # Tauri permission capabilities
│   ├── icons/                  # Application icons
│   ├── Cargo.toml              # Rust dependencies & release size profile
│   └── tauri.conf.json         # Window, CSP, and bundler configuration
└── docs/                       # README banner and screenshots
```

### Tech Stack

- **Rust (2024 edition)** — native Win32 integration and `Condvar`-based scheduler
- **Tauri v2** — lightweight desktop shell using the system WebView2 runtime
- **HTML / CSS / Vanilla JS** — zero-framework UI with low compositor overhead

## Roadmap

- Tag and publish **v2.1** release binaries
- 32-bit (x86) and ARM64 builds
- `winget` and Microsoft Store distribution
- Code signing to remove SmartScreen prompts
- History log of scheduled and completed actions

## Contributing

Bug reports, ideas, and pull requests are welcome. Please open an [issue](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/issues) or submit a PR against a feature branch.

## License

Released under the [MIT License](LICENSE).

---

<p align="center">Made with ❤️ by <a href="https://github.com/sadeghfarajisf2008-cyber">Sadegh</a></p>
