// The flowers of a Grand Prix. What photographs of the great shows teach about them: they are
// white and green, and one deep colour answers. Nothing stands in a wooden crate. Clipped balls
// of box in two greens lie straight on the sand, ferns spread from under everything, and
// what is tall is loose at its edge: a florist cuts branches, he does not build a cone.
//
// Five pieces, each with a place, a size and a direction. +z is the side people look at.
//   bouquet(root,site,'tower',{x,z,yaw})            corner posts of the boxes, 0.7 by 1.6 m
//   bouquet(root,site,'bowl',{x,y,z})               a table, 0.5 m wide and low enough to talk over
//   bouquet(root,site,'border',{x,z,yaw,long:4.5})  the foot of the boards and the way in, half a metre deep
//   bouquet(root,site,'sentry',{x,z,yaw,form})      one of the clipped trees at the way in, 3 m: 'cone' or 'ball'
//   bouquet(root,site,'group',{x,z,yaw,season})     beside a fence, 1.6 by 1 m, on the sand
import * as T from 'three'
import {Craft,iron,M,painted,type P3} from '../arena/fences-craft'
import {Leaves} from '../arena/planters-leaves'
import {ringLot} from '../arena/planters-lot'
import {ball,caisse,coat,finish,heart,pot,shoots,tufts,type G} from '../arena/planters'
import {foliage,hortensia} from '../arena/planters-near'
import {limb} from '../arena/planters-trees'
const {PI,sin,cos,min,max,round,sqrt,abs}=Math
export type Season='spring'|'autumn'
export type Piece='tower'|'bowl'|'border'|'sentry'|'group'
export type Spot={x:number,z:number,y?:number,yaw?:number,seed?:number,low?:boolean,fine?:number,size?:number,long?:number,form?:'cone'|'ball',season?:Season}
type Own=G&{at:Spot,deep:T.Color[]}
const C=(r:number,g:number,b:number)=>new T.Color(r,g,b)
// White is never one white: some has cream in it, some still has the green of the bud.
const white=C(1.62,1.58,1.46),cream=C(1.56,1.42,1.08),bud=C(1.05,1.22,.74),whites=[white,cream,white]
const euca=C(.80,1.0,.94),moist=C(.62,.76,.50),fresh=C(.96,1.06,.62),dark=C(.58,.70,.52)
// The deep colour that answers: wine red in spring, rust and burgundy in autumn.
const answers:Record<Season,T.Color[]>={spring:[C(.30,.014,.075),C(.44,.03,.13)],autumn:[C(.42,.065,.012),C(.26,.012,.02)]}
const clay=M('clay',0xa8623f,{rough:.8,wear:.45}),bronze=iron(0x3a3129,{rough:.44,metal:.75,wear:.25}),moss=M('hedge',0x26351c,{rough:1,wear:0}),stem=M('bark',0x5d4a38,{wear:.1}),stalk=M('glaze',0x5d7540,{rough:.7,wear:0})

