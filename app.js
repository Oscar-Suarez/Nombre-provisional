import * as J from './core.js';
import * as P from './plataforma.js';
import {OPCIONES,AVATAR_BASE,dibujar,migrar,icono} from './avatar.js?v=4';
const NOMBRE='Nombre provisional';
const PIN_HASH='27027beffa9eb1950db11fff4ba57ea1db77da582b1bd8dc6fd3666cbcae7aed'; // SHA-256; es seguridad solo para pruebas
const MAX_CAMBIOS=3;
const PEDIR_INVITACION=false; // poner en true para volver a pedir el código
const INVITACION_HASH='ffe1a3f918b36c2458c3d3e78703c95c3310aa58e5c2780d08a0e17821f43232';
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');

const S=Object.assign(J.nuevoEstado(), await P.cargar());
S.avatar=migrar(S.avatar);
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let parte='Cuerpo';
const PARTES={Cuerpo:['cuerpo','piel'],Cara:['cara','ojos'],'Características':['brazoD','brazoI','piernaD','piernaI','silla'],Cabello:['peinado','pelo'],Ropa:['sup','inf','playera','short'],Accesorios:['gorro','lentes','buds','muneca','guantes','cinto']};
const TITULOS={sup:'Prenda superior',inf:'Prenda inferior',gorro:'Cabeza',lentes:'Lentes',buds:'Auriculares',muneca:'Muñeca',guantes:'Guantes',cinto:'Cinturón',cuerpo:'Cuerpo',piel:'Tono de piel',brazoD:'Brazo derecho',brazoI:'Brazo izquierdo',piernaD:'Pierna derecha',piernaI:'Pierna izquierda',ojos:'Color de ojos',pelo:'Color de cabello',playera:'Color del top (cuerpo B)',short:'Color del short'};
const EXTRAS={silla:'Silla de ruedas'};
function opcion(k,v,i,texto){
  const on=S.avatar[k]===v, color=typeof v==='string'&&v[0]==='#', idx=color||k==='cuerpo'?i:v;
  const sel=on||S.avatar[k]===idx;
  const dentro=color?'':texto??(/^(brazo|pierna)/.test(k)&&v>1?icono(k,v):null)??dibujar({...S.avatar,[k]:idx},{alto:['cara','peinado','gorro','lentes','buds'].includes(k)?64:84,cabeza:['cara','peinado','gorro','lentes','buds'].includes(k)});
  return `<button data-a="ropa:${k}.${idx}" class="op${sel?' on':''}" aria-pressed="${sel}" aria-label="${TITULOS[k]||texto||k} ${i+1}" ${color?`style="background:${v}"`:''}>${dentro}</button>`;
}
const fila=(t,h)=>`${t?`<p>${t}</p>`:''}<div class="fila">${h}</div>`;
function editor(){
  const ops=PARTES[parte].filter(k=>!EXTRAS[k]).map(k=>{
    const v=OPCIONES[k];
    if(k==='cara') return fila('Tipo A',v.slice(0,5).map((x,i)=>opcion(k,x,i)).join(''))+fila('Tipo B',v.slice(5).map((x,i)=>opcion(k,x,i+5)).join(''));
    return fila(TITULOS[k],v.map((x,i)=>opcion(k,x,i)).join(''));
  }).join('');
  const extras=parte==='Características'?fila('Detalles',Object.entries(EXTRAS).map(([k,t])=>`<button data-a="ropa:${k}.${S.avatar[k]?0:1}" class="op${S.avatar[k]?' on':''}" aria-pressed="${!!S.avatar[k]}">${t}</button>`).join('')):'';
  const p=Object.keys(PARTES),n=p.indexOf(parte);
  return `<div class="editor"><div class="lado"><div class="escena">${dibujar(S.avatar)}</div><input id="nombre" aria-label="Nombre de tu personaje" placeholder="Nombre de tu personaje" maxlength="16" value="${esc(S.avatar.nombre)}"></div>
  <div><div class="menu">${p.map((x,i)=>`<button data-a="parte:${x}" class="${x===parte?'on':''}"><b>${i+1}</b>${x}</button>`).join('')}</div>${ops}${extras}
  <div class="pasos">${n?btn('Anterior','parte:'+p[n-1]):''}${n<p.length-1?btn('Siguiente','parte:'+p[n+1]):''}</div></div></div>`;
}
let vista='Gym', msg='', ocupado=false;
const hoy=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5};
const minutos=()=>Math.floor((Date.now()-S.inicio)/60000);
const btn=(t,a)=>`<button data-a="${a}">${t}</button>`;

