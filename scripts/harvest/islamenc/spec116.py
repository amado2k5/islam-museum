"""enc-cards/116: Friday-sermon texts with no named preacher, as sermon works with the encyclopedia as the source."""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from spec_fatwa import strip_hon, isol
CARDS = "islamenc.com encyclopedia cards enc-cards/116 (Friday sermons), read from the saved pages in sources/islamenc/raw/ar/enc-cards/116"
CANARY = "{n} Friday-sermon texts of the islamenc.com encyclopedia are added as sermon pages; each records the title, the two-part structure and the topics the sermon takes up, states that the card names no preacher, and gives no wording beyond the title; Arabic with a generic English label only, the other languages follow in the bulk translation stage."
SENSITIVE = False
ITEMS = []
NEW = []
for l in open("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed/enc-cards-116.jsonl", encoding="utf8"):
    c = json.loads(l)
    title = isol(strip_hon(re.sub(r"[﴿﴾]", "", c["title"]))).replace("..", " ").strip()
    labs = [s["label"] for s in c["sections"]]
    two = "الخطبة الأولى" in " ".join(labs) and "الخطبة الثانية" in " ".join(labs)
    size = sum(len(s["text"]) for s in c["sections"])
    t = f"خطبة جمعة في موسوعة المحتوى الإسلامي عنوانها {title}، " + ("من خطبتين تفتتح كل منهما بمقدمة" if two else "بنصها الكامل") + f"، يبلغ نصها نحو {size // 6} كلمة. لا تذكر البطاقة خطيبًا مسمى ولا تاريخًا ولا مكانًا، ولا ينقل المتحف نص الخطبة، وينسب موضوعها إلى الموسوعة. تقول الموسوعة بصوتها الوعظي إنها خطبة في هذا الموضوع."
    t = isol(t)
    slug = f"khutba-islamenc-{c['id']}"
    data = f'''id: work/{slug}
class: work
kind: sermon
label: {{ ar: "{title.replace('"', "'")}", en: "Islamic Content Encyclopedia Friday sermon 116/{c['id']}" }}
summary:
  ar: "{t.replace('"', "'")} {{cite:islamenc 116/{c['id']}}}"
wings: [words]
publisher: group/islamenc-answer-service
url: "https://islamenc.com/ar/enc-cards/116/card/{c['id']}"
languages: [ar]
sources: [source/islamenc]
status: {{ review: draft, completeness: 1, generated_by: "Claude (claude-sonnet-5-5), lane islamenc, 3 December 2026" }}
provenance:
  generated_by: "Claude (claude-sonnet-5-5), subagent islamenc-harvest, Claude Code"
  model: claude-sonnet-5-5
  run: islamenc-khutba
  layer: own-research
  source: "islamenc.com card 116/{c['id']} read from the saved page on 3 December 2026; title and structure only; Arabic only"
'''
    NEW.append(dict(cls="work", slug=slug, cites=[f"116/{c['id']}"], summary_ar=t, text=t, data_raw=data, ar=title, en=""))
