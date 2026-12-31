// Reglas del juego. Sin DOM ni navegador: se reutiliza tal cual en React Native.
export const RAREZAS = {
  comun:{n:'Común',p:60,c:'#cfd8dc',pets:{'🐢':'Tortuflex','🐸':'Sentarrana','🐌':'Lentopress'}},
  raro:{n:'Raro',p:25,c:'#64b5f6',pets:{'🦊':'Zorrobics','🦉':'Buhorpee'}},
  epico:{n:'Épico',p:12,c:'#ce93d8',pets:{'🦄':'Unipower','🦖':'Rexpeso'}},
  legend:{n:'Legendario',p:3,c:'#ffd166',pets:{'🐉':'Dragonzote'}}
};
export const nuevoEstado = ()=>({gym:null,inicio:null,ultimo:null,racha:0,monedas:0,visitas:0,huevos:[],album:{},
  sinRaro:0,sinLegend:0,casa:{muebles:[]},jardin:{plantas:[]}});

export function darHuevo(S){
  let r=Math.random()*100,k;
  for(k in RAREZAS){ r-=RAREZAS[k].p; if(r<0) break; }
  if(S.sinLegend>=39) k='legend'; else if(S.sinRaro>=9 && k==='comun') k='raro';
  S.sinRaro = k==='comun'?S.sinRaro+1:0;
  S.sinLegend = k==='legend'?0:S.sinLegend+1;
  S.huevos.push({v:0,r:k});
}
export const incubar = S=>S.huevos.forEach(h=>h.v=Math.min(2,h.v+1));

export function cobrar(S,min,hoy,sinLimite){
  if(min<30) return `Fueron ${min} min. Se necesitan 30 para premiar.`;
  if(!sinLimite && S.ultimo===hoy) return 'Ya cobraste la visita de hoy.';
  if(S.ultimo!==hoy) S.racha = S.ultimo!==null && hoy-S.ultimo<=3 ? S.racha+1 : 1; // 2 días de descanso
  S.ultimo=hoy; S.visitas++;
  const oro=min>=45?100:60; S.monedas+=oro;
  if(min>=45) incubar(S);
  if(min>=60) darHuevo(S);
  return `+${oro} monedas.`+(min>=60?' ¡Ganaste un huevo!':'');
}
export function abrir(S,i){
  const [h]=S.huevos.splice(i,1), R=RAREZAS[h.r], ids=Object.keys(R.pets);
  const id=ids[Math.random()*ids.length|0];
  S.album[id]=(S.album[id]||0)+1;
  return `¡Nació ${R.pets[id]}! Rareza: ${R.n}.`;
}
export function metros(a,b){
  const r=Math.PI/180;
  const h=Math.sin((b.latitude-a.latitude)*r/2)**2+Math.cos(a.latitude*r)*Math.cos(b.latitude*r)*Math.sin((b.longitude-a.longitude)*r/2)**2;
  return 12742000*Math.asin(Math.sqrt(h));
}
