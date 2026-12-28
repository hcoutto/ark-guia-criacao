/* Calculadora de receitas personalizadas (panela).
   Fórmula e valores dos ingredientes da ARK Wiki (página Custom Consumable, CC BY-NC-SA):
   status = 1 + (habilidade × 1,5625 − 0,3125) × 5 × Σ(valor do ingrediente × quantidade); peso = 0,1 + 0,2 × peso dos ingredientes. */
(function(){
  var box=document.getElementById("rcw");if(!box)return;
  /* nome, vida, vigor, comida, água, peso (por unidade) */
  var I=[["Carne crua",.11,.01,.15,.01,.02],["Peixe cru",.11,.01,.15,.01,.02],["Carne nobre crua",.24,.01,.2,.01,.02],["Carne cozida",.11,.01,.2,.01,.02],["Carne seca",.11,.01,.2,.01,.02],["Carne nobre cozida",.33,.01,.29,.01,.02],["Carne nobre seca",.33,.01,.29,.01,.02],["Carne estragada",-.5,-.3,.0625,.01,.02],
    ["Mejoberry",.01,.01,.0525,.035,.01],["Amarberry",.01,.01,.0375,.025,.01],["Azulberry",.01,.01,.0375,.025,.01],["Tintoberry",.01,.01,.0375,.025,.01],["Narcoberry",.01,-.1,.1,.01,.01],["Stimberry",.01,.125,.0375,-.25,.01],["Seiva de cacto",.01,.01,.0375,.025,.01],
    ["Vegetais (plantação)",.055,.01,.06,.5,.02],["Mel",.11,.01,.2,.01,.02],["Bolo de vegetais",.1,.01,.1,.01,.02],["Ovo",.8,.8,.8,.01,.3],["Ração",.01,3,2.25,-1,.05],["Sementes",.01,.01,.01,.01,.01],["Flor rara",.01,.01,.01,.01,1],
    ["Cogumelo raro",.01,1,.01,.01,.01],["Cogumelo Aggeravic",.05,.2,.1,0,.1],["Cogumelo aquático",.01,.1,.05,.2,.01],["Cogumelo Ascerbic",.01,-.1,.1,.01,.01],["Cogumelo Auric",.01,.5,.0375,-.25,.01],["Poeira de elemento",.1,.1,.1,.1,.01]];
  var S={n:"",dr:false,cs:100,lv:105,man:false,ch:false,it:[[0,30],[8,30]]};try{var s0=JSON.parse(localStorage.getItem("arkRec")||"null");if(s0&&s0.it)S=Object.assign(S,s0)}catch(e){}
  function sv(){try{localStorage.setItem("arkRec",JSON.stringify(S))}catch(e){}}
  function el(t,x,c){var e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e}
  function f2(v){return (Math.round(v*100)/100).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})}
  /* habilidade máxima com todos os pontos em artesanato: 100% + 10% por nível acima do 1.
     Conferido com a ARK Wiki (Custom Consumable): nível 110 dá 1290% e nível 140 dá 1590%, já com +100% da Pimenta focal. */
  function hab(){return S.man?(+S.cs||0):100+10*Math.max(0,(+S.lv||1)-1)}
  function k(){return Math.max(0,(hab()/100+(S.ch?1:0))*1.5625-.3125)*5}
  function draw(){box.innerHTML="";var K=k();
    var top=el("div",null,"rctop");
    var tp=el("div",null,"rcseg");[["Comida",false],["Bebida",true]].forEach(function(o){var b=el("button",o[0],S.dr===o[1]?"on":"");b.type="button";b.setAttribute("aria-pressed",S.dr===o[1]?"true":"false");b.onclick=function(){S.dr=o[1];sv();draw()};tp.appendChild(b)});top.appendChild(tp);
    var cl=el("label",null,"rcf");cl.appendChild(el("small","Nível do personagem"));var li=el("input");li.type="number";li.min="1";li.value=S.lv;li.disabled=S.man;li.onchange=function(){S.lv=Math.max(1,Math.floor(+li.value||1));sv();draw()};cl.appendChild(li);
    cl.appendChild(el("em","Artesanato: "+hab().toLocaleString("pt-BR")+"%"+(S.man?" (à mão)":" (tudo em artesanato)")+(S.ch?" + 100% da pimenta":"")));top.appendChild(cl);
    var ml=el("label",null,"rcf rcck");var mc=el("input");mc.type="checkbox";mc.checked=S.man;mc.onchange=function(){S.man=mc.checked;if(S.man&&!(S.cs>0))S.cs=hab();sv();draw()};ml.appendChild(mc);ml.appendChild(document.createTextNode(" Ajustar à mão"));top.appendChild(ml);
    if(S.man){var hl2=el("label",null,"rcf");hl2.appendChild(el("small","Habilidade de artesanato (%)"));var ci=el("input");ci.type="number";ci.min="0";ci.value=S.cs;ci.onchange=function(){S.cs=+ci.value||0;sv();draw()};hl2.appendChild(ci);top.appendChild(hl2)}
    var hl=el("label",null,"rcf rcck");var hc=el("input");hc.type="checkbox";hc.checked=S.ch;hc.onchange=function(){S.ch=hc.checked;sv();draw()};hl.appendChild(hc);hl.appendChild(document.createTextNode(" Pimenta focal (+100%)"));top.appendChild(hl);
    box.appendChild(top);
    var col=S.dr?4:3,tb=el("table",null,"rctb"),hd=el("tr");["Ingrediente","❤ Vida","⚡ Vigor",S.dr?"💧 Água":"🍖 Comida","⚖ Peso na receita"].forEach(function(h){hd.appendChild(el("th",h))});tb.appendChild(hd);
    var T=[0,0,0,0];
    S.it.forEach(function(x,i){var d=I[x[0]];if(!d)return;var tr=el("tr"),q=+x[1]||0,v=[d[1]*q*K,d[2]*q*K,d[col]*q*K,.2*d[5]*q];T[0]+=v[0];T[1]+=v[1];T[2]+=v[2];T[3]+=v[3];
      var td=el("td",null,"rcin"),mn=el("button","−","rcq"),qi=el("input"),pl=el("button","+","rcq"),rm=el("button","✕","rcx");mn.type=pl.type=rm.type="button";mn.setAttribute("aria-label","Diminuir "+d[0]);pl.setAttribute("aria-label","Aumentar "+d[0]);rm.setAttribute("aria-label","Tirar "+d[0]+" da receita");qi.type="number";qi.min="1";qi.inputMode="numeric";qi.setAttribute("aria-label","Quantidade de "+d[0]);qi.value=q;
      mn.onclick=function(){x[1]=Math.max(1,q-1);sv();draw()};pl.onclick=function(){x[1]=q+1;sv();draw()};qi.onchange=function(){x[1]=Math.max(1,+qi.value||1);sv();draw()};rm.onclick=function(){S.it.splice(i,1);sv();draw()};
      td.appendChild(mn);td.appendChild(qi);td.appendChild(pl);if(window.arkItemIcone)td.appendChild(arkItemIcone(d[0]));td.appendChild(el("span",d[0]));td.appendChild(rm);tr.appendChild(td);
      v.forEach(function(n,j){var c=el("td",f2(n),j<3?(n>0.5?"pos":n<0?"neg":""):"");tr.appendChild(c)});tb.appendChild(tr)});
    var tt=el("tr",null,"rctot");tt.appendChild(el("td","Total da receita"));[1+T[0],1+T[1],1+T[2],.1+T[3]].forEach(function(n){tt.appendChild(el("td",f2(n)))});tb.appendChild(tt);
    var wrap=el("div",null,"rcwrap");wrap.appendChild(tb);box.appendChild(wrap);
    if(S.it.length<8){var ad=el("div",null,"rcadd"),sel=el("select");sel.setAttribute("aria-label","Adicionar ingrediente");var o0=el("option","+ Adicionar ingrediente (até 8)");o0.value="";sel.appendChild(o0);
      I.forEach(function(d,j){if(S.it.some(function(x){return x[0]===j}))return;var o=el("option",d[0]);o.value=j;sel.appendChild(o)});sel.onchange=function(){if(sel.value==="")return;S.it.push([+sel.value,10]);sv();draw()};ad.appendChild(sel);box.appendChild(ad)}
    tips(K);
    box.appendChild(el("small","Multiplicador desta habilidade: "+f2(K/5)+"×. Fórmula e valores: ARK Wiki (Custom Consumable).","rcnote"))}
  /* dicas: só combinações calculadas com a mesma fórmula; a "inicial barata" segue a sugestão da wiki (frutinhas, carne cozida e cogumelos de Aberration) */
  var TP=[["Receita do Flavio",false,[["Cogumelo raro",5],["Poeira de elemento",5],["Carne crua",10]],"Do jeito que voce costuma usar: leve (peso 0,16) e com vida, vigor e comida equilibrados."]];
  function idx(n){for(var j=0;j<I.length;j++)if(I[j][0]===n)return j;return -1}
  function tips(K){var w=el("div",null,"rctips");w.appendChild(el("b","Dicas de combinações"));
    TP.forEach(function(t){var c=el("div",null,"rctip"),col=t[1]?4:3,s=[0,0,0,0];t[2].forEach(function(a){var d=I[idx(a[0])];s[0]+=d[1]*a[1];s[1]+=d[2]*a[1];s[2]+=d[col]*a[1];s[3]+=d[5]*a[1]});var peso=.1+.2*s[3];
      c.appendChild(el("b",t[0]));c.appendChild(el("small",t[2].map(function(a){return a[1]+" "+a[0]}).join(" + ")));
      c.appendChild(el("span","Com a sua habilidade: vida "+f2(1+s[0]*K)+" · vigor "+f2(1+s[1]*K)+" · "+(t[1]?"água ":"comida ")+f2(1+s[2]*K)+" · peso "+f2(peso)+(peso>.5?" (pesada!)":""),"rcres"));
      c.appendChild(el("small",t[3],"rcwhy"));var b=el("button","Usar esta receita","pri");b.onclick=function(){S.dr=t[1];S.it=t[2].map(function(a){return [idx(a[0]),a[1]]});sv();draw();try{box.scrollIntoView({block:"start",behavior:"smooth"})}catch(e){}};c.appendChild(b);w.appendChild(c)});
    // receitas salvas do Flavio: adicionar a atual e comparar
    var salvas=[];try{salvas=JSON.parse(localStorage.getItem("arkRecSalvas")||"[]")}catch(e){}
    var cab=el("div",null,"rctip");cab.appendChild(el("b","Minhas receitas salvas"));
    cab.appendChild(el("small","Monte uma receita acima e salve para comparar com as outras. Fica guardado neste aparelho e na sua conta.","rcwhy"));
    var nomeIn=el("input");nomeIn.placeholder="Nome da receita (ex.: Minha 2)";nomeIn.style.margin="6px 0";
    var btnAdd=el("button","Salvar receita atual","pri");btnAdd.onclick=function(){var nome=(nomeIn.value||"").trim()||("Receita "+(salvas.length+1));salvas.push({nome:nome,dr:S.dr,it:S.it.map(function(x){return [I[x[0]][0],x[1]]})});try{localStorage.setItem("arkRecSalvas",JSON.stringify(salvas))}catch(e){}draw()};
    cab.appendChild(nomeIn);cab.appendChild(btnAdd);w.appendChild(cab);
    if(salvas.length){var tb2=el("table",null,"rctb"),hd2=el("tr");["Receita","Vida","Vigor","Comida/Água","Peso",""].forEach(function(h){hd2.appendChild(el("th",h))});tb2.appendChild(hd2);
      salvas.forEach(function(r,ri){var col2=r.dr?4:3,ss=[0,0,0,0];r.it.forEach(function(a){var d=I[idx(a[0])];if(!d)return;ss[0]+=d[1]*a[1];ss[1]+=d[2]*a[1];ss[2]+=d[col2]*a[1];ss[3]+=d[5]*a[1]});
        var tr2=el("tr");tr2.appendChild(el("td",r.nome+" ("+r.it.map(function(a){return a[1]+" "+a[0]}).join(" + ")+")"));
        [1+ss[0]*K,1+ss[1]*K,1+ss[2]*K,.1+.2*ss[3]].forEach(function(n){tr2.appendChild(el("td",f2(n)))});
        var tdB=el("td"),bU=el("button","Usar","rcq"),bX=el("button","Apagar","rcq");
        bU.onclick=function(){S.dr=r.dr;S.it=r.it.map(function(a){return [idx(a[0]),a[1]]});sv();draw()};
        bX.onclick=function(){salvas.splice(ri,1);try{localStorage.setItem("arkRecSalvas",JSON.stringify(salvas))}catch(e){}draw()};
        tdB.appendChild(bU);tdB.appendChild(bX);tr2.appendChild(tdB);tb2.appendChild(tr2)});
      var wrap2=el("div",null,"rcwrap");wrap2.appendChild(tb2);w.appendChild(wrap2)}
    w.appendChild(el("small","Com pouca habilidade de artesanato a receita pode render menos que os ingredientes. A wiki sugere subir a habilidade (Mindwipe e Pimenta focal) antes de criar a receita, porque vale a habilidade de quando a receita foi feita.","rcnote"));
    box.appendChild(w)}
  draw();
})();
