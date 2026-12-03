"""Exercise a built macOS bundle. Start with DevPulse closed; leaves it closed."""
from pathlib import Path
import subprocess
import sys
import time


def command(*args):
    return subprocess.run(args, capture_output=True, text=True, check=False)


def processes():
    result = command("ps", "-axo", "pid=,ppid=,comm=")
    result.check_returncode()
    rows = [line.strip().split(None, 2) for line in result.stdout.splitlines()]
    return [(int(pid), int(parent), executable) for pid, parent, executable in rows]


def wait_for(predicate):
    for _ in range(100):
        value = predicate()
        if value:
            return value
        time.sleep(0.1)
    raise RuntimeError("Timed out while waiting for the application lifecycle")


def run():
    bundle = Path(sys.argv[1]).resolve(strict=True)
    executable = str(bundle / "Contents/MacOS/devpulse")
    app_pids = lambda: [pid for pid, _, name in processes() if name == executable]
    if any(name.endswith("/DevPulse.app/Contents/MacOS/devpulse") for _, _, name in processes()):
        raise RuntimeError("Close the running DevPulse window before starting this check.")
    for cycle in range(1, 4):
        started = time.monotonic()
        command("open", str(bundle)).check_returncode()
        pid, = wait_for(app_pids)
        window = 'tell application "System Events" to tell (first process whose unix id is ' + str(pid) + ') to get title of first window'
        wait_for(lambda: command("osascript", "-e", window).stdout.strip() == "DevPulse")
        window_seconds = time.monotonic() - started
        time.sleep(3)
        sample = command("ps", "-p", str(pid), "-o", "rss=", "-o", "%cpu=")
        sample.check_returncode()
        rss_kib, cpu = sample.stdout.split()
        listeners = command("lsof", "-nP", "-a", "-p", str(pid), "-iTCP", "-sTCP:LISTEN")
        if listeners.returncode != 1 or listeners.stdout.strip() or listeners.stderr.strip():
            raise RuntimeError("Unexpected listener or lsof failure: " + listeners.stdout + listeners.stderr)
        children = {child for child, parent, _ in processes() if parent == pid}
        command("osascript", "-e", 'tell application id "dev.perrodevs.devpulse" to quit').check_returncode()
        wait_for(lambda: not app_pids() and not children.intersection(p for p, _, _ in processes()))
        print(f"Cycle {cycle}: window {window_seconds:.2f}s, main RSS {int(rss_kib) / 1024:.1f} MiB, sampled CPU {cpu}%, zero TCP listeners, PID {pid} and {len(children)} direct children exited.", flush=True)


if __name__ == "__main__":
    run()
