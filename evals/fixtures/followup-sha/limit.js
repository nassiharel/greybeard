// Code at def456:
function parseLimit(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 50;
  return n; // negative values still pass through
}
function onAuthFailure(user) {
  console.error('auth failure for user', user.id);
}
module.exports = { parseLimit, onAuthFailure };
