(() => {
  'use strict';

  // Approximate inside diameters from the original US size guide, in mm.
  const usDiameters = {
    '4': '14.9', '4.5': '15.3', '5': '15.7', '5.5': '16.1', '6': '16.5', '6.5': '16.9',
    '7': '17.3', '7.5': '17.7', '8': '18.1', '8.5': '18.5', '9': '18.9'
  };
  const halfSteps = start => Array.from({length: (20 - start) * 2 + 1}, (_, i) => String(start + i / 2));
  const ringSizes = halfSteps(15);
  const braceletSizes = halfSteps(16);
  const necklaceSizes = ['16 in', '18 in'];
  const ringSizing = { sizes: ringSizes, sizeLabel: 'Diameter, mm', sizePrompt: 'Choose a size' };
  const lengthSizing = { sizeLabel: 'Length', sizePrompt: 'Choose a length' };
  const braceletSizing = { sizes: braceletSizes, ...lengthSizing };
  const oneSize = { sizes: [], sizeLabel: '', sizePrompt: '' };
  const categorySizing = {
    rings: ringSizing,
    'eternity-bands': ringSizing,
    'tennis-bracelets': braceletSizing,
    bracelets: braceletSizing,
    'necklaces-pendants': { sizes: necklaceSizes, ...lengthSizing },
    'diamond-studs': oneSize,
    'hoops-drops': oneSize
  };
  const natural = 'Natural Diamond';
  const labGrown = 'Lab-Grown Diamond';
  const studsWeight = '2.00 ct each · 4.00 ct total';

  // Illustrative grades and USD prices for the demo storefront.
  const products = [
    {
      id: 'cognac-oval', name: 'Cognac Oval Diamond Ring', category: 'rings', origin: natural,
      weight: '5.02 ct center stone', cut: 'Oval', color: 'Cognac', clarity: 'VS1', metal: '18k Rose Gold', price: 42500,
      alt: 'Cognac oval diamond with tapered side baguettes in rose gold',
      alternateAlt: 'Cognac oval diamond and rose gold band worn on the hand',
      description: 'Warm light travels across a cognac oval, flanked by tapered baguettes. Slender prongs frame the center stone.'
    },
    {
      id: 'yellow-cushion', name: 'Fancy Yellow Cushion Diamond Ring', category: 'rings', origin: natural,
      weight: '5.04 ct center stone', cut: 'Cushion', color: 'Fancy Yellow', clarity: 'VVS2', metal: '18k Yellow Gold', price: 68500,
      alt: 'Elongated fancy yellow cushion diamond in yellow gold',
      alternateAlt: 'Fancy yellow cushion ring on the hand',
      description: 'An elongated cushion-cut diamond in a four-prong setting. Its rounded corners soften the outline of the elongated stone.'
    },
    {
      id: 'emerald-solitaire', name: 'Emerald Diamond Solitaire', category: 'rings', origin: labGrown,
      weight: '5.00 ct center stone', cut: 'Emerald', color: 'Colorless', grade: 'D', clarity: 'VVS1', metal: 'Platinum', price: 7250,
      alt: 'Colorless emerald-cut diamond solitaire with a platinum band',
      alternateAlt: 'Emerald diamond solitaire worn on the hand',
      description: 'An emerald-cut solitaire on a slender band. The stepped facets hold broad reflections across the length of the stone.'
    },
    {
      id: 'pink-radiant', name: 'Pink Radiant Diamond Ring', category: 'rings', origin: labGrown,
      weight: '5.00 ct center stone', cut: 'Radiant', color: 'Pink', clarity: 'VVS2', metal: '18k Rose Gold', price: 8900,
      alt: 'Pink radiant-cut diamond on a fine rose gold band',
      alternateAlt: 'Pink radiant diamond ring worn on the hand',
      description: 'A pink radiant-cut diamond with fine, lively reflections, held above a slender band.'
    },
    {
      id: 'round-eternity', name: 'Round Diamond Eternity Band', category: 'eternity-bands', origin: natural,
      weight: '3.50 ct total', cut: 'Round', color: 'Colorless', grade: 'F', clarity: 'VS1', metal: '18k White Gold', price: 9200,
      alt: 'Full eternity band of round diamonds with the white gold interior visible',
      alternateAlt: 'Round white gold diamond eternity band worn on the hand',
      description: 'Round diamonds encircle the full band so the line of light continues around the finger.'
    },
    {
      id: 'emerald-eternity', name: 'Emerald Diamond Eternity Band', category: 'eternity-bands', origin: labGrown,
      weight: '5.20 ct total', cut: 'Emerald', color: 'Colorless', grade: 'E', clarity: 'VVS2', metal: 'Platinum', price: 5900,
      alt: 'Full eternity band of emerald-cut diamonds in platinum',
      alternateAlt: 'Emerald diamond eternity band worn on the hand',
      description: 'An uninterrupted row of emerald-cut diamonds, with long step facets that catch the light as the hand moves.'
    },
    {
      id: 'oval-half-eternity', name: 'Oval Half-Eternity Band', category: 'eternity-bands', origin: labGrown,
      weight: '2.25 ct total', cut: 'Oval', color: 'Colorless', grade: 'D', clarity: 'VS1', metal: '18k Yellow Gold', price: 3150,
      alt: 'Oval diamonds across one half of a yellow gold band',
      alternateAlt: 'Yellow gold oval half-eternity band worn on the hand',
      description: 'Oval diamonds trace the upper half of a band, leaving a smooth polished underside.'
    },
    {
      id: 'classic-tennis', name: 'Classic Tennis Bracelet', category: 'tennis-bracelets', origin: natural,
      weight: '0.40 ct per stone on average', cut: 'Round', color: 'Colorless', grade: 'F', clarity: 'VS2', metal: '18k White Gold', price: 24800,
      alt: 'White gold tennis bracelet with four-prong round diamond links',
      alternateAlt: 'Classic round diamond tennis bracelet worn on the wrist',
      description: 'A flexible line of round diamonds, each held in four prongs on a link.'
    },
    {
      id: 'emerald-tennis', name: 'Emerald Diamond Tennis Bracelet', category: 'tennis-bracelets', origin: labGrown,
      weight: '0.50 ct per stone on average', cut: 'Emerald', color: 'Colorless', grade: 'E', clarity: 'VVS1', metal: '18k White Gold', price: 9800,
      alt: 'Emerald-cut diamond tennis bracelet in white gold',
      alternateAlt: 'Emerald diamond tennis bracelet worn on the wrist',
      description: 'Emerald-cut diamonds are set side by side, with broad flashes of light along each link.'
    },
    {
      id: 'alternating-tennis', name: 'Alternating Diamond Tennis Bracelet', category: 'tennis-bracelets', origin: labGrown,
      weight: '0.45 ct per stone on average', cut: 'Emerald & Round', color: 'Colorless', grade: 'F', clarity: 'VS1', metal: 'Platinum', price: 10800,
      alt: 'Platinum tennis bracelet with alternating emerald-cut and round diamonds',
      alternateAlt: 'Alternating emerald and round diamond tennis bracelet worn on the wrist',
      description: 'Horizontal emerald cuts alternate with round diamonds along a flexible bracelet.'
    },
    {
      id: 'round-studs', name: 'Round Diamond Studs', category: 'diamond-studs', origin: natural,
      weight: studsWeight, cut: 'Round', color: 'Colorless', grade: 'D', clarity: 'VVS2', metal: '18k White Gold', price: 28900,
      alt: 'Pair of round diamond studs in white gold viewed from the front',
      alternateAlt: 'One round diamond stud worn on the ear',
      description: 'A matched pair of round brilliant diamonds. The setting leaves the outline of each stone open to the light.'
    },
    {
      id: 'emerald-studs', name: 'Emerald Diamond Studs', category: 'diamond-studs', origin: labGrown,
      weight: studsWeight, cut: 'Emerald', color: 'Colorless', grade: 'D', clarity: 'VVS1', metal: 'Platinum', price: 4500,
      alt: 'Front view of the pair of emerald-cut diamond studs in four-prong platinum baskets',
      alternateAlt: 'One emerald-cut diamond stud worn on the ear',
      description: 'A matched pair of emerald-cut diamonds, each held in a four-prong basket. Long step facets bring a quiet flash of light to the ear.'
    },
    {
      id: 'oval-studs', name: 'Oval Diamond Studs', category: 'diamond-studs', origin: labGrown,
      weight: studsWeight, cut: 'Oval', color: 'Colorless', grade: 'E', clarity: 'VVS2', metal: '18k Yellow Gold', price: 3950,
      alt: 'Matched pair of oval diamond studs in yellow gold',
      alternateAlt: 'One oval diamond stud worn on the ear',
      description: 'Elongated oval diamonds, with softly curved outlines and fine flashes across the face of each stone.'
    },
    {
      id: 'cushion-studs', name: 'Cushion Diamond Studs', category: 'diamond-studs', origin: labGrown,
      weight: studsWeight, cut: 'Cushion', color: 'Colorless', grade: 'F', clarity: 'VS1', metal: '18k White Gold', price: 3850,
      alt: 'Matched pair of cushion-cut diamond studs in white gold',
      alternateAlt: 'One cushion-cut diamond stud worn on the ear',
      description: 'A pair of cushion cuts with softly rounded corners, each held in four prongs.'
    },
    {
      id: 'round-diamond-pendant', name: 'Round Diamond Bezel Pendant', category: 'necklaces-pendants', newArrival: true, origin: natural,
      weight: '0.50 ct center stone', cut: 'Round', color: 'Colorless', grade: 'E', clarity: 'VS1', metal: '18k Yellow Gold', price: 2150,
      alt: 'Round diamond in a yellow gold bezel on a fine chain',
      alternateAlt: 'Round diamond pendant resting just below the collarbone',
      description: 'A slim, polished bezel follows the edge of a round brilliant diamond. The pendant hangs from a fine chain.'
    },
    {
      id: 'pear-diamond-pendant', name: 'Pear Diamond Pendant', category: 'necklaces-pendants', newArrival: true, origin: labGrown,
      weight: '1.00 ct center stone', cut: 'Pear', color: 'Colorless', grade: 'D', clarity: 'VVS2', metal: '18k White Gold', price: 1950,
      alt: 'Three-prong pear diamond pendant on a fine white gold chain',
      alternateAlt: 'Pear diamond pendant worn at the center of the chest',
      description: 'Three prongs hold a single pear-cut diamond, with the point facing up toward the fine chain.'
    },
    {
      id: 'diamond-station-necklace', name: 'Five-Stone Diamond Necklace', category: 'necklaces-pendants', newArrival: true, origin: natural,
      weight: '0.25 ct total', cut: 'Round', color: 'Colorless', grade: 'F', clarity: 'VS2', metal: '18k Yellow Gold', price: 1750,
      alt: 'Fine yellow gold necklace with five evenly spaced round diamonds in bezels',
      alternateAlt: 'Five small diamonds spaced along a gold chain at the collarbone',
      description: 'Five round diamonds sit at even intervals on a fine chain. A small bezel surrounds each stone.'
    },
    {
      id: 'diamond-riviere-necklace', name: 'Round Diamond Rivière Necklace', category: 'necklaces-pendants', newArrival: true, origin: labGrown,
      weight: '8.00 ct total at 16 in · 9.00 ct total at 18 in', cut: 'Round', color: 'Colorless', grade: 'E', clarity: 'VS1', metal: '18k White Gold', price: 8900,
      alt: 'Continuous line of round diamonds in a white gold necklace',
      alternateAlt: 'Round diamond rivière following the curve of the collarbone',
      description: 'Round brilliant diamonds form a continuous line around the neck. Each link moves independently so the necklace follows the collarbone.'
    },
    {
      id: 'pave-huggie-hoops', name: 'Pavé Diamond Huggies', category: 'hoops-drops', newArrival: true, origin: natural,
      weight: '0.30 ct total per pair', cut: 'Round', color: 'Colorless', grade: 'F', clarity: 'VS1', metal: '18k Yellow Gold', price: 1450,
      alt: 'Pair of compact yellow gold hoops with round pavé diamonds',
      alternateAlt: 'Small yellow gold pavé hoop sitting close to the earlobe',
      description: 'Close-fitting hoops with round pavé diamonds across the front.'
    },
    {
      id: 'oval-diamond-hoops', name: 'Oval Pavé Diamond Hoops', category: 'hoops-drops', newArrival: true, origin: labGrown,
      weight: '1.00 ct total per pair', cut: 'Round', color: 'Colorless', grade: 'E', clarity: 'VVS2', metal: '18k White Gold', price: 2150,
      alt: 'Pair of slim oval white gold hoops with round diamonds along the front edge',
      alternateAlt: 'Slim oval diamond hoop worn on the ear',
      description: 'Round diamonds follow the front edge of a slim oval hoop. The back is left smooth and polished.'
    },
    {
      id: 'pear-diamond-drops', name: 'Pear Diamond Drop Earrings', category: 'hoops-drops', newArrival: true, origin: labGrown,
      weight: '2.40 ct total per pair', cut: 'Round & Pear', color: 'Colorless', grade: 'D', clarity: 'VS1', metal: '18k White Gold', price: 3200,
      alt: 'Pair of white gold earrings with a round diamond above a pear-cut diamond',
      alternateAlt: 'Round and pear diamond drop earring worn on the ear',
      description: 'A pear-cut diamond hangs point up from a round diamond stud. A short joint lets the two stones move independently.'
    },
    {
      id: 'emerald-diamond-drops', name: 'Emerald-Cut Diamond Drop Earrings', category: 'hoops-drops', newArrival: true, origin: labGrown,
      weight: '2.00 ct total per pair', cut: 'Emerald', color: 'Colorless', grade: 'E', clarity: 'VVS1', metal: '18k Yellow Gold', price: 2800,
      alt: 'Pair of polished yellow gold loops with rectangular emerald-cut diamond drops',
      alternateAlt: 'Emerald-cut diamond suspended from a yellow gold loop at the ear',
      description: 'A polished loop holds a single emerald-cut diamond. The long step facets catch the light as the drop turns.'
    },
    {
      id: 'diamond-cuff', name: 'Open Diamond Cuff', category: 'bracelets', newArrival: true, origin: natural,
      weight: '0.40 ct total', cut: 'Round', color: 'Colorless', grade: 'F', clarity: 'VS2', metal: '18k Yellow Gold', price: 3750,
      alt: 'Polished yellow gold open cuff with a round diamond at each end',
      alternateAlt: 'Open yellow gold diamond cuff fitted around the wrist',
      description: 'A polished cuff ends in two small round diamonds. The open ends frame a narrow gap at the wrist.'
    },
    {
      id: 'bezel-diamond-bracelet', name: 'Three-Stone Diamond Chain Bracelet', category: 'bracelets', newArrival: true, origin: natural,
      weight: '0.30 ct total', cut: 'Round', color: 'Colorless', grade: 'E', clarity: 'VS1', metal: '18k Yellow Gold', price: 1350,
      alt: 'Fine yellow gold bracelet with three round diamonds in small bezels',
      alternateAlt: 'Fine yellow gold bracelet with three round diamonds worn around the wrist',
      description: 'Three round diamonds in small bezels sit along a fine chain. The bracelet closes with a clasp.'
    },
    {
      id: 'marquise-diamond-ring', name: 'Marquise Diamond Solitaire', category: 'rings', newArrival: true, origin: labGrown,
      weight: '1.75 ct center stone', cut: 'Marquise', color: 'Colorless', grade: 'D', clarity: 'VVS2', metal: '18k Yellow Gold', price: 3250,
      alt: 'Elongated marquise diamond centered on a slender yellow gold ring',
      alternateAlt: 'Marquise diamond solitaire worn along the finger',
      description: 'A long marquise diamond follows the line of the finger. Fine prongs secure it above a narrow band.'
    },
    {
      id: 'baguette-eternity-band', name: 'Baguette Diamond Eternity Band', category: 'eternity-bands', newArrival: true, origin: labGrown,
      weight: '2.40 ct total', cut: 'Baguette', color: 'Colorless', grade: 'F', clarity: 'VS1', metal: '18k White Gold', price: 3950,
      alt: 'Horizontal baguette diamonds channel-set around a white gold eternity band',
      alternateAlt: 'White gold baguette diamond eternity band worn on the hand',
      description: 'Rectangular baguette diamonds run end to end around the band. Two slim rails hold the stones flush with the setting.'
    }
  ].map(product => ({
    image: `images/${product.id}.webp`,
    alternate: `images/${product.id}-wear.webp`,
    ...categorySizing[product.category],
    ...product
  }));

  const categories = [
    { id: 'rings', label: 'Rings', image: 'images/category-rings.webp', alt: 'Emerald diamond solitaire at a three-quarter angle', description: 'The center stone sets the proportions of the ring. An oval or marquise follows the length of the finger, while a cushion cut fills out the silhouette. Turn to the worn view to see how much of the band shows on either side.' },
    { id: 'eternity-bands', label: 'Eternity Bands', image: 'images/round-eternity.webp', alt: 'Diamond eternity band with its interior visible', description: 'A band of round stones glints in small flashes, while step-cut diamonds give the row a more defined outline. Compare a full circle of diamonds with a half-eternity band, which has a smooth section beneath the finger.' },
    { id: 'necklaces-pendants', label: 'Necklaces & Pendants', image: 'images/diamond-station-necklace.webp', alt: 'Five diamonds on a fine yellow gold chain', description: 'A solitaire pendant brings the eye to a single point. Spaced diamonds move the light along the chain, and a rivière carries it in a continuous line. Compare the lengths at the neckline before deciding where you want the stones to sit.' },
    { id: 'tennis-bracelets', label: 'Tennis Bracelets', image: 'images/alternating-tennis.webp', alt: 'Platinum tennis bracelet in a loose arc', description: 'Each stone sits in its own link, so a tennis bracelet follows the shape of the wrist. Choose the even sparkle of round diamonds, the broader reflections of step cuts, or the alternating rhythm of both.' },
    { id: 'bracelets', label: 'Diamond Bracelets', image: 'images/bezel-diamond-bracelet.webp', alt: 'Fine yellow gold bracelet with three round diamonds', description: 'The open cuff holds its shape and frames a gap at the wrist. A fine chain sits closer and shifts as you move. See the worn views to compare how much gold shows between the diamonds.' },
    { id: 'diamond-studs', label: 'Diamond Studs', image: 'images/round-studs.webp', alt: 'Two round diamond studs side by side', description: 'Each pair has two matched two-carat diamonds. With the weight held constant, you can compare the soft corners of a cushion, the longer line of an oval, and the different reflections of round and emerald cuts.' },
    { id: 'hoops-drops', label: 'Hoops & Drops', image: 'images/oval-diamond-hoops.webp', alt: 'Slim oval diamond hoops in white gold', description: 'The compact pavé hoop hugs the earlobe, while a longer oval traces a line below it. A drop adds movement. Look for how a pear or an emerald-cut diamond turns under the little joint that holds it.' }
  ];

  window.VelinData = { brand: 'Ice Cult', seasonSnow: true, products, categories, ringSizes, braceletSizes, usDiameters };
})();
