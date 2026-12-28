// Fixed-camera 3D views of the gold four-prong bracelet only.
// An illustration can borrow a *listed diameter*, never a price or a specification.
(() => {
  'use strict';
  const classic = p => p.family === 'classic-tennis-bracelet';
  const gold = p => classic(p) && p.metal !== 'Silver';
  const bracelets = window.VelinData.products.filter(gold);
  const references = bracelets.filter(p => p.diameter);

  function imageFor(product, diameter) {
    const finish = product.metal.split(' ')[1].toLowerCase();
    const path = `images/tennis3d-${Math.round(Number(diameter) * 100)}-${finish}.webp`;
    return typeof velinInlineImages === 'undefined' ? path : velinInlineImages[path];
  }

  // Never infer a stone diameter from total carats. Pick one real catalogue
  // example independent of finish. Prefer the same length within a weight band.
  function example({ct, measure}) {
    const exact = references.find(p => p.ct === ct && p.measure === measure);
    if (exact) return exact;
    const inBand = references.filter(p => Math.abs(p.ct - ct) < .5);
    const sameLength = inBand.filter(p => p.measure === measure);
    const pool = sameLength.length ? sameLength : references;
    return pool.reduce((a,b) => Math.abs(a.ct - ct) <= Math.abs(b.ct - ct) ? a : b);
  }

  function view(p, dimensions) {
    if (!gold(p)) return { image: p.image };
    const reference = p.diameter && p.ct === dimensions.ct && p.measure === dimensions.measure ? p : example(dimensions);
    return {image: imageFor(p, reference.diameter), reference};
  }

  // Every shelf, quick view and bag uses this same frame.
  for (const p of bracelets) p.image = view(p, p).image;
  window.VelinTennis = { classic, gold, view };
})();
