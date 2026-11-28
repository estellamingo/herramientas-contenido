// PROTOTIPO · Daedalus unificado. Datos y paneles de cada producto (las piezas son exportaciones reales de 14.5.0).
const IMG='_pruebas_composicion/unificacion/img/';
const ICONS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<symbol id="i-text" viewBox="0 0 24 24"><path d="M4 6h16M4 11h16M4 16h10M4 21h6"/></symbol>
<symbol id="i-piece" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M4 15l4.5-4.5 4 4 2.5-2.5 5 5"/></symbol>
<symbol id="i-sliders" viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></symbol>
<symbol id="i-download" viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></symbol>
<symbol id="i-upload" viewBox="0 0 24 24"><path d="M12 15V4M7 9l5-5 5 5M5 20h14"/></symbol>
<symbol id="i-expand" viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></symbol>
<symbol id="i-clear" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></symbol>
<symbol id="i-back" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></symbol>
<symbol id="i-chev" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></symbol>
<symbol id="i-down" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></symbol>
<symbol id="i-undo" viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></symbol>
<symbol id="i-panel" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/></symbol>
<symbol id="i-paste" viewBox="0 0 24 24"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/></symbol>
</svg>`;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ic=(id,cls='i')=>`<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const SAMPLES={
 titulares:'Los Ríos\nFiscalía procesa a dos personas por robo agravado: los hechos ocurrieron en Babahoyo\nIG\nLa Fiscalía presentó los elementos de convicción en la audiencia de formulación de cargos.\nLos procesados fueron aprehendidos en flagrancia por la Policía.',
 comunicados:'Estimados compañeros, informamos que *el Ing. Paúl Sandoval* hará uso de sus vacaciones desde el *24 de junio hasta el 6 de julio de 2026.*\n\nDurante este periodo deberán considerar:\n\n- Solicitar vehículos con anticipación.\n- Remitir la solicitud al correo institucional.\n- Copiar a la Dirección Administrativa.\n\n> Este párrafo tiene una sangría simple para notas o aclaraciones.\n\n>> Este párrafo tiene doble sangría.\n\nAgradecemos su atención y colaboración.',
 condolencias:'<div><span class="regular">La Fiscalía General del Estado expresa sus más sinceras condolencias y sentimientos de pesar al presidente de la República, </span><span class="bold">Daniel Noboa Azín</span><span class="regular">, y a la primera dama, </span><span class="bold">Lavinia Valbonesi</span><span class="regular">, así como a sus familiares, amigos y allegados, ante la irreparable pérdida de:</span></div><div><span class="black">Stefano Noboa Valbonesi</span></div><div><span class="regular">Que la fuerza y la resignación los acompañen en estos duros momentos.</span></div>'
};

