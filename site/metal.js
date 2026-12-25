(() => {
  'use strict';

  // Price differences are sample USD setting costs, independent of the stone price.
  // Channels are midtone offsets for the interactive preview in reflected light.
  const finishes = {
    '18k Yellow Gold': { cost: 550,  tone: [49, 5, -70], swatch: '#d9ac51' },
    '18k White Gold':  { cost: 650,  tone: [13, 9, 3], swatch: '#e1dcd4' },
    '18k Rose Gold':   { cost: 600,  tone: [48, -9, -34], swatch: '#cf9175' },
    '14k Yellow Gold': { cost: 550,  tone: [49, 5, -70], swatch: '#d9ac51' },
    '14k White Gold':  { cost: 650,  tone: [13, 9, 3], swatch: '#e1dcd4' },
    '14k Rose Gold':   { cost: 600,  tone: [48, -9, -34], swatch: '#cf9175' },
    'Platinum':        { cost: 1050, tone: [-14, -11, -7], swatch: '#909496' },
    'Silver':          { cost: 0,    tone: [12, 19, 28], swatch: '#c4ccd5' },
  };
  const options = Object.keys(finishes);
  const factors = { 'diamond-studs': .5, 'hoops-drops': .8, 'tennis-bracelets': 2.4, bracelets: 1.6 };

  function settingCost(product, metal) {
    return Math.round(finishes[metal].cost * (factors[product.category] ?? 1));
  }

  function variant(product, choice) {
    const base = product.original ?? product;
    if (!options.includes(choice) || choice === base.metal) return base;
    const adjustment = settingCost(base, choice) - settingCost(base, base.metal);
    return { ...base, original: base, metal: choice, price: base.price + adjustment };
  }

  // Brush guides in 200-unit photo coordinates, separately for studio and worn views.
  // They constrain the pixel selection to the setting and leave large stone faces clear.
  const dots = (xs, ys, width) => [width, xs.flatMap(x => ys.map(y => `M${x} ${y}h.1`)).join(' ')];
  const tennis = [[8,'M16 99C16 65 184 65 184 99'],[3.4,'M16 99C16 146 184 146 184 99M17 99C17 127 183 127 183 99'],[13,'M96 80h14']];
  const stud = [dots([86,99],[130,145],3.7)];
  const guides = {
    'cognac-oval': [
      [[11,'M43 96C14 100 19 127 72 129M158 96C186 101 179 126 129 129'],[5,'M46 96L69 89M45 101L69 103M131 89L156 96M132 103L156 101'],dots([76,125],[60,125],9)],
      [[4,'M56 96L68 96M97 101L105 102'],dots([71,94],[83,111],2.7)]
    ],
    'yellow-cushion': [
      [[10,'M60 94C9 96 10 133 100 133S191 95 139 94'],dots([68,130],[59,123],8)],
      [[4.5,'M60 105L72 105M104 108L109 109'],dots([76,100],[89,117],3)]
    ],
    'emerald-solitaire': [
      [[11,'M72 94C12 97 12 124 72 128M132 94C187 97 185 122 131 128'],dots([76,128],[52,131],9)],
      [[5,'M58 103L72 104M99 106L106 107'],dots([74,97],[86,118],3.5)]
    ],
    'pink-radiant': [
      [[10,'M63 94C16 97 12 123 64 129M134 94C184 96 188 123 134 129'],dots([72,126],[50,135],9)],
      [[4.5,'M59 100L73 100M103 104L108 105'],dots([78,100],[81,118],3)]
    ],
    'marquise-diamond-ring': [
      [[10,'M70 80C10 84 7 105 68 101M118 79C185 74 192 97 122 99'],dots([95],[45,149],8),dots([70,120],[99],6)],
      [[4,'M78 106L95 96M111 90L126 85'],dots([96,109],[94],3)]
    ],
    'oval-half-eternity': [
      [[15,'M40 118C40 171 167 140 162 95'],[4,'M33 112Q96 64 168 91M30 98Q95 37 166 75']],
      [[4,'M76 113L104 86M81 118L111 93']]
    ],
    'round-eternity': [
      [[4,'M34 119Q40 77 91 55Q129 32 155 61M51 113C85 58 128 53 150 73'],[8,'M46 128Q67 168 115 143Q159 124 162 76']],
      [[2.3,'M68 134Q84 118 98 112M71 139Q85 123 101 118']]
    ],
    'emerald-eternity': [
      [[4,'M30 99Q86 30 157 55M48 117Q92 68 159 88'],[9,'M34 109L45 139M162 70L164 101']],
      [[2.8,'M68 114L98 94M74 122L103 102']]
    ],
    'baguette-eternity-band': [
      [[15,'M26 92C17 66 171 62 173 88'],[4,'M20 88Q90 116 179 87M22 108Q95 136 177 106']],
      [[2.7,'M65 64Q91 73 119 95M61 72Q92 84 115 102']]
    ],
    'classic-tennis': [tennis,[[3,'M55 64C88 70 148 116 142 144M52 72C84 78 139 119 135 151']]],
    'emerald-tennis': [tennis,[[3,'M61 60Q135 96 152 140M51 74Q120 107 142 151']]],
    'alternating-tennis': [tennis,[[3,'M60 62Q132 94 135 146M56 70Q121 104 126 152']]],
    'round-studs': [[dots([30,82,118,170],[76,127],8)],stud],
    'emerald-studs': [[dots([34,82,118,166],[62,136],9)],[dots([85,100],[127,147],3.4)]],
    'oval-studs': [[dots([37,80,119,162],[64,133],9)],stud],
    'cushion-studs': [[dots([27,83,116,173],[68,126],8)],stud],
    'round-diamond-pendant': [
      [[4,'M87 169C52 123 25 86 26 65C26 -6 173 -6 173 65C173 89 144 127 113 169'],[6,'M87 175a13 13 0 1 0 26 0a13 13 0 1 0 -26 0M87 12h24']],
      [[6,'M24 45Q39 93 107 141M116 142Q166 101 187 53'],[2,'M107 143a5 5 0 1 0 10 0a5 5 0 1 0 -10 0']]
    ],
    'pear-diamond-pendant': [
      [[8,'M99 149C56 119 27 93 27 62C27 -5 171 -5 171 62C171 94 141 120 101 149'],[6,'M87 13h24M99 145v12'],dots([88,112],[190],5)],
      [[3,'M29 51Q36 81 101 137Q167 83 178 55M101 137v5']]
    ],
    'diamond-station-necklace': [
      [[5,'M99 171C-4 170 -17 13 99 13C215 13 203 170 99 171M88 13h21'],dots([43,157],[145],11),dots([69,132],[163],11),dots([100],[171],11)],
      [[3,'M26 40C43 168 163 161 181 40']]
    ],
    'diamond-riviere-necklace': [
      [[4,'M100 12C-9 12 -9 169 100 169C209 169 209 12 100 12M100 12C-8 12 -8 181 100 181C208 181 208 12 100 12M89 12h22']],
      [[2.5,'M14 48C29 118 151 177 182 48M17 48C42 118 150 161 179 48']]
    ],
    'pave-huggie-hoops': [
      [[6,'M65 72Q46 100 62 133M139 72Q120 100 136 133'],[14,'M59 70C94 43 94 169 54 136M132 70C168 43 168 169 128 136'],[4,'M55 64Q25 95 48 140M66 70Q44 95 59 140M128 64Q98 95 121 140M139 70Q117 95 132 140']],
      [[4,'M91 125L90 149M97 125L96 149']]
    ],
    'oval-diamond-hoops': [
      [[9,'M59 35C95 13 93 185 59 171M129 35C163 13 161 185 129 171'],[3,'M57 32Q28 93 56 169M66 32Q39 93 65 169M125 32Q96 93 124 169M134 32Q107 93 133 169']],
      [[3,'M99 88Q109 168 91 143M91 82Q83 116 89 142']]
    ],
    'pear-diamond-drops': [
      [[11,'M64 65v27M136 65v27'],dots([44,82,118,157],[150],7),dots([54,74,126,146],[43,61],5)],
      [[3.5,'M101 105v11'],dots([94,108],[138],3)]
    ],
    'emerald-diamond-drops': [
      [[14,'M66 113C39 82 66 -16 80 46Q90 100 66 113M134 113C107 82 134 -16 148 46Q158 100 134 113'],dots([50,81,119,150],[118,164],8)],
      [[5,'M120 97L118 129'],dots([111,125],[130,149],3)]
    ],
    'diamond-cuff': [
      [[9,'M61 117C-8 107 -3 66 99 66S206 107 140 117'],dots([65,135],[117],19)],
      [[4,'M47 81Q59 75 87 79M122 90Q142 95 163 112']]
    ],
    'bezel-diamond-bracelet': [
      [[4,'M99 143C-16 142 -13 39 99 39S217 142 99 143M88 39h24'],dots([41,159],[129],12),dots([100],[143],12)],
      [[3.5,'M47 81Q111 86 169 117']]
    ]
  };

  const clamp = n => Math.min(1, Math.max(0, n));
  // Closed studio silhouettes include both the near and far faces of each
  // shank. Coordinates are in the original square photo, before downsampling.
  const bands = {
    'yellow-cushion': [622, `
      M191 272 C119 281 67 299 67 336 C67 392 171 418 307 418
      C442 418 546 392 546 336 C546 299 493 281 425 273 L425 310
      Q492 315 514 340 Q499 364 415 378 L410 391
      Q306 418 205 391 L198 379 Q117 366 100 341 Q116 317 191 310 Z
      M204 197 Q187 182 205 170 Q225 161 232 202 Z
      M412 197 Q430 182 412 170 Q392 161 385 202 Z
      M232 358 Q194 367 199 387 Q204 404 223 395 Z
      M383 358 Q421 367 416 387 Q411 404 392 395 Z`],
    'pink-radiant': [622, `
      M202 273 C130 283 69 301 69 340 Q66 394 206 413 L211 403 L201 392 L201 382
      Q118 368 101 343 Q122 321 202 313 Z
      M412 273 C484 283 551 301 551 340 Q554 394 408 413 L403 403 L412 392 L412 382
      Q497 368 517 343 Q492 320 412 313 Z
      M213 166 Q200 150 215 139 Q236 128 242 170 Z
      M404 166 Q417 150 402 139 Q381 128 375 170 Z
      M237 399 Q197 406 204 430 Q214 448 230 434 Z
      M376 399 Q416 406 409 430 Q399 448 383 434 Z`],
    'emerald-solitaire': [622, `
      M225 269 C144 281 67 299 67 342 Q65 396 225 413 L225 379
      Q127 368 101 344 Q120 318 225 311 Z
      M409 271 C493 284 553 301 553 342 Q555 395 409 413 L409 379
      Q490 368 519 344 Q497 321 409 313 Z
      M228 172 Q215 155 232 145 Q252 136 256 178 Z
      M407 172 Q420 155 403 146 Q383 137 379 178 Z
      M253 386 Q211 399 222 420 Q232 434 246 423 Z
      M382 386 Q424 399 413 420 Q403 434 389 423 Z`],
    'cognac-oval': [622, `
      M135 286 Q66 300 68 344 Q71 407 263 414 L251 400 L259 367
      Q242 369 231 379 Q128 371 102 343 Q122 317 177 322 L221 328
      L219 320 L136 312 Z
      M489 287 Q555 301 553 344 Q549 406 369 414 L379 402 L370 368
      Q389 370 400 378 Q494 371 521 344 Q501 318 451 322 L408 328
      L410 320 L489 313 Z
      M233 199 Q215 180 235 173 Q254 169 260 204 Z
      M397 201 Q415 182 395 174 Q376 170 371 204 Z`],
    'marquise-diamond-ring': [508, `
      M186 189 Q47 205 52 241 Q49 268 179 270 L176 239 L104 235
      Q135 226 179 225 Z M292 182 Q451 177 451 216 Q452 251 300 269
      L301 237 Q361 231 399 222 Q367 214 299 216 Z`],
    'oval-half-eternity': [622, `
      M103 368 Q128 378 151 360 L149 385 C193 467 464 431 476 286
      Q504 300 526 290 C509 447 136 565 103 368 Z`],
    'round-eternity': [622, `
      M155 379 C215 471 459 389 457 227 L480 233
      C508 311 373 490 207 449 Q165 434 155 379 Z
      M180 411Q189 409 217 439Q205 447 180 411Z
      M225 430Q236 413 262 437Q270 457 243 448Q223 443 225 430Z
      M271 428Q292 407 308 426Q313 446 286 443Q269 439 271 428Z
      M316 416Q333 391 353 406Q360 426 331 430Q315 430 316 416Z
      M362 393Q374 365 400 373Q405 392 381 402Q358 407 362 393Z
      M401 358Q418 326 434 342Q432 361 414 373Q397 374 401 358Z
      M434 320Q444 291 455 297Q462 310 444 333Q431 335 434 320Z
      M455 285Q452 266 462 255Q476 271 464 294Z`],
    'emerald-eternity': [622, `
      M167 353 C255 395 401 331 446 269 L490 278
      C502 373 302 517 156 435 L142 411 Z
      M175 362L193 369L218 440L194 430Z
      M203 373L228 377L249 449L222 441Z
      M243 378L280 375L297 450L261 451Z
      M294 372L332 361L350 433L313 446Z
      M345 355L383 337L400 404L365 426Z
      M395 329L420 308L439 371L413 394Z
      M431 300L446 284L466 339L450 360Z
      M454 278L467 274L485 315L475 329Z`],
    'baguette-eternity-band': [508, `
      M49 213 C49 147 454 147 454 212 C454 271 49 277 49 213 Z
      M112 232 Q249 188 397 229 Q259 266 112 232 Z`]
  };

  const pending = new WeakMap();
  const previews = new Map();

  async function render(product, worn, resolution) {
    const source = new Image();
    source.src = worn ? product.alternate : product.image;
    await source.decode();
    const canvas = document.createElement('canvas');
    const side = Math.min(source.naturalWidth, resolution);
    canvas.width = canvas.height = side;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.scale(side / 200, side / 200);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const yellow = product.original?.metal.endsWith('Yellow Gold');
    const warm = yellow || product.original?.metal.endsWith('Rose Gold');
    if (product.original) for (const [width, path] of guides[product.id][Number(worn)]) {
      // Allow the colour key to follow narrow gold links beyond the line centre.
      ctx.lineWidth = width + (!worn && yellow && product.color === 'Colorless' ? 8 : 0);
      ctx.stroke(new Path2D(path));
    }
    const silhouette = !worn && bands[product.id];
    if (silhouette) {
      const [width, path] = silhouette;
      // Replace the rough solitaire strokes to avoid tinting the centre stone.
      if (product.category === 'rings' && product.id !== 'marquise-diamond-ring') {
        ctx.clearRect(0, 0, 200, 200);
        if (product.id === 'cognac-oval') {
          ctx.lineWidth = 3;
          ctx.stroke(new Path2D('M44 90v10M67 82v20M134 83v19M156 91v9'));
        }
      }
      ctx.save();
      ctx.scale(200 / width, 200 / width);
      ctx.fillStyle = 'red';
      ctx.fill(new Path2D(path), 'evenodd');
      ctx.restore();
    }
    const mask = ctx.getImageData(0, 0, side, side).data;
    ctx.drawImage(source, 0, 0, 200, 200);
    const frame = ctx.getImageData(0, 0, side, side);
    const rgb = frame.data;
    const tone = finishes[product.metal].tone;
    for (let i = 0; i < rgb.length; i += 4) {
      if (!mask[i + 3]) continue;
      const r = rgb[i], g = rgb[i+1], b = rgb[i+2];
      const light = .27*r + .63*g + .1*b;
      const chroma = r - b;
      // Colour separation for gold, local contrast for fine links against skin or linen.
      const contrast = Math.max(Math.abs(g - rgb[i-7]), Math.abs(g - rgb[i+9]),
        Math.abs(g - rgb[i-8*side+1]), Math.abs(g - rgb[i+8*side+1])) || 0;
      let coverage;
      if (mask[i] === 255) {
        // The traced metal includes low-chroma highlights and dark reflections.
        coverage = 1;
      } else if (worn) {
        const detail = clamp((contrast-6)/21);
        coverage = warm ? detail * clamp((light-45)/70 + (yellow ? (g-b - (r-g)*.7)/30 : 0))
          : clamp((70-chroma)/42) * clamp(detail + (light-125)/65);
      } else {
        coverage = warm ? clamp((chroma-13)/20) : clamp((204-light)/30 + contrast/48);
      }
      const alpha = mask[i+3]/255 * coverage;
      const reflectance = clamp((255-light)/50) * clamp(light/90);
      for (let c = 0; c < 3; c++) {
        rgb[i+c] += alpha * (light + tone[c] * reflectance - rgb[i+c]);
      }
    }
    ctx.putImageData(frame, 0, 0);
    const blob = await new Promise(resolve => canvas.toBlob(resolve));
    if (!blob) throw new Error('Empty preview');
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  // Cache only a small working set. Concurrent thumbnail and gallery requests share work.
  function preview(product, worn, resolution) {
    const key = [product.id, product.metal, worn, resolution].join('/');
    if (!previews.has(key)) {
      if (previews.size >= 16) previews.delete(previews.keys().next().value);
      const result = render(product, worn, resolution);
      previews.set(key, result);
      result.catch(() => previews.delete(key));
    }
    return previews.get(key);
  }

  async function show(image, product, worn = false, resolution = 640) {
    const request = {};
    pending.set(image, request);
    let url;
    try {
      const original = worn ? product.alternate : product.image;
      if (product.original) url = await preview(product, worn, resolution);
      const next = new Image();
      next.src = url || original;
      await next.decode();
      if (pending.get(image) !== request || !image.isConnected) return;
      const stage = image.closest('.piece-stage');
      if (stage && stage.dataset.view === image.dataset.galleryView && image.src !== next.src &&
          image.naturalWidth && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        stage.querySelector('.finish-fade')?.remove();
        const previous = image.cloneNode();
        previous.removeAttribute('data-gallery-view');
        previous.className = 'piece-photo finish-fade';
        previous.setAttribute('aria-hidden', 'true');
        stage.append(previous);
        previous.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-in-out' })
          .finished.then(() => previous.remove(), () => previous.remove());
      }
      image.src = next.src;
      image.dataset.finish = product.metal;
      await image.decode();
    } catch {
      if (pending.get(image) === request && image.isConnected) {
        image.src = worn ? product.alternate : product.image;
        image.dataset.finish = 'original';
        image.dispatchEvent(new CustomEvent('previewerror', { bubbles: true }));
      }
    }
  }

  window.VelinMetal = { options, finishes, settingCost, variant, show };
})();
