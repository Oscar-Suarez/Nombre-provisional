import * as J from './core.js';
import * as P from './plataforma.js';
import {OPCIONES,AVATAR_BASE,dibujar,migrar} from './avatar.js';
const NOMBRE='Nombre provisional';
const PIN_HASH='27027beffa9eb1950db11fff4ba57ea1db77da582b1bd8dc6fd3666cbcae7aed'; // SHA-256; es seguridad solo para pruebas
const MAX_CAMBIOS=3;
const INVITACION_HASH='ffe1a3f918b36c2458c3d3e78703c95c3310aa58e5c2780d08a0e17821f43232';
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');

const S=Object.assign(J.nuevoEstado(), await P.cargar());
S.avatar=migrar(S.avatar);
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let parte='Cuerpo';
const PARTES={Cuerpo:['cuerpo','piel'],Cara:['cara','pestanas','ojos'],Cabello:['peinado','pelo'],Inclusión:['vitiligo','pecas','cicatriz','brazoD','brazoI','piernaD','piernaI','silla'],Ropa:['playera','short','tenis']};
function editor(){
  const ops=PARTES[parte].map(k=>{const o=OPCIONES[k];return `<p>${o.n}</p><div class="fila">${o.v.map((v,i)=>{const col=v[0]==='#';return `<button data-a="ropa:${k}.${i}" class="op${S.avatar[k]===i?' on':''}" aria-pressed="${S.avatar[k]===i}" ${col?`style="background:${v}" aria-label="${o.n} ${i+1}"`:''}>${col?'':v}</button>`}).join('')}</div>`}).join('');
  return `<div class="escena">${dibujar(S.avatar)}</div><input id="nombre" aria-label="Nombre de tu personaje" placeholder="Nombre de tu personaje" maxlength="16" value="${esc(S.avatar.nombre)}">
  <div class="fila partes">${Object.keys(PARTES).map(p=>`<button data-a="parte:${p}" class="op${p===parte?' on':''}">${p}</button>`).join('')}</div>${ops}`;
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
  const puerta = S.invitacion!==INVITACION_HASH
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
  else{ const [a,i]=b.dataset.a.split(':'); ocupado=true; await ACCIONES[a](i); ocupado=false; await P.guardar(S) }
  render();
});
document.addEventListener('input',e=>{ if(e.target.id==='nombre'){ S.avatar.nombre=e.target.value; P.guardar(S) } });
setInterval(()=>{const t=document.getElementById('t'); if(t&&S.inicio) t.textContent=minutos()+' min'},1000);
render();
