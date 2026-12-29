// What is printed at Rotterdam: the boards round the sand in navy and in the dark green of the show, the band between the two
// floors of the long tent, the flags that hang along their poles, the arch at the gate, the wall for the interviews, the surround of the screen.
// The name of the town is the real one. The firms are invented (sponsors.ts) and stand where those of the real show stand.
import {rand} from '../mesh'
import {stroke,type Dots} from './chantilly-cloth'
import {Cloths as Sheet,word,type Pen} from './real/cloth'
import {boardsAt} from './sponsors'

const {PI,cos,max,min,sin}=Math
export const colours={navy:'#142a4a',green:'#1f3d3a',violet:'#3b3a86',white:'#f3f4f2',grey:'#c9ced1',orange:'#ee7a22',red:'#c4252d',gold:'#e2b23a',field:'#0d6a4a'}
const W=4096,H=1024
const at:Record<string,readonly [number,number,number,number,number]>={
 stand:[0,0,4096,110,42],south:[0,112,4096,110,42],west:[0,224,4096,110,42],band:[0,336,4096,110,40],
 arch:[0,450,1500,150,0],top:[1510,450,900,150,0],terrace:[2420,450,1676,116,18],wall:[0,606,700,410,0],flagN:[710,606,120,410,0],flagG:[840,606,120,410,0],flagO:[970,606,120,410,0],flagW:[1100,606,120,410,0],flagD:[1230,606,120,410,0],
 cube:[1360,606,300,410,0],low:[1670,606,1500,64,18],print:[1670,676,1500,100,0],gable:[1670,782,900,234,0],car:[2580,782,560,234,0],crate:[3180,606,300,300,0],nation:[3490,606,600,100,0],plain:[3490,716,200,100,0],teak:[3700,716,390,100,0]}
