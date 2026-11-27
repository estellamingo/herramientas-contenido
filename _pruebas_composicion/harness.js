// El panel oculto pausa requestAnimationFrame: en pruebas basta con ceder el turno.
window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),16);
// Banco de pruebas de Titulares. Todos los textos son ficticios: no usar contenido institucional real.
window.TEST_CASES = [
  {id:'c1_corto', mode:'geo', place:'Pichincha',
   title:'Prisión preventiva para 4 procesados:',
   subtitle:'por un delito de prueba en Quito',
   bullet1:'Fiscalía presentó los elementos de convicción.',
   bullet2:'Los procesados fueron aprehendidos en flagrancia.'},
  {id:'c2_medio', mode:'geo', place:'Pichincha',
   title:'5 procesados por un presunto delito de prueba:',
   subtitle:'entre ellos se encuentra alias ‘El Ficticio’, quien sería líder de ‘Los Ejemplares’',
   bullet1:'Según la teoría fiscal, entre enero de 2024 y enero de 2026, esta estructura de prueba habría operado, principalmente en Esmeraldas y Guayas.',
   bullet2:'Habrían sido contactados mediante redes sociales, ofrecimientos de pagos e intimidaciones.'},
  {id:'c3_whatsapp', mode:'geo', place:'Pichincha',
   title:'Prisión preventiva por un caso de prueba:',
   subtitle:'Fiscalía procesa a 4 personas en un caso ficticio',
   bullet1:'En la audiencia de calificación de flagrancia, Fiscalía presentó los elementos de convicción para sustentar su teoría del caso.',
   bullet2:'Los procesados fueron aprehendidos tras una denuncia ciudadana recibida por la Policía.'},
  {id:'c4_largo', mode:'geo', place:'Santo Domingo de los Tsáchilas',
   title:'Fiscalía procesa a 12 personas por presunta delincuencia organizada en un caso ficticio de prueba:',
   subtitle:'entre los procesados se encuentran dos exfuncionarios públicos, quienes habrían facilitado la operación mediante documentos de prueba',
   bullet1:'Según la teoría fiscal, la organización habría operado entre marzo de 2024 y octubre de 2026, con centros de acopio en Carchi, Sucumbíos e Imbabura, desde donde se distribuía el material hacia otras provincias.',
   bullet2:'En los allanamientos se incautaron 48 equipos, 3.500 documentos, dispositivos y archivos que serán analizados por peritos.'},
  {id:'c5_extremo', mode:'geo', place:'Guayas',
   title:'Tribunal sentencia a 23 años de prisión a los responsables de un caso ficticio de prueba con varios procesados, numerosos testigos y amplia documentación reunida en la ciudad de Guayaquil durante dos años:',
   subtitle:'la Fiscalía demostró con pericias balísticas, testimonios, videos de cámaras de seguridad y análisis de comunicaciones telefónicas la participación de cada uno de los procesados en los hechos investigados del caso',
   bullet1:'Durante la audiencia de juicio, que se extendió por cinco días, Fiscalía presentó más de sesenta elementos probatorios, entre ellos informes de criminalística, reconocimiento del lugar de los hechos y documentos.',
   bullet2:'Además, el tribunal dispuso el pago de una reparación integral a favor de las partes afectadas y la publicación de la sentencia en medios de comunicación.'},
  {id:'c6_caso', mode:'case', brand:'purga.png', place:'Pichincha',
   title:'5 procesados por un presunto delito de prueba:',
   subtitle:'entre ellos se encuentra alias ‘El Ficticio’, quien sería líder de ‘Los Ejemplares’',
   bullet1:'Según la teoría fiscal, esta estructura de prueba habría operado en Esmeraldas y Guayas.',
   bullet2:'Habrían sido contactados mediante redes sociales.'},
  {id:'c7_sin_secundario', mode:'geo', place:'Azuay',
   title:'Fiscalía formula cargos contra 3 personas por presunto peculado',
   subtitle:'',
   bullet1:'El perjuicio al Estado sería de USD 1,2 millones.',
   bullet2:''}
];

