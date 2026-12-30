// Shutdown Timer v2 - Rust core
// Sections: hidden command runner, power actions, scheduler, cancel,
// system status, mini window commands, autostart, tray, hotkey, app entry

use std::process::Command;
use std::sync::{Condvar, Mutex, OnceLock};
use std::time::{Duration, Instant};

use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{Emitter, Manager, WebviewUrl, WebviewWindowBuilder, WindowEvent};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

/// Generation counter paired with a Condvar so timer threads sleep with zero
/// CPU wakeups until either the deadline arrives or a new schedule/cancel wakes them.
static SCHEDULER: OnceLock<(Mutex<u64>, Condvar)> = OnceLock::new();

fn scheduler() -> &'static (Mutex<u64>, Condvar) {
    SCHEDULER.get_or_init(|| (Mutex::new(0), Condvar::new()))
}

// ---------------------------------------------------------------------------
// Hidden command runner
// ---------------------------------------------------------------------------

fn run_hidden(program: &str, args: &[&str]) -> Result<(), String> {
    let mut cmd = Command::new(program);
    cmd.args(args);

    #[cfg(windows)]
    cmd.creation_flags(CREATE_NO_WINDOW);

    let status = cmd
        .status()
        .map_err(|e| format!("Failed to run {program}: {e}"))?;

    if status.success() {
        Ok(())
    } else {
        Err(format!("{program} exited with {status}"))
    }
}

// ---------------------------------------------------------------------------
// Power actions
// ---------------------------------------------------------------------------

#[cfg(windows)]
fn suspend_system(hibernate: bool) -> Result<(), String> {
    use windows_sys::Win32::System::Power::SetSuspendState;
    let ok = unsafe { SetSuspendState(if hibernate { 1 } else { 0 }, 0, 0) };
    if ok != 0 {
        Ok(())
    } else {
        Err("Failed to change system power state".into())
    }
}

#[cfg(not(windows))]
fn suspend_system(_hibernate: bool) -> Result<(), String> {
    Err("Power actions are only supported on Windows".into())
}

#[cfg(windows)]
fn lock_workstation() -> Result<(), String> {
    use windows_sys::Win32::System::Shutdown::LockWorkStation;
    let ok = unsafe { LockWorkStation() };
    if ok != 0 {
        Ok(())
    } else {
        Err("Failed to lock workstation".into())
    }
}

#[cfg(not(windows))]
fn lock_workstation() -> Result<(), String> {
    Err("Lock action is only supported on Windows".into())
}

fn execute_action(mode: &str) -> Result<(), String> {
    match mode {
        // Graceful: no /f, so apps can still prompt to save work.
        "shutdown" => run_hidden("shutdown", &["/s", "/t", "0"]),
        "restart" => run_hidden("shutdown", &["/r", "/t", "0"]),
        "sleep" => suspend_system(false),
        "hibernate" => suspend_system(true),
        "lock" => lock_workstation(),
        other => Err(format!("Unknown mode: {other}")),
    }
}

// ---------------------------------------------------------------------------
// Scheduler
// ---------------------------------------------------------------------------

/// Schedule a power action after `seconds` (1 second ..= 7 days).
/// The timer lives in Rust on a monotonic clock and blocks on a Condvar,
/// so it uses zero CPU while waiting and survives Windows clock changes.
#[tauri::command]
fn schedule_action(mode: String, seconds: u64) -> Result<(), String> {
    if !(1..=7 * 24 * 60 * 60).contains(&seconds) {
        return Err("Time must be between 1 second and 7 days".into());
    }

    if !matches!(
        mode.as_str(),
        "shutdown" | "restart" | "sleep" | "hibernate" | "lock"
    ) {
        return Err(format!("Unknown mode: {mode}"));
    }

    let (lock, cvar) = scheduler();
    let generation = {
        let mut current_gen = lock.lock().unwrap_or_else(|e| e.into_inner());
        *current_gen += 1;
        cvar.notify_all();
        *current_gen
    };

    let deadline = Instant::now() + Duration::from_secs(seconds);

    std::thread::spawn(move || {
        let (lock, cvar) = scheduler();
        let mut current_gen = lock.lock().unwrap_or_else(|e| e.into_inner());

        loop {
            if *current_gen != generation {
                return; // cancelled or replaced
            }

            let now = Instant::now();
            if now >= deadline {
                drop(current_gen);
                let _ = execute_action(&mode);
                return;
            }

            let remaining = deadline - now;
            let (guard, _) = cvar
                .wait_timeout(current_gen, remaining)
                .unwrap_or_else(|e| e.into_inner());
            current_gen = guard;
        }
    });

    Ok(())
}

