// Shutdown Timer v2 - Rust core
// Sections: hidden command runner, power actions, scheduler, cancel,
// mini window commands, system tray, app entry

use std::process::Command;
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{Duration, Instant};

use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{Emitter, Manager, WebviewUrl, WebviewWindowBuilder, WindowEvent};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

/// Incremented on every schedule/cancel so stale timer threads exit quietly.
static GENERATION: AtomicU64 = AtomicU64::new(0);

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

fn execute_action(mode: &str) -> Result<(), String> {
    match mode {
        // Graceful: no /f, so apps can still prompt to save work.
        "shutdown" => run_hidden("shutdown", &["/s", "/t", "0"]),
        "restart" => run_hidden("shutdown", &["/r", "/t", "0"]),
        "sleep" => run_hidden("rundll32", &["powrprof.dll,SetSuspendState", "0,1,0"]),
        "hibernate" => run_hidden("rundll32", &["powrprof.dll,SetSuspendState", "1,1,0"]),
        "lock" => run_hidden("rundll32", &["user32.dll,LockWorkStation"]),
        other => Err(format!("Unknown mode: {other}")),
    }
}

// ---------------------------------------------------------------------------
// Scheduler
// ---------------------------------------------------------------------------

/// Schedule a power action after `seconds` (1 second ..= 7 days).
/// The timer lives in Rust on a monotonic clock, so changing the Windows
/// clock does not break a running countdown.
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

    let generation = GENERATION.fetch_add(1, Ordering::SeqCst) + 1;
    let deadline = Instant::now() + Duration::from_secs(seconds);

    std::thread::spawn(move || loop {
        if GENERATION.load(Ordering::SeqCst) != generation {
            return; // cancelled or replaced
        }

        let now = Instant::now();
        if now >= deadline {
            let _ = execute_action(&mode);
            return;
        }

        let remaining = deadline - now;
        std::thread::sleep(remaining.min(Duration::from_millis(200)));
    });

    Ok(())
}

fn cancel_timer() {
    GENERATION.fetch_add(1, Ordering::SeqCst);

    // Also clear any shutdown scheduled by older versions / other tools.
    let _ = run_hidden("shutdown", &["/a"]);
}

#[tauri::command]
fn cancel_action() -> Result<(), String> {
    cancel_timer();
    Ok(())
}

// ---------------------------------------------------------------------------
// Mini window commands
// ---------------------------------------------------------------------------

#[tauri::command]
fn show_mini(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(mini) = app.get_webview_window("mini") {
        mini.show().map_err(|e| e.to_string())?;
        mini.set_focus().map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn hide_mini(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(mini) = app.get_webview_window("mini") {
        mini.hide().map_err(|e| e.to_string())?;
    }
    Ok(())
}

// ---------------------------------------------------------------------------
// Window helpers
// ---------------------------------------------------------------------------

fn show_main_window(app: &tauri::AppHandle) {
    if let Some(main) = app.get_webview_window("main") {
        let _ = main.show();
        let _ = main.unminimize();
        let _ = main.set_focus();
    }
}

fn create_mini_window(app: &tauri::AppHandle) -> tauri::Result<()> {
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

    Ok(())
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
                let _ = show_mini(app.clone());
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
// App entry
// ---------------------------------------------------------------------------

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            create_mini_window(app.handle())?;
            create_tray(app.handle())?;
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
            show_mini,
            hide_mini
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
