/* Contador de estoque por base (TESTE, 28/12/2026)
   Caminho seguro: nada lê o inventário do jogo nem arrisca a conta em oficial.
   O Flávio manda foto da tela para a Mayra ou fala/digita os números aqui;
   o site guarda por base, compara com o mínimo de cada base e monta a rota
   de farm do que vai faltar. Dados na chave arkEstoqueBases (backup + sincronização). */
(function(){
"use strict";
var KEY="arkEstoqueBases";
/* catálogo de manutenção: nome, mínimo sugerido (ele ajusta), onde farmar, apelidos */
var CAT=[
 ["Gasolina",200,"refinar óleo + couro na forja/bancada química",["gasolina","gasoline","gas"]],
 ["Cooked Meat Jerky (reserva)",500,"carne cozida + óleo + faísca na fogueira com sal conservante; é a reserva da Maeguana, comida por último",["cooked meat jerky","meat jerky","jerky","carne seca","carne seca cozida","reserva"]],
 ["Carne crua",1000,"caçar com carnívoro; guardar na Maeguana/cocho",["carne crua","raw meat","carne"]],
 ["Carne cozida",500,"cozinhar carne crua na fogueira/forja",["carne cozida","cooked meat"]],
 ["Prime Meat Jerky",100,"prime cozida + óleo + faísca na fogueira com sal conservante",["prime meat jerky","prime jerky","jerky prime"]],
 ["Elemento",100,"chefes, veios de elemento e conversão de pó de elemento",["elemento","element"]],
 ["Pó de elemento",5000,"Gacha, lâmpadas/cadeiras no Extinction e drops",["po de elemento","element dust","po"]],
 ["Lingote de metal",5000,"metal bruto na forja; Anky + Argy",["lingote de metal","lingote","metal ingot","ingot"]],
 ["Metal bruto",5000,"Anky nas pedras de metal",["metal bruto","metal"]],
 ["Cristal",2000,"Anky/picareta nos cristais",["cristal","crystal"]],
 ["Obsidiana",2000,"Anky nas pedras pretas de obsidiana",["obsidiana","obsidian"]],
 ["Polímero",2000,"farmar ou fabricar de obsidiana + pasta cimentante",["polimero","polymer"]],
 ["Polímero orgânico",1000,"Kairuku, Hesperornis, Mantis; estraga rápido",["polimero organico","organic polymer"]],
 ["Pasta cimentante",5000,"Achatina, castor ou fabricar de quitina/queratina + pedra",["pasta cimentante","pasta","cementing paste","cimento"]],
 ["Quitina",5000,"insetos e caranguejos; também comida do Enigmasaur",["quitina","chitin"]],
 ["Pérolas de sílica",2000,"ostras no fundo do mar/rios",["perolas de silica","perola de silica","silica","silica pearls"]],
 ["Pérola negra",500,"eurypterids, trilobitas, Alpha e Gacha",["perola negra","perolas negras","black pearl"]],
 ["Óleo",2000,"nós de óleo, Basilosaurus, trilobitas",["oleo","oil"]],
 ["Eletrônicos",1000,"fabricar de pérolas de sílica + lingote",["eletronicos","electronics"]],
 ["Pólvora",5000,"fabricar de faísca + carvão",["polvora","gunpowder"]],
 ["Faísca (Sparkpowder)",2000,"fabricar de sílex + pedra",["faisca","sparkpowder","spark"]],
 ["Carvão",2000,"queimar madeira na fogueira/forja",["carvao","charcoal"]],
 ["Pedra",5000,"Doedicurus nas pedras",["pedra","stone"]],
 ["Madeira",5000,"Castoroides/Theri nas árvores",["madeira","wood"]],
 ["Palha",5000,"picareta nas árvores",["palha","thatch"]],
 ["Fibra",5000,"foice/gorila nos arbustos",["fibra","fiber"]],
 ["Couro",5000,"caçar e colher com machado/Theri",["couro","hide"]],
 ["Sílex",2000,"picareta nas pedras",["silex","flint"]],
 ["Areia",2000,"pá/picareta na praia e deserto",["areia","sand"]],
 ["Argila",2000,"pá nas margens de rio",["argila","clay"]],
 ["Enxofre",1000,"pedras amarelas de enxofre",["enxofre","sulfur","sulfuro"]],
 ["Gema azul",500,"Aberration: pedras de gema azul",["gema azul","blue gem"]],
 ["Gema vermelha",500,"Aberration: pedras de gema vermelha",["gema vermelha","red gem"]],
 ["Gema verde",500,"Aberration: pedras de gema verde",["gema verde","green gem"]],
 ["Ração (kibble)",100,"cozinhar ovo + ingredientes na panela",["racao","kibble"]],
 ["Cryopod vazia",20,"fabricar no replicador/terminal ou comprar",["cryopod","criopod","cryo"]],
 ["Blood Pack",100,"seringa no próprio personagem; comida de Desmodus/Bloodstalker",["blood pack","bolsa de sangue","sangue"]]
];
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim()}
var ALIAS={};
CAT.forEach(function(c){ALIAS[norm(c[0])]=c[0];(c[3]||[]).forEach(function(a){ALIAS[norm(a)]=c[0]})});
/* apelidos longos primeiro, para "carne seca cozida" não virar "carne" */
var ALIASES=Object.keys(ALIAS).sort(function(a,b){return b.length-a.length});
function farmDe(nome){for(var i=0;i<CAT.length;i++)if(CAT[i][0]===nome)return CAT[i][2];return""}
function minSugerido(nome){for(var i=0;i<CAT.length;i++)if(CAT[i][0]===nome)return CAT[i][1];return 0}

var DB=null;
try{DB=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){DB=null}
if(!DB||typeof DB!=="object"||!Array.isArray(DB.bases))DB={bases:[],sel:""};
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}}
function basePadrao(nome){var items={};CAT.forEach(function(c){items[c[0]]={q:null,min:c[1],t:0}});return{id:"b"+Date.now()+Math.floor(Math.random()*1e6),nome:nome,items:items}}
function nomesCadastrados(){
  var out=[],vistos={};
  try{(typeof BS!=="undefined"?BS:[]).forEach(function(b){
    var n=[b.s,b.m,b.n].filter(Boolean).join(" · ");if(n&&!vistos[n]){vistos[n]=1;out.push(n)}})}catch(e){}
  if(!out.length)out=["5877 · Extinction","6040 · Astraeos","5674 · The Center"];
  return out;
}
if(!DB.bases.length){nomesCadastrados().forEach(function(n){DB.bases.push(basePadrao(n))});DB.sel=DB.bases[0].id;save()}
DB.bases.forEach(function(b){b.items=b.items||{};CAT.forEach(function(c){if(!b.items[c[0]])b.items[c[0]]={q:null,min:c[1],t:0}})});
function baseAtual(){for(var i=0;i<DB.bases.length;i++)if(DB.bases[i].id===DB.sel)return DB.bases[i];return DB.bases[0]}