fn cancel_timer() {
    let (lock, cvar) = scheduler();
    {
        let mut current_gen = lock.lock().unwrap_or_else(|e| e.into_inner());
        *current_gen += 1;
        cvar.notify_all();
    }

    // Also clear any shutdown scheduled by older versions / other tools.
    let _ = run_hidden("shutdown", &["/a"]);
}

#[tauri::command]
fn cancel_action() -> Result<(), String> {
    cancel_timer();
    Ok(())
}

// ---------------------------------------------------------------------------
// System status: idle time and battery (for automation rules)
// ---------------------------------------------------------------------------

#[derive(serde::Serialize)]
struct SystemStatus {
    idle_seconds: u64,
    battery_percent: Option<u8>,
    ac_connected: bool,
}

#[cfg(windows)]
fn read_system_status() -> SystemStatus {
    use windows_sys::Win32::System::Power::{GetSystemPowerStatus, SYSTEM_POWER_STATUS};
    use windows_sys::Win32::System::SystemInformation::GetTickCount;
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetLastInputInfo, LASTINPUTINFO};

    // Seconds since the last mouse or keyboard input.
    let idle_seconds = unsafe {
        let mut info = LASTINPUTINFO {
            cbSize: std::mem::size_of::<LASTINPUTINFO>() as u32,
            dwTime: 0,
        };
        if GetLastInputInfo(&mut info) != 0 {
            let now = GetTickCount();
            (now.wrapping_sub(info.dwTime) / 1000) as u64
        } else {
            0
        }
    };

    // Battery percentage and whether AC power is connected.
    let (battery_percent, ac_connected) = unsafe {
        let mut status: SYSTEM_POWER_STATUS = std::mem::zeroed();
        if GetSystemPowerStatus(&mut status) != 0 {
            let percent = if status.BatteryLifePercent == 255 {
                None // 255 means "unknown" (for example, no battery)
            } else {
                Some(status.BatteryLifePercent)
            };
            (percent, status.ACLineStatus == 1)
        } else {
            (None, false)
        }
    };

    SystemStatus {
        idle_seconds,
        battery_percent,
        ac_connected,
    }
}

#[cfg(not(windows))]
fn read_system_status() -> SystemStatus {
    SystemStatus {
        idle_seconds: 0,
        battery_percent: None,
        ac_connected: false,
    }
}

#[tauri::command]
fn system_status() -> SystemStatus {
    read_system_status()
}

// ---------------------------------------------------------------------------
// Mini window commands (lazy creation to save WebView2 RAM on startup)
// ---------------------------------------------------------------------------

#[tauri::command]
async fn show_mini(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(mini) = app.get_webview_window("mini") {
        mini.show().map_err(|e| e.to_string())?;
        mini.set_focus().map_err(|e| e.to_string())?;
    } else {
        let mini = create_mini_window(&app).map_err(|e| e.to_string())?;
        mini.show().map_err(|e| e.to_string())?;
        mini.set_focus().map_err(|e| e.to_string())?;
    }
    let _ = app.emit("mini-visibility", true);
    Ok(())
}

#[tauri::command]
fn hide_mini(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(mini) = app.get_webview_window("mini") {
        mini.hide().map_err(|e| e.to_string())?;
    }
    let _ = app.emit("mini-visibility", false);
    Ok(())
}

// ---------------------------------------------------------------------------
// Start with Windows (per-user registry Run key, no admin rights needed)
// ---------------------------------------------------------------------------

const RUN_KEY: &str = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run";
const RUN_VALUE: &str = "ShutdownTimer";

#[tauri::command]
fn set_autostart(enabled: bool) -> Result<(), String> {
    if enabled {
        let exe = std::env::current_exe().map_err(|e| e.to_string())?;
        let value = format!("\"{}\"", exe.display());
        run_hidden(
            "reg",
            &["add", RUN_KEY, "/v", RUN_VALUE, "/t", "REG_SZ", "/d", &value, "/f"],
        )
    } else {
        // Deleting a missing value is fine; ignore the error.
        let _ = run_hidden("reg", &["delete", RUN_KEY, "/v", RUN_VALUE, "/f"]);
        Ok(())
    }
}

#[tauri::command]
fn get_autostart() -> bool {
    run_hidden("reg", &["query", RUN_KEY, "/v", RUN_VALUE]).is_ok()
}

// ---------------------------------------------------------------------------
// Window & tray helpers
// ---------------------------------------------------------------------------

