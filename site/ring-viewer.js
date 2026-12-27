(() => {
  'use strict';

  const t = window.VelinLocale?.t ?? (text => text);
  const roundedCarats = window.VelinLocale?.roundedCarats ?? (text => text);

  const designs = [
    { src: 'images/ring-showcase-cognac-angle.webp', title: 'The Cognac Oval', spec: '5.02 ct oval diamond · 18k rose gold' },
    { src: 'images/ring-showcase-emerald.webp', title: 'Colorless Emerald', spec: '5.00 ct emerald-cut diamond · White gold' },
    { src: 'images/ring-showcase-cushion.webp', title: 'Yellow Cushion', spec: '5.04 ct cushion-cut diamond · Yellow gold' },
    { src: 'images/ring-showcase-blue-round.webp', title: 'Blue Round', spec: '5.00 ct round brilliant (concept) · White gold' }
  ];
  const mounted = new WeakMap();
  let viewerCount = 0;

  async function loadPhoto(design, index) {
    const image = new Image(860, 760);
    image.className = 'ring-viewer-photo';
    image.alt = t(design.title);
    image.draggable = false;
    image.src = design.src;
    await image.decode();
    return { image, index };
  }

  function labels(key) {
    return designs.map((design, index) => `<span aria-hidden="${index !== 0}">${roundedCarats(t(design[key]))}</span>`).join('');
  }

  function mount(outlet) {
    mounted.get(outlet)?.();
    const titleId = `ring-viewer-title-${++viewerCount}`;
    const first = designs[0];
    outlet.innerHTML = `
      <section class="ring-viewer" aria-labelledby="${titleId}">
        <div class="ring-viewer-copy">
          <h2 class="ring-viewer-changing-text" id="${titleId}">${labels('title')}</h2>
          <p class="ring-viewer-spec ring-viewer-changing-text">${labels('spec')}</p>
          <a class="link-line" href="#/piece/cognac-oval">${t('Explore the Cognac Oval')}</a>
        </div>
        <div class="ring-viewer-media">
          <div class="ring-viewer-stage">
            <span class="ring-viewer-visual">
              <img class="ring-viewer-photo" src="${first.src}" alt="${t(first.title)}" width="860" height="760" loading="lazy" decoding="async" draggable="false">
            </span>
          </div>
          <div class="ring-viewer-toolbox" hidden>
            <button type="button" class="ring-viewer-transform">${t('Pause photos')}</button>
          </div>
        </div>
      </section>`;

    const stage = outlet.querySelector('.ring-viewer-stage');
    const visual = stage.querySelector('.ring-viewer-visual');
    const toolbox = outlet.querySelector('.ring-viewer-toolbox');
    const toggle = toolbox.querySelector('button');
    const captions = Array.from(outlet.querySelectorAll('.ring-viewer-changing-text'), group => group.children);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    const controller = new AbortController();
    const { signal } = controller;
    const slides = [{ image: visual.querySelector('img'), index: 0 }];
    let active = 0;
    let inViewport = false;
    let visible = false;
    let playing = !reducedMotion.matches;
    let interval;
    let zoomFrame;

    function displayNext() {
      const previous = slides[active].index;
      active = (active + 1) % slides.length;
      const { image, index } = slides[active];
      for (const group of captions) {
        group[previous].setAttribute('aria-hidden', 'true');
        group[index].setAttribute('aria-hidden', 'false');
      }
      visual.replaceChildren(image);
    }

    function syncPlayback() {
      const canPlay = slides.length > 1 && playing && visible && !document.hidden;
      if (canPlay && interval === undefined) interval = setInterval(displayNext, 6000);
      if (!canPlay) {
        clearInterval(interval);
        interval = undefined;
      }
      toggle.textContent = t(playing ? 'Pause photos' : 'Play photos');
    }

    function updateZoom() {
      zoomFrame = undefined;
      if (!finePointer.matches || reducedMotion.matches || !inViewport) return;
      const { top, height } = stage.getBoundingClientRect();
      const viewport = window.innerHeight;
      const distance = Math.max(1, Math.min(viewport * .75, height * 1.15));
      const progress = Math.max(0, Math.min(1, (viewport * .9 - top) / distance));
      const eased = progress * progress * (3 - 2 * progress);
      stage.style.setProperty('--ring-photo-scale', (1 + .08 * eased).toFixed(4));
    }

    function scheduleZoom() {
      if (inViewport && finePointer.matches && !reducedMotion.matches && zoomFrame === undefined) {
        zoomFrame = requestAnimationFrame(updateZoom);
      }
    }

    window.addEventListener('scroll', scheduleZoom, { passive: true, signal });
    window.addEventListener('resize', scheduleZoom, { passive: true, signal });
    finePointer.addEventListener('change', () => {
      if (!finePointer.matches) stage.style.removeProperty('--ring-photo-scale');
      scheduleZoom();
    }, { signal });
    toggle.addEventListener('click', () => {
      playing = !playing;
      syncPlayback();
    }, { signal });
    document.addEventListener('visibilitychange', syncPlayback, { signal });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        playing = false;
        stage.style.removeProperty('--ring-photo-scale');
      }
      scheduleZoom();
      syncPlayback();
    }, { signal });

    const watch = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      visible = entry.intersectionRatio >= .2;
      scheduleZoom();
      syncPlayback();
    }, { threshold: [0, .2] });
    watch.observe(stage);

    const preload = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      preload.disconnect();
      const results = await Promise.allSettled(designs.slice(1).map((design, index) => loadPhoto(design, index + 1)));
      if (signal.aborted) return;
      for (const result of results) {
        if (result.status === 'fulfilled') slides.push(result.value);
      }
      toolbox.hidden = slides.length < 2;
      syncPlayback();
    }, { rootMargin: '320px 0px' });
    preload.observe(stage);

    function dispose() {
      if (mounted.get(outlet) !== dispose) return;
      controller.abort();
      clearInterval(interval);
      if (zoomFrame !== undefined) cancelAnimationFrame(zoomFrame);
      watch.disconnect();
      preload.disconnect();
      mounted.delete(outlet);
      outlet.replaceChildren();
    }

    mounted.set(outlet, dispose);
    return dispose;
  }

  window.VelinRingViewer = { mount };
})();