function fmtN(n){return (+n||0).toLocaleString("pt-BR")}
function quando(t){if(!t)return"nunca conferido";var m=Math.floor((Date.now()-t)/60000);
  return m<1?"agora":m<60?"há "+m+" min":m<1440?"há "+Math.floor(m/60)+"h "+(m%60)+"min":"há "+Math.floor(m/1440)+"d "+Math.floor(m%1440/60)+"h"}
function faltas(b){
  var out=[];
  Object.keys(b.items).forEach(function(nome){var it=b.items[nome];
    if(it&&it.q!=null&&it.min>0&&it.q<it.min)out.push({base:b.nome,item:nome,q:it.q,min:it.min,falta:it.min-it.q,ratio:it.min?it.q/it.min:0,farm:farmDe(nome)})});
  out.sort(function(a,b2){return a.ratio-b2.ratio||b2.falta-a.falta});
  return out;
}
function naoConferidos(b){var n=0;Object.keys(b.items).forEach(function(k){if(b.items[k].q==null&&b.items[k].min>0)n++});return n}
window.arkEstoqueBasesResumo=function(){
  var tot=0,piores=[];
  DB.bases.forEach(function(b){var f=faltas(b);tot+=f.length;f.slice(0,2).forEach(function(x){piores.push(x)})});
  if(!tot)return"";
  piores.sort(function(a,b){return a.ratio-b.ratio});
  return "🧺 Farm de manutenção: "+tot+" item(ns) abaixo do mínimo"+(piores.length?" · pior: "+piores[0].item+" na base "+piores[0].base+" ("+fmtN(piores[0].q)+" de "+fmtN(piores[0].min)+", faltam "+fmtN(piores[0].falta)+")":"");
};

