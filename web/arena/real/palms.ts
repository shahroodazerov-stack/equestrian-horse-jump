// Palms, each one grown for its own place: the royal palms and sabals of Florida, the date palms that are lifted into
// a ring in boxes, coconuts by the sea, the thick Canary palms of old avenues, the fishtails that stand as a thicket in
// the gardens of Rio, and with them the Norfolk Island pine, which is no palm but grows by rule as they do. A crown is built frond by frond in
// the order in which a palm makes them, golden angle after golden angle: the youngest stand up in the middle, the
// old ones hang and go brown. A leaflet is two triangles with an edge of its own, so nothing is cut out of a picture
// and nothing has to be sorted. What stands further from the rider has fewer and wider leaflets.
//
//   const move=palms(s,[{kind:'royal',x:-76,z:-46,h:11},{kind:'date',x:12,z:-20,h:2.4,size:.9}])
//
// h is the height of the stem to the foot of the crown. Shapes and proportions after Tomlinson, The Structural
// Biology of Palms, and after photographs of the places themselves. Returns what moves them in the wind.
import * as T from 'three'
import {group} from '../../mesh'
import {breath,windShader} from '../../nature/wind'
import type {Stage} from './stage'

const {PI,sin,cos,min,max,hypot,round,abs,sqrt,floor}=Math
type V=[number,number,number]
export type PalmKind='royal'|'date'|'groomed'|'canary'|'sabal'|'coconut'|'washington'|'clipped'|'fishtail'|'pruned'
export type Palm={kind:PalmKind|'norfolk',x:number,z:number,h:number,y?:number,size?:number,lean?:readonly [number,number],seed?:number,dark?:number,tint?:readonly [number,number,number],/** the least share of its leaflets, for one that stands far off against the sky */fine?:number}
type Kind={
 stem:readonly [number,number][],stemHue:readonly [number,number],scales?:number,ringed?:number
 shaft?:readonly [number,number,number],                       // length, radius and colour of the green sheath under a royal crown
 n:readonly [number,number],long:number,bare:number            // fronds, metres from foot to tip, and the share of it without leaflets
 up:readonly [number,number],bend:readonly [number,number]     // degrees over level of the youngest and of the oldest, and how far they arch, in radians
 pairs:number,leaf:number,wide:number,ahead:number             // leaflets on a side, their length and width, and how far they lean to the tip, in degrees
 vee:number,loose:number,sag:number                            // how they stand to the rib, how much that differs, and how their tips hang
 hue:readonly [number,number],old:number,dead:number,rib:number,fan?:readonly [number,number,number],fruit?:readonly [number,number]
 hang?:number                                                  // a fan whose segments are free from the middle on: how far their ends hang, and more so the older the leaf is
 twice?:readonly [number,number,number]                        // a leaf of leaves: branches on a side, their length, and how much of the stem wears fronds
}
const kinds:Record<PalmKind,Kind>={
 royal:{stem:[[.40,0],[.31,.06],[.27,.25],[.30,.52],[.25,.80],[.19,1]],stemHue:[0xaaa69b,0x8d8a7e],ringed:.16,shaft:[1.75,.17,0x6f9540],n:[15,18],long:4.0,bare:.13,up:[84,-34],bend:[.55,1.35],pairs:64,leaf:.92,wide:.050,ahead:52,vee:8,loose:42,sag:.34,hue:[0x3f6a2a,0x57803a],old:0x7d7f45,dead:.02,rib:0x7f9a55},
 date:{stem:[[.36,0],[.28,.05],[.25,.4],[.26,.9],[.31,1]],stemHue:[0x84725c,0x5f5141],scales:1,n:[38,50],long:3.7,bare:.16,up:[84,-44],bend:[.45,1.12],pairs:54,leaf:.46,wide:.036,ahead:38,vee:30,loose:13,sag:.14,hue:[0x48633c,0x60794a],old:0x86824f,dead:.07,rib:0x8d9660,fruit:[0xb8803a,6]},
 // A young date palm out of a nursery, on a slim trunk: the gardener has taken every frond that hung, so the crown is a full round brush over a bare stem.
 // Old date palms that a gardener climbs once a year. He takes everything that has come down to the height of a man's arm held out, so the crown
 // is a shuttlecock: bare pale stalks that go up and out of one point, and full grey-green plumes above, whose ends just begin to fall.
 pruned:{stem:[[.44,0],[.33,.05],[.29,.35],[.31,.8],[.40,.95],[.36,1]],stemHue:[0x857a69,0x5c5144],scales:1.15,n:[46,54],long:4.05,bare:.23,up:[88,24],bend:[.22,.80],pairs:62,leaf:.52,wide:.050,ahead:42,vee:26,loose:14,sag:.20,hue:[0x4a5844,0x66735a],old:0x77785a,dead:.01,rib:0xa3a57c,fruit:[0xb8803a,3]},
 groomed:{stem:[[.21,0],[.165,.06],[.15,.4],[.155,.82],[.20,1]],stemHue:[0x8a7762,0x66574a],scales:.8,n:[46,54],long:2.55,bare:.13,up:[86,-14],bend:[.30,.86],pairs:78,leaf:.36,wide:.021,ahead:40,vee:30,loose:19,sag:.20,hue:[0x4a5f3e,0x607550],old:0x74734a,dead:.01,rib:0x707b4e},
 canary:{stem:[[.56,0],[.44,.08],[.40,.5],[.42,.86],[.58,1]],stemHue:[0x7b6b57,0x55493b],scales:1.35,n:[84,104],long:4.9,bare:.10,up:[86,-58],bend:[.30,.95],pairs:64,leaf:.48,wide:.030,ahead:42,vee:22,loose:14,sag:.12,hue:[0x41642e,0x58803c],old:0x8a8548,dead:.05,rib:0x93a05a,fruit:[0xc8922f,5]},
 coconut:{stem:[[.27,0],[.19,.05],[.155,.4],[.14,.85],[.16,1]],stemHue:[0x9b9385,0x766d60],ringed:.10,n:[27,33],long:4.9,bare:.17,up:[80,-48],bend:[.70,1.45],pairs:60,leaf:1.02,wide:.052,ahead:46,vee:-30,loose:13,sag:.52,hue:[0x50732b,0x6f8d3b],old:0xa39a4a,dead:.05,rib:0xb7a94f,fruit:[0x8a8b45,9]},
 sabal:{stem:[[.25,0],[.20,.04],[.19,.5],[.20,.94],[.24,1]],stemHue:[0x8f887b,0x6a6357],ringed:.2,n:[26,34],long:1.55,bare:1,up:[82,-62],bend:[.25,.75],pairs:0,leaf:1.15,wide:.062,ahead:0,vee:0,loose:0,sag:.30,hue:[0x547538,0x6f8d4c],old:0x9b8f58,dead:.10,rib:0x8ea35c,fan:[34,2.55,.42]},
 fishtail:{stem:[[.21,0],[.165,.05],[.14,.5],[.125,.9],[.08,1]],stemHue:[0x8a8878,0x66655a],ringed:.24,n:[19,25],long:4.1,bare:.16,up:[74,-30],bend:[.85,1.55],pairs:8,leaf:.34,wide:.19,ahead:58,vee:-18,loose:30,sag:.9,hue:[0x33461f,0x4f632f],old:0x746c36,dead:.10,rib:0x55642f,twice:[9,1.35,.42]},
 washington:{stem:[[.46,0],[.30,.05],[.24,.4],[.19,.92],[.22,1]],stemHue:[0x8c7c68,0x6d5e4d],ringed:.12,n:[30,38],long:1.35,bare:1,up:[84,-40],bend:[.10,.42],pairs:0,leaf:.98,wide:.058,ahead:0,vee:0,loose:0,sag:.22,hue:[0x44602f,0x5f7d40],old:0x8d7f55,dead:.13,rib:0xa39a5a,fan:[36,3.3,.10]},
 // The same palm at a beach club, where somebody climbs up every spring: a small open head, no dead fan under it, fingers that hang free (0111).
 clipped:{stem:[[.40,0],[.24,.05],[.20,.4],[.17,.92],[.21,1]],stemHue:[0x6f6252,0x52473a],ringed:.12,n:[21,27],long:1.12,bare:1,up:[86,-24],bend:[.08,.34],pairs:0,leaf:.86,wide:.050,ahead:0,vee:0,loose:0,sag:.20,hue:[0x4c6331,0x77893f],old:0x8d7f55,dead:.03,rib:0xa39a5a,fan:[38,3.0,.22],hang:.55},
}
const rand=(seed:number)=>{let a=seed|0||1;return ()=>{a=Math.imul(a^a>>>15,1|a);a=a+Math.imul(a^a>>>7,61|a)^a;return ((a^a>>>14)>>>0)/4294967296}}
const add=(a:V,b:V,k=1):V=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=(a:V):V=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}