// A fern as it grows: young fronds stand in the middle, the old ones lie on the ground.
const fern=({l,r}:Own,x:number,y:number,z:number,s:number,n:number)=>{for(let i=0,m=l.low?n>>1:n;i<m;i++){const t=i/m;l.frond('fern',x+.03*sin(i*2.4)*s,y+.01,z+.03*cos(i*2.4)*s,s*(.75+.45*r()),s*.38,i*2.4+r()*.6,1.25-.95*t,1.15+.55*(1-t),{ao:.95-.40*t,tint:[moist,fresh,dark][(r()*2.4)|0]})}}
// A stalk with white bells, or a branch in blossom, that leans the way it was put in.
const spire=({k,l,r}:Own,[x,y,z]:P3,[a,h,b]:P3,w:number,dye:T.Color)=>{k.rod(stalk,[x,y,z],[x+a*.55,y+h*.55,z+b*.55],.0055,.004,5);l.tuft('foxgloves',x+a*.40,y+h*.38,z+b*.40,w,h*.72,l.low?2:3,{bloom:true,tint:dye,sway:.35,ao:.95});void r}
const spray=({k,l,r}:Own,[x,y,z]:P3,[a,h,b]:P3,name:'oliveT'|'birchT'|'bayT',tint:T.Color,s=1)=>{
 const e:P3=[x+a,y+h,z+b],L=Math.hypot(a,h,b);k.rod(stem,[x,y,z],e,.0062,.0028,5)
 for(let i=0,n=l.low?2:max(3,round(L*8));i<n;i++){const t=.30+.70*(i+.5)/n,q=i*2.4+r();l.twig(name,x+a*t,y+h*t,z+b*t,[a/L*.7+.62*sin(q),h/L*.7+.18,b/L*.7+.62*cos(q)],(.50+.30*r())*s,r()*3,{tint,ao:.62+.36*t,sway:.18+.2*t,sag:.12})}
}
const rose=({l,r}:Own,at:P3,q:P3,n:number,s:number,dye:T.Color[],from=.05)=>{l.dome('roses',at,q,n,s*(.9+.2*r()),{from,bloom:true,tints:dye,shade:.74})}
// Heads of hydrangea where they are wanted, each looking out.
const heads=(g:Own,[x,y,z]:P3,[a,h,b]:P3,n:number,R:number,dye:readonly T.Color[],from=.0)=>{
 const {l,r}=g,set:[P3,number][]=[]
 for(let i=0;i<n*8&&set.length<n;i++){
  const up=from+(1-from)*r()**.9,t=r()*2*PI,c=sqrt(max(0,1-up*up)),q=R*(.72+.5*r()),d=.90+.14*r(),p:P3=[x+a*c*sin(t)*d,y+h*up*d,z+b*c*cos(t)*d]
  if(set.some(([e,s])=>Math.hypot(e[0]-p[0],e[1]-p[1],e[2]-p[2])<(q+s)*.80))continue
  set.push([p,q]);l.mophead(p[0],p[1],p[2],q,[c*sin(t)+.2*(r()-.5),.30+.7*up,c*cos(t)+.2*(r()-.5)],dye,r()<.16?.09:.2+.3*r())
 }
}
// Clipped balls that lie on the sand, no pot, with the shade of their own foot.
const boxes=(g:Own,list:readonly (readonly [number,number,number])[])=>{for(const [x,z,q] of list)ball(g,x,q*.90,z,q)}