window.applyCase = async function(tc){
  for (const k of ['place','title','subtitle','bullet1','bullet2']) $(k).value = tc[k] ?? '';
  setIdentificationMode(tc.mode);
  if (tc.mode === 'case') {
    const item = brandCatalog.find(b => b.archivo === tc.brand);
    caseLogoReady = false;
    await selectLibraryBrand(item);
    for (let i = 0; i < 100 && !caseLogoReady; i++) await new Promise(r => setTimeout(r, 50));
  }
  if (typeof counts === 'function') counts();
};

window.shootAll = async function(dir, ids){
  const out = [];
  for (const tc of TEST_CASES.filter(t => !ids || ids.includes(t.id))) {
    await applyCase(tc);
    for (const fmt of ['square','story','portrait']) {
      const blob = await renderForExport(fmt);
      await fetch(`/__save?dir=${dir}&name=${tc.id}_${fmt}.png`, {method:'POST', body:blob});
      out.push(`${tc.id}_${fmt}`);
    }
  }
  return out.length + ' imágenes en ' + dir;
};

// ---- Pruebas del lector de WhatsApp ----
window.PARSE_TESTS=[
 {id:'P1 estructura habitual (sin líneas en blanco)',text:'Pichincha\n*Prisión preventiva por un caso de prueba:* Fiscalía procesa a 4 personas en un caso ficticio\n*IG*\nEn la audiencia de calificación de flagrancia, Fiscalía presentó los elementos de convicción para sustentar su teoría del caso.\nLos procesados fueron aprehendidos tras una denuncia ciudadana recibida por la Policía.',
  expect:{place:'Pichincha',title:'Prisión preventiva por un caso de prueba:',subtitle:'Fiscalía procesa a 4 personas en un caso ficticio',bullet1:'En la audiencia de calificación de flagrancia, Fiscalía presentó los elementos de convicción para sustentar su teoría del caso.',bullet2:'Los procesados fueron aprehendidos tras una denuncia ciudadana recibida por la Policía.'}},
 {id:'P2 bullets separados por línea en blanco',text:'Pichincha\n*5 procesados por un presunto delito de prueba:* entre ellos se encuentra alias ‘El Ficticio’, quien sería líder de ‘Los Ejemplares’\n\n*IG*\nPárrafo uno.\n\nPárrafo dos.',
  expect:{place:'Pichincha',title:'5 procesados por un presunto delito de prueba:',subtitle:'entre ellos se encuentra alias ‘El Ficticio’, quien sería líder de ‘Los Ejemplares’',bullet1:'Párrafo uno.',bullet2:'Párrafo dos.'}},
 {id:'P3 solo el mensaje del titular',text:'Guayas\n*Titular de prueba:* secundario de prueba',expect:{place:'Guayas',title:'Titular de prueba:',subtitle:'secundario de prueba'}},
 {id:'P4 solo el mensaje IG',text:'*IG*\nUno.\n\nDos.',expect:{bullet1:'Uno.',bullet2:'Dos.'}},
 {id:'P5 copiado con cabeceras de WhatsApp',text:'[1:51 p. m., 24/11/2026] Redacción Prueba: Pichincha\n*Titular:* secundario\n[1:51 p. m., 24/11/2026] Redacción Prueba: *IG*\nUno.\n\nDos.',expect:{place:'Pichincha',title:'Titular:',subtitle:'secundario',bullet1:'Uno.',bullet2:'Dos.'}},
 {id:'P6 dos puntos fuera de la negrita',text:'Guayas\n*Sentencia de 10 años*: para dos procesados',expect:{place:'Guayas',title:'Sentencia de 10 años:',subtitle:'para dos procesados'}},
 {id:'P7 secundario en la línea siguiente',text:'Azuay\n*Titular:*\nsecundario aparte',expect:{place:'Azuay',title:'Titular:',subtitle:'secundario aparte'}},
 {id:'P8 provincia no reconocida (aviso, no se usa)',text:'Nacional\n*Titular:* sec',expect:{title:'Titular:',subtitle:'sec'},warn:true},
 {id:'P9 sin negrita ni dos puntos (aviso, rellena provincia y titular)',text:'Pichincha\nPrisión preventiva para 4 procesados',expect:{place:'Pichincha',title:'Prisión preventiva para 4 procesados'},warn:true},
 {id:'P17 texto plano (sin asteriscos)',text:'Azuay\n13 años de prisión en un caso de prueba: el procesado actuó en una vivienda de Cuenca\nIG\nLos hechos ficticios ocurrieron en un domicilio de Cuenca durante varios meses de 2025, según el expediente de prueba.\nFiscalía demostró con elementos de prueba la participación del procesado en los hechos investigados.',expect:{place:'Azuay',title:'13 años de prisión en un caso de prueba:',subtitle:'el procesado actuó en una vivienda de Cuenca',bullet1:'Los hechos ficticios ocurrieron en un domicilio de Cuenca durante varios meses de 2025, según el expediente de prueba.',bullet2:'Fiscalía demostró con elementos de prueba la participación del procesado en los hechos investigados.'}},
 {id:'P18 dos puntos de una hora no separan',text:'Guayas\nAudiencia a las 10:30 en Guayaquil: Fiscalía formula cargos',expect:{place:'Guayas',title:'Audiencia a las 10:30 en Guayaquil:',subtitle:'Fiscalía formula cargos'}},
 {id:'P19 sin provincia: rellena el resto',text:'Fiscalía procesa a 3 personas: por peculado',expect:{title:'Fiscalía procesa a 3 personas:',subtitle:'por peculado'}},
 {id:'P20 IG primero y titular plano después',text:'IG\nUno.\nDos.\nAzuay\nTitular plano: secundario plano',expect:{place:'Azuay',title:'Titular plano:',subtitle:'secundario plano',bullet1:'Uno.',bullet2:'Dos.'}},
 {id:'P10 tres párrafos tras IG (aviso)',text:'*IG*\nA.\nB.\nC.',expect:{bullet1:'A.',bullet2:'B.'},warn:true},
 {id:'P11 un solo párrafo tras IG (aviso)',text:'*IG*\nSolo uno.',expect:{bullet1:'Solo uno.',bullet2:''},warn:true},
 {id:'P12 provincia en negrita',text:'*Pichincha*\n*Titular:* sec',expect:{place:'Pichincha',title:'Titular:',subtitle:'sec'}},
 {id:'P13 provincia en la misma línea',text:'Pichincha *Titular:* sec',expect:{place:'Pichincha',title:'Titular:',subtitle:'sec'}},
 {id:'P14 cabecera de exportación Android',text:'24/11/26, 13:51 - Redacción Prueba: Manabí\n*Titular:* sec',expect:{place:'Manabí',title:'Titular:',subtitle:'sec'}},
 {id:'P15 IG sin asteriscos y con dos puntos',text:'IG:\nUno.\nDos.',expect:{bullet1:'Uno.',bullet2:'Dos.'}},
 {id:'P16 caracteres invisibles y NBSP',text:'‎Pichincha \n*Titular:* secundario',expect:{place:'Pichincha',title:'Titular:',subtitle:'secundario'}}
];
window.runParseTests=function(){
 return PARSE_TESTS.map(t=>{
  const r=parseRedactor(t.text);
  const okFields=JSON.stringify(r.fields)===JSON.stringify(Object.fromEntries(Object.keys(t.expect).filter(k=>k in r.fields||true).map(k=>[k,t.expect[k]])))
   && Object.keys(r.fields).length===Object.keys(t.expect).length && Object.keys(t.expect).every(k=>r.fields[k]===t.expect[k]);
  const hasWarn=r.warnings.some(w=>w.level==='warn'),hasErr=r.warnings.some(w=>w.level==='error');
  const ok=Object.keys(t.expect).every(k=>r.fields[k]===t.expect[k])&&Object.keys(r.fields).length===Object.keys(t.expect).length&&(!t.warn||hasWarn)&&(!t.error||hasErr)&&(t.error||!hasErr);
  return (ok?'OK   ':'FALLA')+' '+t.id+(ok?'':' → '+JSON.stringify(r));
 });
};
