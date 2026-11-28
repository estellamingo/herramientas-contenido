/* Daedalus 15 · Comunicados: exportador. Copia de js/exporters/exporter.js 14.5.0 (f8b22dd).
   Cambios: la adaptación 4:5, el PNG, el ZIP y compartir vienen de js/export/social.js (antes duplicados);
   el texto se mide en una posición fija y sin escala (ver drawDomText); el botón conserva su icono.
   El dibujo del documento no cambia. */
const DaedalusExporter=(()=>{

function setStatus(text,isError=false){
  const el=document.getElementById("startupStatus");
  if(!el)return;
  el.textContent=text;
  el.classList.toggle("error",isError);
  el.classList.toggle("ready",!isError);
}

async function svgElementToImage(svgElement){
  const clone=svgElement.cloneNode(true);
  clone.setAttribute("xmlns","http://www.w3.org/2000/svg");
  clone.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink");
  const source=new XMLSerializer().serializeToString(clone);
  const blob=new Blob([source],{type:"image/svg+xml;charset=utf-8"});
  const url=URL.createObjectURL(blob);

  try{
    return await new Promise((resolve,reject)=>{
      const image=new Image();
      image.onload=()=>resolve(image);
      image.onerror=()=>reject(new Error("No se pudo rasterizar la plantilla SVG."));
      image.src=url;
    });
  }finally{
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
}

function cssNumber(value,fallback=0){
  const parsed=parseFloat(value);
  return Number.isFinite(parsed)?parsed:fallback;
}

function drawBackgroundLayers(ctx,width,height){
  ctx.fillStyle="#ffffff";
  ctx.fillRect(0,0,width,height);

  const extension=document.getElementById("extensionLayer");
  if(extension){
    const style=getComputedStyle(extension);
    const top=cssNumber(style.top);
    const h=cssNumber(style.height);
    if(h>0){
      ctx.fillStyle=style.backgroundColor||"#ffffff";
      ctx.fillRect(0,top,width,h);
    }
  }
}

function drawContinuousSidebar(ctx){
  const bar=document.getElementById("barExtension");
  if(!bar || getComputedStyle(bar).display==="none")return;

  const style=getComputedStyle(bar);
  const x=cssNumber(style.left);
  const y=cssNumber(style.top);
  const w=cssNumber(style.width);
  const h=cssNumber(style.height);
  const radius=cssNumber(style.borderRadius);

  const gradient=ctx.createLinearGradient(0,y,0,y+h);
  gradient.addColorStop(0,"#0a0045");
  gradient.addColorStop(.20,"#2264cd");
  gradient.addColorStop(.50,"#5a80ff");
  gradient.addColorStop(.80,"#8fd1e7");
  gradient.addColorStop(1,"#8fd1e7");

  ctx.save();
  ctx.fillStyle=gradient;
  ctx.beginPath();
  if(ctx.roundRect){
    ctx.roundRect(x,y,w,h,radius);
  }else{
    ctx.rect(x,y,w,h);
  }
  ctx.fill();
  ctx.restore();
}

function textNodes(root){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{
    acceptNode(node){
      return node.nodeValue && node.nodeValue.trim()
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    }
  });
  const nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  return nodes;
}

function wordRanges(node){
  const text=node.nodeValue||"";
  const regex=/\S+/g;
  const ranges=[];
  let match;
  while((match=regex.exec(text))){
    const range=document.createRange();
    range.setStart(node,match.index);
    range.setEnd(node,match.index+match[0].length);
    ranges.push({range,text:match[0]});
  }
  return ranges;
}

// Las posiciones que da getClientRects llevan el redondeo de coma flotante de la posición absoluta en pantalla.
// Se mide siempre sin escala y en la posición que tenía el documento en 14.5.0 de escritorio (410, 72):
// la salida no depende del tamaño de la ventana ni de la escala de la vista y es idéntica a la de 14.5.0.
// Todo ocurre en el mismo turno síncrono, así que el navegador nunca pinta ese estado intermedio.
const MEASURE_AT={left:410,top:72};
function drawDomText(ctx,artboard){
  const shell=artboard.closest(".docShell"),savedStyle=shell?shell.getAttribute("style"):null;
  if(shell)Object.assign(shell.style,{position:"fixed",left:MEASURE_AT.left+"px",top:MEASURE_AT.top+"px",transform:"none",paddingTop:"0"});
  try{drawDomTextAt(ctx,artboard)}finally{if(shell)shell.setAttribute("style",savedStyle||"")}
}

function drawDomTextAt(ctx,artboard){
  const artRect=artboard.getBoundingClientRect();
  const layer=document.getElementById("textLayer");
  if(!layer)return;

  // En móvil el artboard se muestra escalado con CSS. getClientRects() devuelve
  // coordenadas visuales escaladas; normalizamos de vuelta al sistema 1080 px.
  const naturalWidth=artboard.offsetWidth||1080;
  const naturalHeight=artboard.offsetHeight||cssNumber(getComputedStyle(artboard).height,artboard.scrollHeight);
  const scaleX=(artRect.width/naturalWidth)||1;
  const scaleY=(artRect.height/naturalHeight)||scaleX||1;

  ctx.save();
  ctx.textBaseline="alphabetic";

  for(const node of textNodes(layer)){
    const parent=node.parentElement;
    if(!parent)continue;
    const style=getComputedStyle(parent);
    if(style.display==="none" || style.visibility==="hidden" || parseFloat(style.opacity)===0)continue;

    const fontSize=cssNumber(style.fontSize,16);
    const lineHeight=cssNumber(style.lineHeight,fontSize*1.2);
    const family=style.fontFamily||"Arial";
    const weight=style.fontWeight||"400";
    const fontStyle=style.fontStyle||"normal";
    ctx.font=`${fontStyle} ${weight} ${fontSize}px ${family}`;
    ctx.fillStyle=style.color||"#222";
    ctx.globalAlpha=cssNumber(style.opacity,1);

    for(const item of wordRanges(node)){
      const rects=[...item.range.getClientRects()];
      for(const rect of rects){
        if(rect.width<=0 || rect.height<=0)continue;
        const x=(rect.left-artRect.left)/scaleX;
        const top=(rect.top-artRect.top)/scaleY;
        const baseline=top+(lineHeight-fontSize)/2+fontSize*.82;
        ctx.fillText(item.text,x,baseline);
      }
    }
  }

  ctx.restore();
}

async function renderOriginalCanvas(template){
  await document.fonts.ready;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));

  const artboard=document.getElementById("artboard");
  const templateSvg=document.querySelector("#templateLayer svg");
  if(!artboard || !templateSvg)throw new Error("No se encontró la composición del comunicado.");

  const width=Math.round(template.width||1080);
  const height=Math.ceil(cssNumber(getComputedStyle(artboard).height,artboard.scrollHeight));

  const canvas=document.createElement("canvas");
  canvas.width=width;
  canvas.height=height;
  const ctx=canvas.getContext("2d");

  drawBackgroundLayers(ctx,width,height);

  const templateImage=await svgElementToImage(templateSvg);
  const svgHeight=cssNumber(
    templateSvg.getAttribute("height"),
    templateSvg.viewBox?.baseVal?.height||357.52
  );

  ctx.drawImage(templateImage,0,0,width,svgHeight);

  // Redibuja la barra completa sobre la barra incluida en el SVG.
  // Así se evita la unión visible entre el tramo fijo y la extensión dinámica.
  drawContinuousSidebar(ctx);

  drawDomText(ctx,artboard);

  return canvas;
}

async function exportPNG(template,button){
  const oldHTML=button?.innerHTML||"Exportar PNG";
  if(button){
    button.disabled=true;
    button.textContent="Generando…";
  }
  setStatus("Generando comunicado…");

  try{
    const result=await DaedalusSocial.buildFiles(await renderOriginalCanvas(template),"comunicado");
    setStatus(DaedalusSocial.sizeMessage(result));
    const message=await DaedalusSocial.shareOrDownload(result.files,{
      single:"Se descargó el comunicado original.",zipPrefix:"comunicado",
      shareBoth:"Comunicado original y adaptación 4:5",shareOne:"Comunicado"
    });
    setStatus(message);
  }catch(error){
    console.error("Error al exportar comunicado:",error);
    setStatus(`No se pudo generar la imagen: ${error.message||error}`,true);
    alert(`No se pudo generar la imagen.
${error.message||error}`);
  }finally{
    if(button){
      button.disabled=false;
      button.innerHTML=oldHTML;
    }
  }
}

return{exportPNG};
})();
