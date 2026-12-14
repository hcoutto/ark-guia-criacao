/* Serviço da extensão: guarda a biblioteca e faz a leitura (OCR) das imagens da StreamElements */
var CACHE_V = 1;
async function ensureOffscreen() {
  if (chrome.offscreen.hasDocument && await chrome.offscreen.hasDocument()) return;
  try {
    await chrome.offscreen.createDocument({ url: "offscreen.html", reasons: ["WORKERS"], justification: "Ler o texto das imagens dos dinos (OCR)" });
  } catch (e) { if (!/single offscreen|already/i.test(String(e && e.message))) throw e; }
}
async function ocr(url) {
  var key = "ocr:" + CACHE_V + ":" + url;
  var got = await chrome.storage.local.get(key);
  if (got[key]) return got[key];
  await ensureOffscreen();
  // se a página do OCR travar, fecha e recria na próxima (assim uma imagem ruim não segura as outras)
  var res = await Promise.race([
    chrome.runtime.sendMessage({ to: "offscreen", type: "ocr", url: url }),
    new Promise(function (ok) { setTimeout(function () { ok({ ok: false, err: "a leitura demorou demais", hung: true }); }, 50000); })
  ]);
  if (res && res.hung) { try { await chrome.offscreen.closeDocument(); } catch (e) {} }
  if (res && res.ok) { var o = {}; o[key] = { text: res.text, conf: res.conf, at: Date.now() }; await chrome.storage.local.set(o); return o[key]; }
  throw new Error(res && res.err || "falha no OCR");
}
chrome.runtime.onMessage.addListener(function (msg, sender, reply) {
  if (msg.to === "offscreen") return false;
  if (msg.type === "ocr") { ocr(msg.url).then(function (r) { reply({ ok: true, r: r }); }, function (e) { reply({ ok: false, err: String(e && e.message || e) }); }); return true; }
  if (msg.type === "setLib") {
    // vale a mudança mais recente: a cópia do app só entra quando a biblioteca do app mudou de fato
    chrome.storage.local.get("appSig").then(function (g) {
      if (msg.lib.src === "app" && g.appSig === msg.lib.sig) { reply({ ok: true, same: true }); return; }
      var o = { lib: msg.lib }; if (msg.lib.src === "app") o.appSig = msg.lib.sig;
      chrome.storage.local.set(o).then(function () { reply({ ok: true }); });
    });
    return true;
  }
  if (msg.type === "clearOcr") {
    chrome.storage.local.get(null).then(function (all) { var ks = Object.keys(all).filter(function (k) { return k.indexOf("ocr:") === 0; }); return chrome.storage.local.remove(ks).then(function () { reply({ ok: true, n: ks.length }); }); });
    return true;
  }
  return false;
});
