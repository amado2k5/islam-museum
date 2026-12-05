# Seeing how things connect: a visitor's guide

For students, teachers and anyone curious. Written 3 December 2026. Arabic: `PUBLIC_EXPLORER_GUIDE.ar.md`.

**Status.** The pages described here have been on the live site since 4 December 2026, when the founder deployed the
graph service and the site. The workbench has its text in all seven languages; the views' labels are written in Arabic
and English and are still English in the other five. When the service does not answer, each page shows its own words,
and the Connections explorer (`/en/graph/`), which needs no service, is the way to see a record's neighbours.

**What to keep in mind.** The museum's records were drafted by AI agents from sources each record names, and most
have not been read by a human editor yet; each page says so. The pictures here show what those records state. A
missing line means no relation is on record, not that there was none.

## 1. Where to start

Open **The Living Archive** (`/en/graph/workbench/`). It opens on a finished picture, not an empty search box: the
first of five **Curated exhibits**.

| Exhibit | What it shows |
|---|---|
| The four Sunni imams, their teachers and their students | Abu Hanifa, Malik, al-Shafi'i and Ahmad ibn Hanbal, and who taught whom around them |
| The passage of philosophy and logic from Baghdad to Cordoba | From al-Kindi and al-Farabi to Ibn Rushd |
| The great lexicons and those who made them | The dictionaries of Arabic and their authors |
| Women who transmitted hadith, across the centuries | Women scholars and the people they learned from and taught |
| The scholars of al-Andalus and their networks | Ibn Hazm, Ibn Rushd, al-Zahrawi and others |

Press an exhibit's button and its picture replaces the last. Under the workbench, the same five exhibits are listed
in plain text with a link to every record in them.

## 2. Reading the picture

- **A circle is a record**: a person, a book, a place, an event, a school. Its colour is its kind; the list beside
  the picture says which colour is which.
- **A line is a relation** between two records: studied under, wrote, was born in, belongs to.
- **Click a circle** and the **Reading panel** shows its name, its dates in Hijri and Gregorian years, a short
  summary, its **Sources**, and **Open the full museum entry**.
- **Click a line** and the panel names the relation and the two records. It shows the relation's own sources when
  the record gives them, and says so when the relation rests on the record's sources instead.

## 3. The Chain of evidence

Choose **Trace a connection**, type two names (the box suggests records as you type), and press **Show**. Then set
**View** to **Chain of evidence**. The road between the two is laid out as cards in reading order:

> Step 1: Ahmad ibn Hanbal — studied under → al-Shafi'i

Each card names its sources. The line above the cards says whether this is **A direct connection** or one
**Connected through a work that mentions both**. If nothing is found, the page says "No connection is on record
within N hops": the graph holds what its sources state so far.

## 4. Moving through the centuries

Under **Filters**, **Hijri centuries** shows a small chart of how many of the records on screen fall in each
century. Move **From century** and **To century** and the picture keeps only the records of those centuries.
**Records without a date** keeps or drops the undated ones.

## 5. Other ways to look

**View** offers four readings of the same records: **Network**, **Chain of evidence**, **Journeys on the map**
(a person's places of birth, residence, travel and death, joined by lines) and **Table**.

**Views of the graph** (`/en/graph/views/`) has five more pages:

| Page | Try this |
|---|---|
| The constellation in three dimensions | Drag to turn the cloud; scroll to move in; click a point to read it |
| Generations on the line of years | Choose a scholar: teachers above, students below, each life drawn across its years |
| The grid of relations | A table of who is tied to whom; point at a square to read the relation |
| The shape of the graph | What the museum's graph is made of, by kind of record and by century |
| The graph at a glance | The best-connected records all at once; type a name in **Find on the map** |

Under every drawing, **The same as a table** lists the same records and relations for anyone who cannot use the
drawing.

## 6. Sharing and keeping

- **Copy a link to this view** copies an address that reopens exactly what is on screen.
- **Image (PNG)** saves the picture with a line naming islam.museum, the licence and the address.
- Everything is free to reuse: facts and relations are CC0; the articles on the record pages are CC BY-SA 4.0.

## 7. For a class

1. Open an exhibit. Ask: who is at the centre, and why are some circles bigger?
2. Trace a connection between two scholars the class has studied. Read the chain aloud, one card at a time.
3. Open each record's full entry and find the source it names.
4. Find something the class knows that the picture does not show. That gap is the lesson: a graph shows what its
   sources have been read for so far.

## 8. If something does not work

- **"The graph service is not answering right now."** The picture needs a service that may be resting. The exhibit
  list and the Connections explorer still work.
- **Nothing happens when you press a button.** The workbench needs JavaScript. Without it the page still lists the
  exhibits and their records.
- **A name is in another language.** Where a record has no name in your language yet, the English or Arabic name is
  shown.
