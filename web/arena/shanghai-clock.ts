// The clock on the sand of Shanghai after photograph 0517: a body of navy sheet with three sides, a wrist watch of brushed steel as
// wide as a horse is deep on each of them, a pole in two tubes and a pyramid with bright edges. White troughs stand along its foot.
// Where the maker had his name stands that of the show.
import type {Body,P3} from './body'
import type {Boards} from './shanghai-boards'
import {paint} from './surfaces'

const {PI,sin,cos}=Math
type C=CanvasRenderingContext2D
const type=(c:C,t:string,x:number,y:number,h:number,ink:string,gap=.03,weight=600)=>{c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font=`${weight} ${h}px "Barlow Condensed",sans-serif`;(c as unknown as {letterSpacing:string}).letterSpacing=h*gap+'px';c.fillText(t,x,y)}
// Twelve figures, a name, hands at nineteen to ten: only the middle of the dial, its rim is a disc of the same white.
const watch=(c:C,w:number,h:number)=>{
 c.fillStyle='#e4e6e3';c.fillRect(0,0,w,h);const x=w/2,y=h/2,R=w/2
 for(let i=1;i<=12;i++){const a=i*PI/6;type(c,String(i),x+R*.84*sin(a),y-R*.84*cos(a)+R*.02,R*.31,'#12161f',0,600)}
 type(c,'SHANGHAI',x,y-R*.34,R*.15,'#171c28',.06,700);type(c,'AUTOMATIC',x,y+R*.36,R*.075,'#3a4150',.08,500)
 c.strokeStyle='#1d2f66';c.fillStyle='#1d2f66';c.lineCap='round'
 for(const [a,l,t] of [[(9+41/60)*PI/6,.50,.072],[41*PI/30,.80,.050]] as const){c.lineWidth=R*t;c.beginPath();c.moveTo(x-R*.14*sin(a),y+R*.14*cos(a));c.lineTo(x+R*l*sin(a),y-R*l*cos(a));c.stroke()}
 c.lineWidth=R*.014;c.beginPath();c.moveTo(x,y+R*.2);c.lineTo(x+R*.22,y-R*.72);c.stroke();c.beginPath();c.arc(x,y,R*.055,0,2*PI);c.fill()
}
const plate=(c:C,w:number,h:number)=>{c.fillStyle='#142042';c.fillRect(0,0,w,h);type(c,'SHANGHAI',w/2,h*.38,h*.46,'#e6ebf3',.05,700);type(c,'GRAND PRIX',w/2,h*.76,h*.22,'#e6ebf3',.16,500)}
const line=(c:C,w:number,h:number)=>{c.fillStyle='#253663';c.fillRect(0,0,w,h);type(c,'SHANGHAI',w/2,h*.40,h*.62,'#dfe6f1',.04,700);c.fillStyle='#dfe6f1';c.fillRect(w*.40,h*.80,w*.20,h*.045)}
// Where the troughs stand, from the middle: sideways, forwards, half as long, turned across or not. No two at the same distance.
export const troughs:readonly (readonly [number,number,number,boolean])[]=[[.03,1.06,.60,false],[-.05,-1.04,.60,false],[1.07,.06,.58,true],[-1.05,-.04,.58,true]]
export const tall=3.84
export function clock(b:Body,q:Boards,o:{x:number,z:number,yaw:number},low:boolean){
 const c=cos(o.yaw),n=sin(o.yaw),at=(u:number,y:number,v:number):P3=>[o.x+u*c+v*n,y,o.z-u*n+v*c]
 const zinc=paint('steel',0x868c90),bright=paint('steel',0xa3a9ac),navy=paint('steel',0x1a2850),dark=paint('steel',0x1b1f29),white=paint('fibre',0xe7e7e2),dialled=paint('fibre',0xe4e6e3)
 // ---- the pyramid: sheets between four edges of steel, four lines on each, on a frame that keeps it off the sand
 const R=.76,y0=.14,y1=1.30,t=.06
 b.quad(dark,at(-R,.05,R),at(R,.05,R),at(R,.05,-R),at(-R,.05,-R))
 for(let i=0;i<4;i++){
  const a=i*PI/2,p=(u:number,y:number,v:number)=>at(u*cos(a)+v*sin(a),y,-u*sin(a)+v*cos(a)),half=(y:number)=>R+(t-R)*(y-y0)/(y1-y0)
  b.quad(navy,p(-R,y0,R),p(R,y0,R),p(t,y1,t),p(-t,y1,t));b.quad(dark,p(-R+.04,0,R-.05),p(R-.04,0,R-.05),p(R-.04,y0,R-.05),p(-R+.04,y0,R-.05));b.bar(bright,p(-R-.02,y0-.01,R+.01),p(R+.02,y0-.01,R+.01),.035,.05)
  b.bar(bright,p(R,y0,R),p(t,y1,t),.055,.045)
  // Smaller to the top, as the sheet is.
  const face=q.one('clock line',220,60,line);for(const [y,w] of [[.22,.50],[.49,.37],[.69,.27],[.84,.19]] as const){const h=w*.448,u=half(y+h),d=.008;q.print.quad(p(-w*.96,y,half(y)+d),p(w*.96,y,half(y)+d),p(w*.96,y+h,u+d),p(-w*.96,y+h,u+d),face)}
 }
 b.pipe(bright,[at(0,y1-.03,0),at(0,1.62,0)],.055,low?6:10);b.pipe(zinc,[at(0,1.60,0),at(0,1.66,0)],.078,low?6:10,.078,true);b.pipe(dark,[at(0,1.66,0),at(0,1.90,0)],.062,low?6:10);if(!low)b.pipe(zinc,[at(.05,1.50,.0),at(.12,1.50,0)],.02,6,.02,true)
 // ---- the body: three sides of a metre, trims on the corners
 const W=.53,h0=1.86,h1=tall,d=W/Math.sqrt(3),K=[0,1,2].map(i=>{const a=i*2*PI/3;return (u:number,y:number,v:number)=>at(u*cos(a)+v*sin(a),y,-u*sin(a)+v*cos(a))})
 for(const y of [h0,h1]){const Q=K.map(p=>p(-W,y,d)) as [P3,P3,P3];b.tri(navy,...(y===h1?Q:[Q[0],Q[2],Q[1]]) as [P3,P3,P3])}
 for(const p of K){
  b.quad(navy,p(-W,h0,d),p(W,h0,d),p(W,h1,d),p(-W,h1,d));b.bar(zinc,p(-W,h0-.01,d),p(-W,h1+.01,d),.05,.05);for(const y of [h0+.01,h1-.01])b.bar(zinc,p(-W,y,d),p(W,y,d),.03,.03)
  q.print.quad(p(-W+.05,h0+.09,d+.006),p(W-.05,h0+.09,d+.006),p(W-.05,h0+.45,d+.006),p(-W+.05,h0+.45,d+.006),q.one('clock plate',260,96,plate))
  if(!low){for(const y of [h0+.14,h0+.40])b.bar(zinc,p(W-.13,y,d+.012),p(W-.045,y,d+.012),.022,.035);b.quad(dark,p(-W+.03,h0+.50,d+.004),p(W-.03,h0+.50,d+.004),p(W-.03,h0+.512,d+.004),p(-W+.03,h0+.512,d+.004))}
  // The watch: a drum, its bevelled ring, the dial a finger deep in it, four horns that bend back to the sheet, the crown on the right.
  const y=h0+1.21,m=low?14:36,e=d+.06;b.pipe(zinc,[p(0,y,d-.02),p(0,y,e)],.455,m,.50);b.pipe(bright,[p(0,y,e),p(0,y,e+.20)],.505,m);b.pipe(zinc,[p(0,y,e+.20),p(0,y,e+.235)],.505,m,.487);b.pipe(bright,[p(0,y,e+.235),p(0,y,e+.275)],.487,m,.435)
  b.pipe(dialled,[p(0,y,e),p(0,y,e+.245)],.455,m,.455,true);const f=.322;q.print.quad(p(-f,y-f,e+.247),p(f,y-f,e+.247),p(f,y+f,e+.247),p(-f,y+f,e+.247),q.one('clock dial',256,256,watch))
  if(!low){for(let i=0;i<60;i++){const a=i*PI/30,big=i%5===0,r0=big?.372:.392,r1=.418,s=sin(a),k=cos(a),w=big?.007:.0028;b.quad(dark,p(r0*s-w*k,y+r0*k+w*s,e+.248),p(r1*s-w*k,y+r1*k+w*s,e+.248),p(r1*s+w*k,y+r1*k-w*s,e+.248),p(r0*s+w*k,y+r0*k-w*s,e+.248));b.quad(dark,p(r0*s+w*k,y+r0*k-w*s,e+.248),p(r1*s+w*k,y+r1*k-w*s,e+.248),p(r1*s-w*k,y+r1*k+w*s,e+.248),p(r0*s-w*k,y+r0*k+w*s,e+.248))}}
  for(const s of [-1,1])for(const k of [-1,1])b.pipe(bright,[p(s*.33,y+k*.36,e+.17),p(s*.335,y+k*.47,e+.155),p(s*.33,y+k*.56,e+.10),p(s*.318,y+k*.615,e+.02),p(s*.31,y+k*.63,e-.06)],.066,low?5:9,.036,true)
  b.pipe(bright,[p(.495,y,e+.11),p(.545,y,e+.11)],.035,8);b.pipe(zinc,[p(.545,y,e+.11),p(.62,y,e+.11)],.066,low?8:14,.066,true)
 }
 if(!low)b.pipe(dark,[at(0,h1,0),at(0,h1+.09,0)],.014,5,.02,true)
 // ---- the troughs, boards on edge, the soil inside a hand below the rim
 for(const [u,v,l,across] of troughs){const e=l-.02,g=(a:number,y:number,x:number):P3=>across?at(u+x,y,v+a):at(u+a,y,v+x);for(const x of [-.15,.15])b.bar(white,g(-e,.13,x),g(e,.13,x),.025,.26);for(const x of [-e,e])b.bar(white,g(x,.13,-.15),g(x,.13,.15),.025,.26);const S=[g(-e,.20,.15),g(e,.20,.15),g(e,.20,-.15),g(-e,.20,-.15)] as const;across?b.quad(paint('render',0x4a3a2b),S[3],S[2],S[1],S[0]):b.quad(paint('render',0x4a3a2b),S[0],S[1],S[2],S[3])}
}
