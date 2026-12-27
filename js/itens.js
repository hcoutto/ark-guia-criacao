/* Itens e receitas: selas, rações e corantes com o que precisa para fabricar, busca e favoritos.
   Dados da ARK Wiki (ark.wiki.gg, CC BY-NC-SA 4.0): páginas Saddles, Kibble e Coloring. */
(function(){
  var box=document.getElementById("itw");if(!box)return;
  var D=null,cat="todos",q="",open={},FV={};try{FV=JSON.parse(localStorage.getItem("arkFav")||"{}")||{}}catch(e){}
  function sfv(){try{localStorage.setItem("arkFav",JSON.stringify(FV))}catch(e){}}
  function el(t,x,c){var e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e}
  var CT=[["todos","Todos"],["fav","★ Favoritos"],["racao","🥣 Ração"],["sela","🐎 Selas"],["corante","🎨 Corantes"]];
  function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")}
  function list(){var s=norm(q);return D.it.filter(function(x){if(cat==="fav"&&!FV[x.en])return false;if(cat!=="todos"&&cat!=="fav"&&x.c!==cat)return false;return !s||norm(x.n+" "+x.en+" "+(x.f||"")).indexOf(s)>=0})}
  /* ícones carregados da própria ARK Wiki (não ficam no app); se não carregar, fica o símbolo.
     Sem loading="lazy": imagem criada fora da página nunca carregava com ele no Chrome. */
  function ico(file,fb,c){var s=el("span",fb,c);if(!file)return s;var i=new Image();i.alt="";i.decoding="async";i.onload=function(){s.textContent="";s.appendChild(i);s.classList.add("img")};i.src="https://ark.wiki.gg/images/thumb/"+file+"/60px-"+file;return s}
  function row(x){var r=el("div",null,"itr c-"+x.c),hd=el("div",null,"ith");
    var ic=ico(x.im,x.c==="sela"?"🐎":x.c==="racao"?"🥣":"🎨","itic");hd.appendChild(ic);if(x.hx){var sw=el("span",null,"itsw");sw.style.background=x.hx;sw.title=x.hx;hd.appendChild(sw)}
    var nm=el("div",null,"itn");nm.appendChild(el("b",x.n));nm.appendChild(el("small",[x.lv?"nível "+x.lv:"",x.f?"família "+x.f:""].filter(Boolean).join(" · ")));hd.appendChild(nm);
    var st=el("button",FV[x.en]?"★":"☆","itst"+(FV[x.en]?" on":""));st.type="button";st.title="Favorito";st.setAttribute("aria-label",(FV[x.en]?"Tirar ":"Marcar ")+x.n+" como favorito");st.setAttribute("aria-pressed",FV[x.en]?"true":"false");st.onclick=function(e){e.stopPropagation();if(FV[x.en])delete FV[x.en];else FV[x.en]=1;sfv();draw()};hd.appendChild(st);
    hd.setAttribute("role","button");hd.tabIndex=0;hd.setAttribute("aria-expanded",open[x.en]?"true":"false");hd.setAttribute("aria-label",(open[x.en]?"Fechar ":"Abrir ")+x.n);
    hd.onclick=function(){open[x.en]=!open[x.en];draw()};hd.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();open[x.en]=!open[x.en];draw()}};r.appendChild(hd);
    if(open[x.en]){var b=el("div",null,"itb"),qn=el("div",null,"itqn"),n=+(open[x.en+"#"]||1);
      qn.appendChild(el("small","Quantidade a fabricar"));var mi=el("button","−"),qi=el("input"),pl=el("button","+");mi.type=pl.type="button";mi.setAttribute("aria-label","Diminuir quantidade de "+x.n);pl.setAttribute("aria-label","Aumentar quantidade de "+x.n);qi.type="number";qi.min="1";qi.inputMode="numeric";qi.setAttribute("aria-label","Quantidade de "+x.n+" a fabricar");qi.value=n;
      mi.onclick=function(){open[x.en+"#"]=Math.max(1,n-1);draw()};pl.onclick=function(){open[x.en+"#"]=n+1;draw()};qi.onchange=function(){open[x.en+"#"]=Math.max(1,+qi.value||1);draw()};
      qn.appendChild(mi);qn.appendChild(qi);qn.appendChild(pl);b.appendChild(qn);
      var g=el("div",null,"itg");x.i.forEach(function(a){var c=el("div",null,"iti");c.appendChild(ico(a[2],"•","itii"));c.appendChild(el("b","×"+(a[1]*n).toLocaleString("pt-BR")));c.appendChild(el("span",a[0]));g.appendChild(c)});b.appendChild(g);
      var fx=el("div",null,"itfx");function fc(l,v){if(v==null||v==="")return;var d=el("div");d.appendChild(el("small",l));d.appendChild(el("b",String(v)));fx.appendChild(d)}
      fc("Nível",x.lv||null);fc("Pontos de engrama",x.ep||null);fc("Fabricado em",x.w&&x.w.length?x.w[0]:"");if(x.y)fc("Rende",x.y+" unidades");if(fx.children.length)b.appendChild(fx);
      if(x.w&&x.w.length>1)b.appendChild(el("small","Também em: "+x.w.slice(1).join(", "),"itnote"));
      r.appendChild(b)}
    return r}
  function draw(){box.innerHTML="";if(!D){box.appendChild(el("small","Carregando itens…"));return}
    var s=el("input");s.type="search";s.setAttribute("aria-label","Buscar item");s.enterKeyHint="search";s.placeholder="Buscar item (ex.: Rex, Ração Superior, Azul)";s.value=q;s.className="its";s.oninput=function(){q=s.value;var p=s.selectionStart;draw();var n=box.querySelector(".its");n.focus();try{n.setSelectionRange(p,p)}catch(e){}};box.appendChild(s);
    var ch=el("div",null,"itcats");CT.forEach(function(c){var b=el("button",c[1],cat===c[0]?"on":"");b.type="button";b.setAttribute("aria-pressed",cat===c[0]?"true":"false");b.onclick=function(){cat=c[0];draw()};ch.appendChild(b)});
    ["Recursos","Armas","Estruturas"].forEach(function(t){var b=el("button",t+" (em breve)","off");b.disabled=true;ch.appendChild(b)});box.appendChild(ch);
    if(cat==="todos"&&!q.trim()){box.appendChild(el("small","Digite o nome do item ou toque num grupo acima.","itcnt"));box.appendChild(el("small","Dados e ícones: ARK Wiki (ark.wiki.gg), licença CC BY-NC-SA 4.0; imagens do jogo © Studio Wildcard.","itnote"));return}
    var L=list();box.appendChild(el("small",L.length+" itens"+(cat==="fav"&&!L.length?" · toque na ☆ de um item para guardar aqui":""),"itcnt"));
    var w=el("div",null,"itl");L.slice(0,80).forEach(function(x){w.appendChild(row(x))});box.appendChild(w);
    if(L.length>80)box.appendChild(el("small","Mostrando 80. Digite na busca para achar os outros.","itnote"));
    box.appendChild(el("small","Dados e ícones: ARK Wiki (ark.wiki.gg), licença CC BY-NC-SA 4.0; imagens do jogo © Studio Wildcard.","itnote"))}
  draw();fetch("js/itens.json?v=2.6.0").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){D=d;draw()}).catch(function(){box.innerHTML="";box.appendChild(el("small","Não consegui carregar os itens agora."))});
})();
