const WHATSAPP_NUMBER="50685226779"; // formato 506XXXXXXXX
const PAGE=30;
const $=id=>document.getElementById(id);
const money=n=>"₡"+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,".");
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const wa=t=>`https://wa.me/${WHATSAPP_NUMBER}${t?"?text="+encodeURIComponent(t):""}`;
let cart={},st={cat:"todos",brands:new Set(),q:"",bq:"",min:0,max:0,sort:"rel",page:1};
try{cart=JSON.parse(localStorage.getItem("ambar_cart")||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem("ambar_cart",JSON.stringify(cart))}catch(e){}};
// WhatsApp general
const hello="Hola Ámbar, quisiera información sobre sus perfumes";
["wa-foot","wa-float"].forEach(i=>{$(i).href=wa(hello);$(i).target="_blank";$(i).rel="noopener"});
// filtros
const catDefs=[["todos","Todos"],["arabe","Árabes"],["diseno","Diseñador"]];
$("tabs").innerHTML=catDefs.map(([k,l])=>`<button class="tab" data-k="${k}" aria-pressed="${k==="todos"}">${l}</button>`).join("");
const bcount={};P.forEach(p=>bcount[p.brand]=(bcount[p.brand]||0)+1);
const brands=Object.keys(bcount).sort((a,b)=>a.localeCompare(b));
function drawBrands(){const q=norm(st.bq);$("brands").innerHTML=brands.filter(b=>!q||norm(b).includes(q)).map(b=>`<button class="bchip" data-b="${b}" aria-pressed="${st.brands.has(b)}">${b}<span>${bcount[b]}</span></button>`).join("");$("bsel").textContent=st.brands.size||"";$("bsel").hidden=!st.brands.size}
function setCat(k){st.cat=k;st.page=1;document.querySelectorAll(".tab").forEach(t=>t.setAttribute("aria-pressed",t.dataset.k===k));render()}
$("tabs").onclick=e=>{const b=e.target.closest(".tab");if(b)setCat(b.dataset.k)};
$("brands").onclick=e=>{const b=e.target.closest(".bchip");if(!b)return;const v=b.dataset.b;st.brands.has(v)?st.brands.delete(v):st.brands.add(v);st.page=1;drawBrands();render()};
$("bq").oninput=e=>{st.bq=e.target.value;drawBrands()};
$("q").oninput=e=>{st.q=norm(e.target.value);st.page=1;render()};
const PR=[["Hasta ₡19.000",0,19000],["₡19.000 – ₡29.000",19000,29000],["₡29.000 – ₡39.000",29000,39000],["Más de ₡39.000",39000,0]];
function drawPR(){$("pchips").innerHTML=PR.map(([l,a,b],i)=>`<button class="bchip" data-i="${i}" aria-pressed="${st.min===a&&st.max===b&&(a||b)?"true":"false"}">${l}</button>`).join("")}
$("pchips").onclick=e=>{const b=e.target.closest(".bchip");if(!b)return;const [,a,c]=PR[b.dataset.i];const on=st.min===a&&st.max===c;st.min=on?0:a;st.max=on?0:c;$("pmin").value=st.min||"";$("pmax").value=st.max||"";st.page=1;drawPR();render()};
$("pmin").oninput=e=>{st.min=+e.target.value||0;st.page=1;drawPR();render()};
$("pmax").oninput=e=>{st.max=+e.target.value||0;st.page=1;drawPR();render()};
$("sort").onchange=e=>{st.sort=e.target.value;st.page=1;render()};
$("reset").onclick=()=>{st={cat:"todos",brands:new Set(),q:"",bq:"",min:0,max:0,sort:"rel",page:1};["q","bq","pmin","pmax"].forEach(i=>$(i).value="");$("sort").value="rel";drawBrands();drawPR();setCat("todos")};
$("filt-t").onclick=()=>$("side").classList.toggle("on");
$("sbtn").onclick=()=>{$("catalogo").scrollIntoView();$("q").focus()};
document.querySelectorAll("[data-go]").forEach(a=>a.onclick=()=>setCat(a.dataset.go));
const cardHTML=p=>`<article class="card" data-id="${p.id}" tabindex="0" role="button" aria-label="Ver notas de ${p.brand} ${p.name}">${p.cat==="arabe"?'<span class="badge">Árabe</span>':""}<div class="imgw"><img src="${p.img}" alt="${p.brand} ${p.name}" loading="lazy"></div><div class="info"><span class="brand">${p.brand}</span><span class="name">${p.name}</span><span class="det">${p.detail}</span><span class="price">${p.price?money(p.price):"Consultar"}</span><button class="add" data-id="${p.id}">${p.price?"Agregar":"Preguntar por WhatsApp"}</button></div></article>`;
function list(){let L=P.filter(p=>(st.cat==="todos"||p.cat===st.cat)&&(!st.brands.size||st.brands.has(p.brand))&&(!st.q||norm(p.brand+" "+p.name+" "+p.detail).includes(st.q))&&(!st.min||(p.price&&p.price>=st.min))&&(!st.max||(p.price&&p.price<=st.max)));
 if(st.sort==="asc")L.sort((a,b)=>(a.price||1e9)-(b.price||1e9));
 if(st.sort==="desc")L.sort((a,b)=>(b.price||0)-(a.price||0));
 if(st.sort==="az")L.sort((a,b)=>(a.brand+a.name).localeCompare(b.brand+b.name));
 return L}
