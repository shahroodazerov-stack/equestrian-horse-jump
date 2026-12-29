// The wings of the week in the stadium, each with its measure from the photos of 2021 to 2024 (arenas/real/stockholm/venue.md): see
// stockholm-gear.ts for where they stand. Metres; x runs outwards from the end of the poles.
import {arc,gilt,M,painted,type Craft,type Mat,type P2} from './fences-craft'
import {both,cups,frustum,londonForms,out,rect,round,skid,turned} from './london-forms'
import {carRoom} from './stockholm-car'
import {foot,line} from './stockholm-pots'
import {pins,plate,print,type Forms,type Wing} from './real/forms'

const {PI,sin,cos,min,max}=Math
const chalk=0xf1efe9,pale=painted(chalk,{wear:.36}),grey=painted(0x67696a,{wear:.34,rough:.56}),shade=painted(0x4d4f50,{wear:.2,rough:.6}),black=painted(0x17181a,{wear:.22,rough:.42}),steel=M('iron',0x2b2d30,{rough:.5,wear:.2}),brass=gilt({rough:.34})
const s_=(o:Wing)=>(u:number)=>o.side*(o.w+u)
// A picture on both sides of a board that stands across the way of the horse.
const faces=(k:Craft,m:Mat,x:number,y:number,z:number,w:number,h:number,d:number)=>{for(const b of [1,-1])k.in(x,y,z+b*(d/2+.0016),()=>k.face(m,0,0,0,w,h),{ry:b<0?PI:0})}
// And on its two narrow sides.
const flanks=(k:Craft,m:Mat,x:number,y:number,z:number,w:number,h:number,d:number)=>{for(const b of [1,-1])k.in(x+b*(w/2+.0016),y,z,()=>k.face(m,0,0,0,d,h),{ry:b*PI/2})}

