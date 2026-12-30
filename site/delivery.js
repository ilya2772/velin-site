// Shared by the storefront and the test order notification. Amounts are in euros.
// This is a provisional flat rate, not a carrier quote or a customs calculator.
(() => {
  const standardRate = 100;
  const freeFrom = 2000;
  function quote(totals, method = 'standard') {
    // Illustrative USD items never count towards free delivery or get converted.
    const goods = totals.get('EUR');
    const standard = method === 'standard' && goods > 0;
    const delivery = standard ? (goods >= freeFrom ? 0 : standardRate) : null;
    const amount = standard ? goods + delivery : null;
    if (amount !== null && !Number.isSafeInteger(amount)) throw RangeError('Invalid order total');
    return { delivery, amount };
  }
  globalThis.VelinDelivery = Object.freeze({ standardRate, freeFrom, quote });
})();
