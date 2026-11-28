// Banco de pruebas de Comunicados y Condolencias. Todos los textos son ficticios: no usar contenido institucional real.
// Captura las imágenes reales del exportador interceptando JSZip y la descarga; no modifica el código del producto.
window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),16);
window.alert=m=>console.warn('alert:',m);
let captured=[];
window.JSZip=class{file(n,b){captured.push(b)}generateAsync(){return Promise.resolve(new Blob())}};
const _url=URL.createObjectURL;
URL.createObjectURL=o=>{if(o instanceof File&&o.type==='image/png')captured.push(o);return _url(o)};
HTMLAnchorElement.prototype.click=function(){};

window.DOC_CASES={
 comunicados:[
  {id:'com1_corto',body:'Se comunica a todo el personal que el sistema de prueba estará en mantenimiento el *sábado 5 de diciembre*.',signature:'Dirección de Prueba',date:'1 de diciembre de 2026'},
  {id:'com2_marcas',body:'Estimados compañeros, informamos que *la persona ficticia A* hará uso de sus vacaciones desde el *1 hasta el 15 de diciembre de 2026.*\n\nDurante este periodo deberán considerar:\n\n- Solicitar los recursos de prueba con anticipación.\n- Remitir la solicitud al correo de ejemplo.\n• Copiar a la Dirección de Prueba.\n\n1. Primer paso numerado.\n2. Segundo paso con *negrita* en medio.\n\n> Este párrafo tiene una sangría simple para notas o aclaraciones.\n\n>> Este párrafo tiene doble sangría.\n\nAgradecemos su atención y colaboración.',signature:'Dirección Administrativa de Prueba',date:'24 de junio de 2026'},
  {id:'com3_largo',body:Array.from({length:9},(_,i)=>`Párrafo ficticio ${i+1}. El texto de prueba describe un procedimiento interno inventado para comprobar que el alto del comunicado crece con el contenido, que la barra lateral se alarga y que la justificación se mantiene estable en todas las líneas del documento.`).join('\n\n'),signature:'Coordinación de Prueba',date:'30 de noviembre de 2026'},
  {id:'com4_listas',body:'*Aviso de prueba:* se recuerdan las siguientes normas ficticias.\n\n1. Registrar la asistencia de prueba.\n2. Mantener el orden del espacio de ejemplo.\n3. Informar cualquier novedad a la coordinación ficticia, indicando fecha, hora y lugar de lo ocurrido.\n\n- Viñeta con *texto en negrita* y texto regular que ocupa más de una línea para comprobar la sangría colgante del marcador.\n\n> Nota con sangría simple.',signature:'Unidad de Prueba',date:'2 de enero de 2027'}
 ],
 condolencias:[
  {id:'con1_corto',date:'1 de diciembre de 2026',html:'<div data-block="1"><span class="regular">La institución de prueba expresa sus condolencias a la familia de:</span></div><div data-block="1"><span class="black">Persona Ficticia Uno</span></div>'},
  {id:'con2_mixto',date:'23 de abril de 2026',html:'<div data-block="1"><span class="regular">La institución de prueba expresa sus más sinceras condolencias y sentimientos de pesar a la señora </span><span class="bold">Nombre Ficticio Dos</span><span class="regular">, y al señor </span><span class="bold">Nombre Ficticio Tres</span><span class="regular">, así como a sus familiares, amigos y allegados, ante la irreparable pérdida de:</span></div><div data-block="1"><span class="black">Persona Ficticia Cuatro</span></div><div data-block="1"><span class="regular">Que la fuerza y la resignación los acompañen en estos duros momentos.</span></div>'},
  {id:'con3_saltos',date:'15 de mayo de 2026',html:'<div data-block="1"><span class="regular">Primera línea del bloque<br>segunda línea tras un salto simple</span></div><div data-block="1"><span class="black">Nombre Ficticio Largo Que Ocupa Más De Una Línea En Black</span></div><div data-block="1"><span class="bold">Texto en bold</span><span class="regular"> seguido de regular.</span></div>'},
  {id:'con4_largo',date:'30 de noviembre de 2026',html:Array.from({length:12},(_,i)=>`<div data-block="1"><span class="regular">Bloque ficticio ${i+1} con texto suficiente para ocupar varias líneas centradas y comprobar que el documento crece hasta superar el alto de la adaptación social, momento en el que </span><span class="bold">no se genera</span><span class="regular"> la versión 4:5.</span></div>`).join('')}
 ]
};

const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fire=el=>el.dispatchEvent(new Event('input',{bubbles:true}));
async function capture(btn){
  captured=[];btn.click();await wait(50);
  for(let i=0;i<200&&btn.disabled;i++)await wait(50);
  return captured.slice(); // [original, 4:5 opcional]
}
window.applyDocCase=async function(product,tc){
  if(product==='comunicados'){
    const set=(id,v)=>{const e=document.getElementById(id);e.value=v;fire(e)};
    set('bodyInput',tc.body);set('signatureInput',tc.signature);set('dateInput',tc.date);
  }else{
    const ed=document.getElementById('editor'),d=document.getElementById('conDateInput')||document.getElementById('dateInput');
    d.value=tc.date;ed.innerHTML=tc.html;fire(ed);fire(d);
  }
  await wait(200);
};
window.exportDoc=product=>capture(document.getElementById(product==='comunicados'?'exportPngBtn':'exportBtn'));
