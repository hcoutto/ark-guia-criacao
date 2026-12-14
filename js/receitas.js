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
  var S={n:"",dr:false,cs:100,ch:false,it:[[0,30],[8,30]]};try{var s0=JSON.parse(localStorage.getItem("arkRec")||"null");if(s0&&s0.it)S=s0}catch(e){}
  function sv(){try{localStorage.setItem("arkRec",JSON.stringify(S))}catch(e){}}
  function el(t,x,c){var e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e}
  function f2(v){return (Math.round(v*100)/100).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})}
  function k(){return Math.max(0,((+S.cs||0)/100+(S.ch?1:0))*1.5625-.3125)*5}
  function draw(){box.innerHTML="";var K=k();
    var top=el("div",null,"rctop");
    var tp=el("div",null,"rcseg");[["Comida",false],["Bebida",true]].forEach(function(o){var b=el("button",o[0],S.dr===o[1]?"on":"");b.onclick=function(){S.dr=o[1];sv();draw()};tp.appendChild(b)});top.appendChild(tp);
    var cl=el("label",null,"rcf");cl.appendChild(el("small","Habilidade de artesanato (%)"));var ci=el("input");ci.type="number";ci.min="0";ci.value=S.cs;ci.onchange=function(){S.cs=+ci.value||0;sv();draw()};cl.appendChild(ci);top.appendChild(cl);
    var hl=el("label",null,"rcf rcck");var hc=el("input");hc.type="checkbox";hc.checked=S.ch;hc.onchange=function(){S.ch=hc.checked;sv();draw()};hl.appendChild(hc);hl.appendChild(document.createTextNode(" Pimenta focal (+100%)"));top.appendChild(hl);
    box.appendChild(top);
    var col=S.dr?4:3,tb=el("table",null,"rctb"),hd=el("tr");["Ingrediente","❤ Vida","⚡ Vigor",S.dr?"💧 Água":"🍖 Comida","⚖ Peso"].forEach(function(h){hd.appendChild(el("th",h))});tb.appendChild(hd);
    var T=[0,0,0,0];
    S.it.forEach(function(x,i){var d=I[x[0]];if(!d)return;var tr=el("tr"),q=+x[1]||0,v=[d[1]*q*K,d[2]*q*K,d[col]*q*K,d[5]*q];T[0]+=v[0];T[1]+=v[1];T[2]+=v[2];T[3]+=v[3];
      var td=el("td",null,"rcin"),mn=el("button","−","rcq"),qi=el("input"),pl=el("button","+","rcq"),rm=el("button","✕","rcx");qi.type="number";qi.min="1";qi.value=q;
      mn.onclick=function(){x[1]=Math.max(1,q-1);sv();draw()};pl.onclick=function(){x[1]=q+1;sv();draw()};qi.onchange=function(){x[1]=Math.max(1,+qi.value||1);sv();draw()};rm.onclick=function(){S.it.splice(i,1);sv();draw()};
      td.appendChild(mn);td.appendChild(qi);td.appendChild(pl);td.appendChild(el("span",d[0]));td.appendChild(rm);tr.appendChild(td);
      v.forEach(function(n,j){var c=el("td",f2(n),j<3?(n>0.5?"pos":n<0?"neg":""):"");tr.appendChild(c)});tb.appendChild(tr)});
    var tt=el("tr",null,"rctot");tt.appendChild(el("td","Total da receita"));[1+T[0],1+T[1],1+T[2],.1+.2*T[3]].forEach(function(n){tt.appendChild(el("td",f2(n)))});tb.appendChild(tt);
    var wrap=el("div",null,"rcwrap");wrap.appendChild(tb);box.appendChild(wrap);
    if(S.it.length<8){var ad=el("div",null,"rcadd"),sel=el("select");var o0=el("option","+ Adicionar ingrediente (até 8)");o0.value="";sel.appendChild(o0);
      I.forEach(function(d,j){if(S.it.some(function(x){return x[0]===j}))return;var o=el("option",d[0]);o.value=j;sel.appendChild(o)});sel.onchange=function(){if(sel.value==="")return;S.it.push([+sel.value,10]);sv();draw()};ad.appendChild(sel);box.appendChild(ad)}
    box.appendChild(el("small","Multiplicador desta habilidade: "+f2(K/5)+"×. Fórmula e valores: ARK Wiki (Custom Consumable).","rcnote"))}
  draw();
})();