const PRODUCTS={
 titulares:{name:'Titulares',short:'Titular',cls:'p-tit',letter:'T',desc:'Tres piezas para redes: 1:1, 4:5 y 9:16, con fotografía.',
  formats:[{id:'1x1',label:'1:1',img:'tit_1x1.png',size:'1080 × 1080'},{id:'4x5',label:'4:5',img:'tit_4x5.png',size:'1080 × 1350'},{id:'9x16',label:'9:16',img:'tit_9x16.png',size:'1080 × 1920'}],
  exportOne:f=>'Descargar '+f.label,exportAll:'Los 3 formatos',
  content:st=>`<div class="editor"><div class="secHead"><h2>Texto del redactor</h2><span><button class="btn quiet sm">${ic('i-expand')}Ampliar</button><button class="btn quiet sm" aria-label="Limpiar">${ic('i-clear')}</button></span></div>
   <textarea data-k="text" spellcheck="true">${esc(st.text)}</textarea></div>
   <div class="dock"><div class="dockRow"><span class="dockLabel">Fotografía</span><img class="thumb" src="${IMG}tit_1x1.png" alt=""><span class="fileName">audiencia_babahoyo.jpg</span><button class="btn sm">${ic('i-upload')}Sustituir</button></div>
   <div class="dockRow"><span class="dockLabel">Identificación</span><div class="seg grow"><button class="${st.ident!=='case'?'active':''}" data-ident="geo">Provincia</button><button class="${st.ident==='case'?'active':''}" data-ident="case">Marca del caso</button></div></div></div>`,
  inspector:st=>{const s=st.sel||'title';const L=(k,t,c='')=>`<button class="layer ${c} ${s===k?'active':''}" data-sel="${k}">${t}</button>`;
   const props={title:`<div class="ctl"><label>Ancho</label><output>940</output><input type="range" min="480" max="940" value="940"></div><div class="caption">Líneas · toca una palabra para cortar después de ella</div><div class="lines"><div class="line"><span class="w">Fiscalía</span><span class="w">procesa</span><span class="w">a</span><span class="w">dos</span></div><div class="line"><span class="w">personas</span><span class="w">por</span><span class="w">robo</span><span class="w">agravado:</span></div></div>`,
    sub:`<div class="ctl"><label>Ancho</label><output>940</output><input type="range" min="480" max="940" value="940"></div><div class="lines"><div class="line" style="font-weight:400"><span class="w">los</span><span class="w">hechos</span><span class="w">ocurrieron</span><span class="w">en</span><span class="w">Babahoyo</span></div></div>`,
    band:`<div class="ctl"><label>Opacidad</label><output>30 %</output><input type="range" min="15" max="50" value="30"></div>`,
    photo:`<div class="ctl"><label>Escala</label><output>100 %</output><input type="range" min="100" max="400" value="100"></div><div class="ctl"><label>Encuadre horizontal</label><output>0</output><input type="range" min="-100" max="100" value="0"></div><p class="caption">Con la fotografía seleccionada, arrastrar en la pieza mueve la foto.</p>`};
   const block=['title','sub','band'].includes(s)?`<div class="pad" style="border-top:1px solid var(--line)"><div class="ctl"><label>Posición del bloque</label><output>0</output><input type="range" min="-400" max="400" value="0"></div><p class="caption">Titular, secundario y banda se mueven juntos.</p></div>`:'';
   return `<div class="layers"><div class="lgHead">Bloque de texto<em>se mueve junto</em></div>${L('title','Titular','child')}${L('sub','Secundario','child')}${L('band','Banda','child')}${L('photo','Fotografía')}</div><div class="pad">${props[s]}</div>${block}`}},
 comunicados:{name:'Comunicados',short:'Comunicado',cls:'p-com',letter:'C',desc:'Comunicado institucional con alto adaptable y adaptación 4:5.',
  formats:[{id:'orig',label:'Original',img:'com_original.png',size:'1080 × 703'},{id:'4x5',label:'4:5',img:'com_4x5.png',size:'1080 × 1350'}],
  exportOne:f=>f.id==='orig'?'Descargar original':'Descargar 4:5',exportAll:'Original y 4:5',
  content:st=>`<div class="editor"><div class="secHead"><h2>Cuerpo</h2><span><button class="btn quiet sm">${ic('i-expand')}Ampliar</button></span></div>
   <div class="toolbar" role="toolbar" aria-label="Formato del cuerpo"><button data-md="bold"><b>B</b> Negrita</button><span class="sep"></span><button data-md="bullet">• Viñeta</button><button data-md="number">1. Lista</button><span class="sep"></span><button data-md="indent">Sangría</button><button data-md="indent2">Doble</button></div>
   <textarea data-k="text" spellcheck="true">${esc(st.text)}</textarea></div>
   <div class="dock"><div class="dockRow"><span class="dockLabel">Firma</span><input type="text" value="DIRECCIÓN ADMINISTRATIVA"></div><div class="dockRow"><span class="dockLabel">Fecha</span><input type="text" value="24 de junio de 2026"></div></div>`,
  inspector:st=>`<div class="pad"><div class="secHead"><h2>Documento</h2></div>
   <div class="prop">Plantilla<b>FGE · Comunicado</b></div><div class="prop">Ancho<b>1080 px</b></div><div class="prop">Alto<b>703 px · crece con el texto</b></div>
   <div class="secHead" style="margin-top:var(--s5)"><h2>Salidas</h2></div>
   <label class="check"><input type="checkbox" checked>Original · 1080 × 703</label><label class="check"><input type="checkbox" checked>Adaptación 4:5 · fondo azul institucional</label>
   <div class="secHead" style="margin-top:var(--s5)"><h2>Estructura</h2></div>
   <div class="prop">Párrafos<b>3</b></div><div class="prop">Viñetas<b>3</b></div><div class="prop">Sangrías<b>2</b></div></div>`},
 condolencias:{name:'Condolencias',short:'Condolencias',cls:'p-con',letter:'D',desc:'Nota de condolencias para correo con alto adaptable y 4:5.',
  formats:[{id:'orig',label:'Original',img:'con_original.png',size:'1080 × 692'},{id:'4x5',label:'4:5',img:'con_4x5.png',size:'1080 × 1350'}],
  exportOne:f=>f.id==='orig'?'Descargar original':'Descargar 4:5',exportAll:'Original y 4:5',
  content:st=>`<div class="editor"><div class="secHead"><h2>Texto</h2><span><button class="btn quiet sm">${ic('i-expand')}Ampliar</button></span></div>
   <div class="toolbar" role="toolbar" aria-label="Jerarquía del texto seleccionado"><button data-style="regular">Regular</button><button data-style="bold"><b>Bold</b></button><button data-style="black"><b style="font-weight:900">Black</b></button><span class="sep"></span><button data-undo aria-label="Deshacer">${ic('i-undo')}</button></div>
   <div class="rich" contenteditable="true" spellcheck="true">${st.text}</div></div>
   <div class="dock"><div class="dockRow"><span class="dockLabel">Fecha</span><input type="text" value="23 de abril de 2026"></div></div>`,
  inspector:st=>`<div class="pad"><div class="secHead"><h2>Texto seleccionado</h2></div>
   <div class="styleRow" style="font-size:14px">Regular<small>Montserrat 24 px</small></div><div class="styleRow on" style="font-weight:700;font-size:14px">Bold<small>Montserrat Bold 24 px</small></div><div class="styleRow" style="font-weight:800;font-size:17px">Black<small>40 px · nombre</small></div>
   <div class="secHead" style="margin-top:var(--s5)"><h2>Documento</h2></div><div class="prop">Alto<b>692 px · crece con el texto</b></div><div class="prop">Bloques<b>3</b></div>
   <div class="secHead" style="margin-top:var(--s5)"><h2>Salidas</h2></div><label class="check"><input type="checkbox" checked>Original · 1080 × 692</label><label class="check"><input type="checkbox" checked>Adaptación 4:5 · fondo azul institucional</label></div>`}
};