// Corners with a way up, a colour and how freely they move: 24 bytes each.
class Green{
 p:number[]=[];n:number[]=[];c:number[]=[];i:number[]=[]
 at(p:V,n:V,c:T.Color,k:number,free:number){this.p.push(...p);this.n.push(127*n[0],127*n[1],127*n[2],0);this.c.push(min(255,255*c.r*k),min(255,255*c.g*k),min(255,255*c.b*k),255*free);return this.p.length/3-1}
 tri(a:number,b:number,c:number){this.i.push(a,b,c)}
 // A round thing along a line. rings: point, radius, colour share.
 // `skin` paints it, corner by corner: ring, side, and the colour to change.
 rod(rings:readonly {p:V,r:number,k:number,free:number}[],sides:number,c:T.Color,axis:V=[0,1,0],skin?:(ring:number,side:number,own:T.Color)=>void){
  const a=unit(cross(axis,abs(axis[1])>.9?[1,0,0]:[0,1,0])),b=cross(axis,a),own=new T.Color();let last=-1
  for(const [ring,q] of rings.entries()){const first=this.p.length/3;for(let i=0;i<=sides;i++){const t=2*PI*i/sides,d=add([a[0]*cos(t),a[1]*cos(t),a[2]*cos(t)],b,sin(t));own.copy(c);skin?.(ring,i%sides,own);this.at(add(q.p,d,q.r),d,own,q.k,q.free)}if(last>=0)for(let i=0;i<sides;i++){this.tri(last+i,first+i,last+i+1);this.tri(last+i+1,first+i,first+i+1)}last=first}
 }
 // A leaflet: foot, two shoulders and the tip.
 blade(foot:V,way:V,over:V,long:number,wide:number,sag:number,up:V,c:T.Color,k:number,free:number){
  const knee=add(foot,way,long*.42),tip=add(foot,way,long);knee[1]-=sag*long*.16;tip[1]-=sag*long
  const a=this.at(foot,up,c,k*.8,free),l=this.at(add(knee,over,wide*.5),up,c,k,min(1,free+.05)),r=this.at(add(knee,over,-wide*.5),up,c,k,min(1,free+.05)),t=this.at(tip,up,c,k*1.08,min(1,free+.12));this.tri(a,r,l);this.tri(l,r,t)
 }
 mesh(m:T.Material){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(this.n.map(round)),4,true));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(this.c),4,true));g.setIndex(this.i);return new T.Mesh(g,m)}
}

