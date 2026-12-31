const assert = require('node:assert/strict');
const { finalPrice } = require('./discount');
assert.equal(finalPrice(200, 10), 180);
assert.equal(finalPrice(50, 0), 50);
console.log('ok');
