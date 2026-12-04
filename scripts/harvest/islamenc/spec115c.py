"""Second pass on enc-cards/115: each card's one-sentence brief definition ('تعريف مختصر بالموضوع') is quoted (at most 40 words, cited)
and set as the summary of a new concept page, or as a section on an existing record. Cards with a polemical subject (refutations of other
religions, doubts about women, jihad, penalties, polygyny, barriers to conversion) are not drafted here."""
import json, re
from pathlib import Path

CARDS = "islamenc.com encyclopedia cards enc-cards/115 (introduction to Islam: second pass), read from the saved pages in sources/islamenc/raw/ar/enc-cards/115"
CANARY = "{n} pages on the Islamic introduction themes (God's attributes, prophethood, the Qur'an, the merits of Islam, entering Islam, the divine perfections) are added or enriched from the islamenc.com cards; each quotes the card's one-sentence definition with its citation, attributed to the card; new pages carry Arabic and an English label only, the other languages follow in the bulk translation stage."
HONOR = re.compile(r"ﷺ|صلى الله عليه|عليه السلام|رضي الله عن|رحمه الله|\.\.\.|…")
ROOT = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed/enc-cards-115.jsonl")
CARD = {}
for l in open(ROOT, encoding="utf8"):
    c = json.loads(l)
    CARD[c["id"]] = c

