// Painted wings for the surveyed venues. Each city sends a pair of cut-out
// boards to the course, as host cities do: a mill, a lighthouse, a pagoda.
// The art is drawn in metres, x away from the poles and y up from the turf.
import * as T from 'three'
import {canvasTexture,rand} from './mesh'

type Pen=CanvasRenderingContext2D
type Point=[number,number]
type Board={outline:Point[],z?:number}
type Design={boards:Board[],paint:(c:Pen,r:()=>number)=>void}
export const boardWidth=1,boardHeight=1.8
const PI=Math.PI
const poly=(c:Pen,k:string|CanvasGradient,...p:Point[])=>{c.fillStyle=k;c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()}
const box=(c:Pen,k:string|CanvasGradient,x:number,y:number,w:number,h:number)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
const disc=(c:Pen,k:string,x:number,y:number,a:number,b=a,turn=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,turn,0,2*PI);c.fill()}
const line=(c:Pen,k:string,w:number,...p:Point[])=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.stroke()}
const shade=(c:Pen,low:string,high:string,a=0,b=boardHeight)=>{const g=c.createLinearGradient(0,a,0,b);g.addColorStop(0,low);g.addColorStop(1,high);return g}
const curve=(n:number,fn:(t:number)=>Point):Point[]=>Array.from({length:n+1},(_,i)=>fn(i/n))
// An arch or a scalloped top, closed down both sides.
const arched=(x:number,y:number,w:number,rise:number,n=16,base=0):Point[]=>[[x,base],...curve(n,t=>[x+w*t,y+rise*Math.sin(PI*t)]),[x+w,base]]
const rect=(x:number,y:number,w:number,h:number):Point[]=>[[x,y],[x,y+h],[x+w,y+h],[x+w,y]]
const window_=(c:Pen,k:string,x:number,y:number,w:number,h:number)=>{box(c,k,x,y,w,h);disc(c,k,x+w/2,y+h,w/2)}
function waves(c:Pen,top:number,...inks:string[]){
 inks.forEach((k,i)=>{const y=top-i*top/inks.length;poly(c,k,[0,0],...curve(40,t=>[t,y+.035*Math.sin(t*4*PI+i*1.7)]),[1,0])})
}
const swell=(top:number):Point[]=>[[0,0],...curve(40,t=>[t,top+.035*Math.sin(t*4*PI)] as Point),[1,0]]
function brick(c:Pen,r:()=>number,x:number,y:number,w:number,h:number,[a,b]:[string,string]){
 box(c,b,x,y,w,h)
 for(let j=0;j*.055<h;j++)for(let i=-1;i*.12<w;i++){c.globalAlpha=.65+.35*r();box(c,a,x+i*.12+(j%2)*.06,y+j*.055+.005,.112,.046)}
 c.globalAlpha=1
}

