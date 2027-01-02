// Personaje por capas (carpeta arte/). Todas miden 230x490 y salen del mismo maniquí.
const W=230,H=490;
// Accesorios. Los de cabeza usan un solo dibujo; los de brazos tienen versión "b" para el cuerpo B.
const GORRO=[null,'banda','gorro'], AUDIO=[null,'audifonos','buds'], MUNECA=[null,'reloj','munequeras'], GUANTES=[null,'guantes'];
// Archivos de arte/ de cada prenda (0 = ninguna). Las del cuerpo B terminan en "b".
const SUP=[null,'camiseta','tirantes','tirantes_azul','top','sudadera','chamarra'];
const INF=[null,'short','shortcorto','compresion','bermuda','jogger','leggings'];
export const OPCIONES={
  cuerpo:['A','B'], cara:[...Array(10).keys()], // 0-4 dibujadas sobre A, 5-9 sobre B; sirven en ambos
  piel:['#ffdbb5','#f4b98a','#e0a072','#b97a50','#8d5534','#5a3522'],
  estilo:[...Array(18).keys()], pelo:['#2c2b36','#5a3620','#a4642c','#e8c15a','#c7453b','#dcdce4','#4b8fe0','#d668b0'],
  camiseta:[...SUP.keys()], shorts:[...INF.keys()], gorro:[...GORRO.keys()], audio:[...AUDIO.keys()], muneca:[...MUNECA.keys()], guantes:[...GUANTES.keys()]
};
export const AVATAR_BASE={cuerpo:0,cara:0,piel:1,estilo:1,pelo:0,camiseta:0,shorts:0,gorro:0,audio:0,muneca:0,guantes:0,nombre:'',listo:false,v:4};
export function migrar(a){ // conserva los datos guardados
  const n={...AVATAR_BASE,...a,v:4};
  if(a&&!(a.v>=4)) n.cara=a.cara==null?(n.cuerpo===1?9:0):a.cara+n.cuerpo*5;
  for(const k of ['camiseta','shorts','gorro','audio','muneca','guantes']) if(!(n[k]>=0&&n[k]<OPCIONES[k].length)) n[k]=0;
  return n;
}
export const icono=()=>'';

// Las imágenes se cargan solo cuando hacen falta
let avisar=()=>{}, pendiente=false;
export const alCargar=f=>{avisar=f};
const IMG=new Map();
function imagen(n){
  let i=IMG.get(n);
  if(!i){
    i=new Image(); IMG.set(n,i);
    i.onload=()=>{ i.lista=true; if(!pendiente){ pendiente=true; setTimeout(()=>{pendiente=false;avisar()},60) } };
    i.onerror=()=>IMG.delete(n);
    i.src=`./arte/${n}.webp?v=8`;
  }
  return i.lista?i:null;
}
function guardar(mapa,k,v,max){ mapa.set(k,v); if(mapa.size>max) mapa.delete(mapa.keys().next().value); }
const lienzo=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hechas=new Map();
function tenir(nombre,a){
  const llave=[nombre,a.piel,a.pelo].join();
  if(hechas.has(llave)) return hechas.get(llave);
  const c=lienzo(W,H), x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(imagen(nombre),0,0);
  const d=x.getImageData(0,0,W,H), p=d.data, esPelo=nombre.startsWith('pelo');
  const piel=rgb(OPCIONES.piel[a.piel]).map((v,i)=>v/rgb(OPCIONES.piel[1])[i]), pelo=rgb(OPCIONES.pelo[a.pelo]);
  for(let i=0;i<p.length;i+=4){
    const r=p[i],g=p[i+1],b=p[i+2];
    if(r>80&&r-b>35&&r>=g&&g>=b-25) for(let k=0;k<3;k++) p[i+k]*=piel[k];          // piel
    else if(a.pelo&&esPelo&&Math.max(r,g,b)-Math.min(r,g,b)<35&&r<150)
      for(let k=0;k<3;k++) p[i+k]=pelo[k]*(r+g+b)/150;                               // cabello
  }
  x.putImageData(d,0,0); guardar(hechas,llave,c,40); return c;
}
// Recorta el cabello que quedaría por encima del gorro
function bajoGorro(pelo,dx,dy){
  const g=lienzo(W,H), q=g.getContext('2d'); q.drawImage(imagen('gorro'),dx,dy);
  const p=q.getImageData(0,0,W,H).data, borde=[];
  for(let x=0;x<W;x++){ let y=H-1; while(y>=0&&!p[(y*W+x)*4+3]) y--; borde[x]=y; }
  const usadas=borde.map((y,x)=>y>=0?x:-1).filter(x=>x>=0), a=usadas[0], z=usadas.at(-1);
  const c=lienzo(W,H), o=c.getContext('2d'); o.drawImage(pelo,0,0);
  for(let x=0;x<W;x++){ const y=borde[Math.min(z,Math.max(a,x))]; if(y>0) o.clearRect(x,0,1,y-6); }
  return c;
}
const listas=new Map();
export function dibujar(a,{alto=256,cabeza=false}={}){
  a={...AVATAR_BASE,...a};
  const B=a.cuerpo===1, llave=[a.cuerpo,a.cara,a.piel,a.estilo,a.pelo,a.camiseta,a.shorts,a.gorro,a.audio,a.muneca,a.guantes,cabeza].join();
  const img=src=>`<img src="${src}" height="${alto}" style="max-width:100%;object-fit:contain;image-rendering:${!cabeza&&alto>200&&devicePixelRatio>=2?'pixelated':'auto'}" alt="Personaje">`;
  if(!listas.has(llave)){
    const deB=a.cara>=5, dx=B===deB?0:B?-3:3, dy=B===deB?0:B?17:-17;
    const capas=[[B?'B':'A',0,0,true],['cara'+a.cara,dx,dy,true]];
    const b=B?'b':'';
    if(a.shorts) capas.push([INF[a.shorts]+b,0,0]);
    if(a.camiseta) capas.push([SUP[a.camiseta]+b,0,0]);
    if(a.muneca) capas.push([MUNECA[a.muneca]+b,0,0]);
    if(a.guantes) capas.push([GUANTES[a.guantes]+b,0,0]);
    if(a.estilo) capas.push(['pelo'+a.estilo+(B?'b':''),0,0,true]);
    const cx=B?-3:0, cy=B?17:0; // la cabeza del cuerpo B está más abajo
    if(a.gorro) capas.push([GORRO[a.gorro],cx,cy]);
    if(a.audio) capas.push([AUDIO[a.audio],cx,cy]);
    if(capas.map(([n])=>imagen(n)).includes(null)) return img('data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==').replace('height',`width="${cabeza?alto:Math.round(alto*W/H)}" height`);
    const c=lienzo(W,H), x=c.getContext('2d');
    for(const [n,px,py,color] of capas){
      let capa=color?tenir(n,a):imagen(n);
      if(n.startsWith('pelo')&&GORRO[a.gorro]==='gorro') capa=bajoGorro(capa,B?-3:0,B?17:0);
      x.drawImage(capa,px,py);
    }
    let sale=c;
    if(cabeza){ sale=lienzo(150,150); sale.getContext('2d').drawImage(c,40,B?25:10,150,150,0,0,150,150); }
    guardar(listas,llave,sale.toDataURL(),80);
  }
  return img(listas.get(llave));
}
