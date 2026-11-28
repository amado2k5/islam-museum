// Where Hudhud's browser checks open the game: the workspace's own Vite server (the default), or, with
// HUDHUD_RELEASE=1, the built release on this machine's local games host (tools/local-host.ts), which serves the media
// beside it when the release was built with them (npm run build:release:media). Never a hosted address.
import { startLocalHost } from "./local-host";
import { serveWorkspace } from "./serve";

export async function serveHudhud(): Promise<{ url: (query: string) => string; close: () => Promise<void> | void }> {
  if (process.env.HUDHUD_RELEASE === "1") {
    const host = await startLocalHost();
    return { url: (query) => `${host.base}/hudhud/?${query}`, close: () => host.close() };
  }
  const served = await serveWorkspace();
  return { url: (query) => `${served.base}/games/hudhud/index.html?${query}`, close: () => served.close() };
}

/** On the release host the page's own Content Security Policy forbids evaluating strings, which the checks use to read
 * the game's test hook: every context the checks open there passes over that policy. The game is not changed. */
export function forChecks<B extends { newContext(o?: object): Promise<unknown> }>(browser: B): B {
  if (process.env.HUDHUD_RELEASE !== "1") return browser;
  const open = browser.newContext.bind(browser);
  browser.newContext = ((o: object = {}) => open({ ...o, bypassCSP: true })) as B["newContext"];
  return browser;
}