const designs:Record<number,Design>={
 // Hickstead: the downs behind Hassocks with a horse cut in the chalk.
 10:{boards:[{outline:[[0,0],[0,.98],...curve(24,t=>[t,1.0+.62*Math.sin(PI*(t*.82+.08))] as Point),[1,0]]}],paint(c,r){
  box(c,shade(c,'#3f7434','#8fb35a'),0,0,1,1.8)
  for(let i=0;i<6;i++)line(c,i%2?'#2f5a2b':'#6e9a49',.022,...curve(20,t=>[t,.16+i*.2+.16*Math.sin(PI*(t*.8+.1+i*.05))] as Point))
  for(let i=0;i<46;i++)disc(c,'#29502a',r(),.1+r()*.62,.022+r()*.02,.018)
  const k='#f7f6ee'
  line(c,k,.05,[.14,1.02],[.24,1.12],[.40,1.17],[.56,1.18],[.68,1.24],[.76,1.33]);line(c,k,.036,[.76,1.33],[.86,1.29],[.90,1.23]);line(c,k,.034,[.62,1.18],[.74,1.08],[.86,1.09])
  line(c,k,.034,[.56,1.17],[.66,1.02],[.78,.99]);line(c,k,.034,[.30,1.14],[.26,1.02],[.17,.93]);line(c,k,.034,[.38,1.16],[.42,1.03],[.34,.92]);line(c,k,.022,[.78,1.33],[.78,1.38])}},
 // Versailles: blue enamel and gilding, with the emblem of the Sun King.
 11:{boards:[{outline:[[0,0],[0,1.18],[.06,1.24],[.06,1.32],...curve(18,t=>[.06+.88*t,1.36+.40*Math.sin(PI*t)] as Point),[.94,1.32],[.94,1.24],[1,1.18],[1,0]]}],paint(c){
  box(c,shade(c,'#0f2a5c','#1d4a93'),0,0,1,1.8);const g='#e2b64a',d='#a87a22'
  for(const [x,y,w,h] of [[.06,.08,.88,.5],[.06,.66,.88,.5]]){c.strokeStyle=d;c.lineWidth=.034;c.strokeRect(x,y,w,h);c.strokeStyle=g;c.lineWidth=.018;c.strokeRect(x,y,w,h)}
  line(c,g,.03,[0,1.22],[1,1.22])
  for(let i=0;i<24;i++){const a=i*PI/12,q=i%2?.30:.36;poly(c,i%2?d:g,[.5+.17*Math.cos(a-.09),1.40+.17*Math.sin(a-.09)],[.5+q*Math.cos(a),1.40+q*Math.sin(a)],[.5+.17*Math.cos(a+.09),1.40+.17*Math.sin(a+.09)])}
  disc(c,g,.5,1.40,.17);disc(c,'#f5dc93',.5,1.40,.13);disc(c,d,.45,1.43,.017,.012);disc(c,d,.55,1.43,.017,.012);line(c,d,.012,[.5,1.42],[.49,1.375],[.51,1.375]);line(c,d,.013,[.45,1.335],[.5,1.32],[.55,1.335])
  for(const y of [.33,.91])for(const x of [.27,.5,.73]){disc(c,g,x,y+.03,.032,.10);for(const s of [-1,1]){line(c,g,.026,[x+s*.02,y-.02],[x+s*.075,y+.07],[x+s*.085,y+.03])}box(c,d,x-.06,y-.05,.12,.022);disc(c,g,x,y-.085,.02,.045)}}},
 // Chantilly: an arch of the Great Stables, and who it was built for.
 12:{boards:[{outline:[[0,0],[0,1.42],[.04,1.47],[.13,1.5],...curve(12,t=>[.13+.74*t,1.5+.25*Math.sin(PI*t)] as Point),[.96,1.47],[1,1.42],[1,0]]}],paint(c,r){
  box(c,shade(c,'#cbbd9d','#eadfc4'),0,0,1,1.8)
  for(let j=0;j<26;j++){c.globalAlpha=.3;line(c,'#a4957a',.006,[0,j*.06],[1,j*.06])}c.globalAlpha=1
  for(const x of [.02,.84]){box(c,'#f2e9d2',x,0,.14,1.36);for(let j=0;j<11;j++)line(c,'#bfb193',.008,[x,j*.124],[x+.14,j*.124])}
  box(c,'#f4ecd8',0,1.36,1,.08);box(c,'#b7a98b',0,1.35,1,.014)
  window_(c,'#8d7f66',.21,0,.58,.98);window_(c,'#2e4a3a',.235,0,.53,.97)
  // A racehorse looks out over the half door.
  c.save();c.translate(.30,.55);c.scale(.42,.42)
  poly(c,'#6b3d20',[0,0],[.06,.38],[.22,.72],[.36,.92],[.40,1.10],[.47,1.0],[.52,1.10],[.56,.96],[.70,.82],[.92,.62],[1.0,.50],[.97,.40],[.86,.38],[.72,.48],[.60,.52],[.62,.30],[.66,0])
  poly(c,'#2a180f',[0,0],[-.05,.36],[.12,.76],[.34,.98],[.40,1.06],[.30,.86],[.13,.5],[.10,0]);disc(c,'#120a06',.62,.80,.032);disc(c,'#26150c',.93,.50,.022,.03);poly(c,'#f2ece0',[.60,.90],[.66,.86],[.86,.62],[.80,.62]);c.restore()
  box(c,'#3f6350',.235,0,.53,.55);for(let i=1;i<5;i++)line(c,'#2b4738',.01,[.235+i*.106,.02],[.235+i*.106,.53]);box(c,'#557b66',.235,.5,.53,.05)
  disc(c,'#8d7f66',.5,1.58,.10);disc(c,'#f4ecd8',.5,1.58,.08);for(let i=0;i<8;i++)line(c,'#8d7f66',.012,[.5,1.58],[.5+.07*Math.cos(i*PI/4),1.58+.07*Math.sin(i*PI/4)])}},
 // La Baule: the striped canvas tents along the bay.
 13:{boards:[{outline:[[0,0],[.03,1.12],[.27,1.66],[.51,1.12],[.54,0]],z:.05},{outline:[[.46,0],[.49,.92],[.73,1.40],[.97,.92],[1,0]],z:-.05}],paint(c){
  const tent=(x:number,base:number,top:number,k:string)=>{for(let i=0;i<9;i++){const a=x-.02+i*.065,m=x+.27
   poly(c,i%2?'#faf7ee':k,[a,0],[a,base],[a+.065,base],[a+.065,0]);poly(c,i%2?'#ece8dc':k,[a,base],[m,top],[a+.065,base])}
   for(let i=0;i<9;i++)disc(c,i%2?'#faf7ee':k,x+.012+i*.065,base,.0325,.045)
   poly(c,'#2b3a4a',[x+.16,0],[x+.27,base*.82],[x+.38,0]);poly(c,'#e9e4d6',[x+.12,0],[x+.27,base*.82],[x+.19,0]);poly(c,'#e9e4d6',[x+.42,0],[x+.27,base*.82],[x+.35,0])}
  tent(.46,.92,1.40,'#1f5fa8');tent(0,1.12,1.66,'#cf3438')}},
 // Hamburg: a gabled warehouse of the Speicherstadt.
 14:{boards:[{outline:[[0,0],[0,1.10],[.12,1.10],[.12,1.28],[.24,1.28],[.24,1.46],[.36,1.46],[.36,1.60],[.43,1.60],[.5,1.74],[.57,1.60],[.64,1.60],[.64,1.46],[.76,1.46],[.76,1.28],[.88,1.28],[.88,1.10],[1,1.10],[1,0]]}],paint(c,r){
  brick(c,r,0,0,1,1.8,['#a5442f','#5f2016'])
  for(const [x0,x1,y] of [[0,.12,1.10],[.12,.24,1.28],[.24,.36,1.46],[.36,.64,1.60],[.64,.76,1.46],[.76,.88,1.28],[.88,1,1.10]])box(c,'#7fb09a',x0,y-.045,x1-x0,.05)
  for(const [y,n] of [[.12,4],[.50,4],[.86,4],[1.18,2]] as Point[])for(let i=0;i<n;i++){const x=.5+(i-(n-1)/2)*.225;window_(c,'#efe6d4',x-.066,y,.132,.19);window_(c,'#1f2c36',x-.05,y+.014,.10,.176);line(c,'#efe6d4',.012,[x,y],[x,y+.24]);line(c,'#efe6d4',.012,[x-.05,y+.1],[x+.05,y+.1])}
  disc(c,'#efe6d4',.5,1.50,.06);disc(c,'#1f2c36',.5,1.50,.043);box(c,'#4c3020',.46,1.62,.08,.02)}},
 // Stockholm: the brick towers of 1912 and the three crowns.
 15:{boards:[{outline:[[.06,0],[.06,1.30],[.02,1.32],[.02,1.52],[.12,1.52],[.12,1.45],[.24,1.45],[.24,1.52],[.35,1.52],[.35,1.45],[.44,1.45],[.44,1.60],[.5,1.76],[.56,1.60],[.56,1.45],[.65,1.45],[.65,1.52],[.76,1.52],[.76,1.45],[.88,1.45],[.88,1.52],[.98,1.52],[.98,1.32],[.94,1.30],[.94,0]]}],paint(c,r){
  brick(c,r,0,0,1,1.8,['#94402f','#54201a']);box(c,'#6b2d22',0,1.29,1,.045);poly(c,'#5f9c86',[.42,1.58],[.5,1.8],[.58,1.58])
  for(const x of [.16,.40,.64])window_(c,'#1c1412',x+.03,.92,.13,.22)
  poly(c,'#1a5aa0',[.2,.76],[.8,.76],[.8,.36],[.72,.2],[.5,.08],[.28,.2],[.2,.36]);c.strokeStyle='#f0c33c';c.lineWidth=.024;c.beginPath();for(const [x,y] of [[.2,.76],[.8,.76],[.8,.36],[.72,.2],[.5,.08],[.28,.2],[.2,.36]])c.lineTo(x,y);c.closePath();c.stroke()
  for(const [x,y] of [[.35,.54],[.65,.54],[.5,.26]]){poly(c,'#f5cb42',[x-.085,y],[x-.105,y+.12],[x-.045,y+.065],[x,y+.14],[x+.045,y+.065],[x+.105,y+.12],[x+.085,y]);for(const q of [-.105,0,.105])disc(c,'#f5cb42',x+q,y+.13+(q?-.01:.015),.016)}}},
 // St. Gallen: the Säntis under snow, with an edelweiss.
 16:{boards:[{outline:[[0,0],[0,.86],[.14,1.10],[.22,1.06],[.40,1.50],[.52,1.72],[.62,1.50],[.70,1.40],[.80,1.16],[.88,1.12],[1,.82],[1,0]]}],paint(c,r){
  box(c,shade(c,'#54707f','#9db4c0',.5,1.7),0,0,1,1.8)
  poly(c,'#f7fafc',[.27,1.18],[.40,1.52],[.52,1.76],[.64,1.52],[.72,1.38],[.78,1.18],[.70,1.26],[.64,1.14],[.56,1.30],[.48,1.12],[.40,1.28],[.34,1.14]);poly(c,'#c9d8e2',[.52,1.76],[.64,1.52],[.72,1.38],[.78,1.18],[.70,1.26],[.64,1.14],[.58,1.32])
  poly(c,'#33563a',[0,0],[0,.62],...curve(30,t=>[t,.60+.12*Math.sin(t*7)+.05*Math.sin(t*37)] as Point),[1,0]);poly(c,'#6d9a4b',[0,0],[0,.34],...curve(20,t=>[t,.36+.08*Math.sin(t*5+1)] as Point),[1,0])
  for(let i=0;i<70;i++)disc(c,['#f2d648','#ffffff','#d95a7a'][i%3],r(),r()*.33,.011)
  for(let i=0;i<9;i++){const a=i*2*PI/9;disc(c,i%2?'#ffffff':'#eef0e6',.5+.13*Math.cos(a),.56+.13*Math.sin(a),.125,.05,a)}
  for(let i=0;i<7;i++){const a=i*2*PI/7;disc(c,'#e7c64a',.5+.036*Math.cos(a),.56+.036*Math.sin(a),.026)}disc(c,'#c9a22f',.5,.56,.024)}},
 // Rotterdam: a thatched mill above the tulips.
 17:{boards:[{outline:[[0,0],[0,.30],...curve(20,t=>[t,.34+.03*Math.sin(t*40)] as Point),[1,0]],z:-.085},{outline:[[.22,0],[.34,1.12],[.32,1.16],[.40,1.32],[.60,1.32],[.68,1.16],[.66,1.12],[.78,0]]},
  ...[0,1,2,3].map(i=>{const a=PI/4+i*PI/2-.12,u:Point=[Math.cos(a),Math.sin(a)],v:Point=[-u[1],u[0]],q=(d:number,s:number):Point=>[.5+u[0]*d+v[0]*s,1.20+u[1]*d+v[1]*s];return {outline:i<2?[q(.03,-.022),q(.03,.022),q(.12,.10),q(.56,.10),q(.56,-.022)]:[q(.03,-.022),q(.03,.022),q(.12,.10),q(.64,.10),q(.64,-.022)],z:-.05}})],paint(c,r){
  poly(c,shade(c,'#5a4230','#7d6146'),[.2,0],[.34,1.12],[.66,1.12],[.8,0]);for(let i=0;i<220;i++){const y=r()*1.1,x=.24+.1*y+r()*(.52-.2*y);line(c,r()<.5?'#4a3526':'#93765a',.006,[x,y],[x-.004,y+.05])}
  box(c,'#e9e2d0',.2,.40,.6,.035);window_(c,'#f0ead9',.43,0,.14,.25);window_(c,'#1f5a3b',.445,0,.11,.24);for(const x of [.40,.54])box(c,'#f0ead9',x,.70,.07,.1),box(c,'#26343d',x+.01,.71,.05,.08)
  poly(c,'#2f2620',[.30,1.12],[.40,1.34],[.60,1.34],[.70,1.12])
  for(let i=0;i<4;i++){const a=PI/4+i*PI/2-.12;c.save();c.translate(.5,1.2);c.rotate(a);box(c,'#f4efe2',.02,-.03,.66,.14);for(let j=0;j<11;j++)box(c,'#8a4a35',.13+j*.05,-.01,.007,.11);box(c,'#8a4a35',.12,.032,.55,.007);box(c,'#b0382e',.02,-.03,.66,.022);c.restore()}disc(c,'#d8b24c',.5,1.2,.034)
  for(let i=0;i<40;i++){const x=i/39,y=.24+r()*.09;if(x>.23&&x<.77&&y>.31)continue;line(c,'#3e7a3a',.011,[x,0],[x,y-.03])}
  for(let i=0;i<64;i++){const x=(i%32)/31.5+.008,y=.17+.12*(i>31?0:1)+r()*.05,k=['#d92b34','#f0b429','#e86a9a','#f7f3ea'][(i*5+(i>>2))%4];disc(c,k,x,y,.021,.03)}}},
 // Falsterbo: the lighthouse in the dunes.
 18:{boards:[{outline:[[0,0],[0,.34],...curve(24,t=>[t,.36+.12*Math.sin(t*5.2+.4)] as Point),[1,0]],z:-.07},{outline:[[.27,0],[.36,1.20],[.30,1.22],[.30,1.30],[.39,1.30],[.39,1.50],[.36,1.52],...curve(8,t=>[.36+.28*t,1.52+.16*Math.sin(PI*t)] as Point),[.64,1.52],[.61,1.50],[.61,1.30],[.70,1.30],[.70,1.22],[.64,1.20],[.73,0]]}],paint(c,r){
  for(let i=0;i<5;i++){const a=i*.24;box(c,i%2?'#f7f5ee':'#c8322f',.2,a,.6,.24)}
  box(c,'#2b2f33',.28,1.20,.44,.10);box(c,'#f9e9a8',.39,1.30,.22,.20);for(let i=0;i<4;i++)line(c,'#2b2f33',.012,[.40+i*.066,1.30],[.40+i*.066,1.5]);poly(c,'#8c2220',[.34,1.5],...curve(8,t=>[.36+.28*t,1.51+.18*Math.sin(PI*t)] as Point),[.66,1.5])
  for(const y of [.56,.86])window_(c,'#26343d',.47,y,.06,.09)
  poly(c,shade(c,'#cdb98c','#efe2bd',0,.5),[0,0],[0,.4],...curve(24,t=>[t,.385+.12*Math.sin(t*5.2+.4)] as Point),[1,0])
  for(let i=0;i<130;i++){const x=r(),y=r()*.33;line(c,r()<.5?'#8a9a5a':'#b7b373',.007,[x,y],[x+.02*(r()-.5),y+.08+r()*.05],[x+.07*(r()-.5),y+.13+r()*.05])}}},
 // Wellington: a royal palm.
 19:{boards:[{outline:arched(0,.26,1,.12,20),z:-.07},{outline:[[.42,0],[.455,.7],[.46,1.24],[.54,1.24],[.545,.7],[.58,0]]},
  ...[[.10,.42],[.62,.50],[1.22,.52],[1.9,.52],[2.5,.50],[3.04,.42]].map(([a,l],i)=>({outline:[...curve(12,t=>[.5+Math.cos(a)*l*t,1.24+Math.sin(a)*l*t+.10*Math.sin(PI*t)-.14*t*t*Math.abs(Math.cos(a))+.055*Math.sin(PI*Math.min(1,t*1.05))] as Point),...curve(12,t=>{const q=1-t;return [.5+Math.cos(a)*l*q,1.24+Math.sin(a)*l*q+.10*Math.sin(PI*q)-.14*q*q*Math.abs(Math.cos(a))-.055*Math.sin(PI*q)] as Point})],z:.03*(i%2?1:-1)}))],paint(c,r){
  box(c,shade(c,'#3b7a3a','#86b84c',1,1.8),0,.9,1,.9);for(let i=0;i<190;i++){const a=r()*PI,l=.1+r()*.42,x=.5+Math.cos(a)*l,y=1.26+Math.sin(a)*l*.9;line(c,r()<.5?'#2c5f30':'#a9d264',.008,[x,y],[x+.06*Math.cos(a+.9),y+.06*Math.sin(a-.7)])}
  poly(c,shade(c,'#9a9384','#c9c2b1'),[.40,0],[.45,.7],[.455,1.08],[.545,1.08],[.55,.7],[.60,0]);for(let i=0;i<17;i++)line(c,'#857d6d',.007,[.42,i*.062],[.58,i*.062]);box(c,'#5f8f45',.45,1.02,.1,.24)
  poly(c,'#4f8a3e',[0,0],...arched(0,.27,1,.12,20),[1,0]);for(let i=0;i<90;i++)disc(c,['#e94f6d','#f6a733','#ffffff','#2f6a34'][i%4],r(),r()*.32,.017)}},
 // Miami: a pastel hotel on Ocean Drive.
 20:{boards:[{outline:[[0,0],[0,1.02],[.14,1.02],[.14,1.18],[.30,1.18],[.30,1.34],[.41,1.34],[.41,1.66],...curve(6,t=>[.41+.18*t,1.66+.09*Math.sin(PI*t)] as Point),[.59,1.34],[.70,1.34],[.70,1.18],[.86,1.18],[.86,1.02],[1,1.02],[1,0]]}],paint(c){
  box(c,shade(c,'#f6b9b0','#fbe3d6'),0,0,1,1.8);box(c,'#3fb8b4',.41,0,.18,1.8);for(let i=0;i<3;i++)box(c,'#fff6ea',.445+i*.045,.34,.02,1.32)
  for(const y of [.36,.60,.84])for(const s of [0,1]){const x=s?.62:.05;box(c,'#fff6ea',x-.01,y+.135,.35,.028);for(let i=0;i<3;i++)box(c,'#2c5866',x+.015+i*.11,y,.085,.12)}
  for(const [x,y,w] of [[0,.99,.14],[.14,1.15,.16],[.30,1.31,.11],[.59,1.31,.11],[.70,1.15,.16],[.86,.99,.14]])box(c,'#3fb8b4',x,y,w,.034)
  box(c,'#fff6ea',0,.26,1,.05);box(c,'#24404c',.06,0,.88,.24);for(let i=1;i<6;i++)box(c,'#fff6ea',.06+i*.147,0,.018,.24)}},
 // New York: midtown at dusk.
 21:{boards:[{outline:[[0,0],[0,.88],[.17,.88],[.17,1.12],[.31,1.12],[.31,0]],z:-.04},{outline:[[.28,0],[.28,1.02],[.34,1.02],[.34,1.26],[.40,1.26],[.40,1.42],[.46,1.42],[.46,1.52],[.49,1.56],[.5,1.76],[.51,1.56],[.54,1.52],[.54,1.42],[.60,1.42],[.60,1.26],[.66,1.26],[.66,1.02],[.72,1.02],[.72,0]],z:.03},{outline:[[.69,0],[.69,1.20],[.84,1.30],[.84,.94],[1,.94],[1,0]],z:-.04}],paint(c,r){
  box(c,shade(c,'#1a2b48','#3b4f74'),0,0,1,1.8);box(c,'#22365a',.28,0,.44,1.8);box(c,'#c9ced6',.485,1.5,.03,.3)
  for(let i=0;i<17;i++)for(let j=0;j<28;j++){const x=.03+i*.056,y=.06+j*.05;if(r()<.36)continue;box(c,r()<.7?'#ffd98a':'#fff2cf',x,y,.022,.028)}
  for(const x of [.40,.46,.54,.60])line(c,'#0f1c33',.008,[x,0],[x,1.4])}},
 // Mexico City: a stepped temple below a sun of cut paper.
 22:{boards:[{outline:[[0,0],[0,.24],[.08,.24],[.08,.46],[.17,.46],[.17,.68],[.26,.68],[.26,.90],[.35,.90],[.35,1.10],[.65,1.10],[.65,.90],[.74,.90],[.74,.68],[.83,.68],[.83,.46],[.92,.46],[.92,.24],[1,.24],[1,0]]},{outline:curve(48,t=>{const a=2*PI*t,q=t*48%4<2?.34:.27;return [.5+q*Math.cos(a),1.40+q*Math.sin(a)] as Point}).slice(0,-1),z:-.05}],paint(c,r){
  for(let i=0;i<5;i++){box(c,['#d9682f','#e3913a','#c94a52','#2f9a90','#ecc046'][i],0,i*.22,1,.22);box(c,'#fff1d2',0,i*.22+.185,1,.02);for(let k=0;k<12;k++)poly(c,'#fff1d2',[.02+k*.083,i*.22+.05],[.055+k*.083,i*.22+.13],[.09+k*.083,i*.22+.05])}
  box(c,'#7a3320',.43,0,.14,1.1);for(let j=0;j<27;j++)box(c,'#f0dcb4',.44,j*.04+.01,.12,.02)
  disc(c,'#e6423f',.5,1.40,.36);for(let i=0;i<12;i++){const a=i*PI/6;poly(c,'#f7b733',[.5+.2*Math.cos(a-.13),1.4+.2*Math.sin(a-.13)],[.5+.33*Math.cos(a),1.4+.33*Math.sin(a)],[.5+.2*Math.cos(a+.13),1.4+.2*Math.sin(a+.13)])}
  disc(c,'#f7b733',.5,1.4,.2);disc(c,'#e6423f',.5,1.4,.165);disc(c,'#ffe9b8',.5,1.4,.14);disc(c,'#2f9a90',.45,1.43,.022);disc(c,'#2f9a90',.55,1.43,.022);line(c,'#b32f2f',.018,[.44,1.35],[.5,1.325],[.56,1.35])}},
 // Rio: the Sugarloaf over the waves of Copacabana.
 23:{boards:[{outline:[[0,.1],[0,.62],[.10,.78],[.22,.84],[.32,.80],[.40,.96],[.47,1.30],[.56,1.56],[.66,1.66],[.77,1.60],[.86,1.36],[.92,1.0],[1,.7],[1,.1]]},{outline:swell(.42),z:-.08}],paint(c,r){
  box(c,shade(c,'#2b6b46','#7d8f86',.4,1.6),0,0,1,1.8);poly(c,'#8c9a93',[.47,1.24],[.56,1.58],[.66,1.7],[.78,1.62],[.88,1.36],[.92,1.0],[.80,.9],[.62,.92]);for(let i=0;i<8;i++)line(c,'#6f7f79',.012,[.52+i*.05,1.5-Math.abs(i-3)*.02],[.50+i*.055,1.0])
  for(let i=0;i<260;i++){const x=r(),y=.4+r()*.5;disc(c,['#1f5a3a','#3f8f4d','#2c7444'][i%3],x,y*(.8+.3*x),.026,.02)}
  disc(c,'#ffb238',.20,1.14,.001)
  const top=.42;box(c,'#f6f4ec',0,0,1,top+.04);for(let k=0;k<4;k++){const y=.05+k*.105;c.strokeStyle='#17191b';c.lineWidth=.048;c.beginPath();for(let i=0;i<=60;i++)c.lineTo(i/60,y+.036*Math.sin(i/60*6*PI));c.stroke()}}},
 // Shanghai: a pagoda with lifted eaves.
 24:{boards:[{outline:(()=>{const half:Point[]=[];for(let i=0;i<4;i++){const y=i*.40,w=.40-.065*i;half.push([w-.07,y+(i?.05:0)],[w-.07,y+.26],[w+.10,y+.33],[w+.075,y+.36],[w-.09,y+.42])}
   half.push([.05,1.62],[.022,1.66],[.012,1.79]);return [...half.map(([x,y])=>[.5+x,y] as Point),...half.reverse().map(([x,y])=>[.5-x,y] as Point)]})()}],paint(c){
  for(let i=0;i<4;i++){const y=i*.40,w=.40-.065*i;box(c,'#b3282a',.5-w,y,2*w,.27);for(let k=-2;k<3;k++){box(c,'#f1c14b',.5+k*(w-.09)*.5-.012,y,.024,.26);if(k<2)box(c,'#2a1512',.5+(k+.5)*(w-.09)*.5-.035,y+.05,.07,.16)}
   poly(c,shade(c,'#1f5a4b','#3f8a70',y+.25,y+.45),[.5-w-.12,y+.32],[.5-w+.06,y+.45],[.5+w-.06,y+.45],[.5+w+.12,y+.32],[.5+w-.02,y+.27],[.5-w+.02,y+.27]);line(c,'#f1c14b',.016,[.5-w-.10,y+.335],[.5-w+.04,y+.275],[.5+w-.04,y+.275],[.5+w+.10,y+.335])
   for(let k=0;k<13;k++)line(c,'#1a4a3e',.006,[.5+(k-6)*w*.14,y+.42],[.5+(k-6)*w*.165,y+.29])}
  box(c,'#f1c14b',.47,1.6,.06,.2)}},
 // Tokyo: a vermilion gate, and Fuji through it.
 25:{boards:[{outline:[[.14,.02],[.14,.52],[.40,1.06],[.60,1.06],[.86,.52],[.86,.02]],z:.05},{outline:rect(.13,0,.12,1.32)},{outline:rect(.75,0,.12,1.32)},{outline:rect(.05,1.10,.90,.10),z:-.03},{outline:[[0,1.46],...curve(14,t=>[t,1.32+.09*(2*t-1)**2] as Point),[1,1.46],...curve(14,t=>[1-t,1.50+.13*(1-2*t)**2] as Point)],z:-.05},{outline:rect(.445,1.18,.11,.17),z:-.06}],paint(c,r){
  box(c,'#d5472a',0,1.0,1,.8);for(const x of [.11,.73])box(c,(()=>{const g=c.createLinearGradient(x,0,x+.16,0);g.addColorStop(0,'#a8321d');g.addColorStop(.45,'#e5573a');g.addColorStop(1,'#9c2d1a');return g})(),x,0,.16,1.34)
  box(c,'#20201f',.11,0,.16,.15);box(c,'#20201f',.73,0,.16,.15);poly(c,'#20201f',[0,1.44],...curve(14,t=>[t,1.45+.12*(2*t-1)**2] as Point),[1,1.8],[0,1.8]);box(c,'#20201f',.445,1.18,.11,.15);box(c,'#e2b64a',.46,1.195,.08,.12)
  poly(c,shade(c,'#2f5f86','#86acc4',.1,1),[.26,0],[.26,.76],[.40,1.09],[.60,1.09],[.74,.76],[.74,0]);poly(c,'#f8fafb',[.33,.90],[.40,1.09],[.60,1.09],[.67,.90],[.60,.96],[.55,.86],[.5,.95],[.45,.85],[.40,.95])
  for(let i=0;i<60;i++){const x=.26+r()*.48,y=.02+r()*.34;disc(c,['#f7c6d4','#f3a9bf','#fbe3ea'][i%3],x,y,.03)}}},
 // Sydney: the shells on Bennelong Point.
 26:{boards:[...[[.02,.50,1.02],[.25,.60,1.60],[.58,.41,1.12]].map(([x,w,h],i)=>({outline:[[x,.30] as Point,...curve(14,t=>[x+w*.34*t**1.6,.30+(h-.30)*Math.sin(t*PI/2)] as Point),...curve(16,t=>[x+w*(.34+.66*t),.30+(h-.30)*(1-t**1.75)**.62] as Point),[x+w,.30] as Point],z:[-.04,.01,.05][i]})),{outline:swell(.34),z:-.085}],paint(c){
  box(c,shade(c,'#d9d5c8','#fdfcf6',.3,1.6),0,0,1,1.8)
  for(const [x,w,h] of [[.02,.50,1.02],[.25,.60,1.60],[.58,.41,1.12]]){for(let i=1;i<8;i++)line(c,'#c3beae',.007,...curve(12,t=>[x+w*(.34+.66*i/8*(1-t)+.0*t)+0*t,.30+(h-.30)*(1-((i/8)*(1-t))**1.75)**.62*(1-t)+(1-(1-t))*0+t*(h-.30)*.98] as Point));poly(c,'#6c5a48',[x,.30],[x+w*.13,.30],[x+w*.30,h*.86],[x+w*.12,h*.66])}
  waves(c,.34,'#1d6fa3','#2d8fc0','#1a5f92','#f2f7f8')}},
 // AlUla: a tomb front cut from the rock at Hegra.
 27:{boards:[{outline:[[0,0],[0,1.30],[.04,1.34],[.04,1.46],[.10,1.46],[.10,1.53],[.17,1.53],[.17,1.60],[.24,1.60],[.24,1.67],[.31,1.67],[.31,1.74],[.42,1.74],[.42,1.58],[.58,1.58],[.58,1.74],[.69,1.74],[.69,1.67],[.76,1.67],[.76,1.60],[.83,1.60],[.83,1.53],[.90,1.53],[.90,1.46],[.96,1.46],[.96,1.34],[1,1.30],[1,0]]}],paint(c,r){
  box(c,shade(c,'#b06f42','#dba36c'),0,0,1,1.8);for(let i=0;i<60;i++){c.globalAlpha=.28;const y=r()*1.8;line(c,r()<.5?'#8f5632':'#ecc08d',.012,...curve(8,t=>[t,y+.02*Math.sin(t*5+y*9)] as Point))}c.globalAlpha=1
  for(const x of [.05,.83]){box(c,'#e3b07a',x,0,.12,1.2);box(c,'#9c6138',x+.112,0,.012,1.2);poly(c,'#e9bb88',[x-.03,1.26],[x+.15,1.26],[x+.12,1.17],[x,1.17])}
  box(c,'#e9bb88',0,1.27,1,.06);box(c,'#8b532f',0,1.255,1,.016);box(c,'#e9bb88',.02,1.40,.96,.035)
  poly(c,'#e9bb88',[.26,.78],[.5,1.0],[.74,.78]);poly(c,'#b87a4a',[.33,.80],[.5,.95],[.67,.80]);box(c,'#e3b07a',.29,0,.42,.78);box(c,'#4a2a19',.37,0,.26,.70);poly(c,'#2c170e',[.37,0],[.37,.70],[.43,.70],[.43,0]);disc(c,'#e9bb88',.5,1.10,.05,.035)}},
 // Saint-Tropez: a gaff-rigged tartane in the bay.
 28:{boards:[{outline:swell(.26),z:-.085},{outline:[[.04,.42],[.10,.20],[.86,.20],[.98,.46],[.84,.40]]},{outline:[[.46,.36],[.46,1.74],[.49,1.74],[.49,.36]]},{outline:[[.50,.46],...curve(12,t=>[.50+.46*Math.sin(t*PI/2)*(1-.12*t),1.66-1.18*t] as Point)],z:.02},{outline:[[.45,.50],[.45,1.56],...curve(12,t=>[.45-.36*Math.sin(t*PI/2),1.54-1.02*t] as Point)],z:-.02}],paint(c){
  poly(c,'#fbf6e8',[.47,.4],[.47,1.8],[1,1.2],[1,.4]);poly(c,'#e2683c',[0,.4],[0,1.7],[.455,1.7],[.455,.4]);for(let i=1;i<7;i++){line(c,'#d8cfb8',.006,[.5,.46+i*.17],[1,.36+i*.13]);line(c,'#b94c26',.006,[.45,.5+i*.15],[0,.44+i*.11])}
  box(c,'#7a5230',.455,.3,.04,1.5);poly(c,'#17548a',[0,.47],[.08,.1],[.9,.1],[1,.5],[.84,.405]);line(c,'#fbf6e8',.022,[.03,.40],[.84,.375],[.97,.44]);waves(c,.26,'#2aa0b8','#1c7fa6','#eef7f6','#2aa0b8')}},
 // Cascais: a panel of blue tiles.
 29:{boards:[{outline:[[0,0],[0,1.30],...curve(10,t=>[.18*t,1.30+.13*Math.sin(PI*t*.5)] as Point),...curve(16,t=>[.18+.64*t,1.43+.28*Math.sin(PI*t)] as Point),...curve(10,t=>[.82+.18*t,1.43-.13*Math.sin(PI*t*.5)] as Point),[1,0]]}],paint(c,r){
  box(c,'#f5f4ec',0,0,1,1.8);const b='#1f4f9e',l='#6f97cf'
  for(let j=0;j<14;j++)for(let i=0;i<8;i++){const x=i*.125,y=j*.125,edge=i===0||i===7||j===0;c.save();c.translate(x+.0625,y+.0625);if(edge){for(let k=0;k<4;k++){c.rotate(PI/2);disc(c,k%2?b:l,.03,.03,.024,.012,PI/4)}disc(c,b,0,0,.012)}c.restore()}
  c.save();c.beginPath();c.rect(.135,.135,.73,1.5);c.clip();waves(c,.5,l,b,'#a9c2e3',b,l)
  poly(c,b,[.26,.52],[.32,.40],[.70,.40],[.80,.56],[.66,.52]);for(const [x,h,w] of [[.38,1.22,.15],[.56,1.38,.18],[.70,1.10,.1]]){line(c,b,.014,[x,.5],[x,h]);poly(c,l,[x-w*.8,.66],[x-w*.5,h*.80],[x+w*.6,h*.80],[x+w*.8,.66]);line(c,b,.01,[x-w*.8,.66],[x-w*.5,h*.80],[x+w*.6,h*.80],[x+w*.8,.66],[x-w*.8,.66]);line(c,b,.026,[x,h*.70+.14],[x,h*.70-.02]);line(c,b,.026,[x-.05,h*.70+.06],[x+.05,h*.70+.06])}
  c.restore();for(let i=1;i<8;i++)line(c,'#cfcdc2',.005,[i*.125,0],[i*.125,1.8]);for(let j=1;j<15;j++)line(c,'#cfcdc2',.005,[0,j*.125],[1,j*.125])}},
 // Vejer: a whitewashed doorway with geraniums.
 30:{boards:[{outline:[[0,0],[0,1.40],[.05,1.40],[.05,1.50],...curve(12,t=>[.12+.76*t,1.52+.22*Math.sin(PI*t)] as Point),[.95,1.50],[.95,1.40],[1,1.40],[1,0]]}],paint(c,r){
  box(c,shade(c,'#e6e2d8','#fffdf7'),0,0,1,1.8);box(c,'#e5b04a',0,0,1,.16);for(let i=0;i<17;i++)disc(c,i%2?'#b7603c':'#c97348',i*.0625,1.43,.036,.045)
  window_(c,'#e5b04a',.24,0,.52,.90);window_(c,'#1c5f9c',.285,0,.43,.89);for(let i=1;i<4;i++)line(c,'#134878',.012,[.285+i*.107,0],[.285+i*.107,1.05]);for(let j=0;j<4;j++)for(let i=0;i<4;i++)disc(c,'#d8b24c',.34+i*.107,.16+j*.2,.011)
  for(const [x,y] of [[.12,.55],[.88,.55],[.12,.95],[.88,.95],[.12,1.28],[.88,1.28]]){poly(c,'#2b6cb0',[x-.055,y+.05],[x+.055,y+.05],[x+.036,y-.05],[x-.036,y-.05]);for(let i=0;i<26;i++)disc(c,i%3?'#3f7f3c':'#d3273a',x+(r()-.5)*.17,y+.07+r()*.12,.018)}}},
 // Barcelona: broken tile on a crest that will not lie still.
 31:{boards:[{outline:[[0,0],[0,.92],...curve(40,t=>[t,1.18+.24*Math.sin(t*5.6-.6)+.24*t*(1-t)*4*.8] as Point),[1,0]]}],paint(c,r){
  box(c,'#ece5d4',0,0,1,1.8);const inks=['#1f7fa8','#36a6a0','#f0b63c','#d9502f','#e9e2cf','#2f5f9a','#7fb56a','#c7334a','#ffffff']
  for(let j=0;j<34;j++)for(let i=0;i<19;i++){const x=(i+(j%2)*.5)*.056,y=j*.055,h=.5+.5*Math.sin(x*6+y*4.6),n=Math.floor(h*4.99)+(r()<.22?Math.floor(r()*5):0),q:Point[]=[];const m=5+Math.floor(r()*2),a=r()*6
   for(let k=0;k<m;k++){const t=a+k*2*PI/m;q.push([x+.031*(.82+.3*r())*Math.cos(t),y+.030*(.82+.3*r())*Math.sin(t)])}poly(c,inks[Math.min(8,n)],...q)}
  disc(c,'#ece5d4',.5,.86,.235);for(let i=0;i<16;i++){const a=i*PI/8;poly(c,i%2?'#d9502f':'#f0b63c',[.5+.09*Math.cos(a-.17),.86+.09*Math.sin(a-.17)],[.5+.22*Math.cos(a-.15),.86+.22*Math.sin(a-.15)],[.5+.22*Math.cos(a+.15),.86+.22*Math.sin(a+.15)],[.5+.09*Math.cos(a+.17),.86+.09*Math.sin(a+.17)])}disc(c,'#1f7fa8',.5,.86,.08)}}
}
const cache=new Map<string,{geo:T.BufferGeometry,mat:T.Material}>()
// Only the venue in use keeps its boards.
function drop(key:string){
 const {geo,mat}=cache.get(key)!
 geo.dispose();(mat as T.MeshLambertMaterial).map?.dispose();mat.dispose();cache.delete(key)
}
function build(site:number,low:boolean){
 const design=designs[site],key=site+(low?'-':'+')
 const old=cache.get(key);if(old)return old
 for(const k of cache.keys())if(parseInt(k)!==site)drop(k)
 const px=low?256:640
 const map=canvasTexture(px,Math.round(px*boardHeight),c=>{
  c.setTransform(px,0,0,-px,0,px*boardHeight)
  design.paint(c,rand(site*911+5))
  // Brush marks, dust near the turf and a season of knocks.
  const r=rand(site+77)
  for(let i=0;i<(low?120:420);i++){c.globalAlpha=.035;const x=r(),y=r()*boardHeight;line(c,r()<.5?'#000000':'#ffffff',.004+.012*r(),[x,y],[x+.02*(r()-.5),y+.05+.2*r()])}
  c.globalAlpha=1;const g=c.createLinearGradient(0,0,0,.34);g.addColorStop(0,'rgba(70,52,34,.42)');g.addColorStop(1,'rgba(70,52,34,0)');box(c,g,0,0,1,.34)
 })
 const position:number[]=[],normal:number[]=[],uv:number[]=[],index:number[]=[]
 for(const {outline,z=0} of design.boards){
  const area=outline.reduce((n,[x,y],i)=>{const [a,b]=outline[(i+1)%outline.length];return n+x*b-a*y},0)
  const pts=area<0?[...outline].reverse():outline,contour=pts.map(([x,y])=>new T.Vector2(x,y)),faces=T.ShapeUtils.triangulateShape(contour,[])
  const t=.017
  for(const s of [1,-1]){const o=position.length/3;for(const [x,y] of pts){position.push(x,y,z+s*t);normal.push(0,0,s);uv.push(x,y/boardHeight)}for(const [a,b,c] of faces)index.push(...(s>0?[o+a,o+b,o+c]:[o+a,o+c,o+b]))}
  pts.forEach(([x,y],i)=>{const [a,b]=pts[(i+1)%pts.length],l=Math.hypot(a-x,b-y);if(l<1e-6)return
   const o=position.length/3,nx=(b-y)/l,ny=(x-a)/l
   for(const [u,v,w] of [[x,y,t],[x,y,-t],[a,b,-t],[a,b,t]]){position.push(u,v,z+w);normal.push(nx,ny,0);uv.push(u-nx*.012,(v-ny*.012)/boardHeight)}
   index.push(o,o+1,o+2,o,o+2,o+3)})
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index)
 const mat=low?new T.MeshLambertMaterial({map}):new T.MeshStandardMaterial({map,roughness:.52,metalness:0})
 mat.name='Local wing'
 const made={geo,mat};cache.set(key,made);return made
}
export function localWing(to:T.Group,site:number,side:number,inner:number,height:number,low:boolean){
 const {geo,mat}=build(site,low),m=new T.Mesh(geo,mat)
 m.name='Local wing'
 m.position.set(side*(inner+.07),.185,0);m.scale.set(1,(height-.19)/boardHeight,1)
 if(side<0)m.rotation.y=PI
 m.castShadow=m.receiveShadow=true
 to.add(m)
 return m
}