/* lê números falados/colados: "gasolina 120, metal 8 mil, jerky: 300" ou "120 de gasolina" */
function parseNum(s){
  s=String(s||"").trim().toLowerCase();
  var mult=1;
  if(/\bmil\b/.test(s)||/k$/.test(s))mult=1000;
  if(/milh/.test(s))mult=1000000;
  s=s.replace(/\bmil\b/g,"").replace(/milh[õo]es?/g,"").replace(/k$/,"").trim();
  s=s.replace(/\./g,"").replace(",",".");
  var v=parseFloat(s);return isNaN(v)?null:Math.round(v*mult);
}
function parseTexto(txt){
  var limpo=String(txt||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/(\d)\.(\d{3}\b)/g,"$1$2").replace(/(\d)\.(\d{3}\b)/g,"$1$2")
    .replace(/([.,])(?![0-9])/g," ").replace(/[^a-z0-9.,]+/g," ");
  var toks=limpo.split(/\s+/).filter(Boolean),usado={},achados={};
  function numEm(i){
    if(i<0||i>=toks.length||usado[i])return null;
    var m=/^(\d+(?:[.,]\d+)?)(k|mil)?$/.exec(toks[i]);if(!m)return null;
    var v=parseFloat(m[1].replace(",",".")),fim=i;
    if(m[2])v*=1000;
    else if(toks[i+1]==="mil"&&!usado[i+1]){v*=1000;fim=i+1}
    else if(/^milh/.test(toks[i+1]||"")&&!usado[i+1]){v*=1000000;fim=i+1}
    return{v:Math.round(v),ini:i,fim:fim};
  }
  ALIASES.forEach(function(a){
    var partes=a.split(" ");
    for(var i=0;i+partes.length<=toks.length;i++){
      var ok=true;
      for(var j=0;j<partes.length;j++)if(toks[i+j]!==partes[j]||usado[i+j]){ok=false;break}
      if(!ok)continue;
      var depois=i+partes.length;
      if(toks[depois]==="de")depois++;
      var n=numEm(depois),antes=null;
      if(!n){var k=i-1;if(toks[k]==="de")k--;antes=numEm(k);if(antes&&antes.fim!==k)antes=null;n=antes}
      if(!n)continue;
      for(var x=i;x<i+partes.length;x++)usado[x]=1;
      for(var y=n.ini;y<=n.fim;y++)usado[y]=1;
      achados[ALIAS[a]]=n.v;
    }
  });
  return Object.keys(achados).map(function(k){return{item:k,q:achados[k]}});
}
window.arkEstoqueParse=parseTexto;

function el(tag,txt,css){var e=document.createElement(tag);if(tag==="button")e.type="button";if(txt!=null)e.textContent=txt;if(css)e.style.cssText=css;return e}
var BTN="width:auto;min-height:0;padding:8px 12px;border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:8px;cursor:pointer";
var INP="padding:9px;border-radius:8px;border:1px solid var(--bd);background:var(--bg);color:var(--tx)";

