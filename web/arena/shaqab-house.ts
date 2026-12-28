// The right side of the ring at Al Shaqab, where the lounges are: a walk of grey pavers behind the boards with a low
// white terrace on it, full of tables; ten rows and more of seats; and over the last of them three white frames like
// screens of old television sets, each two floors of glass high. And the long house at the far end.
// Everything was measured on photographs: arenas/real/doha/venue.md.
import * as T from 'three'
import {rand} from '../mesh'
import type {Body,P3} from './body'
import {along} from './body'
import type {Stage} from './real/stage'
import {tribune,type Block} from './real/tribune'
import {Glow,ceiling,see} from './shaqab-roof'
import type {Put} from './shaqab-signs'
import {paint} from './surfaces'

const {PI,sin,cos,round,abs,max,min,hypot}=Math
type Guest=(x:number,y:number,z:number,yaw:number,shade:number,seated?:boolean)=>void
export const guests=(s:Stage,seed:number)=>{const r=rand(seed);return {r,guest:((x,y,z,yaw,shade,seated=true)=>s.guests.push({x,y,z,yaw,size:1,width:1,kind:0,shirt:0,phase:r()*6.28,lean:0,shade,row:0,seated} as Stage['guests'][number])) as Guest}}
// A rail of brushed steel with a thick oak hand rail, as it runs all over the ground.
export function handrail(b:Body,p:P3,q:P3,low:boolean,h=1.05){
 const l=hypot(q[0]-p[0],q[2]-p[2]),n=max(1,round(l/(low?6:2.2))),steel=paint('zinc',0xa9abad),oak=paint('timber',0xa9713f),at=(t:number,v:number):P3=>{const a=along(p,q,t);return [a[0],a[1]+v,a[2]]}
 b.pipe(oak,[at(0,h),at(1,h)],.055,low?4:7);for(const v of low?[.45]:[.72,.46,.20])b.bar(steel,at(0,v),at(1,v),.022,.022,false);for(let i=0;i<=n;i++)b.bar(steel,at(i/n,0),at(i/n,h-.05),.05,.025,false)
}
// ---- The three frames: where each begins and ends along the ring
const frames=[[-55.4,-18.5],[-17.4,6.8],[8.3,45]] as const,front=53.2,foot=9.6,head=22.45
export function lounges(s:Stage,b:Body,g:Glow){
 const {low}=s,{r,guest}=guests(s,7117),shell=paint('render',0xdedcd6),pale=paint('stone',0xb9b1a2),dark=paint('render',0x15151a),floor=paint('stone',0x6d655c),jade=paint('sheet',0xa9c0b7),mullion=paint('steel',0x8f9694),hide=paint('canvas',0x6a5f49)
 const lamps:{at:P3,aim:P3}[]=[],panes:P3[][]=[]
 for(const [f,[z0,z1]] of frames.entries()){
  // The frame: a rounded band of white, a metre wide, that stands out from the wall behind it.
  const ring=(inset:number,x:number,rad:number)=>{const out:P3[]=[],Z0=z0+inset,Z1=z1-inset,Y0=foot+inset,Y1=head-inset*(inset>.5?1.75:1),n=low?3:6;for(const [cz,cy,a0] of [[Z1-rad,Y1-rad,0],[Z0+rad,Y1-rad,PI/2],[Z0+rad,Y0+rad,PI],[Z1-rad,Y0+rad,PI*1.5]])for(let i=0;i<=n;i++){const a=a0+i*PI/2/n;out.push([x,cy+rad*sin(a),cz+rad*cos(a)])}return out}
  const loops=[ring(-.05,front+4.6,1.9),ring(0,front+.5,1.9),ring(.16,front+.08,1.8),ring(.42,front,1.6),ring(.82,front+.10,1.2),ring(.98,front+.95,1.1)],n=loops[0].length
  for(let j=1;j<loops.length;j++)for(let i=0;i<n;i++){const k=(i+1)%n,A=loops[j-1][i],B=loops[j-1][k],C=loops[j][k],D=loops[j][i],m:P3=[(A[0]+C[0])/2,(A[1]+C[1])/2,(A[2]+C[2])/2],mid:P3=[front+2,(foot+head)/2,(z0+z1)/2],out=j<4;see(b,shell,A,B,C,D,out?[m[0]-8,m[1]+(m[1]-mid[1])*2,m[2]+(m[2]-mid[2])]:[m[0]-3,mid[1],mid[2]])}
  // Four banks of lamps let into the head of it.
  for(let i=0;i<(f===1?2:4);i++){const z=z0+(z1-z0)*(i+.62)/(f===1?2.2:4.2);for(let k=0;k<4;k++)lamps.push({at:[front-.12,head-.62,z+(k-1.5)*.62],aim:[5,0,z*.7]})}
  // ---- What is behind the glass: two floors, each a step lower at the front, with chairs and tables.
  const x0=front+1.1,x1=front+8.6,a=z0+1,c=z1-1,H=(head-.98*1.75-foot-.98)/2
  for(const level of [0,1]){
   const y=foot+.98+level*H,top=y+H-1.25,Y=y+.25
   see(b,floor,[x0,Y,a],[x1,Y,a],[x1,Y,c],[x0,Y,c],[x0,99,0]);see(b,paint('render',0x8b8590),[x0,top,a],[x1,top,a],[x1,top,c],[x0,top,c],[x0,-50,0])
   for(const z of [a,c])see(b,paint('render',0x8f8f93),[x0,y,z],[x1,y,z],[x1,top,z],[x0,top,z],[x0,y,(a+c)/2])
   // Pale green glass between the floors, which hides ducts and slabs.
   b.leaf(jade,[x0-.12,top,a],[x0-.12,top,c],[x0-.12,y+H,c],[x0-.12,y+H,a]);if(!low)for(let z=a+1.9;z<c;z+=1.9)b.bar(mullion,[x0-.16,y,z],[x0-.16,y+H,z],.05,.09,false)
   // Its back wall. For the week of the show a row of lamps under the ceiling washes most of it with magenta, brightest at the
   // top; below stand sofas and high tables in the dark. Some rooms keep their own light: pale walls, oak, a bar.
   const k=round((c-a)/4.4),band=top-1.15,rooms=[[.10,.06],[.12,.94],[.05,.05]][f][level];let own=0,kept=false
   for(let i=0;i<k;i++){
    const p=a+(c-a)*i/k,q=a+(c-a)*(i+1)/k;if(own--<=0){kept=f===2&&i>k*.60?r()<.92:r()<rooms;own=1+Math.floor(r()*2)}
    const v=.92+.2*r(),oak=kept&&r()<(f===1&&level?.10:.45),far=x1-(kept?1.2*r():.6*r()),lit_=(y0:number,y1:number,lo:P3,hi:P3)=>g.quad([[far,y0,p],[far,y0,q],[far,y1,q],[far,y1,p]],[lo,lo,hi,hi]),m=(c_:P3,w=v):P3=>[c_[0]*w,c_[1]*w,c_[2]*w]
    if(kept){lit_(Y,band,m(oak?[.07,.045,.028]:[.11,.12,.11]),m(oak?[.16,.105,.065]:[.22,.235,.22]));lit_(band,top,m(oak?[.16,.105,.065]:[.22,.235,.22]),m(oak?[.34,.24,.14]:[.46,.50,.46]))}
    else{lit_(Y,band,m([.060,.020,.080]),m([.30,.045,.38]));lit_(band,top-.35,m([.34,.05,.43]),m([.78,.095,1.0]));lit_(top-.35,top,m([.62,.066,.80]),m([1.4,.19,1.65]))
     // It runs out over the ceiling as well, down to nothing at the glass.
     g.quad([[far,top-.015,p],[far,top-.015,q],[x0+1.2,top-.015,q],[x0+1.2,top-.015,p]],[m([.52,.062,.66]),m([.52,.062,.66]),m([.06,.022,.08]),m([.06,.022,.08])])}
    // Lamps of pleated paper on the low tables and over the bar.
    if(r()<.55){const z=p+(q-p)*(.2+.6*r()),w=.13+.07*r(),h=.34+.26*r(),y=r()<.6?Y+1.15:top-1.0;g.quad([[far-.5,y,z-w],[far-.5,y,z+w],[far-.5,y+h,z+w],[far-.5,y+h,z-w]],[[1.5,1.15,.70],[1.5,1.15,.70],[1.9,1.6,1.15],[1.9,1.6,1.15]])}
    if(low)continue
    if(oak)g.quad([[far-.05,Y+1.0,p+.7],[far-.05,Y+1.0,p+1.9],[far-.05,Y+1.7,p+1.9],[far-.05,Y+1.7,p+.7]],[[.8,.58,.32]])
    // Sofas with their backs to the light, a round table, a plant.
    for(let z=p+.2;z<q-.8;){const w=.7+1.5*r(),h=.42+.5*r();b.slab(paint('canvas',r()<.6?0x4a4650:0x8d8878),far-1.2-1.6*r(),Y+h/2,z+w/2,.8,h,w,'b');z+=w+.2+.9*r()}
    for(let e=0;e<2;e++){const z=p+(q-p)*(e+.3+.4*r())/2;g.quad([[x0+1.6+e,top-.02,z-.09],[x0+1.8+e,top-.02,z-.09],[x0+1.8+e,top-.02,z+.09],[x0+1.6+e,top-.02,z+.09]],[[1.7,1.45,1.05]])}
    // A pillar every second room, and televisions under the ceiling, seen from behind.
    if(i%2)b.slab(paint('render',0x8f9094),x0+3.4,(Y+top)/2,p,.42,top-Y,.42,'kfb')
    if(r()<.5)b.slab(dark,x0+.5,top-.50,p+(q-p)*(.3+.4*r()),.12,.78,1.36)
   }
   // Chairs of pale hide in rows at the glass, each row a step up, a gap for the way every few metres. The public sits in
   // groups of friends: where one room is full the next one is empty.
   for(let d=0;d<(level?2:3);d++){const x=x0+1.0+1.05*d,Y0=y+.25+.30*d;b.slab(floor,x+.1,Y0-.17,(a+c)/2,1.06,.34,c-a-.6,'b')
    for(let z=a+.8,n=0;z<c-.8;z+=.70,n++){if(n%11===10){z+=.5;continue}
     const crowd=.5+.5*sin(z*.41+f*2.1+level*2.6)*cos(z*.17+level*1.3+f),q=r();if(!low){b.slab(hide,x+.05,Y0+.25,z,.56,.42,.54,'b');b.slab(hide,x+.32,Y0+.58,z,.13,.56,.55,'b')}
     if(q<(level?.12+.72*crowd*crowd:.34+.62*crowd))guest(x,Y0+.02,z,-PI/2+.35*(r()-.5),.36)}}
   for(let i=0;i<(level?7:12);i++)guest(x0+4.4+2.4*r(),Y,a+1+(c-a-2)*r(),r()<.5?-PI/2+.8*(r()-.5):r()*6.28,.26,false)
   panes.push([[x0-.05,y,a],[x0-.05,y,c],[x0-.05,top,c],[x0-.05,top,a]])
  }
 }
 // ---- The house they are fixed to: pale stone, and over them a set-back storey that carries the roof
 const W=front+4.7
 for(const [y0,y1,z0,z1,x] of [[foot-1.6,foot+.4,-52,42,W+4],[head-.4,27.2,-49.2,38.6,W]] as const){const n=low?6:20;for(let i=0;i<n;i++){const a=z0+(z1-z0)*i/n,c=z0+(z1-z0)*(i+1)/n,q=1-.05*((i*3)%4)/3;b.hue=[q,q,q];see(b,pale,[x,y0,a+.01],[x,y0,c-.01],[x,y1,c-.01],[x,y1,a+.01],[0,y0,0]);b.hue=undefined}}
 see(b,pale,[W,27.2,-49.2],[W+6,27.2,-49.2],[W+6,27.2,38.6],[W,27.2,38.6],[0,90,0]);see(b,dark,[W-.02,24.4,-30],[W-.02,24.4,19],[W-.02,25.6,19],[W-.02,25.6,-30],[0,20,0])
 // Behind the arch of steel the house goes on: a wall of dull sheets up to the roof, posts before it, two walks for whoever
 // looks after the lamps. No sky shows there on any photograph.
 {const X=W+5.4,wall=paint('sheet',0x8a8a99),line=paint('steel',0xb7b9bc),n=low?8:22,h=(z:number)=>ceiling(X,z)-.05
  for(let i=0;i<n;i++){const a=-56+102*i/n,c=-56+102*(i+1)/n,q=.80+.16*(((i*7)%5)/4);b.hue=[q,q,q];see(b,wall,[X,26,a],[X,26,c],[X,h(c),c],[X,h(a),a],[0,30,0]);b.hue=undefined;if(!low)b.bar(line,[X-.2,27,a],[X-.2,h(a),a],.14,.14,false)}
  if(!low)for(const y of [28.7,30.1])for(let i=0;i<n;i++){const a=-56+102*i/n,c=-56+102*(i+1)/n;if(min(h(a),h(c))>y+.3){b.bar(line,[X-.5,y,a],[X-.5,y,c],.07,.12,false);b.bar(line,[X-.5,y+.9,a],[X-.5,y+.9,c],.05,.05,false)}}}
 for(const z of [-18,7.5])b.slab(pale,front+2.4,(foot+head)/2,z,3.6,head-foot-.4,z<-10?1.3:1.7,'kf')
 // Below the frames: the ceiling with its small lamps, a strip of amber light, round columns.
 see(b,shell,[front+.6,foot-.05,-54],[W+4,foot-.05,-54],[W+4,foot-.05,43.4],[front+.6,foot-.05,43.4],[0,-40,0])
 for(const [z0,z1] of [[-49,-21],[10,38.6]] as const)g.quad([[W+3.9,foot-.95,z0],[W+3.9,foot-.95,z1],[W+3.9,foot-.12,z1],[W+3.9,foot-.12,z0]],[[1.05,.42,.09],[1.05,.42,.09],[.42,.15,.03],[.42,.15,.03]])
 if(!low)for(let z=-52;z<43;z+=3.4)g.quad([[front+2.2,foot-.07,z],[front+2.42,foot-.07,z],[front+2.42,foot-.07,z+.22],[front+2.2,foot-.07,z+.22]],[[1.6,1.1,.6]])
 for(const z of [-48.6,-17.9,-6,7.6,38.2])b.pipe(shell,[[front+3.4,0,z],[front+3.4,foot,z]],.62,low?8:14)
 // At both ends of the house a net of glass and dark steel slopes down to the ground.
 for(const [z,s] of [[-56.4,-1],[46,1]] as const){const p=(x:number,t:number):P3=>[x,21.5*(1-t)+.2,z+s*(1+11.2*t)],st=paint('steel',0xc3c7c8),n=low?5:11;b.leaf(paint('glass',0x56646a),p(54.6,0),p(74,0),p(74,1),p(54.6,1));for(let i=0;i<=n;i++)b.bar(st,[p(54.5,i/n)[0],p(54.5,i/n)[1],p(54.5,i/n)[2]],p(74,i/n),.09,.14,false);for(let i=0;i<(low?4:9);i++)b.bar(st,p(54.5+i*2.4,0),p(54.5+i*2.4,1),.09,.14,false);b.leaf(paint('stone',0xc6b394),[52,0,z+s*1],[52,4.2,z+s*1],[52,4.2,z+s*9],[52,0,z+s*9]);b.leaf(paint('stone',0xc6b394),[52,4.2,z+s*1],[60,4.2,z+s*1],[60,4.2,z+s*9],[52,4.2,z+s*9])}
 return {lamps,panes}
}
// The glass itself, one draw: thin, a little green, with the lamps of the other side in it.
export function glazing(list:readonly P3[][]){
 const p:number[]=[],n:number[]=[];for(const q of list)for(const i of [0,1,2,0,2,3]){p.push(...q[i]);n.push(-1,0,0)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x93a9ab,transparent:true,opacity:.15,roughness:.10,metalness:0,depthWrite:false,side:T.DoubleSide}));m.name='Glass of the lounges';m.userData.whole=true;m.renderOrder=3;return m
}
// ---- The rows below them, and those on the other side
const row=50.2
const holed=(k:number,t:number)=>Math.abs(t-(k?.735:.33))<.1
export function seats(s:Stage,b:Body){
 const way=(k:number,rows:readonly [number,number])=>({from:k-.016,to:k+.016,row:rows[0],last:rows[1]}),blocks:Block[]=[
  // Right: thirteen rows on both sides of the box in the middle.
  {front:[[row,-54.4],[row,-13.8]],back:[[row+10.4,-54.4],[row+10.4,-13.8]],y:2.1,rows:13,rise:.5,stairs:[.015,.215,.43,.64,.85,.985],holes:[way(.33,[8,12])],full:(_t,q)=>q>11?.86:.955,shade:(_t,q)=>.56-.012*q,cheeks:[true,true]},
  {front:[[row,2.4],[row,44.6]],back:[[row+10.4,2.4],[row+10.4,44.6]],y:2.1,rows:13,rise:.5,stairs:[.015,.21,.42,.63,.84,.985],holes:[way(.735,[8,12])],full:(_t,q)=>q>11?.84:.95,shade:(_t,q)=>.56-.012*q,cheeks:[true,true]},
  // The box: four rows of wide chairs over a pale wall, and behind them a floor on which people stand.
  {front:[[row+.9,-12.7],[row+.9,1.3]],back:[[row+4.1,-12.7],[row+4.1,1.3]],y:3.3,rows:4,rise:.42,stairs:[.5],pitch:.62,full:.92,shade:.62},
  // Left: eight rows under the shell, on both sides of the stand of the jury. Towards the gate the boxes take their place.
  {front:[[-44.4,-9.8],[-44.4,-50.4]],back:[[-51,-9.8],[-51,-50.4]],y:2.5,rows:8,rise:.38,stairs:[.012,.20,.39,.58,.77,.985],full:(t,q)=>t>.8?.62:q>6?.74:.9,shade:.98,cheeks:[true,true]},
  {front:[[-44.4,12.6],[-44.4,-1.4]],back:[[-51,12.6],[-51,-1.4]],y:2.5,rows:8,rise:.38,stairs:[.03,.5,.965],full:.88,shade:.98,cheeks:[true,true]},
  // Behind the boxes one still sees the last three rows of them.
  {front:[[-48.6,41],[-48.6,13.6]],back:[[-51,41],[-51,13.6]],y:4.7,rows:3,rise:.38,stairs:[.02,.33,.66,.98],full:.55,shade:.9,cheeks:[true,true]}
 ]
 // Every fourth row has a rail of oak on glass before it.
 for(const k of [0,1]){const q=blocks[k],z0=q.front[0][1],z1=q.front[1][1],cut=q.stairs as readonly number[];for(const i of [4,8])for(let j=1;j<cut.length;j++){const x=row+.8*i+.03,y=2.1+.5*i,a=z0+(z1-z0)*(cut[j-1]+.018),c=z0+(z1-z0)*(cut[j]-.018);if(i===8&&holed(k,(cut[j-1]+cut[j])/2))continue;handrail(b,[x,y,a],[x,y,c],s.low,.62)}}
 tribune(s,b,blocks,{seat:0x5b655c,step:0x5f605e,riser:0x545553,stair:0x84847f,nose:0xb0afa9,cheek:0xc9c4ba,rail:0x9da0a2})
}
// ---- The walk behind the boards, with the terrace of tables on it
export function walk(s:Stage,b:Body,g:Glow,put:Put){
 const {low}=s,{r,guest}=guests(s,4711),paver=paint('precast',0x8f8a84),white=paint('render',0xe4e1da),deck=paint('timber',0xb9b4aa),stone=paint('stone',0xc9bfae),steel=paint('zinc',0xa9abad),dark=paint('render',0x1b1b1f),green=paint('fibre',0x2c4a26),chair=paint('timber',0x8a6844),blue=paint('steel',0x3c86a8)
 b.quad(paver,[40.1,.012,58],[row,.012,58],[row,.012,-58],[40.1,.012,-58],[1,0,0])
 // The wall under the first row, with stairs that come down through it.
 const stairs=[-54,-36.8,-28,-10.6,-1,14,27.6,44]
 {const n=low?8:32;for(let i=0;i<n;i++){const a=-54.6+99.4*i/n,c=-54.6+99.4*(i+1)/n,q=1-.05*((i*5)%3);b.hue=[q,q,q];b.quad(stone,[row,0,c],[row,0,a],[row,2.12,a],[row,2.12,c]);b.hue=undefined}b.slab(stone,row+.12,2.16,-4.9,.5,.10,99.6)}
 for(const [p,q] of [[-54.4,-13.9],[2.5,44.5]] as const)handrail(b,[row+.1,2.18,p],[row+.1,2.18,q],low,.95)
 for(const z of stairs){for(let i=0;i<6;i++)b.slab(stone,row-.18-.32*(5-i),.17+.35*i,z,.33,.34,1.7,'b');for(const o of low?[-.9]:[-.9,.9])handrail(b,[row-2.1,0,z+o],[row,2.0,z+o],true,1)}
 // The box in the middle: a low wall with violet panels on it, cheeks that climb beside the four rows, and over them a floor
 // where they stand at the rail. Behind it tall windows between bronze posts, a buffet with its own lamps.
 {
  const bronze=paint('steel',0x4a3b30),clad=paint('sheet',0xb79a86),pane=paint('glass',0x20262c),top=5.02
  b.slab(white,row+.40,1.62,-5.7,.8,3.24,15.4);for(const [z,e] of [[-13.4,-1],[2.0,1]] as const){see(b,white,[row,0,z],[row+4.4,0,z],[row+4.4,5.9,z],[row,4.1,z],[row,2,z+e*20]);b.bar(white,[row,4.1,z],[row+4.4,5.9,z],.34,.12)}
  for(const [p,q] of [[-12.4,-7.1],[-4.6,.9]] as const)see(b,paint('canvas',0x2c1763),[row-.02,.75,p],[row-.02,.75,q],[row-.02,2.05,q],[row-.02,2.05,p],[0,1,(p+q)/2])
  b.slab(deck,row+6.4,top-.11,-5.7,4.6,.22,15.4,'b',[1,0,0]);handrail(b,[row+.75,3.26,-13.2],[row+.75,3.26,1.8],low,.95);handrail(b,[row+4.2,top,-13.3],[row+4.2,top,1.9],low,1.05)
  const X=row+8.55;b.leaf(pane,[X,top,-17.2],[X,top,6.8],[X,9.5,6.8],[X,9.5,-17.2])
  for(let i=0,n=low?8:17;i<=n;i++){const z=-17.2+24*i/n;b.slab(bronze,X-.10,(top+9.5)/2,z,.16,4.5,i%4?.09:.26,'kfb')}for(const y of [top+2.5,top+3.5])b.slab(bronze,X-.08,y,-5.2,.12,.10,24)
  for(let i=0;i<7;i++){const z=-16+3.3*i+r(),w=.8+1.3*r(),y=top+1.2+.9*r(),k=.35+.5*r();g.quad([[X-.03,y,z],[X-.03,y,z+w],[X-.03,y+.10+.25*r(),z+w],[X-.03,y+.12,z]],[[1.5*k,1.1*k,.66*k]])}
  g.quad([[X-.02,top+.95,-12],[X-.02,top+.95,-3],[X-.02,top+1.25,-3],[X-.02,top+1.25,-12]],[[.95,.72,.46],[.7,.52,.34],[.35,.25,.16],[.42,.30,.2]])
  for(const z of [-13.6,-5.9,1.9])b.pipe(clad,[[row+4.9,top,z],[row+4.9,9.5,z]],.50,low?7:14)
  for(let i=0;i<46;i++){const q=r();guest(row+4.55+(q<.62?.25*r():.6+2.6*r()),top,-12.9+14.4*r(),-PI/2+(q<.62?.5:2.4)*(r()-.5),.90,false)}
 }
 // ---- The terrace: a floor half a metre up along the boards, in four parts, with round steps in the gaps.
 const parts=[[-46,-21.5],[-15.8,2.4],[8,24.2],[29.6,43]] as const,y=.46,x0=41.1,x1=46.9
 for(const [k,[p,q]] of parts.entries()){
  b.slab(deck,(x0+x1)/2,y/2,(p+q)/2,x1-x0,y,q-p,'b',[1,0,0]);const m=round((q-p)/2.35)
  // The white wall at the back of it with stars cut out, its ends rounded, a light along its foot, box hedges on it.
  const wall=(a:number,c:number)=>{const X=x1-.1,h=1.52,n=low?3:7;b.slab(white,X,h/2,(a+c)/2,.34,h,c-a-.8,'b');for(const [z,e] of [[a+.4,-1],[c-.4,1]] as const)b.turn(white,X,z,[[.17,0],[.17,h],[0,h]],low?5:9,[0,1,0],undefined,e<0?PI/2:-PI/2,e<0?PI*1.5:PI/2)
   put([[X+.18,c-.5],[X+.18,a+.5]],.12,1.3,'stars',.85);g.quad([[X+.19,.02,a+.4],[X+.19,.02,c-.4],[X+.19,.10,c-.4],[X+.19,.10,a+.4]],[[1.5,.80,.32]]);g.quad([[X+.2,.03,a+.4],[X+.2,.03,c-.4],[X+1.0,.022,c-.4],[X+1.0,.022,a+.4]],[[.42,.22,.09],[.42,.22,.09],[.10,.07,.05],[.10,.07,.05]])
   for(let i=0;i<n*2;i++){const z=a+.7+(c-a-1.4)*(i+.5)/(n*2);b.hue=[.8+.4*r(),.85+.3*r(),.8];b.slab(green,X,h+.12,z,.30+.05*r(),.24+.08*r(),(c-a-1.3)/(n*2),'b');b.hue=undefined}}
  const cutout=(p+q)/2;if(q-p>17){wall(p+.4,cutout-1.1);wall(cutout+1.1,q-.4)}else wall(p+.6,q-.6)
  // Tables: white tops on one foot, some with a cloth, two to five people at each, and the chairs of those who stand.
  for(let i=0;i<m;i++)for(const lane of [0,1]){
   const z=p+1.4+(q-p-2.8)*(i+.5)/m+.5*(r()-.5),x=(lane?45.1:42.6)+.4*(r()-.5);if(k===1&&lane&&i%4===2||r()<.10)continue
   const cloth=r()<.4,R=.44+.12*r();b.turn(cloth?white:dark,x,z,cloth?[[R*1.02,y+.14],[R,y+.74],[0,y+.74]]:[[.24,y],[.05,y+.05],[.04,y+.72]],low?6:12);if(!cloth)b.turn(white,x,z,[[R,y+.72],[R,y+.75],[0,y+.75]],low?7:14);if(!low){b.turn(paint('glass',0xd9e2e4),x+.1,z-.08,[[.032,y+.75],[.036,y+.87]],6);b.turn(paint('render',0xf4f2ee),x-.16,z+.12,[[.09,y+.755],[.10,y+.775],[0,y+.765]],8);if(r()<.4)b.turn(green,x,z,[[.05,y+.76],[.10,y+.90],[0,y+.96]],6)}
   const seatsAt=2+Math.floor(r()*3.4);for(let e=0;e<seatsAt;e++){const a=r()*.7+e*2*PI/seatsAt+PI*.3,X=x+(R+.38)*sin(a),Z=z+(R+.38)*cos(a),turn=-PI/2+.5*(a>PI?a-2*PI+PI/2:a-PI/2)*(cos(a)>0?1:1)
    if(X<x0+.3||X>x1-.6)continue;if(r()<.84)guest(X,y,Z,r()<.62?-PI/2+.5*(r()-.5):turn,1.02,r()<.86);if(!low){b.bar(chair,[X+.22*sin(a),y+.44,Z+.22*cos(a)],[X+.24*sin(a),y+.92,Z+.24*cos(a)],.44,.05);b.slab(chair,X,y+.44,Z,.44,.05,.44,'b');for(const [i_,j_] of [[-.18,-.18],[.18,-.18],[.18,.18],[-.18,.18]])b.bar(chair,[X+i_,y,Z+j_],[X+i_,y+.42,Z+j_],.035,.035,false)}}
  }
  if(k<3){const c=(q+parts[k+1][0])/2;for(let i=0;i<3;i++)b.turn(white,x1-3.4,c,[[3.9-.42*i,y*i/3+.003],[3.9-.42*i,y*(i+1)/3-.005],[0,y*(i+1)/3-.005]],low?8:18,[0,1,0],undefined,.12,PI-.12);for(let i=0;i<3&&!low;i++){const R=3.905-.42*i,yy=y*(i+1)/3-.03,e=12;for(let j=0;j<e;j++){const A=.14+(PI-.28)*j/e,B=.14+(PI-.28)*(j+1)/e,v=(a:number,h:number):P3=>[x1-3.4+R*sin(a),yy+h,c+R*cos(a)];g.quad([v(A,-.02),v(B,-.02),v(B,.01),v(A,.01)],[[1.5,.80,.30]])}}b.slab(deck,(x0+x1)/2-1.2,y/2-.003,c,x1-x0-2.4,y,parts[k+1][0]-q,'b',[1,0,0])}
  // Flowers in long boxes between the tables and the boards.
  for(let i=0;i<(low?5:14);i++){const z=p+(q-p)*(i+.5)/(low?5:14);b.hue=[.7+.5*r(),.8+.4*r(),.75];b.slab(green,x0+.12,y+.36,z,.34,.44+.14*r(),(q-p)/(low?5:14)*.97,'b');b.hue=undefined;if(!low)for(let e=0;e<5;e++){const s_=r();b.slab(paint('fibre',s_<.6?0xe9e4e6:s_<.85?0xb04a86:0x7a4bb0),x0+.12+.3*(r()-.5),y+.62+.06*r(),z+(r()-.5)*1.4,.09,.07,.09,'b')}}
 }
 // The bar: a counter of white stone, a hood of blue enamel, cups, two people behind it.
 {const z=-3.2;b.slab(white,45.6,y+.52,z,.7,1.04,4.4,'b');b.slab(dark,45.6,y+1.06,z,.8,.05,4.5);b.slab(blue,45.5,y+1.42,z+1.2,.5,.62,.9);b.turn(paint('zinc',0xd0b27a),45.5,z-.2,[[.13,y+1.08],[.15,y+1.32],[.05,y+1.5]],9);for(const e of [-1.5,.3])guest(44.9,y,z+e,PI/2,1,false);put([[45.24,z-2.2],[45.24,z+2.2]],y+.1,.8,'cloth',.6)}
 // A clock on a black post, a line of brass posts with a cord, waste bins, and those who walk by.
 {const z=6,x=47.9;b.slab(dark,x,1.5,z,.36,3,.95);for(const e of [-1,1])put(e<0?[[x-.19,z-.45],[x-.19,z+.45]]:[[x+.19,z+.45],[x+.19,z-.45]],1.95,.9,'clock',1);b.slab(dark,x,.05,z,.7,.1,1.3)}
 if(!low)for(let i=0;i<9;i++){const z=-20+i*2.3,x=48.6+.2*sin(i*3),q=paint('zinc',0xc9a45c);b.turn(q,x,z,[[.16,.012],[.15,.03],[.025,.05],[.025,.92],[.05,.95],[0,1]],7);if(i&&i%4)b.pipe(paint('canvas',0x4b2a86),[[x,.88,z],[x,.66,z-1.15],[x-.02,.88,z-2.3]],.02,4)}
 for(let i=0;i<74;i++){const z=-50+93*r(),x=47.4+2.3*r();if(stairs.some(q=>abs(q-z)<1.1&&x>row-2.4))continue;guest(x,.012,z,r()<.55?-PI/2+.7*(r()-.5):r()*6.28,.98,false)}
 // At the rail beyond the terrace they stand two deep.
 for(let i=0;i<34;i++){const z=i<14?-47.5-8.5*r():44+12*r();guest(40.75+.8*r(),.012,z,-PI/2+.4*(r()-.5),1.04,false)}
 return steel
}
// ---- The long house at the far end: a flat white roof on clay-red posts, warm light, a terrace with sofas
export function longhouse(s:Stage,b:Body,g:Glow,put:Put){
 const {low}=s,{r,guest}=guests(s,2207),x0=-19,x1=37,z0=-83,z1=-67.8,y=.75,clay=paint('render',0xa4532f),white=paint('render',0xdcd9d1),floor=paint('timber',0x9c8a72),dark=paint('render',0x1c1a1b),sofa=paint('canvas',0xe6dfd2),glass=paint('glass',0x5e7478)
 b.slab(floor,(x0+x1)/2,y/2,(z0+z1)/2,x1-x0,y,z1-z0,'b',[1,0,0]);b.slab(dark,(x0+x1)/2,y*.5,z1+.02,x1-x0,y*.8,.04)
 // The roof: a deep front that steps down twice towards the seats, and a ceiling of cloth in the light of the lamps.
 for(const [a,c,h] of [[x0,-2,6.9],[-2,17,7.25],[17,x1,6.95]] as const){b.slab(white,(a+c)/2,h-.85,z1-.1,c-a,1.7,.5);b.slab(white,(a+c)/2,h-.1,(z0+z1)/2,c-a,.2,z1-z0,'b')}
 g.quad([[x0,5.3,z1-.4],[x1,5.3,z1-.4],[x1,5.3,z0],[x0,5.3,z0]],[[.30,.20,.12],[.30,.20,.12],[.62,.38,.20],[.62,.38,.20]])
 for(let i=0,n=9;i<n;i++){const a=x0+(x1-x0)*i/n,c=x0+(x1-x0)*(i+1)/n,v=.5+.5*r();g.quad([[a,y,z0+.1],[c,y,z0+.1],[c,5.3,z0+.1],[a,5.3,z0+.1]],[[.20*v,.10*v,.05*v],[.20*v,.10*v,.05*v],[.78*v,.44*v,.20*v],[.78*v,.44*v,.20*v]]);if(!low){b.slab(dark,(a+c)/2,y+1.3,z0+.5,(c-a)*.5,2.6,.5,'b');g.quad([[a+1.8,y+1.5,z0+.8],[c-1.8,y+1.5,z0+.8],[c-1.8,y+2.3,z0+.8],[a+1.8,y+2.3,z0+.8]],[[.9*v,.62*v,.30*v]])}}
 for(let i=0;i<=8;i++){const x=x0+.5+(x1-x0-1)*i/8;for(const z of low?[z1-.6]:[z1-.6,z1-6.8])b.slab(clay,x,(y+5.3)/2,z,.62,5.3-y,.62,'bt')}
 // A pane of glass before the first tables; sofas, low tables, and people who eat.
 b.leaf(glass,[x0,y,z1-.1],[x1,y,z1-.1],[x1,y+.95,z1-.1],[x0,y+.95,z1-.1]);b.bar(paint('zinc',0xa9abad),[x0,y+.97,z1-.1],[x1,y+.97,z1-.1],.05,.04,false)
 for(let x=x0+1.6;x<x1-1;x+=2.7)for(const [k,z] of [[0,z1-1.7],[1,z1-4.8],[2,z1-8.6]] as const){if(r()<.14)continue;const X=x+.6*(r()-.5);if(k){b.turn(white,X,z,[[.5,y+.2],[.52,y+.74],[0,y+.74]],low?6:11)}else{b.slab(sofa,X,y+.24,z-.7,1.7,.42,.75,'b');b.slab(sofa,X,y+.62,z-1.02,1.7,.45,.2,'b');b.slab(dark,X,y+.2,z+.25,.9,.36,.5,'b')}for(const o of k?[-.85,.85]:[-.4,.42])if(r()<.82)guest(X+o,y,k?z:z-.62,k?(o<0?PI/2:-PI/2)*.6:.3*(r()-.5),.85,true)}
 for(let i=0;i<26;i++)guest(x0+1+(x1-x0-2)*r(),y,z1-.6-5.6*r(),.6*(r()-.5),.9,false)
 put([[3,z1+.17],[13,z1+.17]],5.62,1.35,'letters',.75)
 // The glass box beside it, where one goes in.
 {const X=41.2;b.slab(white,X,7.2,-73,7.6,1.7,10);b.leaf(glass,[X-3.7,0,z1-.2],[X+3.7,0,z1-.2],[X+3.7,6.4,z1-.2],[X-3.7,6.4,z1-.2]);g.quad([[X-3.6,.1,z1-3],[X+3.6,.1,z1-3],[X+3.6,6.3,z1-3],[X-3.6,6.3,z1-3]],[[.32,.26,.20]]);put([[X-1.2,z1+.05],[X+1.2,z1+.05]],6.6,1.1,'mark',.8)}
}
