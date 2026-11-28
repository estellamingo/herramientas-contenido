/* Daedalus 15 · Exportación común de los documentos (Comunicados y Condolencias).
   Reúne el código que estaba duplicado casi literal en js/exporters/exporter.js y js/condolencias.js (14.5.0):
   adaptación 4:5 sobre el azul institucional, PNG, ZIP en escritorio y compartir en móvil. Mismo comportamiento. */
const DaedalusSocial=(()=>{
const SOCIAL_HEIGHT=1350;
const SOCIAL_BLUE="#1E3781";

function isMobile(){
  return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent||"") ||
    (Number(navigator.maxTouchPoints||0)>1 && window.innerWidth<=1100);
}

function downloadBlob(blob,filename){
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;
  link.download=filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2500);
}

function canvasToBlob(canvas){
  return new Promise((resolve,reject)=>{
    canvas.toBlob(
      blob=>blob?resolve(blob):reject(new Error("No se pudo crear el archivo PNG.")),
      "image/png"
    );
  });
}

// Original centrado sobre azul en 1080 × 1350; solo si el original mide menos de 1350 px.
function createSocialCanvas(originalCanvas){
  if(originalCanvas.height>=SOCIAL_HEIGHT)return null;

  const social=document.createElement("canvas");
  social.width=1080;
  social.height=SOCIAL_HEIGHT;
  const ctx=social.getContext("2d");

  ctx.fillStyle=SOCIAL_BLUE;
  ctx.fillRect(0,0,social.width,social.height);

  const y=Math.round((SOCIAL_HEIGHT-originalCanvas.height)/2);
  ctx.drawImage(originalCanvas,0,y);

  return social;
}

// Original y 4:5 como File, con los nombres de 14.5.0: <prefijo>_original_<fecha>.png y <prefijo>_4x5_<fecha>.png
async function buildFiles(originalCanvas,prefix){
  const date=new Date().toISOString().slice(0,10);
  const files=[new File([await canvasToBlob(originalCanvas)],`${prefix}_original_${date}.png`,{type:"image/png"})];
  const socialCanvas=createSocialCanvas(originalCanvas);
  if(socialCanvas)files.push(new File([await canvasToBlob(socialCanvas)],`${prefix}_4x5_${date}.png`,{type:"image/png"}));
  return {files,originalHeight:originalCanvas.height,hasSocial:Boolean(socialCanvas)};
}

// Mensaje de estado previo a la descarga (idéntico en ambos productos)
function sizeMessage(result){
  if(result.hasSocial)return `Generando original (${result.originalHeight}px) y adaptación 4:5…`;
  if(result.originalHeight===SOCIAL_HEIGHT)return "El original ya mide 1080 × 1350. No necesita adaptación.";
  return `El original mide ${result.originalHeight}px de alto. Se exportará sin adaptación 4:5.`;
}

// text: {single, zipPrefix, shareBoth, shareOne}
async function downloadDesktop(files,text){
  if(files.length===1){
    downloadBlob(files[0],files[0].name);
    return text.single;
  }

  if(typeof JSZip==="undefined"){
    for(const file of files){
      downloadBlob(file,file.name);
      await new Promise(resolve=>setTimeout(resolve,350));
    }
    return "Se descargaron las dos imágenes por separado.";
  }

  const zip=new JSZip();
  for(const file of files)zip.file(file.name,file);
  const blob=await zip.generateAsync({type:"blob"});
  downloadBlob(blob,`${text.zipPrefix}_original_y_4x5_${new Date().toISOString().slice(0,10)}.zip`);
  return "Se descargó un ZIP con el original y la adaptación 4:5.";
}

async function shareOrDownload(files,text){
  const canShare=isMobile() &&
    typeof navigator.share==="function" &&
    typeof navigator.canShare==="function" &&
    navigator.canShare({files});

  if(canShare){
    await navigator.share({
      files,
      title:files.length===2?text.shareBoth:text.shareOne
    });
    return files.length===2
      ?"Las dos imágenes están listas para guardar o compartir."
      :"La imagen está lista para guardar o compartir.";
  }

  return downloadDesktop(files,text);
}

return{SOCIAL_HEIGHT,isMobile,downloadBlob,canvasToBlob,createSocialCanvas,buildFiles,sizeMessage,shareOrDownload};
})();
