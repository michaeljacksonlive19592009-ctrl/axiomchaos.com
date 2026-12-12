/* AXIOM: shared author-page chrome. Persistent header, isolated document styles. */
(() => {
  'use strict';
  const targetOrigin = location.protocol === 'file:' ? '*' : location.origin;
  const frames = [...document.querySelectorAll('iframe[data-axiom-chrome]')];
  const spacers = new Map();
  const overlays = new WeakSet();
  const headerHeights = new Map();
  const passports = new Map();
  function styles(element, values) {
    for (const [key, value] of Object.entries(values)) {
      element.style.setProperty(key, value, 'important');
    }
  }
  function spacerFor(frame) {
    if (!spacers.has(frame)) {
      const spacer = document.createElement('div');
      spacer.setAttribute('data-axiom-chrome-spacer', '');
      spacer.setAttribute('aria-hidden', 'true');
      spacer.style.cssText = 'all:initial!important;display:block!important;margin:0!important;padding:0!important;border:0!important;';
      frame.before(spacer);
      spacers.set(frame, spacer);
    }
    return spacers.get(frame);
  }
  function pinHeader(frame) {
    const height = headerHeights.get(frame) || 150;
    document.documentElement.style.setProperty('--axiom-header-height',height+'px');
    const total = height + (passports.get(frame)?.height || 0);
    styles(spacerFor(frame), { height: total + 'px', 'block-size': total + 'px', 'padding-top': height + 'px', 'box-sizing': 'border-box' });
    styles(frame, {
      position: 'fixed', top: '0', left: '0', right: '0',
      'z-index': '2147483000', width: '100%', 'max-width': '100vw',
      'min-width': '0', margin: '0',
      height: (overlays.has(frame) ? innerHeight : height) + 'px',
      'block-size': (overlays.has(frame) ? innerHeight : height) + 'px'
    });
  }
  // The passport belongs to the article flow, not the fixed navigation iframe.
  // A shadow root isolates it from arbitrary author-page CSS.
  function placePassport(frame, doc) {
    const original = doc.querySelector('.publisher-passport');
    const spacer = spacerFor(frame);
    if (!original || !spacer.attachShadow || !doc.defaultView?.getComputedStyle) return;
    const previous = passports.get(frame);
    original.style.removeProperty('display');
    const height = original.getBoundingClientRect().height;
    const copy = original.cloneNode(true);
    const sources = [original, ...original.querySelectorAll('*')];
    const targets = [copy, ...copy.querySelectorAll('*')];
    const properties = ['display','box-sizing','font-family','font-size','font-weight',
      'font-style','line-height','letter-spacing','text-transform','text-decoration',
      'color','background-color','padding-top','padding-right','padding-bottom',
      'padding-left','margin-top','margin-right','margin-bottom','margin-left',
      'border-top','border-bottom','gap','column-gap','row-gap','align-items',
      'justify-content','flex-wrap','flex-direction','white-space'];
    sources.forEach((source, i) => {
      const computed = doc.defaultView.getComputedStyle(source);
      for (const name of properties) targets[i].style.setProperty(name, computed.getPropertyValue(name), 'important');
    });
    styles(copy, {position:'static',width:'auto','max-width':'100%',margin:'0','background-color':'#fff'});
    for (const link of copy.querySelectorAll('a[href]')) {
      link.href = new URL(link.getAttribute('href'), doc.baseURI).href;
      link.target = '_top';
    }
    const shadow = previous?.shadow || spacer.attachShadow({mode:'open'});
    shadow.replaceChildren(copy);
    passports.set(frame, {height: Number.isFinite(height) ? height : (previous?.height || 0), shadow});
    original.style.setProperty('display','none','important');
  }
  function setHeight(frame, base) {
    if (frame.dataset.axiomChrome === 'header') {
      headerHeights.set(frame, Math.ceil(Math.max(1, base)));
      pinHeader(frame);
    } else {
      styles(frame, { height: Math.ceil(Math.max(1, base)) + 'px',
        'block-size': Math.ceil(Math.max(1, base)) + 'px' });
    }
  }
  window.addEventListener('message', event => {
    const allowed = event.origin === location.origin ||
      (location.protocol === 'file:' && ['null', 'file://'].includes(event.origin));
    if (!allowed || !event.data) return;
    const frame = frames.find(x => x.contentWindow === event.source);
    if (!frame) return;
    if (event.data.protocol === 'axiom-scroll-v1') {
      const dy = Number(event.data.deltaY);
      if (Number.isFinite(dy) && Math.abs(dy) <= 100000) {
        window.scrollBy({ top: dy, left: 0, behavior: 'instant' });
      }
      return;
    }
    if (event.data.protocol !== 'axiom-chrome-v1') return;
    const base = Number(event.data.height);
    if (!Number.isFinite(base) || base < 0) return;
    if (frame.dataset.axiomChrome === 'header') {
      if (event.data.overlay) {
        overlays.add(frame);
        pinHeader(frame);
      } else {
        overlays.delete(frame);
        setHeight(frame, base);
      }
      return;
    }
    // Preserve footer/search overlay behaviour and unrestricted footer height.
    if (event.data.overlay) {
      overlays.add(frame);
      const spacer = spacerFor(frame);
      styles(spacer, { height: frame.getBoundingClientRect().height + 'px' });
      styles(frame, { position: 'fixed', top: '0', left: '0',
        'z-index': '2147483000', height: innerHeight + 'px',
        'block-size': innerHeight + 'px' });
    } else {
      overlays.delete(frame);
      spacers.get(frame)?.remove();
      spacers.delete(frame);
      frame.style.setProperty('position', 'relative', 'important');
      frame.style.removeProperty('top');
      frame.style.removeProperty('left');
      frame.style.setProperty('z-index', '1', 'important');
      setHeight(frame, base);
    }
  });
  frames.forEach(frame => {
    // A broad all:initial shorthand previously reset the measured iframe height.
    frame.style.removeProperty('all');
    styles(frame, { display: 'block', width: '100%', border: '0',
      'box-sizing': 'border-box', 'max-height': 'none' });
    if (frame.dataset.axiomChrome === 'header') {
      const initial = frame.getBoundingClientRect().height;
      headerHeights.set(frame, Number.isFinite(initial) && initial > 0 ? initial : 150);
      pinHeader(frame);
      window.addEventListener('resize', () => pinHeader(frame));
    }
    const watched = new WeakSet();
    function measureDirect() {
      if (overlays.has(frame)) return;
      try {
        const doc = frame.contentDocument;
        if (!doc?.body) return;
        const footer = frame.dataset.axiomChrome === 'footer';
        if (!footer) placePassport(frame, doc);
        const visible = doc.querySelector(footer ? '.owner-footer' : '.owner-header');
        if (!visible) return;
        const passport = doc.querySelector('.publisher-passport');
        const height = Math.ceil(Math.max(visible.getBoundingClientRect().bottom,
          passport?.getBoundingClientRect().bottom || 0) + (doc.defaultView?.scrollY || 0) + 2);
        if (Number.isFinite(height) && height > 2) setHeight(frame, height);
        if (!watched.has(doc)) {
          watched.add(doc);
          if (typeof ResizeObserver !== 'undefined') new ResizeObserver(measureDirect).observe(doc.body);
          doc.addEventListener('load', measureDirect, true);
          doc.fonts?.ready.then(measureDirect);
          window.addEventListener('resize', measureDirect);
        }
      } catch (_) {
        // file:// may deny direct access; keep the existing message bridge.
      }
    }
    const handshake = () => frame.contentWindow.postMessage(
      { protocol: 'axiom-host-v1', viewport: innerHeight }, targetOrigin);
    frame.addEventListener('load', () => { handshake(); measureDirect(); });
    handshake();
    measureDirect();
  });
})();
