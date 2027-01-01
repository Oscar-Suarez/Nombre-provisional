// Personaje por capas con los sprites de referencia. Sin DOM: devuelve un SVG como texto.
import SP from './sprites.js';
const lista=n=>[...Array(n).keys()];
export const OPCIONES={
  cuerpo:['A','B'],piel:['#ffdbb5','#f4b98a','#e0a072','#b97a50','#8d5534','#5a3522'],
  cara:lista(10),ojos:['#5a3018','#8a5524','#3f7f4f','#3b74c4','#6b7785','#b5791f'],
  peinado:lista(16),pelo:['#2c2b36','#5a3620','#a4642c','#e8c15a','#c7453b','#dcdce4','#4b8fe0','#d668b0'],
  vitiligo:[0,1],pecas:[0,1],cicatriz:[0,1],silla:[0,1],brazoD:[0,1,2],brazoI:[0,1,2],piernaD:[0,1,2],piernaI:[0,1,2],
  playera:['#45464f','#eeeeee','#ef6f6c','#42a5f5','#2b3350','#7ef0c0'],short:['#45464f','#2d62a8','#8a8458','#e06d78']
};
export const AVATAR_BASE={...Object.fromEntries(Object.keys(OPCIONES).map(k=>[k,0])),piel:1,peinado:1,nombre:'',listo:false,v:3};
export function migrar(a){
  if(!a) return {...AVATAR_BASE};
  if(a.v===3) return {...AVATAR_BASE,...a};
  if(a.v===2) return {...AVATAR_BASE,...a,cara:(a.cara||0)+(a.pestanas?5:0),playera:0,short:0,v:3};
  return {...AVATAR_BASE,piel:[0,2,3,4][a.piel]??1,peinado:[1,10,11,0][a.peinado]??1,pelo:[0,1,3,4,6][a.pelo]??0};
}
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const tinte=(c,base,nuevo)=>{const l=(c[0]*.3+c[1]*.59+c[2]*.11)/base;return '#'+rgb(nuevo).map(v=>Math.round(Math.min(255,v*l)).toString(16).padStart(2,'0')).join('')};
const cache=new Map();
function puntos(s){
  if(!cache.has(s)){
    const [x0,y0,w,pal,d]=s,out=[];let i=0;
    for(const t of d.split(' ')){const [n,k]=t.split('.');for(let j=0;j<(+n||1);j++,i++) if(+k) out.push([x0+i%w|0,y0+(i/w|0),pal[k-1][0],'#'+pal[k-1].slice(1)])}
    cache.set(s,out);
  }
  return cache.get(s);
}
export function dibujar(a,{alto=256,cabeza=false}={}){
  a={...AVATAR_BASE,...a};
  const g=new Map(),put=(x,y,c)=>g.set(y*200+x,c);
  const col=k=>OPCIONES[k][a[k]],piel=col('piel');
  const ext=[a.brazoD,a.brazoI,a.piernaD,a.piernaI];
  const carne=(x,y,c)=>{
    let r=tinte(rgb(c),198,piel);
    if(a.vitiligo&&[[52,44,7],[71,80,8],[44,112,8],[69,150,9],[55,175,6]].some(([u,v,q])=>Math.abs(x-u)+Math.abs(y-v)*.7+(x*7+y*3)%4<q)) r='#fbe6da';
    return r;
  };
  let maxY=0;
  for(const [x,y,t,c] of puntos(SP.cuerpos[a.cuerpo])){
    let r=c;
    if(t>='0'&&t<='3'){
      const e=ext[+t];
      if(e===1) continue;
      r=e===2?tinte(rgb(c),190,y%14<2?'#4a5060':'#b4bfd0'):carne(x,y,c);
    } else if(t==='s') r=carne(x,y,c);
    else if(t==='c'&&a.playera) r=tinte(rgb(c),70,col('playera'));
    else if(t==='b'&&a.short) r=tinte(rgb(c),70,col('short'));
    put(x,y,r); maxY=Math.max(maxY,y);
  }
  for(const [x,y,t,c] of puntos(SP.caras[a.cara])) put(x,y,t==='s'?carne(x,y,c):t==='e'&&a.ojos?tinte(rgb(c),55,col('ojos')):c);
  if(a.pecas) for(const [x,y] of [[48,78],[51,80],[49,82],[70,78],[73,80],[71,82]]) put(x,y,tinte([160,160,160],198,piel));
  if(a.cicatriz) for(let i=0;i<9;i++) put(72+(i>>1),52+i,'#a8554f');
  if(a.peinado) for(const [x,y,,c] of puntos(SP.pelos[a.peinado-1])) put(x-(a.peinado===12?8:0),y,a.pelo?tinte(rgb(c),48,col('pelo')):c);
  if(a.silla&&!cabeza) for(const x0 of [14,98]) for(let y=maxY-62;y<=maxY;y++) for(let x=x0;x<x0+9;x++) put(x,y,x<x0+2||x>x0+6||y<maxY-60||y>maxY-2?'#23252e':'#6b7080');
  let o='',ant=null,run=0,ini=0;
  const fin=()=>{if(ant) o+=`<rect x="${ini%200}" y="${ini/200|0}" width="${run}" height="1" fill="${ant}"/>`};
  for(const k of [...g.keys()].sort((p,q)=>p-q)){const c=g.get(k); if(c===ant&&k===ini+run) run++; else{fin();ant=c;ini=k;run=1}}
  fin();
  const vb=cabeza?'12 12 96 110':`0 12 120 ${maxY-8}`;
  return `<svg viewBox="${vb}" height="${alto}" shape-rendering="crispEdges" role="img" aria-label="Personaje">${o}</svg>`;
}