function render(){
 const L=list(),pages=Math.max(1,Math.ceil(L.length/PAGE));if(st.page>pages)st.page=pages;
 const S=L.slice((st.page-1)*PAGE,st.page*PAGE);
 $("count").textContent=L.length+" perfumes";
 $("grid").innerHTML=S.length?S.map(cardHTML).join(""):'<p class="empty">No encontramos ese perfume. Escribinos y lo conseguimos.</p>';
 let h="";if(pages>1){h+=`<button data-p="${st.page-1}" ${st.page===1?"disabled":""} aria-label="Anterior">‹</button>`;
  for(let i=1;i<=pages;i++)h+=`<button data-p="${i}" ${i===st.page?'aria-current="page"':""}>${i}</button>`;
  h+=`<button data-p="${st.page+1}" ${st.page===pages?"disabled":""} aria-label="Siguiente">›</button>`}
 $("pager").innerHTML=h}
$("pager").onclick=e=>{const b=e.target.closest("button");if(!b||b.disabled)return;st.page=+b.dataset.p;render();$("catalogo").scrollIntoView()};
function addCart(p,b){if(!p.price){window.open(wa(`Hola, quiero consultar el precio de ${p.brand} ${p.name}`),"_blank");return}
 cart[p.id]=(cart[p.id]||0)+1;save();upd();if(b){const t=b.textContent;b.textContent="Agregado ✓";setTimeout(()=>b.textContent=t,900)}}
$("grid").onclick=e=>{const b=e.target.closest(".add");if(b){addCart(P[b.dataset.id-1],b);return}
 const c=e.target.closest(".card");if(c)openP(+c.dataset.id)};
$("grid").onkeydown=e=>{if(e.key==="Enter"&&e.target.classList.contains("card"))openP(+e.target.dataset.id)};
// familias olfativas: se estiman a partir de las notas (orientativo)
const FAM=[["Cítrico",/cítric|limón|lima\b|bergamota|toronja|naranja|mandarina|yuzu|pomelo|limonero/],
["Frutal",/manzana|pera\b|durazno|ciruela|fresa|frambuesa|mora\b|cereza|grosella|piña|mango|melón|sandía|kiwi|lichi|maracuyá|guayaba|coco|higo|frutas|frutos|ruibarbo|granada|dátil|plátano/],
["Floral",/flor|jazmín|rosa\b|azahar|iris|violeta|peonía|fresia|magnolia|loto|orquídea|gardenia|tuberosa|jacinto|geranio|ciclamen|neroli|lirio|heliotropo|madreselva|clavel/],
["Dulce",/vainilla|caramelo|praliné|miel|cacao|haba tonka|benjuí|almendra|chocolate|dulce|s.mores|cookie/],
["Especiado",/canela|cardamomo|pimienta|jengibre|clavo|nuez moscada|azafrán|especias|anís|comino|davana/],
["Amaderado",/madera|cedro|sándalo|vetiver|pachulí|oud|ciprés|guayac|enebro|musgo|roble|cachemir|ámbar gris|abedul|papiro|caoba|tabaco|cuero/],
["Ámbar y almizcle",/ámbar|almizcle|láudano|incienso|olíbano|mirra|ambroxan|resina|ambrof/],
["Fresco y acuático",/marin|acuátic|ozónic|agua|menta|helad|mineral|salad|alga|posidonia|lavanda|salvia|romero|albahaca|artemisa|hierba|verdes?\b|hoja/]];
function accords(n){const sc=FAM.map(([k,r])=>{let s=0;[[n.t,1.2],[n.h,1],[n.b,1.1],[n.n,1]].forEach(([x,w])=>{if(!x)return;x.toLowerCase().split(/,\s*/).forEach(nt=>{if(r.test(nt))s+=w})});return[k,s]}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,6);
 if(!sc.length)return"";const mx=sc[0][1],top=sc.filter(x=>x[1]>=mx*.75).slice(0,3).map(x=>x[0]);
 return`<div class="acc"><h4>Perfil olfativo</h4><p class="accsum">Predomina${top.length>1?"n":""}: <b>${top.join(" · ")}</b></p>${sc.slice(0,5).map(([k,s])=>{const p=Math.max(12,Math.round(100*s/mx));return`<div class="ar${top.includes(k)?" top":""}"><span>${k}</span><div class="bar"><i style="width:${p}%"></i></div></div>`}).join("")}<small class="disc">Estimado a partir de las notas; es orientativo.</small></div>`}
