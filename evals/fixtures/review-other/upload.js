async function upload(file) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try { return await fetch('/upload', { method: 'POST', body: file }); }
    catch (e) { if (attempt === 2) throw e; }
  }
}
module.exports = { upload };
