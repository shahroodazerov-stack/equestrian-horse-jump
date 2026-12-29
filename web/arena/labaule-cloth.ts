// What is printed at La Baule: the green, blue and white boards round the lawn, the band over the far stand, the pale
// sign of the entrance, the wall that the riders are photographed against, the letters on the glass of the press.
// The name of the show is the real one. The firms are invented (sponsors.ts) and stand where those of the real show stand.
import {rand} from '../mesh'
import {stroke,type Dots} from './chantilly-cloth'
import {Cloths as Sheet,word,type Pen} from './real/cloth'
import {boardsAt} from './sponsors'

const {PI,cos,floor,max,min,sin}=Math
export const colours={green:'#0b5a3c',blue:'#1c3c86',night:'#14213c',white:'#f2f3f1',gold:'#c9a54e',olive:'#dcd6ba'}
const W=4096,H=1024
const at:Record<string,readonly [number,number,number,number,number]>={
 stand:[0,0,4096,104,38],far:[0,106,4096,104,38],north:[0,212,4096,104,38],west:[0,318,4096,104,38],band:[0,424,4096,120,42],
 green:[0,548,1024,60,12],name:[1030,548,1500,112,0],press:[0,614,1000,380,8],arch:[1030,666,1100,330,0],crest:[2140,666,300,350,0],cube:[2450,666,250,250,0],tall:[2710,548,250,470,0],letters:[2970,548,1120,230,0],booth:[2970,784,1120,150,0],sign:[2970,938,480,84,0],ramp:[3456,938,84,84,0]}
const box=(c:Pen,x:number,y:number,w:number,h:number,ink:string)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
// Five stars in a row: the rank of the show.
export function stars(c:Pen,x:number,y:number,r:number,ink:string,n=5,gap=2.9){c.fillStyle=ink;for(let k=0;k<n;k++){c.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?r*.42:r;c.lineTo(x+k*r*gap+q*cos(a),y+q*sin(a))}c.fill()}}
// The name of the town as its flags carry it, in the hand of whoever painted it: a wave under a sail of letters.
const hand:readonly (readonly Dots[])[]=[
 [[[.55,-2.2],[.35,-1.1],[.12,-.05],[.75,.05],[1.25,-.25]]],[[[2.0,-.9],[1.6,-1.0],[1.3,-.45],[1.45,-.02],[1.85,-.35],[2.05,-.9],[2.0,-.2],[2.25,-.05]]],
 [[[3.35,-2.1],[3.1,-1.0],[2.95,0]],[[3.0,-2.0],[3.9,-2.3],[4.2,-1.8],[3.5,-1.25],[4.15,-.95],[4.1,-.2],[3.4,.08],[2.95,0]]],[[[5.2,-.9],[4.8,-1.0],[4.5,-.45],[4.65,-.02],[5.05,-.35],[5.25,-.9],[5.2,-.2],[5.45,-.05]]],
 [[[5.7,-.95],[5.65,-.3],[5.95,0],[6.35,-.45],[6.45,-.95],[6.4,-.2],[6.65,-.05]]],[[[7.3,-2.3],[7.05,-1.2],[6.95,-.1],[7.2,0]]],[[[7.55,-.45],[8.1,-.7],[7.95,-1.0],[7.55,-.6],[7.6,-.05],[8.0,0],[8.5,-.3]]]]
