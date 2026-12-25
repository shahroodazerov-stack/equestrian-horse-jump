// Planks and gates that hang in flat cups under the poles. They are drawn with the paint of
// the poles (web/rail-finish.ts), as one geometry each about its own middle, so that they
// join the one mesh of all loose poles and cost no draw call. The texture runs with the
// board: `u` along its length, `v` across the grain.
import * as T from 'three'
import type {Design,Hung} from './fence-style'
import type {Tones} from './fence-posts'
import {ageOf} from './wear'
const {sin,cos,PI,min,max,abs,round,hypot}=Math
type Q=[number,number]
class Timber{
 pos:number[]=[];nor:number[]=[];col:number[]=[];uv:number[]=[];idx:number[]=[];private c=new T.Color()
 constructor(private length:number,private phase:number){}
 // Four corners seen from outside, anticlockwise. `up` lays the grain upright.
 quad(p:readonly (readonly [number,number,number])[],n:readonly [number,number,number],colour:number,gain=1,up=false){
  const b=this.pos.length/3;for(const [x,y,z] of p){this.pos.push(x,y,z);this.nor.push(...n);this.uv.push(min(1,max(0,x/this.length+.5)),this.phase+(up?x:y+z)/.32);this.c.setHex(colour).multiplyScalar(gain*(.965+.045*sin(x*5.3+y*17+z*40)));this.col.push(this.c.r,this.c.g,this.c.b)}
  for(let i=1;i<p.length-1;i++)this.idx.push(b,b+i,b+i+1)
 }
 // A board whose edges may run in any line, planed round: `cols` places along it, a paint
 // for each field and band.
 board(cols:readonly number[],lo:(x:number)=>number,hi:(x:number)=>number,t:number,paint:(x:number,band:number)=>number,bands:readonly number[]=[0,1],lean=0){
  const e=.005,h=t/2,at=(x:number,f:number,s:number):[number,number,number]=>{const a=lo(x)+e,b=hi(x)-e,y=a+(b-a)*f;return [x+(x===cols[0]||x===cols[cols.length-1]?0:lean*(f-.5)*(b-a)),y,s*h]}
  for(let i=0;i<cols.length-1;i++){const x=cols[i],u=cols[i+1],m=(x+u)/2;for(let j=0;j<bands.length-1;j++){const f=bands[j],g=bands[j+1],c=paint(m,j);this.quad([at(x,f,1),at(u,f,1),at(u,g,1),at(x,g,1)],[0,0,1],c);this.quad([at(u,f,-1),at(x,f,-1),at(x,g,-1),at(u,g,-1)],[0,0,-1],c,.97)}
   const c0=paint(m,0),c1=paint(m,bands.length-2);for(const [f,edge,c] of [[0,lo,c0],[1,hi,c1]] as const){const s=f?1:-1,p=at(x,f,1),q=at(u,f,1),r=at(x,f,-1),v=at(u,f,-1),y0=edge(x),y1=edge(u),a:[number,number,number]=[p[0],y0,h-e],b:[number,number,number]=[q[0],y1,h-e],d:[number,number,number]=[r[0],y0,-h+e],g:[number,number,number]=[v[0],y1,-h+e],nx=-(y1-y0)/(u-x)*s,l=hypot(nx,1),N:[number,number,number]=[nx/l,s/l,0],F:[number,number,number]=[0,s*.7,.7],B:[number,number,number]=[0,s*.7,-.7]
    if(f){this.quad([p,q,b,a],F,c,1.05);this.quad([a,b,g,d],N,c,1.04);this.quad([d,g,v,r],B,c)}else{this.quad([a,b,q,p],F,c,.62);this.quad([d,g,b,a],N,c,.55);this.quad([r,v,g,d],B,c,.62)}}}
  for(const s of [-1,1]){const x=s<0?cols[0]:cols[cols.length-1],c=paint(x-s*.01,0),a=lo(x)+e,b=hi(x)-e,z=s*h;this.quad([[x,a,z],[x,a,-z],[x,b,-z],[x,b,z]],[s,0,0],c,.8)}
 }
 // A square bar between two points of the plane, for the pales and the brace of a gate.
 bar([x,y]:Q,[u,v]:Q,z:number,w:number,t:number,colour:number,point=0){
  const l=hypot(u-x,v-y)||1,cx=(u-x)/l,cy=(v-y)/l,nx=-cy*w/2,ny=cx*w/2,up=abs(cy)>.6,o:Q[]=point?[[x-nx,y-ny],[u-nx-cx*point,v-ny-cy*point],[u,v],[u+nx-cx*point,v+ny-cy*point],[x+nx,y+ny]]:[[x-nx,y-ny],[u-nx,v-ny],[u+nx,v+ny],[x+nx,y+ny]]
  // The outline runs clockwise when the bar climbs: turn it, so that both faces look out.
  let area=0;for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length];area+=a[0]*b[1]-b[0]*a[1]}if(area<0)o.reverse();const h=t/2
  this.quad(o.map(([a,b])=>[a,b,z+h] as const),[0,0,1],colour,1,up);this.quad([...o].reverse().map(([a,b])=>[a,b,z-h] as const),[0,0,-1],colour,.95,up);for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length],m=hypot(b[0]-a[0],b[1]-a[1]);if(m<.004)continue;const n:[number,number,number]=[(b[1]-a[1])/m,-(b[0]-a[0])/m,0];this.quad([[a[0],a[1],z+h],[a[0],a[1],z-h],[b[0],b[1],z-h],[b[0],b[1],z+h]],n,colour,n[1]<-.3?.6:.92,up)}
 }
 build(m:T.Material){const g=new T.BufferGeometry();for(const [k,d,n] of [['position',this.pos,3],['normal',this.nor,3],['color',this.col,3],['uv',this.uv,2]] as const)g.setAttribute(k,new T.Float32BufferAttribute(d,n));g.setIndex(this.idx);g.userData.preserveTint=true;return new T.Mesh(g,m)}
}
// What a season has done to a board: the lower edge rubbed to the wood where it stood in the
// store, chips along the upper one where poles came down on it, long scrapes, a place that
// was painted over from another tin (never beyond its own stripe), and sand up to the first
// grain. Thin faces before the front.
function used(k:Timber,w:number,t:number,lo:(x:number)=>number,hi:(x:number)=>number,seed:number,age:number,colour:(x:number)=>number,part=[0,1]){
 let u=seed*7919+13;const r=()=>(u=(u*16807)%2147483647)/2147483647,wood=[0xa58c68,0x7d6a50,0xc2b597],lay=(p:readonly Q[],c:number,z:number,s=1)=>k.quad((s>0?p:[...p].reverse()).map(([x,y])=>[x,y,s*z] as const),[0,0,s],c)
 for(const s of [1,-1]){const a=t/2+.0008
  if(r()<.35+.4*age){const x=(r()-.5)*1.3*w,b=.16+.22*r(),tall=hi(x)-lo(x),y0=lo(x)+tall*part[0]+(part[0]?.003:.012),y1=lo(x)+tall*part[1]-(part[1]<1?.003:.014);lay([[x-b,y0+.004],[x+b*.96,y0],[x+b,y1-.004],[x-b*.97,y1]],new T.Color(colour(x)).multiplyScalar(1).lerp(new T.Color(r()<.5?0xffffff:0x6d6a60),.10).getHex(),a-.0002,s)}
  for(let i=0,n=round(3+9*age);i<n;i++){const x=(r()*2-1)*(w-.12),b=.02+.09*r()*r(),y=lo(x)+.0052,h=.005+.016*r();lay([[x-b,y],[x+b,y],[x+b*.55,y+h*.7],[x-b*.2,y+h],[x-b*.7,y+h*.5]],wood[i%3],a,s)}
  for(let i=0,n=round(2+8*age);i<n;i++){const x=(r()*2-1)*(w-.12),b=.008+.028*r(),y=hi(x)-.0052,h=.006+.020*r();lay([[x-b*.6,y-h*.6],[x+b*.2,y-h],[x+b*.8,y-h*.5],[x+b,y],[x-b,y]],wood[(i+1)%3],a,s)}
  for(let i=0,n=round(1+5*age);i<n;i++){const x=(r()*2-1)*(w-.25),y=lo(x)+(hi(x)-lo(x))*(.2+.6*r()),b=.03+.11*r(),e=(r()-.5)*.05,h=.0016+.0022*r();lay([[x-b,y-e],[x+b*.3,y+e*.3-h],[x+b,y+e],[x-b*.2,y-e*.2+h]],wood[(i+2)%3],a,s)}}
}
const line=(a:number,b:number,n:number)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
// Which board of which fence: `n` counts from the top. No two shows cut the same edge.
export function hungBoard(d:Design,h:Hung,n:number,width:number,tones:Tones,low:boolean,m:T.Material):T.Mesh{
 const w=width/2+.052,H=h.height,t=h.thick,seed=d.site*7+(d.num??1)*3+(d.part??0)*2,[A,B,C]=(d.part??0)===2?[tones[1],tones[0],tones[2]] as const:tones,k=new Timber(2*w+.05,(seed*.31+n*.23)%1),steel=0x8f999e
 const firm=d.site===5&&d.wing==='n'&&(d.part??0)>0
 if(d.kind==='gate'&&firm)balcony(k,w,H,t,[A,B,C],d.part===1,low)
 else if(d.kind==='gate'){gate(k,w,H,t,seed,[A,B,C],low);if(!low)for(const s of [1,-1])used(k,w,t,()=>s*(H/2-.035)-.035,()=>s*(H/2-.035)+.035,seed+s*3,ageOf(d.site)*.6,()=>A)}
 else{
  const cut=(d.site+(d.num??1))%5,fields=[5,7,3,9,6][(seed>>1)%5],style=(d.site*2+seed)%6,N=low?fields:max(fields,cut===1||cut===2?24:fields*2),cols=line(-w,w,N),period=[.62,.86,.48][seed%3]
  // Straight, a slow wave, scallops, a bow in the middle, or two notches at the ends.
  const lo=(x:number)=>cut===1?-H/2+.020*H/.2*(1+cos(2*PI*x/period)):cut===2?-H/2+.045*H/.2*(1-abs(sin(PI*x/period))**.7):cut===3?-H/2+.055*H/.2*min(1,(x/w)**2*1.15):-H/2,hi=()=>H/2
  const field=(x:number)=>min(fields-1,Math.floor((x+w)/(2*w)*fields)),e=(x:number)=>abs(x)
  // Most boards have one colour and a mark, only some are set out in fields like a pole.
  const pick=[
   (x:number)=>field(x)%2?B:A,
   (_:number,b:number)=>b?A:B,
   (x:number)=>e(x)<w*.36?A:B,
   (x:number)=>e(x)>w-.30?C:e(x)>w-.40?B:A,
   (x:number)=>e(x-w*.22)<.34?B:A,
   (x:number,b:number)=>b===1&&e(x)<w*.70?A:B][n&&style!==1?[3,4,1,1,3,2][style]:style],bands=(n&&style!==1?[3,4,1,1,3,2][style]:style)===1?[0,.24,1]:style===5&&!n?[0,.28,.72,1]:[0,1]
  k.board(cols,lo,hi,t,pick,bands,style===0&&!low?.35:0)
  if(!low)used(k,w,t,lo,hi,seed+n*5,ageOf(d.site),x=>pick(x,bands.length>2?1:0),bands.length>2?[bands[1],bands[2]]:undefined)
  if(firm&&!n)for(const z of [1,-1])letters(k,'VUILLEMOT',.11,H*.56,z,t/2+.0014,0xf4ead0)
  // One of the boards has split along the grain and got a batten screwed over it.
  if(!low&&(seed+n)%4===0){const x=w*(.18+.4*((seed*.37)%1))*(seed%2?1:-1);k.bar([x-.0,-H/2+.03],[x+.012,H/2-.015],-t/2-.011,.075,.022,0x9a8262);k.quad([[x-.42,-H*.12,t/2+.0006],[x+.06,-H*.135,t/2+.0006],[x+.30,-H*.09,t/2+.0006],[x+.02,-H*.11,t/2+.0006]],[0,0,1],0x2a1e14)}
  if(!low)for(const x of [-w+.10,-w+.16,w-.16,w-.10])for(const y of H>.25?[-H*.28,H*.28]:[0])k.bar([x-.007,y],[x+.007,y],t/2+.002,.014,.005,steel)
 }
 // The iron at both ends: a plate round the board, a tongue that lies in the flat cup.
 for(const s of [-1,1]){const x=s*(w-.022);k.bar([x,-min(H/2-.012,.10)],[x,min(H/2-.012,.10)],t/2+.0025,.045,.005,steel);k.bar([x,-min(H/2-.012,.10)],[x,min(H/2-.012,.10)],-t/2-.0025,.045,.005,steel);k.bar([s*(w-.03),0],[s*(w+.026),0],0,.036,.012,steel)}
 return k.build(m)
}
// The firm that pays for the combination in Paris: a sign writer's capitals, thick down and
// thin across, in the strokes of a flat brush.
const strokes:Record<string,Q[][]>={V:[[[0,1],[.46,0],[.92,1]]],U:[[[0,1],[0,.24],[.16,.04],[.40,0],[.64,.04],[.80,.24],[.80,1]]],I:[[[0,0],[0,1]]],L:[[[0,1],[0,0],[.62,0]]],E:[[[.66,0],[0,0],[0,1],[.64,1]],[[0,.52],[.50,.52]]],M:[[[0,0],[.06,1],[.52,.22],[.98,1],[1.04,0]]],O:[[[.46,0],[.78,.14],[.92,.5],[.78,.86],[.46,1],[.14,.86],[0,.5],[.14,.14],[.46,0]]],T:[[[-.02,1],[.82,1]],[[.40,1],[.40,0]]]}
const room:Record<string,number>={V:.92,U:.80,I:0,L:.62,E:.66,M:1.04,O:.92,T:.80}
function letters(k:Timber,name:string,gap:number,h:number,side:number,z:number,colour:number){
 const s=h*.92,all=[...name].reduce((a,c)=>a+room[c]*s+gap*h*2.6,-gap*h*2.6);let x=-all/2
 for(const c of name){for(const line of strokes[c])for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[u,v]=line[i],l=hypot(u-a,v-b),fat=h*(.075+.125*abs(v-b)/l),nx=-(v-b)/l*fat/2,ny=(u-a)/l*fat/2,ex=(u-a)/l*fat*.22,ey=(v-b)/l*fat*.22,p=[[a*s-ex-nx,b*h-ey-ny],[u*s+ex-nx,v*h+ey-ny],[u*s+ex+nx,v*h+ey+ny],[a*s-ex+nx,b*h-ey+ny]].map(([X,Y])=>[side*(x+X),Y-h/2,side*z] as const);k.quad(p,[0,0,side],colour)}x+=room[c]*s+gap*h*2.6}
}
// The gate of the combination is a length of balcony from the boulevard: two bars, between them
// whiplash curves that spring from the foot, and on the first of the two a board with the name.
function balcony(k:Timber,w:number,H:number,t:number,[A,,C]:Tones,named:boolean,low:boolean){
 const B=0x24382f
 const top=H/2,bot=-H/2,W=w-.030,cols=line(-w,w,low?4:8),rail=(y:number,h:number,c:number,z=t)=>k.board(cols,()=>y-h/2,()=>y+h/2,z,()=>c);rail(top-.030,.060,A);rail(bot+.030,.060,A);rail(top-.115,.022,A,t*.5);for(const x of [-W,W])k.bar([x,bot+.05],[x,top-.05],0,.052,t,A)
 const y0=bot+.055,h=H-.055-.126,half=named?.78:0,n=named?2:4,room=(W-.03-half)/n
 for(const s of [-1,1])for(let i=0;i<n;i++){const x=s*(half+room*(i+.5)),e=(i%2?-1:1)*s,curve=(p:readonly Q[],a:number,b:number,c:number)=>{for(let j=1;j<p.length;j++)k.bar([x+e*p[j-1][0]*room/2,y0+h*p[j-1][1]],[x+e*p[j][0]*room/2,y0+h*p[j][1]],0,a+(b-a)*(j-.5)/(p.length-1),.014,c)}
  // One long lash, one short that answers it, and a bud where they part.
  const sweep=(a:number,b:number,m:number,f:(u:number)=>Q)=>Array.from({length:m+1},(_,j)=>f(a+(b-a)*j/m));curve(sweep(0,1,low?5:12,u=>[-.86+1.55*u**1.6-.42*sin(PI*u)**2,sin(u*PI*.62)/sin(PI*.62)*1.0]),.030,.018,B);curve(sweep(0,1,low?4:10,u=>{const a=-PI*.45+u*PI*1.45,q=.44*(1-.45*u);return [.34+q*cos(a)*.9,.46+q*sin(a)]}),.024,.012,B);curve(sweep(0,1,low?3:7,u=>[-.80+.62*u,.02+.52*u**.7-.14*u*u]),.020,.012,B);k.bar([x-e*.10*room,y0+h*.56],[x-e*.02*room,y0+h*.72],.004,.045,.020,C,.03);k.bar([s*(half+room*i),y0],[s*(half+room*i),y0+h],0,.022,.022,A)}
 if(named){k.board(line(-half,half,low?2:6),()=>y0-.004,()=>y0+h+.004,t*.72,(_,b)=>b===1?A:C,[0,.09,.91,1]);for(const z of [1,-1])letters(k,'VUILLEMOT',.10,h*.42,z,t*.36+.0014,0xf4ead0)}
}
function gate(k:Timber,w:number,H:number,t:number,seed:number,[A,B,C]:Tones,low:boolean){
 const kind=seed%4,top=H/2,bot=-H/2,r=.070,cols=line(-w,w,low?4:8),W=w-.030,rail=(y:number,c:number,h=r,z=t)=>k.board(cols,()=>y-h/2,()=>y+h/2,z,()=>c)
 rail(top-r/2,A);rail(bot+r/2,A);for(const x of [-W,W])k.bar([x,bot+r],[x,top-r],0,.060,t,A)
 if(kind===0){ // Pales, their heads between the rails, a brace behind them.
  const n=low?9:19;for(let i=1;i<n;i++){const x=-W+2*W*i/n;k.bar([x,bot+r-.02],[x,top-r+.02],t/2+.006,.055,.018,i%6===3?C:B)}for(const s of [-1,1])k.bar([s*.03,bot+r],[s*(W-.05),top-r],-t/2-.004,.050,.020,A)}
 else if(kind===1){ // Five bars and a long cross, as at the end of a field.
  const n=max(1,round((H-2*r)/.17));for(let i=1;i<=n;i++)rail(bot+r/2+(H-r)*i/(n+1),i%2?B:A,.052,t*.7);for(const s of [-1,0,1])k.bar([s*W*.52,bot+r],[s*W*.52,top-r],t/2+.006,.055,.018,A);k.bar([-W+.04,bot+r],[-W*.52,top-r],t/2+.008,.046,.016,C);k.bar([W-.04,bot+r],[W*.52,top-r],t/2+.008,.046,.016,C)}
 else if(kind===2){ // Panels between stiles, three of them, the middle one wider.
  const x=[-W,-W*.40,W*.40,W];for(let i=0;i<3;i++){const a=x[i]+.03,b=x[i+1]-.03;k.board(line(a,b,low?2:6),()=>bot+r-.006,()=>top-r+.006,t*.4,()=>i===1?C:B);k.board(line(a+.07,b-.07,low?1:4),()=>bot+r+.05,()=>top-r-.05,t*.72,()=>i===1?B:A);if(i)k.bar([x[i],bot+r],[x[i],top-r],0,.060,t*.96,A)}}
 else{ // A lattice laid flat, every lath a little out of its place.
  const s=low?.42:.235,h=H-2*r;for(const e of [-1,1])for(let x=-W-h;x<W;x+=s){const a=max(-W,x),b=min(W,x+h);if(b-a<.06)continue;const p=(u:number):Q=>[e*u,bot+r+(u-x)];k.bar(p(a),p(b),e*.007,.036,.013,e>0?B:B)}k.bar([0,bot+r],[0,top-r],t/2-.004,.060,.014,C)}
}
