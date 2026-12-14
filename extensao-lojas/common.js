/* ARK Lojas x Biblioteca: leitura dos cards e comparação (usado pela extensão e pelos testes) */
var ARKC = (function () {
  // índices dos status no Smart Breeding (levelsWild)
  var ST = [
    { k: "HP", i: 0, n: "Vida" },
    { k: "St", i: 1, n: "Stamina" },
    { k: "Ox", i: 3, n: "Oxigênio" },
    { k: "Fo", i: 4, n: "Comida" },
    { k: "We", i: 7, n: "Peso" },
    { k: "Dm", i: 8, n: "Dano" },
    { k: "Sp", i: 9, n: "Velocidade" }
  ];
  var BYK = {}; ST.forEach(function (s) { BYK[s.k] = s; });
  // letras do "STATUS : H95 S40 W110 D102" da OldManSurvivor
  var OM_LET = { H: "HP", S: "St", O: "Ox", F: "Fo", W: "We", D: "Dm", M: "Sp", V: "Sp" };

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9 -]/g, " ").replace(/\s+/g, " ").trim();
  }
  // nomes em português que aparecem nas lojas
  var ALIAS = {
    "magmassauro": "magmasaur", "magmasauro": "magmasaur", "tiranossauro": "rex", "tiranossauro rex": "rex",
    "espinossauro": "spino", "anquilossauro": "ankylosaurus", "pteranodonte": "pteranodon", "triceratopo": "trike",
    "mamute": "mammoth", "lobo": "direwolf", "lobo terrivel": "direwolf", "urso": "dire bear", "tigre dente de sabre": "sabertooth",
    "dodo": "dodo", "fenix": "phoenix", "grifo": "griffin", "mosassauro": "mosasaurus", "plesiossauro": "plesiosaur",
    "megaterio": "megatherium", "papagaio": "parrot", "ovelha": "ovis", "wyvern de gelo": "ice wyvern", "wyvern de raio": "lightning wyvern",
    "wyvern de fogo": "fire wyvern", "wyvern de veneno": "poison wyvern", "louva a deus": "mantis", "caranguejo": "karkinos"
  };
  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  // tira palavras de loja do título: "Casal De Mosasaurus 245" -> "mosasaurus"
  function cleanTitle(s) {
    return norm(s).replace(/\b(casal|de|do|da|kit|filhote|ovo|par|macho|femea|mutado|mutacao|asa|lvl|level|nivel)\b/g, " ")
      .replace(/\b\d+\b/g, " ").replace(/\s+/g, " ").trim();
  }
  // acha a espécie da biblioteca que combina com o texto da loja
  function matchSpecies(texts, spList) {
    var cand = spList.map(function (s, i) { return { i: i, n: norm(s) }; });
    var best = null;
    texts.forEach(function (t, pri) {
      if (!t) return;
      var a = cleanTitle(t);
      if (!a) return;
      if (ALIAS[a]) a = ALIAS[a];
      var VAR = ["aberrant", "alpha", "x", "tek", "brute", "corrupted", "enraged", "r", "summoned", "lost", "astral", "vr"];
      var av = a.replace(/-/g, " ").split(" ").filter(function (w) { return VAR.indexOf(w) >= 0; });
      cand.forEach(function (c) {
        var sc = null;
        // "Aberrant Ankylosaurus" não pode virar o Ankylosaurus comum (nem o contrário)
        var cv = c.n.replace(/-/g, " ").split(" ").filter(function (w) { return VAR.indexOf(w) >= 0; });
        if (av.join() !== cv.join()) return;
        if (c.n === a) sc = 0;
        else if ((" " + a + " ").indexOf(" " + c.n + " ") >= 0) sc = 1 + (a.length - c.n.length) / 50; // nome dentro do texto
        else {
          var words = a.split(" "), lim = Math.max(1, Math.floor(c.n.length * 0.25));
          for (var k = 0; k < words.length; k++) for (var l = k + 1; l <= Math.min(words.length, k + 3); l++) {
            var w = words.slice(k, l).join(" "), dd = lev(w, c.n);
            if (dd <= lim && (sc === null || 2 + dd < sc)) sc = 2 + dd;
          }
        }
        if (sc !== null) { sc += pri * 0.1; if (!best || sc < best.sc) best = { i: c.i, sc: sc }; }
      });
    });
    return best ? best.i : -1;
  }

  /* ---------- StreamElements: texto lido da imagem ---------- */
  var SE_LAB = [
    ["HP", /^(H\W?P|HF|H9|HR|AP)$/i], ["St", /^(St|5t|S1|51|SI|Sl|St\.)$/i], ["Ox", /^(Ox|0x|O×|Qx|Ox\.)$/i],
    ["Fo", /^(Fo|F0|Fa|Po)$/i], ["We", /^(We|VWe|WWe|Wc|Ve)$/i], ["Dm", /^(Dm|Om|Drm|Dn|0m)$/i], ["Sp", /^(Sp|5p|Sg|SP)$/i]
  ];
  function parseSE(text) {
    var r = { sp: "", lvl: 0, sex: 0, st: {}, mut: {}, co: [0, 0, 0, 0, 0, 0], warn: [] };
    var lines = String(text || "").split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    lines.forEach(function (l) {
      var m = /^(.*?)\(?\s*ASA\s*\)/i.exec(l); if (m && !r.sp) r.sp = cleanName(m[1].replace(/[^A-Za-z0-9() -]/g, ""));
      m = /Level\s*[:.]?\s*(\d{1,4})/i.exec(l); if (m && !r.lvl) r.lvl = +m[1];
      if (/Level/i.test(l) && !r.sex) { var sx = /\|\s*(\S{1,3})\s*\|/.exec(l); if (sx) { if (/♂|&|7|d|o"/.test(sx[1])) r.sex = 1; else if (/♀|\?|Q|9|\+/.test(sx[1])) r.sex = 2; } }
    });
    var start = lines.findIndex(function (l) { return /valores|valres|cores/i.test(l); });
    var rows = lines.slice(start >= 0 ? start + 1 : 0), pos = [];
    rows.forEach(function (l) {
      var m = /^\s*([A-Za-z0-9×\.]{1,4})\W{0,3}?\s+(\d{1,3})\s*[\]\|\)\}lI1!]\s*(\d{1,3})\s+([\d.,]+)/.exec(l) ||
              /^\s*([A-Za-z0-9×\.]{1,4})\s+(\d{1,3})\s*[\]\|\)\}]?\s+(\d{1,3})\s+([\d.,]+)/.exec(l);
      if (!m) return;
      var key = null;
      for (var k = 0; k < SE_LAB.length; k++) if (SE_LAB[k][1].test(m[1])) { key = SE_LAB[k][0]; break; }
      pos.push({ key: key, w: +m[2], mu: +m[3], pct: /%/.test(l) });
    });
    // linhas sem rótulo legível: deduz pela ordem (HP, St, Ox, Fo, We, Dm, Sp)
    var order = ["HP", "St", "Ox", "Fo", "We", "Dm", "Sp"];
    if (pos.length === 7) pos.forEach(function (p, i) { if (!p.key) p.key = order[i]; });
    pos.forEach(function (p, i) {
      if (!p.key) {
        var prev = null, next = null, a, b;
        for (a = i - 1; a >= 0; a--) if (pos[a].key) { prev = order.indexOf(pos[a].key) + (i - a); break; }
        for (b = i + 1; b < pos.length; b++) if (pos[b].key) { next = order.indexOf(pos[b].key) - (b - i); break; }
        if (prev !== null && prev === next) p.key = order[prev];
        else if (p.pct && !pos.some(function (q) { return q.key === "Dm"; })) p.key = "Dm";
      }
      if (p.key && !(p.key in r.st)) { r.st[p.key] = p.w; if (p.mu) r.mut[p.key] = p.mu; }
    });
    // cores: "[0] 245", "(4] 163", "[5]147"
    var re = /[\[\(\{|]\s*([0-5])\s*[\]\)\}|]\s*(\d{1,3})/g, m2, t = rows.join("\n");
    while ((m2 = re.exec(t))) { var n = +m2[2]; if (n >= 0 && n <= 255 && !r.co[+m2[1]]) r.co[+m2[1]] = n; }
    var miss = order.filter(function (k) { return !(k in r.st); });
    r.inf = {};
    if (r.lvl) {
      var sum = 0; Object.keys(r.st).forEach(function (k) { sum += r.st[k]; });
      Object.keys(r.mut).forEach(function (k) { sum += r.mut[k]; });
      var rest = r.lvl - 1 - sum;
      // o que faltou dá para deduzir pela soma dos pontos (nível = 1 + pontos)
      if (miss.length && rest === 0) { miss.forEach(function (k) { r.st[k] = 0; r.inf[k] = 1; }); miss = []; }
      else if (miss.length === 1 && rest > 0) { r.st[miss[0]] = rest; r.inf[miss[0]] = 1; miss = []; }
      else if (!miss.length && rest !== 0) r.warn.push("soma dos pontos não bate com o nível " + r.lvl + ": confira na imagem");
      r.sumOk = !miss.length && rest === 0;
    }
    if (miss.length) r.warn.push("não li: " + miss.join(", "));
    if (!r.co.some(Boolean)) r.warn.push("cores não lidas");
    return r;
  }

  /* ---------- OldManSurvivor: texto do card ---------- */
  // lines: innerText do card em linhas; rows: [{icon:"texto do ícone", pts, val}] (opcional)
  var STOP = /^(lvl|status|regioes de cor|cor \/ variacao|cor|variacao|ovo|filhote|comprar|adicionar|carrinho|topo|em breve|esgotado|todas|especies|inicio|loja)$/;
  function parseOM(lines, rows) {
    var r = { sp: "", lvl: 0, sex: 0, st: {}, mut: {}, co: [0, 0, 0, 0, 0, 0], warn: [], vari: "" };
    lines = lines.map(function (l) { return String(l).trim(); }).filter(Boolean);
    var full = lines.join("\n");
    var m = /LVL\s*:?\s*(\d{1,4})/i.exec(full); if (m) r.lvl = +m[1];
    m = /STATUS\s*:?\s*((?:[A-Z]\s*\d{1,3}\s*)+)/i.exec(full);
    if (m) { var re = /([A-Z])\s*(\d{1,3})/gi, x; while ((x = re.exec(m[1]))) { var k = OM_LET[x[1].toUpperCase()]; if (k) r.st[k] = +x[2]; } }
    // linhas da grade com ícone reconhecível
    (rows || []).forEach(function (rw) {
      var k = iconKey(rw.icon, rw.val);
      if (k && !(k in r.st)) r.st[k] = rw.pts;
    });
    // cores: 6 números depois de "REGIÕES DE COR"
    var iR = lines.findIndex(function (l) { return /regi.es de cor/i.test(l); });
    if (iR >= 0) {
      var nums = [];
      for (var j = iR + 1; j < lines.length && nums.length < 6; j++) {
        if (/^\d{1,3}$/.test(lines[j])) nums.push(+lines[j]);
        else if (/cor\s*\/\s*varia/i.test(lines[j])) { if (lines[j + 1] && !/^\d+$/.test(lines[j + 1])) { r.vari = lines[j + 1]; j++; } }
      }
      nums.forEach(function (n, i) { r.co[i] = n; });
    }
    var iV = lines.findIndex(function (l) { return /cor\s*\/\s*varia/i.test(l); });
    if (iV >= 0 && !r.vari && lines[iV + 1] && !/^\d+$/.test(lines[iV + 1])) r.vari = lines[iV + 1];
    // espécie: linhas só de letras que não sejam palavras fixas, a variação ou a categoria; a primeira vira o nome
    r.names = [];
    lines.forEach(function (s) {
      if (!/^[A-Za-zÀ-ÿ' .-]{3,40}$/.test(s)) return;
      var n = norm(s);
      if (!n || STOP.test(n) || n === norm(r.vari) || /farmador|guerra|transporte|categoria|status|suporte|boss|top /.test(n)) return;
      if (r.names.indexOf(s) < 0) r.names.push(s);
    });
    r.sp = r.names[0] || "";
    var have = Object.keys(r.st);
    if (!have.length) r.warn.push("não achei os status no card");
    else if (r.lvl) {
      var sum = 0; have.forEach(function (k) { sum += r.st[k]; });
      var rest = r.lvl - 1 - sum;
      if (rest > 0) r.unk = rest;
      if (rest > 0) r.warn.push(rest + " pontos num status que a loja não mostra no resumo (comida ou oxigênio, veja no card)");
    }
    return r;
  }
  function iconKey(icon, val) {
    var t = norm(icon);
    if (/vida|health|hp|heart|cora|plus|mais|cruz/.test(t)) return "HP";
    if (/stamina|energia|raio|bolt|lightning|flash/.test(t)) return "St";
    if (/oxig|oxygen|lung|pulm|bolha|bubble/.test(t)) return "Ox";
    if (/comida|food|fome|carne|meat|drumstick/.test(t)) return "Fo";
    if (/peso|weight|carga|bag|bolsa|mochila/.test(t)) return "We";
    if (/dano|damage|melee|ataque|attack|sword|espada|dente|tooth|fist|punho/.test(t)) return "Dm";
    if (/veloc|speed|movement|run|corr/.test(t)) return "Sp";
    return null;
  }

  /* ---------- comparação com a biblioteca ---------- */
  // lib: {sp:[nomes], lib:[[spIdx,nome,sexo,levelsWild,cores,...,x]]}
  function compare(store, lib, spIdx) {
    var mine = lib.lib.filter(function (e) { return e[0] === spIdx; });
    var out = { n: mine.length, rows: [], co: [], better: 0 };
    ST.forEach(function (s) {
      var sv = store.st[s.k];
      var best = null;
      mine.forEach(function (e) { var v = (e[3] || [])[s.i] || 0; if (!best || v > best.v) best = { v: v, e: e }; });
      if (sv == null && (!best || !best.v)) return;
      var d = sv == null || !best ? null : sv - best.v;
      if (d !== null && d > 0) out.better++;
      out.rows.push({ k: s.k, n: s.n, loja: sv, meu: best ? best.v : null, quem: best ? (best.e[1] || "sem nome") + " " + (best.e[2] === 1 ? "♂" : best.e[2] === 2 ? "♀" : "") : "", d: d });
    });
    store.co.forEach(function (c, reg) {
      if (!c) return;
      var tem = mine.filter(function (e) { return (e[4] || [])[reg] === c; });
      out.co.push({ reg: reg, c: c, tem: tem.length, quem: tem.length ? (tem[0][1] || "sem nome") : "" });
    });
    return out;
  }

  /* ---------- Arkanos (app.cuboweb.info): texto do card ---------- */
  var AK_LAB = [["HP", /^vida$/i], ["St", /^estamina$|^stamina$/i], ["Ox", /^oxig.nio$/i], ["Fo", /^comida$/i], ["We", /^peso$/i], ["Dm", /^dano$/i], ["Sp", /^velocidade$/i]];
  function parseAK(lines) {
    var r = { sp: "", lvl: 0, sex: 0, st: {}, mut: {}, co: [0, 0, 0, 0, 0, 0], warn: [], nome: "" };
    lines = lines.map(function (l) { return String(l).trim(); }).filter(Boolean);
    // cabeçalho: "240" + "Reaper King" (na mesma linha ou em duas)
    var m = /^(\d{1,4})\s+([A-Za-zÀ-ÿ' .-]{3,40})$/.exec(lines[0] || "");
    if (m) { r.lvl = +m[1]; r.sp = m[2].trim(); }
    else if (/^\d{1,4}$/.test(lines[0] || "") && /^[A-Za-zÀ-ÿ' .-]{3,40}$/.test(lines[1] || "")) { r.lvl = +lines[0]; r.sp = lines[1]; }
    var labIdx = function (re) { for (var i = 0; i < lines.length; i++) if (re.test(lines[i])) return i; return -1; };
    // cores: o número logo depois de "Região N"
    for (var k = 0; k < 6; k++) {
      var i = labIdx(new RegExp("^regi.o\\s*" + k + "\\b", "i"));
      if (i < 0) continue;
      var mm = /regi.o\s*\d\s+(\d{1,3})$/i.exec(lines[i]);
      if (mm) { r.co[k] = +mm[1]; continue; }
      for (var j = i + 1; j < Math.min(lines.length, i + 3); j++) { if (/^regi.o/i.test(lines[j])) break; var n = /^(?:ARK ID\s*)?(\d{1,3})$/i.exec(lines[j]); if (n) { r.co[k] = +n[1]; break; } }
    }
    // nome do dino: a linha depois da última "Região"
    var lastR = -1; lines.forEach(function (l, i) { if (/^regi.o\s*\d/i.test(l)) lastR = i; });
    var q = lastR + 1;
    if (lastR >= 0 && !/regi.o\s*\d\s+\d/i.test(lines[lastR]) && /^\d{1,3}$/.test(lines[q] || "")) q++; // pula o número da cor
    if (lines[q] && !AK_LAB.some(function (L) { return L[1].test(lines[q]); })) r.nome = lines[q];
    // status: "Vida" e depois "36" e "14.924,0" (ou tudo na mesma linha); sem pontos = 0
    AK_LAB.forEach(function (L) {
      for (var i = 0; i < lines.length; i++) {
        var t = lines[i], m1 = /^([A-Za-zÀ-ÿ]+)\s*(.*)$/.exec(t);
        if (!m1 || !L[1].test(m1[1])) continue;
        var rest = (m1[2] + " " + (lines[i + 1] || "") + " " + (lines[i + 2] || "")).trim();
        var m2 = /^(?:(\d{1,3})\s+)?([\d.]+,\d+\s*%?)/.exec(rest);
        if (m2) { r.st[L[0]] = m2[1] ? +m2[1] : 0; break; }
      }
    });
    if (!Object.keys(r.st).length) r.warn.push("não achei os status no card");
    if (r.lvl) {
      var sum = 0; Object.keys(r.st).forEach(function (k2) { sum += r.st[k2]; });
      if (sum !== r.lvl - 1 && Object.keys(r.st).length >= 6) r.warn.push("soma dos pontos não bate com o nível " + r.lvl + " (pode ter mutação ou status escondido)");
    }
    return r;
  }

  /* ---------- dino com dino: mesmo build e combinação das 6 cores ---------- */
  function pts(e) { var w = e[3] || [], m = e[5] || [], o = {}; ST.forEach(function (s) { o[s.k] = (w[s.i] || 0) + (m[s.i] || 0); }); return o; }
  function buildOf(st) { return ST.filter(function (s) { return (st[s.k] || 0) > 0; }).map(function (s) { return s.k; }); }
  var LET = { HP: "H", St: "S", Ox: "O", Fo: "F", We: "W", Dm: "D", Sp: "M" };
  function buildTxt(b, st) { return b.map(function (k) { return LET[k] + (st ? st[k] : ""); }).join(" "); }
  // mesmo build: os mesmos status com pontos. Se a loja tem pontos num status que não mostrou (unk), aceita um status a mais com essa soma.
  function sameBuild(sb, unk, mp) {
    var mb = buildOf(mp);
    if (!unk) return mb.length === sb.length && sb.every(function (k) { return mb.indexOf(k) >= 0; });
    if (!sb.every(function (k) { return mb.indexOf(k) >= 0; })) return false;
    var extra = mb.filter(function (k) { return sb.indexOf(k) < 0; }), sum = 0;
    extra.forEach(function (k) { sum += mp[k]; });
    return extra.length <= 1 && sum === unk;
  }
  // cor 0 = região sem cor: vale como coringa
  function colDiff(a, b) { var d = []; for (var i = 0; i < 6; i++) { var x = a[i] || 0, y = (b || [])[i] || 0; if (x && y && x !== y) d.push(i); } return d; }
  function compareDino(store, lib, spIdx) {
    var all = lib.lib.filter(function (e) { return e[0] === spIdx; });
    var sb = buildOf(store.st);
    var out = { n: all.length, build: buildTxt(sb, store.st), same: [], best: null };
    if (!sb.length) return out;
    all.forEach(function (e) { var mp = pts(e); if (sameBuild(sb, store.unk, mp)) out.same.push({ e: e, p: mp, cd: colDiff(store.co, e[4]) }); });
    if (!out.same.length) {
      // outros builds que você tem dessa espécie (para mostrar)
      var seen = {}; out.others = [];
      all.forEach(function (e) { var mp = pts(e), t = buildTxt(buildOf(mp), mp); if (!seen[t]) { seen[t] = 1; out.others.push(t); } });
      return out;
    }
    // o mais parecido: primeiro a cor (menos regiões diferentes), depois os status
    out.same.forEach(function (x) { var d = 0; sb.forEach(function (k) { d += Math.abs((store.st[k] || 0) - (x.p[k] || 0)); }); x.sd = d; });
    out.same.sort(function (a, b) { return a.cd.length - b.cd.length || a.sd - b.sd; });
    var b = out.same[0];
    out.best = b;
    out.hasCombo = out.same.some(function (x) { return !x.cd.length; });
    out.rows = sb.concat(store.unk && b ? buildOf(b.p).filter(function (k) { return sb.indexOf(k) < 0; }) : []).map(function (k) {
      var lv = store.st[k] != null ? store.st[k] : null, me = b.p[k] || 0;
      var top = 0; out.same.forEach(function (x) { if ((x.p[k] || 0) > top) top = x.p[k] || 0; });
      return { k: k, n: BYK[k].n, loja: lv, meu: me, d: lv == null ? null : lv - me, acimaTodos: lv != null && lv > top };
    });
    return out;
  }

  /* ---------- vigia da OldManSurvivor: transforma a lista da loja em itens para o app ---------- */
  // acha a maior lista de objetos no JSON que a loja recebe (não depende dos nomes exatos dos campos)
  function bigArray(o, depth) {
    var best = null;
    (function walk(x, d) {
      if (!x || typeof x !== "object" || d > 5) return;
      if (Array.isArray(x)) {
        var objs = x.filter(function (y) { return y && typeof y === "object" && !Array.isArray(y); });
        if (objs.length >= 2 && objs.length >= x.length * 0.8 && (!best || objs.length > best.length)) best = objs;
        x.slice(0, 50).forEach(function (y) { walk(y, d + 1); });
      } else Object.keys(x).forEach(function (k) { walk(x[k], d + 1); });
    })(o, 0);
    return best || [];
  }
  function flat(o, pre, out, d) {
    Object.keys(o || {}).forEach(function (k) {
      var v = o[k], key = pre ? pre + "." + k : k;
      if (v == null) return;
      if (typeof v === "object") { if (d < 2) { if (Array.isArray(v)) { if (v.every(function (z) { return typeof z !== "object"; })) out.push([key, v.join(",")]); else v.slice(0, 8).forEach(function (z, i) { if (z && typeof z === "object") flat(z, key + i, out, d + 1); }); } else flat(v, key, out, d + 1); } return; }
      out.push([key, v]);
    });
    return out;
  }
  function jsonToItems(text) {
    var j; try { j = JSON.parse(text); } catch (e) { return []; }
    return bigArray(j).map(function (o, i) {
      var f = flat(o, "", [], 0), id = "", nm = [], q = null, en = true, rest = [];
      f.forEach(function (kv) {
        var k = kv[0], v = kv[1], kl = k.toLowerCase();
        if (!id && /(^|\.)(_?id|uuid|slug|codigo|code)$/.test(kl) && (typeof v === "string" || typeof v === "number")) { id = String(v); return; }
        if (typeof v === "string" && /(nome|name|esp[eé]cie|species|dino|titulo|title|varia|status|categoria|category|tipo)/i.test(kl) && v.length < 60 && !/^https?:/i.test(v)) { if (nm.indexOf(v) < 0) nm.push(v); return; }
        if (q === null && /(estoque|stock|qtd|quantidade|quantity|qty|available_?count)/i.test(kl) && !isNaN(+v)) { q = +v; return; }
        if (typeof v === "boolean" && /(ativo|active|enabled|dispon|available)/i.test(kl)) { en = v; return; }
        if (/^https?:|\.(png|jpe?g|webp|gif)$/i.test(String(v)) || String(v).length > 80) return;
        rest.push(k.split(".").pop() + ": " + v);
      });
      if (!nm.length) f.forEach(function (kv) { if (typeof kv[1] === "string" && kv[1].length < 40 && !/^https?:/i.test(kv[1]) && nm.length < 4) nm.push(kv[1]); });
      if (q === null) q = 1;
      return { _id: "om:" + (id || hashS(JSON.stringify(o)).toString(36)), name: nm.join(" · ").slice(0, 160) || "Dino " + (i + 1), description: rest.join(" | ").slice(0, 400), quantity: { current: q, total: q }, enabled: en };
    });
  }
  function hashS(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; }
  // card lido da página (quando a loja não usa uma lista em JSON)
  function cardToItem(d) {
    var st = Object.keys(d.st || {}).filter(function (k) { return d.st[k] > 0; }).map(function (k) { return k + d.st[k]; }).join(" ");
    var nm = [d.sp || "Dino", d.vari, st].filter(Boolean).join(" · ");
    return { _id: "om:" + hashS(nm + "|" + (d.co || []).join(",") + "|" + d.lvl).toString(36), name: nm, description: "Nível " + (d.lvl || "?") + " | cores " + (d.co || []).join(",") + " | " + st, quantity: { current: 1, total: 1 }, enabled: true };
  }

  function cleanName(s) { return String(s || "").replace(/\(.*$/, "").replace(/(\s+[A-Za-z]{1,2})+\s*$/, "").trim(); }
  return { jsonToItems: jsonToItems, cardToItem: cardToItem, cleanName: cleanName, parseAK: parseAK, compareDino: compareDino, ST: ST, norm: norm, matchSpecies: matchSpecies, parseSE: parseSE, parseOM: parseOM, compare: compare, cleanTitle: cleanTitle, iconKey: iconKey };
})();
if (typeof module !== "undefined") module.exports = ARKC;
