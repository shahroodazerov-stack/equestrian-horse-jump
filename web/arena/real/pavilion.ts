// Tents of a show as they are really hired: aluminium portals every five metres with white cloth in their
// grooves, and the pole tents with a peak over each mast. A tent has a floor, walls that differ side by side
// and a frame one sees from below. Local u runs along the ridge, o out of the front.
//
//   pavilion(k,{x,z,yaw,long:34,wide:17,eave:4.4,rise:3.6,sides:['glass','white','white','open'],floor:1.2})
//   peaks(k,{x,z,yaw,long:35,wide:9,eave:2.6,rise:2.6,n:5})
import * as T from 'three'
import {pane} from '../../glazing'
import {roofOver} from '../../people/roofs'
import {Face,membrane} from '../joinery'
import {lot} from '../lived'
import {clear,words} from '../parts'
import type {Body,P3} from '../body'
import {paint} from '../surfaces'
import type {Works} from './works'

const {abs,sin,cos,PI,max,min,round,exp}=Math
export const cloth=(c=0xf3f3ef)=>paint('canvas',c),alloy=()=>paint('zinc',0xc3c8cb),white=()=>paint('steel',0xeff0ec)
// The same cloth from below, and the walls from within: little of the sun comes through, so that from the ring a tent is a dark room with people in it.
export const lining=(c=0x9a9b96)=>paint('canvas',c),within=(c=0xc4c5c0)=>paint('fibre',c)
// open: nothing. rail: a railing. white: closed cloth. window: cloth with a clear window. glass: panes from the floor.
// room: panes with a lit room behind. knee: white to the hip, open above it.
export type Side='open'|'rail'|'white'|'window'|'glass'|'room'|'knee'
// A side is one of these, or one for each of its bays, seen from outside and beginning on the left.
export type Bays=Side|readonly Side[]
export type Tent={
 x:number,z:number,yaw:number,long:number,wide:number,eave:number,rise:number,shape?:'gable'|'arch',
 // Cloth that keeps the light out has a dark inside, and a tent lined with it is a black room with people at its edge.
 inner?:number,
 // White cloth in the sun is a lamp over the whole room: how much of the light outside comes through it, a tenth where nothing is said.
 clear?:number,
 bay?:number,ground?:number,floor?:number,skirt?:number,deck?:number,
 // Front, the end at +u, back, the end at -u.
 sides?:readonly [Bays,Bays,Bays,Bays],
 // The triangle over an end: closed cloth, or panes. And what is written there: [end, text, height, colour, face].
 gable?:readonly [('white'|'glass'|'open')?,('white'|'glass'|'open')?],sign?:{end:1|-1,text:string,h:number,wide:number,face:string,ink:string,up?:number,draw?:(c:CanvasRenderingContext2D,w:number,h:number)=>void}[],
 // tones: cloths of different age, one picked for every bay and slope of the roof. tied: a pair of white curtains at every post of the front.
 // folds: how deep the creases are that run from every post up the cloth, 1 a tent that has stood for a week. Only for tents one rides past.
 // welds: the lengths of cloth one bay is made of, lapped a hand wide where they are welded, the purlins that show through it and the grey valance under the eave.
 folds?:number,welds?:boolean,
 // post: posts that are painted or have yellowed, instead of bare aluminium.
 post?:number,
 roof?:number,tones?:readonly number[],tied?:boolean,under?:boolean,over?:number,blocks?:boolean,doors?:number,rail?:number
}
// Height of the cloth over the eave, across the tent from -1 to 1.
const profile=(p:Tent)=>p.shape==='arch'?(t:number)=>p.rise*(1-abs(t)**2.25):(t:number)=>p.rise*(1-abs(t))
// Creases of a stretched cloth: they start at the posts, where the straps pull, fan out into the bay and die towards the ridge. No bay has those of the next.
const crease=(i:number,s:number,t:number,k:number)=>{const a=lot([i,t>0?1:2,5],6),c=lot([i,t>0?3:4,5],6),e=abs(t)**2.2,m=s*(1-s)*4;return k*(.016*sin(s*(26+9*a)+t*(3-6*c)+6*a)*(.25+.75*e)*m**.5+.011*sin((s-.5)*(13+6*c)*(1.6-abs(t))+9*c)*m+.010*sin(t*9+a*6+s*4)*m)}
export function pavilion(k:Works,p:Tent){
 const {b,low}=k,y=(p.ground??0)+(p.floor??0),f=new Face(b,p.x,y,p.z,p.yaw),L=p.long/2,W=p.wide/2,n=max(1,round(p.long/(p.bay??5))),w=p.long/n,h=profile(p),C=cloth(p.roof),A=alloy(),over=p.over??.12,E=p.eave
 const sides=p.sides??['white','white','white','white'],arch=p.shape==='arch'
 if(p.under??true)roofOver(k.stage.sc,p.x,p.z,p.yaw,L+over,W+over,y+E)
 // The roof. Between two frames the cloth lies a hand lower, and every frame shows as a seam.
 const F=low?0:p.folds??0,sag=low?0:.05*(1+.5*F),nu=low?n:n*(F?22:4),skin=(from:number,to:number,rows:number)=>{
  const lie=(u:number,t:number,lift:number):P3=>{const q=u*n,i=Math.floor(min(q,n-1e-6)),s=q-i,d=sag*sin(PI*s)**.8*(1-t**4)+(F?crease(i,s,t,F):0);return f.at(-L-over+(2*L+2*over)*u,E+h(min(1,abs(t)))-(abs(t)>1?(abs(t)-1)*p.rise*(arch?1.6:1):0)-d+lift,W*t)},P=(u:number,v:number)=>lie(u,from+(to-from)*v,0)
  const old=p.tones?.map(c=>cloth(c));membrane(b,old?(u:number)=>old[Math.floor(lot([Math.floor(u*n*.9999),from>to?1:0,p.x+(from>0?3:0)],6)*old.length)]:C,P,nu,F?rows*3:rows);if(p.under??true)membrane(b,lining(p.inner),(u,v)=>P(1-u,v),low?n:n*4,rows)
  if(p.welds&&!low){
   for(const q of arch?[1,-1]:[from+to>0?1:-1]){const tone=(i:number,k:number)=>{const c=new T.Color(p.tones?p.tones[Math.floor(lot([i,from>to?1:0,p.x+(from>0?3:0)],6)*p.tones.length)]:p.roof??0xf3f3ef);return cloth(c.multiplyScalar(k).getHex())}
   for(let i=0;i<n;i++){
    // They bend where the roof under them bends, or they would lie below it here and there. Two lengths of cloth to a bay, or three. The lap is double and a shade darker, and no bay has it where the next one has.
    const strip=(s:number,w0:number,k:number)=>membrane(b,tone(i,k),(a,v)=>{const s0=max(.03,min(.97,s+(a-.5)*w0/w));return lie((i+s0)/n,q>0?1-v:-v,.006)},1,arch?rows*3:F?rows*8:rows*2),band=(t:number,h0:number,k:number)=>membrane(b,tone(i,k),(a,v)=>lie((i+(F?.03+.94*a:(a<.25?.03+.88*a:a>.75?.09+.88*a:a)))/n,t*q+(.5-v)*h0/W,.004),F?16:4,1)
    strip(.5+.03*(lot([i,q+2,9],3)-.5),.07,.86)
    for(const t of [.36,.70])band(t+.02*(lot([i,q+4,t],3)-.5),.09,.88);
    // Where a purlin lies close under the cloth it takes the light from it: a broad stripe with soft edges.
    for(const t of [.25,.5,.77])for(const [h0,k] of [[.52,.965],[.30,.94],[.16,.92]] as const)band(t,h0,k)
   }
   // The valance: a strip of the same cloth hung in the rail, grey because it faces the ground more than the sky.
   if(arch&&q>0)continue;const o=W+over,v0=E-over*p.rise/W;membrane(b,(u)=>tone(Math.floor((q>0?1-u:u)*n*.9999),.80),(u,v)=>{const x=-L-over+(2*L+2*over)*(q>0?1-u:u);return f.at(x,v0-.01-(.21+.035*abs(sin(x*PI/.42)))*v,q*(o+.012+.02*sin(x*5+v*2)*v))},n*24,2,true)}
  }
 }
 const edge=1+over/W
 if(arch)skin(edge,-edge,low?8:16);else{const m=low?1:p.welds&&!F?6:3;skin(edge,0,m);skin(0,-edge,m)}
 // Portals: posts, rafters, and purlins that carry nothing but keep them upright.
 const m=low?(arch?4:1):arch?7:1,at=(u:number,t:number,d=0):P3=>f.at(u,E+h(abs(t))-d,W*t)
 for(let i=0;i<=n;i++){
  const u=-L+i*w+(i===0?.07:i===n?-.07:0)
  for(const s of [-1,1]){
   f.box(p.post===undefined?A:paint('steel',p.post),u-.06,u+.06,0,E,s*W-(s>0?.2:0),s*W+(s<0?.2:0),'b')
   for(let j=0;j<m;j++)b.bar(A,at(u,s*(1-j/m),.17),at(u,s*(1-(j+1)/m),.17),.1,.2,false)
   if(!low){
    for(let j=0;j<m;j++)b.bar(p.welds?paint('canvas',0xb6babe):white(),at(u,s*(1-j/m),-.012),at(u,s*(1-(j+1)/m),-.012),p.welds?.085:.05,.03,false)
    // Foot plate with its two pegs or bolts, and the strap that keeps the eave down.
    f.box(paint('zinc',0x9aa0a3),u-.16,u+.16,0,.02,s*W-.2,s*W+.2,'b');b.bar(paint('fibre',0x2b2e31),f.at(u,E-.2,s*(W-.22)),f.at(u,E-1.3,s*(W-.08)),.05,.006,false)
   }
  }
  // A tie high up in the gable, where the lamps hang.
  if(!arch&&p.wide>9)b.bar(A,at(u,-.36,.25),at(u,.36,.25),.06,.12,false)
 }
 for(const t of arch?[-.92,-.6,-.25,.25,.6,.92]:[-.97,-.5,0,.5,.97])if(!low||abs(t)>.9||t===0)b.bar(A,at(-L,t,.2),at(L,t,.2),.08,.08,false)
 // Eave rails with the gutter cloth hung in them.
 for(const s of [-1,1]){f.box(white(),-L,L,E-.16,E+.05,s<0?-W-.03:W,s<0?-W:W+.03);if(!low)b.pipe(white(),[f.at(-L-over,E-over*p.rise/W-.02,s*(W+over)),f.at(L+over,E-over*p.rise/W-.02,s*(W+over))],.028,6)}
 // Walls. g looks out of a side, half is half its length, tops give the height over u.
 const wall=(g:Face,half:number,row:Bays,bays:number)=>{
  const d=2*half/bays,H=E-.14
  for(let i=0;i<bays;i++){
   const kind=typeof row==='string'?row:row[i%row.length],a=-half+i*d+.07,c=a+d-.14,mid=(a+c)/2
   if(kind==='white'||kind==='window'){
    if(low){g.sheet(C,a-.07,.02,c+.07,H,-.02,'v');b.quad(within(p.inner),g.at(c+.07,.02,-.04),g.at(a-.07,.02,-.04),g.at(a-.07,H,-.04),g.at(c+.07,H,-.04),g.way(0,1))}
    else{
     // The cloth of a wall runs in a groove of every post and is pegged at the foot. Between them the air pushes it out in one bay and in in the
     // next, it lies in slack folds over the floor, and in the middle two lengths are welded over each other.
     const out=(lot([i,round(half*10),round(p.z)],5)-.42)*(kind==='window'?.05:.17),lie=(u:number,v:number,back=0):P3=>g.at(a-.07+(c-a+.14)*u,.02+(H-.02)*v,-.02-back+min(kind==='window'?.0:1,out*sin(PI*u)**.7*(4*v*(1-v)+.35*(1-v))**.6+.016*sin(u*15+i*2.1)*(1-v)**3+.006*sin(u*31+v*5+i)*v**2))
     membrane(b,C,(u,v)=>lie(u,v),6,4,false,'v');membrane(b,within(p.inner),(u,v)=>lie(1-u,v,.02),6,4,false,'v')
     const S=paint('canvas',0xd5d4cd);for(const u of kind==='window'?[]:[.5])for(let j=0;j<4;j++){const e=.022/(c-a);b.quad(S,...[[u-e,j/4],[u+e,j/4],[u+e,(j+1)/4],[u-e,(j+1)/4]].map(([x,y])=>{const q=lie(x,y),n=g.at(0,0,.006),z=g.at(0,0,0);return [q[0]+n[0]-z[0],q[1],q[2]+n[2]-z[2]]}) as unknown as [P3,P3,P3,P3],g.way(0,1))}
     g.box(white(),a-.12,a-.02,.0,H,-.07,.012,'kbt')
    }
    if(kind==='window'){
     // A clear window with a round head and welded bars, as every hired wall has it.
     const wv=min(1.35,(c-a)*.36),v0=.95,v1=min(H-.75,v0+1.5),G=paint('glass',0x5b6a70),N=low?4:8,pt=(q:number,o:number):P3=>g.at(mid-wv*cos(PI*q),v1+wv*.42*sin(PI*q),o)
     g.sheet(G,mid-wv,v0,mid+wv,v1,.0);for(let j=0;j<N;j++)b.tri(G,g.at(mid,v1,0),pt((j+1)/N,0),pt(j/N,0),g.way(1,0))
     if(!low){for(const q of [-1,-.34,.34,1])g.box(C,mid+q*wv-.03,mid+q*wv+.03,v0,v1+(abs(q)<1?wv*.36:0),0,.012,'k');for(const v of [v0,(v0+v1)/2,v1])g.box(C,mid-wv,mid+wv,v-.03,v+.03,0,.013,'k')}
    }
   }else if(kind==='glass'||kind==='room'){
    // Two panes to a bay, a rail over the doors, panes over it.
    const cols=max(1,round((c-a)/2.45)),cw=(c-a)/cols,door=min(2.5,H-.35),F=white()
    for(let j=0;j<cols;j++){
     const u0=a+j*cw,u1=u0+cw,hang=(v0:number,v1:number)=>{if(kind==='room'){const q=new T.Group();q.position.set(...g.at((u0+u1)/2,(v0+v1)/2,-.05));q.rotation.y=g.yaw;k.rooms.add(q);pane(q,0x5d747c,0,0,0,cw-.1,v1-v0,.02)}else clear(k.glass,...g.at((u0+u1)/2,(v0+v1)/2,-.05),cw-.1,v1-v0,g.yaw)}
     hang(.06,door);if(H-door>.35)hang(door+.09,H)
     g.box(F,u0-.045,u0+.045,0,H,-.09,.02,low?'kb':'b');g.box(F,u0,u1,door,door+.09,-.08,.015,'lr');g.box(F,u0,u1,0,.07,-.08,.015,'lrb')
     if(!low&&(i*3+j)%(p.doors??4)===1){for(const s of [-1,1])b.pipe(paint('zinc',0xa8adb0),[g.at((u0+u1)/2+s*.09,.95,.02),g.at((u0+u1)/2+s*.09,.95,.07),g.at((u0+u1)/2+s*.09,1.35,.07),g.at((u0+u1)/2+s*.09,1.35,.02)],.014,5);g.box(F,(u0+u1)/2-.05,(u0+u1)/2+.05,0,door,-.07,.0,'kb')}
    }
    g.box(F,c-.045,c+.045,0,H,-.09,.02,low?'kb':'b')
   }else if(kind==='knee'){g.sheet(C,a-.07,.02,c+.07,1.05,-.02,'v');g.box(white(),a-.07,c+.07,1.02,1.09,-.05,.02,'lr')}
   else if(kind==='rail')railing(k,g,a-.07,c+.07,0,-.12,p.rail)
   // Where a wall is open its curtain hangs rolled up under the eave or tied to the post.
   if(!low&&!(p.tied&&g===front)&&(kind==='open'||kind==='rail'||kind==='knee')){if((i*7+round(abs(p.x)))%3)b.pipe(C,[g.at(a,H-.02,-.16),g.at(mid,H-.07,-.16),g.at(c,H-.02,-.16)],.085,6);else b.pipe(C,[g.at(a+.05,H,-.14),g.at(a+.1,H*.6,-.15),g.at(a+.03,1.3,-.13),g.at(a+.12,.25,-.17)],.11,6,.07)}
  }
 }
 const front=new Face(b,...f.at(0,0,W),f.yaw),back=new Face(b,...f.at(0,0,-W),f.yaw+PI),right=new Face(b,...f.at(L,0,0),f.yaw+PI/2),left=new Face(b,...f.at(-L,0,0),f.yaw-PI/2),across=max(2,round(p.wide/5))
 wall(front,L,sides[0],n);if(p.tied&&!low)for(let i=0;i<=n;i++)curtains(b,front,-L+i*w,E-.16,i===0?0:-1,i===n?0:1,i+p.x,p.tones)
 wall(back,L,sides[2],n);wall(right,W,sides[1],across);wall(left,W,sides[3],across)
 // The ends over the eave: cloth or panes between the posts of the gable.
 for(const [s,g] of [[1,right],[-1,left]] as const){
  const kind=p.gable?.[s>0?0:1]??'white',N=arch?(low?10:20):2,hp=(q:number)=>E+h(abs(q))-.02
  g.box(white(),-W,W,E-.14,E+.0,-.08,.02,'lr')
  // Cloth in a gable is held by the posts behind it: between two of them it hangs a little in or out, each bay in its own way, it is lapped at
  // every post and once between, and its foot has a hem. A white end without any of that is a sheet of paper.
  const sewn=kind==='white'&&!low;if(sewn){
   const bay=(u:number)=>min(across-1e-6,max(0,u*across)),lie=(u:number,v:number,lift=0):P3=>{const q=-1+2*u,i=Math.floor(bay(u)),c=bay(u)-i,H=max(.02,hp(q)-E),a=.11*(lot([i,s,round(p.x)],3)-.38),r=.010*sin(u*across*19+i)*(1-v)**3*min(1,H/.8);return g.at(W*q,E+H*v,-.01+lift+min(1,H/1.4)*(a*sin(PI*c)**.7*(4*v*(1-v))**.6+r))}
   const dim=(k:number)=>cloth(new T.Color(p.roof??0xf3f3ef).multiplyScalar(k).getHex()),lap=(u:number,wide:number,k:number)=>membrane(b,dim(k),(a,v)=>lie(u+(a-.5)*wide/(2*W),.01+.98*v,.007),1,6)
   membrane(b,C,(u,v)=>lie(u,v),across*8,6);for(let i=0;i<across;i++){if(i)lap(i/across,.10,.74);lap((i+.5+.06*(lot([i,s,4],2)-.5))/across,.06,.84)}
   for(let i=0;i<across;i++)membrane(b,dim(.80),(u,v)=>{const q=(i+.01+.98*u)/across;return lie(q,min(.9,.09/max(.1,hp(-1+2*q)-E))*v,.008)},6,1)
  }
  if(kind!=='open')for(let j=0;j<N;j++){const q0=-1+2*j/N,q1=-1+2*(j+1)/N,M=kind==='glass'?paint('glass',0x4f5f66):C;for(const [d,e] of [[-.01,1],[-.04,-1]]){if(sewn&&e>0)continue;const Q:[P3,P3,P3,P3]=[g.at(W*q0,E,d),g.at(W*q1,E,d),g.at(W*q1,hp(q1),d),g.at(W*q0,hp(q0),d)];if(e>0)b.quad(M,...Q,g.way(0,1));else b.quad(M===C?within():M,Q[1],Q[0],Q[3],Q[2],g.way(0,1))}}
  for(let j=1;j<across;j++){const q=-1+2*j/across;g.box(A,W*q-.05,W*q+.05,0,E+h(abs(q))-.12,-.2,-.06,'b')}
  // The edge of the cloth over the end.
  for(let j=0;j<(arch?N:2);j++){const c=arch?N:2,q0=-1+2*j/c,q1=-1+2*(j+1)/c;b.bar(white(),g.at(W*q0*edge,hp(q0)-.02-(abs(q0)===1?over*p.rise/W:0),over),g.at(W*q1*edge,hp(q1)-.02-(abs(q1)===1?over*p.rise/W:0),over),.05,.09,false)}
 }
 for(const q of p.sign??[]){
  const g=q.end>0?right:left,px=min(1024,round(q.wide*90)),py=round(px*q.h/q.wide),pic=k.cloth.face('tent'+q.text+q.face,px,py,q.draw??words(q.text,'#efefeb',q.ink,q.face,.7)),v=E+p.rise*(q.up??(arch?.34:.30))
  /* before the belly of the sewn cloth */const o=!low&&(p.gable?.[q.end>0?0:1]??'white')==='white'?.085:.012;k.cloth.quad(g.at(-q.wide/2,v-q.h/2,o),g.at(q.wide/2,v-q.h/2,o),g.at(q.wide/2,v+q.h/2,o),g.at(-q.wide/2,v+q.h/2,o),pic)
 }
 // The floor on its feet, with a skirt that hides them.
 if(p.floor){const S=paint('timber',p.skirt??0xe9e7df);f.box(S,-L-.06,L+.06,-p.floor,-.04,-W-.06,W+.06,'bt');f.box(paint('timber',p.deck??0x8d8a83),-L-.08,L+.08,-.05,0,-W-.08,W+.08,'b')}
 else if(p.deck!==undefined)f.box(paint('timber',p.deck),-L,L,0,.06,-W,W,'b')
 // Light under it: what comes in through the open sides, and a little through the cloth.
 const gone=(kind:Side)=>kind==='open'||kind==='rail'?1:kind==='knee'||kind==='glass'||kind==='room'?.62:kind==='window'?.25:.04,through=sides.map(q=>typeof q==='string'?gone(q):q.reduce((a,x)=>a+gone(x),0)/q.length),c=cos(p.yaw),s=sin(p.yaw)
 k.shades.push((X,Y,Z,ny)=>{
  const dx=X-p.x,dz=Z-p.z,u=c*dx-s*dz,o=s*dx+c*dz;if(abs(u)>L-.005||abs(o)>W-.005||Y<y-.02)return
  const top=y+E+h(abs(o)/W);if(Y>top+.3||Y>top-.12&&ny>.02)return
  const d=[W-o,L-u,W+o,L+u],q=through.reduce((a,t,i)=>a+t*.62*exp(-max(0,d[i])/(E*.95)),0)
  return min(.92,(ny<-.2?.20:p.clear??.10)+q*(ny<-.2?.8:1))
 })
 return {f,front,right,back,left,y}
}
// A pair of curtains at a post: hung along the rail, gathered by a strap at the height of a table and falling open below it.
// Bound at one post higher than at the next; the cloth is as old as the roof, and out of one pair in five the wind has pulled a tail.
function curtains(b:Body,g:Face,u:number,H:number,from:number,to:number,seed:number,tones?:readonly number[]){
 const C=cloth(tones?.[Math.floor(lot([seed,7,3])*tones.length)]),t=(tones?1.35:1.05)+(tones?.5:.14)*(lot([seed,1,2])-.5),full=tones?.30+.16*lot([seed,3,8]):.52,wide=(v:number)=>v>t?.10+full*((v-t)/(H-t))**1.7:.10+(tones?.10+.26*lot([seed,5,5])**3:.16)*((t-v)/t)**.7
 for(const s of [-1,1])if(s<0?from:to){const q=1+.22*(lot([seed,s,4])-.5);membrane(b,C,(a,c)=>{const v=H-(H-.04)*c,k=.035+.03*wide(v);return g.at(u+s*(.05+wide(v)*q*a),v,.03+k*sin(a*PI*7+s)+.02*sin(c*5+seed))},14,7,true,'v')}
 g.box(C,u-.17,u+.17,t-.035,t+.035,-.03,.085,'')
}
// A railing of upright bars, black as most of them are.
export function railing(k:Works,g:Face,u0:number,u1:number,v:number,o:number,colour=0x1b1d1f,h=1.07,gap=.115){
 const {b,low}=k,m=paint('steel',colour),n=max(1,round((u1-u0)/1.85)),d=(u1-u0)/n
 for(let i=0;i<=n;i++)g.box(m,u0+i*d-.025,u0+i*d+.025,v,v+h,o-.025,o+.025,'b')
 g.box(m,u0,u1,v+h-.03,v+h+.012,o-.03,o+.03,'lr');g.box(m,u0,u1,v+.09,v+.12,o-.015,o+.015,'lr')
 const c=max(2,round(d/(low?gap*2.5:gap)));for(let i=0;i<n;i++)for(let j=1;j<c;j++){const u=u0+i*d+j*d/c;if(low)b.leaf(m,g.at(u-.008,v+.1,o),g.at(u+.008,v+.1,o),g.at(u+.008,v+h-.02,o),g.at(u-.008,v+h-.02,o),g.way(0,1));else g.box(m,u-.008,u+.008,v+.1,v+h-.02,o-.008,o+.008,'tb')}
}
// A pole tent: one mast under each peak, cloth that hangs between them and is drawn down to low side poles.
export type Peaks={x:number,z:number,yaw:number,long:number,wide:number,eave:number,rise:number,n:number,ground?:number,colour?:number,guys?:boolean,sides?:boolean,rows?:number,steep?:number}
export function peaks(k:Works,p:Peaks){
 const {b,low}=k,y=p.ground??0,f=new Face(b,p.x,y,p.z,p.yaw),L=p.long/2,W=p.wide/2,pitch=p.long/p.n,rows=p.rows??1,deep=p.wide/rows,C=cloth(p.colour),power=p.steep??1.75
 // How high the cloth hangs: a cone that sags to the nearest mast, a saddle between two, a scallop along the edge.
 const height=(u:number,o:number)=>{
  const a=abs(((u+L)/pitch)%1-.5)*2,c=rows>1?abs(((o+W)/deep)%1-.5)*2:abs(o)/W,edge=max(abs(o)/W,abs(u)/L),d=min(1,(((a*.80)**3)+((c*(rows>1?.80:1))**3))**(1/3)),rim=1-min(1,max(0,edge-.72)/.28)**2
  // Towards the ends and over several rows the cone has to come down to the side poles.
  const q=(1-d)**power*(rows>1||abs(u)>L-pitch/2?rim:1)
  return p.eave+p.rise*q-.06*(1-q)*sin(PI*min(1,a))*(1-c)
 }
 const nu=p.n*(low?6:14),nv=rows*(low?6:14)
 {const P=(u:number,v:number)=>{const U=-L+2*L*u,O=W-2*W*v;return f.at(U,height(min(L-1e-4,max(1e-4-L,U)),min(W-1e-4,max(1e-4-W,O))),O)};membrane(b,C,P,nu,nv);membrane(b,lining(),(u,v)=>P(1-u,v),nu,nv)}
 const pole=paint('timber',0xd9d5c8),A=alloy()
 for(let i=0;i<p.n;i++)for(let j=0;j<rows;j++){const u=-L+(i+.5)*pitch,o=-W+(j+.5)*deep;b.pipe(pole,[f.at(u,0,o),f.at(u,p.eave+p.rise-.04,o)],.055,low?5:8);b.turn(white(),...((q:P3)=>[q[0],q[2]] as const)(f.at(u,0,o)),[[.30,y+p.eave+p.rise-.35],[.10,y+p.eave+p.rise+.02],[.03,y+p.eave+p.rise+.16],[0,y+p.eave+p.rise+.17]],low?5:9)}
 // Side poles, the valance between them, guy lines to their pegs.
 const rim:[number,number][]=[];for(let i=0;i<=p.n*2;i++)for(const s of [-1,1])rim.push([-L+i*pitch/2,s*W]);for(let j=1;j<rows*2+1;j++)for(const s of [-1,1])rim.push([s*L,-W+j*deep/2*(rows*2)/(rows*2+1)])
 for(const [u,o] of rim){
  b.pipe(A,[f.at(u,0,o),f.at(u,p.eave+.02,o)],.03,low?4:6)
  if(!low&&p.guys!==false){const gu=abs(abs(u)-L)<.01?Math.sign(u):0,go=abs(abs(o)-W)<.01?Math.sign(o):0;b.pipe(paint('fibre',0xe5e3da),[f.at(u,p.eave,o),f.at(u+gu*1.3,-y+.05,o+go*1.3)],.011,4);b.pipe(paint('steel',0x55504a),[f.at(u+gu*1.3,0,o+go*1.3),f.at(u+gu*1.22,.22,o+go*1.22)],.014,4)}
 }
 const hem=(a:[number,number],c:[number,number],n:number)=>{for(let i=0;i<n;i++){const P=(t:number):[number,number]=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t],[u0,o0]=P(i/n),[u1,o1]=P((i+1)/n);b.leaf(C,f.at(u0,p.eave-.24,o0),f.at(u1,p.eave-.24,o1),f.at(u1,p.eave+.01,o1),f.at(u0,p.eave+.01,o0),f.way(0,1))}}
 for(const s of [-1,1]){hem([-L,s*W],[L,s*W],p.n*2);hem([s*L,-W],[s*L,W],rows*2)}
 const c=cos(p.yaw),s=sin(p.yaw)
 k.shades.push((X,Y,Z,ny)=>{const dx=X-p.x,dz=Z-p.z,u=c*dx-s*dz,o=s*dx+c*dz;if(abs(u)>L-.03||abs(o)>W-.03||Y<y)return;const top=y+height(u,o);if(Y>top+.4||ny>.02&&Y>top-.12)return;return min(.9,.24+.5*exp(-min(W-abs(o),L-abs(u))/2.4))})
 return {f,height}
}
