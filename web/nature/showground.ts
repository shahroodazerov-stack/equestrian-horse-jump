// THE SHOW BEHIND THE COURSE. There is hardly a photograph of a great course without it: on the rise behind the ropes stand
// white tents with drawn-up peaks, a long marquee, and before them the cars of those who came to watch, parked in two rows on
// the grass, never quite straight, with gaps where somebody has left. It says how far away the horizon is and how big a horse
// is. No name stands on anything. Every land has its own cars and its own cloth.
import {L,type C,type P} from '../wild-houses'
import {tau,white,type Build} from './place-kit'

const {sin,cos,PI,abs,max,round}=Math
type Set={cloth:readonly C[],long:C,cars:readonly C[],kinds:readonly Kind[],n:number,gay:readonly C[]}
type Kind='estate'|'jeep'|'pickup'|'van'
const pale_:C=[.70,.69,.66],cream:C=[.66,.61,.50],silver:C=[.36,.37,.38],coal:C=[.022,.023,.026],navy:C=[.020,.034,.075],moss_:C=[.040,.065,.045],stone_:C=[.30,.27,.22],wine:C=[.16,.018,.022],snow:C=[.64,.64,.62],slate:C=[.10,.115,.13],sky:C=[.10,.19,.30]
const sets:Record<string,Set>={
 autumn:{cloth:[pale_,pale_,cream],long:pale_,cars:[moss_,silver,coal,snow,navy,slate,stone_,wine],kinds:['estate','jeep','estate','jeep','van'],n:17,gay:[[.05,.11,.07],[.30,.03,.03]]},
 alps:{cloth:[pale_,cream],long:cream,cars:[snow,silver,wine,coal,slate,stone_],kinds:['pickup','jeep','pickup','estate'],n:15,gay:[[.04,.09,.20],[.36,.10,.03]]},
 jungle:{cloth:[pale_],long:pale_,cars:[snow,snow,silver,coal,slate,wine],kinds:['estate','estate','jeep','van'],n:13,gay:[[.04,.20,.10],[.52,.36,.04]]},
 shore:{cloth:[pale_,cream],long:pale_,cars:[silver,navy,snow,moss_,sky,coal],kinds:['estate','jeep','van','estate'],n:14,gay:[[.05,.14,.26],[.45,.09,.04]]},
 blossom:{cloth:[pale_],long:pale_,cars:[snow,snow,coal,silver,slate,navy],kinds:['estate','van','estate'],n:13,gay:[[.28,.05,.08],[.10,.12,.20]]},
 lavender:{cloth:[pale_,cream],long:cream,cars:[silver,snow,wine,slate,coal,sky],kinds:['estate','estate','van','jeep'],n:14,gay:[[.05,.16,.08],[.36,.05,.03]]},
 heather:{cloth:[pale_],long:pale_,cars:[moss_,moss_,silver,coal,snow,slate,navy],kinds:['jeep','jeep','estate','pickup'],n:14,gay:[[.04,.07,.16],[.12,.05,.14]]},
 bluegrass:{cloth:[pale_],long:pale_,cars:[snow,coal,silver,slate,wine,stone_,navy],kinds:['pickup','jeep','estate','jeep'],n:19,gay:[[.05,.10,.07],[.28,.03,.05]]}
}
type Put=(x:number,y:number,z:number)=>P
// Side view of the sheet metal and of the glass above it: metres from the tail, height.
const shapes:Record<Kind,{w:number,body:readonly (readonly [number,number])[],cab:readonly (readonly [number,number])[],r:number,axle:readonly [number,number]}>={
 estate:{w:1.78,body:[[0,.34],[.04,.92],[1.0,.95],[3.25,.93],[4.35,.78],[4.52,.60],[4.52,.32]],cab:[[.14,.93],[.42,1.42],[2.35,1.46],[3.25,.92]],r:.32,axle:[.86,3.62]},
 jeep:{w:1.92,body:[[0,.46],[.03,1.10],[1.2,1.14],[3.3,1.12],[4.50,1.04],[4.66,.84],[4.66,.44]],cab:[[.08,1.11],[.24,1.78],[2.55,1.84],[3.3,1.11]],r:.39,axle:[.90,3.74]},
 pickup:{w:1.98,body:[[0,.52],[.03,1.16],[1.95,1.17],[3.95,1.17],[5.30,1.08],[5.45,.88],[5.45,.46]],cab:[[1.95,1.15],[2.10,1.80],[3.30,1.84],[3.98,1.15]],r:.41,axle:[1.05,4.38]},
 van:{w:1.94,body:[[0,.36],[.02,1.95],[3.35,1.97],[4.0,1.26],[4.85,1.02],[4.98,.78],[4.98,.34]],cab:[[3.0,1.28],[3.1,1.78],[3.42,1.80],[4.02,1.24]],r:.33,axle:[.95,4.02]}
}
const glass:C=[.030,.038,.046],tyre:C=[.017,.017,.018]
export const showground=(land:string):Build=>({k,low,q,at})=>{
 const own=sets[land],set=(x:number,z:number,turn:number,y=at(x,z)):Put=>{const c=cos(turn),s=sin(turn);return (a,b,e)=>[x+a*c+e*s,y+b,z-a*s+e*c]}
 const pick=<A>(a:readonly A[])=>a[Math.floor(q()*a.length)%a.length]
 const both=(a:P,b:P,c:P,d:P,t:C,g:number,back=.55)=>{k.face(a,b,c,d,L.plain,t,g);if(!low)k.face(b,a,d,c,L.plain,t,g*back)}
 // A tent with a drawn-up peak: the cloth hangs in a curve from the mast to the four corners.
 const peak=(x:number,z:number,w:number,turn:number)=>{
  const p=set(x,z,turn),t=pick(own.cloth),h=2.55,rows=[[1,h],[.66,h+.42],[.36,h+1.15],[.15,h+2.0],[.03,h+2.75]] as const,g=.94+.10*q()
  for(let j=0;j<4;j++){const a=j*PI/2,X=(r:number,s:number,y:number)=>{const u=w/2*r;return p(u*cos(a)*s+u*sin(a),y,-u*sin(a)*s+u*cos(a))}
   for(let i=0;i<rows.length-1;i++){const [r,y]=rows[i],[e,f]=rows[i+1];k.face(X(r,-1,y),X(r,1,y),X(e,1,f),X(e,-1,f),L.plain,t,g*(1-.03*i))}
   // A valance all round, a wall on the sides the wind comes from. The front is open and dark.
   k.face(X(1.01,-1,h-.30),X(1.01,1,h-.30),X(1.01,1,h+.02),X(1.01,-1,h+.02),L.plain,j===0&&q()<.4?pick(own.gay):t,g*.93)
   if(j)both(X(.985,-1,-.5),X(.985,1,-.5),X(.985,1,h-.2),X(.985,-1,h-.2),t,g*.90,.34);else k.beam(X(.985,-1,-.4),X(.985,-1,h),.07,L.plain,white)
  }
  // What is on sale: a table with a cloth, coats on a rail, boxes.
  const c=pick(own.gay);k.face(p(-w*.34,-.3,w*.30),p(w*.30,-.3,w*.30),p(w*.30,.86,w*.30),p(-w*.34,.86,w*.30),L.plain,c,.8);k.face(p(-w*.34,.86,w*.30),p(w*.30,.86,w*.30),p(w*.30,.86,w*.12),p(-w*.34,.86,w*.12),L.plain,c,1.1)
  if(!low)for(let i=0;i<6;i++){const u=-w*.36+w*.72*i/5,b=.24+.16*q();k.face(p(u-.16,1.75-b*2.4,-w*.30),p(u+.16,1.75-b*2.4,-w*.30),p(u+.16,1.78,-w*.30),p(u-.16,1.78,-w*.30),L.plain,pick(own.cars),1.3)}
 }
 // The long marquee: canvas over king poles, so that the ridge rises to each of them and hangs between, clear windows with a
 // round head on both sides, a scalloped edge, the ropes that hold it.
 const long=(x:number,z:number,bays:number,d:number,turn:number)=>{const p=set(x,z,turn),b=4.6,w=bays*b,h=2.35,t=own.long,n=low?1:4,trim=pick(own.gay)
  const ridge=(X:number)=>{const u=(X+w/2)/b,o=abs(((u+.5)%1+1)%1-.5)*2;return h+d*.20+1.05*(1-Math.sqrt(1-(1-o)*(1-o)*.96))},eave=(X:number)=>h-.10*abs(sin((X+w/2)/b*PI))
  for(const f of [-1,1])for(let i=0;i<bays;i++){const x0=-w/2+i*b,x1=x0+b,s=.95+.05*(i%2),P4=(a:P,b:P,c:P,d:P)=>(f>0?[a,b,c,d]:[b,a,d,c]) as [P,P,P,P]
    k.face(...P4(p(x0,-.7,f*d/2),p(x1,-.7,f*d/2),p(x1,h,f*d/2),p(x0,h,f*d/2)),L.plain,t,s*.90)
    for(let j=0;j<n;j++){const a=x0+b*j/n,c=x0+b*(j+1)/n,m=.42,q=(X:number,v:number)=>p(X,v===0?eave(X):v===1?ridge(X):eave(X)+(ridge(X)-eave(X))*m*.80,f*d/2*(v===0?1.03:v===1?0:1-m));for(const [v,e,g] of [[0,.5,1.0],[.5,1,1.05]] as const)k.face(...P4(q(a,v),q(c,v),q(c,e),q(a,e)),L.plain,t,s*g)
     if(!low){const y=(X:number)=>eave(X);k.tri(...((f>0?[p(a,y(a),f*d/2*1.035),p((a+c)/2,y((a+c)/2)-.34,f*d/2*1.035),p(c,y(c),f*d/2*1.035)]:[p(c,y(c),f*d/2*1.035),p((a+c)/2,y((a+c)/2)-.34,f*d/2*1.035),p(a,y(a),f*d/2*1.035)]) as [P,P,P]),L.plain,j%2?trim:t,[0,0],[1,0],[.5,1])}}
    if(!low){k.beam(p(x0,-.4,f*d/2),p(x0,h,f*d/2),.07,L.plain,white);k.beam(p(x0,h,f*d/2),p(x0,-.3,f*(d/2+1.7)),.028,L.plain,[.45,.40,.30])}
    const o=f*(d/2+.03);if(i===1&&f>0)k.face(p(x0+.9,-.4,o),p(x1-.9,-.4,o),p(x1-.9,2.0,o),p(x0+.9,2.0,o),L.plain,[.05,.046,.040],1)
    else for(let j=0;j<(low?0:3);j++){const u=x0+.75+j*1.12;k.face(...P4(p(u,.85,o),p(u+.86,.85,o),p(u+.86,1.65,o),p(u,1.65,o)),L.plain,glass,1.6);k.tri(...((f>0?[p(u,1.65,o),p(u+.86,1.65,o),p(u+.43,2.0,o)]:[p(u+.86,1.65,o),p(u,1.65,o),p(u+.43,2.0,o)]) as [P,P,P]),L.plain,glass,[0,0],[1,0],[.5,1],1.6)}}
  for(const e of [-1,1]){const X=e*w/2,top=ridge(X);k.face(p(X,-.7,e*d/2),p(X,-.7,-e*d/2),p(X,h,-e*d/2),p(X,h,e*d/2),L.plain,t,.86);k.tri(p(X,h,e*d/2),p(X,h,-e*d/2),p(X,top,0),L.plain,t,[0,0],[1,0],[.5,1],.90)}
  for(let i=0;i<=bays;i+=low?bays:1){const X=-w/2+i*b,c=pick(own.gay),y=ridge(X)+1.45;k.beam(p(X,ridge(X)-.1,0),p(X,y+.05,0),.06,L.plain,white);for(const g of [1,-1])k.face(...(g>0?[p(X,y-.48,0),p(X+.95,y-.56,.12),p(X+.95,y-.10,.12),p(X,y,0)]:[p(X+.95,y-.56,.12),p(X,y-.48,0),p(X,y,0),p(X+.95,y-.10,.12)]) as [P,P,P,P],L.plain,c)}
 }
 const car=(x:number,z:number,turn:number)=>{
  const kind=pick(own.kinds),{w,body,cab,r,axle}=shapes[kind],t=pick(own.cars),l=body.at(-1)![0],c=cos(turn),s=sin(turn),y0=at(x,z),ya=at(x+c*l/2,z-s*l/2),yb=at(x-c*l/2,z+s*l/2),tilt=(ya-yb)/l,p:Put=(a,b,e)=>[x+(a-l/2)*c+e*s,y0+b+(a-l/2)*tilt,z-(a-l/2)*s+e*c]
  const hull=(o:readonly (readonly [number,number])[],w0:number,w1:number,t:C,roof:C,side:number)=>{const lo=o[0][1],hi=max(...o.map(q=>q[1])),e=(y:number)=>w0/2+(w1-w0)/2*(y-lo)/(hi-lo)
   for(let i=0;i<o.length-1;i++){const [a,b]=o[i],[c,d]=o[i+1],flat=abs(d-b)<(c-a)*.25;k.face(p(c,d,-e(d)),p(a,b,-e(b)),p(a,b,e(b)),p(c,d,e(d)),L.plain,flat?roof:t,flat?1.12:.96)}
   for(const f of [-1,1])for(let i=1;i<o.length-1;i++){const a=p(o[0][0],o[0][1],f*e(o[0][1])),b=p(o[i][0],o[i][1],f*e(o[i][1])),c=p(o[i+1][0],o[i+1][1],f*e(o[i+1][1]));k.tri(...(f>0?[a,c,b]:[a,b,c]) as [P,P,P],L.plain,t,[0,0],[1,0],[1,1],side)}}
  hull(body,w,w*.98,t,t,.82);hull(cab,w*.93,w*.74,glass,t,1.2)
  // Pillars, lamps, a plate without a number, the dark under the sill.
  for(const f of [-1,1]){if(!low)for(const u of [.30,.62]){const a=cab[0][0]+(cab.at(-1)![0]-cab[0][0])*u,y0=cab[0][1],y1=cab[1][1];k.beam(p(a,y0,f*w*.465),p(a,y1,f*w*.375),.05,L.plain,t)}
   k.face(...(f>0?[p(.3,.20,f*(w/2-.02)),p(l-.3,.20,f*(w/2-.02)),p(l-.3,body[0][1]+.10,f*(w/2+.006)),p(.3,body[0][1]+.10,f*(w/2+.006))]:[p(l-.3,.20,f*(w/2-.02)),p(.3,.20,f*(w/2-.02)),p(.3,body[0][1]+.10,f*(w/2+.006)),p(l-.3,body[0][1]+.10,f*(w/2+.006))]) as [P,P,P,P],L.plain,tyre)
   const n=low?5:12;for(const a of axle)for(let i=0;i<n;i++){const u=i/n*tau,v=(i+1)/n*tau,o=f*(w/2+.015),g=(m:number,b:number,z=o):P=>p(a+m*cos(b),r+m*sin(b),z);k.tri(...(f>0?[g(0,0),g(r,u),g(r,v)]:[g(0,0),g(r,v),g(r,u)]) as [P,P,P],L.plain,tyre);if(!low)k.tri(...(f>0?[g(0,0,o+f*.01),g(r*.60,u,o+f*.01),g(r*.60,v,o+f*.01)]:[g(0,0,o+f*.01),g(r*.60,v,o+f*.01),g(r*.60,u,o+f*.01)]) as [P,P,P],L.plain,silver)}
   if(low)continue
   const y=body.at(-2)![1]+.04,h=body.at(-1)![0]+.012;k.face(p(h,y-.10,f*w*.40+.16),p(h,y-.10,f*w*.40-.16),p(h,y+.06,f*w*.40-.16),p(h,y+.06,f*w*.40+.16),L.plain,[.62,.62,.58]);const b=body[1][1]-.14;k.face(p(-.008,b-.12,f*w*.42-.10),p(-.008,b-.12,f*w*.42+.10),p(-.0,b+.06,f*w*.42+.10),p(-.0,b+.06,f*w*.42-.10),L.plain,[.34,.015,.012])}
 }
 // The marquee at the back, the peaks in a row that is not a ruler's, the cars before and beside them.
 long(5+2*q(),-12,5,8.6,.05);const n=6;for(let i=0;i<n;i++){if(i===2)continue;const w=i%3===1?4.2:5.0;peak(-19+7.0*i+1.6*(q()-.5),-1.5+2.2*(q()-.5),w,.10*(q()-.5))}
 for(let i=0,x=-21;i<own.n;i++){const back=i>=own.n*.58;if(low&&back)break;if(i===Math.ceil(own.n*.58))x=-14;x+=2.75+.5*q()+(q()<.18?3.1:0);if(x>22)continue;car(x,(back?-20.5:8.0)+.8*(q()-.5),(back?1:-1)*PI/2+.13*(q()-.5)+(q()<.2?PI:0))}
 void round
}
