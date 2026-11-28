// Pruebas de interfaz de la app unificada (index.html): fecha común, barras de formato, selección, historial y distribución.
// Textos ficticios. Se inyecta en index.html desde pruebas.html; runUiTests() devuelve líneas «OK …» / «FALLA …».
window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),16);
window.runUiTests=async function(){
  const out=[],wait=ms=>new Promise(r=>setTimeout(r,ms)),$q=s=>document.querySelector(s),$a=s=>[...document.querySelectorAll(s)];
  const t=(name,ok,info='')=>out.push((ok?'OK   ':'FALLA')+' '+name+(ok?'':' → '+info));
  const F=DaedalusFecha,fire=el=>el.dispatchEvent(new Event('input',{bubbles:true}));

  /* --- Fecha: funciones puras (sin UTC) --- */
  t('F1 formato institucional',F.format({y:2026,m:11,d:28})==='28 de noviembre de 2026'&&F.format({y:2027,m:1,d:5})==='5 de enero de 2027',F.format({y:2026,m:11,d:28}));
  const p=F.parseISO('2026-01-01');
  t('F2 «2026-01-01» es el 1 de enero en cualquier zona horaria',p&&p.y===2026&&p.m===1&&p.d===1,JSON.stringify(p));
  t('F3 fechas imposibles se rechazan',F.parseISO('2026-02-30')===null&&F.parseISO('2026-13-01')===null&&F.parseISO('')===null);
  t('F4 bisiesto',!!F.parseISO('2028-02-29')&&F.parseISO('2027-02-29')===null);
  t('F5 hoy usa el calendario local (00:30 del 1 de enero)',F.same(F.today(new Date(2026,0,1,0,30)),{y:2026,m:1,d:1}));
  t('F6 ida y vuelta ISO',F.toISO(F.parseISO('2031-07-09'))==='2031-07-09');

  /* --- Fecha: interfaz --- */
  await wait(300);
  const hoy=F.format(F.today()),fields=$a('.dateField');
  t('F7 al abrir, la fecha es la de hoy en los dos documentos',document.getElementById('dateInput').value===hoy&&document.getElementById('conDateInput').value===hoy,document.getElementById('dateInput').value);
  t('F8 «Hoy» oculto cuando ya es hoy',fields.every(f=>f.querySelector('.dateToday').hidden));
  const pick=fields[0].querySelector('.datePick');pick.value='2025-03-09';pick.dispatchEvent(new Event('change'));await wait(250);
  t('F9 fecha pasada desde el calendario',document.getElementById('dateText').textContent==='9 de marzo de 2025',document.getElementById('dateText').textContent);
  t('F10 la vista de Condolencias usa la misma fecha',document.getElementById('dateRender').textContent==='9 de marzo de 2025',document.getElementById('dateRender').textContent);
  DaedalusShell.setProduct('condolencias');await wait(100);DaedalusShell.setProduct('comunicados');await wait(100);
  t('F11 la fecha elegida se conserva al cambiar de producto',fields.every(f=>f.querySelector('.dateText').textContent==='9 de marzo de 2025')&&!fields[1].querySelector('.dateToday').hidden);
  const pick2=fields[1].querySelector('.datePick');pick2.value='2030-12-31';pick2.dispatchEvent(new Event('change'));await wait(250);
  t('F12 fecha futura',document.getElementById('dateText').textContent==='31 de diciembre de 2030');
  pick2.value='';pick2.dispatchEvent(new Event('change'));await wait(100);
  t('F13 vaciar el calendario no borra la fecha',document.getElementById('dateInput').value==='31 de diciembre de 2030');
  fields[0].querySelector('.dateToday').click();await wait(250);
  t('F14 «Hoy» vuelve a la fecha del dispositivo',document.getElementById('dateText').textContent===hoy&&document.getElementById('dateRender').textContent===hoy);

  /* --- Comunicados: barra de formato --- */
  DaedalusShell.setProduct('comunicados');await wait(100);
  const ta=document.getElementById('bodyInput'),btn=k=>$q(`[data-for=comunicados] [data-md=${k}]`),hist=(p,k)=>$q(`[data-for=${p}] [data-hist=${k}]`);
  const setText=(v,a,b=a)=>{ta.focus();ta.value=v;fire(ta);ta.setSelectionRange(a,b)};
  setText('Uno\nDos\n\nTres palabra',0,7);btn('bullet').click();
  t('C1 viñetas en varias líneas',ta.value==='- Uno\n- Dos\n\nTres palabra',JSON.stringify(ta.value));
  ta.setSelectionRange(0,9);btn('number').click();
  t('C2 lista numerada sustituye la viñeta y numera',ta.value==='1. Uno\n2. Dos\n\nTres palabra',JSON.stringify(ta.value));
  ta.setSelectionRange(0,0);ta.dispatchEvent(new Event('keyup'));
  t('C3 estado activo: «Lista numerada» pulsado en su línea',btn('number').getAttribute('aria-pressed')==='true'&&btn('bullet').getAttribute('aria-pressed')==='false');
  ta.setSelectionRange(0,13);btn('number').click();
  t('C4 volver a pulsar quita la marca',ta.value==='Uno\nDos\n\nTres palabra',JSON.stringify(ta.value));
  let i=ta.value.indexOf('palabra');ta.setSelectionRange(i,i+7);btn('bold').click();
  t('C5 negrita sobre la selección',ta.value.endsWith('Tres *palabra*'),JSON.stringify(ta.value));
  i=ta.value.indexOf('alab');ta.setSelectionRange(i,i);ta.dispatchEvent(new Event('keyup'));
  t('C6 estado activo: negrita con el cursor dentro',btn('bold').getAttribute('aria-pressed')==='true');
  btn('bold').click();
  t('C7 negrita con el cursor dentro: se quita',ta.value.endsWith('Tres palabra'),JSON.stringify(ta.value));
  setText('Hola ',5);btn('bold').click();
  t('C8 negrita sin selección abre un par con el cursor en medio',ta.value==='Hola **'&&ta.selectionStart===6,JSON.stringify(ta.value)+' '+ta.selectionStart);
  setText('- Viñeta con texto',0,18);btn('bold').click();
  t('C9 negrita de una línea de lista deja la marca fuera',ta.value==='- *Viñeta con texto*',JSON.stringify(ta.value));
  setText('Nota',0);btn('indent').click();
  t('C10 sangría',ta.value==='> Nota');
  btn('indent2').click();
  t('C11 doble sangría sustituye a la simple',ta.value==='>> Nota',JSON.stringify(ta.value));
  await wait(120);
  t('C12 el parser recibe la marca (vista previa con doble sangría)',!!document.querySelector('#bodyText .indent-2'));
  hist('comunicados','undo').click();
  t('C13 deshacer',ta.value==='> Nota',JSON.stringify(ta.value));
  hist('comunicados','redo').click();
  t('C14 rehacer',ta.value==='>> Nota',JSON.stringify(ta.value));
  setText('Atajo',0,5);ta.dispatchEvent(new KeyboardEvent('keydown',{key:'b',ctrlKey:true,bubbles:true,cancelable:true}));
  t('C15 Ctrl+B',ta.value==='*Atajo*',JSON.stringify(ta.value));
  t('C16 botones con etiqueta accesible y tamaño ≥ 36 px',$a('[data-for=comunicados] .tbtn').every(b=>b.getAttribute('aria-label')&&b.getBoundingClientRect().height>=36));

  /* --- Condolencias: una sola barra, selección, historial --- */
  DaedalusShell.setProduct('condolencias');await wait(150);
  const ed=document.getElementById('editor'),sty=k=>$q(`[data-for=condolencias] [data-style=${k}]`);
  t('D1 una sola barra de jerarquía (3 estilos en toda la app)',$a('[data-style]').length===3,$a('[data-style]').length);
  ed.focus();ed.innerHTML='<div data-block="1"><span class="regular">Texto ficticio para probar</span></div>';fire(ed);await wait(500);
  const sel=(node,a,b)=>{const r=document.createRange();r.setStart(node,a);r.setEnd(node,b);const s=getSelection();s.removeAllRanges();s.addRange(r)};
  sel(ed.querySelector('span').firstChild,6,14);await wait(50);
  t('D2 estado activo: Regular en texto regular',sty('regular').getAttribute('aria-pressed')==='true');
  sty('bold').click();await wait(80);
  t('D3 Bold sobre la selección',ed.querySelector('span.bold')?.textContent==='ficticio',ed.innerHTML);
  t('D4 estado activo: Bold tras aplicarlo',sty('bold').getAttribute('aria-pressed')==='true'&&sty('regular').getAttribute('aria-pressed')==='false');
  t('D5 la vista previa muestra el Bold',!!document.querySelector('#contentRender .bold'));
  const all=document.createRange();all.selectNodeContents(ed);getSelection().removeAllRanges();getSelection().addRange(all);await wait(50);
  t('D6 selección mixta: ningún estilo marcado',['regular','bold','black'].every(k=>sty(k).getAttribute('aria-pressed')==='false'));
  hist('condolencias','undo').click();await wait(80);
  t('D7 deshacer revierte la jerarquía',!ed.querySelector('span.bold')&&ed.textContent==='Texto ficticio para probar',ed.innerHTML);
  hist('condolencias','redo').click();await wait(80);
  t('D8 rehacer la vuelve a aplicar',ed.querySelector('span.bold')?.textContent==='ficticio',ed.innerHTML);
  t('D9 rehacer se desactiva al final del historial',hist('condolencias','redo').disabled);
  sel(ed.querySelector('span.regular').firstChild,0,5);ed.dispatchEvent(new KeyboardEvent('keydown',{key:'b',ctrlKey:true,bubbles:true,cancelable:true}));await wait(80);
  t('D10 Ctrl+B aplica Bold',[...ed.querySelectorAll('span.bold')].some(s=>s.textContent==='Texto'),ed.innerHTML);
  ed.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true,cancelable:true}));await wait(80);
  t('D11 Ctrl+Z usa el mismo historial',![...ed.querySelectorAll('span.bold')].some(s=>s.textContent==='Texto'),ed.innerHTML);

  /* --- Barra común: mismo componente en los dos productos --- */
  const conBtns=$a('[data-for=condolencias] .tbtn'),box=b=>b.getBoundingClientRect();
  const conH=conBtns.map(b=>Math.round(box(b).height)),conW=$a('[data-for=condolencias] [data-style]').map(b=>Math.round(box(b).width));
  DaedalusShell.setProduct('comunicados');await wait(80);
  const comBold=$q('[data-for=comunicados] [data-md=bold]'),comH=Math.round(box(comBold).height),comW=Math.round(box(comBold).width);
  DaedalusShell.setProduct('condolencias');await wait(80);
  t('U1 mismas dimensiones de botón en las dos barras',conH.every(h=>h===comH)&&conW.every(w=>w===comW),JSON.stringify({conH,conW,comH,comW}));
  t('U2 pesos compactos con etiqueta accesible y peso tipográfico propio',['regular','bold','black'].every((k,i)=>{const b=sty(k);return b.getAttribute('aria-label')&&b.dataset.tip&&getComputedStyle(b.querySelector('span')).fontWeight==String([400,700,900][i])&&(k!=='black'||getComputedStyle(b.querySelector('span')).fontFamily.includes('Condolencias Black'))}));
  t('U3 sin herramientas ajenas a la plantilla (solo 3 pesos + historial)',conBtns.length===5,conBtns.length);
  ed.innerHTML='<div data-block="1"><span class="regular">Uno dos tres cuatro</span></div>';fire(ed);await wait(450);
  sel(ed.querySelector('span').firstChild,4,7);sty('black').click();await wait(80);
  const s1=getSelection();
  t('U4 tras pulsar, la selección sigue en el editor con el mismo texto',s1.rangeCount&&ed.contains(s1.anchorNode)&&s1.toString()==='dos',JSON.stringify(s1.toString()));
  t('U5 el estado activo indica el peso aplicado',sty('black').getAttribute('aria-pressed')==='true');
  {const w=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())&&!n.nodeValue.includes('tres'));const k=n.nodeValue.indexOf('tres');sel(n,k,k+6)}await wait(30);
  const r=document.createRange();r.selectNodeContents(document.querySelector('.dockLabel'));getSelection().removeAllRanges();getSelection().addRange(r); // un toque movió la selección
  sty('bold').click();await wait(80);
  t('U6 si un toque mueve la selección, se aplica a la última selección del editor',[...ed.querySelectorAll('span.bold')].some(x=>x.textContent==='tres c'),ed.innerHTML);

  /* --- Distribución --- */
  t('L1 los documentos no tienen inspector',!document.querySelector('[data-prod=comunicados].col-compose,[data-prod=condolencias].col-compose'));
  const cols=getComputedStyle(document.getElementById('app')).gridTemplateColumns.split(' ').length;
  t('L2 Condolencias usa dos columnas en escritorio',innerWidth<900||cols===2,getComputedStyle(document.getElementById('app')).gridTemplateColumns);
  t('L3 navegación móvil sin «Composición» en documentos',getComputedStyle(document.querySelector('.panelNav [data-panel=compose]')).display==='none');
  DaedalusShell.setProduct('titulares');await wait(100);
  t('L4 Titulares conserva sus tres columnas',innerWidth<900||getComputedStyle(document.getElementById('app')).gridTemplateColumns.split(' ').length===3);
  t('L5 sin desplazamiento horizontal',document.documentElement.scrollWidth<=document.documentElement.clientWidth);
  return out;
};
