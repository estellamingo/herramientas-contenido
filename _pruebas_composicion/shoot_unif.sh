#!/bin/sh
OUT=ui/unificacion; mkdir -p $OUT
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
U=_pruebas_composicion/unificacion
shot(){ W=${2%,*};H=${2#*,};URL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1],safe=''))" "$U/$3")
 "$CH" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=${4:-1} --window-size=$2 --virtual-time-budget=5000 --screenshot="$OUT/$1.png" "http://127.0.0.1:8811/$U/frame.html?w=$W&h=$H&u=/$URL" >/dev/null 2>&1; }
shot a1_titulares 1440,900 "a_conmutador.html?p=titulares"
shot a2_comunicados 1440,900 "a_conmutador.html?p=comunicados"
shot a3_condolencias 1440,900 "a_conmutador.html?p=condolencias"
shot a4_1100_comunicados 1100,800 "a_conmutador.html?p=comunicados"
shot a5_movil_pieza 390,844 "a_conmutador.html?p=comunicados&panel=preview" 2
shot a6_movil_contenido 390,844 "a_conmutador.html?p=condolencias&panel=content" 2
shot b1_tres_piezas 1440,900 "b_piezas.html?i=0"
shot b2_nueva_pieza 1440,900 "b_piezas.html?i=1&menu=1"
shot b3_condolencias 1440,900 "b_piezas.html?i=2"
shot b4_1100 1100,800 "b_piezas.html?i=1"
shot b5_movil_selector 390,844 "b_piezas.html?i=0&panel=preview&msel=1" 2
shot b6_movil_ajustes 390,844 "b_piezas.html?i=0&panel=compose" 2
shot c1_inicio 1440,900 "c_contenido.html"
shot c2_detectado_titular 1440,900 "c_contenido.html?ex=titulares"
shot c3_detectado_condolencias 1440,900 "c_contenido.html?ex=condolencias&menu=1"
shot c4_1100_comunicado 1100,800 "c_contenido.html?ex=comunicados"
shot c5_movil_inicio 390,844 "c_contenido.html" 2
shot c6_movil_contenido 390,844 "c_contenido.html?ex=comunicados&panel=content" 2
ls $OUT