function render(){
  var host=document.getElementById("estbases");if(!host)return;
  host.innerHTML="";
  var b=baseAtual();if(!b)return;DB.sel=b.id;

  var cab=el("div",null,"display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0");
  var sel=document.createElement("select");sel.setAttribute("aria-label","Base do contador de estoque");sel.style.cssText=INP+";flex:1 1 200px";
  DB.bases.forEach(function(x){var o=document.createElement("option");o.value=x.id;o.textContent=x.nome;sel.appendChild(o)});
  sel.value=b.id;sel.onchange=function(){DB.sel=sel.value;save();render()};
  cab.appendChild(sel);
  var nova=el("button","＋ Base",BTN);nova.title="Adicionar outra base ao contador";
  nova.onclick=function(){var n=prompt("Nome da base (ex.: 5877 Extinction, base do gelo)");if(!n||!n.trim())return;
    var nb=basePadrao(n.trim().slice(0,60));DB.bases.push(nb);DB.sel=nb.id;save();render()};
  cab.appendChild(nova);
  var trazer=el("button","Trazer bases cadastradas",BTN);
  trazer.onclick=function(){var add=0;nomesCadastrados().forEach(function(n){
    if(!DB.bases.some(function(x){return x.nome===n})){DB.bases.push(basePadrao(n));add++}});
    save();render();msg(add?add+" base(s) trazida(s) do cadastro de bases/decay.":"As bases cadastradas já estão aqui.")};
  cab.appendChild(trazer);
  host.appendChild(cab);

  var msgEl=el("small",null,"display:block;margin:4px 0;color:var(--mut)");msgEl.id="estbmsg";host.appendChild(msgEl);
  function msg(t){var m=document.getElementById("estbmsg");if(m)m.textContent=t}

  /* entrada rápida: falar, colar ou foto */
  var ta=document.createElement("textarea");ta.rows=3;ta.style.cssText="width:100%;"+INP;
  ta.placeholder="Fale ou cole os números desta base. Ex.: gasolina 120, lingote 8 mil, jerky 300, carne crua 2000";
  ta.setAttribute("aria-label","Números do estoque desta base, falados ou colados");
  host.appendChild(ta);
  var linha=el("div",null,"display:flex;gap:6px;flex-wrap:wrap;margin-top:6px");
  var aplicar=el("button","Guardar números nesta base",BTN+";font-weight:700");
  aplicar.onclick=function(){
    var ach=parseTexto(ta.value);
    if(!ach.length){msg("Não reconheci nenhum item com número. Tente assim: gasolina 120, metal 8000, jerky 300.");return}
    var agora=Date.now();
    ach.forEach(function(x){if(!b.items[x.item])b.items[x.item]={q:null,min:minSugerido(x.item),t:0};
      b.items[x.item].q=x.q;b.items[x.item].t=agora});
    save();render();
    var m=document.getElementById("estbmsg");
    if(m)m.textContent="Guardado em "+b.nome+": "+ach.map(function(x){return x.item+" "+fmtN(x.q)}).join(" · ")+". Confira abaixo se algum número saiu trocado.";
  };
  linha.appendChild(aplicar);

  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){
    var falar=el("button","🎤 Falar números",BTN);
    falar.onclick=function(){
      try{var r=new SR();r.lang="pt-BR";r.interimResults=false;
        falar.textContent="🎤 Ouvindo… fale item e número";
        r.onresult=function(ev){var t="";for(var i=0;i<ev.results.length;i++)t+=ev.results[i][0].transcript+" ";
          ta.value=(ta.value?ta.value+" ":"")+t.trim();falar.textContent="🎤 Falar números";
          msg("Ouvi: “"+t.trim()+"”. Confira e toque em Guardar números.")};
        r.onerror=function(){falar.textContent="🎤 Falar números";msg("Não consegui ouvir. Pode digitar ou colar os números.")};
        r.onend=function(){falar.textContent="🎤 Falar números"};
        r.start()}catch(e){msg("Microfone não disponível aqui. Pode digitar ou colar os números.")}
    };
    linha.appendChild(falar);
  }
  var fotoLab=el("label","📷 Foto da tela",BTN+";display:inline-flex;align-items:center;cursor:pointer");
  var foto=document.createElement("input");foto.type="file";foto.accept="image/*";foto.style.display="none";
  foto.setAttribute("aria-label","Foto da tela do jogo com o estoque");
  fotoLab.appendChild(foto);linha.appendChild(fotoLab);
  host.appendChild(linha);
  var fotoBox=el("div",null,"margin-top:6px");host.appendChild(fotoBox);
  foto.onchange=function(){
    var f=foto.files&&foto.files[0];if(!f)return;
    fotoBox.innerHTML="";
    var img=document.createElement("img");img.alt="Foto da tela enviada para conferir o estoque";
    img.style.cssText="max-width:100%;border-radius:10px;border:1px solid var(--bd)";
    img.src=URL.createObjectURL(f);fotoBox.appendChild(img);
    msg("Foto aberta só neste aparelho, para você conferir. Se este navegador souber ler o texto da foto, os números caem na caixa acima; senão, mande a foto para a Mayra no chat que ela devolve os números para colar, ou dite/digite aqui.");
    if(window.TextDetector&&window.createImageBitmap){
      createImageBitmap(f).then(function(bm){return new TextDetector().detect(bm)}).then(function(res){
        var t=(res||[]).map(function(x){return x.rawValue}).join(" ");
        if(t){ta.value=(ta.value?ta.value+" ":"")+t;msg("Li este texto da foto e coloquei na caixa acima. Confira os números antes de guardar.")}
      }).catch(function(){});
    }
  };

  /* tabela da base */
  var f=faltas(b),nc=naoConferidos(b);
  var resumo=el("div",null,"margin:10px 0 6px;font-weight:700");
  resumo.textContent=b.nome+": "+(f.length?f.length+" item(ns) abaixo do mínimo":"nada abaixo do mínimo do que já foi conferido")+(nc?" · "+nc+" ainda não conferido(s)":"");
  host.appendChild(resumo);

  var tab=document.createElement("table");tab.style.cssText="width:100%;border-collapse:collapse;font-size:.9rem";
  var thead=document.createElement("thead"),tr=document.createElement("tr");
  ["Item","Tem agora","Mínimo desta base","Situação"].forEach(function(h){
    var th=el("th",h,"text-align:left;padding:6px 4px;border-bottom:1px solid var(--bd)");tr.appendChild(th)});
  thead.appendChild(tr);tab.appendChild(thead);
  var tbody=document.createElement("tbody");
  var nomes=Object.keys(b.items).sort(function(x,y){
    var ix=b.items[x],iy=b.items[y];
    var fx=ix.q!=null&&ix.min>0&&ix.q<ix.min?0:ix.q==null?1:2;
    var fy=iy.q!=null&&iy.min>0&&iy.q<iy.min?0:iy.q==null?1:2;
    return fx-fy||(x<y?-1:1)});
  nomes.forEach(function(nome){
    var it=b.items[nome],row=document.createElement("tr");
    var tdNome=el("td",null,"padding:6px 4px;border-bottom:1px solid var(--bd)");
    var cabNome=el("div",null,"display:flex;align-items:center;gap:6px");
    if(window.arkItemIcone)cabNome.appendChild(arkItemIcone(nome));
    cabNome.appendChild(el("b",nome));tdNome.appendChild(cabNome);
    var farm=farmDe(nome);if(farm){var sm=el("small",farm,"display:block;color:var(--mut)");tdNome.appendChild(sm)}
    row.appendChild(tdNome);
    var tdQ=el("td",null,"padding:6px 4px;border-bottom:1px solid var(--bd)");
    var iq=document.createElement("input");iq.type="number";iq.min="0";iq.inputMode="numeric";
    iq.value=it.q==null?"":it.q;iq.placeholder="—";iq.style.cssText=INP+";width:104px";
    iq.setAttribute("aria-label","Quantidade de "+nome+" nesta base");
    iq.onchange=function(){var v=iq.value.trim();it.q=v===""?null:Math.max(0,Math.round(+v||0));it.t=Date.now();save();render()};
    tdQ.appendChild(iq);
    var qd=el("small",quando(it.t),"display:block;color:var(--mut)");tdQ.appendChild(qd);
    row.appendChild(tdQ);
    var tdM=el("td",null,"padding:6px 4px;border-bottom:1px solid var(--bd)");
    var im=document.createElement("input");im.type="number";im.min="0";im.inputMode="numeric";
    im.value=it.min||0;im.style.cssText=INP+";width:104px";
    im.setAttribute("aria-label","Mínimo de "+nome+" nesta base");
    im.onchange=function(){it.min=Math.max(0,Math.round(+im.value||0));save();render()};
    tdM.appendChild(im);row.appendChild(tdM);
    var tdS=el("td",null,"padding:6px 4px;border-bottom:1px solid var(--bd);font-weight:700");
    if(it.q==null)tdS.textContent="não conferido";
    else if(it.min>0&&it.q<it.min)tdS.textContent="⚠️ faltam "+fmtN(it.min-it.q);
    else tdS.textContent="✅ ok";
    row.appendChild(tdS);tbody.appendChild(row);
  });
  tab.appendChild(tbody);
  var wrap=el("div",null,"overflow-x:auto");wrap.appendChild(tab);host.appendChild(wrap);

  var addItem=el("div",null,"display:flex;gap:6px;flex-wrap:wrap;margin-top:8px");
  var nomeNovo=document.createElement("input");nomeNovo.placeholder="Outro item (ex.: Elemento instável)";
  nomeNovo.style.cssText=INP+";flex:1 1 200px";nomeNovo.setAttribute("aria-label","Nome de outro item para contar");
  var btnItem=el("button","Adicionar item",BTN);
  btnItem.onclick=function(){var n=nomeNovo.value.trim().slice(0,60);if(!n)return;
    if(!b.items[n])b.items[n]={q:null,min:0,t:0};save();render()};
  addItem.appendChild(nomeNovo);addItem.appendChild(btnItem);host.appendChild(addItem);

  /* rota de farm de todas as bases */
  var rota=el("div",null,"margin-top:14px;padding:10px;border:1px solid var(--bd);border-radius:10px");
  rota.appendChild(el("b","🧺 Rota de farm de manutenção (todas as bases)"));
  var qualquer=false,textoRota=[];
  DB.bases.forEach(function(bb){
    var ff=faltas(bb);if(!ff.length)return;qualquer=true;
    var h=el("div",bb.nome,"font-weight:700;margin-top:8px");rota.appendChild(h);
    textoRota.push(bb.nome+":");
    ff.forEach(function(x){
      var liRota=el("div",null,"margin:2px 0 2px 8px;display:flex;align-items:center;gap:6px");
      if(window.arkItemIcone)liRota.appendChild(arkItemIcone(x.item));
      liRota.appendChild(el("span",x.item+": farmar "+fmtN(x.falta)+" (tem "+fmtN(x.q)+" de "+fmtN(x.min)+")"+(x.farm?" — "+x.farm:"")));
      rota.appendChild(liRota);
      textoRota.push("- "+x.item+": farmar "+fmtN(x.falta)+" (tem "+fmtN(x.q)+" de "+fmtN(x.min)+")");
    });
  });
  if(!qualquer)rota.appendChild(el("div","Nada abaixo do mínimo do que já foi conferido. Confira uma base falando ou colando os números para a rota aparecer.","margin-top:6px;color:var(--mut)"));
  if(qualquer){
    var copiar=el("button","Copiar rota",BTN+";margin-top:8px");
    copiar.onclick=function(){try{navigator.clipboard.writeText("Rota de farm de manutenção\n"+textoRota.join("\n"));
      copiar.textContent="Rota copiada"}catch(e){copiar.textContent="Não consegui copiar"}};
    rota.appendChild(copiar);
  }
  host.appendChild(rota);

  var perigo=el("div",null,"display:flex;gap:6px;flex-wrap:wrap;margin-top:10px");
  var apagarBase=el("button","Apagar esta base do teste",BTN);
  apagarBase.onclick=function(){
    if(apagarBase.dataset.s!=="1"){apagarBase.dataset.s="1";apagarBase.textContent="Tocar de novo para apagar "+b.nome;return}
    DB.bases=DB.bases.filter(function(x){return x.id!==b.id});
    if(!DB.bases.length)DB.bases.push(basePadrao("5877 · Extinction"));
    DB.sel=DB.bases[0].id;save();render()};
  perigo.appendChild(apagarBase);
  var zerar=el("button","Zerar o teste inteiro",BTN);
  zerar.onclick=function(){
    if(zerar.dataset.s!=="1"){zerar.dataset.s="1";zerar.textContent="Tocar de novo para zerar o teste";return}
    DB={bases:[],sel:""};nomesCadastrados().forEach(function(n){DB.bases.push(basePadrao(n))});
    DB.sel=DB.bases[0].id;save();render()};
  perigo.appendChild(zerar);
  host.appendChild(perigo);
  host.appendChild(el("small","Teste: se não gostar, é só zerar aqui que o resto do site continua igual. Os mínimos são sugestões para ajustar por base; item sem número fica “não conferido” e não entra na rota. Ícones dos itens: ARK Wiki (ark.wiki.gg), imagens do jogo © Studio Wildcard.","display:block;margin-top:8px;color:var(--mut)"));
}
window.arkEstoqueBasesRender=render;
window.addEventListener("storage",function(e){if(e.key===KEY){try{DB=JSON.parse(e.newValue||"null")||DB}catch(x){}render()}});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",render);else render();
})();
