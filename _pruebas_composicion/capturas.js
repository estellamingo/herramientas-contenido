// Rellena la app con contenido ficticio de los bancos de prueba para hacer capturas (nunca textos reales).
// Uso desde la consola de index.html: await daedalusCapturas('comunicados')
window.daedalusCapturas=async function(p){
  const load=src=>new Promise(r=>{const s=document.createElement('script');s.src=src+'?'+Date.now();s.onload=r;document.body.appendChild(s)});
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  if(p==='titulares'){
    if(!window.TEST_CASES)await load('_pruebas_composicion/harness.js');
    const tc=TEST_CASES[1];
    $('pasteBox').value=`${tc.place}\n*${tc.title}* ${tc.subtitle}\n*IG*\n${tc.bullet1}\n${tc.bullet2}`;
    $('pasteBox').dispatchEvent(new Event('input'));await wait(400);
  }else{
    const prev=window.JSZip;
    if(!window.DOC_CASES)await load('_pruebas_composicion/harness_docs.js');
    window.JSZip=prev; // las capturas no deben interceptar descargas reales
    DaedalusShell.setProduct(p);
    await applyDocCase(p,DOC_CASES[p][1]);
    document.querySelector('.dateToday').click(); // la fecha pasa por el control común, como en el uso real
  }
  await wait(400);
};
