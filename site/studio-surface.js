// Expose the common CSS surface through the flat parts of studio photos.
// Keep the original sources intact for zoom, metal previews and stone sizing.
(() => {
  'use strict';
  const selector = '.card-image > img:first-child, .piece-photo[data-gallery-view="studio"], .quick-photo img, .piece-sample img, .tennis-sample img, .studio-thumb img';
  // Category covers and editorial spreads can reuse catalogue photos outside
  // the shop. Identify those assets independently of the page's markup.
  const { products, categories } = window.VelinData;
  const studioFiles = new Set([...products, ...categories].map(item => item.image));
  const cache = new Map();
  const scratch = document.createElement('canvas');
  const ctx = scratch.getContext('2d', {willReadFrequently:true});
  const clamp = x => Math.max(0, Math.min(1, x));

  function mask(source, side) {
    const width = source.naturalWidth || source.width;
    const height = source.naturalHeight || source.height;
    const scale = side / Math.max(width, height);
    const w = scratch.width = Math.round(width * scale);
    const h = scratch.height = Math.round(height * scale);
    ctx.drawImage(source, 0, 0, w, h);
    const frame = ctx.getImageData(0, 0, w, h);
    const pixels = frame.data;
    // Median of four corner patches rejects stray chain links and compression noise.
    const corners = [[], [], []];
    const pad = Math.ceil(Math.min(w,h) * .05);
    for (let y = 0; y < pad; y++) for (let x = 0; x < pad; x++) {
      for (const row of [y,h-1-y]) for (const col of [x,w-1-x]) {
        const i = 4 * (row*w + col);
        for (let c = 0; c < 3; c++) corners[c].push(pixels[i+c]);
      }
    }
    const [r,g,b] = corners.map(a => a.sort((a,b) => a-b)[a.length >> 1]);
    if (g < 190 || Math.abs(r-b) > 40) return '';
    // A small local range distinguishes facets, chain links and polished edges
    // from broad light gradients. Keep shadow density as it falls away.
    const neutral = g > 242 && Math.abs(r-b) < 5;
    // Two cropped hoop photos have a compressed white border outside the jewellery.
    const framed = /\/silver-(2085|2068)\.webp(?:\?|$)/.test(source.currentSrc);
    const stride = 4*w;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      if (framed && Math.min(x, y, w-1-x, h-1-y) < 0.03 * Math.min(w,h)) {
        pixels[i+3] = 0;
        continue;
      }
      const dr = pixels[i]-r, dg = pixels[i+1]-g, db = pixels[i+2]-b;
      const chroma = Math.max(Math.abs(dr-dg), Math.abs(db-dg));
      let detail = 0;
      if (x && y && x<w-1 && y<h-1) {
        const v = pixels[i+1];
        detail = Math.max(Math.abs(v-pixels[i-3]), Math.abs(v-pixels[i+5]),
          Math.abs(v-pixels[i+1-stride]), Math.abs(v-pixels[i+1+stride]));
      }
      // Near-white studio backgrounds otherwise leave a bright rim on silver.
      const edge = neutral ? clamp((Math.abs(dg)+chroma-5)/8) : 1;
      pixels[i+3] = 255 * Math.max(clamp((chroma-(neutral ? 9 : 5))/10), edge * clamp((detail-3)/12),
        clamp((-dg-(neutral ? 9 : 4))/22), clamp((dg-12)/9));
    }
    // Only the alpha channel is needed for CSS masking.
    for (let i=0; i<pixels.length; i+=4) pixels[i]=pixels[i+1]=pixels[i+2]=0;
    ctx.putImageData(frame, 0, 0);
    return 'url("' + scratch.toDataURL() + '")';
  }

  function apply(source) {
    const photo = source.tagName === 'IMG';
    const side = source.closest('.piece-stage, .story-photo-frame') ? 768 : source.closest('.card-image,.tennis-sample,.collection-image') ? 384 : 144;
    const url = photo ? source.currentSrc : '';
    const key = url && !url.startsWith('data:') ? side + ':' + url : '';
    try {
      let value = key && cache.get(key);
      if (!value) {
        value = mask(source, side);
        if (key && value) {
          if (cache.size >= 48) cache.delete(cache.keys().next().value);
          cache.set(key,value);
        }
      }
      source.style.maskImage = value;
    } catch {
      // A file preview or cross-origin source can disallow canvas reads.
      source.style.maskImage = '';
    }
  }
  // WebKit can finish cached images while the catalogue is still detached.
  // Such load events never reach the document.
  const rendered = new WeakMap();
  function ready(img) {
    if (!img.isConnected || !img.naturalWidth) return;
    if (!img.matches(selector)) {
      const file = img.getAttribute('src')?.split('?')[0];
      const studio = studioFiles.has(file);
      if (!studio && !img.classList.contains('studio-reuse')) return;
      img.classList.toggle('studio-reuse', studio);
      if (!studio) {
        img.style.maskImage = '';
        rendered.delete(img);
        return;
      }
    }
    if (img.style.maskImage && rendered.get(img) === img.currentSrc) return;
    const url = img.currentSrc;
    // Prefer the shipped masks for studio images. A canvas read can return altered
    // pixels under privacy protection, even when it doesn't throw.
    if (img.matches(selector)) {
      // File previews cannot use external CSS masks in some browsers.
      if (location.protocol === 'file:') {
        img.style.maskImage = 'none';
        return;
      }
      img.style.maskImage = '';
      if (getComputedStyle(img).maskImage !== 'none') return;
    }
    apply(img);
    rendered.set(img, url);
    // In WebKit a loaded, asynchronously decoded image may still draw blank.
    if (!img.style.maskImage) img.decode().then(() => {
      if (img.isConnected && img.currentSrc === url && !img.style.maskImage) apply(img);
    }).catch(() => {});

  }
  new MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) {
      if (!(node instanceof Element)) continue;
      const photos = node instanceof HTMLImageElement ? [node] : node.querySelectorAll('img');
      for (const img of photos) if (img.complete) ready(img);
    }
  }).observe(document.body, {childList:true, subtree:true});
  document.addEventListener('load', event => {
    const img = event.target;
    if (img instanceof HTMLImageElement) ready(img);
  }, true);
  window.VelinStudio = { apply };
})();
