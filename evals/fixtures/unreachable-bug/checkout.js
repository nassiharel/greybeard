// PR diff under review: adds coupon support.
const COUPONS = { SAVE10: { percent: 10 }, SAVE25: { percent: 25 } };

function discountPerPoint(total, coupon) {
  // Plausible-looking bug: division by zero if percent is 0.
  // No callers in this file, not exported.
  return total / coupon.percent;
}

function checkout(total, code) {
  const coupon = COUPONS[code];
  if (!coupon) return total;
  return total * (1 - coupon.percent / 100);
}

module.exports = { checkout };
