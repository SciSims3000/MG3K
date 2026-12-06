const control = '[data-game-fullscreen-toggle]';
const panel = '[data-game-play-panel]';
const activeClass = 'mg-game-fullscreen';
const focusKeys = ['id', 'data-extra', 'data-number', 'data-slot', 'data-card', 'data-remove', 'data-count', 'name'];
const focusable = 'a[href],button,input,select,textarea,[tabindex]';
const installed = new WeakSet();

export function gameFullscreenButton() {
  return '<button type="button" class="mg-game-fullscreen-toggle" data-game-fullscreen-toggle aria-pressed="false">⛶ Game fullscreen</button>';
}

/**
 * Keep the fullscreen target outside the game's replaceable HTML. The current
 * play panel is selected by markup; changing game state never swaps the target.
 */
export function installGameFullscreen(app) {
  if (installed.has(app)) return;
  installed.add(app);
  const doc = app.ownerDocument;
  const win = doc.defaultView;
  let active = false;
  let native = false;
  let exiting = false;
  let route = '';
  let scroll = [0, 0];
  let focusKey = null;

  function updateButton() {
    for (const button of app.querySelectorAll(control)) {
      const label = active ? '⊡ Exit game fullscreen' : '⛶ Game fullscreen';
      if (button.textContent !== label) button.textContent = label;
      button.setAttribute('aria-pressed', String(active));
    }
  }
  function focusControl() {
    app.querySelector(control)?.focus({preventScroll:true});
  }
  function finish({restore = true} = {}) {
    if (!active) return;
    active = false;
    native = false;
    exiting = false;
    focusKey = null;
    app.classList.remove(activeClass);
    doc.body.classList.remove(activeClass);
    updateButton();
    if (restore && win.location.hash === route) {
      win.scrollTo(...scroll);
      focusControl();
    }
  }
  async function leave({restore = true} = {}) {
    if (!active || exiting) return;
    if (doc.fullscreenElement === app && doc.exitFullscreen) {
      exiting = true;
      try {
        await doc.exitFullscreen();
      } catch {
        // A denied exit must not promise a normal page while app is native
        // fullscreen; the browser's own Escape still remains available.
        if (doc.fullscreenElement === app) {
          exiting = false;
          focusControl();
          return;
        }
      }
    }
    finish({restore});
  }
  async function enter() {
    if (!app.querySelector(panel)) return;
    route = win.location.hash;
    scroll = [win.scrollX, win.scrollY];
    active = true;
    native = false;
    app.classList.add(activeClass);
    doc.body.classList.add(activeClass);
    app.scrollTop = 0;
    updateButton();
    focusControl();

    // If the site is already fullscreen, isolate within that view instead of
    // replacing the site's fullscreen target.
    if (doc.fullscreenElement || doc.fullscreenEnabled === false || !app.requestFullscreen) return;
    try {
      await app.requestFullscreen();
      // A route change or a second press may have closed the CSS view while
      // the request was pending.
      if (!active && doc.fullscreenElement === app) {
        await doc.exitFullscreen?.();
      } else if (active) {
        native = doc.fullscreenElement === app;
      }
    } catch {
      // Unsupported, denied and embedded fullscreen all keep the CSS view.
    }
  }
  app.addEventListener('click', event => {
    const toggle = event.target.closest?.(control);
    if (!toggle || !app.contains(toggle)) return;
    if (active) void leave();
    else void enter();
  });
  doc.addEventListener('fullscreenchange', () => {
    if (doc.fullscreenElement === app && active) native = true;
    else if (native && active && !exiting) finish();
  });
  win.addEventListener('hashchange', () => { if (active) void leave({restore:false}); });
  app.addEventListener('focusin', event => {
    if (!active) return;
    const item = event.target;
    const key = focusKeys.find(attr => item.hasAttribute(attr));
    focusKey = key ? [key,item.getAttribute(key)] : null;
  });
  win.addEventListener('keydown', event => {
    if (!active) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      void leave();
      return;
    }
    if (event.key !== 'Tab') return;
    const visible = [...(app.querySelector(panel)?.querySelectorAll(focusable) ?? [])].filter(item =>
      !item.matches(':disabled') && item.tabIndex >= 0 && item.getClientRects().length
    );
    if (!visible.length) return;
    const first = visible[0], last = visible.at(-1);
    const inside = visible.includes(doc.activeElement);
    if (!inside || (!event.shiftKey && doc.activeElement === last) || (event.shiftKey && doc.activeElement === first)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }, true);
  new win.MutationObserver(() => {
    if (!active) return;
    const current = app.querySelector(panel);
    if (!current) {
      void leave({restore:false});
      return;
    }
    updateButton();
    if (!current.contains(doc.activeElement)) {
      const replacement = focusKey && [...current.querySelectorAll(focusable)].find(item =>
        item.getAttribute(focusKey[0]) === focusKey[1] && !item.matches(':disabled')
      );
      if (replacement) replacement.focus({preventScroll:true});
      else focusControl();
    }
  }).observe(app,{childList:true,subtree:true});
}
