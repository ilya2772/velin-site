(() => {
  'use strict';

  const atlas = { src: 'images/ring-viewer-orbit.webp', columns: 4, rows: 4 };
  const frameCount = atlas.columns * atlas.rows;
  const mounted = new WeakMap();
  let viewerCount = 0;

  async function loadImage(source) {
    const image = new Image();
    image.src = source;
    await image.decode();
    return image;
  }

  function mountTransformations(stage, toolbox, resetRotation, signal) {
    const button = toolbox.querySelector('.ring-viewer-transform');
    if (!button) return null;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const layer = stage.querySelector('.ring-viewer-transformations');
    const copy = stage.closest('.ring-viewer').querySelector('.ring-viewer-copy');
    const designs = [
      { src: 'images/ring-viewer-emerald.webp', title: 'Colorless Emerald', spec: 'Emerald-cut diamond · White gold' },
      { src: 'images/ring-viewer-cushion.webp', title: 'Yellow Cushion', spec: 'Cushion-cut diamond · Yellow gold' },
      { src: 'images/ring-viewer-blue-round.webp', title: 'Blue Round', spec: 'Round brilliant · White gold' }
    ];
    let pictures;
    let labels;
    let active = 0;
    let playing = !reducedMotion.matches;
    let visible = false;
    let interval;
    let fade;

    function createLabels(element, variants) {
      const frames = [element.textContent, ...variants].map((text, index) => {
        const label = document.createElement('span');
        label.textContent = text;
        label.setAttribute('aria-hidden', String(index !== 0));
        return label;
      });
      element.classList.add('ring-viewer-changing-text');
      element.replaceChildren(...frames);
      return frames;
    }

    function select(index) {
      for (const group of labels) {
        group[active].setAttribute('aria-hidden', 'true');
        group[index].setAttribute('aria-hidden', 'false');
      }
      active = index;
    }

    function displayNext() {
      const previous = pictures[active];
      select((active + 1) % pictures.length);
      const next = pictures[active];
      fade?.cancel();
      if (reducedMotion.matches) {
        layer.replaceChildren(...(next ? [next] : []));
        return;
      }

      layer.replaceChildren(...[previous, next].filter(Boolean));
      const animation = (next || previous).animate(
        { opacity: next ? [0, 1] : [1, 0] },
        { duration: 620, easing: 'ease-in-out', fill: 'both' }
      );
      fade = animation;
      animation.onfinish = () => {
        if (fade !== animation) return;
        layer.replaceChildren(...(next ? [next] : []));
        animation.cancel();
        fade = undefined;
      };
    }

    function syncPlayback() {
      const canPlay = pictures && playing && visible && !document.hidden && !stage.hasAttribute('data-turned');
      if (canPlay && interval === undefined) interval = setInterval(displayNext, 6000);
      if (!canPlay) {
        clearInterval(interval);
        interval = undefined;
      }
      button.textContent = playing ? 'Pause changes' : 'Play changes';
    }

    function reset() {
      playing = false;
      if (active !== 0) select(0);
      fade?.cancel();
      fade = undefined;
      layer.replaceChildren();
      syncPlayback();
    }

    button.addEventListener('click', () => {
      const enable = !playing;
      if (enable && stage.hasAttribute('data-turned')) resetRotation();
      playing = enable;
      syncPlayback();
    }, { signal });
    document.addEventListener('visibilitychange', syncPlayback, { signal });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) reset();
    }, { signal });

    const rotation = new MutationObserver(() => {
      if (stage.hasAttribute('data-turned')) reset();
      else syncPlayback();
    });
    rotation.observe(stage, { attributeFilter: ['data-turned'] });

    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .2;
      syncPlayback();
    }, { threshold: .2 });
    watch.observe(stage);

    const preload = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      preload.disconnect();
      Promise.all(designs.map(({ src }) => loadImage(src))).then(variants => {
        if (signal.aborted) return;
        for (const image of variants) image.alt = '';
        pictures = [null, ...variants];
        labels = [
          createLabels(copy.querySelector('h2'), designs.map(({ title }) => title)),
          createLabels(copy.querySelector('.ring-viewer-spec'), designs.map(({ spec }) => spec))
        ];
        button.hidden = false;
        toolbox.hidden = false;
        syncPlayback();
      }).catch(() => {
        // Keep the original ring available if any transformation frame fails to load.
      });
    }, { rootMargin: '320px 0px' });
    preload.observe(stage);

    signal.addEventListener('abort', () => {
      clearInterval(interval);
      fade?.cancel();
      watch.disconnect();
      preload.disconnect();
      rotation.disconnect();
    }, { once: true });
    return { reset };
  }

  function mount(outlet, { compact = false } = {}) {
    mounted.get(outlet)?.();
    const titleId = `ring-viewer-title-${++viewerCount}`;
    const helpId = `ring-viewer-help-${viewerCount}`;
    outlet.innerHTML = `
      <section class="ring-viewer${compact ? ' ring-viewer--compact' : ''}" ${compact ? 'aria-label="Ring rotation"' : `aria-labelledby="${titleId}"`}>
        ${compact ? '' : `
          <div class="ring-viewer-copy">
            <h2 id="${titleId}">The Cognac Oval</h2>
            <p class="ring-viewer-spec">5.02 ct oval diamond · 18k rose gold</p>
            <a class="link-line" href="#/piece/cognac-oval">Explore the Cognac Oval</a>
          </div>`}
        <div class="ring-viewer-media">
          <div class="ring-viewer-stage">
            <div class="ring-viewer-visual">
              <img class="ring-viewer-photo" src="images/ring-viewer-poster.webp" alt="Cognac oval diamond with tapered baguettes in rose gold" width="860" height="760" loading="lazy" decoding="async" draggable="false">
              ${compact ? '' : '<div class="ring-viewer-transformations" aria-hidden="true"></div>'}
              <div class="ring-viewer-frames" aria-hidden="true"></div>
            </div>
          </div>
          <div class="ring-viewer-toolbox" hidden>
            <p id="${helpId}" class="ring-viewer-accessible">Use the left and right arrow keys to view each angle. Press Home to return to the original photograph.</p>
            <p class="ring-viewer-hint" aria-hidden="true"><span class="ring-viewer-instruction-desktop">Drag to turn</span><span class="ring-viewer-instruction-touch">Swipe to turn</span></p>
            <div class="ring-viewer-actions">
              ${compact ? '' : '<button type="button" class="ring-viewer-transform" hidden>Pause changes</button>'}
              <button type="button" class="ring-viewer-toggle" data-autoplay="off">
                <span class="ring-viewer-toggle-mark" aria-hidden="true"></span><span class="ring-viewer-toggle-label">Play rotation</span>
              </button>
              <button type="button" class="ring-viewer-reset">Reset view</button>
            </div>
          </div>
        </div>
      </section>`;

    const stage = outlet.querySelector('.ring-viewer-stage');
    const original = stage.querySelector('.ring-viewer-photo');
    const frames = stage.querySelector('.ring-viewer-frames');
    const toolbox = outlet.querySelector('.ring-viewer-toolbox');
    const toggle = toolbox.querySelector('.ring-viewer-toggle');
    const toggleLabel = toggle.querySelector('.ring-viewer-toggle-label');
    const reset = toolbox.querySelector('.ring-viewer-reset');
    const controller = new AbortController();
    const { signal } = controller;
    const transformations = mountTransformations(stage, toolbox, resetView, signal);
    let pointer;
    let frame = 0;
    let timer;

    function updateView(index, showOriginal = false) {
      frame = ((index % frameCount) + frameCount) % frameCount;
      const x = (frame % atlas.columns) * 100 / (atlas.columns - 1);
      const y = Math.floor(frame / atlas.columns) * 100 / (atlas.rows - 1);
      frames.style.backgroundPosition = `${x}% ${y}%`;
      stage.toggleAttribute('data-turned', !showOriginal);
      stage.setAttribute('aria-valuenow', String(frame + 1));
      stage.setAttribute('aria-valuetext', showOriginal ? 'Original photograph' : `${Math.round(frame * 360 / frameCount)} degrees`);
    }

    function stop() {
      clearInterval(timer);
      timer = undefined;
      toggle.dataset.autoplay = 'off';
      toggleLabel.textContent = 'Play rotation';
    }

    function play() {
      updateView(frame);
      toggle.dataset.autoplay = 'on';
      toggleLabel.textContent = 'Pause rotation';
      timer = setInterval(() => updateView(frame + 1), 6400 / frameCount);
    }

    function resetView() {
      transformations?.reset();
      stop();
      updateView(0, true);
    }

    function start() {
      const image = new Image();
      image.src = atlas.src;
      image.decode().then(() => {
        if (signal.aborted) return;
        frames.style.backgroundImage = `url("${atlas.src}")`;
        frames.style.backgroundSize = `${atlas.columns * 100}% ${atlas.rows * 100}%`;
        stage.dataset.ready = '';
        toolbox.dataset.rotationReady = '';
        stage.tabIndex = 0;
        stage.setAttribute('role', 'slider');
        stage.setAttribute('aria-label', '360° view of the Cognac Oval');
        stage.setAttribute('aria-describedby', helpId);
        stage.setAttribute('aria-valuemin', '1');
        stage.setAttribute('aria-valuemax', String(frameCount));
        original.setAttribute('aria-hidden', 'true');
        updateView(0, true);
        toolbox.hidden = false;
      }).catch(() => {
        // The original photograph stays available when the turntable image cannot load.
      });
    }

    toggle.addEventListener('click', () => timer ? stop() : play(), { signal });
    reset.addEventListener('click', resetView, { signal });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }, { signal });

    stage.addEventListener('pointerdown', event => {
      if (!stage.hasAttribute('data-ready') || event.button !== 0 || !event.isPrimary || pointer) return;
      stop();
      pointer = { id: event.pointerId, startX: event.clientX, startFrame: frame };
      stage.setPointerCapture(event.pointerId);
    }, { signal });
    stage.addEventListener('pointermove', event => {
      if (pointer?.id !== event.pointerId) return;
      const stepWidth = Math.max(12, stage.clientWidth / frameCount);
      const steps = Math.round((event.clientX - pointer.startX) / stepWidth);
      if (steps || stage.hasAttribute('data-turned')) updateView(pointer.startFrame + steps);
    }, { signal });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      stage.addEventListener(type, event => { if (pointer?.id === event.pointerId) pointer = undefined; }, { signal });
    }

    stage.addEventListener('keydown', event => {
      switch (event.key) {
        case 'ArrowLeft':
        case 'ArrowDown': stop(); updateView(frame - 1); break;
        case 'ArrowRight':
        case 'ArrowUp': stop(); updateView(frame + 1); break;
        case 'Home': resetView(); break;
        case 'End': stop(); updateView(frameCount - 1); break;
        default: return;
      }
      event.preventDefault();
    }, { signal });

    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      start();
    }, { rootMargin: '320px 0px' });
    const visibility = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); });
    near.observe(stage);
    visibility.observe(stage);

    function dispose() {
      if (mounted.get(outlet) !== dispose) return;
      controller.abort();
      stop();
      near.disconnect();
      visibility.disconnect();
      mounted.delete(outlet);
      outlet.replaceChildren();
    }

    mounted.set(outlet, dispose);
    return dispose;
  }

  window.VelinRingViewer = { mount };
})();
