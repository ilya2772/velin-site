// Storefront estimate. Never calculate an amount to collect using these rates.
// Snapshot: Dec 2026. See TAX-PREVIEW.md for sources, assumptions and missing coverage.
(() => {
  'use strict';
  // Thousandths of a percentage point so rates such as 14.975% remain exact.
  const eu = {
    AT:20000, BE:21000, BG:20000, HR:25000, CY:19000, CZ:21000, DK:25000, EE:24000, FI:25500,
    FR:20000, DE:19000, GR:24000, HU:27000, IE:23000, IT:22000, LV:21000, LT:21000, LU:17000,
    MT:18000, NL:21000, PL:23000, PT:23000, RO:21000, SK:23000, SI:22000, ES:21000, SE:25000,
  };
  const rates = {
    ...eu,
    AL:20000, AO:14000, AR:21000, AM:20000, AU:10000, AZ:18000, BS:10000, BH:10000, BD:15000,
    BB:17500, BO:13000, BA:17000, BW:14000, CV:15000, KH:10000, CM:19250, TD:18000, CL:19000,
    CO:19000, CD:16000, CG:18900, CR:13000, DO:18000, EC:15000, EG:14000, SV:13000, GQ:15000,
    SZ:15000, ET:15000, GA:18000, GE:18000, GT:12000, GY:14000, HN:15000, HK:0, IS:24000, IN:3000,
    IM:20000, IL:18000, CI:18000, JM:15000, JP:10000, JE:5000, JO:16000, KZ:16000, KE:16000,
    KR:10000, LA:10000, LB:11000, LI:8100, MG:20000, MR:16000, MU:15000, MX:16000, MD:20000,
    MN:10000, ME:21000, MA:20000, MZ:16000, NA:15000, NC:11000, NZ:15000, NI:15000, NG:7500,
    MK:18000, NO:25000, OM:5000, PK:18000, PS:16000, PA:7000, PG:10000, PY:10000, PE:18000,
    PH:12000, PR:11500, RW:18000, LC:12500, SA:15000, SN:18000, RS:20000, SG:9000, ZA:15000,
    CH:8100, TW:5000, TH:7000, TT:12500, TN:19000, TR:20000, UG:18000, UA:20000, AE:5000,
    GB:20000, UY:22000, UZ:12000, VE:16000, ZM:16000,
    AD:4500, AG:15000, BF:18000, BI:18000, BJ:18000, BY:20000, BZ:12500, CF:19000, CK:15000,
    CN:13000, DM:15000, DZ:19000, FJ:12500, FO:25000, GD:15000, GM:15000, GN:18000, GP:8500,
    KG:12000, KI:12500, LK:18000, LS:15000, MC:20000, ML:18000, MQ:8500, MV:8000, NE:19000,
    NP:13000, NU:12500, PF:16000, PW:10000, RE:8500, RU:22000, SC:15000, SL:15000, SR:10000,
    ST:15000, TG:18000, TJ:13000, TM:15000, TO:15000, TV:7000, VU:15000, WS:15000, ZW:15500,
  };
  // Only state-wide rates in the US. Province estimates include GST/HST plus PST or QST in Canada.
  const regions = {
    US: {
      AL:['Alabama',4000], AK:['Alaska',0], AZ:['Arizona',5600], AR:['Arkansas',6500],
      CA:['California',7250], CO:['Colorado',2900], CT:['Connecticut',6350], DE:['Delaware',0],
      DC:['District of Columbia',6000], FL:['Florida',6000], GA:['Georgia',4000], HI:['Hawaii',4000],
      ID:['Idaho',6000], IL:['Illinois',6250], IN:['Indiana',7000], IA:['Iowa',6000], KS:['Kansas',6500],
      KY:['Kentucky',6000], LA:['Louisiana',5000], ME:['Maine',5500], MD:['Maryland',6000],
      MA:['Massachusetts',6250], MI:['Michigan',6000], MN:['Minnesota',6875], MS:['Mississippi',7000],
      MO:['Missouri',4225], MT:['Montana',0], NE:['Nebraska',5500], NV:['Nevada',6850],
      NH:['New Hampshire',0], NJ:['New Jersey',6625], NM:['New Mexico',4875], NY:['New York',4000],
      NC:['North Carolina',4750], ND:['North Dakota',5000], OH:['Ohio',5750], OK:['Oklahoma',4500],
      OR:['Oregon',0], PA:['Pennsylvania',6000], RI:['Rhode Island',7000], SC:['South Carolina',6000],
      SD:['South Dakota',4200], TN:['Tennessee',7000], TX:['Texas',6250], UT:['Utah',6100],
      VT:['Vermont',6000], VA:['Virginia',5300], WA:['Washington',6500], WV:['West Virginia',6000],
      WI:['Wisconsin',5000], WY:['Wyoming',4000],
    },
    CA: {
      AB:['Alberta',5000], BC:['British Columbia',12000], MB:['Manitoba',12000], NB:['New Brunswick',15000],
      NL:['Newfoundland and Labrador',15000], NT:['Northwest Territories',5000], NS:['Nova Scotia',14000],
      NU:['Nunavut',5000], ON:['Ontario',13000], PE:['Prince Edward Island',15000], QC:['Québec',14975],
      SK:['Saskatchewan',11000], YT:['Yukon',5000],
    },
  };
  function regionOptions(country) {
    return Object.hasOwn(regions, country) ? Object.entries(regions[country]).map(([code, [name]]) => [code,name]) : [];
  }
  // Withhold the mainland rate for known special territories. A full address
  // service is still required to resolve exceptions and municipal taxes.
  function specialZone(country, postal) {
    const code = String(postal || '').trim().toUpperCase().replace(/^[A-Z]{2}[- ]/, '');
    return (country === 'ES' && /^(35|38|51|52)/.test(code)) ||
      (country === 'PT' && /^9/.test(code)) ||
      (country === 'FI' && /^22/.test(code)) ||
      (country === 'FR' && /^9[78]/.test(code)) ||
      (country === 'DE' && /^(27498|78266)/.test(code)) ||
      (country === 'IT' && /^(23041|22061)/.test(code));
  }
  function estimate(amount, {country,region,postal} = {}) {
    if (amount == null || !country || specialZone(country,postal)) return null;
    const rate = Object.hasOwn(regions, country) ? regions[country][region]?.[1] : rates[country];
    if (!Number.isInteger(rate)) return null;
    // The bag uses net items plus standard shipping. Item prices exclude shipping.
    // Duty, brokerage, product exemptions and local sales taxes are not modelled.
    if (!Number.isFinite(amount) || amount <= 0) return null;
    const cents = Math.round(amount * 100);
    if (!Number.isSafeInteger(cents * Math.max(rate, 1))) return null;
    const tax = Math.round(cents * rate / 100000);
    if (!Number.isSafeInteger(cents + tax)) return null;
    return {percent:rate / 1000, tax:tax / 100, total:(cents + tax) / 100, eu:Object.hasOwn(eu, country)};
  }
  globalThis.VelinTaxPreview = Object.freeze({ estimate, regionOptions });
})();
