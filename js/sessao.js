/* Plano da sessão solo (28/12/2026) — ferramenta nº 1 do plano solo.
   Oficial PvE, sem breeding/mutação: filhote comprado já bridado, cor e
   farm de manutenção das bases como frente principal.
   Só lê dados que o site já guarda (criação, bases/decay, vigia, estoque
   por base, cofres, lojas, resgates) e escreve só na chave arkSessao
   (backup + sincronização). Nunca controla o personagem. */
(function(){
"use strict";
var KEY="arkSessao";
function load(){try{var o=JSON.parse(localStorage.getItem(KEY)||"null");if(o&&typeof o==="object")return o}catch(e){}return{}}
var S=load();
S.tempoMin=S.tempoMin||60;S.servidor=S.servidor||"";S.meta=S.meta||"";
S.passos=Array.isArray(S.passos)?S.passos:[];S.proxima=Array.isArray(S.proxima)?S.proxima:[];
function save(){S.atualizadoEm=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function el(tag,txt,cls){var e=document.createElement(tag);if(tag==="button")e.type="button";if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e}
function hh(t){var d=new Date(t);return (d.getHours()<10?"0":"")+d.getHours()+":"+(d.getMinutes()<10?"0":"")+d.getMinutes()}
function lt(ms){var m=Math.round(Math.abs(ms)/60000);if(m<1)return"agora";if(m<60)return m+"min";var h=Math.floor(m/60);return h+"h"+(m%60?" "+(m%60)+"min":"")}
function fmtN(n){return (+n||0).toLocaleString("pt-BR")}
function G(nome,padrao){try{var v=window[nome];return v==null?padrao:v}catch(e){return padrao}}
/* globais do app.js são var no topo: acessíveis pelo nome, com guarda */
function dados(){
  var d={R:[],BS:[],VG:[],EST:{},COF:[],LJ:{},RS:[]};
  try{d.R=typeof R!=="undefined"?R:[]}catch(e){}
  try{d.BS=typeof BS!=="undefined"?BS:[]}catch(e){}
  try{d.VG=typeof VG!=="undefined"?VG:[]}catch(e){}
  try{d.EST=typeof EST!=="undefined"?EST:{}}catch(e){}
  try{d.COF=typeof COF!=="undefined"?COF:[]}catch(e){}
  try{d.LJ=typeof LJ!=="undefined"?LJ:{}}catch(e){}
  try{d.RS=typeof RS!=="undefined"?RS:[]}catch(e){}
  return d;
}
function faltasEstoque(){
  var out=[];
  try{
    var db=JSON.parse(localStorage.getItem("arkEstoqueBases")||"null");
    if(db&&Array.isArray(db.bases))db.bases.forEach(function(b){
      var itens=[];
      Object.keys(b.items||{}).forEach(function(nome){var it=b.items[nome];
        if(it&&it.q!=null&&it.min>0&&it.q<it.min)itens.push({item:nome,q:it.q,min:it.min,falta:it.min-it.q,ratio:it.q/it.min})});
      if(itens.length){itens.sort(function(a,c){return a.ratio-c.ratio});
        out.push({base:b.nome,itens:itens,pior:itens[0].ratio})}
    });
  }catch(e){}
  out.sort(function(a,b){return a.pior-b.pior});
  return out;
}
function faltaEspelhar(COF){
  var grupos={};
  (COF||[]).forEach(function(x){if(["venda","filhote","cor"].indexOf(x.t)>=0)return;
    var k=(x.t||"")+"|"+String(x.n||"").trim().toLowerCase();
    grupos[k]=grupos[k]||{n:x.n,v:{}};grupos[k].v[x.v]=1});
  return Object.keys(grupos).map(function(k){return grupos[k]})
    .filter(function(e){return Object.keys(e.v).length<3});
}
/* monta os passos em ordem: urgente, farm de manutenção (bloco fixo),
   meta em foco, aproveita a viagem, se sobrar tempo. */
function montar(tempoMin,servidor,meta,now){
  now=now||Date.now();
  var d=dados(),passos=[],avisos=[];
  function add(tipo,texto,sub,min,tab,srv){
    passos.push({id:tipo+"|"+texto,tipo:tipo,texto:texto,sub:sub||"",min:min,tab:tab||"",servidor:srv||"",feitoEm:0});
  }
  /* 1) urgente dentro da sessão (ou vencido) */
  var imp={};
  d.R.forEach(function(r){try{if(typeof sync==="function")sync(r)}catch(e){}
    if(r.noImp||!r.run||r.T1<=0||r.accM>=r.T1*60000)return;
    if(r.rem<=tempoMin*60000){var o=imp[r.n]=imp[r.n]||{n:0,rem:Infinity};
      o.n++;o.rem=Math.min(o.rem,r.rem)}});
  Object.keys(imp).sort(function(a,b){return imp[a].rem-imp[b].rem}).forEach(function(n){
    var o=imp[n];
    add("urgente","🥚 Imprint · "+n+(o.n>1?" ×"+o.n:""),
      o.rem<=0?"pronto há "+lt(o.rem)+" — faça o care antes de qualquer coisa"
              :"em "+lt(o.rem)+" ("+hh(now+o.rem)+")",5,"dinos");
  });
  /* matriz sem imprint: só entra no plano quando fica adulto dentro da sessão */
  var adu={};
  d.R.forEach(function(r){try{if(typeof sync==="function")sync(r)}catch(e){}
    if(!r.noImp||!r.run||r.T1<=0||r.accM>=r.T1*60000)return;
    var ea=(typeof eta==="function")?eta(r):Infinity;
    if(ea<=tempoMin*60000){var o=adu[r.n]=adu[r.n]||{n:0,ea:Infinity};o.n++;o.ea=Math.min(o.ea,ea)}});
  Object.keys(adu).sort(function(a,b){return adu[a].ea-adu[b].ea}).forEach(function(n){
    var o=adu[n];
    add("urgente","🎉 Fica adulto · "+n+(o.n>1?" ×"+o.n:"")+" (matriz, sem imprint)",
      "em "+lt(o.ea)+" ("+hh(now+o.ea)+") — é o único aviso dele",5,"dinos");
  });
  d.BS.forEach(function(b){if(!b.e)return;var m=b.e-now;
    if(m<864e5)add("urgente","🏠 Renovar decay · "+(typeof bsLabel==="function"?bsLabel(b):(b.s||"base")),
      m<=0?"venceu há "+lt(m)+" — confira se ainda está de pé":"cai em "+lt(m)+" ("+hh(b.e)+")",
      5,"srv",String(b.s||""))});
  d.VG.forEach(function(v){if(!v.e)return;var m=v.e-now;
    if(m<tempoMin*60000&&m>-216e5)add("urgente","🔭 Base vigiada caindo · "+(typeof vgLbl==="function"?vgLbl(v):"base"),
      m<=0?"já pode ter caído — vale ir olhar":"cai em "+lt(m)+" ("+hh(v.e)+")",10,"srv",String(v.s||""))});
  /* imprint logo depois da sessão: aviso, não passo */
  var depois=d.R.filter(function(r){return !r.noImp&&r.run&&r.T1>0&&r.accM<r.T1*60000&&
    r.rem>tempoMin*60000&&r.rem<(tempoMin+120)*60000})
    .sort(function(a,b){return a.rem-b.rem})[0];
  if(depois)avisos.push("⏰ Não comece nada longo no fim: imprint de "+depois.n+" às "+hh(now+depois.rem)+".");
  /* 2) farm de manutenção das bases (frente principal, bloco fixo) */
  faltasEstoque().forEach(function(f){
    var lista=f.itens.slice(0,3).map(function(x){
      return x.item+" faltam "+fmtN(x.falta)+" ("+fmtN(x.q)+" de "+fmtN(x.min)+")"}).join(" · ");
    add("farm","🧺 Farm de manutenção · "+f.base,lista+(f.itens.length>3?" · e mais "+(f.itens.length-3)+" item(ns)":"")+
      " — gerador, comida dos dinos e reserva de jerky conferidos na visita",30,"est",f.base);
  });
  /* 3) meta em foco (dele, ou sugestão honesta a partir dos dados) */
  var esp=faltaEspelhar(d.COF);
  if(meta&&meta.trim()){
    add("meta","🎯 Meta de hoje: "+meta.trim(),"uma meta em foco por vez; quebre em passos pequenos no jogo",30,"");
  }else if(esp.length){
    add("meta","🎯 Sugestão de meta: espelhar "+esp[0].n,
      esp.length+" item(ns) falta(m) espelhar nos cofres — sugestão, troque pela sua meta se quiser",30,"srv");
  }else{
    var baixo=Object.keys(d.EST||{}).filter(function(k){return d.EST[k]&&d.EST[k].q<5000})
      .sort(function(a,b){return d.EST[a].q-d.EST[b].q})[0];
    if(baixo)add("meta","🎯 Sugestão de meta: farmar "+baixo,
      "estoque em "+fmtN(d.EST[baixo].q)+" — sugestão, troque pela sua meta se quiser",30,"est");
  }
  /* 4) aproveita a viagem */
  d.BS.forEach(function(b){if(!b.e)return;var m=b.e-now;
    if(m>=864e5&&m<1728e5)add("viagem","🏠 Decay amanhã · "+(typeof bsLabel==="function"?bsLabel(b):(b.s||"base")),
      "cai em "+lt(m)+" — se já estiver por lá, renova junto",5,"srv",String(b.s||""))});
  var pr=(d.RS||[]).filter(function(r){return !r.r}).length;
  if(pr)add("viagem","🎁 Resgates a receber: "+pr,"aproveita e pega de uma vez",5,"loja");
  if(esp.length>1)add("viagem","🧰 Falta espelhar: "+esp.length+" item(ns)",
    "leve 1–2 cópias na próxima transferência entre os cofres",15,"srv");
  /* 5) se sobrar tempo */
  Object.keys(d.EST||{}).filter(function(k){return d.EST[k]&&d.EST[k].q<5000})
    .sort(function(a,b){return d.EST[a].q-d.EST[b].q}).slice(0,2).forEach(function(k){
      add("sobra","📦 Adiantar estoque: "+k,"em "+fmtN(d.EST[k].q)+" — farm além do mínimo, só se sobrar tempo",30,"est")});
  /* troca de servidor conta tempo e vira passo próprio, só quando precisa */
  var atual=servidor||"",ordenados=[];
  passos.forEach(function(p){
    var srvNum=(String(p.servidor).match(/\d{3,5}/)||[""])[0];
    if(atual&&srvNum&&srvNum!==atual&&p.tipo==="urgente"){
      ordenados.push({id:"troca|"+srvNum,tipo:"urgente",texto:"🔀 Trocar para o servidor "+srvNum,
        sub:"passo urgente lá; a troca conta no seu tempo",min:10,tab:"",servidor:srvNum,feitoEm:0});
      atual=srvNum;
    }
    ordenados.push(p);
  });
  /* cabe no tempo? urgente nunca some: se ele sozinho passa, avisa */
  var dentro=[],fora=[],soma=0;
  var encheu=false;
  ordenados.forEach(function(p){
    if(p.tipo==="urgente"){dentro.push(p);soma+=p.min}
    else if(!encheu&&soma+p.min<=tempoMin){dentro.push(p);soma+=p.min}
    else{encheu=true;fora.push(p)}
  });
  var somaUrg=ordenados.filter(function(p){return p.tipo==="urgente"})
    .reduce(function(a,p){return a+p.min},0);
  if(somaUrg>tempoMin)avisos.unshift("⚠️ O urgente já passa do seu tempo ("+somaUrg+"min de urgente para "+tempoMin+"min): faça só os primeiros da lista.");
  return{passos:dentro,proxima:fora,avisos:avisos,soma:soma};
}
window.arkSessaoMontar=montar;

var root=document.getElementById("hjsessao");
if(!root)return;
var TIT={urgente:"Urgente primeiro",farm:"Farm de manutenção das bases",meta:"Meta em foco",
  viagem:"Aproveita a viagem",sobra:"Se sobrar tempo"};
function servidores(){
  var vistos={},out=[];
  dados().BS.forEach(function(b){var n=(String(b.s||"").match(/\d{3,5}/)||[""])[0];
    if(n&&!vistos[n]){vistos[n]=1;out.push(n+(b.m?" · "+b.m:""))}});
  if(!out.length)out=["5877 · Extinction","6040 · Astraeos","5674 · The Center"];
  return out;
}
function render(){
  root.innerHTML="";
  var tit=el("b","🎯 Plano da sessão — tenho X minutos, o que faço?","hj-tit");root.appendChild(tit);
  if(S.ondeParei&&S.ondeParei.meta&&!S.passos.length){
    root.appendChild(el("div","↩️ Onde você parou: "+S.ondeParei.meta+
      (S.ondeParei.faltaram&&S.ondeParei.faltaram.length?" · faltou: "+S.ondeParei.faltaram.join("; "):""),"hj-ok"));
  }
  var linha=el("div",null,"ss-linha");
  [30,60,120,180].forEach(function(t){
    var b=el("button",t===180?"3h ou mais":t===60?"1h":t===120?"2h":"30 min",
      "hj-act"+(S.tempoMin===t?" hj-act-ok":""));
    b.setAttribute("aria-pressed",S.tempoMin===t?"true":"false");
    b.onclick=function(){S.tempoMin=t;save();render()};
    linha.appendChild(b);
  });
  var sel=document.createElement("select");sel.className="ss-sel";
  sel.setAttribute("aria-label","Servidor onde vou começar");
  var op0=document.createElement("option");op0.value="";op0.textContent="Começo em: tanto faz";sel.appendChild(op0);
  servidores().forEach(function(s){var op=document.createElement("option");
    op.value=(s.match(/\d{3,5}/)||[""])[0];op.textContent="Começo no "+s;sel.appendChild(op)});
  sel.value=S.servidor||"";
  sel.onchange=function(){S.servidor=sel.value;save()};
  linha.appendChild(sel);
  root.appendChild(linha);
  var meta=document.createElement("input");meta.type="text";meta.value=S.meta||"";
  meta.placeholder="Meta de hoje (opcional): ex.: espelhar Rex, só cuidar dos filhotes";
  meta.setAttribute("aria-label","Meta de hoje");meta.className="ss-meta";
  meta.onchange=function(){S.meta=meta.value;save()};
  root.appendChild(meta);
  var montarBtn=el("button","Montar meu plano","pri ss-montar");
  montarBtn.onclick=function(){
    S.meta=meta.value;
    var r=montar(S.tempoMin,S.servidor,S.meta);
    S.passos=r.passos;S.proxima=r.proxima;S.avisos=r.avisos;S.soma=r.soma;
    S.montadoEm=Date.now();save();render();
  };
  root.appendChild(montarBtn);
  if(!S.passos.length&&!S.montadoEm){
    root.appendChild(el("small","Escolha o tempo, o servidor e (se quiser) a meta. O plano sai em ordem: urgente, farm de manutenção das bases, meta, o que aproveitar na viagem e o que sobrar. Sem inventar: passo sem dado no site não aparece."));
    return;
  }
  (S.avisos||[]).forEach(function(a){root.appendChild(el("div",a,"hj-item hj-sev1"))});
  if(!S.passos.length){
    root.appendChild(el("div","Nada pendente nos dados do site para esse tempo. Meta livre: cuidar dos filhotes, juntar cor ou farmar adiantado.","hj-ok"));
  }
  var ultimoTipo="";
  S.passos.forEach(function(p,i){
    if(p.tipo!==ultimoTipo){ultimoTipo=p.tipo;
      root.appendChild(el("b",TIT[p.tipo]||p.tipo,"ss-tit"))}
    var row=el("div",null,"hj-item"+(p.tipo==="urgente"?" hj-sev1":"")+(p.feitoEm?" ss-feito":""));
    var cx=document.createElement("input");cx.type="checkbox";cx.checked=!!p.feitoEm;
    cx.className="ss-check";cx.setAttribute("aria-label","Feito: "+p.texto);
    cx.onchange=function(){p.feitoEm=cx.checked?Date.now():0;save();render()};
    row.appendChild(cx);
    var tx=el("div",null,"hj-item-tx");
    tx.appendChild(el("b",p.texto+" · ~"+p.min+"min"));
    if(p.sub)tx.appendChild(el("small",p.sub));
    row.appendChild(tx);
    if(p.tab){var ir=el("button","Ver","hj-act");
      ir.onclick=function(){try{window.goTab(p.tab)}catch(e){}};row.appendChild(ir)}
    root.appendChild(row);
  });
  if(S.passos.length)root.appendChild(el("small","Tempo estimado do plano: ~"+(S.soma||0)+"min de "+S.tempoMin+"min. Marcar feito aqui não renova decay nem registra imprint sozinho — confirme na aba certa pelo botão Ver."));
  if(S.proxima&&S.proxima.length){
    root.appendChild(el("b","Fica para a próxima","ss-tit"));
    S.proxima.forEach(function(p){
      root.appendChild(el("div","• "+p.texto+" (~"+p.min+"min)","ss-prox"))});
  }
  var fim=el("button","Terminei por hoje","hj-act ss-fim");
  fim.onclick=function(){
    S.ondeParei={meta:S.meta||"(sem meta escrita)",
      faltaram:S.passos.filter(function(p){return !p.feitoEm}).map(function(p){return p.texto}),
      em:Date.now()};
    S.passos=[];S.proxima=[];S.avisos=[];S.montadoEm=0;save();render();
  };
  root.appendChild(fim);
}
window.arkSessaoRender=render;
render();
})();
