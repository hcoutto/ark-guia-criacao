/* ARK – Lojas x Minha biblioteca: painel ao vivo nas lojas OldManSurvivor e StreamElements */
(function () {
  if (window.__arkc) return; window.__arkc = 1;
  var SITE = /oldmansurvivor/.test(location.hostname) ? "om" : /cuboweb/.test(location.hostname) ? "ak" : "se";
  var LIB = null, OFF = false, FIX = {}, MIN = false;
  var cards = new Map(); // elemento -> {key, kind, data, title, img, ocr}
  var ocrState = {};     // url -> {st:"wait"|"ok"|"err", text, err}

  function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* ---------- painel ---------- */
  var P = el("div", "arkc-panel"), H = el("div", "arkc-head"), B = el("div", "arkc-body");
  var VER = ""; try { VER = chrome.runtime.getManifest().version; } catch (e) {}
  var ttl = el("b", null, "Comparar com a biblioteca" + (VER ? " · v" + VER : "")), info = el("div", "arkc-info"), mn = el("button", "arkc-min", "–");
  H.appendChild(ttl); H.appendChild(mn); P.appendChild(H); P.appendChild(info); P.appendChild(B);
  mn.onclick = function () { MIN = !MIN; chrome.storage.local.set({ min: MIN }); paint(); };
  function mount() { if (!P.isConnected && document.body) document.body.appendChild(P); }

  /* ---------- achar os cards ---------- */
  function textNodes(re) {
    var out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) if (re.test(n.nodeValue) && !(P.contains(n))) out.push(n.parentElement);
    return out;
  }
  function count(s, re) { return (String(s).match(re) || []).length; }
  function scanOM() {
    var found = [];
    // cada card tem um "LVL" só: sobe a partir dele até o maior bloco que ainda tem um LVL só
    // (assim pega o nome do dino, que fica na coluna da imagem, e o STATUS em cima ou dentro da caixa)
    textNodes(/\bLVL\b/i).forEach(function (lv) {
      var a = lv, card = null;
      while (a && a !== document.body) {
        var t = a.innerText || "";
        if (count(t, /\bLVL\b/gi) > 1) break;
        var r = a.getBoundingClientRect();
        if (card && (r.height > 900 || r.width > innerWidth * 0.85)) break;
        card = a;
        a = a.parentElement;
      }
      if (card && found.indexOf(card) < 0 && /STATUS/i.test(card.innerText || "")) found.push(card);
    });
    var side = sideSpecies();
    found.forEach(function (c) {
      var lines = (c.innerText || "").split("\n");
      var key = "om:" + lines.join("|").slice(0, 400);
      var old = cards.get(c);
      if (old && old.key === key) return;
      var d = ARKC.parseOM(lines, gridRows(c));
      cards.set(c, { key: key, kind: "om", data: d, title: d.sp || side, side: side });
    });
  }
  // linhas da grade: "ícone | pontos | valor"
  function gridRows(card) {
    var rows = [];
    card.querySelectorAll("*").forEach(function (e) {
      if (e.children.length > 6) return;
      var t = (e.innerText || "").trim();
      var m = /^(\d{1,3})\s*\|?\s+([\d.,]+\s*%?)$/.exec(t.replace(/\s+/g, " "));
      if (!m) return;
      var ic = e.querySelector("img,svg,i,[class*=icon],[class*=fa-]");
      if (!ic) return;
      var desc = [ic.getAttribute("alt"), ic.getAttribute("title"), ic.getAttribute("src"), String(ic.getAttribute("class") || ""), ic.getAttribute("aria-label"), ic.getAttribute("data-icon")].join(" ");
      rows.push({ icon: desc, pts: +m[1], val: m[2] });
    });
    return rows;
  }
  function sideSpecies() {
    var best = "";
    document.querySelectorAll("[class*=active],[class*=selected],[aria-current=true],[aria-selected=true]").forEach(function (e) {
      var t = (e.innerText || "").trim();
      var m = /^([A-Za-zÀ-ÿ' -]{3,30})\s*\n?\s*\d{1,4}$/.exec(t);
      if (m && !best && !/^(todas|todos|all|esp.cies)$/i.test(m[1].trim())) best = m[1].trim();
    });
    return best;
  }
  // Arkanos (cuboweb): cada card tem "Região 0" uma vez só
  function scanAK() {
    var found = [];
    textNodes(/regi.o\s*0\b/i).forEach(function (n) {
      var a = n, card = null;
      while (a && a !== document.body) {
        var t = a.innerText || "";
        if (count(t, /regi.o\s*0\b/gi) > 1) break;
        var r = a.getBoundingClientRect();
        if (card && (r.width > innerWidth * 0.6 || r.height > 1100)) break;
        card = a; a = a.parentElement;
      }
      if (card && found.indexOf(card) < 0 && /vida/i.test(card.innerText || "")) found.push(card);
    });
    found.forEach(function (c) {
      var lines = (c.innerText || "").split("\n");
      var key = "ak:" + lines.join("|").slice(0, 500);
      var old = cards.get(c);
      if (old && old.key === key) return;
      var d = ARKC.parseAK(lines);
      cards.set(c, { key: key, kind: "ak", data: d, title: d.sp });
    });
  }
  function bgUrl(e) { var b = getComputedStyle(e).backgroundImage; var m = /url\(["']?(.*?)["']?\)/.exec(b || ""); return m ? m[1] : ""; }
  function scanSE() {
    textNodes(/!redeem|redeem item|resgatar/i).forEach(function (n) {
      var a = n, card = null, img = null;
      for (var k = 0; k < 8 && a && a !== document.body; k++) {
        var im = a.querySelector && (a.querySelector("img"));
        if (im && im.getBoundingClientRect().width > 100) { card = a; img = im.currentSrc || im.src; break; }
        var bgs = a.querySelectorAll ? a.querySelectorAll("*") : [];
        for (var j = 0; j < bgs.length && !img; j++) { var u = bgUrl(bgs[j]); if (u && bgs[j].getBoundingClientRect().width > 100) { card = a; img = u; } }
        if (img) break;
        a = a.parentElement;
      }
      if (!card || !img) return;
      if (count(card.innerText || "", /!redeem/gi) > 1) return;
      var old = cards.get(card);
      if (old && old.img === img) return;
      var title = "";
      var h = card.querySelector("h1,h2,h3,h4,h5,h6,[class*=title],[class*=name]");
      if (h) title = (h.innerText || "").trim();
      if (!title) title = ((card.innerText || "").split("\n").filter(function (l) { return l.trim() && !/sold out|esgotado|redeem|coin|points|pontos|^\.$/i.test(l); })[0] || "").trim();
      cards.set(card, { key: "se:" + img, kind: "se", img: img, title: title, data: null });
    });
  }
  function scan() {
    if (!document.body) return;
    for (var k of Array.from(cards.keys())) if (!k.isConnected) cards.delete(k);
    try { SITE === "om" ? scanOM() : SITE === "ak" ? scanAK() : scanSE(); } catch (e) { }
    paint();
  }

  /* ---------- OCR das imagens visíveis (StreamElements) ---------- */
  // fila: uma imagem por vez, primeiro as que estão na tela; cada uma tem tempo limite
  var ocrQ = [], ocrBusy = false, OCR_MS = 60000;
  function wantOcr(c) {
    if (!c.img) return;
    var s = ocrState[c.img];
    if (s) { if (s.st === "ok" && !c.data) c.data = ARKC.parseSE(s.text); return; }
    ocrState[c.img] = { st: "fila" };
    ocrQ.push(c.img);
    pump();
  }
  function retryOcr(url) { delete ocrState[url]; cards.forEach(function (x) { if (x.img === url) x.data = null; }); paint(); }
  function pump() {
    if (ocrBusy || !ocrQ.length) return;
    // pega primeiro a que ainda está na tela
    var vis = visible().map(function (v) { return v.c.img; });
    var i = ocrQ.findIndex(function (u) { return vis.indexOf(u) >= 0; });
    var url = ocrQ.splice(i >= 0 ? i : 0, 1)[0];
    if (!ocrState[url] || ocrState[url].st !== "fila") { pump(); return; }
    ocrBusy = true; ocrState[url] = { st: "wait", t0: Date.now() };
    var done = false;
    function fin(st) {
      if (done) return; done = true; ocrBusy = false; ocrState[url] = st;
      if (st.st === "ok") cards.forEach(function (x) { if (x.img === url) x.data = ARKC.parseSE(st.text); });
      paint(); setTimeout(pump, 50);
    }
    var to = setTimeout(function () { fin({ st: "err", err: "a leitura demorou demais", retry: 1 }); }, OCR_MS);
    try {
      chrome.runtime.sendMessage({ type: "ocr", url: url }).then(function (r) {
        clearTimeout(to);
        if (r && r.ok) fin({ st: "ok", text: r.r.text, conf: r.r.conf });
        else fin({ st: "err", err: r && r.err || "erro", retry: 1 });
      }).catch(function (e) { clearTimeout(to); fin({ st: "err", err: String(e && e.message || e), retry: 1 }); });
    } catch (e) { clearTimeout(to); fin({ st: "err", err: "a extensão foi atualizada: recarregue a página" }); }
  }

  /* ---------- desenhar ---------- */
  // fixo/grudado na tela (cabeçalho, carrinho, janela): não conta como card da lista
  function pinned(e) {
    for (var a = e, k = 0; a && a !== document.body && k < 12; a = a.parentElement, k++) {
      var p = getComputedStyle(a).position; if (p === "fixed" || p === "sticky") return true;
    }
    return false;
  }
  // o card está mesmo à vista? testa alguns pontos dele: se o que aparece ali é o próprio card (e não o cabeçalho por cima), conta
  function seen(e, r, vh) {
    var top = Math.max(r.top, 0), bot = Math.min(r.bottom, vh);
    if (bot - top < 40) return false;
    if (!document.elementFromPoint) return true;
    var xs = [r.left + r.width * 0.25, r.left + r.width * 0.5, r.left + r.width * 0.75];
    var ys = [top + (bot - top) * 0.3, top + (bot - top) * 0.5, top + (bot - top) * 0.7];
    for (var i = 0; i < xs.length; i++) for (var j = 0; j < ys.length; j++) {
      var h = document.elementFromPoint(xs[i], ys[j]);
      if (h && (e.contains(h) || h.contains(e))) return true;
    }
    return false;
  }
  function visible() {
    var vh = innerHeight, out = [], list = Array.from(cards.keys());
    var pv = P.style.visibility; P.style.visibility = "hidden"; // o painel não pode "tampar" o card no teste
    cards.forEach(function (c, e) {
      // um "card" que tem outro card dentro é a lista inteira, não um dino
      if (list.some(function (o) { return o !== e && e.contains(o); })) return;
      var r = e.getBoundingClientRect();
      if (!(r.bottom > 0 && r.top < vh && r.width > 0)) return;
      if (r.height > vh * 1.6) return;
      if (pinned(e)) return;
      if (!seen(e, r, vh)) return;
      out.push({ e: e, c: c, top: r.top, left: r.left });
    });
    P.style.visibility = pv;
    out.sort(function (a, b) { return a.top - b.top || a.left - b.left; });
    return out.slice(0, 6);
  }
  function fixKey(t) { return SITE + ":" + ARKC.cleanTitle(t); }
  function speciesOf(c) {
    if (!LIB) return -1;
    var texts = c.kind === "se" ? [c.data && c.data.sp, c.title] : c.kind === "ak" ? [c.data && c.data.sp] : [c.data && c.data.sp].concat((c.data && c.data.names) || [], [c.side]);
    var fk = fixKey(texts.filter(Boolean)[0] || c.title || "");
    if (FIX[fk] != null) { var i = LIB.sp.indexOf(FIX[fk]); if (i >= 0) return i; }
    return ARKC.matchSpecies(texts, LIB.sp);
  }
  function colChip(id) {
    var s = el("span", "arkc-chip", String(id));
    var c = (typeof ASB_COL !== "undefined" && ASB_COL[id]) ? ASB_COL[id] : null;
    if (c) { s.style.background = c[1]; s.title = c[0]; var h = c[1].replace("#", ""), r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16); s.style.color = (r * 0.3 + g * 0.59 + b * 0.11) > 140 ? "#000" : "#fff"; }
    return s;
  }
  function entry(v, n) {
    var c = v.c, box = el("div", "arkc-card");
    box.onmouseenter = function () { v.e.classList.add("arkc-hl"); };
    box.onmouseleave = function () { v.e.classList.remove("arkc-hl"); };
    if (c.kind === "se") {
      wantOcr(c);
      var s = ocrState[c.img];
      if (!c.data) {
        box.appendChild(el("div", "arkc-t", c.title || "Item da loja"));
        if (s && s.st === "err") {
          box.appendChild(el("div", "arkc-w", "Não consegui ler a imagem: " + s.err + "."));
          if (s.retry) { var rb = el("button", "arkc-btn", "Tentar de novo"); rb.onclick = function () { retryOcr(c.img); }; box.appendChild(rb); }
        } else box.appendChild(el("div", "arkc-w", s && s.st === "wait" ? "Lendo a imagem do dino…" : "Na fila para ler a imagem…"));
        return box;
      }
    }
    var d = c.data, spi = speciesOf(c), spn = spi >= 0 ? LIB.sp[spi] : "";
    var hd = el("div", "arkc-t", (spn || d.sp || c.title || "?") + (d.lvl ? " · nv " + d.lvl : "") + (d.sex === 1 ? " ♂" : d.sex === 2 ? " ♀" : ""));
    box.appendChild(hd);
    if (c.title && c.kind === "se") box.appendChild(el("div", "arkc-s", c.title));
    if (d.vari) box.appendChild(el("div", "arkc-s", "Variação: " + d.vari));
    if (d.nome) box.appendChild(el("div", "arkc-s", "Nome na loja: " + d.nome));
    // escolher a espécie na mão
    var sel = el("select", "arkc-sel");
    sel.appendChild(new Option(spi >= 0 ? "Espécie certa? Trocar…" : "Não achei a espécie. Escolha:", ""));
    LIB.sp.map(function (x) { return x; }).sort().forEach(function (x) { sel.appendChild(new Option(x, x)); });
    sel.onchange = function () { if (!sel.value) return; FIX[fixKey(d.sp || c.title || c.side || "")] = sel.value; chrome.storage.local.set({ spFix: FIX }); paint(); };
    if (spi < 0) {
      var nm0 = ARKC.cleanName ? ARKC.cleanName(d.sp || c.title || "") : (d.sp || c.title || "");
      box.appendChild(el("div", "arkc-w", nm0 ? "Você não tem nenhum " + nm0 + " na biblioteca. Se tiver com outro nome, escolha abaixo." : "Não consegui ler o nome do dino nesse card."));
      var bt = Object.keys(d.st || {}).length ? ARKC.compareDino(d, { lib: [] }, -1).build : "";
      if (bt) box.appendChild(el("div", "arkc-s", "Build da loja: " + bt));
      box.appendChild(sel);
      return box;
    }
    var cmp = ARKC.compareDino(d, LIB, spi);
    var sx = function (e) { return e[2] === 1 ? " ♂" : e[2] === 2 ? " ♀" : ""; };
    box.appendChild(el("div", "arkc-s", "Build da loja: " + (cmp.build || "?")));
    if (!cmp.n) {
      box.appendChild(el("div", "arkc-new-b", "Você não tem nenhum " + spn + "."));
    } else if (!cmp.best) {
      box.appendChild(el("div", "arkc-new-b", "Build novo para você"));
      box.appendChild(el("div", "arkc-s", "Seus " + spn + " (" + cmp.n + ") têm: " + (cmp.others || []).slice(0, 4).join(" · ") + ((cmp.others || []).length > 4 ? " …" : "")));
      hd.appendChild(el("span", "arkc-badge", "build novo"));
    } else {
      var b = cmp.best, me = b.e;
      var up = cmp.rows.filter(function (r) { return r.d > 0; }).length;
      if (!cmp.hasCombo) hd.appendChild(el("span", "arkc-badge", "cor nova"));
      if (up) hd.appendChild(el("span", "arkc-badge", "▲ " + up));
      box.appendChild(el("div", cmp.hasCombo ? "arkc-s" : "arkc-new-b", cmp.hasCombo
        ? "Você já tem essa combinação de cores nesse build" + (cmp.same.filter(function (x) { return !x.cd.length; }).length > 1 ? " (" + cmp.same.filter(function (x) { return !x.cd.length; }).length + " dinos)" : "") + "."
        : "Combinação de cores nova nesse build (" + b.cd.length + " região" + (b.cd.length > 1 ? "ões" : "") + " diferente" + (b.cd.length > 1 ? "s" : "") + " do seu mais parecido)."));
      box.appendChild(el("div", "arkc-s", "Seu mais parecido: " + (me[1] || "sem nome") + sx(me) + " · " + cmp.same.length + " seu" + (cmp.same.length > 1 ? "s" : "") + " com esse build"));
      var tb = el("table", "arkc-tb"), tr = el("tr");
      ["", "Loja", me[1] ? me[1].slice(0, 14) : "Seu", ""].forEach(function (h) { tr.appendChild(el("th", null, h)); }); tb.appendChild(tr);
      cmp.rows.forEach(function (r) {
        var t = el("tr");
        t.appendChild(el("td", "arkc-k", r.n));
        t.appendChild(el("td", null, r.loja == null ? "?" : String(r.loja) + (d.mut && d.mut[r.k] ? " +" + d.mut[r.k] + "m" : "") + (d.inf && d.inf[r.k] ? "*" : "")));
        t.appendChild(el("td", null, String(r.meu)));
        var df = el("td", r.d > 0 ? "arkc-up" : r.d < 0 ? "arkc-dn" : "arkc-eq", r.d == null ? "" : r.d > 0 ? "+" + r.d : r.d < 0 ? String(r.d) : "=");
        if (r.acimaTodos) df.title = "Maior que todos os seus desse build";
        t.appendChild(df); tb.appendChild(t);
      });
      box.appendChild(tb);
      var top = cmp.rows.filter(function (r) { return r.acimaTodos; }).map(function (r) { return r.n; });
      if (top.length) box.appendChild(el("div", "arkc-up", "Melhor que todos os seus desse build em: " + top.join(", ")));
      // 6 cores lado a lado
      var cg = el("div", "arkc-cg");
      cg.appendChild(el("span", "arkc-cl", "Loja"));
      for (var i = 0; i < 6; i++) { var a = colChip(d.co[i] || 0); if (b.cd.indexOf(i) >= 0) a.classList.add("arkc-dif"); cg.appendChild(a); }
      cg.appendChild(el("span", "arkc-cl", "Seu"));
      for (var j = 0; j < 6; j++) { var m2 = colChip((me[4] || [])[j] || 0); if (b.cd.indexOf(j) >= 0) m2.classList.add("arkc-dif"); cg.appendChild(m2); }
      box.appendChild(cg);
    }
    var warn = (d.warn || []).slice();
    if (d.inf && Object.keys(d.inf).length) warn.push("* deduzido pela soma dos pontos");
    if (warn.length) box.appendChild(el("div", "arkc-w", (c.kind === "se" ? "Leitura da imagem: " : "") + warn.join(" · ")));
    box.appendChild(sel);
    return box;
  }
  var paintQ = 0;
  function paint() {
    if (paintQ) return; paintQ = requestAnimationFrame(function () { paintQ = 0; draw(); });
  }
  // depois de atualizar/recarregar a extensão, o painel antigo que ficou na aba perde a ligação com ela
  function alive() { try { return !!(chrome.runtime && chrome.runtime.id); } catch (e) { return false; } }
  function draw() {
    if (OFF) { P.remove(); return; }
    mount();
    if (!alive()) {
      B.textContent = ""; info.textContent = "";
      B.appendChild(el("div", "arkc-w", "A extensão foi atualizada. Recarregue esta página (F5) para ela voltar a ler os dinos."));
      return;
    }
    P.classList.toggle("arkc-mini", MIN); mn.textContent = MIN ? "+" : "–";
    info.textContent = LIB ? "Biblioteca: " + LIB.lib.length + " dinos (" + (LIB.src === "app" ? "do app" : "do .asb") + ")" : "Sem biblioteca: abra o app ARK uma vez ou escolha o .asb no ícone da extensão.";
    B.textContent = "";
    if (MIN) return;
    var vs = visible();
    if (!LIB) return;
    if (!vs.length) { B.appendChild(el("div", "arkc-s", SITE === "om" ? "Nenhum dino na tela. Abra a loja e escolha uma espécie." : "Nenhum item na tela.")); return; }
    vs.forEach(function (v, i) { B.appendChild(entry(v, i + 1)); });
  }

  /* ---------- vigia da OldManSurvivor: manda os dinos da loja para o app ---------- */
  if (SITE === "om") {
    // a lista que a própria loja recebeu (completa)
    window.addEventListener("message", function (ev) {
      var m = ev.data;
      if (ev.source !== window || !m || m.__arkcCap !== 1 || typeof m.text !== "string") return;
      var items = ARKC.jsonToItems(m.text);
      if (items.length < 2) return;
      try { chrome.runtime.sendMessage({ type: "omFeed", items: items, src: "loja aberta", ep: { url: m.url, method: m.method, body: m.body, headers: m.headers || {} } }); } catch (e) {}
    });
    // e os cards que aparecem na tela (parcial, só se a loja não mandou a lista)
    var omT = 0;
    setInterval(function () {
      if (!alive()) return;
      var its = []; cards.forEach(function (c) { if (c.kind === "om" && c.data && Object.keys(c.data.st || {}).length) its.push(ARKC.cardToItem(c.data)); });
      var sig = its.map(function (x) { return x._id; }).join();
      if (!its.length || sig === omT) return; omT = sig;
      try { chrome.runtime.sendMessage({ type: "omFeed", items: its, src: "cards na tela", partial: true }); } catch (e) {}
    }, 5000);
  }

  /* ---------- início ---------- */
  chrome.storage.local.get(["lib", "off", "spFix", "min"]).then(function (g) {
    LIB = g.lib || null; OFF = !!g.off; FIX = g.spFix || {}; MIN = !!g.min;
    scan();
  });
  chrome.storage.onChanged.addListener(function (ch) {
    if (ch.lib) LIB = ch.lib.newValue || null;
    if (ch.off) OFF = !!ch.off.newValue;
    if (ch.spFix) FIX = ch.spFix.newValue || {};
    paint();
  });
  var mt = 0;
  new MutationObserver(function (ms) {
    if (ms.every(function (m) { return P.contains(m.target); })) return;
    clearTimeout(mt); mt = setTimeout(scan, 400);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  addEventListener("scroll", paint, { passive: true, capture: true });
  addEventListener("resize", paint);
})();
