// Lo único que depende del navegador. En la app se cambia por AsyncStorage, expo-location y Supabase.
const KEY='gymnido'; // se conserva para no perder el progreso del primer prototipo
export async function cargar(){ try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null} }
export async function guardar(S){ try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){} }
export const ubicar=()=>new Promise((ok,no)=>navigator.geolocation
  ? navigator.geolocation.getCurrentPosition(p=>ok(p.coords),no,{enableHighAccuracy:true,timeout:15000,maximumAge:0})
  : no());
