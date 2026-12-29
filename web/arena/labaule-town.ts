// The houses that look over the canal at La Baule. They were built in one go in the seventies: white render
// under steep slate with a line of red tiles on the ridge, a balcony on the upper floor behind shutters the colour
// of wine, chimneys on the end walls and a garage squeezed in between. Their ground plan comes with the survey,
// this is the side that shows between the trunks of the cypresses. The street over there lies a metre and a half above the lawn.
import type {Body} from './body'
import {courses,Face} from './joinery'
import {paint} from './surfaces'

// Middle of the front, which way it looks, its length, and which of the two kinds: 2 has an upper floor.
const row:readonly (readonly [number,number,number,number,1|2])[]=[[-109.7,14,1.46,9.4,1],[-113.1,25.2,1.43,8.4,2],[-114.4,34.6,1.43,8.2,2],[-116.2,44.9,1.46,9.0,1],[-117.1,55.4,1.48,8.6,2],[-107.1,-1.2,1.46,7.8,2],
 [-112.6,-35.4,1.48,8.8,2],[-110.6,-22.2,2.12,7.6,1],[-100.8,-16.2,3.0,8.8,2],[-110.9,-53.2,1.32,8.0,2],[-104.0,-64.6,.66,7.2,1],[-94.6,-66.1,.06,8.2,2],[-113.4,-87.4,1.05,9.2,1],
 // Those that look through the trees behind the second screen.
 [-94.2,-120.6,.86,8.6,2],[-86.6,-129.4,.74,8.2,2],[-76.2,-134.6,.60,8.8,2],[-63.4,-140.8,.52,8.4,2],[-52.0,-143.6,.40,9.0,1]]
