/* Busca de dino com sugestoes enquanto digita: a lista aparece embaixo do campo
   e vai filtrando conforme o nome e digitado (sem a lista suspensa longa do navegador).
   Uso: arkDinoBusca(campo, nomesOuFuncao, aoEscolher) */
(function(){
  var css=".dbw{position:relative;width:100%}"
    +".dbw>input{width:100%}"
    +".dbl{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:80;background:var(--card);color:var(--tx);border:1px solid var(--bd);border-radius:12px;box-shadow:0 14px 34px rgba(0,0,0,.35);max-height:288px;overflow-y:auto;padding:4px;display:none}"
    +".dbl.on{display:block}"
    +".dbi{display:block;width:100%;text-align:left;min-height:0;padding:9px 11px;border:0;border-radius:9px;background:transparent;color:var(--tx);font:inherit;cursor:pointer}"
    +".dbi:hover,.dbi.sel{background:color-mix(in srgb,var(--ac) 18%,transparent)}"
    +".dbi b{color:var(--ac)}"
    +".dbn{padding:9px 11px;color:var(--mut);font-size:.88rem}";
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

  function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim()}

  window.arkDinoBusca=function(inp,names,onPick){
    if(!inp||inp.dataset.db)return inp;
    inp.dataset.db="1";
    inp.removeAttribute("list");
    inp.setAttribute("autocomplete","off");
    inp.setAttribute("role","combobox");
    inp.setAttribute("aria-expanded","false");
    inp.setAttribute("aria-autocomplete","list");
    var boxId="dbl-"+Math.random().toString(36).slice(2,8);
    inp.setAttribute("aria-controls",boxId);

    var wrap=document.createElement("div");wrap.className="dbw";
    if(inp.parentNode)inp.parentNode.insertBefore(wrap,inp);
    wrap.appendChild(inp);
    var box=document.createElement("div");box.className="dbl";box.id=boxId;box.setAttribute("role","listbox");box.setAttribute("aria-label","Sugestões de dinos");
    wrap.appendChild(box);

    var items=[],sel=-1,quiet=false;
    function all(){var n=typeof names==="function"?names():names;return (n||[]).filter(Boolean)}
    function matches(){
      var q=norm(inp.value),list=all();
      if(!q)return list.slice(0,12);
      var starts=[],has=[];
      list.forEach(function(n){var nn=norm(n);if(nn.indexOf(q)===0)starts.push(n);else if(nn.indexOf(q)>-1)has.push(n)});
      return starts.concat(has).slice(0,12);
    }
    function close(){box.classList.remove("on");box.innerHTML="";items=[];sel=-1;inp.setAttribute("aria-expanded","false");inp.removeAttribute("aria-activedescendant")}
    function paint(name,q){
      var i=norm(name).indexOf(q);
      if(i<0||!q)return document.createTextNode(name);
      var f=document.createDocumentFragment();
      f.appendChild(document.createTextNode(name.slice(0,i)));
      var b=document.createElement("b");b.textContent=name.slice(i,i+q.length);f.appendChild(b);
      f.appendChild(document.createTextNode(name.slice(i+q.length)));
      return f;
    }
    function open(){
      var q=norm(inp.value);items=matches();sel=-1;
      box.innerHTML="";
      if(!items.length){
        var d=document.createElement("div");d.className="dbn";
        d.textContent="Nenhum dino com esse nome. Confira a escrita.";
        box.appendChild(d);
      }else{
        items.forEach(function(n,i){
          var b=document.createElement("button");b.type="button";b.className="dbi";b.id=boxId+"-"+i;b.tabIndex=-1;
          b.setAttribute("role","option");b.setAttribute("aria-selected","false");b.appendChild(paint(n,q));
          b.addEventListener("mousedown",function(e){e.preventDefault();choose(i)});
          b.addEventListener("touchstart",function(e){e.preventDefault();choose(i)},{passive:false});
          box.appendChild(b);
        });
      }
      box.classList.add("on");inp.setAttribute("aria-expanded","true");
    }
    function mark(){
      var bs=box.querySelectorAll(".dbi");
      bs.forEach(function(b,i){b.classList.toggle("sel",i===sel);b.setAttribute("aria-selected",i===sel?"true":"false");if(i===sel){b.scrollIntoView({block:"nearest"});inp.setAttribute("aria-activedescendant",b.id)}});
      if(sel<0)inp.removeAttribute("aria-activedescendant");
    }
    function choose(i){
      var n=items[i];if(!n)return;
      inp.value=n;close();quiet=true;
      inp.dispatchEvent(new Event("input",{bubbles:true}));quiet=false;
      inp.dispatchEvent(new Event("change",{bubbles:true}));
      if(onPick)onPick(n);
    }
    inp.addEventListener("focus",open);
    inp.addEventListener("input",function(){if(!quiet)open()});
    inp.addEventListener("blur",function(){setTimeout(close,150)});
    inp.addEventListener("keydown",function(e){
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){
        e.preventDefault();
        if(!box.classList.contains("on")){open();return}
        sel=e.key==="ArrowDown"?Math.min(items.length-1,sel+1):Math.max(0,sel-1);
        mark();
      }else if(e.key==="Enter"&&box.classList.contains("on")&&items.length){
        e.preventDefault();choose(sel>=0?sel:0);
      }else if(e.key==="Home"&&box.classList.contains("on")&&items.length){e.preventDefault();sel=0;mark()}
      else if(e.key==="End"&&box.classList.contains("on")&&items.length){e.preventDefault();sel=items.length-1;mark()}
      else if(e.key==="Escape"&&box.classList.contains("on")){e.preventDefault();close()}
    });
    return inp;
  };

  /* Campos de dino da pagina: criacao (imprint), adicionar dino, prontos por especie e vigiar na loja. */
  function nomes(){return (typeof L!=="undefined"?L:[]).map(function(l){return l.n})}
  ["rn","cn","prn","lwn"].forEach(function(id){
    var el=document.getElementById(id);
    if(el)window.arkDinoBusca(el,nomes);
  });
})();
