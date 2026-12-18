/* Browser capabilities are progressive enhancements, never navigation gates.
   Capture requires an explicit click and the browser's own permission chooser.
   No image or URL is sent to a service by this module. */
(() => {
  const waitFor = (promise, signal, timeout = 0) => new Promise((resolve, reject) => {
    let timer;
    const finish = (action, value) => { clearTimeout(timer); signal.removeEventListener('abort', abort); action(value); };
    const abort = () => finish(reject, new DOMException('Capture cancelled', 'AbortError'));
    if (signal.aborted) { abort(); return; }
    signal.addEventListener('abort', abort, { once: true });
    if (timeout) timer = setTimeout(() => finish(reject, new DOMException('Frame unavailable', 'TimeoutError')), timeout);
    Promise.resolve(promise).then(value => finish(resolve, value), error => finish(reject, error));
  });
  document.querySelectorAll('[data-page-tools]').forEach(menu => {
    if (menu.dataset.ready) return;
    menu.dataset.ready = 'true';
    const status = menu.querySelector('[role="status"]');
    const summary = menu.querySelector('summary');
    const fullscreen = menu.querySelector('[data-tool="fullscreen"]');
    const share = menu.querySelector('[data-tool="share"]');
    const capture = menu.querySelector('[data-tool="capture"]');
    const panel = menu.querySelector('.page-tools-panel');
    let captureJob;
    addEventListener('pagehide', () => {
      if (captureJob) { captureJob.leaving = true; captureJob.controller.abort(); }
    });
    const position = () => {
      if (!menu.open) return;
      for (const property of ['position', 'left', 'right', 'top', 'bottom']) panel.style.removeProperty(property);
      // Compact navigation has its own scrollable flow. Floating menus in other
      // layouts are clamped to the viewport, independent of document direction.
      if (getComputedStyle(panel).position === 'static') { panel.style.removeProperty('max-height'); return; }
      const anchor = summary.getBoundingClientRect();
      const box = panel.getBoundingClientRect();
      const naturalHeight = panel.scrollHeight + panel.offsetHeight - panel.clientHeight;
      const below = innerHeight - anchor.bottom - 16, above = anchor.top - 16;
      const useAbove = below < Math.min(naturalHeight, 180) && above > below;
      const height = Math.max(44, Math.min(naturalHeight, innerHeight - 16, Math.max(180, useAbove ? above : below)));
      const proposed = getComputedStyle(menu).direction === 'rtl' ? anchor.left : anchor.right - box.width;
      Object.assign(panel.style, {
        position: 'fixed', left: Math.max(8, Math.min(proposed, innerWidth - box.width - 8)) + 'px', right: 'auto',
        top: Math.max(8, Math.min(useAbove ? anchor.top - height - 8 : anchor.bottom + 8, innerHeight - height - 8)) + 'px', bottom: 'auto',
        maxHeight: height + 'px',
      });
      // Resizing or browser zoom must keep the already-focused control in view.
      if (panel.contains(document.activeElement))
        document.activeElement.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    };
    const say = message => { status.textContent = message; };
    const manual = () => {
      const label = menu.querySelector('.page-tools-url');
      const input = label.querySelector('input');
      label.hidden = false;
      input.value = location.href;
      input.focus(); input.select();
      say(menu.dataset.manual);
    };
    const copy = async () => {
      try {
        if (!navigator.clipboard?.writeText) { manual(); return; }
        await navigator.clipboard.writeText(location.href);
        say(menu.dataset.copied);
      } catch { manual(); }
    };
    function syncFullscreen() {
      const active = !!document.fullscreenElement;
      fullscreen.textContent = active ? fullscreen.dataset.exit : fullscreen.dataset.enter;
      fullscreen.setAttribute('aria-pressed', String(active));
    }
    fullscreen.hidden = !(document.fullscreenEnabled && document.documentElement.requestFullscreen);
    share.hidden = typeof navigator.share !== 'function';
    menu.querySelector('[data-capture-tools]').hidden = !navigator.mediaDevices?.getDisplayMedia;
    document.addEventListener('fullscreenchange', syncFullscreen);
    syncFullscreen();
    // The School changes interface language without replacing the page or capture job.
    menu.addEventListener('page-tools:labels', () => { syncFullscreen(); say(''); });
    // Firefox may keep only the center of a focused control visible in a
    // scrollport; reveal its complete bounds in both floating and compact menus.
    panel.addEventListener('focusin', event => {
      const control = event.target.closest('button, input');
      if (control)
        control.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    });
    menu.addEventListener('toggle', position);
    addEventListener('resize', position);
    addEventListener('scroll', event => { if (!panel.contains(event.target)) position(); }, true);
    menu.addEventListener('click', async event => {
      const button = event.target.closest('[data-tool]');
      if (!button || !menu.contains(button)) return;
      say('');
      try {
        switch (button.dataset.tool) {
          case 'close': menu.open = false; summary.focus(); break;
          case 'copy': await copy(); break;
          case 'share':
            await navigator.share({ title: document.title, url: location.href });
            break;
          case 'fullscreen':
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
            syncFullscreen();
            break;
          case 'print': menu.open = false; summary.focus(); window.print(); break;
          case 'capture': {
            let stream, video;
            const job = { controller: new AbortController(), leaving: false };
            captureJob = job;
            const signal = job.controller.signal;
            const stop = () => {
              stream?.getTracks().forEach(track => track.stop());
              if (video) video.srcObject = null;
            };
            signal.addEventListener('abort', stop, { once: true });
            capture.disabled = true;
            menu.open = false;
            try {
              // Called within the click, before an await, to retain activation.
              const chosen = navigator.mediaDevices.getDisplayMedia({ video: true, audio: false, preferCurrentTab: true }).then(value => {
                // A chooser can resolve after pagehide; never retain that stream.
                if (signal.aborted) { value.getTracks().forEach(track => track.stop()); throw new DOMException('Capture cancelled', 'AbortError'); }
                stream = value;
                return value;
              });
              stream = await waitFor(chosen, signal);
              stream.getVideoTracks().forEach(track => track.addEventListener('ended', () => job.controller.abort(), { once: true }));
              video = document.createElement('video');
              video.muted = true; video.playsInline = true; video.srcObject = stream;
              await waitFor(video.play(), signal, 10000);
              if (!video.videoWidth || !video.videoHeight) throw new Error('No frame');
              const canvas = document.createElement('canvas');
              canvas.width = video.videoWidth; canvas.height = video.videoHeight;
              canvas.getContext('2d').drawImage(video, 0, 0);
              const blob = await waitFor(new Promise(resolve => canvas.toBlob(resolve, 'image/png')), signal, 10000);
              if (!blob) throw new Error('No image');
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url; link.download = `islam-museum-${new Date().toISOString().slice(0, 10)}.png`;
              document.body.append(link); link.click(); link.remove();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
              say(menu.dataset.saved);
            } finally {
              stop();
              signal.removeEventListener('abort', stop);
              if (captureJob === job) captureJob = null;
              capture.disabled = false;
              if (!job.leaving && menu.isConnected) { menu.open = true; capture.focus(); }
            }
            break;
          }
        }
      } catch (error) {
        say(error?.name === 'AbortError' || error?.name === 'NotAllowedError' ? menu.dataset.cancelled : menu.dataset.unavailable);
      }
    });
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) { event.stopPropagation(); menu.open = false; summary.focus(); }
    });
    // Keyboard users may leave a floating disclosure without clicking outside it.
    document.addEventListener('focusin', event => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
    document.addEventListener('click', event => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
    menu.hidden = false;
  });
})();
