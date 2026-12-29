<p align="center">
  <img src="docs/hero.png" alt="Shutdown Timer" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/latest">
    <img src="https://img.shields.io/github/v/release/sadeghfarajisf2008-cyber/shutdown-timer?style=for-the-badge&color=e94560" alt="Release" />
  </a>
  <a href="https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases">
    <img src="https://img.shields.io/github/downloads/sadeghfarajisf2008-cyber/shutdown-timer/total?style=for-the-badge&color=ff7a59" alt="Downloads" />
  </a>
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-0078D6?style=for-the-badge" alt="Platform" />
  <img src="https://img.shields.io/badge/Built%20with-Tauri%20%2B%20Rust-FFC131?style=for-the-badge" alt="Built with" />
</p>

**A modern, lightweight power timer for Windows.** Schedule shutdown, restart, sleep, hibernate or lock — by countdown, exact clock time, weekly schedule, idle time or battery level. Beautiful glass interface, Persian and English, and a tiny ~1.4 MB installer.

⬇️ [Download](#-download) · ✨ [Features](#-features) · 🚀 [Usage](#-usage) · 🛠️ [Build from source](#️-build-from-source)

---

## ✨ Features

|  |  |
| --- | --- |
| ⏻ **Five modes** | Shutdown, Restart, Sleep, Hibernate and Lock |
| 🕰️ **Analog clock picker** | Google Clock style dial for exact-time scheduling |
| 🔁 **Weekly repeat** | Repeat an exact-time schedule on selected days |
| 💤 **Idle detection** | Run the action after no mouse or keyboard input |
| 🔋 **Battery rule** | Run the action when battery falls to a chosen level |
| 🖥️ **System tray** | Closing the window keeps the timer running in the tray |
| 🪟 **Floating mini timer** | Always-on-top countdown with pause, +10 and cancel |
| ⚠️ **Safety first** | 60-second warning, snooze, pause/resume and instant cancel |
| 🌐 **Persian + English** | Full RTL layout with one click |
| 🎨 **Light and dark** | Glassmorphism themes with saved settings |
| ⌨️ **Global hotkey** | Ctrl+Shift+S shows or hides the window anywhere |
| 🪶 **Lightweight** | ~1.4 MB installer, minimal RAM thanks to the Rust core |
| 🔒 **No tracking** | Fully offline — no accounts, no telemetry, no ads |

## ⬇️ Download

Grab the latest version from the [**Releases**](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/latest) page:

| File | Description |
| --- | --- |
| **Setup (.exe)** | Recommended installer |
| **MSI** | For managed or enterprise installs |
| **Portable (.exe)** | No installation needed |

> Windows 10 and 11, 64-bit. SmartScreen may show a warning because the app is not code-signed yet.
> Click **More info → Run anyway** to continue. The full source code is available in this repository.

## 🚀 Usage

1. Pick a mode: **Shutdown**, **Restart**, **Sleep**, **Hibernate** or **Lock**.
2. Choose **Countdown** for a duration, or **At time** and set the analog clock.
3. Press **Start**. The ring and countdown show the remaining time.
4. Open **Automation** for weekly repeat, idle detection, battery rule and start with Windows.
5. Changed your mind? **Pause**, **+10 min** or **Cancel** at any moment.

## 🧠 How it works

- The scheduler lives in **Rust** on a monotonic clock, so changing the Windows clock does not break a running countdown.
- Idle time and battery status come directly from Windows APIs (`GetLastInputInfo`, `GetSystemPowerStatus`).
- Shutdown and restart are graceful — apps can still prompt to save your work.

## 🛠️ Build from source

Requirements: [Rust](https://www.rust-lang.org), [Node.js](https://nodejs.org), Microsoft C++ Build Tools (MSVC + Windows SDK).

```bash
git clone https://github.com/sadeghfarajisf2008-cyber/shutdown-timer.git
cd shutdown-timer
npm install
npm run tauri dev     # run in development mode
npm run tauri build   # build the release installers
```

Installers are generated in `src-tauri/target/release/bundle/`.

## 📁 Project structure

```
shutdown-timer/
├── src/                  # Frontend (HTML, CSS, JavaScript)
│   ├── index.html        # Main window
│   ├── styles.css        # Glass UI, themes, clock picker
│   ├── main.js           # Timer, automation, i18n
│   ├── mini.html         # Floating mini timer
│   ├── mini.css
│   └── mini.js
├── src-tauri/            # Rust core
│   ├── src/lib.rs        # Scheduler, tray, hotkey, automation APIs
│   ├── icons/            # App icons
│   └── tauri.conf.json   # Window and bundle configuration
└── docs/                 # README images
```

## 🧰 Tech stack

- **Rust** — fast, memory-safe native core
- **Tauri v2** — lightweight desktop shell using the system WebView (no Electron)
- **HTML · CSS · JavaScript** — glassmorphism user interface, no framework

## 🗺️ Roadmap

- 32-bit (x86) and ARM64 builds
- Microsoft Store and winget distribution
- Code signing to remove the SmartScreen warning
- History of scheduled and completed actions

## 🤝 Contributing

Issues and pull requests are welcome. If you find a bug or have an idea, feel free to open an [issue](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/issues).

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

Made with ❤️ by [Sadegh](https://github.com/sadeghfarajisf2008-cyber)

⭐ If you find this project useful, consider giving it a star!
