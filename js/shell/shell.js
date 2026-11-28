/* Daedalus 15 · Armazón: conmutador de producto, lienzo de documentos (Original/4:5), barras de formato,
   inspector de documento y detección no invasiva del tipo de contenido.
   Los motores de los productos no se tocan: el armazón solo lee su estado y escribe en sus campos como lo haría el usuario. */
(function(){
const app=document.getElementById('app'),byId=id=>document.getElementById(id);
const PRODUCTS=['titulares','comunicados','condolencias'];
const NAMES={titulares:'Titulares',comunicados:'Comunicados',condolencias:'Condolencias'};
const LOOKS={titulares:'Parece un titular para redes',comunicados:'Parece un comunicado',condolencias:'Parece una nota de condolencias'};
const mobile=()=>matchMedia('(max-width:899px)').matches;
const fire=el=>el.dispatchEvent(new Event('input',{bubbles:true}));
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));

/* ===== Conmutador: cambiar es instantáneo; cada producto conserva su borrador porque nada se destruye ===== */
function setProduct(p){
  if(!PRODUCTS.includes(p))p='titulares';
  if(p===app.dataset.product)return;
  if(app.classList.contains('textWide'))setWide(false);
  app.dataset.product=p;
  document.querySelectorAll('#prodSwitch [data-p]').forEach(b=>{const on=b.dataset.p===p;b.classList.toggle('active',on);b.setAttribute('aria-selected',on)});
  document.title='Daedalus · '+NAMES[p];
  const u=new URL(location.href);u.searchParams.set('p',p);history.replaceState(null,'',u);
  if(p==='titulares')render(); // el lienzo de Titulares se redibuja con su tamaño visible
}
document.querySelectorAll('#prodSwitch [data-p]').forEach(b=>b.addEventListener('click',()=>setProduct(b.dataset.p)));

/* ===== Texto ampliado e inspector plegable en los documentos (mismas clases que Titulares) ===== */
let inspBefore=true;
function setWide(w){
  if(app.dataset.product==='titulares'){if(app.classList.contains('textWide')!==w)byId('expandText').click();return}
  if(w){inspBefore=!app.classList.contains('inspClosed');app.classList.add('inspClosed')}else if(inspBefore)app.classList.remove('inspClosed');
  app.classList.toggle('textWide',w);
  document.querySelectorAll('.expandDoc').forEach(b=>{b.setAttribute('aria-pressed',w);b.querySelector('span').textContent=w?'Volver a la pieza':'Ampliar';b.querySelector('use').setAttribute('href',w?'#i-shrink':'#i-expand')});
}
document.querySelectorAll('.expandDoc').forEach(b=>b.addEventListener('click',()=>setWide(!app.classList.contains('textWide'))));
document.querySelectorAll('.docStrip').forEach(b=>b.addEventListener('click',()=>app.classList.remove('inspClosed')));
document.querySelectorAll('.docInspClose').forEach(b=>b.addEventListener('click',()=>app.classList.add('inspClosed')));
// Móvil: sin barra inferior mientras se escribe en cualquier campo (Titulares ya lo hace con sus cajas)
document.addEventListener('focusin',e=>{if(e.target.matches('input[type=text],select,[contenteditable=true]'))document.body.classList.add('typing')});

/* ===== Lienzo de documento: escala para que nunca desborde y vista Original / 4:5 ===== */
const SOCIAL_H=1350;
const DOC={
  comunicados:{stage:'comStage',vp:'comViewport',shell:'comShell',art:'artboard',height:a=>parseFloat(a.style.height)||357.52},
  condolencias:{stage:'conStage',vp:'previewViewport',shell:'previewShell',art:'conArtboard',height:a=>Number(a.dataset.height)||0}
};
const docFormat={comunicados:'orig',condolencias:'orig'};
function fit(p){
  const d=DOC[p],st=byId(d.stage);if(!st||!st.clientWidth)return; // oculto: se encaja al mostrarse
  const H=Math.ceil(d.height(byId(d.art))),hasSocial=H<SOCIAL_H,social=docFormat[p]==='4x5'&&hasSocial,boxH=social?SOCIAL_H:H;
  const sh=byId(d.shell),vp=byId(d.vp),cs=getComputedStyle(st);
  sh.classList.toggle('social',social);sh.style.height=boxH+'px';sh.style.paddingTop=social?Math.round((SOCIAL_H-H)/2)+'px':'0';
  const aw=st.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),ah=st.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  // Original: a lo ancho (los documentos largos se recorren con scroll). 4:5: la pieza entera a la vista.
  const s=Math.max(.1,Math.min(1,aw/1080,social?ah/boxH:Infinity));
  sh.style.transform=`scale(${s})`;vp.style.width=Math.floor(1080*s)+'px';vp.style.height=Math.floor(boxH*s)+'px';
  const tab=document.querySelector(`[data-doc=${p}] [data-dfmt="4x5"]`);
  tab.classList.toggle('alert',!hasSocial);tab.title=hasSocial?'':'El original mide 1350 px o más: no lleva adaptación 4:5';
  outputs(p,H,hasSocial);
}
window.DaedalusShell={fit,setProduct};
document.querySelectorAll('[data-doc] .dtab').forEach(b=>b.addEventListener('click',()=>{
  const g=b.closest('[data-doc]'),p=g.dataset.doc;docFormat[p]=b.dataset.dfmt;
  g.querySelectorAll('.dtab').forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-selected',on)});fit(p);
}));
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

