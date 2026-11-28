// PROTOTIPO C: propiedades contextuales plegables, texto ampliable y biblioteca dentro de la columna de contenido.
(function(){
const app=$('app'),lib=$('libPanel');
const NAMES={brand:'Marca del caso',title:'Titular',sub:'Secundario',band:'Banda',photo:'Fotografía'};
const BLOCK=new Set(['title','sub','band']);
const mobile=()=>matchMedia('(max-width:899px)').matches;

// Inspector plegable. En escritorio reducido empieza plegado para dar espacio a la pieza.
function setInsp(open){app.classList.toggle('inspClosed',!open);setTimeout(()=>render(),220)}
$('inspClose').onclick=()=>setInsp(false);
$('inspStrip').onclick=()=>setInsp(true);
if(innerWidth<1280&&!mobile())app.classList.add('inspClosed');

// Texto ampliado: más ancho para leer; las propiedades se pliegan y vuelven al reducir.
let inspBefore=true;
function setWide(w){
  if(w){inspBefore=!app.classList.contains('inspClosed');app.classList.add('inspClosed')}else if(inspBefore)app.classList.remove('inspClosed');
  app.classList.toggle('textWide',w);
  const b=$('expandText');b.setAttribute('aria-pressed',w);b.querySelector('span').textContent=w?'Volver a la pieza':'Ampliar';
  b.querySelector('use').setAttribute('href',w?'#i-shrink':'#i-expand');setTimeout(()=>render(),220);
}
$('expandText').onclick=()=>setWide(!app.classList.contains('textWide'));
$('pasteBox').addEventListener('keydown',e=>{if(e.key==='Escape'&&app.classList.contains('textWide'))setWide(false)});

// Biblioteca: solo se abre cuando se pide elegir o cambiar la marca; se cierra al elegir.
let libReturn=null;
function openLib(v){
  lib.hidden=!v;
  if(v){libReturn=document.activeElement;if(mobile()&&app.dataset.panel!=='content')setPanel('content');setTimeout(()=>{if(!mobile())$('brandSearch').focus({preventScroll:true})},30)}
  else if(libReturn&&libReturn.focus)libReturn.focus({preventScroll:true});
}
$('openLib').onclick=()=>openLib(true);$('closeLib').onclick=()=>openLib(false);
document.querySelector('[data-act=openLib]').onclick=()=>openLib(true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!lib.hidden)openLib(false)});
document.querySelectorAll('.modeBtn').forEach(b=>b.addEventListener('click',()=>{$('brandRow').hidden=b.dataset.mode!=='case';if(b.dataset.mode!=='case')openLib(false);syncInspector()}));
const baseSelect=selectLibraryBrand;
selectLibraryBrand=async item=>{await baseSelect(item);openLib(false);$('brandPickName').textContent=item.nombre;$('openLib').title='Cambiar marca';
  const t=setInterval(()=>{if(caseLogoReady){clearInterval(t);$('brandPickImg').src=caseLogoImg.src;$('brandPickImg').hidden=false;$('layerBrandMeta').textContent=item.nombre;protoSetSel('brand')}},40)};

// Inspector contextual
function syncInspector(){
  const s=protoSel()||'none',inBlock=BLOCK.has(s);
  $('layerBrand').hidden=identificationMode!=='case';
  document.querySelectorAll('.layer').forEach(l=>{const on=l.dataset.sel===s;l.classList.toggle('active',on);l.setAttribute('aria-selected',on)});
  document.querySelector('.layerGroup').classList.toggle('active',inBlock);
  document.querySelectorAll('.insp').forEach(i=>i.classList.toggle('show',i.dataset.for===s||(i.dataset.for==='block'&&inBlock)));
  $('inspTitle').textContent=NAMES[s]||'Propiedades';
  $('stripLabel').textContent=NAMES[s]?'Propiedades · '+NAMES[s]:'Propiedades';
  $('inspStrip').classList.toggle('hasSel',!!NAMES[s]);
  const a=$('selAction');a.hidden=!NAMES[s]||!mobile();a.textContent='Ajustar '+({brand:'marca',title:'titular',sub:'secundario',band:'banda',photo:'fotografía'}[s]||'');
  readouts();
}
function overflow(){if(!imageReady)return{x:0,y:0};const f=formats[current],base=Math.max(f.w/img.width,f.h/img.height)*crops[current].z;return{x:img.width*base-f.w,y:img.height*base-f.h}}
function readouts(){
  const t=caseTransforms[current],c=crops[current],o=overflow();
  const set=(id,v,txt)=>{const r=$(id);if(document.activeElement!==r)r.value=v;$(id+'V').textContent=txt;r.style.setProperty('--p',(r.value-r.min)/(r.max-r.min)*100+'%')};
  set('brandScale',Math.round(t.s*100),Math.round(t.s*100)+' %');
  set('photoScale',Math.round(c.z*100),Math.round(c.z*100)+' %');
  set('photoX',Math.round(c.x*100),o.x>.5?Math.round(c.x*100):'—');set('photoY',Math.round(c.y*100),o.y>.5?Math.round(c.y*100):'—');
  $('photoX').disabled=!(o.x>.5);$('photoY').disabled=!(o.y>.5);$('photoScale').disabled=!imageReady;
}
document.querySelectorAll('.layer').forEach(l=>l.onclick=()=>protoSetSel(l.dataset.sel));
document.addEventListener('protosel',syncInspector);
document.addEventListener('protorender',readouts);
$('brandScale').addEventListener('input',e=>{const r=caseLogoRect(current);zoomBrandAt(r.x+r.w/2,r.y+r.h/2,(+e.target.value/100)/caseTransforms[current].s);syncSliders();render()});
$('photoScale').addEventListener('input',e=>{const f=formats[current];zoomCropAt(f.w/2,f.h/2,(+e.target.value/100)/crops[current].z);syncSliders();render()});
$('photoX').addEventListener('input',e=>{crops[current].x=+e.target.value/100;syncSliders();render()});
$('photoY').addEventListener('input',e=>{crops[current].y=+e.target.value/100;syncSliders();render()});
for(const[id,v]of[['brandScale',100],['photoScale',100],['photoX',0],['photoY',0]])$(id).addEventListener('dblclick',()=>{$(id).value=v;$(id).dispatchEvent(new Event('input'))});
document.querySelector('[data-act=resetBrand]').onclick=()=>{caseTransforms[current]={s:1,x:0,y:0};syncSliders();render()};
document.querySelector('[data-act=resetPhoto]').onclick=()=>{crops[current]={z:1,x:0,y:0};syncSliders();render()};
$('imageFile2').onchange=e=>{loadPhoto(e.target.files[0]);e.target.value=''};
// Móvil: desde la pieza, el elemento tocado lleva a sus ajustes
$('selAction').onclick=()=>setPanel('compose');
syncInspector();
})();