const box=(c:Pen,x:number,y:number,w:number,h:number,ink:string)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
// The sign of the show: the head of a horse in one line, inside a ring that does not quite close.
export function sign(c:Pen,x:number,y:number,r:number,ink:string,mane=ink){
 c.strokeStyle=ink;c.lineWidth=r*.13;c.lineCap='round';c.beginPath();c.arc(x,y,r,-.62*PI,1.22*PI);c.stroke()
 const P=(l:Dots)=>l.map(([a,b])=>[x+a*r,y+b*r] as const)
 stroke(c,P([[-.50,.62],[-.46,.18],[-.22,-.22],[.10,-.44],[.18,-.62]]),r*.15,ink,.5);stroke(c,P([[.10,-.44],[.34,-.30],[.60,.04],[.66,.22],[.52,.30],[.36,.20]]),r*.13,ink,.5);stroke(c,P([[.36,.20],[.16,.14],[.06,.30],[.02,.62]]),r*.12,ink,.5);stroke(c,P([[-.60,.10],[-.36,-.34],[-.02,-.60]]),r*.08,mane,.4)
}
// Name and town beside the sign, as they stand on every board of the show.
export function show(c:Pen,x:number,y:number,h:number,ink:string,mane=ink){sign(c,x+h*.44,y+h*.5,h*.40,ink,mane);word(c,'CSIO',x+h*1.02,y+h*.60,h*.40,ink,.10,'left','700');word(c,'ROTTERDAM',x+h*1.03,y+h*.86,h*.135,ink,.36,'left','600')}
type Cell=readonly [kind:'house'|'show'|'firm'|'town'|'plain',paper:string,ink:string,wide:number,firm?:number]
const {navy,green,violet,white,orange,red,gold,field}=colours
const hull=(c:Pen,x:number,y:number,s:number,ink:string)=>{stroke(c,[[x-s,y],[x-s*.8,y+s*.42],[x+s*.72,y+s*.42],[x+s*1.05,y-.05*s],[x-s,y]],s*.13,ink,0);stroke(c,[[x-s*.55,y-.05*s],[x-s*.55,y-s*.45],[x-s*.1,y-s*.45],[x-s*.1,y-.05*s]],s*.13,ink,0);stroke(c,[[x+s*.15,y-.05*s],[x+s*.15,y-s*.25],[x+s*.7,y-s*.25],[x+s*.7,y-.05*s]],s*.12,ink,0)}
function strip(c:Pen,w:number,h:number,order:readonly Cell[],seed:number,edge=''){
 const r=rand(seed),firms=boardsAt(17);let x=0,i=0
 while(x<w-2){
  const [kind,paper,ink,wide,n=0]=order[i++%order.length],left=w-x,L=left<h*wide*1.45?left:h*wide,f=firms[n%firms.length];c.save();c.beginPath();c.rect(x,0,L,h);c.clip();box(c,x,0,L,h,paper)
  if(kind==='house'){for(const u of L>h*6.6?[.27,.76]:[.5]){word(c,f.name,x+L*u+h*.45,h*.66,h*.34,ink,.14,'center','600');const t=c.measureText('').width;void t;hull(c,x+L*u-h*1.75,h*.56,h*.24,ink)}}
  else if(kind==='show')for(const u of L>h*8?[.2,.62]:[.5])show(c,x+L*u-h*1.05,h*.06,h*.88,ink,'#e2574c')
  else if(kind==='town'){word(c,'ROTTERDAM',x+L/2,h*.67,h*.37,ink,.22,'center','700');box(c,x+L/2-h*2.9,h*.44,h*.55,h*.10,orange);box(c,x+L/2+h*2.35,h*.44,h*.55,h*.10,orange)}
  else if(kind==='firm'){const big=f.name,k=big.length>14?.27:.35;word(c,big,x+L/2,h*(f.line?.55:.64),h*k,ink,big===big.toUpperCase()?.05:.01,'center',n%2?'700':'600');if(f.line)word(c,f.line,x+L/2,h*.82,h*.17,ink,.05,'center','500')}
  c.restore();box(c,x+L-2,0,2,h,'rgba(0,0,0,.40)');box(c,x,0,1.5,h,'rgba(255,255,255,.14)');x+=L
 }
 // Folds between the ties, sand thrown up against the foot.
 for(let k=0;k<120;k++){const X=w*r(),q=8+30*r(),g=c.createLinearGradient(X-q,0,X+q,h*(r()-.5));g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,r()<.55?`rgba(0,6,14,${.04+.10*r()})`:`rgba(255,255,255,${.03+.05*r()})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(X-q,0,2*q,h)}
 const g=c.createLinearGradient(0,h*.72,0,h);g.addColorStop(0,'rgba(196,176,140,0)');g.addColorStop(1,'rgba(196,176,140,.30)');c.fillStyle=g;c.fillRect(0,h*.7,w,h*.3);for(let k=0;k<260;k++){const X=w*r(),Y=h*(1-.4*r()*r());c.fillStyle=`rgba(200,182,150,${.12+.3*r()})`;c.fillRect(X,Y,1+3*r(),1+2*r())}if(edge)box(c,0,0,w,h*.07,edge)
}
const N:Cell=['house',navy,white,7.6],S:Cell=['show',green,white,4.4],T:Cell=['town',navy,white,6.6],V:Cell=['firm',violet,white,4.2,1],M:Cell=['firm',white,navy,4.4,2],G:Cell=['firm',field,'#f6e25a',5.2,3],R:Cell=['firm',red,white,4.6,4],O:Cell=['firm',orange,white,4.4,2],D:Cell=['show',navy,white,4.4],P:Cell=['firm',white,'#7a2d86',4.2,1]
const flag=(paper:string,ink:string,draw:(c:Pen,w:number,h:number)=>void)=>(c:Pen,w:number,h:number)=>{box(c,0,0,w,h,paper);void ink;draw(c,w,h);for(let k=0;k<5;k++)box(c,w*(.1+.2*k),0,w*.06,h,k%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.07)')}
const upright=(c:Pen,t:string,w:number,h:number,s:number,ink:string,at_=.5)=>{c.save();c.translate(w*.5,h*at_);c.rotate(-PI/2);word(c,t,0,s*.36,s,ink,.08,'center','700');c.restore()}
const art:Record<string,(c:Pen,w:number,h:number)=>void>={
 stand:(c,w,h)=>strip(c,w,h,[N,M,G,N,V,D,O,P,N,S,G,M],61),south:(c,w,h)=>strip(c,w,h,[N,S,G,S,N,D,T,V,N,S],67),west:(c,w,h)=>strip(c,w,h,[N,S,N,T,S,R,N,D],71),
 band:(c,w,h)=>strip(c,w,h,[['plain',green,white,.5],S,['house',green,white,6.6],['firm',green,white,5,2],S,['town',green,white,6.6],['firm',green,white,5,1]],73),
 arch:(c,w,h)=>{box(c,0,0,w,h,navy);for(const u of [.14,.5,.86])word(c,boardsAt(17)[0].name,w*u,h*.66,h*.38,white,.12,'center','600')},
 top:(c,w,h)=>{box(c,0,0,w,h,navy);word(c,'CSIO ROTTERDAM',w/2,h*.66,h*.36,white,.14,'center','600');for(const u of [.09,.91])sign(c,w*u,h*.52,h*.28,white)},
 terrace:(c,w,h)=>strip(c,w,h,[N,D],79),
 wall:(c,w,h)=>{box(c,0,0,w,h,'#f2f3f1');const f=boardsAt(17);for(let j=0;j<7;j++)for(let i=0;i<7;i++){const x=w*(i+.5)/7,y=h*(j+.6)/7;(i+j)%2?show(c,x-h*.055,y-h*.045,h*.075,'#5a6a86'):word(c,f[(i+3*j)%f.length].name,x,y,h*.020,'#5a6a86',.08,'center','600')}},
 flagN:flag(navy,white,(c,w,h)=>upright(c,boardsAt(17)[0].name,w,h,w*.46,white)),flagG:flag(green,white,(c,w,h)=>{sign(c,w/2,h*.14,w*.30,white,'#e2574c');upright(c,'ROTTERDAM',w,h,w*.40,white,.58)}),
 flagO:flag(orange,white,(c,w,h)=>{box(c,0,h*.80,w,h*.20,navy);upright(c,boardsAt(17)[2].name.toUpperCase(),w,h,w*.30,white,.42)}),flagW:flag('#f1f2f0',navy,(c,w,h)=>{box(c,0,0,w,h*.12,orange);box(c,0,h*.62,w,h*.38,'#2456a6');sign(c,w/2,h*.36,w*.28,'#1d3557')}),flagD:flag(field,'#f6e25a',(c,w,h)=>{stroke(c,[[w*.12,h*.86],[w*.88,h*.52]],w*.16,'#f2d53c',0);upright(c,boardsAt(17)[3].name,w,h,w*.27,white,.40)}),
 cube:(c,w,h)=>{box(c,0,0,w,h,navy);hull(c,w/2,h*.30,h*.10,white);word(c,boardsAt(17)[0].name,w/2,h*.56,h*.085,white,.12,'center','600');word(c,'ROTTERDAM',w/2,h*.74,h*.045,white,.3,'center','600')},
 low:(c,w,h)=>{let x=0,i=0;const f=boardsAt(17);while(x<w){box(c,x,0,h*5.2,h,i%3===2?'#f1f2f0':navy);word(c,[f[0].name,'CSIO ROTTERDAM',f[1].name][i%3],x+h*2.6,h*.66,h*.38,i%3===2?navy:white,.12,'center','600');box(c,x,0,2,h,'rgba(0,0,0,.4)');x+=h*5.2;i++}},
 print:(c,w,h)=>{box(c,0,0,w,h,navy);word(c,'CSIO',w*.115,h*.68,h*.46,white,.06,'left','700');word(c,'Haven  Rotterdam',w*.265,h*.68,h*.46,white,.03,'left','500');for(const u of [.33,.66])box(c,w*u-1,0,2,h,'rgba(0,0,0,.45)')},
 gable:(c,w,h)=>{box(c,0,0,w,h,'#f1f2ef');show(c,w*.5-h*.72,h*.40,h*.58,'#1f3d3a','#d8463c');box(c,0,h*.965,w,h*.035,green)},
 car:(c,w,h)=>{box(c,0,0,w,h,'#15181a');sign(c,w*.30,h*.5,h*.36,'#eef0ef');word(c,'CSIO',w*.52,h*.58,h*.30,'#eef0ef',.06,'left','700');word(c,'ROTTERDAM',w*.525,h*.76,h*.10,'#eef0ef',.3,'left','600')},
 crate:(c,w,h)=>{const r=rand(9);for(let j=0;j<6;j++){const k=.86+.24*r();box(c,0,h*j/6,w,h/6,`rgb(${196*k|0},${158*k|0},${108*k|0})`);for(let i=0;i<26;i++)box(c,w*r(),h*(j+.1+.8*r())/6,30+90*r(),1,'rgba(90,60,30,.22)');box(c,0,h*j/6,w,2,'rgba(40,24,10,.6)')}for(const u of [0,.9])box(c,w*u,0,w*.1,h,'rgba(150,112,68,.75)');hull(c,w/2,h*.40,h*.11,'#2b2a28');word(c,'ROTTERDAM',w/2,h*.70,h*.10,'#2b2a28',.12,'center','700')},
 nation:(c,w,h)=>{box(c,0,0,w,h,navy);word(c,'NATIONS CUP',w/2,h*.66,h*.40,white,.10,'center','700')},
 plain:(c,w,h)=>box(c,0,0,w,h,navy),teak:(c,w,h)=>{for(let i=0;i<9;i++)box(c,0,h*i/9,w,h/9-1,['#a5673a','#93592f','#b3744a'][i%3])}
}
void max;void min;void cos;void sin
// One of the tall flags as a painting for the moving cloth, on the sixty by forty of every flag.
export const tall=(what:string)=>(c:Pen)=>{c.save();c.scale(60/95,40/310);art[what](c,95,310);c.restore()}
export class Cloths extends Sheet{constructor(low:boolean){super({wide:W,high:H,at,art,cut:['gable']},low)}}