// 0061: open boxes of board, screwed on each other around a post as somebody liked it that morning, one closed one with the name.
function boxes(o:Wing){
 const {k,side,w,z,site,low,back}=o,s=s_(o),t=.034,H=1.72,box=(u0:number,u1:number,y0:number,y1:number,dz:number,d:number)=>{const m=(u0+u1)/2,W=u1-u0,Z=z+dz;for(const y of [y0+t/2,y1-t/2])k.box(grey,s(m),y,Z,W,t,d,{b:.003});for(const u of [u0+t/2,u1-t/2])k.box(grey,s(u),(y0+y1)/2,Z,t,y1-y0-2*t,d,{b:.003})}
 k.box(grey,s(.035),H/2+.06,z,.075,H,.09,{b:.004});k.box(grey,s(.34),.10,z,.72,.07,.30,{b:.004});for(const u of [.08,.60])skid(o,u,0x67696a,1.0,.11)
 const d=back?-1:1;box(.08,.44,.14,.60,.02*d,.26);box(.36,.72,.14,.46,-.05*d,.24);k.box(shade,s(.24),.80,z,.14,.56,.12,{b:.003});if(!low)k.box(grey,s(.40),.78,z-.02*d,.05,.60,.10,{b:.003})
 k.box(grey,s(.375),1.245,z,.66,.38,.21,{b:.005});faces(k,print(site,'mark'),s(.375),1.245,z,.65,.37,.21)
 box(.08,.40,1.46,1.78,-.03*d,.22);box(.10,.36,1.74,2.05,.03*d,.20);if(side>0===(z<0))box(.38,.62,1.46,1.70,.02*d,.20);k.box(shade,s(.23),1.62,z-.05*d,.24,.26,.03,{b:0})
 cups(o,0x67696a,1.64);pins(o,2.05)
}
// 0503: a house of the town, white board with grey panes, the roof and the door purple.
function house(o:Wing){
 const {k,z,site,back}=o,s=s_(o),W=.64,H=1.58,D=back?.22:.40,x=s(.05+W/2),roof=painted(0x6f2a80,{wear:.24,rough:.44});k.box(pale,x,H/2+.05,z,W,H-.02,D,{b:.005});faces(k,print(site,'front'),x,H/2+.05,z,W-.012,H-.03,D);flanks(k,print(site,'flank'),x,H/2+.05,z,W,H-.03,D-.012)
 k.box(roof,x,H+.115,z,W+.03,.17,D+.03,{b:.006});faces(k,print(site,'roof'),x,H+.115,z,W+.01,.155,D+.03);for(const u of [.10,W])skid(o,u,chalk,.98,.09);cups(o,chalk,1.60);pins(o,H+.20)
}
// 0799: a pillar of black board as wide as a chair, the crest in gold on it, and on top the lantern of a gate.
function lantern(o:Wing){
 const {k,z,site,low,back}=o,s=s_(o),a=.20,x=s(.05+a),H=1.24;k.box(black,x,.03,z,.50,.06,.50,{b:.006});k.box(black,x,H/2+.03,z,2*a,H-.02,2*a,{b:.005});k.box(black,x,H+.035,z,.46,.04,.46,{b:.006})
 if(!low)for(const u of [-1,1])for(const v of [-1,1])k.box(steel,x+u*(a+.003),H/2,z+v*(a-.02),.004,H-.10,.012,{b:0})
 const c=print(site,'crest');faces(k,c,x,H-.24,z,.24,.33,2*a);flanks(k,c,x,H-.24,z,2*a,.33,.24)
 // Four posts, four panes with an arch, a roof that swings out, a drop on a stalk.
 const y=H+.06,g=M('glaze',0xc9cec8,{rough:.10,wear:.05}),b=.135;k.box(black,x,y+.02,z,.34,.04,.34,{b:.004});for(const u of [-1,1])for(const v of [-1,1])k.box(black,x+u*b,y+.22,z+v*b,.028,.40,.028,{b:0});if(!back)k.box(g,x,y+.21,z,2*b-.02,.36,2*b-.02,{b:0});k.box(black,x,y+.40,z,.32,.05,.32,{b:.004})
 if(!low)for(let i=0;i<4;i++)k.in(x,y,z,()=>k.bar(black,arc(0,.27,.115,.10,0,PI,8),b,.012,.014),{ry:i*PI/2})
 k.turn(print(site,'wreath'),[[.055,.05],[.075,.18],[.055,.33],[0,.34]],x,y,z,{n:low?5:10})
 frustum(k,black,x,z,.215,y+.425,.10,y+.52);frustum(k,black,x,z,.10,y+.52,.04,y+.60);k.turn(black,[[.045,.58],[.02,.62],[.034,.65],[.016,.69],[.030,.72],[.012,.76],[.006,.90],[0,.95]],x,y,z,{n:low?5:9});for(const u of [-1,1])for(const v of [-1,1])k.ball(black,x+u*.20,y+.43,z+v*.20,.022,low?4:6)
 k.box(black,s(.018),.86,z,.05,1.62,.07,{b:.003});cups(o,0x17181a,1.62);pins(o,H+.05)
}
// A horse up on its hind legs that looks at the poles. u from the poles outwards, y up, 0 to 1, and the gap between its fore legs.
const rears:P2[]=[[.347,1],[.383,.975],[.485,.964],[.581,.943],[.643,.899],[.689,.830],[.707,.774],[.679,.711],[.643,.623],[.677,.579],[.772,.528],[.835,.459],[.907,.421],[.928,.371],[.919,.327],[.875,.296],[.911,.245],[.868,.201],[.886,.107],[.838,0],[.707,0],[.695,.094],[.629,.145],[.617,0],[.485,0],[.515,.157],[.545,.233],[.473,.283],[.428,.333],[.437,.390],[.455,.437],[.389,.462],[.317,.503],[.275,.538],[.251,.585],[.192,.623],[.150,.629],[.102,.632],[.090,.604],[.054,.580],[.024,.616],[0,.717],[.018,.786],[.054,.804],[.096,.802],[.138,.767],[.168,.743],[.183,.761],[.192,.799],[.269,.797],[.371,.843],[.305,.813],[.269,.818],[.251,.836],[.228,.852],[.168,.840],[.132,.827],[.096,.840],[.087,.855],[.150,.890],[.204,.915],[.210,.943],[.269,.962],[.329,.972]]
const gap:P2[]=[[.090,.748],[.114,.711],[.135,.654],[.060,.645],[.060,.673],[.078,.704]]
const steed=(o:Wing,p:readonly P2[],u:number,y:number,W:number,H:number)=>out(o,p.map(([a,b])=>[u+a*W,y+b*H] as P2))
// 0921: white board, the name over a lattice, a horse of blue board before it.
function lattice(o:Wing){
 const {k,side,w,z,site,low}=o,W=.62,H=1.72,x=side*(w+.05+W/2),holes:P2[][]=[],c=low?3:5,r=low?6:14,y0=.12,y1=1.22;for(let j=0;j<r;j++)for(let i=0;i<c;i++){const X=x-W/2+.06+(W-.12)*(i+.5+(j%2?.5:0))/c,y=y0+.04+j*(y1-y0-.10)/r+.03;if(X>x+W/2-.07)continue;const a=(W-.12)/c*.37,b=(y1-y0)/r*.76;holes.push([[X-a,y],[X,y-b],[X+a,y],[X,y+b]])}
 k.cut(pale,rect(x-W/2,x+W/2,y0-.04,H),z,.05,{b:.003,holes});for(const u of [.05,.05+W])k.box(pale,side*(w+u),H/2+.02,z,.055,H-.02,.10,{b:.004});faces(k,print(site,'name'),x,1.47,z,W-.08,.44,.05)
 const p=steed(o,rears,.12,.07,.50,.84),h=steed(o,gap,.12,.07,.50,.84),ink=painted(0x2a5ba6,{wear:.15});for(const b of [1,-1]){k.cut(painted(0x8fb8e6,{wear:.2}),p,z+b*.036,.012,{b:0,holes:[h]});if(!low)k.bar(ink,p,z+b*.0428,.012,.003,true)}
 for(const u of [.05,.05+W])skid(o,u);cups(o,chalk,1.64);pins(o,H+.01)
}
// 0951: nothing but the horse, sawn out of green board and as tall as a man, beside a white post.
function rearing(o:Wing){
 const {k,side,w,z,low}=o,p=steed(o,rears,.12,.06,.95,1.80),m=painted(0x0d5043,{wear:.02,rough:.5});k.cut(m,p,z,.036,{b:low?0:.003,holes:[steed(o,gap,.12,.06,.95,1.80)]});for(const u of [.05])k.box(pale,side*(w+u),.88,z,.075,1.76,.075,{b:.004})
 for(const u of [.62,.92])k.box(m,side*(w+u),.10,z,.05,.20,.05,{b:0});k.box(pale,side*(w+.52),.05,z,1.0,.07,.06,{b:.004});skid(o,.05);skid(o,.96,chalk,.8,.08);cups(o,chalk,1.64);pins(o,1.77)
}
// 0114: white board that rises towards the poles; 0834: a head board on two posts and a field with six corners below it.
function slant(o:Wing){
 const {k,z,site}=o,q=out(o,[[.05,.12],[.86,.12],[.86,1.32],[.05,1.74]]);k.cut(pale,q,z,.05,{b:.004});both(k,print(site,'slant'),q,z,.05);k.box(pale,s_(o)(.05),.86,z,.075,1.72,.09,{b:.004});for(const u of [.05,.76])skid(o,u);cups(o,chalk,1.62);pins(o,1.74)
}
function league(o:Wing){
 const {k,side,w,z,site}=o,W=.66,x=side*(w+.06+W/2);for(const u of [.05,.07+W])k.box(pale,side*(w+u),.86,z,.085,1.72,.085,{b:.005});k.cut(pale,rect(x-W/2-.02,x+W/2+.02,1.36,1.76),z,.14,{b:.006});faces(k,print(site,'head'),x,1.56,z,W,.36,.14)
 const q:P2[]=[[x-W/2+.05,.14],[x+W/2-.05,.14],[x+W/2-.05,1.02],[x,1.24],[x-W/2+.05,1.02]];k.cut(pale,q,z,.05,{b:.004});both(k,print(site,'hexa'),q,z,.05);for(const u of [.05,.07+W])skid(o,u);cups(o,chalk,1.62);pins(o,1.77)
}
// 0540: dark grey board, wider below; a white disc as wide as an arm with a wheel of leaves on it, the name on a white board under it.
function wheel(o:Wing){
 const {k,side,w,z,site,low}=o,n=low?16:40,m=painted(0x46494c,{wear:.26,rough:.42}),c=out(o,[[.09,.08],[1.10,.08],[1.02,.60],[.98,.60],[.90,1.76],[.09,1.76]]);k.box(pale,side*(w+.045),.90,z,.07,1.78,.08,{b:.004});k.cut(m,c,z,.06,{b:.004})
 const R=.415,p=round(o,.52,1.27,R,n);k.cut(pale,p,z,.10,{b:.003});both(k,print(site,'wheel'),p,z,.10);k.box(pale,side*(w+.52),.70,z,.74,.25,.09,{b:.003});faces(k,print(site,'farm'),side*(w+.52),.70,z,.73,.24,.09)
 for(const u of [.05,.92])skid(o,u,u<.5?chalk:0x46494c);cups(o,chalk,1.64);pins(o,1.78)
}
// 0901: a box of board as pale as ice, so heavy with its lid that two red sandbags are enough.
function ice(o:Wing){
 const {k,z,site,low,back}=o,s=s_(o),W=back?.44:.66,D=back?.12:.36,H=1.70,x=s(.05+W/2),m=painted(0xb4d3dc,{wear:.24,rough:.42});k.box(m,x,H/2+.05,z,W,H-.02,D,{b:.006});k.box(m,x,H+.055,z,W-.10,.03,D*.6,{b:.006});faces(k,print(site,'ice',back?[.22,0,.88,1]:undefined),x,H/2+.05,z,W-.01,H-.04,D)
 for(const u of [.12,W-.04])skid(o,u,0xb4d3dc,.92,.09);if(!low&&!back){const b=M('canvas',0x7d2127,{rough:.8});for(const [u,q] of [[.12,.34],[W-.02,.30]] as const){k.ball(b,s(u),.10,z+q,[.15,.055,.10],9);k.ball(b,s(u)+.02,.105,z-q,[.14,.05,.10],9)}}
 cups(o,0xb4d3dc,1.62);pins(o,H+.07)
}
// 0137: board with the bark of birch printed round it.
function birch(o:Wing){
 const {k,z,site,side,back,low}=o,W=.36,D=.19,H=1.74,x=s_(o)(.05+W/2),q=(side>0?.5:0)+(back?.25:0),m=print(site,'birch',[q%1,0,q%1+.249,1]),e=print(site,'birch',[(q+.5)%1,0,(q+.5)%1+.12,1]);k.box(painted(0xe8e5de,{wear:.3}),x,H/2+.02,z,W,H,D,{b:low?0:.008});faces(k,m,x,H/2+.02,z,W-.008,H-.008,D);flanks(k,e,x,H/2+.02,z,W,H-.008,D-.008);k.box(steel,x,.02,z,.10,.04,.86,{b:.004});cups(o,0xe8e5de,1.62);pins(o,H+.02)
}
// 0148: a white board that leans in towards its top, thrown at with paint.
function splash(o:Wing){
 const {k,z,site}=o,q=out(o,[[.05,.05],[1.0,.05],[.62,1.86],[.40,1.95],[.05,1.80]]);k.cut(pale,q,z,.07,{b:.004});for(const b of [1,-1])plate(k,print(site,o.side*b>0?'splash':'splashes'),q,z+b*.0364,b<0);for(const u of [.12,.84])skid(o,u,chalk,1.0,.09);cups(o,chalk,1.64);pins(o,1.80)
}
// 0478: on the right the tower of the town hall with its green lantern and the gold on top, on the left the two small ones with onions.
function hall(o:Wing){
 const {k,side,w,z,site,low}=o,red=painted(0xb3262a,{wear:.26,rough:.46}),green=painted(0x2fa565,{wear:.22,rough:.44}),roof=painted(0x6e3a30,{wear:.2}),n=low?7:14;k.box(red,side*(w+.02),.84,z,.05,1.64,.09,{b:.003})
 if(side>0){
  const a=.34,x=side*(w+.05+a),H=1.60,q=print(site,'tower');frustum(k,q,x,z,a,.03,a*.97,H);k.box(red,x,H+.02,z,2*a+.05,.05,2*a+.05,{b:.004});frustum(k,roof,x,z,a+.01,H+.04,.20,H+.12);k.box(green,x,H+.15,z,.42,.05,.42,{b:.004})
  for(let i=0;i<8;i++){const g=i*PI/4+PI/8;k.rod(green,[x+.155*cos(g),H+.17,z+.155*sin(g)],[x+.155*cos(g),H+.46,z+.155*sin(g)],.016,.014,low?4:6)}k.rod(painted(0x1d6e44,{wear:.1}),[x,H+.17,z],[x,H+.46,z],.085,.085,8);k.box(green,x,H+.49,z,.40,.05,.40,{b:.006});frustum(k,green,x,z,.17,H+.515,.14,H+.55)
  k.turn(brass,[[.15,0],[.12,.03],[.07,.08],[.045,.10],[.055,.13],[.035,.17],[.012,.20],[.008,.30],[0,.31]],x,H+.55,z,{n:low?6:12});for(const [y,t] of [[.875,0],[.86,.05],[.86,-.05]])k.ball(brass,x+t,H+y,z,.018,low?4:7)
 }else for(const [i,[u,W,H]] of ([[.24,.36,1.18],[.58,.26,1.04]] as const).entries()){
  const x=side*(w+u),q=print(site,'turret');k.box(red,x,H/2+.02,z-.02*i,W,H,W*.9,{b:.003});faces(k,q,x,H/2+.02,z-.02*i,W-.006,H-.006,W*.9);k.box(red,x,H+.035,z-.02*i,W+.04,.03,W*.9+.04,{b:.003});k.turn(green,[[W*.40,0],[W*.42,.03],[W*.46,.10],[W*.36,.18],[W*.16,.25],[W*.10,.28],[W*.10,.36],[W*.16,.37],[W*.11,.43],[.012,.47],[.006,.60],[0,.61]],x,H+.05,z-.02*i,{n})
  if(!i)k.cut(brass,turned(arc(x+.012,H+.70,.045,.045,.9,2*PI-.9,low?5:10).concat(arc(x+.03,H+.70,.032,.036,2*PI-1.1,1.1,low?4:8))),z,.012,{b:0})
 }
 k.box(steel,side*(w+.36),.02,z,.60,.04,.74,{b:.004});cups(o,0xb3262a,1.62);pins(o,side>0?1.66:1.30)
}
// Its front between them, a wall with a roof of green board that ends in a coping as pale as the sky.
const front=(k:Craft,site:number,w:number,F:number)=>{
 const W=w-.02,h=F-.02,D=.24,e=min(.24,h*.24),y=h-e-.05;k.box(painted(0xb3262a,{wear:.26,rough:.46}),0,y/2+.02,0,2*W,y,D,{b:.004});faces(k,print(site,'hall'),0,y/2+.02,0,2*W-.01,y-.008,D)
 const g=painted(0x2fa565,{wear:.22,rough:.44});for(const b of [1,-1])k.in(0,y+.02,0,()=>k.raw(g,[-W,0,b*(D/2+.03),W,0,b*(D/2+.03),W,e,b*.05,-W,e,b*.05],[0,.45,b*.9,0,.45,b*.9,0,.45,b*.9,0,.45,b*.9],b>0?[0,1,2,0,2,3]:[1,0,3,1,3,2]));k.box(g,0,y+.02+e/2,0,2*W-.02,e-.01,.09,{b:0})
 for(let i=0;i<5;i++)k.box(painted(0xa9cad3,{wear:.2}),(i-2)*2*W/5,h-.02,0,2*W/5-.005,.05,.16,{b:.004});if(!k.low)for(const u of [-.4,-.1,.2,.42])k.box(steel,u*2*W,.012,0,.10,.024,.44,{b:0})
}
// Planks with a bite out of each end, one picture over all of them.
const planks=(k:Craft,site:number,w:number,F:number)=>{const W=w-.03,n=max(3,Math.round((F-.10)/.19)),p=(F-.08)/n;for(let i=0;i<n;i++){const y=.08+p*(i+.5),h=p-.022,q:P2[]=k.low?rect(-W,W,y-h/2,y+h/2):turned([[-W,y-h/2],[W,y-h/2],...arc(W,y,.035,h*.28,-PI/2,-PI*1.5,5),[W,y+h/2],[-W,y+h/2],...arc(-W,y,.035,h*.28,PI/2,-PI/2,5)]);k.cut(pale,q,0,.026,{b:0});both(k,print(site,'planks',[0,i/n,1,(i+.94)/n]),q,0,.026)}}
// One long board on low feet with the name along it.
const board=(name:string,c:number,wide=0)=>(k:Craft,site:number,w:number,F:number)=>{const W=w-.03+wide,h=F-.10,m=painted(c,{wear:.28,rough:.46});k.box(m,0,.08+h/2,0,2*W,h,.05,{b:.004});faces(k,print(site,name),0,.08+h/2,0,2*W-.01,h-.01,.05);for(const s of [-.72,.72,...(w>1.5?[0]:[])])k.box(m,s*W,.045,0,.07,.09,.46,{b:.004})}
// What stands in the ring by itself.
const set:Forms['set']={
 // 0070: the watch as high as a door on a navy board, both sides of it, on a pyramid; planters of white flowers and two palms round its foot.
 clock(k,l,site){
  const navy=painted(0x1c2c58,{wear:.14,rough:.36}),rim=M('iron',0xb9bdc2,{rough:.25,metal:.7,wear:.05});k.in(0,0,0,()=>k.turn(navy,[[.66,.0],[.64,.05],[.10,.92],[0,.92]],0,0,0,{n:4}),{ry:PI/4});k.rod(black,[0,.88,0],[0,1.18,0],.045,.045,10);k.box(navy,0,1.86,0,.94,1.40,.16,{b:.006})
  for(const b of [1,-1])k.in(0,2.04,b*.081,()=>{k.turn(rim,[[.49,0],[.49,.05],[.455,.066],[.44,.03]],0,0,0,{n:k.low?16:40})},{rx:b*PI/2});for(const b of [1,-1])k.in(0,2.04,b*.112,()=>k.face(print(site,'watch'),0,0,0,.90,.90),{ry:b<0?PI:0});for(const y of [1.74,2.34])k.box(rim,0,y+(y>2?.20:-.20),0,.36,.10,.20,{b:.02})
  for(const [x,z,n,side,i] of [[-1.02,.18,2,1,0],[.12,.62,2,1,3],[.62,-.20,1,1,1],[-.70,-.52,1,1,1]] as const)foot(k,l,x,z,n,side,i)
 },
 // 0067, 0137: a navy post with the name of the town up it and its top cut like the crown of the seal, flowers in tubs beside it.
 totem(k,l,site){
  const navy=painted(0x27408f,{wear:.16,rough:.42});k.box(navy,0,.80,0,.42,1.60,.30,{b:.004});for(let i=0;i<4;i++)k.box(navy,-.165+.11*i,1.65,0,.055,.11,.30,{b:.003});k.box(navy,0,.03,0,.62,.05,.50,{b:.006});faces(k,print(site,'totem'),0,.80,0,.415,1.57,.30)
  foot(k,l,.26,.02,2,1,2);foot(k,l,-.88,-.22,1,1,0)
 },
 // 0067: what was left over from the prize giving: a palm, long grass and a black trough of sage.
 tubs(k,l,site,low){for(const [x,z,n,i] of [[-.66,-.10,2,0],[.26,.12,2,4],[-.10,-.62,1,2]] as const)foot(k,l,x,z,n,1,i);if(!low)foot(k,l,.42,-.52,1,1,3);void site}
}
export const stockholmForms:Forms={wings:{boxes,house,watch:londonForms.wings.ring,lantern,lattice,rearing,slant,league,wheel,ice,birch,splash,hall,
  // 0877: two old timbers side by side with a navy board between them.
  timber:o=>{const {k,side,w,z,site}=o,m=M('oak',0x8b8781,{rough:.85,wear:.4});for(const [u,H] of [[.08,1.78],[.58,1.62]])k.box(m,side*(w+u),H/2,z,.14,H,.14,{b:.012});for(const y of [.30,1.50])k.box(m,side*(w+.33),y,z,.40,.12,.09,{b:.010});k.box(painted(0x1f3567,{wear:.2}),side*(w+.33),.90,z,.36,.98,.05,{b:.004});faces(k,print(site,'totem'),side*(w+.33),.90,z,.35,.97,.05);k.box(m,side*(w+.08),.05,z,.15,.10,.98,{b:.012});k.box(m,side*(w+.58),.05,z,.15,.10,.86,{b:.012});cups(o,0x8b8781,1.62);pins(o,1.78)}
 },fills:{boxes:board('plank',0x67696a),navy:board('navy',0x1f3567),blue:board('blue',0x1f55a8),grey:board('grey',0x46494c),ice:board('icy',0xb4d3dc),hall:front,splash:planks},set,room:{clock:1.35,totem:.95,tubs:1.15},roam:14,taken:carRoom,line,foot}
