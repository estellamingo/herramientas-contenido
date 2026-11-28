/* Daedalus 15 · Comunicados: alineación por párrafo. Solo en la app (index.html); js/core/parser.js no cambia.
   Marca al inicio de la línea, antes de la de lista o sangría: «[izquierda] », «[centro] », «[derecha] », «[justificado] ».
   Sin marca, el párrafo conserva la composición de la plantilla (justificado, última línea a la izquierda).
   El exportador dibuja cada palabra en la posición que le da el DOM, así que el PNG reproduce la alineación. */
const DaedalusAlign=(()=>{
const RE=/^\[(izquierda|centro|derecha|justificado)\][ \t]*/i;
const CODE={izquierda:'l',centro:'c',derecha:'r',justificado:'j'},WORD={l:'izquierda',c:'centro',r:'derecha',j:'justificado'};
const MARK=String.fromCharCode(1); // centinela interno: viaja con el texto del bloque y se retira antes de pintar
const baseParse=parseBlocks,baseHTML=blockToHTML;
parseBlocks=function(v){
  const text=String(v).replace(/\r/g,'').split('\n').map(l=>{const t=l.replace(/^[ \t]+/,''),m=t.match(RE);return m?t.slice(m[0].length)+MARK+CODE[m[1].toLowerCase()]:l}).join('\n');
  const strip=new RegExp(MARK+'[lcrj]','g'),find=new RegExp(MARK+'([lcrj])');
  return baseParse(text).map(b=>{const m=b.text.match(find);if(!m)return b;return Object.assign({},b,{text:b.text.replace(strip,'').trim(),align:m[1]})}).filter(b=>b.text);
};
blockToHTML=function(b){const h=baseHTML(b);return b.align?h.replace('class="block ',`class="block al-${b.align} `):h};
return{RE,CODE,WORD};
})();