/* ===== Inspector de documento: alto resultante, salidas y estructura ===== */
const setOut=(k,v)=>{const e=document.querySelector(`[data-out="${k}"]`);if(e)e.textContent=v};
function outputs(p,H,hasSocial){
  const k=p==='comunicados'?'com':'con';
  setOut(k+'-size',`1080 × ${H} px`);setOut(k+'-orig',`1080 × ${H}`);setOut(k+'-social',hasSocial?'1080 × 1350':'No (alto ≥ 1350)');
  if(p==='comunicados'){
    const n={paragraph:0,bullet:0,number:0,indent:0};
    for(const b of parseBlocks(byId('bodyInput').value))n[b.type.startsWith('indent')?'indent':b.type]++;
    for(const t in n)setOut('com-'+t,n[t]);
  }else setOut('con-blocks',byId('contentRender').children.length);
}

/* ===== Comunicados: barra de formato que escribe las marcas que el parser ya entiende ===== */
const PREFIX_RE=/^(>>\s+|>\s+|[-–—•◦▪‣▸►]\s*|\d+\.\s*)/;
function insert(ta,text,a,b){ta.focus();ta.setSelectionRange(a,b);if(!document.execCommand('insertText',false,text))ta.setRangeText(text,a,b,'end')} // execCommand conserva Ctrl+Z
function mdApply(kind){
  const ta=byId('bodyInput'),v=ta.value;let a=ta.selectionStart,b=ta.selectionEnd;
  if(kind==='bold'){
    if(a===b){insert(ta,'**',a,b);ta.setSelectionRange(a+1,a+1)}
    else{
      const sel=v.slice(a,b),whole=/^\*[^*\n]+\*$/.test(sel);
      // por línea: el parser no une negritas entre bloques; el prefijo de lista queda fuera de los asteriscos
      const out=whole?sel.slice(1,-1):sel.split('\n').map(l=>{const m=l.match(PREFIX_RE),pre=m?m[0]:'',t=l.slice(pre.length),core=t.trim();
        if(!core)return l;const i=t.indexOf(core);return pre+t.slice(0,i)+'*'+core.replace(/\*/g,'')+'*'+t.slice(i+core.length)}).join('\n');
      insert(ta,out,a,b);ta.setSelectionRange(a,a+out.length);
    }
  }else{
    const ls=v.lastIndexOf('\n',a-1)+1,le=(i=>i<0?v.length:i)(v.indexOf('\n',b>a&&v[b-1]==='\n'?b-1:b));
    const lines=v.slice(ls,le).split('\n'),mark={bullet:'- ',number:'1. ',indent:'> ',indent2:'>> '}[kind];
    const is=l=>kind==='number'?/^\d+\.\s*/.test(l):kind==='bullet'?/^[-–—•◦▪‣▸►]\s*/.test(l)&&!/^>/.test(l):kind==='indent'?/^>\s+/.test(l):/^>>\s+/.test(l);
    const filled=lines.filter(l=>l.trim()),off=filled.length&&filled.every(is); // ya tenían esa marca: se quita
    let n=0;const out=lines.map(l=>{if(!l.trim())return l;const t=l.replace(PREFIX_RE,'');return off?t:(kind==='number'?`${++n}. `:mark)+t}).join('\n');
    insert(ta,out,ls,le);ta.setSelectionRange(ls,ls+out.length);
  }
  fire(ta);
}
document.querySelectorAll('[data-md]').forEach(b=>{
  b.addEventListener('mousedown',e=>e.preventDefault()); // no robar la selección del cuerpo
  b.addEventListener('click',()=>mdApply(b.dataset.md));
});

/* ===== Condolencias: la jerarquía de la selección se refleja en el inspector ===== */
document.querySelectorAll('[data-style]').forEach(b=>b.addEventListener('mousedown',e=>e.preventDefault()));
document.addEventListener('selectionchange',()=>{
  const s=getSelection(),ed=byId('editor');if(!s.rangeCount||!ed.contains(s.anchorNode))return;
  let el=s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement,st='regular';
  for(;el&&el!==ed;el=el.parentElement)if(el.classList&&['black','bold','regular'].some(c=>el.classList.contains(c)&&(st=c)))break;
  document.querySelectorAll('.styleRow').forEach(r=>r.classList.toggle('on',r.dataset.style===st));
  byId('conSelHead').textContent=s.isCollapsed?'Texto en el cursor':'Texto seleccionado';
});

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
  condolencias:{el:()=>byId('editor'),get:e=>e.innerText,put:(e,t)=>{e.innerHTML=`<div data-block="1"><span class="regular">${esc(t)}</span></div>`;fire(e)}}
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
