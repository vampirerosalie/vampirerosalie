export function installFullscreen() {
  const root = document.documentElement;
  const button = document.getElementById('fullscreen');
  const active = () => root.hasAttribute('data-hotel-fullscreen');
  const native = () => document.fullscreenElement || document.webkitFullscreenElement;
  let wasNative = false;
  let touchEntry = false;
  button.addEventListener('pointerdown', e => { touchEntry = e.pointerType === 'touch'; });
  function setView(on) {
    if (active() !== on) {
      const y = on ? window.scrollY : document.body.scrollTop;
      root.toggleAttribute('data-hotel-fullscreen', on);
      if (on) document.body.scrollTop = y;
      else window.scrollTo(0, y);
    }
    button.textContent = on ? 'Exit full screen' : 'Full screen';
    button.setAttribute('aria-pressed', String(on));
  }
  setView(false);
  button.addEventListener('click', async () => {
    const on = !active();
    setView(on);
    try {
      if (on) {
        if (root.requestFullscreen) await root.requestFullscreen({navigationUI:'hide'});
        else root.webkitRequestFullscreen?.();
      } else if (native()) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        await exit?.call(document);
      }
    } catch {
      // The independent game viewport also works in browsers without native fullscreen.
    }
  });
  function syncNative() {
    if (native()) setView(true);
    else if (wasNative && !touchEntry && !matchMedia('(pointer: coarse)').matches) setView(false);
    wasNative = Boolean(native());
  }
  for (const event of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(event,syncNative);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && active() && !native() && !document.querySelector('dialog[open]')) setView(false);
  });

  // Cancel only a vertical pull beyond the last available scroll area. A text
  // field or an open evidence sheet gets to consume its own swipe first.
  let last;
  document.addEventListener('touchstart', e => {
    last = active() && e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  document.addEventListener('touchmove', e => {
    if (!active() || !last || e.touches.length !== 1 || window.visualViewport?.scale > 1) return;
    const touch = e.touches[0], dy = touch.clientY - last.clientY, dx = touch.clientX - last.clientX;
    last = touch;
    if (!dy || Math.abs(dy) <= Math.abs(dx)) return;
    for (const el of e.composedPath()) {
      if (!(el instanceof HTMLElement)) continue;
      if (el.matches('input[type=range],select,[data-room-key][draggable=true]')) return;
      if (/auto|scroll/.test(getComputedStyle(el).overflowY) &&
          (dy > 0 ? el.scrollTop > 0 : el.scrollHeight - el.clientHeight - el.scrollTop > 1)) return;
      if (el === document.body || el.matches('dialog[open]')) break;
    }
    if (e.cancelable) e.preventDefault();
  }, {passive:false});
}
