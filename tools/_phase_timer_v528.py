"""Wrap ship_release status lines with wall-clock phase timings."""
from __future__ import annotations

import re
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STATUS = ROOT / 'tools' / '_perf' / 'SHIP_STATUS.txt'
OUT = ROOT / 'tools' / '_perf' / 'ship_v528_phase_timings.txt'
PHASE_RE = re.compile(r'^(?:RUN |DONE |FAIL |SHIP |TAKE)')


def main() -> None:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    start = time.time()
    last_t = start
    last_line = '(boot)'
    seen = ''
    phases: list[tuple[str, float]] = []
    OUT.write_text(f'phase timer started {time.strftime("%Y-%m-%dT%H:%M:%S")}\n', encoding='utf-8')
    while True:
        if STATUS.is_file():
            text = STATUS.read_text(encoding='utf-8', errors='replace')
            if text != seen:
                for line in text[len(seen):].splitlines():
                    line = line.strip()
                    if not line:
                        continue
                    now = time.time()
                    if PHASE_RE.match(line) or line.startswith('SHIP'):
                        dt = now - last_t
                        phases.append((last_line, dt))
                        msg = f'{dt:8.1f}s  after [{last_line}] -> {line}\n'
                        with OUT.open('a', encoding='utf-8') as f:
                            f.write(msg)
                        print(msg, end='', flush=True)
                        last_t = now
                        last_line = line
                    if line.startswith('SHIP PASS') or line.startswith('SHIP FAIL'):
                        total = now - start
                        with OUT.open('a', encoding='utf-8') as f:
                            f.write(f'TOTAL {total:.1f}s\n')
                            f.write('--- phases ---\n')
                            for name, sec in phases[1:]:
                                f.write(f'{sec:8.1f}s  {name}\n')
                        print(f'TOTAL {total:.1f}s', flush=True)
                        return
                seen = text
        time.sleep(2)


if __name__ == '__main__':
    main()
