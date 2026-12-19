// The "this day" data of this page: written into it (the /today/ page, which lists whole days) or fetched once from the
// address the block names (the homepage and the Time Machine). Shared by today-client.ts and hijri-widget.ts.
let data: Promise<any> | undefined;
export function todayData(): Promise<any> {
  return (data ??= (async () => {
    const inline = document.querySelector("[data-today] script[type='application/json']");
    if (inline) return JSON.parse(inline.textContent || "{}");
    const src = document.querySelector<HTMLElement>("[data-today][data-src]")?.dataset.src;
    if (!src) return {};
    const response = await fetch(src);
    if (!response.ok) throw new Error(`today data: ${response.status}`);
    return response.json();
  })().catch((error) => { data = undefined; throw error; }));
}
