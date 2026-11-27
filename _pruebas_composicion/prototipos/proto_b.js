// PROTOTIPO B: lienzo principal, paneles que se abren y cierran, herramientas junto al elemento.
(function(){
const ws=$('app'),card=$('ctxCard'),stage=$('stage');
const NAMES={brand:'Marca del caso',title:'Titular',sub:'Secundario',band:'Banda',photo:'Fotografía'};
function openPane(p){
  if(ws.dataset.pane===p)p='';
  ws.dataset.pane=p;if(p!=='text')ws.classList.remove('wide');
  document.querySelectorAll('.rail button').forEach(b=>{b.classList.toggle('active',b.dataset.pane===p);b.setAttribute('aria-pressed',b.dataset.pane===p)});
  setTimeout(()=>{render();place()},280); // el lienzo se recoloca cuando cambia el ancho
}
window.protoOpenPane=openPane;
document.querySelectorAll('.rail button').forEach(b=>b.onclick=()=>openPane(b.dataset.pane));
document.querySelectorAll('.closePane').forEach(b=>b.onclick=()=>openPane(''));
$('expandText').onclick=()=>{const w=!ws.classList.contains('wide');ws.classList.toggle('wide',w);$('expandText').setAttribute('aria-pressed',w);
  $('expandText').querySelector('span').textContent=w?'Reducir':'Ampliar';$('expandText').querySelector('use').setAttribute('href',w?'#i-shrink':'#i-expand');setTimeout(()=>{render();place()},280)};
// Marca del caso: al elegir el modo aparece la biblioteca; al elegir una marca, el panel se cierra y la marca queda seleccionada en la pieza.
const baseSelect=selectLibraryBrand;
selectLibraryBrand=async item=>{await baseSelect(item);const t=setInterval(()=>{if(caseLogoReady){clearInterval(t);openPane('');setTimeout(()=>protoSetSel('brand'),300)}},40)};
document.querySelector('[data-act=changeBrand]').onclick=()=>{openPane('brand')};
document.querySelector('[data-act=resetBrand]').onclick=()=>{caseTransforms[current]={s:1,x:0,y:0};syncSliders();render()};
document.querySelector('[data-act=resetPhoto]').onclick=()=>{crops[current]={z:1,x:0,y:0};syncSliders();render()};
$('imageFile2').onchange=e=>{loadPhoto(e.target.files[0]);e.target.value=''};
$('ctxClose').onclick=()=>protoSetSel(null);
// Tarjeta contextual: fuera de la pieza si hay sitio; si no, sobre la zona libre de la pieza.
function place(){
  const s=protoSel();
  if(!s||document.querySelector('.dragging')&&s!=='brand'&&s!=='photo'){card.hidden=!s;if(!s)return}
  card.hidden=false;$('ctxTitle').textContent=NAMES[s];
  card.querySelectorAll('.ctxSec').forEach(x=>x.classList.toggle('show',x.dataset.for===s));
  card.classList.toggle('compact',s==='brand'||s==='photo');
  const sr=stage.getBoundingClientRect(),cr=canvas.getBoundingClientRect(),er=protoScreenRect(s)||cr,cw=card.offsetWidth,ch=card.offsetHeight,g=12;
  let left,top;
  if(s==='brand'){left=er.left-sr.left;top=er.bottom-sr.top+g+12}
  else if(sr.right-cr.right>=cw+2*g){left=cr.right-sr.left+g;top=er.top-sr.top}
  else if(cr.left-sr.left>=cw+2*g){left=cr.left-sr.left-cw-g;top=er.top-sr.top}
  else{left=cr.right-sr.left-cw-g;top=(er.top+er.height/2<cr.top+cr.height/2)?er.bottom-sr.top+g:er.top-sr.top-ch-g;
    if(s==='photo'||s==='band'&&top<0)top=cr.bottom-sr.top-ch-g}
  card.style.left=Math.max(g,Math.min(sr.width-cw-g,left))+'px';card.style.top=Math.max(g,Math.min(sr.height-ch-g,top))+'px';
}
function readouts(){$('brandSize').textContent=Math.round(caseTransforms[current].s*100)+' %';$('photoZoom').textContent=Math.round(crops[current].z*100)+' %';
  $('photoBtn').classList.toggle('hidden2',imageReady);$('railAlert').hidden=!document.querySelector('.tab.alert')}
document.addEventListener('protosel',()=>{readouts();place()});
document.addEventListener('protorender',()=>{readouts();if(!card.hidden)place()});
addEventListener('resize',()=>place());
$('drawer').addEventListener('transitionend',()=>{render();place()});
new ResizeObserver(()=>place()).observe(canvas);
ws.dataset.pane='';openPane('text');
})();