// The bark of a palm in the wet: patches of pale lichen as wide as a hand or two, and dark streaks where the rain comes down.
const lichen=(r:()=>number,sides:number)=>{const grid=Array.from({length:97},()=>r()),wet=Array.from({length:sides},()=>r()),pale=new T.Color(0xcfccc0),dark=new T.Color(0x5b574b),at=(i:number,j:number,w:number)=>grid[((j*13+(i%w+w)%w*7)%97+97)%97],soft=(x:number)=>x*x*(3-2*x)
 const field=(side:number,ring:number,across:number,up:number)=>{const w=max(1,round(sides/across)),x=side/sides*w,y=ring/up,i=floor(x),j=floor(y),u=soft(x-i),v=soft(y-j);return (at(i,j,w)*(1-u)+at(i+1,j,w)*u)*(1-v)+(at(i,j+1,w)*(1-u)+at(i+1,j+1,w)*u)*v}
 return (ring:number,side:number,own:T.Color)=>{const n=.62*field(side,ring,4,5)+.38*field(side,ring+31,2,2);if(n>.55)own.lerp(pale,min(.36,(n-.55)*1.7));else own.lerp(dark,min(.4,(.55-n)));if(wet[side]>.8)own.lerp(dark,.22+.2*field(side,ring,3,9))}}
