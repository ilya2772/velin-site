(() => {
  'use strict';

  const { brand, products, categories, ringSizes, braceletSizes, usDiameters } = window.VelinData;
  const { t, getLocale, productText, formatSize, formatMoney, countLabel } = window.VelinLocale;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const { variant, options: metalOptions, finishes, show: showMetal } = window.VelinMetal;
  const price = (product, withCode = false) => requestOnly(product)
    ? local('Price on request', 'Цена по запросу') : formatMoney(product.price, withCode, product.currency);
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
  const comparison = new Set();

  // Each entry in a family is a complete, priced SKU with its own photo.
  const tennis = window.VelinTennis;
  const families = new Map();
  for (const product of products) {
    if (!product.family) continue;
    if (!families.has(product.family)) families.set(product.family, []);
    families.get(product.family).push(product);
  }
  function local(en, ru) { return getLocale() === 'ru' ? ru : en; }
  const numberText = n => String(n).replace('.', local('.', ','));
  const materialKey = p => p.tone ? p.metal + '-' + p.tone : p.metal;
  const onePerModel = items => {
    const models = new Map();
    for (const item of items) {
      const key = item.family || item.id;
      if (!models.has(key)) models.set(key, item);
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
    const isRing = ['rings', 'eternity-bands'].includes(p.category);
    const dimensions = p.diameter && numberText(p.diameter)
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

  const ringCategory = p => ['rings', 'eternity-bands'].includes(p.category);
  const braceletCategory = p => ['bracelets', 'tennis-bracelets'].includes(p.category);
  const braceletCarats = Array.from({length: 25}, (_, i) => i + 1);
  const hasLength = p => ringCategory(p) || braceletCategory(p) || p.category === 'necklaces-pendants';
  const sizeGrid = p => ringCategory(p) ? ringSizes : braceletCategory(p) ? braceletSizes : null;
  const requestOnly = p => braceletCategory(p) && p.measure && p.measure !== '?' && !braceletSizes.includes(p.measure);
  const keepSize = (p, dimensions) => dimensions.measure !== p.measure || (sizeGrid(p) && dimensions.measure !== '?');

  function necklaceLengths(p, material, selected) {
    if (p.category !== 'necklaces-pendants') return [];
    const sizes = new Set(material.map(item => item.measure).filter(Boolean));
    if (selected) sizes.add(selected);
    for (let size = 30; size <= 80; size++) sizes.add(String(size));
    return [...sizes].sort((a, b) => a === '?' ? 1 : b === '?' ? -1 : Number(a) - Number(b));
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

  function quoteURL(p, dimensions) {
    const params = new URLSearchParams();
    if (dimensions.measure && dimensions.measure !== p.measure) params.set('size', dimensions.measure);
    if (dimensions.ct !== p.ct) params.set('ct', dimensions.ct);
    return pieceURL(p) + (params.size ? '?' + params : '');
  }

  function sizePicker(p, selected) {
    const ring = ringCategory(p);
    const title = ring ? t('Diameter, mm') : local('Length, cm', 'Длина, см');
    const sizes = sizeGrid(p);
    const options = sizes.map(n => p.family
      ? `<button type="button" data-length="${n}" aria-pressed="${selected === n}">${numberText(n)}</button>`
      : `<label><input class="sr-only" type="radio" name="size" value="${n}" required${selected === n ? ' checked' : ''}>${numberText(n)}</label>`);
    const split = Math.ceil(sizes.length / 2);
    return `<div class="size-picker">
      <div class="tennis-row"><span>${title}</span>
        <button type="button" class="tennis-link" data-own-length aria-haspopup="dialog">${local('Other sizes per request', 'Другой размер по запросу')}</button>
      </div>
      <div class="size-grid" role="group" aria-label="${title}">
        <div>${options.slice(0, split).join('')}</div>
        <div>${options.slice(split).join('')}</div>
      </div>
      ${ring ? `<button type="button" class="size-guide-link" aria-haspopup="dialog">${t('Size guide')}</button>` : ''}
    </div>`;
  }

  const caratLabel = ct => numberText(ct) + local(' ct', ' кар.');

  function tennisControls(p, dimensions, material, expanded) {
    const {measure, ct} = dimensions;
    const listed = p.measure === measure && p.ct === ct;
    const weightTitle = local('Total diamond weight', 'Общий вес бриллиантов');
    // Silver has weights but no confirmed lengths. Never price it at a guessed length.
    const options = material.filter(o => o.measure === measure || o.measure === '?');
    const groups = new Map();
    for (const o of options) {
      const band = Math.round(o.ct);
      if (!groups.has(band)) groups.set(band, []);
      groups.get(band).push(o);
    }
    const bands = [...groups.keys()].sort((a,b) => a-b);
    const active = Math.round(ct);
    const visible = expanded ? bands : bands.slice(0,4);
    if (!expanded && bands.indexOf(active) >= 4) visible[3] = active;
    const matches = groups.get(active) || [];
    const weights = visible.map(band => {
      const items = groups.get(band);
      const offer = items.find(o => o.ct === ct && o === p) || items.find(o => o.ct === ct) || items[0];
      const approx = items.some(o => o.ct !== band);
      const sample = tennis.gold(offer)
        ? `<span class="tennis-sample"><img alt="" src="${escapeHTML(offer.image)}"></span>` : '';
      return `<button type="button" data-weight-sku="${offer.sku}" aria-pressed="${offer.ct === ct}">
        ${sample}${approx ? '≈ ' : ''}${caratLabel(band)}</button>`;
    }).join('');
    const references = matches.length > 1 ? `<details class="stock-similar tennis-references">
      <summary>${local('Pieces around', 'Изделия весом около')} ${caratLabel(active)} (${matches.length})</summary>
      ${matches.map(o => `<button type="button" data-tennis-sku="${o.sku}" aria-pressed="${listed && p === o}">
        <span>${local('Ref.', 'Арт.')} ${o.sku}</span><span>${caratLabel(o.ct)}</span><span>${price(o)}</span></button>`).join('')}
    </details>` : '';
    const subtitle = listed ? local('Ref. ', 'Арт. ') + p.sku
      : local('Made to order', 'Индивидуальный заказ');
    return `<div class="tennis-picker">
      ${sizePicker(p, measure)}
      <div class="tennis-row"><span>${weightTitle}</span>
        <button type="button" class="tennis-link" data-own-weight aria-haspopup="dialog">${local('Custom weight', 'Свой вес')}</button>
      </div>
      ${weights ? `<div class="tennis-weights" role="group" aria-label="${weightTitle}" style="--columns:${Math.min(4,Math.max(2,visible.length))}">${weights}</div>`
        : `<p class="stock-range">${measure === '?' ? local('Choose a length to see weights.', 'Выберите длину, чтобы увидеть варианты веса.')
          : local('We will confirm the weight for this length.', 'Вес для этой длины уточнит менеджер.')}</p>`}
      ${bands.length > 4 ? `<button type="button" class="tennis-link" data-more-weights aria-expanded="${expanded}">
        ${expanded ? local('Show less', 'Свернуть') : local('All weights', 'Все варианты веса') + ' (' + bands.length + ')'}</button>` : ''}
      <div class="tennis-total" aria-live="polite" aria-atomic="true">
        <div><span>${measure === '?' ? local('Length on request', 'Длина по запросу') : measurement({...p, measure})} · ${caratLabel(ct)}</span>
        <small>${subtitle}</small></div>
      </div>
      ${references}
      ${!listed ? `<button type="button" class="tennis-link" data-standard>${[local('Base piece', 'Базовый вариант'), p.measure !== '?' && measurement(p), caratLabel(p.ct)].filter(Boolean).join(' · ')}</button>` : ''}
    </div>`;
  }

  function stockControls(p, dimensions, expanded) {
    const family = families.get(p.family);
    const material = family.filter(o => materialKey(o) === materialKey(p));
    const combinations = new Map();
    for (const offer of material) {
      const key = [offer.measure, offer.ct, offer.cut, offer.diameter].join('|');
      if (!combinations.has(key)) combinations.set(key, []);
      combinations.get(key).push(offer);
    }
    const sets = [...combinations.values()];
    const siblings = sets.find(set => set.includes(p));
    const main = sets.map(set => set === siblings ? p : set[0]).sort((a,b) => a.ct - b.ct);
    const multipleLengths = new Set(material.map(o => o.measure)).size > 1;
    const ring = ringCategory(p);
    const allSizes = ring ? local('Carat weight · all sizes', 'Вес камней · все размеры')
      : local('Carat weight · all lengths', 'Вес камней · все длины');
    function select(key, title, list, selected, label, custom = '', wholeCarats = false) {
      if (!list.size || (list.size < 2 && !custom)) return '';
      let options = [...list].map(([value, o]) =>
        `<option value="${escapeHTML(value)}"${value === selected ? ' selected' : ''}>${escapeHTML(label(o))}</option>`).join('');
      if (wholeCarats) {
        const presets = braceletCarats.map(ct => {
          return `<option value="ct-${ct}"${selected === 'ct-' + ct ? ' selected' : ''}>${ct}${local(' ct', ' кар.')}</option>`;
        });
        options = `<optgroup label="${local('Whole carats · keep length', 'Целые караты · сохранить длину')}">${presets.join('')}</optgroup>
          <optgroup label="${local('Exact weights', 'Точный вес')}">${options}</optgroup>`;
      }
      return `<label class="size-control"><span>${title}</span><select name="${key}">${options}
        ${custom ? `<option value="custom">${custom}</option>` : ''}</select></label>`;
    }
    const materials = new Map(family.map(o => [materialKey(o), o]));
    const metals = select('metal', t('Metal'), materials, materialKey(p), o => productText(o).metal);
    const colors = { Yellow: '#d9ac51', White: '#d4d4d4', Rose: '#cf9175' };
    function swatch([key,o]) {
      const title = escapeHTML(productText(o).metal);
      return `<button type="button" data-choice="${key}" aria-label="${title}" title="${title}" aria-pressed="${key === materialKey(p)}" style="--metal:${colors[o.tone] || finishes[o.metal].swatch}"></button>`;
    }
    const classic = tennis.classic(p);
    const groups = [
      ['14k', local('14k gold', 'Золото 585')],
      ['18k', local('18k', '750')],
      ['Silver', local('Silver', 'Серебро')]
    ];
    const swatches = classic ? `<div class="metal-swatches tennis-metals">${groups.map(([prefix,title]) =>
      `<div role="group" aria-label="${title}"><span>${title}</span>${[...materials].filter(([key]) => key.startsWith(prefix)).map(swatch).join('')}</div>`
    ).join('')}</div>` : metals ? `<div class="metal-swatches" role="group" aria-label="${t('Choose metal')}">${[...materials].map(swatch).join('')}</div>` : '';
    if (classic) return swatches + tennisControls(p, dimensions, material, expanded);
    const measure = sizeGrid(p) ? '' : select('measure', t('Length'),
      new Map(necklaceLengths(p, material, dimensions.measure).map(n => [n,n])), dimensions.measure, value => {
        const label = measurement({...p, measure: value});
        const known = material.some(o => o.ct === dimensions.ct && o.measure === value);
        return label + (known ? '' : local(' · custom', ' · на заказ'));
      }, local('Other length…', 'Своя длина…'));
    const option = o => numberText(o.ct) + local(' ct', ' кар.') + ' · ' + price(o);
    const pinnedSize = keepSize(p, dimensions);
    let weights = new Map(main.map(o => [o.sku,o]));
    if (pinnedSize) {
      // Keep the requested size when changing weight. Prefer an exact listed combination.
      const byWeight = new Map();
      for (const offer of main) {
        if (!byWeight.has(offer.ct) || offer.measure === dimensions.measure || offer === p) {
          byWeight.set(offer.ct, offer);
        }
      }
      weights = new Map([...byWeight.values()].map(o => [o.sku, o]));
    }
    const customWeight = p.ct !== dimensions.ct;
    const bracelet = braceletCategory(p);
    const preset = bracelet && braceletCarats.includes(dimensions.ct);
    if (customWeight && !preset) weights.set('chosen', null);
    const selectedWeight = !customWeight ? p.sku : preset ? 'ct-' + dimensions.ct : 'chosen';
    const carats = select('carats', multipleLengths && !pinnedSize && !bracelet ? allSizes : t('Carat weight'), weights, selectedWeight, o => {
      if (!o) return numberText(dimensions.ct) + local(' ct · custom', ' кар. · на заказ');
      if (pinnedSize) return o.measure === dimensions.measure ? option(o)
        : numberText(o.ct) + local(' ct · custom', ' кар. · на заказ');
      const size = multipleLengths ? measurement(o) : '';
      const duplicate = main.some(v => v !== o && o.measure === v.measure && option(v) === option(o));
      return [numberText(o.ct) + local(' ct', ' кар.'), size, price(o), duplicate && o.sku].filter(Boolean).join(' · ');
    }, local('Other carat weight…', 'Свой вес камней…'), bracelet);
    const range = bracelet
      ? `<p class="stock-range">${local('Whole carats (1–25 ct) keep your chosen length. Exact catalogue weights are listed below them.',
          'Выбор целого веса (1–25 кар.) сохраняет длину браслета. Ниже в списке — точные значения из каталога.')}</p>`
      : multipleLengths && !pinnedSize && main.length > 1
      ? `<p class="stock-range">${numberText(main[0].ct)}–${numberText(main.at(-1).ct)} ${local('ct', 'кар.')} · ${ring
        ? local('Listed weights include a ring size.', 'Для каждого веса указан размер кольца.')
        : local('Listed weights include a length.', 'Для каждого веса указана длина.')}</p>` : '';
    const references = select('reference', local('Reference', 'Артикул'), new Map(siblings.map(o => [o.sku,o])), p.sku,
      o => o.sku + ' · ' + option(o));
    const custom = dimensions.measure !== p.measure || customWeight;
    const alternative = local('Return to', 'Вернуть');
    const note = custom ? `<div class="quote-note">
        <p>${local('Made to order. We will confirm feasibility and price.', 'Индивидуальный заказ. Уточним возможность изготовления и цену.')}</p>
        <button type="button" class="link-line" data-standard>${alternative} ${[measurement(p),option(p)].filter(Boolean).join(' · ')}</button>
      </div>` : range;
    return `${metals ? `<div class="metal-picker">${metals}${swatches}</div>` : ''}
      ${sizeGrid(p) ? sizePicker(p, dimensions.measure) : ''}
      <div class="stock-options">${carats}${measure}</div>${note}
      ${!custom && references ? `<details class="stock-similar"${siblings[0] !== p ? ' open' : ''}><summary>${local('Matching references', 'Артикулы с этим весом')} (${siblings.length})</summary>${references}</details>` : ''}`;
  }


  function bindStock(container, initial, quick = false, parameters = new URLSearchParams()) {
    let dimensions;
    let current = initial;
    const form = container.querySelector('.piece-form');
    const choices = container.querySelector('.stock-choices');
    const gallery = container.querySelector('[data-stock-views]');
    const classic = tennis.classic(initial);
    const caption = container.querySelector('[data-tennis-caption]');
    const remembered = new Map();
    let sourceView = false;
    let expanded = false;
    const priceElement = container.querySelector('.piece-price');
    let visual;
    function drawPhoto() {
      const p = current;
      const display = productText(p);
      const img = container.querySelector('[data-stock-photo]');
      const original = p.sourceImage && sourceView;
      const model = p.sourceImage && !original;
      const modelTitle = classic ? local('3D model', '3D-модель') : local('AI visualisation', 'ИИ-визуализация');
      const kind = model ? modelTitle : local('Supplier photo', 'Фото поставщика');
      img.src = original ? p.sourceImage : visual.image;
      img.alt = [display.name, display.metal, kind].join(' · ');
      img.classList.toggle('stock-large', !!model || !!p.tone);
      img.classList.toggle('stock-source', !model && !p.tone);
      if (caption) {
        const sample = visual.reference;
        const base = isCustom() ? local('Base reference', 'Базовый артикул') : local('Ref.', 'Арт.');
        const identifier = base + ' ' + p.sku;
        const diameter = sample && 'Ø ' + numberText(sample.diameter) + local(' mm', ' мм');
        let headline, detail;
        if (model) {
          headline = isCustom()
            ? local('Sample', 'Образец') + ' ' + diameter + ' · ' + local('Ref. ', 'Арт. ') + sample.sku
            : local('Stone diameter', 'Диаметр камня') + ' ' + diameter;
          detail = local('Design example. Stone size may vary.', 'Пример дизайна. Размер камней может отличаться.');
        } else {
          headline = kind + ' · ' + identifier;
          detail = isCustom() ? local('This photo shows the base piece, before custom changes.',
            'На фото базовое изделие без индивидуальных изменений.') : '';
          if (p.tone) detail += local(' The silver setting has not been verified against the gold model.',
            ' Соответствие закрепки серебряного браслета золотой модели не подтверждено.');
        }
        caption.querySelector('strong').textContent = headline;
        caption.querySelector('span').textContent = detail.trim();
        img.alt += ' · ' + headline;
      }
      if (gallery) {
        gallery.hidden = !p.sourceImage;
        gallery.querySelectorAll('button').forEach(button => {
          const source = button.dataset.stockView === 'source';
          button.setAttribute('aria-pressed', String(source === sourceView));
          if (!source) button.querySelector('span').textContent = modelTitle;
          if (p.sourceImage) button.querySelector('img').src = source ? p.sourceImage : visual.image;
        });
      }
    }
    gallery?.addEventListener('click', event => {
      const button = event.target.closest('button[data-stock-view]');
      if (!button) return;
      sourceView = button.dataset.stockView === 'source';
      drawPhoto();
    });
    const mainButton = form.querySelector('button[type=submit]');
    const checkout = form.querySelector('.checkout-shortcut');
    const advisor = container.querySelector('.ask-advisor');
    const isCustom = () => requestOnly(current) || dimensions.measure !== current.measure || dimensions.ct !== current.ct;
    function selectedProduct() {
      if (!isCustom()) return current;
      return {...current, ...dimensions, usSize: dimensions.measure === current.measure ? current.usSize : null, weight: dimensions.ct + ' ct total',
        price: null, gross: null, diameter: '', quote: true, image: visual.image};
    }
    function show(p, requested = {}) {
      current = p;
      dimensions = {measure: requested.measure ?? p.measure, ct: requested.ct ?? p.ct};
      visual = tennis.view(p, dimensions);
      if (classic && !isCustom()) remembered.set(materialKey(p), p);
      const selected = selectedProduct();
      const display = productText(selected);
      if (!p.sourceImage) sourceView = false;
      drawPhoto();
      container.querySelector('.piece-weight').textContent = classic ? display.metal :
        [display.metal, display.weight, selected.measure !== '?' && measurement(selected), quick && p.sku].filter(Boolean).join(' · ');
      priceElement.textContent = isCustom() ? local('Price on request', 'Цена по запросу') : price(p);
      mainButton.textContent = isCustom() ? local('Request a quote', 'Запросить цену') : t('Add to Bag');
      if (checkout) checkout.hidden = isCustom();
      if (advisor) advisor.hidden = isCustom();
      choices.innerHTML = stockControls(p, dimensions, expanded);
      if (classic) choices.querySelector('.tennis-total').append(priceElement);
      if (!quick) {
        container.querySelector('.piece-specs').innerHTML = stockSpec(selected);
        container.querySelector('.favourite-button').outerHTML = favouriteButton(p);
        const url = quoteURL(p, dimensions);
        if (location.hash !== url) {
          try { history.replaceState(history.state, '', url); } catch { /* The selected SKU remains in the form. */ }
        }
      }
    }
    function setDimensions(next, base = current) {
      const match = o => materialKey(o) === materialKey(base) && o.measure === next.measure && o.ct === next.ct;
      const offer = match(base) ? base : families.get(base.family).find(match);
      show(offer || base, next);
    }
    function chooseLength(measure) {
      if (measure === dimensions.measure) return;
      expanded = false;
      const matches = families.get(current.family).filter(o =>
        materialKey(o) === materialKey(current) && o.measure === measure);
      // A catalogue band follows the new length. An explicitly requested weight stays exact.
      const band = Math.round(dimensions.ct);
      const candidate = dimensions.ct === current.ct && matches.find(o => Math.round(o.ct) === band);
      if (candidate) show(matches.find(o => o.ct === dimensions.ct) || candidate);
      else setDimensions({...dimensions, measure});
    }
    function choose(key, value) {
      const family = families.get(current.family);
      if (value === 'custom') {
        const control = choices.querySelector(`[name="${key}"]`);
        if (control) control.value = control.querySelector('option[selected]').value;
        askDimension(key, key === 'measure' ? dimensions.measure : dimensions.ct, input => {
          if (key === 'measure') setDimensions({...dimensions, measure:input});
          else setDimensions({...dimensions, ct:Number(input)});
        });
        return;
      }
      if (key === 'measure') {
        setDimensions({...dimensions, measure:value});
      } else if (key === 'carats' && value.startsWith('ct-')) {
        setDimensions({...dimensions, ct:Number(value.slice(3))});
      } else if (key === 'metal') {
        const choicesForMetal = family.filter(o => materialKey(o) === value);
        const distance = o => (o.measure === dimensions.measure ? 0 : 100) + Math.abs(o.ct - dimensions.ct);
        choicesForMetal.sort((a,b) => distance(a) - distance(b));
        if (!choicesForMetal.length) return;
        if (classic) {
          expanded = false;
          // A different metal must not substitute a different size or stone weight.
          const prior = remembered.get(value);
          const base = prior && prior.ct === dimensions.ct && prior.measure === dimensions.measure
            ? prior : choicesForMetal[0];
          setDimensions(dimensions, base);
        } else if (isCustom() || keepSize(current, dimensions)) setDimensions(dimensions, choicesForMetal[0]);
        else show(choicesForMetal[0]);
      } else {
        const offer = family.find(o => o.sku === value);
        if (!offer) return;
        if (key === 'carats' && keepSize(current, dimensions)) {
          setDimensions({...dimensions, ct:offer.ct}, offer);
        } else show(offer);
      }
      choices.querySelector(`[name="${key}"]`)?.focus({preventScroll:true});
    }
    function applySize(size) {
      if (classic) chooseLength(size);
      else setDimensions({...dimensions, measure:size});
      choices.querySelector('[data-length][aria-pressed=true]')?.focus({preventScroll:true});
    }
    choices.addEventListener('change', e => choose(e.target.name, e.target.value));
    choices.addEventListener('click', e => {
      if (e.target.closest('[data-standard]')) return show(current);
      const button = e.target.closest('button');
      if (!button) return;
      const { choice, length, weightSku, tennisSku } = button.dataset;
      if (choice && choice !== materialKey(current)) choose('metal', choice);
      else if (button.hasAttribute('data-own-length')) return openAdvisor(selectedProduct(), undefined, true);
      else if (button.classList.contains('size-guide-link')) return openRingGuide(dimensions.measure, applySize);
      else if (length) return applySize(length);
      else if (!classic) return;
      else if (button.hasAttribute('data-own-weight')) return choose('carats', 'custom');
      else if (weightSku || tennisSku) {
        const offer = families.get(current.family).find(o => o.sku === (weightSku || tennisSku));
        setDimensions({measure:dimensions.measure, ct:offer.ct}, offer);
        if (tennisSku) choices.querySelector('.tennis-references').open = true;
      } else if (button.hasAttribute('data-more-weights')) {
        expanded = !expanded;
        show(current, dimensions);
      } else return;
      if (classic) {
        const selector = choice ? '[data-choice][aria-pressed=true]'
          : weightSku ? '[data-weight-sku][aria-pressed=true]' : tennisSku ? `[data-tennis-sku="${tennisSku}"]` : '[data-more-weights]';
        choices.querySelector(selector)?.focus({preventScroll:true});
      }
    });
    advisor?.addEventListener('click', () => openAdvisor(selectedProduct()));
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (isCustom()) {
        openAdvisor(selectedProduct());
        return;
      }
      addToBag(current, 'One size');
      if (quick) container.close();
      openBag(event.submitter?.value === 'checkout');
    });
    let requestedSize = classic && parameters.get('size') === '?' ? '?' :
      hasLength(initial) && numericChoice(parameters.get('size'));
    // Older links used US sizes for rings.
    if (ringCategory(initial) && requestedSize && Number(requestedSize) < 14) {
      requestedSize = usDiameters[requestedSize] || requestedSize;
    }
    setDimensions({measure:requestedSize || initial.measure, ct:Number(numericChoice(parameters.get('ct'))) || initial.ct});
  }


  function diamondControls(product) {
    const options = (values, current) => Object.keys(values).map(value =>
      `<option value="${escapeHTML(value)}"${value === current ? ' selected' : ''}>${escapeHTML(t(value))}</option>`).join('');
    return `<div class="diamond-picker${product.color === 'Colorless' ? '' : ' diamond-shades'}">
      <label class="size-control"><span>${t('Diamond color')}</span>
        <select name="color">${options(colorPrices[product.color], colorOf(product))}</select>
      </label>
      <label class="size-control"><span>${t('Clarity')}</span>
        <select name="clarity">${options(clarityPrices, product.clarity)}</select>
      </label>
    </div>`;
  }

  function metalControl(product) {
    return `<div class="metal-picker">
      <label class="size-control"><span>${t('Choose metal')}</span>
        <select name="metal">${metalOptions.map(metal =>
          `<option value="${metal}" ${metal === product.metal ? 'selected' : ''}>${escapeHTML(t(metal))}</option>`).join('')}
        </select>
      </label>
      <div class="metal-swatches" role="group" aria-label="${t('Choose metal')}">
        ${metalOptions.map(metal => `<button type="button" data-metal="${metal}" style="--metal:${finishes[metal].swatch}"
          title="${escapeHTML(t(metal))}" aria-label="${escapeHTML(t(metal))}" aria-pressed="${metal === product.metal}"></button>`).join('')}
      </div>
    </div>`;
  }

  function bindOptions(container, initial, onChange) {
    const base = productById.get(initial.id);
    const color = container.querySelector('select[name=color]');
    const clarity = container.querySelector('select[name=clarity]');
    let previousMetal = window.VelinMetal.softShadow(base) ? null : base.metal;
    const select = container.querySelector('select[name=metal]');
    const swatches = container.querySelectorAll('button[data-metal]');
    function update() {
      const chosen = configuredPiece(base, select.value, color.value, clarity.value);
      const repaint = previousMetal !== chosen.metal;
      const weight = productText(chosen).weight;
      for (const label of container.querySelectorAll('[data-weight]')) label.textContent = weight;
      if (base.category === 'diamond-studs') {
        const caption = container.querySelector('.gallery-scale');
        if (caption) caption.textContent = weight;
      }
      previousMetal = chosen.metal;
      container.querySelector('[data-diamond-grade]').textContent = grade(chosen);
      for (const button of swatches) button.setAttribute('aria-pressed', String(button.dataset.metal === chosen.metal));
      container.querySelector('.piece-price').textContent = price(chosen, true);
      if (repaint) container.querySelector('.preview-warning').hidden = true;
      onChange(chosen, repaint);
    }
    container.addEventListener('previewerror', () => {
      container.querySelector('.preview-warning').hidden = false;
    });
    for (const button of swatches) button.addEventListener('click', () => {
      if (select.value === button.dataset.metal) return;
      select.value = button.dataset.metal;
      update();
    });
    for (const control of [select, color, clarity]) control.addEventListener('change', update);
    update();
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
    return items.map(product => {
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
            <img class="${product.sourceImage || product.tone ? 'stock-large' : ''}" ${source}="${escapeHTML(product.image)}" alt="${escapeHTML(product.original ? name + ' · ' + metal : alt)}" width="640" height="640" loading="lazy" decoding="async">
            ${group ? '' : `<img class="card-alternate" data-src="${escapeHTML(product.alternate)}" alt="" width="640" height="640" decoding="async">`}
          </div>
          <div class="card-caption">
            <h3 id="piece-name-${cardId}">${escapeHTML(name)}</h3>
            <p class="card-spec" id="piece-spec-${cardId}">${group ? `<span>${escapeHTML(metal)}</span><span>${escapeHTML(label)}</span>${allReferences ? `<span class="card-sku">${local('Ref.', 'Арт.')} ${product.sku}</span>` : ''}` :
              `<span>${escapeHTML(origin)} · ${escapeHTML(grade(product))}</span><span>${escapeHTML(weight)}</span>${product.original ? `<span>${escapeHTML(metal)}</span>` : ''}`}</p>
            <p class="card-price" id="piece-price-${cardId}">${price(product)}</p>
          </div>
        </a>
        ${favouriteButton(product)}
        <button type="button" class="card-add" data-quick-add="${escapeHTML(product.id)}"
            aria-label="${escapeHTML(t('Add to Bag'))} · ${escapeHTML(name)}">${t('Add to Bag')}</button>
        ${shelf === 'catalog' ? `
          <button type="button" class="link-line card-compare" data-compare="${escapeHTML(product.id)}"
            aria-label="${escapeHTML(t('Compare {name}', { name }))}" aria-pressed="false">${t('Compare')}</button>` : ''}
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

  const catalogueIntroductions = {
    all: 'Explore the collection by silhouette, from a solitaire on a fine chain to a line of diamonds at the wrist. Compare the cuts side by side, then open a piece to see its setting and how it looks when worn.',
    arrivals: 'A marquise solitaire, a rivière of round diamonds and fine gold hoops with pavé at the front. Look for the different ways the new pieces hold and reflect the light.',
    colored: 'Cognac, fancy yellow and pink diamonds each read differently against their setting. Look at where the colour is strongest across the face of the stone and how the surrounding metal frames it.',
    natural: 'Explore natural diamonds across the collection. Open a piece to compare its outline, carat weight and setting in the studio and worn views.',
    lab: 'Explore lab-grown diamonds in settings from fine chains to platinum solitaires. Use the cut and metal filters to bring similar pieces together for comparison.'
  };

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

  function renderCatalog(outlet, initialParameters, { stagger = false } = {}) {
    const parameters = new URLSearchParams(initialParameters);
    const stockOnly = parameters.get('stock') === '1';
    const allReferences = stockOnly && parameters.get('view') === 'items';
    const inferredMetal = searchMetal(parameters.get('q'));
    if (inferredMetal && !parameters.has('metal')) parameters.set('metal', inferredMetal);
    outlet.innerHTML = `
      <section class="shop-page catalog">
        <nav class="crumbs" aria-label="${t('Breadcrumb')}"><a href="#/">${t('Home')}</a><span aria-hidden="true">/</span><span aria-current="page">${t('Jewellery')}</span></nav>
        <div class="catalog-intro">
          <h1 tabindex="-1"></h1>
          <p></p>
          <p class="catalog-brief" hidden>${t('Compare cuts and see each piece worn.')}</p>
          ${demoNotice()}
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
        <button type="button" class="filter-toggle" aria-expanded="false" aria-controls="catalog-filters">
          <span>${t('Filters')}</span><span class="filter-toggle-count" hidden></span>
          <span class="filter-toggle-icon" aria-hidden="true"></span>
        </button>
        <form id="catalog-filters" class="catalog-filters" aria-label="${t('Filter jewellery')}">
          ${filterFields.map(field => `
            <label>
              <span>${t(field.label)}</span>
              <select name="${field.key}">
                <option value="">${t('All')}</option>
                ${field.values.map(({ value, label }) => `<option value="${escapeHTML(value)}">${escapeHTML(t(label))}</option>`).join('')}
              </select>
            </label>`).join('')}
        </form>
        <div class="collection-filters"></div>
        <div class="catalog-results-bar">
          <p class="results-count" role="status"></p>
          <button type="button" class="link-line filter-reset">${t('Reset filters')}</button>
        </div>
        <div class="comparison-bar" hidden>
          <div class="comparison-picked">
            <p data-compare-status role="status"></p>
            <div class="comparison-names"></div>
          </div>
          <button type="button" class="solid-button" data-compare-open disabled>${t('Compare pieces')}</button>
        </div>
        <div class="product-grid catalog-grid"></div>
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
        const total = products.filter(p => p.itemType === key).length;
        listed.append(new Option(typeName(key) + ' (' + total + ')', 'type-' + key));
      }
      const collectionsGroup = document.createElement('optgroup');
      collectionsGroup.label = local('Collection', 'Коллекция');
      collectionsGroup.append(...[...types.options].slice(1));
      types.append(listed, collectionsGroup);
      filters.classList.add('stock-filters');
      filters.elements.namedItem('color').parentElement.hidden = true;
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
    const filterToggle = section.querySelector('.filter-toggle');
    const filterCount = filterToggle.querySelector('.filter-toggle-count');
    filterToggle.addEventListener('click', () => {
      filterToggle.setAttribute('aria-expanded', String(filterToggle.getAttribute('aria-expanded') === 'false'));
    });
    const title = section.querySelector('h1');
    const intro = section.querySelector('.catalog-intro p');
    const count = section.querySelector('.results-count');
    const grid = section.querySelector('.catalog-grid');
    const empty = section.querySelector('.catalog-empty');
    const reset = section.querySelector('.filter-reset');
    const collections = section.querySelector('.collection-filters');
    const campaignFilters = { colored: 'Colored Diamonds', new: 'New Arrivals' };
    collections.addEventListener('click', event => {
      const button = event.target.closest('[data-collection-filter]');
      if (!button) return;
      parameters.delete(button.dataset.collectionFilter);
      refresh(true);
      title.focus({ preventScroll: true });
    });
    let resultsFade;
    let entrance;
    let lastMetal;
    let cardByProduct;
    const comparisonBar = section.querySelector('.comparison-bar');
    const compareStatus = comparisonBar.querySelector('[data-compare-status]');
    const compareNames = comparisonBar.querySelector('.comparison-names');
    const compareOpen = comparisonBar.querySelector('[data-compare-open]');

    function syncComparison() {
      const full = comparison.size === 2;
      for (const card of grid.querySelectorAll('[data-compare]')) {
        const selected = comparison.has(card.dataset.compare);
        card.disabled = full && !selected;
        card.setAttribute('aria-pressed', String(selected));
        card.textContent = t(selected ? 'Selected for comparison' : 'Compare');
      }
      comparisonBar.hidden = !comparison.size;
      compareOpen.disabled = !full;
      compareStatus.textContent = t(full ? 'Two pieces selected' : 'Choose one more piece to compare');
      compareNames.innerHTML = [...comparison].map(id => {
        const { name } = productText(productById.get(id));
        return `<button type="button" class="comparison-chip" data-compare-remove="${escapeHTML(id)}"
          aria-label="${escapeHTML(t('Remove {name}', { name }))}">${escapeHTML(name)} <span aria-hidden="true">×</span></button>`;
      }).join('');
    }

    grid.addEventListener('click', event => {
      const button = event.target.closest('[data-compare]');
      if (!button) return;
      const id = button.dataset.compare;
      if (!comparison.delete(id) && comparison.size < 2) comparison.add(id);
      syncComparison();
    });
    compareNames.addEventListener('click', event => {
      const button = event.target.closest('[data-compare-remove]');
      if (!button) return;
      const id = button.dataset.compareRemove;
      comparison.delete(id);
      syncComparison();
      (grid.querySelector(`[data-compare="${CSS.escape(id)}"]`) ??
        compareNames.querySelector('button') ?? title).focus({ preventScroll: true });
    });
    compareOpen.addEventListener('click', () => showComparison([...comparison].map(id => preferredVariant(productById.get(id), parameters.get('metal')))));

    function refresh(updateURL) {
      if (updateURL) entrance?.stop();
      const offers = filterProducts(parameters);
      const models = onePerModel(offers);
      const items = allReferences ? offers.slice().sort((a,b) => a.position - b.position) : models;
      const skuCount = offers.filter(o => o.family).length;
      mode.hidden = !stockOnly && !skuCount;
      const viewParams = new URLSearchParams(parameters);
      viewParams.set('stock','1');
      viewParams.delete('view');
      modelLink.href = '#/shop?' + viewParams;
      viewParams.set('view','items');
      itemLink.href = '#/shop?' + viewParams;
      modelLink.textContent = local('Models', 'Модели') + ' (' + models.length + ')';
      itemLink.textContent = local('References', 'Артикулы') + ' (' + skuCount + ')';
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
      const campaigns = Object.keys(campaignFilters).filter(key => parameters.get(key) === '1');
      collections.innerHTML = campaigns.map(key => {
        const name = t(campaignFilters[key]);
        return `<button type="button" class="collection-filter" data-collection-filter="${key}"
          aria-label="${escapeHTML(t('Remove {name}', { name }))}">${escapeHTML(name)} ×</button>`;
      }).join('');
      const activeFilters = campaigns.length + filterFields.filter(({ key }) => parameters.get(key)).length;
      filterCount.textContent = String(activeFilters);
      filterCount.hidden = !activeFilters;
      const type = parameters.get('category')?.replace(/^type-/, '');
      const typeTitle = stockOnly && Object.hasOwn(itemTypes, type) ? typeName(type) : '';
      title.textContent = typeTitle && !query ? typeTitle : query ? t('Results for “{query}”', { query }) : t(newArrivals ? 'New Arrivals' : category?.label ?? collectionTitle);
      const overview = newArrivals ? catalogueIntroductions.arrivals : colored ? catalogueIntroductions.colored :
        origin === 'Natural Diamond' ? catalogueIntroductions.natural : origin === 'Lab-Grown Diamond' ? catalogueIntroductions.lab : catalogueIntroductions.all;
      intro.textContent = query ? '' : stockOnly || (!newArrivals && !colored && !origin && items.some(p => p.family))
        ? local('Choose a metal, size and carat weight on the piece page to see the matching price.',
          'Выберите металл, размер и вес камней в карточке украшения, чтобы увидеть цену варианта.')
        : t(category?.description ?? overview);
      if (stockOnly && !query) {
        intro.textContent = allReferences
          ? local('Each card shows one reference with its weight, size and price.', 'У каждого артикула своя карточка с весом, размером и ценой.')
          : local('Open a model to choose metal, weight and size, or browse individual references.', 'Выберите металл, вес и размер в карточке модели или откройте все артикулы.');
      }
      intro.hidden = !intro.textContent;
      section.querySelector('.catalog-brief').hidden = !!query || !!category || items.some(p => p.family) || overview !== catalogueIntroductions.all;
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
      syncComparison();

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
      if (name === 'category') {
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
        if (key !== 'stock' && key !== 'view' && (clearSearch || key !== 'q')) parameters.delete(key);
      }
      refresh(true);
      if (filterToggle.getClientRects().length && filterToggle.getAttribute('aria-expanded') === 'false') {
        filterToggle.focus();
      } else {
        filters.elements.namedItem('category').focus();
      }
    }

    reset.addEventListener('click', () => resetFilters(filterCount.hidden));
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
    } else if (product.category === 'diamond-studs') {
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

  function purchaseInfo() {
    return `<div class="purchase-info">
      <details class="piece-info" data-section="delivery">
        <summary>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5h12v13H9m-4 0H2V5m12 4h4l4 5v4h-2m-4 0h-2M7 16a2 2 0 1 0 0 4 2 2 0 1 0 0-4m11 0a2 2 0 1 0 0 4 2 2 0 1 0 0-4"/></svg>
          ${t('Worldwide delivery')}
        </summary>
        <p>${t('Delivery takes up to two weeks and is free on orders of €2,000 or more. Express delivery is also available.')}</p>
      </details>
      <dl class="piece-info warranty">
        <dt>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 3.5 5v6c0 5 4 9 8.5 11 4.5-2 8.5-6 8.5-11V5L12 2ZM8 12l2.5 2.5L16 9"/></svg>
          ${t('Warranty')}
        </dt>
        <dd>${t('1 year')}</dd>
      </dl>
    </div>`;
  }

  function renderProduct(outlet, id, parameters = new URLSearchParams()) {
    const product = products.find(item => item.id === id);
    if (!product) {
      outlet.innerHTML = `<section class="shop-page catalog-empty"><h1 tabindex="-1">${t('Piece unavailable')}</h1><p>${t('Browse the current collection.')}</p><a class="solid-button" href="#/shop">${t('All Jewellery')}</a></section>`;
      return;
    }

    const category = categories.find(item => item.id === product.category);
    let selected = configuredPiece(product, parameters.get('metal') || preferred.get(id), parameters.get('color'), parameters.get('clarity'));
    const display = productText(product);
    const length = lengthRange(product);
    const scale = product.family ? '' : length ? `${t('Length')} · ${length}` : product.category === 'diamond-studs' ? display.weight : '';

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
            ${product.family ? `<div class="gallery-controls stock-views" data-stock-views hidden role="group" aria-label="${t('Product views')}">
              <button type="button" data-stock-view="model"><img alt=""><span>${local('AI visualisation', 'ИИ-визуализация')}</span></button>
              <button type="button" data-stock-view="source"><img alt=""><span>${local('Supplier photo', 'Фото поставщика')}</span></button>
            </div>` : `<div class="gallery-controls" role="group" aria-label="${t('Product views')}">
              <button type="button" data-view="studio" aria-pressed="true"><img src="${escapeHTML(product.image)}" alt=""><span>${t('Studio')}</span></button>
              <button type="button" data-view="on-body" aria-pressed="false"><img src="${escapeHTML(product.alternate)}" alt=""><span>${t('On body')}</span></button>
            </div>`}
            ${scale ? `<p class="gallery-scale">${escapeHTML(scale)}</p>` : ''}
          </div>
          <div class="piece-content">
            <div class="piece-summary">
              <h1 tabindex="-1">${escapeHTML(display.name)}</h1>
              <p class="piece-weight"><span data-weight>${escapeHTML(productText(selected).weight)}</span> · <span data-diamond-grade>${escapeHTML(grade(selected))}</span></p>
              <p class="piece-price" aria-live="polite">${price(selected, true)}</p>
            </div>
            <div class="piece-details">
              ${product.family ? '<dl class="piece-specs"></dl>' : `<p class="piece-origin">${escapeHTML(display.origin)}</p>
              <p class="piece-description">${escapeHTML(display.description)}</p>
              <dl class="piece-specs">
                <div><dt>${t('Cut')}</dt><dd>${escapeHTML(display.cut)}</dd></div>
              </dl>
              ${diamondReports(product, display)}`}
              <form class="piece-form">
                ${product.family ? '<div class="stock-choices"></div>' : diamondControls(selected) + metalControl(selected) + sizeControl(product, parameters.get('size'))}
                <button class="solid-button" type="submit" value="bag">${t('Add to Bag')}</button>
                <button class="solid-button checkout-shortcut" type="submit" value="checkout">${t('Add & Check Out')}</button>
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

    if (product.family) return bindStock(outlet, product, false, parameters);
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
    outlet.querySelector('.ask-advisor').addEventListener('click', () => {
      openAdvisor(selected, form.elements.namedItem('size')?.value);
    });
    function updateURL() {
      const size = sizeGrid(selected) && form.elements.namedItem('size').value;
      const base = pieceURL(selected);
      const url = size ? base + (base.includes('?') ? '&' : '?') + 'size=' + size : base;
      if (location.hash !== url) {
        try { history.replaceState(history.state, '', url); } catch { /* Selection stays in the form. */ }
      }
    }
    form.addEventListener('change', event => {
      if (event.target.name === 'size') updateURL();
    });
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
      addToBag(selected, size);
      openBag(event.submitter?.value === 'checkout');
    });
  }

  // Keep the draft in this tab only, including across language switches.
  const briefDraft = new Map();
  function renderBespoke(outlet) {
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
    outlet.innerHTML = `<section class="bespoke-intro">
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

  function openAdvisor(product, size, customSize = false) {
    const display = productText(product);
    const base = productById.get(product.id);
    const ring = ringCategory(product);
    const target = customSize && product.family ? quoteURL(base, { ct: product.ct }) : product.quote ? quoteURL(base, product) : pieceURL(product);
    const link = new URL(target, location.protocol === 'file:' ? 'https://ilya2772.github.io/velin-site/' : location.origin + location.pathname).href;
    const specs = [display.weight, grade(product), display.metal, !customSize && measurement(product)].filter(Boolean);
    if (size) specs.push(sizeGrid(product) ? measurement({...product, measure:size}) : `${t(product.sizeLabel)} ${formatSize(size)}`);
    const greeting = customSize && ring ? local('Hello! I would like to order this ring in a custom size.', 'Здравствуйте! Хочу заказать это кольцо по индивидуальным меркам.') :
      customSize ? local('Hello! I would like to order this bracelet in a custom length.', 'Здравствуйте! Хочу заказать этот браслет по индивидуальным меркам.') :
      product.quote ? local('Hello! Could you confirm the price for a custom order?', 'Здравствуйте! Подскажите, пожалуйста, стоимость изготовления по моим параметрам.') : t('Hello! I have a question about this piece.');
    const draft = [greeting, display.name, specs.join(' · '), link, ''].join('\n');
    const title = customSize && ring ? local('Custom ring size', 'Свой размер кольца') :
      customSize ? local('Custom bracelet length', 'Своя длина браслета') : t('Ask an advisor');
    const prompt = ring ? local('Preferred inner diameter in mm', 'Желаемый внутренний диаметр в мм')
      : local('Preferred length in cm', 'Желаемая длина в см');
    const example = ring ? local('For example, 20.5 mm', 'Например, 20,5 мм') : local('For example, 21 cm', 'Например, 21 см');
    const dialog = openDialog('advisor', 'advisor-dialog', title, `
      <div class="quick-piece">
        <img src="${escapeHTML(product.image)}" alt="" width="96" height="96">
        <div><p>${escapeHTML(display.name)}</p><p>${escapeHTML(specs.join(' · '))}</p></div>
      </div>
      <div class="enquiry-form">
        <label>${customSize ? prompt : t('Your question')}
          <textarea rows="4" maxlength="600" placeholder="${customSize ? example : t('Is this piece in stock?')}"></textarea>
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
    return `<div class="size-control">
      <label for="piece-size">${t(product.sizeLabel)}</label>
      <select id="piece-size" name="size" required>
        <option value="" selected disabled>${t(product.sizePrompt)}</option>
        ${product.sizes.map(size => {
        const metric = product.sizeLabel === 'Length' ? ` · ${millimeters(size)} ${t('mm')}` : '';
        return `<option value="${escapeHTML(size)}">${escapeHTML(formatSize(size) + metric)}</option>`;
      }).join('')}
      </select>
    </div>`;
  }

  function bindSizePicker(form, current) {
    form.querySelector('[data-own-length]')?.addEventListener('click', () => openAdvisor(current(), undefined, true));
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
      card.querySelector('.card-price').textContent = price(product);
      const spec = card.querySelector('.card-spec');
      spec.children[2]?.remove();
      if (product.original) spec.appendChild(document.createElement('span')).textContent = metal;
      const image = card.querySelector('.card-image img');
      image.alt = product.original ? name + ' · ' + metal : alt;
      showMetal(image, product, false, 420);
      const alternate = card.querySelector('.card-alternate');
      if (alternate.hasAttribute('src')) showMetal(alternate, product, true, 420);
    }
  }

  function quickAdd(product) {
    if (!product) return;
    let selected = product;
    const { name, image } = productText(product);
    const dialog = openDialog('quick-add', 'quick-add-dialog', t(product.family ? 'Add to Bag' : product.sizePrompt || 'Choose metal'), `
      <div class="quick-piece">
        <img data-stock-photo src="${escapeHTML(image)}" alt="" width="96" height="96">
        <div><p>${escapeHTML(name)}</p><p class="piece-weight">${escapeHTML(productText(product).weight)}</p>${product.family ? '' : `<p data-diamond-grade>${escapeHTML(grade(product))}</p>`}
          <p class="piece-price" aria-live="polite">${price(product, true)}</p></div>
      </div>
      ${tennis.classic(product) ? '<div data-tennis-caption class="tennis-caption"><strong></strong><span></span></div>' : ''}
      <form class="piece-form">
        ${product.family ? '<div class="stock-choices"></div>' : diamondControls(product) + metalControl(product) + sizeControl(product)}
        <button class="solid-button" type="submit">${t('Add to Bag')}</button>
        ${product.family ? '' : materialNote(product)}
      </form>`);
    const form = dialog.querySelector('form');
    if (product.family) return bindStock(dialog, product, true);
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
      addToBag(selected, size);
      dialog.close();
      openBag();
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

  function showComparison(items) {
    const pieces = items.map(product => ({ product, display: productText(product) }));
    const rows = [
      ['Price', ({ product }) => price(product, true)],
      ['Cut', ({ display }) => display.cut],
      ['Diamond Origin', ({ display }) => display.origin],
      ['Carat weight', ({ display }) => display.weight],
      ['Color & clarity', ({ product }) => product.family ? '—' : grade(product)],
      ['Metal', ({ display }) => display.metal],
      ['Size', ({ product }) => measurement(product) || lengthRange(product) || (product.sizes.length
        ? `${t(product.sizeLabel)} ${formatSize(product.sizes[0])}–${formatSize(product.sizes.at(-1))}`
        : t('One size'))]
    ];
    const dialog = openDialog('piece-comparison', 'comparison-dialog', t('Compare pieces'), `
      <table class="comparison-table">
        <thead><tr><td></td>${pieces.map(({ product, display }) => `
          <th scope="col"><a href="${pieceURL(product)}">
            <img src="${escapeHTML(product.image)}" alt="" width="128" height="128" decoding="async">
            ${escapeHTML(display.name)}
          </a></th>`).join('')}</tr></thead>
        <tbody>${rows.map(([label, value]) => `<tr><th scope="row">${t(label)}</th>
          ${pieces.map(piece => `<td>${escapeHTML(value(piece) || '—')}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
      ${items.some(p => !p.family) ? demoNotice() : ''}
    `);
    previewList(dialog, items, 'thead img');
    dialog.addEventListener('click', event => { if (event.target.closest('a')) dialog.close(); });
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
          <img src="${escapeHTML(product.image)}" alt="" width="64" height="64" decoding="async">
          <span class="search-piece-details">
            <strong>${escapeHTML(name)}</strong>
            <span class="search-piece-spec">${escapeHTML(weight)} · ${escapeHTML(grade(product))} · ${escapeHTML(metal)}</span>
            <span>${escapeHTML(price(product, true))}</span>
          </span>
        </a></li>`;
      }).join('')
        : categories.map(category => `<li><a href="${categoryURL(category.id)}${product.family ? '&stock=1' : ''}">${escapeHTML(t(category.label))}</a></li>`).join('');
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
    return product.sizes.length ? product.sizes.includes(size) : size === 'One size';
  }

  // Keep previously saved US and inch selections in their original units.
  function legacySize(product, size) {
    if (product.family || typeof size !== 'string') return false;
    return ringCategory(product) ? Object.hasOwn(usDiameters, size)
      : braceletCategory(product) && ['6 in', '6.5 in', '7 in', '7.5 in', '8 in'].includes(size);
  }

  function bagSize(product, size) {
    if (product.family) return product.measure === '?' ? '' : measurement(product);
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
          return { id: line.id, size: line.size, quantity: line.quantity, metal: piece.metal, color: colorOf(piece), clarity: piece.clarity };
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
    if (!validSize(product, size) || !metalOptions.includes(product.metal)) return;
    const color = colorOf(product);
    const existing = bag.find(item => item.id === product.id && item.size === size && item.metal === product.metal &&
      item.color === color && item.clarity === product.clarity);
    if (existing) existing.quantity += 1;
    else bag.push({ id: product.id, metal: product.metal, color, clarity: product.clarity, size, quantity: 1 });
    saveBag();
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

  function deliveryForm() {
    const autocomplete = {
      recipient: 'name', email: 'email', phone: 'tel', country: 'country-name',
      city: 'address-level2', street: 'street-address', region: 'address-level1', postal: 'postal-code'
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
        ${field('country', 'Country or region')}
        ${field('city', 'City')}
        ${field('street', 'Street, house and apartment')}
        ${field('region', 'State or province (optional)', 'text', true)}
        ${field('postal', 'Postal code (if applicable)', 'text', true)}
      </fieldset>
      <fieldset><legend>${t('Delivery method')}</legend>
        <label class="shipping-option"><input type="radio" name="delivery" value="standard" checked>
          <span>${t('Standard delivery')}<small>${t('Worldwide within two weeks. Free on orders of €2,000 or more.')}</small></span></label>
        <label class="shipping-option"><input type="radio" name="delivery" value="express">
          <span>${t('Express delivery')}<small>${t('Timing and cost by arrangement.')}</small></span></label>
      </fieldset>
      <button class="solid-button" type="submit">${t('Review order')}</button>
      <button class="link-line bag-back" type="button" data-action="back">${t('Back to Bag')}</button>
    </form>`;
  }

  function openBag(startAtCheckout = false) {
    const dialog = openDialog('shopping-bag', 'bag-dialog', t('Shopping Bag'), '<div class="bag-contents"></div>');
    const contents = dialog.querySelector('.bag-contents');
    const heading = dialog.querySelector('h2');
    heading.tabIndex = -1;
    let address = {};
    let receipt;
    let orderItems;
    let orderNumber;
    let step = startAtCheckout && bag.length ? 'checkout' : 'bag';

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

      if (step === 'checkout') {
        contents.innerHTML = deliveryForm();
        const form = contents.querySelector('form');
        for (const [key, value] of Object.entries(address)) form.elements.namedItem(key).value = value;
        form.querySelector('[data-example]').addEventListener('click', () => {
          const example = { recipient: t('Test Customer'), email: 'demo@example.com', phone: '+420 000 000 000',
            country: t('Czechia'), city: t('Prague'), street: 'Example 1', postal: '110 00', region: '' };
          for (const [key, value] of Object.entries(example)) {
            const field = form.elements.namedItem(key);
            field.value = value;
            field.setCustomValidity('');
          }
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
          step = 'review';
          render();
          heading.focus();
        });
        return;
      }
      const checkout = step === 'review';
      const pieces = bag.map(item => configuredPiece(productById.get(item.id), item.metal, item.color, item.clarity));
      if (checkout && notifications) orderItems = pieces.map((piece, index) => {
        const item = bag[index];
        return { id: piece.id, name: piece.name, origin: piece.origin || "—", weight: piece.weight, currency: piece.currency || "USD",
          metal: piece.family ? productText(piece).metal : piece.metal, grade: grade(piece), size: bagSize(piece, item.size),
          quantity: item.quantity, price: piece.price };
      });
      const totals = new Map();
      pieces.forEach(({price, currency = 'USD'}, index) => {
        totals.set(currency, (totals.get(currency) || 0) + price * bag[index].quantity);
      });
      const subtotal = [...totals].map(([unit, amount]) => formatMoney(amount, true, unit)).join(' + ');
      contents.innerHTML = `
        <ul class="bag-list">${bag.map((item, index) => {
          const product = pieces[index];
          const { name, metal } = productText(product);
          const size = bagSize(product, item.size);
          return `<li class="bag-item">
            <img class="bag-thumbnail" src="${escapeHTML(product.image)}" alt="" width="60" height="60">
            <div class="bag-item-info">
              ${checkout ? `<span>${escapeHTML(name)}</span>` : `<a href="${pieceURL(product)}">${escapeHTML(name)}</a>`}
              <p>${escapeHTML(productText(product).weight)}</p>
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
          <p>${[address.street, address.city, address.region, address.postal, address.country].filter(Boolean).map(escapeHTML).join(', ')}</p>
          <p>${t(address.delivery === 'express' ? 'Express delivery' : 'Standard delivery')}</p>
          <button type="button" class="link-line" data-action="checkout">${t('Edit details')}</button>
        </section>` : ''}
        <div class="bag-footer">
          ${pieces.some(p => !p.family) ? demoNotice() : ''}
          <div class="bag-subtotal" aria-live="polite">
            <span>${t(checkout ? 'Items subtotal' : 'Subtotal')}</span><strong>${subtotal}</strong>
          </div>
          ${checkout ? `<p class="prototype-note">${t('Delivery is not included in this amount.')}</p>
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
            contents.querySelector('.bag-subtotal').innerText,
            t(address.delivery === 'express' ? 'Express delivery' : 'Standard delivery'),
            t('Delivery is not included in this amount.')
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
    if (startAtCheckout) heading.focus();
  }

  document.querySelector('#main-content').addEventListener('click', event => {
    const heartButton = event.target.closest('[data-favourite]');
    if (heartButton) return toggleFavourite(heartButton);
    const button = event.target.closest('[data-quick-add]');
    if (button) quickAdd(variant(productById.get(button.dataset.quickAdd), button.closest('[data-piece]').dataset.finish));
  });

  window.VelinShop = { renderBespoke, heart, renderFavourites, syncFavourites, renderCatalog, renderProduct, openSearch, openBag, renderCards, prepareCardImages, syncBag };
})();
