/* Roda dentro da página da OldManSurvivor: só OBSERVA as respostas que a própria loja recebe com a lista de dinos
   e repassa para a extensão. Não muda nada na página e não manda nada para fora. */
(function () {
  if (window.__arkcHook) return; window.__arkcHook = 1;
  var BAD = /resgat|compr|cart|carrinho|checkout|redeem|order|pedido|pagar|pay|login|auth|token|senha|password/i;
  function okUrl(u) { try { var x = new URL(u, location.href); return /(^|\.)oldmansurvivor\.com\.br$/i.test(x.hostname) && !BAD.test(x.pathname + x.search); } catch (e) { return false; } }
  function looks(t) { return t && t.length > 1500 && /^[\s\[{]/.test(t) && /lvl|level|nivel|n[ií]vel/i.test(t) && /(regi|cor|color)/i.test(t); }
  function hdrs(h) {
    var o = {};
    try {
      if (!h) return o;
      if (typeof Headers !== "undefined" && h instanceof Headers) h.forEach(function (v, k) { o[k] = v; });
      else if (Array.isArray(h)) h.forEach(function (p) { o[p[0]] = p[1]; });
      else Object.keys(h).forEach(function (k) { o[k] = h[k]; });
    } catch (e) {}
    var keep = {}; Object.keys(o).forEach(function (k) { if (/^(authorization|accept|content-type|x-[a-z0-9-]+)$/i.test(k)) keep[k] = String(o[k]); });
    return keep;
  }
  function send(url, method, body, headers, text) {
    try { window.postMessage({ __arkcCap: 1, url: new URL(url, location.href).href, method: method || "GET", body: typeof body === "string" ? body : null, headers: headers, text: text }, location.origin); } catch (e) {}
  }
  var F = window.fetch;
  if (F) window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "", method = (init && init.method) || (input && input.method) || "GET";
    var p = F.apply(this, arguments);
    if (okUrl(url)) p.then(function (r) { r.clone().text().then(function (t) { if (looks(t)) send(url, method, init && init.body, hdrs((init && init.headers) || (input && input.headers)), t); }).catch(function () {}); }).catch(function () {});
    return p;
  };
  var X = XMLHttpRequest.prototype, oO = X.open, oS = X.send, oH = X.setRequestHeader;
  X.open = function (m, u) { this.__ak = { m: m, u: u, h: {} }; return oO.apply(this, arguments); };
  X.setRequestHeader = function (k, v) { if (this.__ak) this.__ak.h[k] = v; return oH.apply(this, arguments); };
  X.send = function (b) {
    var a = this.__ak, me = this;
    if (a && okUrl(a.u)) me.addEventListener("load", function () { try { var t = typeof me.response === "string" ? me.response : me.responseText; if (looks(t)) send(a.u, a.m, b, hdrs(a.h), t); } catch (e) {} });
    return oS.apply(this, arguments);
  };
})();
