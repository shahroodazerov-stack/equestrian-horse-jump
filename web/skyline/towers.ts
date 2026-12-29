// How people have built in New York since 1890. Each function raises one building
// on a site: W wide, D deep, H to its roof.
import {luck,part,Site,type Kit,type Skin} from './kit'
import {clutter,coolers,crane,crown,eight,fringe,mast,ring,stairhead,tank,type Crown} from './roofs'

const {max,min,round,floor,abs}=Math
export type Look={W:number,D:number,H:number,seed:number,wall?:number,trim?:number,glass?:number,shine?:number,crown?:Crown,lit?:number,flood?:number,low:boolean,far?:boolean,away?:number,bright?:number,steel?:number}
const night=(o:Look,use:Skin['use'],lit:number,warm:number,power=1)=>({use,lit:o.lit??lit,warm,power,seed:luck(o.seed,7),away:o.away??0})
export const stained=(h:number,k:number)=>{const f=(s:number)=>min(255,round((h>>s&255)*k));return f(16)<<16|f(8)<<8|f(0)}

// Letters of strokes, painted on brick a hundred years ago.
const strokes:Record<string,number[][]>={C:[[0,0,1,.2],[0,0,.24,1],[0,.8,1,1]],O:[[0,0,1,.2],[0,0,.24,1],[.76,0,1,1],[0,.8,1,1]],L:[[0,0,.24,1],[0,0,1,.2]],D:[[0,0,.8,.2],[0,0,.24,1],[.76,.12,1,.88],[0,.8,.8,1]],S:[[0,0,1,.2],[.76,.2,1,.5],[0,.4,1,.6],[0,.5,.24,.8],[0,.8,1,1]],T:[[.38,0,.62,1],[0,.8,1,1]],R:[[0,0,.24,1],[0,.8,.9,1],[.76,.5,1,.9],[0,.4,.9,.6],[.7,0,.96,.42]],A:[[0,0,.24,.9],[.76,0,1,.9],[.1,.8,.9,1],[.2,.35,.8,.55]],G:[[0,0,1,.2],[0,0,.24,1],[0,.8,1,1],[.76,.1,1,.5],[.5,.38,1,.55]],E:[[0,0,1,.2],[0,0,.24,1],[0,.8,1,1],[0,.4,.8,.6]],P:[[0,0,.24,1],[0,.8,.9,1],[.76,.45,1,.9],[0,.38,.9,.58]],H:[[0,0,.24,1],[.76,0,1,1],[.2,.4,.8,.6]],N:[[0,0,.24,1],[.76,0,1,1],[.22,.55,.5,.86],[.5,.16,.78,.5]]}
export function letters(s:Pick<Site,'k'|'at'>,words:string[],u0:number,y1:number,w:number,h:number,skin:number,tint:number,kind:number=part.plain,glow=0){
 words.forEach((word,j)=>{const a=h*.72,y=y1-(j+1)*h*1.32;[...word].forEach((c,i)=>{for(const [x0,v0,x1,v1] of strokes[c]??[]){const u=u0+i*a*1.32;s.k.wall([s.at(u+x0*a,y+v0*h,w),s.at(u+x1*a,y+v0*h,w),s.at(u+x1*a,y+v1*h,w),s.at(u+x0*a,y+v1*h,w)],skin,kind,tint,glow)}})})
}
// ---------------------------------------------------------------- the lofts at the water
export function loft(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,r=(n:number)=>luck(seed,n),wall=o.wall??0x7c4635,trim=o.trim??0xb7a88c,S=3.7+.5*r(1),foot=5.2,a=W/2,d=D/2
 const f=k.skin({form:0,wall,trim,storey:S,bay:2.5+.7*r(2),wide:1.35+.3*r(3),tall:2.15,sill:.75,reveal:.32,foot,aged:.75+.25*r(4),blinds:.35,...night(o,r(5)<.6?1:2,.24+.2*r(6),2.8+.5*r(7),1.05)})
 const side=k.skin({form:0,wall:stained(wall,.86),trim:stained(wall,.7),storey:S,bay:6.5+3*r(8),wide:1.1,tall:1.7,sill:1,foot:8,aged:1,...night(o,1,.2,2.8,.7)})
 // Front and back have windows in rows, the party walls have a few that somebody broke through.
 s.k.wall([s.at(-a,0,d),s.at(a,0,d),s.at(a,H,d),s.at(-a,H,d)],f);const p:[number,number][]=[[a,d],[a,-d],[-a,-d],[-a,d]];for(let i=0;i<3;i++){const [q,t]=[p[i],p[i+1]];s.k.wall([s.at(q[0],0,q[1]),s.at(t[0],0,t[1]),s.at(t[0],H,t[1]),s.at(q[0],H,q[1])],side)}
 s.solid(ring(a,d),0,H,f);if(H<44)s.k.wall([s.at(-a,H-.9,d),s.at(a,H-.9,d),s.at(a,H-.9,-d),s.at(-a,H-.9,-d)],f,part.plain,0x5a5752)
 // Ledges, a cornice of pressed metal on brackets, stone at the corners.
 s.lump(-a-.1,a+.1,d,d+.4,foot-.5,foot,f,trim);s.lump(-a,a,d,d+.25,foot+S*(floor((H-foot)/S)-1)-.3,foot+S*(floor((H-foot)/S)-1)+.05,f,trim)
 // Brick piers between the bays and a sill of stone under every row, so that the sun finds an edge.
 if(!low){const n=max(2,round(W/(2.5+.7*r(2))/2)),m=floor((H-foot)/S);for(let i=0;i<=n;i++){const u=-a+.45+i*(W-.9)/n;s.lump(u-.42,u+.42,d-.1,d+.34,foot,H-1.8,f,stained(wall,1.05))}for(let j=1;j<m;j++)s.lump(-a+.1,a-.1,d-.1,d+.2,foot+S*j+.35,foot+S*j+.6,f,stained(trim,.92))
  for(let i=0;i<=n;i++){const u=-a+.45+i*(W-.9)/n;s.lump(u-.5,u+.5,d-.1,d+.5,0,foot-.4,f,stained(trim,.8))}}
 const c=1+.7*r(9);s.lump(-a-.3,a+.3,d,d+c,H-.7,H+.15,f,trim);s.lump(-a-.15,a+.15,d,d+c*.55,H-1.7,H-.7,f,stained(trim,.8));if(!low)for(let i=0,n=round(W/2.6);i<=n;i++)s.lump(-a+i*(W-.6)/n,-a+i*(W-.6)/n+.6,d,d+c*.8,H-1.9,H-.7,f,stained(trim,.9))
 if(r(10)<.4)s.lump(-W*.18,W*.18,d-.4,d+.2,H,H+2.1,f,trim)
 // Iron stairs from floor to floor.
 if(r(11)<.72){const n=floor((H-foot-1)/S),u=(r(12)-.5)*W*.45;for(let j=0;j<n;j++){const y=foot+S*j+.35;s.lump(u-2.4,u+2.4,d,d+1.25,y-.16,y+.05,f,0x1b1d1e);s.strut([u-2.4,y+.95,d+1.25],[u+2.4,y+.95,d+1.25],.07,f,0x1b1d1e);if(j<n-1&&!low){const e=j%2?1:-1;s.strut([u-e*1.7,y,d+.8],[u+e*1.7,y+S,d+.8],.22,f,0x202224)}}}
 const T=.65+.55*r(13);if(H>26||r(14)<.5)tank(s,(r(15)-.5)*W*.55,(r(16)-.5)*D*.4,H+(r(17)<.4?3.2:0),T+.25,f,low)
 stairhead(s,(r(18)<.5?-1:1)*W*.3,-D*.1,H-.5,f,stained(wall,.9),r(19)<.6);if(!low)clutter(s,W,D,H-.6,f,seed,3+floor(4*r(20)));for(let i=0;i<2+2*r(21);i++){const u=-a+1.2+(W-2.4)*r(22+i);s.lump(u-.5,u+.5,-d+.4,-d+1.6,H,H+2.4+r(30+i),f,stained(wall,.8))}
 if(o.crown==='house'&&!low)letters(new Turned(s,-Math.PI/2,-a-.08,0),[['COLD','STORAGE'],['ROPES'],['STORES']][seed%3],-D*.34,H-2.5,0,min(3.4,D*.68/7/.95),side,stained(0xcfc4a6,.72))
}
// The same site looked at from another side.
class Turned{
 readonly k:Kit;constructor(readonly s:Site,readonly a:number,readonly u:number,readonly w:number){this.k=s.k}
 at(u:number,y:number,w:number){const c=Math.cos(this.a),q=Math.sin(this.a);return this.s.at(this.u+u*c+w*q,y,this.w-u*q+w*c)}
}
// ---------------------------------------------------------------- the twenties and thirties
// Shoulders at the heights the law of 1916 asked for, then a tower, then a crown that nobody asked for.
export function stepped(whole:Site,o:Look){
 const {W,D,H,low,seed}=o,k=whole.k,r=(n:number)=>luck(seed,n),wall=o.wall??0xc6b594,trim=o.trim??0x8b7c66,S=3.55+.3*r(1),bay=1.75+.5*r(2),fl=o.flood??.5
 const top=o.crown==='pyramid'?.80:o.crown==='spire'?.76:o.crown==='lantern'?.83:.9,body:Skin={form:1,wall,trim,storey:S,bay,wide:bay*.48,tall:1.95,sill:.8,reveal:.42,foot:9,aged:.55+.4*r(3),blinds:.4,...night(o,r(4)<.75?0:1,.13+.14*r(5),3.2+.7*r(6),1)}
 const low_=k.skin(body),steps=[[1,.22+.20*r(7)],[.88-.08*r(41),.44+.12*r(8)],[.74-.08*r(42),.60+.12*r(9)],[.50+.09*r(43),1]],Y=H*top,lean=r(44)<.5?-1:1
 let y=0;for(let i=0;i<4;i++){
  // The tower does not stand in the middle of its block, one shoulder is wider than the other.
  const [f,t]=steps[i],[x,,z]=whole.at(lean*(1-f)*W*.20,0,-(1-f)*D*.12),s=i?new Site(k,x,z,whole.yaw):whole,a=W/2*f*(i===3?1:1-.03*r(10+i)),d=D/2*f,y1=i===3?Y:round(Y*t/S)*S,q=i===0?low_:k.skin({...body,foot:0,over:i?y:0,flood:i===3?[Y-26,30,fl,3.0]:[y,14,fl*.5*(r(20+i)<.7?1:0),2.9],lit:(o.lit??.18)*(i===3?1.25:1)}),dy=i?-6:0
  s.box(-a,a,-d,d,y+dy,y1,q)
  // The middle of each side stands forward and goes a floor or two higher.
  const m=a*(.44+.1*r(30+i)),e=1.1+.5*i/3,up=y1+S*(i===3?.8:1.2);s.tube([[-m,d+e],[m,d+e],[m,d-1.5],[-m,d-1.5]],[[-m,d+e],[m,d+e],[m,d-1.5],[-m,d-1.5]],y+dy,up,q);s.tube([[-a-e,m*D/W],[-a+1.5,m*D/W],[-a+1.5,-m*D/W],[-a-e,-m*D/W]],[[-a-e,m*D/W],[-a+1.5,m*D/W],[-a+1.5,-m*D/W],[-a-e,-m*D/W]],y+dy,up,q)
  // Piers end in finials above the parapet, the corners are cut back.
  if(!o.far){const n=low?2:max(2,round(a*2/6.5));for(let j=0;j<=n;j++){const u=-a+.7+j*(2*a-1.4)/n;s.lump(u-.55,u+.55,d-.2,d+.5,y1-S*2.4,y1+1.5+.8*((j+i)%2),q,stained(wall,1.06));if(j&&j<n)s.lump(-a-.5,-a+.2,u*D/W-.55,u*D/W+.55,y1-S*2.4,y1+1.5+.8*((j+i)%2),q,stained(wall,1.06))}
   // Slim piers between, two bays apart, from the ledge below to the parapet.
   if(!low&&i)for(let j=1,c=round(a*2/(bay*2));j<c;j++){const u=-a+j*2*a/c;if(abs(u)<m)continue;s.lump(u-.32,u+.32,d-.1,d+.42,y-2,y1-.4,q,stained(wall,1.03));s.lump(-a-.42,-a+.1,u*D/W-.32,u*D/W+.32,y-2,y1-.4,q,stained(wall,1.03))}
   if(!low)for(let j=0,c=round(m*2/(bay*2));j<=c;j++){const u=-m+j*2*m/c;s.lump(u-.36,u+.36,d+e-.1,d+e+.5,i?y:9,up+.9+.6*(j%2),q,stained(wall,1.07));s.lump(-a-e-.5,-a-e+.1,u*D/W-.36,u*D/W+.36,i?y:9,up+.9+.6*(j%2),q,stained(wall,1.07))}
   s.lump(-a-.35,a+.35,d,d+.6,y1-.5,y1+.3,q,trim);s.lump(-a-.6,-a,-d,d,y1-.5,y1+.3,q,trim)}
  // Water, lifts and gardens on the shoulders.
  if(!low&&!o.far&&i<3&&r(40+i)<.75){const u=(r(44+i)<.5?-1:1)*a*.93;if(r(48+i)<.5)tank(s,u*.94,d*.9,y1,.8,q,true);else s.lump(u*.96-1.6,u*.96+1.6,d*.86-1.4,d*.86+1.4,y1,y1+2.6,q,0x8f8b80)}
  if(i&&i<3&&!o.far&&r(60+i)<.8){const v=lean*a*(.62+.2*r(62+i));s.lump(v-1.8,v+1.8,d*.72,d*.96,y1,y1+2.6+1.6*r(64+i),q,stained(wall,.82));s.lump(-v*.9-1,-v*.9+1.4,d*.8,d*.97,y1,y1+1.7,q,0x74787a)}
  if(i===3){crown(s,o.crown??'house',a,d,y1,k.skin({...body,form:4,foot:0,flood:[y1-2,a*3.4,fl*1.6,3.1]}),fl,stained(wall,1.04),low);for(const e of [-1,1])s.lamp(e*a,y1+2,d,0xff2a14,2.2,1)}
  y=y1
 }
 whole.lump(-W/2-.5,W/2+.5,D/2,D/2+.7,8.2,9,low_,trim)
 // The two halves of the base are not equally high.
 if(!o.far)whole.box(-lean*W/2-(lean>0?0:W*.34),-lean*W/2+(lean>0?W*.34:0),-D*.45,D*.45,Y*steps[0][1]-4,Y*steps[0][1]+S*(2+floor(4*r(45))),low_)
}
// ---------------------------------------------------------------- white brick flats
export function flats(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,r=(n:number)=>luck(seed,n),wall=o.wall??0xc9c4b6,S=2.85,a=W/2,d=D/2,n=floor((H-5)/S)
 const f=k.skin({form:r(1)<.5?0:2,wall,trim:o.trim??0x8f8b82,storey:S,bay:3.4,wide:2.1,tall:1.5,sill:.85,reveal:.16,foot:5,aged:.8,blinds:.45,...night(o,1,.30+.12*r(2),2.9+.3*r(3),.9)})
 s.box(-a,a,-d,d,0,5+n*S+1.1,f);const top=5+n*S+1.1
 // Balconies hang in stacks, each with the things of its owner.
 const c=max(1,round(W/13));for(let i=0;i<c;i++){const u=-a+(i+.5)*W/c;for(let j=1;j<n;j+=1){const y=5+j*S;if(low&&j%2)continue;s.lump(u-2.7,u+2.7,d,d+1.7,y-.2,y+(low?1:.02),f,stained(wall,1.05));if(!low){s.lump(u-2.7,u+2.7,d+1.6,d+1.7,y+.12,y+1.1,f,luck(seed,i)<.5?0x5f6c70:0xaaa79c);if(luck(seed,i,j)<.16)s.lamp(u-1.5,y+1.6,d+.3,0xffc27a,.5,0,.7)}}}
 for(let j=2;j<n;j+=low?4:2)s.lump(-a-1.6,-a,-2.4,2.4,5+j*S-.2,5+j*S+.9,f,stained(wall,1.02))
 s.lump(-a*.5,a*.45,-d*.6,d*.55,top,top+3.4,f,stained(wall,.92));s.lump(-a*.2,a*.3,-d*.4,d*.3,top+3.4,top+7.6,f,wall);tank(s,a*.62,-d*.1,top,.95,f,low);if(!low)clutter(s,W,D,top,f,seed,5);s.lump(-W*.16,W*.16,d,d+3,3.6,4.2,f,0x4c4f50);fringe(s,W,D,top,f,seed,low)
}
// ---------------------------------------------------------------- slabs of the seventies
export function slab(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,r=(n:number)=>luck(seed,n),a=W/2,d=D/2,S=3.85,steel=o.wall??0x2a2521
 const f=k.skin({form:r(1)<.7?3:2,wall:steel,trim:o.trim??0x3a332d,glass:o.glass??0x2c2620,shine:.10+.06*r(2),storey:S,bay:1.5,wide:1.24,tall:2.5,sill:.7,reveal:.22,foot:11,plant:18+floor(7*r(3)),blinds:.3,aged:.25,...night(o,0,.22+.1*r(4),3.7+.7*r(5),1.05)})
 const deep=k.skin({form:4,wall:0x15171a,storey:11,bay:9,wide:8,tall:9,foot:11,use:0,lit:1,warm:3.6,power:1})
 s.box(-a,a,-d,d,10.5,H,f);s.box(-a+3.5,a-3.5,-d+3.5,d-3.5,0,10.6,deep);for(let i=0,n=round(W/9);i<=n;i++)s.lump(-a+i*(W-1.4)/n,-a+i*(W-1.4)/n+1.4,d-1.5,d,0,10.5,f,steel)
 // Steel at the corners and a deep belt round the plant.
 for(const e of [-1,1])s.lump(e*a-.5,e*a+.5,d-.4,d+.5,10.5,H,f,stained(steel,1.15));s.lump(-a-.45,-a+.2,-d-.4,-d+.6,10.5,H,f,stained(steel,1.15))
 const p=k.skin({form:5,wall:0x3a3836,storey:4,bay:3,wide:2,tall:2});s.box(-a*.8,a*.8,-d*.74,d*.74,H,H+7.5,p);coolers(s,-a*.2,0,H+7.5,low?2:4,p);s.strut([a*.55,H,d*.5],[a*.55,H+6,d*.5],.3,p,0x8f9294);s.strut([a*.55,H+6,d*.5],[a*.9,H+4.4,d+2],.25,p,0x8f9294)
 fringe(s,W*1.25,D*1.2,H,p,seed,low,'glass');if(r(6)<.7)mast(s,a*.3,-d*.2,H+7,18+20*r(7),1.1,p);for(const e of [-1,1])s.lamp(e*a*.98,H+1.2,d,0xff2a14,2.6,1)
}
// ---------------------------------------------------------------- granite of the eighties
export function granite(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,r=(n:number)=>luck(seed,n),a=W/2,d=D/2,S=3.9,wall=o.wall??0xa98f86,cut=a*1.5
 const body:Skin={form:0,wall,trim:stained(wall,.78),glass:0x26323a,shine:.12,storey:S,bay:2.9,wide:1.75,tall:1.85,sill:1,reveal:.18,foot:12,plant:24,blinds:.25,aged:.2,...night(o,0,.2+.1*r(1),3.9,1)},f=k.skin(body),g=k.skin({form:3,wall:0x59686f,trim:0x6b767a,glass:0x3c5560,shine:.22,storey:S,bay:1.5,wide:1.38,tall:2.7,sill:.6,reveal:.05,foot:12,...night(o,0,.42,4.4,1.05)})
 const Y=H-cut*.62,c=eight(a,d,3.2);s.tube(c,c,0,Y,f);s.solid(ring(a,d),0,Y,f)
 // The top is cut like a gem: the ridge runs across, glass on the slope.
 const P=(u:number,y:number,w:number)=>s.at(u,y,w);k.wall([P(-a,Y,d),P(a,Y,d),P(a*.86,H,-d*.1),P(-a*.86,H,-d*.1)],g,part.face,0xffffff,0,0,W);k.wall([P(-a,Y,-d),P(-a,Y,d),P(-a*.86,H,-d*.1)],f);k.wall([P(a,Y,d),P(a,Y,-d),P(a*.86,H,-d*.1)],f);s.solid([[-a,d*.4],[a,d*.4],[a,-d],[-a,-d]],Y,H-3,f)
 // A slot of glass up the middle.
 s.box(-W*.09,W*.09,d-.5,d+.7,12,Y+2,g);s.box(-a-.7,-a+.5,-D*.09,D*.09,12,Y+2,g);s.lump(-a-.4,a+.4,d-.2,d+.5,11.2,12,f,stained(wall,.8));for(let i=0;i<5;i++)s.lump(-a+2+i*(W-5)/4,-a+3.4+i*(W-5)/4,d-.2,d+.4,0,11.2,f,wall);s.lamp(0,H+1,-d*.1,0xff2a14,3,1);if(!low)mast(s,a*.4,-d*.3,H-4,20,.6,f)
}
// ---------------------------------------------------------------- glass of today
export function glazed(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,r=(n:number)=>luck(seed,n),a=W/2,d=D/2,S=3.9,flat=r(1)<.45,f=k.skin({form:3,wall:o.wall??0x5d7079,trim:o.trim??0x71858d,glass:o.glass??0x3a5563,shine:.2+.12*r(2),storey:flat?3.3:S,bay:1.5,wide:1.42,tall:flat?2.7:2.9,sill:.5,reveal:.04,foot:8,plant:28,blinds:.3,aged:.05,...night(o,flat?1:0,flat?.36:.26,flat?3.1:4.3,1.05)})
 const c=o.crown==='temple'?6:2.4,p=eight(a,d,c);s.tube(p,p,0,H,f);s.solid(ring(a,d),0,H,f)
 // A screen of glass hides the plant and glows at night.
 const e=eight(a-.3,d-.3,c);s.tube(e,e,H,H+6.5,f,part.pane,0x7f979f,o.flood??0);for(const v of [.33,.66])if(!low)s.tube(eight(a+.12,d+.12,c),eight(a+.12,d+.12,c),H*v-4.2,H*v,k.skin({form:5,wall:0x3f474a,storey:4,bay:3,wide:2,tall:2}))
 fringe(s,W*.9,D,H+6.3,f,seed,low,'glass')
 // Loggias cut into one corner.
 if(flat)for(let y=12;y<H-6;y+=low?13.2:6.6)s.lump(-a-.2,-a+4,d-3,d+.25,y,y+2.2,f,0x23292c);s.lamp(a*.9,H+7,d*.8,0xff2a14,2.8,1)
}
// One tower whose skin is folded: eight sides that turn a little from storey block to storey block.
export function folded(s:Site,o:Look){
 const {W,D,H,low}=o,k=s.k,a=W/2,d=D/2,f=k.skin({form:3,wall:0x7d8f95,trim:0x8fa1a6,glass:o.glass??0x46626f,shine:.34,storey:4,bay:1.5,wide:1.44,tall:3.1,sill:.45,reveal:.03,foot:9,blinds:.2,aged:0,...night(o,0,.25,4.1,1.05)}),n=7
 const plan=(i:number)=>{const t=i/n,q=1-.16*t*t,c=(i%2?.30:.06)*a,e=(i%2?.06:.30)*a;return [[-a*q+c,d*q],[a*q-e,d*q],[a*q,d*q-e],[a*q,-d*q+c],[a*q-c,-d*q],[-a*q+e,-d*q],[-a*q,-d*q+e],[-a*q,d*q-c]] as [number,number][]}
 for(let i=0;i<n;i++){const A=plan(i),B=plan(i+1),y0=H*i/n,y1=H*(i+1)/n;for(let j=0;j<8;j++){const q=(j+1)%8,P=(v:[number,number],y:number)=>s.at(v[0],y,v[1]);const F=part.face,w=0xffffff,L=Math.hypot(A[q][0]-A[j][0],A[q][1]-A[j][1]);if((i+j)%2){k.wall([P(A[j],y0),P(A[q],y0),P(B[q],y1)],f,F,w,0,0,L);k.wall([P(B[j],y1),P(B[q],y1),P(A[j],y0)],f,F,w,0,0,L,true)}else{k.wall([P(A[j],y0),P(A[q],y0),P(B[j],y1)],f,F,w,0,0,L);k.wall([P(B[j],y1),P(B[q],y1),P(A[q],y0)],f,F,w,0,0,L,true)}}}
 s.solid(ring(a*.9,d*.9),0,H,f);const t=plan(n);s.tube(t,t.map(([u,w])=>[u*.97,w*.97]) as [number,number][],H,H+9,f,part.pane,0x8aa3ab,.18);if(!low)s.box(-a*.5,a*.5,-d*.5,d*.5,H,H+6,f,part.plain,0x5b6163);s.lamp(-a*.8,H+9.5,d*.8,0xff2a14,3,1);s.lamp(a*.8,H+9.5,d*.8,0xff2a14,2.4,1)
}
// ---------------------------------------------------------------- not finished yet
export function rising(s:Site,o:Look){
 const {W,D,H,low}=o,k=s.k,a=W/2,d=D/2,S=3.9,to=floor(H*.58/S)*S,n=round((H-to)/S),g=k.skin({form:3,wall:0x66777e,trim:0x7b8c92,glass:0x42606d,shine:.26,storey:S,bay:1.5,wide:1.42,tall:2.9,sill:.5,reveal:.04,foot:8,...night(o,3,.02,4,.8)}),c=k.skin({form:4,wall:0x9a968d,storey:4,bay:4,wide:2,tall:2,aged:1})
 s.box(-a,a,-d,d,0,to,g);s.box(-a*.42,a*.42,-d*.45,d*.4,to-2,H+9,c)
 for(let i=0;i<=n;i++){const y=to+i*S,late=i>n-3;s.lump(-a,a,-d,d,y,y+.42,c,0xa29d92);if(i===n)break
  // Every second bay has its lamp on, the net hangs where men work.
  if(!low||i%2===0)for(let j=0;j<7;j++){const u=-a+.7+j*(W-1.4)/6;s.lump(u-.35,u+.35,d-1.2,d-.5,y+.42,y+S,c,0x8a867d);if(j<5)s.lump(-a+.5,-a+1.2,-d+1+j*(D-2)/4-.35,-d+1+j*(D-2)/4+.35,y+.42,y+S,c,0x8a867d);if(!late&&luck(i,j,9)<.42)s.lamp(u+3,y+3.3,d-3,luck(i,j)<.7?0xffe2b4:0xeaf2ff,.75,0,.8)}
  if(late)s.k.wall([s.at(-a,y+.4,d+.15),s.at(a,y+.4,d+.15),s.at(a,y+1.9,d+.15),s.at(-a,y+1.9,d+.15)],c,part.plain,0xc7682c)}
 // The hoist runs up the outside.
 const u=a*.62;for(const e of [-1,1])s.strut([u+e*1.4,0,d+2],[u+e*1.4,H-4,d+2],.22,c,0xb8b4a6);for(let y=0;y<H-8;y+=low?14:7)s.strut([u-1.4,y,d+2],[u+1.4,y+7,d+2],.14,c,0xb8b4a6);s.lump(u-1.7,u+1.7,d+.4,d+2.6,H*.44,H*.44+3.4,c,0xc9a23a);for(let y=10;y<H-6;y+=19)s.lamp(u,y,d+2.4,0xfff1d6,1.1)
 crane(s,-a*.30,d*.1,H,H+27,40,-.42,c,low)
}
// ---------------------------------------------------------------- the tall one
// A square that turns into a square on its corner. Eight long triangles of glass on a plinth.
export function tall(s:Site,o:Look){
 const {W,H,low}=o,k=s.k,a=W/2,y=54,f=k.skin({form:3,wall:0x7f959e,trim:0x93a8b0,glass:o.glass??0x4a6b7b,shine:o.shine??.36,storey:4.1,bay:1.52,wide:1.46,tall:3.2,sill:.45,reveal:.03,foot:0,plant:34,blinds:.2,aged:0,...night(o,0,.26,4.2,1.05)}),b=k.skin({form:3,wall:0x8fa0a5,trim:0xb0bcc0,glass:0x6c8088,shine:.3,storey:9,bay:1.2,wide:.8,tall:8.4,sill:.3,foot:10,flood:[0,60,.32,4.6],...night(o,3,0,4.4,1)}),g=o.bright?k.skin({form:3,wall:0xa9bccb,trim:0xc2d1dc,glass:o.bright,shine:.34,storey:4.1,bay:1.52,wide:1.46,tall:3.2,sill:.45,reveal:.03,foot:0,plant:34,blinds:.2,aged:0,...night(o,0,.26,4.2,1.05)}):f
 s.box(-a,a,-a,a,0,y,b);const A:[number,number][]=[[-a,a],[a,a],[a,-a],[-a,-a]],B:[number,number][]=[[0,a],[a,0],[0,-a],[-a,0]]
 for(let i=0;i<4;i++){const j=(i+1)%4,P=(v:[number,number],h:number)=>s.at(v[0],h,v[1]);k.wall([P(A[i],y),P(A[j],y),P(B[i],H)],g,part.face,0xffffff,0,0,W);
  // Upside down: its foot is a point, so its bays are counted along the top.
  k.wall([P(B[i],H),P(B[j],H),P(A[j],y)],f,part.face,0xffffff,0,0,W*.707,true)}
 s.solid(eight(a*.8,a*.8,a*.4),0,H,f);s.tube(B,B,H,o.steel?H+3:H+9,f,part.pane,o.steel?0x7d95a8:0xa9bcc2,.5)
 if(o.steel){
  // The ring of aerials: three hoops of dark steel on posts, nearly as wide as the roof, stays from it to the mast, and collars up the mast
  // where one section is bolted on the next.
  const R=a*.74,n=low?12:26,c=o.steel;for(const [r,y0,y1] of [[R*.96,H+3.4,H+4.8],[R,H+7.2,H+8.8],[R*1.03,H+11.4,H+13.4]])s.round(0,0,[[r,y0],[r,y1]],n,f,c)
  s.round(0,0,[[a*.34,H],[a*.34,H+9],[a*.22,H+15],[2.6,H+17]],low?8:14,f,stained(c,.8));for(let i=0;i<n;i++){const t=2*Math.PI*i/n,u=Math.cos(t),w=Math.sin(t);s.strut([u*R*.96,H+2,w*R*.96],[u*R*1.03,H+(i%3?13:16.5+3*luck(i,41)),w*R*1.03],i%3?.34:.5,f,c);if(i%4===0)s.strut([u*R,H+12,w*R],[0,H+44,0],.22,f,c)}
  for(const [y,r] of [[H+27,3.6],[H+44,3.3],[H+62,2.7],[H+80,2.1],[H+97,1.5]])s.round(0,0,[[r*.7,y-.8],[r,y],[r,y+1.5],[r*.7,y+2.3]],low?6:8,f,stained(c,1.15))
 }else{s.round(0,0,[[a*.44,H+3],[a*.44,H+12],[a*.40,H+13]],low?10:18,f,0xc6cdd0);s.lump(-a*.3,a*.3,-a*.3,a*.3,H+13,H+13.5,f,0xeaf0ff,.7)}
 mast(s,0,0,H+12,o.D,3,f,o.steel??0xcfd6d8);for(const e of [-1,1])s.lamp(e*a*.8,H+10,a*.2,0xff2a14,3.2,1)
}
// ---------------------------------------------------------------- what stands behind
// Two or three boxes and a roof house. From twelve hundred metres that is what one sees.
export function plain(s:Site,o:Look){
 const {W,D,H,seed,low}=o,k=s.k,r=(n:number)=>luck(seed,n),old=r(1)<.5,a=W/2,d=D/2,S=old?3.5:3.8,wall=o.wall??[0xb9a98a,0x8a5a47,0xa89a86,0x7f6a5a,0x9c8b74][floor(5*r(2))]
 const f=k.skin(old?{form:r(3)<.5?1:0,wall,trim:stained(wall,.62),storey:S,bay:2,wide:1.15,tall:1.9,reveal:.3,foot:6,aged:.8,...night(o,r(4)<.55?1:0,.18+.24*r(5),2.9+.8*r(6),1.05)}:{form:r(3)<.6?3:2,wall:o.wall??[0x3f474b,0x5e6c72,0x2d2b29,0x7b8486][floor(4*r(2))],trim:0x596266,glass:[0x33444d,0x2b2a28,0x44606c][floor(3*r(7))],shine:.16,storey:S,bay:1.6,wide:1.4,tall:2.6,sill:.6,reveal:.1,foot:6,plant:22,aged:.2,...night(o,r(4)<.35?1:0,.16+.28*r(5),3.2+1.3*r(6),1)})
 if(old&&H>50){const y=H*(.55+.15*r(8));s.box(-a,a,-d,d,0,y,f);const on=(over:number)=>low?f:k.rows.push(k.rows[f].map((v,i)=>i===31?over:v))-1;s.box(-a*.74,a*.74,-d*.74,d*.74,y-3,H*.88,on(y));s.box(-a*.5,a*.5,-d*.5,d*.5,H*.88-3,H,on(H*.88));if(!low)fringe(s,W*.72,D*.72,H*.88,f,seed+1,true)}else s.box(-a,a,-d,d,0,H,f)
 // Corners, a ledge and a parapet: the least that an old house has.
 const tier=old&&H>50?H*(.55+.15*r(8)):H;if(old&&!low){const t=stained(wall,1.07);for(const u of [-a+.5,-a*.33,a*.33,a-.5])s.lump(u-.5,u+.5,d-.1,d+.4,6,tier+.9,f,t);for(const w of [-d+.5,0,d-.5])s.lump(-a-.4,-a+.1,w-.5,w+.5,6,tier+.9,f,t);s.lump(-a-.5,a+.5,d,d+.7,tier-1.1,tier-.2,f,stained(wall,1.18));s.lump(-a-.7,-a,-d,d+.6,tier-1.1,tier-.2,f,stained(wall,1.1))}
 else if(!low)for(const u of [-a,a])s.lump(u-.35,u+.35,d-.3,d+.35,0,H+.8,f,0x4a5052)
 const q=old&&H>50?.3:.55,e=(r(9)-.5)*a*.6;s.lump(e-a*q*.6,e+a*q*.6,-d*q,d*q,H,H+4+3*r(10),f,old?stained(wall,.85):0x565b5d);if(old&&(H<=70||r(13)<.45))tank(s,-e-a*.2,0,H,H>70?1.1:.9,f,true);if(H>40)fringe(s,W*(old&&H>50?.5:.94),D*(old&&H>50?.5:.94),H,f,seed,low,old?'stone':'glass');if(r(11)<.4&&H>70)mast(s,e,0,H+5,12+14*r(12),.7,f);else if(H>70)s.lamp(e,H+8,d*q,0xff2a14,2,1);if(!low&&H<70)clutter(s,W,D,H,f,seed,3)
}