const pieces:Record<Piece,(g:Own)=>void>={
 // A slim vase of dark bronze. Out of it a cloud that is wider than high, then branches that
 // nobody could put in twice, and ivy that has begun to climb down.
 tower(g){
  const {k,l,r}=g,top=.60
  k.box(bronze,0,.022,0,.34,.044,.34,{b:.006});k.turn(bronze,[[.105,.044],[.112,.07],[.080,.10],[.074,.16],[.088,.30],[.118,.46],[.142,.555],[.150,.585],[.150,.600],[.132,.604],[.126,.57]],0,0,0,{n:k.low?12:28})
  k.ball(moss,0,top+.12,0,[.17,.16,.17],k.low?6:10)
  foliage(l,[0,top+.02,0],[.30,.24,.28],l.low?20:46,.13,{from:-.45,droop:1.1,tint:dark});fern(g,0,top-.02,0,.36,14)
  heads(g,[0,top+.10,0],[.25,.30,.24],l.low?9:15,.088,whites,-.18)
  rose(g,[.02,top+.16,.02],[.26,.30,.25],l.low?6:20,.115,whites,-.05);for(let i=0;i<3;i++){const a=.5+i*2.2+r();rose(g,[.17*sin(a),top+.20+.05*i,.17*cos(a)],[.055,.05,.055],l.low?2:5,.085,g.deep)}
  for(let i=0,n=l.low?5:9;i<n;i++){const a=i*2.4+.5*r(),q=.12+.20*r(),h=.42+.42*r()-.9*q;spray(g,[.05*sin(a),top+.10,.05*cos(a)],[q*sin(a),h,q*cos(a)],i%3===1?'birchT':'oliveT',i%3===1?fresh:euca,.58)}
  // The white climbs: heads and roses on long stalks between the branches, smaller towards the top.
  for(let i=0,n=l.low?5:12;i<n;i++){const t=(i+.5)/n,a=i*2.4+r(),q=(.20-.11*t)*(.7+.5*r()),h=top+.34+.50*t,p:P3=[q*sin(a),h,q*cos(a)];k.rod(stalk,[.04*sin(a),top+.1,.04*cos(a)],p,.0055,.004,5);if(i%3===2)rose(g,p,[.055,.05,.055],l.low?2:5,.095,whites);else l.mophead(p[0],p[1],p[2],.074-.022*t,[sin(a),.5+t,cos(a)],i%5===0?[bud,cream]:whites,.2+.25*r())}
  for(let i=0,n=l.low?4:9;i<n;i++){const a=i*2.4+1+.4*r(),q=.06+.22*r();spire(g,[.05*sin(a),top+.16,.05*cos(a)],[q*sin(a),.50+.36*r()-.7*q,q*cos(a)],.13,i%4===3?bud:i%2?cream:white)}
  l.trail('ivy',0,top+.02,0,.14,.14,.40,l.low?4:9,{w:.15,tint:dark});l.trail('ivy',0,top,0,.14,.14,.62,l.low?1:3,{arc:[-.9,.7],w:.13,tint:moist})
 },
 // Low, so that people can see each other across it. A silver bowl, and it is nearly hidden.
 bowl(g){
  const {k,l,r}=g,silver=M('zinc',0xd6d8d6,{rough:.24,metal:1,wear:.08})
  k.turn(silver,[[.060,0],[.066,.008],[.034,.016],[.034,.026],[.088,.050],[.122,.088],[.130,.104],[.124,.106],[.114,.090]],0,0,0,{n:k.low?12:26});k.ball(moss,0,.105,0,[.112,.052,.112],k.low?6:9)
  foliage(l,[0,.095,0],[.21,.07,.19],l.low?9:22,.085,{from:-.3,droop:1.1,tint:dark})
  for(let i=0,n=l.low?4:9;i<n;i++){const a=i*2.4+r()*.5,q=.11+.07*r();l.twig('oliveT',.10*sin(a),.10,.10*cos(a),[sin(a),.05+.3*r(),cos(a)],q/.46*1.25,r()*3,{tint:euca,ao:.8,sway:.06,sag:.10})}
  heads(g,[0,.105,0],[.150,.125,.140],l.low?5:11,.056,whites,.0);rose(g,[0,.12,0],[.175,.135,.165],l.low?7:26,.085,whites,-.05);rose(g,[.06,.13,.05],[.06,.075,.055],l.low?1:4,.070,g.deep)
 },
 // Along the foot of the boards. It has no edge: ferns and leaves lie on the sand, balls of
 // box come and go, and the white is thick in two places and thin between them.
 border(g){
  const {l,r}=g,W=g.at.long??4.5,n=max(3,round(W*2.4)),shift=r()*6.3,much=(u:number)=>.55+.45*sin(u*2.05+shift)*sin(u*.83+shift*1.7)
  heap(g,W)
  for(let i=0;i<n;i++){
   const u=((i+.5+.5*(r()-.5))/n-.5)*(W-.3),m=max(0,much(u)),v=-.04+.10*(r()-.5),end=min(1,(W/2-abs(u))/.45)
   if(m>.34)hortensia(g,[u,.10,v-.02],[.23*(.8+.4*m)*end+.05,(.20+.26*m)*end+.03,.20],whites,{heads:round((l.low?3:5)+7*m*end),size:.92,age:.25})
   else{foliage(l,[u,.06,v],[.22,.17*end+.03,.19],l.low?8:20,.12,{from:-.2,tint:moist});if(r()<.6)for(let j=0;j<3;j++)spire(g,[u+.10*(r()-.5),.08,v-.05],[.16*(r()-.5),.34+.30*r(),.10*(r()-.5)],.11,j?white:bud)}
  }
  for(let i=0,m=round(W*1.9);i<m;i++){const u=((i+.5+.6*(r()-.5))/m-.5)*(W-.1);fern(g,u,.03,.09+.10*r(),.27+.12*r(),l.low?5:9)}
  for(let i=0,m=round(W*.8);i<m;i++){const u=((i+.35+.3*r())/m-.5)*(W-.5),q=.12+.075*r();boxes(g,[[u,.12+.04*r(),q]]);if(r()<.4)boxes(g,[[u+q*1.55,.15,q*.68]])}
  for(let i=0,m=round(W*1.6);i<m;i++){const u=((i+.5)/m-.5)*W*.92+.1*(r()-.5);if(much(u)<.6)rose(g,[u,.12,.10],[.09,.12,.08],l.low?1:4,.082,g.deep)}
  for(let i=0,m=round(W*2.2);i<m;i++){const u=((i+.5)/m-.5)*W*.94;spray(g,[u,.06,-.12],[.16*(r()-.5),.34+.26*r(),.10*r()-.02],r()<.7?'oliveT':'birchT',euca,.80)}
 },
 // A clipped tree in the box of an orangery, with its own small garden at the foot.
 sentry(g){
  const {k,l,r}=g,wood=painted(0x24382c,{rough:.40,wear:.05});caisse(g,0,0,1.30,wood);const y=.58
  if(g.at.form==='ball'){
   limb(k,stem,[[0,y,0],[.025,y+.55,.01],[-.012,y+1.05,-.012],[0,y+1.55,0]],.034,.024,l.low?6:9,{roots:.5});ball(g,0,y+1.86,0,.50);ball(g,0,y+.92,0,.24)
  }else{const R=.33,H=2.26,s=sqrt(H*H+R*R),in_=.86
   // Yew, clipped in August: a cone with a round shoulder, not a point on a plate.
   const at=(t:number)=>R*(1-t)**.86*(.80+.20*min(1,t*9));k.turn(heart(l),[[0,0],...Array.from({length:8},(_,i)=>[max(.004,at(i/9)*in_-.03*i/8),H*i/9] as [number,number]),[0,H*.89]],0,y+.12,0,{n:l.low?8:12})
   const on=(a:number,b:number):{p:P3,n:P3}=>{const t=1-sqrt(1-b*.985),q=at(t),w=a*2*PI;return {p:[q*cos(w),y+.12+t*H,q*sin(w)],n:[cos(w)*H/s,R/s,sin(w)*H/s]}}
   coat(g,PI*R*s*1.25,.125,on);shoots(g,l.low?0:90,on)}
  const q=.235;foliage(l,[0,y+.02,0],[q*1.35,.12,q*1.35],l.low?12:34,.10,{from:-.25,droop:1.1,tint:dark})
  for(let i=0;i<8;i++){const a=i*PI/4+.3*r();heads(g,[q*1.1*sin(a),y+.06,q*1.1*cos(a)],[.09,.09,.09],l.low?1:2,.070,whites,.1);if(i%3===1)rose(g,[q*1.2*sin(a+.35),y+.07,q*1.2*cos(a+.35)],[.06,.06,.06],l.low?1:4,.075,g.deep)}
  l.trail('ivy',0,y+.03,0,q*1.35,q*1.35,.30,l.low?6:16,{w:.15,tint:dark});void r
 },
 // Beside a fence: an old pot of clay with a dark fountain of leaves, balls of box that have
 // rolled up to it, ferns, and white that spills over the sand.
 group(g){
  const {k,l,r}=g,autumn=g.at.season==='autumn',s=r()<.5?-1:1,X=s*.24,Z=-.12
  k.in(X,0,Z,()=>pot(k,clay,0,0,.215,.40));k.turn(M('soil',undefined,{wear:0}),[[.19,0],[0,.02]],X,.36,Z,{n:12})
  // The tall one: cordyline in spring, grasses and rust in autumn.
  if(autumn){tufts(g,'feathergrass',X,.36,Z,.12,.12,3,.62,.82,{tint:C(.86,.76,.60),dull:.2},4);tufts(g,'sedge',X,.36,Z,.14,.14,2,.5,.42,{tint:C(.95,.80,.62)},4)}
  else for(let i=0,n=l.low?16:42;i<n;i++){const t=i/n;l.frond('strap',X,.36,Z,.52+.20*r(),.060,i*2.4+r()*.3,1.48-1.15*t,.30+1.0*t,{tint:g.deep[i%2].clone().multiplyScalar(1.5).lerp(C(.36,.20,.20),.45),ao:.95-.35*t,sway:.35})}
  heads(g,[X,.37,Z],[.20,.13,.20],l.low?5:9,.075,whites,.05);l.trail('ivy',X,.40,Z,.21,.21,.34,l.low?4:9,{w:.15,tint:dark})
  boxes(g,[[X-s*.44,.10,.215],[X-s*.72,-.14,.155],[X+s*.36,.18,.165],[X-s*.20,.32,.115]])
  // A loose green shrub at the back holds it together.
  for(let i=0,n=l.low?7:20;i<n;i++){const a=i*2.4+r()*.5,q=.12+.20*r();spray(g,[X-s*.40,.04,-.24],[q*sin(a),.40+.36*r()-.5*q,q*cos(a)*.7-.04],i%3?'bayT':'birchT',i%3?C(.86,.98,.76):autumn?C(1.25,.86,.42):fresh,.92)}
  hortensia(g,[X-s*.02,.04,.26],[.30,.24,.20],whites,{heads:l.low?4:9,size:.86,age:.22});hortensia(g,[X-s*.98,.04,.04],[.18,.19,.18],whites,{heads:l.low?2:5,size:.80,age:.25})
  for(const [u,v,q] of [[X+s*.46,-.06,.40],[X-s*.60,.30,.34],[X+s*.10,.42,.30],[X-s*1.02,-.18,.36],[X+s*.22,-.34,.34]] as const)fern(g,u,.02,v,q,l.low?6:12)
  for(const [u,v] of [[X-s*.30,.36],[X-s*.84,.22],[X+s*.42,.34]] as const)rose(g,[u,.10,v],[.10,.12,.09],l.low?2:7,.085,g.deep)
  for(let i=0;i<(l.low?2:6);i++)spire(g,[X-s*(.35+.45*r()),.06,-.20+.16*r()],[.10*(r()-.5),.52+.22*r(),.06*(r()-.5)],.15,i%3?white:bud)
 }
}
// What the border grows in: a low, dark roll of moss and earth nobody sees, only its shade.
const heap=({k}:Own,W:number)=>{for(let i=0,n=max(2,round(W*1.4));i<n;i++)k.ball(moss,((i+.5)/n-.5)*(W-.35),.03,-.03,[W/n*.62,.11,.17],k.low?5:7)}

export function bouquet(parent:T.Object3D,site:number,piece:Piece,at:Spot){
 const {x,z,y=0,yaw=0,seed=1,low=false,size=1,season='spring'}=at,fine=low?min(at.fine??1,.3):at.fine??1
 const k=new Craft(low,seed*13+site,fine),l=new Leaves(low,seed*17+site,fine)
 pieces[piece]({k,l,size:'bed',site,paint:[0x24382c,0xffffff,0x24382c],d:[whites],r:l.r,at,deep:answers[season]})
 const m=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(size,size,size)).setPosition(x,y,z);parent.updateWorldMatrix(true,false)
 const lot=ringLot(parent)
 if(lot){m.premultiply(parent.matrixWorld);lot.craft.take(k,m);lot.leaves.take(l,m);return}
 const g=new T.Group();g.name='Bouquet';g.applyMatrix4(m);parent.add(g);finish(g,site,k,l,low,true);return g
}
