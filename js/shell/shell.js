/* Daedalus 15 · Armazón: conmutador de producto, lienzo de documentos (Original/4:5), barras de formato con historial,
   fecha común y detección no invasiva del tipo de contenido.
   Los motores de los productos no se tocan: el armazón lee su estado y escribe en sus campos como lo haría el usuario. */
(function(){
const app=document.getElementById('app'),byId=id=>document.getElementById(id);
const PRODUCTS=['titulares','comunicados','condolencias'];
const NAMES={titulares:'Titulares',comunicados:'Comunicados',condolencias:'Condolencias'};
const LOOKS={titulares:'Parece un titular para redes',comunicados:'Parece un comunicado',condolencias:'Parece una nota de condolencias'};
const fire=el=>el.dispatchEvent(new Event('input',{bubbles:true}));
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
const isUndo=e=>(e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='z'&&!e.shiftKey;
const isRedo=e=>(e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key.toLowerCase()==='y'||(e.key.toLowerCase()==='z'&&e.shiftKey));
const isBold=e=>(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='b';

/* ===== Conmutador: cambiar es instantáneo; cada producto conserva su borrador porque nada se destruye ===== */
function setProduct(p){
  if(!PRODUCTS.includes(p))p='titulares';
  if(p===app.dataset.product)return;
  if(app.classList.contains('textWide'))setWide(false);
  app.dataset.product=p;
  // Los documentos no tienen pantalla de composición en móvil
  if(p!=='titulares'&&app.dataset.panel==='compose')setPanel('content');
  document.querySelectorAll('#prodSwitch [data-p]').forEach(b=>{const on=b.dataset.p===p;b.classList.toggle('active',on);b.setAttribute('aria-selected',on)});
  document.title='Daedalus · '+NAMES[p];
  const u=new URL(location.href);u.searchParams.set('p',p);history.replaceState(null,'',u);
  if(p==='titulares')render(); // el lienzo de Titulares se redibuja con su tamaño visible
}
document.querySelectorAll('#prodSwitch [data-p]').forEach(b=>b.addEventListener('click',()=>setProduct(b.dataset.p)));

/* ===== Texto ampliado en los documentos (mismas clases que Titulares) ===== */
function setWide(w){
  if(app.dataset.product==='titulares'){if(app.classList.contains('textWide')!==w)byId('expandText').click();return}
  app.classList.toggle('textWide',w);
  document.querySelectorAll('.expandDoc').forEach(b=>{b.setAttribute('aria-pressed',w);b.querySelector('span').textContent=w?'Volver a la pieza':'Ampliar';b.querySelector('use').setAttribute('href',w?'#i-shrink':'#i-expand')});
}
document.querySelectorAll('.expandDoc').forEach(b=>b.addEventListener('click',()=>setWide(!app.classList.contains('textWide'))));
// Móvil: sin barra inferior mientras se escribe en cualquier campo (Titulares ya lo hace con sus cajas)
document.addEventListener('focusin',e=>{if(e.target.matches('input[type=text],input[type=date],select,[contenteditable=true]'))document.body.classList.add('typing')});

/* ===== Lienzo de documento: escala para que nunca desborde y vista Original / 4:5 ===== */
const SOCIAL_H=1350;
const DOC={
  comunicados:{stage:'comStage',vp:'comViewport',shell:'comShell',art:'artboard',btn:'exportPngBtn',height:a=>parseFloat(a.style.height)||357.52},
  condolencias:{stage:'conStage',vp:'previewViewport',shell:'previewShell',art:'conArtboard',btn:'exportBtn',height:a=>Number(a.dataset.height)||0}
};
const docFormat={comunicados:'orig',condolencias:'orig'};
function fit(p){
  const d=DOC[p],st=byId(d.stage);if(!st||!st.clientWidth)return; // oculto: se encaja al mostrarse
  const H=Math.ceil(d.height(byId(d.art))),hasSocial=H<SOCIAL_H;
  const tab=document.querySelector(`[data-doc=${p}] [data-dfmt="4x5"]`);
  tab.disabled=!hasSocial;tab.dataset.tip=hasSocial?'':'El original mide 1350 px o más: no lleva adaptación 4:5';
  if(!hasSocial&&docFormat[p]==='4x5')selectFormat(p,'orig');
  const social=docFormat[p]==='4x5',boxH=social?SOCIAL_H:H;
  const sh=byId(d.shell),vp=byId(d.vp),cs=getComputedStyle(st);
  sh.classList.toggle('social',social);sh.style.height=boxH+'px';sh.style.paddingTop=social?Math.round((SOCIAL_H-H)/2)+'px':'0';
  const aw=st.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),ah=st.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  // Original: a lo ancho (los documentos largos se recorren con scroll). 4:5: la pieza entera a la vista.
  const s=Math.max(.1,Math.min(1,aw/1080,social?ah/boxH:Infinity));
  sh.style.transform=`scale(${s})`;vp.style.width=Math.floor(1080*s)+'px';vp.style.height=Math.floor(boxH*s)+'px';
  // Lo que se va a generar se dice donde se decide: medida junto al formato y en la etiqueta de exportar
  document.querySelector(`[data-size=${p}]`).textContent=`1080 × ${social?SOCIAL_H:H} px`;
  const label=byId(d.btn).querySelector('.expLabel');if(label)label.textContent=hasSocial?'Exportar original y 4:5':'Exportar original';
}
function selectFormat(p,f){
  docFormat[p]=f;
  document.querySelectorAll(`[data-doc=${p}] .dtab`).forEach(x=>{const on=x.dataset.dfmt===f;x.classList.toggle('active',on);x.setAttribute('aria-selected',on)});
}
window.DaedalusShell={fit,setProduct};
document.querySelectorAll('[data-doc] .dtab').forEach(b=>b.addEventListener('click',()=>{const p=b.closest('[data-doc]').dataset.doc;selectFormat(p,b.dataset.dfmt);fit(p)}));
// Comunicados mide su texto en el DOM: si se escribió con la pieza oculta (móvil), se vuelve a medir al mostrarla.
const comVisible=()=>byId('comStage').clientWidth>0;
let comWasVisible=false;
function refresh(){
  const v=comVisible();
  if(v&&!comWasVisible&&typeof ACTIVE_TEMPLATE!=='undefined'&&ACTIVE_TEMPLATE)renderContent(ACTIVE_TEMPLATE,getCurrentData());
  comWasVisible=v;fit('comunicados');fit('condolencias');
}
new ResizeObserver(refresh).observe(byId('comStage'));
new ResizeObserver(refresh).observe(byId('conStage'));
// Cambio de producto o de pantalla (móvil): no depende de que el navegador pinte un fotograma
new MutationObserver(refresh).observe(app,{attributes:true,attributeFilter:['data-panel','data-product','class']});
new MutationObserver(()=>fit('comunicados')).observe(byId('artboard'),{attributes:true,attributeFilter:['style']});

/* ===== Barra de formato (componente común .fmtBar): mismo aspecto y comportamiento en Comunicados y Condolencias;
   cada producto aporta solo sus herramientas (marcas del parser / pesos de la plantilla) y su historial ===== */
// role=toolbar: una sola parada de tabulación; las flechas recorren los botones
document.querySelectorAll('.fmtBar').forEach(bar=>{
  const btns=()=>[...bar.querySelectorAll('.tbtn:not(:disabled)')];
  btns().forEach((b,i)=>b.tabIndex=i?-1:0);
  bar.addEventListener('keydown',e=>{
    const list=btns(),i=list.indexOf(document.activeElement);if(i<0)return;
    const j={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:list.length-1}[e.key];if(j===undefined)return;
    e.preventDefault();const n=list[(j+list.length)%list.length];list.forEach(b=>b.tabIndex=-1);n.tabIndex=0;n.focus();
  });
  // pulsar un botón no debe robar la selección del editor
  bar.addEventListener('mousedown',e=>{if(e.target.closest('.tbtn'))e.preventDefault()});
});
const press=(sel,on)=>document.querySelectorAll(sel).forEach(b=>b.setAttribute('aria-pressed',on));

/* --- Comunicados: la barra escribe las marcas que el parser ya entiende (*negrita*, -, 1., >, >>) --- */
const PREFIX_RE=/^(>>\s+|>\s+|[-–—•◦▪‣▸►]\s*|\d+\.\s*)/;
const ALIGN_RE=/^[ \t]*\[(izquierda|centro|derecha|justificado)\][ \t]*/i; // la marca de alineación va antes de la de lista
const alignPart=l=>(l.match(ALIGN_RE)||[''])[0];
const ta=byId('bodyInput');
function insert(text,a,b){ta.focus();ta.setSelectionRange(a,b);if(!document.execCommand('insertText',false,text))ta.setRangeText(text,a,b,'end')} // execCommand conserva Ctrl+Z
function lineAt(v,a,b=a){const ls=v.lastIndexOf('\n',a-1)+1,le=(i=>i<0?v.length:i)(v.indexOf('\n',b>a&&v[b-1]==='\n'?b-1:b));return{ls,le}}
function mdApply(kind){
  const v=ta.value,a=ta.selectionStart,b=ta.selectionEnd;
  if(kind==='bold'){
    const {ls,le}=lineAt(v,a),line=v.slice(ls,le),pos=a-ls;
    if(a===b){
      // dentro de una negrita: se quita; si no, se abre un par y el cursor queda en medio
      const o=line.lastIndexOf('*',pos-1),c=line.indexOf('*',pos);
      if(o>=0&&c>=0&&(line.slice(0,o).split('*').length-1)%2===0){insert(line.slice(o+1,c),ls+o,ls+c+1);ta.setSelectionRange(a-1,a-1)}
      else{insert('**',a,b);ta.setSelectionRange(a+1,a+1)}
    }else{
      const sel=v.slice(a,b),whole=/^\*[^*\n]+\*$/.test(sel);
      // por línea: el parser no une negritas entre bloques; el prefijo de lista queda fuera de los asteriscos
      const out=whole?sel.slice(1,-1):sel.split('\n').map(l=>{const am=alignPart(l),m=l.slice(am.length).match(PREFIX_RE),pre=am+(m?m[0]:''),t=l.slice(pre.length),core=t.trim();
        if(!core)return l;const i=t.indexOf(core);return pre+t.slice(0,i)+'*'+core.replace(/\*/g,'')+'*'+t.slice(i+core.length)}).join('\n');
      insert(out,a,b);ta.setSelectionRange(a,a+out.length);
    }
  }else{
    const {ls,le}=lineAt(v,a,b);
    const lines=v.slice(ls,le).split('\n'),mark={bullet:'- ',number:'1. ',indent:'> ',indent2:'>> '}[kind];
    const off=lines.filter(l=>l.trim()).every(l=>lineKind(l)===kind)&&lines.some(l=>l.trim()); // ya tenían esa marca: se quita
    let n=0;const out=lines.map(l=>{if(!l.trim())return l;const am=alignPart(l),t=l.slice(am.length).replace(PREFIX_RE,'');return am+(off?t:(kind==='number'?`${++n}. `:mark)+t)}).join('\n');
    insert(out,ls,le);ta.setSelectionRange(ls,ls+out.length);
  }
  fire(ta);comState();
}
const lineKind=l=>{l=l.slice(alignPart(l).length);return /^>>\s/.test(l)?'indent2':/^>\s/.test(l)?'indent':/^\d+\.\s*/.test(l)?'number':/^[-–—•◦▪‣▸►]/.test(l)?'bullet':null};
// Estado activo según la línea del cursor (y si el cursor está dentro de un *par*)
function comState(){
  const v=ta.value,a=ta.selectionStart,{ls,le}=lineAt(v,a),line=v.slice(ls,le),pos=a-ls,kind=lineKind(line);
  const before=line.slice(0,pos),sel=v.slice(a,ta.selectionEnd);
  const bold=/^\*[^*\n]+\*$/.test(sel)||((before.split('*').length-1)%2===1&&line.slice(pos).includes('*'));
  document.querySelectorAll('[data-for=comunicados] [data-md]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.md==='bold'?bold:b.dataset.md===kind));
  const lines=v.split('\n'),[i0,i1]=blockSpan(lines,lineIndex(v,a),lineIndex(v,a));
  let al=COM_DEFAULT;for(let i=i0;i<=i1;i++){const m=lines[i].match(ALIGN_RE);if(m){al=ALIGN_KEY[m[1].toLowerCase()];break}}
  document.querySelectorAll('[data-for=comunicados] [data-align]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.align===al));
}
/* Alineación (Comunicados): por bloque del parser. Una línea con viñeta, número o sangría es un bloque; las líneas
   normales seguidas forman un párrafo. La alineación de la plantilla (justificado) no escribe marca. */
const COM_DEFAULT='justify',ALIGN_WORD={left:'izquierda',center:'centro',right:'derecha',justify:'justificado'};
const ALIGN_KEY=Object.fromEntries(Object.entries(ALIGN_WORD).map(([k,w])=>[w,k]));
const lineIndex=(v,p)=>v.slice(0,p).split('\n').length-1;
function blockSpan(lines,i0,i1){
  const plain=i=>lines[i]!==undefined&&lines[i].trim()&&!lineKind(lines[i]);
  if(plain(i0))while(plain(i0-1))i0--;
  if(plain(i1))while(plain(i1+1))i1++;
  return[i0,i1];
}
function alignCom(al){
  const v=ta.value,a=ta.selectionStart,b=ta.selectionEnd,lines=v.split('\n');
  const [i0,i1]=blockSpan(lines,lineIndex(v,a),lineIndex(v,b>a&&v[b-1]==='\n'?b-1:b));
  const starts=[];let acc=0;for(const l of lines){starts.push(acc);acc+=l.length+1}
  const mark=al===COM_DEFAULT?'':`[${ALIGN_WORD[al]}] `,pre={},out=[];
  for(let i=i0;i<=i1;i++){const l=lines[i],full=!!l.trim(),old=full?alignPart(l).length:0;pre[i]=[old,full?mark.length:0];out.push(full?mark+l.slice(old):l)}
  // la selección se conserva sobre los mismos caracteres
  const map=p=>{const i=lineIndex(v,p);if(i<i0)return p;let d=0;for(let k=i0;k<=Math.min(i-1,i1);k++)d+=pre[k][1]-pre[k][0];
    if(i>i1)return p+d;const o=p-starts[i],[op,np]=pre[i];return starts[i]+d+(o<op?np:o-op+np)};
  const na=map(a),nb=map(b);
  insert(out.join('\n'),starts[i0],starts[i1]+lines[i1].length);ta.setSelectionRange(na,nb);fire(ta);comState();
}
document.querySelectorAll('[data-for=comunicados] [data-align]').forEach(b=>b.addEventListener('click',()=>alignCom(b.dataset.align)));
document.querySelectorAll('[data-md]').forEach(b=>b.addEventListener('click',()=>mdApply(b.dataset.md)));
['keyup','mouseup','input','focus','select'].forEach(t=>ta.addEventListener(t,comState));
ta.addEventListener('keydown',e=>{if(isBold(e)){e.preventDefault();mdApply('bold')}});
document.querySelectorAll('[data-for=comunicados] [data-hist]').forEach(b=>b.addEventListener('click',()=>{ta.focus();document.execCommand(b.dataset.hist);comState()}));

/* --- Condolencias: historial propio, porque la jerarquía se aplica fuera de la pila nativa del navegador --- */
const ed=byId('editor'),hist={stack:[ed.innerHTML],i:0,timer:0,restoring:false};
function snap(){
  clearTimeout(hist.timer);const h=ed.innerHTML;if(hist.stack[hist.i]===h)return;
  hist.stack.length=hist.i+1;hist.stack.push(h);if(hist.stack.length>200)hist.stack.shift();hist.i=hist.stack.length-1;histState();
}
function step(d){
  snap();const j=hist.i+d;if(j<0||j>=hist.stack.length)return;
  hist.i=j;hist.restoring=true;ed.innerHTML=hist.stack[j];fire(ed);hist.restoring=false;
  const r=document.createRange();r.selectNodeContents(ed);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r);
  histState();conState();
}
function histState(){
  const bar=document.querySelector('[data-for=condolencias]');
  bar.querySelector('[data-hist=undo]').disabled=hist.i<=0&&ed.innerHTML===hist.stack[0];
  bar.querySelector('[data-hist=redo]').disabled=hist.i>=hist.stack.length-1;
}
ed.addEventListener('input',()=>{if(hist.restoring)return;clearTimeout(hist.timer);hist.timer=setTimeout(snap,400);histState()});
const conBar=document.querySelector('[data-for=condolencias]');
// La selección no se pierde al pulsar: se recuerda la última del editor y se repone si un toque (táctil) la movió
let lastRange=null;
document.addEventListener('selectionchange',()=>{const sl=getSelection();if(sl.rangeCount&&ed.contains(sl.anchorNode)&&ed.contains(sl.focusNode))lastRange=sl.getRangeAt(0).cloneRange()});
conBar.addEventListener('click',e=>{
  const st=e.target.closest('[data-style]'),al=e.target.closest('[data-align]');if(!st&&!al)return;
  const sl=getSelection(),inEd=sl.rangeCount&&ed.contains(sl.anchorNode);
  if(lastRange&&!(inEd&&(al||!sl.isCollapsed))){sl.removeAllRanges();sl.addRange(lastRange)}
  snap(); // antes de aplicar: guarda lo escrito
},true);
conBar.addEventListener('click',e=>{if(e.target.closest('[data-style]')){snap();conState()}});
conBar.querySelectorAll('[data-hist]').forEach(b=>b.addEventListener('click',()=>step(b.dataset.hist==='undo'?-1:1)));
/* Alineación (Condolencias): por bloque del editor (data-align); centrado es la plantilla y no escribe atributo.
   El texto no cambia, así que la selección queda intacta. */
function conBlocks(){
  const s=getSelection();if(!s.rangeCount||!ed.contains(s.anchorNode))return[];
  const r=s.getRangeAt(0),kids=[...ed.children].filter(c=>r.intersectsNode(c));
  return kids.length?kids:[];
}
function alignCon(al){
  const blocks=conBlocks();if(!blocks.length)return;
  for(const bl of blocks){if(al==='center')delete bl.dataset.align;else bl.dataset.align=al}
  fire(ed);snap();conState();
}
conBar.querySelectorAll('[data-align]').forEach(b=>b.addEventListener('click',()=>alignCon(b.dataset.align)));
ed.addEventListener('keydown',e=>{
  if(isUndo(e)){e.preventDefault();step(-1)}else if(isRedo(e)){e.preventDefault();step(1)}
  else if(isBold(e)){e.preventDefault();conBar.querySelector('[data-style=bold]').click()}
});
ed.addEventListener('beforeinput',e=>{if(e.inputType==='historyUndo'){e.preventDefault();step(-1)}else if(e.inputType==='historyRedo'){e.preventDefault();step(1)}});
// Estado activo: la jerarquía del texto seleccionado (ninguna si la selección mezcla varias)
const styleOf=n=>{for(let el=n.nodeType===1?n:n.parentElement;el&&el!==ed;el=el.parentElement)for(const c of['black','bold','regular'])if(el.classList.contains(c))return c;return'regular'};
function conState(){
  const s=getSelection();if(!s.rangeCount||!ed.contains(s.anchorNode))return;
  const r=s.getRangeAt(0),found=new Set();
  if(s.isCollapsed)found.add(styleOf(s.anchorNode));
  else{const w=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);while(w.nextNode())if(w.currentNode.nodeValue.trim()&&r.intersectsNode(w.currentNode))found.add(styleOf(w.currentNode))}
  const one=found.size===1?[...found][0]:null;
  conBar.querySelectorAll('[data-style]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.style===one));
  const als=new Set(conBlocks().map(bl=>bl.dataset.align||'center')),al=als.size===1?[...als][0]:null;
  conBar.querySelectorAll('[data-align]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.align===al));
}
document.addEventListener('selectionchange',conState);
histState();

/* ===== Fecha común: hoy por defecto, calendario, «Hoy»; la misma fecha en los dos documentos durante la sesión ===== */
const F=DaedalusFecha;
let fecha=F.today(),fechaManual=false;
const DATE_INPUTS=['dateInput','conDateInput'];
document.querySelectorAll('.dateField').forEach(el=>{
  el.innerHTML=`<label class="dateBtn"><svg class="i" aria-hidden="true"><use href="#i-calendar"/></svg><span class="dateText"></span>`+
    `<input type="date" class="datePick" aria-label="Fecha del documento"></label><button type="button" class="btn quiet sm dateToday" hidden>Hoy</button>`;
  const pick=el.querySelector('.datePick');
  pick.addEventListener('click',()=>{try{pick.showPicker()}catch(err){}});
  pick.addEventListener('change',()=>{const f=F.parseISO(pick.value);if(f)setFecha(f,true);else paintFecha()}); // vaciado: se conserva la fecha
  el.querySelector('.dateToday').addEventListener('click',()=>setFecha(F.today(),false));
});
function paintFecha(){
  const isToday=F.same(fecha,F.today());
  document.querySelectorAll('.dateField').forEach(el=>{
    el.querySelector('.dateText').textContent=F.format(fecha);el.querySelector('.datePick').value=F.toISO(fecha);
    el.querySelector('.dateToday').hidden=isToday;
  });
}
function setFecha(f,manual){
  fecha=f;fechaManual=manual;paintFecha();
  for(const id of DATE_INPUTS){const i=byId(id);i.value=F.format(f);fire(i)} // vista previa y exportación al instante
}
// Si la sesión cruza la medianoche y no se eligió otra fecha, se sigue la de hoy
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!fechaManual&&!F.same(fecha,F.today()))setFecha(F.today(),false)});
setFecha(fecha,false);
// Comunicados carga su ejemplo al iniciar (también la fecha): se aplica la fecha común cuando el motor está listo
const waitCom=setInterval(()=>{if(typeof ACTIVE_TEMPLATE!=='undefined'&&ACTIVE_TEMPLATE){
  clearInterval(waitCom);setFecha(fecha,fechaManual);
  byId('templateRow').hidden=byId('templateSelect').options.length<2; // un desplegable sin elección es ruido
  const st=byId('startupStatus');if(st.textContent==='Listo')st.textContent=''; // el estado solo habla cuando algo ocurre
}},50);

/* ===== Detección del tipo de contenido al pegar: solo sugiere; nunca cambia de producto sola ===== */
function detect(t){
  const lines=t.split('\n').map(l=>l.trim()).filter(Boolean);
  if(t.trim().length<30)return null;
  if(lines.some(l=>IG_RE.test(l)))return 'titulares';
  if(/condolencia|p[ée]same|sentimientos de pesar|descanse en paz|sensible fallecimiento|irreparable p[ée]rdida/i.test(t))return 'condolencias';
  if(lines.slice(0,3).some(l=>isProvinceLine(l)))return 'titulares';
  return t.length>280||lines.length>=4?'comunicados':null; // un titular suelto no basta para sugerir un comunicado
}
const EDITORS={
  titulares:{el:()=>byId('pasteBox'),get:e=>e.value,put:(e,t)=>{e.value=t;fire(e)}},
  comunicados:{el:()=>byId('bodyInput'),get:e=>e.value,put:(e,t)=>{e.value=t;fire(e)}},
  condolencias:{el:()=>byId('editor'),get:e=>e.innerText,put:(e,t)=>{snap();e.innerHTML=`<div data-block="1"><span class="regular">${esc(t)}</span></div>`;fire(e);snap()}}
};
function suggest(from,to,text){
  const box=EDITORS[from].el().closest('.editorSec').querySelector('.detectNotes');
  box.textContent='';
  const n=document.createElement('div');n.className='note';
  n.append(LOOKS[to]+'.');
  const go=document.createElement('button');go.type='button';go.className='btn sm';go.textContent='Cambiar a '+NAMES[to];
  const x=document.createElement('button');x.type='button';x.className='btn quiet sm';x.textContent='Ignorar';x.style.marginLeft='0';
  go.onclick=()=>{
    n.remove();const E=EDITORS[to],el=E.el(),cur=E.get(el).trim();
    setProduct(to);
    if(cur!==text.trim()&&(!cur||confirm(`${NAMES[to]} ya tiene un borrador. ¿Sustituirlo por el texto pegado?`)))E.put(el,text);
  };
  x.onclick=()=>n.remove();
  n.append(go,x);box.append(n);
}
for(const p of PRODUCTS)EDITORS[p].el().addEventListener('paste',e=>{
  const t=(e.clipboardData&&e.clipboardData.getData('text/plain'))||'',to=detect(t);
  const box=EDITORS[p].el().closest('.editorSec').querySelector('.detectNotes');box.textContent='';
  if(to&&to!==p)suggest(p,to,t);
});

/* ===== Inicio ===== */
const start=new URLSearchParams(location.search).get('p');
if(start&&start!=='titulares')setProduct(start);
fit('comunicados');fit('condolencias');
})();
