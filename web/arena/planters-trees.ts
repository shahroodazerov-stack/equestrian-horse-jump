// The small trees of a ring, grown and not modelled: a stem that tapers and
// forks, limbs that reach for the places where the crown is, and at the end of
// each limb a hand of twigs whose leaves have their real size. Sky shows
// between the hands, the inside is dark, the rim takes the sun.
import * as T from 'three'
import {M,type Craft,type Mat,type P3} from './fences-craft'
import {twigs,type Leaves,type Twig} from './planters-leaves'
type Tools={k:Craft,l:Leaves,r:()=>number}
const {PI,sin,cos,min,max,round,sqrt,exp}=Math
export const inside=M('hedge',0x18260f,{rough:1,wear:0})
const mix=(a:P3,b:P3,t:number):P3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],far=(a:P3,b:P3)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const v=new T.Vector3(),unit=(x:number,y:number,z:number):P3=>{v.set(x,y,z).normalize();return [v.x,v.y,v.z]}
// Wood along a line. The bark runs with it; at the foot it spreads into roots.
export const limb=(k:Craft,m:Mat,p:readonly P3[],r0:number,r1:number,n=6,o:{roots?:number,dark?:number,marks?:()=>number}={})=>{
 // The bark of a birch is torn across: then the line needs more rings.
 if(o.marks)p=p.flatMap((a,i)=>i?[0,1,2,3].map(j=>mix(p[i-1],a,(j+.6+.4*o.marks!())/4.0>1?1:(j+.6+.4*o.marks!())/4)):[a])
 const q=p.map(a=>new T.Vector3(...a)),X=new T.Vector3(1,.01,.2),D=new T.Vector3(),Z=new T.Vector3(),pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],sh:number[]=[];let len=0
 const round_=max(1,round(2*PI*r0/.35))
 for(let i=0;i<q.length;i++){
  const t=i/(q.length-1);D.subVectors(q[min(i+1,q.length-1)],q[max(0,i-1)]).normalize();X.addScaledVector(D,-X.dot(D)).normalize();Z.crossVectors(D,X);if(i)len+=q[i].distanceTo(q[i-1])
  const band=o.marks?o.marks()<.42?.30:1:1,r=(r0+(r1-r0)*t)*(1+(o.roots??0)*exp(-len*9))
  for(let j=0;j<=n;j++){const a=2*PI*j/n,c=cos(a),s=sin(a),e=n>5?r*(1+(.05+.16*(o.roots??0)*exp(-len*9))*sin(a*3+i*1.3)):r;pos.push(q[i].x+(X.x*c+Z.x*s)*e,q[i].y+(X.y*c+Z.y*s)*e,q[i].z+(X.z*c+Z.z*s)*e);nor.push(X.x*c+Z.x*s,X.y*c+Z.y*s,X.z*c+Z.z*s);uv.push(j/n*round_*.5,len/.6);sh.push((1-(o.dark??0)*t)*band)}
  if(i)for(let j=0;j<n;j++){const a=(i-1)*(n+1)+j,b=a+n+1;idx.push(a,a+1,b,a+1,b+1,b)}
 }
 k.raw(m,pos,nor,idx,uv,sh)
}

// How a kind grows. `up` lifts its twigs to the light, `hang` lets them fall.
type Habit={a:Twig,b:Twig,size:number,dense:number,up:number,hang:number,loose:number,bark:Mat,tint:P3,ry?:number}
const pale=M('plaster',0xb9b4a8,{wear:.95,rough:.9})
const habits={
 olive:{a:'oliveT',b:'oliveS',size:.92,dense:1.10,up:.38,hang:.04,loose:.75,bark:M('bark',0x8d8577,{wear:.1}),tint:[1,1,1]},
 willow:{a:'oliveS',b:'oliveT',size:1.15,dense:1.10,up:-.35,hang:.35,loose:.5,bark:M('bark',0x7a6a55,{wear:.1}),tint:[1.05,1.22,.72]},
 lime:{a:'limeT',b:'limeS',size:.86,dense:1.35,up:.22,hang:.08,loose:.75,bark:M('bark',0x75685a,{wear:.1}),tint:[1,1,1]},
 birch:{a:'birchT',b:'birchS',size:.88,dense:1.25,up:.10,hang:.16,loose:.7,bark:pale,tint:[1,1,1]},
 privet:{a:'boxT',b:'boxS',size:1,dense:1.5,up:.35,hang:.02,loose:.6,bark:M('bark',0x6d5f4c,{wear:.1}),tint:[1,1,1]},
 thorn:{a:'roseT',b:'roseT',size:1.1,dense:1.5,up:.25,hang:.05,loose:.85,bark:M('bark',0x5f5448,{wear:.1}),tint:[1.02,1.06,.9]},
 bay:{a:'bayT',b:'bayT',size:.9,dense:1.2,up:.3,hang:.03,loose:.7,bark:M('bark',0x6d5f4c,{wear:.1}),tint:[1,1,1]}
} satisfies Record<string,Habit>
export type Kind=keyof typeof habits
// A dye says which green; how bright it is the leaf itself knows.
export const hue=(c?:T.Color):P3=>{if(!c)return [1,1,1];const l=.25*c.r+.62*c.g+.13*c.b;return [.35+.65*c.r/l,.35+.65*c.g/l,.35+.65*c.b/l]}

