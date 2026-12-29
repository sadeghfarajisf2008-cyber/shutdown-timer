use std::os::windows::process::CommandExt;
use std::process::Command;
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::Duration;

const CREATE_NO_WINDOW: u32 = 0x0800_0000;
static GENERATION: AtomicU64 = AtomicU64::new(0);

fn run_command(program: &str, args: &[&str]) -> Result<(), String> {
    let output = Command::new(program)
        .args(args)
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .map_err(|e| format!("Failed to run {program}: {e}"))?;

    if output.status.success() {
        Ok(())
    } else {
        let message = String::from_utf8_lossy(&output.stderr).trim().to_string();
        if message.is_empty() {
            Err(format!("Windows rejected the {program} command"))
        } else {
            Err(message)
        }
    }
}

#[tauri::command]
fn schedule_action(mode: String, minutes: u64) -> Result<(), String> {
    if minutes == 0 || minutes > 1440 {
        return Err("Minutes must be between 1 and 1440".to_string());
    }

    // Invalidate any previous sleep timer and cancel any previous shutdown.
    let generation = GENERATION.fetch_add(1, Ordering::SeqCst) + 1;
    let _ = run_command("shutdown", &["/a"]);

    let seconds = (minutes * 60).to_string();

    match mode.as_str() {
        "shutdown" => run_command(
            "shutdown",
            &["/s", "/t", &seconds, "/c", "Shutdown scheduled by Shutdown Timer"],
        ),
        "restart" => run_command(
            "shutdown",
            &["/r", "/t", &seconds, "/c", "Restart scheduled by Shutdown Timer"],
        ),
        "sleep" => {
            std::thread::spawn(move || {
                for _ in 0..(minutes * 60) {
                    std::thread::sleep(Duration::from_secs(1));
                    if GENERATION.load(Ordering::SeqCst) != generation {
                        return; // Cancelled or replaced.
                    }
                }
                let _ = run_command(
                    "rundll32",
                    &["powrprof.dll,SetSuspendState", "0,1,0"],
                );
            });
            Ok(())
        }
        _ => Err(format!("Unknown mode: {mode}")),
    }
}

#[tauri::command]
fn cancel_action() -> Result<(), String> {
    // Invalidate any sleep timer, then cancel any scheduled shutdown/restart.
    GENERATION.fetch_add(1, Ordering::SeqCst);
    let _ = run_command("shutdown", &["/a"]);
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![schedule_action, cancel_action])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}