<div align="center">

<img src="docs/hero.png" alt="Shutdown Timer" width="100%" />

<br />

[![Release](https://img.shields.io/github/v/release/sadeghfarajisf2008-cyber/shutdown-timer?style=for-the-badge&color=e94560)](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases)
[![Downloads](https://img.shields.io/github/downloads/sadeghfarajisf2008-cyber/shutdown-timer/total?style=for-the-badge&color=5865f2)](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases)
![Platform](https://img.shields.io/badge/Windows-10%20%7C%2011-0078d6?style=for-the-badge)
![Built with](https://img.shields.io/badge/Tauri%20%2B%20Rust-ff7a59?style=for-the-badge)

**A modern, lightweight shutdown timer for Windows.**
Schedule your PC to shut down, restart, or sleep — with a beautiful glassmorphism interface and a tiny 1.4 MB installer.

[⬇️ Download](#-download) · [✨ Features](#-features) · [🚀 Usage](#-usage) · [🛠️ Build from source](#️-build-from-source)

</div>

---

## ✨ Features

| | |
|---|---|
| ⏻ **Three modes** | Shutdown, Restart, and Sleep |
| 🎨 **Glassmorphism UI** | Dark glass cards, animated glow, and smooth hover effects |
| ⭕ **Progress ring** | Live countdown with an animated circular progress indicator |
| ⚡ **Quick presets** | One click for 5, 15, 30, 60, or 120 minutes |
| 🎚️ **Custom timer** | Slider or manual input, from 1 to 1440 minutes |
| ✕ **Instant cancel** | Cancel a scheduled action at any time with one click |
| 🪶 **Lightweight** | ~1.4 MB installer, minimal RAM and CPU usage thanks to the Rust core |
| 🔒 **No tracking** | Fully offline — no accounts, no telemetry, no ads |

## ⬇️ Download

Grab the latest version from the [**Releases**](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases) page, or use a direct link:

| File | Description | Size |
|---|---|---|
| [Shutdown-Timer-v1.0.0-x64-setup.exe](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/download/v1.0.0/Shutdown-Timer-v1.0.0-x64-setup.exe) | Recommended installer | 1.51 MB |
| [Shutdown-Timer-v1.0.0-x64.msi](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/download/v1.0.0/Shutdown-Timer-v1.0.0-x64.msi) | MSI installer | 2.29 MB |
| [Shutdown-Timer-v1.0.0-x64-portable.exe](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/releases/download/v1.0.0/Shutdown-Timer-v1.0.0-x64-portable.exe) | Portable — no installation needed | 7.77 MB |

> ⚠️ Windows SmartScreen may show a warning because the app is not code-signed yet.
> Click **More info → Run anyway** to continue. The full source code is available in this repository.

## 🚀 Usage

1. Pick a mode: **Shutdown**, **Restart**, or **Sleep**.
2. Click a preset (5–120 minutes), or set a custom time with the slider and press **Start**.
3. The countdown and progress ring show the remaining time.
4. Changed your mind? Press **Cancel** at any moment.

## 🧠 How it works

- **Shutdown / Restart** use the native Windows `shutdown` command with a timer, so the schedule is handled by Windows itself.
- **Sleep** runs a lightweight background thread in Rust that waits for the chosen time and then calls the Windows `SetSuspendState` API.
- Starting a new timer automatically cancels the previous one, so schedules never conflict.

## 🛠️ Build from source

Requirements:

- [Rust](https://www.rust-lang.org/tools/install)
- [Node.js](https://nodejs.org/)
- Microsoft C++ Build Tools (MSVC + Windows SDK)

```bash
git clone https://github.com/sadeghfarajisf2008-cyber/shutdown-timer.git
cd shutdown-timer
npm install

npm run tauri dev     # run in development mode
npm run tauri build   # build the release installers
```

Installers are generated in `src-tauri/target/release/bundle/`.

## 📁 Project structure

```text
shutdown-timer/
├── src/                  # Frontend (HTML, CSS, JavaScript)
│   ├── index.html
│   ├── styles.css
│   └── main.js
├── src-tauri/            # Rust core
│   ├── src/lib.rs        # schedule_action / cancel_action commands
│   ├── icons/            # App icons
│   └── tauri.conf.json   # Window and bundle configuration
└── docs/                 # README images
```

## 🧰 Tech stack

- **[Rust](https://www.rust-lang.org/)** — fast, memory-safe native core
- **[Tauri v2](https://tauri.app/)** — lightweight desktop shell using the system WebView (no Electron)
- **HTML · CSS · JavaScript** — glassmorphism user interface

## 🗺️ Roadmap

- [ ] Schedule by exact clock time (e.g. 23:30)
- [ ] Warning notification 1 minute before the action
- [ ] Minimize to system tray
- [ ] Persian / English language switch
- [ ] Light theme

## 🤝 Contributing

Issues and pull requests are welcome. If you find a bug or have an idea, feel free to open an [issue](https://github.com/sadeghfarajisf2008-cyber/shutdown-timer/issues).

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

Made with ❤️ by [Sadegh](https://github.com/sadeghfarajisf2008-cyber)

⭐ If you find this project useful, consider giving it a star!

</div>
