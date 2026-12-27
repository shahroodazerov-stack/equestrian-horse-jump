// Doha. A dhow that carried dates to Basra and mangrove poles home again, on the cradle where she is tarred
// every winter: teak gone silver above the water line, white lime below it, lanterns between her mast and her
// stern. In the far half the wind tower of a house that has gone, and a falcon in front of its door.
import {iron,M,painted,type Craft,type P2,type P3} from './fences-craft'
import {loft} from './gate-things'
import {limb} from './planters-trees'
import {coil} from './isles-c-kit'
import {facade,fallen,fine,soffit,tuftsAlong,C} from './isles-a-kit'
import {aged,blend,brass,clip,cushion,drifted,lantern,lit,noise,old,robed,rope,rough,rug,sag,step,strap,swung,type G,type Spark} from './isles-f-kit'
import type {Isle} from './isle'
const {PI,sin,cos,min,max,abs,exp,floor,sqrt,sign}=Math
const teak=[0x8d8272,0x978b7a,0x82776a,0xa09582,0x8a7a66].map(c=>M('wood',c,{rough:.85,wear:.7})),oiled=M('oak',0x7a4f2c,{rough:.6,wear:.6}),spar=M('oak',0x8f6d46,{rough:.75,wear:.7}),lime=M('plaster',0xd9d3c3,{rough:.95,wear:.8}),hemp=M('wicker',0xa8926a,{wear:.3}),dark=M('soil',0x17120f,{rough:1,wear:0}),nail=iron(0x4a3329,{rough:.9,wear:.9}),sand=M('soil',0xc7ae86,{rough:1,wear:0})
// ---- the hull. u from the stern to the stem, v from the keel to the rail; her keel lies at KEEL.
const KEEL=.62,ease=(a:number,b:number,t:number)=>{const q=clip((t-a)/(b-a));return q*q*(3-2*q)}
const sheer=(u:number)=>1.98+1.62*max(0,(.40-u)/.40)**1.7+1.05*max(0,(u-.45)/.55)**1.9
const beam=(u:number)=>u<.44?1.02+.72*sin(PI/2*u/.44)**.9:1.74*max(0,1-((u-.44)/.56)**2.5)**.88
const X0=(y:number)=>-4.35-.42*y,X1=(y:number)=>3.05+3.75*(max(0,y)/3.03)**.72
const hull=(u:number,v:number,s:number,out=0):P3=>{
 u=clip(u);v=clip(v);const S=sheer(u),y=S*v,ws=max(0,1-u/.34)**1.2,wb=max(0,(u-.52)/.48)**1.1,mid=(1-(1-v)**2.7)**.70,st=ease(.10,.86,v)**.85*(1-.10*v*v),bo=v**.82
 const f=(mid*(1-ws-wb*(1-ws))+st*ws+bo*wb*(1-ws)),z=max(0,beam(u)*f),x=X0(y)+(X1(y)-X0(y))*u
 return [x-(u>.9?0:0),KEEL+y-out*.3*(1-v),s*(z+out+.035)]
}
// Where the lime ends: a line that somebody drew with his thumb.
const water=(x:number)=>KEEL+1.02+.04*sin(x*1.7)+.05*(noise(x*2.2,3,1)-.5)
const stern:P3=[-5.55,KEEL+3.62,0],mast=(t:number):P3=>[.35+1.35*t,KEEL+.4+8.35*t,0],yard=(t:number):P3=>{const a:P3=[5.75,KEEL+3.55,.30],b:P3=[-4.35,KEEL+11.35,.34];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+.42*sin(PI*t),a[2]+(b[2]-a[2])*t]}
const aft=sag(mast(.70),[-5.95,KEEL+5.05,0],.62),fore=sag(mast(.66),[6.45,KEEL+3.75,0],.40)
const sparks:Spark[]=[...[.16,.33,.50,.67,.84].map((t,i):Spark=>{const p=aft(t);return [p[0],p[1]-.42,p[2],i===1?0:[.9,0,1.1,.95,1.25][i]]}),...[.36,.70].map((t):Spark=>{const p=fore(t);return [p[0],p[1]-.42,p[2],.95]}),[-6.55,1.05,1.0,1.3],[-2.55,.42,2.12,1.2],[1.6,.42,2.2,.9],[-4.9,KEEL+3.0,1.32,.9]]
const dhow=(g:G)=>{
 const {k,l,r}=g;fine(g,.8);const nu=k.low?9:22,N=k.low?4:12,burn=sparks.filter(s=>s[3]>0)
 const skin=(p:P3,n:P3):P3=>{const [x,y,z]=p,a=rough(x*.8,y*1.7,z),w=water(x);let t:P3
  // Below: lime, thick, flaking, green where she sat in the harbour. Above: sun, salt, and oil that ran out of the seams.
  if(y<w){t=[.74+.36*a,.73+.36*a,.70+.36*a];t=blend(t,[.42,.36,.27],.75*step(.60,.72,noise(x*2.4,y*4.5,z)*.6+noise(x*8,y*14,z)*.4));t=blend(t,[.42,.52,.30],.6*step(.24,.02,w-y)*step(.35,.65,a));t=blend(t,[.35,.30,.24],.5*step(.45,.0,y-KEEL))}
  else{t=[.72+.5*a,.70+.48*a,.68+.45*a];t=blend(t,[.36,.27,.20],.62*step(.54,.80,noise(x*3.1,y*.5,2)*.7+noise(x*9,y*.8,4)*.3));t=blend(t,[.52,.27,.14],.55*step(.66,.80,noise(x*6.1+3,y*.42,7)));t=blend(t,[1.28,1.24,1.16],.5*step(.58,.8,noise(x*1.1+6,y*3,2)))}
  const under=.34+.66*step(-.75,.15,n[1]+.9*step(KEEL+.1,KEEL+1.9,y));return [t[0]*under,t[1]*under,t[2]*under]}
 aged(k,()=>{for(const s of [-1,1])for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,m=(i+.5)/N,low_=m*2.2+KEEL<KEEL+1.0;k.skin(low_?lime:i===N-1?oiled:teak[(i*3+(s>0?1:0))%5],nu,1,(u,v)=>hull(s>0?u:1-u,a+(b-a)*v,s,(k.low?0:.006*(i%2))+.009*(1-v)),{t:.001,back:false,scale:[11,.3]})}},lit(burn,skin))
 // Inside: bulwark and deck.
 aged(k,()=>{for(const s of [-1,1])k.skin(teak[4],k.low?7:20,1,(u,v)=>{const p=hull(.02+.95*(s<0?u:1-u),.70+.30*v,s,-.10);return p},{t:.001,back:false,scale:[11,.8]});k.skin(teak[1],k.low?7:20,1,(u,v)=>{const p=hull(.02+.95*u,.72,1,-.08);return [p[0],p[1],p[2]*(1-2*v)]},{t:.001,back:false,scale:[11,3]})},lit(burn))
 // The rail, a rubbing strake, the keel and a stem as long as a horse.
 const along=(m:typeof oiled,v:number,q:number,u0=0,u1=1,o=.02)=>{for(const s of [-1,1])strap(k,m,Array.from({length:(k.low?9:26)+1},(_,i)=>hull(u0+(u1-u0)*i/(k.low?9:26),v,s,o)),q,k.low?4:6)}
 aged(k,()=>{along(oiled,1.0,.062);along(oiled,.70,.042,.0,.97,.03);if(!k.low)along(teak[2],.86,.024,0,.98,.02)
  limb(k,oiled,[[-4.55,KEEL-.02,0],[-1,KEEL-.05,0],[2.6,KEEL-.02,0],[3.35,KEEL+.12,0]],.12,.12,k.low?4:8)
  limb(k,oiled,Array.from({length:9},(_,i)=>{const y=3.45*i/8;return [X1(y)+.04+(i===8?.14:0),KEEL+y,0] as P3}),.13,.095,k.low?4:8)
  // Rudder: three planks as thick as a hand on iron straps, worm-eaten below.
  k.in(-4.62,KEEL,0,()=>{k.box(teak[2],-.30,1.15,0,.42,2.35,.085,{b:.02});k.box(teak[0],-.66,.92,0,.30,1.80,.08,{b:.02});for(const y of [.35,1.1,1.85])k.box(nail,-.28,y,0,.72,.06,.105)},{rz:.38});limb(k,oiled,[[-5.75,KEEL+2.55,0],[-5.0,KEEL+3.35,.05],[-3.7,KEEL+3.45,.12]],.055,.038,6)
 },lit(burn))
 // Iron nails in double rows, each with its tear of rust. They stand proud where the wood has shrunk.
 if(!k.low)for(const s of [-1,1])for(const v of s>0?[.555,.63,.785]:[.63])for(let i=0;i<24;i++){const u=.03+.92*(i+.3*noise(i,v*9,s))/24,p=hull(u,v,s,.012);k.box(nail,p[0],p[1],p[2],.022,.022,.012,{b:0});if(i%3===0)k.box(M('rust',0x7a4a2e,{rough:1,wear:0}),p[0],p[1]-.06-.03*(i%2),p[2]-s*.008,.012,.11,.004,{b:0})}
 // ---- the stern. A carver from Sur took a winter over it; the blue is what is left of three coats.
 const blue=painted(0x2f6f86,{rough:.8,wear:1}),cream=painted(0xd8c79e,{rough:.8,wear:1}),carved=M('oak',0x8a5f38,{rough:.7,wear:.7})
 aged(k,()=>{
  const e=k.low?4:9;k.skin(carved,e,k.low?4:9,(u,v)=>{const y=.28+(sheer(0)-.28)*v,p=hull(0,y/sheer(0),1,.0);return [p[0]-.015,p[1],p[2]*(2*u-1)]},{t:.02,scale:[2,3]})
  k.in(X0(2.45)-.02,KEEL+2.45,0,()=>{
   const W=.98,arch=(x:number,y:number,w:number,h:number,n=9):P2[]=>[[x-w/2,y],...Array.from({length:n},(_,i)=>{const t=i/(n-1),a=PI*(1-t);return [x+w/2*cos(a),y+h*.55+h*.45*sin(a)**.8*(1+.12*exp(-(((t-.5)/.10)**2)))] as P2}),[x+w/2,y]]
   for(const x of [-.46,.46]){k.cut(dark,arch(x,.02,.44,.66),.012,.02,{b:0});k.bar(cream,arch(x,.02,.50,.72),.05,.05,.06);if(!k.low){k.bar(blue,arch(x,-.03,.62,.84),.045,.035,.05);for(let i=0;i<4;i++)k.rod(oiled,[x-.15+.10*i,.04,.03],[x-.15+.10*i,.58,.03],.010,.010,5);for(const y of [.18,.34,.50])k.rod(oiled,[x-.21,y,.03],[x+.21,y,.03],.008,.008,4)}}
   k.box(oiled,0,-.12,.06,2*W+.05,.10,.13,{b:.02});k.box(oiled,0,.98,.07,2*W+.18,.11,.15,{b:.02});k.box(blue,0,.885,.03,2*W-.05,.06,.05);if(k.low)return
   // A row of small pointed arches, a rope moulding, and rosettes cut with a gouge.
   for(let i=0;i<9;i++)k.bar(i===6?carved:cream,arch(-.84+i*.21,-.44,.17,.25,7),.035,.022,.035);k.box(oiled,0,-.47,.045,1.78,.045,.07);for(let i=0;i<26;i++)k.ball(i%2?cream:oiled,-.90+i*.072,-.04,.075,[.032,.024,.022],6)
   const rose=(x:number,y:number,R:number)=>{for(let i=0;i<10;i++){const a=2*PI*i/10;k.in(x+.60*R*cos(a),y+.60*R*sin(a),.035,()=>k.ball(i%2?blue:cream,0,0,0,[R*.36,R*.15,.022],7),{rz:a})}k.turn(carved,[[R*1.10,-.01],[R*1.13,.02],[R*1.04,.045],[R*1.0,.02]],x,y,.01,{n:22,rx:PI/2});k.ball(brass,x,y,.05,[R*.20,R*.20,.03],8)}
   rose(0,.40,.17);rose(-.62,-.72,.15);rose(.62,-.72,.15);rose(0,-.76,.20)
  },{ry:-PI/2,rx:.40})
  // The poop has a rail of turned posts. Two are younger than the rest and one is a broomstick.
  for(const s of [-1,1])for(let i=0,n=k.low?4:9;i<n;i++){const u=.01+.27*i/(n-1),p=hull(u,1,s,-.02);k.turn(i===3?spar:i===6&&s>0?hemp:oiled,[[.026,0],[.034,.06],[.018,.12],[.036,.24],[.018,.36],[.030,.42]],p[0],p[1]+.02,p[2],{n:k.low?4:9})}
  for(const s of [-1,1])strap(k,oiled,Array.from({length:7},(_,i)=>{const p=hull(.28*i/6,1,s,-.02);return [p[0],p[1]+.47,p[2]] as P3}),.040,k.low?4:6);strap(k,oiled,[-1,-.5,0,.5,1].map(q=>{const p=hull(0,1,1,-.02);return [p[0]-.05*(1-q*q),p[1]+.47+.14*(1-q*q),p[2]*q] as P3}),.045,k.low?4:6);if(!k.low)for(let i=1;i<7;i++){const p=hull(0,1,1,-.02),q=2*i/7-1;k.turn(oiled,[[.026,0],[.034,.06],[.018,.12],[.036,.24],[.018,.36],[.030,.44]],p[0]-.03,p[1]+.02,p[2]*q,{n:8})}
 },lit(burn))
 // ---- mast, yard and a sail that was furled in a hurry
 aged(k,()=>{limb(k,spar,[mast(-.02),mast(.35),mast(.7),mast(1)],.135,.075,k.low?6:11);k.ball(oiled,...mast(1.01),.10,8);for(const t of [.66,.70])k.turn(hemp,[[.12,-.03],[.14,0],[.12,.03]],...mast(t),{n:10})
  limb(k,spar,[0,.2,.4,.6,.8,1].map(yard),.062,.040,k.low?5:8)
  const L=k.low?10:46;k.skin(M('canvas',0xcfc0a0,{rough:1,wear:.45}),L,k.low?5:9,(u,v)=>{const t=.05+.90*u,p=yard(t),a=2*PI*v,tie=abs(((u*13)%1)-.5)*2,R=(.075+.13*sin(PI*min(1,u*1.12))**.7)*(.62+.38*sqrt(max(0,1-tie**4)))+(k.low?0:.018*sin(v*2*PI*4+u*60));return [p[0]+R*cos(a)*.62,p[1]-.14-.05*sin(u*41)+R*sin(a),p[2]+R*cos(a)*.8+.05]},{t:.001,back:false,scale:[13,.9]})
  if(!k.low)for(let i=0;i<13;i++){const t=.05+.90*(i+.5)/13,p=yard(t);k.in(p[0],p[1]-.09,p[2]+.03,()=>k.bar(hemp,Array.from({length:10},(_,j)=>{const a=2*PI*j/9;return [.135*cos(a),.155*sin(a)] as P2}),0,.018,.018),{ry:PI/2,rx:0});k.rod(hemp,[p[0]+.02,p[1]-.22,p[2]+.10],[p[0]+.03,p[1]-.42-.10*(i%3),p[2]+.12],.007,.005,3)}
 },lit(burn))
 // Shrouds, a halyard, the ropes the lanterns hang from; carpets over the rail to air.
 for(const s of [-1,1])for(const u of [.34,.47])rope(k,hemp,sag(mast(.93),hull(u,1.0,s,.02),.05),.012,8);rope(k,hemp,sag(mast(.98),yard(.36),.02),.016,3);rope(k,hemp,sag(yard(.97),[-5.3,KEEL+4.1,.4],.35),.010,14);rope(k,hemp,sag(yard(.02),[4.2,KEEL+3.0,.5],.12),.010,6)
 rope(k,hemp,aft,.012,18);rope(k,hemp,fore,.011,12);k.rod(spar,[-5.75,KEEL+3.6,0],[-6.0,KEEL+5.7,0],.036,.022,6)
 for(const [i,s] of sparks.entries())if(i<7){lantern(k,s[0],s[1]+.40,s[2],[.95,.75,1.12,.86,1.2,.95,.8][i],i===1?0:[.9,0,1,.8,1,.85,1][i],i===3?old:brass);k.rod(hemp,[s[0],s[1]+.42,s[2]],[s[0],s[1]+.46,s[2]],.008,.008,3)}
 k.skin(M('canvas',0x7a1c3a,{rough:.9,wear:.3}),k.low?6:18,k.low?1:3,(u,v)=>[-6.0-1.75*u,KEEL+5.62-.52*v*(1-.25*u)-.55*u*u,.16*sin(u*7+v)*u],{t:.005,scale:[1.8,.5]})
 const reds:readonly [number,number,number,number][]=[[0x7e1f22,0x1f2c44,0xcdb487,0xa5452a],[0x94402a,0x3a1518,0xd8c39a,0x24405a],[0x5a1a28,0xb8863c,0xd9caa6,0x7d2c22]]
 aged(k,()=>{for(const [u0,w,drop,i] of [[.335,.105,1.02,0],[.470,.085,.74,1],[.615,.10,.90,2]] as const)rug(k,(a,b)=>{const u=u0+w*(b-.5),e=a*1.55-.42,p=hull(u,1,1,.075),out=.035+.03*sin(b*5+a*9)*max(0,a-.35);if(e<0)return [p[0],p[1]+.055+e*.55,p[2]+e*.55-.04];const q=hull(u,max(.1,1-e*drop/sheer(u)),1,.085);return [q[0]+.02*sin(a*7+i),q[1]+.02,max(q[2]+out,p[2]-.12*e)]},1.55,w*10.4,reds[i],{n:16,rows:5})},lit(burn))
 // ---- on her cradle
 const post=(x:number,z:number,h:number,ry=0)=>{for(let i=0,y=0;y<h-.05;i++){const t=min(.17,h-y);k.box(i%3===1?teak[1]:spar,x+.03*sin(i*5+x),y+t/2,z,.34,t-.006,.86-.10*i,{ry:ry+.05*sin(i*7+x),b:.018});y+=t}}
 aged(k,()=>{for(const x of [-3.9,-1.35,1.15,3.05])post(x,.0,KEEL-.10)
  // Shores of mangrove, wedged at the foot. The rider's side has one that is new.
  for(const s of [-1,1])for(const [i,u] of (k.low?[.16,.42,.70]:[.12,.27,.42,.57,.73]).entries()){const p=hull(u,.60,s,.05),f=min(2.02,abs(p[2])+.52+.10*(i%2));limb(k,i===3&&s>0?M('oak',0xb58a58,{wear:.3}):spar,[[p[0]+.10*sin(i*3),-.06,s*f],[p[0]+.05,p[1]*.5,s*(f+abs(p[2]))/2+s*.03],[p[0],p[1]+.12,p[2]+s*.03]],.068,.052,k.low?4:7);k.box(teak[3],p[0]+.10*sin(i*3),.05,s*(f-.02),.34,.09,.26,{ry:.2*sin(i*5),rz:.08});if(!k.low)k.box(oiled,p[0]-.02,p[1]-.02,p[2]+s*.05,.22,.16,.06,{rx:-s*.5})}
 },lit(burn,([x,y,z])=>{const a=.70+.5*rough(x*2,y*2,z*2),d=.45+.55*step(0,1.3,abs(z));return [a*d,a*d,a*d*.97]}))
 // Sand, dark in the shade of the hull, trodden, shavings of teak where the adze has worked.
 aged(k,()=>k.skin(sand,k.low?18:60,k.low?3:9,(u,v)=>{const a=2*PI*u,c=cos(a),s=sin(a),q=v*(1+.03*sin(a*7)+.025*sin(a*13+1));return [-.15+6.55*q*c,-.01+.075*(1-v**3)*(1+.6*(noise(q*c*9,2,q*s*4)-.4)),2.32*q*sign(s)*abs(s)**.62]},{t:.001,back:false,scale:[14,4.4]}),lit(burn,([x,,z])=>{const a=rough(x*1.6,1,z*1.6),d=1-.58*exp(-((z/1.15)**2))*step(5.0,3.4,abs(x));return [(.80+.4*a)*d,(.79+.4*a)*d,(.77+.38*a)*d]}))
 fallen(g,'oldleaf',90,i=>{const a=i*2.4,q=sqrt(r());return [1.9+1.5*q*cos(a),.055,1.35+.62*q*sin(a)]},.075,[0xc99a62,0xa87a48,0xd8b688].map(C))
 // ---- who lives here. Coffee under the stern: a rug, a brazier, two pots, dates; the captain and somebody who listens.
 aged(k,()=>{rug(k,(u,v)=>[-6.55+2.3*u,.085+.018*sin(u*11+v*3)*sin(v*6),.62+1.35*(1-v)+.03*sin(u*5)],2.3,1.35,reds[0],{n:14,rows:6});cushion(k,-6.0,.20,.62,.62,.24,.30,0x7a2430,{ry:.15});cushion(k,-5.25,.19,.64,.56,.22,.28,0x2b4a63,{ry:-.2});
  robed(k,-5.95,.11,.92,.35,{robe:0xe6dfd0,head:0xeee8da,sit:true,beard:0x8f8a82,turn:.25});robed(k,-4.90,.11,.98,-.45,{robe:0xb9a98c,head:0xa8322e,sit:true,beard:0x1f1814,turn:-.3,skin:0x7d4f35})},lit(burn))
 k.in(-5.45,.09,1.55,()=>{k.turn(M('rust',0x5a3a2a,{rough:.9}),[[.20,.0],[.16,.05],[.26,.15],[.25,.16],[.16,.09],[0,.08]],0,0,0,{n:14});for(let i=0;i<(k.low?3:9);i++)k.ball(M('glaze',0xff6a20,{rough:1,glow:2.2}),.13*cos(i*2.4)*sqrt(i/9),.125,.13*sin(i*2.4)*sqrt(i/9),[.032,.022,.028],5)
  for(const [x,z,s,ry] of [[.05,.02,1,.5],[-.34,.10,.8,2.2],[.36,-.06,.66,-.6]] as const)k.in(x,s===1?.13:0,z,()=>{const m=s===.8?M('zinc',0xb9b2a0,{rough:.3,metal:.8,wear:.5}):brass;k.turn(m,[[.085,0],[.092,.02],[.105,.07],[.060,.15],[.045,.19],[.066,.235],[.058,.24],[.035,.275],[.012,.315],[.018,.33],[0,.345]],0,0,0,{n:k.low?7:14});if(!k.low){strap(k,m,[[.055,.17,0],[.13,.215,0],[.17,.255,0],[.155,.262,0]],.012,5);strap(k,m,[[-.055,.225,0],[-.125,.22,0],[-.13,.11,0],[-.095,.06,0]],.010,5)}},{s,ry})
  if(!k.low){k.turn(brass,[[.17,0],[.19,.012],[.17,.012],[0,.008]],-.12,0,.36,{n:16});for(let i=0;i<14;i++)k.ball(M('clay',0x4a2412,{rough:.3,wear:0}),-.12+.10*cos(i*2.4)*sqrt(i/14),.022+.01*(i%3),.36+.10*sin(i*2.4)*sqrt(i/14),[.022,.013,.013],5);for(const a of [.2,1.1,2.4])k.turn(painted(0xf0ebde,{wear:0,rough:.3}),[[.018,0],[.032,.04],[.029,.04],[.016,.006]],.30+.10*cos(a),0,.24+.08*sin(a),{n:9})}
 },{s:1.05})
 // Three lanterns stand on the ground. Two traps of split palm, domed like a mosque, and the stone anchor.
 for(const i of [7,8,9])lantern(k,sparks[i][0]*(i===7?.965:1),sparks[i][1]+(i===7?0:.08),sparks[i][2]*(i===7?1.0:.95),i===7?1.0:.92,1,i===9?old:brass);k.rod(spar,[-6.32,0,1.0],[-6.32,1.45,1.0],.022,.018,5);k.rod(nail,[-6.32,1.42,1.0],[-6.32,1.30,1.0],.03,.03,5)
 for(const [x,y,z,s,rx] of [[3.75,.06,1.10,1,0],[4.95,.05,.62,.8,0],[4.35,.62,.95,.72,.35]] as const)k.in(x,y,z,()=>{const m=M('wicker',0xa58e62,{wear:.2}),n=k.low?6:11;for(let j=0;j<n;j++){const a=PI*j/n;strap(k,m,Array.from({length:k.low?5:9},(_,i)=>{const t=PI*i/(k.low?4:8);return [.60*cos(t)*cos(a),.66*max(0,sin(t))**.8,.60*cos(t)*sin(a)] as P3}),k.low?.018:.010,3)}for(const h of k.low?[.03]:[.02,.20,.38,.52,.62]){const q=.60*cos(Math.asin(min(1,(h/.66)**1.25)));k.turn(m,[[q-.010,h-.008],[q+.012,h],[q-.010,h+.008]],0,0,0,{n:k.low?8:20})}},{s,rx})
 k.in(2.55,.06,1.62,()=>{k.turn(M('granite',0x8c857a,{rough:.9,wear:.5}),[[.0,0],[.23,.02],[.25,.10],[.21,.17],[.07,.18],[.06,.13]],0,0,0,{n:12,s:[1,1.2,.82]});k.rod(nail,[0,.1,0],[0,.62,.05],.024,.024,6)},{rz:.25});coil(k,hemp,1.55,.07,1.55,.27,k.low?.03:.018,4,[[1.95,.08,1.72],[2.35,.12,1.70],[2.52,.60,1.64]])
 k.in(-1.0,.07,1.75,()=>{k.box(teak[1],0,.18,0,.62,.36,.42,{b:.01});if(!k.low){for(const s of [-1,1])k.box(old,s*.22,.18,.215,.05,.36,.012);k.box(old,0,.28,.217,.10,.12,.014);k.box(oiled,.05,.385,0,.36,.02,.09,{ry:.4});k.in(.10,.40,.02,()=>{k.box(iron(0x6d6a66,{rough:.5,metal:.4}),.16,.03,0,.05,.05,.13,{rz:.3})},{ry:.4})}},{ry:-.18})
 // Coarse grass of the beach has seeded itself where nobody walks.
 tuftsAlong(g,'dune',k.low?10:44,t=>{const a=2*PI*t,s=sin(a);return [-.15+6.45*cos(a),2.28*sign(s)*abs(s)**.62]},.34,.40,{gap:.56,tint:C(0xc9bd8e)})
}
// ---- the wind tower
const stone=[0xcbbb9a,0xbfae8c,0xd4c6a6].map(c=>M('coral',c,{rough:1,wear:.3})),gyp=M('plaster',0xd8c8a6,{rough:.95,wear:.9}),fresh=M('plaster',0xe6dac0,{rough:.95,wear:.5}),wood=M('oak',0x6a452a,{rough:.7,wear:.8})
const TX=-1.55,A=1.55,H=8.6,glow:Spark[]=[[TX+1.92,2.35,A+.42,1.25],[TX-1.95,.62,A+.55,.95],[2.35,.62,1.55,.8],[TX,3.2,0,.6]]
// It leans in as it rises; the plaster has come off where the sea wind meets it and shows coral cut from the reef.
const lean=(y:number)=>A-.022*y,loose=(x:number,y:number,s:number)=>noise(x*.62+s*7,y*.55,s*3)*.62+noise(x*1.9,y*1.7+s,s)*.38+.20*step(1.7,.1,y)
const tower=(g:G)=>{
 const {k,r}=g;fine(g,.72);const low=k.low
 const plaster=(p:P3,n:P3):P3=>{const [x,y,z]=p,a=rough(x*.9+n[0],y*.8,z*.9+n[2]),run=noise((x+z)*2.3,y*.22,1)*.6+noise((x+z)*6.1,y*.3,5)*.4;let t:P3=[.82+.34*a,.81+.33*a,.79+.32*a];t=blend(t,[.44,.38,.30],.55*step(.52,.80,run)*step(1,3,y));t=blend(t,[.55,.47,.38],.55*step(.8,.0,y+.3*a));return t}
 for(let q=0;q<4;q++)aged(k,()=>k.in(TX,0,0,()=>{
  const door=q===0,cell=low?.62:.175,out=(x:number,y:number)=>lean(y)+(loose(x,y,q)>.60?-.055+.03*noise(x*5,y*7,q):0)+.030*(noise(x*1.1,y*1.1,q+3)-.5)
  // Up to the shafts it is a wall. One side has the door in it.
  for(const [x0,x1,y0,y1] of door?[[-A,-.52,0,5.0],[.52,A,0,5.0],[-.52,.52,2.28,5.0]]:[[-A,A,0,5.0]])facade(k,1,{x0,x1,low:()=>y0,high:()=>y1,z:(x,y)=>out(x,y),cell,m:(x,y)=>loose(x,y,q)>.60?stone[floor(noise(x*3.7,y*5.1,q)*3)%3]:x*.31+y>3.4+.5*sin(x*2+q)&&q!==2?fresh:gyp})
  const z=lean(5.0);
  // Four openings to a side, a pillar between them, and in each a screen that lets the air down and the pigeons out.
  k.box(gyp,0,5.04,z-.06,2*z+.20,.14,.34,{b:.03});k.box(gyp,0,7.72,z-.12,2*z+.14,.30,.30,{b:.03});k.box(fresh,0,7.96,z-.08,2*z+.30,.12,.40,{b:.03});const W=2*z/4
  for(let i=0;i<=4;i++)k.box(i===2?fresh:gyp,-z+.04+i*(2*z-.08)/4,6.35,z-.13,i%4?.17:.24,2.55,.30,{b:.025});for(let i=0;i<4;i++){const x=-z+(i+.5)*W;const head=Array.from({length:low?4:8},(_,j,)=>{const t=j/(low?3:7);return [x+(t-.5)*(W-.16),7.02+.50*(1-abs(2*t-1)**1.7)+.04*exp(-(((t-.5)/.12)**2))] as P2});k.cut(gyp,[...head,[x+W/2,7.62],[x-W/2,7.62]],z-.12,.16,{b:0})
   if(!low&&!(q===1&&i===2))for(let j=0;j<5;j++)k.in(x,5.28+j*.30,z-.14,()=>{k.box(wood,0,0,0,W-.17,.03,.05,{b:0});if(j<4)for(const e of [-1,0,1])k.box(wood,e*.17,.15,0,.030,.27,.034,{b:0,rz:(j+e)%2?.45:-.45})})}
  // Merlons in steps, one of them down.
  for(let i=0;i<5;i++){if(q===0&&i===3)continue;const x=(i-2)*.60,h=.78*(.92+.14*noise(i,q,2));k.cut(gyp,[[x-.22,8.0],[x+.22,8.0],[x+.22,8.0+h*.36],[x+.13,8.0+h*.38],[x+.13,8.0+h*.68],[x+.05,8.0+h*.72],[x+.04,8.0+h],[x-.05,8.0+h*.98],[x-.05,8.0+h*.70],[x-.14,8.0+h*.67],[x-.14,8.0+h*.37],[x-.22,8.0+h*.35]],z-.02,.20,{b:.02})}
  // Poles of mangrove for the mason who comes back after the rain.
  if(!low||q===0)for(const y of [2.95,4.55])for(const x of [-.95,.0,.95]){if(q===0&&!x&&y<3)continue;const e=.34+.38*noise(x*3,y,q);k.rod(spar,[x,y+.05*sin(x*9+q),1.3],[x+.03,y-.02,lean(y)+e],.055,.048,low?4:7)}
 },{ry:q*PI/2}),lit(glow,plaster))
 k.box(dark,TX,6.3,0,2*A-.62,2.9,2*A-.62,{b:0});k.box(gyp,TX,7.9,0,2*A-.1,.1,2*A-.1)
 // The door: teak with a carved middle post and nails as big as an egg, in three rows. The small leaf stands open on a dark stair.
 k.in(TX,0,A-.10,()=>{aged(k,()=>{
  k.box(dark,0,1.12,-.55,1.04,2.30,.9,{b:0});k.box(wood,0,2.24,.02,1.26,.17,.20,{b:.02});for(const s of [-1,1])k.box(wood,s*.555,1.12,.02,.12,2.24,.20,{b:.02});k.box(M('sandstone',0xb39c78,{rough:.9,wear:.7}),0,.055,.10,1.34,.13,.46,{b:.03})
  k.box(wood,.265,1.13,-.02,.50,2.08,.07);k.box(oiled,.03,1.13,.03,.075,2.08,.07,{b:.02});k.in(-.49,1.13,-.02,()=>k.box(wood,.235,0,0,.47,2.08,.06),{ry:1.05})
  if(!low){for(const y of [.35,.95,1.55,1.98]){k.box(old,.27,y,.018,.44,.075,.012);for(let i=0;i<4;i++)k.ball(brass,.12+i*.102,y,.028,[.026,.026,.026],7)}for(let j=0;j<14;j++)k.ball(oiled,.03,.18+j*.146,.068,[.022,.050,.018],6);k.bar(old,Array.from({length:11},(_,i)=>{const a=2*PI*i/10;return [.13+.055*cos(a),1.22+.055*sin(a)] as P2}),.055,.016,.016)
   for(let i=0;i<9;i++)k.ball(i%2?brass:oiled,-.50+i*.125,2.24,.125,[.030,.030,.018],7)}
 },lit(glow,([x,y])=>{const a=.72+.5*noise(x*4,y*.8,1);return [a,a*.98,a*.95]}))})
 // A screen of cut gypsum over the door, stars and crosses, the flame of the stair behind it.
 k.in(TX,2.95,A-.02,()=>{const n=low?3:6,s=1.10/n;k.box(M('glaze',0xff9a48,{glow:low?.8:1.15,rough:.8}),0,.0,-.10,1.12,.74,.02,{b:0});k.box(fresh,0,.42,.0,1.34,.12,.18,{b:.02});k.box(fresh,0,-.42,.0,1.34,.10,.20,{b:.02});for(const e of [-1,1])k.box(fresh,e*.61,0,0,.12,.84,.18,{b:.02});if(low)for(let i=0;i<=3;i++)k.box(fresh,-.55+i*.366,0,-.02,.06,.74,.05);else for(let i=0;i<n;i++)for(let j=0;j<4;j++)k.in(-.55+(i+.5)*s,-.37+(j+.5)*.185,-.03,()=>{for(const a of [0,PI/4])k.bar(fresh,[[-.068,-.068],[.068,-.068],[.068,.068],[-.068,.068]].map(([x,y])=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)] as P2),0,.022,.05,true)})})
 // What is left of the house: a stretch of wall that a bench leans on, broken off in steps, with a niche for a lamp.
 const top=(x:number)=>max(.5,3.0-.55*(x-.2)-.30*floor(noise(x*2.6,1,4)*3)*(x>.6?1:0)),deep=(x:number,y:number)=>.20+.03*(noise(x*1.3,y*1.3,8)-.5)-(loose(x,y,5)>.55?.05:0)
 const xs=Array.from({length:low?7:26},(_,i)=>.0+4.35*i/(low?6:25));aged(k,()=>k.in(0,0,-.55,()=>{for(const s of [1,-1] as const)facade(k,s,{x0:0,x1:4.35,low:()=>0,high:top,z:deep,cell:low?.6:.19,m:(x,y)=>loose(x,y,5)>.55||y>top(x)-.16?stone[floor(noise(x*3.7,y*5.1,s)*3)%3]:gyp});soffit(k,stone[0],[...xs.map(x=>[x,top(x)] as P2),[4.35,0]],()=>.2,()=>-.2,2,.06)}),lit(glow,plaster))
 aged(k,()=>{for(let i=0;i<(low?5:17);i++){const t=(i+.5)/(low?5:17),x=3.3+1.5*noise(i*3,1,1),z=-1.15+1.9*noise(i*5,2,1),s=.10+.20*noise(i*7,3,1);k.in(x,s*.32,z,()=>k.skin(stone[i%3],low?5:9,low?3:6,(u,v)=>{const a=2*PI*u,b=PI*(v-.5),e=1+.3*(noise(cos(a)*2+i,v*3,sin(a)*2)-.5);return [-s*e*cos(a)*abs(cos(b))**.5,s*.7*e*sin(b),s*.8*e*sin(a)*abs(cos(b))**.5]},{t:.001,back:false}),{ry:i,rz:.2*sin(i)});void t}},([x,y,z])=>{const a=.7+.5*rough(x*3,y*3,z*3);return [a,a,a*.96]})
 // The bench with its cushions, a rug before it. Somebody has just got up: his cup is still there.
 aged(k,()=>{k.box(gyp,1.55,.22,.02,2.35,.44,.72,{b:.05});rug(k,(u,v)=>[.42+2.26*u,.452+.012*sin(u*17),-.30+.70*(1-v)],2.26,.70,[0x6d1d24,0x20324a,0xcdb487,0x9a4a2c],{n:8,rows:6});for(const [x,c,ry] of [[.62,0x7a2430,.1],[1.18,0xb98a3c,-.15],[2.35,0x2b4a63,.2]] as const)cushion(k,x,.66,-.20,.48,.40,.17,c,{ry,rx:-.28})
  rug(k,(u,v)=>[.25+2.5*u+.06*v,.055+.012*sin(u*13+v*4),.62+1.25*(1-v)],2.5,1.25,[0x7e1f22,0x1f2c44,0xcdb487,0xa5452a],{n:10,rows:6})},lit(glow))
 // The falcon on its block, hooded; the falconer sits on his heels beside it with the glove in his lap.
 k.in(2.95,.02,1.30,()=>{aged(k,()=>{k.turn(iron(0x3a3029,{wear:.8}),[[.012,-.05],[.018,.10],[.018,.42]],0,0,0,{n:7});k.turn(wood,[[.04,.40],[.055,.44],[.085,.56],[.095,.60]],0,0,0,{n:low?7:14});k.turn(M('canvas',0x2f5a3a,{rough:1,wear:.4}),[[.095,.60],[.105,.63],[.07,.66],[0,.665]],0,0,0,{n:low?7:14})},lit([[-.6,.6,.25,.8]]))
  const back=M('canvas',0x5a4a3c,{rough:.9,wear:0}),pale=M('canvas',0xcbb99a,{rough:.95,wear:0}),n=low?6:11;loft(k,back,[[0,.70,-.12,.035,.020],[0,.78,-.075,.066,.050],[0,.87,-.03,.082,.070],[0,.96,-.005,.072,.066],[0,1.015,.01,.045,.045]],n);loft(k,pale,[[0,.735,-.03,.040,.030],[0,.80,.015,.064,.050],[0,.89,.040,.068,.052],[0,.97,.030,.050,.040]],n)
  for(const s of [-1,1]){loft(k,back,[[s*.070,.965,.0,.022,.05],[s*.090,.87,-.035,.020,.060],[s*.072,.74,-.10,.014,.045],[s*.030,.60,-.165,.008,.020]],low?5:8);k.rod(M('oak',0xc79a3a,{wear:0}),[s*.025,.665,.02],[s*.028,.74,.01],.010,.016,5)}loft(k,back,[[0,.74,-.10,.040,.014],[0,.62,-.165,.042,.012],[0,.50,-.215,.036,.008]],low?5:8)
  k.ball(M('glaze',0x7a2a1e,{rough:.4,wear:.2}),0,1.055,.022,[.043,.045,.052],n);k.rod(M('zinc',0x3a3f44),[0,1.045,.070],[0,1.022,.096],.013,.003,5);if(!low)for(let i=0;i<5;i++)k.rod(M('canvas',i%2?0xd8a83a:0xc9402e),[0,1.095,.01],[.022*sin(i*1.26),1.14+.01*i%2,.01+.022*cos(i*1.26)-.02],.004,.006,4)
 },{ry:-.35})
 aged(k,()=>robed(k,3.85,.05,1.05,-1.0,{robe:0xd8cfbc,head:0xe9e2d2,sit:true,beard:0x17110d,skin:0x7a4d34,turn:.35,cloak:0x3b2a1e}),lit([[2.6,.7,1.7,1]]))
 for(const [i,s] of [1.25,1.15,1.0].entries())lantern(k,glow[i][0],glow[i][1]+(i?0:.30),glow[i][2],s,1,i===1?old:brass);k.rod(iron(0x3a3029),[TX+1.92,2.72,A-.15],[TX+1.92,2.70,A+.46],.014,.012,5)
 // Jars that sweat and keep the water cold, one lies broken. The stones round the foot, sand blown against them.
 aged(k,()=>{for(const [x,z,s,rz] of [[TX-1.15,A+.42,1,0],[TX-.62,A+.34,.78,.06]] as const)k.turn(M('clay',0xa3603c,{rough:.9,wear:.5}),[[0,0],[.13,.02],[.24,.22],[.27,.42],[.20,.62],[.11,.72],[.10,.80],[.14,.85],[.12,.86],[.08,.78]],x,.04,z,{n:low?8:18,s:[s,s,s],rz});if(!low)k.turn(M('clay',0x96583a,{rough:.95}),[[0,0],[.13,.02],[.24,.22],[.26,.36]],TX-1.62,.20,A-.1,{n:14,arc:4.4,rx:1.2,ry:.7})},lit(glow,([x,y])=>{const a=.75+.4*noise(x*6,y*4,2);return [a,a,a]}))
 drifted(k,sand,a=>{const c=cos(a),s=sin(a),q=1/max(abs(c)/2.02,abs(s)/1.98);return {r0:q-.55,r1:min(2.62,q+.72+.2*sin(a*3)),h:.20+.16*max(0,-s)+.10*sin(a*2+1)}},TX,0,1,48,lit(glow,([x,,z])=>{const a=.80+.4*rough(x*1.4,1,z*1.4);return [a,a*.99,a*.96]}))
 aged(k,()=>k.skin(sand,low?14:40,low?2:6,(u,v)=>{const a=2*PI*u,q=v*(1+.05*sin(a*3+1)+.03*sin(a*8));return [2.45+2.55*q*cos(a),-.012+.055*(1-v**3)+.02*(noise(q*9*cos(a),1,q*9*sin(a))-.4)*(1-v),.10+2.25*q*sin(a)]},{t:.001,back:false,scale:[12,2.5]}),lit(glow,([x,,z])=>{const a=.80+.42*rough(x*1.5,1,z*1.5);return [a,a*.99,a*.96]}))
 tuftsAlong(g,'dune',low?7:26,t=>{const a=2*PI*t;return t<.5?[TX+2.2*cos(a+PI),-1.95-.12*sin(a*2)]:[2.6+2.0*cos(a),-1.45-.25*sin(a*3)]},.34,.42,{gap:.40,tint:C(0xc9bd8e)});fallen(g,'oldleaf',40,()=>[.5+3.2*r(),.06,1.1+.9*r()],.08,[0xb58a58,0x8a6238].map(C))
}
const turned=(f:readonly (readonly [number,number,number,number])[],a:number)=>f.map(([x,z,r,h])=>[x*cos(a)+z*sin(a),-x*sin(a)+z*cos(a),r,h] as [number,number,number,number])
export const doha:readonly Isle[]=[
 {name:'The dhow',out:true,feet:turned([[-4.75,.1,2.35,6],[-1.75,0,2.6,8],[1.6,0,2.6,9],[4.4,0,2.25,5]],.30),build:g=>swung(g,.30,()=>dhow(g))},
 {name:'The wind tower',out:true,feet:[[-1.55,.1,2.75,9],[2.35,.1,2.7,5]],build:tower,grown:[[3.35,-1.15,8.4,5.2,'palm2'],[1.05,-1.55,6.7,4.6,'palm2'],[4.05,-.35,5.4,4.2,'palm2']]}
]
