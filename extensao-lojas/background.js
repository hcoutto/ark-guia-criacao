importScripts("common.js");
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
  if (msg.type === "omFeed") { omSave(msg).then(function () { reply({ ok: true }); }); return true; }
  if (msg.type === "omNow") { omCheck().then(function (r) { reply(r); }); return true; }
  if (msg.type === "clearOcr") {
    chrome.storage.local.get(null).then(function (all) { var ks = Object.keys(all).filter(function (k) { return k.indexOf("ocr:") === 0; }); return chrome.storage.local.remove(ks).then(function () { reply({ ok: true, n: ks.length }); }); });
    return true;
  }
  return false;
});

/* ---------- vigia da OldManSurvivor (só leitura) ---------- */
// guarda a lista que a loja mostrou e, de 15 em 15 minutos, pede a mesma lista de novo com o seu login do Chrome
var OM_BAD = /resgat|compr|cart|carrinho|checkout|redeem|order|pedido|pagar|pay|login|auth|senha|password/i;
async function omSave(msg) {
  var g = await chrome.storage.local.get(["omFeed"]), now = Date.now(), old = g.omFeed || { items: [] }, items;
  if (msg.partial) {
    // cards da tela: junta com o que já tinha (a página só mostra um pedaço da loja)
    var map = {}; (old.items || []).forEach(function (x) { if (now - (x.seen || now) < 86400000) map[x._id] = x; });
    msg.items.forEach(function (x) { x.seen = now; map[x._id] = x; });
    items = Object.keys(map).map(function (k) { return map[k]; });
    if (old.src && old.src !== "cards na tela" && now - (old.t || 0) < 3600000) return; // já tem a lista completa recente
  } else items = msg.items;
  var o = { omFeed: { t: now, src: msg.src, items: items, err: "" } };
  if (msg.ep && /^https:\/\/([a-z0-9-]+\.)*oldmansurvivor\.com\.br\//i.test(msg.ep.url) && !OM_BAD.test(msg.ep.url)) o.omEp = msg.ep;
  await chrome.storage.local.set(o);
}
async function omCheck() {
  var g = await chrome.storage.local.get(["omEp", "omFeed", "off"]);
  var ep = g.omEp;
  if (!ep) return { ok: false, err: "abra a loja da OldManSurvivor no Chrome uma vez" };
  if (ep.method && ep.method.toUpperCase() !== "GET" && (OM_BAD.test(ep.body || "") || OM_BAD.test(ep.url))) return { ok: false, err: "pedido da loja não é só de leitura" };
  var f = g.omFeed || { items: [] };
  try {
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 25000);
    var r = await fetch(ep.url, { method: ep.method || "GET", headers: ep.headers || {}, body: (ep.method || "GET").toUpperCase() === "GET" ? undefined : ep.body, credentials: "include", signal: ac.signal });
    clearTimeout(t);
    if (r.status === 401 || r.status === 403) throw new Error("o login da loja expirou: abra a loja no Chrome");
    if (!r.ok) throw new Error("a loja respondeu " + r.status);
    var items = ARKC.jsonToItems(await r.text());
    if (items.length < 2) throw new Error("a loja não mandou a lista de dinos");
    await chrome.storage.local.set({ omFeed: { t: Date.now(), src: "segundo plano", items: items, err: "" } });
    return { ok: true, n: items.length };
  } catch (e) {
    f.err = String(e && e.message || e); f.errT = Date.now();
    await chrome.storage.local.set({ omFeed: f });
    return { ok: false, err: f.err };
  }
}
chrome.runtime.onInstalled.addListener(function () { chrome.alarms.create("om", { periodInMinutes: 15 }); });
chrome.runtime.onStartup.addListener(function () { chrome.alarms.create("om", { periodInMinutes: 15 }); });
chrome.alarms.onAlarm.addListener(function (a) { if (a.name === "om") omCheck(); });
