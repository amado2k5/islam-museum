// Pure markup adapter: shared behavior is generated from the museum PageTools owner.
// Callers supply their own reviewed interface dictionary and optional translation markers.
export const PAGE_TOOL_KEYS = ['tools', 'fullscreen', 'exit_fullscreen', 'share', 'copy_link', 'copied', 'print', 'capture', 'capture_note', 'capture_saved', 'cancelled', 'unavailable', 'copy_manually', 'page_link', 'close'];
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
/** @param {Record<string, string>} labels
 * @param {{text?: (key: string) => string, attr?: (name: string, key: string) => string}} [options] */
export function pageTools(labels, options = {}) {
  for (const key of PAGE_TOOL_KEYS) if (typeof labels[key] !== 'string' || !labels[key].trim()) throw new Error(`Missing page-tools label: ${key}`);
  const text = options.text || (key => esc(labels[key]));
  const attr = options.attr || ((name, key) => `${name}="${esc(labels[key])}"`);
  return `<details class="page-tools" data-page-tools hidden ${attr('data-copied', 'copied')} ${attr('data-cancelled', 'cancelled')} ${attr('data-unavailable', 'unavailable')} ${attr('data-manual', 'copy_manually')} ${attr('data-saved', 'capture_saved')}>
<summary ${attr('aria-label', 'tools')} ${attr('title', 'tools')}><span aria-hidden="true">⋯</span><span class="page-tools-label">${text('tools')}</span></summary>
<div class="page-tools-panel">
<button type="button" tabindex="0" data-tool="fullscreen" ${attr('data-enter', 'fullscreen')} ${attr('data-exit', 'exit_fullscreen')} hidden>${esc(labels.fullscreen)}</button>
<button type="button" tabindex="0" data-tool="share" hidden>${text('share')}</button>
<button type="button" tabindex="0" data-tool="copy">${text('copy_link')}</button>
<button type="button" tabindex="0" data-tool="print">${text('print')}</button>
<div data-capture-tools hidden><button type="button" tabindex="0" data-tool="capture" aria-describedby="page-capture-note">${text('capture')}</button><p id="page-capture-note">${text('capture_note')}</p></div>
<label class="page-tools-url" hidden>${text('page_link')}<input type="url" readonly dir="ltr" data-page-link /></label>
<p class="page-tools-status" role="status" aria-live="polite" aria-atomic="true"></p>
<button type="button" tabindex="0" data-tool="close">${text('close')}</button>
</div></details>`;
}
