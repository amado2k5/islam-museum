// "Listen": reads the current step aloud with a voice that is already on the device.
// Only voices the browser marks as local are used, so no text is sent to a speech service.
// Arabic Qur'an text is never read by a machine voice: a recitation is a different thing.
import { label } from "./i18n.js";

export function initListen() {
  const btn = document.querySelector('[data-lb="listen"]');
  const synth = window.speechSynthesis;
  if (!btn || !synth || typeof SpeechSynthesisUtterance === "undefined") return;
  if (document.documentElement.hasAttribute("data-lowdata")) return;
  let voice = null, speaking = false;
  const findVoice = () => {
    const local = synth.getVoices().filter((v) => v.localService && /^en(-|_|$)/i.test(v.lang));
    voice = local.find((v) => v.default) ?? local[0] ?? null;
    btn.hidden = !voice;
  };
  findVoice();
  synth.addEventListener?.("voiceschanged", findVoice);

  const textOf = (step) => {
    const copy = step.cloneNode(true);
    for (const el of copy.querySelectorAll('[lang="ar"], details:not([open]), button, .step-go, .js-only, .credit, .recite-note, input, svg, .act-out')) el.remove();
    return [...copy.querySelectorAll("h2, h3, p, li, legend, dt, dd, label, summary")].map((el) => el.textContent.replace(/\s+/g, " ").trim()).filter(Boolean);
  };
  const stop = () => { synth.cancel(); speaking = false; btn.setAttribute("aria-pressed", "false"); btn.lastElementChild.replaceWith(label("lesson.listen")); };
  btn.addEventListener("click", () => {
    if (speaking) return stop();
    const step = document.querySelector(".step.is-current") ?? document.querySelector(".step");
    if (!step || !voice) return;
    const parts = textOf(step);
    speaking = true; btn.setAttribute("aria-pressed", "true"); btn.lastElementChild.replaceWith(label("lesson.stopListening"));
    parts.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = 0.95;
      if (i === parts.length - 1) u.onend = stop;
      u.onerror = stop;
      synth.speak(u);
    });
  });
  document.addEventListener("school:step", () => { if (speaking) stop(); });
  window.addEventListener("pagehide", () => synth.cancel());
}