async function enGym(){
  if(S.dev && S.sinGps) return true;
  try{
    const c=await P.ubicar(), d=J.metros(S.gym,c);
    if(d<=100+Math.min(c.accuracy,50)) return true;
    msg=`Estás a ${Math.round(d)} m de tu gym.`;
  }catch(e){ msg='No pude leer tu ubicación. Activa el permiso.' }
  return false;
}
const ACCIONES={
  async invitar(){
    const h=await sha(document.getElementById('codigo').value.trim().toUpperCase());
    if(h===INVITACION_HASH){ S.invitacion=h; msg='' } else msg='Ese código no es válido.';
  },
  invitado(){ S.sesion=true; msg='' },
  ropa(x){ const [k,i]=x.split('.'); S.avatar[k]=+i; msg='' },
  parte(p){ parte=p },
  crear(){ if(!S.avatar.nombre.trim()){ msg='Escribe el nombre de tu personaje.'; return } S.avatar.listo=true; vista='Gym'; msg='' },
  async registrar(){
    const cambio=!!S.gym;
    if(cambio && !S.dev && (S.cambios||0)>=MAX_CAMBIOS){ msg='Ya usaste tus 3 cambios de gym.'; return }
    if(S.dev && S.sinGps){ S.gym={latitude:0,longitude:0}; return }
    try{const c=await P.ubicar(); S.gym={latitude:c.latitude,longitude:c.longitude}; if(cambio && !S.dev) S.cambios=(S.cambios||0)+1; msg='Gym guardado.'}
    catch(e){ msg='No pude leer tu ubicación. Activa el permiso.' }
  },
  async entrar(){ if(await enGym()){ S.inicio=Date.now(); msg='' } },
  async salir(){
    const m=minutos();
    if(m>=30 && !await enGym()) return;
    msg=J.cobrar(S,m,hoy(),S.dev); S.inicio=null;
  },
  cancelar(){ S.inicio=null },
  abrir(i){ msg=J.abrir(S,+i) },
  async login(){ if(await sha(prompt('PIN de desarrollador')||'')===PIN_HASH){ S.dev=true; vista='Dev'; msg='' } else msg='PIN incorrecto.' },
  logout(){ S.dev=false; S.sinGps=false; vista='Gym' },
  monedas(){ S.monedas+=500; msg='+500 monedas.' },
  huevo(){ J.darHuevo(S); msg='Huevo agregado.' },
  incubar(){ J.incubar(S); msg='Huevos incubados.' },
  tiempo(){ if(S.inicio){ S.inicio-=15*60000; msg='+15 min a la sesión.' } else msg='Primero haz check-in.' },
  gps(){ S.sinGps=!S.sinGps },
  reiniciar(){ if(confirm('¿Borrar todo el progreso?')){ Object.assign(S,J.nuevoEstado(),{cambios:0,avatar:{...AVATAR_BASE}}); msg='Progreso borrado.' } }
};
const VISTAS={
  Personaje:()=>`<h2>Personaje</h2>`+editor(),
  Gym:()=>`<h1>${NOMBRE}</h1>
   <div class="grid"><div class="card">🔥 Racha: ${S.racha}</div><div class="card">🪙 ${S.monedas}</div></div>
   ${!S.gym?'<p>Párate dentro de tu gym y guárdalo.</p>'+btn('Guardar mi gym','registrar')
   :S.inicio?`<div class="big" id="t">${minutos()} min</div><p>30 min: 60 monedas. 45: 100 e incubas. 60: además un huevo.</p>${btn('Terminar y cobrar','salir')}${btn('Cancelar sesión','cancelar')}`
   :`<div class="pet" style="text-align:center">🥚</div>${btn('Hacer check-in','entrar')}${btn(`Cambiar mi gym (quedan ${MAX_CAMBIOS-(S.cambios||0)})`,'registrar')}`}
   ${S.dev?'':btn('Entrar como desarrollador','login')}`,
  Huevos:()=>`<h2>Incubadora</h2><div class="grid">${S.huevos.map((h,i)=>`<div class="card"><div class="egg" style="${h.v>=2?`box-shadow:0 0 22px 6px ${J.RAREZAS[h.r].c}`:''}">${['','ϟ','ϟϟ'][h.v]}</div>${h.v>=2?btn('Abrir','abrir:'+i):`Faltan ${2-h.v} visitas`}</div>`).join('')||'<p>Quédate 1 hora en el gym para ganar un huevo.</p>'}</div>`,
  Álbum:()=>`<h2>Álbum</h2><div class="grid">${Object.values(J.RAREZAS).flatMap(R=>Object.entries(R.pets).map(([p,n])=>`<div class="card" style="border-top:5px solid ${R.c}"><div class="pet" style="${S.album[p]?'':'filter:brightness(0);opacity:.5'}">${p}</div>${S.album[p]?`${n} x${S.album[p]}`:'???'}<br>${R.n}</div>`)).join('')}</div>`,
  Casa:()=>`<h2>Casa y jardín</h2><p>Próximamente: casa, jardín y tienda.</p>`, // módulo futuro
  Dev:()=>`<h2>Herramientas</h2><p>🪙 ${S.monedas}</p>${btn('Sumar 500 monedas','monedas')}${btn('Dar un huevo','huevo')}${btn('Incubar huevos','incubar')}${btn('Sumar 15 min a la sesión','tiempo')}${btn('GPS: '+(S.sinGps?'ignorado':'activo'),'gps')}${btn('Borrar progreso','reiniciar')}${btn('Salir del modo desarrollador','logout')}`
};
function render(){
  // Puertas de entrada: invitación y luego inicio de sesión
  const puerta = PEDIR_INVITACION && S.invitacion!==INVITACION_HASH
    ? `<h1>Código de invitación</h1><p>Esta prueba es solo por invitación.</p><input id="codigo" aria-label="Código de invitación" maxlength="8" autocomplete="off" autocapitalize="characters">${btn('Entrar','invitar')}`
    : !S.sesion ? `<h1>${NOMBRE}</h1><p>Pronto podrás entrar con Google y sincronizar tu progreso.</p>${btn('Continuar sin cuenta','invitado')}` : '';
  const crear=!puerta && !S.avatar.listo;
  nav.hidden=!!puerta||crear;
  if(crear){ app.innerHTML=`<h2>Crea tu personaje</h2>`+editor()+btn('Empezar a jugar','crear')+`<p role="status" style="color:var(--sun)">${msg}</p>`; return }
  if(puerta){ app.innerHTML=puerta+`<p role="status" style="color:var(--sun)">${msg}</p>`; return }
  const tabs=Object.keys(VISTAS).filter(v=>v!=='Dev'||S.dev);
  app.innerHTML=VISTAS[vista]()+`<p role="status" style="color:var(--sun)">${msg}</p>`;
  nav.innerHTML=tabs.map(v=>`<button class="${v===vista?'on':''}" data-v="${v}">${v}</button>`).join('');
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('button'); if(!b||ocupado) return;
  if(b.dataset.v){ vista=b.dataset.v; msg='' }
  else{ const [a,i]=b.dataset.a.split(':'); ocupado=true; try{ await ACCIONES[a](i) } finally{ ocupado=false } await P.guardar(S) }
  render();
});
document.addEventListener('input',e=>{ if(e.target.id==='nombre'){ S.avatar.nombre=e.target.value; P.guardar(S) } });
setInterval(()=>{const t=document.getElementById('t'); if(t&&S.inicio) t.textContent=minutos()+' min'},1000);
render();
