// The plants a rider passes at arm's length, and what a gardener makes of them. A head of
// hydrangea is a dark ball with sprays of single florets round it, a leaf has a rib and a
// fold, a box has a plan: something tall that is never in the middle, something that falls
// over the edge, and bare bark where nothing took.
import * as T from 'three'
import {M,type Mat,type P3} from './fences-craft'
import type {Leaves,Sprig} from './planters-leaves'
import type {G} from './planters'
const {PI,sin,cos,min,max,round,sqrt,abs}=Math
const C=(r:number,g:number,b:number)=>new T.Color(r,g,b),mixed=new T.Color()
const stalk=M('glaze',0x55673a,{rough:.7,wear:0}),wood=M('bark',0x6a5644,{wear:.1}),bark=M('soil',0x9c7c62,{size:.45,rough:1,wear:0})
// Green of the leaf: young, grown, and in the shade of the others.
const greens=[C(.92,.84,.74),C(.68,.70,.70),C(.52,.60,.64)],antique=C(.50,.52,.34),lime=C(.62,.80,.34)
export type Plot=[x:number,y:number,z:number,w:number,d:number]
const own=(l:Leaves)=>l.low?0:l.fine>.75?1:l.fine>.55?.78:.5
// A handful of leaves, large and not many, each on its own side.
export const foliage=(l:Leaves,[x,y,z]:P3,[a,h,b]:P3,n:number,len:number,o:{name?:Sprig,old?:Sprig,from?:number,wide?:number,droop?:number,tint?:T.Color,ao?:number}={})=>{
 const r=l.r,from=o.from??-.1;n=l.low?round(n*.34):round(n*(l.fine>.55?.42+.58*own(l):.38))
 for(let i=0;i<n;i++){
  const q=from+(1-from)*(1-(i+.5)/n)+.10*(r()-.5),t=i*2.39996+r()*.8,c=sqrt(max(0,1-q*q)),k=.66+.30*r(),s=len*(.70+.52*r())*(l.low?1.5:l.fine>.55?1:1.3),g=greens[(r()*3)|0]
  mixed.copy(g).multiplyScalar(.86+.26*r());if(o.tint)mixed.multiply(o.tint)
  l.folded(o.old&&r()<.11?o.old:o.name??'bigleaf',x+a*c*sin(t)*k,y+max(.02,h*(q*k+.10)),z+b*c*cos(t)*k,t+(r()-.5)*.9,.05+1.05*max(0,q)+.3*(r()-.5),s,s*(o.wide??.92),(o.droop??.85)*(.7+.6*r()),.20+.24*r(),{tint:mixed.clone(),ao:(o.ao??1)*min(1,.46+.50*max(0,q)+.22*k*r()),dull:.02})
 }
}
// Hydrangea. No two heads have one size or one age; the low ones lean out over the edge,
// a few stay behind the leaves, one is green still and one has had too much sun.
export const hortensia=({k,l,r}:G,[x,y,z]:P3,[a,h,b]:P3,dye:readonly T.Color[],o:{heads?:number,size?:number,age?:number,spread?:number,leaves?:number}={})=>{
 const q=own(l),size=o.size??1,n=o.heads??round(4.6+66*a*b*(1.1-.3*r())),age=o.age??.45,set:[P3,number][]=[]
 if(q>.6)for(let i=0;i<5;i++){const t=i*2.4+r();k.rod(i%2?wood:stalk,[x+a*.18*sin(t),y-.05,z+b*.18*cos(t)],[x+a*.62*sin(t),y+h*.62,z+b*.62*cos(t)],.0060,.0042,5)}
 foliage(l,[x,y,z],[a*1.10,h*.90,b*1.12],round((36+640*a*b)*(o.leaves??1)),.112*size,{old:'oldleaf',droop:.95,from:-.35})
 for(let i=0;i<n*9&&set.length<n;i++){
  const up=.05+.95*r()**.8,t=r()*2*PI,c=sqrt(1-up*up),R=(.058+.056*r()**1.4)*size,deep=r()<.2?.70:.92+.14*r(),p:P3=[x+a*c*sin(t)*deep,y+h*(.12+.88*up)*deep,z+b*c*cos(t)*deep]
  if(set.some(([e,s])=>Math.hypot(e[0]-p[0],e[1]-p[1],e[2]-p[2])<(R+s)*.86))continue
  set.push([p,R])
  const old=min(1,max(0,age+(o.spread??.75)*(r()-.5))),lean:P3=[c*sin(t)*(.7+.5*r())+.3*(r()-.5),.35+.65*up,c*cos(t)*(.7+.5*r())+.3*(r()-.5)]
  l.mophead(p[0],p[1],p[2],R*(old<.12?.72:1),lean,dye,old)
 }
}
// What has come down since the sweeping, on the edge of the box and on the ground before it.
export const litter=({l,r}:G,x:number,y:number,z:number,w:number,d:number,n:number,dye:T.Color,name:Sprig='floretB')=>{if(l.low||l.fine<.55)return;const was=l.casts;l.casts=false;for(let i=0;i<n;i++)l.card(name,x+(r()-.5)*w,y+.004+.006*r(),z+(r()-.5)*d,.045+.03*r(),.045+.03*r(),{pitch:-PI/2+.5*(r()-.5),yaw:r()*6.3,bloom:true,tint:mixed.copy(dye).lerp(antique,.25+.5*r()).clone(),ao:.9,sway:.01,n:[0,1,0]});l.casts=was}
// Runners that fall over the front edge, longest where nobody cut them.
export const drape=({l,r}:G,x:number,y:number,z:number,w:number,drop:number,n:number,dye?:T.Color,yaw=0,name:Sprig='cascade')=>{if(l.low)n=max(2,n>>1);for(let i=0;i<n;i++){const u=((i+.5)/n-.5)*w+(r()-.5)*.10,s=drop*(.55+.60*r()),c=cos(yaw),q=sin(yaw);l.card(name,x+u*c,y-s*.44,z-u*q+.004*i,.30+.12*r(),s,{yaw:yaw+(r()-.5)*.5,pitch:-.16-.16*r(),bend:.05,bloom:!!dye,tint:dye??greens[i%3],ao:.72+.28*r(),sway:.28,n:[q*.7,.55,c*.7]})}}
export const mulch=({k}:G,[x,y,z,w,d]:Plot,m:Mat=bark)=>k.box(m,x,y-.012,z,w,.03,d,{b:0})
// A clump of something upright, thick at its foot. Cards stand in it like the spokes of a wheel.
const clump=({l,r}:G,name:Sprig,x:number,y:number,z:number,w:number,h:number,o:{dye?:T.Color,tint?:T.Color,n?:number,dull?:number,lean?:number}={})=>l.tuft(name,x,y-.01,z,w,h*(.86+.30*r()),o.n??(l.fine>.55?5:4),{bloom:!!o.dye,tint:o.dye??o.tint,dull:o.dull??0,sway:.55})
const straw=[C(.80,.76,.68),C(.68,.70,.56),C(.90,.82,.72)],silver=C(1.25,1.22,1.30)