// fine is the share of the leaflets that is left: 1 beside the ring, a tenth across the lake.
function grow(g:Green,o:Palm,fine:number){
 if(o.kind==='norfolk')return pine(g,o,fine)
 const q=kinds[o.kind],r=rand(round(o.x*31+o.z*57)+(o.seed??0)*7+11),size=(o.size??1)*(.93+.14*r()),y0=o.y??0,H=o.h,lx=o.lean?.[0]??(r()-.5)*.05*H,lz=o.lean?.[1]??(r()-.5)*.05*H
 const spine=(t:number):V=>[o.x+lx*t*t,y0+H*t,o.z+lz*t*t],hue=new T.Color(q.hue[0]).lerp(new T.Color(q.hue[1]),r()).multiplyScalar(1-(o.dark??0)).multiply(new T.Color(...(o.tint??[1,1,1]))),stem=new T.Color(q.stemHue[0]).lerp(new T.Color(q.stemHue[1]),r()*.7).multiplyScalar(1-.7*(o.dark??0)),c=new T.Color(),airy=!q.fan&&!q.twice&&q.n[1]<35,wideK=(fine>=1?1:fine**(airy?-1.08:-.72))*(o.fine&&!q.fan&&!airy?1.75:1)
 // A crown of few fronds is closed only because every leaflet is there: with a third of them each is three times as wide.
 // Against the sky a stem is what its own shade makes of it, a dark stroke.
 if(o.fine)stem.multiplyScalar(.52)
 // ---- the stem
 const radius=(t:number)=>{let i=1;while(i<q.stem.length-1&&q.stem[i][1]<t)i++;const [a,u]=q.stem[i-1],[b,v]=q.stem[i];return (a+(b-a)*max(0,min(1,(t-u)/(v-u))))*size},sides=fine>=.7?14:fine>.3?9:6,many=q.ringed?max(6,round(H/(fine>=.7?q.ringed:.9))):max(6,round(H/(fine>.3?.5:1.2)))
 g.rod(Array.from({length:many+1},(_,i)=>{const t=i/many;return {p:spine(t),r:radius(t)*(q.ringed&&fine>=.7&&i%2?.972:1),k:(q.ringed&&i%2?.86:1)*(.80+.2*r())*(t<.03?.7:1),free:0}}),sides,stem,undefined,q.ringed&&fine>=.7?lichen(r,sides):undefined)
 // The feet of the fronds that are gone, in their spiral, each with a dark edge under it.
 if(q.scales&&fine>.3){const step=.115*q.scales*size,n=min(1500,floor(H/step*8*(fine>=.7?1:.45)));for(let i=0;i<n;i++){const t=i/n,a=i*2.39996,R=radius(t),p=spine(t),d:V=[sin(a),0,cos(a)],w=.115*q.scales*size*(fine>=.7?1:1.5),s:V=[d[2],0,-d[0]],h=w*1.05,out=.035+.045*r()+(t>.9?.05:0),A=add(p,d,R*.94),k=.72+.5*r();c.copy(stem)
  const tip=add(A,d,out);tip[1]+=h;const n1:V=unit([d[0],.45,d[2]]),l=g.at(add(A,s,w*.52),n1,c,k*.62,0),e=g.at(add(A,s,-w*.52),n1,c,k*.62,0),u=g.at(add(tip,s,w*.26),n1,c,k*1.18,0),v=g.at(add(tip,s,-w*.26),n1,c,k*1.18,0);g.tri(l,e,u);g.tri(e,v,u)}}
 let top=spine(1);const aim=unit([lx*2,H,lz*2])
 if(q.shaft){const [long,R,colour]=q.shaft,L=long*size;c.set(colour);g.rod([0,.12,.55,1].map((t,i)=>({p:add(top,aim,L*t),r:R*size*[1.02,1.12,.86,.52][i],k:[.62,.95,1,.8][i],free:.02*t})),sides,c,aim);top=add(top,aim,L*.96)}
 // ---- the crown
 const n=round(q.n[0]+(q.n[1]-q.n[0])*r()),turn0=r()*6.28
 for(let i=0;i<n;i++){
  const age=(i+.5)/n,last=age>1-q.dead,yaw=turn0+i*2.39996+(r()-.5)*.25,rise=(q.up[0]+(q.up[1]-q.up[0])*age**.82+(r()-.5)*13)*PI/180,bend=(q.bend[0]+(q.bend[1]-q.bend[0])*age)*(.8+.4*r())+(last?.35:0),long=q.long*size*(age<.06?.62+4*age:1)*(.88+.2*r()),roll=(r()-.5)*(q.fan?.7:.9)*(.3+age)
  const side0:V=[cos(yaw),0,-sin(yaw)],tint=.86+.28*r(),seat=1-(q.twice?.[2]??0)*age**1.7,foot=q.twice?add(spine(seat),[sin(yaw),0,cos(yaw)],radius(seat)*.8):add(add(top,aim,-.22*size*age),[sin(yaw),0,cos(yaw)],radius(1)*(q.shaft?.3:.62));c.copy(hue);const ripe=q.hang?.80:.72;if(age>ripe)c.lerp(new T.Color(q.old),(age-ripe)*(1.4+r()));if(last){c.set(q.old).lerp(new T.Color(0x8a7350),.75);if(o.fine)c.multiply(new T.Color(...(o.tint??[1,1,1])))}
  const angle=(t:number)=>rise-bend*t**1.25,steps=fine>=.7?10:fine>.3?6:4,line:V[]=[foot],ways:V[]=[];for(let j=0;j<=steps;j++){const a=angle(j/steps);ways.push([sin(yaw)*cos(a),sin(a),cos(yaw)*cos(a)]);if(j<steps)line.push(add(line[j],ways[j],long/steps))}
  const on=(t:number)=>{const f=min(steps-.001,t*steps),j=floor(f),u=f-j;return {p:add([line[j][0]*(1-u),line[j][1]*(1-u),line[j][2]*(1-u)],line[j+1],u),w:unit(add([ways[j][0]*(1-u),ways[j][1]*(1-u),ways[j][2]*(1-u)],ways[j+1],u))}}
  const rib=new T.Color(q.rib).multiplyScalar(tint*(last?.7:1)),thick=(q.fan?.017:.030)*size*(q.shaft?1.1:1)
  if(fine>.16)for(let j=0;j<steps;j++){const a=line[j],b=line[j+1],up=cross(ways[j],side0),w0=thick*(1-j/steps*.8)*(fine<.7?1.6:1),w1=thick*(1-(j+1)/steps*.8)*(fine<.7?1.6:1),k=.55+.5*min(1,j/steps*2.5),v=[g.at(add(a,side0,w0),up,rib,k,.1*(j/steps)**2),g.at(add(a,side0,-w0),up,rib,k,.1*(j/steps)**2),g.at(add(b,side0,w1),up,rib,k,.1*((j+1)/steps)**2),g.at(add(b,side0,-w1),up,rib,k,.1*((j+1)/steps)**2)];g.tri(v[0],v[2],v[1]);g.tri(v[1],v[2],v[3])
   if(fine>=.7){const d=g.at(add(a,up,-w0*1.4),[-up[0],-up[1],-up[2]],rib,k*.6,.1*(j/steps)**2),e=g.at(add(b,up,-w1*1.4),[-up[0],-up[1],-up[2]],rib,k*.6,.1*((j+1)/steps)**2);g.tri(v[0],d,v[2]);g.tri(d,e,v[2]);g.tri(v[1],v[3],d);g.tri(d,v[3],e)}}
  const leaf=(p:V,way:V,over:V,L:number,W:number,t:number)=>{
   // The way up of a leaf leans outwards from the crown: that is what makes a head of leaves round in the light.
   let up=unit(cross(over,way));if(up[1]<0)up=[-up[0],-up[1],-up[2]];const out=unit([p[0]-top[0],p[1]-top[1]+.7*size,p[2]-top[2]]),far=hypot(p[0]-top[0],p[1]-top[1],p[2]-top[2])/(q.long*size);up=unit(add(up,out,.55))
   g.blade(p,way,over,L,W*wideK*(fine<.3?1.15:1),q.sag*(.6+.8*r())*(last?2:1)*(q.hang?1+q.hang*(.35+1.1*age)*(.5+r()):1),up,c,tint*(q.hang?.72+.52*r():.90+.22*r())*(.40+.60*min(1,far*1.7))*(rise<-.2?.86:1),.16*t*t)
  }
  if(q.fan){
   // A fan: segments round the end of a stalk that runs on into the blade and folds it down the middle.
   const [segments,arc,fold]=q.fan,{p,w}=on(.999),m=max(7,round(segments*fine)),up=unit(cross(w,side0)),S=unit(add([side0[0]*cos(roll),side0[1]*cos(roll),side0[2]*cos(roll)],up,sin(roll))),U=unit(cross(w,S))
   for(let j=0;j<m;j++){const u=((j+.5)/m-.5)*2,a=u*arc,way=unit(add(add([w[0]*cos(a),w[1]*cos(a),w[2]*cos(a)],S,sin(a)),U,-fold*abs(u)-.15)),L=q.leaf*size*(1-.24*u*u)*(q.hang?.80+.34*r():.92+.16*r());leaf(p,way,unit(cross(U,way)),L,q.wide*size*(q.hang?1.42:2.1),.7+.3*r())}
   continue
  }
  if(q.twice){
   // The branches hang from the rib like wet washing, and their leaflets are torn off at the end as a fish has its tail.
   const [branches,span]=q.twice,B=round(branches*(fine>=.6?1:fine>=.3?.75:.6)),m=max(2,round(q.pairs*(fine>=1?1:.12+.85*fine))),few=branches*q.pairs/B/m;for(let j=0;j<B;j++)for(const e of [-1,1]){
    const u=(j+.25+.5*r())/B,t=q.bare+(1-q.bare)*u,{p,w}=on(t),a=(q.ahead-16*u+(r()-.5)*24)*PI/180,L=span*size*min(1,.55+1.6*u)*(1-.62*max(0,u-.5)*1.6)*(.8+.4*r()),up=unit(cross(w,side0)),A=unit([w[0]*cos(a)+side0[0]*e*sin(a),w[1]*cos(a)+.10-.2*r(),w[2]*cos(a)+side0[2]*e*sin(a)]),hang=.55+.5*r();let at:V=p,way:V=A
    for(let i=0;i<m;i++){const v=(i+1)/m;way=unit([A[0],A[1]-hang*v*1.5,A[2]]);const next=add(at,way,L/m),over=unit(cross(way,[0,1,0]));if(fine>.5){const n1=up,x=g.at(add(at,over,.012*size),n1,rib,.8,.2*t),y=g.at(add(at,over,-.012*size),n1,rib,.8,.2*t),z=g.at(next,n1,rib,.8,.25*t);g.tri(x,y,z)}
     for(const f of i===m-1?[-1,0,1]:[-1,1]){const l=q.leaf*size*(.75+.5*r())*(1-.25*v)*few**.3,W=q.wide*size*(.75+.5*r())*few**.62,d=unit([way[0]*.62+over[0]*f*.7,way[1]*.62-.34-q.sag*r()*.6,way[2]*.62+over[2]*f*.7]),s1=unit(cross(d,[over[0]*.4,1,over[2]*.4])),out=unit([next[0]-o.x-lx,(next[1]-top[1])*.3+1.2,next[2]-o.z-lz]),k=tint*(.62+.55*r())*(age>.55?.86:1),c0=g.at(next,out,c,k*.62,.2*t),l1=g.at(add(add(next,d,l*(.7+.3*r())),s1,W*.5),out,c,k,.3*t+.1),r1=g.at(add(add(next,d,l*(.7+.3*r())),s1,-W*.5),out,c,k*.94,.3*t+.1),e1=g.at(add(next,d,l*(.86+.3*r())),out,c,k*1.05,.3*t+.12);g.tri(c0,r1,e1);g.tri(c0,e1,l1)}at=next}}
   continue
  }
  // Far off the leaflets of a royal or a coconut palm close to one dark tongue with a torn edge: under those that are left lies a web on each side of the rib.
  if(airy&&fine<.5)for(const s of [-1,1]){let was=-1;for(let j=0,m=steps*2;j<=m;j++){
   const e=.02+.96*j/m,t=q.bare+(1-q.bare)*e,{p,w}=on(t),ro=roll*t,up=unit(cross(w,side0)),S=unit(add([side0[0]*cos(ro),side0[1]*cos(ro),side0[2]*cos(ro)],up,sin(ro))),U=unit(cross(w,S)),a=(q.ahead+22*e**2)*PI/180,v=q.vee*PI/180
   const reach=q.leaf*size*min(1,.42+2.6*e)*(e>.45?1-.72*((e-.45)/.55)**1.6:1)*(j%2?.74:.50)*(.85+.3*r()),way=add(add([w[0]*cos(a),w[1]*cos(a),w[2]*cos(a)],S,s*sin(a)*cos(v)*(age<.06?.35:1)),U,sin(a)*sin(v)),edge=add(p,way,reach);edge[1]-=q.sag*reach*.45
   const far=hypot(p[0]-top[0],p[1]-top[1],p[2]-top[2])/(q.long*size),lit=unit(add(up[1]<0?[-up[0],-up[1],-up[2]]:up,unit([p[0]-top[0],p[1]-top[1]+.7*size,p[2]-top[2]]),.55)),k=tint*(.36+.44*min(1,far*1.7)),A=g.at(p,lit,c,k*.85,.16*t*t),B=g.at(edge,lit,c,k,.16*t*t+.05)
   if(was>=0){g.tri(was,A,B);g.tri(was,B,was+1)}was=A
  }}
  const m=max(5,round(q.pairs*fine*(age<.06?.6:1)))
  for(let j=0;j<m;j++)for(const s of [-1,1]){
   const t=q.bare+(1-q.bare)*(j+.2+.6*r())/m,{p,w}=on(t),e=(t-q.bare)/(1-q.bare),ro=roll*t,up=unit(cross(w,side0)),S=unit(add([side0[0]*cos(ro),side0[1]*cos(ro),side0[2]*cos(ro)],up,sin(ro))),U=unit(cross(w,S))
   const shape=min(1,.42+2.6*e)*(e>.45?1-.72*((e-.45)/.55)**1.6:1),a=(q.ahead+22*e**2)*PI/180,v=(q.vee+(r()-.5)*2*q.loose*(airy&&fine<.7?.6:1))*PI/180,closed=age<.06?.35:1,way=unit(add(add([w[0]*cos(a),w[1]*cos(a),w[2]*cos(a)],S,s*sin(a)*cos(v)*closed),U,sin(a)*sin(v)))
   leaf(p,way,unit(add(w,way,-(w[0]*way[0]+w[1]*way[1]+w[2]*way[2]))),q.leaf*size*shape*(.88+.24*r())*(last?.8:1),q.wide*size*(.75+.35*shape),t)
  }
 }
 // Nuts, or the orange stalks of the dates, under the oldest green ones.
 if(q.fruit&&fine>.3&&r()<.7){const [colour,m]=q.fruit;c.set(colour);for(let i=0;i<m;i++){const a=turn0+i*2.4,d:V=[sin(a),0,cos(a)];if(o.kind==='coconut'){const p=add(add(top,d,.24*size),[0,1,0],-.35*size-.12*r());g.rod([-1,-.5,.3,1].map(t=>({p:add(p,[0,1,0],t*.13),r:.105*sqrt(max(.02,1-t*t)),k:.7+.2*t,free:0})),7,c)}
  else for(let j=0;j<(fine>=.7?16:7);j++){const b=a+(r()-.5)*.7,L=(.55+.4*r())*size,p=add(add(top,[sin(b),0,cos(b)],.28*size),[0,1,0],-.1);g.blade(p,unit([sin(b)*.8,.12-r()*.5,cos(b)*.8]),[cos(b),0,-sin(b)],L,.05*size,.75,[sin(b)*.6,.7,cos(b)*.6],c,.7+.5*r(),.04)}}}
}
// The branches come out of the stem in wheels, one above the other, and rise to their ends like the ribs of an umbrella that the wind
// has turned. What they carry is no needles but ropes, two rows of them, each as long as an arm. Old wheels have lost some.
function pine(g:Green,o:Palm,fine:number){
 const r=rand(round(o.x*31+o.z*57)+(o.seed??0)*7+5),H=o.h,size=o.size??1,y0=o.y??0,B=new T.Color(0x4c4136),hue=new T.Color(0x35482a).lerp(new T.Color(0x465a30),r()).multiplyScalar(1-(o.dark??0)),dead=new T.Color(0x5d5236),c=new T.Color(),lx=o.lean?.[0]??.2,lz=o.lean?.[1]??.1,spine=(t:number):V=>[o.x+lx*t*t,y0+H*t,o.z+lz*t*t]
 g.rod(Array.from({length:9},(_,i)=>({p:spine(i/8),r:(.27*(1-i/8)**.8+.015)*size,k:.75+.2*(i%2),free:0})),fine>.5?9:5,B)
 const n=round(H/(fine>.5?.52:.72));for(let i=1;i<=n;i++){
  const t=.09+.91*i/(n+1),R=(.45+2.75*(1-t)**.72*(.9+.1*min(1,(t-.05)*8)))*size*(.84+.3*r()),m=5+floor(r()*2.4),turn=i*.61+r();for(let j=0;j<m;j++){
   if(t<.5&&r()<.10)continue;const yaw=turn+j*2*PI/m+(r()-.5)*.35,L=R*(.74+.42*r()),d:V=[sin(yaw),0,cos(yaw)],e:V=[d[2],0,-d[0]],from=spine(t+(r()-.5)*.012),low=.10+.10*(1-t),tip=.28+.22*t,at=(u:number):V=>[from[0]+d[0]*L*u,from[1]+L*(-low*sin(PI*min(1,u*1.25))+tip*u*u),from[2]+d[2]*L*u];c.copy(hue).lerp(dead,t<.35?.35*r():.08*r());const light=.72+.5*r()
   if(fine>.3){const s:V[]=[at(0),at(.35),at(.7),at(1)];for(let k=0;k<3;k++){const w0=.035*size*(1-k/3.4),w1=.035*size*(1-(k+1)/3.4),n1:V=[0,1,0],q=[g.at(add(s[k],e,w0),n1,B,.8,0),g.at(add(s[k],e,-w0),n1,B,.8,0),g.at(add(s[k+1],e,w1),n1,B,.8,.03),g.at(add(s[k+1],e,-w1),n1,B,.8,.03)];g.tri(q[0],q[2],q[1]);g.tri(q[1],q[2],q[3])}}
   // The lower limbs hang beside the public. Seen from there a limb is a flat comb of green cords, a finger thick and two fingers apart.
   const cords=fine>.5&&t<.52,ropes=max(3,round(L*(cords?15:fine>.5?7.4:4.2)));for(let k=0;k<ropes;k++)for(const f of [-1,1]){const u=.16+.84*(k+r()*.8)/ropes,p=at(min(1,u)),l=(.30+.42*sin(PI*min(1,u*.86+.1)))*size*(.75+.45*r())*min(1,.5+L/3),w=(cords?.030:.075*(fine>.5?1:1.9))*size*(.8+.4*r()),way=unit([d[0]*.72+e[0]*f*.62,.16+.36*r()-.1*(1-t),d[2]*.72+e[2]*f*.62]),over=unit(cross(way,[0,1,0])),up=unit([d[0]*.35,.9,d[2]*.35]),K=light*(.8+.35*r())*(.55+.45*u);g.blade(p,way,over,l,w,-.22,up,c,K,.05*u);if(fine>.5&&(!cords||k%3===0))g.blade(p,way,unit([over[0]*.2,1,over[2]*.2]),l,w*.9,-.22,unit([d[0]*.8+e[0]*f*.3,.5,d[2]*.8+e[2]*f*.3]),c,K*.86,.05*u)}
  }}
}
const air={value:0}
let cloth:T.MeshStandardMaterial|undefined
const lit=`
 float open_;
 void RE_Frond(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
  RE_Direct_Physical(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  // A frond against the sun is lighter and yellower than one with the sun on it.
  reflectedLight.directDiffuse+=through*step(.004,open_)*max(0.,.2-dot(geometryNormal,directLight.direction))*directLight.color*BRDF_Lambert(material.diffuseColor*vec3(1.15,1.2,.55));
 }
 #undef RE_Direct
 #define RE_Direct RE_Frond
`
const bark=`float dot_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float bark_(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(dot_(i),dot_(i+e.yxx),f.x),mix(dot_(i+e.xyx),dot_(i+e.yyx),f.x),f.y),mix(mix(dot_(i+e.xxy),dot_(i+e.yxy),f.x),mix(dot_(i+e.xyy),dot_(i+e.yyy),f.x),f.y),f.z);}
`
function fronds(){
 if(cloth)return cloth
 const m=cloth=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62});m.name='Palms'
 const through={value:.55}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{air_:air,breath,through})
  s.vertexShader='uniform float air_;varying float vFree;varying vec3 vBark;\n'+windShader+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vBark=position;
   {float f_=color.a*4.,g_=gustAt(position.xz,air_),w_=air_*2.3+dot(position.xz,vec2(1.3,1.7))+position.y*.8;transformed.xz+=breath.xy*g_*f_*.34;transformed+=vec3(sin(w_*1.7),.7*sin(w_*2.3),cos(w_*1.3))*f_*.06*(.3+g_);vFree=color.a;}`)
  s.fragmentShader='uniform float through;varying float vFree;varying vec3 vBark;\n'+bark+s.fragmentShader.replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\n'+lit)
   .replace('#include <color_fragment>',`diffuseColor.rgb*=vColor.rgb;open_=vFree;
   // The stem of an old palm is grey felt with lichen on it, spots from a pea to a hand, and fine cracks along it. Only colour from corner to corner was a pipe.
   if(vFree<.0004&&vColor.g<vColor.r*1.12){float w_=max(length(fwidth(vBark)),.0005),a_=1.-smoothstep(.012,.05,w_),b_=1.-smoothstep(.05,.2,w_);if(b_>0.){
    float n_=mix(.5,bark_(vBark*vec3(47.,31.,47.)),a_),m_=mix(.5,bark_(vBark*vec3(15.,9.,15.)+7.),b_),c_=mix(.5,bark_(vBark*vec3(70.,5.,70.)+3.),a_),q_=.55*n_+.45*m_;
    diffuseColor.rgb*=(.55+.90*q_)*(1.-.45*smoothstep(.62,.86,c_));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.315,.245),.60*smoothstep(.54,.68,q_));diffuseColor.rgb*=1.-.40*smoothstep(.60,.78,1.-m_);
    // Crusts of lichen, one to three hands wide. Their edge is eaten out by the same grain, not by the corners of the stem.
    float crust_=bark_(vBark*vec3(5.6,2.7,5.6)+11.)*.68+bark_(vBark*vec3(13.,7.,13.)+5.)*.32+.20*(n_-.5)+.12*(m_-.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.415,.355)*(.70+.6*n_),.62*b_*smoothstep(.55,.67,crust_));}}`)
   // Both faces keep the same way up.
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')
   // Against a lamp the wax of the leaves shines, but they do not turn white.
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularF90=.35;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectSpecular*=.35;reflectedLight.directSpecular*=.38;')
 }
 m.customProgramCacheKey=()=>'real-palms-4'
 m.addEventListener('dispose',()=>{if(cloth===m)cloth=undefined})
 return m
}
export function palms(s:Pick<Stage,'root'|'low'>,list:readonly Palm[],{reach=[44,60],cell=70}:{reach?:readonly [number,number],cell?:number}={}){
 const root=group(s.root),beds=new Map<string,{g:Green,near:boolean}>();root.name='Palms'
 for(const p of list){
  const d=hypot(max(0,abs(p.x)-reach[0]),max(0,abs(p.z)-reach[1])),fine=max(p.fine??0,d<14?1:d<34?.62:d<80?.36:d<170?.2:.12)*(s.low?.4:1),near=d<60,key=round(p.x/cell)+','+round(p.z/cell)+near
  let b=beds.get(key);if(!b)beds.set(key,b={g:new Green(),near});grow(b.g,p,fine)
 }
 for(const {g,near} of beds.values()){const m=g.mesh(fronds());m.name='Palms';m.castShadow=near;m.receiveShadow=near;root.add(m)}
 return (tick:number)=>{air.value=tick/120}
}