export const town=(c:Pen,x:number,y:number,s:number,ink:string,w=.17)=>{for(const l of hand)for(const p of l)stroke(c,p.map(([a,b])=>[x+(a-b*.10)*s,y+b*s] as const),w*s,ink,.6)}
// The shield of the show: a horse over a fence between two poles of colour.
export function shield(c:Pen,x:number,y:number,s:number,paper=colours.white,ink=colours.blue){
 c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=paper;c.beginPath();c.moveTo(-.42,-.5);c.lineTo(.42,-.5);c.lineTo(.42,.18);c.quadraticCurveTo(.40,.42,0,.56);c.quadraticCurveTo(-.40,.42,-.42,.18);c.closePath();c.fill();c.strokeStyle=ink;c.lineWidth=.022;c.stroke()
 stars(c,-.23,-.38,.034,ink,5,3.35);box(c,-.33,.22,.66,.035,'#c0272d');box(c,-.33,.30,.66,.035,ink);for(const u of [-.34,.31])box(c,u,.02,.035,.36,ink);c.restore()
 const P=(l:Dots)=>l.map(([a,b])=>[x+a*s,y+b*s] as const);for(const [l,w] of [[[[-.27,.10],[-.12,-.04],[.06,-.10],[.17,-.20],[.23,-.27]],.085],[[[.23,-.27],[.31,-.22],[.33,-.15]],.05],[[[.06,-.08],[.20,-.06],[.17,.04]],.034],[[[.02,-.06],[.13,-.01],[.09,.07]],.032],[[[-.24,.08],[-.33,.15],[-.30,.21]],.036],[[[-.20,.07],[-.27,.17],[-.22,.21]],.034],[[[-.27,.08],[-.35,.04],[-.37,.10]],.02],[[[-.02,-.10],[.02,-.22],[.09,-.25]],.06],[[[-.02,-.10],[.05,-.04],[.02,.02]],.03]] as [Dots,number][])stroke(c,P(l),w*s,ink,.3);c.fillStyle=ink;c.beginPath();c.arc(x+.09*s,y-.29*s,.042*s,0,7);c.fill()
}
// A helm in gold, the mark of the house whose name stands on most boards.
const helm=(c:Pen,x:number,y:number,r:number,ink:string)=>{c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=r*.16;c.beginPath();c.arc(x,y,r*.62,0,7);c.stroke();for(let k=0;k<8;k++){const a=k*PI/4;c.beginPath();c.moveTo(x+r*.15*cos(a),y+r*.15*sin(a));c.lineTo(x+r*cos(a),y+r*sin(a));c.stroke()}c.beginPath();c.arc(x,y,r*.2,0,7);c.fill()}
type Cell=readonly [kind:'house'|'town'|'show'|'firm'|'plain',paper:string,ink:string,wide:number,firm?:number]
const {green,blue,night,white,gold}=colours
function strip(c:Pen,w:number,h:number,order:readonly Cell[],seed:number,edge=''){
 const r=rand(seed),firms=boardsAt(13);let x=0,i=0
 while(x<w-2){
  const [kind,paper,ink,wide,n=0]=order[i++%order.length],left=w-x,W_=left<h*wide*1.45?left:h*wide,f=firms[n%firms.length];c.save();c.beginPath();c.rect(x,0,W_,h);c.clip();box(c,x,0,W_,h,paper)
  if(kind==='house')for(const u of W_>h*5.4?[.27,.75]:[.5]){const t=h*.30;helm(c,x+W_*u,h*.27,h*.15,ink);word(c,f.name,x+W_*u,h*.80,t,ink,.10,'center','700')}
  else if(kind==='town'){town(c,x+W_*.5-h*1.35,h*.74,h*.27,ink,.19)}
  else if(kind==='show'){word(c,'LA BAULE',x+W_/2,h*.37,h*.25,ink,.05,'center','600');stars(c,x+W_/2-h*.29,h*.54,h*.05,ink);word(c,'OFFICIEL DE FRANCE',x+W_/2,h*.84,h*.17,ink,.03,'center','600');if(W_>h*4)for(const u of [-1,1])shield(c,x+W_/2+u*h*1.95,h*.5,h*.74)}
  else if(kind==='firm'){const big=f.name,k=big.length>12?.26:.33;word(c,big,x+W_/2,h*(f.line?.56:.64),h*k,ink,big===big.toUpperCase()?.05:0,'center',n%2?'700':'600');if(f.line)word(c,f.line,x+W_/2,h*.82,h*.17,ink,.04,'center','500')}
  c.restore();box(c,x+W_-2,0,2,h,'rgba(0,0,0,.42)');box(c,x,0,1.5,h,'rgba(255,255,255,.16)');x+=W_
 }
 // Sun, rain and forty horses a day: folds between the ties, and earth along the foot.
 for(let k=0;k<130;k++){const X=w*r(),q=8+34*r(),g=c.createLinearGradient(X-q,0,X+q,h*(r()-.5));g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,r()<.55?`rgba(0,8,14,${.04+.10*r()})`:`rgba(255,255,255,${.03+.05*r()})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(X-q,0,2*q,h)}
 const g=c.createLinearGradient(0,h*.74,0,h);g.addColorStop(0,'rgba(120,116,70,0)');g.addColorStop(1,'rgba(120,116,70,.24)');c.fillStyle=g;c.fillRect(0,h*.7,w,h*.3);if(edge)box(c,0,0,w,h*.10,edge)
}
const G:Cell=['house',green,gold,7.6],S:Cell=['show',blue,white,5.4],T_:Cell=['town',blue,white,3.6],P:Cell=['firm',white,blue,4.4,2],Q:Cell=['firm',white,night,4.2,1],R:Cell=['firm',white,green,4.6,3],N:Cell=['firm',night,white,4.6,4],B:Cell=['firm',blue,white,4.6,3]
const art:Record<string,(c:Pen,w:number,h:number)=>void>={
 // One white cloth from end to end before the big stand, small marks on it in blue and sea green, and more white than print.
 stand:(c,w,h)=>{
  const r=rand(31),f=boardsAt(13),sea='#2a8f8a',sky='#1f63c4';box(c,0,0,w,h,'#f6f4f6')
  const marks:((x:number)=>void)[]=[
   x=>{box(c,x-h*1.25,h*.20,h*.62,h*.62,sky);c.strokeStyle='#f6f4f6';c.lineWidth=h*.06;c.beginPath();c.arc(x-h*.94,h*.51,h*.18,.4,5.6);c.stroke();word(c,f[2].name,x-h*.50,h*.49,h*.24,night,.02,'left','600');if(f[2].line)word(c,f[2].line,x-h*.50,h*.78,h*.22,sky,.02,'left','600')},
   x=>{word(c,f[1].name.toLowerCase(),x,h*.60,h*.21,'#4a4f5c',.02,'center','500')},
   x=>{c.strokeStyle=sky;c.lineWidth=h*.09;for(const o of [0,.22]){c.beginPath();c.arc(x-h*(1.02-o),h*.52,h*.34,-.9,.9);c.stroke()}for(const [y,t] of [[.40,f[3].name],[.70,f[3].line??'']] as const)word(c,t,x-h*.30,h*y,h*.20,night,.04,'left','600')},
   x=>{c.fillStyle=sea;for(const v of [.22,.46,.70])c.fillRect(x-h*.92,h*v,h*.40,h*.15);word(c,f[4].name,x-h*.34,h*.66,h*.36,'#39434d',0,'left','600')},
   x=>{town(c,x-h*1.3,h*.72,h*.25,blue,.17)}]
  let x=h*2.2;for(let i=0;x<w-h*2;i++){marks[[0,3,1,2,0,3,1,4][i%8]](x);x+=h*(i%8===7?5.4:4.7)}
  // Joins of the cloth, slack between the ties, and what the mower throws against its foot.
  for(let X=h*3.4;X<w;X+=h*3.37)box(c,X,0,1,h,'rgba(60,60,80,.30)');for(let k=0;k<150;k++){const X=w*r(),q=6+30*r(),g=c.createLinearGradient(X-q,0,X+q,h*(r()-.5));g.addColorStop(0,'rgba(40,44,70,0)');g.addColorStop(.5,r()<.6?`rgba(40,44,70,${.03+.07*r()})`:`rgba(255,255,255,${.10+.2*r()})`);g.addColorStop(1,'rgba(40,44,70,0)');c.fillStyle=g;c.fillRect(X-q,0,2*q,h)}
  const g=c.createLinearGradient(0,h*.72,0,h);g.addColorStop(0,'rgba(116,120,66,0)');g.addColorStop(1,'rgba(106,112,58,.34)');c.fillStyle=g;c.fillRect(0,h*.7,w,h*.3)},
 far:(c,w,h)=>strip(c,w,h,[S,G,G,G,S,Q,B,G],37),north:(c,w,h)=>strip(c,w,h,[G,T_,R,T_,G,G,T_,P],41),west:(c,w,h)=>strip(c,w,h,[G,G,G,N,G,G],43),
 band:(c,w,h)=>strip(c,w,h,[G,G,Q,Q,G,B,G,P],47),
 green:(c,w,h)=>{const r=rand(5);box(c,0,0,w,h,'#0d5238');for(let k=0;k<70;k++)box(c,w*r(),0,3+16*r(),h,r()<.5?`rgba(0,10,4,${.05+.12*r()})`:`rgba(255,255,255,${.02+.04*r()})`)},
 name:(c,w,h)=>{box(c,0,0,w,h,'#dfe6e8');word(c,'JUMPING INTERNATIONAL DE LA BAULE',w/2,h*.72,h*.40,'#3c4b58',.10,'center','600')},
 press:(c,w,h)=>{box(c,0,0,w,h,'#f0f1ef');const f=boardsAt(13);for(let j=0;j<9;j++)for(let i=0;i<11;i++){const x=w*(i+.5)/11,y=h*(j+.62)/9;(i+j)%2?town(c,x-w*.026,y,h*.0125,'#53607c',.22):word(c,f[(i+2*j)%f.length].name,x,y,h*.023,'#53607c',.08,'center','600')}for(let i=1;i<4;i++)box(c,w*i/4-1,0,2,h,'rgba(30,40,50,.20)')},
 arch:(c,w,h)=>{box(c,0,0,w,h,colours.olive);for(let k=0;k<5;k++)box(c,w*(k+.5)/5,0,2,h,'rgba(60,70,40,.12)');word(c,'LA BAULE',w/2,h*.40,h*.22,blue,.10,'center','500');stars(c,w/2-h*.38,h*.55,h*.045,white,5,4.2);word(c,'OFFICIEL DE FRANCE',w/2,h*.80,h*.125,blue,.06,'center','500')},
 crest:(c,w,h)=>{box(c,0,0,w,h,'#0b7c5a');shield(c,w/2,h*.45,h*.72,white,green);word(c,'LA BAULE',w/2,h*.955,h*.075,white,.12,'center')},
 cube:(c,w,h)=>{box(c,0,0,w,h,night);helm(c,w/2,h*.30,h*.13,white);word(c,boardsAt(13)[0].name,w/2,h*.62,h*.10,white,.06,'center','700');box(c,w*.2,h*.70,w*.6,2,white);word(c,'DÉPART',w/2,h*.84,h*.075,white,.2,'center')},
 tall:(c,w,h)=>{box(c,0,0,w,h,white);box(c,0,0,w,h*.10,blue);box(c,0,h*.94,w,h*.06,blue);c.save();c.translate(w*.64,h*.90);c.rotate(-PI/2);town(c,h*.07,-w*.06,w*.215,blue,.17);c.restore();stars(c,w*.27,h*.055,w*.035,white,5,3.4)},
 // The glass of the press box: the cypresses over the canal stand in its upper half, desks and screens behind it, and along its foot runs the pale band with the name.
 booth:(c,w,h)=>{
  const r=rand(77),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#bdd6e6');g.addColorStop(.5,'#abc9dc');g.addColorStop(1,'#9cbacb');c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let k=0;k<420;k++){const x=w*(.13+.60*r()),y=h*(.02+.42*r()*r());c.fillStyle=`rgba(${20+18*r()},${32+22*r()},${34+16*r()},${.18+.3*r()})`;c.fillRect(x,y,3+14*r(),2+6*r())}
  for(let k=0;k<26;k++){const x=w*(.03+.94*r()),y=h*(.38+.08*r());box(c,x,y,8+22*r(),h*.60-y,r()<.5?'rgba(214,220,220,.55)':'rgba(24,30,34,.6)')}
  for(let k=0;k<11;k++){const x=w*(.06+.9*r());c.fillStyle='rgba(26,30,36,.75)';c.beginPath();c.arc(x,h*.37,h*.035,0,7);c.fill();box(c,x-h*.05,h*.40,h*.10,h*.2,'rgba(34,40,52,.7)')}
  box(c,w*.045,h*.60,w*.915,h*.335,'#e2f0f2');word(c,'JUMPING INTERNATIONAL DE LA BAULE',w*.503,h*.868,h*.262,'#31465c',.11,'center','700')
  for(let i=0;i<=10;i++)box(c,min(w-2,w*i/10),0,2,h,'rgba(28,36,42,.85)');const f=c.createLinearGradient(0,0,w,h*2);f.addColorStop(0,'rgba(255,255,255,.18)');f.addColorStop(.4,'rgba(255,255,255,0)');f.addColorStop(.7,'rgba(255,255,255,.14)');f.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=f;c.fillRect(0,0,w,h)},
 sign:(c,w,h)=>{box(c,0,0,w,h,green);const f=boardsAt(13)[0];helm(c,w/2,h*.30,h*.20,gold);word(c,f.name,w/2,h*.86,h*.30,gold,.10,'center','700');box(c,0,h*.96,w,h*.04,'rgba(0,0,0,.3)')},
 ramp:(c,w,h)=>{box(c,0,0,w,h,'#eef0f0');box(c,w*.08,h*.08,w*.84,h*.84,'#2a5c9e');c.fillStyle='#f2f4f4';c.beginPath();c.moveTo(w*.2,h*.74);c.lineTo(w*.8,h*.74);c.lineTo(w*.8,h*.34);c.closePath();c.fill()},
 letters:(c,w,h)=>{box(c,0,0,w,h,'#f7f7f4');town(c,w*.20,h*.70,h*.24,blue,.18);stars(c,w*.40,h*.86,h*.045,blue,5,4)}
}
// What the flags along the canal carry, each on a cloth of 60 by 40.
export const onFlags:Record<string,(c:Pen)=>void>={
 town:c=>{box(c,0,0,60,40,'#f7f7f4');town(c,7,24,5.4,blue,.18);stars(c,22,32,1.5,blue,5,4)},sea:c=>{box(c,0,0,60,40,blue);town(c,7,25,5.4,white,.18)},
 show:c=>{box(c,0,0,60,40,'#8fc4ad');shield(c,30,17,27,white,green);word(c,'LA BAULE',30,37,3.2,white,.12,'center')},plain:c=>{box(c,0,0,60,40,'#f4f4f0');shield(c,30,19,26,'#f4f4f0',blue)}
}
void floor;void max;void min
export class Cloths extends Sheet{constructor(low:boolean){super({wide:W,high:H,at,art,gain:1.9},low)}}
