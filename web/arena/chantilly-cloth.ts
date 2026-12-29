// The printed cloth of the show at Chantilly: wine-red boards with white lettering all round the ring, the plain
// wine-red cloth of the stand and of the guests' tent, and the white gable with a horse drawn on it in ink.
// The firms are invented (sponsors.ts), they stand where those of the real show stand.
import {rand} from '../mesh'
import {Cloths as Sheet,word,type Pen} from './real/cloth'
import {boardsAt} from './sponsors'

const wine='#6b1a3a',deep='#561430',white='#f3eeee'
const W=4096,H=1024
const at:Record<string,readonly [number,number,number,number,number]>={ring:[0,0,4096,128,33],far:[0,130,4096,128,33],plain:[0,260,4096,64,33],gable:[0,330,1560,600,0],name:[1570,330,640,200,0],lily:[1570,540,190,250,0],door:[1770,540,430,250,0],banner:[2220,330,180,560,0],south:[0,931,4096,92,33]}
export type Dots=readonly (readonly [number,number])[]
// One stroke of a brush: thin where it starts, full where it is pressed.
export function stroke(c:Pen,p:Dots,w:number,ink:string,taper=.75){
 const q:[number,number][]=[];for(let i=0;i<p.length-1;i++){const [a,b,d,e]=[p[Math.max(0,i-1)],p[i],p[i+1],p[Math.min(p.length-1,i+2)]];for(let t=0;t<1;t+=.05){const s=t*t,u=s*t,f=(k:0|1)=>.5*(2*b[k]+(d[k]-a[k])*t+(2*a[k]-5*b[k]+4*d[k]-e[k])*s+(3*b[k]-a[k]-3*d[k]+e[k])*u);q.push([f(0),f(1)])}}q.push([...p[p.length-1]])
 c.fillStyle=ink;q.forEach(([x,y],i)=>{const t=i/q.length,k=w*(1-taper+taper*Math.sin(Math.PI*Math.min(1,.12+t*.95)))/2;c.beginPath();c.arc(x,y,k,0,7);c.fill()})
}
// The name in the hand of a brush, drawn letter by letter: nine letters on a line, `s` dots to the height of a small one.
const letters:readonly (readonly Dots[])[]=[
 [[[1.55,-1.75],[1.2,-2.05],[.6,-1.75],[.15,-.95],[.25,-.15],[.85,.02],[1.5,-.45]]],
 [[[1.95,-2.2],[1.85,-1.2],[1.75,0]],[[1.8,-.6],[2.2,-1.05],[2.5,-.9],[2.45,-.35],[2.6,0]]],
 [[[3.65,-.85],[3.3,-1.0],[2.95,-.55],[3.05,-.05],[3.45,-.25],[3.7,-.85],[3.68,-.2],[3.95,-.02]]],
 [[[4.2,-.95],[4.2,-.4],[4.15,0],[4.35,-.65],[4.75,-1.0],[4.95,-.6],[4.95,-.1],[5.15,-.02]]],
 [[[5.75,-1.95],[5.6,-.9],[5.6,-.15],[5.9,-.05]],[[5.2,-1.2],[5.7,-1.35],[6.25,-1.4]]],
 [[[6.4,-.95],[6.32,-.4],[6.42,0]],[[6.52,-1.45],[6.55,-1.5]]],
 [[[7.1,-2.35],[6.95,-1.2],[6.88,-.1],[7.05,0]]],
 [[[7.75,-2.4],[7.55,-1.2],[7.45,-.1],[7.65,0]]],
 [[[8.05,-.98],[8.1,-.35],[8.45,-.2],[8.8,-1.0]],[[8.82,-1.05],[8.6,-.1],[8.25,.8],[7.7,1.05],[7.5,.7]]]]