export type Recipe=(g:G,p:Plot,dye:readonly (readonly T.Color[])[])=>void
// A side for the tall one, never the middle and never the same as next door.
const side=(r:()=>number)=>(r()<.5?-1:1)*(.18+.16*r())
export const recipes={
 // Hydrangea, a ball of box, ivy over the edge.
 hydrangea(g,p,d){
  const {l,r}=g,[x,y,z,w,q]=p,s=side(r)>0?1:-1,n=max(1,round(w/.72)),way=(r()*n)|0;mulch(g,p)
  for(let i=0;i<n;i++){const u=x+s*((i+.5)/n-.5)*w*.94+.05*(r()-.5),k=i===way?1.18:.72+.40*r(),a=min(w/n*.58,.36)*k;if(n>2&&i===n-1&&r()<.55){foliage(l,[u,y,z],[a*.9,.16,q*.5],18,.12);clump(g,'sedge',u,y,z,.42,.46);continue}hortensia(g,[u,y+.02,z+.02*(r()-.5)],[a,.27*k,min(q*.60,a)],d[(i+way)%d.length],{age:.30+.5*r()})}
  l.trail('ivy',x+s*w*.30,y+.01,z+q*.44,w*.16,q*.20,.26,round(7+3*r()),{arc:[-1.0,1.0],w:.16,tint:greens[2]})
 },
 // Zonal geranium behind, petunias hanging, one gap where a plant was pulled.
 balcony(g,p,d){
  const {l,r}=g,[x,y,z,w,q]=p,n=max(2,round(w/.29)),gone=r()<.6?1+((r()*(n-1))|0):-1;mulch(g,p)
  for(let i=0;i<n;i++){if(i===gone)continue;const u=x+((i+.5)/n-.5)*w,k=.74+.50*r();l.dome('geranium',[u,y+.03,z-q*.10],[.15*k,.17*k,.15*k],round(17*k),.19,{shade:.42,from:-.2,tint:greens[(r()*3)|0]});l.dome('geraniums',[u,y+.10,z-q*.08],[.15*k,.17*k,.14*k],round(5+4*r()),.20,{from:.12,bloom:true,tints:[d[0][0],d[0][0],d[0][1]],shade:.66})}
  drape(g,x-.08*w*side(r),y+.05,z+q*.46,w*.92,.34,round(w*4.6),(d[1]??d[0])[0]);if(r()<.7)l.dome('petunias',[x+w*side(r),y+.05,z+q*.30],[.22,.10,.10],9,.17,{bloom:true,tint:(d[1]??d[0])[0],from:-.1,shade:.75})
 },
 // Lavender in a drift, a cushion of santolina with its yellow buttons, thyme in the cracks.
 provence(g,p,d){
  const {l,r}=g,[x,y,z,w,q]=p,s=side(r),n=round(w*6.5);mulch(g,p,M('pebble',0xb9a88c,{size:.35,wear:0}))
  for(let i=0;i<n;i++){const u=((i+.5)/n-.5)*w*.95;if(abs(u-s*w)<.17)continue;const v=q*.30*(r()-.6),k=.75+.45*r();l.tuft('lavender',x+u,y,z+v,.30*k,.26*k,3,{tint:silver});l.tuft('lavenders',x+u,y+.02,z+v,.34*k,.44*k,3,{bloom:true,tint:(d[1]??d[0])[i%4===0?1:0]})}
  const X=x+s*w,Z=z+q*.08;l.dome('lavender',[X,y+.02,Z],[.19,.15,min(.19,q*.5)],l.low?14:34,.13,{from:-.1,shade:.45,tint:silver});for(let i=0,m=l.low?5:17;i<m;i++){const t=i*2.4,k=.17*sqrt((i+.5)/m);l.tuft('thrift',X+k*sin(t),y+.04,Z+k*cos(t),.10,.19+.05*r(),1,{bloom:true,tint:C(.86,.58,.06)})}
  l.skin('moss',round(w*9),.10,(a,b)=>({p:[x+(a-.5)*w,y+.012,z+q*(.22+.26*b)],n:[0,1,.3]}),{tint:C(1.1,1.0,.95)})
 },
 // African lilies as they come from the nursery: some open, some over, one still a fist.
 agapanthus(g,p,d){
  const {k,l,r}=g,[x,y,z,w,q]=p,n=round(w*8.5),s=side(r);mulch(g,p);clump(g,'sedge',x-s*w*1.5,y,z,.5,.44,{tint:C(.9,1,1.05)})
  for(let i=0;i<round(w*3.4);i++)l.tuft('strap',x+((i+.5)/(w*3.4)-.5)*w*.92,y,z+(r()-.5)*q*.4,.52,.36+.12*r(),3,{tint:greens[i%3]})
  for(let i=0;i<n;i++){const u=x+((i*.618+.1*r())%1-.5)*w*.9,v=z+(r()-.5)*q*.5,h=.52+.36*r(),a=(u-x)*.30+.14*(r()-.5),b=(v-z)*.6+.10*(r()-.5)+.05,R=(.035+.052*r())*(r()<.15?.5:1);k.rod(stalk,[u,y,v],[u+a,y+h,v+b],.0056,.0042,5);l.umbel(u+a,y+h+R*.3,v+b,R,[a*1.5,1,b*1.5+.25],{tint:i%7===6?antique:d[0][i%3===1?1:0],sway:.4})}
 },
 // The north side of a wall: fern, hosta, ivy, and nothing in flower but what fell in.
 shade(g,p,d){
  const {l,r}=g,[x,y,z,w,q]=p,s=side(r);mulch(g,p)
  const fern=(u:number,v:number,k:number,n:number)=>{for(let i=0;i<(l.low?n>>1:n);i++)l.frond('fern',u,y,v,k*(.75+.45*r()),k*.40,i*2.4+r()*.6,1.18-.55*(i/n),1.6,{ao:.62+.38*(i/n),tint:greens[(r()*3)|0]})}
  fern(x+s*w,z-q*.05,.58,15);if(w>1.2)fern(x-s*w*1.35,z,.40,10)
  for(const [u,k] of [[-s*.35,1],[s*2.1,.72]] as const){const X=x+max(-.42,min(.42,u))*w;for(let i=0,n=l.low?6:14;i<n;i++)l.folded('hosta',X+.03*sin(i*2.4),y,z+.05,i*2.4+r()*.4,1.05-.75*i/n,.25*k*(.7+.5*r()),.19*k*(.7+.4*r()),1.25,.42,{ao:.55+.45*i/n,tint:greens[(r()*2)|0],dull:-.10})}
  l.trail('ivy',x,y+.01,z+q*.42,w*.42,q*.22,.30,round(w*7),{arc:[-1.2,1.2],w:.17,tint:greens[1]});if(d[0])l.dome('floretA',[x+s*w*.4,y+.10,z+q*.2],[.10,.03,.08],5,.06,{bloom:true,tint:d[0][0],shade:.8})
 },
 // A piece of prairie: grass at the back, salvia in front, verbena on stalks one looks through.
 prairie(g,p,d){
  const {l,r}=g,[x,y,z,w,q]=p,s=side(r),n=max(1,round(w/.75));mulch(g,p)
  for(let i=0;i<n;i++){const u=x+s*w+(i-(n-1)/2)*.36*(s>0?-1:1)+.08*(r()-.5);clump(g,'feathergrass',max(x-w*.44,min(x+w*.44,u)),y,z-q*.14+.06*(r()-.5),.62+.22*r(),.80+.42*r()*r(),{tint:straw[(r()*3)|0],dull:.24})}
  for(let i=0,m=round(w*4.2);i<m;i++){const u=((i+.5)/m-.5)*w*.92,k=.75+.4*r();if(r()<.14)continue;clump(g,'salvia',x+u,y,z+q*(.10+.20*r()),.34*k,.46*k,{dye:(d[1]??d[0])[i%3===0?1:0],n:3})}
  for(let i=0,m=round(w*3);i<m;i++)l.tuft('thrift',x+(r()-.5)*w*.8,y,z+(r()-.5)*q*.5,.24,.50+.16*r(),2,{bloom:true,tint:d[0][i%2]});clump(g,'sedge',x-s*w*1.25,y,z+q*.12,.46,.36)
 },
 // After the first frost: cyclamen among heather, ivy, a small box that stays all winter.
 autumn(g,p,d){
  const {l,r}=g,[x,y,z,w,q]=p,s=side(r);mulch(g,p);clump(g,'sedge',x+s*w,y,z-q*.08,.52,.46,{tint:C(1.10,.92,.78)});l.dome('boxT',[x-s*w*1.1,y+.12,z-q*.04],[.17,.18,.16],l.low?12:34,.13,{from:-.6,shade:.45})
  for(let i=0,m=round(w*5);i<m;i++){const u=((i+.5)/m-.5)*w*.94,pink=r()<.5;clump(g,'heather',x+u,y,z+q*(.02+.26*r()),.26+.10*r(),.24+.10*r(),{dye:pink?C(.56,.16,.34):C(.72,.62,.66),n:3})}
  for(let i=0,m=round(w*3.4);i<m;i++){const u=x+((i+.5+.4*(r()-.5))/m-.5)*w*.9,v=z+q*(.16+.20*r());for(let j=0;j<(l.low?2:5);j++)l.folded('hosta',u,y,v,j*1.3+r(),.35,.075,.075,.9,.2,{ao:.8,tint:C(.55,.62,.62)});l.tuft('cyclamen',u,y,v,.20,.23+.05*r(),2,{bloom:true,tint:d[0][i%3===2?1:0]})}
  l.trail('ivy',x-s*w*.5,y+.01,z+q*.43,w*.30,q*.20,.28,round(w*5),{arc:[-1.1,1.1],w:.16,tint:greens[2]})
 }
} satisfies Record<string,Recipe>
export type RecipeName=keyof typeof recipes