#[tauri::command]
fn set_tray_tooltip(app: tauri::AppHandle, text: String) -> Result<(), String> {
    if let Some(tray) = app.tray_by_id("main-tray") {
        tray.set_tooltip(Some(text)).map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn toggle_main(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(main) = app.get_webview_window("main") {
        if main.is_visible().unwrap_or(false) {
            main.hide().map_err(|e| e.to_string())?;
        } else {
            show_main_window(&app);
        }
    }
    Ok(())
}

fn show_main_window(app: &tauri::AppHandle) {
    if let Some(main) = app.get_webview_window("main") {
        let _ = main.show();
        let _ = main.unminimize();
        let _ = main.set_focus();
    }
}

fn create_mini_window(app: &tauri::AppHandle) -> tauri::Result<tauri::WebviewWindow> {
    let mini = WebviewWindowBuilder::new(app, "mini", WebviewUrl::App("mini.html".into()))
        .title("Shutdown Timer Mini")
        .inner_size(340.0, 92.0)
        .resizable(false)
        .decorations(false)
        .transparent(true)
        .always_on_top(true)
        .skip_taskbar(true)
        .visible(false)
        .build()?;

    // Place it near the bottom-right corner of the primary monitor.
    if let Ok(Some(monitor)) = mini.primary_monitor() {
        let scale = monitor.scale_factor();
        let size = monitor.size();
        let x = size.width as f64 - 364.0 * scale;
        let y = size.height as f64 - 150.0 * scale;
        let _ = mini.set_position(tauri::PhysicalPosition::new(x, y));
    }

    Ok(mini)
}

// ---------------------------------------------------------------------------
// System tray
// ---------------------------------------------------------------------------

fn create_tray(app: &tauri::AppHandle) -> tauri::Result<()> {
    let open_item = MenuItem::with_id(app, "open", "Open Shutdown Timer", true, None::<&str>)?;
    let mini_item = MenuItem::with_id(app, "mini", "Show mini timer", true, None::<&str>)?;
    let cancel_item = MenuItem::with_id(app, "cancel", "Cancel timer", true, None::<&str>)?;
    let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;

    let menu = Menu::with_items(app, &[&open_item, &mini_item, &cancel_item, &quit_item])?;

    let mut tray = TrayIconBuilder::with_id("main-tray")
        .tooltip("Shutdown Timer")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id.as_ref() {
            "open" => show_main_window(app),
            "mini" => {
                let handle = app.clone();
                tauri::async_runtime::spawn(async move {
                    let _ = show_mini(handle).await;
                });
            }
            "cancel" => {
                cancel_timer();
                // Tell the main window to reset its UI.
                let _ = app.emit("tray-cancel", ());
            }
            "quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            // Left click opens the main window.
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show_main_window(tray.app_handle());
            }
        });

    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }

    tray.build(app)?;
    Ok(())
}

// ---------------------------------------------------------------------------
// Global hotkey: Ctrl+Shift+S shows or hides the main window
// ---------------------------------------------------------------------------

#[cfg(windows)]
fn spawn_hotkey_listener(app: tauri::AppHandle) {
    std::thread::spawn(move || {
        use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
            RegisterHotKey, MOD_CONTROL, MOD_SHIFT,
        };
        use windows_sys::Win32::UI::WindowsAndMessaging::{GetMessageW, MSG, WM_HOTKEY};

        unsafe {
            // 'S' key with Ctrl+Shift. If another app owns it, we just skip.
            if RegisterHotKey(std::ptr::null_mut(), 1, MOD_CONTROL | MOD_SHIFT, 0x53) == 0 {
                return;
            }

            let mut msg: MSG = std::mem::zeroed();
            while GetMessageW(&mut msg, std::ptr::null_mut(), 0, 0) > 0 {
                if msg.message == WM_HOTKEY {
                    let _ = app.emit("hotkey-toggle", ());
                }
            }
        }
    });
}

#[cfg(not(windows))]
fn spawn_hotkey_listener(_app: tauri::AppHandle) {}

// ---------------------------------------------------------------------------
// App entry
// ---------------------------------------------------------------------------

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            create_tray(app.handle())?;
            spawn_hotkey_listener(app.handle().clone());
            Ok(())
        })
        .on_window_event(|window, event| {
            // Closing the main window hides it to the tray instead of
            // quitting, so a running timer keeps working.
            if window.label() == "main" {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            schedule_action,
            cancel_action,
            system_status,
            show_mini,
            hide_mini,
            set_autostart,
            get_autostart,
            toggle_main,
            set_tray_tooltip
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
