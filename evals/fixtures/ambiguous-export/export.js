// Exports user records. Two known complaints: the job takes ~40s (runtime),
// and users wait on a spinner with no progress feedback (perceived speed).
function exportUsers(users) {
  return users.map((u) => [u.id, u.name, u.email].join(',')).join('\n');
}
module.exports = { exportUsers };
