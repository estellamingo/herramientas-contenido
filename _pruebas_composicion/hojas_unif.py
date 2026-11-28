from PIL import Image, ImageDraw, ImageFont
F=lambda n:ImageFont.truetype('/System/Library/Fonts/SFNS.ttf',n)
BG=(20,21,24);TX=(237,237,239);MU=(150,155,165);D='ui/unificacion/'
def sheet(title,sub,desk,mob,out):
    tw=1060;pad=40;head=52
    d_ims=[(t,Image.open(D+f).convert('RGB')) for t,f in desk];d_ims=[(t,i.resize((tw,int(i.height*tw/i.width)))) for t,i in d_ims]
    m_ims=[(t,Image.open(D+f).convert('RGB')) for t,f in mob];mh=d_ims[0][1].height;m_ims=[(t,i.resize((int(i.width*mh/i.height),mh))) for t,i in m_ims]
    rows=[d_ims[i:i+2] for i in range(0,len(d_ims),2)]
    W=pad+2*(tw+pad);H=pad+120+len(rows)*(head+mh+pad)+head+mh+pad
    S=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(S);d.text((pad,pad),title,fill=TX,font=F(40));d.text((pad,pad+54),sub,fill=MU,font=F(24));y=pad+120
    for r in rows:
        for k,(t,im) in enumerate(r):x=pad+k*(tw+pad);d.text((x,y+12),t,fill=MU,font=F(24));S.paste(im,(x,y+head))
        y+=head+mh+pad
    x=pad
    for t,im in m_ims:d.text((x,y+12),t,fill=MU,font=F(24));S.paste(im,(x,y+head));x+=im.width+pad
    S.save(out)
sheet('Propuesta A · Conmutador de producto','Un solo espacio de trabajo. El producto se elige en la barra superior y los paneles se adaptan.',
 [('Titulares · 1440','a1_titulares.png'),('Comunicados · 1440','a2_comunicados.png'),('Condolencias · 1440','a3_condolencias.png'),('Comunicados · 1100','a4_1100_comunicados.png')],
 [('Móvil · Pieza','a5_movil_pieza.png'),('Móvil · Contenido','a6_movil_contenido.png')],'hojas/unificacion_A.png')
sheet('Propuesta B · Piezas abiertas','Modelo de documentos: varias piezas a la vez en pestañas; «Nueva pieza» elige el producto.',
 [('Tres piezas abiertas · Titular','b1_tres_piezas.png'),('Nueva pieza · elegir producto','b2_nueva_pieza.png'),('Condolencias · 1440','b3_condolencias.png'),('Comunicado · 1100','b4_1100.png')],
 [('Móvil · selector de piezas','b5_movil_selector.png'),('Móvil · Ajustes','b6_movil_ajustes.png')],'hojas/unificacion_B.png')
sheet('Propuesta C · Contenido primero','Se empieza pegando el texto: Daedalus propone el producto según su estructura y el espacio se adapta.',
 [('Inicio · pegar o elegir','c1_inicio.png'),('Detectado: Titulares','c2_detectado_titular.png'),('Detectado: Condolencias · cambiar producto','c3_detectado_condolencias.png'),('Comunicado · 1100','c4_1100_comunicado.png')],
 [('Móvil · inicio','c5_movil_inicio.png'),('Móvil · contenido','c6_movil_contenido.png')],'hojas/unificacion_C.png')
