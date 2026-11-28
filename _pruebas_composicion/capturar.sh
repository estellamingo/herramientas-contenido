#!/usr/bin/env bash
# Capturas locales (Windows/Git Bash): bash capturar.sh <carpeta>  → capturas/<carpeta>/*.png. Contenido ficticio.
cd "$(dirname "$0")/.."; out=_pruebas_composicion/capturas/$1; mkdir -p "$out"
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"; UD="$(cygpath -w "$TEMP")\daedalus-shots"
shot(){ "$CH" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$UD" --window-size=$2 --virtual-time-budget=9000 --screenshot="$(cygpath -w "$PWD/$out/$3")" "http://127.0.0.1:8811/_pruebas_composicion/captura.html?$1" 2>/dev/null; }
for p in titulares comunicados condolencias; do
  shot "p=$p" 1440,900 ${p}_1440.png
  shot "p=$p" 1100,800 ${p}_1100.png
  shot "p=$p&m=1&panel=content" 600,844 ${p}_390_contenido.png
  shot "p=$p&m=1&panel=preview" 600,844 ${p}_390_pieza.png
done
python -c "import sys,glob;from PIL import Image
for f in glob.glob(sys.argv[1]+'/*_390_*.png'):Image.open(f).crop((0,0,390,844)).save(f)" "$out"
ls "$out"
