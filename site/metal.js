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
      [[13,'M43 126C60 173 174 124 155 65'],[3.5,'M34 120C31 71 129 18 157 60M48 124C48 87 126 43 146 68']],
      [[2.3,'M68 134Q84 118 98 112M71 139Q85 123 101 118']]
    ],
    'emerald-eternity': [
      [[5,'M28 105Q85 27 157 58M36 130Q89 66 165 82M45 140Q105 180 167 99M42 117Q110 144 157 83'],[10,'M33 111L45 139M162 70L164 101']],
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
      [[14,'M59 70C94 43 94 169 54 136M132 70C168 43 168 169 128 136'],[4,'M55 64Q25 95 48 140M66 70Q44 95 59 140M128 64Q98 95 121 140M139 70Q117 95 132 140']],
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
  const pending = new WeakMap();
  const previews = new Map();

  // Stone centres, half-widths and half-heights on the 200-unit photo grid.
  // Rows follow the setting centreline so changing width does not change length.
  const row = (radius, ...points) => ({ radius, points });
  const pair = (x, y, w, h, shape) => [[x,y,w,h,shape],[200-x,y,w,h,shape]];
  const studs = (x,y,w,h,n) => [pair(x,y,w,h,n), [[93,137,w*.29,h*.29,n]]];
  const tennisRow = (r, worn) => [[row(r,20,99,26,111,42,119,68,125,100,127,132,125,158,119,174,111,180,99)], [worn]];
  const stones = {
    'cognac-oval': [[[101,92,34,49]], [[82,98,15,21]]],
    'yellow-cushion': [[[99,92,38,40,4]], [[88,103,17,18,4]]],
    'emerald-solitaire': [[[102,92,31,46,10]], [[86,103,14,19,8]]],
    'pink-radiant': [[[99,93,35,49,8]], [[89,100,16,22,6]]],
    'marquise-diamond-ring': [[[95,96,26,57]], [[103,92,10,19,3]]],
    'round-studs': studs(56,102,36,37,2),
    'oval-studs': studs(59,98,32,47,2),
    'emerald-studs': studs(58,99,29,42,9),
    'cushion-studs': studs(56,98,35,36,5),
    'round-diamond-pendant': [[[100,175,16,16]], [[111,143,5,5]]],
    'pear-diamond-pendant': [[[100,176,16,21,3]], [[102,149,8,11,3]]],
    'diamond-cuff': [pair(65,117,10,10), [[88,79,5,5],[123,90,5,5]]],
    'bezel-diamond-bracelet': [[[41,129,6,6],[100,143,6,6],[159,129,6,6]], [[72,81,4,4],[109,91,4,4],[146,102,4,4]]],
    'diamond-station-necklace': [
      [[43,145,6,6],[69,163,6,6],[100,171,6,6],[132,163,6,6],[157,145,6,6]],
      [[54,110,3,3],[76,127,3,3],[104,135,3,3],[132,127,3,3],[154,110,3,3]]
    ],
    'pear-diamond-drops': [
      [...pair(64,52,15,15), ...pair(64,128,24,34,3)],
      [[102,100,6,6],[102,130,10,14,3]]
    ],
    'emerald-diamond-drops': [pair(66,141,19,27,8), [[118,139,9,12,8]]],
    'round-eternity': [[row(10,41,123,46,102,61,83,81,67,105,56,131,53,150,62)], [row(4,70,136,82,124,99,114)]],
    'emerald-eternity': [[row(18,34,114,52,93,79,76,108,66,133,64,158,71)], [row(6,71,118,84,108,101,98)]],
    'oval-half-eternity': [[row(17,40,103,60,86,80,78,102,71,125,69,145,72,162,81)], [row(6,79,115,91,102,108,91)]],
    'baguette-eternity-band': [[row(11,22,98,45,106,82,111,123,110,158,104,177,96)], [row(6,63,68,89,80,117,99)]],
    'classic-tennis': tennisRow(7,row(5,54,67,68,68,89,79,112,96,132,119,140,140,135,151)),
    'emerald-tennis': tennisRow(10,row(9,56,66,84,82,114,104,148,145)),
    'alternating-tennis': tennisRow(9,row(6,57,67,73,68,95,84,116,107,130,137,123,155)),
    'diamond-riviere-necklace': [
      [row(6,20,92,24,121,42,148,66,166,100,175,134,166,158,148,176,121,180,92)],
      [row(4,15,49,32,84,59,111,88,128,107,131,132,125,162,103,178,74,182,50)]
    ],
    'pave-huggie-hoops': [
      [row(10,61,70,50,82,46,104,50,125,57,137),row(10,135,70,124,82,120,104,124,125,131,137)],
      [row(4,94,124,94,139,92,149)]
    ],
    'oval-diamond-hoops': [
      [row(5,59,34,50,55,45,101,49,146,59,170),row(5,127,34,118,55,113,101,117,146,127,170)],
      [row(2.5,92,82,87,107,89,136,93,148)]
    ]
  };

  function resizeStones(frame, product, worn) {
    // At similar proportions the linear scale follows the cube root of weight.
    const scale = Math.cbrt(product.weightRatio);
    const side = frame.width;
    const unit = side / 200;
    const source = frame.data.slice();
    const target = frame.data;
    const sample = (index, x, y) => {
      x = Math.max(0, Math.min(side - 1.001, x));
      y = Math.max(0, Math.min(side - 1.001, y));
      const ix = Math.floor(x), iy = Math.floor(y);
      const a = 4 * (iy * side + ix), b = a + 4 * side;
      const fx = x - ix, fy = y - iy;
      for (let k = 0; k < 3; k++) {
        const top = source[a+k]*(1-fx) + source[a+k+4]*fx;
        const bottom = source[b+k]*(1-fx) + source[b+k+4]*fx;
        target[index+k] = top*(1-fy) + bottom*fy;
      }
    };
    for (const zone of stones[product.id][Number(worn)]) {
      const [cx,cy,w,h,power=2] = zone.points ? [0,0,zone.radius,zone.radius] : zone;
      const path = zone.points || [cx,cy];
      const xs = path.filter((_,i) => i%2 === 0), ys = path.filter((_,i) => i%2);
      const outer = 1.72;
      const left = Math.max(0, Math.floor((Math.min(...xs)-outer*w)*unit));
      const top = Math.max(0, Math.floor((Math.min(...ys)-outer*h)*unit));
      const right = Math.min(side, (Math.max(...xs)+outer*w)*unit);
      const bottom = Math.min(side, (Math.max(...ys)+outer*h)*unit);
      for (let j=top; j<bottom; j++) for (let i=left; i<right; i++) {
        const x=i/unit, y=j/unit;
        let dx=x-cx, dy=y-cy, nearest=Infinity;
        for (let n=2; n<path.length; n+=2) {
          const ax=x-path[n-2], ay=y-path[n-1];
          const vx=path[n]-path[n-2], vy=path[n+1]-path[n-1];
          const u=clamp((ax*vx+ay*vy)/(vx*vx+vy*vy));
          const rx=ax-u*vx, ry=ay-u*vy, distance=rx*rx+ry*ry;
          if (distance<nearest) { nearest=distance; dx=rx; dy=ry; }
        }
        const r = (Math.abs(dx/w)**power + Math.abs(dy/h)**power)**(1/power);
        if (r >= outer) continue;
        // Match the surrounding band or skin continuously outside the setting.
        const factor = r <= scale ? 1/scale-1 : (1-scale)*(outer-r)/((outer-scale)*r);
        sample(4*(j*side+i),i+dx*factor*unit,j+dy*factor*unit);
      }
    }
  }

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
    const yellow = product.original?.metal === '18k Yellow Gold';
    const warm = yellow || product.original?.metal === '18k Rose Gold';
    if (product.original) for (const [width, path] of guides[product.id][Number(worn)]) {
      // Allow the colour key to follow narrow gold links beyond the line centre.
      ctx.lineWidth = width + (!worn && yellow && product.color === 'Colorless' ? 8 : 0);
      ctx.stroke(new Path2D(path));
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
      if (worn) {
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
    if (product.weightRatio && product.weightRatio !== 1) resizeStones(frame, product, worn);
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
    const key = [product.id, product.metal, product.carats, worn, resolution].join('/');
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
      if (product.original || (product.weightRatio && product.weightRatio !== 1)) url = await preview(product, worn, resolution);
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
      image.dataset.carats = product.carats || '';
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