// ficha de perfume
let lastF=null,curP=null;
function openP(id){const p=P[id-1],n=(typeof N!=="undefined"&&N[id])||{};curP=p;lastF=document.activeElement;
 const chips=v=>v.split(/,\s*/).map(x=>`<li>${x}</li>`).join("");
 const row=(cls,l,hint,v)=>v?`<div class="nrow ${cls}"><div class="nlab"><b>${l}</b>${hint?`<small>${hint}</small>`:""}</div><ul class="chips">${chips(v)}</ul></div>`:"";
 const notes=row("nt","Salida","Lo primero que sentís",n.t)+row("nh","Corazón","Después de unos minutos",n.h)+row("nb","Fondo","Lo que queda en la piel",n.b)+row("nn","Notas","",n.n);
 $("pm").innerHTML=`<button class="pmx" id="pmx" aria-label="Cerrar">×</button><div class="pmimg"><img src="${p.img}" alt="${p.brand} ${p.name}"></div><div class="pmbody"><div class="pmhead"><span class="brand">${p.brand}</span><h3 id="pmt">${p.name}</h3><span class="det">${[p.cat==="arabe"?"Árabe":"Diseñador",p.detail].filter(Boolean).join(" · ")}</span></div>${n.d?`<p class="pmd">${n.d}</p>`:""}${notes?`<div class="notes"><h4>Notas olfativas</h4><div class="pyr">${notes}</div><small class="disc">${n.v?"Notas orientativas, tomadas de varias fuentes.":"Notas orientativas; pueden variar según el lote."}</small></div>`:'<p class="nonotes">¿Querés saber cómo huele? Escribinos y te lo describimos.</p>'}${accords(n)}<div class="pmact"><span class="price">${p.price?money(p.price):"Consultar precio"}</span><button class="add2" id="pmadd">${p.price?"Agregar al pedido":"Preguntar por WhatsApp"}</button>${p.price?`<a class="ask" target="_blank" rel="noopener" href="${wa("Hola, quiero consultar sobre "+p.brand+" "+p.name)}" aria-label="Preguntar por WhatsApp"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 001.8-1.2 2.2 2.2 0 00.1-1.3c0-.1-.2-.2-.5-.3z"/></svg></a>`:""}</div></div>`;
 $("pm").scrollTop=0;$("pmov").classList.add("on");$("pm").classList.add("on");document.body.style.overflow="hidden";$("pmx").focus();
 $("pmx").onclick=closeP;$("pmadd").onclick=e=>{addCart(curP,e.target);if(curP.price)setTimeout(closeP,700)}}
function closeP(){$("pmov").classList.remove("on");$("pm").classList.remove("on");document.body.style.overflow="";if(lastF&&lastF.focus)lastF.focus()}
$("pmov").onclick=closeP;
// pedido
function items(){return Object.keys(cart).map(id=>({p:P[id-1],n:cart[id]}))}
function total(){return items().reduce((s,i)=>s+i.p.price*i.n,0)}
function msg(){const it=items();let t="Hola Ámbar, quiero hacer este pedido:\n\n";
 it.forEach(i=>t+=`• ${i.n} x ${i.p.brand} ${i.p.name} — ${money(i.p.price*i.n)}\n`);
 t+=`\nTotal: ${money(total())}`;const n=$("nm").value.trim(),c=$("nt").value.trim();
 if(n)t+=`\nNombre: ${n}`;if(c)t+=`\nEntrega/comentario: ${c}`;return t}
