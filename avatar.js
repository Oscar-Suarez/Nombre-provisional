// Personaje por capas en pixel art (lienzo 48x64). Sin DOM: devuelve un SVG como texto.
const EXT=['Normal','Sin','Prótesis'];
export const OPCIONES={
  cuerpo:{n:'Cuerpo',v:['A','B']},
  piel:{n:'Color de piel',v:['#ffdbb5','#f6c195','#e0a072','#b97a50','#8d5534','#5a3522']},
  cara:{n:'Cara',v:['Tranquila','Feliz','Decidida','Esfuerzo','Amigable']},
  pestanas:{n:'Pestañas',v:['No','Sí']},
  ojos:{n:'Color de ojos',v:['#3b2314','#7a4a22','#3f7f4f','#3b74c4','#6b7785','#b5791f']},
  peinado:{n:'Cabello',v:['Calvo','Despeinado','Rapado','Afro','De lado','Natural','Coleta','Moño','Bob','Trenzas','Ondulado','Tupé','Trenza larga','Media melena','Rizado','Dos moños']},
  pelo:{n:'Color de cabello',v:['#25242e','#5a3620','#a4642c','#e8c15a','#c7453b','#dcdce4','#4b8fe0','#d668b0']},
  vitiligo:{n:'Vitiligo',v:['No','Sí']},pecas:{n:'Pecas',v:['No','Sí']},cicatriz:{n:'Cicatriz',v:['No','Sí']},
  brazoD:{n:'Brazo derecho',v:EXT},brazoI:{n:'Brazo izquierdo',v:EXT},
  piernaD:{n:'Pierna derecha',v:EXT},piernaI:{n:'Pierna izquierda',v:EXT},
  silla:{n:'Silla de ruedas',v:['No','Sí']},
  playera:{n:'Playera',v:['#8b8f98','#eeeeee','#ef6f6c','#42a5f5','#2b3350','#7ef0c0']},
  short:{n:'Short',v:['#3a3d46','#2d62a8','#8a8458','#e06d78']},
  tenis:{n:'Tenis',v:['#ffffff','#2a2a30','#ff7043','#66bb6a']}
};
export const AVATAR_BASE={...Object.fromEntries(Object.keys(OPCIONES).map(k=>[k,0])),peinado:1,nombre:'',listo:false,v:2};
// Convierte el personaje del primer prototipo sin perder sus colores.
export function migrar(a){
  if(!a||a.v===2) return {...AVATAR_BASE,...a};
  return {...AVATAR_BASE,piel:[0,2,3,4][a.piel]??0,peinado:[1,10,11,0][a.peinado]??1,pelo:[0,1,3,4,6][a.pelo]??0,
    playera:[5,2,3,1,1][a.playera]??0,short:[0,1,2,0][a.short]??0,tenis:a.tenis??0};
}
const tono=(h,f)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(h.substr(i,2),16)*f))).toString(16).padStart(2,'0')).join('');
// Rectángulos "x,y,ancho,alto" separados por espacios: [detrás, delante]
const GORRO='15,5,18,4 14,7,20,4';
const PELO=[['',''],
 ['',GORRO+' 16,3,4,2 22,2,5,3 29,3,3,2 13,8,3,8 32,8,3,7 17,11,5,3 24,11,3,2'],
 ['','16,5,16,3 14,7,20,3 14,10,2,5 32,10,2,5'],
 ['11,5,26,14 14,2,20,4',GORRO+' 14,10,3,4 31,10,3,4'],
 ['',GORRO+' 18,3,15,2 14,10,3,7 31,10,3,7 22,11,11,2'],
 ['',GORRO+' 12,6,4,5 20,2,8,3 30,3,5,4 14,10,3,9 31,10,4,6 19,11,4,3'],
 ['31,3,7,8 34,10,5,14 33,23,4,4',GORRO+' 14,10,2,8 32,10,2,6'],
 ['20,0,9,6',GORRO+' 14,10,2,11 32,10,2,11'],
 ['11,8,26,19',GORRO+' 13,10,4,16 31,10,4,16 17,11,14,3'],
 ['12,14,4,19 32,14,4,19',GORRO+' 17,10,1,2 21,10,1,2 25,10,1,2 29,10,1,2 14,10,2,8 32,10,2,8'],
 ['10,9,28,27',GORRO+' 13,10,4,23 31,10,4,23 11,20,3,10 34,25,3,9 17,10,5,3'],
 ['','16,2,15,3 14,4,20,6 14,10,2,6 32,10,2,6'],
 ['12,9,23,14',GORRO+' 13,10,4,10 31,10,3,6 10,19,6,5 11,24,6,5 10,29,6,5 11,34,4,4 12,38,2,3'],
 ['11,8,26,16 9,21,4,3 35,20,4,3',GORRO+' 12,10,5,12 31,10,5,12 17,11,8,2'],
 ['','16,2,4,4 21,1,5,4 27,2,5,4 14,5,20,5 14,10,2,6 32,10,2,6'],
 ['10,1,9,8 29,1,9,8',GORRO+' 14,10,2,8 32,10,2,8']];
