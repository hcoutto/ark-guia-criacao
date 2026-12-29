/* Taxas do servidor Oficial, com o histórico de 14 dias da domesticação.
   Valores e histórico lidos de arkstatus.com/rates, que copia o arquivo oficial da Wildcard. */
(function(){
  var box=document.getElementById("txw");if(!box||typeof nwTxt!=="function")return;
  var TY=[["std","Oficial","https://arkstatus.com/rates/"]];
  var ST={};try{ST=JSON.parse(localStorage.getItem("arkTx")||"{}")||{}}catch(e){ST={}}
  function save(){try{localStorage.setItem("arkTx",JSON.stringify(ST))}catch(e){}}
  var MO={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
  function txt(h){return String(h).replace(/<[^>]+>/g," ").replace(/&nbsp;|&amp;gt;|&gt;/g,function(m){return m==="&nbsp;"?" ":">"}).replace(/\s+/g," ")}
  /* histórico: "Dec 12, 2026 Rate change ... Taming Speed: 1x -> 2x" */
  function hist(t){var re=/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{1,2}), (\d{4}) ?(Rate change|Baseline snapshot)/g,m,hs=[],L=[];
    while((m=re.exec(t)))hs.push({i:m.index,e:re.lastIndex,d:new Date(+m[3],MO[m[1].toLowerCase()],+m[2]).getTime()});
    hs.forEach(function(h,k){var seg=t.slice(h.e,k+1<hs.length?hs[k+1].i:Math.min(t.length,h.e+600)),a=/Taming Speed:?\s*(?:([\d.]+)x\s*-+>\s*)?([\d.]+)x/i.exec(seg);if(a)L.push({d:h.d,from:a[1]?+a[1]:null,to:+a[2]})});
    return L.sort(function(a,b){return a.d-b.d})}
  function days(L,cur){var out=[],now=new Date();now.setHours(23,59,59,999);
    for(var i=13;i>=0;i--){var end=now.getTime()-i*864e5,v=null;L.forEach(function(x){if(x.d<=end)v=x.to});if(v==null&&L.length&&L[0].from!=null)v=L[0].from;if(v==null&&!L.length)v=cur;out.push([new Date(end),v])}
    return out}
  function prs(t){var main=t.split(/Recent official rate changes/i)[0],r={},ok=false;
    [["tam","Taming Speed"],["har","Harvest Amount"],["xp","XP Gain"],["mat","Baby Mature Speed"],["hat","Egg Hatch Speed"],["mi","Mating Interval"],["cud","Baby Cuddle Interval"],["imp","Baby Imprint Amount"]].forEach(function(k){
      var m=new RegExp(k[1]+"[\\s\\S]{0,240}?(\\d+(?:\\.\\d+)?)\\s*x\\s*[\\d.]+\\s*x\\s*base","i").exec(main);r[k[0]]=m?+m[1]:null;if(m)ok=true});
    return ok&&r.mat?r:null}
  function ini(t){t=String(t||"");if(!/Multiplier\s*=/i.test(t))return null;
    function v(k){var m=new RegExp("^\\s*"+k+"\\s*=\\s*([\\d.]+)","im").exec(t);return m?parseFloat(m[1]):1}
    return{tam:v("TamingSpeedMultiplier"),har:v("HarvestAmountMultiplier"),xp:v("XPMultiplier"),mat:v("BabyMatureSpeedMultiplier"),hat:v("EggHatchSpeedMultiplier"),mi:v("MatingIntervalMultiplier"),cud:v("BabyCuddleIntervalMultiplier"),imp:v("BabyImprintAmountMultiplier"),src:"oficial"}}
  function f(x){return x==null?"–":String(Math.round(x*100)/100).replace(".",",")+"×"}
  function since(L){var last=L.length?L[L.length-1].d:0;if(!last)return"";var d=Math.floor((Date.now()-last)/864e5);return d<=0?"desde hoje":d===1?"desde ontem":"desde "+d+" dias atrás"}
  function card(k){var o=ST[k[0]],c=document.createElement("div");c.className="txc";
    var r=o&&o.v,boost=r&&((r.tam&&r.tam>1.01)||Math.abs(r.mat-1)>.01);
    var base={std:1,smalltribes:2.5,arkpocalypse:3}[k[0]];if(r&&k[0]!=="std")boost=r.tam>base+.01;
    var h='<div class="txh"><span class="txd'+(boost?" on":"")+'"></span><b>'+k[1]+'</b>'+(r?'<span class="txb'+(boost?" on":"")+'">'+(boost?"IMPULSIONADO":"NORMAL")+'</span>':"")+(o&&o.L?'<small>'+since(o.L)+'</small>':"")+'</div>';
    if(!r){c.innerHTML=h+'<small>'+(o&&o.err?"Não consegui ler agora: "+arkEsc(o.err):"Lendo…")+'</small>';return c}
    var it=[["Domesticação",r.tam],["Colheita",r.har],["XP",r.xp],["Maturação",r.mat],["Chocar ovo",r.hat],["Intervalo de acasalamento",r.mi],["Intervalo de carinho",r.cud],["Imprint",r.imp]];
    h+='<div class="txg">'+it.map(function(i){var low=/Intervalo/.test(i[0]);return '<div><span class="txn'+(i[1]!=null&&(low?i[1]<.99:i[1]>1.01)?" up":"")+'">'+f(i[1])+'</span><small>'+i[0]+'</small></div>'}).join("")+'</div>';
    var D=days(o.L||[],r.tam),mx=Math.max.apply(null,D.map(function(x){return x[1]||1}).concat([1]));
    h+='<div class="txhs"><small>Histórico de 14 dias (domesticação)</small><div class="txbars">'+D.map(function(x,i){var v=x[1],hh=v?Math.round(10+v/mx*46):6;
      return '<div class="txbc"><span>'+(v?f(v):"")+'</span><i style="height:'+hh+'px" class="'+(v&&v>(k[0]==="std"?1:base)+.01?"on":"")+(i===13?" hj":"")+'"></i><em>'+(i===13?"hoje":x[0].toLocaleDateString("pt-BR",{weekday:"short"}).replace(".",""))+'</em></div>'}).join("")+'</div></div>';
    c.innerHTML=h;return c}
  function draw(){box.innerHTML="";TY.forEach(function(k){box.appendChild(card(k))});var s=document.createElement("small");s.className="txsrc";
    var o=ST.std,idade=o&&o.t?Math.round((Date.now()-o.t)/60000):null;
    s.textContent="Fonte: arquivo oficial da Wildcard (espelho no repositório do site; se ele atrasar, leio o arquivo oficial na hora)."+
      (idade==null?"":idade<2?" Lido agora.":idade<90?" Lido há "+idade+" min.":" ⚠️ Última leitura há "+Math.round(idade/60)+"h — pode estar velho, tentando de novo.");
    box.appendChild(s)}
  var busy=false;
  function load(){if(busy)return;busy=true;
    /* espelho no proprio repositorio primeiro: o robo le o arquivo
       oficial da Wildcard a cada 30 min e o navegador le o JSON sem
       bloqueio. Se o espelho falhar, tenta o arkstatus pelos proxies. */
    var esp=null;
    fetch("https://raw.githubusercontent.com/hcoutto/ark-guia-criacao/dados/taxas.json?_="+Date.now())
      .then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()})
      .then(function(j){if(!j||!j.v||!(j.v.mat>0))throw new Error("espelho vazio");
        esp={v:j.v,L:j.L||[],t:j.t||0};
        if(Date.now()-esp.t<9e5)throw{ok:esp}; /* fresco: usa direto */
        throw new Error("espelho velho")})
      /* espelho velho (o agendador do GitHub pula rodadas): tenta o
         arquivo oficial na hora; se nao der, fica a ultima leitura
         conhecida com a idade mostrada no cartao. */
      .catch(function(e){if(e&&e.ok)throw e;
        return nwTxt("https://cdn2.arkdedicated.com/asa/dynamicconfig.ini").then(function(t){
          var r=ini(t);if(!r||!(r.mat>0))throw new Error("ini vazio");
          throw{ok:{v:r,L:(esp&&esp.L)||(ST.std&&ST.std.L)||[],t:Date.now()}}})})
      .catch(function(e){if(e&&e.ok)throw e;
        return Promise.all(TY.map(function(k){return nwTxt(k[2]).then(function(h){var t=txt(h),r=prs(t);if(!r)throw new Error("formato mudou");ST[k[0]]={v:r,L:hist(t),t:Date.now()}})}))
          .then(function(){throw{ok:null}})})
      .catch(function(e){
        if(e&&"ok" in e){if(e.ok)ST.std=e.ok;save();draw();busy=false;
          if(ST.std&&Date.now()-ST.std.t>9e5)setTimeout(load,300000);return}
        if(esp){ST.std=esp;save();draw();busy=false;setTimeout(load,300000);return}
        ST.std=Object.assign(ST.std||{},{err:"não consegui ler agora"});save();draw();busy=false;setTimeout(load,120000)})}
  draw();var fresh=TY.every(function(k){return ST[k[0]]&&ST[k[0]].t>Date.now()-18e5});if(!fresh)setTimeout(load,2500);setInterval(load,18e5);
})();