# id: (slug, english label); slug starting with "@" = existing record
M = {
 "35779": ("@concept/islam-intro", ""),  # placeholder, dropped below
 "35780": ("@concept/allah", ""),
 "35786": ("@concept/al-sunna-al-nabawiyya", ""),
 "35806": ("@concept/ibada", ""),
 "35791": ("@concept/nabi-and-rasul", ""),
 "35793": ("ghayat-al-khalq", "The purpose of creation"),
 "35795": ("haqq-al-nas-ala-rabbihim", "What people are owed by their Lord"),
 "35796": ("adillat-wujud-allah", "The evidences for God's existence"),
 "35798": ("sifat-allah-taala", "God's attributes"),
 "35799": ("kamal-allah-taala", "The perfection of God"),
 "35800": ("tanazzuh-allah-an-al-naqs", "God's freedom from imperfection"),
 "35801": ("tanazzuh-allah-an-al-tajassud", "God's freedom from incarnation in creatures"),
 "35803": ("tanazzuh-an-al-sharik-wal-walad", "God's freedom from partner and offspring"),
 "35804": ("rububiyyat-allah-lil-alamin", "God's lordship over the worlds"),
 "35805": ("al-tadhkir-bi-nimat-allah", "Remembering God's blessings"),
 "35808": ("intizam-al-kawn-dalil-ala-wahdaniyyat-allah", "The order of the universe as evidence of God's oneness"),
 "35809": ("wujub-ifrad-allah-bil-ibada", "The duty to devote worship to God alone"),
 "35822": ("al-hikma-min-al-haya-al-dunya", "The wisdom of worldly life"),
 "35824": ("al-khayr-wal-shar", "Good and evil"),
 "35825": ("hajat-al-insan-ila-al-hidaya", "Human need of guidance"),
 "35826": ("haqiqat-al-ubudiyya-lillah", "The reality of servitude to God"),
 "35827": ("al-rusul-wal-nubuwwat", "The messengers and prophethood"),
 "35828": ("hajat-al-bashar-ila-al-rusul", "Humanity's need of messengers"),
 "35829": ("al-hikma-min-irsal-al-anbiya", "The wisdom of sending prophets"),
 "35830": ("wazifat-al-rusul", "The task of the messengers"),
 "35831": ("al-anbiya-bashar-mustafawn", "The prophets as chosen human beings"),
 "35832": ("wujub-al-iman-bil-rusul", "The duty to believe in the messengers"),
 "35833": ("sidquh-wa-amanatuh", "The Prophet's truthfulness and trustworthiness"),
 "35834": ("dalail-nubuwwatih", "The proofs of the Prophet's prophethood"),
 "35835": ("ma-ja-bih-min-al-huda", "The guidance the Prophet brought"),
 "35836": ("alamiyyat-risalatih", "The universality of the Prophet's message"),
 "35838": ("wujub-ittibaih", "The duty to follow the Prophet"),
 "35839": ("al-quran-wahy-min-allah", "The Qur'an as revelation from God"),
 "35842": ("al-farq-bayn-al-quran-wal-kutub-al-muharrafa", "The Qur'an compared with altered scriptures"),
 "35843": ("al-islam-din-al-anbiya", "Islam as the religion of the prophets"),
 "35844": ("al-islam-huwa-al-din-al-haqq", "Islam as the true religion"),
 "35845": ("alamiyyat-al-islam", "The universality of Islam"),
 "35846": ("mahasin-al-islam", "The merits of Islam"),
 "35847": ("mahasin-al-aqida", "The merits of the creed"),
 "35848": ("mahasin-al-ibada", "The merits of worship"),
 "35849": ("mahasin-al-akhlaq", "The merits of ethics"),
 "35850": ("mahasin-al-tashri", "The merits of legislation"),
 "35851": ("adl-al-islam", "The justice of Islam"),
 "35852": ("rahmat-al-islam", "The mercy of Islam"),
 "35854": ("muwafaqat-al-islam-lil-aql", "Islam's agreement with reason"),
 "35856": ("makanat-al-anbiya-fi-al-islam", "The standing of the prophets in Islam"),
 "35861": ("haqiqat-al-mawt", "The reality of death"),
 "35862": ("al-baath-baad-al-mawt", "Resurrection after death"),
 "35887": ("maana-al-dukhul-fi-al-islam", "The meaning of entering Islam"),
 "35888": ("al-nutq-bil-shahadatayn", "Pronouncing the two testimonies"),
 "35889": ("maana-al-shahadatayn", "The meaning of the two testimonies"),
 "35890": ("al-mubadara-wa-adam-al-taswif", "Acting without delay"),
 "35891": ("al-dukhul-fi-al-islam-qabl-taallum-al-tafasil", "Entering Islam before learning every detail"),
 "35918": ("dalalat-al-afal-ala-al-sifat", "How actions point to attributes"),
 "35919": ("qiyas-al-awla", "The a fortiori argument (qiyas al-awla)"),
 "35920": ("ithbat-al-kamal-bi-nafy-didduh", "Establishing perfection by negating its opposite"),
 "35921": ("kamal-al-haya", "The perfection of life"),
 "35922": ("kamal-al-ilm", "The perfection of knowledge"),
 "35923": ("kamal-al-qudra", "The perfection of power"),
 "35924": ("kamal-al-irada", "The perfection of will"),
 "35925": ("kamal-al-hikma", "The perfection of wisdom"),
 "35926": ("kamal-al-rahma", "The perfection of mercy"),
 "35927": ("kamal-al-adl", "The perfection of justice"),
 "35928": ("kamal-al-ghina", "The perfection of self-sufficiency"),
 "35929": ("tanzih-allah-an-al-nawm-wal-mawt", "God's freedom from sleep and death"),
 "35930": ("tanzih-allah-an-al-taab", "God's freedom from fatigue"),
}
M.pop("35779")


def first_sentence(t):
    t = t.replace("\n", " ").strip()
    m = re.split(r"(?<=[.؟])\s", t)
    s = m[0].rstrip(".") if m else t
    return s


ITEMS, NEW, EXCL = [], [], []
for cid, (slug, en) in M.items():
    c = CARD[cid]
    title = re.sub(r"^\d+\.\s*", "", c["title"])
    d = first_sentence(c["sections"][0]["text"])
    if HONOR.search(d) or len(d.split()) > 38 or len(d.split()) < 4:
        EXCL.append({"id": f"115/{cid}", "reason": "brief definition contains an honorific or ellipsis, or is longer than 38 words or shorter than 4: not quoted; held for a hand-written restatement"})
        continue
    text = f"تقول البطاقة في تعريفها المختصر: «{d}»."
    if slug.startswith("@"):
        ITEMS.append((slug[1:], [f"115/{cid}"], text))
    else:
        NEW.append(dict(slug=slug, ar=title, en=en, kind="doctrinal", cites=[f"115/{cid}"], summary_ar=text, text=text, themes="creed", wings="ideas", periods="period/prophetic-era"))