function upd(){const it=items(),c=it.reduce((s,i)=>s+i.n,0);
 $("fab").classList.toggle("on",c>0);$("cc").classList.toggle("on",c>0);$("cc").textContent=c;
 $("fn").textContent=c+(c===1?" perfume":" perfumes");$("ft").textContent=money(total())+" · Ver pedido";
 $("tt").textContent=money(total());
 $("lines").innerHTML=it.length?it.map(i=>`<div class="ln"><img src="${i.p.img}" alt=""><div><b>${i.p.brand} ${i.p.name}</b><small>${money(i.p.price)}</small></div><div class="qty"><button data-m="${i.p.id}" aria-label="Menos">−</button><span>${i.n}</span><button data-a="${i.p.id}" aria-label="Más">+</button></div></div>`).join(""):'<p class="empty">Tu pedido está vacío.</p>';
 $("send").classList.toggle("dis",!it.length);$("send").href=it.length?wa(msg()):"#";
 $("wnum").textContent="Se abre WhatsApp con el pedido listo. WhatsApp: +"+WHATSAPP_NUMBER}
$("lines").onclick=e=>{const b=e.target.closest("button");if(!b)return;const id=b.dataset.m||b.dataset.a;
 cart[id]=(cart[id]||0)+(b.dataset.a?1:-1);if(cart[id]<=0)delete cart[id];save();upd()};
$("nm").oninput=$("nt").oninput=upd;
const open=v=>{$("ov").classList.toggle("on",v);$("sh").classList.toggle("on",v)};
$("fab").onclick=$("cartbtn").onclick=()=>{upd();open(true)};$("cl").onclick=$("ov").onclick=()=>open(false);
document.addEventListener("keydown",e=>{if(e.key==="Escape"){open(false);closeP()}});
$("clr").onclick=()=>{cart={};save();upd()};
$("copy").onclick=async e=>{try{await navigator.clipboard.writeText(msg());e.target.textContent="Copiado ✓"}catch(x){e.target.textContent="No se pudo copiar"}setTimeout(()=>e.target.textContent="Copiar pedido",1500)};

// buscador del hero
$("hform").onsubmit=e=>{e.preventDefault();$("q").value=$("hq").value;st.q=norm($("hq").value);st.page=1;render();$("catalogo").scrollIntoView()};
// estilos (tarjetas grandes)
const nA=P.filter(p=>p.cat==="arabe").length,nD=P.length-nA,nB=P.filter(p=>p.price&&p.price<=19000).length;
$("sizes").innerHTML=[["arabe",nA,"Árabes","Intensos, dulces y duraderos. Los que más se piden.","Ver árabes"],["diseno",nD,"Diseñador","Los clásicos de las grandes casas, en formato original.","Ver diseñador"],["bajo",nB,"Hasta ₡19.000","Para estrenar sin gastar de más.","Ver opciones"],["todos",P.length,"Todo el catálogo","Explorá todos los perfumes y filtrá a tu gusto.","Ver todo"]].map(([k,n,t,d,g])=>`<a class="size" href="#catalogo" data-k="${k}"><div class="big">${n}<small>perfumes</small></div><h3>${t}</h3><p>${d}</p><span class="go">${g} →</span></a>`).join("");
$("sizes").onclick=e=>{const a=e.target.closest(".size");if(!a)return;const k=a.dataset.k;if(k==="bajo"){setCat("todos");st.min=0;st.max=19000;$("pmin").value="";$("pmax").value=19000;drawPR();st.sort="asc";$("sort").value="asc";render()}else setCat(k)};
// destacados
let fk="arabe";
function drawF(){$("ftabs").innerHTML=[["arabe","Árabes"],["diseno","Diseñador"]].map(([k,l])=>`<button class="ctab" data-k="${k}" aria-pressed="${k===fk}">${l}</button>`).join("");
 const L=P.filter(p=>p.cat===fk&&p.price).slice(0,10);
 $("fgrid").innerHTML=L.map(cardHTML).join("")}
$("ftabs").onclick=e=>{const b=e.target.closest(".ctab");if(b){fk=b.dataset.k;drawF()}};
$("fgrid").onclick=$("grid").onclick;
$("seeall").onclick=()=>setCat(fk);
drawF();
// colecciones y banda con fotos
const pick=(c,i)=>P.filter(p=>p.cat===c)[i];
$("cols").innerHTML=[["arabe","Más pedidos","Perfumes árabes",pick("arabe",2)],["diseno","Clásicos","Perfumes de diseñador",pick("diseno",3)],["todos","Todo","Ver todo el catálogo",pick("diseno",10)]].map(([k,s,t,p])=>`<a class="col" href="#catalogo" data-go="${k}"><img src="${p.img}" alt=""><div><small>${s}</small><h3>${t}</h3><span>Ver catálogo →</span></div></a>`).join("");
$("cols").onclick=e=>{const a=e.target.closest(".col");if(a)setCat(a.dataset.go)};
$("bandimg").style.backgroundImage="url(img/logo.jpg)";
drawBrands();drawPR();render();upd();
