"""Runs gen_batch.py in batches of 40 packets until nothing is left, messaging the coordinator after each batch."""
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
n = int(sys.argv[1])
while True:
    r = subprocess.run([sys.executable, '-I', str(HERE / 'gen_batch.py'), str(n), '40'], capture_output=True, text=True, cwd=ROOT)
    lines = [x for x in r.stdout.splitlines() if x.startswith(('packets', 'still'))]
    print('\n'.join(lines), flush=True)
    if r.returncode:
        print(r.stderr[-800:])
        break
    m = re.search(r'moved (\d+) passages (\d+) failed (\d+)', ' '.join(lines))
    if not m or int(m.group(1)) + int(m.group(3)) == 0:
        break
    made, fails = int(m.group(1)), int(m.group(3))
    total = made + fails
    subprocess.run([sys.executable, 'scripts/research/comms.py', 'send', '--me', 'gh-harvest', '--to', 'claude', '--subject', 'gh batch ready',
                    '--body', '%d-%d (%d packets verified in packets/verified, %d failed and left in drafting)' % (n, n + total - 1, made, fails)], cwd=ROOT, capture_output=True)
    n += total
print('next', n)
