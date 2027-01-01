// Personaje por capas PNG (carpeta arte/). Todas miden 460x980 y salen del mismo maniquí.
const NOMBRES=['A','B','camiseta','short',...Array.from({length:17},(_,i)=>'pelo'+(i+1))];
const IMG=Object.fromEntries(await Promise.all(NOMBRES.map(n=>new Promise(ok=>{
  const im=new Image(); im.onload=im.onerror=()=>ok([n,im]); im.src=`./arte/${n}.png?v=2`; }))));

export const OPCIONES={
  cuerpo:['A','B'], piel:['#ffdbb5','#f4b98a','#e0a072','#b97a50','#8d5534','#5a3522'],
  estilo:[...Array(18).keys()], pelo:['#2c2b36','#5a3620','#a4642c','#e8c15a','#c7453b','#dcdce4','#4b8fe0','#d668b0'],
  camiseta:[0,1], shorts:[0,1]
};
export const AVATAR_BASE={cuerpo:0,piel:1,estilo:1,pelo:0,camiseta:0,shorts:0,nombre:'',listo:false,v:3};
export const migrar=a=>({...AVATAR_BASE,...a}); // conserva los datos guardados
export const icono=()=>'';

const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hechas=new Map();
function tenir(nombre,a){
  const llave=nombre+a.piel+'-'+a.pelo;
  if(hechas.has(llave)) return hechas.get(llave);
  const c=document.createElement('canvas'); c.width=460; c.height=980;
  const x=c.getContext('2d'); x.drawImage(IMG[nombre],0,0);
  if(nombre!=='camiseta'&&nombre!=='short'){
    const d=x.getImageData(0,0,460,980), p=d.data;
    const piel=rgb(OPCIONES.piel[a.piel]).map((v,i)=>v/rgb(OPCIONES.piel[1])[i]), pelo=rgb(OPCIONES.pelo[a.pelo]);
    for(let i=0;i<p.length;i+=4){
      const r=p[i],g=p[i+1],b=p[i+2];
      if(r>80&&r-b>35&&r>=g&&g>=b-25) for(let k=0;k<3;k++) p[i+k]*=piel[k];          // piel
      else if(a.pelo&&nombre.startsWith('pelo')&&Math.max(r,g,b)-Math.min(r,g,b)<35&&r<150)
        for(let k=0;k<3;k++) p[i+k]=pelo[k]*(r+g+b)/150;                               // cabello
    }
    x.putImageData(d,0,0);
  }
  hechas.set(llave,c); return c;
}
const listas=new Map();
export function dibujar(a,{alto=256,cabeza=false}={}){
  a={...AVATAR_BASE,...a};
  const llave=[a.cuerpo,a.piel,a.estilo,a.pelo,a.camiseta,a.shorts,cabeza].join();
  if(!listas.has(llave)){
    const c=document.createElement('canvas'); c.width=460; c.height=980;
    const x=c.getContext('2d'), B=a.cuerpo===1;
    x.drawImage(tenir(B?'B':'A',a),0,0);
    if(!B&&a.shorts) x.drawImage(IMG.short,0,0);     // la ropa actual solo está hecha para A
    if(!B&&a.camiseta) x.drawImage(IMG.camiseta,0,0);
    if(a.estilo) x.drawImage(tenir('pelo'+a.estilo,a),B?-7:0,B?33:0);
    let sale=c;
    if(cabeza){ sale=document.createElement('canvas'); sale.width=sale.height=300;
      sale.getContext('2d').drawImage(c,80,B?50:20,300,300,0,0,300,300); }
    listas.set(llave,sale.toDataURL());
  }
  return `<img src="${listas.get(llave)}" height="${alto}" style="max-width:100%;object-fit:contain;image-rendering:pixelated" alt="Personaje">`;
}
