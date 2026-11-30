"""Bounded diagnostic of the exact portable; suppress Windows crash dialogs."""
import ctypes
import os
from pathlib import Path
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
logs = root / 'tools/_perf'
scratch = root / 'tools/_runtime-portable-v456'
scratch.mkdir(exist_ok=True)
ctypes.windll.kernel32.SetErrorMode(0x8003)
env = dict(os.environ, CATTY_PROBE='1', CATTY_SOFTWARE='1',
           CATTY_PROBE_REPORT=str(logs / 'portable-diagnostic.receipt.txt'),
           ELECTRON_ENABLE_LOGGING='1', ELECTRON_ENABLE_STACK_DUMPING='1',
           ELECTRON_LOG_FILE=str(logs / 'portable-native-isolated.log'),
           TEMP=str(scratch), TMP=str(scratch))
with tempfile.TemporaryDirectory(prefix='catty-portable-diagnostic-') as cwd:
    with (logs / 'portable-diagnostic.log').open('w', encoding='utf-8') as output:
        child = subprocess.Popen([str(root/'ItsTimeToGetCatty-v4.56.0-win64.exe'),
            '--enable-logging=file', '--log-file='+str(logs/'portable-native-isolated.log'),
            '--noerrdialogs', '--disable-breakpad'],
            cwd=cwd, env=env, stdout=output, stderr=subprocess.STDOUT,
            creationflags=subprocess.CREATE_NO_WINDOW)
        print('PROBE PID', child.pid, flush=True)
        try:
            print('PROBE EXIT', child.wait(timeout=100), flush=True)
        except subprocess.TimeoutExpired:
            subprocess.run(['taskkill', '/F', '/T', '/PID', str(child.pid)], capture_output=True)
            print('PROBE DEADLINE', flush=True)
    print((logs / 'portable-diagnostic.log').read_text(encoding='utf-8', errors='replace'), flush=True)