// Estado de una pieza
function newPiece(product){return{product,format:PRODUCTS[product].formats[0].id,text:SAMPLES[product],sel:'title',ident:'geo'}}

// Pinta los paneles de una pieza en el espacio de trabajo
function mountPiece(st,els){
 const P=PRODUCTS[st.product],F=P.formats.find(f=>f.id===st.format)||P.formats[0];
 els.content.innerHTML=P.content(st);
 els.inspector.innerHTML=P.inspector(st);
 if(els.inspTitle)els.inspTitle.innerHTML=`${st.product==='titulares'?({title:'Titular',sub:'Secundario',band:'Banda',photo:'Fotografía'}[st.sel||'title']):'Propiedades'}<span class="fmtTag">${F.label}</span>`;
 els.formats.innerHTML=P.formats.map(f=>`<button class="${f.id===F.id?'active':''}" data-fmt="${f.id}" title="${f.size}">${f.label}</button>`).join('');
 const img=els.stage.querySelector('img.piece');img.classList.add('fading');
 setTimeout(()=>{img.onload=()=>img.classList.remove('fading');img.src=IMG+F.img;img.alt=`${P.name} · ${F.label}`;if(img.complete)img.classList.remove('fading');setTimeout(()=>img.classList.remove('fading'),400)},120);
 els.exportOne.innerHTML=`${ic('i-download')}${P.exportOne(F)}`;els.exportAll.textContent=P.exportAll;
 if(els.ctx)els.ctx.textContent=`${P.name} · ${F.size} px`;
 // eventos del contenido
 const ta=els.content.querySelector('[data-k=text]');if(ta)ta.oninput=()=>st.text=ta.value;
 const rich=els.content.querySelector('.rich');if(rich)rich.oninput=()=>st.text=rich.innerHTML;
 els.formats.querySelectorAll('[data-fmt]').forEach(b=>b.onclick=()=>{st.format=b.dataset.fmt;mountPiece(st,els)});
 els.inspector.querySelectorAll('[data-sel]').forEach(b=>b.onclick=()=>{st.sel=b.dataset.sel;mountPiece(st,els)});
 els.content.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>mdApply(ta,b.dataset.md,st));
 els.content.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>styleApply(rich,b.dataset.style,st));
 const undo=els.content.querySelector('[data-undo]');if(undo)undo.onclick=()=>document.execCommand('undo');
 els.content.querySelectorAll('[data-ident]').forEach(b=>b.onclick=()=>{if(b.dataset.ident==='case')openLibrary(els,st);else{st.ident='geo';mountPiece(st,els)}});
}
// Comunicados: los botones escriben las marcas que el motor ya entiende (*negrita*, -, 1., >, >>)
function mdApply(ta,kind,st){
 const a=ta.selectionStart,b=ta.selectionEnd,v=ta.value;
 if(kind==='bold'){ta.setRangeText('*'+v.slice(a,b)+'*',a,b,'end')}
 else{const ls=v.lastIndexOf('\n',a-1)+1,pre={bullet:'- ',number:'1. ',indent:'> ',indent2:'>> '}[kind];ta.setRangeText(pre,ls,ls,'end')}
 st.text=ta.value;ta.focus();
}
// Condolencias: aplica la jerarquía a la selección (como el módulo actual)
function styleApply(rich,style,st){
 const sel=getSelection();if(!sel.rangeCount||sel.isCollapsed||!rich.contains(sel.anchorNode))return;
 const r=sel.getRangeAt(0),span=document.createElement('span');span.className=style;span.appendChild(r.extractContents());r.insertNode(span);
 span.querySelectorAll('span').forEach(s=>s.className=style);st.text=rich.innerHTML;
}
// Biblioteca de las 38 marcas (catálogo publicado), dentro de la columna de contenido
async function openLibrary(els,st){
 const cat=await (await fetch('assets/marcas/catalogo.json',{cache:'no-cache'})).json();
 const lib=document.createElement('div');lib.className='lib';
 lib.innerHTML=`<div class="libHead"><button class="btn quiet sm" data-close aria-label="Volver">${ic('i-back')}</button><h2 style="font-size:var(--fs-md)">Biblioteca de marcas</h2><span class="grow"></span><span class="fmtTag">${cat.length} marcas</span></div>
  <div class="libBody"><input type="search" placeholder="Buscar marca…"><div class="brandGrid">${cat.map(c=>`<button class="brandCard" data-n="${esc(c.nombre)}"><img src="assets/marcas/${encodeURIComponent(c.archivo)}" alt="">${esc(c.nombre)}</button>`).join('')}</div></div>`;
 els.content.appendChild(lib);
 lib.querySelector('[data-close]').onclick=()=>lib.remove();
 lib.querySelector('input').oninput=e=>{const q=e.target.value.toLowerCase();lib.querySelectorAll('.brandCard').forEach(b=>b.hidden=!b.dataset.n.toLowerCase().includes(q))};
 lib.querySelectorAll('.brandCard').forEach(b=>b.onclick=()=>{st.ident='case';lib.remove();mountPiece(st,els)});
}
// Navegación móvil compartida
function mountMobileNav(ws){
 const nav=document.createElement('nav');nav.className='mnav';nav.setAttribute('aria-label','Secciones');
 nav.innerHTML=[['content','i-text','Contenido'],['preview','i-piece','Pieza'],['compose','i-sliders','Ajustes']].map(([k,i,t])=>`<button data-panel="${k}">${ic(i)}${t}</button>`).join('');
 document.body.appendChild(nav);
 const set=p=>{ws.dataset.panel=p;nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.panel===p));scrollTo(0,0)};
 nav.querySelectorAll('button').forEach(b=>b.onclick=()=>set(b.dataset.panel));set(ws.dataset.panel||'preview');return set;
}
function workspaceHTML(){return`<section class="colL" id="content" aria-label="Contenido"></section>
 <section class="center" aria-label="Pieza"><div class="previewBar"><div class="seg formats" id="formats" role="tablist"></div></div>
  <div class="stage" id="stage"><img class="piece" alt=""></div>
  <div class="canvasBar"><div class="ctx" id="ctx"></div><div class="exportGroup"><button class="btn" id="exportAll"></button><button class="btn primary" id="exportOne"></button></div></div></section>
 <aside class="colR" aria-label="Propiedades"><div class="inspHead"><h2 id="inspTitle">Propiedades</h2><button class="btn quiet sm" aria-label="Plegar propiedades">${ic('i-panel')}</button></div><div id="inspector"></div></aside>`}
function els(){return{content:$('#content'),inspector:$('#inspector'),inspTitle:$('#inspTitle'),formats:$('#formats'),stage:$('#stage'),exportOne:$('#exportOne'),exportAll:$('#exportAll'),ctx:$('#ctx')}}
