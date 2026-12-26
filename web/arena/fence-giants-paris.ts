// Paris: a rocking horse from the nursery of a giant. The poles hang where his back would be, so
// he comes in three: head and neck, quarters, and the bow he rocks on. Lime wood, gesso, a grey
// coat that somebody laid on with a sponge, and real hair.
import {gilt,iron,M,painted,type Mat,type P2,type P3} from './fences-craft'
import {cos,max,min,PI,sin,steel,sqrt,type Job} from './fences-parts'
import {carve,dapple,lock,lumps,reachOf,soft,strapOn,type Lump} from './fence-giants-carve'
const green=painted(0x2c5a45,{wear:.34,rough:.30}),line=gilt({wear:.35,rough:.42}),coat=painted(0xe6e1d6,{rough:.40,wear:.34}),hoof=painted(0x241f1b,{rough:.32,wear:.5}),red=painted(0x6a1f1c,{rough:.36,wear:.55}),lime=M('wood',0xc9b48f,{rough:.8,wear:.5}),leather=M('glaze',0x5a3018,{rough:.42,wear:.6}),glass=M('glaze',0x140c07,{rough:.04,wear:0})
const hair=[0xb9b2a2,0x8f897c,0xd2cbb9,0x6d6860].map(c=>M('reed',c,{rough:.62,wear:.05,size:.35})),Z=.18,T=.052,D=.185,R=10.2
// The lower edge of the bow, x from the middle of the fence.
const bow=(x:number)=>.004+x*x/(2*R)
// One length of a runner between two places, with its gilt line inside each edge.
function runner({k}:Job,a:number,b:number,z:number,n:number,curl=false){
 const N=k.low?max(3,n>>1):n,at=(i:number)=>a+(b-a)*i/N,o:P2[]=[]
 for(let i=0;i<=N;i++)o.push([at(i),bow(at(i))]);const y=bow(b),top=(x:number)=>bow(x)+D*(curl?1-.10*soft(b-.5,b,x):1)
 if(curl){o.pop();o.push([b-.05,bow(b-.05)],[b-.006,y+.045],[b,y+.095],[b-.022,y+.142],[b-.07,top(b-.07)])}
 for(let i=N-(curl?1:0);i>=0;i--)o.push([at(i),top(at(i))]);k.cut(green,o,z,T,{b:.010})
 if(k.low)return
 const e=b-(curl?.16:.035),s=a+.02,q=Array.from({length:n+1},(_,i)=>s+(e-s)*i/n);for(const f of [-1,1])for(const [d,w] of [[.034,.014],[D-.030,.008]] as const)k.bar(line,q.map((x):P2=>[x,bow(x)+d]),z+f*(T/2+.0004),w,.0022)
}
const bolt=(j:Job,x:number,y:number,z:number,r=.013)=>j.k.in(x,y,z,()=>{j.k.turn(steel,[[r*1.9,0],[r*1.9,.003],[0,.004]],0,0,0,{n:10});j.k.turn(steel,[[r,.003],[r,.011],[0,.012]],0,0,0,{n:6})},{rx:z>0?PI/2:-PI/2})
// What lies under the poles: both runners and the plates where the bow is taken apart.
export function bows(j:Job){
 const w=j.w,{k}=j;for(const z of [Z,-Z]){runner(j,-w,-.012,z,14);runner(j,.012,w,z,14)
  for(const f of [-1,1]){const p=z+f*(T/2+.004);k.box(iron(0x2a2d2b,{wear:.8}),0,bow(0)+D*.5,p,.30,.085,.006,{b:.002});for(const x of [-.115,-.045,.045,.115])bolt(j,x,bow(0)+D*.5+(x*x>.01?.014:-.014),p+f*.003,.009)}
 }
 // The wedges that keep him still while the class is on.
 for(const [x,s] of [[-.62,1],[.71,-1]] as const)for(const z of [Z,-Z])k.in(x,0,z,()=>k.cut(lime,s>0?[[-.17,0],[.10,0],[.10,.016]]:[[-.10,0],[.17,0],[-.10,.016]],0,.10,{b:0}))
}
// The coat: rings on shoulder and quarters, pale towards the belly and the head, dark at the joints.
const grey=(net:number,dark:readonly (readonly [number,number,number])[])=>(x:number,y:number,z:number)=>{
 const d=dapple(x+.02*sin(y*23),y,z*1.1,.088),big=.5+.5*sin(x*5.1+y*3.7+1.3)*cos(y*4.3-x*2.2);const on=soft(.92,1.22,y);let v=(1-.30*net*on*(.4+big))*(1-net*(.40+.16*big)*(1-d)*on)
 for(const [a,b,r] of dark)v*=1-.62*soft(r,r*.25,sqrt((x-a)**2+(y-b)**2));return v*(.97+.05*sin(x*31+y*17)*sin(z*29-y*11))
}
const facet=.0225
// The cut face towards the poles is a board, green like the bow, with four bolts and a handle.
function board(j:Job,y0:number,y1:number,x=.252){const {k}=j,c=(y0+y1)/2,h=(y1-y0)/2;k.in(x,0,0,()=>{const o=Array.from({length:k.low?12:24},(_,i):P2=>{const a=2*PI*i/(k.low?12:24),s=sin(a),q=cos(a);return [.262*Math.sign(q)*Math.abs(q)**.8,c+h*Math.sign(s)*Math.abs(s)**.86]});k.cut(green,o,0,.030,{b:.007})},{ry:PI/2})
 for(const y of [c-h*.52,c+h*.50])k.box(steel,.215,y,0,.070,.060,.10,{b:.003})
}
const between=(a:P3,b:P3,t:number):P3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
// A leg from joint to joint, and the hoof that is pegged to the bow.
function leg(list:Lump[],p:readonly P3[],r:readonly number[],hock:boolean){
 for(let i=0;i<p.length-1;i++)list.push({a:p[i],b:p[i+1],r:r[2*i],q:r[2*i+1],k:i?.035:.11})
 // Joints are bone: a knee is broad and flat, a hock has a point behind it.
 list.push({a:p[1],r:hock?.056:.060,k:.03});if(hock)list.push({a:[p[1][0]+.012,p[1][1]+.055,p[1][2]],b:p[1],r:.022,q:.045,k:.03});list.push({a:p[2],r:.043,k:.025})
 // The sinew behind the cannon.
 const u=between(p[1],p[2],.18),v=between(p[1],p[2],.88);list.push({a:[u[0]-.022,u[1]-.030,u[2]],b:[v[0]-.020,v[1]-.026,v[2]],r:.017,k:.018})
}
function foot(j:Job,a:P3,b:P3){const {k}=j,d=between(a,b,1.0),e=between(a,b,1.62);k.rod(hoof,d,e,.047,.066,k.low?8:16);k.rod(line,between(a,b,.96),between(a,b,1.04),.049,.049,k.low?6:14)}
// Three boards from runner to runner, one of them older than the others.
function treads({k}:Job,w:number,xs:readonly number[]){for(const [i,x] of xs.entries()){const X=w+x,y=bow(X)+D+.010,a=X/R;k.box(i===1?lime:green,x,y,0,.105,.022,2*Z+.10,{b:.005,rz:a});if(!k.low)for(const z of [Z,-Z])k.in(x,y+.011,z,()=>k.ball(steel,0,0,0,[.010,.004,.010],8))}}
const wingBow=(j:Job)=>{const w=j.w,q={...j};j.k.in(-w,0,0,()=>{for(const z of [Z,-Z])runner(q,w+.026,w+1.250,z,12,true)});for(const z of [Z,-Z])for(const f of [-1,1]){const p=z+f*(T/2+.004),y=bow(w+.02)+D*.5;j.k.box(iron(0x2a2d2b,{wear:.8}),.072,y+.004,p,.075,.10,.006,{b:.002,rz:w/R});if(!j.k.low)bolt(j,.072,y+.004,p+f*.003,.011)}}

