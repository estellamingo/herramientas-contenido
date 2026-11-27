// PROTOTIPO C (no forma parte de titulares.html): modelo de selección sobre el lienzo.
// Reutiliza el motor, el lector y la exportación tal cual; solo sustituye los gestos del lienzo.
(function(){
const stage=$('stage');
let sel=null,hover=null,touchUI=matchMedia('(pointer:coarse)').matches,acc=0;
const BLOCK=new Set(['title','sub','band']);
const k=()=>canvas.width/canvas.getBoundingClientRect().width; // px de pieza por px de pantalla
const inR=(p,r,pad=0)=>r&&p.x>=r.x-pad&&p.x<=r.x+r.w+pad&&p.y>=r.y-pad&&p.y<=r.y+r.h+pad;

function rects(fmt=current){
  const L=computeLayout(fmt),f=formats[fmt],c=compositions[fmt];
  const tH=L.T.lines.length*f.titleLeading,sY=L.top+tH+TITLE_SUB_GAP,sH=L.S.lines.length*SUB_LEADING;
  return{
    title:L.T.lines.length?{x:70,y:L.top,w:c.titleW,h:tH}:null,
    sub:L.S.lines.length?{x:70,y:sY,w:c.subW,h:sH}:null,
    band:{x:0,y:L.bandTop,w:f.w,h:L.bandBottom-L.bandTop},
    brand:brandActive()?caseLogoRect(fmt):null,
    photo:{x:0,y:0,w:f.w,h:f.h}
  };
}
function hit(p){const r=rects();if(inR(p,r.brand,16))return'brand';if(inR(p,r.title,6))return'title';if(inR(p,r.sub,6))return'sub';if(inR(p,r.band))return'band';return'photo'}
function cornerAt(p){
  if(sel!=='brand'||!brandActive())return null;
  const r=caseLogoRect(current),tol=(touchUI?26:14)*k(),pad=12;
  const cs=[[r.x-pad,r.y-pad,r.x+r.w,r.y+r.h],[r.x+r.w+pad,r.y-pad,r.x,r.y+r.h],[r.x-pad,r.y+r.h+pad,r.x+r.w,r.y],[r.x+r.w+pad,r.y+r.h+pad,r.x,r.y]];
  for(const[cx,cy,ax,ay]of cs)if(Math.abs(p.x-cx)<=tol&&Math.abs(p.y-cy)<=tol)return{ax,ay,cursor:(cx<ax)===(cy<ay)?'nwse-resize':'nesw-resize'};
  return null;
}
function setSel(s){
  if(s==='brand'&&!brandActive())s=null;
  sel=s;setBrandSelected(s==='brand');render();
  document.dispatchEvent(new CustomEvent('protosel',{detail:sel}));
}
window.protoSel=()=>sel;window.protoSetSel=setSel;window.protoRects=rects;
window.protoScreenRect=name=>{const r=rects()[name];if(!r)return null;const c=canvas.getBoundingClientRect(),q=1/k();const o={left:c.left+r.x*q,top:c.top+r.y*q,width:r.w*q,height:r.h*q};o.right=o.left+o.width;o.bottom=o.top+o.height;return o};

// Indicadores de selección: solo en la vista previa, nunca en el PNG.
const baseRender=render;
render=function(){
  baseRender();
  if(exporting||LEGACY_ENGINE)return;
  const r=rects(),u=k();
  ctx.save();
  if(hover&&BLOCK.has(hover)&&!BLOCK.has(sel)){ctx.setLineDash([8*u,6*u]);ctx.lineWidth=1.5*u;ctx.strokeStyle='rgba(255,255,255,.5)';ctx.strokeRect(r.band.x+u,r.band.y,r.band.w-2*u,r.band.h);ctx.setLineDash([])}
  if(hover&&hover!==sel&&hover!=='photo'&&hover!=='band'&&r[hover]){const h=r[hover],m=hover==='band'?0:10;ctx.lineWidth=1.5*u;ctx.strokeStyle='rgba(255,255,255,.45)';ctx.strokeRect(h.x-m,h.y-m/2,h.w+2*m,h.h+m)}
  if(BLOCK.has(sel)&&sel!=='band'){ctx.setLineDash([8*u,6*u]);ctx.lineWidth=1.5*u;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.strokeRect(r.band.x+u,r.band.y,r.band.w-2*u,r.band.h);ctx.setLineDash([])}
  if(sel&&sel!=='photo'&&sel!=='brand'&&r[sel]){const s0=r[sel],m=sel==='band'?0:10,s={x:s0.x-m,y:s0.y-m/2,w:s0.w+2*m,h:s0.h+m};ctx.lineWidth=2*u;ctx.strokeStyle='#fff';ctx.strokeRect(s.x,s.y,s.w,s.h);
    if(sel==='band'){ctx.fillStyle='#fff';for(const y of[s.y,s.y+s.h]){ctx.fillRect(f2(s.w/2)-14*u,y-3*u,28*u,6*u)}}}
  if(sel==='brand'&&r.brand){const b=r.brand,pad=12,hs=(touchUI?18:12)*u;ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1.5*u;
    for(const[x,y]of[[b.x-pad,b.y-pad],[b.x+b.w+pad,b.y-pad],[b.x-pad,b.y+b.h+pad],[b.x+b.w+pad,b.y+b.h+pad]]){ctx.fillRect(x-hs/2,y-hs/2,hs,hs);ctx.strokeRect(x-hs/2,y-hs/2,hs,hs)}}
  ctx.restore();
  document.dispatchEvent(new Event('protorender'));
};
const f2=v=>v;

// Gestos: sustituyen a los del lienzo (fase de captura en el contenedor).
const pts=new Map();let mode=null,anchor=null,start=null,armed=false,pendingSel=null;
const stop=e=>{if(e.target===canvas)e.stopPropagation()};
stage.addEventListener('pointerdown',e=>{
  if(e.target!==canvas)return;e.stopPropagation();
  if(e.pointerType==='mouse'&&e.button!==0)return;
  const p=canvasPoint(e);
  if(!pts.size){
    const c=cornerAt(p);
    if(c){mode='resize';anchor={x:c.ax,y:c.ay}}
    else{const h=hit(p);pendingSel=null;if(sel==='photo'&&h!=='brand'){mode='photo';if(h!=='photo')pendingSel=h}else{mode=h;if(mode!==sel)setSel(mode)}}
    start={x:e.clientX,y:e.clientY};armed=mode==='resize';acc=compositions[current].offsetY;
  }
  e.preventDefault();try{canvas.setPointerCapture(e.pointerId)}catch(err){}
  pts.set(e.pointerId,p);canvas.classList.add('dragging');
},true);
stage.addEventListener('pointermove',e=>{
  if(e.target!==canvas&&!pts.has(e.pointerId))return;e.stopPropagation();
  const p=canvasPoint(e);
  if(!pts.has(e.pointerId)){
    if(e.pointerType!=='mouse')return;
    const c=cornerAt(p),h=hit(p);
    canvas.style.cursor=c?c.cursor:h==='brand'?'move':sel==='photo'?'grab':BLOCK.has(h)?'ns-resize':'grab';
    if(h!==hover){hover=h;scheduleRender()}
    return;
  }
  e.preventDefault();
  if(!armed){if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<4){pts.set(e.pointerId,p);return}armed=true} // umbral: un clic no mueve nada
  const before=new Map(pts);pts.set(e.pointerId,p);
  if(pts.size===1){
    const q=before.get(e.pointerId),dx=p.x-q.x,dy=p.y-q.y;
    if(mode==='resize'){
      const g1=brandGeom(current,1),r=caseLogoRect(current),asp=r.h/r.w;
      const w=Math.max(Math.abs(p.x-anchor.x),Math.abs(p.y-anchor.y)/asp);
      const s=clamp(w/g1.w,BRAND_SCALE_MIN,BRAND_SCALE_MAX),g=brandGeom(current,s);
      setBrandPos(current,s,p.x>=anchor.x?anchor.x:anchor.x-g.w,p.y>=anchor.y?anchor.y:anchor.y-g.h); // la esquina opuesta queda fija
    }else if(mode==='brand')panBrand(dx,dy);
    else if(BLOCK.has(mode)){acc=clamp(acc+dy,-OFFSET_MAX,OFFSET_MAX);compositions[current].offsetY=Math.round(acc/2)*2;syncCompControls()} // pasos de 2, como el control
    else if(imageReady)panCrop(dx,dy);
  }else{
    const[a,b]=[...pts.keys()].slice(0,2),pa=before.get(a),pb=before.get(b),na=pts.get(a),nb=pts.get(b);
    const d0=Math.hypot(pa.x-pb.x,pa.y-pb.y),d1=Math.hypot(na.x-nb.x,na.y-nb.y);
    const m0={x:(pa.x+pb.x)/2,y:(pa.y+pb.y)/2},m1={x:(na.x+nb.x)/2,y:(na.y+nb.y)/2};
    if(mode==='brand'||mode==='resize'){if(d0>0)zoomBrandAt(m0.x,m0.y,d1/d0);panBrand(m1.x-m0.x,m1.y-m0.y)}
    else if(imageReady){if(d0>0)zoomCropAt(m0.x,m0.y,d1/d0);panCrop(m1.x-m0.x,m1.y-m0.y)}
  }
  scheduleRender();
},true);
const end=e=>{if(!pts.has(e.pointerId))return;e.stopPropagation();pts.delete(e.pointerId);if(!pts.size){if(pendingSel&&!armed)setSel(pendingSel);pendingSel=null;mode=null;canvas.classList.remove('dragging');updateFormatAlerts();render();document.dispatchEvent(new CustomEvent('protosel',{detail:sel}))}};
stage.addEventListener('pointerup',end,true);stage.addEventListener('pointercancel',end,true);
canvas.addEventListener('pointerleave',()=>{if(hover){hover=null;scheduleRender()}});
stage.addEventListener('wheel',e=>{
  if(e.target!==canvas)return;e.stopPropagation();
  const p=canvasPoint(e),onBrand=brandActive()&&inR(p,caseLogoRect(current),16);
  if(!onBrand&&!imageReady)return;e.preventDefault();
  if(onBrand&&sel!=='brand')setSel('brand');
  const f=Math.exp(-e.deltaY*(e.deltaMode===1?40:1)*(e.ctrlKey?0.01:0.0015));
  (onBrand?zoomBrandAt:zoomCropAt)(p.x,p.y,f);scheduleRender();
},{capture:true,passive:false});
stage.addEventListener('dblclick',e=>{
  if(e.target!==canvas)return;e.stopPropagation();
  const h=hit(canvasPoint(e));
  if(h==='brand')caseTransforms[current]={s:1,x:0,y:0};
  else if(h==='photo')crops[current]={z:1,x:0,y:0};
  else compositions[current].offsetY=0;
  syncSliders();syncCompControls();render();
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sel&&!document.querySelector('.drawer.open,.libDrawer.open'))setSel(null)});
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>document.dispatchEvent(new CustomEvent('protosel',{detail:sel}))));
})();
