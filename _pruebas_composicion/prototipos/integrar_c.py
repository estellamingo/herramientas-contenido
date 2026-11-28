# Integra el prototipo C en titulares.html partiendo de la copia guardada (rediseño 1).
import re
P='_pruebas_composicion/prototipos/'
s=open('_pruebas_composicion/versiones/titulares_rediseno1.html').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(s.count(a),a[:70]); s=s.replace(a,b)

# 1. Estructura
body=open(P+'c_body.html').read()
body=body.replace('<h1>Titulares</h1><span class="protoTag">Prototipo C · Arquitectura híbrida</span>','<h1>Titulares</h1>')
body=re.sub(r'\s*<button id="brandChip"[^\n]*</button>','',body)
body=re.sub(r'\s*<button id="resetCrop"[^\n]*</button>','',body)
a=s.index('<header class="topbar">');b=s.index('</main>')+len('</main>')
s=s[:a]+body.strip('\n')+s[b:]

# 2. Estilos y símbolos
css,svg=open(P+'c_style.html').read().split('</style>',1)
css=css.replace('/* ===== PROTOTIPO C · arquitectura híbrida ===== */','/* ===== Arquitectura: contenido · pieza · propiedades ===== */')
css=re.sub(r'\.protoTag\{[^}]*\}\n','',css)
css=css.replace('.protoTag,#expandText','#expandText').replace('  .protoTag{display:none}\n','')
i=s.index('</style>')+len('</style>');s=s[:i]+'\n'+css.strip('\n')+'\n</style>'+s[i:]
s=s.replace('<body>','<body>'+svg.rstrip('\n'),1)

# 3. Script principal: fuera los gestos antiguos y los controles redundantes
rep(""" $('resetLabel').textContent=onBrand?'Restablecer marca':'Restablecer encuadre';
 $('resetCrop').hidden=!moved;
 $('brandChip').hidden=!onBrand;
""","")
rep("""// Estado contextual del lienzo: restablecer solo aparece cuando hay algo que restablecer.
function syncSliders(){
 const onBrand=brandSelected&&brandActive(),t=onBrand?caseTransforms[current]:crops[current];
 const moved=onBrand?(t.s!==1||t.x!==0||t.y!==0):(imageReady&&(t.z!==1||t.x!==0||t.y!==0));
""","""function syncSliders(){
""")
rep("$('resetCrop').onclick=()=>{if(brandSelected&&brandActive())caseTransforms[current]={s:1,x:0,y:0};else crops[current]={z:1,x:0,y:0};syncSliders();render()};\n","")
a=s.index("const activePointers=new Map();let gestureTarget='photo';")
b=s.index("document.addEventListener('keydown',e=>{if(e.key==='Escape')setBrandSelected(false)});")
s=s[:a]+"const activePointers=new Map(); // gestos del lienzo: ver «Selección sobre la pieza»\n"+s[b:]
rep("$('brandChip').onclick=()=>{setBrandSelected(false);canvas.focus()};\n","")
rep(""" const onBrand=brandSelected&&brandActive();if(!onBrand&&!imageReady)return;
 const step=e.shiftKey?60:12,mv={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];""",""" const onBrand=brandSelected&&brandActive(),onBlock=['title','sub','band'].includes(selectedElement());
 const step=e.shiftKey?60:12,mv={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
 if(onBlock&&mv&&mv[1]){e.preventDefault();const c=compositions[current];c.offsetY=clamp(c.offsetY+Math.sign(mv[1])*(e.shiftKey?20:2),-OFFSET_MAX,OFFSET_MAX);syncCompControls();render();return}
 if(!onBrand&&!imageReady)return;""")

# 4. Selección e inspector (procedentes del prototipo C, con nombres definitivos)
def clean(js):
    js=js.replace('protoSetSel','selectElement').replace('protoSel','selectedElement').replace('protoRects','elementRects').replace('protoScreenRect','elementScreenRect')
    js=js.replace("'protosel'","'elementselect'").replace("'protorender'","'piecerender'")
    return js
common=clean(open(P+'proto_common_c.js').read())
common=common.replace('// PROTOTIPO C (no forma parte de titulares.html): modelo de selección sobre el lienzo.\n// Reutiliza el motor, el lector y la exportación tal cual; solo sustituye los gestos del lienzo.','/* ===== Selección sobre la pieza: foto, marca y bloque de texto ===== */\n// Los indicadores se dibujan solo en la vista previa (nunca con exporting=true).')
common=common.replace("const pts=new Map();let mode=null","let mode=null").replace('pts.','activePointers.').replace('pts.','activePointers.')
common=re.sub(r'\bpts\b','activePointers',common)
common=common.replace("const stop=e=>{if(e.target===canvas)e.stopPropagation()};\n","")
common=common.replace("const f2=v=>v;\n","").replace("f2(s.w/2)","s.w/2")
common=common.replace("document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sel&&!document.querySelector('.drawer.open,.libDrawer.open'))setSel(null)});","document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sel&&$('libPanel').hidden)setSel(null)});")
ui=clean(open(P+'proto_c.js').read())
ui=ui.replace('// PROTOTIPO C: propiedades contextuales plegables, texto ampliable y biblioteca dentro de la columna de contenido.','/* ===== Paneles: texto ampliable, biblioteca en la columna de contenido, propiedades plegables ===== */')
block='<script>\n'+common.strip('\n')+'\n'+ui.strip('\n')+'\n</script>\n'
i=s.index('<script>\n// TEST BUILD')
s=s[:i]+block+'\n'+s[i:]
s=s.replace('.protoC','.titulares').replace('class="app protoC"','class="app titulares"')
open('titulares.html','w').write(s)
print('ok')
