// Shutdown Timer v2 - Rust core
// Sections: hidden command runner, power actions, scheduler, cancel, app entry

use std::process::Command;
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{Duration, Instant};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

/// Incremented on every schedule/cancel so stale timer threads exit quietly.
static GENERATION: AtomicU64 = AtomicU64::new(0);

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

/// Schedule a power action after `seconds` (1 second ..= 7 days).
/// The timer lives in Rust on a monotonic clock, so changing the Windows
/// clock does not break a running countdown. The app must stay running
/// (tray mode arrives in a later stage).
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

#[tauri::command]
fn cancel_action() -> Result<(), String> {
    GENERATION.fetch_add(1, Ordering::SeqCst);
    // Also clear any shutdown scheduled by older versions / other tools.
    let _ = run_hidden("shutdown", &["/a"]);
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![schedule_action, cancel_action])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
