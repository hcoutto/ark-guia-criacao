/* Página invisível que roda o Tesseract (OCR) localmente, sem enviar nada para fora */
var W = null, busy = Promise.resolve();
function worker() {
  if (W) return W;
  W = Tesseract.createWorker("eng", 1, {
    workerPath: chrome.runtime.getURL("lib/worker.min.js"),
    corePath: chrome.runtime.getURL("lib/"),
    langPath: chrome.runtime.getURL("lang"),
    gzip: true, workerBlobURL: false, cacheMethod: "none"
  }).then(async function (w) { await w.setParameters({ tessedit_pageseg_mode: "6", preserve_interword_spaces: "1" }); return w; });
  return W;
}
// deixa só o texto branco em preto sobre fundo branco e aumenta a imagem (melhora muito a leitura)
async function prep(url) {
  var r = await fetch(url, { credentials: "omit" });
  if (!r.ok) throw new Error("não consegui baixar a imagem (" + r.status + ")");
  var bmp = await createImageBitmap(await r.blob());
  var sc = Math.max(1, Math.min(4, 2400 / bmp.width));
  var w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
  var c = new OffscreenCanvas(w, h), x = c.getContext("2d");
  x.imageSmoothingQuality = "high"; x.drawImage(bmp, 0, 0, w, h);
  var d = x.getImageData(0, 0, w, h), p = d.data;
  for (var i = 0; i < p.length; i += 4) {
    var mx = Math.max(p[i], p[i + 1], p[i + 2]), mn = Math.min(p[i], p[i + 1], p[i + 2]);
    var v = (mn > 150 && mx - mn < 70) ? 0 : 255;
    p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  return await c.convertToBlob({ type: "image/png" });
}
chrome.runtime.onMessage.addListener(function (msg, sender, reply) {
  if (msg.to !== "offscreen" || msg.type !== "ocr") return false;
  busy = busy.then(async function () {
    try {
      var img = await prep(msg.url), w = await worker(), res = await w.recognize(img);
      reply({ ok: true, text: res.data.text, conf: res.data.confidence });
    } catch (e) { reply({ ok: false, err: String(e && e.message || e) }); }
  });
  return true;
});
