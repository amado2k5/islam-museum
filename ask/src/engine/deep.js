// The one thing asked of a server: the numbers a larger model gives a question (docs/delegation/ask-modal-proposal.md).
// It may be asleep, down, slow or wrong, so it is never needed: null means "search as without it", and after a failure
// it is left alone for a while, so that one outage is waited for once and not at every question.
export function remoteEmbed(call, { timeout = 9000, rest = 60_000, keep = 20, now = Date.now } = {}) {
  let until = 0; const kept = new Map();
  const ask = async (question, dim) => {
    const stop = new AbortController(); let timer;
    try {
      // the race holds even for a call that does not listen to the signal
      const late = new Promise((_, no) => { timer = setTimeout(() => { stop.abort(); no(new Error("too slow")); }, timeout); });
      const v = await Promise.race([call(question, stop.signal), late]);
      if (!(v?.length === dim) || !Array.from(v).every(Number.isFinite)) throw new Error("not a vector");
      const n = Math.hypot(...v); if (!(n > 0)) throw new Error("empty vector");
      return Float32Array.from(v, (x) => x / n);
    } catch { until = now() + rest; kept.delete(question); return null; } finally { clearTimeout(timer); }
  };
  return (question, dim) => {
    if (kept.has(question)) return kept.get(question);
    if (now() < until) return Promise.resolve(null);
    const p = ask(question, dim);
    if (keep) { if (kept.size >= keep) kept.delete(kept.keys().next().value); kept.set(question, p); }
    return p;
  };
}

/** Calls `wake` at most once every `gap`, however often it is asked. A wake that fails is nobody's problem. */
export function waker(wake, { gap = 45_000, now = Date.now } = {}) {
  let last = -Infinity;
  return () => { if (now() - last < gap) return; last = now(); Promise.resolve().then(wake).catch(() => {}); };
}