export function head(j:Job){
 const {k,H,w}=j,S=min(1.04,(H+.04)/1.93);wingBow(j);treads(j,w,[.40,.74,1.07])
 const list:Lump[]=[
  // Barrel, chest and shoulder.
  {a:[.10,1.215,0],b:[.50,1.225,0],r:.300,q:.285,flat:.80},{a:[.62,1.20,0],r:.235,k:.12,flat:.92},{a:[.40,1.40,0],b:[.24,1.475,0],r:.15,q:.075,k:.10,flat:.72}
 ]
 for(const s of [-1,1])list.push({a:[.42,1.42,s*.10],b:[.74,1.14,s*.115],r:.115,q:.125,k:.07},{a:[.56,1.08,s*.13],b:[.66,1.20,s*.12],r:.12,q:.10,k:.06})
 list.push({a:[.835,1.00,0],b:[.845,1.36,0],r:.028,q:.012,k:.07,cut:true})
 // The neck rises like that of a horse that has seen something, thick at the crest.
 list.push({a:[.50,1.36,0],b:[.665,1.70,0],r:.215,q:.150,k:.12,flat:.70},{a:[.665,1.70,0],b:[.805,1.955,0],r:.150,q:.105,k:.06,flat:.70},{a:[.40,1.50,0],b:[.545,1.79,0],r:.085,q:.075,k:.09,flat:.55},{a:[.545,1.79,0],b:[.715,2.015,0],r:.075,q:.055,k:.05,flat:.55})
 for(const s of [-1,1])list.push({a:[.80,1.86,s*.062],b:[.70,1.42,s*.105],r:.034,q:.05,k:.05},{a:[.845,1.78,s*.045],b:[.80,1.38,s*.085],r:.016,q:.02,k:.05,cut:true})
 // The head: long bones, a round cheek, a dish before the nose.
 list.push({a:[.800,1.995,0],b:[.940,1.905,0],r:.098,q:.092,k:.05,flat:.86},{a:[.94,1.895,0],b:[1.115,1.665,0],r:.086,q:.057,k:.05,flat:.76},{a:[1.112,1.660,0],b:[1.140,1.610,0],r:.064,q:.056,k:.035,flat:.92},{a:[.895,1.80,0],b:[1.075,1.600,0],r:.058,q:.034,k:.04,flat:.66},{a:[1.085,1.592,0],r:.036,k:.03,flat:.86})
 for(const s of [-1,1]){list.push({a:[.862,1.835,s*.050],r:.082,k:.03,flat:.46},{a:[.955,1.945,s*.070],b:[.985,1.905,s*.072],r:.026,q:.020,k:.022},{a:[.985,1.862,s*.066],b:[1.075,1.735,s*.050],r:.014,q:.010,k:.02},{a:[1.015,1.905,s*.080],b:[1.085,1.79,s*.066],r:.014,q:.010,k:.035,cut:true})
  // Eye, nostril, mouth.
  list.push({a:[.962,1.915,s*.096],r:.0225,k:.010,cut:true},{a:[1.146,1.665,s*.056],b:[1.158,1.638,s*.052],r:.015,q:.011,k:.012,cut:true},{a:[1.155,1.678,s*.042],b:[1.166,1.640,s*.040],r:.016,k:.018},{a:[1.150,1.585,s*.052],b:[1.052,1.640,s*.058],r:.0075,k:.008,cut:true})
  list.push({a:[.782,2.045,s*.052],b:[.772,2.120,s*.066],r:.030,q:.028,k:.03,flat:.8},{a:[.772,2.120,s*.066],b:[.790,2.200,s*.058],r:.028,q:.005,k:.02,flat:.8},{a:[.802,2.080,s*.074],b:[.806,2.165,s*.074],r:.017,q:.005,k:.010,cut:true})}
 const A:P3[]=[[.60,1.06,.125],[.870,.985,.135],[1.060,.835,.150],[1.110,.765,.158]],B:P3[]=[[.58,1.06,-.125],[.800,.920,-.140],[.955,.755,-.155],[1.010,.690,-.160]]
 leg(list,A,[.098,.060,.044,.036,.036,.046],false);leg(list,B,[.098,.060,.044,.036,.036,.046],false)
 const f=lumps(list),shade0=grey(1,[[1.13,1.62,.17],[1.06,.835,.16],[.955,.755,.16],[.87,.985,.13],[.80,.92,.13],[.79,2.18,.10]])
 k.in(0,0,0,()=>{
  carve(k,coat,f,[.250,.60,-.34],[1.22,2.26,.34],facet,{size:1,shade:(x,y,z)=>{const face=soft(1.55,1.85,y)*soft(.72,.90,x);let v=shade0(x,y,z);v=v+(1-v)*.55*face*soft(.16,.22,Math.hypot(x-1.13,y-1.62));
   // Hands have been here for sixty years: the crest is rubbed, the hollows never cleaned.
   return max(.16,v*(f(x+.012,y-.012,z*1.06)<-.004?1:.93))}})
  foot(j,A[2],A[3]);foot(j,B[2],B[3])
  for(const s of [-1,1]){k.ball(glass,.9615,1.914,s*.0745,.0205,k.low?6:14);if(!k.low)k.ball(M('paint',0xe9e6da,{rough:.1,wear:0,glow:.12}),.968,1.921,s*.0935,.0034,6)}
  // Bridle, breastplate and the front of a saddle that children have polished.
  const up:P3=[.79,.61,0],strap=(c:P3,u:P3,w:number,m:Mat=red,a=0,b=2*PI,t=.0045)=>strapOn(k,m,f,c,u,[0,0,1],w,t,a,b,k.low?12:30)
  strap([1.055,1.728,0],up,.026);strap([.872,1.930,0],[.93,.37,0],.024);strap([.815,1.915,0],[.36,.93,0],.026,red,-.1,PI+.1)
  for(const s of [-1,1]){const on=(x:number,y:number,o=.006):P3=>[x,y,s*(reachOf(f,[x,y,0],[0,0,s])+o)],path=(a:P2,b:P2,n:number)=>Array.from({length:n+1},(_,i)=>on(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)),run=(p:P3[],r:number,m:Mat)=>{for(let i=1;i<p.length;i++)k.rod(m,p[i-1],p[i],r,r,5)}
   run(path([1.045,1.690],[.885,1.965],k.low?3:9),.0085,red);k.in(...on(.898,1.945,.004),()=>k.turn(line,[[.026,0],[.024,.006],[.012,.012],[0,.013]],0,0,0,{n:14,rx:s*PI/2}));k.in(...on(1.083,1.652,.006),()=>k.bar(steel,Array.from({length:13},(_,i):P2=>[.030*cos(i*PI/6),.030*sin(i*PI/6)]),0,.0075,0,true))
   // The rein hangs over the neck, made fast to the saddle.
   const rein=[...path([1.075,1.645],[.86,1.60],3),...path([.80,1.575],[.44,1.505],k.low?3:9)];run(rein,.0075,leather)
   run(path([.30,1.36],[.80,1.24],k.low?4:12),.014,red);k.in(...on(.795,1.243,.006),()=>k.turn(line,[[.040,0],[.036,.008],[.018,.014],[0,.018]],0,0,0,{n:16,rx:s*PI/2}))}
  strapOn(k,leather,f,[.315,1.22,0],[0,1,0],[0,0,1],.118,.012,-1.15,1.15,k.low?8:22);strapOn(k,leather,f,[.288,1.22,0],[0,1,0],[0,0,1],.058,.030,-.62,.62,k.low?6:16);strapOn(k,red,f,[.30,1.22,0],[0,1,0],[0,0,1],.070,.006,1.1,2*PI-1.1,k.low?8:20)
  // Mane: most of it falls to the side from which he is seen, a few locks have gone over.
  const n=k.low?20:74;for(let i=0;i<n;i++){const t=(i+.5)/n,q=(m:number)=>{const v=sin(i*12.99+m*78.2)*43758.5;return v-Math.floor(v)},c:P3=t<.55?[.40+.262*t/.55,1.585+.285*t/.55,0]:[.662+.105*(t-.55)/.45,1.870+.215*(t-.55)/.45,0],s=q(1)<.80?1:-1,L=(.20+.20*q(2))*(.75+.5*sin(PI*t)),o=(x:number,y:number,e:number):P3=>[x,y,s*(min(.24,reachOf(f,[x,y,0],[0,0,s]))+e)],a:P3=[c[0]+.006,c[1]-.012,s*.004]
   lock(k,hair[(q(3)*4)|0],[a,o(c[0]+.030,c[1]-.032,.014+.012*q(4)),o(c[0]+.060+.05*q(5),c[1]-.10-L*.35,.016+.02*q(6)),o(c[0]+.055+.10*q(5),c[1]-.12-L,.010+.028*q(7))],k.low?.034:.0125+.010*q(8),{turn:s*PI*.02+.3*(q(9)-.5),n:k.low?3:9,t:.35})}
  // The forelock hangs over one eye.
  for(let i=0;i<(k.low?4:11);i++){const q=(i*.618)%1,z=.030*(q-.4);lock(k,hair[i%4],[[.785,2.085,z*.6],[.850,2.080,z],[.925,2.010+.01*q,z*1.6+.014],[.985-.02*q,1.905-.05*q,z*2.2+.040]],k.low?.026:.011,{turn:1.35,n:k.low?3:7})}
  board(j,.900,1.545)
 },{s:[1,S,1]})
}

