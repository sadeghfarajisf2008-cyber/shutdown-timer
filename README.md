<p align="center">
  <img src="docs/hero.png" alt="Shutdown Timer" width="100%" />
</p>

<h1 align="center">Shutdown Timer</h1>

<p align="center">
  <strong>English</strong> · <a href="README.fa.md">فارسی</a>
</p>

<p align="center">
  <strong>Your PC, on your schedule.</strong><br />
  A beautiful, lightweight power timer for Windows — shutdown, restart, sleep, hibernate or lock, exactly when you want.
</p>

<p align="center">
  Countdown · Analog clock · Weekly repeat · Idle detection · Battery rule · System tray · Mini timer
</p>

<p align="center">
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/latest"><img src="https://img.shields.io/github/v/release/sadeghfarajisf2008-cyber/shutdown-timer?style=for-the-badge&color=e94560&label=release" alt="Latest release" /></a>
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases"><img src="https://img.shields.io/github/downloads/sadeghfarajisf2008-cyber/shutdown-timer/total?style=for-the-badge&color=ff7a59&label=downloads" alt="Total downloads" /></a>
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/stargazers"><img src="https://img.shields.io/github/stars/sadeghfarajisf2008-cyber/shutdown-timer?style=for-the-badge&color=ffb199&label=stars" alt="Stars" /></a>
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-0078D6?style=for-the-badge" alt="Windows 10 and 11" />
  <img src="https://img.shields.io/badge/license-MIT-green?style=for-the-badge" alt="MIT license" />
</p>

<p align="center">
  <a href="#-features">Features</a> ·
  <a href="#-screenshots">Screenshots</a> ·
  <a href="#-download">Download</a> ·
  <a href="#-getting-started">Getting started</a> ·
  <a href="#-automation">Automation</a> ·
  <a href="#-privacy-and-safety">Privacy</a> ·
  <a href="#-troubleshooting">Troubleshooting</a> ·
  <a href="#-development">Development</a>
</p>

---

## A calmer way to end the day

Left your PC downloading overnight? Fell asleep with a movie playing? Shutdown Timer makes sure your computer rests when you do.

Pick an action, choose a countdown or an exact clock time on the analog dial, and forget about it. A gentle warning appears one minute before the action, with snooze, pause and cancel always one click away.

**Local-first and private.** No accounts, no telemetry, no ads, no tracking. Everything runs on your device, in a tiny ~1.4 MB installer powered by Rust.

<p align="center">
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/latest"><strong>Get Shutdown Timer →</strong></a>
  ·
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/issues">Report a problem</a>
</p>

## ✨ Features

| Area | Highlights |
| --- | --- |
| Power modes | Shutdown, Restart, Sleep, Hibernate and Lock |
| Countdown | Presets for 5, 15, 30, 60 and 120 minutes, slider and custom input up to 7 days |
| Exact time | Google Clock style analog picker with AM/PM |
| Weekly repeat | Repeat an exact-time schedule on selected weekdays |
| Idle detection | Run the action after no mouse or keyboard input |
| Battery rule | Run the action when battery falls to a chosen level |
| Safety | 60-second warning banner, snooze +10, pause/resume, instant cancel |
| System tray | Closing the window keeps the timer running quietly in the tray |
| Mini timer | Floating always-on-top countdown with pause, +10 and cancel |
| Languages | English and Persian with full RTL layout |
| Themes | Light and dark glassmorphism, settings saved between launches |
| Hotkey | `Ctrl+Shift+S` shows or hides the window from anywhere |
| Autostart | Optional start with Windows, no admin rights needed |
| Lightweight | ~1.4 MB installer, minimal RAM thanks to the Rust core |

## 📸 Screenshots

| Countdown | Analog clock picker |
| --- | --- |
| <img src="docs/screenshots/screenshot-main.png" alt="Countdown" width="100%" /> | <img src="docs/screenshots/screenshot-clock.png" alt="Analog clock picker" width="100%" /> |

| Automation | Floating mini timer |
| --- | --- |
| <img src="docs/screenshots/screenshot-automation.png" alt="Automation" width="100%" /> | <img src="docs/screenshots/screenshot-mini.png" alt="Floating mini timer" width="100%" /> |

## 📥 Download

Direct downloads for release **v2.0.0**. Newer releases and all files are on the [Releases page](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases).