export function houses(b:Body,low:boolean,r:()=>number){
 // Over the boxes at the gate end one sees a white block of flats of the sixties, nine hundred metres off near the beach: a floor of balconies in shade
 // over a white parapet, twelve times, and the house of the lift on top. Beside it the flat roof of a lower one.
 for(const [x,z,W,n,D] of [[152,822,23,12,13],[262,840,46,7,12]] as const){
  const f=new Face(b,x,2,z,Math.PI+.17),w=paint('render',0xe4e2dc),d=paint('render',0x6f757c)
  f.box(d,-W/2+.3,W/2-.3,0,n*2.9,-D,-1.3,'b');f.box(w,-W/2-.1,-W/2+.5,0,n*2.9+.8,-D,0,'b');f.box(w,W/2-.5,W/2+.1,0,n*2.9+.8,-D,0,'b');f.box(w,-W*.06,W*.06,0,n*2.9+.8,-D,-.1,'b')
  for(let i=0;i<=n;i++)f.box(w,-W/2,W/2,i*2.9-.2,i*2.9+.85,-1.4,0,'');f.box(w,-W/2,W/2,n*2.9,n*2.9+.8,-D,-.1,'b');f.box(w,-W*.16,W*.14,n*2.9+.8,n*2.9+3.6,-D*.7,-D*.25,'b')
 }
 const wine=paint('timber',0x86292c),frame=paint('fibre',0xf4f2ea),dark=paint('glass',0x2b363c),ridge=paint('brick',0x5d4238)
 const roof=(f:Face,W:number,e:number,rise:number,D:number,tiles:ReturnType<typeof paint>,wall:ReturnType<typeof paint>)=>{
  const top=e+rise,q=.32,drop=q*rise/(D/2)
  courses(b,tiles,f.at(-W/2-.06,e-drop,q),f.at(W/2+.06,e-drop,q),f.at(W/2+.06,top,-D/2),f.at(-W/2-.06,top,-D/2),low?1.9:.46);courses(b,tiles,f.at(W/2+.06,e-drop,-D-q),f.at(-W/2-.06,e-drop,-D-q),f.at(-W/2-.06,top,-D/2),f.at(W/2+.06,top,-D/2),low?6:1.9)
  f.box(ridge,-W/2-.08,W/2+.08,top-.05,top+.09,-D/2-.13,-D/2+.13,'kb');f.box(frame,-W/2,W/2,e-drop-.13,e-drop+.01,q-.02,q+.08,'')
  for(const s of [-1,1]){const A=f.at(s*W/2,e,0),C=f.at(s*W/2,e,-D),T=f.at(s*W/2,top-.06,-D/2);s>0?b.tri(wall,A,C,T,f.way(0,1)):b.tri(wall,C,A,T,f.way(0,1))}
 }
 row.forEach(([x,z,yaw,W,floors],i)=>{
  const f=new Face(b,x,1.35,z,yaw),wall=paint('render',[0xf3f0e7,0xeee8da,0xf5f3ec][i%3]),tiles=paint('slate',[0x3b4047,0x43484f,0x353a41][(i*2)%3]),D=8.8,e=floors===2?5.4:3.3,rise=(floors===2?3.6:3.3)+.35*(i%3)
  f.box(wall,-W/2,W/2,-1.6,e,-D,0,'');roof(f,W,e,rise,D,tiles,wall)
  // A chimney on one end wall, two pots on it, and who has it an aerial beside.
  const c=i%2?W/2-.55:-W/2+.55;f.box(wall,c-.55,c+.55,e+rise-1.2,e+rise+.95,-D/2-.42,-D/2+.42,'b');if(!low){for(const d of [-.24,.24])f.box(ridge,c+d-.12,c+d+.12,e+rise+.95,e+rise+1.25,-D/2-.12,-D/2+.12,'b');if(i%3!==1){b.bar(paint('steel',0x9ea3a4),f.at(-c*.6,e+rise-.2,-D/2),f.at(-c*.6,e+rise+2.3,-D/2),.035,.035);for(const v of [1.6,1.9,2.2])b.bar(paint('steel',0x9ea3a4),f.at(-c*.6-.4,e+rise+v,-D/2),f.at(-c*.6+.4,e+rise+v,-D/2),.02,.02)}}
  // Window in the roof, a bit open on some.
  const sky=i%2?-W*.12:W*.2;for(const u of floors===1?[sky,sky+2.1]:[sky]){const t0=.42,t1=.66,P=(du:number,t:number,o:number)=>f.at(u+du,e+rise*t+o*.7,-D/2*t+o*.7);b.quad(dark,P(-.42,t0,.07),P(.42,t0,.07),P(.42,t1,.07),P(-.42,t1,.07))}
  const shut=(u:number,v:number,w:number,h:number,open:boolean)=>{if(!open){f.box(wine,u-w/2,u+w/2,v,v+h,.0,.05,'kb');if(!low)f.box(paint('render',0x4d181b),u-.015,u+.015,v,v+h,.05,.056,'krltb')}else{f.box(dark,u-w/2,u+w/2,v,v+h,.0,.02,'kb');f.box(frame,u-.04,u+.04,v,v+h,.02,.05,'kb');for(const s of [-1,1])f.box(wine,u+s*(w*.75)-w*.24,u+s*(w*.75)+w*.24,v,v+h,.0,.06,'kb')}}
  if(floors===2){
   const u=(i%2?-1:1)*W*.12,w=W*.62;f.box(wall,u-w/2,u+w/2,2.55,2.72,0,1.25,'k');shut(u-w*.18,2.75,1.75,2.1,r()<.45);if(W>8.3)shut(u+w*.62<W/2-.7?u+w*.62:u-w*.66,3.35,.8,1.15,false)
   if(low)f.box(wine,u-w/2,u+w/2,2.85,3.62,1.18,1.22,'kb');else{for(const v of [2.82,3.62])f.box(wine,u-w/2,u+w/2,v,v+.07,1.17,1.23,'k');for(let q=0;q<=22;q++)f.box(wine,u-w/2+w*q/22-.022,u-w/2+w*q/22+.022,2.85,3.62,1.185,1.215,'ktb');for(const s of [-1,1])f.box(wine,u+s*w/2-.02,u+s*w/2+.02,2.82,3.68,0,1.2,'k')}
   shut(u-w*.2,.15,1.9,2.15,true)
   // A striped awning over the terrace, half of the houses have it out.
   if(r()<.5)for(let q=0,n=low?2:9;q<n;q++){const a=u-w/2+w*q/n,c=u-w/2+w*(q+1)/n;b.quad(paint('canvas',q%2?0xf0ece0:0xc98a45),f.at(a,1.95,2.3),f.at(c,1.95,2.3),f.at(c,2.5,.05),f.at(a,2.5,.05),[1,0,0])}
  }else{shut(-W*.22,.15,1.9,2.15,r()<.6);shut(W*.24,1.0,1.1,1.15,r()<.5)}
  // The garage beside it, set back, with a roof of its own.
  const g=f.turned(W/2+1.75,0,-1.6,0);g.box(wall,-1.75,1.75,-1.6,2.3,-5.2,0,'l');roof(g,3.5,2.3,2.4,5.2,tiles,wall);g.box(paint('fibre',i%3?0xe9e6dc:0x86292c),-1.2,1.2,0,2.05,0,.04,'kb')
 })
}
