# Construye los prototipos a partir de titulares.html sin modificarlo.
import sys
src=open('titulares.html').read()
P='_pruebas_composicion/prototipos/'
def build(tag,title):
    s=src
    a=s.index('<header class="topbar">');b=s.index('</main>')+len('</main>')
    s=s[:a]+open(P+tag+'_body.html').read()+s[b:]
    s=s.replace('<meta charset="utf-8" />','<meta charset="utf-8" />\n<base href="../../">',1)
    s=s.replace('<title>Daedalus · Titulares</title>',f'<title>{title}</title>',1)
    st=open(P+tag+'_style.html').read();css,svg=st.split('</style>',1)
    i=s.index('</style>')+len('</style>');s=s[:i]+'\n'+css+'</style>'+s[i:]
    s=s.replace('<body>','<body>\n'+svg,1)
    common='proto_common_c.js' if tag=='c' else 'proto_common.js'
    s=s.replace('</body>',f'<script src="{P}{common}"></script>\n<script src="{P}proto_{tag}.js"></script>\n</body>',1)
    open(P+f'propuesta_{tag}.html','w').write(s)
for t in sys.argv[1:]:build(t,{'a':'Propuesta A · Titulares','b':'Propuesta B · Titulares','c':'Propuesta C · Titulares'}[t])
