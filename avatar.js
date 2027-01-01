// Personaje por capas con los sprites de referencia. Sin DOM: devuelve un SVG como texto.
import SP from './sprites.js';
const lista=n=>[...Array(n).keys()];
export const OPCIONES={
  cuerpo:['A','B'],piel:['#ffdbb5','#f4b98a','#e0a072','#b97a50','#8d5534','#5a3522'],
  cara:lista(10),ojos:['#5a3018','#8a5524','#3f7f4f','#3b74c4','#6b7785','#b5791f'],
  peinado:lista(16),pelo:['#2c2b36','#5a3620','#a4642c','#e8c15a','#c7453b','#dcdce4','#4b8fe0','#d668b0'],
  vitiligo:[0,1],pecas:[0,1],cicatriz:[0,1],silla:[0,1],brazoD:lista(9),brazoI:lista(9),piernaD:lista(9),piernaI:lista(9),
  playera:['#45464f','#eeeeee','#ef6f6c','#42a5f5','#2b3350','#7ef0c0'],short:['#45464f','#2d62a8','#8a8458','#e06d78']
};
export const AVATAR_BASE={...Object.fromEntries(Object.keys(OPCIONES).map(k=>[k,0])),piel:1,peinado:0,nombre:'',listo:false,v:3};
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
const hechos=new Map();
export function dibujar(a,{alto=256,cabeza=false}={}){
  a={...AVATAR_BASE,...a};
  const llave=JSON.stringify([{...a,nombre:0,listo:0},alto,cabeza]);
  if(hechos.has(llave)) return hechos.get(llave);
  const W=128,g=new Array(W*320),put=(x,y,c)=>{if(x>=0&&x<W&&y>=0&&y<320)g[y*W+x]=c};
  const col=k=>OPCIONES[k][a[k]],piel=col('piel'),borde=tinte([95,55,45],150,piel);
  const ext=[a.brazoD,a.brazoI,a.piernaD,a.piernaI];
  const carne=(x,y,c)=>a.vitiligo&&[[52,44,7],[71,80,8],[44,112,8],[69,150,9],[55,175,6]].some(([u,v,q])=>Math.abs(x-u)+Math.abs(y-v)*.7+(x*7+y*3)%4<q)?'#fbe6da':tinte(rgb(c),198,piel);
  const cuerpo=puntos(SP.cuerpos[a.cuerpo]),miembros=[[],[],[],[]];
  let pieY=0;
  for(const p of cuerpo){ pieY=Math.max(pieY,p[1]); if(p[2]>='0'&&p[2]<='3') miembros[+p[2]].push(p) }
  // Hasta dónde llega cada muñón
  const fin=miembros.map((m,i)=>{const ys=m.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys);return Math.round(y0+(y1-y0)*(i<2?([4,5].includes(ext[i])?.6:.42):.3))});
  const ancho=miembros.map((m,i)=>{const xs=m.filter(p=>p[1]===fin[i]).map(p=>p[0]);return [Math.min(...xs),Math.max(...xs)]});
  for(const [x,y,t,c] of cuerpo){
    let r=c;
    if((t<'0'||t>'3')&&[2,3].some(i=>ext[i]&&y>fin[i]+2&&x>=ancho[i][0]-6&&x<=ancho[i][1]+6&&y>pieY-40)) continue;
    if(t>='0'&&t<='3'){
      const e=ext[+t];
      if(e>1&&(t<'2'?[4,5].includes(e)||e===7:e===4||e===5)){ if(t>'1'||e===7) continue; }
      r=carne(x,y,c);
      if(e){
        const [i0,i1]=ancho[+t],quita=e?Math.max(0,4-(fin[+t]-y)):0; // extremo redondeado
        if(y>fin[+t]||(quita&&(x<i0+quita||x>i1-quita))) continue;
        if(y===fin[+t]||(quita&&(x<=i0+quita||x>=i1-quita))) r=borde;
      }
    } else if(t==='s') r=carne(x,y,c);
    else if(t==='c'&&a.playera) r=tinte(rgb(c),70,col('playera'));
    else if(t==='b'&&a.short) r=tinte(rgb(c),70,col('short'));
    put(x,y,r);
  }
  // Prótesis: cada sprite se escala al largo del miembro que reemplaza
  ext.forEach((e,i)=>{
    if(e<2) return;
    const brazo=i<2,n=e-2,s=SP[brazo?'brazo':'pierna'][n],ys=miembros[i].map(p=>p[1]);
    const y0=Math.min(...ys),abajo=brazo?Math.max(...ys)+2:pieY;
    const completa=brazo?n===5:n===2||n===3, mano=brazo&&(n===2||n===3);
    const arriba=completa?y0:mano?fin[i]-3:fin[i]-6;
    const alto=n===6?Math.round((abajo-arriba)*.5):abajo-arriba+1;
    const pts=puntos(s),w=s[2],h=Math.max(...pts.map(p=>p[1]))+1,mapa=new Map(pts.map(p=>[p[1]*w+p[0],p]));
    const an=Math.max(1,Math.round(w*alto/h));
    const fila=miembros[i].filter(p=>p[1]===(completa?y0+8:Math.min(arriba+3,abajo-2))).map(p=>p[0]);
    const cx=(Math.min(...fila)+Math.max(...fila))/2, x0=Math.round(cx-an/2);
    for(let y=0;y<alto;y++)for(let x=0;x<an;x++){
      const sx=Math.floor(x*w/an),p=mapa.get(Math.floor(y*h/alto)*w+(i%2?w-1-sx:sx));
      if(p) put(x0+x,arriba+y,p[2]==='s'?carne(x0+x,arriba+y,p[3]):p[3]);
    }
  });
  for(const [x,y,t,c] of puntos(SP.caras[a.cara])) put(x,y,t==='s'?carne(x,y,c):t==='e'&&a.ojos?tinte(rgb(c),55,col('ojos')):c);
  if(a.pecas) for(const [x,y] of [[45,82],[48,84],[46,86],[66,82],[69,84],[67,86]]) put(x,y,tinte([160,160,160],198,piel));
  if(a.cicatriz) for(let i=0;i<9;i++) put(68+(i>>1),52+i,'#a8554f');
  const [dx,dy]=[[-4,0],[-7,0],[-11,0],[-17,0],[-5,0],[-5,0],[-7,0],[-9,-3],[-17,0],[-6,0],[-4,0],[-6,0],[-12,-3],[-17,0],[-7,0]][(a.peinado||1)-1];
  if(a.peinado) for(const [x,y,,c] of puntos(SP.pelos[a.peinado-1])) put(x+dx,y+dy,a.pelo?tinte(rgb(c),48,col('pelo')):c);
  if(a.silla&&!cabeza) for(const x0 of [14,98]) for(let y=pieY-62;y<=pieY;y++) for(let x=x0;x<x0+9;x++) put(x,y,x<x0+2||x>x0+6||y<pieY-60||y>pieY-2?'#23252e':'#6b7080');
  // Un solo trazo por color: muchos menos elementos que pintar
  const trazos={};
  for(let y=0;y<320;y++)for(let x=0;x<W;){const c=g[y*W+x];let n=1;while(x+n<W&&g[y*W+x+n]===c)n++;if(c)(trazos[c]??=[]).push(`M${x} ${y}h${n}v1h-${n}z`);x+=n}
  const o=Object.entries(trazos).map(([c,d])=>`<path fill="${c}" d="${d.join('')}"/>`).join('');
  const vb=cabeza?'12 10 96 110':`0 10 120 ${pieY-6}`;
  const svg=`<svg viewBox="${vb}" height="${alto}" shape-rendering="crispEdges" role="img" aria-label="Personaje">${o}</svg>`;
  if(hechos.size>200) hechos.clear();
  hechos.set(llave,svg);
  return svg;
}
export function icono(miembro,v){
  const s=SP[miembro.startsWith('brazo')?'brazo':'pierna'][v-2],pts=puntos(s),h=Math.max(...pts.map(p=>p[1]))+1;
  return `<svg viewBox="0 0 ${s[2]} ${h}" height="56" shape-rendering="crispEdges">${pts.map(p=>`<rect x="${p[0]}" y="${p[1]}" width="1" height="1" fill="${p[3]}"/>`).join('')}</svg>`;
}
