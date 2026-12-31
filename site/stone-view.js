// The studio photo is a texture for the interactive size view. Coordinates use
// a 600-unit square independent of screen density and thumbnail resolution.
(() => {
  'use strict';
  const { products } = window.VelinData;
  const tennis = window.VelinTennis;

  // Projected centre of the row of settings: x, y, radii, shear and the
  // centreline radius in thousandths at 15° intervals, clockwise from right.
  const paths = {
    'silver-yellow': [298.5, 306, 253.5, 89.5, 0,
      [938, 906, 857, 804, 763, 739, 737, 752, 782, 825, 872, 914, 941, 940, 937, 934, 928, 872, 851, 895, 914, 914, 921, 937]],
    'silver-white': [298.5, 300.5, 262.5, 92.5, 0,
      [937, 903, 854, 802, 761, 738, 737, 753, 780, 823, 871, 914, 941, 940, 936, 933, 926, 870, 852, 895, 913, 915, 922, 937]],
    'silver-wide': [299.5, 304, 256.5, 84.5, 0,
      [912, 891, 845, 793, 750, 721, 704, 712, 746, 794, 847, 894, 915, 880, 821, 790, 789, 795, 805, 775, 778, 788, 822, 880]],
    'four-prong-tennis-necklace-white': [297.5, 296, 184.5, 273, 0,
      [963, 963, 964, 970, 979, 980, 976, 977, 975, 967, 960, 960, 962, 966, 972, 973, 967, 956, 954, 963, 974, 979, 974, 966]],
    'four-prong-tennis-necklace-yellow': [295.5, 294, 165.5, 279, 0,
      [967, 963, 966, 973, 980, 982, 979, 979, 976, 974, 969, 965, 964, 962, 961, 959, 955, 950, 954, 961, 970, 976, 974, 971]],
    'four-prong-tennis-necklace-rose': [295.5, 297.5, 173.5, 280.5, 0,
      [967, 968, 972, 976, 977, 977, 974, 973, 970, 967, 964, 962, 962, 959, 959, 960, 959, 956, 957, 964, 970, 974, 972, 968]],
    'radiant-eternity-ring-white': [294, 290, 165, 239, -0.09,
      [736, 737, 734, 753, 778, 819, 838, 815, 793, 770, 749, 741, 740, 730, 744, 756, 786, 816, 847, 862, 851, 827, 800, 768]],
    'three-row-diamond-bracelet-white': [299, 308.5, 247, 95, 0,
      [613, 632, 649, 624, 581, 555, 544, 556, 596, 639, 656, 633, 612, 630, 816, 893, 863, 818, 786, 811, 856, 884, 810, 628]],
    'emerald-round-tennis-bracelet-yellow': [299.5, 305, 253.5, 92.5, 0,
      [934, 914, 870, 814, 766, 726, 717, 723, 758, 808, 865, 909, 936, 921, 884, 838, 795, 761, 791, 778, 777, 815, 864, 910]],
    'emerald-round-tennis-bracelet-white': [298, 304, 257, 91.5, 0,
      [940, 927, 885, 825, 770, 736, 716, 736, 775, 828, 884, 921, 935, 914, 881, 845, 805, 772, 804, 803, 806, 845, 885, 919]],
    'emerald-eternity-ring-white': [295.5, 281, 162.5, 234, -0.1,
      [702, 712, 718, 743, 776, 817, 832, 825, 799, 768, 738, 720, 700, 705, 718, 744, 780, 814, 843, 854, 837, 795, 760, 723]],
    'emerald-bezel-bracelet-yellow': [298.5, 295, 256.5, 77.5, 0,
      [935, 910, 872, 830, 792, 763, 756, 769, 800, 838, 878, 913, 938, 917, 895, 862, 830, 788, 744, 780, 825, 855, 887, 913]],
    'oval-tennis-bracelet-white': [299.5, 306, 254.5, 99.5, 0,
      [931, 910, 872, 824, 777, 742, 730, 742, 771, 812, 853, 896, 924, 910, 870, 823, 773, 733, 749, 747, 766, 815, 866, 910]],
    'three-prong-graduated-necklace-yellow': [295.5, 295, 181.5, 273, 0,
      [963, 979, 992, 997, 987, 973, 965, 970, 980, 985, 983, 974, 960, 948, 950, 963, 970, 962, 963, 972, 979, 974, 956, 950]],
    'three-prong-graduated-necklace-white': [297.5, 298, 185.5, 276, 0,
      [955, 990, 1016, 1019, 1000, 974, 960, 970, 994, 1012, 1012, 989, 959, 945, 957, 976, 976, 959, 956, 965, 979, 982, 961, 944]],
    'oval-eternity-ring-white': [288.5, 287.5, 154.5, 234.5, -0.11,
      [727, 720, 730, 752, 774, 811, 835, 825, 800, 782, 770, 756, 753, 753, 766, 787, 817, 849, 876, 881, 856, 817, 782, 748]],
    'radiant-bezel-bracelet-yellow': [299, 305, 255, 95.5, 0,
      [935, 905, 858, 805, 758, 727, 715, 728, 761, 807, 860, 905, 936, 918, 874, 823, 771, 742, 775, 764, 773, 822, 872, 917]],
    'radiant-bezel-bracelet-rose': [299, 301.5, 256, 89, 0,
      [929, 916, 882, 844, 805, 778, 761, 771, 800, 835, 875, 910, 932, 908, 865, 818, 773, 740, 749, 740, 764, 804, 851, 897]],
    'emerald-tennis-bracelet-white': [299, 297, 264, 68, 0,
      [898, 872, 831, 789, 748, 721, 712, 725, 754, 793, 834, 874, 904, 879, 839, 807, 769, 725, 703, 718, 750, 785, 821, 866]],
    'graduated-diamond-necklace-yellow': [296, 292.5, 170, 277.5, 0,
      [959, 974, 984, 984, 977, 966, 959, 961, 970, 978, 980, 973, 960, 954, 959, 966, 962, 952, 954, 960, 968, 970, 960, 953]],
    'pear-eternity-ring-white': [295, 281, 156, 225, -0.09,
      [706, 715, 711, 740, 781, 819, 832, 825, 788, 758, 723, 704, 693, 721, 736, 762, 794, 827, 847, 847, 831, 797, 755, 717]],
    'pear-cluster-bracelet-yellow': [299, 294.5, 255, 88.5, 0,
      [926, 921, 890, 853, 814, 787, 785, 784, 816, 855, 888, 918, 927, 902, 868, 823, 780, 751, 739, 747, 776, 815, 857, 893]],
    'east-west-emerald-bracelet-yellow': [297.5, 296.5, 257.5, 84, 0,
      [927, 906, 865, 808, 754, 718, 705, 717, 755, 808, 865, 910, 932, 910, 871, 818, 761, 719, 753, 754, 752, 800, 853, 896]],
    'bezel-diamond-bracelet-yellow': [299, 305, 250, 98, 0,
      [940, 920, 886, 838, 795, 763, 752, 763, 793, 837, 883, 919, 942, 922, 877, 825, 783, 749, 774, 761, 770, 811, 866, 918]],
    'bezel-diamond-bracelet-white': [297.5, 304, 255.5, 91, 0,
      [935, 911, 873, 832, 791, 768, 762, 777, 803, 836, 869, 906, 931, 915, 890, 839, 798, 760, 746, 758, 793, 833, 885, 918]],
  };

  function profile(p) {
    if (p.family === 'three-prong-graduated-necklace' && p.metal.includes('Rose')) return p.family + '-white';
    if (['emerald-tennis-bracelet', 'pear-eternity-ring', 'emerald-eternity-ring'].includes(p.family)) return p.family + '-white';
    if (tennis.classic(p)) return p.sku === 'S009' ? 'silver-wide' : 'silver-' + p.tone.toLowerCase();
    return p.family + '-' + (p.tone || p.metal.split(' ')[1]).toLowerCase();
  }

  // Match a photograph to the largest stone shown with that setting. Only
  // compare dimensions of a single stone, never total ct across types of piece.
  function size(p) {
    const graduated = p.family.includes('graduated') && p.family.includes('necklace');
    if (graduated || tennis.classic(p)) {
      // For a similar continuous row, mass ~ count * d^3 and count ~ length/d.
      // This dimensionless proxy is never used as a measured diameter or price.
      const relative = Math.sqrt(p.ct / (Number(p.measure) || 1));
      return { x:relative, y:relative, estimated:true };
    }
    const match = /^(\d+(?:\.\d+)?)(?:×(\d+(?:\.\d+)?))?(?=$| mm| |\/)/.exec(p.diameter);
    if (!match || p.diameter.includes(' ct')) return null;
    const a = Number(match[1]), b = Number(match[2] || match[1]);
    return { x:Math.min(a,b), y:Math.max(a,b) };
  }

  const layouts = new Map();
  const groups = new Map();
  for (const p of products) {
    if (!p.family || tennis.gold(p)) continue;
    // Both gold finenesses use the same studio frame for a given colour.
    const key = p.family + '/' + (p.tone ? 'silver-' + p.tone : p.metal.split(' ')[1]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }
  for (const group of groups.values()) {
    if (new Set(group.map(p => p.ct)).size < 2) continue;
    const sizes = group.map(size);
    if (!sizes.every(Boolean)) continue;
    const maxX = Math.max(...sizes.map(s => s.x));
    const maxY = Math.max(...sizes.map(s => s.y));
    for (const [i,p] of group.entries()) {
      const s = sizes[i];
      const path = paths[profile(p)];
      const kind = path ? 'row' : p.family === 'round-four-prong-solitaire' ? 'ring'
        : p.family.endsWith('-studs') ? 'pair'
        : p.itemType === 'Pendants' || p.family === 'round-solitaire-necklace' || p.family === 'eleven-stone-cross-pendant' ? 'pendant'
        : 'photo';
      layouts.set(p.sku, { kind, path, sx:s.x / maxX, sy:s.y / maxY, estimated:!!s.estimated });
    }
  }

  function smooth(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }

  // Y of the joint between chain and setting. The chain stays in place above
  // the joint even as the head and its contact shadow change size.
  const suspension = {
    'radiant-solitaire-pendant': 318, 'round-solitaire-pendant': 289,
    'round-bezel-pendant': 303, 'pear-bezel-pendant': 331,
    'emerald-bezel-pendant': 326, 'radiant-bezel-pendant': 330,
    'heart-solitaire-pendant': 335, 'oval-solitaire-pendant': 325,
    'pear-solitaire-pendant': 306, 'emerald-solitaire-pendant': 311,
    'round-solitaire-necklace': 407, 'eleven-stone-cross-pendant': 165
  };

  function projection(p, layout) {
    const { sx, sy, kind, path } = layout;
    if (kind === 'row') return rowProjection(p, path, sx, sy);
    if (kind === 'ring') {
      // Keep the shank fixed. Blend only the shoulders into the four prongs.
      return (x,y,uv) => {
        const dx = x - 225, dy = y - 184;
        const radius = Math.sqrt(dx*dx + dy*dy);
        const edge = 105 * sx;
        const shift = Math.min(radius / edge, 1) * 105 * (1 - sx)
          * smooth((212 - radius) / (212 - edge)) / Math.max(radius, .001);
        uv.x = x + dx * shift;
        uv.y = y + dy * shift;
      };
    }
    if (kind === 'pair') {
      // The base of both studs rests on a common plane. Keep a gap between
      // the settings and leave the studio background outside the pair intact.
      return (x,y,uv) => {
        const dx = x - 300, dy = y - 383;
        const u = Math.max(0, Math.abs(dx) - 20);
        const v = Math.abs(dy);
        uv.x = x + Math.sign(dx) * Math.min(u * (1/sx - 1), (300 - Math.abs(dx)) * .84);
        uv.y = y + Math.sign(dy) * Math.min(v * (1/sy - 1), (dy < 0 ? y : 600-y) * .93);
      };
    }
    const joint = suspension[p.family];
    // Two-point pendants attach at opposite edges of the diamond. Move the
    // lower ends of the chain without stretching the links above the setting.
    const span = p.family === 'round-solitaire-pendant' ? 71 :
      p.family === 'round-bezel-pendant' && p.metal.includes('Yellow') ? 45 : 10;
    return (x,y,uv) => {
      const dx = x - 300, dy = y - joint;
      const shift = Math.min(Math.abs(dx) * (1/sx - 1), (300 - Math.abs(dx)) * .8);
      const chain = Math.min(shift, span * (1-sx) * y / joint);
      uv.x = x + Math.sign(dx) * (chain + smooth((dy + 20) / 20) * (shift - chain));
      uv.y = y + Math.max(0, Math.min(dy * (1/sy - 1), (600-y) * .85));
    };
  }

  // Sample the photographed row along its projected centreline, keeping the
  // ellipse fixed. Scale across the setting and adjust pitch along the curve.
  function rowProjection(p, [cx,cy,rx,ry,shear,radii], sx, sy) {
    const necklace = p.itemType === 'Necklaces';
    const band = p.itemType === 'Rings';
    const across = p.family.includes('east-west') ? sx : sy;
    const pitch = p.family.includes('east-west') ? sy : sx;
    const quarter = Math.PI / 2;
    function center(angle) {
      const n = angle * 6 / quarter + 24, i = Math.floor(n);
      const a = radii[i % 24], b = radii[(i+1) % 24];
      return (a + (b-a) * (n-i)) / 1000;
    }
    return (x,y,uv) => {
      uv.x = x; uv.y = y;
      const dy = (y-cy)/ry, dx = (x-cx-shear*(y-cy))/rx;
      const r = Math.sqrt(dx*dx + dy*dy);
      if (r > 1.35 || r < .18) return;
      const angle = Math.atan2(dy,dx);
      const delta = r - center(angle);
      const edge = necklace ? .12 : .52;
      if (Math.abs(delta) > edge) return;
      const weight = smooth((edge - Math.abs(delta)) / (edge * .48));
      let sourceAngle = angle;
      if (necklace) {
        // Reuse a run of intermediate links between each pair of axes. Keep
        // the clasp at the top and the largest graduated stones at the bottom.
        const q = Math.floor(angle / quarter);
        const t = (angle / quarter - q) / pitch;
        const repeat = (1/pitch - 1) / 2;
        const start = (.99 - repeat) / 2;
        const fold = Math.max(0, Math.min(repeat, t - start - repeat));
        sourceAngle += ((q+t-2*fold)*quarter - angle) * weight;
      }
      const radius = center(sourceAngle) + delta * (1 + weight * (1/across - 1));
      let a = radius * Math.cos(sourceAngle), b = radius * Math.sin(sourceAngle);
      if (!necklace) {
        // The studio camera looks across the bracelet, or along a band standing
        // on its edge. Follow the front and back rows in projection so the
        // prongs remain parallel rather than radiating from the ellipse centre.
        const major = band ? dy : dx, minor = band ? dx : dy;
        const end = center(band ? Math.sign(major) * quarter : major < 0 ? Math.PI : 0);
        const t = major / end;
        const mix = smooth((1 - Math.abs(t)) / .36) * smooth(Math.abs(minor) / .48) * weight;
        if (mix > 0) {
          const along = t + (1/pitch - 1) * t * (1 - t*t) ** 3;
          const mid = center(band ? minor < 0 ? Math.PI : 0 : Math.sign(minor) * quarter);
          const depth = Math.sign(minor) * mid;
          const offset = minor - depth * Math.sqrt(1-t*t);
          const cross = depth * Math.sqrt(Math.max(0,1-along*along)) + offset / across;
          a += mix * ((band ? cross : along * end) - a);
          b += mix * ((band ? along * end : cross) - b);
        }
      }
      uv.x = cx + a * rx + shear * b * ry;
      uv.y = cy + b * ry;
    };
  }

  // Bilinear texture lookup at device resolution. Thumbnails share the same
  // geometry as the gallery and render only while their form is mounted.
  function render(img, p, layout, side) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = side;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, side, side);
    const frame = ctx.getImageData(0, 0, side, side);
    const out = frame.data, src = out.slice();
    const sample = projection(p, layout), uv = { x:0, y:0 };
    const step = 600 / side, stride = side * 4;
    for (let i=0, y=0; y<side; ++y) {
      const v = (y+.5) * step;
      for (let x=0; x<side; ++x, i+=4) {
        const u = (x+.5) * step;
        sample(u, v, uv);
        if (uv.x === u && uv.y === v) continue;
        const a = Math.min(side-1.001, Math.max(0, uv.x / step - .5));
        const b = Math.min(side-1.001, Math.max(0, uv.y / step - .5));
        const col = Math.floor(a), row = Math.floor(b);
        const j = row * stride + col * 4;
        const fx = a - col, fy = b - row;
        for (let c=j; c<j+3; ++c) {
          const top = src[c] + fx * (src[c+4] - src[c]);
          const bot = src[c+stride] + fx * (src[c+stride+4] - src[c+stride]);
          out[i+c-j] = top + fy * (bot-top);
        }
      }
    }
    ctx.putImageData(frame, 0, 0);
    return canvas;
  }

  const pending = new WeakMap();
  const displayed = new WeakMap();
  const cache = new Map();
  async function readyMask(node) {
    const url = getComputedStyle(node).maskImage.match(/^url\(["']?(.*?)["']?\)$/);
    if (!url) return;
    const mask = new Image();
    mask.src = url[1];
    await mask.decode();
  }

  async function mount(img, p, small = false, source = img?.getAttribute('src')) {
    if (!img) return;
    const changed = img.getAttribute('src') !== source;
    if (!img.isConnected) {
      if (changed) img.src = source;
      return;
    }

    const layout = layouts.get(p.sku);
    const request = {};
    pending.set(img, request);
    const active = () => img.isConnected && pending.get(img) === request;
    const previous = displayed.get(img);
    const scaled = layout && layout.kind !== 'photo' && (layout.sx !== 1 || layout.sy !== 1);
    // Geometry is shared only within the same family, photo and projection.
    const key = scaled && [p.family, profile(p), layout.kind, layout.sx, layout.sy, small, source].join('|');
    if (!changed && previous && previous.key === key && previous.canvas.isConnected) {
      previous.canvas.dataset.reference = p.sku;
      return;
    }

    // Decode the new finish and its mask without changing the displayed frame.
    // The original img remains the request owner until the entire swap is ready.
    let photo = img;
    let canvas;
    try {
      if (changed) {
        photo = img.cloneNode();
        photo.removeAttribute('data-stock-photo');
        photo.classList.remove('stone-source');
        photo.dataset.previewPending = '';
        photo.style.maskImage = '';
        photo.style.visibility = 'hidden';
        photo.style.position = 'absolute';
        photo.src = source;
        img.parentElement.append(photo);
      }
      if (changed || scaled || !img.complete) {
        await photo.decode();
        if (!active()) return;
      }
      if (scaled) {
        const side = Math.min(photo.naturalWidth, small ? 240 : 1120);
        let texture = cache.get(key);
        if (!texture) {
          texture = render(photo, p, layout, side);
          if (cache.size >= 12) cache.delete(cache.keys().next().value);
          cache.set(key, texture);
        }
        canvas = document.createElement('canvas');
        canvas.width = canvas.height = side;
        canvas.setAttribute('aria-hidden', 'true');
        canvas.className = 'stone-view';
        canvas.dataset.reference = p.sku;
        canvas.getContext('2d').drawImage(texture, 0, 0);
        canvas.style.visibility = 'hidden';
        img.parentElement.append(canvas);
        window.VelinStudio?.apply(canvas);
        if (!canvas.style.maskImage) {
          canvas.remove();
          canvas = null;
        }
      }
      if (canvas || changed) await readyMask(canvas || photo);
      if (!active()) return;
      previous?.canvas.remove();
      displayed.delete(img);
      if (changed) {
        photo.alt = img.alt;
        photo.removeAttribute('data-preview-pending');
        photo.setAttribute('data-stock-photo','');
        photo.style.position = '';
        photo.style.visibility = '';
        img.replaceWith(photo);
      }
      photo.classList.toggle('stone-source', !!canvas);
      if (canvas) {
        photo.after(canvas);
        displayed.set(photo, {canvas, key});
        canvas.style.visibility = '';
      }
    } catch {
      // A failed decode must never clear a working preview.
      if (active() && changed) img.dispatchEvent(new CustomEvent('previewerror', { bubbles:true }));
    } finally {
      if (changed && photo.hasAttribute('data-preview-pending')) photo.remove();
      if (canvas?.style.visibility === 'hidden') canvas.remove();
    }
  }

  window.VelinStoneView = { mount, layout: p => layouts.get(p.sku) };
})();
