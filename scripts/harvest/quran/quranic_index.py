"""Private, searchable companion to quranic.py. Never place this database under data/."""
import csv
import io
import json
import re
import sqlite3
import tempfile
from pathlib import Path

from quranic import ARCHIVE, DATA, K, Q, ROOT, read, require

B = "18c5165a84be0cd56604864dff47c41312ed4490"


def import_index(output, corpus, words, q, api, basair):
    with tempfile.TemporaryDirectory(dir=output) as tmp:
        dbfile = Path(tmp) / "concordance.sqlite"
        with sqlite3.connect(dbfile) as db:
            db.executescript("""
                CREATE TABLE source(id TEXT PRIMARY KEY, repo TEXT, revision TEXT, licence TEXT);
                CREATE TABLE resource(source TEXT REFERENCES source(id), file TEXT, state TEXT,
                    PRIMARY KEY(source,file));
                CREATE TABLE word(seq INTEGER PRIMARY KEY, surah INTEGER, ayah INTEGER, ordinal INTEGER,
                    passage TEXT, UNIQUE(surah,ayah,ordinal));
                CREATE TABLE segment(line INTEGER PRIMARY KEY, word INTEGER REFERENCES word(seq),
                    location TEXT, pos TEXT, lemma TEXT, root TEXT, lemma_ar TEXT, root_ar TEXT,
                    sentence INTEGER, token INTEGER, head INTEGER, relation TEXT, fields TEXT);
                CREATE TABLE resource_row(source TEXT, file TEXT, line INTEGER, payload TEXT,
                    PRIMARY KEY(source,file,line), FOREIGN KEY(source,file) REFERENCES resource(source,file));
                CREATE TABLE annotation(word INTEGER PRIMARY KEY REFERENCES word(seq), morphology TEXT,
                    gloss TEXT, irab_line INTEGER);
                CREATE TABLE syntax_word(line INTEGER, word INTEGER REFERENCES word(seq));
                CREATE INDEX root_index ON segment(root_ar);
                CREATE INDEX lemma_index ON segment(lemma_ar);
                CREATE INDEX segment_word ON segment(word);
                CREATE INDEX syntax_lookup ON syntax_word(word);
                CREATE VIEW lexical_index AS SELECT w.passage,w.ordinal,s.location,s.pos,s.root_ar,
                    s.lemma_ar,s.relation,s.line FROM word w JOIN segment s ON s.word=w.seq;
            """)
            db.execute("PRAGMA foreign_keys=ON")
            db.executemany("INSERT INTO source VALUES(?,?,?,?)", [
                ("Q","NoorBayan/Quranic",Q,"MIT"),
                ("K","kaisdukes/quranic-corpus-api",K,"unverified"),
                ("B","NoorBayan/Basair",B,"Apache-2.0")])
            seq = {ref: i for i, ref in enumerate(words, 1)}
            db.executemany("INSERT INTO word VALUES(?,?,?,?,?)",
                           ((i,*ref,f"passage/quran-{ref[0]}-{ref[1]}") for ref,i in seq.items()))
            # Check the entire frozen passage inventory when running in the full museum checkout.
            actual = {p.stem for p in (ROOT / "data" / "passage").glob("quran-*-*.yaml")}
            expected = {row[0].split("/")[1] for row in db.execute("SELECT DISTINCT passage FROM word")}
            require(actual == expected, "Museum passage inventory differs from the corpus")
            db.execute("INSERT INTO resource VALUES(?,?,?)", ("Q",ARCHIVE+"!Quranic.csv","indexed"))
            rows = csv.DictReader(io.StringIO(corpus.decode("utf-16")), delimiter="\t")
            for r in rows:
                word = None if r["location"] == "_" else seq[tuple(map(int,r["location"][1:-1].split(":")[:3]))]
                values = [None if r[k] in {"_","ـ",""} else r[k] for k in ("lemma","root","lemma_ar","root_ar")]
                db.execute("INSERT INTO segment VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)", (
                    rows.line_num, word, r["location"],r["pos"],*values,r["sentence_id"],r["token_id"],
                    r["ref_token_id"],r["rel_label"],json.dumps(r,ensure_ascii=False)))
            for file in ("Quran.csv","RelLabels.csv","pos.csv"):
                name = "corpus/" + file
                db.execute("INSERT INTO resource VALUES(?,?,?)",("Q",name,"indexed"))
                rows = csv.DictReader(io.StringIO(read(q,Q,name).decode("utf-16")),delimiter="\t")
                db.executemany("INSERT INTO resource_row VALUES(?,?,?,?)",
                               (("Q",name,rows.line_num,json.dumps(r,ensure_ascii=False)) for r in rows))
            files = ("chapters.json","verses.json","irab.tsv","lemmas.txt","pause-marks.tsv","syntax.txt",
                     "translation/index.json","translation/word-by-word.txt","morphology.txt")
            resources = {f:read(api,K,DATA+f).decode("utf-8") for f in files}
            for item in json.loads(resources["translation/index.json"]):
                f = "translation/"+item["name"].lower().replace(" ","-")+".txt"
                resources[f] = read(api,K,DATA+f).decode("utf-8")
            db.execute("INSERT INTO resource VALUES(?,?,?)",("K",DATA+"quran-uthmani.xml","coordinate check only, Tanzil"))
            for file, text in resources.items():
                name = DATA + file
                db.execute("INSERT INTO resource VALUES(?,?,?)",("K",name,"indexed"))
                db.executemany("INSERT INTO resource_row VALUES(?,?,?,?)",
                               (("K",name,n,line) for n,line in enumerate(text.splitlines(),1)))
            irab = []
            for line, row in enumerate(resources["irab.tsv"].splitlines(),1):
                count = int(row.split("\t",1)[0])
                require(count > 0, f"Invalid analysis count L{line}")
                irab.extend([line]*count)
            require(len(irab)==len(seq),"Iʿrab coverage mismatch")
            db.executemany("INSERT INTO annotation VALUES(?,?,?,?)", (
                (i,*data) for i,data in enumerate(zip(resources["morphology.txt"].splitlines(),
                    resources["translation/word-by-word.txt"].splitlines(),irab,strict=True),1)))
            for line,row in enumerate(resources["syntax.txt"].splitlines(),1):
                for match in re.finditer(r"word\((\d+):(\d+):(\d+)\)",row):
                    ref = tuple(map(int,match.groups()))
                    db.execute("INSERT INTO syntax_word VALUES(?,?)",(line,seq[ref]))
            for file in ("README.md","maps.py","topic_template.py","corpus/QuranTopics.rar","corpus/story.rar"):
                raw = read(basair,B,file)
                locked = file.endswith(".rar")
                db.execute("INSERT INTO resource VALUES(?,?,?)",("B",file,"encrypted" if locked else "schema only"))
                if not locked:
                    db.executemany("INSERT INTO resource_row VALUES(?,?,?,?)",
                                   (("B",file,n,line) for n,line in enumerate(raw.decode("utf-8").splitlines(),1)))
            db.executescript("""
                CREATE VIEW root_occurrences AS
                    SELECT root_ar,lemma_ar,passage,ordinal,location,line FROM lexical_index WHERE root_ar IS NOT NULL;
                CREATE VIEW lemma_occurrences AS
                    SELECT lemma_ar,pos,passage,ordinal,location,line FROM lexical_index WHERE lemma_ar IS NOT NULL;
            """)
            require(db.execute("PRAGMA foreign_key_check").fetchone() is None,"Broken source or word link")
            require(db.execute("PRAGMA integrity_check").fetchone()[0]=="ok","SQLite integrity check failed")
            for table in ("word","segment","annotation","syntax_word","resource","resource_row"):
                print(table,db.execute("SELECT count(*) FROM "+table).fetchone()[0])
        db.close()
        dbfile.replace(output/"concordance.sqlite")