// One twig of a crown about `c` with the half axes `R`: shade, colour and the
// way it faces follow from where it stands.
const spray=({l,r}:Tools,name:Twig,p:P3,d:P3,s:number,c:P3,R:P3,t:P3,o:{sag?:number,ao?:number,wide?:number,roll?:number,warm?:number}={})=>{
 const e:P3=[(p[0]-c[0])/R[0],(p[1]-c[1])/R[1],(p[2]-c[2])/R[2]],rim=min(1.1,Math.hypot(...e)),n=unit(e[0]/R[0],e[1]/R[1],e[2]/R[2])
 const ao=min(1,max(.16,.20+1.05*(rim-.34))*(.74+.26*min(1,max(0,e[1]*.8+.6))))*(o.ao??1)
 // Young growth is yellower, what lies deep is older and cooler. No two alike.
 const young=max(0,rim-.62)*(.4+r())*(o.warm??1),k=.84+.34*r()
 l.twig(name,p[0],p[1],p[2],d,s,o.roll??r()*PI,{sag:o.sag,wide:o.wide,ao,sway:.35,n:[n[0]*.85,n[1]*.85+.28,n[2]*.85],tint:new T.Color(t[0]*k*(.94+.34*young),t[1]*k*(1+.12*young),t[2]*k*(1.04-.35*young))})
}
// A free crown on one to three stems. `h` is the height of its middle.
export const grow=(g:Tools,at:P3,h:number,R:number,o:{kind:Kind,stems?:number,flat?:number,tint?:T.Color,bark?:Mat,size?:number}={kind:'olive'})=>{
 const {k,l,r}=g,H:Habit=habits[o.kind],n=o.stems??1,ry=R*max(.70,(o.flat??.8)*.92),bark=o.bark??H.bark,low=l.low,w=(.030+.017*h)/sqrt(n)*(n>1?1.15:1),c:P3=[at[0],at[1]+h,at[2]],tint=hue(o.tint).map((v,i)=>v*H.tint[i]*(.93+.14*r())) as P3
 const nodes:P3[]=[],fork=max(h*.34,h-ry*.82),turn=r()*6.3
 for(let i=0;i<n;i++){
  const a=turn+i*2*PI/n+.5*r(),e=n>1?R*.30:R*.06,bow=(r()-.5)*.10*h,P=(q:number,y:number,s=0):P3=>[at[0]+q*cos(a)+s*sin(a),at[1]+y,at[2]+q*sin(a)-s*cos(a)]
  const line:P3[]=[P(.05*(n-1),0),P(.05*(n-1)+e*.18,fork*.38,bow*.7),P(e*.5,fork*.80,bow),P(e*.85,(fork+h)/2+.1*ry,bow*.4),P(e,h+ry*.52)]
  limb(k,bark,line,w,w*.22,low?5:8,{roots:n>1?.35:.6,dark:.35,marks:o.kind==='birch'&&!low?r:undefined});nodes.push(line[4],line[3])
  for(let j=0,m=low?3:max(3,round(7/n));j<m;j++){
   const t=(j+.4*r())/m,b=a+j*2.4+.5*r(),from=mix(line[2],line[4],t*.62),q=R*(.46+.14*r()),to:P3=[at[0]+q*cos(b)+(n>1?e*.5*cos(a):0),at[1]+h+ry*(-.34+.72*t+.14*r()),at[2]+q*sin(b)+(n>1?e*.5*sin(a):0)]
   limb(k,bark,[from,[from[0]*.45+to[0]*.55,from[1]*.62+to[1]*.38,from[2]*.45+to[2]*.55],to],w*(.50-.15*t),w*.15,low?3:5,{dark:.45});nodes.push(to)
  }
 }
 const s0=H.size*(o.size??1)*min(1.05,.62+.36*R),N=round((low?14:38)*H.dense*(R/1.1)**1.5*(ry/R/.75)**.6),hand=low?4:6,phase=r()
 for(let i=0;i<N;i++){
  // Hands of twigs, some reach out and some stay back: that is the outline.
  const y=1-1.58*(i+.5)/N,q=sqrt(max(0,1-y*y)),a=i*2.39996+turn+.5*(r()-.5),out=(i%4===3?.42:.68)+.26*((i*.618034+phase)%1),d:P3=[q*cos(a),y,q*sin(a)],tip:P3=[c[0]+d[0]*R*out,c[1]+d[1]*ry*out,c[2]+d[2]*R*out]
  let from=nodes[0];for(const p of nodes)if(far(p,tip)<far(from,tip))from=p
  if(!low)limb(k,bark,[from,[(from[0]+tip[0])/2,(from[1]+tip[1])/2-.05*R,(from[2]+tip[2])/2],tip],w*.11,.003,3,{dark:.5})
  for(let j=0;j<hand;j++){
   const back=j>=hand-2,p=back?mix(from,tip,.35+.4*r()):mix(from,tip,.74+.26*r()),z=back?1.25:H.loose,e=unit(d[0]+(r()-.5)*2*z,d[1]*.8+H.up+(r()-.5)*1.6*z,d[2]+(r()-.5)*2*z)
   spray(g,r()<.68?H.a:H.b,p,e,s0*(.76+.42*r()),c,[R,ry,R],tint,{sag:H.hang*(.4+r())})
  }
 }
 return {c,R:[R,ry,R] as P3}
}
// A shrub as the nursery sells it, in leaf from the rim of its pot to the top: many short twigs at
// two depths over a dark inside, fuller on one side, a few long shoots that nobody has cut. `h` is
// its height, `R` its half width; `slim` says how much narrower it is above than in the middle.
export const shrub=(g:Tools,at:P3,h:number,R:number,o:{kind?:Kind,tint?:T.Color,size?:number,slim?:number,cut?:number,stems?:number,bare?:number,full?:number}={})=>{
 const {k,l,r}=g,H:Habit=habits[o.kind??'bay'],low=l.low,bare=o.bare??.03,slim=o.slim??.45,cut=o.cut??0,tint=hue(o.tint).map((v,i)=>v*H.tint[i]*(.94+.12*r())) as P3,s=H.size*(o.size??.5),L=twigs[H.a]*s,turn=r()*6.3,m=o.stems??3
 // The inside is of the same green, only in shade.
 const within=M('hedge',new T.Color(.052*tint[0],.082*tint[1],.018*tint[2]).getHex(),{rough:1,wear:0})
 // How wide it is at a height from 0 to 1.
 const y0=h*bare,ry=(h-y0)/2,mid=at[1]+y0+ry,wide=(t:number)=>sin(PI*min(1,.17+.80*t**(1-.35*slim)))**.62*(1-.34*slim*max(0,t-.35)),lumps=(a:number,t:number)=>1-(1-cut)*(.13+.10*sin(a*2+turn)+.08*sin(a*3-t*7+turn*2)+.06*sin(a*5+t*11))
 for(let i=0;i<m;i++){const a=turn+i*2*PI/m,q=R*(m>1?.28:.05);limb(k,H.bark,[[at[0]+q*.25*cos(a),at[1]-.03,at[2]+q*.25*sin(a)],[at[0]+q*.7*cos(a),at[1]+h*.35,at[2]+q*.7*sin(a)],[at[0]+q*cos(a+.4),at[1]+h*.74,at[2]+q*sin(a+.4)]],.006+.011*h,.004,low?4:6,{dark:.5})}
 k.turn(within,[0,.12,.32,.55,.78,1].map(t=>[R*.60*wide(t)*(t===1?0:1),y0+.03+(h-y0)*.86*t] as [number,number]),...at,{n:low?7:9})
 const S=2*PI*R*(h-y0)*.86,n=round((low?1.6:3.1)*(o.full??1)*S/(L*L*.42))
 for(let i=0;i<n;i++){
  // Evenly over its height, more where it is wide. Every third stays back and shows between the others.
  const t=min(.99,(i+.5)/n*1.02),a=i*2.39996+turn+.5*r(),back=i%3===1,stray=!back&&i%17===4,w=R*wide(t)*lumps(a,t),rim=max(.02,w-L*(back?.95:.62)*(cut?1.05:1)),x=at[0]+rim*cos(a),z=at[2]+rim*sin(a),y=at[1]+y0+(h-y0)*t*.93-L*(.30+.3*t)
  const up=H.up+.35+.85*t*t+(r()-.5)*.7,side=(r()-.5)*1.5,o=.50+.6*r()**2-.35*t,d=unit(cos(a)*o-sin(a)*side,up,sin(a)*o+cos(a)*side),young=(back?0:r())*(.25+.75*t),q=(.80+.32*r())*(back?.82:1.05),out=max(0,.4+.6*t)
  l.twig(!stray&&r()<.72?H.a:H.b,x,max(at[1]-.01,y),z,d,s*(stray?1.35:1)*(.80+.36*r()),(r()-.5)*1.5,{out:unit(cos(a),.35+.6*t,sin(a)),sag:H.hang*(.4+r()),ao:min(1,(back?.42:.76)+.26*out*(.6+.4*r())),sway:.30*t+.05,n:unit(cos(a)*(1-.35*t),.30+.75*t,sin(a)*(1-.35*t)),tint:new T.Color(tint[0]*q*(1+.40*young),tint[1]*q*(1+.16*young),tint[2]*q*(1-.28*young))})
 }
}
// A head that is cut once a year: round, with a dark heart, and new shoots that
// have not been told yet.
export const head=(g:Tools,c:P3,R:number,f:number,kind:'bay'|'rose'|'lime'|'birch'|'olive',o:{tint?:T.Color,core?:boolean,size?:number}={})=>{
 const {k,l,r}=g,name=({bay:'bayT',rose:'roseT',lime:'limeT',birch:'birchT',olive:'oliveT'} as const)[kind],low=l.low,s=(o.size??1)*min(.92,max(.40,R*1.15/twigs[name]*.62)),L=twigs[name]*s,tint=hue(o.tint).map(v=>v*(.93+.14*r())) as P3
 if(o.core!==false)k.ball(inside,...c,[R*.48,R*.48*f,R*.48],8)
 const n=min(low?80:230,round((low?.8:2.1)*4*PI*R*R*(.4+.6*f)/(L*L*.34)))
 const turn=c[0]*7+c[2]*3
 for(let i=0;i<n;i++){
  const y=1-1.86*(i+.5)/n,q=sqrt(max(0,1-y*y)),a=i*2.39996+.5*r(),stray=i%9===5,z=.84+.12*sin(a*3+y*5)+.07*sin(a*2-y*7+turn)+.08*r()+(stray?.12+.10*((i*.618)%1):0),d:P3=[q*cos(a),y,q*sin(a)],m=max(.12,R*z-L*.86)
  spray(g,name,[c[0]+d[0]*m,c[1]+d[1]*m*f,c[2]+d[2]*m],unit(d[0]+(r()-.5)*1.1,d[1]*f+.18+(r()-.5)*1.0,d[2]+(r()-.5)*1.1),s*(.82+.34*r()),c,[R*.80,R*.80*f,R*.80],tint,{sag:.02,ao:.62+.38*r()})
 }
}
// Norway spruce: boughs in storeys, long and tired below, short and rising above,
// each with its side twigs and a fringe that hangs from it. No storey is whole.
// `snow` is the white one of the Christmas trade: flock sprayed on every twig, and the dark between them.
const flock:P3=[21,11.6,42],frosted=M('plaster',0xaeb8b8,{wear:0})
// Firs that stand in the open at a show: dusty olive, not the blue green of a wreath. From six photographs of
// Hickstead in which one stands beside a fence: 57,70,21 in the middle and 96,106,51 where the sun is on it.
const outdoors:P3=[1.35,1.32,.65]
// `flocked` is the same tree from two steps nearer: the green shows in it, and only what looks outwards has caught the white.
// A row of three numbers is taken as it is, so a fir can also be dark. `wide` spreads the boughs and leaves their number.
export const spruce=(g:Tools,x:number,y:number,z:number,h:number,tint?:T.Color|P3|'snow'|'flocked',full=1,wide_=1)=>{
 const {k,l,r}=g,low=l.low,bark=M('bark',0x4c3d33,{wear:.05}),t0=(tint==='snow'?flock:tint==='flocked'?[.46,.60,.76]:Array.isArray(tint)?tint:tint?hue(tint as T.Color):outdoors).map(v=>v*(.90+.2*r())) as P3,lean=(r()-.5)*.05*h
 limb(k,bark,[[x,y,z],[x+lean*.4,y+h*.45,z],[x+lean,y+h*.97,z]],.018+.013*h,.005,low?5:7,{roots:.5,dark:.3});k.turn(tint==='snow'?frosted:inside,[[h*.03,h*.09],[h*.060,h*.20],[h*.030,h*.50],[h*.010,h*.74],[0,h*.86]],x+lean*.5,y,z,{n:7})
 // A tall one is looked at from further off and has fewer shoots on every bough.
 const near=h<1.9||full>1,n=round((low?25:h<1.9?150:near?125:48)*h**.62*full),lop=r()*6.3
 for(let j=0;j<n;j++){
  // One bough after the other, turning round the stem: they gather in storeys, but loosely.
  const u=(j+.6)/n,t=.78*u+.22*sqrt(u),q=round(4+h*4.4),T_=min(.95,max(.035,.45*t+.55*(Math.floor(t*q)+.5)/q+(r()-.5)*.9/q)),a=j*2.39996+(r()-.5)*.7,Y=h*(.03+.93*T_)
  const L=(h*(h<1.7?.30:.255)*(1-T_)**.74+.05+.024*h)*(.55+.45*full)*wide_*(.72+.40*r())*(1+.10*cos(a-lop)),rise=-.42+1.15*T_**1.3+(r()-.5)*.30,D:P3=[cos(a)*cos(rise),sin(rise),sin(a)*cos(rise)],X=x+lean*T_,y0=y+Y,P=(q:number):P3=>[X+D[0]*L*q,y0+D[1]*L*q-.12*L*q*q,z+D[2]*L*q],dim=.62+.38*T_
  const one=(p:P3,d:P3,s:number,roll:number,ao:number,sag:number,name:Twig='firT',wide=.84)=>{const k_=.74+.44*r(),young=ao>.8?r()*.5:0,white=tint==='flocked'?max(0,min(1,(ao-.52)*2.1))*(.25+.75*r()**.7)*.66:0;l.twig(name,...p,d,s,roll,{sag,ao:ao*dim,sway:.12,wide,n:[cos(a)*.70,.50,sin(a)*.70],tint:new T.Color(t0[0]*k_*(1+.4*young)+flock[0]*(tint==='flocked'?.70:1)*white,t0[1]*k_*(1+.3*young)+flock[1]*white*(tint==='flocked'?.72:.93),t0[2]*k_*(1-.1*young)+flock[2]*white)})},side=(e:number,y=-.12):P3=>unit(D[0]*cos(e)-D[2]*sin(e),D[1]+y,D[2]*cos(e)+D[0]*sin(e))
  if(low){one(P(.05),D,L*1.05/.62,(r()-.5)*.8,.95,.12,'firT',.70);one(P(.15),D,L*.95/.62,PI/2+(r()-.5)*.8,.70,0,'firT',.70);continue}
  // Short shoots stand along each bough on both sides, longest at a third of it, and every one is a narrow brush of
  // needles. Broad cards would close to leaves of a maple a few metres away.
  if(L>.36)limb(k,bark,[[X,y0,z],P(.7)],.004+.010*L,.003,3,{dark:.5})
  one(P(.02),D,L*1.02/.62,(r()-.5)*.9,.95,.13,'firT',.36);one(P(.08),D,L*.92/.62,PI/2+(r()-.5)*.8,.62,.2,'firT',.32)
  // Every bough ends in a finger that turns up to the light.
  if(near)one(P(.80+.12*r()),unit(D[0]*.55,.55+.5*r(),D[2]*.55),(.05+.09*r())*h**.5/.40,(r()-.5)*2,1,0,'firS',.34)
  const m=L>.55&&near?4:L>.24?3:2
  for(let i=0;i<m;i++)for(const s of [-1,1]){const t=.10+.68*(i+.15+.7*r())/m,long=L*(.52-.40*t)*(.8+.4*r())+.035;one(P(t),side(s*(.62+.30*r()),-.05-.22*r()),long/.40,(r()-.5)*1.5,.70+.28*t,.08,'firS',.50);if(L>.42&&near)one(P(t+.04),side(s*(.35+.25*r()),-.42),long*.72/.40,PI/2+(r()-.5)*1.1,.60,0,'firS',.46)}
 }
 // The shoot of this year stands up bare above the last ring of boughs.
 if(!low)for(let i=0;i<3;i++)l.twig('firS',x+lean,y+h*.90,z,[.06*cos(i*2.1),1,.06*sin(i*2.1)],h*.13/.40,i*1.05,{ao:1,wide:.26,sway:.2,n:[0,1,0],tint:new T.Color(...t0)})
 for(let i=0;i<4;i++)l.twig('firS',x+lean,y+h*(.90+.02*(i%2)),z,[.10*cos(i*1.6),1,.10*sin(i*1.6)],h*.075/.40,i*.8,{ao:1,wide:.6,sway:.1,n:[0,1,0],tint:new T.Color(...t0)})
}
// Mediterranean cypress: a flame, not a cone. Its plumes stand almost upright.
// One in a tub is a light green beside the old ones of a park: 48,63,26 on the photograph La Baule 0212, where ours was 18,24,7.
// `wide` under one is a young one from the nursery: thin, uneven, and one looks through it.
// `feathery` is the slender juniper in the tubs of La Baule (0212, 0019): wisps no longer than a hand, all on their way up, sky between them, the last
// ones leaning over.
export const cypress=({k,l,r}:Tools,x:number,z:number,h:number,wide=1,feathery=false)=>{
 const R=.088*h*wide,q=(b:number)=>R*sin(PI*min(1,.17+.83*b))**.6*(1-.28*b),low=l.low,n=round((low?26:78)*h*wide),turn=r()*6.3,t=.9+.2*r(),loose=wide<1?1.9:1,sunny=h<2.4?2.0:1
 limb(k,M('bark',0x7d6c5c,{wear:.1}),[[x,0,z],[x,.45,z]],h<2.4?.013+.007*h:.035+.012*h,h<2.4?.016:.05,7,{roots:h<2.4?.25:.5});if(feathery)k.rod(M('bark',0x5d4a38,{wear:.1}),[x,.30,z],[x+.05*h*cos(turn),h*.94,z+.05*h*sin(turn)],.011,.003,5);else k.turn(inside,[[R*.35,.16],[R*(h<2.4&&wide>=1?.84:.72),h*.25],[R*(h<2.4&&wide>=1?.74:.62),h*.6],[0,h*.93]],x,0,z,{n:8})
 // One in a pot stands a metre from the horse. There the sprays are as long as a finger, lie on one another like scales and close over the
 // dark inside. The large ones of a tall tree looked like paper leaves with a hole between them.
 if(feathery)for(let i=0,m_=low?70:l.fine>.55?round(330*h):round(150*h);i<m_;i++){
  const b=((i+.5)/m_)**.92,a=i*2.39996+turn+.8*r(),gap=.90+.46*sin(a*2+b*19)+.30*sin(a*3-b*31),deep=r()**1.6,bend=.07*h*max(0,b-.55)**1.4*3,m=.92*R*sin(PI*min(1,.16+.80*b))**.7*(1-.34*b)*gap*(1.06-.70*deep),s=(low?1.5:l.fine>.55?1:1.3)*(.24+.26*r())*(1-.25*b),k_=t*sunny*(.62+.36*r())*(1.05-.42*deep),out=.30+.55*r()*(1-b)
  l.twig('cypressT',x+m*cos(a)+bend*cos(turn),.12+b*(h-.24-.6*s),z+m*sin(a)+bend*sin(turn),[cos(a)*out+.5*b**3*cos(turn),1,sin(a)*out+.5*b**3*sin(turn)],s,(r()-.5)*1.8,{wide:.52,out:[cos(a),.2,sin(a)],ao:min(1,.58+.22*gap+.26*(1-deep)),sway:.10+.34*b,n:[cos(a)*.85,.35,sin(a)*.85],tint:new T.Color(k_*(1.02+.16*r()),k_*1.02,k_*.94)})
 }else if(!low&&l.fine>.55&&h<2.4&&wide>=1)for(let i=0,m_=round(330*h);i<m_;i++){
  // Every fifth one lies deeper and is larger, so that no bare dark shows between the others.
  const under=i%5===2,b=(i+.5)/m_,a=i*2.39996+turn+.5*r(),fold=1+.14*sin(a*2.3+b*11)+.09*sin(a*5-b*23),deep=under?1.25:r()**2,m=q(b)*fold*(.98-.26*deep),s=(under?.72:.40+.24*r())*(1-.22*b),y=.07+b*(h-.34*s-.05),k_=t*sunny*(.70+.40*r())*(1.04-.34*deep),out=.22+.75*r()**2-.2*b,e=a+(r()-.5)*1.1,old=r()<.05
  l.twig('cypressT',x+m*.90*cos(a),y,z+m*.90*sin(a),[cos(e)*out,1,sin(e)*out],s,(r()-.5)*1.5,{out:[cos(a),.15,sin(a)],ao:min(1,.62+.40*(fold-.75)+.24*(1-deep)),sway:.14*b+.03,n:[cos(a)*.9,.28,sin(a)*.9],tint:new T.Color(k_*(old?1.5:1+.16*r()),k_,k_*(old?.70:.92))})
 }else for(let i=0;i<n;i++){
  const b=(i+.5)/n,a=i*2.39996+turn,fold=1+loose*(.16*sin(a*2.3+b*11)+.10*sin(a*5-b*23)),m=q(b)*fold,s=(low?1.45:1)*(.80+.42*r())*(1-.25*b),y=.10+b*(h-.30*s-.06),ao=min(1,.50+.55*(fold-.75)+.2*r()),k_=t*sunny*(.84+.32*r()),e=a+(r()-.5)*.7
  l.twig('cypressT',x+m*.60*cos(a),y,z+m*.60*sin(a),[cos(e)*(.30-.18*b)*loose,1,sin(e)*(.30-.18*b)*loose],s,(r()-.5)*2.2,{ao,sway:.18*b*loose,n:[cos(a)*.9,.22,sin(a)*.9],tint:new T.Color(k_*(1+.12*r()),k_,k_*.92)})
 }
}
// Stone pine: bare limbs that carry a roof of small green clouds. `at` is where it begins, for
// one that sits on a stem already there.
export const stonePine=(g:Tools,h:number,R:number,at:P3=[0,0,0])=>{
 const {k,l,r}=g,low=l.low,m=M('bark',0x7a6150,{wear:.05}),thin=M('bark',0x4a3c33,{wear:0}),lean=.10*h*(r()-.3),fork=h*.56,o=(x:number,y:number,z:number):P3=>[at[0]+x,at[1]+y,at[2]+z],c=o(lean,h,0),nodes:P3[]=[];limb(k,m,[at,o(-lean*.35,fork*.45,.03*h),o(lean*.5,fork,.01*h),o(lean*.9,h*.86,0)],.050+.016*h,.035,low?6:9,{roots:.45,dark:.2})
 for(let i=0,n=low?5:8;i<n;i++){const a=i*2.4+r()*.4,q=R*(.38+.26*r()),f=fork+(h*.80-fork)*(i/n)*.8,p=o(lean*(.5+.4*i/n),f,0),e=o(lean+q*cos(a),h-.05*R,q*sin(a));limb(k,m,[p,mix(p,[e[0],p[1]+(e[1]-p[1])*.72,e[2]],.60),e],.040+.004*h-.002*i,.012,low?4:5,{dark:.4});nodes.push(e)}
 const N=round((low?9:21)*R**1.6)
 for(let i=0;i<N;i++){
  const q=sqrt((i+.5)/N),a=i*2.39996,p=o(lean+q*R*.92*cos(a),h+R*(.40*(1-q*q)-.10+.13*r()),q*R*.92*sin(a)),[x,y,z]=p;let from=nodes[0];for(const e of nodes)if(far(e,p)<far(from,p))from=e
  if(!low)limb(k,thin,[from,[(from[0]+x)/2,(from[1]+y)/2-.04,(from[2]+z)/2],p],.012,.004,3,{dark:.6})
  for(let j=0,n=low?5:11;j<n;j++){const b=r()*6.3,u=r(),d=unit(q*cos(a)*.75+cos(b)*u*1.15,.95-.75*u*r(),q*sin(a)*.75+sin(b)*u*1.15),f=.85+.3*r();l.twig('pineT',x+.10*R*cos(b)*u,y-.12+(r()-.5)*.06,z+.10*R*sin(b)*u,d,(low?1.25:.92)*(.75+.4*r()),r()*PI,{ao:(.45+.55*(1-u*.8))*(.8+.2*r()),sway:.15,n:[q*cos(a)*.55+cos(b)*u*.45,.75,q*sin(a)*.55+sin(b)*u*.45],tint:new T.Color(f*(1+.2*r()),f,f*.85)})}
 }
}
// A pad of a garden pine, needles standing up like the pile of a carpet.
// From below one sees the shaded green of its shoots, not a black dish.
const under=M('hedge',0x3d4a26,{rough:1,wear:0})
export const pad=({k,l,r}:Tools,x:number,y:number,z:number,rx:number,ry:number,rz:number)=>{
 k.ball(under,x,y-ry*.16,z,[rx*.56,ry*.30,rz*.56],7)
 if(!l.low)for(let i=0,m=max(5,round(15*rx*rz/.12));i<m;i++){const e=(j:number)=>{const t=sin(i*12.9898+j*78.233+x*3.1+z)*43758.5453;return t-Math.floor(t)},a=i*2.39996,q=.30+.62*sqrt((i+.5)/m),u=q*cos(a),w=q*sin(a),f=.60+.22*e(1);l.twig('padT',x+u*rx*.70,y-ry*.34,z+w*rz*.70,unit(u*1.2+(e(2)-.5)*.5,-.10+.35*q,w*1.2+(e(3)-.5)*.5),.66*(.75+.4*e(4)),e(5)*PI,{ao:.55+.2*q,sway:.06,n:[u*.7,-.2,w*.7],tint:new T.Color(f*(1.05+.2*e(6)),f,f*.72)})}
 const n=round((l.low?26:62)*rx*rz/.12);for(let i=0;i<n;i++){const q=sqrt((i+.5)/n),a=i*2.39996,u=q*cos(a),w=q*sin(a),f=.84+.32*r();l.twig('padT',x+u*rx*.86,y-ry*.30+ry*.55*(1-q*q),z+w*rz*.86,unit(u*.9+(r()-.5)*.6,1.0-.45*q,w*.9+(r()-.5)*.6),(l.low?1:.72)*(.72+.4*r()),r()*PI,{ao:(.52+.48*(1-q*q*.7))*(.75+.25*r()),sway:.08,n:[u*.6,.8,w*.6],tint:new T.Color(f*(1+.18*r()),f*(1+.06*r()),f*.8)})}
}
// A stand of bamboo: canes that lean apart under their own leaves.
export const canes=({k,l,r}:Tools,h:number,w:number,n:number,[x,y,z]:P3=[0,0,0],deep=w*.5)=>{
 for(let i=0;i<n;i++){
  const u=((i*.618)%1-.5)*w,v=((i*.755)%1-.5)*deep,q=h*(.68+.36*((i*.37)%1)),m=M('glaze',[0x7f9048,0x8d9150,0x6d8040,0xa39a5c][i%4],{rough:.42,wear:0}),a=Math.atan2(v,u)+(r()-.5)*1.4,e=q*(.08+.20*r()**2),at=(t:number):P3=>[x+u+e*t*t*cos(a),y+q*t,z+v+e*t*t*sin(a)]
  limb(k,m,[at(0),at(.35),at(.7),at(1)],.017+.004*(i%3),.005,5)
  for(let j=0,c=l.low?6:15;j<c;j++){const t=.28+.70*(j+.5)/c,b=j*2.4+i,f=.80+.36*r(),[X,Y,Z]=at(t);l.twig('bambooT',X,Y,Z,unit(cos(b),.35+.3*r(),sin(b)),(l.low?1.1:.82)*(.72+.4*r())*(1.1-.3*t),(r()-.5)*1.6,{sag:.24+.2*r(),ao:(.45+.55*t)*(.7+.3*r()),sway:.5*t,n:[cos(b)*.6+u*.5,.6,sin(b)*.6+v*.6],tint:new T.Color(f*(.95+.2*r()),f,f*.9)})}
 }
}