export const script=(c:Pen,x:number,y:number,s:number,ink:string,w=.17)=>{for(const l of letters)for(const p of l)stroke(c,p.map(([a,b])=>[x+(a-b*.16)*s,y+b*s] as const),w*s,ink,.55)}
// A horse over a fence and who rides it, quickly, from life.
function sketch(c:Pen,x:number,y:number,s:number){
 const P=(l:Dots)=>l.map(([a,b])=>[x+a*s/100,y+b*s/100] as const),ink='#23222a'
 // The coat first, in flat colour, a little off the line.
 c.fillStyle='#b3243c';c.beginPath();P([[-34,26],[-30,2],[-20,-14],[-8,-18],[0,-8],[4,8],[16,20],[26,22],[24,27],[8,27],[-4,22],[-8,40],[-20,52],[-34,50]]).forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.fill()
 c.fillStyle='#2b4f9e';c.beginPath();P([[-36,50],[-18,54],[-2,62],[2,78],[-10,98],[-22,100],[-14,80],[-34,74],[-52,96],[-60,90]]).forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.fill()
 c.fillStyle='#1f1e26';c.beginPath();c.ellipse(x-4*s/100,y-27*s/100,10*s/100,8.5*s/100,.35,0,7);c.fill();stroke(c,P([[4,-24],[10,-21],[13,-20]]),2.6*s/100,ink,.3);c.fillStyle='#d9a98c';c.beginPath();c.ellipse(x+1*s/100,y-17*s/100,5*s/100,5.5*s/100,.2,0,7);c.fill()
 for(const [l,w] of [[[[2,34],[18,8],[36,-10],[54,-18]],5],[[[54,-18],[55,-30],[61,-19]],3.4],[[[61,-19],[74,-6],[88,14],[99,27]],4.2],[[[99,27],[103,35],[97,41],[88,38]],4.6],[[[88,38],[76,31],[68,27],[60,24],[56,16]],3.6],[[[60,25],[54,38],[52,56],[58,74]],5.4],[[[30,-4],[24,8],[30,14]],2.4],[[[36,-9],[31,3],[38,8]],2.4],[[[43,-13],[39,-1],[46,3]],2.4],[[[49,-16],[46,-5],[53,-1]],2.4],
  [[[60,-16],[63,2],[64,20]],2],[[[80,2],[74,14],[72,28]],2],[[[92,33],[60,40],[30,28],[22,25]],1.8],[[[58,74],[66,84],[84,84],[92,96],[86,110]],4.6],[[[50,82],[60,96],[78,100],[80,114]],4],[[[2,36],[-18,54],[-42,60],[-64,76]],5],[[[-64,76],[-84,90],[-86,112],[-70,124],[-84,146],[-96,150]],4.8],[[[54,64],[36,88],[4,98],[-34,98]],3.4],[[[-34,98],[-46,114],[-36,130],[-50,148],[-62,150]],4.2],[[[-66,78],[-86,68],[-108,78],[-128,104]],3.4],[[[-70,80],[-90,78],[-106,96],[-116,114]],2.2]] as [Dots,number][])stroke(c,P(l),w*s/100,ink)
 c.fillStyle=ink;c.beginPath();c.ellipse(x+69*s/100,y-3*s/100,2.4*s/100,1.7*s/100,.6,0,7);c.fill();c.beginPath();c.ellipse(x+97*s/100,y+31*s/100,1.7*s/100,1.2*s/100,.6,0,7);c.fill()
}
// A head of a horse in a ring, the small mark between the names.
const mark=(c:Pen,x:number,h:number)=>{const s=h*.0052,P=(l:Dots)=>l.map(([a,b])=>[x+h*.26+(a-60)*s,h*.52+(b-12)*s] as const);for(const [l,w] of [[[[20,66],[30,22],[54,-18],[61,-19],[88,14],[99,30],[90,40],[66,28],[56,40],[54,66]],7],[[[54,-18],[55,-34],[62,-19]],5]] as [Dots,number][])stroke(c,P(l),w*s,white,.2);c.strokeStyle=white;c.lineWidth=h*.022;c.beginPath();c.arc(x+h*.26,h*.52,h*.36,0,7);c.stroke();return h*.86}
function strip(c:Pen,w:number,h:number,order:readonly number[],seed:number){
 const r=rand(seed),firms=boardsAt(12);let x=0,i=0
 while(x<w){
  // Each board is a sheet of three metres and a half on its own frame: a seam, and one is a little darker than the next.
  const n=order[i++%order.length],wide=Math.min(w-x,n<0?h*5.55:h*(n===0?7.2:6.1));c.fillStyle=r()<.5?wine:'#66183a';c.fillRect(x,0,wide,h);c.save();c.beginPath();c.rect(x,0,wide,h);c.clip()
  if(n<0){script(c,x+h*.55,h*.66,h*.235,white);script(c,x+h*3.0,h*.66,h*.235,white)}
  else{const f=firms[n%firms.length],big=f.name.toUpperCase(),t=big.length>14?.24:.30;let a=x+h*.4;if(n===0)a+=mark(c,a,h)+h*.12;word(c,big,a,h*(f.line?.58:.64),h*t,white,.10);if(f.line)word(c,f.line,a,h*.82,h*.13,white,.12,'left','500')}
  c.restore();c.fillStyle='rgba(20,0,8,.40)';c.fillRect(x+wide-2,0,2,h);c.fillStyle='rgba(255,220,230,.10)';c.fillRect(x,0,2,h);x+=wide
 }
 // The wind has pulled it: soft folds between the ties, dust from the ring along the hem.
 for(let k=0;k<150;k++){const X=w*r(),q=10+40*r(),g=c.createLinearGradient(X-q,0,X+q,h*(r()-.5));g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,r()<.5?`rgba(20,0,8,${.05+.12*r()})`:`rgba(255,215,228,${.03+.05*r()})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(X-q,0,2*q,h)}
 const g=c.createLinearGradient(0,h*.72,0,h);g.addColorStop(0,'rgba(170,150,110,0)');g.addColorStop(1,'rgba(170,150,110,.26)');c.fillStyle=g;c.fillRect(0,h*.7,w,h*.3);c.fillStyle='rgba(255,230,238,.20)';c.fillRect(0,0,w,2)
}
// On the side of the stand one mark follows the other, every metre and a third, and then the valley that pays for it in large.
function vale(c:Pen,W_:number,h:number){
 // This strip has fewer dots up than along.
 const w=33/1.04*h,r=rand(37),step=w/Math.round(w/(h*1.32));c.save();c.scale(W_/w,1);let x=0
 for(let i=0;x<w-4;i++){
  const big=i%10===7,wide=big?step*3:step;c.fillStyle=(i>>1)%2?'#76203f':'#6e1c3b';c.fillRect(x,0,Math.min(wide,w-x),h);c.save()
  if(big){mark(c,x+h*.16,h);word(c,'Vallée',x+h*1.05,h*.46,h*.30,white,.02,'left','600');word(c,'de la Nonette',x+h*1.05,h*.80,h*.27,white,.02,'left','600')}
  else{c.translate(x+wide/2-h*.215,h*.02);c.scale(.80,.80);mark(c,0,h);c.restore();c.save();word(c,'NONETTE',x+wide/2,h*.86,h*.115,white,.16,'center')}
  c.restore();if(i%2){c.fillStyle='rgba(20,0,8,.40)';c.fillRect(x+wide-2,0,2,h)}x+=wide
 }
 for(let k=0;k<60;k++){const X=w*r(),q=10+40*r(),g=c.createLinearGradient(X-q,0,X+q,h*(r()-.5));g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,r()<.5?`rgba(20,0,8,${.05+.12*r()})`:`rgba(255,215,228,${.03+.05*r()})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(X-q,0,2*q,h)}
 const g=c.createLinearGradient(0,h*.72,0,h);g.addColorStop(0,'rgba(170,150,110,0)');g.addColorStop(1,'rgba(170,150,110,.26)');c.fillStyle=g;c.fillRect(0,h*.7,w,h*.3);c.fillStyle='rgba(255,230,238,.20)';c.fillRect(0,0,w,2);c.restore()
}
const art:Record<string,(c:Pen,w:number,h:number)=>void>={
 ring:(c,w,h)=>strip(c,w,h,[-1,1,0,-1,4,0,3],11),far:(c,w,h)=>strip(c,w,h,[0,0,-1,3,1,-1,0,4],23),south:vale,
 plain:(c,w,h)=>{const r=rand(3);c.fillStyle=deep;c.fillRect(0,0,w,h);for(let k=0;k<240;k++){const x=w*r(),q=6+22*r();c.fillStyle=r()<.5?`rgba(20,0,8,${.05+.12*r()})`:`rgba(255,210,226,${.03+.05*r()})`;c.fillRect(x,0,q,h)}for(let x=0;x<w;x+=w/10){c.fillStyle='rgba(10,0,4,.45)';c.fillRect(x,0,3,h)}},
 gable:(c,w,h)=>{c.fillStyle='#eff1f3';c.fillRect(0,0,w,h);for(let i=1;i<4;i++){c.fillStyle='rgba(60,70,80,.10)';c.fillRect(w*i/4,0,3,h);c.fillStyle='rgba(255,255,255,.7)';c.fillRect(w*i/4+3,0,3,h)}
  sketch(c,w*.27,h*.46,h*.40);script(c,w*.52,h*.70,h*.093,'#26252d');word(c,'LES GRANDES ÉCURIES',w*.60,h*.86,h*.030,'#26252d',.26)},
 name:(c,w,h)=>{c.fillStyle=wine;c.fillRect(0,0,w,h);script(c,w*.13,h*.60,h*.215,white)},
 // The lily of the estate, on the cloths of the judges.
 lily:(c,w,h)=>{c.fillStyle=wine;c.fillRect(0,0,w,h);c.fillStyle=white;c.beginPath();c.moveTo(w/2,h*.14);c.bezierCurveTo(w*.70,h*.32,w*.62,h*.46,w*.56,h*.60);c.lineTo(w*.44,h*.60);c.bezierCurveTo(w*.38,h*.46,w*.30,h*.32,w/2,h*.14);c.fill();for(const s of [-1,1]){c.beginPath();c.moveTo(w/2+s*w*.09,h*.60);c.bezierCurveTo(w/2+s*w*.12,h*.40,w/2+s*w*.30,h*.30,w/2+s*w*.36,h*.42);c.bezierCurveTo(w/2+s*w*.38,h*.52,w/2+s*w*.28,h*.54,w/2+s*w*.27,h*.47);c.bezierCurveTo(w/2+s*w*.20,h*.46,w/2+s*w*.18,h*.54,w/2+s*w*.16,h*.60);c.fill()}c.fillRect(w*.27,h*.61,w*.46,h*.045);c.beginPath();c.moveTo(w*.42,h*.67);c.lineTo(w*.58,h*.67);c.lineTo(w*.53,h*.84);c.lineTo(w*.47,h*.84);c.fill()},
 door:(c,w,h)=>{c.fillStyle='#17141a';c.fillRect(0,0,w,h);c.fillStyle='#3a1020';c.fillRect(w*.06,h*.12,w*.88,h*.88);script(c,w*.2,h*.56,h*.11,white)},
 banner:(c,w,h)=>{c.fillStyle='#f0f0ee';c.fillRect(0,0,w,h);c.save();c.translate(w*.64,h*.94);c.rotate(-Math.PI/2);script(c,0,0,w*.30,'#26252d');c.restore();c.fillStyle=wine;c.fillRect(0,0,w,h*.05)}
}
export class Cloths extends Sheet{constructor(low:boolean){super({wide:W,high:H,at,art,cut:['gable']},low)}}
