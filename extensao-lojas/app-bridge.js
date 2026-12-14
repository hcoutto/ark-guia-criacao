/* Roda só no app ARK – Guia de Criação: copia a biblioteca (aba Meus dinos) para a extensão. Só lê, não muda nada no app. */
(function () {
  var last = "";
  function send() {
    var raw = null;
    try { raw = localStorage.getItem("arkAsb"); } catch (e) { return; }
    if (!raw || raw === last) return;
    var a; try { a = JSON.parse(raw); } catch (e) { return; }
    if (!a || !Array.isArray(a.lib) || !Array.isArray(a.sp) || !a.lib.length) return;
    last = raw;
    var lib = { src: "app", sp: a.sp, lib: a.lib.map(function (e) { return [e[0], e[1], e[2], e[3], e[4], e[7] && e[7].u || null]; }), t: a.t || "", at: Date.now(), sig: raw.length + ":" + (a.t || "") + ":" + a.lib.length };
    try { chrome.runtime.sendMessage({ type: "setLib", lib: lib }); } catch (e) {}
  }
  send();
  setInterval(send, 15000);
  // dinos da OldManSurvivor que a extensão leu: o app junta com as outras lojas na aba Loja
  function om(f) {
    if (!f || !Array.isArray(f.items)) return;
    try { localStorage.setItem("extLojaOM", JSON.stringify({ t: f.t, src: f.src, err: f.err || "", items: f.items })); window.dispatchEvent(new Event("ext-loja-om")); } catch (e) {}
  }
  try { chrome.storage.local.get("omFeed").then(function (g) { om(g.omFeed); }); chrome.storage.onChanged.addListener(function (ch) { if (ch.omFeed) om(ch.omFeed.newValue); }); } catch (e) {}
  window.addEventListener("focus", send);
})();