| System | Download |
| --- | --- |
| Windows | [![Setup x64](https://img.shields.io/badge/Setup-x64-0550ae?style=flat-square&logo=windows&logoColor=white)](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/download/v2.0.0/Shutdown.Timer_2.0.0_x64-setup.exe) [![MSI x64](https://img.shields.io/badge/MSI-x64-0550ae?style=flat-square&logo=windows&logoColor=white)](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/download/v2.0.0/Shutdown.Timer_2.0.0_x64_en-US.msi) [![Portable x64](https://img.shields.io/badge/Portable-x64-0969da?style=flat-square&logo=windows&logoColor=white)](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/download/v2.0.0/Shutdown-Timer-v2-Portable.exe) |

**Which file should I download?**

- **Setup x64** — recommended installer for most Windows 10 and 11 PCs.
- **MSI x64** — Windows Installer package for managed or enterprise installs.
- **Portable x64** — runs directly, no installation needed.

> The app is not code-signed yet, so SmartScreen may show a warning. Click **More info → Run anyway**. The full source code is available in this repository.

## 🚀 Getting started

1. Pick a mode: **Shutdown**, **Restart**, **Sleep**, **Hibernate** or **Lock**.
2. Choose **Countdown** for a duration, or **At time** and set the analog clock.
3. Press **Start**. The progress ring shows the remaining time.
4. Close the window if you like — the timer keeps running in the system tray.
5. Changed your mind? **Pause**, **+10 min** or **Cancel** at any moment.

## 🤖 Automation

Open the **Automation** section for hands-free rules:

- **Weekly repeat** — run an exact-time schedule only on selected days, for example every weekday at 23:30.
- **Idle detection** — lock or sleep the PC after a chosen period without mouse or keyboard input.
- **Battery rule** — hibernate before the battery runs out, only while unplugged.
- **Start with Windows** — launch quietly in the tray when you sign in.

Every automation trigger starts a visible 60-second countdown first, so nothing happens by surprise.

## 🔒 Privacy and safety

- Fully offline. No accounts, telemetry, ads or tracking.
- Settings are stored locally on your device only.
- Shutdown and restart are graceful: open apps can still prompt you to save your work.
- A warning with snooze appears before every action.

## 🛠️ Troubleshooting

### Windows SmartScreen shows a warning

The app is not code-signed yet, so SmartScreen may warn about an unknown publisher. Click **More info → Run anyway**. The full source code is available in this repository, and you can build it yourself.

### An antivirus flags the installer

A small number of engines may flag the unsigned NSIS installer as a false positive. The portable build scans clean, and the source is open for inspection. If in doubt, use the MSI or portable version, or build from source.

### Hibernate does nothing

Hibernate must be enabled in Windows. Run `powercfg /hibernate on` in an administrator terminal, then try again.

### The timer stopped when I closed the window

It did not. Closing the window hides the app to the system tray near the clock. Right-click the tray icon to open, cancel or quit.

## 🧑‍💻 Development

Requirements: [Rust](https://www.rust-lang.org), [Node.js](https://nodejs.org), Microsoft C++ Build Tools (MSVC + Windows SDK).

```bash
git clone https://github.com/sadeghfarajisf2008-cyber/shutdown-timer.git
cd shutdown-timer
npm install
npm run tauri dev     # run in development mode
npm run tauri build   # build the release installers
```

### Project structure

```
shutdown-timer/
├── src/                  # Frontend (HTML, CSS, JavaScript, no framework)
│   ├── index.html        # Main window
│   ├── styles.css        # Glass UI, themes, analog clock
│   ├── main.js           # Timer engine, automation, i18n
│   ├── mini.html         # Floating mini timer
│   ├── mini.css
│   └── mini.js
├── src-tauri/            # Rust core
│   ├── src/lib.rs        # Scheduler, tray, hotkey, Windows APIs
│   ├── icons/            # App icons
│   └── tauri.conf.json   # Window and bundle configuration
└── docs/                 # README images
```

### Tech stack

- **Rust** — fast, memory-safe native core
- **Tauri v2** — lightweight desktop shell using the system WebView (no Electron)
- **HTML · CSS · JavaScript** — glassmorphism interface without a framework

## 🗺️ Roadmap

- 32-bit (x86) and ARM64 builds
- Microsoft Store and winget distribution
- Code signing to remove the SmartScreen warning
- History of scheduled and completed actions

## 🤝 Contributing

Issues and pull requests are welcome. If you find a bug or have an idea, please open an [issue](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/issues).

## ⭐ Support the project

Shutdown Timer is free and open source. If it saves you time, starring the repository and sharing it with others helps the project grow.

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">Made with ❤️ by <a href="https://github.com/sadeghfarajisf2008-cyber">Sadegh</a></p>
