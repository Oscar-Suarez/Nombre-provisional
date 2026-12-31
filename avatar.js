// Personaje: datos y dibujo pixel art en SVG (reutilizable en la app con react-native-svg).
export const OPCIONES = {
  piel:{n:'Piel',v:['#ffdbb5','#e8b088','#b97a50','#7a4b2e']},
  peinado:{n:'Peinado',v:['Corto','Largo','Mohawk','Calvo']},
  pelo:{n:'Color de pelo',v:['#2b1b12','#8a5a2b','#f2cd60','#d9534f','#64b5f6']},
  playera:{n:'Playera',v:['#7ef0c0','#ef5350','#42a5f5','#ffd166','#eeeeee']},
  short:{n:'Short',v:['#37474f','#1e3a8a','#6d4c41','#8e24aa']},
  tenis:{n:'Tenis',v:['#ffffff','#111111','#ff7043','#66bb6a']}
};
export const AVATAR_BASE={piel:0,peinado:0,pelo:0,playera:0,short:0,tenis:0};

export function dibujar(a){
  const c=k=>OPCIONES[k].v[a[k]];
  const R=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  const p=c('pelo');
  const pelo=[
    R(4,1,8,2,p)+R(4,3,1,2,p),
    R(4,1,8,2,p)+R(3,2,2,9,p)+R(11,2,2,9,p),
    R(7,0,2,3,p), ''
  ][a.peinado];
  return `<svg viewBox="0 0 16 24" width="144" height="216" shape-rendering="crispEdges" role="img" aria-label="Tu personaje">`
    +R(4,2,8,8,c('piel'))+pelo+R(6,5,1,2,'#222')+R(9,5,1,2,'#222')+R(7,8,2,1,'#8d4a43')
    +R(4,10,8,7,c('playera'))+R(2,10,2,3,c('playera'))+R(12,10,2,3,c('playera'))
    +R(2,13,2,4,c('piel'))+R(12,13,2,4,c('piel'))
    +R(4,17,8,3,c('short'))+R(5,20,2,2,c('piel'))+R(9,20,2,2,c('piel'))
    +R(4,22,3,2,c('tenis'))+R(9,22,3,2,c('tenis'))+'</svg>';
}
