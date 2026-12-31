// Storefront estimate. Never calculate an amount to collect using these rates.
// Snapshot: Dec 2026. See TAX-PREVIEW.md for sources, assumptions and missing coverage.
(() => {
  'use strict';
  // Thousandths of a percentage point so rates such as 14.975% remain exact.
  const eu = globalThis.VelinTariffs.eu;
  const rates = {
    ...eu,
    // General consumption tax estimates only, see TAX-PREVIEW.md for limitations.
    ID:11000, AI:13000, AW:7000, BT:5000, DJ:10000, GH:20000, GW:15000, HT:10000,
    KM:10000, MM:5000, MW:17500, SB:15000, SO:5000, SS:15000,
    SD:17000, TL:2500, VN:10000, VC:16000,
    // No general VAT. Other taxes and duty remain unconfirmed.
    QA:0, KW:0, BM:0, BN:0, KY:0, GI:0, GL:0, GG:0, LY:0, MO:0, MS:0, AS:0,
    FK:0, MP:0, VG:0, TC:0, MH:0, GF:0, YT:0,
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
    BQ: { BON:['Bonaire',8000], EUX:['Sint Eustatius',6000], SAB:['Saba',6000] },
    BR: {
      AC:['Acre',20000], AL:['Alagoas',20000], AP:['Amapá',18000], AM:['Amazonas',17000],
      BA:['Bahia',20000], CE:['Ceará',20000], DF:['Distrito Federal',17000], ES:['Espírito Santo',17000],
      GO:['Goiás',17000], MA:['Maranhão',17000], MT:['Mato Grosso',17000], MS:['Mato Grosso do Sul',17000],
      MG:['Minas Gerais',17000], PA:['Pará',19000], PB:['Paraíba',20000], PR:['Paraná',17000],
      PE:['Pernambuco',17000], PI:['Piauí',20000], RJ:['Rio de Janeiro',17000], RN:['Rio Grande do Norte',20000],
      RS:['Rio Grande do Sul',17000], RO:['Rondônia',17000], RR:['Roraima',20000], SC:['Santa Catarina',17000],
      SP:['São Paulo',17000], SE:['Sergipe',20000], TO:['Tocantins',17000],
    },
    TZ: { MAIN:['Tanzania Mainland',18000], ZNZ:['Zanzibar',15000] },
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
    // The caller supplies the relevant taxable base, including any applicable duty.

    if (!Number.isFinite(amount) || amount <= 0) return null;
    const cents = Math.round(amount * 100);
    if (!Number.isSafeInteger(cents * Math.max(rate, 1))) return null;
    // ICMS is included in its own assessment base.
    const tax = Math.round(cents * rate / (country === 'BR' ? 100000 - rate : 100000));
    if (!Number.isSafeInteger(cents + tax)) return null;
    return {percent:rate / 1000, tax:tax / 100, total:(cents + tax) / 100, eu:Object.hasOwn(eu, country)};
  }
  // Single parcel, direct to consumer. The shop never collects this estimate.
  function landed(items, shipping, address, now = new Date()) {
    const {country, postal} = address;
    if (!Number.isSafeInteger(shipping) || shipping < 0 || !items.length) return null;
    const values = new Map();
    for (const line of items) {
      if (line.currency !== 'EUR' || !Number.isSafeInteger(line.price) || line.price <= 0 ||
          !Number.isSafeInteger(line.quantity) || line.quantity < 1) return null;
      const key = line.countryOfOrigin === 'CN' ? line.hsCode : null;
      values.set(key, (values.get(key) || 0) + line.price * line.quantity);
    }
    const goods = [...values.values()].reduce((sum,value) => sum + value, 0);
    const amount = goods + shipping;
    if (!Number.isSafeInteger(amount * 1000000)) return null;
    const table = globalThis.VelinTariffs;
    const day = now.toISOString().slice(0,10);
    const market = Object.hasOwn(eu,country) ? 'EU' : country;
    const recognized = [...values.keys()].every(code => ['711311','711319'].includes(code));
    const exception = specialZone(country,postal) ||
      (country === 'GB' && /^BT/i.test(String(postal || '').trim()));
    const fresh = table && day >= table.checked && now - Date.parse(table.checked) < 31 * 86400000;
    let cents = null, rate = null, kind = 'pending';
    if (recognized && fresh && !exception) {
      const ratesByCode = market === 'US' && day > '2027-01-30' ? null : table.duty[market];
      if (market === 'ID') {
        // Standard parcel regime, non-luxury VAT base. The threshold is FOB.
        if (now - Date.parse(table.fxDate) <= 8 * 86400000 && goods * table.usd <= 1500) {
          rate = goods * table.usd > 3 ? 7.5 : 0;
          cents = Math.round(amount * rate);
          kind = 'parcel';
        }
      } else if (market === 'BR') {
        // Simplified non-PRC scenario. Withhold estimates above the parcel threshold.
        if (now - Date.parse(table.fxDate) <= 8 * 86400000 && amount * table.usd <= 3000) {
          cents = amount * 60;
          rate = 60;
          kind = 'rts';
        }
      } else if (market === 'EU' && goods <= 150) {
        if (day >= '2026-07-01' && day < '2028-07-01') {
          cents = 300 * values.size;
          kind = 'small';
        }
      } else if (['HK','CH','SG'].includes(country)) {
        cents = 0;
        kind = 'free';
      } else if (market === 'GB' && now - Date.parse(table.fxDate) > 8 * 86400000) {
        kind = 'stale';
      } else if (market === 'GB' && goods * table.gbp <= 135) {
        cents = 0;
        kind = 'threshold';
      } else if (ratesByCode && [...values.keys()].every(code => Number.isInteger(ratesByCode[code]))) {
        const freight = ['EU','GB'].includes(market) ? shipping : 0;
        // Rates in basis points. Allocate freight by net value and round once.
        let weighted = 0;
        for (const [code,value] of values) weighted += value * ratesByCode[code];
        cents = Math.round(weighted * ((goods + freight) / goods) / 100);
        const bands = new Set([...values.keys()].map(code => ratesByCode[code]));
        if (bands.size === 1) rate = [...bands][0] / 100;
        kind = market === 'US' ? 'base' : 'regular';
      }
    } else if (!fresh) kind = 'stale';
    const duty = cents === null ? null : cents / 100;
    const taxable = country === 'US' ? amount : (country === 'CA' ? goods : amount) + (duty ?? 0);
    const unpriced = exception || (country === 'BR' && kind !== 'rts') ||
      (country === 'ID' && kind !== 'parcel');
    const tax = unpriced ? null : estimate(taxable, address);
    const total = tax ? (amount * 100 + (cents ?? 0) + Math.round(tax.tax * 100)) / 100 : null;
    return {duty, rate, kind, tax, total, partial:duty === null || kind === 'base' || !tax};
  }
  globalThis.VelinTaxPreview = Object.freeze({ estimate, regionOptions, landed });
})();
