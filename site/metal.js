(() => {
  'use strict';

  // Price differences are sample USD setting costs, independent of the stone price.
  // Visual reference: https://4cs.gia.edu/en-us/blog/white-gold-vs-silver/
  // White gold is shown rhodium-plated. Keep the four polished whites close
  // together. The same midtone offsets drive the photo and neutral swatch.
  function polished(cost, tone) {
    return { cost, tone, neutral: true, swatch: 'rgb(' + tone.map(v => 201 + v).join(', ') + ')' };
  }

  const finishes = {
    '18k Yellow Gold': { cost: 550,  tone: [49, 5, -70], swatch: '#d9ac51' },
    '18k White Gold':  polished(650, [3, 3, 3]),
    '18k Rose Gold':   { cost: 600,  tone: [48, -9, -34], swatch: '#cf9175' },
    '14k Yellow Gold': { cost: 550,  tone: [41, 5, -52], swatch: '#d9b873' },
    '14k White Gold':  polished(650, [3, 3, 3]),
    '14k Rose Gold':   { cost: 600,  tone: [45, -14, -25], swatch: '#ce897e' },
    'Platinum':        polished(1050, [-3, -3, -3]),
    'Silver':          polished(0, [6, 7, 8]),
  };
  const options = Object.keys(finishes);
  const factors = { 'diamond-studs': .5, 'hoops-drops': .8, 'tennis-bracelets': 2.4, bracelets: 1.6 };

  function settingCost(product, metal) {
    const style = product.tennisBracelet ? 'tennis-bracelets' : product.earringStyle || product.category;
    return Math.round(finishes[metal].cost * (factors[style] ?? 1));
  }

  function variant(product, choice) {
    const base = product.original ?? product;
    if (base.family || !options.includes(choice) || choice === base.metal) return base;
    const adjustment = settingCost(base, choice) - settingCost(base, base.metal);
    return { ...base, original: base, metal: choice, price: base.price + adjustment };
  }

  const dots = (xs, ys, width) => [width, xs.flatMap(x => ys.map(y => `M${x} ${y}h.1`)).join(' ')];
  // Studio paths on a 200-unit grid.
  const guides = {
    'round-diamond-pendant': [[4,"M87 169C52 123 25 86 26 65C26 -6 173 -6 173 65C173 89 144 127 113 169"],[6,"M87 175a13 13 0 1 0 26 0a13 13 0 1 0 -26 0M87 12h24"]],
    'pear-diamond-pendant': [[7,"M98 146C64 122 28 90 28 60C28 25 58 16 87 13M110 13C142 16 170 27 170 60C170 93 135 121 102 146"],[10,"M87 12h24"],[4,"M100 142v14"],[5,"M88 190h.1 M112 190h.1"]],
    'diamond-station-necklace': [[5,"M99 171C-4 170 -17 13 99 13C215 13 203 170 99 171M88 13h21"],[11,"M43 145h.1 M157 145h.1"],[11,"M69 163h.1 M132 163h.1"],[11,"M100 171h.1"]],
    'bezel-diamond-bracelet': [[4,"M99 143C-16 142 -13 39 99 39S217 142 99 143M88 39h24 M100 33h5"],[12,"M41 129h.1 M159 129h.1"],[12,"M100 143h.1"]]
  };

  const clamp = n => Math.min(1, Math.max(0, n));
  // Closed studio silhouettes include both the near and far faces of each
  // shank. Coordinates are in the original square photo, before downsampling.
  const bands = {
    'yellow-cushion': [622, `
      M191 272 C119 281 67 299 67 336 C67 392 171 418 307 418
      C442 418 546 392 546 336 C546 299 493 281 425 273 L425 310
      Q492 314 512 338 Q494 361 415 376 L410 391
      Q306 418 205 391 L198 379 Q117 364 101 339 Q117 317 191 310 Z
      M200 196 C185 178 208 158 222 173 Q229 182 233 202 Z
      M416 196 C431 178 408 158 394 173 Q387 182 384 202 Z
      M233 357 Q192 365 199 388 Q205 403 225 396 Z
      M383 357 Q424 365 417 388 Q411 403 391 396 Z`],
    'pink-radiant': [622, `
      M202 273 C130 283 69 301 69 340 Q66 394 206 413 L211 403 L201 392 L201 382
      Q118 368 101 343 Q122 321 202 313 Z
      M412 273 C484 283 551 301 551 340 Q554 394 408 413 L403 403 L412 392 L412 382
      Q497 368 517 343 Q492 320 412 313 Z
      M209 166 Q201 145 216 137 Q236 127 242 171 Z
      M407 166 Q416 145 401 137 Q381 127 374 171 Z
      M237 398 Q195 404 203 431 Q214 447 231 436 Z
      M376 398 Q417 405 409 431 Q399 447 382 436 Z`],
    'emerald-solitaire': [622, `
      M225 269 C144 281 67 299 67 342 Q65 396 225 413 L225 379
      Q127 368 101 344 Q120 318 225 311 Z
      M409 271 C493 284 553 301 553 342 Q555 395 409 413 L409 379
      Q490 368 519 344 Q497 321 409 313 Z
      M224 172 Q217 151 232 144 Q252 136 256 178 Z
      M411 173 Q417 152 403 146 Q383 137 379 178 Z
      M253 386 Q211 399 222 420 Q232 434 246 423 Z
      M382 386 Q424 399 413 420 Q403 434 389 423 Z`],
    'cognac-oval': [622, `
      M135 286 Q66 300 68 344 Q71 407 263 414 L251 400 L259 367
      Q242 369 231 379 Q128 371 102 343 Q122 317 177 322 L221 328
      L219 320 L136 312 Z
      M489 287 Q555 301 553 344 Q549 406 369 414 L379 402 L370 368
      Q389 370 400 378 Q494 371 521 344 Q501 318 451 322 L408 328
      L410 320 L489 313 Z
      M225 198 Q220 174 238 172 Q253 169 260 204 Z
      M403 200 Q410 176 394 173 Q377 170 371 204 Z
      M226 386 Q228 372 261 365 L250 400 Q225 408 226 386 Z
      M369 368 Q406 369 402 392 Q399 406 378 405 Z`],
  };

  // Each on-body frame is traced in its own local coordinate space. The first
  // three numbers locate the crop on the 200-unit photo grid. Strokes follow
  // metal edges and prongs, leaving the stone faces and skin outside them.
  const wornFrames = {
    'round-studs': [93,138,46,dots([102,197],[55,150],17)],
    'emerald-studs': [93,138,46,dots([102,194],[33,165],16)],
    'oval-studs': [93,138,46,dots([102,197],[44,159],21)],
    'cushion-studs': [93,138,46,dots([88,196],[47,158],16)],
    'round-diamond-pendant': [0,0,508,[10,'M65 105C69 153 126 227 189 277Q243 335 273 358M295 356C338 322 360 281 394 253Q471 173 476 110'],[3.5,'M273 364a11 11 0 1 0 22 0a11 11 0 1 0 -22 0']],
    'diamond-station-necklace': [0,0,508,[11,'M76 85 C51 118 92 214 137 280 Q198 340 264 341 Q334 334 390 280 C430 211 478 114 448 75'],[3,[ [137,280],[194,323],[264,341],[335,321],[390,280] ].map(([x,y]) => `M${x-6} ${y}a6 6 0 1 0 12 0a6 6 0 1 0 -12 0`).join(' ')]],
    'pear-diamond-pendant': [0,0,508,
      [9,'M76 117 C66 154 92 181 131 224 Q194 292 258 350 Q329 289 392 227 C439 177 451 163 450 117'],
      [4,'M258 348v5M242 397h1M273 396h1']],
    'pear-diamond-drops': [102,121,112,[3,'M150 62v9M150 73a7 7 0 1 0 .1 0M150 86v6M127 155h1M170 155h1M139 42h1M159 42h1M138 60h1M162 60h1']],
    'bezel-diamond-bracelet': [0,0,508,[6,'M122 206Q143 200 174 205M195 209L266 228M288 233L362 256M382 263Q418 278 427 294'],[3,'M175 206a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M268 230a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M363 259a9 9 0 1 0 18 0a9 9 0 1 0 -18 0']]
  };

  // Centre, outside radius, and clear opening of each bezel in the
  // 508px source. Keep chain strokes out of both the stones and their shadows.
  const bezels = {
    'round-diamond-pendant': [[255,445,39.5,30,443.5]],
    'round-diamond-pendant-wear': [[284,364,12.5,8.5,363]],
    'diamond-station-necklace': [[107,366,14.5,10.5],[174,413,15,10.5],
      [255,433,15.5,11],[335,413,15,10.5],[401,366,14.5,10.5]],
    'diamond-station-necklace-wear': [[137,280,7.5,5],[194,323,7.5,5],
      [264,341,7.5,5],[335,321,7.5,5],[390,280,7.5,5]],
    'bezel-diamond-bracelet': [[104,327,16,10.5,325],[254,361,16,10.5,359],[405,327,16,10.5,325]],
    'bezel-diamond-bracelet-wear': [[184,206,11,7,205],[277,230,11,7,229],[372,259,10,7,258]]
  };

  function traceBezels(ctx, circles) {
    ctx.save();
    ctx.scale(200/508,200/508);
    for (const [x,y,outer,inner,stoneY = y] of circles) {
      // The blue channel identifies solid settings in the fine-link mask.
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'black';
      ctx.beginPath();
      ctx.arc(x,y,outer+.5,0,Math.PI*2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'blue';
      ctx.beginPath();
      ctx.arc(x,y,outer,0,Math.PI*2);
      ctx.moveTo(x + inner,stoneY);
      ctx.arc(x,stoneY,inner,0,Math.PI*2);
      ctx.fill('evenodd');
    }
    ctx.restore();
  }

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

  // Trace the full setting in native photo pixels, including the clasp, returns
  // and inner walls. Remove stone faces separately so a rail cannot cut across
  // a facet. Each row gives the stone centre, radii and rotation in degrees.
  const settings = {
    // Limit the colour key to the actual mount. Reflections on the table
    // and in the diamond can have exactly the same hue as yellow gold.
    'marquise-diamond-ring': {
      side: 508,
      outline: `M187 187 Q54 198 51 236 C49 263 97 268 179 271 L177 240
        Q116 241 100 236 Q144 224 179 224Z
        M292 180 Q451 176 451 216 C452 249 407 256 300 270 L300 237
        Q368 231 399 221 Q366 214 299 216Z`,
      mounts: [[241,112,13,15],[241,375,12,15],[176,249,15,11],[300,248,16,11]]
    },
    'oval-half-eternity': {
      outline: `M87 310 Q95 258 135 255 Q154 215 198 214 Q230 170 271 181
        Q309 155 350 165 Q396 149 424 167 Q531 182 526 290
        C520 446 109 584 103 368Z
        M149 384 L155 364 Q166 354 168 340 Q202 333 219 306
        Q271 306 291 281 Q344 288 365 271 Q395 280 426 271 L476 292
        C463 405 198 477 149 384Z`,
      rounds: [[122,316,26,52,-9],[170,275,32,55,-12],[238,241,38,57,-12],
        [314,218,40,56,-12],[391,211,34,56,-15],[458,219,28,53,-16],[506,241,16,47,-15]],
      mounts: [[91,309,6,10],[106,364,6,7],[129,260,8,7],[148,322,8,7],
        [190,221,9,10],[208,285,8,8],[264,191,9,10],[282,261,8,9],
        [348,176,10,10],[365,245,8,10],[423,177,9,10],[435,243,9,10],
        [480,195,8,9],[492,255,7,9],[525,281,6,9]]
    },
    'oval-studs': {
      repeat: 256,
      outline: `M130 210 Q100 213 102 195 Q104 179 118 184 Q130 186 130 210Z
        M232 210 Q260 213 262 195 Q261 180 246 184 Q232 186 232 210Z
        M129 397 Q98 397 102 416 Q105 431 119 424 Q129 420 129 397Z
        M233 397 Q264 397 261 416 Q258 431 244 424 Q233 420 233 397Z`
    },
    'pave-huggie-hoops': {
      side: 508, repeat: 189,
      outline: `M152 155 Q105 156 92 238 Q79 323 127 366 Q149 380 188 373
        C246 350 248 152 193 160 L174 168 Q168 154 152 155Z
        M174 192 C142 231 140 315 167 330 Q198 284 175 194Z`,
      rounds: [[143,167,8,6],[129,173,7,6],[119,191,9,8],[110,217,9,10],[104,245,9,10],
        [103,276,10,11],[106,304,10,10],[115,329,10,8],[125,349,8,6],
        [157,166,9,7],[146,184,10,9],[136,208,11,10],[130,238,12,12],[128,269,12,12],
        [130,299,11,11],[136,327,10,9],[145,348,9,7]]
    },
    'emerald-diamond-drops': {
      side: 508, repeat: 172,
      outline: `M129 175 C129 108 155 42 188 63 L196 70 Q226 55 228 162
        Q226 241 189 259 Q200 283 185 292 H151 Q139 283 149 251 Q129 224 129 175Z
        M184 86 Q151 158 171 224 L182 224 Q209 174 184 86Z
        M158 267 Q152 285 169 286 Q185 285 178 267 Q168 280 158 267Z`,
      mounts: [[127,299,10,10],[207,299,10,10],[127,414,10,11],[207,414,10,11]]
    },
    'diamond-cuff': {
      side: 508,
      outline: `M143 301 C-68 264 32 148 253 154 C474 148 575 264 366 301
        L366 281 C532 250 462 176 253 176 C46 176 -23 250 143 281Z`,
      mounts: [[166,296,26,27],[342,296,26,27]],
      gems: [[166,297,18],[342,297,18]]
    },
    'pink-radiant-wear': {
      outline: 'M177 314 Q180 296 231 301 L228 318 Q197 314 178 319Z M315 316 Q335 318 331 335 L312 332Z',
      prongs: [[244,250,7],[318,261,6],[227,359,7],[297,371,7]]
    },
    'emerald-solitaire-wear': {
      outline: 'M173 330 Q171 310 225 313 L224 330 Q192 327 173 331Z M308 318 Q339 318 332 338 L307 334Z',
      prongs: [[233,265,7],[305,271,7],[228,367,7],[299,370,7]]
    },
    'cognac-oval-wear': {
      outline: 'M174 295 Q174 289 187 287 L188 284 L214 287 L211 308 L184 305 Q174 304 174 295Z M302 301 L326 305 Q329 312 324 326 L299 322Z',
      steps: [[190,287,211,290,209,305,188,302],[304,304,323,308,321,323,302,319]],
      prongs: [[234,252,6],[294,261,6],[219,348,6],[278,354,6]]
    },
    'emerald-diamond-drops-wear': {
      side: 508,
      outline: `M294 243 Q294 230 306 237 C317 246 314 298 304 308
        L303 311 Q312 319 301 325 L299 328 L296 325 Q286 319 294 310
        L294 307 Q287 306 286 293 Q292 314 297 290 Q301 259 294 243 Z
        M296 313 Q291 317 296 322 Z M301 313 Q306 317 301 322 Z`,
      prongs: [[282,330,4,380],[318,330,4,380]]
    },
    'yellow-cushion-wear': {
      outline: 'M179 331 Q179 314 225 315 L223 333 Q199 332 180 336Z M320 324 Q345 327 340 346 L317 342Z',
      prongs: [[238,272,8],[318,283,8],[228,359,8],[306,368,8]]
    },
    'oval-half-eternity-wear': {
      outline: 'M228 354 Q257 300 328 264 Q343 264 350 293 Q287 327 250 375Z',
      rounds: [[242,357,6,12,-40],[254,344,12,17,-38],[275,323,14,19,-37],
        [300,303,14,19,-38],[323,286,12,18,-40],[339,279,5,14,-37]]
    },
    'pave-huggie-hoops-wear': {
      side: 508,
      outline: 'M228 318 Q234 304 249 317 Q255 364 239 384 L225 382 L217 369 Q233 376 228 318Z',
      rounds: [[235,317,3],[243,318,3],[235,325,4],[245,325,4],[236,334,4],[245,334,4],
        [236,344,4],[245,344,4],[235,354,4],[244,354,4],[233,364,4],[242,364,4],
        [230,374,4],[239,374,4]]
    },
    'diamond-cuff-wear': {
      side: 508,
      outline: `M114 222 Q114 175 212 196 A13 13 0 1 1 210 206 Q126 192 116 222Z
        M325 227 A13 13 0 1 0 322 237 Q421 278 405 300 Q446 273 325 227Z`,
      rounds: [[223,201,9],[312,227,9]]
    },
    'marquise-diamond-ring-wear': {
      side: 508,
      outline: `M194 266 Q201 256 242 238 L246 246 L195 274Z
        M277 222 Q316 206 322 213 L323 223 Q302 225 280 230Z`,
      prongs: [[245,189,4],[276,276,4],[240,216,2],[282,254,2],[264,200,2]]
    },
    'round-studs': {
      repeat: 275,
      outline: `M109 251 Q65 247 86 225 Q105 213 109 251Z
        M241 251 Q245 214 265 225 Q283 246 241 251Z
        M109 382 Q105 421 84 409 Q70 390 109 382Z
        M241 382 Q281 390 267 408 Q245 421 241 382Z`
    },
    'emerald-studs': {
      repeat: 262,
      outline: `M122 211 Q78 209 94 182 Q116 166 122 211Z
        M237 211 Q243 165 266 181 Q282 204 237 211Z
        M122 400 Q118 447 94 431 Q80 410 122 400Z
        M237 400 Q280 410 265 431 Q241 447 237 400Z`
    },
    'cushion-studs': {
      repeat: 275,
      outline: `M104 230 Q58 227 74 201 Q97 186 104 230Z
        M242 230 Q249 187 272 201 Q286 224 242 230Z
        M106 374 Q100 420 75 405 Q63 383 106 374Z
        M242 374 Q286 383 272 405 Q248 419 242 374Z`
    },
    'diamond-riviere-necklace': {
      side: 508, fine: true,
      outline: `M235 16 H271 V22 C392 32 468 129 468 228
        C468 356 341 461 254 461 C158 461 38 350 38 228
        C38 127 119 35 235 22Z
        M235 36 C133 47 58 128 58 228 C58 337 172 421 254 421
        C345 421 448 323 448 228 C448 129 369 44 271 36Z M243 23 H264 V30 H243Z`,
      rounds: [[254,442,16],[216,438,15],[183,427,14],[154,412,13],[129,392,12],
        [106,372,11],[89,351,10],[76,327,10],[64,303,9],[56,279,9],[51,256,8],
        [48,232,8],[49,211,8],[51,190,7],[56,170,7],[63,151,7],[70,134,6],
        [80,118,6],[91,103,6],[101,90,6],[116,77,5],[129,66,5],[144,57,5],[159,49,5],[174,43,5],[188,39,5],[202,34,4],[214,31,4],[227,30,4],
        [292,438,15],[324,425,14],[353,411,13],[377,391,12],[399,370,11],
        [415,349,10],[429,326,10],[440,304,9],[449,282,9],[455,260,8],[458,239,8],
        [458,219,8],[455,198,7],[451,179,7],[445,161,7],[437,143,6],[429,126,6],
        [420,111,6],[410,97,6],[397,84,5],[384,73,5],[370,61,5],[354,53,5],[339,46,5],[325,41,5],[312,37,4],[299,33,4],[287,31,4],[277,30,4]]
    },
    'diamond-riviere-necklace-wear': {
      side: 508,
      outline: `M54 109 C8 151 141 311 255 319 C365 325 494 139 445 106
        L454 105 C520 139 377 357 253 346 C140 335 -18 149 46 107Z`,
      rounds: [[246,331,10],[272,333,10],[296,329,10],[320,321,9],[338,313,8],
        [354,302,8],[369,291,7],[380,280,7],[392,269,6],[402,257,6],[412,245,6],
        [422,234,5],[430,222,5],[437,211,5],[444,199,5],[450,187,4],[455,175,4],[459,164,4],[461,154,4],[462,144,4],[462,134,3],[461,125,3],[458,117,3],
        [223,324,9],[203,316,8],[186,306,8],[170,296,7],[156,285,7],[142,274,6],
        [130,265,6],[116,255,5],[104,245,5],[93,234,5],[85,225,5],[76,215,5],
        [69,204,4],[62,195,4],[55,184,4],[50,174,4],[46,164,4],[42,154,4],[39,145,3],[37,136,3],[38,127,3],[41,118,3]]
    },
    'oval-diamond-hoops-wear': {
      side: 508,
      outline: `M229 203 L240 201 C223 250 224 370 244 374 Q259 353 249 231
        L259 226 Q272 354 246 382 L234 383 C212 364 210 244 229 203Z`,
      rounds: [[234,207,4],[231,216,4],[228,227,4],[225,239,5],[223,251,5],[222,263,5],
        [221,276,5],[221,289,5],[221,302,5],[222,315,5],[223,327,5],[224,339,5],
        [226,351,4],[229,361,4],[233,371,4]]
    },
    'emerald-eternity-wear': {
      outline: 'M210 358 Q240 317 305 290 L323 320 Q265 340 231 384Z',
      steps: [[215,357,223,348,237,369,229,378],[225,346,237,336,251,357,239,367],
        [239,335,253,325,267,346,253,356],[256,323,270,314,283,335,269,345],
        [273,312,287,304,299,327,286,333],[290,302,304,295,318,317,302,325]]
    },
    'round-eternity-wear': {
      outline: 'M210 417 Q235 371 301 345 L315 368 Q255 389 225 435Z',
      rounds: [[222,416,8,9],[236,398,9],[255,385,10],[274,373,10],[291,363,9],[303,356,6]]
    },
    'baguette-eternity-band-wear': {
      side: 508,
      outline: 'M153 184 L167 162 Q222 170 305 241 L291 265 Q213 202 153 184Z',
      steps: [[157,182,167,166,175,168,166,184],[169,185,177,169,188,173,180,189],
        [182,190,191,174,205,180,196,196],[199,197,208,182,221,188,212,204],
        [215,205,224,190,237,197,228,212],[231,214,240,199,253,207,244,222],
        [247,224,256,209,269,218,259,232],[262,234,272,220,282,227,272,242],
        [275,244,284,229,292,236,283,251],[285,253,294,238,301,243,291,258]]
    },
    'emerald-tennis': {
      outline: `M48 294 C53 253 155 223 274 221 L279 208 Q286 204 300 208 L336 209
        Q343 195 353 204 Q361 216 343 220 L351 222 C470 224 560 250 572 289
        L572 348 C554 401 433 429 310 429 C186 429 65 401 49 348 Z
        M86 312 C104 285 185 265 274 262 L275 269 H297 L299 265 H348 L350 262
        C442 265 514 285 535 312 C500 345 403 363 310 363 C208 363 117 343 86 312 Z
        M288 216 L336 216 L322 222 H290 Z`,
      steps: [
        [51,291,77,292,76,301,52,301],[55,309,76,309,85,318,60,318],
        [57,324,67,334,67,365,57,351],[73,334,91,345,91,386,73,372],
        [99,345,130,356,130,397,99,387],[138,357,174,365,174,412,138,403],
        [183,365,225,370,225,417,183,412],[234,370,277,373,277,423,234,420],
        [288,373,332,373,332,423,288,423],[343,373,386,370,386,420,343,423],
        [397,370,438,365,438,412,397,417],[448,364,484,357,484,404,448,412],
        [492,355,522,345,522,388,492,397],[530,344,548,333,548,373,530,385],
        [555,333,565,321,565,353,555,366],[535,317,544,308,566,308,559,318],
        [544,292,568,290,567,302,544,303],
        [91,280,98,275,98,296,91,302],[106,266,118,260,118,282,106,288],
        [128,257,145,250,145,273,128,280],[155,247,177,241,177,265,155,271],
        [189,239,213,235,213,258,189,264],[228,234,258,232,258,255,228,257],
        [367,232,394,235,394,257,367,255],[407,236,431,241,431,263,407,258],
        [443,242,464,248,464,272,443,266],[476,251,492,258,492,280,476,273],
        [503,261,514,267,514,288,503,283],[522,275,530,280,530,302,522,296]
      ],
      prongs: [[69,331,4,363],[94,344,5,383],[134,355,5,402],[178,361,6,412],
        [229,365,7,418],[282,369,7,422],[338,369,7,422],[391,366,7,418],
        [443,361,6,412],[488,354,5,403],[526,343,5,383],[551,331,4,365]]
    },
    'classic-tennis': {
      outline: `M48 301 C54 256 166 226 283 224 L292 211 L340 214 Q348 196 356 210
        Q356 219 345 223 C462 225 567 256 574 302 L572 342
        C556 389 433 414 310 414 C187 414 65 389 49 342 Z
        M77 311 C98 280 196 263 289 262 L290 266 H349 L352 261
        C445 263 520 283 544 312 C515 349 409 372 310 372 C204 372 105 350 77 311Z`,
      rounds: [[59,309,10,7],[64,327,9,13],[71,343,8,14],[85,355,9,15],
        [105,366,12,16],[135,375,14,17],[171,382,16,18],[209,387,17,18],
        [248,391,18,18],[289,393,18,18],[330,393,18,18],[371,391,18,18],
        [410,387,17,18],[448,382,16,18],[483,375,14,17],[512,366,12,16],
        [535,355,10,15],[551,343,8,14],[559,329,8,13],[561,311,9,7],
        [86,287,6,10],[104,276,8,11],[126,267,9,11],[151,259,10,11],
        [179,253,10,11],[209,249,11,11],[242,246,11,11],[273,244,10,11],
        [367,244,10,11],[397,247,11,11],[427,251,11,11],[455,257,10,11],
        [480,264,9,11],[502,271,8,11],[522,281,7,11],[537,292,6,10]]
    },
    'alternating-tennis': {
      outline: `M46 295 C51 250 163 221 282 221 L288 210 L337 209 Q346 194 353 207
        Q354 218 344 220 C470 222 565 254 573 292 L571 337
        C553 390 433 417 311 417 C181 417 58 391 47 337 Z
        M80 307 C104 277 199 259 281 259 L282 265 H349 L351 258
        C446 261 520 281 538 309 C502 348 405 370 310 369 C205 370 116 348 80 307Z`,
      steps: [[67,325,94,340,94,375,67,357],[141,357,197,366,192,405,141,396],
        [264,374,335,374,335,413,264,413],[411,369,468,361,470,399,414,408],
        [521,345,549,326,550,357,523,376],[85,268,104,259,104,282,85,292],
        [135,245,157,241,157,263,135,270],[199,234,231,231,231,253,199,257],
        [368,231,402,233,402,254,368,252],[445,240,468,246,468,269,445,263],
        [505,259,521,267,521,290,505,282]],
      rounds: [[62,317,10,12],[118,369,16,20,-19],[229,391,21,21],
        [370,392,22,21],[495,371,16,21,19],[559,321,9,13],
        [116,267,9,11],[177,248,11,12],[255,242,13,12],[425,247,11,12],
        [488,263,9,11],[535,283,7,10]]
    },
    'emerald-tennis-wear': {
      outline: `M156 227 L185 186 L197 184 C250 202 386 309 462 392
        Q486 418 472 441 L451 475 C408 401 253 276 156 227Z`,
      steps: [[162,222,188,188,201,192,176,226],[180,227,206,194,215,198,190,233],
        [191,232,218,200,238,211,211,246],[216,248,244,214,270,231,242,266],
        [248,271,276,236,306,257,277,292],[284,296,313,263,343,284,313,322],
        [321,326,351,291,377,314,349,351],[358,357,386,324,413,345,384,382],
        [392,389,420,355,442,376,414,410],[421,417,447,383,462,400,436,434],
        [441,440,467,407,475,423,452,458]]
    },
    'classic-tennis-wear': {
      outline: `M162 230 Q164 200 188 190 C257 194 438 362 448 434 Q448 474 402 487
        Q430 445 401 398 C382 364 343 324 315 301 C264 257 190 205 162 230Z`,
      rounds: [[180,206,7,9],[201,206,11,11],[223,216,13,12],[248,230,14,13],
        [275,247,14,14],[300,266,15,14],[325,286,15,15],[349,309,15,15],
        [371,332,15,15],[394,356,14,15],[413,381,12,14],[427,405,11,13],[435,433,9,13]]
    },
    'alternating-tennis-wear': {
      outline: `M170 226 Q170 173 229 184 C306 224 416 353 421 439 Q421 491 348 501
        C450 442 269 209 170 226Z`,
      steps: [[182,198,209,183,229,189,207,211],[248,236,268,217,301,246,282,266],
        [321,311,344,290,373,324,351,345],[375,390,405,378,416,415,389,430],
        [378,484,395,469,414,463,385,490]],
      rounds: [[239,214,17,15],[312,281,18,18],[377,360,17,19],[405,445,13,15]]
    },
    'emerald-eternity': {
      outline: `M82 322 L94 273 L122 232 L173 193 L235 163 L299 144 L368 135 L428 142 L472 160 L501 187 L532 280 Q522 401 355 459 Q220 504 134 443 L109 404 Z
        M170 355 Q271 269 377 261 Q422 259 445 270 C396 336 273 382 170 355Z`,
      steps: [[88,313,100,288,126,361,114,393],[102,276,127,245,154,325,128,361],
        [136,239,174,208,201,286,161,320],[183,201,233,178,260,257,210,282],
        [244,174,299,155,325,239,271,253],[310,153,364,144,394,232,338,237],
        [377,144,421,150,454,236,407,231],[435,155,471,170,497,250,466,239],
        [479,181,498,195,524,278,507,258],[174,365,193,369,217,439,194,430],
        [203,373,228,377,249,449,222,441],[243,378,280,375,297,450,261,451],
        [294,372,332,361,350,433,313,446],[345,355,383,337,400,404,365,426],
        [395,329,420,308,439,371,413,394],[431,300,446,284,466,339,450,360],
        [454,278,467,274,485,315,475,329]]
    },
    'round-eternity': {
      outline: `M94 354 C105 251 253 119 387 133 Q512 137 519 247 C505 379 305 544 144 450 Q105 426 94 354Z
        M155 379 C162 273 354 153 456 215 C470 313 273 493 155 379Z`,
      prongs: [[112,306,8],[139,261,8],[179,218,8],[233,180,8],[290,153,9],[352,140,8],[408,141,8]],
      rounds: [[119,356,19,23],[137,302,20,26],[171,260,24,27,30],
        [216,218,25,26],[268,188,27,25],[326,166,28,25],[387,160,27,23,21],
        [445,170,22,22],[482,195,17,18],[499,235,14,14],[500,277,12,14],
        [479,319,11,15,24],[458,361,10,15,35],[427,396,9,16,42],
        [378,430,10,17,55],[326,457,10,18,65],[275,469,18,9],[227,468,14,9],
        [189,457,13,9],[151,438,14,12],[128,404,15,16],
        [199,426,8,20,-50],[244,437,17,12,20],[290,432,18,12],
        [335,414,18,13,-16],[381,387,19,13,-38],[418,354,18,12,-47],
        [445,315,16,10,-66],[462,274,9,18]]
    },
    'baguette-eternity-band': {
      side: 508,
      outline: `M47 215 C47 144 456 144 457 215 L456 259 C450 332 52 332 48 260 Z
        M112 232 C175 201 334 201 396 231 Q256 266 112 232Z`,
      steps: [[51,231,84,246,84,281,51,263],[89,248,137,257,137,295,89,283],
        [142,258,205,264,205,303,142,296],[210,264,286,264,286,303,210,303],
        [291,264,355,258,355,296,291,303],[360,257,410,247,410,284,360,295],
        [415,245,448,231,448,264,415,281]]
    },
    'oval-diamond-hoops': {
      side: 508,
      outline: `M155 74 L178 79 Q189 64 201 80 C244 158 245 443 165 443
        C76 443 90 84 143 74Z M164 91 L175 92 L180 108 C214 183 209 406 162 419
        C114 395 119 141 164 91Z`,
      repeat: 173,
      rounds: [[148,81,8,5],[141,94,9,7],[135,111,9,7],[129,130,9,8],
        [123,151,9,9],[119,172,9,9],[116,194,9,9],[113,216,9,9],[112,239,9,9],
        [112,262,9,9],[112,284,9,9],[113,306,9,9],[115,328,9,9],[118,349,9,9],
        [122,369,9,8],[127,386,8,7],[133,402,8,7],[139,417,8,6],[146,429,7,5]]
    },
    'pear-diamond-drops': {
      side: 508,
      outline: `M153 167 H173 V193 Q195 214 171 233 L163 242 L151 232
        Q131 214 153 193Z M154 201 Q143 211 153 220Z M172 201 Q182 211 172 220Z`,
      repeat: 182,
      prongs: [[137,106,8,159],[190,106,8,159],[111,383,11,0,7],[208,383,11,0,8]]
    }
  };

  function traceSetting(ctx, setting) {
    const { side = 622, outline, rounds = [], steps = [], prongs = [], repeat } = setting;
    ctx.save();
    ctx.scale(200 / side, 200 / side);
    ctx.fillStyle = 'red';
    function oval(x, y, rx, ry = rx, angle = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle * Math.PI / 180, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const shift of repeat ? [0, repeat] : [0]) {
      ctx.translate(shift, 0);
      ctx.fill(new Path2D(outline), 'evenodd');
      ctx.globalCompositeOperation = 'destination-out';
      for (const stone of rounds) oval(...stone);
      for (const coords of steps) ctx.fill(new Path2D('M' + coords.join(' ') + 'Z'));
      ctx.globalCompositeOperation = 'source-over';
      for (const mount of setting.mounts || []) oval(...mount);
      for (const [x, y, radius, bottom, offset = 0] of prongs) {
        oval(x + (shift ? offset : 0), y, radius);
        if (bottom) oval(x, bottom, radius);
      }
      ctx.globalCompositeOperation = 'destination-out';
      for (const gem of setting.gems || []) oval(...gem);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  }

  // A soft fringe for warm pixels at the band edge. Fall off before the
  // cast shadow so the background never acquires a hard, coloured outline.
  function edgeWeight(mask, index, width) {
    let distance = 16;
    for (let dy = -3; dy <= 3; dy++) {
      const row = index + dy * width * 4;
      for (let dx = -3; dx <= 3; dx++) {
        if (mask[row + dx * 4 + 3] >= 128) distance = Math.min(distance, dx*dx + dy*dy);
      }
    }
    return clamp((4 - Math.sqrt(distance)) / 2.5);
  }

  function softShadow(product, worn = false) {
    return !worn && product.id === 'marquise-diamond-ring';
  }

  // This photograph includes a warm, ring-shaped reflection on the table.
  // Lift only the backdrop, keeping the small contact shadow below the tip.
  // Use the same lighting pass for the original metal and every new finish.
  function softenMarquiseShadow(ctx) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const table = new Path2D(`M0 204 H49 C46 263 95 270 177 272 Q186 331 230 373
      Q229 389 241 390 Q253 389 253 373 Q293 333 301 270
      C407 257 453 249 452 204 H508 V508 H0Z`);
    ctx.clip(table);
    const fade = ctx.createLinearGradient(0, 204, 0, 451);
    for (const [t,a] of [[0,0],[.26,.84],[.58,.85],[.82,.74],[1,0]]) {
      fade.addColorStop(t, 'rgba(238,232,226,' + a + ')');
    }
    ctx.fillStyle = fade;
    ctx.fillRect(0, 204, 508, 247);
    ctx.translate(241,389);
    ctx.scale(1,.24);
    const contact = ctx.createRadialGradient(0,0,0,0,0,38);
    contact.addColorStop(0,'rgba(63,47,37,.21)');
    contact.addColorStop(1,'rgba(63,47,37,0)');
    ctx.fillStyle = contact;
    ctx.fillRect(-38,-38,76,76);
    ctx.restore();
    // Neutralise the reflected arcs inside the band as well.
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.fillStyle = 'rgba(238,232,226,.65)';
    ctx.fill(new Path2D('M103 236 Q148 225 178 225 L176 239 Q128 240 103 236Z M300 217 Q366 215 396 221 Q368 229 302 236Z'));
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
    const sourceMetal = (product.original ?? product).metal;
    const yellow = sourceMetal.endsWith('Yellow Gold');
    const warm = yellow || product.original?.metal.endsWith('Rose Gold');
    const view = product.id + (worn ? '-wear' : '');
    const setting = settings[view];
    const silhouette = !worn && bands[product.id];
    const calibrated = worn && product.alternate.startsWith('wear/');
    if (calibrated) window.drawWearSetting(ctx, product.id);
    else if (setting) traceSetting(ctx, setting);
    else if (worn) traceOnBody(ctx, product.id);
    else if (!silhouette) for (const [width, path] of guides[product.id]) {
      // Allow the colour key to follow narrow gold links beyond the line centre.
      ctx.lineWidth = width + (!worn && yellow && product.color === 'Colorless' ? 8 : 0);
      ctx.stroke(new Path2D(path));
    }
    if (silhouette) {
      const [width, path] = silhouette;
      if (product.id === 'cognac-oval') {
        ctx.lineWidth = 3;
        ctx.stroke(new Path2D('M44 90v10M68 82v21M134 83v20M156 91v9'));
      }
      ctx.save();
      ctx.scale(200 / width, 200 / width);
      ctx.fillStyle = 'red';
      // Shanks and prongs are solid, overlapping parts. Fill each independently:
      // even-odd or opposite winding would punch a hole at the joint.
      for (const part of path.match(/M[^M]+/g)) ctx.fill(new Path2D(part));
      ctx.restore();
    }
    if (!calibrated && bezels[view]) traceBezels(ctx, bezels[view]);
    const mask = ctx.getImageData(0, 0, side, side).data;
    ctx.drawImage(source, 0, 0, 200, 200);
    if (softShadow(product, worn)) softenMarquiseShadow(ctx);
    const frame = ctx.getImageData(0, 0, side, side);
    const rgb = frame.data;
    const original = rgb.slice();
    const fineLinks = !!bezels[view] || product.id === 'pear-diamond-pendant';
    const ringEdges = !!silhouette && warm && product.color !== 'Colorless';
    const studioGold = !worn && yellow && product.color === 'Colorless';
    const goldEdges = studioGold && !!setting;
    const { tone, neutral } = finishes[product.metal];
    const sourceFinish = finishes[sourceMetal];
    const relative = neutral && sourceFinish.neutral;
    const offsets = relative ? tone.map((v, c) => v - sourceFinish.tone[c]) : tone;
    for (let i = 0; product.original && i < rgb.length; i += 4) {
      if (!mask[i + 3] && !ringEdges && !goldEdges) continue;
      const r = rgb[i], g = rgb[i+1], b = rgb[i+2];
      const light = .27*r + .63*g + .1*b;
      const chroma = r - b;
      // Colour separation for gold, local contrast for fine links against skin or linen.
      const contrast = Math.max(Math.abs(g - original[i-7]), Math.abs(g - original[i+9]),
        Math.abs(g - original[i-8*side+1]), Math.abs(g - original[i+8*side+1])) || 0;
      let coverage;
      if (calibrated) {
        // Rose gold shares skin tones. Use the tight prong mask and local contrast there.
        const metalKey = yellow ? clamp((g-b-(r-g)*.66-2)/18)
          : warm ? clamp((contrast-10)/20) : clamp((48-r+g)/25);
        coverage = metalKey * clamp((contrast-3)/12) * clamp((light-35)/38);
      } else if (mask[i+2] === 255) {
        coverage = 1;
      } else if (studioGold) {
        // Fade only mixed edge pixels, and keep smooth beige shadows off links.
        coverage = clamp((chroma - 13) / 13);
        if (fineLinks) {
          const detail = g - (original[i-7] + original[i+9] + original[i-8*side+1] + original[i+8*side+1])/4;
          coverage *= clamp((Math.abs(detail)-1)/6) * clamp((chroma-16)/12);
        }
      } else if (setting) {
        // Suppress skin visible between the small prongs on wrist photos.
        if (worn && !warm && (product.category !== 'rings' || product.eternityBand)) coverage = clamp((43 - (r - g)) / 18);
        else if (setting.fine) {
          // Smooth table beneath the small rivière links.
          coverage = clamp((contrast - 5) / 15) * clamp((14 - (r - g)) / 9);
          if (i / 4 / side < 39 && (i / 4) % side > 235 && (i / 4) % side < 271) coverage = 1;
        }
        else if (!worn && (product.tennisBracelet || product.eternityBand)
          && product.id !== 'baguette-eternity-band' && light > 202 && light < 237 && chroma > 8) {
          // Exclude the flat beige backdrop in the gaps between scalloped links.
          coverage = Math.max(clamp(contrast / 6), clamp(Math.abs(light - 220) / 18));
        }
        else coverage = 1;
      } else if (fineLinks) {
        // A chain link is a local ridge or groove. Looking on both sides
        // rejects skin which merely happens to be next to a bright link.
        if (worn) {
          let ridge = 0;
          for (const step of [2, 3, 2 * side, 3 * side, 2 * side - 2, 2 * side + 2]) {
            const a = g - original[i+1-step*4];
            const b = g - original[i+1+step*4];
            ridge = Math.max(ridge, Math.min(a,b), Math.min(-a,-b) * (yellow ? .3 : 1));
          }
          coverage = clamp((ridge - 3) / 12);
          if (!yellow) coverage *= clamp((61 - (r - g)) / 17);
        } else coverage = clamp((contrast-4)/13);
      } else if (mask[i] === 255) {
        coverage = worn && !warm && (product.category !== 'rings' || product.eternityBand) ? clamp((contrast-3)/12 + (45-chroma)/32) : 1;
      } else {
        coverage = warm ? clamp((chroma-13)/20) : clamp((208-light)/30 + contrast/36);
      }
      let alpha = mask[i+3]/255 * coverage;
      if (goldEdges && alpha < 1 && chroma > 20 && g - b > (r - g) * .75) {
        const edge = edgeWeight(mask, i, side);
        alpha = Math.max(alpha, edge * clamp((chroma - 20) / 13));
      }
      if (ringEdges && alpha < 1 && chroma > 15) {
        // Recover mixed metal/background pixels along the band, staying
        // outside the coloured centre stone and its reflected facets.
        const x = (i / 4) % side, y = Math.floor(i / 4 / side);
        const outside = yellow ? x < 191 || x > 424
          : product.id === 'pink-radiant' ? x < 201 || x > 411 : x < 217 || x > 409;
        const top = yellow ? y >= 165 && y <= 195 && (x <= 202 || x >= 414)
          : product.id === 'pink-radiant' && y >= 135 && y <= 164 && (x <= 212 || x >= 404);
        if (top || (outside && y >= 248 && y <= 415)) {
          const fade = top ? 1 : clamp((409 - y) / 16);
          alpha = Math.max(alpha, fade * edgeWeight(mask, i, side) * clamp((chroma - 15) / 9));
        }
      }
      // Preserve the actual reflected light when the source already shows a
      // white metal. On gold, retain just a trace of the room or skin colour.
      const level = light / 255;
      const response = neutral ? 4 * level * (1 - level) : clamp((255-light)/50) * clamp(light/90);
      // A reflected gold edge should never be more saturated than the
      // source, especially where a fine chain meets its shadow.
      const strength = studioGold && !neutral ? Math.min(response, chroma / 59) : response;
      const tint = neutral && !relative ? (worn ? .09 : .04) : 0;
      for (let c = 0; c < 3; c++) {
        const channel = rgb[i+c];
        const base = relative ? channel : light + tint * (channel - light);
        rgb[i+c] += alpha * (base + offsets[c] * strength - channel);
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
      if (product.original || softShadow(product, worn)) url = await preview(product, worn, resolution);
      const next = new Image();
      next.src = url || original;
      await next.decode();
      if (pending.get(image) !== request || !image.isConnected) return;
      const stage = image.closest('.piece-stage');
      if (stage && stage.dataset.view === image.dataset.galleryView && image.src !== next.src &&
          image.naturalWidth && !stage.querySelector('.finish-fade') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const previous = image.cloneNode();
        previous.style.maskImage = getComputedStyle(image).maskImage;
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

  window.VelinMetal = { options, finishes, settingCost, variant, show, softShadow };
})();