export function quarters(j:Job){
 const {k,H,w}=j,S=min(1.04,(H+.04)/1.93);wingBow(j);treads(j,w,[.36,.71,1.09])
 const list:Lump[]=[{a:[.10,1.225,0],b:[.42,1.245,0],r:.295,q:.270,flat:.84},{a:[.40,1.40,0],b:[.60,1.385,0],r:.165,q:.175,k:.12,flat:.95},{a:[.26,1.09,0],b:[.50,1.16,0],r:.16,q:.16,k:.10,flat:.9}]
 for(const s of [-1,1])list.push({a:[.52,1.36,s*.115],b:[.70,1.20,s*.125],r:.150,q:.140,k:.07},{a:[.70,1.20,s*.125],b:[.60,1.05,s*.135],r:.140,q:.115,k:.08},{a:[.44,1.45,s*.13],r:.045,k:.09},{a:[.76,1.30,s*.09],b:[.80,1.13,s*.115],r:.085,q:.07,k:.06})
 list.push({a:[.90,1.02,0],b:[.86,1.40,0],r:.030,q:.012,k:.05,cut:true},{a:[.46,1.585,0],b:[.70,1.555,0],r:.014,q:.012,k:.07,cut:true},{a:[.745,1.440,0],b:[.835,1.440,0],r:.050,q:.034,k:.05})
 const A:P3[]=[[.66,1.08,.135],[.945,1.005,.150],[1.080,.850,.158],[1.122,.775,.160]],B:P3[]=[[.64,1.06,-.135],[.850,.930,-.150],[1.010,.775,-.158],[1.058,.705,-.160]]
 leg(list,A,[.120,.062,.050,.038,.038,.047],true);leg(list,B,[.120,.062,.050,.038,.038,.047],true)
 const f=lumps(list),g=grey(1.12,[[1.08,.85,.17],[1.01,.775,.17],[.945,1.005,.13],[.85,.93,.13]])
 k.in(0,0,0,()=>{
  carve(k,coat,f,[.250,.62,-.36],[1.22,1.66,.36],facet,{shade:(x,y,z)=>max(.18,g(x,y,z)*(f(x+.012,y-.012,z*1.06)<-.004?1:.93))})
  foot(j,A[2],A[3]);foot(j,B[2],B[3])
  strapOn(k,leather,f,[.305,1.22,0],[0,1,0],[0,0,1],.10,.012,-1.05,1.05,k.low?8:22);strapOn(k,leather,f,[.282,1.22,0],[0,1,0],[0,0,1],.05,.048,-.66,.66,k.low?6:16)
  // The crupper, from the saddle to the dock.
  const top=(x:number):P3=>[x,1.25+reachOf(f,[x,1.25,0],[0,1,0])+.004,0];let q=top(.34);for(let i=1;i<=(k.low?3:9);i++){const e=top(.34+.42*i/(k.low?3:9));k.rod(red,q,e,.012,.012,6);q=e}k.turn(line,[[.026,0],[.024,.006],[0,.012]],...top(.55),{n:14});k.rod(red,[.795,1.44,0],[.812,1.438,0],.044,.042,k.low?8:16)
  // Tail: it springs from the dock, falls, and the ends have been trodden on.
  const n=k.low?16:86;for(let i=0;i<n;i++){const h=(m:number)=>{const v=sin(i*7.77+m*41.3)*43758.5;return v-Math.floor(v)},a=2*PI*h(1),r=sqrt(h(2)),y=cos(a)*r,z=sin(a)*r,L=h(3),out=1.055+.085*y+.05*(h(4)-.5)
   lock(k,hair[(h(5)*4)|0],[[.815,1.438+.026*y,.026*z],[.915+.015*y,1.452+.040*y,.050*z],[out-.02,1.300+.05*y,.085*z+.01],[out+.045,1.10,.095*z+.02],[min(1.225,out+.03+.05*(h(6)-.5)),.98-.22*L,.110*z+.045*(h(7)-.5)+.02]],k.low?.038:.013+.010*h(8),{turn:PI*h(9),n:k.low?4:12,t:.42})}
  board(j,.925,1.540)
 },{s:[1,S,1]})
}
