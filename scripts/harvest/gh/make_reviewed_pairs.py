"""Writes scripts/harvest/gh/reviewed_pairs.tsv from the pair table: every (work, cited source) pair a page may print, reviewed once by
eye on 3 Dec 2026 (verdict ok), and the pairs that name a work but cite another book (verdict deny). python3 -I scripts/harvest/gh/make_reviewed_pairs.py"""
import csv
from pathlib import Path

HERE = Path(__file__).resolve().parent
TABLE = '/Volumes/exmicroSD/islam-museum-harvest/gh-harvest/tables/work_source_pairs.tsv'

DENY = {
    ('al-matalib-al-aliya-ibn-taymiyya', 'matalib-aliya-qasim-v13'): "source is Ibn Hajar's al-Matalib al-Aliya, a different book from the work card",
    ('al-jami-al-saghir-suyuti', 'sahih-jami-saghir-maktab-islami-1988'): "source is al-Albani's Sahih al-Jami al-Saghir, a different book",
    ('al-muqaddima', 'muqaddima-ibn-salah-itr'): "source is Ibn al-Salah's Muqaddima on hadith sciences; the work is Ibn Khaldun's",
    ('al-mutalif-wa-al-mukhtalif', 'tawil-mukhtalif-al-hadith-asfar-1999'): "source is Ibn Qutayba's Tawil Mukhtalif al-Hadith, a different book",
    ('ibana-al-kubra-ibn-batta', 'al-ibana-ashari-dar-ibn-zaydun'): "source is al-Ash'ari's al-Ibana, a different book from Ibn Batta's al-Ibana al-Kubra",
    ('tabaqat-al-fuqaha-al-shafiiyya', 'tabaqat-shafiiyya-subki'): "source is al-Subki's Tabaqat al-Shafi'iyya al-Kubra, a different book",
    ('al-musnad-work', 'musnad-ahmad'): "the work card is an unnamed 'al-Musnad'; the source is Ahmad's Musnad: not established",
}

rows = list(csv.DictReader(open(TABLE, encoding='utf-8'), delimiter='\t'))
out = []
seen = set()
for r in rows:
    k = (r['work'], r['source'])
    seen.add(k)
    out.append((r['work'], r['source'], 'deny' if k in DENY else 'ok', DENY.get(k, r['reason'])))
for k, why in DENY.items():
    if k not in seen:
        out.append((k[0], k[1], 'deny', why))
with open(HERE / 'reviewed_pairs.tsv', 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f, delimiter='\t')
    w.writerow(['work', 'source', 'verdict', 'note'])
    w.writerows(sorted(out))
print(len(out), sum(1 for o in out if o[2] == 'deny'))
