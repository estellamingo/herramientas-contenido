/* Daedalus 15 · Fecha común de Comunicados y Condolencias.
   Siempre con el calendario local del dispositivo: nunca se construye una fecha desde texto ISO (new Date('2026-11-28')
   la interpreta en UTC y en Ecuador, UTC−5, daría el día anterior). Formato institucional: «28 de noviembre de 2026». */
const DaedalusFecha=(()=>{
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const pad=(n,w=2)=>String(n).padStart(w,'0');
const today=(now=new Date())=>({y:now.getFullYear(),m:now.getMonth()+1,d:now.getDate()});
function valid(f){
  if(!f||!Number.isInteger(f.y)||!Number.isInteger(f.m)||!Number.isInteger(f.d))return false;
  const t=new Date(f.y,f.m-1,f.d);
  return t.getFullYear()===f.y&&t.getMonth()===f.m-1&&t.getDate()===f.d;
}
// «AAAA-MM-DD» del selector nativo → {y,m,d} sin pasar por UTC; null si no es una fecha real
function parseISO(s){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');if(!m)return null;
  const f={y:+m[1],m:+m[2],d:+m[3]};return valid(f)?f:null;
}
const toISO=f=>`${pad(f.y,4)}-${pad(f.m)}-${pad(f.d)}`;
const format=f=>`${f.d} de ${MESES[f.m-1]} de ${f.y}`;
const same=(a,b)=>a.y===b.y&&a.m===b.m&&a.d===b.d;
return{MESES,today,valid,parseISO,toISO,format,same};
})();
