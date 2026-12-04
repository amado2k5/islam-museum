"""Print passage records (trimmed). python3 -I scripts/harvest/gh/show.py slug..."""
import sys
from pathlib import Path
root = Path(__file__).resolve().parents[3]
for s in sys.argv[1:]:
    print('===', s)
    for line in (root / 'data' / 'passage' / (s + '.yaml')).read_text(encoding='utf-8').splitlines():
        print(line[:380])
