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

  const dots = (xs, ys, width) => [width, xs.flatMap(x => ys.map(y => `M${x} ${y}h.1`)).join(' ')];
  const tennis = [[14,'M16 99C16 65 184 65 184 99'],[3.4,'M16 99C16 146 184 146 184 99M17 99C17 127 183 127 183 99'],[13,'M96 80h14']];
  // Studio paths on a 200-unit grid.
  const guides = {
    'cognac-oval': [[11,"M43 96C14 100 19 127 72 129M158 96C186 101 179 126 129 129"],[5,"M46 96L69 89M45 101L69 103M131 89L156 96M132 103L156 101"],[9,"M76 60h.1 M76 125h.1 M125 60h.1 M125 125h.1"]],
    'yellow-cushion': [[10,"M60 94C9 96 10 133 100 133S191 95 139 94"],[8,"M68 59h.1 M68 123h.1 M130 59h.1 M130 123h.1"]],
    'emerald-solitaire': [[11,"M72 94C12 97 12 124 72 128M132 94C187 97 185 122 131 128"],[9,"M76 52h.1 M76 131h.1 M128 52h.1 M128 131h.1"]],
    'pink-radiant': [[10,"M63 94C16 97 12 123 64 129M134 94C184 96 188 123 134 129"],[9,"M72 50h.1 M72 135h.1 M126 50h.1 M126 135h.1"]],
    'marquise-diamond-ring': [[10,"M70 80C10 84 7 105 68 101M118 79C185 74 192 97 122 99"],[8,"M95 45h.1 M95 149h.1"],[6,"M70 99h.1 M120 99h.1"]],
    'oval-half-eternity': [[15,"M40 118C40 171 167 140 162 95"],[4,"M33 112Q96 64 168 91M30 98Q95 37 166 75"]],
    'round-eternity': [[4,"M34 119Q40 77 91 55Q129 32 155 61M51 113C85 58 128 53 150 73"],[8,"M46 128Q67 168 115 143Q159 124 162 76"]],
    'emerald-eternity': [[4,"M30 99Q86 30 157 55M48 117Q92 68 159 88"],[9,"M34 109L45 139M162 70L164 101"]],
    'baguette-eternity-band': [[15,"M26 92C17 66 171 62 173 88"],[4,"M20 88Q90 116 179 87M22 108Q95 136 177 106"]],
    'classic-tennis': tennis,
    'emerald-tennis': tennis,
    'alternating-tennis': tennis,
    'round-studs': [[8,"M30 76h.1 M30 127h.1 M82 76h.1 M82 127h.1 M118 76h.1 M118 127h.1 M170 76h.1 M170 127h.1"]],
    'emerald-studs': [[9,"M34 62h.1 M34 136h.1 M82 62h.1 M82 136h.1 M118 62h.1 M118 136h.1 M166 62h.1 M166 136h.1"]],
    'oval-studs': [[9,"M37 64h.1 M37 133h.1 M80 64h.1 M80 133h.1 M119 64h.1 M119 133h.1 M162 64h.1 M162 133h.1"]],
    'cushion-studs': [[8,"M27 68h.1 M27 126h.1 M83 68h.1 M83 126h.1 M116 68h.1 M116 126h.1 M173 68h.1 M173 126h.1"]],
    'round-diamond-pendant': [[4,"M87 169C52 123 25 86 26 65C26 -6 173 -6 173 65C173 89 144 127 113 169"],[6,"M87 175a13 13 0 1 0 26 0a13 13 0 1 0 -26 0M87 12h24"]],
    'pear-diamond-pendant': [[8,"M99 149C56 119 27 93 27 62C27 -5 171 -5 171 62C171 94 141 120 101 149"],[6,"M87 13h24M99 145v12"],[5,"M88 190h.1 M112 190h.1"]],
    'diamond-station-necklace': [[5,"M99 171C-4 170 -17 13 99 13C215 13 203 170 99 171M88 13h21"],[11,"M43 145h.1 M157 145h.1"],[11,"M69 163h.1 M132 163h.1"],[11,"M100 171h.1"]],
    'diamond-riviere-necklace': [[4,"M100 12C-9 12 -9 169 100 169C209 169 209 12 100 12M100 12C-8 12 -8 181 100 181C208 181 208 12 100 12M89 12h22"]],
    'pave-huggie-hoops': [[6,"M65 72Q46 100 62 133M139 72Q120 100 136 133"],[14,"M59 70C94 43 94 169 54 136M132 70C168 43 168 169 128 136"],[4,"M55 64Q25 95 48 140M66 70Q44 95 59 140M128 64Q98 95 121 140M139 70Q117 95 132 140"]],
    'oval-diamond-hoops': [[9,"M59 35C95 13 93 185 59 171M129 35C163 13 161 185 129 171"],[3,"M57 32Q28 93 56 169M66 32Q39 93 65 169M125 32Q96 93 124 169M134 32Q107 93 133 169"]],
    'pear-diamond-drops': [[11,"M64 65v27M136 65v27"],[7,"M44 150h.1 M82 150h.1 M118 150h.1 M157 150h.1"],[5,"M54 43h.1 M54 61h.1 M74 43h.1 M74 61h.1 M126 43h.1 M126 61h.1 M146 43h.1 M146 61h.1"]],
    'emerald-diamond-drops': [[14,"M66 113C39 82 66 -16 80 46Q90 100 66 113M134 113C107 82 134 -16 148 46Q158 100 134 113"],[8,"M50 118h.1 M50 164h.1 M81 118h.1 M81 164h.1 M119 118h.1 M119 164h.1 M150 118h.1 M150 164h.1"]],
    'diamond-cuff': [[9,"M61 117C-8 107 -3 66 99 66S206 107 140 117"],[19,"M65 117h.1 M135 117h.1"]],
    'bezel-diamond-bracelet': [[4,"M99 143C-16 142 -13 39 99 39S217 142 99 143M88 39h24"],[12,"M41 129h.1 M159 129h.1"],[12,"M100 143h.1"]]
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

  // Each on-body frame is traced in its own local coordinate space. The first
  // three numbers locate the crop on the 200-unit photo grid. Strokes follow
  // metal edges and prongs, leaving the stone faces and skin outside them.
  const wornFrames = {
    'cognac-oval': [86,99,68,[12,'M24 87L34 88M195 111L231 117M35 77L72 81M33 95L70 101M199 98L232 105M198 120L230 126'],[15,'M103 26h1M188 38h1M81 161h1M166 172h1']],
    'yellow-cushion': [86,99,68,[19,'M36 133Q56 127 87 129M226 144L247 147'],[16,'M109 56h1M221 69h1M95 177h1M205 189h1']],
    'emerald-solitaire': [86,99,68,[19,'M28 125L88 124M209 131L232 134'],[17,'M100 45h1M201 51h1M93 188h1M193 192h1']],
    'pink-radiant': [86,99,68,[17,'M35 106L95 109M219 126L235 128'],[15,'M115 23h1M222 39h1M90 189h1M191 198h1']],
    'marquise-diamond-ring': [102,99,68,[15,'M46 133Q82 108 121 91M189 62Q220 48 252 44'],[11,'M116 44h1M190 108h1M181 148h1M130 4h1']],
    'round-eternity': [86,126,86,[5,'M89 123Q135 75 188 57M99 143Q150 92 197 77']],
    'emerald-eternity': [86,112,86,[5,'M91 110Q136 67 193 44M111 138Q153 94 208 71']],
    'oval-half-eternity': [86,112,86,[5,'M111 108Q156 56 220 15M132 131Q178 80 239 40'],[6,'M126 94h1M149 72h1M176 52h1M200 32h1M147 115h1M171 92h1M197 73h1M220 54h1']],
    'baguette-eternity-band': [86,83,86,[5,'M75 41Q174 70 266 148M63 66Q166 101 251 177']],
    'classic-tennis': [100,106,160,[4,'M71 23C141 40 242 140 229 179M63 37C133 59 221 139 215 174']],
    'emerald-tennis': [100,106,160,[4,'M77 19Q187 83 248 163M60 42Q162 104 231 186']],
    'alternating-tennis': [100,106,160,[4,'M82 18C130 34 228 121 214 183M67 36C115 52 202 132 193 190']],
    'round-studs': [93,138,46,dots([102,197],[55,150],17)],
    'emerald-studs': [93,138,46,dots([102,194],[33,165],16)],
    'oval-studs': [93,138,46,dots([102,197],[44,159],15)],
    'cushion-studs': [93,138,46,dots([88,196],[47,158],16)],
    'round-diamond-pendant': [0,0,508,[10,'M65 105C69 153 126 227 189 277Q243 335 273 358M295 356C338 322 360 281 394 253Q471 173 476 110'],[3.5,'M273 364a11 11 0 1 0 22 0a11 11 0 1 0 -22 0']],
    'diamond-station-necklace': [0,0,508,[6,'M70 87Q54 149 137 280Q261 404 390 280Q484 132 449 75'],[3,'M132 280h1M144 280h1M188 323h1M200 323h1M258 341h1M271 341h1M329 320h1M341 320h1M384 280h1M396 280h1']],
    'pear-diamond-pendant': [100,108,200,[8,'M46 9C33 38 101 103 152 149C219 102 269 53 266 12'],[3,'M153 149v7M143 178h1M162 178h1']],
    'diamond-riviere-necklace': [100,108,200,[4,'M20 5C35 93 118 130 159 134C211 134 268 58 275 9M24 5C47 85 115 125 158 126C209 126 263 54 268 9']],
    'pave-huggie-hoops': [102,121,112,[4,'M119 113Q125 144 114 181M137 113Q143 150 131 181M129 114Q135 151 123 181M116 181L130 181']],
    'oval-diamond-hoops': [102,121,112,[9,'M145 23Q159 183 132 180'],[3,'M118 2Q96 100 118 170L129 183M129 2Q106 105 129 170']],
    'pear-diamond-drops': [102,121,112,[3,'M150 62v9M150 73a7 7 0 1 0 .1 0M150 86v6M127 155h1M170 155h1M139 42h1M159 42h1']],
    'emerald-diamond-drops': [118,121,112,[12,'M155 42Q161 72 149 105'],[4,'M149 108a7 8 0 1 0 .1 0'],dots([131,169],[129,181],6)],
    'diamond-cuff': [105,97,170,[7,'M52 76Q72 66 112 74M189 94Q237 108 251 135'],[2.5,'M113 74a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M175 92a7 7 0 1 0 14 0a7 7 0 1 0 -14 0']],
    'bezel-diamond-bracelet': [0,0,508,[6,'M122 206Q143 200 174 205M195 209L266 228M288 233L362 256M382 263Q418 278 427 294'],[3,'M175 206a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M268 230a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M363 259a9 9 0 1 0 18 0a9 9 0 1 0 -18 0']]
  };

  function traceOnBody(ctx, id) {
    const [x,y,width,...paths] = wornFrames[id];
    ctx.save();
    if (width === 508) ctx.scale(200/508,200/508);
    else {
      ctx.translate(x,y);
      ctx.scale(width/300,width/300);
      ctx.translate(-150,-105);
    }
    ctx.strokeStyle = 'red';
    for (const [size, path] of paths) {
      ctx.lineWidth = size;
      ctx.stroke(new Path2D(path));
    }
    ctx.restore();
  }

  const pending = new WeakMap();
  const previews = new Map();

  async function render(product, worn, resolution) {
    const source = new Image();
    source.src = worn ? product.alternate : product.image;
    await source.decode();
    const canvas = document.createElement('canvas');
    const side = source.naturalWidth;
    canvas.width = canvas.height = side;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.scale(side / 200, side / 200);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const yellow = product.original?.metal.endsWith('Yellow Gold');
    const warm = yellow || product.original?.metal.endsWith('Rose Gold');
    if (worn) traceOnBody(ctx, product.id);
    else for (const [width, path] of guides[product.id]) {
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
    const original = rgb.slice();
    const fineLinks = worn && ['round-diamond-pendant','pear-diamond-pendant','diamond-station-necklace','bezel-diamond-bracelet'].includes(product.id);
    const gold = !worn && yellow && product.color === 'Colorless';
    const tone = finishes[product.metal].tone;
    for (let i = 0; i < rgb.length; i += 4) {
      if (!mask[i + 3] && !gold) continue;
      const r = rgb[i], g = rgb[i+1], b = rgb[i+2];
      const light = .27*r + .63*g + .1*b;
      const chroma = r - b;
      // Colour separation for gold, local contrast for fine links against skin or linen.
      const contrast = Math.max(Math.abs(g - original[i-7]), Math.abs(g - original[i+9]),
        Math.abs(g - original[i-8*side+1]), Math.abs(g - original[i+8*side+1])) || 0;
      let coverage;
      if (fineLinks) {
        coverage = clamp((contrast-4)/13);
      } else if (mask[i] === 255) {
        coverage = worn && !warm && product.category !== 'rings' ? clamp((contrast-3)/12 + (45-chroma)/32) : 1;
      } else {
        coverage = warm ? clamp((chroma-13)/20) : clamp((208-light)/30 + contrast/36);
      }
      const alpha = Math.max(mask[i+3]/255 * coverage, gold ? clamp((chroma-18)/15) : 0);
      const reflectance = clamp((255-light)/50) * clamp(light/90);
      for (let c = 0; c < 3; c++) {
        rgb[i+c] += alpha * (light + tone[c] * reflectance - rgb[i+c]);
      }
    }
    ctx.putImageData(frame, 0, 0);
    // Downsample only after applying the same mask as the full gallery.
    const output = side > resolution ? document.createElement('canvas') : canvas;
    if (output !== canvas) {
      output.width = output.height = resolution;
      output.getContext('2d').drawImage(canvas, 0, 0, resolution, resolution);
    }
    const blob = await new Promise(resolve => output.toBlob(resolve));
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
