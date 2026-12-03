// A stand-in for Neo4j's Query API: a `fetch` that answers each statement from a table of canned rows.
// `answers` maps a piece of statement text to rows (objects keyed by RETURN name) or to a function of the
// parameters. The first key found in the statement wins. Every request is recorded in `calls`.
export const VOCAB = {
  langs: ["ar", "en", "ur", "tr", "id", "fr", "es"],
  classes: { person: { ar: "شخص", en: "Person" }, work: { en: "Work" }, concept: { en: "Concept" }, group: { en: "Group" }, place: { en: "Place" }, passage: { en: "Passage" }, practice: { en: "Practice" }, question: { en: "Question" } },
  predicates: {
    student_of: { inverse: "teacher_of", label: { en: "Studied under", ar: "تتلمذ على" }, inverse_label: { en: "Taught", ar: "درّس" } },
    authored: { inverse: "authored_by", label: { en: "Authored" }, inverse_label: { en: "Authored by" } },
    mentions: { inverse: "mentioned_in", label: { en: "Mentions" }, inverse_label: { en: "Mentioned in" } },
    about: { inverse: "subject_of", label: { en: "About" }, inverse_label: { en: "Subject of" } },
    influenced: { inverse: "influenced_by", label: { en: "Influenced" }, inverse_label: { en: "Influenced by" } },
    member_of: { inverse: "has_member", label: { en: "Member of" }, inverse_label: { en: "Has member" } },
    held_by: { inverse: "holds", label: { en: "Held by" }, inverse_label: { en: "Holds" } },
  },
};
export const STATE_ROW = { rev: "abc123-1", commit: "abc123", synced_at: "2026-12-03T12:00:00Z", vocabulary: JSON.stringify(VOCAB) };

export function fakeNeo4j(answers = {}, { status = 200, error = null } = {}) {
  const calls = [];
  const table = { "v.json AS vocabulary": [STATE_ROW], ...answers };
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url: String(url), statement: body.statement, parameters: body.parameters, authorization: init.headers.authorization, maxExecutionTime: body.maxExecutionTime });
    if (error) return new Response(JSON.stringify({ errors: [error] }), { status: 400, headers: { "content-type": "application/json" } });
    if (status !== 200) return new Response("unavailable", { status });
    const key = Object.keys(table).find((k) => body.statement.includes(k));
    const rows = key ? (typeof table[key] === "function" ? table[key](body.parameters) : table[key]) : [];
    const fields = rows.length ? Object.keys(rows[0]) : [];
    return new Response(JSON.stringify({ data: { fields, values: rows.map((r) => fields.map((f) => r[f])) } }), { status: 202, headers: { "content-type": "application/json" } });
  };
  return { fetch: fetchImpl, calls };
}

export const ENV = { NEO4J_URI: "neo4j+s://example.databases.neo4j.io", NEO4J_USERNAME: "user", NEO4J_PASSWORD: "pass", NEO4J_TIER: "free", ENVIRONMENT: "test", CACHE_SECONDS: "60" };
export const person = (slug, extra = {}) => ({ id: `person/${slug}`, class: "person", slug, label: slug, label_lang: "en", label_en: slug, label_ar: null, sources: ["source/a"], degree: 3, ...extra });
