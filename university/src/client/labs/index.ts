// The labs. Each lab is a module in this folder that exports mount(el); the build lists the ones that exist.
import { LABS } from "virtual:labs";

export async function mount(id: string, el: HTMLElement): Promise<void> {
  const load = LABS[id];
  if (!load) { el.textContent = "This lab is in preparation."; return; }
  await (await load()).mount(el);
}
