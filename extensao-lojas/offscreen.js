/* Página invisível que roda o Tesseract (OCR) localmente, sem enviar nada para fora */
var W = null, busy = Promise.resolve(), uses = 0;
function kill() { var w = W; W = null; uses = 0; if (w) w.then(function (x) { try { x.terminate(); } catch (e) {} }, function () {}); }
function withTimeout(p, ms, msg) { return Promise.race([p, new Promise(function (_, ko) { setTimeout(function () { ko(new Error(msg)); }, ms); })]); }
function worker() {
  if (W && uses >= 40) kill(); // recria de vez em quando para não acumular memória
  if (W) return W;
  W = Tesseract.createWorker("eng", 1, {
    workerPath: chrome.runtime.getURL("lib/worker.min.js"),
    corePath: chrome.runtime.getURL("lib/"),
    langPath: chrome.runtime.getURL("lang"),
    gzip: true, workerBlobURL: false, cacheMethod: "none",
    errorHandler: function () { kill(); }
  }).then(async function (w) { await w.setParameters({ tessedit_pageseg_mode: "6", preserve_interword_spaces: "1" }); return w; });
  W.catch(function () { W = null; });
  return W;
}
// deixa só o texto branco em preto sobre fundo branco e aumenta a imagem (melhora muito a leitura)
async function prep(url) {
  var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 20000);
  var r;
  try { r = await fetch(url, { credentials: "omit", signal: ac.signal }); } catch (e) { throw new Error(ac.signal.aborted ? "a imagem não carregou a tempo" : "não consegui baixar a imagem"); } finally { clearTimeout(t); }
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
      var img = await prep(msg.url);
      var w = await withTimeout(worker(), 30000, "o leitor de imagem não abriu");
      var res = await withTimeout(w.recognize(img), 30000, "a leitura demorou demais");
      uses++;
      reply({ ok: true, text: res.data.text, conf: res.data.confidence });
    } catch (e) {
      if (/demorou|não abriu/.test(String(e && e.message))) kill(); // leitor travado: começa outro
      reply({ ok: false, err: String(e && e.message || e) });
    }
  });
  return true;
});
