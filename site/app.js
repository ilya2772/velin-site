(() => {
  'use strict';

  const { brand, seasonSnow, products, categories } = window.VelinData;
  const shop = window.VelinShop;
  const { t, getLocale, setLocale, countLabel } = window.VelinLocale;
  const header = document.querySelector('#site-header');
  const main = document.querySelector('#main-content');
  const footer = document.querySelector('#site-footer');
  const siteContent = main.parentElement;
  const narrowNavigation = window.matchMedia('(max-width: 1020px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const connection = navigator.connection;
  const categoryURL = id => `#/shop?category=${encodeURIComponent(id)}`;
  const arrivalsURL = '#/shop?new=1';
  const aboutURL = '#/about';
  const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  const cognacStudio = {
    image: 'images/hero-cognac.webp?v=2',
    alt: 'Oval cognac diamond ring in rose gold on a dark cocoa surface'
  };
  const cognacCampaign = {
    title: 'The Cognac Oval', action: 'Examine the Ring', href: '#/piece/cognac-oval',
    image: 'images/hero-cognac-wrist-turn.webp', alt: 'The Cognac Oval on a hand resting on sunlit fabric',
    // Candlelit letter footage by cottonbro studio, Pexels videos 6752415 and 6752413.
    // Final hand shot by cottonbro studio, Pexels video 9541955. Cognac Oval composited over the original ring.
    // Edited under the Pexels license (https://www.pexels.com/license/).
    featureFilm: { landscape: 'videos/a-letter-and-a-ring-landscape.mp4', portrait: 'videos/a-letter-and-a-ring-portrait.mp4' },
    crop: 'cognac', railInk: '#fffaf3'
  };
  const desktopCampaigns = [
    cognacCampaign,
    {
      title: 'Yellow Diamonds', action: 'Explore Coloured Diamonds', href: '#/shop?category=rings&colored=1',
      image: 'images/hero-yellow-landscape-poster.webp', portrait: 'images/hero-yellow-portrait-poster.webp',
      video: { landscape: 'videos/hero-yellow-landscape.mp4', portrait: 'videos/hero-yellow-portrait.mp4' },
      alt: 'Close-up of yellow diamond rings and loose diamonds on a warm ivory surface', crop: 'film', railInk: '#fffaf3'
    },
    {
      title: 'The Tennis Bracelet', action: 'Explore Bracelets', category: 'tennis-bracelets', image: 'images/hero-tennis.webp',
      alt: 'Alternating emerald-cut and round diamond tennis bracelet on grey-blue silk', crop: 'tennis', railInk: '#f3f6fb'
    },
    {
      title: 'Diamond Studs', action: 'Explore Studs', category: 'diamond-studs', image: 'images/hero-studs.webp',
      alt: 'A round diamond stud worn on the ear, shown in profile', crop: 'studs', railInk: '#fff8f0'
    }
  ];

  const braceletPhotos = [
    { image: 'images/tennis-series-portrait-brunette.webp', alt: 'A model holds her bejewelled wrist beside her face' },
    { image: 'images/tennis-series-detail-silk.webp', alt: 'Close-up of alternating emerald and round diamonds beside a silk cuff' },
    { image: 'images/tennis-series-portrait-blonde.webp', alt: 'A blonde model wears a diamond tennis bracelet', className: 'bracelet-campaign-blonde' },
    { image: 'images/tennis-series-detail-blonde.webp', alt: 'Close-up of the same tennis bracelet beside a taupe cuff', className: 'bracelet-campaign-blonde-detail' }
  ];

  const openingStories = [
    {
      title: 'Tennis Bracelets', category: 'tennis-bracelets', image: 'images/hero-opening-yellow-bracelets.webp',
      cognac: 'images/hero-opening-cognac-bracelets.webp?v=2', tennis: 'images/hero-opening-blue-bracelets.webp'
    },
    {
      title: 'Diamond Studs', category: 'diamond-studs', image: 'images/hero-opening-yellow-studs.webp',
      cognac: 'images/hero-opening-cognac-studs.webp?v=2', tennis: 'images/hero-opening-blue-studs.webp'
    },
    {
      title: 'Rings', category: 'rings', image: 'images/hero-yellow-rings-white.webp',
      cognac: 'images/hero-cognac-rings-card.webp?v=2', tennis: 'images/hero-slate-rings-blue.webp'
    }
  ];

  const menus = {
    jewellery: {
      label: 'Jewellery',
      links: [
        ['New Arrivals', arrivalsURL],
        ...categories.map(item => [item.label, categoryURL(item.id)]),
        ['All Jewellery', '#/shop']
      ],
      feature: ['Diamond Rings', categoryURL('rings'), cognacStudio.image, cognacStudio.alt]
    },
    diamonds: {
      label: 'Diamonds',
      links: [
        ['Natural Diamonds', '#/shop?origin=Natural+Diamond'],
        ['Lab-Grown Diamonds', '#/shop?origin=Lab-Grown+Diamond'],
        ['Colored Diamonds', '#/shop?colored=1']
      ],
      feature: ['Compare Diamond Cuts', '#/journal', 'images/journal.webp', 'A round brilliant and an emerald-cut diamond']
    },
    atelier: {
      label: 'Atelier',
      links: [['The Setting', '#/atelier'], ['Precious Metals', '#/atelier?section=metals'], ['Care & Storage', '#/atelier?section=care']],
      feature: ['Inside the Atelier', '#/atelier', 'images/atelier.webp', 'A jeweller setting a diamond by hand']
    },
    journal: {
      label: 'Journal',
      links: [['From Candlelight to Daylight', '#/heritage'], ['A Guide to Diamond Cuts', '#/journal'], ['Round Brilliant', '#/journal?section=round'], ['Emerald Cut', '#/journal?section=emerald'], ['Wearing Pieces Together', '#/journal?section=pairing']],
      feature: ['Round and Emerald Cuts', '#/journal', 'images/journal.webp', 'Two loose diamonds with different facet patterns']
    }
  };

  function menuNavigation(context, afterAtelier = '') {
    return Object.entries(menus).map(([id, menu]) =>
      `<button type="button" class="nav-button" data-menu="${id}" data-context="${context}" aria-controls="menu-${id}" aria-expanded="false">${t(menu.label)}</button>${id === 'atelier' ? afterAtelier : ''}`
    ).join('') + `<a class="nav-button" href="${aboutURL}">${t('About')}</a>`;
  }

  function menuViews() {
    return Object.entries(menus).map(([id, { label, links, feature }]) => {
      const [caption, href, image, alt] = feature;
      return `<div class="menu-view" id="menu-${id}" data-menu-view="${id}" aria-hidden="true" inert>
        <nav class="menu-links" aria-label="${t(label)}" style="--row-count: ${links.length}">
          ${links.map(([text, url], index) => `
            <a class="menu-link" href="${url}" style="--row-in: ${index}; --row-out: ${links.length - 1 - index}">
              <span class="menu-label-mask"><span class="menu-label-text">${escapeHTML(t(text))}</span></span>
            </a>`).join('')}
        </nav>
        <a class="menu-feature" href="${href}">
          <figure><img data-menu-image="${image}" alt="${t(alt)}" decoding="async">
          <figcaption>${t(caption)}</figcaption></figure>
        </a>
      </div>`;
    }).join('');
  }

  const initialRoute = location.hash.split('?')[0];
  if (!initialRoute || initialRoute === '#/') header.classList.add('on-hero', 'at-cover-start');

  // Custom capitals share a 60-unit cap height. Use currentColor over the films.
  const letterC = 'M50 4L51 20H49C46 9 40 2 30 2C16 2 10 14 10 30S17 58 31 58C41 58 47 51 50 40H52L50 55C45 58 38 61 30 61C12 61 0 49 0 30S13 -1 30 -1C39 -1 45 4 50 4Z';
  const wordmark = `<span class="sr-only">${escapeHTML(brand)}</span><svg class="ice-mark" aria-hidden="true" viewBox="0 -2 456 64" fill="currentColor">
    <path d="M0 0H25V2C18 2 17 3 17 8V52C17 57 18 58 25 58V60H0V58C7 58 8 57 8 52V8C8 3 7 2 0 2Z"/>
    <path transform="translate(40)" d="${letterC}"/>
    <path transform="translate(106)" d="M0 0H44L45 14H43Q41 3 31 3H17V28H27Q35 28 35 19H37V40H35Q35 31 27 31H17V53Q17 57 22 57H32Q43 57 46 44H48L45 60H0V58Q8 58 8 52V8Q8 2 0 2Z"/>
    <path d="M181 20L187 30L181 40L175 30Z"/>
    <path transform="translate(208)" d="${letterC}"/>
    <path transform="translate(272)" d="M0 0H25V2Q17 2 17 8V38Q17 57 34 57Q51 57 51 37V12Q51 2 42 2V0H63V2Q54 2 54 12V37Q54 61 32 61Q8 61 8 39V8Q8 2 0 2Z"/>
    <path transform="translate(346)" d="M0 0H26V2Q17 2 17 8V52Q17 57 23 57H31Q42 57 45 43H47L44 60H0V58Q8 58 8 52V8Q8 2 0 2Z"/>
    <path transform="translate(400)" d="M1 0H55L56 16H54Q52 3 42 3H32V51Q32 58 41 58V60H14V58Q23 58 23 51V3H14Q4 3 2 16H0Z"/>
  </svg>`;


  const atmosphere = siteContent.querySelector('.footer-atmosphere');
  const pageRoot = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const originalThemeColor = themeColor?.content;
  function syncCoverTheme() {
    if (themeColor) themeColor.media = header.matches('.at-cover-start:not(.menu-open)')
      ? '(min-width: 701px)' : 'all';
  }
  syncCoverTheme();
  let footerEdgeStart = Infinity;

  function measureFooterEdge() {
    footerEdgeStart = pageRoot.scrollHeight - pageRoot.clientHeight - 96;
  }

  function syncFooterEdge(y) {
    const atFooterEdge = y > 0 && y >= footerEdgeStart;
    if (atFooterEdge === pageRoot.classList.contains('at-footer-edge')) return;
    pageRoot.classList.toggle('at-footer-edge', atFooterEdge);
    if (themeColor) {
      themeColor.content = atFooterEdge
        ? getComputedStyle(pageRoot).getPropertyValue('--footer-edge').trim()
        : originalThemeColor;
    }
  }

  function layoutAtmosphere() {
    const guide = main.querySelector('.jewellery-guide');
    const guideHeight = guide?.offsetHeight ?? 0;
    const footerHeight = footer.offsetHeight;
    measureFooterEdge();
    siteContent.classList.toggle('has-guide', Boolean(guide));
    siteContent.style.setProperty('--guide-height', `${guideHeight}px`);
    siteContent.style.setProperty('--footer-height', `${footerHeight}px`);
    syncFooterEdge(window.scrollY);
  }

  if ('ResizeObserver' in window) {
    const atmosphereResize = new ResizeObserver(layoutAtmosphere);
    atmosphereResize.observe(main);
    atmosphereResize.observe(footer);
  }

  for (let index = 0; index < 36; index += 1) {
    const ember = document.createElement('span');
    const large = index % 8 === 0;
    ember.style.setProperty('--ember-x', `${(index * 37 + 8) % 97}%`);
    ember.style.setProperty('--ember-y', `${(index * 29) % 94}%`);
    ember.style.setProperty('--ember-width', `${large ? 6 + index % 3 : 1 + index % 4}px`);
    ember.style.setProperty('--ember-delay', `${(index % 7) * .11}s`);
    ember.style.setProperty('--ember-drift', `${(index % 5 - 1) * 16}px`);
    ember.style.setProperty('--ember-rise', `${32 + (index * 7) % 72}px`);
    ember.style.setProperty('--ember-opacity', large ? '.72' : '.44');
    atmosphere.append(ember);
  }
  if ('IntersectionObserver' in window) {
    let atmosphereVisible = false;
    const syncAtmosphere = () => {
      atmosphere.classList.toggle('is-drifting', atmosphereVisible && !document.hidden && !reducedMotion.matches);
    };
    const atmosphereObserver = new IntersectionObserver(([entry]) => {
      atmosphereVisible = entry.isIntersecting;
      syncAtmosphere();
    });
    atmosphereObserver.observe(atmosphere);
    document.addEventListener('visibilitychange', syncAtmosphere);
    reducedMotion.addEventListener('change', syncAtmosphere);
  }

  let panel, rail, menuContent, menuPanels, menuToggle, navButtons, aboutLinks, bagButton, bagCount;
  let activeMenu = '';
  let menuTrigger = null;
  let menuHoverTimer = 0;
  let menuExit = null;
  let menuOpenedByHover = false;
  let activeSection = '';
  let isHome = false;
  let hero = null;
  let releaseRingViewer;
  let releaseStoryReveal;
  let catalogEntrance;
  let updateOpening = () => {};
  let routeFade = null;
  let routeTransition = null;
  let routeRequest = 0;
  let requestedEntry = null;
  let nextEntry = Date.now();
  const scrollPositions = new Map();
  let renderedEntry = null;
  let scrollAnchor = 0;
  let frame = 0;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  function updateMenuButtons() {
    menuToggle.setAttribute('aria-expanded', String(Boolean(activeMenu)));
    for (const button of navButtons) {
      button.setAttribute('aria-expanded', String(button.dataset.menu === activeMenu));
      button.classList.toggle('route-active', !activeMenu && button.dataset.menu === activeSection);
    }
    for (const link of header.querySelectorAll('.bespoke-nav')) {
      if (activeSection === 'bespoke') link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    for (const link of aboutLinks) {
      if (activeSection === 'about') link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }

  function clearMenuExit() {
    if (!header.classList.contains('menu-sliding-closed')) return;
    menuExit = null;
    header.style.removeProperty('--last-visible-row');
    header.classList.remove('menu-sliding-closed');
  }

  function showMenu(id, trigger, fromHover = false) {
    if (activeMenu === id) return;
    clearMenuExit();
    stopWheelGlide();
    if (!activeMenu || trigger.dataset.context === 'desktop') menuTrigger = trigger;

    header.classList.toggle('menu-opening', !activeMenu);
    activeMenu = id;
    menuOpenedByHover = fromHover;
    for (const view of menuPanels) {
      const selected = view.dataset.menuView === id;
      view.inert = !selected;
      view.setAttribute('aria-hidden', String(!selected));
      view.classList.toggle('is-current', selected);
    }
    for (const image of panel.querySelectorAll('.is-current img[data-menu-image]')) {
      if (!image.hasAttribute('src')) image.src = image.dataset.menuImage;
    }
    menuContent.scrollTop = 0;
    panel.inert = false;
    main.inert = footer.inert = true;
    document.body.classList.add('menu-open');
    header.classList.remove('header-hidden', 'menu-quick-close');
    header.classList.add('menu-open');
    syncCoverTheme();
    updateMenuButtons();
  }

  function closeMenu(restoreFocus = false, quick = false) {
    window.clearTimeout(menuHoverTimer);
    if (!activeMenu) {
      if (quick) clearMenuExit();
      return;
    }
    const slide = !quick && !reducedMotion.matches;
    if (slide) {
      // Skip pending rows when reversing an unfinished entrance.
      const rows = [...panel.querySelectorAll('.is-current .menu-label-text')];
      const last = rows.findLastIndex(row => Number(getComputedStyle(row).opacity) > 0);
      header.style.setProperty('--last-visible-row', last);
      header.classList.add('menu-sliding-closed');
    }
    const trigger = menuTrigger;
    activeMenu = '';
    menuTrigger = null;
    panel.inert = true;
    main.inert = footer.inert = false;
    document.body.classList.remove('menu-open');
    header.classList.toggle('menu-quick-close', quick);
    header.classList.remove('menu-open', 'menu-opening');
    syncCoverTheme();
    updateMenuButtons();
    updateHeader(true);
    if (restoreFocus) trigger?.focus({ preventScroll: true });
    if (slide) {
      const motion = panel.getAnimations().find(animation => animation.transitionProperty === 'clip-path');
      menuExit = motion;
      if (!motion) {
        clearMenuExit();
        return;
      }
      const finish = () => { if (menuExit === motion) clearMenuExit(); };
      motion.finished.then(finish, finish);
    }
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && activeMenu) {
      event.preventDefault();
      closeMenu(true);
    }
  });

  function followNavigation(event) {
    const link = event.target.closest('a[href^="#/"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hash === location.hash || (link.hash === '#/' && !location.hash)) {
      event.preventDefault();
      closeMenu(false, true);
      stopWheelGlide();
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      main.focus({ preventScroll: true });
    } else {
      closeMenu(false, true);
    }
  }
  header.addEventListener('click', followNavigation);
  footer.addEventListener('click', followNavigation);
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#/"]');
    if (!link || link.hash === location.hash || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    rememberScroll();
    try { history.pushState(null, '', link.hash); } catch { return; }
    event.preventDefault();
    navigateRoute({
      fromFinale: link.matches('.story-finale-action'),
      staggerCatalog: activeSection === 'about' && link.hash.split('?')[0] === '#/shop'
    });
  });
  const phoneHeader = window.matchMedia('(max-width: 700px)');
  function positionSearch() {
    const search = header.querySelector('[data-search]');
    if (phoneHeader.matches) header.querySelector('.mobile-nav').append(search);
    else header.querySelector('.header-tools').prepend(search);
  }
  phoneHeader.addEventListener('change', positionSearch);

  function renderChrome() {
    const bespokeLink = `<a class="nav-button bespoke-nav" href="#/bespoke">${t('Bespoke order')}</a>`;
    header.innerHTML = `
      <div class="header-rail">
        <nav class="desktop-nav" aria-label="${t('Main navigation')}">${menuNavigation('desktop', bespokeLink)}</nav>
        <button type="button" class="mobile-menu nav-button" aria-expanded="false" aria-controls="mega-menu">
          <span class="menu-icon" aria-hidden="true"></span><span>${t('Menu')}</span>
        </button>
        <a class="wordmark" href="#/" aria-label="${t('{brand} home', { brand: escapeHTML(brand) })}">${wordmark}</a>
        <div class="header-tools">
          <button type="button" class="nav-button" data-search aria-label="${t('Search')}">
            <svg class="header-tool-icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/></svg>
            <span class="header-tool-label">${t('Search')}</span>
          </button>
          <a class="nav-button favourites-link" href="#/favourites" data-favourites-link>
            ${shop.heart}<span class="favourites-count" hidden></span>
          </a>
          <button type="button" class="nav-button" data-bag>
            <svg class="header-tool-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 8h14l1 12H4L5 8Z M9 9V7a3 3 0 0 1 6 0v2"/></svg>
            <span class="header-tool-label">${t('Bag')}</span><span class="bag-count" hidden></span>
          </button>
          <button type="button" class="nav-button language-toggle" data-language aria-label="${t(getLocale() === 'ru' ? 'Switch language to English' : 'Switch language to Russian')}">
            <span lang="${getLocale() === 'ru' ? 'en' : 'ru'}">${getLocale() === 'ru' ? 'EN' : 'RU'}</span>
          </button>
        </div>
        ${bespokeLink}
      </div>
      <div class="menu-backdrop" aria-hidden="true"></div>
      <div class="menu-window">
        <div class="mega-menu" id="mega-menu" inert>
          <nav class="mobile-nav" aria-label="${t('Menu sections')}">${menuNavigation('mobile')}</nav>
          <div class="menu-content" id="menu-content">${menuViews()}</div>
          <div class="menu-end"><button type="button" class="menu-close" aria-label="${t('Close menu')}"><span aria-hidden="true"></span></button></div>
        </div>
      </div>`;

    footer.innerHTML = `
      <div class="footer-inner">
        <a class="footer-wordmark wordmark" href="#/" aria-label="${t('{brand} home', { brand: escapeHTML(brand) })}">${wordmark}</a>
        <nav aria-label="${t('Footer')}">
          ${categories.map(item => `<a href="${categoryURL(item.id)}">${escapeHTML(t(item.label))}</a>`).join('')}
          <a href="#/bespoke">${t('Bespoke order')}</a>
          <a href="#/atelier">${t('Atelier')}</a>
          <a href="#/journal">${t('Journal')}</a>
        </nav>
      </div>`;
    panel = header.querySelector('.mega-menu');
    positionSearch();
    rail = header.querySelector('.header-rail');
    menuContent = header.querySelector('.menu-content');
    menuPanels = Array.from(menuContent.querySelectorAll('[data-menu-view]'));
    menuToggle = header.querySelector('.mobile-menu');
    navButtons = header.querySelectorAll('[data-menu]');
    aboutLinks = header.querySelectorAll(`a[href="${aboutURL}"]`);
    bagButton = header.querySelector('[data-bag]');
    bagCount = header.querySelector('.bag-count');
    for (const button of navButtons) {
      button.addEventListener('click', event => {
        window.clearTimeout(menuHoverTimer);
        const id = button.dataset.menu;
        if (activeMenu === id && button.dataset.context === 'desktop') {
          if (menuOpenedByHover && event.detail > 0) {
            menuOpenedByHover = false;
            return;
          }
          closeMenu(true);
          return;
        }
        showMenu(id, button);
        if (event.detail === 0) {
          menuContent.querySelector('.is-current .menu-link')?.focus({ preventScroll: true });
        }
      });
      if (button.dataset.context === 'desktop') {
        button.addEventListener('pointerenter', event => {
          if (event.pointerType !== 'mouse' || !activeMenu || activeMenu === button.dataset.menu) return;
          window.clearTimeout(menuHoverTimer);
          menuHoverTimer = window.setTimeout(() => {
            if (activeMenu && !menuContent.contains(document.activeElement)) {
              showMenu(button.dataset.menu, button, true);
            }
          }, 90);
        });
        button.addEventListener('pointerleave', () => window.clearTimeout(menuHoverTimer));
      }
    }

    menuToggle.addEventListener('click', event => {
      if (activeMenu) closeMenu(true);
      else {
        showMenu(Object.hasOwn(menus, activeSection) ? activeSection : 'jewellery', menuToggle);
        if (event.detail === 0) panel.querySelector(`[data-menu="${activeMenu}"]`).focus({ preventScroll: true });
      }
    });
    header.querySelector('.menu-close').addEventListener('click', () => closeMenu(true));
    header.querySelector('.menu-backdrop').addEventListener('click', () => closeMenu(true));
    header.querySelector('[data-search]').addEventListener('click', () => {
      stopWheelGlide();
      closeMenu(false, true);
      shop.openSearch();
    });
    bagButton.addEventListener('click', () => {
      stopWheelGlide();
      closeMenu(false, true);
      shop.openBag();
    });

    document.querySelector('.skip-link').textContent = t('Skip to content');
    document.querySelector('meta[name="description"]').content = t('Explore diamond rings, bracelets, necklaces, pendants and earrings.');
    shop.syncBag();
    shop.syncFavourites();
    updateMenuButtons();
  }

  header.addEventListener('click', event => {
    if (!event.target.closest('[data-language]')) return;
    stopWheelGlide();
    const position = window.scrollY;
    const openSections = new Set([...main.querySelectorAll('.piece-info[open]')].map(item => item.dataset.section));
    const pieceForm = main.querySelector('.piece-form');
    const selections = pieceForm ? new FormData(pieceForm) : null;
    const language = getLocale() === 'ru' ? 'en' : 'ru';
    const request = ++routeRequest;
    closeMenu(false, true);
    routeTransition?.skipTransition();
    routeFade?.cancel();
    pageRoot.removeAttribute('data-finale-transition');

    function changeLanguage() {
      if (request !== routeRequest) return;
      setLocale(language);
      renderChrome();
      renderedEntry = requestedEntry;
      renderRoute(true, position);
      if (openSections.size) {
        for (const item of main.querySelectorAll('.piece-info')) item.open = openSections.has(item.dataset.section);
        window.scrollTo({ top: position, behavior: 'instant' });
      }
      const form = main.querySelector('.piece-form');
      if (form && selections) {
        for (const [name, value] of selections) form.elements.namedItem(name).value = value;
        form.elements.namedItem('metal').dispatchEvent(new Event('change'));
      }
      header.querySelector('[data-language]').focus({ preventScroll: true });
    }

    if (reducedMotion.matches || typeof document.startViewTransition !== 'function') {
      changeLanguage();
      if (!reducedMotion.matches) {
        const motion = getComputedStyle(pageRoot);
        routeFade = siteContent.animate([{ opacity: .88 }, { opacity: 1 }], {
          duration: parseFloat(motion.getPropertyValue('--language-motion-duration')),
          easing: motion.getPropertyValue('--ease-soft-start').trim()
        });
      }
      return;
    }

    pageRoot.setAttribute('data-language-transition', '');
    const transition = document.startViewTransition(changeLanguage);
    routeTransition = transition;
    transition.ready.catch(() => {});
    function finishLanguageTransition() {
      if (routeTransition !== transition) return;
      routeTransition = null;
      pageRoot.removeAttribute('data-language-transition');
    }
    transition.finished.then(finishLanguageTransition, finishLanguageTransition);
  });

  document.body.addEventListener('velin:bag', ({ detail: { count } }) => {
    bagCount.textContent = String(count);
    bagCount.hidden = count === 0;
    bagButton.setAttribute('aria-label', count ? t('Bag, {count}', { count: countLabel('items', count) }) : t('Bag'));
  });

  let wheelFrame = 0;
  let wheelPosition = 0;
  let wheelTarget = 0;
  let lastWheelTime = 0;

  function stopWheelGlide() {
    if (wheelFrame) window.cancelAnimationFrame(wheelFrame);
    wheelFrame = 0;
  }

  function glideWheel(now) {
    const elapsed = Math.min(48, now - lastWheelTime);
    const distance = wheelTarget - wheelPosition;
    // Keep fast gestures responsive and leave a softer tail near the destination.
    const response = Math.abs(distance) > 180 ? 68 : 96;
    lastWheelTime = now;
    wheelPosition += distance * (1 - Math.exp(-elapsed / response));
    if (Math.abs(wheelTarget - wheelPosition) < .75) {
      wheelFrame = 0;
      window.scrollTo({ top: wheelTarget, behavior: 'instant' });
      return;
    }
    window.scrollTo({ top: wheelPosition, behavior: 'instant' });
    wheelFrame = window.requestAnimationFrame(glideWheel);
  }

  function glideVerticalWheel(event) {
    const { deltaX, deltaY, deltaMode } = event;
    const horizontalRail = Math.abs(deltaX) > 1 && event.target.closest?.('.selected-rail');
    if (!event.cancelable || event.defaultPrevented || !deltaY ||
        activeMenu || event.ctrlKey || event.metaKey || event.shiftKey ||
        horizontalRail || Math.abs(deltaY) <= Math.abs(deltaX) * 1.25 ||
        document.querySelector('.shop-dialog[open]') ||
        event.target.closest?.('input, select, textarea, [contenteditable]')) {
      stopWheelGlide();
      return;
    }

    const viewport = pageRoot.clientHeight;
    const maximum = Math.max(0, pageRoot.scrollHeight - viewport);
    const delta = deltaY * (deltaMode === 1 ? 18 : deltaMode === 2 ? viewport : 1);
    if (!wheelFrame) {
      wheelPosition = wheelTarget = window.scrollY;
    } else if ((wheelTarget - wheelPosition) * delta < 0) {
      // A reversal should follow the new gesture immediately.
      wheelPosition = wheelTarget = window.scrollY;
    }
    const target = Math.max(0, Math.min(maximum, wheelTarget + delta));
    if (target === wheelTarget) {
      if (wheelFrame) event.preventDefault();
      return;
    }
    event.preventDefault();
    wheelTarget = target;
    if (!wheelFrame) {
      lastWheelTime = performance.now();
      wheelFrame = window.requestAnimationFrame(glideWheel);
    }
  }

  function syncWheelInput() {
    if (finePointer.matches && !reducedMotion.matches) {
      window.addEventListener('wheel', glideVerticalWheel, { passive: false });
    } else {
      window.removeEventListener('wheel', glideVerticalWheel);
      stopWheelGlide();
    }
  }

  syncWheelInput();
  finePointer.addEventListener('change', syncWheelInput);
  reducedMotion.addEventListener('change', syncWheelInput);
  window.addEventListener('pointerdown', stopWheelGlide, { passive: true });
  window.addEventListener('keydown', stopWheelGlide);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopWheelGlide(); });

  function updateHeader(reset = false) {
    const y = Math.max(0, window.scrollY);
    syncFooterEdge(y);
    const atTop = y <= 8;
    const onCover = isHome && (atTop || !reset && y < 22 && header.classList.contains('on-hero'));
    header.classList.toggle('on-hero', onCover);
    const atCoverStart = onCover && y === 0;
    if (header.classList.contains('at-cover-start') !== atCoverStart) {
      header.classList.toggle('at-cover-start', atCoverStart);
      syncCoverTheme();
    }
    updateOpening(y);

    if (reset || atTop || activeMenu || narrowNavigation.matches && !finePointer.matches) {
      scrollAnchor = y;
      header.classList.remove('header-hidden');
      return;
    }

    if (header.classList.contains('header-hidden')) {
      scrollAnchor = Math.max(scrollAnchor, y);
      if (scrollAnchor - y >= 28) {
        header.classList.remove('header-hidden');
        scrollAnchor = y;
      }
    } else {
      scrollAnchor = Math.min(scrollAnchor, y);
      if (y - scrollAnchor >= 44 && y > rail.offsetHeight) {
        header.classList.add('header-hidden');
        scrollAnchor = y;
      }
    }
  }

  function scheduleHeaderUpdate() {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      updateHeader();
    });
  }

  function rememberScroll() {
    if (renderedEntry !== null && history.state?.jewelsEntry === renderedEntry) {
      scrollPositions.set(renderedEntry, window.scrollY);
    }
  }

  window.addEventListener('scroll', () => {
    rememberScroll();
    scheduleHeaderUpdate();
  }, { passive: true });
  window.addEventListener('resize', () => {
    stopWheelGlide();
    measureFooterEdge();
    scheduleHeaderUpdate();
  }, { passive: true });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      stopWheelGlide();
      routeTransition?.skipTransition();
      routeFade?.cancel();
    }
    scheduleHeaderUpdate();
  });

  document.querySelector('.skip-link').addEventListener('click', event => {
    event.preventDefault();
    closeMenu();
    main.focus();
  });

  const picks = [
    'cognac-oval', 'round-eternity', 'alternating-tennis', 'round-studs',
    'emerald-solitaire', 'emerald-eternity', 'emerald-tennis', 'emerald-studs'
  ];
  const selected = picks.map(id => products.find(product => product.id === id)).filter(Boolean);
  const remaining = products.filter(product => !product.newArrival && !picks.includes(product.id));
  const arrivalPicks = [
    'round-diamond-pendant', 'pave-huggie-hoops', 'marquise-diamond-ring', 'diamond-cuff',
    'pear-diamond-drops', 'diamond-riviere-necklace', 'baguette-eternity-band', 'bezel-diamond-bracelet'
  ];
  const arrivals = arrivalPicks.map(id => products.find(product => product.id === id)).filter(Boolean);

  function selectionGeometry(rail) {
    const [first, second] = rail.children;
    const end = Math.max(0, rail.scrollWidth - rail.clientWidth);
    const step = second ? second.offsetLeft - first.offsetLeft : 0;
    return { end, step, last: step ? Math.round(end / step) : 0 };
  }

  function syncSelection(rail) {
    const controls = rail.nextElementSibling;
    const progress = controls.querySelector('input');
    const { end, step, last } = selectionGeometry(rail);
    const offset = Math.max(0, Math.min(end, rail.scrollLeft));
    const position = step ? Math.round(offset / step) : 0;
    const count = rail.childElementCount;
    progress.max = String(last);
    progress.value = position;
    progress.disabled = last === 0;
    progress.setAttribute('aria-valuetext', `Pieces ${position + 1}–${position + count - last} of ${count}`);
    controls.querySelector('[data-rail-prev]').setAttribute('aria-disabled', String(offset < 2));
    controls.querySelector('[data-rail-next]').setAttribute('aria-disabled', String(offset > end - 2));
  }

  function renderShelf(container, { id, title, introduction, items, href, action }) {
    const railID = `${id}-rail`;
    title = t(title);
    container.innerHTML = `
      <div class="selected-heading">
        <div>
          <h2 id="${id}-title">${title}</h2>
          <p>${t(introduction)}</p>
        </div>
        <a class="link-line selected-all" href="${href}">${t(action)}</a>
      </div>
      <div class="product-grid selected-rail" id="${railID}" role="group" aria-labelledby="${id}-title" tabindex="0">
        ${shop.renderCards(items, id)}
      </div>
      <div class="selected-controls" role="group" aria-label="${t('Browse {title}', { title })}">
        <button type="button" class="selected-step" data-rail-prev aria-label="${t('Previous pieces')}" aria-controls="${railID}" aria-disabled="true"><span aria-hidden="true"></span></button>
        <input class="selected-progress" type="range" min="0" step="1" value="0" aria-label="${t('Position in {title}', { title })}" aria-controls="${railID}">
        <button type="button" class="selected-step" data-rail-next aria-label="${t('Next pieces')}" aria-controls="${railID}"><span aria-hidden="true"></span></button>
      </div>`;

    const rail = container.querySelector('.selected-rail');
    const controls = container.querySelector('.selected-controls');
    rail.addEventListener('scroll', () => syncSelection(rail), { passive: true });

    function advance(direction) {
      const current = rail.scrollLeft;
      const width = rail.clientWidth;
      const limit = rail.scrollWidth - width;
      if ((direction < 0 && current < 2) || (direction > 0 && current > limit - 2)) return;
      rail.scrollBy({ left: direction * width, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }

    controls.querySelector('[data-rail-prev]').addEventListener('click', () => advance(-1));
    controls.querySelector('[data-rail-next]').addEventListener('click', () => advance(1));
    controls.querySelector('input').addEventListener('input', event => {
      const { end, step, last } = selectionGeometry(rail);
      const position = event.target.valueAsNumber;
      rail.scrollLeft = position === last ? end : position * step;
    });
    shop.prepareCardImages(container);
    syncSelection(rail);
  }

  let stopCarousel = () => {};

  function trackOpening(opening, campaign, editorial, bracelet) {
    const stage = opening.querySelector('.opening-stage');
    const stories = opening.querySelector('.opening-stories');
    let openingHeight;
    let braceletTop;
    let travel;
    let revealed = false;
    let lastMotion;
    let lastProgress;
    let lastEditorialProgress;
    let lastBraceletProgress;

    function measure() {
      openingHeight = opening.offsetHeight;
      travel = openingHeight - stage.offsetHeight;
      braceletTop = bracelet.getBoundingClientRect().top + window.scrollY;
    }

    measure();
    const observer = 'ResizeObserver' in window ? new ResizeObserver(() => {
      measure();
      scheduleHeaderUpdate();
    }) : null;
    observer?.observe(opening);
    observer?.observe(stage);
    observer?.observe(editorial);

    updateOpening = scrollY => {
      if (!observer) measure();
      const motion = !reducedMotion.matches && travel > 0;
      const progress = motion ? Math.min(1, scrollY / travel) : 0;
      const viewport = window.innerHeight;
      const editorialProgress = motion ? Math.max(0, Math.min(1, 1 - (openingHeight - scrollY) / viewport)) : 0;
      const braceletProgress = motion ? Math.max(0, Math.min(1, 1 - (braceletTop - scrollY) / viewport)) : 0;
      if (progress !== lastProgress || motion !== lastMotion) {
        stage.style.setProperty('--opening-progress', String(progress));
        campaign.inert = motion && progress >= .43;
        // Keep the reveal visible through small scroll reversals in the deck.
        revealed = motion && progress >= (revealed ? .12 : .24);
        stories.classList.toggle('is-revealed', revealed);
        stories.inert = motion && !revealed;
        lastMotion = motion;
        lastProgress = progress;
      }
      if (editorialProgress !== lastEditorialProgress) {
        stage.style.setProperty('--editorial-arrival', String(editorialProgress));
        lastEditorialProgress = editorialProgress;
      }
      if (braceletProgress !== lastBraceletProgress) {
        bracelet.style.setProperty('--bracelet-progress', String(braceletProgress));
        lastBraceletProgress = braceletProgress;
      }
    };
    return () => observer?.disconnect();
  }

  function startBraceletGallery(element) {
    const media = element.querySelector('.bracelet-campaign-media');
    const controls = element.querySelector('.bracelet-campaign-controls');
    const markers = [...controls.querySelectorAll('.hero-marker')];
    const toggle = controls.querySelector('.hero-toggle');
    const photos = [media.querySelector('img')];
    const available = [0];
    const controller = new AbortController();
    const { signal } = controller;
    let active = 0;
    let paused = false;
    let visible = false;
    let timer;
    let fade;

    function select(index) {
      if (index !== active) {
        const outgoing = photos[active];
        const incoming = photos[index];
        markers[active].setAttribute('aria-pressed', 'false');
        active = index;
        markers[active].setAttribute('aria-pressed', 'true');
        fade?.cancel();
        fade = undefined;
        incoming.removeAttribute('aria-hidden');
        if (reducedMotion.matches) {
          media.replaceChildren(incoming);
        } else {
          outgoing.setAttribute('aria-hidden', 'true');
          media.replaceChildren(outgoing, incoming);
          const transition = incoming.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 420,
            easing: 'ease-in-out'
          });
          fade = transition;
          transition.onfinish = () => {
            if (fade !== transition) return;
            outgoing.remove();
            fade = undefined;
          };
        }
      }
      schedule();
    }

    function schedule() {
      clearTimeout(timer);
      if (!visible || paused || reducedMotion.matches || document.hidden || available.length < 2 ||
          element.querySelector(':focus-visible')) return;
      timer = setTimeout(() => {
        select(available[(available.indexOf(active) + 1) % available.length]);
      }, 2500);
    }

    markers.forEach((marker, index) => {
      marker.addEventListener('click', () => select(index), { signal });
    });
    toggle.addEventListener('click', () => {
      paused = !paused;
      toggle.classList.toggle('is-paused', paused);
      toggle.setAttribute('aria-label', t(paused ? 'Play slideshow' : 'Pause slideshow'));
      schedule();
    }, { signal });
    document.addEventListener('visibilitychange', schedule, { signal });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches && fade) {
        fade.cancel();
        fade = undefined;
        media.replaceChildren(photos[active]);
      }
      schedule();
    }, { signal });
    element.addEventListener('focusin', schedule, { signal });
    element.addEventListener('focusout', () => {
      queueMicrotask(() => { if (!signal.aborted) schedule(); });
    }, { signal });

    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .25;
      schedule();
    }, { threshold: .25 });
    watch.observe(element);

    const preload = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      preload.disconnect();
      const results = await Promise.allSettled(braceletPhotos.slice(1).map(async ({ image, alt, className = '' }) => {
        const photo = new Image(1448, 1086);
        photo.className = className;
        photo.alt = t(alt);
        photo.src = image;
        await photo.decode();
        return photo;
      }));
      if (signal.aborted) return;
      results.forEach((result, offset) => {
        const index = offset + 1;
        if (result.status === 'fulfilled') {
          photos[index] = result.value;
          available.push(index);
        } else {
          markers[index].hidden = true;
        }
      });
      controls.hidden = available.length < 2;
      schedule();
    }, { rootMargin: '320px 0px' });
    preload.observe(element);

    return () => {
      controller.abort();
      clearTimeout(timer);
      fade?.cancel();
      watch.disconnect();
      preload.disconnect();
    };
  }

  function renderHome() {
    const ringViewer = window.VelinRingViewer;
    const mobile = window.matchMedia('(max-width: 799px) and (orientation: portrait)').matches;
    const [cognac, yellow, ...others] = desktopCampaigns;
    const campaigns = mobile ? [yellow, cognac, ...others] : desktopCampaigns;
    const campaignMarkup = `<section class="hero" aria-roledescription="${t('carousel')}" aria-label="${t('Jewellery campaigns')}">
        ${campaigns.map((scene, index) => `
          <article class="campaign campaign-${scene.crop}${index === 0 ? ' current' : ''}" aria-roledescription="${t('slide')}"
            aria-label="${t('{index} of {total}', { index: index + 1, total: campaigns.length })}" ${index ? 'aria-hidden="true" inert' : ''}>
            <div class="campaign-media">
              <picture${scene.featureFilm ? ' class="cognac-film-poster" aria-hidden="true"' : ''}>
                ${scene.featureFilm ? `<source media="(prefers-reduced-motion: no-preference) and (orientation: portrait)" ${index ? 'data-srcset' : 'srcset'}="images/hero-letter-candlelight-portrait.webp">
                  <source media="(prefers-reduced-motion: no-preference)" ${index ? 'data-srcset' : 'srcset'}="images/hero-letter-candlelight-landscape.webp">` : ''}
                ${scene.portrait ? `<source media="(orientation: portrait)" ${index ? 'data-srcset' : 'srcset'}="${scene.portrait}">` : ''}
                <img class="campaign-image" alt="${t(scene.alt)}" width="1536" height="1024" ${index === 0 ? `src="${scene.image}" fetchpriority="high"` : ''}>
              </picture>
              ${scene.video ? '<video class="campaign-image campaign-video" muted playsinline loop preload="none" aria-hidden="true"></video>' : ''}
              ${scene.featureFilm ? '<video class="campaign-image campaign-video cognac-film" muted playsinline loop preload="none" aria-hidden="true"></video>' : ''}
            </div>
            <div class="campaign-copy">
              ${scene.featureFilm ? `<div class="cognac-film-lines" aria-hidden="true">
                <p data-beat="letter">${t('It began with a letter.')}</p>
                <p data-beat="gift">${t('The gift was a surprise.')}</p>
              </div>` : ''}
              <h1>${t(scene.title)}</h1>
              <div class="campaign-actions">
                <a class="link-line" href="${scene.href ?? categoryURL(scene.category)}">${t(scene.action)}</a>
                ${scene.featureFilm ? `<button class="link-line cognac-film-replay" type="button">${t('Watch the film')}</button>` : ''}
              </div>
              ${scene.featureFilm ? `<p class="sr-only">${t('A woman writes a letter with an ink pen by candlelight. A velvet box opens to reveal the Cognac Oval. The film shows the whole ring and the setting before the stone catches the light on the hand.')}</p>` : ''}
            </div>
          </article>`).join('')}
        ${seasonSnow ? '<div class="snow" aria-hidden="true"></div>' : ''}
        <div class="hero-controls" aria-label="${t('Campaign controls')}" role="group">
          ${campaigns.map((scene, index) => `<button type="button" class="hero-marker" data-scene="${index}" aria-label="${t('Show {title}', { title: t(scene.title) })}" aria-pressed="${index === 0}"><span></span></button>`).join('')}
          <button type="button" class="hero-toggle" aria-label="${t('Pause slideshow')}"><span aria-hidden="true"></span></button>
        </div>
      </section>`;
    main.innerHTML = `
      <div class="opening">
        <div class="opening-stage">
          ${campaignMarkup}
          <nav class="opening-stories" aria-label="${t('Featured jewellery collections')}">
            ${openingStories.map(story => `
              <a class="opening-story" href="${categoryURL(story.category)}">
                <img class="opening-story-yellow" data-src="${story.image}" alt="" width="1254" height="1254" fetchpriority="low" decoding="async">
                <img class="opening-story-alternate opening-story-cognac" data-src="${story.cognac}" alt="" decoding="async">
                <img class="opening-story-alternate opening-story-tennis" data-src="${story.tennis}" alt="" width="1254" height="1254" fetchpriority="low" decoding="async">
                <span>${escapeHTML(t(story.title))}</span>
              </a>`).join('')}
          </nav>
        </div>
      </div>
      <section class="cognac-editorial" aria-labelledby="cognac-editorial-title">
        <div class="cognac-editorial-copy">
          <h2 id="cognac-editorial-title">${t('Cognac in Daylight')}</h2>
          <p>${t('As the hand glides over the fabric, the oval shifts from deep brown to amber. Two tapered baguettes frame the centre stone, and rose gold carries its warmth into the band.')}</p>
          <div class="cognac-editorial-actions">
            <a class="link-line" href="${cognacCampaign.href}">${t(cognacCampaign.action)}</a>
            ${ringViewer ? `<button type="button" class="link-line" data-show-ring>${t('View Ring Photos')}</button>` : ''}
            <a class="link-line" href="#/heritage">${t('From Candlelight to Daylight')}</a>
          </div>
        </div>
        <img data-home-src="${cognacStudio.image}" alt="${t(cognacStudio.alt)}" width="1536" height="1024" loading="lazy" decoding="async">
      </section>
      <section class="bracelet-campaign" aria-labelledby="bracelet-campaign-title">
        <div class="bracelet-campaign-media">
          <img class="bracelet-campaign-portrait" data-home-src="${braceletPhotos[0].image}" alt="${escapeHTML(t(braceletPhotos[0].alt))}" width="1448" height="1086" loading="lazy" decoding="async">
        </div>
        <div class="bracelet-campaign-copy">
          <h2 id="bracelet-campaign-title">${t('The Tennis Bracelet')}</h2>
          <p>${t('A line of individually set diamonds that curves with the wrist. Round stones flicker as the links move, while emerald cuts catch the light in longer flashes.')}</p>
          <a class="link-line" href="${categoryURL('tennis-bracelets')}">${t('Explore Bracelets')}</a>
        </div>
        <div class="bracelet-campaign-controls" role="group" aria-label="${t('Bracelet photos')}" hidden>
          ${braceletPhotos.map((_, index) => `<button type="button" class="hero-marker" aria-label="${t('Show bracelet photo {number}', { number: index + 1 })}" aria-pressed="${index === 0}"><span></span></button>`).join('')}
          <button type="button" class="hero-toggle" aria-label="${t('Pause slideshow')}"><span></span></button>
        </div>
      </section>
      <section class="arrivals" aria-labelledby="arrivals-title"></section>
      <section class="brand-story" aria-labelledby="brand-story-title">
        <div class="brand-story-copy">
          <h2 id="brand-story-title">${wordmark}</h2>
          <p class="brand-story-lede">${escapeHTML(t('We start with the diamond.'))}</p>
          <p>${escapeHTML(t('Our collection brings together natural and lab-grown diamonds in gold and platinum. The stone sets the proportions. Tapered baguettes frame a cognac oval in rose gold, while a slender platinum band leaves the clean outline of an emerald-cut solitaire in view.'))}</p>
          <p>${escapeHTML(t('We show each piece in the studio and as it’s worn, so you can see the details up close and judge the scale on the hand, wrist, ear or neckline.'))}</p>
          <div class="brand-story-actions">
            <a class="link-line" href="${aboutURL}">${escapeHTML(t('More about {brand}', { brand }))}</a>
            <a class="link-line" href="#/shop">${escapeHTML(t('Explore the collection'))}</a>
          </div>
        </div>
        <figure class="brand-story-photo">
          <img src="images/cognac-oval-wear.webp" alt="${escapeHTML(t('A cognac oval diamond and two tapered baguettes in a rose gold ring worn on the hand'))}" width="622" height="622" loading="lazy" decoding="async">
          <figcaption><a href="#/piece/cognac-oval">${escapeHTML(t('Cognac Oval Diamond Ring'))}</a></figcaption>
        </figure>
      </section>
      <section class="collections" aria-labelledby="collections-title">
        <div class="collections-heading">
          <h2 id="collections-title">${t('Shop by Category')}</h2>
          <p>${t('Follow the shape you’re drawn to, from a single diamond at the collarbone to a full circle of stones around the finger.')}</p>
        </div>
        ${categories.map(category => `
          <a class="collection" href="${categoryURL(category.id)}">
            <div class="collection-image"><img src="${escapeHTML(category.image)}" alt="${escapeHTML(t(category.alt))}" width="640" height="640" loading="lazy" decoding="async"></div>
            <span class="collection-label">${escapeHTML(t(category.label))}</span>
          </a>`).join('')}
      </section>
      <div data-ring-viewer></div>
      <section class="collection-stories" aria-label="${t('Featured collections')}">
        <a class="collection-story" href="${categoryURL('rings')}" aria-labelledby="story-rings-title" aria-describedby="story-rings-copy">
          <div class="collection-story-image">
            <img src="images/pink-radiant-wear.webp" alt="${t('A pink radiant-cut ring worn on a hand')}" width="640" height="640" loading="lazy" decoding="async">
          </div>
          <h2 id="story-rings-title">${t('Diamond Rings')}</h2>
          <p id="story-rings-copy">${t('An oval draws the eye along the hand. A radiant cut has a more angular outline, with clipped corners and a pattern of small, quick flashes.')}</p>
          <span class="link-line">${t('Explore Rings')}</span>
        </a>
        <a class="collection-story collection-story-studs" href="${categoryURL('diamond-studs')}" aria-labelledby="story-studs-title" aria-describedby="story-studs-copy">
          <div class="collection-story-image">
            <img src="images/hero-studs.webp" alt="${t('Profile portrait wearing a round diamond stud')}" width="1536" height="1024" loading="lazy" decoding="async">
          </div>
          <h2 id="story-studs-title">${t('Diamond Studs')}</h2>
          <p id="story-studs-copy">${t('Four cuts, the same carat weight. See how the outline changes from a round brilliant to an emerald cut, then compare how each pair sits on the ear.')}</p>
          <span class="link-line">${t('Explore Studs')}</span>
        </a>
      </section>
      <section class="selected-pieces" aria-labelledby="selected-title">
        <div data-selected-shelf></div>
        <a class="wrist-campaign" href="${categoryURL('tennis-bracelets')}">
          <img src="images/wrist-banner.webp" alt="${t('An alternating diamond tennis bracelet worn on the wrist')}" width="1752" height="897" loading="lazy" decoding="async">
          <div class="wrist-copy"><span>${t('Tennis Bracelets')}</span><span class="link-line">${t('Explore the Collection')}</span></div>
        </a>
      </section>
      <section class="atelier-feature" aria-labelledby="atelier-feature-title">
        <img src="images/atelier.webp" alt="${t('A jeweller positioning a stone by hand')}" width="640" height="640" loading="lazy" decoding="async">
        <div class="atelier-feature-copy">
          <h2 id="atelier-feature-title">${t('The details that hold a diamond')}</h2>
          <p>${t('Turn a ring sideways and the setting comes into view. Fine prongs leave the stone’s outline exposed, while a narrow bezel traces it in gold. In a tennis bracelet, the diamond sits in its own link, which lets the row bend around the wrist.')}</p>
          <a class="link-line" href="#/atelier">${t('Read about settings')}</a>
        </div>
      </section>
      <section class="jewellery-guide" aria-labelledby="jewellery-guide-title">
        <div class="jewellery-guide-intro">
          <h2 id="jewellery-guide-title">${t('Before you choose')}</h2>
          <p>${t('A few ways to compare how a piece will look, fit and move when you wear it.')}</p>
        </div>
        <div class="jewellery-guide-questions">
          <details open>
            <summary>${t('How can I judge the size of a piece?')}</summary>
            <p>${t('Switch from Studio to On body on the product page. The studio view shows the setting up close. The worn view gives you a sense of the diamond’s scale on a hand, wrist, ear or neckline.')}</p>
          </details>
          <details>
            <summary>${t('What’s the difference between full and half-eternity bands?')}</summary>
            <p>${t('A full-eternity band carries stones all the way around. A half-eternity band leaves a stretch of smooth metal underneath the finger.')} <a href="${categoryURL('eternity-bands')}">${t('Compare the bands')}</a>.</p>
          </details>
          <details>
            <summary>${t('Where will a 16- or 18-inch chain sit?')}</summary>
            <p>${t('Use a tape or a piece of string to compare the two lengths against your neckline. Include the clasp when measuring a chain you already wear, and leave room for any pendant that hangs below it.')}</p>
          </details>
          <details>
            <summary>${t('How do I compare two diamond cuts?')}</summary>
            <p>${t('Look at the outline first, then at the reflections. A round brilliant returns many small flashes. An emerald cut shows longer, more distinct bands of light.')} <a href="#/journal">${t('Read the guide to diamond cuts')}</a>.</p>
          </details>
        </div>
      </section>`;

    hero = main.querySelector('.hero');
    const stopOpening = trackOpening(
      main.querySelector('.opening'), hero, main.querySelector('.cognac-editorial'), main.querySelector('.bracelet-campaign')
    );
    renderShelf(main.querySelector('.arrivals'), {
      id: 'arrivals', title: 'New Arrivals', items: arrivals, href: arrivalsURL, action: 'View All New Arrivals',
      introduction: 'A round diamond in a gold bezel, close-fitting pavé hoops and an open cuff with a diamond at each end. See how each design sits when worn.'
    });
    renderShelf(main.querySelector('[data-selected-shelf]'), {
      id: 'selected', title: 'Selected Pieces', items: [...selected, ...remaining], href: '#/shop', action: 'View All Jewellery',
      introduction: 'Compare the warmth of a cognac oval with the clean lines of a platinum solitaire, or see how alternating cuts change the rhythm of a tennis bracelet.'
    });
    const ringOutlet = main.querySelector('[data-ring-viewer]');
    releaseRingViewer = ringViewer?.mount(ringOutlet);
    if (releaseRingViewer) {
      const heading = ringOutlet.querySelector('h2');
      heading.tabIndex = -1;
      main.querySelector('[data-show-ring]').addEventListener('click', () => {
        heading.focus({ preventScroll: true });
        ringOutlet.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      });
    }
    // Horizontal rails can trigger native lazy loading well outside the viewport.
    const photos = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        photos.unobserve(target);
        for (const image of target.querySelectorAll('[data-home-src]')) {
          image.src = image.dataset.homeSrc;
          image.removeAttribute('data-home-src');
        }
      }
    }, { rootMargin: '480px 0px' });
    for (const section of main.querySelectorAll('.cognac-editorial, .bracelet-campaign, .selected-rail')) {
      photos.observe(section);
    }
    const stopCampaigns = startCarousel(hero, campaigns);
    const stopBraceletGallery = startBraceletGallery(main.querySelector('.bracelet-campaign'));
    stopCarousel = () => {
      photos.disconnect();
      stopOpening();
      stopCampaigns();
      stopBraceletGallery();
    };
  }

  function startCarousel(element, campaigns) {
    const holdTime = 6000;
    const dissolveTime = 920;
    const manualDissolveTime = 680;
    const scenes = [...element.querySelectorAll('.campaign')];
    const markers = [...element.querySelectorAll('.hero-marker')];
    const toggle = element.querySelector('.hero-toggle');
    const snow = element.querySelector('.snow');
    const images = scenes.map(scene => scene.querySelector('.campaign-image'));
    const film = element.querySelector('.campaign-film .campaign-video');
    const cognac = element.querySelector('.campaign-cognac');
    const cognacFilm = cognac.querySelector('.cognac-film');
    const replay = cognac.querySelector('.cognac-film-replay');
    const filmIndex = campaigns.findIndex(scene => scene.video);
    const portraitViewport = window.matchMedia('(orientation: portrait)');
    const filmFormats = campaigns[filmIndex].video;
    const filmSource = (path, version) => path.startsWith('data:') ? path : `${path}?v=${version}`;
    const desktopSource = filmSource(filmFormats.landscape, 'yellow-stream-1');
    const portraitSource = filmSource(filmFormats.portrait, 'yellow-facets-4');
    const filmDuration = 860 / 60;
    const codec = 'video/mp4; codecs="avc1.640032"';
    const earlyFilm = window.yellowFilmRequest;
    delete window.yellowFilmRequest;
    const filmDownload = earlyFilm?.controller || new AbortController();
    let desktopFilmURL = null;
    let playbackReady = false;

    // One progressive download keeps the entire loop available without range
    // requests at the seam. The MP4 contains 250 ms fragments of the original AVC.
    async function streamFilm(media) {
      const buffer = media.addSourceBuffer(codec);
      const earlyResponse = earlyFilm?.url === desktopSource && await earlyFilm.response;
      const response = earlyResponse?.response || await fetch(desktopSource, { signal: filmDownload.signal });
      if (!response.ok) throw new Error('Film unavailable');
      const reader = response.body.getReader();
      // Include transfer time before MediaSource opened, not just append speed.
      const start = earlyResponse?.receivedAt ?? performance.now();
      while (media.readyState === 'open') {
        const { value, done } = await reader.read();
        if (done) {
          media.endOfStream();
          film.loop = true;
          if (!stopped && index === filmIndex) preload(nextAvailable());
          if (!playbackReady) {
            playbackReady = true;
            syncPlayback();
          }
          return;
        }
        // WebKit can reject a large first append before it parses the init segment.
        const chunkSize = 64 * 1024;
        for (let offset = 0; offset < value.length; offset += chunkSize) {
          await new Promise((resolve, reject) => {
            buffer.onupdateend = resolve;
            buffer.onerror = reject;
            buffer.appendBuffer(value.subarray(offset, offset + chunkSize));
          });
          if (!playbackReady && buffer.buffered.length) {
            // WebKit can treat the currently buffered end as the loop boundary.
            if (media.duration !== filmDuration) media.duration = filmDuration;
            const seconds = buffer.buffered.end(0);
            const elapsed = (performance.now() - start) / 1000;
            // Keep a safety margin when the measured transfer rate is below real time.
            const rate = seconds / Math.max(.001, elapsed);
            const reserve = rate >= 3 ? 1 : rate >= 1.5 ? 2 : 3;
            if (seconds >= reserve && seconds + rate * filmDuration * .8 >= filmDuration) {
              playbackReady = true;
              syncPlayback();
            }
          }
        }
      }
    }

    function primeDesktopFilm() {
      if (desktopFilmURL || desktopSource.startsWith('data:') || narrowNavigation.matches ||
          portraitViewport.matches || !visible || stopped || economicalConnection() || !motionAllowed() ||
          !window.MediaSource?.isTypeSupported(codec)) return;
      images[filmIndex].src = campaigns[filmIndex].image;
      const media = new MediaSource();
      desktopFilmURL = URL.createObjectURL(media);
      media.addEventListener('sourceopen', () => {
        streamFilm(media).catch(() => {
          if (stopped || filmDownload.signal.aborted) return;
          filmDownload.abort();
          film.loop = true;
          URL.revokeObjectURL(desktopFilmURL);
          desktopFilmURL = desktopSource;
          playbackReady = true;
          syncPlayback();
        });
      }, { once: true });
      film.loop = false;
      film.preload = 'auto';
      film.src = desktopFilmURL;
    }

    let failedVideo = null;
    let failedCognac = null;
    let filmRequested = false;
    const decoded = new Map();
    const unavailable = new Set();
    let index = 0;
    let target = null;
    let autoAdvance = false;
    let request = 0;
    let timer = 0;
    let transition = 0;
    let outgoing = null;
    let remaining = holdTime;
    let startedAt = 0;
    let paused = false;
    let visible = true;
    let stopped = false;
    let touchOrigin = null;
    let suppressClickUntil = 0;

    if (snow) {
      const layers = [
        { name: 'far', count: 40, size: 1.2, variation: 1.6, duration: 27.5, drift: 32, opacity: .46 },
        { name: 'middle', count: 25, size: 2.4, variation: 3.3, duration: 18.75, drift: 56, opacity: .62 },
        { name: 'near', count: 10, size: 5.2, variation: 4.5, duration: 12.5, drift: 82, opacity: .48 }
      ];
      for (const layer of layers) {
        for (let i = 0; i < layer.count; i += 1) {
          const flake = document.createElement('span');
          flake.dataset.depth = layer.name;
          const x = Math.random() * 104 - 2;
          const size = layer.size + Math.random() * layer.variation;
          const duration = layer.duration * (.74 + Math.random() * .52);
          const wind = layer.drift * (.45 + Math.random() * .85);
          const brightness = x > 48 && x < 82 ? .68 : 1;
          flake.style.setProperty('--x', `${x.toFixed(2)}%`);
          flake.style.setProperty('--flake-width', `${size.toFixed(2)}px`);
          flake.style.setProperty('--flake-height', `${(size * (.64 + Math.random() * .36)).toFixed(2)}px`);
          flake.style.setProperty('--flake-opacity', (layer.opacity * brightness * (.48 + Math.random() * .6)).toFixed(2));
          flake.style.setProperty('--wind', `${wind.toFixed(1)}px`);
          flake.style.setProperty('--duration', `${duration.toFixed(2)}s`);
          flake.style.setProperty('--delay', `${(-duration * (i + Math.random()) / layer.count).toFixed(2)}s`);
          snow.append(flake);
        }
      }
    }

    function loadStories(next) {
      const crop = campaigns[next].crop;
      const palette = crop === 'tennis' ? 'tennis' :
        crop === 'film' ? 'yellow' : 'cognac';
      for (const image of element.nextElementSibling.querySelectorAll(`.opening-story-${palette}[data-src]`)) {
        if (next === filmIndex && desktopFilmURL && !film.loop) image.fetchPriority = 'low';
        image.src = image.dataset.src;
        image.removeAttribute('data-src');
      }
    }

    function preload(next) {
      loadStories(next);
      if (!decoded.has(next)) {
        const image = images[next];
        for (const source of image.parentElement.querySelectorAll('[data-srcset]')) {
          source.srcset = source.dataset.srcset;
        }
        if (!image.hasAttribute('src')) image.src = campaigns[next].image;
        const ready = typeof image.decode === 'function' ? image.decode() : Promise.resolve();
        decoded.set(next, ready.then(() => true, () => {
          unavailable.add(next);
          return false;
        }));
      }
      const poster = decoded.get(next);
      // Start the dissolve as soon as either the poster or the first frame can paint.
      if (next === filmIndex && desktopFilmURL && !portraitViewport.matches) {
        if (film.readyState >= 2) return Promise.resolve(true);
        return new Promise(resolve => {
          const firstFrame = () => resolve(true);
          film.addEventListener('loadeddata', firstFrame, { once: true });
          poster.then(ready => {
            film.removeEventListener('loadeddata', firstFrame);
            resolve(ready);
          });
        });
      }
      return poster;
    }

    function nextAvailable() {
      for (let step = 1; step < scenes.length; step += 1) {
        const next = (index + step) % scenes.length;
        if (!unavailable.has(next)) return next;
      }
      return index;
    }

    function isInView() {
      return visible && !document.hidden && !header.classList.contains('menu-open');
    }

    function motionAllowed() {
      return !document.hidden && !header.classList.contains('menu-open') && !paused && !reducedMotion.matches &&
        !document.activeElement?.matches('.campaign-copy :focus-visible');
    }

    function canPlay() {
      return visible && motionAllowed() && window.scrollY <= 8;
    }

    function showFilmPoster(source) {
      if (stopped || film.getAttribute('src') !== source) return;
      failedVideo = source;
      film.classList.remove('has-frame');
      syncPlayback();
    }

    function updateCognacBeat() {
      const time = cognacFilm.currentTime;
      cognac.dataset.beat = time < 3.35 ? 'letter' : time < 6.4 ? 'gift' : 'ring';
    }

    function showCognacPoster(source) {
      if (stopped || cognacFilm.getAttribute('src') !== source) return;
      failedCognac = source;
      cognacFilm.classList.remove('has-frame');
      cognac.removeAttribute('data-beat');
      replay.hidden = true;
    }

    function economicalConnection() {
      return connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType);
    }

    // A quick slide selection should not start a competing download of the
    // opening film. Its matching poster is already painted during this window.
    let openingTimer = 0;
    function syncCognac() {
      const formats = cognacCampaign.featureFilm;
      const path = formats[portraitViewport.matches ? 'portrait' : 'landscape'];
      const source = path.startsWith('data:') ? path : `${path}?v=${portraitViewport.matches ? 'gift-manicure-3' : 'fabric-manicure-21'}`;
      const onStage = scenes[index] === cognac;
      const allowed = onStage && isInView() && !stopped && !paused &&
        ((!reducedMotion.matches && !economicalConnection()) || filmRequested) &&
        !document.activeElement?.matches('.campaign-copy a:focus-visible');
      replay.hidden = source === failedCognac;
      if (!allowed || source === failedCognac) {
        cognacFilm.pause();
        return;
      }
      if (!filmRequested && (openingTimer || (desktopFilmURL && target === filmIndex && !cognacFilm.hasAttribute('src')))) return;
      if (source !== cognacFilm.getAttribute('src')) {
        const time = cognacFilm.currentTime;
        cognacFilm.classList.remove('has-frame');
        cognacFilm.src = source;
        if (time) cognacFilm.currentTime = time;
      }
      if (cognacFilm.paused) {
        cognacFilm.play().catch(error => {
          if (error.name !== 'AbortError') showCognacPoster(source);
        });
      }
    }

    function syncPlayback() {
      if (timer) {
        remaining = Math.max(0, remaining - (performance.now() - startedAt));
        window.clearTimeout(timer);
        timer = 0;
      }
      const playing = !stopped && canPlay();
      element.classList.toggle('is-in-view', isInView());
      element.classList.toggle('is-playing', playing);
      syncCognac();
      refreshPlaybackControl();
      const filmOnStage = index === filmIndex || outgoing === scenes[filmIndex];
      let source = portraitViewport.matches ? portraitSource : desktopSource;
      if (target === filmIndex || filmOnStage) primeDesktopFilm();
      if (!portraitViewport.matches && desktopFilmURL) source = playbackReady ? desktopFilmURL : null;
      if (filmOnStage && source && visible && source !== failedVideo && !stopped && !economicalConnection() && motionAllowed()) {
        if (film.getAttribute('src') !== source) {
          const currentTime = film.currentTime;
          film.classList.remove('has-frame');
          film.src = source;
          film.currentTime = currentTime;
        }
        if (film.paused) {
          film.play().catch(error => {
            if (error.name !== 'AbortError') showFilmPoster(source);
          });
        }
      } else if (!film.paused) {
        film.pause();
      }
      if (campaigns[index] === cognacCampaign || index === filmIndex ||
          !playing || transition || target !== null || nextAvailable() === index) return;
      startedAt = performance.now();
      timer = window.setTimeout(() => {
        timer = 0;
        show(nextAvailable(), true);
      }, remaining);
    }

    function finishDissolve() {
      window.clearTimeout(transition);
      transition = 0;
      outgoing?.classList.remove('outgoing');
      outgoing = null;
      element.classList.remove('is-dissolving');
      if (target !== null) {
        // Commit the hidden state if the next selection is the scene just faded away.
        if (typeof getComputedStyle === 'function') getComputedStyle(images[target].closest('.campaign-media')).opacity;
        prepareTarget();
      } else {
        syncPlayback();
      }
    }

    async function prepareTarget() {
      const next = target;
      const serial = ++request;
      const ready = next === index || await preload(next);
      if (serial !== request || stopped) return;
      target = null;
      markers[next].classList.remove('is-pending');
      remaining = holdTime;
      if (ready && next !== index && (!autoAdvance || canPlay())) {
        outgoing = scenes[index];
        const focusedLink = outgoing.contains(document.activeElement);
        if (focusedLink) markers[next].focus({ preventScroll: true });
        if (!reducedMotion.matches) {
          const duration = autoAdvance ? dissolveTime : manualDissolveTime;
          element.style.setProperty('--campaign-dissolve', `${duration}ms`);
          element.classList.add('is-dissolving');
          outgoing.classList.replace('current', 'outgoing');
          transition = window.setTimeout(finishDissolve, duration + 80);
        } else {
          outgoing.classList.remove('current');
          outgoing = null;
        }
        scenes[index].inert = true;
        scenes[index].setAttribute('aria-hidden', 'true');
        markers[index].setAttribute('aria-pressed', 'false');
        index = next;
        scenes[index].classList.add('current');
        scenes[index].inert = false;
        scenes[index].removeAttribute('aria-hidden');
        markers[index].setAttribute('aria-pressed', 'true');
        header.style.setProperty('--hero-rail-ink', campaigns[index].railInk);
      }
      // Leave bandwidth for the selected film and its own collection tiles.
      if (index !== 0 && !(index === filmIndex && desktopFilmURL && !film.loop)) preload(nextAvailable());
      syncPlayback();
    }

    function show(next, byTimer = false) {
      target = next;
      autoAdvance = byTimer;
      markers.forEach((marker, position) => {
        marker.classList.toggle('is-pending', !byTimer && position === next && next !== index);
      });
      syncPlayback();
      if (transition) preload(next);
      else prepareTarget();
    }

    function refreshPlaybackControl() {
      const onCognac = scenes[index] === cognac;
      const onHold = paused || (reducedMotion.matches && !(onCognac && filmRequested));
      toggle.classList.toggle('is-paused', onHold);
      const label = onCognac ? (onHold ? 'Resume the film' : 'Pause the film')
        : (onHold ? 'Play slideshow' : 'Pause slideshow');
      toggle.setAttribute('aria-label', t(label));
    }

    for (const marker of markers) {
      marker.addEventListener('click', () => show(Number(marker.dataset.scene)));
    }
    toggle.addEventListener('click', () => {
      paused = !paused;
      syncPlayback();
    });
    replay.addEventListener('click', () => {
      filmRequested = true;
      cognac.classList.add('is-film-requested');
      cognacFilm.currentTime = 0;
      paused = false;
      updateCognacBeat();
      syncPlayback();
    });
    cognacFilm.addEventListener('playing', () => {
      cognacFilm.classList.add('has-frame');
      replay.textContent = t('Replay the film');
      updateCognacBeat();
    });
    cognacFilm.addEventListener('timeupdate', updateCognacBeat);
    cognacFilm.addEventListener('error', () => showCognacPoster(cognacFilm.getAttribute('src')));
    film.addEventListener('playing', () => film.classList.add('has-frame'));
    film.addEventListener('error', () => showFilmPoster(film.getAttribute('src')));
    function motionChanged() {
      filmRequested = false;
      cognac.classList.remove('is-film-requested');
      if (reducedMotion.matches) {
        cognac.removeAttribute('data-beat');
        replay.textContent = t('Watch the film');
      }
      if (reducedMotion.matches && transition) finishDissolve();
      syncPlayback();
    }
    reducedMotion.addEventListener('change', motionChanged);
    function changeFormat() {
      if (portraitViewport.matches && desktopFilmURL?.startsWith('blob:')) {
        filmDownload.abort();
        film.loop = true;
        URL.revokeObjectURL(desktopFilmURL);
        desktopFilmURL = desktopSource;
        playbackReady = true;
      }
      syncPlayback();
    }
    portraitViewport.addEventListener('change', changeFormat);
    connection?.addEventListener('change', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);
    element.addEventListener('focusin', syncPlayback);
    element.addEventListener('focusout', () => queueMicrotask(syncPlayback));
    element.addEventListener('transitionend', event => {
      if (transition && event.propertyName === 'opacity' && event.target === images[index].closest('.campaign-media')) {
        finishDissolve();
      }
    });
    const menuObserver = typeof MutationObserver === 'function' ? new MutationObserver(syncPlayback) : null;
    menuObserver?.observe(header, { attributes: true, attributeFilter: ['class'] });

    element.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch' || !event.isPrimary || event.target.closest('.hero-controls')) return;
      touchOrigin = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    element.addEventListener('pointercancel', event => {
      if (event.pointerId === touchOrigin?.id) touchOrigin = null;
    });
    element.addEventListener('pointerup', event => {
      if (!touchOrigin || event.pointerId !== touchOrigin.id) return;
      const dx = event.clientX - touchOrigin.x;
      const dy = event.clientY - touchOrigin.y;
      touchOrigin = null;
      if (Math.abs(dx) < 38 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;

      suppressClickUntil = performance.now() + 320;
      const direction = dx < 0 ? 1 : -1;
      show(((target ?? index) + direction + scenes.length) % scenes.length);
    });

    element.addEventListener('click', event => {
      if (event.target.closest('.campaign-copy') && performance.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio > 0;
      syncPlayback();
    }, { threshold: [0, .001] });
    observer.observe(element);
    // Let the first film buffer before requesting the three tiles beneath it.
    // Scroll intent, a blocked autoplay or slow video must never strand those tiles.
    const pendingTiles = new AbortController();
    const tileOptions = { signal: pendingTiles.signal, once: true, passive: true };
    function primeTiles() {
      pendingTiles.abort();
      clearTimeout(tileTimer);
      loadStories(index);
    }
    const tileTimer = setTimeout(primeTiles, 1500);
    if (portraitViewport.matches || reducedMotion.matches || economicalConnection() || window.scrollY) {
      primeTiles();
    } else {
      cognacFilm.addEventListener('playing', primeTiles, tileOptions);
      cognacFilm.addEventListener('error', primeTiles, tileOptions);
      for (const event of ['wheel', 'touchstart', 'scroll']) window.addEventListener(event, primeTiles, tileOptions);
    }
    header.style.setProperty('--hero-rail-ink', campaigns[index].railInk);
    primeDesktopFilm();
    if (desktopFilmURL && scenes[index] === cognac) {
      openingTimer = setTimeout(() => {
        openingTimer = 0;
        if (!stopped && target === null && scenes[index] === cognac) syncCognac();
      }, 180);
    }
    syncPlayback();

    return () => {
      stopped = true;
      clearTimeout(openingTimer);
      pendingTiles.abort();
      clearTimeout(tileTimer);
      film.pause();
      cognacFilm.pause();
      filmDownload.abort();
      if (desktopFilmURL?.startsWith('blob:')) URL.revokeObjectURL(desktopFilmURL);
      observer.disconnect();
      menuObserver?.disconnect();
      window.clearTimeout(timer);
      window.clearTimeout(transition);
      document.removeEventListener('visibilitychange', syncPlayback);
      reducedMotion.removeEventListener('change', motionChanged);
      portraitViewport.removeEventListener('change', changeFormat);
      connection?.removeEventListener('change', syncPlayback);
    };
  }

  const stories = {
    heritage: {
      heading: 'From Candlelight to Daylight',
      image: 'images/heritage-bench.webp',
      alt: 'Illustrated reconstruction of an eighteenth-century jeweller’s bench',
      introduction: 'The way a diamond catches the light has occupied cutters and jewellers for centuries. Three chapters follow that question from seventeenth-century Europe to the Cognac Oval.',
      sections: [
        ['seventeenth-century', '17th century · By candlelight',
          'A rose-cut diamond has triangular facets rising above a flat base. In the candlelit rooms of seventeenth-century Europe, each small movement shifted the reflections across those facets. By the end of the century, cutters were developing early brilliant cuts with more facets.',
          ['History of jewellery at the V&A', 'https://www.vam.ac.uk/articles/a-history-of-jewellery']],
        ['eighteenth-century', '18th century · From stone to setting',
          'Cut and setting worked together. An English brooch from around 1790 pairs a rose-cut diamond with smaller stones, each set in silver on a rose-gold base. Its leaves show how many separate points of light a jeweller could arrange in one piece.',
          ['See the brooch at Museums Victoria', 'https://collections.museumsvictoria.com.au/items/2593346']],
        ['cognac-today', 'Today · The Cognac Oval',
          'Two pale baguettes bring out the warmth of the oval between them. The claws curl around the edge of the stone, and the rose-gold band catches a different light when the hand moves across the fabric. In the film, that change is what brings the gift into view.',
          ['Examine the Ring', cognacCampaign.href]]
      ],
      spreads: {
        'cognac-today': [
          { src: 'images/about-cognac-setting.webp', width: 1248, height: 832,
            alt: 'Close view of rose-gold claws and a tapered baguette beside an oval cognac diamond',
            caption: 'The Cognac Oval from the side, where the claws curl over the stone.' },
          { src: cognacCampaign.image, width: 1536, height: 1024, alt: cognacCampaign.alt }
        ]
      },
      action: ['Back to the film', '#/']
    },
    about: {
      heading: 'About {brand}',
      image: cognacStudio.image,
      alt: cognacStudio.alt,
      introduction: 'We bring together diamond jewellery in gold and platinum. Look at the shape of the stone, the setting that frames it and the way the finished piece moves when worn. These are the details that guide our collection.',
      introLink: ['From Candlelight to Daylight', '#/heritage'],
      sections: [
        ['the-stone', 'The stone sets the proportions', [
          'A cognac oval and an emerald-cut solitaire ask for different settings. The oval in our collection is framed by tapered baguettes, with rose gold picking up the warm colour of the centre stone. A slender platinum band lets the straight edges and clipped corners of the emerald cut stand out.',
          'The same attention to outline runs through the collection. A bezel follows the round edge of a pendant. An open cuff leaves space between two small diamonds, so the polished gold is as much a part of the design as the stones.'
        ], ['See the Cognac Oval', '#/piece/cognac-oval']],
        ['wear-and-movement', 'How a piece moves', [
          'On a tennis bracelet, the links bend around the wrist and the stones turn into the light one by one. In our alternating bracelet, the round diamonds give quick flashes between the longer reflections of the emerald cuts. In our studs, each stone weighs two carats, so you can compare how four cuts change the outline on the ear.'
        ], ['Explore Tennis Bracelets', categoryURL('tennis-bracelets')]],
        ['diamond-origin', 'Natural and lab-grown diamonds', [
          'Both are part of the collection, and the origin of each diamond is listed alongside its cut, carat weight and metal. You can compare pieces by origin or start with a shape you like and look at the different settings around it. The studio views make it easier to see the details that distinguish one piece from another.'
        ]],
        ['at-human-scale', 'Jewellery at human scale', [
          'Every piece has a studio photograph and a worn view. Look closely at the prongs and the shape of the band, then see how the ring sits on a finger. Compare two chain lengths against a neckline, or look at how a close-fitting hoop and a short drop frame the ear. We want you to be able to picture the piece on yourself before you choose it.'
        ]]
      ],
      spreads: {
        'the-stone': [
          { src: 'images/about-cognac-setting.webp', width: 1248, height: 832,
            alt: 'Close view of rose-gold claws and a tapered baguette beside an oval cognac diamond',
            caption: 'The Cognac Oval from the side, where the claws curl over the stone.' },
          { src: 'images/emerald-solitaire.webp', width: 622, height: 622,
            alt: 'A four-prong emerald-cut diamond solitaire with a plain platinum band',
            caption: 'A slender platinum band lets the emerald-cut solitaire stand out.' }
        ],
        'wear-and-movement': [
          { src: 'images/wrist-banner.webp', width: 1752, height: 897,
            alt: 'A diamond tennis bracelet curves around a wrist against folds of copper-coloured silk',
            caption: 'Alternating round and emerald cuts follow the curve of the wrist.' }
        ],
        'diamond-origin': [
          { src: 'images/emerald-studs.webp', width: 622, height: 622,
            alt: 'A pair of emerald-cut diamond studs in four-prong platinum baskets',
            caption: 'Studio view of the lab-grown emerald-cut studs in platinum.' },
          { src: 'images/emerald-studs-wear.webp', width: 622, height: 622,
            alt: 'One emerald-cut diamond stud worn on the earlobe',
            caption: 'The same design worn on the ear.' }
        ]
      },
      finale: {
        src: 'images/about-collection-finale.webp', width: 1536, height: 1024,
        alt: 'A round diamond in a yellow-gold bezel on a fine chain at the collarbone'
      },
      action: ['Explore the Collection', '#/shop']
    },
    atelier: {
      heading: 'Inside the Atelier',
      image: 'images/atelier.webp',
      alt: 'A jeweller holding a ring and positioning a diamond in its setting',
      introduction: 'The setting shapes how a stone is held, how much light reaches it, and how the finished piece feels to wear.',
      sections: [
        ['setting', 'The Setting', 'Slim prongs leave more of a diamond visible. A low basket keeps a stone closer to the hand, while a taller setting leaves the underside more open. On a tennis bracelet, each stone has its own setting and the links allow the bracelet to move with the wrist.'],
        ['metals', 'Precious Metals', 'Platinum and white gold frame colorless stones in cool tones. Yellow gold adds warmth around the stone. Rose gold brings out the warm tones of cognac and pink diamonds. Look at the worn view to see how the metal reads against skin and clothing.'],
        ['care', 'Care & Storage', 'Keep chains, rings and bracelets in separate compartments so the pieces stay apart. Fasten a fine necklace before putting it away to help prevent tangles. If a stone shifts or a clasp stops closing securely, set the piece aside for a jeweller to inspect.']
      ],
      action: ['Explore Rings', categoryURL('rings')]
    },
    journal: {
      heading: 'A Guide to Diamond Cuts',
      image: 'images/journal.webp',
      alt: 'Round brilliant and rectangular emerald-cut diamonds side by side',
      introduction: 'A cut determines the outline of a diamond and the pattern of light you see as you turn it.',
      sections: [
        ['round', 'Round Brilliant', 'The round brilliant uses triangular and kite-shaped facets that meet at different angles. As the stone moves, those facets return many small flashes. The round outline lends itself to pairs of studs and continuous rows in eternity bands.'],
        ['emerald', 'Emerald Cut', 'The emerald cut uses stepped rectangular facets and clipped corners. Its broad facets return long bands of light. The open table also makes inclusions easier to see, so clarity matters when choosing an emerald-cut diamond.'],
        ['pairing', 'Wearing Pieces Together', 'Give a pendant room to sit on its own by pairing it with a shorter fine chain. At the wrist, a plain cuff echoes the shape of a tennis bracelet while leaving its line of diamonds distinct. At the ear, compare a snug huggie with a short drop to see how much movement you prefer.']
      ],
      action: ['Explore Diamond Studs', categoryURL('diamond-studs')]
    }
  };

  function renderStorySpread(photos) {
    return `<div class="story-spread${photos.length > 1 ? ' story-spread-pair' : ''}">
      ${photos.map(({ src, width, height, alt, caption }) => `
        <figure>
          <div class="story-photo-frame">
            <img src="${src}" width="${width}" height="${height}" alt="${escapeHTML(t(alt))}" loading="lazy" decoding="async">
          </div>
          <figcaption>${escapeHTML(t(caption))}</figcaption>
        </figure>`).join('')}
    </div>`;
  }

  function renderStory(id, section) {
    const story = stories[id];
    const [actionLabel, actionURL] = story.action;
    const finale = story.finale;
    main.innerHTML = `
      <article class="story${story.spreads ? ' story-illustrated' : ''}">
        <header class="story-heading">
          <h1 tabindex="-1">${t(story.heading, { brand: escapeHTML(brand) })}</h1>
          <p>${escapeHTML(t(story.introduction))}</p>
          ${story.introLink ? `<a class="link-line story-related" href="${story.introLink[1]}">${escapeHTML(t(story.introLink[0]))}</a>` : ''}
        </header>
        ${story.spreads ? `<div class="story-image story-photo-frame">
          <img src="${story.image}" alt="${escapeHTML(t(story.alt))}" decoding="async">
        </div>` : `<img class="story-image" src="${story.image}" alt="${escapeHTML(t(story.alt))}">`}
        <div class="story-text">
          ${story.sections.map(([key, heading, body, link]) => `
            <section id="${key}">
              <h2 tabindex="-1">${escapeHTML(t(heading))}</h2>
              ${[body].flat().map(paragraph => `<p>${escapeHTML(t(paragraph))}</p>`).join('')}
              ${link ? `<a class="link-line story-related" href="${link[1]}">${escapeHTML(t(link[0]))}</a>` : ''}
            </section>
            ${story.spreads?.[key] ? renderStorySpread(story.spreads[key]) : ''}`).join('')}
          ${finale ? '' : `<a class="link-line" href="${actionURL}">${escapeHTML(t(actionLabel))}</a>`}
        </div>
        ${finale ? `<div class="story-finale">
          <div class="story-photo-frame story-finale-media">
            <img src="${finale.src}" width="${finale.width}" height="${finale.height}" alt="${escapeHTML(t(finale.alt))}" loading="lazy" decoding="async">
          </div>
          <a class="solid-button story-finale-action" href="${actionURL}">${escapeHTML(t(actionLabel))}</a>
        </div>` : ''}
      </article>`;

    if (!story.sections.some(([key]) => key === section)) return null;
    return document.getElementById(section).querySelector('h2');
  }

  function trackStoryPhotoZoom(article) {
    const frames = [...article.querySelectorAll('.story-photo-frame')];
    const ready = new Map();
    let updateFrame = 0;

    function paint() {
      updateFrame = 0;
      const height = window.innerHeight;
      const updates = [];
      for (const [frame, state] of ready) {
        const bounds = frame.getBoundingClientRect();
        const distance = Math.max(1, Math.min(height * .76, bounds.height * 1.15));
        const progress = Math.max(0, Math.min(1, (Math.min(state.start, height * .76) - bounds.top) / distance));
        const eased = (progress * progress * (3 - 2 * progress)).toFixed(4);
        if (state.progress !== eased) {
          state.progress = eased;
          updates.push([frame, eased]);
        }
      }
      for (const [frame, progress] of updates) frame.style.setProperty('--story-photo-progress', progress);
    }

    function schedule() {
      if (!updateFrame) updateFrame = requestAnimationFrame(paint);
    }

    function enable(frame) {
      if (ready.has(frame)) return;
      const height = window.innerHeight;
      const { top, bottom } = frame.getBoundingClientRect();
      const line = height * .76;
      ready.set(frame, { start: bottom > 0 && top < height ? Math.min(line, top) : line });
      schedule();
    }

    function revealFinished(event) {
      const photo = event.target;
      if (event.propertyName !== 'transform' || !photo.matches('.story-media')) return;
      const frame = photo.matches('.story-photo-frame') ? photo : photo.querySelector('.story-photo-frame');
      if (frame) enable(frame);
    }

    for (const frame of frames) {
      if (!frame.closest('.story-reveal-pending')) enable(frame);
    }
    article.addEventListener('transitionend', revealFinished);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      article.removeEventListener('transitionend', revealFinished);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(updateFrame);
      for (const frame of ready.keys()) frame.style.removeProperty('--story-photo-progress');
    };
  }

  function watchStoryReveals(article) {
    if (reducedMotion.matches || typeof IntersectionObserver !== 'function') return;

    const pending = 'story-reveal-pending';
    const finaleMedia = article.querySelector('.story-finale-media');
    const finaleAction = article.querySelector('.story-finale-action');
    let finaleActionInView = false;
    const revealLine = window.innerHeight * .8;
    const waiting = [...article.querySelectorAll('.story-image, .story-text > section, .story-spread figure, .story-finale-media, .story-finale-action')]
      .filter(element => element.getBoundingClientRect().top >= revealLine);
    const show = element => element.classList.remove(pending);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target;
        observer.unobserve(element);
        if (element === finaleAction) {
          finaleActionInView = true;
          showFinaleAction();
          continue;
        }
        if (element.matches('section')) {
          show(element);
          continue;
        }

        const chapter = element.closest('.story-spread')?.previousElementSibling;
        if (chapter?.classList.contains(pending)) finishReveal(chapter);

        const image = element.matches('img') ? element : element.querySelector('img');
        const showPhoto = () => {
          show(element);
          if (element === finaleMedia) showFinaleAction();
        };
        if (image.complete || typeof image.decode !== 'function') showPhoto();
        else {
          image.loading = 'eager';
          image.decode().then(showPhoto, showPhoto);
        }
      }
    }, { rootMargin: '0px 0px -64px 0px' });

    for (const element of waiting) {
      const effect = element === finaleAction ? 'story-action-reveal' : element.matches('section') ? 'story-chapter' : 'story-media';
      element.classList.add(effect, pending);
      observer.observe(element);
    }
    const stopPhotoZoom = finePointer.matches ? trackStoryPhotoZoom(article) : null;

    function showFinaleAction() {
      if (finaleActionInView && !finaleMedia.classList.contains(pending)) show(finaleAction);
    }

    function finishReveal(element) {
      observer.unobserve(element);
      show(element);
    }

    function revealFocusedContent(event) {
      const target = event.target.closest(`.story-chapter.${pending}, .story-action-reveal.${pending}`);
      if (target) finishReveal(target);
    }

    function settle() {
      observer.disconnect();
      stopPhotoZoom?.();
      for (const element of waiting) show(element);
      article.removeEventListener('focusin', revealFocusedContent);
      reducedMotion.removeEventListener('change', motionChanged);
    }

    function motionChanged() {
      if (reducedMotion.matches) settle();
    }

    article.addEventListener('focusin', revealFocusedContent);
    reducedMotion.addEventListener('change', motionChanged);
    return settle;
  }

  function entryForCurrentRoute() {
    const stored = history.state?.jewelsEntry;
    if (Number.isFinite(stored)) return stored;
    const entry = ++nextEntry;
    try { history.replaceState({ ...history.state, jewelsEntry: entry }, ''); } catch {}
    return entry;
  }

  function renderRoute(initial = false, restoredPosition, dissolve = false, staggerCatalog = false) {
    routeFade?.cancel();
    routeFade = null;
    document.querySelectorAll('.shop-dialog[open]').forEach(dialog => dialog.close());
    releaseRingViewer?.();
    releaseRingViewer = undefined;
    releaseStoryReveal?.();
    releaseStoryReveal = undefined;
    catalogEntrance?.stop();
    catalogEntrance = undefined;
    stopCarousel();
    stopCarousel = () => {};
    hero = null;
    updateOpening = () => {};
    closeMenu(false, true);

    const [path, query] = (location.hash.slice(1) || '/').split('?');
    const parameters = new URLSearchParams(query);
    isHome = path === '/';
    activeSection = '';
    let articleHeading = null;
    stopWheelGlide();
    main.classList.toggle('home-page', isHome);
    if (isHome) renderHome();
    else if (path === '/bespoke') {
      activeSection = 'bespoke';
      shop.renderBespoke(main);
    }
    else if (path === '/favourites') shop.renderFavourites(main);
    else if (path === '/shop') {
      activeSection = parameters.has('category') || (!parameters.has('origin') && !parameters.has('colored')) ? 'jewellery' : 'diamonds';
      catalogEntrance = shop.renderCatalog(main, parameters, { stagger: staggerCatalog });
    } else if (path.startsWith('/piece/')) {
      activeSection = 'jewellery';
      shop.renderProduct(main, path.slice('/piece/'.length), parameters);
    } else if (path === '/about' || path === '/atelier' || path === '/journal' || path === '/heritage') {
      activeSection = path.slice(1);
      articleHeading = renderStory(activeSection, parameters.get('section'));
    } else {
      main.innerHTML = `<section class="story-heading"><h1 tabindex="-1">${t('Page unavailable')}</h1><a class="link-line" href="#/">${t('Return Home')}</a></section>`;
    }

    if (!initial && activeSection === 'about' && restoredPosition === undefined && !reducedMotion.matches) {
      main.querySelector('.story-heading')?.classList.add('about-heading-arrival');
    }
    layoutAtmosphere();
    const heading = main.querySelector('h1');
    const favouritesLink = header.querySelector('[data-favourites-link]');
    if (path === '/favourites') favouritesLink.setAttribute('aria-current', 'page');
    else favouritesLink.removeAttribute('aria-current');
    const pageTitle = activeSection === 'about' ? t('About') : heading?.textContent ?? t('Diamond Jewellery');
    document.title = isHome ? `${brand} | ${t('Diamond Jewellery')}` : `${pageTitle} | ${brand}`;
    updateMenuButtons();
    if (restoredPosition !== undefined) {
      window.scrollTo({ top: restoredPosition, behavior: 'instant' });
      (articleHeading ?? (isHome ? main : heading ?? main)).focus({ preventScroll: true });
    } else if (articleHeading) {
      articleHeading.scrollIntoView({ behavior: 'instant' });
      if (!initial) articleHeading.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (!initial) (isHome ? main : heading ?? main).focus({ preventScroll: true });
    }
    const illustratedStory = main.querySelector('.story-illustrated');
    if (illustratedStory) releaseStoryReveal = watchStoryReveals(illustratedStory);
    updateHeader(true);
    if (!initial && !dissolve && !reducedMotion.matches && typeof main.animate === 'function') {
      routeFade = main.animate([{ opacity: .58 }, { opacity: 1 }], {
        duration: 380,
        easing: getComputedStyle(main).getPropertyValue('--ease-arrival').trim()
      });
    }
  }

  function navigateRoute({ fromFinale = false, staggerCatalog = false } = {}) {
    const next = entryForCurrentRoute();
    // History traversal can fire both popstate and hashchange for the same entry.
    if (next === requestedEntry) return;
    requestedEntry = next;
    stopWheelGlide();
    const restoredPosition = scrollPositions.get(next);
    const request = ++routeRequest;
    routeTransition?.skipTransition();
    routeFade?.cancel();
    const motion = !reducedMotion.matches;
    const dissolve = motion && typeof document.startViewTransition === 'function';
    const finaleFade = fromFinale && motion && !dissolve && typeof main.animate === 'function';
    const root = document.documentElement;
    root.removeAttribute('data-language-transition');
    root.toggleAttribute('data-finale-transition', fromFinale && dissolve);
    const revealCatalog = () => {
      if (request === routeRequest) catalogEntrance?.start();
    };
    const update = () => {
      if (request !== routeRequest) return;
      renderedEntry = next;
      renderRoute(false, restoredPosition, dissolve || finaleFade, staggerCatalog && motion);
      if (finaleFade && !reducedMotion.matches) {
        routeFade = main.animate([{ opacity: .08 }, { opacity: 1 }], {
          duration: 540,
          easing: getComputedStyle(main).getPropertyValue('--ease-arrival').trim()
        });
      }
      if (!dissolve && catalogEntrance) {
        if (routeFade) routeFade.finished.then(revealCatalog, revealCatalog);
        else revealCatalog();
      }
      rememberScroll();
    };
    if (!dissolve) {
      if (finaleFade) {
        routeFade = main.animate([{ opacity: 1 }, { opacity: .08 }], {
          duration: 300,
          easing: getComputedStyle(main).getPropertyValue('--ease-flow').trim(),
          fill: 'forwards'
        });
        routeFade.finished.then(update, update);
      } else update();
      return;
    }
    const transition = document.startViewTransition(update);
    routeTransition = transition;
    transition.ready.catch(() => {});
    function finishTransition() {
      if (routeTransition !== transition) return;
      root.removeAttribute('data-finale-transition');
      routeTransition = null;
      revealCatalog();
    }
    transition.finished.then(finishTransition, finishTransition);
  }

  narrowNavigation.addEventListener('change', () => closeMenu());
  window.addEventListener('resize', () => main.querySelectorAll('.selected-rail').forEach(syncSelection), { passive: true });
  window.addEventListener('popstate', navigateRoute);
  window.addEventListener('hashchange', navigateRoute);
  requestedEntry = renderedEntry = entryForCurrentRoute();
  renderChrome();
  renderRoute(true);
})();
