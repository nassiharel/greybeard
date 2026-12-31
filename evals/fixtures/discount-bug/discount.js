// Bug report: a 10% discount on 200 returns 20 (the discount amount)
// instead of 180 (the final price).
function finalPrice(price, percentOff) {
  return price * (percentOff / 100);
}
module.exports = { finalPrice };
