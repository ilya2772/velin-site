(() => {
  'use strict';

  const { brand, products, categories, ringSizes, braceletSizes, usDiameters } = window.VelinData;
  const { t, getLocale, productText, formatSize, formatMoney, countLabel, caratBand, roundedCarats, exactWeight } = window.VelinLocale;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const { variant, options: metalOptions, finishes, show: showMetal } = window.VelinMetal;
  // Keep the catalogue amounts net. Price changes never rewrite products or bag lines.
  function displayEuros(net) {
    const estimate = taxPreview.estimate(net, bagDestination);
    return estimate ? preciseEuros(estimate.total) : euros(net);
  }
  function priceMarkup(product, withCode = false) {
    if (product.specialFinish) return local('On request', 'По запросу');
    if (product.currency !== 'EUR') return escapeHTML(formatMoney(product.price, withCode, product.currency));
    return `<span data-net-eur="${Number(product.price)}">${displayEuros(product.price)}</span>`;
  }
  const productById = new Map(products.map(product => [product.id, product]));
  // A tab remembers each piece independently. Filters and bag lines remain explicit.
  const preferred = new Map();
  for (const { id } of products) {
    try {
      const metal = sessionStorage.getItem('velin.finish.' + id);
      if (metalOptions.includes(metal)) preferred.set(id, metal);
    } catch { break; }
  }
  const preferredVariant = (product, override) => variant(product, override || preferred.get(product.id));
  function rememberMetal({ id, metal }) {
    if (preferred.get(id) === metal) return;
    preferred.set(id, metal);
    try { sessionStorage.setItem('velin.finish.' + id, metal); } catch { /* In-memory only. */ }
  }

  const colorOf = product => product.grade || product.color;
  const grade = product => product.family ? product.sku : [t(colorOf(product)), product.clarity].join(' · ');

  // Demo relative prices. Only the diamond portion changes with the two grades.
  const colorPrices = {
    Colorless: { D: 110, E: 104, F: 100 },
    Cognac: { 'Light Cognac': 90, Cognac: 100, 'Deep Cognac': 115 },
    'Fancy Yellow': { 'Light Yellow': 85, 'Fancy Yellow': 100, 'Intense Yellow': 120 },
    Pink: { 'Light Pink': 85, Pink: 100, 'Intense Pink': 120 }
  };
  const clarityPrices = { VVS1: 110, VVS2: 104, VS1: 100, VS2: 93 };

  function configuredPiece(base, metal, color, clarity) {
    if (base.family) return base;
    const colors = colorPrices[base.color];
    if (!Object.hasOwn(colors, color)) color = colorOf(base);
    if (!Object.hasOwn(clarityPrices, clarity)) clarity = base.clarity;
    const piece = variant(base, metal);
    const stone = base.price - window.VelinMetal.settingCost(base, base.metal);
    const ratio = colors[color] * clarityPrices[clarity] / (colors[colorOf(base)] * clarityPrices[base.clarity]);
    const adjustment = Math.round(stone * (ratio - 1) / 5) * 5;
    return { ...piece, grade: color, clarity, price: piece.price + adjustment };

  }

  const demoNotice = () => `<p class="demo-specs">${local('USD prices and grades are illustrative.', 'Цены в долларах и соответствующие характеристики приведены для примера.')}</p>`;
  function pieceURL(product) {
    const base = productById.get(product.id);
    const query = new URLSearchParams();
    if (product.metal !== base.metal || preferred.has(product.id)) query.set('metal', product.metal);
    if (colorOf(product) !== colorOf(base)) query.set('color', colorOf(product));
    if (product.clarity !== base.clarity) query.set('clarity', product.clarity);
    return `#/piece/${encodeURIComponent(product.id)}${query.size ? '?' + query : ''}`;
  }
  const categoryURL = id => `#/shop?category=${encodeURIComponent(id)}`;
  const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  const cross = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m6 6 12 12M18 6 6 18"/></svg>';

  const heart = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20.5 3.8 12C-1 6.7 6.2.1 11 5.2l1 1.1 1-1.1C17.8.1 25 6.7 20.2 12Z"/></svg>';

  function favouriteButton(product) {
    return `<button type="button" class="favourite-button" data-favourite="${escapeHTML(product.id)}"
      aria-label="${escapeHTML(favouriteLabel(product))}" aria-pressed="${favourites.has(product.id)}">${heart}</button>`;
  }

  function favouriteLabel(product) {
    const action = favourites.has(product.id) ? 'Remove from favourites' : 'Save to favourites';
    return `${t(action)} · ${productText(product).name}`;
  }

  // Each entry in a family is a complete, priced SKU with its own photo.
  const tennis = window.VelinTennis;
  const stones = window.VelinStoneView;
  const families = new Map();
  for (const product of products) {
    if (!product.family) continue;
    if (!families.has(product.family)) families.set(product.family, []);
    families.get(product.family).push(product);
  }
  const catalogViews = window.catalogueViews || { finishes: {}, onBody: {} };
  // Do not register request-only colours as additional stock references.
  function availableFinishes(p) {
    const base = families.get(p.family);
    const colors = catalogViews.finishes[p.family];
    if (!colors) return base;
    return base.concat(Object.entries(colors).flatMap(([metal, source]) =>
      base.filter(item => item.metal === source && !base.some(o => o.metal === metal && o.ct === item.ct))
        .map(item => ({...item, metal, specialFinish:true, price:null, gross:null}))));
  }
  function local(en, ru) { return getLocale() === 'ru' ? ru : en; }
  const numberText = n => String(n).replace('.', local('.', ','));
  const materialKey = p => p.tone ? p.metal + '-' + p.tone : p.metal;
  // Rank covers within the offers that match the active filters.
  const featuredReferences = new Map([
    ['classic-tennis-bracelet', ['12301111']],
    ['pear-solitaire-pendant', ['12301295W','12301295']],
    ['oval-solitaire-pendant', ['12301400Y','12301400']]
  ]);
  const onePerModel = (items, lowestPrice = false) => {
    const models = new Map();
    for (const item of items) {
      const key = item.family || item.id;
      const current = models.get(key);
      const covers = featuredReferences.get(key);
      const rank = covers?.indexOf(item.sku) ?? -1;
      const preferredCover = rank >= 0 && !covers.slice(0, rank + 1).includes(current?.sku);
      if (!current || (lowestPrice ? item.price < current.price : preferredCover)) {
        models.set(key, item);
      }
    }
    return [...models.values()];
  };

  function measurement(p) {
    if (!p.measure) return '';
    if (p.measure === '?') return local('On request', 'По запросу');
    if (ringCategory(p)) {
      const diameter = numberText(p.measure) + ' ' + t('mm');
      return p.usSize ? '≈ ' + diameter + ' (US ' + numberText(p.usSize) + ')' : diameter;
    }
    return numberText(p.measure) + local(' cm', ' см');
  }

  function stockSpec(p) {
    const display = productText(p);
    const isRing = p.category === 'rings';
    const dimensions = p.diameter && roundedCarats(numberText(p.diameter))
      .replaceAll(/(\d)\.(?=\d)/g, '$1' + local('.', ','))
      .replace(' mm', local(' mm', ' мм')).replace(' ct', local(' ct', ' кар.'))
      .replace(/ pcs?$/, local(' pcs', ' шт.'));
    const values = [
      [t('Metal'), display.metal],
      [t('Cut'), display.cut],
      [isRing ? t('Size') : t('Length'), measurement(p)],
      [local('Stone size', 'Размер камней'), dimensions && dimensions + (p.tone ? '' : local(' mm', ' мм'))],
      [local('Total weight', 'Вес изделия'), p.gross && numberText(p.gross) + local(' g', ' г')],
      [p.quote ? local('Base reference', 'Базовый артикул') : local('Reference', 'Артикул'), p.sku]
    ];
    return values.filter(([, value]) => value).map(([label, value]) =>
      `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join('');
  }

  const ringCategory = p => p.category === 'rings';
  const braceletCategory = p => p.category === 'bracelets';
  const hasLength = p => ringCategory(p) || braceletCategory(p) || p.category === 'necklaces-pendants';
  const sizeGrid = p => ringCategory(p) ? ringSizes : braceletCategory(p) ? braceletSizes : null;
  function standardSize(p, measure) {
    if (!hasLength(p)) return !measure;
    return measure === '?' || sizeGrid(p)?.includes(measure) ||
      families.get(p.family).some(o => o.measure === measure);
  }

  function withMeasure(p, measure) {
    if (measure === p.measure || !hasLength(p)) return p;
    // The supplier's US equivalent and gross weight describe the original size.
    return {...p, measure, usSize:null, gross:null};
  }

  const { classicTennisPrice } = window.VelinData;
  function customOrder(p, dimensions) {
    return p.specialFinish || dimensions.ct !== p.ct || Boolean(dimensions.measure && !standardSize(p, dimensions.measure));
  }

  function offersFor(p, key) {
    return availableFinishes(p).filter(o => materialKey(o) === key).sort((a,b) => a.price - b.price);
  }

  function closestOffer(options, ct, prior) {
    if (prior?.ct === ct) return prior;
    return options.reduce((a,b) => Math.abs(a.ct - ct) <= Math.abs(b.ct - ct) ? a : b);
  }

  function necklaceLengths(p) {
    const sizes = new Set(families.get(p.family).map(item => item.measure));
    sizes.delete('?');
    return [...sizes].sort((a,b) => Number(a) - Number(b));
  }

  function numericChoice(value) {
    const input = String(value ?? '').trim().replace(',', '.');
    return /^\d{1,4}(?:\.\d{1,4})?$/.test(input) && Number(input) > 0 ? String(Number(input)) : '';
  }

  function askDimension(target, previous, apply) {
    const weight = target === 'carats';
    const title = weight ? local('Custom carat weight', 'Свой вес камней') : local('Custom length', 'Своя длина');
    const unit = weight ? local('Total carats', 'Общий вес, кар.') : local('Length in cm', 'Длина в см');
    const dialog = openDialog('custom-dimension', 'dimension-dialog', title, `
      <form class="piece-form">
        <label class="size-control"><span>${unit}</span>
          <input required inputmode="decimal" autocomplete="off" name="dimension"
            value="${previous && previous !== '?' ? numberText(previous) : ''}" maxlength="9">
        </label>
        <p class="stock-range">${local('We will confirm the price for a custom order.', 'Для индивидуального заказа уточним стоимость.')}</p>
        <button class="solid-button" type="submit">${local('Apply', 'Применить')}</button>
      </form>`);
    const field = dialog.querySelector('input');
    field.addEventListener('input', () => field.setCustomValidity(''));
    dialog.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      const value = numericChoice(field.value);
      if (!value) {
        field.setCustomValidity(local('Enter a positive number.', 'Введите число больше нуля.'));
        field.reportValidity();
        return;
      }
      dialog.close();
      apply(value);
    });
    field.focus();
    field.select();
  }

  function selectionURL(p, dimensions) {
    const params = new URLSearchParams();
    if (numericChoice(dimensions.measure)) params.set('size', dimensions.measure);
    if (dimensions.ct !== p.ct) {
      params.set('ct', dimensions.ct);
      params.set('custom', '1');
    }
    if (p.specialFinish) params.set('metal', p.metal);
    return pieceURL(productById.get(p.id)) + (params.size ? '?' + params : '');
  }

  function sizePicker(p, selected) {
    const ring = ringCategory(p);
    const title = ring ? t('Diameter, mm') : local('Length, cm', 'Длина, см');
    const sizes = sizeGrid(p) || necklaceLengths(p);
    const options = sizes.map(n => p.family
      ? `<button type="button" data-length="${n}" aria-pressed="${selected === n}">${numberText(n)}</button>`
      : `<label><input class="sr-only" type="radio" name="size" value="${n}" required${selected === n ? ' checked' : ''}>${numberText(n)}</label>`);
    const split = sizes.length <= 5 ? sizes.length : Math.ceil(sizes.length / 2);
    return `<div class="size-picker">
      <div class="tennis-row"><span>${title}</span>
        <button type="button" class="tennis-link" data-own-length aria-haspopup="dialog">${local('Other sizes per request', 'Другой размер по запросу')}</button>
      </div>
      ${options.length ? `<div class="size-grid" role="group" aria-label="${title}">
        <div>${options.slice(0, split).join('')}</div>
        ${split < options.length ? `<div>${options.slice(split).join('')}</div>` : ''}
      </div>` : ''}
      ${ring ? `<button type="button" class="size-guide-link" aria-haspopup="dialog">${t('Size guide')}</button>` : ''}
    </div>`;
  }

  const exactCaratLabel = ct => numberText(ct) + local(' ct', ' кар.');
  const caratLabel = ct => roundedCarats(exactCaratLabel(ct));

  function metalGroups(product, materials) {
    const groups = [
      ['14k', local('14k gold', 'Золото 585')],
      ['18k', local('18k', '750')],
      ['Silver', local('Silver', 'Серебро')],
      ['Platinum', t('Platinum')]
    ];
    const colors = { Yellow: '#d9ac51', White: '#d4d4d4', Rose: '#cf9175' };
    const rows = groups.map(([prefix,title]) => {
      const options = materials.filter(o => o.metal.startsWith(prefix));
      if (!options.length) return '';
      return `<div role="group" aria-label="${title}"><div>${options.map(o => {
        const label = escapeHTML(productText(o).metal);
        const key = materialKey(o);
        return `<button type="button" ${product.family ? 'data-choice' : 'data-metal'}="${escapeHTML(key)}"
          aria-label="${label}" title="${label}" aria-pressed="${key === materialKey(product)}"
          style="--metal:${colors[o.tone] || finishes[o.metal].swatch}"></button>`;
      }).join('')}</div><span>${title}</span></div>`;
    });
    return `<div class="metal-swatches tennis-metals" role="group" aria-label="${t('Choose metal')}">${rows.join('')}</div>`;
  }

  function weightSample(o) {
    const classic = tennis.classic(o);
    return `<span class="${classic ? 'tennis-sample' : 'piece-sample'}"><img alt="" src="${escapeHTML(o.image)}"></span>`;
  }

  function weightHeading(title) {
    return `<div class="tennis-row"><span>${title}</span>
      <button type="button" class="tennis-link" data-own-weight aria-haspopup="dialog">${local('Custom weight', 'Свой вес')}</button>
    </div>`;
  }

  function weightControls(p, dimensions, material) {
    const {measure, ct} = dimensions;
    const custom = customOrder(p, dimensions);
    const customDimensions = ct !== p.ct || (measure && !standardSize(p, measure));
    const weightTitle = local('Total diamond weight', 'Общий вес бриллиантов');
    // Offers are sorted by price. Show the selected SKU or the cheapest in each band.
    const bandFor = p.preciseWeight ? String : caratBand;
    const labelFor = p.preciseWeight ? exactCaratLabel : caratLabel;
    const groups = new Map();
    for (const offer of material) {
      const band = bandFor(p.family === 'pear-bezel-pendant' ? offer.displayCt : offer.ct);
      if (!groups.has(band)) groups.set(band, []);
      groups.get(band).push(offer);
    }
    // A custom weight can round to a stocked band without matching any SKU.
    for (const band of window.VelinData.classicTennisBands(p)) {
      if (!groups.has(band)) groups.set(band, []);
    }
    const selectedBand = ct === p.ct || classicTennisPrice(p, ct) ? bandFor(p.family === 'pear-bezel-pendant' ? p.displayCt : ct) : null;
    const matches = groups.get(selectedBand) || [];
    const available = [...groups.keys()].sort((a,b) => a-b);
    const weights = available.map(band => {
      const items = groups.get(band);
      if (!items.length) {
        return `<button type="button" data-order-ct="${band}" aria-pressed="${band === selectedBand}">
          <span class="carat-value">${caratLabel(Number(band))}</span>
          <span class="weight-price">${priceMarkup({...p, price:classicTennisPrice(p, band)})}</span></button>`;
      }
      const offer = items.includes(p) ? p : items[0];
      return `<button type="button" data-weight-sku="${offer.sku}" ${available.length === 1 && selectedBand === band ? 'disabled' : ''} aria-pressed="${band === selectedBand}">
        <span class="carat-value">${escapeHTML(labelFor(offer.displayCt ?? offer.ct))}</span>
        <span class="weight-price">${priceMarkup(offer)}</span></button>`;
    });
    const references = matches.length > 1 ? `<details class="stock-similar tennis-references">
      <summary>${local('References and exact weights', 'Артикулы и точный вес')} (${matches.length})</summary>
      ${matches.map(o => `<button type="button" data-tennis-sku="${o.sku}" aria-pressed="${p === o}">
        <span>${local('Ref.', 'Арт.')} ${o.sku}</span><span>${exactCaratLabel(o.ct)}</span>
        <span>${priceMarkup(o)}</span></button>`).join('')}
    </details>` : '';
    const subtitle = custom ? local('Made to order', 'Индивидуальный заказ') : local('Ref. ', 'Арт. ') + p.sku;
    const size = measure === '?' ? '' : measurement(withMeasure(p, measure));
    const base = [local('Base piece', 'Базовый вариант'), labelFor(p.displayCt ?? p.ct)];
    return `<div class="tennis-picker">
      ${hasLength(p) ? sizePicker(p, measure) : ''}
      ${p.fixedWeight ? `<div class="tennis-row"><span>${weightTitle}</span></div>` : weightHeading(weightTitle)}
      <div class="weight-strip">
        <button type="button" class="weight-prev" aria-label="${local('Previous weights','Предыдущие варианты веса')}"></button>
        <div class="tennis-weights" role="group" aria-label="${weightTitle}">${weights.join('')}</div>
        <button type="button" class="weight-next" aria-label="${local('Next weights','Следующие варианты веса')}"></button>
        <input type="range" class="weight-scroll" min="0" value="0" aria-label="${local('Scroll weights','Прокрутить варианты веса')}">
      </div>
      <div class="tennis-total" aria-live="polite" aria-atomic="true">
        <div><span>${escapeHTML([size, ct === p.ct ? labelFor(p.displayCt ?? ct) : exactCaratLabel(ct)].filter(Boolean).join(' · '))}</span>
        <small>${subtitle}</small></div>
      </div>
      ${references}
      ${customDimensions ? `<button type="button" class="tennis-link" data-standard>${escapeHTML(base.join(' · '))} · ${priceMarkup(p)}</button>` : ''}
    </div>`;
  }

  function bindWeightStrip(strip, previousLeft) {
    const row = strip.querySelector('.tennis-weights');
    const prev = strip.querySelector('.weight-prev');
    const next = strip.querySelector('.weight-next');
    const bar = strip.querySelector('.weight-scroll');
    function sync() {
      const end = row.scrollWidth - row.clientWidth;
      prev.disabled = row.scrollLeft <= 1;
      next.disabled = row.scrollLeft >= end - 1;
      bar.max = end;
      bar.value = row.scrollLeft;
      bar.style.setProperty('--thumb', (100 * row.clientWidth / (row.scrollWidth || 1)) + '%');
    }
    let lastWidth;
    function layout() {
      if (lastWidth === strip.clientWidth) return;
      lastWidth = strip.clientWidth;
      strip.classList.remove('overflowing');
      strip.classList.toggle('overflowing', row.childElementCount > 4 || row.scrollWidth > row.clientWidth + 1);
      row.scrollLeft = previousLeft;
      const active = row.querySelector('[aria-pressed=true]');
      if (active) {
        const left = active.offsetLeft;
        if (left < row.scrollLeft) row.scrollLeft = left;
        else if (left + active.offsetWidth > row.scrollLeft + row.clientWidth)
          row.scrollLeft = left + active.offsetWidth - row.clientWidth;
      }
      sync();
    }
    function slide(direction) {
      const step = row.children[1].offsetLeft - row.children[0].offsetLeft;
      row.scrollBy({left: direction * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }
    prev.onclick = () => slide(-1);
    next.onclick = () => slide(1);
    bar.oninput = () => { row.scrollLeft = Number(bar.value); };
    row.onscroll = () => { previousLeft = row.scrollLeft; sync(); };
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(strip);
    return observer;
  }

  function stockControls(p, dimensions) {
    const family = availableFinishes(p);
    const material = offersFor(p, materialKey(p));
    const materials = new Map(family.map(o => [materialKey(o), o]));
    return metalGroups(p, [...materials.values()]) + weightControls(p, dimensions, material);
  }

  function bindStock(container, initial, quickButton = null, parameters = new URLSearchParams()) {
    const quick = Boolean(quickButton);
    let dimensions;
    let current = initial;
    const form = container.querySelector('.piece-form');
    const choices = container.querySelector('.stock-choices');
    const caption = container.querySelector('[data-tennis-caption]');
    const reserveNote = families.get(initial.family).some(item => stones.layout(item));
    const remembered = new Map();
    let stripObserver;
    const priceElement = container.querySelector('.piece-price');
    let visual;
    const gallery = quick ? null : container.querySelector('.piece-gallery');
    const stage = gallery?.querySelector('.piece-stage');
    function mountModel(p) {
      if (p.family !== 'pear-solitaire-pendant' && !catalogViews.finishes[p.family] && !gallery?.querySelector('[data-stock-views]') && !catalogViews.onBody[p.sku]) return;
      const area = quick ? container.querySelector('.quick-photo') : gallery;
      area.classList.toggle('white-pear', p.family === 'pear-solitaire-pendant' && p.metal.includes('White'));
      if (!gallery) return;
      const photo = dimensions.ct === p.ct && (!dimensions.measure || dimensions.measure === p.measure)
        && catalogViews.onBody[p.sku]?.[p.metal];
      const shown = stage.dataset.view === 'on-body';
      gallery.querySelector('[data-stock-views]')?.remove();
      stage.querySelector('[data-worn-photo]')?.remove();
      stage.dataset.view = 'studio';
      stage.querySelector('[data-stock-photo]').removeAttribute('aria-hidden');
      if (!photo) return;
      const worn = new Image();
      worn.alt = productText(p).name + ' · ' + t('On body');
      worn.src = photo;
      worn.dataset.wornPhoto = '';
      worn.className = 'piece-photo piece-photo-alternate';
      stage.append(worn);
      const block = document.createElement('div');
      block.dataset.stockViews = '';
      block.innerHTML = `<div class="gallery-controls" role="group" aria-label="${t('Product views')}">
        <button type="button" data-view="studio"><span class="studio-thumb"><img src="${p.image}" alt=""></span><span>${t('Studio')}</span></button>
        <button type="button" data-view="on-body"><img src="${photo}" alt=""><span>${t('On body')}</span></button>
      </div><p class="gallery-scale" hidden>${local('Illustrative fit. Approximate scale.', 'Пример посадки. Масштаб ориентировочный.')}</p>`;
      stage.after(block);
      const setView = mode => {
        stage.dataset.view = mode;
        const active = mode === 'on-body';
        worn.setAttribute('aria-hidden', String(!active));
        stage.querySelector('[data-stock-photo]').setAttribute('aria-hidden', String(active));
        block.querySelector('p').hidden = !active;
        for (const b of block.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b.dataset.view === mode));
      };
      for (const b of block.querySelectorAll('button')) b.onclick = () => setView(b.dataset.view);
      setView(shown ? 'on-body' : 'studio');
    }
    function drawPhoto(example) {
      const p = current;
      const display = productText(p);
      const img = container.querySelector('[data-stock-photo]');
      stones.mount(img, example, quick, visual.image);
      img.alt = [display.name, display.metal].join(' · ');
      const sizeNote = container.querySelector('[data-stone-note]');
      if (sizeNote) {
        const layout = stones.layout(example);
        let note = '';
        if (example.ct !== dimensions.ct) {
          note = local('Closest example', 'Ближайший вариант') + ' · ' + exactCaratLabel(example.ct);
        } else if (layout?.estimated) {
          note = local('Approximate scale based on total weight', 'Примерный масштаб по общему весу');
        } else if (layout && example.diameter) {
          const label = layout.kind === 'pair'
            ? local('Each diamond', 'Каждый бриллиант') : local('Stone size', 'Размер камней');
          const mm = example.diameter.split(' mm')[0].replaceAll('.',local('.',','));
          note = label + ' · ' + mm + local(' mm', ' мм');
        }
        sizeNote.hidden = !note && !reserveNote;
        sizeNote.style.visibility = note ? '' : 'hidden';
        sizeNote.textContent = note;
        if (note) img.alt += ' · ' + note;
      }
      if (caption) {
        // The illustration's sample diameter is not a specification of the selected SKU.
        caption.hidden = Boolean(visual.reference);
        if (caption.hidden) {
          caption.querySelector('strong').textContent = '';
          caption.querySelector('span').textContent = '';
          return;
        }
        const base = isCustom() ? local('Base reference', 'Базовый артикул') : local('Ref.', 'Арт.');
        const identifier = base + ' ' + p.sku;
        let detail = isCustom() ? local('This photo shows the base piece, before custom changes.',
          'На фото базовое изделие без индивидуальных изменений.') : '';
        if (p.tone) detail += local(' The silver setting has not been verified against the gold model.',
          ' Соответствие закрепки серебряного браслета золотой модели не подтверждено.');
        caption.querySelector('strong').textContent = identifier;
        caption.querySelector('span').textContent = detail.trim();
        img.alt += ' · ' + identifier;
      }
    }
    const mainButton = form.querySelector('button[type=submit]');
    const advisor = container.querySelector('.ask-advisor');
    const isCustom = () => customOrder(current, dimensions);
    function selectedProduct() {
      const selected = withMeasure(current, dimensions.measure);
      if (!isCustom()) return selected;
      return {...selected, ct:dimensions.ct, weight:dimensions.ct + ' ct total',
        price:standardSize(current, dimensions.measure) ? classicTennisPrice(current, dimensions.ct) : null, gross:null, diameter:current.specialFinish && dimensions.ct === current.ct ? current.diameter : '', quote:true, image:visual.image};
    }
    function show(p, requested = {}) {
      current = p;
      dimensions = {measure: requested.measure ?? '', ct: requested.ct ?? p.ct};
      const example = dimensions.ct === p.ct || tennis.gold(p) ? p :
        closestOffer(offersFor(p, materialKey(p)), dimensions.ct);
      visual = tennis.view(example, dimensions.ct === p.ct ? p : dimensions);
      if (!isCustom()) remembered.set(materialKey(p), p);
      const selected = selectedProduct();
      const display = productText(selected);
      drawPhoto(example);
      mountModel(p);
      container.querySelector('.piece-weight').textContent = display.metal;
      priceElement.innerHTML = selected.price ? priceMarkup(selected) : local('Price on request', 'Цена по запросу');
      if (!quick) container.querySelector('.mobile-price').innerHTML = priceElement.innerHTML;
      mainButton.textContent = isCustom() && selected.price ? local('Enquire about ordering', 'Обсудить заказ') : isCustom() ? local('Request a quote', 'Запросить цену') : t('Add to Bag');
      if (advisor) advisor.hidden = isCustom();
      const previousLeft = choices.querySelector('.tennis-weights')?.scrollLeft || 0;
      stripObserver?.disconnect();
      choices.classList.add('carat-editor');
      choices.innerHTML = stockControls(p, dimensions);
      const strip = choices.querySelector('.weight-strip');
      if (strip) stripObserver = bindWeightStrip(strip, previousLeft);
      choices.querySelector('.tennis-total').append(priceElement);
      // Keep optional details below the action so they cannot move it.
      if (quick) {
        form.querySelectorAll(':scope > .tennis-references, :scope > [data-standard]').forEach(node => node.remove());
        form.append(...choices.querySelectorAll('.tennis-references, [data-standard]'));
      }
      if (!quick) {
        container.querySelector('.piece-specs').innerHTML = stockSpec(selected);
        container.querySelector('.favourite-button').outerHTML = favouriteButton(p);
        container.querySelector('.favourite-button').hidden = !!p.specialFinish;
        const url = selectionURL(p, dimensions);
        if (location.hash !== url) {
          try { history.replaceState(history.state, '', url); } catch { /* The selected SKU remains in the form. */ }
        }
      }
    }
    function setWeight(ct) {
      const offer = ct === current.ct ? current : offersFor(current, materialKey(current)).find(o => o.ct === ct);
      show(offer || current, {...dimensions, ct});
    }
    function chooseMetal(value) {
      const options = offersFor(current, value);
      if (!options.length) return;
      const band = dimensions.ct === current.ct ? Math.round(current.ct) : dimensions.ct;
      if (classicTennisPrice(current, band) && classicTennisPrice(options[0], band)) {
        const ct = band;
        const next = options.find(o => o.ct === ct) || options.find(o => Math.round(o.ct) === ct);
        return show(next || closestOffer(options, ct), {measure:dimensions.measure, ct:next?.ct ?? ct});
      }
      const prior = remembered.get(value);
      const manualWeight = dimensions.ct !== current.ct;
      const next = closestOffer(options, dimensions.ct, prior);
      show(next, {measure:dimensions.measure, ct:manualWeight ? dimensions.ct : next.ct});
    }
    function applySize(measure) {
      show(current, {...dimensions, measure});
      choices.querySelector('[data-length][aria-pressed=true]')?.focus({preventScroll:true});
    }
    form.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      const { choice, length, weightSku, tennisSku } = button.dataset;
      if (button.dataset.orderCt) {
        setWeight(Number(button.dataset.orderCt));
        choices.querySelector('.tennis-weights [aria-pressed=true]')?.focus({preventScroll:true});
        return;
      }
      if (button.hasAttribute('data-standard')) {
        return show(current, {measure:standardSize(current, dimensions.measure) ? dimensions.measure : ''});
      }
      if (choice) {
        if (choice === materialKey(current)) return;
        chooseMetal(choice);
      } else if (button.hasAttribute('data-own-length')) {
        if (sizeGrid(current)) return openAdvisor(selectedProduct(), undefined, 'size');
        return askDimension('measure', dimensions.measure, applySize);
      } else if (button.classList.contains('size-guide-link')) return openRingGuide(dimensions.measure, applySize);
      else if (length) return applySize(length);
      else if (button.hasAttribute('data-own-weight')) {
        return askDimension('carats', dimensions.ct, input => setWeight(Number(input)));
      } else if (weightSku || tennisSku) {
        const offer = offersFor(current, materialKey(current)).find(o => o.sku === (weightSku || tennisSku));
        show(offer, {measure:dimensions.measure});
        if (tennisSku) form.querySelector('.tennis-references').open = true;
      } else return;
      const selector = choice ? '[data-choice][aria-pressed=true]'
        : weightSku ? '[data-weight-sku][aria-pressed=true]' : `[data-tennis-sku="${tennisSku}"]`;
      form.querySelector(selector)?.focus({preventScroll:true});
    });
    advisor?.addEventListener('click', () => openAdvisor(selectedProduct()));
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (isCustom()) {
        openAdvisor(selectedProduct());
        return;
      }
      if (hasLength(current) && !dimensions.measure) return promptForSize(form, current);
      addToBag(current, dimensions.measure || 'One size', quickButton || mainButton);
      if (quick) container.close();
    });
    // Supplier dimensions describe the reference, not the shopper's choice.
    let requestedSize = hasLength(initial) ? numericChoice(parameters.get('size')) : '';
    // Older links used US sizes for rings.
    if (ringCategory(initial) && requestedSize && Number(requestedSize) < 14) {
      requestedSize = usDiameters[requestedSize] || requestedSize;
    }
    const requestedFinish = parameters.get('metal');
    if (requestedFinish && ['pear-studs','oval-studs','oval-bezel-pendant','oval-solitaire-pendant','pear-solitaire-pendant'].includes(initial.family)) {
      initial = families.get(initial.family).find(p => p.metal === requestedFinish && p.ct === initial.ct) || initial;
    } else if (requestedFinish && initial.family === 'seven-station-necklace') {
      initial = families.get(initial.family).find(p => p.metal === requestedFinish) || initial;
    } else if (requestedFinish) initial = availableFinishes(initial).find(p => p.sku === initial.sku && p.metal === requestedFinish) || initial;
    const ct = initial.fixedWeight ? initial.ct : Number(numericChoice(parameters.get('ct'))) || initial.ct;
    const offer = closestOffer(offersFor(initial, materialKey(initial)), ct, initial);
    // Old links could carry a weight left over from a different metal.
    const manual = offer.ct !== ct && (parameters.get('custom') === '1' || !families.get(initial.family).some(o => o.ct === ct));
    show(manual ? initial : offer, {measure:requestedSize, ct:manual ? ct : offer.ct});
  }


  function gradeOptions(title, key, values, selected) {
    return `<div class="grade-options"><span>${title}</span>
      <div class="size-grid" role="group" aria-label="${title}"><div>
        ${Object.keys(values).map(value => `<label><input class="sr-only" type="radio" name="${key}" value="${escapeHTML(value)}"
          ${value === selected ? 'checked' : ''}>${escapeHTML(t(value))}</label>`).join('')}
      </div></div></div>`;
  }

  function demoControls(p, size) {
    const metals = metalOptions.map(metal => ({...p, metal}));
    return `<div class="stock-choices">
      ${metalGroups(p, metals)}
      <div class="tennis-picker">
        ${sizeControl(p, size)}
        ${weightHeading(t('Carat weight'))}
        <div class="fixed-weight">${weightSample(p)}<div><span data-weight>${escapeHTML(productText(p).weight)}</span>
          <span class="weight-price"></span></div></div>
        ${gradeOptions(t('Diamond color'), 'color', colorPrices[p.color], colorOf(p))}
        ${gradeOptions(t('Clarity'), 'clarity', clarityPrices, p.clarity)}
        <div class="tennis-total" aria-live="polite" aria-atomic="true">
          <div><span data-summary></span><small data-diamond-grade></small></div>
        </div>
      </div>
    </div>`;
  }

  function bindOptions(container, initial, onChange) {
    const base = productById.get(initial.id);
    const form = container.querySelector('.piece-form');
    const swatches = form.querySelectorAll('button[data-metal]');
    const size = () => form.elements.namedItem('size')?.value;
    let chosen = initial;
    let previousMetal = window.VelinMetal.softShadow(base) ? null : base.metal;
    form.querySelector('.tennis-total').append(container.querySelector('.piece-price'));
    function update(metal) {
      chosen = configuredPiece(base, metal, form.elements.color.value, form.elements.clarity.value);
      const repaint = previousMetal !== chosen.metal;
      const display = productText(chosen);
      container.querySelector('.piece-weight').textContent = display.metal;
      for (const label of container.querySelectorAll('[data-weight]')) label.textContent = display.weight;
      if (base.earringStyle === 'diamond-studs') {
        const caption = container.querySelector('.gallery-scale');
        if (caption) caption.textContent = display.weight;
      }
      previousMetal = chosen.metal;
      const dimension = size() && bagSize(chosen, size());
      const weight = base.id === 'diamond-riviere-necklace' && size()
        ? caratLabel(size() === '16 in' ? 8 : 9) : display.weight;
      form.querySelector('[data-summary]').textContent = [dimension, weight].filter(Boolean).join(' · ');
      form.querySelector('[data-diamond-grade]').textContent = grade(chosen);
      for (const button of swatches) button.setAttribute('aria-pressed', String(button.dataset.metal === chosen.metal));
      form.querySelector('.weight-price').innerHTML = priceMarkup(chosen, true);
      form.querySelector('.piece-price').innerHTML = priceMarkup(chosen, true);
      const summaryPrice = container.querySelector('.mobile-price');
      if (summaryPrice) summaryPrice.innerHTML = priceMarkup(chosen, true);
      if (repaint) {
        container.querySelector('.preview-warning').hidden = true;
        showMetal(form.querySelector('.piece-sample img'), chosen, false, 192);
      }
      onChange(chosen, repaint);
    }
    container.addEventListener('previewerror', () => {
      container.querySelector('.preview-warning').hidden = false;
    });
    for (const button of swatches) button.addEventListener('click', () => update(button.dataset.metal));
    form.addEventListener('change', () => update(chosen.metal));
    form.querySelector('[data-own-weight]').addEventListener('click', () => openAdvisor(chosen, size(), 'weight'));
    update(initial.metal);
  }

  function materialNote(product) {
    return `<p class="material-note">${t('Demo prices and grades. Metal colours are approximate.')}${product.color !== 'Colorless' ? ' ' + t('The photo shows the original diamond shade.') : ''}</p>
      <p class="preview-warning" role="status" hidden>${escapeHTML(t('Preview unavailable. Original {metal} setting shown.',
        { metal: t((product.original ?? product).metal) }))}</p>`;
  }

  function previewList(container, items, selector, resolution = 160) {
    container.querySelectorAll(selector).forEach((image, index) => {
      const item = items[index];
      if (!item || (!item.original && !window.VelinMetal.softShadow(item))) return;
      if (image.dataset.finish === item.metal) return;
      const paint = () => {
        const card = image.closest('[data-piece]');
        if (image.isConnected && (!card || card.dataset.finish === item.metal)) showMetal(image, item, false, resolution);
      };
      if (image.complete && image.naturalWidth) paint();
      else image.addEventListener('load', paint, { once: true });
    });
  }

  function renderCards(items, shelf = 'catalog', allReferences = false) {
    const source = shelf === 'arrivals' || shelf === 'selected' ? 'data-home-src' : 'src';
    if (shelf !== 'catalog') items = items.map(product => preferredVariant(product));
    const prioritizeRow = shelf === 'catalog' && matchMedia('(max-width: 700px)').matches;
    return items.map((product, index) => {
      const { name, alt, origin, weight, metal } = productText(product);
      const group = families.get(product.family);
      const available = group?.length;
      const dimension = measurement(product);
      const label = product.family && allReferences
        ? [weight, product.measure !== '?' && dimension].filter(Boolean).join(' · ')
        : weight + (available > 1 ? ' · ' + local('References', 'Артикулы') + ' (' + available + ')' : '');
      const cardId = escapeHTML(`${shelf}-${product.id}`);
      return `
      <article class="product-card${group ? ' stock-card' : ''}" data-piece="${product.id}" data-finish="${product.metal}">
        <a href="${pieceURL(product)}" aria-labelledby="piece-name-${cardId}"
           aria-describedby="piece-spec-${cardId} piece-price-${cardId}">
          <div class="card-image">
            <img ${source}="${escapeHTML(product.image)}" alt="${escapeHTML(product.original ? name + ' · ' + metal : alt)}" width="640" height="640" ${prioritizeRow && index < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
            ${group ? '' : `<img class="card-alternate" data-src="${escapeHTML(product.alternate)}" alt="" width="640" height="640" decoding="async">`}
          </div>
          <div class="card-caption">
            <h3 id="piece-name-${cardId}">${escapeHTML(name)}</h3>
            <p class="card-spec" id="piece-spec-${cardId}">${group ? `<span>${escapeHTML(metal)}</span><span>${escapeHTML(label)}</span>${allReferences ? `<span class="card-sku">${local('Ref.', 'Арт.')} ${product.sku}</span>` : ''}` :
              `<span>${escapeHTML(origin)} · ${escapeHTML(grade(product))}</span><span>${escapeHTML(weight)}</span>${product.original ? `<span>${escapeHTML(metal)}</span>` : ''}`}</p>
            <p class="card-price" id="piece-price-${cardId}">${priceMarkup(product)}</p>
          </div>
        </a>
        ${favouriteButton(product)}
        <button type="button" class="card-add" aria-live="polite" data-quick-add="${escapeHTML(product.id)}"
            aria-label="${escapeHTML(t('Add to Bag'))} · ${escapeHTML(name)}">${t('Add to Bag')}</button>
      </article>`;
    }).join('');
  }

  function prepareCardImages(container) {
    for (const alternate of container.querySelectorAll('.card-alternate')) {
      const link = alternate.closest('a');
      const card = link.closest('[data-piece]');
      const current = () => variant(productById.get(card.dataset.piece), card.dataset.finish);
      if (card.isConnected) previewList(card, [current()], '.card-image img:first-child', 420);
      function loadAlternate() {
        if (!alternate.dataset.src) return;

        alternate.addEventListener('load', async () => {
          const chosen = current();
          if (chosen.original) await showMetal(alternate, chosen, true, 420);
          alternate.classList.add('is-ready');
        }, { once: true });
        alternate.src = alternate.dataset.src;
        delete alternate.dataset.src;
      }
      link.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'touch') loadAlternate();
      });
      link.addEventListener('focus', () => {
        if (link.matches(':focus-visible')) loadAlternate();
      });
    }
  }

  function indexText(value) {
    return value.toLowerCase().replace(/ё/g, 'е')
      .replace(/(\d),(?=\d)/g, '$1.')
      .match(/\d+(?:\.\d+)?|\p{L}+/gu) ?? [];
  }

  function matchesSearch(product, query) {
    if (!query.trim()) return true;
    if (/^(?:S\d{3}|\d{8})$/i.test(query.trim())) return product.sku === query.trim().toUpperCase();
    const fields = ['sku', 'itemType', 'name', 'origin', 'weight', 'cut', 'color', 'grade', 'clarity', 'metal', 'description'];
    const translated = productText(product, 'ru');
    const category = categories.find(item => item.id === product.category)?.label ?? '';
    const haystack = indexText([...fields.map(key => product[key]), ...fields.map(key => translated[key]),
      category, t(category, {}, 'ru'), itemTypes[product.itemType], measurement(product)].join(' '));
    const terms = indexText(query);
    if (terms.some(term => /^[def]$/.test(term) && term !== product.grade?.toLowerCase())) return false;
    const clarity = query.match(/\bv{1,2}s\s*[12]\b/i)?.[0];
    if (clarity && clarity.replace(/\s/g, '').toUpperCase() !== product.clarity) return false;
    return terms.length > 0 && terms.every(term => /^\d/.test(term)
      ? haystack.some(token => Number(token) === Number(term))
      : haystack.some(token => token.includes(term)));
  }

  function searchMetal(query) {
    const words = indexText(query || '');
    if (words.some(word => word === 'silver' || word.startsWith('серебр'))) return 'Silver';
    if (words.some(word => word === 'platinum' || word.startsWith('платин'))) return 'Platinum';
    if (!words.includes('18') || !words.some(word => word === 'gold' || word.startsWith('золот'))) return null;
    if (words.some(word => word === 'rose' || word.startsWith('розов'))) return '18k Rose Gold';
    if (words.some(word => word === 'white' || word.startsWith('бел'))) return '18k White Gold';
    if (words.some(word => word === 'yellow' || word.startsWith('желт'))) return '18k Yellow Gold';
    return null;
  }

  const itemTypes = {
    Rings: 'Кольца', Studs: 'Пусеты', Earrings: 'Серьги', Necklaces: 'Колье',
    Pendants: 'Подвески', Bracelets: 'Браслеты'
  };
  const typeName = type => local(type, itemTypes[type]);
  function filterProducts(parameters) {
    return products.map(product => preferredVariant(product, parameters.get('metal'))).filter(product => filterFields.every(({ key }) => {
      const value = parameters.get(key);
      if (key === 'category' && value?.startsWith('type-')) return product.itemType === value.slice(5);
      return !value || value === product[key] || key === 'cut' && product.cut.split(' & ').includes(value);
    }) && (parameters.get('colored') !== '1' || (!product.family && product.color !== 'Colorless')) &&
      (parameters.get('new') !== '1' || product.newArrival === true) &&
      (parameters.get('stock') !== '1' || product.family) &&
      matchesSearch(product, parameters.get('q') ?? ''));
  }

  const filterFields = [
    { key: 'category', label: 'Category', values: categories.map(({ id, label }) => ({ value: id, label })) },
    ...[
      ['origin', 'Diamond Origin'], ['cut', 'Cut'], ['color', 'Color']
    ].map(([key, label]) => ({
      key, label, values: Array.from(new Set(products.map(product => product[key]).filter(value => value && value !== 'Check'))).map(value => ({ value, label: value }))
    })),
    { key: 'metal', label: 'Metal', values: metalOptions.map(value => ({ value, label: value })) }
  ];

  const featuredCuts = ['Round', 'Oval', 'Cushion', 'Emerald', 'Pear', 'Marquise', 'Princess', 'Heart'];
  const filterArt = {
    rings: 'category', 'necklaces-pendants': 'necklace', 'type-Necklaces': 'necklace',
    'type-Pendants': 'pear', 'Natural Diamond': 'origin', 'Lab-Grown Diamond': 'lab',
    'Fancy Yellow': 'yellow', Colorless: 'round', Silver: 'white',
    '18k Yellow Gold': 'gold', '14k Yellow Gold': 'gold',
    '18k White Gold': 'white', '14k White Gold': 'white',
    '18k Rose Gold': 'rose', '14k Rose Gold': 'rose'
  };

  function filterImage(value) {
    const file = 'images/filter-' + (filterArt[value] || value.toLowerCase()) + '.webp';
    const src = typeof velinInlineImages === 'undefined' ? file : velinInlineImages[file];
    return `<img alt="" src="${escapeHTML(src)}">`;
  }

  // The catalogue selects remain the single source of available values and change events.
  function mountFilterIcons(form, parameters) {
    const fields = filterFields.filter(({key}) => !form.elements.namedItem(key).hidden);
    const compactLabels = {category: local('Category', 'Тип'), origin: local('Origin', 'Источник')};
    const tabs = form.querySelector('.filter-headings');
    const phone = matchMedia('(max-width: 700px)');
    // Keep the first row of products in view. Applied values are listed below the icons.
    let active = phone.matches ? null :
      [...parameters.keys()].reverse().find(name => fields.some(f => f.key === name)) || 'cut';

    for (const {key, label} of fields) {
      const field = form.elements.namedItem(key);
      const name = escapeHTML(t(label));
      const short = compactLabels[key];
      tabs.insertAdjacentHTML('beforeend', `
        <button type="button" class="filter-heading" data-filter="${key}" aria-label="${name}"
          aria-controls="options-${key}" aria-expanded="false">
          ${filterImage(key)}
          <span${short ? ' class="filter-full"' : ''}>${name}</span>
          ${short ? `<span class="filter-short">${short}</span>` : ''}
        </button>`);

      const options = [...field.options].filter(o => key === 'category' || o.value);
      const pages = key === 'cut' ? [
        featuredCuts.map(cut => options.find(o => o.value === cut)).filter(Boolean),
        options.filter(o => !featuredCuts.includes(o.value))
      ].filter(page => page.length) : [options];
      const choices = pages.map((page, index) => {
        const pageLabel = index ? local('Previous cuts', 'Предыдущие огранки') : local('More cuts', 'Другие огранки');
        return `<div class="filter-page" ${index ? 'hidden' : ''}>
          ${page.map(({value, text}) => `
            <button type="button" class="filter-choice" value="${escapeHTML(value)}" aria-pressed="false">
              ${value
                ? `<span class="filter-stone">${value.split(' & ').map(filterImage).join('')}</span>`
                : `<span class="filter-all-art">${categories.map(item => filterImage(item.id)).join('')}</span>`}
              <span>${escapeHTML(text).replace(/(\d{3}) пробы$/, '$1&nbsp;пробы')}</span>
            </button>`).join('')}
          ${pages.length > 1 ? `<button type="button" class="filter-turn" aria-label="${pageLabel}" title="${pageLabel}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <path d="M9 5l7 7-7 7"/>
            </svg></button>` : ''}
        </div>`;
      });
      form.insertAdjacentHTML('beforeend', `<div id="options-${key}" data-options="${key}" role="group"
        aria-label="${name}" hidden>${choices.join('')}</div>`);
    }

    function show(key) {
      active = key;
      for (const button of tabs.children) {
        const open = button.dataset.filter === key;
        button.setAttribute('aria-expanded', String(open));
        form.querySelector('#' + button.getAttribute('aria-controls')).hidden = !open;
      }
    }

    form.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const key = button.dataset.filter;
      if (key) {
        show(active === key ? null : key);
      } else if (button.classList.contains('filter-turn')) {
        const group = button.closest('[data-options]');
        for (const page of group.children) page.hidden = !page.hidden;
        group.querySelector('.filter-page:not([hidden]) .filter-choice').focus({preventScroll:true});
      } else {
        const field = form.elements.namedItem(button.closest('[data-options]').dataset.options);
        field.value = field.value === button.value ? '' : button.value;
        field.dispatchEvent(new Event('change', {bubbles:true}));
        if (phone.matches) {
          show(null);
          tabs.querySelector('[data-filter="' + field.name + '"]').focus({preventScroll:true});
        }
      }
    });
    form.addEventListener('keydown', event => {
      if (event.key === 'Escape' && active) {
        tabs.querySelector('[aria-expanded="true"]').focus();
        show(null);
      }
    });
    show(active);

    return function sync() {
      for (const button of tabs.children) {
        const field = form.elements.namedItem(button.dataset.filter);
        button.classList.toggle('has-choice', !!field.value);
        const group = form.querySelector('#' + button.getAttribute('aria-controls'));
        for (const option of group.querySelectorAll('.filter-choice')) {
          const chosen = field.value === option.value;
          if (chosen && option.getAttribute('aria-pressed') !== 'true' && option.parentElement.hidden) {
            for (const page of group.children) page.hidden = page !== option.parentElement;
          }
          option.setAttribute('aria-pressed', String(chosen));
        }
      }
    };
  }


  function prepareCatalogEntrance(grid) {
    if (reducedMotion.matches || typeof IntersectionObserver !== 'function') return;
    const cards = [...grid.children];
    if (!cards.length) return;

    const waiting = new Set(cards);
    const order = new Map(cards.map((card, index) => [card, index]));
    let observer;
    let stopped = false;

    for (const card of cards) card.classList.add('catalog-card-pending');

    function show(card) {
      observer?.unobserve(card);
      waiting.delete(card);
      card.classList.remove('catalog-card-pending');
    }

    function start() {
      if (stopped || observer) return;
      if (reducedMotion.matches || !grid.isConnected) {
        stop();
        return;
      }

      observer = new IntersectionObserver(entries => {
        const entering = entries.filter(entry => entry.isIntersecting && waiting.has(entry.target))
          .map(({ target }) => target)
          .sort((a, b) => order.get(a) - order.get(b));
        const step = Math.min(68, Math.floor(240 / Math.max(1, entering.length - 1)));
        entering.forEach((card, index) => {
          card.style.setProperty('--catalog-card-delay', `${index * step}ms`);
          card.classList.add('catalog-card-enter');
          show(card);
        });
      }, { rootMargin: '0px 0px -24px 0px' });

      for (const card of waiting) observer.observe(card);
    }

    function stop() {
      if (stopped) return;
      stopped = true;
      observer?.disconnect();
      waiting.clear();
      for (const card of cards) {
        card.classList.remove('catalog-card-pending', 'catalog-card-enter');
        card.style.removeProperty('--catalog-card-delay');
      }
      grid.removeEventListener('focusin', showFocusedCard);
      reducedMotion.removeEventListener('change', motionChanged);
    }

    function showFocusedCard(event) {
      const card = event.target.closest('.product-card');
      if (!card) return;
      if (waiting.has(card)) show(card);
      card.classList.remove('catalog-card-enter');
    }

    function motionChanged() {
      if (reducedMotion.matches) stop();
    }

    grid.addEventListener('focusin', showFocusedCard);
    reducedMotion.addEventListener('change', motionChanged);
    return { start, stop };
  }

  function setupSort(select) {
    const root = select.parentElement;
    const trigger = root.querySelector('.sort-trigger');
    const choices = root.querySelector('.sort-choices');
    for (const {value, text} of select.options) {
      const button = document.createElement('button');
      button.type = 'button';
      button.value = value;
      button.textContent = text;
      choices.append(button);
    }
    function sync() {
      for (const button of choices.children) {
        button.setAttribute('aria-pressed', String(button.value === select.value));
      }
    }
    function toggle(open) {
      trigger.setAttribute('aria-expanded', String(open));
      choices.hidden = !open;
      if (open) {
        const rect = trigger.getBoundingClientRect();
        choices.classList.toggle('above', rect.bottom + choices.offsetHeight + 12 > innerHeight && rect.top > choices.offsetHeight);
        choices.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      }
    }
    trigger.addEventListener('click', () => toggle(choices.hidden));
    choices.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      toggle(false);
      trigger.focus({preventScroll:true});
      if (button.value === select.value) return;
      select.value = button.value;
      select.dispatchEvent(new Event('change', {bubbles:true}));
    });
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !choices.hidden) {
        event.preventDefault();
        toggle(false);
        trigger.focus();
      } else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        if (choices.hidden) return toggle(true);
        const next = event.key === 'ArrowDown' ? event.target.nextElementSibling || choices.firstElementChild
          : event.target.previousElementSibling || choices.lastElementChild;
        next.focus();
      }
    });
    select.addEventListener('change', sync);
    sync();
  }

  function dismissSort(event) {
    const open = document.querySelector('.sort-choices:not([hidden])');
    if (!open || open.parentElement.contains(event.target)) return;
    // WebKit can move focus to the enclosing main between pointerdown and click.
    if (event.type === 'focusin' && event.target.contains(open)) return;
    open.hidden = true;
    open.parentElement.querySelector('.sort-trigger').setAttribute('aria-expanded', 'false');
  }
  document.addEventListener('pointerdown', dismissSort, true);
  document.addEventListener('focusin', dismissSort);

  function renderCatalog(outlet, initialParameters, { stagger = false } = {}) {
    const parameters = new URLSearchParams(initialParameters);
    if (['eternity-bands', 'type-Rings'].includes(parameters.get('category'))) parameters.set('category', 'rings');
    if (['tennis-bracelets', 'type-Bracelets'].includes(parameters.get('category'))) parameters.set('category', 'bracelets');
    if (['diamond-studs', 'hoops-drops', 'type-Studs', 'type-Earrings'].includes(parameters.get('category'))) parameters.set('category', 'earrings');
    const stockOnly = parameters.get('stock') === '1';
    const allReferences = stockOnly && parameters.get('view') === 'items';
    const inferredMetal = searchMetal(parameters.get('q'));
    if (inferredMetal && !parameters.has('metal')) parameters.set('metal', inferredMetal);
    outlet.innerHTML = `
      <section class="shop-page catalog">
        <div class="catalog-intro">
          <h1 tabindex="-1"></h1>
          <p></p>
          <div class="catalog-meta${stockOnly ? ' catalog-stock' : ''}">
            <div class="catalog-mode">
              <nav aria-label="${local('Catalogue view', 'Вид каталога')}">
                <a data-models href="#/shop?stock=1"></a>
                <a data-skus href="#/shop?stock=1&view=items"></a>
              </nav>
              ${stockOnly ? `<form class="sku-search" role="search">
                <input aria-label="${local('Find by name or reference', 'Найти по названию или артикулу')}" type="search" autocomplete="off"
                  placeholder="${local('Name or reference', 'Название или артикул')}" value="${escapeHTML(parameters.get('q') ?? '')}">
                <button type="submit" class="link-line">${local('Find','Найти')}</button>
              </form>` : ''}
            </div>
          </div>
        </div>
        <form id="catalog-filters" class="catalog-filters" aria-label="${t('Filter jewellery')}">
          <div hidden>
            ${filterFields.map(field => `
              <select name="${field.key}" aria-label="${t(field.label)}">
                <option value="">${t('All')}</option>
                ${field.values.map(({ value, label }) => `<option value="${escapeHTML(value)}">${escapeHTML(t(label))}</option>`).join('')}
              </select>`).join('')}
          </div>
          <!-- Fade the pale paper in the artwork to transparent without blending the labels or page. -->
          <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
            <filter id="filter-art-alpha" color-interpolation-filters="sRGB">
              <feColorMatrix values="1 0 0 0 0
                                     0 1 0 0 0
                                     0 0 1 0 0
                                     0 -12 0 11.4 0"/>
            </filter>
          </svg>
          <div class="filter-headings"></div>
        </form>
        ${priceNote()}
        <div class="catalog-results-bar">
          <p class="results-count" role="status"></p>
          <div class="collection-filters"></div>
          <div class="catalog-sort">
            <button type="button" class="sort-trigger" aria-expanded="false" aria-controls="sort-choices">
              ${local('Sort', 'Сортировка')}
            </button>
            <select hidden name="sort">
              <option value="">${local('Featured', 'Рекомендуемые')}</option>
              <option value="price-asc">${local('Price: Low to High', 'Сначала дешевле')}</option>
              <option value="price-desc">${local('Price: High to Low', 'Сначала дороже')}</option>
            </select>
            <div class="sort-choices" id="sort-choices" role="group" aria-label="${local('Sort by', 'Сортировка')}" hidden></div>
          </div>
          <button type="button" class="link-line filter-reset">${t('Reset filters')}</button>
        </div>
        <p class="sort-currency-note" hidden>${local('Prices are sorted without currency conversion.', 'Цены отсортированы без пересчёта валют.')}</p>
        <div class="product-grid catalog-grid"></div>
        ${demoNotice()}
        <div class="catalog-empty" hidden>
          <h2>${t('No pieces found')}</h2>
          <p data-empty-message>${t('Try a different search or clear the filters.')}</p>
          <button type="button" class="link-line" data-clear-metal hidden>${t('Show all metals')}</button>
          <button type="button" class="solid-button" data-reset>${t('Clear search and filters')}</button>
        </div>
      </section>`;

    const section = outlet.querySelector('.catalog');
    const filters = section.querySelector('.catalog-filters');
    const mode = section.querySelector('.catalog-mode');
    if (!stockOnly) section.querySelector('.results-count').after(mode);
    const modelLink = mode.querySelector('[data-models]');
    const itemLink = mode.querySelector('[data-skus]');
    const searchBar = section.querySelector('.sku-search');
    if (stockOnly) {
      searchBar.addEventListener('submit', event => {
        event.preventDefault();
        const value = searchBar.querySelector('input').value.trim();
        if (value) parameters.set('q',value);
        else parameters.delete('q');
        if (/^(?:S\d{3}|\d{8})$/i.test(value)) {
          for (const {key} of filterFields) parameters.delete(key);
        }
        refresh(true);
      });
      const types = filters.elements.namedItem('category');
      const listed = document.createElement('optgroup');
      listed.label = local('Item type', 'Тип изделия');
      for (const key of Object.keys(itemTypes)) {
        if (['Rings', 'Bracelets', 'Studs', 'Earrings'].includes(key)) continue;
        const total = products.filter(p => p.itemType === key).length;
        listed.append(new Option(typeName(key) + ' (' + total + ')', 'type-' + key));
      }
      const collectionsGroup = document.createElement('optgroup');
      collectionsGroup.label = local('Collection', 'Коллекция');
      collectionsGroup.append(...[...types.options].slice(1));
      types.append(listed, collectionsGroup);
      filters.elements.namedItem('color').hidden = true;
      parameters.delete('color');
      const origins = filters.elements.namedItem('origin');
      for (const option of [...origins.options]) {
        if (option.value && !products.some(p => p.family && p.origin === option.value)) option.remove();
      }
      const metals = filters.elements.namedItem('metal');
      for (const option of [...metals.options]) {
        if (option.value && !products.some(p => p.family && p.metal === option.value)) option.remove();
        if (option.value === 'Silver') option.textContent = local('Silver', 'Серебро');
      }
    }
    const syncFilters = mountFilterIcons(filters, parameters);
    const title = section.querySelector('h1');
    const intro = section.querySelector('.catalog-intro p');
    const count = section.querySelector('.results-count');
    const sort = section.querySelector('select[name="sort"]');
    const currencyNote = section.querySelector('.sort-currency-note');
    sort.value = parameters.get('sort') || '';
    if (!sort.value) {
      sort.value = '';
      parameters.delete('sort');
    }
    setupSort(sort);
    sort.addEventListener('change', () => {
      if (sort.value) parameters.set('sort', sort.value);
      else parameters.delete('sort');
      refresh(true);
    });
    const grid = section.querySelector('.catalog-grid');
    const empty = section.querySelector('.catalog-empty');
    const reset = section.querySelector('.filter-reset');
    const collections = section.querySelector('.collection-filters');
    const campaignFilters = { colored: 'Colored Diamonds', new: 'New Arrivals' };
    collections.addEventListener('click', event => {
      const button = event.target.closest('[data-collection-filter]');
      if (!button) return;
      const key = button.dataset.collectionFilter;
      parameters.delete(key);
      refresh(true);
      (filters.querySelector(`[data-filter="${key}"]`) || title).focus({ preventScroll: true });
    });
    let resultsFade;
    let entrance;
    let lastMetal;
    let cardByProduct;

    function refresh(updateURL) {
      if (updateURL) entrance?.stop();
      const offers = filterProducts(parameters);
      // Even in descending order, each model opens at its lowest matching price.
      const models = onePerModel(offers, Boolean(sort.value));
      const items = allReferences ? offers.slice().sort((a,b) => a.position - b.position) : models;
      if (sort.value) {
        const direction = sort.value === 'price-asc' ? 1 : -1;
        items.sort((a, b) => direction * (a.price - b.price));
      }
      section.querySelector('[data-price-note]').hidden = !items.some(p => p.currency === 'EUR');
      currencyNote.hidden = !sort.value || !items.some(p => p.currency !== items[0].currency);
      const skuCount = offers.filter(o => o.family).length;
      mode.hidden = !stockOnly && !skuCount;
      const viewParams = new URLSearchParams(parameters);
      viewParams.set('stock','1');
      viewParams.delete('view');
      modelLink.href = '#/shop?' + viewParams;
      viewParams.set('view','items');
      itemLink.href = '#/shop?' + viewParams;
      modelLink.textContent = local('Models', 'Модели') + ' (' + models.length + ')';
      itemLink.textContent = stockOnly ? local('References', 'Артикулы') + ' (' + skuCount + ')'
        : local(skuCount + (skuCount === 1 ? ' reference' : ' references'), 'Артикулы (' + skuCount + ')');
      modelLink.hidden = !stockOnly;
      modelLink.setAttribute('aria-current', allReferences ? 'false' : 'page');
      itemLink.setAttribute('aria-current', allReferences ? 'page' : 'false');
      if (searchBar) searchBar.querySelector('input').value = parameters.get('q') ?? '';
      const category = categories.find(item => item.id === parameters.get('category'));
      section.querySelector('.demo-specs').hidden = !items.some(p => !p.family);
      const query = parameters.get('q');
      const colored = parameters.get('colored') === '1';
      const newArrivals = parameters.get('new') === '1';
      const origin = parameters.get('origin');
      const collectionTitle = colored ? 'Colored Diamonds' : origin ?? 'All Jewellery';

      for (const { key } of filterFields) filters.elements.namedItem(key).value = parameters.get(key) ?? '';
      syncFilters();
      const applied = [
        ...Object.keys(campaignFilters).filter(key => parameters.get(key) === '1'),
        ...filterFields.map(field => field.key).filter(key => parameters.get(key))
      ];
      collections.innerHTML = applied.map(key => {
        const name = campaignFilters[key] ? t(campaignFilters[key])
          : filters.elements.namedItem(key).selectedOptions[0]?.text || parameters.get(key);
        return `<button type="button" class="collection-filter" data-collection-filter="${key}"
          aria-label="${escapeHTML(t('Remove {name}', { name }))}">${escapeHTML(name)} ×</button>`;
      }).join('');
      const activeFilters = applied.length;
      const type = parameters.get('category')?.replace(/^type-/, '');
      const typeTitle = stockOnly && Object.hasOwn(itemTypes, type) ? typeName(type) : '';
      title.textContent = typeTitle && !query ? typeTitle : query ? t('Results for “{query}”', { query }) : t(newArrivals ? 'New Arrivals' : category?.label ?? collectionTitle);
      intro.hidden = !stockOnly || !!query;
      if (stockOnly && !query) {
        intro.textContent = allReferences
          ? local('Each card shows one reference with its weight, size and price.', 'У каждого артикула своя карточка с весом, размером и ценой.')
          : local('Open a model to choose metal, weight and size, or browse individual references.', 'Выберите металл, вес и размер в карточке модели или откройте все артикулы.');
      }
      count.textContent = countLabel('pieces', items.length);
      reset.hidden = !activeFilters && !query;
      reset.textContent = t(activeFilters ? 'Reset filters' : 'Clear search');
      empty.hidden = items.length > 0;
      const metal = parameters.get('metal');
      const noMetal = metalOptions.includes(metal) && !items.length;
      empty.querySelector('[data-empty-message]').textContent = noMetal
        ? t('No pieces match the current filters in {metal}.', { metal: t(metal) })
        : t('Try a different search or clear the filters.');
      empty.querySelector('[data-clear-metal]').hidden = !noMetal;
      if (!cardByProduct || lastMetal !== metal) {
        cardByProduct = new Map();
        lastMetal = metal;
      }
      const missing = items.filter(p => !cardByProduct.has(p.id));
      if (missing.length) {
        const cards = document.createElement('template');
        cards.innerHTML = renderCards(missing, 'catalog', allReferences);
        missing.forEach(({id}, i) => cardByProduct.set(id, cards.content.children[i]));
        prepareCardImages(cards.content);
      }
      grid.replaceChildren(...items.map(product => cardByProduct.get(product.id)));
      previewList(grid, items, '.card-image img:first-child', 420);
      syncHearts(grid);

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
      if (name === 'category' && value) {
        for (const key of Object.keys(campaignFilters)) parameters.delete(key);
      }
      if (name === 'color') parameters.delete('colored');
      if (value) parameters.set(name, value);
      else parameters.delete(name);
      refresh(true);
    });
    filters.addEventListener('submit', event => event.preventDefault());

    function resetFilters(clearSearch) {
      for (const key of [...parameters.keys()]) {
        if (key !== 'stock' && key !== 'view' && key !== 'sort' && (clearSearch || key !== 'q')) parameters.delete(key);
      }
      const cuts = filters.querySelector('[data-options="cut"]');
      for (const page of cuts.children) page.hidden = page !== cuts.firstElementChild;
      refresh(true);
      (filters.querySelector('[aria-expanded="true"]') || filters.querySelector('.filter-heading')).focus();
    }

    reset.addEventListener('click', () => resetFilters(!collections.childElementCount));
    empty.querySelector('[data-reset]').addEventListener('click', () => resetFilters(true));
    empty.querySelector('[data-clear-metal]').addEventListener('click', () => {
      parameters.delete('metal');
      refresh(true);
      title.focus({ preventScroll: true });
    });
    refresh(false);
    if (stagger) entrance = prepareCatalogEntrance(grid);
    return entrance;
  }

  const reportCheckers = {
    GIA: 'https://www.gia.edu/report-check-landing',
    IGI: 'https://lookup.igi.org/index.php/verify-your-report'
  };

  function diamondReports(product, display) {
    // Only list laboratory references explicitly supplied for this product.
    const reports = (product.reports ?? []).filter(report =>
      Object.hasOwn(reportCheckers, report.lab) && report.number?.trim());
    let guidance = 'The listed weight covers several diamonds. Check whether the report covers one stone or the whole piece.';
    if (product.weight.includes('center stone')) {
      guidance = 'Compare the report with the centre stone’s origin, shape and weight.';
    } else if (product.earringStyle === 'diamond-studs') {
      guidance = 'For a report on one stud, use the weight of one diamond. Check each stone separately.';
    } else if (product.weight.includes('on average')) {
      guidance = 'The listed weight is an average. For an individual report, check the exact weight of the stone it covers.';
    }

    return `<details class="piece-info diamond-reports" data-section="reports">
      <summary>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round">
          <path d="M4 2h11l5 5v15H4zM15 2v5h5M8 18h8M9 10h6l2 2-5 4-5-4zM7 12h10"/>
        </svg>
        ${t('Diamond certificates')}
      </summary>
      <div class="report-body">
        ${reports.length ? `<h3>${t('Report numbers')}</h3>${reports.map(({ lab, number }) =>
          `<p>${lab} · ${escapeHTML(number)}</p>`).join('')}` :
          `<p class="report-status">${t('No lab report is published for this piece.')}</p>`}
        <p>${t('A laboratory report describes the diamond examined. It may list carat weight, colour, clarity and cut.')}</p>
        <h3>${t('What to check')}</h3>
        <p>${t('Carat weight')} · <span data-weight>${escapeHTML(display.weight)}</span></p>
        <p>${t(guidance)}</p>
        <p>${t('If you have a report, enter its number on the issuing laboratory’s website.')}</p>
        <div class="report-links">
          ${Object.entries(reportCheckers).map(([lab, url]) =>
            `<a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${t('Check a {lab} report (opens in a new tab)', { lab })}">${lab}<span aria-hidden="true">↗</span></a>`).join('')}
        </div>
      </div>
    </details>`;
  }

  const delivery = globalThis.VelinDelivery;
  const euros = amount => formatMoney(amount, true, 'EUR');
  const standardTerms = () => local(
    `Standard delivery is ${euros(delivery.standardRate)}, free on orders of ${euros(delivery.freeFrom)} or more before tax.`,
    `Стандартная доставка стоит ${euros(delivery.standardRate)}. От ${euros(delivery.freeFrom)} за изделия без налога доставка бесплатна.`);
  const dispatchTerms = () => local(
    'We assume mainland China as the country of manufacture. We ship from mainland China or Hong Kong.',
    'Для расчёта считаем, что изделие произведено в материковом Китае. Отправляем из материкового Китая или Гонконга.');
  const importTerms = () => local(
    'We confirm the delivery date and total, including any taxes and duties, before payment.',
    'Срок и сумму с учётом налогов и пошлин подтвердим до оплаты.');
  const returnTerms = () => local(
    'If you change your mind, you pay for return shipping. This does not affect your rights if the piece is faulty.',
    'Если вы передумали, обратную пересылку оплачиваете вы. Это условие не ограничивает ваши права при обнаружении дефекта.');

  function purchaseInfo() {
    return `<div class="purchase-info">
      <details class="piece-info" data-section="delivery">
        <summary>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5h12v13H9m-4 0H2V5m12 4h4l4 5v4h-2m-4 0h-2M7 16a2 2 0 1 0 0 4 2 2 0 1 0 0-4m11 0a2 2 0 1 0 0 4 2 2 0 1 0 0-4"/></svg>
          ${t('Worldwide delivery')}
        </summary>
        <p>${standardTerms()} ${local('Express delivery is quoted separately.', 'Экспресс-доставку рассчитываем отдельно.')}</p>
        <p>${dispatchTerms()} ${importTerms()}</p>
      </details>
      <details class="piece-info" data-section="returns">
        <summary>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4 3 9l5 5M3 9h12a5.5 5.5 0 0 1 0 11H9"/></svg>
          ${local('Returns', 'Возврат')}
        </summary>
        <p>${local('For standard pieces purchased online in the EU, notify us within 14 days of receipt if you wish to withdraw. Send the piece back within 14 days of notifying us.',
          'При онлайн-покупке стандартного изделия в ЕС вы можете сообщить об отказе в течение 14 дней после получения. Затем у вас есть 14 дней, чтобы отправить украшение обратно.')}</p>
        <p>${returnTerms()}</p>
        <p>${local('For a full withdrawal in the EU, we refund the purchase and the least expensive standard delivery within 14 days of notice. We may wait for the piece or proof of dispatch, whichever comes first.',
          'При отказе от всего заказа в ЕС мы вернём стоимость изделий и самой недорогой стандартной доставки в течение 14 дней с момента уведомления. Мы вправе дождаться изделия или подтверждения отправки, в зависимости от того, что получим раньше.')}</p>
        <p>${local('Personalised pieces may be excluded. Choosing a standard size does not affect your right to withdraw.',
          'Для персонализированных изделий возможны исключения. Выбор размера из каталога сохраняет право на отказ.')}</p>
      </details>
      <dl class="piece-info warranty">
        <dt>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 3.5 5v6c0 5 4 9 8.5 11 4.5-2 8.5-6 8.5-11V5L12 2ZM8 12l2.5 2.5L16 9"/></svg>
          ${local('Store warranty', 'Гарантия магазина')}
        </dt>
        <dd>${t('1 year')}</dd>
      </dl>
    </div>`;
  }

  function renderProduct(outlet, id, parameters = new URLSearchParams()) {
    if (id === 'jw-S057') id = 'jw-RSNW02';
    if (id === 'jw-S054') id = 'jw-RSNY02';
    if (id === 'jw-S056') id = 'jw-RSNW01';
    if (id === 'jw-12301291') {
      id = 'jw-12301290W';
      if (Number(parameters.get('ct')) === 0.504) parameters.delete('ct');
    }
    if (id === 'jw-12301287' || id === 'jw-12301287W') {
      id = id.endsWith('W') ? 'jw-DB14-02W' : 'jw-DB14-02';
      if ([0.518,0.52].includes(Number(parameters.get('ct')))) parameters.delete('ct');
    }
    // Keep old pendant links without replacing the retired 0.51 ct SKU in saved bags.
    if (id === 'jw-12301398' || id === 'jw-12301398Y') {
      id = id.endsWith('Y') ? 'jw-RP14-02Y' : 'jw-RP14-02';
      if (Number(parameters.get('ct')) === 0.51) parameters.delete('ct');
    }
    if (id === 'jw-S064') id = 'jw-S063';
    if (id === 'jw-12301431') id = 'jw-12301432';
    if (id === 'jw-12300951') id = 'jw-12300952';
    const product = products.find(item => item.id === id);
    if (!product) {
      outlet.innerHTML = `<section class="shop-page catalog-empty"><h1 tabindex="-1">${t('Piece unavailable')}</h1><p>${t('Browse the current collection.')}</p><a class="solid-button" href="#/shop">${t('All Jewellery')}</a></section>`;
      return;
    }

    const category = categories.find(item => item.id === product.category);
    let selected = configuredPiece(product, parameters.get('metal') || preferred.get(id), parameters.get('color'), parameters.get('clarity'));
    const display = productText(product);
    const length = lengthRange(product);
    const scale = product.family ? '' : length ? `${t('Length')} · ${length}` : product.earringStyle === 'diamond-studs' ? display.weight : '';

    outlet.innerHTML = `
      <section class="shop-page piece-page">
        <nav class="crumbs" aria-label="${t('Breadcrumb')}"><a href="#/">${t('Home')}</a><span aria-hidden="true">/</span><a href="${categoryURL(category.id)}${product.family ? '&stock=1' : ''}">${escapeHTML(t(category.label))}</a><span class="piece-crumb" aria-hidden="true">/</span><span class="piece-crumb" aria-current="page">${escapeHTML(display.name)}</span></nav>
        <div class="piece-layout${product.family ? ' stock-layout' : ''}">
          <div class="piece-gallery">
            <div class="piece-stage" data-view="studio">
              <img class="piece-photo piece-image" ${product.family ? 'data-stock-photo' : ''} data-gallery-view="studio" width="640" height="640" fetchpriority="high" src="${escapeHTML(product.image)}" alt="${escapeHTML(display.alt)}">
              ${product.family ? '' : `<img class="piece-photo piece-photo-alternate" data-gallery-view="on-body" width="640" height="640" fetchpriority="low" decoding="async" src="${escapeHTML(product.alternate)}" alt="${escapeHTML(display.alternateAlt)}" aria-hidden="true">`}
              ${favouriteButton(product)}
              ${tennis.classic(product) ? '<div data-tennis-caption class="tennis-caption"><strong></strong><span></span></div>' : ''}
            </div>
            ${product.family ? '' : `<div class="gallery-controls" role="group" aria-label="${t('Product views')}">
              <button type="button" data-view="studio" aria-pressed="true"><span class="studio-thumb"><img src="${escapeHTML(product.image)}" alt=""></span><span>${t('Studio')}</span></button>
              <button type="button" data-view="on-body" aria-pressed="false"><img src="${escapeHTML(product.alternate)}" alt=""><span>${t('On body')}</span></button>
            </div>`}
            ${product.family ? '<p class="gallery-scale" data-stone-note aria-live="polite" hidden></p>' : ''}
            ${scale ? `<p class="gallery-scale">${escapeHTML(scale)}</p>` : ''}
            ${product.family ? '' : `<p class="gallery-scale model-note">${local('Approximate scale based on the listed carat weight.', 'Масштаб ориентировочный, рассчитан по указанной каратности.')}</p>`}
          </div>
          <div class="piece-content">
            <div class="piece-summary">
              <h1 tabindex="-1">${escapeHTML(display.name)}</h1>
              <p class="piece-weight">${escapeHTML(display.metal)}</p>
              <p class="mobile-price"></p>
              <p class="piece-price" aria-live="polite">${priceMarkup(selected, true)}</p>
            </div>
            <div class="piece-details">
              ${product.family ? '<dl class="piece-specs"></dl>' : `<p class="piece-origin">${escapeHTML(display.origin)}</p>
              <p class="piece-description">${escapeHTML(display.description)}</p>
              <dl class="piece-specs">
                <div><dt>${t('Cut')}</dt><dd>${escapeHTML(display.cut)}</dd></div>
              </dl>
              ${diamondReports(product, display)}`}
              <form class="piece-form">
                ${product.family ? '<div class="stock-choices"></div>' : demoControls(selected, parameters.get('size'))}
                ${product.currency === 'EUR' ? priceNote() : ''}
                <button class="solid-button" type="submit" value="bag" aria-live="polite">${t('Add to Bag')}</button>
                ${product.family ? '' : materialNote(product)}
              </form>
              <button type="button" class="ask-advisor" aria-haspopup="dialog">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M7 9h10M7 13h6"/>
                </svg>
                ${t('Ask an advisor')}
              </button>
              ${purchaseInfo()}
            </div>
          </div>
        </div>
      </section>`;

    if (product.family) return bindStock(outlet, product, null, parameters);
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
    if (parameters.get('view') === 'wear') gallery.querySelector('[data-view="on-body"]').click();
    const form = outlet.querySelector('.piece-form');
    outlet.querySelector('.ask-advisor').addEventListener('click', () => {
      openAdvisor(selected, form.elements.namedItem('size')?.value);
    });
    function updateURL() {
      const size = form.elements.namedItem('size')?.value;
      const base = pieceURL(selected);
      const url = size ? base + (base.includes('?') ? '&' : '?') + 'size=' + encodeURIComponent(size) : base;
      if (location.hash !== url) {
        try { history.replaceState(history.state, '', url); } catch { /* Selection stays in the form. */ }
      }
    }
    bindOptions(outlet.querySelector('.piece-layout'), selected, (chosen, repaint) => {
      selected = chosen;
      rememberMetal(chosen);
      if (repaint) for (const image of views) {
        const worn = image.dataset.galleryView === 'on-body';
        image.alt = chosen.original ? [display.name, t(chosen.metal), t(worn ? 'On body' : 'Studio')].join(' · ')
          : worn ? display.alternateAlt : display.alt;
        showMetal(image, chosen, worn);
        showMetal(viewButtons[worn ? 1 : 0].querySelector('img'), chosen, worn);
      }
      updateURL();
    });
    bindSizePicker(form, () => selected);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const size = new FormData(form).get('size') ?? 'One size';
      if (!validSize(selected, size)) return;
      addToBag(selected, size, form.querySelector('button[type=submit]'));
    });
  }

  // Keep the draft in this tab only, including across language switches.
  const briefDraft = new Map();
  function renderBespoke(outlet, { editor = false } = {}) {
    const ru = getLocale() === 'ru';
    const L = (en, russian) => ru ? russian : en;
    const groups = [
      [L('The shape of the stone', 'Форма камня'), L('Shape', 'Форма'),
        ['Round','Oval','Pear','Marquise','Radiant','Emerald',L('Asscher','Ашер'),'Cushion',L('Elongated cushion','Удлинённый кушон'),L('Old mine','Старинная огранка')]],
      [L('Roughly what size?', 'Примерная каратность'), L('Weight','Каратность'),
        [L('Under 1 ct','До 1 кар.'),L('1 to 2 ct','1–2 кар.'),L('2 to 3 ct','2–3 кар.'),L('3 ct and above','От 3 кар.')]],
      [L('The setting','Дизайн оправы'),L('Setting','Оправа'),
        [L('Solitaire','Солитер'),L('Hidden halo','Скрытое гало'),L('Halo','Гало'),L('Three stone','Три камня'),L('Bezel','Глухая закрепка'),L('East-West','Горизонтальная'),L('Toi et Moi','Два камня')]],
      [L('The metal','Металл'),L('Metal','Металл'),
        ['14k Yellow Gold','14k White Gold','14k Rose Gold','18k Yellow Gold','18k White Gold','18k Rose Gold','Platinum']]
    ].map(([question, label, options]) => [question, label, [...options.map(option => t(option)), L('Not sure','Нужен совет')]]);
    const fields = [
      ['client',L('Your name','Ваше имя'),L('First name is fine','Как к вам обращаться'), 'given-name'],
      ['country',L('Country','Страна'),L('Where we ship to','Куда отправить заказ'), 'country-name'],
      ['size',L('Ring size, if known','Размер кольца, если знаете'),L('e.g. UK M, US 6','Например, 16,5 или US 6')],
      ['origin',t('Diamond Origin'),L('Natural or lab-grown','Природный или выращенный')],
      ['budget',L('Budget, optional','Бюджет, по желанию'),L('Any currency','В любой валюте')],
      ['notes',L('Any other details, dates or links?', 'Пожелания, сроки или ссылки'),L('You can attach sketches in the chat','Фото и эскизы можно приложить в чате')]
    ];
    const outlines = [
      'M24 4a20 20 0 1 1 0 40a20 20 0 1 1 0-40Z',
      'M24 2a16 22 0 1 1 0 44a16 22 0 1 1 0-44Z',
      'M24 2Q8 21 8 30a16 16 0 0 0 32 0Q40 21 24 2Z',
      'M24 2Q0 24 24 46Q48 24 24 2Z',
      'M13 4H35L40 9V39L35 44H13L8 39V9Z',
      'M16 3H32L38 9V39L32 45H16L10 39V9Z',
      'M15 5H33L43 15V33L33 43H15L5 33V15Z',
      'M24 5Q43 5 43 24T24 43T5 24T24 5Z',
      'M24 2Q39 2 39 15V33Q39 46 24 46T9 33V15Q9 2 24 2Z',
      'M10 8Q24 1 38 8Q47 24 38 40Q24 47 10 40Q1 24 10 8Z'
    ];
    const preset = new URLSearchParams(location.search).get('preset');
    const shape = ['classic', 'oval', 'pear'].includes(preset) ? preset : 'classic';
    const live = preset === shape ? 1 : 0;
    outlet.innerHTML = `<iframe title="${L('Lumière ring designer','Конструктор колец Lumière')}"
      src="lumiere/?lang=${ru ? 'ru' : 'en'}&amp;preset=${shape}&amp;live=${live}"
      style="display:block;width:100%;height:calc(100svh - var(--header-height));border:none" ${editor ? 'data-editor' : ''}></iframe>
    <section class="bespoke-intro">
      <div>
        <a class="brief-tag" href="#/atelier">${escapeHTML(brand)} · ${t('Atelier')}</a>
        <h1 tabindex="-1">${L('Diamond jewellery,','Украшения с бриллиантами')} <em>${L('made to order','на заказ')}</em></h1>
        <p>${L('Start with a diamond shape you love. Choose the setting and metal, then tell us how you want the piece to feel. You can request a natural or lab-grown diamond.', 'Начните с формы бриллианта. Выберите оправу и металл, расскажите, каким вы видите украшение. Можно заказать природный или выращенный камень.')}</p>
        <div class="brief-actions">
          <button type="button" class="solid-button" data-start>${L('Design your own ring','Создать своё кольцо')}</button>
          <button type="button" class="shape-toggle" aria-expanded="false" aria-controls="shape-list">${L('Choose a shape','Выбрать форму')}</button>
        </div>
      </div>
      <figure>
        <img src="images/atelier.webp" alt="${L('Setting a diamond by hand','Закрепка бриллианта вручную')}">
        <figcaption>${L("Setting an emerald-cut diamond by hand.", "Ручная закрепка бриллианта изумрудной огранки.")}</figcaption>
      </figure>
      <div id="shape-list" hidden>${outlines.map((path,i) => `<button type="button" data-shape="${i}"><svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" aria-hidden="true"><path d="${path}"/><path transform="translate(9 9) scale(.625)" d="${path}"/></svg>${groups[0][2][i]}</button>`).join('')}</div>
    </section>
    <ol class="brief-steps">${[L('Pick a diamond shape','Выберите форму камня'),L('Estimate the carat weight','Укажите каратность'),L('Choose a setting','Подберите оправу'),L('Choose your metal','Выберите металл')].map((step,i)=>`<li><span class="brief-tag">0${i+1}</span>${step}</li>`).join('')}</ol>
    <section class="brief">
      <aside>
        <span class="brief-tag">${t('Bespoke order')}</span>
        <h2 tabindex="-1">${L('Five questions.','Пять вопросов.')}<br>${L('Two minutes.','Две минуты.')}</h2>
        <p>${L('Choose “Not sure” wherever you’d like advice. You can share photos, sketches or CAD files in the chat.', 'Если сомневаетесь, выберите «Нужен совет». Фото, эскизы или CAD-файлы можно добавить в чате.')}</p>
        <div class="brief-summary">
          <h2 class="brief-tag">${L('Your summary','Ваш выбор')}</h2>
          <dl aria-live="polite">${groups.map(([,label]) => `<div><dt>${label}</dt><dd></dd></div>`).join('')}</dl>
        </div>
      </aside>
      <form autocomplete="on">
        ${groups.map(([question,,options],i) => `<fieldset>
          <legend>${i+1}. ${question}</legend><div class="brief-options">
          ${options.map((option,j) => `<label><input type="radio" name="q${i}" value="${j}" required><span>${escapeHTML(option)}</span></label>`).join('')}
          </div></fieldset>`).join('')}
        <fieldset><legend>5. ${L('A little about you','Немного о вас')}</legend>
          <div class="brief-fields">${fields.map(([name,label,hint,auto]) => `<label>${label}
            ${name === 'notes' ? `<textarea name="notes" rows="4" maxlength="500" placeholder="${hint}"></textarea>` :
              `<input name="${name}" maxlength="64" autocomplete="${auto || 'off'}" placeholder="${hint}">`}
          </label>`).join('')}</div>
        </fieldset>
        <p>${L('Telegram will open a draft for the advisor. Review it before sending.', 'В Telegram откроется черновик заявки консультанту. Проверьте его перед отправкой.')}</p>
        <div class="brief-actions">
          <button type="submit" class="solid-button" value="chat">${t('Open Telegram')}</button>
          <button type="submit" class="link-line" value="copy">${t('Copy message')}</button>
          <button type="reset" class="link-line">${L('Clear','Очистить')}</button>
        </div>
        <p role="status"></p><textarea hidden readonly rows="9" aria-label="${t('Message')}"></textarea>
      </form>
    </section>`;
    const form = outlet.querySelector('form');
    const scrollTo = el => el.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start' });
    const viewer = outlet.querySelector('iframe');
    viewer.addEventListener('lumiere-select', ({ detail }) => {
      const cut = ['Classic', 'Oval', 'Pear'].indexOf(detail.key);
      const metal = detail.metal;
      if (cut < 0 || ![0, 1, 2].includes(metal)) return;
      if (editor && detail.edit) {
        location.hash = '/bespoke?editor=1&cut=' + (cut + 1) + '&metal=' + metal;
        return;
      }
      // Only carry over the visual choices. Keep all personal fields and notes intact.
      form.elements.q0.value = String(cut);
      form.elements.q1.value = '2';
      form.elements.q2.value = '1';
      form.elements.q3.value = String(metal + 3);
      if (!form.elements.size.value) form.elements.size.value = '17 mm';
      update();
      outlet.querySelector('.brief h2').focus({ preventScroll: true });
      scrollTo(outlet.querySelector('.brief'));
    });
    const shapes = outlet.querySelector('#shape-list');
    const toggle = outlet.querySelector('.shape-toggle');
    toggle.onclick = () => {
      shapes.hidden = !shapes.hidden;
      toggle.setAttribute('aria-expanded', String(!shapes.hidden));
      if (!shapes.hidden) scrollTo(shapes);
    };
    outlet.querySelector('[data-start]').onclick = () => {
      outlet.querySelector('.brief h2').focus({preventScroll:true});
      scrollTo(outlet.querySelector('.brief'));
    };
    shapes.querySelectorAll('button').forEach(button => {
      button.onclick = () => {
        form.elements.q0.value = button.dataset.shape;
        update();
        form.querySelector(':checked').focus({preventScroll:true});
        scrollTo(form);
      };
    });
    const status = form.querySelector('[role=status]');
    const fallback = form.querySelector('[readonly]');
    for (const [key,value] of briefDraft) form.elements.namedItem(key).value = value;
    function update() {
      const data = new FormData(form);
      briefDraft.clear();
      for (const [key,value] of data) briefDraft.set(key,value);
      for (const button of shapes.children) button.setAttribute('aria-pressed', String(data.get('q0') === button.dataset.shape));
      outlet.querySelectorAll('.brief-summary dd').forEach((el,i) => {
        el.textContent = groups[i][2][data.get('q'+i)] ?? L('Not chosen','Не выбрано');
      });
      status.textContent = '';
      fallback.hidden = true;
      fallback.value = '';
    }
    update();
    form.addEventListener('input', update);
    form.addEventListener('reset', () => queueMicrotask(update));
    form.addEventListener('submit', async event => {
      event.preventDefault();
      update();
      const text = [t('Bespoke order'),
        ...groups.map(([,label,options],i) => label + ' — ' + options[briefDraft.get('q'+i)]),
        ...fields.filter(([key]) => briefDraft.get(key).trim()).map(([key,label]) => label + ' — ' + briefDraft.get(key).trim())
      ].join('\n');
      if (event.submitter?.value !== 'copy') {
        window.open('https://t.me/honeybeton?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = t('Message copied');
      } catch {
        fallback.value = text;
        fallback.hidden = false;
        fallback.select();
      }
    });
  }

  function openAdvisor(product, size, request) {
    const customSize = request === 'size';
    const customWeight = request === 'weight';
    const display = productText(product);
    const base = productById.get(product.id);
    const ring = ringCategory(product);
    const target = product.family ? selectionURL(product.specialFinish ? {...base,metal:product.metal,specialFinish:true} : base, customSize ? {ct:product.ct} : product) : pieceURL(product);
    const link = new URL(target, location.protocol === 'file:' ? 'https://ilya2772.github.io/velin-site/' : location.origin + location.pathname).href;
    const specs = [!customWeight && exactWeight(product), grade(product), display.metal, !customSize && measurement(product)].filter(Boolean);
    if (size) specs.push(sizeGrid(product) ? measurement({...product, measure:size}) : `${t(product.sizeLabel)} ${formatSize(size)}`);
    const greeting = customWeight ? local('Hello! I would like to request a different carat weight.', 'Здравствуйте! Хочу заказать изделие с другим весом камней.') :
      customSize && ring ? local('Hello! I would like to order this ring in a custom size.', 'Здравствуйте! Хочу заказать это кольцо по индивидуальным меркам.') :
      customSize ? local('Hello! I would like to order this piece in a custom length.', 'Здравствуйте! Хочу заказать изделие по индивидуальным меркам.') :
      product.quote && product.price ? local('Hello! I would like to order this bracelet.', 'Здравствуйте! Хочу заказать этот браслет.') :
      product.quote ? local('Hello! Could you confirm the price for a custom order?', 'Здравствуйте! Подскажите, пожалуйста, стоимость изготовления по моим параметрам.') : t('Hello! I have a question about this piece.');
    const draft = [greeting, display.name, specs.join(' · '), link, ''].join('\n');
    const title = customWeight ? local('Custom carat weight', 'Свой вес камней') :
      customSize && ring ? local('Custom ring size', 'Свой размер кольца') :
      customSize ? local('Custom length', 'Своя длина') : t('Ask an advisor');
    const prompt = ring ? local('Preferred inner diameter in mm', 'Желаемый внутренний диаметр в мм')
      : local('Preferred length in cm', 'Желаемая длина в см');
    const example = ring ? local('For example, 20.5 mm', 'Например, 20,5 мм') : local('For example, 21 cm', 'Например, 21 см');
    const dialog = openDialog('advisor', 'advisor-dialog', title, `
      <div class="quick-piece">
        <span class="studio-thumb"><img ${product.specialFinish && product.metal.includes('White') ? 'style="filter:grayscale(1)"' : ''} src="${escapeHTML(product.image)}" alt="" width="96" height="96"></span>
        <div><p>${escapeHTML(display.name)}</p><p>${escapeHTML(specs.join(' · '))}</p></div>
      </div>
      <div class="enquiry-form">
        <label>${customWeight ? local('Preferred weight in carats', 'Желаемый вес в каратах') : customSize ? prompt : t('Your question')}
          <textarea rows="4" maxlength="600" placeholder="${customWeight ? exactCaratLabel(2.5) : customSize ? example : t('Is this piece in stock?')}"></textarea>
        </label>
        <p class="prototype-note">${t('The message includes the piece, selected options and a link.')}</p>
        <a class="solid-button" data-telegram target="_blank" rel="noopener noreferrer">${t('Open Telegram')}</a>
        <button type="button" class="link-line" data-share hidden>${t('Share via another app')}</button>
        <button type="button" class="link-line" data-copy>${t('Copy message')}</button>
        <p role="status"></p>
        <textarea readonly hidden aria-label="${t('Message')}" rows="6"></textarea>
      </div>`);
    const question = dialog.querySelector('textarea');
    const message = () => draft + question.value.trim();
    const telegram = dialog.querySelector('[data-telegram]');
    const updateLink = () => {
      telegram.href = 'https://t.me/honeybeton?text=' + encodeURIComponent(message());
    };
    updateLink();
    const share = dialog.querySelector('[data-share]');
    share.hidden = typeof navigator.share !== 'function';
    share.addEventListener('click', async () => {
      try {
        await navigator.share({ text: message() });
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = t('Copy the message and paste it into your preferred app.');
      }
    });
    const status = dialog.querySelector('[role=status]');
    const fallback = dialog.querySelector('[readonly]');
    question.addEventListener('input', () => {
      updateLink();
      status.textContent = '';
      fallback.hidden = true;
    });
    dialog.querySelector('[data-copy]').addEventListener('click', async () => {
      const text = message();
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = t('Message copied');
      } catch {
        fallback.value = text;
        fallback.hidden = false;
        fallback.select();
        status.textContent = t('Select and copy the message below.');
      }
    });
  }

  function millimeters(size) {
    return new Intl.NumberFormat(getLocale() === 'ru' ? 'ru-RU' : 'en-US', { maximumFractionDigits: 1 })
      .format(Number.parseFloat(size) * 25.4);
  }

  function lengthRange(product) {
    if (product.sizeLabel !== 'Length') return '';
    if (braceletCategory(product)) return '16–20' + local(' cm', ' см');
    const endpoints = [...new Set([product.sizes[0], product.sizes.at(-1)])];
    return `${endpoints.map(millimeters).join('–')} ${t('mm')}`;
  }

  function sizeControl(product, selected) {
    if (!product.sizes.length) return '';
    if (sizeGrid(product)) return sizePicker(product, selected);
    return `<div class="size-picker">
      <div class="tennis-row"><span>${t('Length')}</span>
        <button type="button" class="tennis-link" data-own-length aria-haspopup="dialog">${local('Other sizes per request', 'Другой размер по запросу')}</button>
      </div>
      <div class="size-grid" role="group" aria-label="${t('Length')}"><div>
        ${product.sizes.map(size => `<label><input class="sr-only" type="radio" name="size" value="${size}" required
          ${selected === size ? 'checked' : ''}>${formatSize(size)} · ${millimeters(size)} ${t('mm')}</label>`).join('')}
      </div></div>
    </div>`;
  }

  function promptForSize(form, product) {
    const grid = form.querySelector('.size-picker .size-grid');
    const message = ringCategory(product)
      ? local('Please select a ring size', 'Выберите размер кольца')
      : local('Please select a length', 'Выберите длину');
    if (!grid.hasAttribute('aria-invalid')) {
      const error = document.createElement('p');
      error.className = 'size-error';
      error.id = form.closest('dialog') ? 'quick-size-error' : 'piece-size-error';
      error.setAttribute('role', 'alert');
      error.textContent = message;
      grid.before(error);
      grid.setAttribute('aria-invalid', 'true');
      grid.setAttribute('aria-describedby', error.id);
    }
    grid.tabIndex = -1;
    grid.focus({preventScroll:true});
    grid.closest('.size-picker').scrollIntoView({block:'center', behavior:reducedMotion.matches ? 'instant' : 'smooth'});
  }

  function bindSizePicker(form, current) {
    form.addEventListener('invalid', event => {
      if (event.target.name !== 'size') return;
      event.preventDefault();
      if (event.target === form.querySelector('input[name=size]')) promptForSize(form, current());
    }, true);
    form.addEventListener('change', event => {
      if (event.target.name !== 'size') return;
      const grid = event.target.closest('.size-grid');
      grid.removeAttribute('aria-invalid');
      grid.removeAttribute('aria-describedby');
      form.querySelector('.size-error')?.remove();
    });
    form.querySelector('[data-own-length]')?.addEventListener('click', () => openAdvisor(current(), undefined, 'size'));
    form.querySelector('.size-guide-link')?.addEventListener('click', () => {
      openRingGuide(form.elements.size.value, size => form.querySelector(`input[name=size][value="${size}"]`).click());
    });
  }

  function openRingGuide(selected, apply) {
    const guide = openDialog('ring-guide', 'ring-guide', t('Ring size guide'), `
      <div class="measure-ring">
        <svg aria-hidden="true" viewBox="0 0 80 80" fill="none" stroke="currentColor">
          <circle cx="40" cy="40" r="37"/><circle cx="40" cy="40" r="30"/>
          <path d="M10 40h60M16 36l-6 4 6 4m48-8 6 4-6 4"/>
        </svg>
        <p>${t('Measure across the centre of a ring that fits, from one inside edge to the other. Or wrap a paper strip around your finger and measure the length to the overlap.')}</p>
      </div>
      <p class="guide-hint">${t('Choose the closest row to set your size. Measurements are approximate.')}</p>
      <table aria-label="${t('Ring size guide')}">
        <thead><tr><th scope="col">${t('Diameter, mm')}</th><th scope="col">${t('Circumference, mm')}</th></tr></thead>
        <tbody>${ringSizes.map(size => {
          const circumference = formatSize((Number(size) * Math.PI).toFixed(1));
          return `<tr><th scope="row"><button type="button" data-size="${size}" aria-pressed="${selected === size}">
            ${formatSize(size)}</button></th><td>${circumference}</td></tr>`;
        }).join('')}</tbody>
      </table>`);
    guide.querySelector('tbody').addEventListener('click', event => {
      const row = event.target.closest('tr');
      if (!row) return;
      apply(row.querySelector('button').dataset.size);
      dismissDialog(guide);
    });
  }

  function updateCards(product) {
    const { name, alt, metal } = productText(product);
    for (const card of document.querySelectorAll('[data-piece="' + product.id + '"]')) {
      card.dataset.finish = product.metal;
      card.querySelector('a').href = pieceURL(product);
      card.querySelector('.card-price').innerHTML = priceMarkup(product);
      const spec = card.querySelector('.card-spec');
      spec.children[2]?.remove();
      if (product.original) spec.appendChild(document.createElement('span')).textContent = metal;
      const image = card.querySelector('.card-image img');
      image.alt = product.original ? name + ' · ' + metal : alt;
      showMetal(image, product, false, 420);
      const alternate = card.querySelector('.card-alternate');
      if (alternate?.hasAttribute('src')) showMetal(alternate, product, true, 420);
    }
  }

  function quickAdd(product, trigger) {
    if (!product) return;
    let selected = product;
    const { name, image } = productText(product);
    const dialog = openDialog('quick-add', 'quick-add-dialog', t(product.family ? 'Add to Bag' : product.sizePrompt || 'Choose metal'), `
      <div class="quick-piece">
        <span class="quick-photo"><img data-stock-photo src="${escapeHTML(image)}" alt="" width="96" height="96"></span>
        <div><p>${escapeHTML(name)}</p><p class="piece-weight">${escapeHTML(productText(product).metal)}</p>
          <p class="piece-price" aria-live="polite">${priceMarkup(product, true)}</p></div>
      </div>
      ${product.family ? '<p class="gallery-scale" data-stone-note aria-live="polite" hidden></p>' : ''}
      <form class="piece-form">
        ${product.family ? '<div class="stock-choices"></div>' : demoControls(product)}
        <button class="solid-button" type="submit">${t('Add to Bag')}</button>
        ${product.family ? '' : materialNote(product)}
      </form>
      ${tennis.classic(product) ? '<div data-tennis-caption class="tennis-caption"><strong></strong><span></span></div>' : ''}`);
    const form = dialog.querySelector('form');
    if (product.family) return bindStock(dialog, product, trigger);
    bindOptions(dialog, product, (chosen, repaint) => {
      if (selected.metal !== chosen.metal) {
        rememberMetal(chosen);
        const filter = new URLSearchParams(location.hash.split('?')[1]).get('metal');
        if (!filter) updateCards(preferredVariant(productById.get(chosen.id)));
      }
      selected = chosen;
      if (repaint) showMetal(dialog.querySelector('.quick-piece img'), chosen, false, 192);
    });
    bindSizePicker(form, () => selected);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const size = new FormData(form).get('size') ?? 'One size';
      if (!validSize(selected, size)) return;
      addToBag(selected, size, trigger);
      dialog.close();
    });
  }

  function dismissDialog(dialog) {
    if (dialog.classList.contains('is-closing')) return;
    if (reducedMotion.matches) {
      dialog.close();
      return;
    }
    const sideDrawer = dialog.matches('.search-dialog, .bag-dialog');
    // Keep the drawer visible until its trailing edge has left the viewport.
    if (sideDrawer) dialog.style.opacity = getComputedStyle(dialog).opacity;
    dialog.classList.add('is-closing');
    const animations = dialog.getAnimations().filter(animation => !sideDrawer || animation.transitionProperty === 'transform');
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (dialog.open) dialog.close();
    });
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
          <button class="icon-button dialog-close" type="button" aria-label="${t('Close')}">${cross}</button>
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
    const dialog = openDialog('site-search', 'search-dialog', t('Search'), `
      <form class="search-form" role="search">
        <label for="store-search">${t('Search names, cuts, metals and more')}</label>
        <div class="search-entry">
          <input id="store-search" type="search" name="q" value="${escapeHTML(activeQuery)}" autofocus placeholder="${t('e.g. emerald studs')}" autocomplete="off">
          <button class="solid-button" type="submit">${t('Search')}</button>
        </div>
      </form>
      <p class="search-status" role="status"></p>
      <ul class="search-results"></ul>
      ${demoNotice()}
    `);

    const input = dialog.querySelector('input');
    const suggestions = dialog.querySelector('.search-results');
    const status = dialog.querySelector('.search-status');

    function suggest() {
      const query = input.value.trim();
      const finish = searchMetal(query);
      const results = query ? onePerModel(products.map(product => preferredVariant(product, finish)).filter(product => matchesSearch(product, query))) : [];
      dialog.querySelector('.demo-specs').hidden = !results.some(p => !p.family);
      status.textContent = !query ? t('Browse by collection') : results.length ? countLabel('matches', results.length) : t('No pieces found. Try a different name, cut or metal.');
      suggestions.innerHTML = query ? results.slice(0, 5).map(product => {
        const { name, weight, metal } = productText(product);
        return `<li><a class="search-piece" href="${pieceURL(product)}">
          <span class="studio-thumb"><img src="${escapeHTML(product.image)}" alt="" width="64" height="64" decoding="async"></span>
          <span class="search-piece-details">
            <strong>${escapeHTML(name)}</strong>
            <span class="search-piece-spec">${escapeHTML(weight)} · ${escapeHTML(grade(product))} · ${escapeHTML(metal)}</span>
            <span>${priceMarkup(product, true)}</span>
          </span>
        </a></li>`;
      }).join('')
        : categories.map(category => `<li><a href="${categoryURL(category.id)}">${escapeHTML(t(category.label))}</a></li>`).join('');
      previewList(suggestions, results, '.search-piece img');
    }

    dialog.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      const query = input.value.trim();
      dialog.close();
      location.hash = query ? `#/shop?${new URLSearchParams({ q: query })}` : '#/shop';
    });
    suggestions.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.classList.contains('search-piece')) {
        const resultsURL = `#/shop?${new URLSearchParams({ q: input.value.trim() })}`;
        if (location.hash !== resultsURL) {
          try { history.pushState(null, '', resultsURL); } catch { /* The piece remains directly accessible. */ }
        }
      }
      dialog.close();
    });
    input.addEventListener('input', suggest);
    suggest();
  }

  const storageKey = 'velin.bag.v1';

  const favouritesKey = 'velin.favourites.v1';
  let persistent = true;
  let favourites = readFavourites();

  function readFavourites() {
    try {
      const ids = JSON.parse(localStorage.getItem(favouritesKey) || '[]');
      if (Array.isArray(ids)) return new Set(ids.filter(id => productById.has(id)));
    } catch {
      persistent = false;
    }
    return new Set();
  }

  function syncHearts(container) {
    for (const button of container.querySelectorAll('[data-favourite]')) {
      const id = button.dataset.favourite;
      button.setAttribute('aria-pressed', String(favourites.has(id)));
      button.setAttribute('aria-label', favouriteLabel(productById.get(id)));
    }
  }

  function syncFavourites() {
    const link = document.querySelector('[data-favourites-link]');
    const count = link.querySelector('.favourites-count');
    count.hidden = !favourites.size;
    count.textContent = String(favourites.size);
    link.setAttribute('aria-label', favourites.size
      ? `${t('Favourites')}, ${countLabel('pieces', favourites.size)}` : t('Favourites'));
    const page = document.querySelector('.favourites-page');
    if (page) {
      const items = [...favourites].reverse().map(id => productById.get(id));
      const grid = page.querySelector('.catalog-grid');
      grid.innerHTML = renderCards(items, 'favourites');
      prepareCardImages(grid);
      page.querySelector('.catalog-empty').hidden = !!items.length;
      page.querySelector('[role=status]').textContent = items.length
        ? `${countLabel('pieces', items.length)} · ${t(persistent ? 'Saved in this browser' : 'Available until you close this page')}`
        : t('Tap the heart on a piece to save it here.');
    } else {
      syncHearts(document);
    }
  }

  function renderFavourites(outlet) {
    outlet.innerHTML = `
      <section class="shop-page favourites-page">
        <nav class="crumbs" aria-label="${t('Breadcrumb')}"><a href="#/">${t('Home')}</a><span aria-hidden="true">/</span><span aria-current="page">${t('Favourites')}</span></nav>
        <div class="catalog-intro"><h1 tabindex="-1">${t('Favourites')}</h1><p role="status"></p></div>
        <div class="product-grid catalog-grid"></div>
        ${demoNotice()}
        <div class="catalog-empty" hidden><a class="solid-button" href="#/shop">${t('Explore Jewellery')}</a></div>
      </section>`;
    syncFavourites();
  }

  function toggleFavourite(button) {
    const id = button.dataset.favourite;
    const page = button.closest('.favourites-page');
    const index = page ? [...page.querySelectorAll('[data-favourite]')].indexOf(button) : -1;
    if (!favourites.delete(id)) favourites.add(id);
    try {
      localStorage.setItem(favouritesKey, JSON.stringify([...favourites]));
      persistent = true;
    } catch {
      persistent = false;
    }
    syncFavourites();
    if (page) {
      const buttons = page.querySelectorAll('[data-favourite]');
      (buttons[index] ?? buttons[index - 1] ?? page.querySelector('.catalog-empty a')).focus({ preventScroll: true });
    }
  }

  window.addEventListener('storage', event => {
    if (event.key !== favouritesKey && event.key !== null) return;
    favourites = readFavourites();
    syncFavourites();
  });

  function validSize(product, size) {
    if (product.family && hasLength(product)) return size === 'One size' || (typeof size === 'string' && standardSize(product, size));
    return product.sizes.length ? product.sizes.includes(size) : size === 'One size';
  }

  // Keep previously saved US and inch selections in their original units.
  function legacySize(product, size) {
    if (product.family || typeof size !== 'string') return false;
    return ringCategory(product) ? Object.hasOwn(usDiameters, size)
      : braceletCategory(product) && ['6 in', '6.5 in', '7 in', '7.5 in', '8 in'].includes(size);
  }

  function bagSize(product, size) {
    if (product.family) {
      const measure = size === 'One size' ? product.measure : size;
      return measure === '?' ? '' : measurement(withMeasure(product, measure));
    }
    if (legacySize(product, size)) return ringCategory(product) ? 'US ' + formatSize(size) : formatSize(size);
    return sizeGrid(product) ? measurement({...product, measure:size}) : formatSize(size);
  }

  function loadBag() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
      if (Array.isArray(saved)) {
        return saved.filter(line => {
          const product = productById.get(line?.id);
          return product && (line.metal === undefined || metalOptions.includes(line.metal)) &&
            (validSize(product, line.size) || legacySize(product, line.size)) &&
            Number.isSafeInteger(line.quantity) && line.quantity > 0;
        }).map(line => {
          // Bags from earlier versions have no grades. Keep their catalogue defaults.
          const piece = configuredPiece(productById.get(line.id), line.metal, line.color, line.clarity);
          const size = piece.family && line.size === 'One size' && piece.measure ? piece.measure : line.size;
          return { id: line.id, size, quantity: line.quantity, metal: piece.metal, color: colorOf(piece), clarity: piece.clarity };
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

  const addedTimers = new WeakMap();
  function addToBag(product, size, button) {
    if (product.family && hasLength(product) && !numericChoice(size)) return;
    if (!validSize(product, size) || !metalOptions.includes(product.metal)) return;
    const color = colorOf(product);
    const existing = bag.find(item => item.id === product.id && item.size === size && item.metal === product.metal &&
      item.color === color && item.clarity === product.clarity);
    if (existing) existing.quantity += 1;
    else bag.push({ id: product.id, metal: product.metal, color, clarity: product.clarity, size, quantity: 1 });
    saveBag();
    const added = t('Added to Bag');
    function setLabel(label) {
      button.textContent = label;
      if (button.hasAttribute('data-quick-add')) {
        button.setAttribute('aria-label', label + ' · ' + productText(product).name);
      }
    }
    clearTimeout(addedTimers.get(button));
    setLabel(added);
    addedTimers.set(button, setTimeout(() => {
      addedTimers.delete(button);
      // Changing the selection may have switched the action to a quote request.
      if (button.textContent === added) setLabel(t('Add to Bag'));
    }, 2000));
  }

  const notifications = document.documentElement.hasAttribute('data-order-notifications');
  async function notifyOrder(number, address, items, status) {
    try {
      const result = await fetch('https://ice-cult.pages.dev/api/order', {
        method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'test-approved', number, address, items }),
        signal: AbortSignal.timeout(25000)
      });
      if (result.status !== 204) throw Error();
      status.textContent = t('Telegram accepted the notification.');
    } catch {
      status.textContent = t('Delivery to Telegram could not be confirmed. Save your order summary.');
    }
  }

  // ISO 3166-1 alpha-2. Store the code independently of the interface language.
  const countryCodes = `
    AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI
    BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN
    CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK
    FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM
    HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN
    KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK
    ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP
    NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW
    SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF
    TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI
    VN VU WF WS YE YT ZA ZM ZW
  `.trim().split(/\s+/);
  const countryLists = new Map();
  function destinationField(country, required) {
    const language = getLocale();
    if (!countryLists.has(language)) {
      const names = new Intl.DisplayNames([language], {type:'region'});
      const list = countryCodes.map(code => [code, code === 'US' ? local('United States','США') : names.of(code)]);
      countryLists.set(language, list.sort((a,b) => a[1].localeCompare(b[1], language)));
    }
    const options = countryLists.get(language).map(([code, name]) =>
      `<option value="${code}"${country === code ? ' selected' : ''}>${escapeHTML(name)}</option>`);
    return `<label class="destination">${required ? t('Country or region') : local('Destination','Страна доставки')}
      <select name="country" autocomplete="country"${required ? ' required' : ''}>
        <option value="">${local('Select destination','Выберите страну')}</option>${options.join('')}
      </select></label>`;
  }

  const taxPreview = globalThis.VelinTaxPreview;
  const destinationKey = 'velin.destination.v1';
  function validDestination(country, region) {
    if (!countryCodes.includes(country)) return { country:'', region:'' };
    const valid = regionOptions(country).some(([code]) => region === code);
    return {country, region:valid ? region : ''};
  }
  function readDestination() {
    try {
      const saved = JSON.parse(localStorage.getItem(destinationKey));
      return validDestination(saved?.country, saved?.region);
    } catch { return validDestination(); }
  }
  const regionOptions = country => taxPreview.regionOptions(country);
  let bagDestination = readDestination();

  function taxLabel(estimate, country, inline = false) {
    const rate = estimate.percent.toLocaleString(getLocale() === 'ru' ? 'ru-RU' : 'en-US');
    const name = country === 'BR' ? 'ICMS' : estimate.eu || ['CH','GB','RU','NO','LI'].includes(country) ? local('VAT','НДС')
      : country === 'US' ? local('State tax','Налог штата') : local('Tax','Налог');
    if (!inline) return `${name} · ${rate}%`;
    const label = name === 'ICMS' || name === local('VAT','НДС') ? name : name.toLowerCase();
    return `${label} ${rate}%`;
  }

  function countryName(country) {
    return country && new Intl.DisplayNames([getLocale()], {type:'region'}).of(country);
  }
  function priceNotice() {
    const {country, region} = bagDestination;
    const estimate = taxPreview.estimate(100, bagDestination);
    if (estimate?.percent === 0 && !['US','HK'].includes(country)) return local('No general VAT. Import fees to be confirmed', 'Общего НДС нет. Сборы при ввозе уточним');
    if (estimate) {
      const rate = taxLabel(estimate, country, true);
      return local(`Prices include estimated ${rate}`, `В цену включён расчётный ${rate}`);
    }
    if (!country) return local('Prices before tax', 'Цены без налога');
    if (regionOptions(country).length && !region) return local('Prices before tax. Select your region', 'Цены без налога. Выберите регион');
    return local('Prices before tax. Tax confirmed before payment',
      'Цены без налога. Налог уточним до оплаты');
  }
  function destinationName() {
    return countryName(bagDestination.country) || local('Select destination', 'Выбрать страну');
  }
  const priceNote = () => `<p class="delivery-note" data-price-note>
    <span data-tax-notice>${priceNotice()}</span> · <button type="button" aria-haspopup="dialog" data-select-country>${escapeHTML(destinationName())}</button>
  </p>`;

  function syncCountry() {
    const button = document.querySelector('[data-country]');
    const { country } = bagDestination;
    const label = local('Delivery country','Страна доставки');
    const name = countryName(country);
    button.dataset.country = country;
    button.title = name ? `${label} · ${name}` : label;
    button.setAttribute('aria-label', button.title);
    button.querySelector('span').textContent = country || local('Country','Страна');
  }
  function chooseDestination(country, region) {
    const next = validDestination(country, region);
    if (next.country === bagDestination.country && next.region === bagDestination.region) return;
    bagDestination = next;
    try {
      if (next.country) localStorage.setItem(destinationKey, JSON.stringify(next));
      else localStorage.removeItem(destinationKey);
    } catch { /* The selection still works in memory. */ }
    syncCountry();
    for (const element of document.querySelectorAll('[data-net-eur]')) {
      element.textContent = displayEuros(Number(element.dataset.netEur));
    }
    for (const note of document.querySelectorAll('[data-tax-notice]')) note.textContent = priceNotice();
    for (const link of document.querySelectorAll('[data-select-country]')) link.textContent = destinationName();
  }

  function openCountry() {
    const {country, region} = bagDestination;
    const dialog = openDialog('shipping-country', 'country-dialog', local('Prices and delivery','Цены и доставка'), `
      ${destinationField(country, false)}
      <div data-region>${regionField(country, region, false)}</div>
      <p class="delivery-note" role="status" data-tax-notice>${priceNotice()}</p>
      <button type="button" class="solid-button" data-done>${local('Done','Готово')}</button>
      <button type="button" class="link-line" data-reset-country>${local('Clear destination','Сбросить страну')}</button>`);
    const select = dialog.querySelector('[name=country]');
    const reset = dialog.querySelector('[data-reset-country]');
    reset.hidden = !country;
    dialog.addEventListener('change', ({target}) => {
      if (target === select) dialog.querySelector('[data-region]').innerHTML = regionField(select.value, '', false);
      chooseDestination(select.value, dialog.querySelector('[name=region]')?.value);
      reset.hidden = !select.value;
    });
    reset.addEventListener('click', () => {
      chooseDestination('', '');
      dismissDialog(dialog);
    });
    dialog.querySelector('[data-done]').addEventListener('click', () => dismissDialog(dialog));
    select.focus();
  }

  function regionField(country, region, inForm) {
    const places = regionOptions(country);
    if (!places.length) {
      if (!inForm) return '';
      return `<label>${t('State or province (optional)')}<input name="region" type="text" autocomplete="address-level1" maxlength="120"></label>`;
    }
    const label = ['TZ','BQ'].includes(country) ? local('Region','Регион') : ['BR','US'].includes(country) ? local('State','Штат') : local('Province or territory','Провинция или территория');
    const options = places.map(([code, name]) =>
      `<option value="${code}"${region === code ? ' selected' : ''}>${escapeHTML(name)}</option>`);
    return `<label class="destination">${label}<select name="region" autocomplete="address-level1"${inForm ? ' required' : ''}>
      <option value="">${local('Select region','Выберите регион')}</option>${options.join('')}
    </select></label>`;
  }
  const quoteLater = () => local('Delivery will be quoted for your final selection.', 'Доставку рассчитаем после выбора изделия.');
  const euroCents = {
    en: new Intl.NumberFormat('en-US', {style:'currency', currency:'EUR'}),
    ru: new Intl.NumberFormat('ru-RU', {style:'currency', currency:'EUR'}),
  };
  const preciseEuros = value => Number.isInteger(value) ? euros(value) : euroCents[getLocale()].format(value);
  function orderSummary(totals, address, lines) {
    const {country, delivery:method} = address;
    const {delivery:fee, amount} = delivery.quote(totals, method);
    const row = (label, value, kind) => `<div class="bag-subtotal" data-cost="${kind}"><span>${label}</span><strong>${value}</strong></div>`;
    const subtotal = [...totals].map(([unit, sum]) => formatMoney(sum, true, unit)).join(' + ');
    const parts = [row(totals.has('EUR') ? local('Items before tax','Изделия без налога') : t('Items subtotal'), subtotal, 'pieces')];
    if (!totals.has('EUR')) return parts[0] + `<p>${quoteLater()}</p>`;
    const transport = fee == null ? local('By arrangement', 'По согласованию') : fee === 0 ? local('Free', 'Бесплатно') : euros(fee);
    parts.push(row(t(method === 'express' ? 'Express delivery' : 'Standard delivery'), transport, 'delivery'));
    const quote = totals.size === 1 && taxPreview.landed(lines, fee, address);
    const pending = local('To be confirmed','Уточним до оплаты');
    const dutyTitle = quote?.kind === 'base' ? local('Base customs duty','Базовая пошлина') : local('Customs duty','Таможенная пошлина');
    const dutyRate = quote?.rate != null ? ' · ' + quote.rate.toLocaleString(getLocale()) + '%' : '';
    if (country) parts.push(row(dutyTitle + dutyRate, quote?.duty == null ? pending : preciseEuros(quote.duty), 'duty'));
    if (quote?.tax) {
      const tax = quote.tax;
      const label = !tax.percent && !['US','HK'].includes(country) ? local('VAT','НДС') : taxLabel(tax, country);
      parts.push(row(label, preciseEuros(tax.tax), 'tax'));
      const title = quote.partial ? local('Known charges only','Учтённые расходы') : local('Estimated total','Предварительный итог');
      parts.push(row(title, preciseEuros(quote.total), quote.partial ? 'partial' : 'total'));
      let note = local('Any carrier fees are separate.', 'Возможные сборы перевозчика не включены.');
      if (quote.kind === 'base') note = local('Only the base duty and state rate are shown. Additional tariffs on Chinese goods and local taxes may apply.',
        'Учтены базовая пошлина и налог штата. Возможны дополнительные тарифы на товары из Китая и местные налоги.');
      else if (quote.kind === 'parcel') note = local('Estimated for a standard parcel and a non-luxury classification. Subject to review.', 'Оценка для обычной посылки. Проверим, применяется ли режим для предметов роскоши.');
      else if (quote.kind === 'rts') note = local('Estimated under the simplified import scheme outside Remessa Conforme. ICMS includes import duty.', 'Оценка по упрощённой схеме вне Remessa Conforme. В базе ICMS учтена пошлина.');
      else if (quote.partial) note = local('Import duty and other fees are not included. Tax may change.', 'Пошлина и другие сборы не включены. Налог может измениться.');
      else if (quote.kind === 'small') note = local('€3 per tariff category for a consignment up to €150.', 'Для посылки до 150 € учтено 3 € за каждую товарную категорию.');
      else if (tax.eu || country === 'GB') note = local('VAT includes shipping and duty in its base. Carrier fees excluded.',
        'НДС рассчитан с учётом доставки и пошлины. Сборы перевозчика не включены.');
      parts.push(`<p>${note}</p>`);
    } else {
      const needRegion = regionOptions(country).length && !address.region;
      const status = !country ? local('Select destination','Выберите страну')
        : needRegion ? local('Select region','Выберите регион') : pending;
      parts.push(row(local('Tax','Налог'), status, 'tax'));
      if (amount != null && totals.size === 1) parts.push(row(local('Before taxes and duties','До налогов и пошлин'), euros(amount), 'subtotal'));
    }
    if (quote?.kind === 'stale') parts.push(`<p>${local('Tariff data is due for review.', 'Проверяем актуальность тарифов.')}</p>`);
    if (country && quote && lines.every(item => item.hsCode)) {
      const codes = [...new Set(lines.map(item => item.hsCode))].join(', ');
      parts.push(`<details class="customs-basis"><summary>${local('How we estimate charges','Как рассчитана сумма')}</summary>
        <p>${dispatchTerms()}</p><p>${local('Provisional HS codes','Предварительные коды HS')} · ${codes}</p>
        <p>${local('Tariff reference date','Дата проверки тарифов')} · ${globalThis.VelinTariffs.checked}</p>
        <p>${importTerms()}</p></details>`);
    }
    if (totals.size > 1) parts.push(`<p>${local('Delivery applies to EUR items only. USD examples are excluded.',
      'Доставка рассчитана только для изделий в евро. Примеры в долларах не учитываются.')}</p>`);
    return parts.join('');
  }

  function deliveryForm(country, totals) {
    const autocomplete = {
      recipient: 'name', email: 'email', phone: 'tel',
      city: 'address-level2', street: 'street-address', postal: 'postal-code'
    };
    const field = (key, label, type = 'text', optional = false) => `
      <label>${t(label)}<input name="${key}" type="${type}" autocomplete="${autocomplete[key]}"
        maxlength="120" ${optional ? '' : 'required'}></label>`;
    return `<form class="delivery-form">
      <div class="checkout-notice">
        <p>${t('Use sample details. No payment or shipment will be made.')}</p>
        <button type="button" class="link-line" data-example>${t('Fill in sample details')}</button>
      </div>
      <fieldset><legend>${t('Contact details')}</legend>
        ${field('recipient', 'Full name')}
        ${field('email', 'Email', 'email')}
        ${field('phone', 'Phone with country code', 'tel')}
      </fieldset>
      <fieldset><legend>${t('Shipping address')}</legend>
        ${destinationField(country, true)}
        ${field('city', 'City')}
        ${field('street', 'Street, house and apartment')}
        <div data-region>${regionField(country, '', true)}</div>
        ${field('postal', 'Postal code (if applicable)', 'text', true)}
      </fieldset>
      <fieldset><legend>${t('Delivery method')}</legend>
        <label class="shipping-option"><input type="radio" name="delivery" value="standard" checked>
          <span>${t('Standard delivery')}<small>${totals.has('EUR') ? standardTerms() : quoteLater()}</small></span></label>
        <label class="shipping-option"><input type="radio" name="delivery" value="express">
          <span>${t('Express delivery')}<small>${t('Timing and cost by arrangement.')}</small></span></label>
      </fieldset>
      <div class="order-costs" aria-live="polite"></div>
      <p class="delivery-note">${dispatchTerms()} ${importTerms()}</p>
      <p class="delivery-note">${returnTerms()}</p>
      <button class="solid-button" type="submit">${t('Review order')}</button>
      <button class="link-line bag-back" type="button" data-action="back">${t('Back to Bag')}</button>
    </form>`;
  }

  function openBag() {
    const dialog = openDialog('shopping-bag', 'bag-dialog', t('Shopping Bag'), '<div class="bag-contents"></div>');
    const contents = dialog.querySelector('.bag-contents');
    const heading = dialog.querySelector('h2');
    heading.tabIndex = -1;
    let address = {...bagDestination};
    let receipt;
    let orderItems;
    let orderNumber;
    let step = 'bag';

    function render() {
      contents.classList.toggle('order-flow', step !== 'bag');
      contents.scrollTop = 0;
      heading.textContent = t({ bag: 'Shopping Bag', checkout: 'Test checkout', review: 'Order review', complete: 'Test order confirmed' }[step]);
      if (step === 'complete') {
        contents.innerHTML = `
          <div class="order-review">
            <p>${t('Test order number')}<br><strong>${orderNumber}</strong></p>
            <p>${t(notifications ? 'No charge or shipment. Your bag is unchanged.' : 'No charge or shipment. This order was created only in your browser. Your bag is unchanged.')}</p>
            ${notifications ? `<p role="status" data-notification>${t('Sending test order to Telegram…')}</p>` : ''}
            <a class="link-line" download="${orderNumber}.txt" href="data:text/plain;charset=utf-8,${encodeURIComponent(receipt)}">${t('Download test receipt')}</a>
          </div>
          <button class="solid-button" type="button" data-action="continue">${t('Continue Shopping')}</button>`;
        return;
      }
      if (!bag.length) {
        contents.innerHTML = `<div class="bag-empty"><p>${t('Your bag is empty.')}</p><a class="link-line" href="#/shop">${t('Explore Jewellery')}</a></div>`;
        return;
      }

      const pieces = bag.map(item => configuredPiece(productById.get(item.id), item.metal, item.color, item.clarity));
      const lines = pieces.map((piece,index) => ({...piece, quantity:bag[index].quantity}));
      const totals = new Map();
      pieces.forEach(({price, currency = 'USD'}, index) => {
        totals.set(currency, (totals.get(currency) || 0) + price * bag[index].quantity);
      });
      if (step === 'checkout') {
        contents.innerHTML = deliveryForm(address.country, totals);
        const form = contents.querySelector('form');
        for (const [key, value] of Object.entries(address)) form.elements.namedItem(key).value = value;
        const updateCosts = () => {
          const {country, region, postal, delivery} = form.elements;
          chooseDestination(country.value, region.value);
          const destination = {...bagDestination, postal:postal.value, delivery:delivery.value};
          form.querySelector('.order-costs').innerHTML = orderSummary(totals, destination, lines);
        };
        updateCosts();
        form.addEventListener('change', event => {
          if (event.target.name === 'country') {
            form.querySelector('[data-region]').innerHTML = regionField(event.target.value, '', true);
            form.elements.postal.value = '';
          }
          if (['country','region','delivery','postal'].includes(event.target.name)) updateCosts();
        });
        form.elements.postal.addEventListener('input', updateCosts);
        form.querySelector('[data-example]').addEventListener('click', () => {
          const example = { recipient: t('Test Customer'), email: 'demo@example.com', phone: '+420 000 000 000',
            country: 'CZ', city: t('Prague'), street: 'Example 1', postal: '110 00', region: '' };
          form.querySelector('[data-region]').innerHTML = regionField(example.country, '', true);
          for (const [key, value] of Object.entries(example)) {
            const field = form.elements.namedItem(key);
            field.value = value;
            field.setCustomValidity('');
          }
          updateCosts();
          form.elements.namedItem('recipient').focus();
        });
        form.addEventListener('input', event => event.target.setCustomValidity(''));
        form.addEventListener('submit', event => {
          event.preventDefault();
          for (const input of form.querySelectorAll('input[required]')) {
            input.value = input.value.trim();
            if (!input.value) input.setCustomValidity(t('Please fill in this field.'));
          }
          const phone = form.elements.namedItem('phone');
          if (!/^[+0-9() .-]+$/.test(phone.value) || !/^\d{7,15}$/.test(phone.value.replace(/\D/g, ''))) {
            phone.setCustomValidity(t('Enter a valid phone number.'));
          }
          if (!form.reportValidity()) return;
          address = Object.fromEntries(new FormData(form));
          chooseDestination(address.country, address.region);
          step = 'review';
          render();
          heading.focus();
        });
        return;
      }
      const checkout = step === 'review';
      const countryLabel = countryName(address.country);
      if (checkout && notifications) orderItems = pieces.map((piece, index) => {
        const item = bag[index];
        return { id: piece.id, hsCode:piece.hsCode, countryOfOrigin:piece.countryOfOrigin, name: piece.name, origin: piece.origin || "—", weight: piece.weight, currency: piece.currency || "USD",
          metal: piece.family ? productText(piece).metal : piece.metal, grade: grade(piece), size: bagSize(piece, item.size) || '—',
          quantity: item.quantity, price: piece.price };
      });
      contents.innerHTML = `
        <ul class="bag-list">${bag.map((item, index) => {
          const product = pieces[index];
          const { name, metal } = productText(product);
          const size = bagSize(product, item.size);
          const url = product.family && item.size !== 'One size'
            ? selectionURL(product, {measure:item.size, ct:product.ct}) : pieceURL(product);
          return `<li class="bag-item">
            <span class="studio-thumb"><img class="bag-thumbnail" src="${escapeHTML(product.image)}" alt="" width="60" height="60"></span>
            <div class="bag-item-info">
              ${checkout ? `<span>${escapeHTML(name)}</span>` : `<a href="${escapeHTML(url)}">${escapeHTML(name)}</a>`}
              <p>${escapeHTML(checkout ? exactWeight(product) : productText(product).weight)}</p>
              <p>${escapeHTML(metal)} · ${escapeHTML(grade(product))}</p>
              <p>${escapeHTML(size)}${checkout ? `${size ? ' · ' : ''}${escapeHTML(countLabel('units', item.quantity))}` : ''}</p>
              ${checkout ? '' : `<div class="bag-quantity" role="group" aria-label="${escapeHTML(t('Quantity: {name}', { name }))}">
                <button type="button" data-action="less" data-line="${index}" aria-label="${t('Decrease quantity')}">−</button>
                <span>${item.quantity}</span>
                <button type="button" data-action="more" data-line="${index}" aria-label="${t('Increase quantity')}">+</button>
              </div>`}
            </div>
            <div class="bag-item-price">
              <p>${formatMoney(product.price * item.quantity, false, product.currency)}</p>
              ${checkout ? '' : `<button type="button" class="link-line" data-action="remove" data-line="${index}" aria-label="${escapeHTML(t('Remove {name}', { name }))}">${t('Remove')}</button>`}
            </div>
          </li>`;
        }).join('')}</ul>
        ${checkout ? `<section class="order-review">
          <h3>${t('Shipping address')}</h3>
          <p>${[address.recipient, address.email, address.phone].map(escapeHTML).join('<br>')}</p>
          <p>${[address.street, address.city, address.region, address.postal, countryLabel].filter(Boolean).map(escapeHTML).join(', ')}</p>
          <p>${t(address.delivery === 'express' ? 'Express delivery' : 'Standard delivery')}</p>
          <button type="button" class="link-line" data-action="checkout">${t('Edit details')}</button>
        </section>` : ''}
        <div class="bag-footer">
          ${pieces.some(p => !p.family) ? demoNotice() : ''}
          ${!checkout && totals.has('EUR') ? `<div class="bag-destination">
            ${destinationField(address.country, false)}
            <div data-region>${regionField(address.country, address.region, false)}</div>
          </div>` : ''}
          <div class="order-costs" aria-live="polite">${orderSummary(totals, address, lines)}</div>
          ${checkout ? `<p class="delivery-note">${returnTerms()}</p>
            <section class="checkout-notice">
              <h3>${t('Test payment')}</h3>
              <p>${t('Test only. No card details required.')}</p>
              <label>${t('Payment result')}
                <select name="simulation">
                  <option value="approved">${t('Approved')}</option>
                  <option value="declined">${t('Declined')}</option>
                </select>
              </label>
              <p role="alert" hidden></p>
            </section>
            ${notifications ? `<p class="prototype-note">${t('On success, your order, contact details and address will be sent to the seller via Telegram. Use sample data only.')}</p>` : ''}
            <button type="button" class="solid-button" data-action="pay">${t('Simulate payment')}</button>
            <button type="button" class="link-line bag-back" data-action="back">${t('Back to Bag')}</button>`
            : `<button type="button" class="solid-button" data-action="checkout">${t('Test checkout')}</button>`}
        </div>`;
      const destination = contents.querySelector('.bag-destination');
      destination?.addEventListener('change', ({target}) => {
        if (target.name === 'country') {
          address.country = target.value;
          address.region = '';
          address.postal = '';
          destination.querySelector('[data-region]').innerHTML = regionField(address.country, '', false);
        } else if (target.name === 'region') address.region = target.value;
        chooseDestination(address.country, address.region);
        contents.querySelector('.order-costs').innerHTML = orderSummary(totals, address, lines);
      });
      previewList(contents, pieces, '.bag-thumbnail');
    }

    contents.addEventListener('click', event => {
      if (event.target.closest('a:not([download])')) dialog.close();
      const button = event.target.closest('[data-action]');
      if (!button) return;
      const { action, line } = button.dataset;
      if (action === 'continue') {
        dismissDialog(dialog);
      } else if (action === 'checkout' || action === 'back' || action === 'pay') {
        if (action === 'pay') {
          const simulation = contents.querySelector('[name=simulation]');
          if (simulation.value === 'declined') {
            const error = contents.querySelector('[role=alert]');
            error.hidden = false;
            error.textContent = t('Test payment declined. Choose Approved and try again.');
            simulation.focus();
            simulation.onchange = () => { error.hidden = true; };
            return;
          }
          orderNumber = 'TEST-' + crypto.randomUUID().slice(0, 8).toUpperCase();
          receipt = [
            t('Test receipt'), orderNumber, new Date().toISOString(), t('No money was charged.'),
            ...Array.from(contents.querySelectorAll('.bag-item'), item => item.innerText),
            Array.from(contents.querySelectorAll('[data-cost]'), row => row.innerText).join('\n'),
            dispatchTerms(), importTerms(), returnTerms()
          ].join('\n\n');
        }
        if (step === 'checkout') address = Object.fromEntries(new FormData(contents.querySelector('form')));
        step = { checkout: 'checkout', back: 'bag', pay: 'complete' }[action];
        render();
        if (action === 'pay') {
          if (notifications) notifyOrder(orderNumber, address, orderItems, contents.querySelector('[data-notification]'));
          address = {};
        }
        if (action === 'back') contents.querySelector('[data-action="checkout"]')?.focus();
        else heading.focus();
      } else {
        const index = Number(line);
        if (action === 'more') bag[index].quantity += 1;
        else if (action === 'less' && bag[index].quantity > 1) bag[index].quantity -= 1;
        else bag.splice(index, 1);
        saveBag();
        render();
        const matchingControl = contents.querySelector(`[data-action="${action}"][data-line="${index}"]`);
        (matchingControl ?? contents.querySelector('button, a') ?? dialog.querySelector('.dialog-close')).focus();
      }
    });

    render();
  }

  document.querySelector('#main-content').addEventListener('click', event => {
    if (event.target.closest('[data-select-country]')) return openCountry();
    const heartButton = event.target.closest('[data-favourite]');
    if (heartButton) return toggleFavourite(heartButton);
    const button = event.target.closest('[data-quick-add]');
    if (button) quickAdd(variant(productById.get(button.dataset.quickAdd), button.closest('[data-piece]').dataset.finish), button);
  });

  window.VelinShop = { renderBespoke, heart, renderFavourites, syncFavourites, renderCatalog, renderProduct, openSearch, openBag, openCountry, syncCountry, renderCards, prepareCardImages, syncBag };
})();
