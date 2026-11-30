"""Tail ship-v528.log and stamp wall-clock deltas between RUN/SHIP lines."""
from pathlib import Path
import time

ROOT = Path(__file__).resolve().parents[1]
LOG = ROOT / 'tools' / '_perf' / 'ship-v528.log'
OUT = ROOT / 'tools' / '_perf' / 'ship_v528_phase_timings.txt'

def main():
    OUT.write_text(f'phase timer (log-tail) started {time.strftime("%Y-%m-%dT%H:%M:%S")}\n', encoding='utf-8')
    start = time.time()
    last_t = start
    last = '(boot)'
    pos = 0
    while True:
        if LOG.is_file():
            data = LOG.read_text(encoding='utf-8', errors='replace')
            if len(data) >= pos:
                chunk = data[pos:]
                pos = len(data)
                for line in chunk.splitlines():
                    line = line.strip()
                    if not (line.startswith('RUN ') or line.startswith('SHIP ')):
                        continue
                    now = time.time()
                    dt = now - last_t
                    msg = f'{dt:8.1f}s  {last}  ->  {line}\n'
                    with OUT.open('a', encoding='utf-8') as f:
                        f.write(msg)
                    print(msg, end='', flush=True)
                    last_t = now
                    last = line
                    if line.startswith('SHIP PASS') or line.startswith('SHIP FAIL'):
                        with OUT.open('a', encoding='utf-8') as f:
                            f.write(f'TOTAL {now - start:.1f}s\n')
                        print(f'TOTAL {now - start:.1f}s', flush=True)
                        return
        time.sleep(1)

if __name__ == '__main__':
    main()
