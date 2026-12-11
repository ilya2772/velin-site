(() => {
  'use strict';

  const { brand, products, categories } = window.VelinData;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const price = product => product.price === null ? 'Price on request' : money.format(product.price);
  const pieceURL = product => `#/piece/${encodeURIComponent(product.id)}`;
  const categoryURL = id => `#/shop?category=${encodeURIComponent(id)}`;
  const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  const cross = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m6 6 12 12M18 6 6 18"/></svg>';

  function renderCards(items) {
    return items.map(product => `
      <article class="product-card">
        <a href="${pieceURL(product)}" aria-labelledby="piece-name-${escapeHTML(product.id)}"
           aria-describedby="piece-spec-${escapeHTML(product.id)} piece-price-${escapeHTML(product.id)}">
          <div class="card-image">
            <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.alt)}" width="640" height="640" loading="lazy" decoding="async">
            <img class="card-alternate" src="${escapeHTML(product.alternate)}" alt="" width="640" height="640" loading="lazy" decoding="async">
          </div>
          <div class="card-caption">
            <h3 id="piece-name-${escapeHTML(product.id)}">${escapeHTML(product.name)}</h3>
            <p class="card-spec" id="piece-spec-${escapeHTML(product.id)}"><span>${escapeHTML(product.origin)}</span><span>${escapeHTML(product.weight)}</span></p>
            <p class="card-price" id="piece-price-${escapeHTML(product.id)}">${price(product)}</p>
          </div>
        </a>
      </article>`).join('');
  }

  function prepareCardImages(container) {
    for (const alternate of container.querySelectorAll('.card-alternate')) {
      function revealWhenDecoded() {
        if (typeof alternate.decode !== 'function') {
          alternate.classList.add('is-ready');
          return;
        }
        alternate.decode().then(() => alternate.classList.add('is-ready'), () => {});
      }

      if (alternate.complete && alternate.naturalWidth) revealWhenDecoded();
      else alternate.addEventListener('load', revealWhenDecoded, { once: true });
    }
  }

  function indexText(value) {
    return value.toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim();
  }

  function matchesSearch(product, query) {
    const haystack = indexText([
      product.name, product.origin, product.weight, product.cut, product.color, product.metal, product.description,
      categories.find(category => category.id === product.category)?.label ?? ''
    ].join(' '));
    return indexText(query).split(/\s+/).every(word => haystack.includes(word));
  }

  function filterProducts(parameters) {
    return products.filter(product => filterFields.every(({ key }) => {
      const value = parameters.get(key);
      return !value || value === product[key] || key === 'cut' && product.cut.split(' & ').includes(value);
    }) && (parameters.get('colored') !== '1' || product.color !== 'Colorless') &&
      (parameters.get('new') !== '1' || product.newArrival === true) &&
      matchesSearch(product, parameters.get('q') ?? ''));
  }

  const filterFields = [
    { key: 'category', label: 'Category', values: categories.map(({ id, label }) => ({ value: id, label })) },
    ...[
      ['origin', 'Diamond Origin'], ['cut', 'Cut'], ['color', 'Color'], ['metal', 'Metal']
    ].map(([key, label]) => ({
      key, label, values: Array.from(new Set(products.map(product => product[key]))).map(value => ({ value, label: value }))
    }))
  ];

  const catalogueIntroductions = {
    all: 'Explore the collection by silhouette, from a solitaire on a fine chain to a line of diamonds at the wrist. Compare the cuts side by side, then open a piece to see its setting and how it looks when worn.',
    arrivals: 'A marquise solitaire, a rivière of round diamonds and fine gold hoops with pavé at the front. Look for the different ways the new pieces hold and reflect the light.',
    colored: 'Cognac, fancy yellow and pink diamonds each read differently against their setting. Look at where the colour is strongest across the face of the stone and how the surrounding metal frames it.',
    natural: 'Explore natural diamonds across the collection. Open a piece to compare its outline, carat weight and setting in the studio and worn views.',
    lab: 'Explore lab-grown diamonds in settings from fine chains to platinum solitaires. Use the cut and metal filters to bring similar pieces together for comparison.'
  };

  function renderCatalog(outlet, initialParameters) {
    const parameters = new URLSearchParams(initialParameters);
    outlet.innerHTML = `
      <section class="shop-page catalog">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Jewellery</span></nav>
        <div class="catalog-intro">
          <h1 tabindex="-1"></h1>
          <p></p>
        </div>
        <form class="catalog-filters" aria-label="Filter jewellery">
          ${filterFields.map(field => `
            <label>
              <span>${field.label}</span>
              <select name="${field.key}">
                <option value="">All</option>
                ${field.values.map(({ value, label }) => `<option value="${escapeHTML(value)}">${escapeHTML(label)}</option>`).join('')}
              </select>
            </label>`).join('')}
        </form>
        <div class="catalog-results-bar">
          <p class="results-count" role="status"></p>
          <button type="button" class="link-line filter-reset">Reset filters</button>
        </div>
        <div class="product-grid catalog-grid"></div>
        <div class="catalog-empty" hidden>
          <h2>No pieces found</h2>
          <p>Try a different search or clear the filters.</p>
          <button type="button" class="solid-button" data-reset>Clear search and filters</button>
        </div>
      </section>`;

    const section = outlet.querySelector('.catalog');
    const filters = section.querySelector('.catalog-filters');
    const title = section.querySelector('h1');
    const intro = section.querySelector('.catalog-intro p');
    const count = section.querySelector('.results-count');
    const grid = section.querySelector('.catalog-grid');
    const empty = section.querySelector('.catalog-empty');
    const reset = section.querySelector('.filter-reset');
    let resultsFade;
    const cards = document.createElement('template');
    cards.innerHTML = renderCards(products);
    const cardByProduct = new Map(products.map((product, index) => [product, cards.content.children[index]]));
    prepareCardImages(cards.content);

    function refresh(updateURL) {
      const items = filterProducts(parameters);
      const category = categories.find(item => item.id === parameters.get('category'));
      const query = parameters.get('q');
      const colored = parameters.get('colored') === '1';
      const newArrivals = parameters.get('new') === '1';
      const origin = parameters.get('origin');
      const collectionTitle = colored ? 'Colored Diamonds' : origin ?? 'All Jewellery';

      for (const { key } of filterFields) filters.elements.namedItem(key).value = parameters.get(key) ?? '';
      title.textContent = query ? `Results for “${query}”` : newArrivals ? 'New Arrivals' : category?.label ?? collectionTitle;
      const overview = newArrivals ? catalogueIntroductions.arrivals : colored ? catalogueIntroductions.colored :
        origin === 'Natural Diamond' ? catalogueIntroductions.natural : origin === 'Lab-Grown Diamond' ? catalogueIntroductions.lab : catalogueIntroductions.all;
      intro.textContent = query ? '' : category?.description ?? overview;
      intro.hidden = !intro.textContent;
      const itemCount = `${items.length} ${items.length === 1 ? 'piece' : 'pieces'}`;
      count.textContent = itemCount;
      reset.hidden = !parameters.size;
      empty.hidden = items.length > 0;
      grid.replaceChildren(...items.map(product => cardByProduct.get(product)));

      if (updateURL) {
        resultsFade?.cancel();
        if (!reducedMotion.matches) {
          resultsFade = (items.length ? grid : empty).animate([{ opacity: .7 }, { opacity: 1 }], {
            duration: 260,
            easing: getComputedStyle(section).getPropertyValue('--ease-arrival').trim()
          });
        }
        document.title = `${title.textContent} | ${brand}`;
        const url = `#/shop${parameters.size ? `?${parameters}` : ''}`;
        try {
          history.replaceState(history.state, '', url);
        } catch {
          location.hash = url;
        }
      }
    }

    filters.addEventListener('change', event => {
      const { name, value } = event.target;
      if (value) parameters.set(name, value);
      else parameters.delete(name);
      refresh(true);
    });
    filters.addEventListener('submit', event => event.preventDefault());

    function resetFilters() {
      for (const key of [...parameters.keys()]) parameters.delete(key);
      refresh(true);
      filters.elements.namedItem('category').focus();
    }

    reset.addEventListener('click', resetFilters);
    empty.querySelector('[data-reset]').addEventListener('click', resetFilters);
    refresh(false);
  }

  function renderProduct(outlet, id) {
    const product = products.find(item => item.id === id);
    if (!product) {
      outlet.innerHTML = '<section class="shop-page catalog-empty"><h1 tabindex="-1">Piece unavailable</h1><p>Browse the current collection.</p><a class="solid-button" href="#/shop">All Jewellery</a></section>';
      return;
    }

    const category = categories.find(item => item.id === product.category);
    const sizeControl = product.sizes.length
      ? `<label class="size-control"><span>${escapeHTML(product.sizeLabel)}</span><select name="size" required>
          <option value="" selected disabled>${escapeHTML(product.sizePrompt)}</option>
          ${product.sizes.map(size => `<option value="${escapeHTML(size)}">${escapeHTML(size)}</option>`).join('')}
        </select></label>`
      : '';

    outlet.innerHTML = `
      <section class="shop-page piece-page">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><a href="${categoryURL(category.id)}">${escapeHTML(category.label)}</a><span class="piece-crumb" aria-hidden="true">/</span><span class="piece-crumb" aria-current="page">${escapeHTML(product.name)}</span></nav>
        <div class="piece-layout">
          <div class="piece-gallery">
            <div class="piece-stage" data-view="studio">
              <img class="piece-photo piece-image" data-gallery-view="studio" width="640" height="640" fetchpriority="high" src="${escapeHTML(product.image)}" alt="${escapeHTML(product.alt)}">
              <img class="piece-photo piece-photo-alternate" data-gallery-view="on-body" width="640" height="640" fetchpriority="low" decoding="async" src="${escapeHTML(product.alternate)}" alt="${escapeHTML(product.alternateAlt)}" aria-hidden="true">
            </div>
            <div class="gallery-controls" role="group" aria-label="Product views">
              <button type="button" data-view="studio" aria-pressed="true"><img src="${escapeHTML(product.image)}" alt=""><span>Studio</span></button>
              <button type="button" data-view="on-body" aria-pressed="false"><img src="${escapeHTML(product.alternate)}" alt=""><span>On body</span></button>
            </div>
          </div>
          <div class="piece-content">
            <div class="piece-summary">
              <h1 tabindex="-1">${escapeHTML(product.name)}</h1>
              <p class="piece-weight">${escapeHTML(product.weight)}</p>
              <p class="piece-price">${price(product)}${product.price === null ? '' : ' <span>USD</span>'}</p>
            </div>
            <div class="piece-details">
              <p class="piece-origin">${escapeHTML(product.origin)}</p>
              <p class="piece-description">${escapeHTML(product.description)}</p>
              <dl class="piece-specs">
                <div><dt>Cut</dt><dd>${escapeHTML(product.cut)}</dd></div>
                <div><dt>Color</dt><dd>${escapeHTML(product.color)}</dd></div>
                <div><dt>Metal</dt><dd>${escapeHTML(product.metal)}</dd></div>
              </dl>
              <form class="piece-form">
                ${sizeControl}
                <button class="solid-button" type="submit">${product.price === null ? 'Enquire' : 'Add to Bag'}</button>
              </form>
            </div>
          </div>
        </div>
      </section>`;

    const gallery = outlet.querySelector('.piece-gallery');
    const stage = gallery.querySelector('.piece-stage');
    const views = [...stage.querySelectorAll('[data-gallery-view]')];
    const viewButtons = gallery.querySelectorAll('button[data-view]');
    let pendingView = 0;

    for (const button of viewButtons) {
      button.addEventListener('click', async () => {
        const request = ++pendingView;
        const view = button.dataset.view;
        if (stage.dataset.view === view) return;
        const target = views.find(image => image.dataset.galleryView === view);
        if (typeof target.decode === 'function') {
          try { await target.decode(); } catch { return; }
        }
        if (request !== pendingView || !gallery.isConnected) return;

        stage.dataset.view = view;
        for (const view of viewButtons) view.setAttribute('aria-pressed', String(view === button));
        for (const image of views) {
          image.classList.toggle('piece-image', image === target);
          if (image === target) image.removeAttribute('aria-hidden');
          else image.setAttribute('aria-hidden', 'true');
        }
      });
    }

    const form = outlet.querySelector('.piece-form');
    form.addEventListener('submit', event => {
      event.preventDefault();
      const size = new FormData(form).get('size') ?? 'One size';
      if (!validSize(product, size)) return;
      if (product.price === null) openEnquiry(product, size);
      else {
        addToBag(product, size);
        openBag();
      }
    });
  }

  function dismissDialog(dialog) {
    if (dialog.classList.contains('is-closing')) return;
    if (reducedMotion.matches) {
      dialog.close();
      return;
    }
    dialog.classList.add('is-closing');
    const transitions = dialog.getAnimations().map(animation => animation.finished);
    Promise.allSettled(transitions).then(() => { if (dialog.open) dialog.close(); });
  }

  function openDialog(id, className, title, contents) {
    document.getElementById(id)?.remove();
    const dialog = document.createElement('dialog');
    dialog.id = id;
    dialog.className = `shop-dialog ${className}`;
    dialog.setAttribute('aria-labelledby', `${id}-title`);
    dialog.innerHTML = `
      <div class="dialog-shell">
        <div class="dialog-heading">
          <h2 id="${id}-title">${title}</h2>
          <button class="icon-button dialog-close" type="button" aria-label="Close ${title.toLowerCase()}">${cross}</button>
        </div>
        ${contents}
      </div>`;
    document.body.append(dialog);
    dialog.querySelector('.dialog-close').addEventListener('click', () => dismissDialog(dialog));
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dismissDialog(dialog);
    });
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      dismissDialog(dialog);
    });
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    dialog.showModal();
    return dialog;
  }

  function openSearch() {
    const activeQuery = location.hash.startsWith('#/shop?')
      ? new URLSearchParams(location.hash.split('?')[1]).get('q') ?? ''
      : '';
    const dialog = openDialog('site-search', 'search-dialog', 'Search', `
      <form class="search-form" role="search">
        <label for="store-search">Search names, cuts, metals and more</label>
        <div class="search-entry">
          <input id="store-search" type="search" name="q" value="${escapeHTML(activeQuery)}" autofocus placeholder="e.g. emerald studs" autocomplete="off">
          <button class="solid-button" type="submit">Search</button>
        </div>
      </form>
      <p class="search-status" role="status"></p>
      <ul class="search-results"></ul>
    `);

    const input = dialog.querySelector('input');
    const suggestions = dialog.querySelector('.search-results');
    const status = dialog.querySelector('.search-status');

    function suggest() {
      const query = input.value.trim();
      const results = query ? products.filter(product => matchesSearch(product, query)) : [];
      status.textContent = !query ? 'Browse by collection' : results.length ? `${results.length} ${results.length === 1 ? 'match' : 'matches'}` : 'No pieces found. Try a different name, cut or metal.';
      suggestions.innerHTML = query ? results.slice(0, 5).map(product => `
        <li><a href="${pieceURL(product)}">${escapeHTML(product.name)}</a></li>`).join('')
        : categories.map(category => `<li><a href="${categoryURL(category.id)}">${escapeHTML(category.label)}</a></li>`).join('');
    }

    dialog.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      const query = input.value.trim();
      dialog.close();
      location.hash = query ? `#/shop?${new URLSearchParams({ q: query })}` : '#/shop';
    });
    suggestions.addEventListener('click', event => {
      if (event.target.closest('a')) dialog.close();
    });
    input.addEventListener('input', suggest);
    suggest();
  }

  const storageKey = 'velin.bag.v1';
  const productById = new Map(products.map(product => [product.id, product]));

  function validSize(product, size) {
    return product.sizes.length ? product.sizes.includes(size) : size === 'One size';
  }

  function loadBag() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
      if (Array.isArray(saved)) {
        return saved.filter(line => {
          const product = productById.get(line?.id);
          return product && product.price !== null && validSize(product, line.size) &&
            Number.isInteger(line.quantity) && line.quantity > 0;
        });
      }
    } catch (error) {
      // The bag still works in memory when the browser restricts storage.
      return [];
    }
    return [];
  }

  let bag = loadBag();

  function syncBag() {
    const count = bag.reduce((total, item) => total + item.quantity, 0);
    document.body.dispatchEvent(new CustomEvent('velin:bag', { detail: { count } }));
  }

  function saveBag() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(bag));
    } catch (error) {
      // Keep using the in-memory bag for this visit.
    }
    syncBag();
  }

  function addToBag(product, size) {
    if (!validSize(product, size) || product.price === null) return;
    const variant = bag.find(item => item.id === product.id && item.size === size);
    if (variant) variant.quantity += 1;
    else bag.push({ id: product.id, size, quantity: 1 });
    saveBag();
  }

  function openBag() {
    const dialog = openDialog('shopping-bag', 'bag-dialog', 'Shopping Bag', '<div class="bag-contents"></div>');
    const contents = dialog.querySelector('.bag-contents');

    function render() {
      if (bag.length === 0) {
        contents.innerHTML = '<div class="bag-empty"><p>Your bag is empty.</p><a class="link-line" href="#/shop">Explore Jewellery</a></div>';
        return;
      }

      const subtotal = bag.reduce((total, item) => total + productById.get(item.id).price * item.quantity, 0);
      contents.innerHTML = `
        <ul class="bag-list">${bag.map((item, index) => {
          const product = productById.get(item.id);
          return `<li class="bag-item">
            <a class="bag-thumbnail" href="${pieceURL(product)}" aria-label="${escapeHTML(product.name)}"><img src="${escapeHTML(product.image)}" alt=""></a>
            <div class="bag-item-info">
              <a href="${pieceURL(product)}">${escapeHTML(product.name)}</a>
              <p>${escapeHTML(product.sizeLabel === 'Ring size (US)' ? `Size ${item.size} US` : item.size)}</p>
              <div class="bag-quantity" role="group" aria-label="Quantity of ${escapeHTML(product.name)}">
                <button type="button" data-action="less" data-line="${index}" aria-label="Decrease quantity">−</button>
                <span>${item.quantity}</span>
                <button type="button" data-action="more" data-line="${index}" aria-label="Increase quantity">+</button>
              </div>
            </div>
            <div class="bag-item-price">
              <p>${money.format(product.price * item.quantity)}</p>
              <button type="button" class="link-line" data-action="remove" data-line="${index}" aria-label="Remove ${escapeHTML(product.name)}">Remove</button>
            </div>
          </li>`;
        }).join('')}</ul>
        <div class="bag-subtotal" aria-live="polite"><span>Subtotal</span><strong>${money.format(subtotal)} USD</strong></div>
        <p class="prototype-note">This is a demo bag. Checkout and payment are unavailable.</p>
      `;
    }

    contents.addEventListener('click', event => {
      if (event.target.closest('a')) dialog.close();
      const button = event.target.closest('[data-action]');
      if (!button) return;
      const { action, line } = button.dataset;
      const index = Number(line);
      if (action === 'more') bag[index].quantity += 1;
      else if (action === 'less' && bag[index].quantity > 1) bag[index].quantity -= 1;
      else bag.splice(index, 1);
      saveBag();
      render();
      const matchingControl = contents.querySelector(`[data-action="${action}"][data-line="${index}"]`);
      (matchingControl ?? contents.querySelector('button, a') ?? dialog.querySelector('.dialog-close')).focus();
    });

    render();
  }

  function openEnquiry(product, size) {
    const dialog = openDialog('piece-enquiry', 'enquiry-dialog', 'Enquire', `
      <p class="prototype-note">Demo enquiry. Your details stay in this browser.</p>
      <form class="enquiry-form">
        <label>Piece<input name="piece" value="${escapeHTML(product.name)}" readonly></label>
        ${size !== 'One size' ? `<label>Selected size<input name="size" value="${escapeHTML(size)}" readonly></label>` : ''}
        <label>Name<input name="name" autocomplete="name" required></label>
        <label>Email<input name="email" type="email" autocomplete="email" required></label>
        <label>Message<textarea name="message" rows="3" required></textarea></label>
        <button type="submit" class="solid-button">Submit Demo Enquiry</button>
      </form>
      <div class="enquiry-success" hidden tabindex="-1" role="status">
        <p>Your demo enquiry for ${escapeHTML(product.name)} is complete. Your details stayed in this browser.</p>
        <button type="button" class="solid-button">Return to Piece</button>
      </div>
    `);

    const form = dialog.querySelector('form');
    const success = dialog.querySelector('.enquiry-success');
    form.addEventListener('submit', event => {
      event.preventDefault();
      form.reset();
      form.hidden = true;
      success.hidden = false;
      success.focus();
    });
    success.querySelector('button').addEventListener('click', () => dismissDialog(dialog));
  }

  window.VelinShop = { renderCatalog, renderProduct, openSearch, openBag, renderCards, prepareCardImages, syncBag };
})();