export function dibujar(a,ancho=192){
  a={...AVATAR_BASE,...a};
  const W=48,H=64,g=Array(W*H).fill(null);
  const val=k=>OPCIONES[k].v[a[k]];
  const piel=val('piel'),pelo=val('pelo'),tela=val('playera'),pant=val('short'),tenis=val('tenis'),ojo=val('ojos');
  const px=(x,y,c)=>{if(x>=0&&x<W&&y>=0&&y<H)g[y*W+x]=c};
  const R=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,c)};
  // Pinta una capa con contorno oscuro y sombra en la orilla derecha e inferior
  const capa=(rects,c,detalle)=>{
    const s=new Set();
    for(const [x,y,w,h] of rects)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)s.add(j*W+i);
    const borde=tono(c,.45);
    for(const p of s){const x=p%W,y=p/W|0;
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if(!s.has(p+dy*W+dx)) px(x+dx,y+dy,borde);}
    for(const p of s){const x=p%W,y=p/W|0;
      let col=!s.has(p+1)||!s.has(p+2)||!s.has(p+W)?tono(c,.82):!s.has(p-W)?tono(c,1.12):c;
      if(detalle) col=detalle(x,y,col);
      g[p]=col;}
  };
  const vit=a.vitiligo?(x,y,c)=>[[19,10,4],[30,22,3],[14,37,3],[33,41,3],[27,33,3],[20,53,3],[28,56,3]].some(([u,v,r])=>Math.abs(x-u)+Math.abs(y-v)*.8+((x*3+y)%3)*.5<r)?'#fbe9e0':c:null;
  const carne=r=>capa(r,piel,vit);
  const s=a.silla,B=a.cuerpo===1,pie=s?54:58;
  const [detras,delante]=PELO[a.peinado].map(t=>t?t.split(' ').map(r=>r.split(',').map(Number)):[]);
  if(s){capa([[8,38,4,23],[36,38,4,23]],'#4a4e5c');capa([[14,34,20,14]],'#6b7080')}
  if(detras.length) capa(detras,pelo);
  // Piernas: x0 es la posición; 0 normal, 1 sin, 2 prótesis
  for(const [x,t] of [[18,a.piernaD],[25,a.piernaI]]){
    const top=s?45:47;
    if(t===0) carne([[x,top,5,pie-top]]);
    if(t===2){capa([[x,top,5,3]],'#3c404c');capa([[x+1,top+3,3,pie-top-3]],'#aab4c4')}
    if(t!==1) capa([[x-(x<24?1:0),pie,6,3]],tenis);
  }
  // Torso, cuello y cadera (B: cintura más angosta)
  carne([[22,27,4,4],[17,30,14,6],[B?19:18,35,B?10:12,6],[17,40,14,3]]);
  capa(B?[[17,30,14,6],[19,36,10,3]]:[[17,30,14,6],[18,35,12,7]],tela);
  capa([[17,41,14,4],[17,44,6,4],[25,44,6,4]],pant);
  for(const [x,t,d] of [[13,a.brazoD,0],[32,a.brazoI,1]]){
    if(t===0) carne([[x,31,3,13],[x,43,3,3]]);
    if(t===2){carne([[x,31,3,5]]);capa([[x,36,3,2]],'#3c404c');capa([[x,38,3,6],[x+d,44,2,2]],'#aab4c4')}
    capa([[x+(d?-1:0),30,4,t===1?5:4]],tela);
  }
  // Cabeza y orejas
  carne([[18,6,12,1],[16,7,16,2],[15,9,18,16],[16,25,16,2],[19,27,10,1],[13,15,2,5],[33,15,2,5]]);
  const ceja=tono(a.peinado?pelo:piel,.55),linea='#4a2420';
  for(const [x,d] of [[18,0],[26,1]]){
    const dec=a.cara===2||a.cara===3;
    if(dec){R(x+(d?2:0),14,2,1,ceja);R(x+(d?0:2),15,2,1,ceja)} else R(x,14,4,1,ceja);
    if(a.cara===3){R(x,18,4,1,linea);px(x+(d?0:3),17,linea)}
    else{R(x,16,4,4,'#fff');R(x+1,16,2,4,ojo);R(x+1,17,2,2,tono(ojo,.6));px(x+1,16,'#fff');R(x,15,4,1,a.pestanas?linea:tono(piel,.75))}
    if(a.pestanas){px(x+(d?4:-1),15,linea);px(x+(d?4:-1),16,linea)}
    R(x-1,21,3,1,tono(piel,.9));
  }
  R(23,20,2,2,tono(piel,.8));
  if(a.cara===1){R(20,23,8,2,'#fff');R(20,25,8,1,linea);px(19,22,linea);px(28,22,linea)}
  else if(a.cara===3){R(20,22,8,4,linea);R(21,23,6,2,'#fff');R(33,8,2,3,'#8fd8ff')}
  else if(a.cara===4){R(21,24,6,1,linea);px(20,23,linea);px(27,23,linea)}
  else R(21,23,6,1,linea);
  if(a.pecas) for(const [x,y] of [[17,20],[19,21],[18,22],[30,20],[28,21],[29,22]]) px(x,y,tono(piel,.62));
  if(a.cicatriz) for(let i=0;i<5;i++){px(28+(i>>1),11+i,'#b4605a');if(i%2) px(27+(i>>1),11+i,'#e59a92')}
  if(delante.length) capa(delante,pelo,a.peinado===2?(x,y,c)=>(x+y)%2?c:tono(c,1.35):null);
  if(s) capa([[10,46,3,11],[35,46,3,11]],'#2c2f3a');
  let o='';
  for(let y=0;y<H;y++)for(let x=0;x<W;){const c=g[y*W+x];let n=1;while(x+n<W&&g[y*W+x+n]===c)n++;if(c)o+=`<rect x="${x}" y="${y}" width="${n}" height="1" fill="${c}"/>`;x+=n}
  return `<svg viewBox="0 0 48 64" width="${ancho}" height="${ancho*4/3}" shape-rendering="crispEdges" role="img" aria-label="Tu personaje">${o}</svg>`;
}
