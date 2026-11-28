// PROTOTIPO A: propiedades contextuales a la derecha y biblioteca desplegable.
(function(){
const NAMES={brand:'Marca del caso',title:'Titular',sub:'Secundario',band:'Banda',photo:'Fotografía'};
const lib=$('libDrawer');
function openLib(v){lib.classList.toggle('open',v);if(v)setTimeout(()=>$('brandSearch').focus({preventScroll:true}),60)}
$('openLib').onclick=()=>openLib(true);$('closeLib').onclick=()=>openLib(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lib.classList.contains('open'))openLib(false)});
document.addEventListener('pointerdown',e=>{if(lib.classList.contains('open')&&!lib.contains(e.target)&&!e.target.closest('#openLib,[data-act=openLib]'))openLib(false)});
// Marca del caso: al elegir el modo, se abre la biblioteca; al elegir una marca, se cierra y queda seleccionada.
document.querySelectorAll('.modeBtn').forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.mode==='case';$('brandRow').hidden=!c;if(c&&!caseLogoReady)openLib(true);if(!c)openLib(false);syncLayers()}));
const baseSelect=selectLibraryBrand;
selectLibraryBrand=async item=>{await baseSelect(item);openLib(false);$('brandPickName').textContent=item.nombre;
  const t=setInterval(()=>{if(caseLogoReady){clearInterval(t);$('brandPickImg').src=caseLogoImg.src;$('brandPickImg').hidden=false;protoSetSel('brand')}},40)};
function syncLayers(){
  const s=protoSel()||'none';
  $('layerBrand').hidden=identificationMode!=='case';
  document.querySelectorAll('.layer').forEach(l=>{l.classList.toggle('active',l.dataset.sel===s);l.setAttribute('aria-selected',l.dataset.sel===s)});
  document.querySelectorAll('.insp').forEach(i=>i.classList.toggle('show',i.dataset.for===s));
  $('inspTitle').textContent=NAMES[s]||'Pieza';
}
function readouts(){$('brandSize').textContent=Math.round(caseTransforms[current].s*100)+' %';$('photoZoom').textContent=Math.round(crops[current].z*100)+' %'}
document.querySelectorAll('.layer').forEach(l=>l.onclick=()=>protoSetSel(l.dataset.sel));
document.addEventListener('protosel',()=>{syncLayers();readouts()});
document.addEventListener('protorender',readouts);
document.querySelector('[data-act=openLib]').onclick=()=>openLib(true);
document.querySelector('[data-act=resetBrand]').onclick=()=>{caseTransforms[current]={s:1,x:0,y:0};syncSliders();render()};
document.querySelector('[data-act=resetPhoto]').onclick=()=>{crops[current]={z:1,x:0,y:0};syncSliders();render()};
$('imageFile2').onchange=e=>{loadPhoto(e.target.files[0]);e.target.value=''};
syncLayers();
})();
