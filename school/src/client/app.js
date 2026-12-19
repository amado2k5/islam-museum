// The school's one deferred script. Everything on the page already works as plain HTML; this
// adds the menu language, stepping, checking, optional memory, search and offline saving.
// It makes no request except for the school's own static files.
import "../../../shared/page-tools/runtime.js";
import { applyUi } from "./i18n.js";
import * as store from "./store.js";
import { initActivities } from "./activities.js";
import { initLesson } from "./lesson.js";
import { initListen } from "./listen.js";
import { initPodcast } from "./podcast.js";
import { initLanguage, initAppearance, initSettings, initMemory, renderWork, initContinue, initPractice, initSearch, initCheck, initPrint } from "./panels.js";
import { initOffline } from "./offline.js";

async function start() {
  store.init();
  initAppearance();
  await window.__school.ready;
  initSettings(); // builds its controls first, so they are translated with everything else
  applyUi(document);
  initLanguage();
  initActivities();
  initLesson();
  initCheck();
  initListen();
  initPodcast();
  initMemory();
  renderWork();
  initPractice();
  initSearch();
  initPrint();
  initContinue();
  initOffline();
  // Close the More panel with Escape or a click elsewhere, and hand focus back to its button.
  const more = document.querySelector(".tool-more");
  if (more) {
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && more.open) { more.open = false; more.querySelector("summary").focus(); } });
    document.addEventListener("click", (e) => { if (more.open && !more.contains(e.target)) more.open = false; });
  }
  document.documentElement.dataset.ready = "";
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
