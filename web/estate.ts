// The ground around a surveyed arena: the real buildings, roads, water and
// trees, each where the map has them. The files come from tools/assets/places.
// Sun and sky light them with the same photograph as the ring.
import {flecks} from './nature/flecks'
import * as T from 'three'
import {V,rand,clip} from './mesh'
import {styles,type Style,type Region} from './estate-styles'
import {forest} from './forest'
import type {Plant} from './groves'
import {shadeReach} from './sun-shadow'
import {villageInParts} from './village'
import {theRock} from './rock'
import {picture as layered} from './view/textures'
import {landmarks,beachClub,type Mark} from './landmarks'
import {bays,fronts,streets} from './estate-fronts'
import {depth,frontage,roofline} from './estate-depth'
import {raise as raiseCity,type City} from './skyline/city'
import {across} from './skyline/shade'
import {loadCrags} from './arena/real/crags'
import {streets as lampRows,townLamps} from './arena/real/town-lamps'
import {loadVehicles} from './arena/real/vehicles'
import {loadVistas} from './arena/vista'
import {coming,squeeze} from './view/squeeze'
import {drawable} from './view/drawable'

export type Building={k:number,h:number,b:number,y:number,r:number,c:string,rc:string,m:string,n:string,p:number[],s?:number[],
 // What this one house has that others of its kind have not.
 own?:Partial<Style>}
export type Place={name:string,half:number,grid:number,relief:number[],level:number,sun:[number,number,number],water:{v:number[],i:number[]},buildings:Building[],far:Building[],trees:number[],marks?:Mark[],clear?:number[],
 // Houses beyond the edge of the survey, seven numbers each: x and z in fifths of a metre, length and depth in tenths, turn in 1/10000 rad,
 // foot and height in tenths. See tools/assets/places/town.py.
 town?:number[]}
type Loaded={data:Place,cover:HTMLImageElement,shade:HTMLImageElement}
const places=new Map<string,Loaded>()
let sheets:[T.DataArrayTexture,T.DataArrayTexture]|undefined
const picture=async(url:string)=>{const i=new Image();i.src=url;await drawable(i);return i}
// Walls and roofs, for the villages of the countryside.
let walling:Promise<void>|undefined
export const loadWalls=()=>walling??=Promise.all(['places/walls','places/walls-n'].map(n=>layered(n,{layers:16,repeat:true}))).then(p=>{sheets=p as typeof sheets},e=>{walling=undefined;throw e})
export async function loadPlace(name:string){
 if(places.has(name)||typeof Image==='undefined')return
 const base='./places/'+name
 const [data,cover,shade]=await Promise.all([fetch(base+'.json').then(r=>r.json() as Promise<Place>),picture(base+'.webp'),picture(base+'-shade.webp'),loadWalls(),loadVistas(name),loadCrags(name),loadVehicles(name)])
 // Two show grounds at a time are enough. The rest can be read again.
 while(places.size>1)places.delete(places.keys().next().value!)
 coming(cover,base+'.webp',{turn:false});coming(shade,base+'-shade.webp',{turn:false});places.set(name,{data,cover,shade})
}
// Pictures of stone, gravel, asphalt and earth, once a place is loaded. A test without pictures has none.
export const wallSheets=()=>sheets
export const placeOf=(name:string)=>places.get(name)?.data

const TILE=[1,2,2,3,2.7,1.8,2.7,2.5,3,2,2,3,2.1,9,8,6]
const tiles=`const float tile_[16]=float[16](${TILE.map(v=>v.toFixed(1)).join(',')});`
const common=`
 float h1(float n){return fract(sin(n*91.7+3.1)*43758.5453);}
 float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
`
// Distance-weighted air between the lens and anything beyond the stands.
// At the blue hour of a harbour (fogDensity over 7.5, see light/air.ts) the lamps of the ring do not reach the town: it has the sky, and its windows.
// Above Port Hercule the last class ends long after sunset, and what no street lamp reaches is nearly black.
// clear: how much of that air there is before a town a photograph shows clearer than the rule has it. dusk: what the last light in the
// sky is worth on a wall, where in the sky it is (x and z) and what is left of the lit windows; or 'low' for a sun about to set.
const veil=(murk:number,late=false,clear=1,dusk?:readonly number[]|'low',glow?:readonly number[])=>dusk==='low'?'{float left_=exp(-vFogDepth*spread*1.4e-4);gl_FragColor.rgb=gl_FragColor.rgb*left_+dot(fogColor,vec3(.2126,.7152,.0722))*vec3(.27,.31,.34)*(1.-left_);}':dusk?`{vec3 own_=max(gl_FragColor.rgb-totalEmissiveRadiance,0.),sky_=vec3(${dusk.slice(0,3).map(v=>v.toFixed(4)).join()});float afar_=vFogDepth*spread,left_=exp(-afar_*${dusk[6]?'3.2e-4':'2.2e-4'}),toward_=dot(wallN,vec3(${dusk[3].toFixed(4)},.62,${dusk[4].toFixed(4)}));
  totalEmissiveRadiance*=${dusk[5].toFixed(2)}*left_;gl_FragColor.rgb=mix(own_,vec3(dot(own_,vec3(.2126,.7152,.0722))),.85)*${/* No lamp of the ring reaches a town drawn from afar. */dusk[6]?'0.':'.15'}+diffuseColor.rgb*crease*sky_*(.62+1.25*max(0.,toward_));gl_FragColor.rgb=gl_FragColor.rgb*left_+sky_*${/* Three kilometres off a tower is nearly as light as the sky behind it. */dusk[6]?'mix(.36,1.45,smoothstep(700.,2600.,afar_))*vec3(.70,1.,1.02)':'.36'}*(1.-left_)+totalEmissiveRadiance;}`:`if(fogDensity>7.5){if(fogDensity>8.5&&fogDensity<9.5){vec3 own_=max(gl_FragColor.rgb-totalEmissiveRadiance,0.);gl_FragColor.rgb=totalEmissiveRadiance+mix(own_,vec3(dot(own_,vec3(.3,.59,.11))),.62);}gl_FragColor.rgb=totalEmissiveRadiance+max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*(fogDensity>8.5&&fogDensity<9.5?vec3(.37,.345,.60)*mix(1.,${late?'.95':'.40'},smoothstep(180.,600.,vFogDepth*spread)):vec3(${late?'.085,.105,.125':glow?glow.map(v=>v.toFixed(3)).join():'.17,.30,.44'}));}float far_=vFogDepth*spread*${clear.toFixed(2)}*(fogDensity>8.5&&fogDensity<9.5?.3:1.);vec3 through=exp(-far_*vec3(1.55,2.15,3.6)*1e-5*${murk.toFixed(2)});if(fogDensity<0.)through=min(through,1.-airTaken_(vFogDepth*spread*${clear.toFixed(2)},-fogDensity));gl_FragColor.rgb=gl_FragColor.rgb*through+fogColor*.92*(1.-through);`

// ---------------------------------------------------------------- buildings
type Buffers={p:number[],n:number[],at:number[],kind:number[],tint:number[],trim:number[],far:number[],i:number[]}
const linear=(hex:string|number)=>new T.Color(hex)
const named:Record<string,string>={white:'#e8e6df',grey:'#8d8d8a',gray:'#8d8d8a',beige:'#d9c8a4',yellow:'#dcc07a',brown:'#7a5a44',red:'#96483a',brick:'#96503f',black:'#33333a',green:'#6f8468',blue:'#7f97ac',orange:'#c98b58',cream:'#e6dabb',silver:'#b4b8ba',pink:'#d9aba0'}
const eyes=[-75,75].flatMap(x=>[0,60].flatMap(y=>[-85,85].map(z=>[x,y,z])))
let spare=false
function raise(out:Buffers,b:Building,style:Style,r:()=>number,scale=1,rich=false,dim=1){
 const seed=r(),q=b.p.map(v=>v*scale),n=q.length/2,h=b.h*scale,low=b.b*scale,y=b.y*scale
 let area=0;for(let i=0;i<n;i++){const j=(i+1)%n;area+=q[2*i]*q[2*j+1]-q[2*j]*q[2*i+1]}
 if(area<0){const p:number[]=[],s:number[]=[];for(let i=n-1;i>=0;i--){p.push(q[2*i],q[2*i+1]);s.push(b.s?.[i]??0)}q.splice(0,q.length,...p);b={...b,s}}
 area=Math.abs(area)/2
 let round=0;for(let i=0;i<n;i++)round+=Math.hypot(q[2*((i+1)%n)]-q[2*i],q[2*((i+1)%n)+1]-q[2*i+1])
 const pick=<T,>(a:readonly T[])=>a[Math.floor(r()*a.length)]
 const wall=pick(style.walls),tint=linear(b.c?(named[b.c]??(/^#/.test(b.c)?b.c:wall[1])):wall[1]),roof=pick(style.roofs),cover=linear(b.rc?(named[b.rc]??(/^#/.test(b.rc)?b.rc:roof[1])):roof[1])
 tint.multiplyScalar(.9+.2*r());cover.multiplyScalar(.85+.3*r())
 const trim=linear(pick(style.trim)),storey=style.storey*(.94+.12*r())*scale,flat=b.r===0
 const spread=1/scale
 // The long axis of the smallest box around the plan.
 let best=1e9,ax=1,az=0,lo=[0,0],hi=[0,0]
 for(let i=0;i<n;i++){
  const j=(i+1)%n,dx=q[2*j]-q[2*i],dz=q[2*j+1]-q[2*i+1],l=Math.hypot(dx,dz);if(l<1*scale)continue
  const c=dx/l,s=dz/l;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9
  for(let k=0;k<n;k++){const a=q[2*k]*c+q[2*k+1]*s,e=-q[2*k]*s+q[2*k+1]*c;a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,e);b1=Math.max(b1,e)}
  if((a1-a0)*(b1-b0)<best){best=(a1-a0)*(b1-b0);if(a1-a0>=b1-b0){ax=c;az=s;lo=[a0,b0];hi=[a1,b1]}else{ax=-s;az=c;lo=[b0,-a1];hi=[b1,-a0]}}
 }
 const at=(a:number,e:number)=>[a*ax-e*az,a*az+e*ax],long=hi[0]-lo[0],wide=hi[1]-lo[1]
 const inset=.92*2*area/round/2*1.0
 let rise=0
 if(b.r===1)rise=Math.min(wide/2*Math.tan(style.pitch),h*.48)
 else if(b.r===2)rise=Math.min(inset*Math.tan(style.pitch)*.9,h*.42)
 else if(b.r===3)rise=Math.min(Math.min(long,wide)*.5,h*.4)
 else if(b.r===4)rise=Math.min(4.4*scale,h*.34)
 else if(b.r===5)rise=Math.min(wide*.5,h*.5)
 else if(b.r===6)rise=Math.min(wide*.28,h*.45)
 // Far out, a wall or a slope that turns its back on the ring is seen by nobody.
 const away=Math.hypot(q[0],q[1])>(spare?160:240)
 const eave=h-rise,top=flat?h:eave,parapet=flat?Math.min(1.1*scale,.12*h)*style.parapet:0
 const quad=(P:number[][],N:number[],uv:number[][],L:number,H:number,style_:number,layer:number,col:T.Color,shade:number[],high=storey*spread)=>{
  if(away&&!eyes.some(([x,e,z])=>N[0]*(x-P[0][0])+N[1]*(e-P[0][1])+N[2]*(z-P[0][2])>0))return
  const j=out.p.length/3
  P.forEach((v,k)=>{out.p.push(...v);out.n.push(...N);out.at.push(uv[k][0]*spread,uv[k][1]*spread,L*spread,H*spread);out.kind.push(style_,seed,high,shade[k]??0);out.tint.push(col.r,col.g,col.b,layer);out.trim.push(trim.r,trim.g,trim.b);out.far.push(spread)})
  for(let k=2;k<P.length;k++)out.i.push(j,j+k-1,j+k)
 }
 // Walls. Pieces that continue in one line share a row of windows.
 const dir:number[]=[],len:number[]=[]
 for(let i=0;i<n;i++){const j=(i+1)%n;dir.push(Math.atan2(q[2*j+1]-q[2*i+1],q[2*j]-q[2*i]));len.push(Math.hypot(q[2*j]-q[2*i],q[2*j+1]-q[2*i+1]))}
 const bend=(i:number)=>Math.abs(Math.atan2(Math.sin(dir[i]-dir[(i+n-1)%n]),Math.cos(dir[i]-dir[(i+n-1)%n])))>.05
 let first=0;while(first<n&&!bend(first))first++
 if(first===n)first=0
 // Near the ring the balconies are there to look into, see estate-depth.ts.
 const gone=Math.hypot(q[0],q[1]),kin=style.kind%100,built=rich&&scale===1&&gone<780&&(depth[kin]!==undefined||kin===13),runs:{run:number[],L:number,deep:boolean}[]=[]
 for(let done=0;done<n;){
  const run=[(first+done)%n];while(run.length<n-done&&!bend((first+done+run.length)%n))run.push((first+done+run.length)%n)
  const L=run.reduce((s,i)=>s+len[i],0),slim=kin!==13&&L<17&&top>L+1&&kin<12&&!(style.wrap&&L>8)
  runs.push({run,L,deep:built&&L>4.5&&!slim});done+=run.length
 }
 runs.forEach(({run,L,deep},m)=>{
  const convex=(a:number,b:number)=>Math.sin(dir[b]-dir[a])>.3,prev=runs[(m+runs.length-1)%runs.length],next=runs[(m+1)%runs.length],round=kin<11&&runs.length>1?[prev.deep&&convex(prev.run[prev.run.length-1],run[0]),next.deep&&convex(run[run.length-1],next.run[0])] as const:[false,false] as const
  let u=0
  for(const i of run){
   const j=(i+1)%n,l=len[i];if(l<.05*scale){u+=l;continue}
   const nx=(q[2*j+1]-q[2*i+1])/l,nz=-(q[2*j]-q[2*i])/l,s0=(b.s?.[i]??0)/10,s1=(b.s?.[j]??0)/10,x0=q[2*i],z0=q[2*i+1],x1=q[2*j],z1=q[2*j+1],seen=nx*x0+nz*z0<60
   if(!deep||!seen||kin===13)quad([[x1,y+low,z1],[x0,y+low,z0],[x0,y+top,z0],[x1,y+top,z1]],[nx,0,nz],[[u+l,low],[u,low],[u,top],[u+l,top]],L,top,style.kind,wall[0],tint,[s1,s0,s0,s1])
   if(deep&&seen)frontage(quad,{x0,z0,x1,z1,nx,nz,u0:u,u1:u+l,L,H:top,y,low,style:style.kind,layer:wall[0],storey,seed,tint,trim,near:gone<330,round})
   u+=l
  }
 })
 // Roofs.
 const R=roof[0]
 const slope=(P:number[][],along:number[])=>{
  const a=V(...P[0]),e1=V(...P[1]).sub(a),e2=V(...P[P.length-1]).sub(a),N=e2.clone().cross(e1).normalize();if(N.y<0)N.negate()
  const U=V(along[0],0,along[1]).normalize(),W=N.clone().cross(U).normalize();if(W.y<0)W.negate()
  const flipped=V(...P[1]).sub(a).cross(V(...P[P.length-1]).sub(a)).dot(N)<0,Q=flipped?P.slice().reverse():P
  quad(Q,[N.x,N.y,N.z],Q.map(p=>{const d=V(...p);return [d.dot(U),d.dot(W)]}),long,h,-1,R,cover,[])
 }
 // Where a roof ends: a gutter before the board the rafters stop at, and the underside of what hangs over the wall. Without them a roof
 // is a sheet of paper laid on a box.
 const edge=linear(seed<.4?0x8d9294:seed<.7?0x5a4a40:0xd9d7d0).multiplyScalar(.9),under=trim.clone().multiplyScalar(.42)
 const verge=(P:number[][],o:number)=>{
  if(spare&&away||P.length<3)return
  const [a,b]=P,m=P[P.length-1],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);if(l<1.2*scale)return
  let nx=dz/l,nz=-dx/l;if(nx*(m[0]-a[0])+nz*(m[2]-a[2])>0){nx=-nx;nz=-nz}
  const g=.10*scale,t=.05*scale,d=.17*scale,A=(p:number[],e:number,H:number)=>[p[0]+nx*e,p[1]+H,p[2]+nz*e],turn=nx*dz-nz*dx>0
  const put=(Q:number[][],N:number[],c:T.Color)=>quad(turn?Q:Q.slice().reverse(),N,[[0,0],[1,0],[1,1],[0,1]],1,1,-5,2,c,[])
  put([A(b,g,t-d),A(a,g,t-d),A(a,g,t),A(b,g,t)],[nx,0,nz],edge)
  if(!away)put([A(a,g,t-d),A(b,g,t-d),A(b,-o,t-d),A(a,-o,t-d)],[0,-1,0],under)
 }
 const ring=(d:number)=>{const p:number[][]=[];for(let i=0;i<n;i++){const k=(i+n-1)%n,j=(i+1)%n
   const e0=[q[2*i]-q[2*k],q[2*i+1]-q[2*k+1]],e1=[q[2*j]-q[2*i],q[2*j+1]-q[2*i+1]],l0=Math.hypot(...e0)||1,l1=Math.hypot(...e1)||1
   const n0=[-e0[1]/l0,e0[0]/l0],n1=[-e1[1]/l1,e1[0]/l1],m=[n0[0]+n1[0],n0[1]+n1[1]],k2=Math.max(.35,(m[0]*m[0]+m[1]*m[1])/2);p.push([q[2*i]+m[0]*d/k2,q[2*i+1]+m[1]*d/k2])}return p}
 const lid=(p:number[][],H:number,layer:number,col:T.Color,kind=-2)=>{
  const j=out.p.length/3,tri=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])
  for(const [x,z] of p){out.p.push(x,y+H,z);out.n.push(0,1,0);out.at.push(x*spread,z*spread,long*spread,h*spread);out.kind.push(kind,seed,storey*spread,0);out.tint.push(col.r,col.g,col.b,layer);out.trim.push(trim.r,trim.g,trim.b);out.far.push(spread)}
  for(const [a,b_,c] of tri)out.i.push(j+a,j+c,j+b_)
 }
 const wallbox=(cx:number,cz:number,w:number,d:number,y0:number,y1:number,col:T.Color,layer:number,kind:number)=>{
  // On Performance a chimney that far away is a few pixels wide and is left out.
  if(spare&&away&&w<1.4&&Math.hypot(cx,cz)>250)return
  const c=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,e])=>[cx+a*ax-e*az,cz+a*az+e*ax])
  for(let i=0;i<4;i++){const [x0,z0]=c[i],[x1,z1]=c[(i+1)%4],l=Math.hypot(x1-x0,z1-z0);quad([[x1,y0,z1],[x0,y0,z0],[x0,y1,z0],[x1,y1,z1]],[(z1-z0)/l,0,-(x1-x0)/l],[[l,0],[0,0],[0,y1-y0],[l,y1-y0]],l,y1-y0,kind,layer,col,[])}
  const j=out.p.length/3;for(const [x,z] of c){out.p.push(x,y1,z);out.n.push(0,1,0);out.at.push(x*spread,z*spread,w,d);out.kind.push(-2,seed,storey*spread,0);out.tint.push(col.r*.8,col.g*.8,col.b*.8,9);out.trim.push(trim.r,trim.g,trim.b);out.far.push(spread)}
  out.i.push(j,j+2,j+1,j,j+3,j+2)
 }
 // What stands on a flat roof with a room in it, the head of a stair or of a lift or the machines: under a slab that stands over all
 // round, with a door on one side and slats before the opening, and a cowl on it. Farther off than the eye makes that out it is a block.
 const cabin=(cx:number,cz:number,w:number,d:number,y0:number,y1:number,col:T.Color,layer:number)=>{
  wallbox(cx,cz,w,d,y0,y1,col,layer,-3);if(spare||gone>620||scale!==1)return
  const off=(a:number,e:number)=>[cx+a*ax-e*az,cz+a*az+e*ax] as const,part=(a:number,e:number,pw:number,pd:number,v0:number,v1:number,c:T.Color)=>{const [x,z]=off(a,e);wallbox(x,z,pw,pd,v0,v1,c,2,-3)}
  const edge=trim.clone().multiplyScalar(.80),deep=new T.Color(.030,.031,.033),slat=col.clone().lerp(new T.Color(.42,.43,.43),.6),leaf=new T.Color(.13,.15,.16),foot=Math.max(y0,y1-3.2),high=y1-foot
  part(0,0,w+.36,d+.36,y1,y1+.17,edge);part(w*.2,-d*.12,.55,.55,y1+.17,y1+.60,slat);part(w*.2,-d*.12,.80,.80,y1+.60,y1+.68,edge)
  for(const s of [-1,1]){
   const W=w*.44,a=w*.20*s,e=s*d/2,v1=y1-.28,v0=Math.max(foot+.25,v1-Math.min(1.5,high*.55));part(a,e+s*.012,W,.05,v0,v1,deep)
   if(gone<330){const m=Math.max(4,Math.round((v1-v0)/.17));for(let i=0;i<m;i++)part(a,e+s*.055,W,.045,v0+(v1-v0)*i/m,v0+(v1-v0)*(i+.42)/m,slat);for(const g of [-1,1])part(a+g*W/2,e+s*.06,.07,.09,v0-.05,v1+.05,slat)}
   if(high>1.9)part(-w*.27*s,e+s*.014,Math.min(.95,w*.3),.06,foot,Math.min(y1-.2,foot+2.35),leaf)
   part(s*(w/2+.05),-d*.3*s,.09,.09,foot,y1,slat)}
 }
 const mid=(lo[1]+hi[1])/2
 if(flat){
  lid(ring(0),h-parapet,style.deck[0],linear(style.deck[1]))
  if(parapet>.2*scale){const p=ring(.28*scale),o=ring(0);for(let i=0;i<n;i++){const j=(i+1)%n,l=len[i]||1;quad([[o[i][0],y+h,o[i][1]],[o[j][0],y+h,o[j][1]],[p[j][0],y+h,p[j][1]],[p[i][0],y+h,p[i][1]]].reverse(),[0,1,0],[[0,0],[l,0],[l,.3],[0,.3]].reverse(),l,1,-2,4,trim,[])}}
  // The roof of a hall is lit from above: rows of domes, or long ridges of milky glass, and a rail or a ladder where one climbs up.
  if((style.kind===6||style.kind===0)&&!spare&&area>420*scale*scale&&gone<900){
   const rows=clip(Math.floor(wide/scale/11),1,4),per=clip(Math.floor(long/scale/9),2,9),ridge=seed*7%1<.45,milk=linear(0xc3cbc9).multiplyScalar(dim)
   for(let e=0;e<rows;e++)for(let a=0;a<(ridge?1:per);a++){const [x,z]=at(lo[0]+long*(ridge?.5:(a+.5)/per),lo[1]+wide*(e+.5)/rows);if(!within(q,x,z)||!ridge&&(a*7+e*3+Math.floor(seed*50))%6===0)continue
    wallbox(x,z,ridge?long*.72:1.5*scale,(ridge?1.8:1.5)*scale,y+h-parapet,y+h-parapet+(ridge?.75:.42)*scale,milk,2,-3)}
  }
  if(built||rich&&scale===1&&gone<1500&&style.kind<9&&h>8)roofline(quad,{ring,lid:(p,H,layer,col)=>lid(p,h+H,layer,col),box:wallbox,cabin,within:(x,z)=>within(q,x,z),at,lo,hi,area,y,h:h-parapet*.4,seed,tint,trim,near:gone<330,tower:h>44&&area<1000,layer:wall[0]})
  // Lift housings, plant and stairs on the larger roofs.
  else if(area>260*scale*scale&&h>8*scale){const k=Math.min(5,1+Math.floor(area/scale/scale/700));for(let i=0;i<k;i++){const a=lo[0]+long*(.2+.6*r()),e=lo[1]+wide*(.25+.5*r()),[x,z]=at(a,e);if(!within(q,x,z))continue;cabin(x,z,(3+6*r())*scale,(2.6+3.4*r())*scale,y+h-parapet,y+h+(1.6+2.2*r())*scale,linear(i%2?0x9a9c9a:0xc9c6bd).clone().multiplyScalar(dim),i%2?6:2)}}
  // A flat roof is where a house keeps what nobody should see from the street: the head of the stairs, a tank, coolers, an aerial.
  // They stand where the pipes come up, some at the edge, and none is as wide as the next.
  else if(!spare&&area>45*scale*scale&&h>5*scale)for(let i=0,k=1+Math.floor(r()*3);i<k;i++){const [x,z]=at(lo[0]+long*(.12+.76*r()),lo[1]+wide*(.15+.7*r())),t=r(),s=scale;if(!within(q,x,z))continue
   if(t<.34)cabin(x,z,(2+1.6*r())*s,(1.8+r())*s,y+h-parapet,y+h+(1.5+.8*r())*s,tint,wall[0])
   else if(t<.72)wallbox(x,z,(.8+.9*r())*s,(.5+.5*r())*s,y+h-parapet,y+h+(.25+.7*r())*s,linear(t<.5?0xb9b9b4:0x8b8d8c).clone().multiplyScalar(dim),2,-8)
   else wallbox(x,z,.09*s,.09*s,y+h-parapet,y+h+(2+2*r())*s,linear(0x6a6c6e),2,-3)}
 }else if(b.r===1){
  const o=.45*scale,g=.3*scale,drop=o*Math.tan(style.pitch),e0=lo[1]-o,e1=hi[1]+o,a0=lo[0]-g,a1=hi[0]+g
  const A=(a:number,e:number,H:number)=>{const [x,z]=at(a,e);return [x,y+H,z]}
  for(const P of [[A(a0,e0,eave-drop),A(a1,e0,eave-drop),A(a1,mid,h),A(a0,mid,h)],[A(a1,e1,eave-drop),A(a0,e1,eave-drop),A(a0,mid,h),A(a1,mid,h)]]){slope(P,[ax,az]);verge(P,o)}
  for(const s of [0,1]){const a=s?hi[0]:lo[0],N=s?[ax,0,az]:[-ax,0,-az],P=[A(a,lo[1],eave),A(a,hi[1],eave),A(a,mid,h)];quad(s?[P[0],P[2],P[1]]:P,N,(s?[[0,eave],[wide/2,h],[wide,eave]]:[[0,eave],[wide,eave],[wide/2,h]]),wide,h,style.kind===1?-4:-3,wall[0],tint,[])
   // Barge boards along the rake.
   for(const e of [e0,e1]){const aa=s?a1:a0,p0=A(aa,e,eave-drop),p1=A(aa,mid,h),d=.24*scale;quad([[p0[0],p0[1]-d,p0[2]],[p1[0],p1[1]-d,p1[2]],p1,p0].slice()[s===(e===e0?1:0)?'reverse':'slice'](),N,[[0,0],[1,0],[1,1],[0,1]],1,1,-5,2,trim,[])}}
 }else if(b.r===5||b.r===3&&n>7){
  const cx=(lo[0]+hi[0])/2,[x,z]=at(cx,mid),m=16,R0=Math.min(long,wide)/2,k=b.r===5?6:1
  if(b.r===5)lid(ring(0),eave,R,cover)
  for(let j=0;j<k;j++)for(let i=0;i<m;i++){const f=(t:number,v:number)=>{const a=2*Math.PI*t/m,e=v/k*Math.PI/2,c=k===1?1-v:Math.cos(e),s=k===1?v:Math.sin(e);return [x+R0*c*Math.cos(a),y+eave+rise*s,z+R0*c*Math.sin(a)]},P=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)];slope(j===k-1?P.slice(0,3):P,[-Math.sin(2*Math.PI*(i+.5)/m),Math.cos(2*Math.PI*(i+.5)/m)])}
 }else if(b.r===6){
  const m=9,A=(a:number,t:number)=>{const e=Math.PI*t/m,[x,z]=at(a,mid-wide/2*1.03*Math.cos(e));return [x,y+eave+rise*Math.sin(e),z]}
  for(let i=0;i<m;i++)slope([A(lo[0]-.3,i),A(hi[0]+.3,i),A(hi[0]+.3,i+1),A(lo[0]-.3,i+1)],[ax,az])
  for(const s of [0,1])for(let i=0;i<m;i++){const a=s?hi[0]:lo[0],P=[A(a,i),A(a,i+1)],[x,z]=at(a,mid);quad(s?[[x,y+eave,z],P[1],P[0]]:[[x,y+eave,z],P[0],P[1]],s?[ax,0,az]:[-ax,0,-az],[[0,0],[1,0],[1,1]],wide,h,-3,wall[0],tint,[])}
 }else if(b.r===3){
  const o=ring(-.35*scale),[x,z]=at((lo[0]+hi[0])/2,mid)
  for(let i=0;i<n;i++){const j=(i+1)%n;slope([[o[i][0],y+eave-.2*scale,o[i][1]],[o[j][0],y+eave-.2*scale,o[j][1]],[x,y+h,z]],[Math.cos(dir[i]),Math.sin(dir[i])])}
 }else if(b.r===2&&n===4){
  const o=.45*scale,d=o*Math.tan(style.pitch),A=(a:number,e:number,H:number)=>{const [x,z]=at(a,e);return [x,y+H,z]},half=wide/2,a0=lo[0]+Math.min(half,long/2),a1=hi[0]-Math.min(half,long/2),e0=lo[1]-o,e1=hi[1]+o,l0=lo[0]-o,l1=hi[0]+o
  for(const P of [[A(l0,e0,eave-d),A(l1,e0,eave-d),A(a1,mid,h),A(a0,mid,h)],[A(l1,e1,eave-d),A(l0,e1,eave-d),A(a0,mid,h),A(a1,mid,h)]]){slope(P,[ax,az]);verge(P,o)}
  for(const P of [[A(l0,e1,eave-d),A(l0,e0,eave-d),A(a0,mid,h)],[A(l1,e0,eave-d),A(l1,e1,eave-d),A(a1,mid,h)]]){slope(P,[-az,ax]);verge(P,o)}
 }else{
  // Any other plan: slopes in from every side to a small flat.
  const steep=b.r===4,o=ring(steep?-.25*scale:-.45*scale),i1=ring(steep?1.5*scale:inset),rise1=steep?rise*.82:rise,drop=steep?.1*scale:.3*scale
  for(let i=0;i<n;i++){const j=(i+1)%n;const P=[[o[i][0],y+eave-drop,o[i][1]],[o[j][0],y+eave-drop,o[j][1]],[i1[j][0],y+eave+rise1,i1[j][1]],[i1[i][0],y+eave+rise1,i1[i][1]]];slope(P,[Math.cos(dir[i]),Math.sin(dir[i])]);verge(P,(steep?.25:.45)*scale)}
  lid(i1,eave+rise1,R,cover)
  if(steep)for(let i=0;i<n;i++){const l=len[i],k=Math.floor(l/scale/3.6);if(k<1||l<5*scale)continue;const nx=Math.sin(dir[i]),nz=-Math.cos(dir[i]),j=(i+1)%n
   for(let t=0;t<k;t++){const f=(t+.5)/k,x=q[2*i]+(q[2*j]-q[2*i])*f,z=q[2*i+1]+(q[2*j+1]-q[2*i+1])*f,s=ax,c=az;ax=Math.cos(dir[i]);az=Math.sin(dir[i]);wallbox(x-nx*.75*scale,z-nz*.75*scale,1.35*scale,1.3*scale,y+eave,y+eave+2.1*scale,trim,2,-6);ax=s;az=c}}
 }
 if(style.chimneys&&!flat&&h>5.5*scale&&b.k<2){const k=1+Math.floor(r()*Math.min(3,long/scale/9));for(let i=0;i<k;i++){const a=lo[0]+long*(k===1?.12+.76*r():.08+.84*i/Math.max(1,k-1)),[x,z]=at(clip(a,lo[0]+.6*scale,hi[0]-.6*scale),mid+wide*.12*(r()-.5));if(within(q,x,z))wallbox(x,z,.95*scale,.62*scale,y+eave+rise*.3,y+h+.95*scale,linear(style.chimneys),0,-3)}}
 // A tower over the west end of a church.
 if(b.k===5&&b.n!=='-'&&h<34*scale&&area>120*scale*scale){const w=Math.min(6.5*scale,wide*.5),[x,z]=at(lo[0]+w*.6,mid),H=h*1.7;wallbox(x,z,w,w,y,y+H,tint,wall[0],-7)
  const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,e])=>[x+(a*ax-e*az)*w*.54,z+(a*az+e*ax)*w*.54]);for(let i=0;i<4;i++){const j=(i+1)%4;slope([[c[i][0],y+H,c[i][1]],[c[j][0],y+H,c[j][1]],[x,y+H+w*2.1,z]],[c[j][0]-c[i][0],c[j][1]-c[i][1]])}}
}
// One house by itself, for tests/arenas/houses.test.ts.
export const raised=(b:Building,region:Region)=>{const out:Buffers={p:[],n:[],at:[],kind:[],tint:[],trim:[],far:[],i:[]};raise(out,b,styles(region,b),rand(7));return out}
export function within(q:number[],x:number,z:number){let c=false;for(let i=0,n=q.length/2,j=n-1;i<n;j=i++)if(q[2*i+1]>z!==q[2*j+1]>z&&x<(q[2*j]-q[2*i])*(z-q[2*i+1])/(q[2*j+1]-q[2*i+1])+q[2*i])c=!c;return c}

const facade=`
 varying vec4 vAt;varying vec4 vKind;varying vec4 vTint;varying vec3 vTrim;varying float spread;varying vec3 place_;varying vec3 wallN;
 uniform highp sampler2DArray walls,wallsN;uniform vec3 sunAt;uniform float night;uniform vec3 murk_;
 ${tiles}${common}
 float glassy,sunlit,roughly,crease,blur;vec2 lean;vec3 glow;float mirror;
 float inside(float d,float px){return clamp(.5-d/px,0.,1.);}
 // Windows and balconies are holes, and a hole shows another side of itself with every step one takes. look_ is how far the line of
 // sight runs along the wall for each metre into it. A hole reaches from -side to side and from lo to hi and is r deep: niche says
 // where in it that line ends (metres along, metres up, metres in), and back_ how much of the pixel lies on its back wall.
 vec2 look_;
 vec3 niche(vec2 p,float side,float lo,float hi,float r,float px,out float back_,out float over){
  // Less than half a pixel of it: nobody sees that, and nothing is reckoned.
  if(dot(look_,look_)*r*r<px*px*.25){back_=1.;over=0.;return vec3(p,r);}
  vec2 g=look_*r,k=vec2((g.x>0.?side:-side)-p.x,(g.y>0.?hi:lo)-p.y)/(sign(g+1e-6)*max(abs(g),1e-4));float t=clamp(min(k.x,k.y),0.,1.);
  vec2 e=p+g;back_=inside(max(abs(e.x)-side,max(lo-e.y,e.y-hi)),px);over=step(k.y,k.x)*step(0.,g.y);return vec3(p+g*t,r*t);}
 vec3 paint(float layer,vec2 uv,out vec2 bump,out float dark){
  float s=tile_[int(layer+.5)];vec2 q=uv/s;vec3 t=texture(walls,vec3(q,layer)).rgb;vec3 m=texture(wallsN,vec3(q,layer)).xyz;bump=m.xy*2.-1.;dark=m.z;if(layer==3.||layer==10.)t=mix(vec3(.632),t,.42);return t*t*2.5;}
`
// The seed is rounded again after interpolation. Its last bits differ from
// pixel to pixel, and the hash would turn them into speckled windows.
const facadeMap=`
 {
  float u=vAt.x,v=vAt.y,L=vAt.z,H=vAt.w,behind_=step(9999.,vKind.x),style=floor(vKind.x-10000.*behind_+.5),seed=floor(vKind.y*4096.+.5)/4096.,S=vKind.z;
  float px=max(length(vec2(dFdx(u),dFdy(u))),length(vec2(dFdx(v),dFdy(v))))+1e-4;
  // Cloth is painted by itself; and a bare wall longer than a hut is that of a hall, which has gates, joints, pipes and a strip of windows.
  bool cloth=style==16.;if(cloth)style=0.;else if(style==0.&&H>4.4&&L>6.)style=6.;
  glassy=0.;blur=0.;sunlit=1.;roughly=.9;crease=1.;lean=vec2(0.);glow=vec3(0.);mirror=.04;float some=fogDensity>8.5?.062:fogDensity>7.5?.30:1.;
  vec3 along=normalize(vec3(-wallN.z,0.,wallN.x)),l=vec3(dot(sunAt,along),sunAt.y,max(.04,dot(sunAt,wallN)));vec2 drop_=vec2(l.x,l.y)/l.z;
  {vec3 e=normalize(place_-cameraPosition);look_=vec2(dot(e,along),e.y)/max(.14,-dot(e,wallN));}
  vec2 b1;float dark;vec3 tex=paint(vTint.w,vAt.xy,b1,dark);
  float broad=noise(vAt.xy*.13+seed*77.)*.6+noise(vAt.xy*.61+seed*31.)*.4;
  vec3 wall=vTint.rgb*tex*(.84+.32*broad);lean=b1;
  float shadeTop=vKind.w;if(style>=0.)sunlit*=smoothstep(-.6,.6,v-shadeTop);
  if(style<0.){
   if(style>-1.5){ // pitched roof
    float moss=smoothstep(.55,.8,noise(vAt.xy*.35+seed*19.));wall*=mix(vec3(1.),vec3(.78,.86,.66),moss*.5);wall*=.86+.28*noise(vec2(u*1.7,v*.22)+seed*9.);
    roughly=.82;
   }else if(style>-2.5){wall*=.8+.4*noise(vAt.xy*.21);roughly=.95;}
   else if(style<-7.5){ // air handling: sheet with folds, a grille of slats in it, a base frame that stands in its own shade
    float grille=inside(max(abs(u-L*(.30+.4*h1(seed*7.)))-L*.24,abs(v-H*.55)-H*.27),px),slat=mix(.35+.65*smoothstep(.2,.9,fract(v/.16)),.62,smoothstep(.03,.10,px));
    wall*=1.-.25*inside(abs(mod(u,1.2)-.6)-.03,px)*min(1.,.06/px);wall*=mix(vec3(.80,.78,.75),vec3(1.),smoothstep(.2,.8,noise(vec2(u*2.1,v*.4)+seed*5.)));wall=mix(wall,vTint.rgb*.42*slat,grille);wall*=mix(.45,1.,smoothstep(.12,.3,v));roughly=.6;crease=mix(.6,1.,smoothstep(0.,.8,v));
   }else if(style<-5.5&&style>-6.5){ // dormer window
    float d=max(abs(u-L*.5)-L*.31,abs(v-H*.5)-H*.36);float o=inside(d,px);wall=mix(wall,vec3(.02,.025,.03),o*.9);glassy=o;
   }else if(style<-6.5){float d=max(abs(u-L*.5)-.55,abs(v-H*.8)-1.4);wall=mix(wall,vec3(.02),inside(d,px));}
  }else{
   // The wall below a cornice is in its shade.
   float cor=style==4.?.12:style==5.?.2:.38;float shadow=smoothstep(-px,px,(H-.32-v)-cor*drop_.y);
   float band=inside(max(v-H,H-.32-v),px)*(1.-behind_);shadow=mix(shadow,1.,behind_);
   if(style>0.){sunlit*=mix(shadow,1.,band);wall=mix(wall,vTrim*(.9+.2*broad),band);}
   float streak=noise(vec2(u*2.9+.5*noise(vec2(u*.6,v*.7)),v*.23)+seed*57.)*.6+noise(vec2(u*.55,v*.47)+seed*23.)*.4;wall*=mix(.92+.13*smoothstep(.25,.75,streak),.985,smoothstep(.10,.32,px)*.7);
   wall*=mix(vec3(.72,.70,.66),vec3(1.),smoothstep(0.,1.4,v+.5*noise(vec2(u*.9,3.))));
   // Rows and columns of windows.
   float pitch=style==1.?3.4:style==2.?3.3:style==3.?1.6:style==4.?1.5:style==5.?(h1(seed*83.)>.5?7.2:5.4):style==6.?6.:style==9.?5.6:PITCH;
   float rows=max(1.,floor(H/S+.3)),s=H/rows,cols=max(1.,floor((L-.9)/pitch+.35)),w=L/cols;
   float cu=floor(u/w),fu=u-(cu+.5)*w,cv=clamp(floor(v/s),0.,rows-1.),fv=v-cv*s,id=h1(cu*7.13+cv*37.7+seed*911.),id2=h1(cu*3.7+cv*11.3+seed*503.);
   float ww=.52,y0=.95,y1=2.25,frame=.055,bars=0.,recess=.20,shut=0.,blank=.0;
   bool low_=cv<.5;
   // No two houses of a street were kept by the same people: one has iron balconies, one lost its shutters, one was painted last year.
   float own_=h1(seed*37.3),own2_=h1(seed*61.7),rail_=0.;bool lived=(style==1.||style==2.)&&own_<.5;
   if(style==1.){ww=.62+.22*step(.55,h1(cu+seed*71.));y0=low_?.75:.9;y1=min(s-.35,2.2);bars=1.;blank=.22;}
   if(style==2.){ww=.58;y0=low_?.45:.55;y1=min(s-.42,low_?2.75:2.65);bars=2.;blank=.02;shut=1.;}
   if(style==3.){ww=w*.5-.05;y0=.95;y1=s-.45;frame=.05;recess=.12;}
   if(style==6.){ww=1.5;y0=min(s-1.9,3.4);y1=min(s-.9,4.3);blank=.25;frame=.07;}
   if(style==7.){ww=low_?w*.5-.22:.56;y0=low_?.35:.7;y1=low_?s-.75:min(s-.5,2.5);bars=low_?0.:2.;blank=.03;}
   if(style==1.||style==2.){ww*=.90+.22*own2_;if(lived&&!low_&&(own_<.22||mod(cu,3.)<1.)){y0=.12;rail_=1.;}}
   float opened=1.;
   if(id<blank||L<1.7||(style==0.&&(id<.55||s<2.2)))opened=0.;
   if(style==0.){ww=.5;y0=1.;y1=min(s-.4,2.1);}
   float far=smoothstep(.35,1.3,px/ww*.9);
   if(style==4.){
    // Curtain wall: glass from slab to slab behind a fine grid.
    float grid=min(abs(abs(fu)-w*.5),min(fv,s-fv)),even_=smoothstep(.25,.70,px/w),bar=mix(inside(grid-.045,px)*min(1.,.16/px),.14,even_),span=mix(inside(fv-.85,px),.85/s,smoothstep(.3,.8,px/s));
    // Too far off to tell the panes apart, the wall is one even sheet.
    vec3 tone=mix(vTint.rgb,vTrim,.1);
    vec3 pane=mix(vec3(.012,.016,.02)+tone*.05,tone*.16,span);
    float blind=step(.62,id)*inside(-(fv-(s-1.6*id2)),px);pane=mix(pane,vec3(.16),mix(blind,.16,even_)*.5*(1.-span));
    wall=mix(pane,vTrim*.55,bar*(1.-.6*far));glassy=1.-bar*(1.-.5*far);mirror=.13+.09*h1(seed*13.);blur=smoothstep(.12,.7,px);lean=vec2(id-.5,id2-.5)*.035*(1.-blur)*(1.-even_);roughly=.5;glow+=night*mix(step(.66,id2)*step(1.-some,fract(id*57.3+id2*31.7)),.34*some,even_)*(1.-span)*mix((.28+1.05*smoothstep(.9,s-.15,fv))*mix(1.,.30,step(.42,fract(id*13.7))*step((fract(id*91.3)-.5)*w,fu)),.75,even_)*vec3(1.,.80,.50)*.35;/* a lamp under the ceiling, and half the curtains drawn */
    // What is left of a tower from across the water: piers or belts, plant floors, a crown.
    float big=smoothstep(.30,1.,px)*step(34.,H),kin=h1(seed*57.),pier=inside(2.6-abs(fract(u/7.2)-.5)*7.2,px),belt=inside(4.0-abs(fract(v/11.6)-.5)*11.6,px),plant=max(inside(abs(mod(v,61.)-56.)-2.6,px),inside(H-6.5-v,px));
    float line_=max((kin<.45?pier*.8:kin<.78?belt*.75:pier*belt*.7),plant*.9)*big;vec2 pan=floor(vec2(u/7.2,v/11.6));
    wall=mix(wall,mix(tone,vTrim,.35)*(kin<.6?.52:.2),line_);glassy*=1.-line_*.75;lean+=(vec2(h1(pan.x*3.1+pan.y*7.7+seed*5.),h1(pan.x*9.3+pan.y*2.9+seed*8.))-.5)*.05*big;
    // An office of five floors from across the park: its panes are too fine to tell apart, and it stood there as a dark cube. The floors still
    // show, a pier every other bay, some rooms with the blinds down, and a parapet that is no glass.
    if(H<34.){float seen_=smoothstep(.09,.24,px)*(1.-smoothstep(.45,1.1,px/s)),pw=w*(kin<.5?4.:6.),floor_=inside(abs(fv-.34)-.36,px),pier_=inside(abs(mod(u+pw*.5,pw)-pw*.5)-.26,px),top_=inside(H-1.1-v,px),blind_=step(.60,h1(floor(u/pw)*3.7+cv*9.1+seed*13.))*inside(abs(fract(v/s)-.68)-.18,px/s);
     float bar_=max(max(floor_,pier_*step(.25,kin)),top_)*seen_;wall=mix(wall,mix(tone,vTrim,.7)*.95,bar_*.92);mirror=mix(mirror,.055,seen_);wall*=1.-.45*seen_*(1.-bar_)*inside(abs(fv-s+.22)-.22,px);wall=mix(wall,vec3(.24,.23,.21),blind_*seen_*(1.-bar_)*.8);glassy*=1.-max(bar_*.85,blind_*seen_*.8);}
   }else if(style==5.){
    // Balconies: a pale slab edge, a rail, and shade behind.
    // Some bays carry a balcony the full width; others are plain wall with a window.
    float flush=step(${'FLUSH'},h1(cu*1.71+seed*29.))*step(2.5,cols),party=flush>.5?1.05:w*.5-.14,rec=mix(1.35,.16,flush),hole=inside(max(abs(fu)-party,max(mix(.24,.95,flush)-fv,fv-(s-mix(.02,.62,flush)))),px);
    float slab=inside(max(abs(fu)-party,fv-.24),px)*(1.-flush);
    float back_,over;vec3 in_=niche(vec2(fu,fv),party,mix(.10,.95,flush),s-mix(.02,.62,flush),rec,px,back_,over);
    float lit=smoothstep(-px-.05,px+.05,(s-.02)-in_.y-in_.z*drop_.y)*smoothstep(-.1,.1,party-abs(in_.x+in_.z*drop_.x))*(1.-over*(1.-back_));
    float door=max(flush,inside(max(abs(in_.x)-party*.6,in_.y-2.35),px))*back_;float calm=smoothstep(.07,.30,px);vec3 back=mix(vTint.rgb*mix(over>.5?.66:.94,.82,back_),vec3(.045,.06,.07),door);
    // From afar curtains and dark rooms blend to one tone in every bay.
    float cur=door*mix(step(.45,id)*step(abs(fract(in_.x*.9+id)-.5),.30),.36,calm);back=mix(back,vec3(.42,.40,.36),cur);
    float rail=inside(fv-1.18,px)*(1.-slab)*(1.-flush),kindr=step(.42,h1(seed*41.));
    wall=mix(wall,back,hole);glassy=hole*door*(1.-cur)*(1.-rail);crease=mix(1.,.72,hole*(1.-flush));sunlit*=mix(1.,lit,hole*(1.-slab));
    vec3 screen=mix(vec3(.24,.32,.33),vTrim*.95,.35+.6*kindr);float barsr=mix(.62,.9,kindr);wall=mix(wall,screen,rail*hole*barsr);sunlit=mix(sunlit,1.*smoothstep(-.6,.6,v-shadeTop),rail*hole*barsr);
    wall=mix(wall,vTrim*(.92+.16*broad),slab);sunlit=mix(sunlit,smoothstep(-.6,.6,v-shadeTop),slab);roughly=mix(.85,.5,rail*hole);
    glow+=night*hole*mix(step(.6,id2)*step(1.-some,fract(id*57.3+id2*31.7))*(.35+1.1*fract(id*23.1+id2*5.7)),.36*some,calm)*vec3(1.,.74,.44)*.22;ROOMS mirror=.12;lean=mix(lean,vec2(0.),glassy);blur=smoothstep(.05,.4,px);
   }FRONTS else if(opened>.5){
    float arch=style==8.?.6:0.;float d=max(abs(fu)-ww,max(y0-fv,fv-y1));
    if(style==8.){y0=1.6;y1=s*.72;ww=.6;d=max(max(abs(fu)-ww,y0-fv),fv>y1?length(vec2(fu,fv-y1))-ww:-1.);}
    if(style==9.){y0=1.3;ww=1.22;y1=s*.60;d=max(max(abs(fu)-ww,y0-fv),fv>y1?length(vec2(fu,fv-y1))-ww:-1.);}
    float open_=inside(d,px);
    // Stone or timber around the opening, with its sill.
    float around=inside(d-(style==9.?.34:style==2.||style==7.?.16:.09),px)-open_,sill=inside(max(abs(fu)-ww-.12,max(y0-.13-fv,fv-y0)),px)*(1.-open_);
    wall=mix(wall,vTrim*(.88+.2*broad),clamp(around*(style==1.?.55:.85)+sill,0.,1.));
    wall*=1.-.45*inside(max(abs(fu)-ww-.1,max(fv-(y0-.13),y0-.13-.10*drop_.y-fv)),px)*(1.-open_)*step(.1,l.z);
    // Shutters folded back against the wall.
    float folded=0.;vec3 leaf_=shutter*(own2_<.22?vec3(.52):own2_<.40?vec3(1.9,1.75,1.6):own2_<.52?vec3(1.5,.86,.52):vec3(.82+.36*own_))*(.86+.28*id2)*(.8+.25*step(.5,fract(fv*14.))*(1.-far));
    bool has_=shut>0.&&${'SHUTTERS'}>.5&&!low_&&own2_<.86;
    // Who is out has closed them, who sleeps has closed one, and here and there a leaf hangs half open.
    float sleeps=h1(cu*5.9+cv*17.3+seed*271.);
    if(has_){float e=abs(fu)-ww-.30,w_=sleeps>.80&&sleeps<.88?.15:.27,sh=inside(max(abs(e+.27-w_)-w_,max(y0-fv,fv-y1)),px)*(sleeps<.14?0.:sleeps<.24?step(0.,fu):1.);wall=mix(wall,leaf_,sh);folded=sleeps<.14?1.:sleeps<.24?step(fu,0.):0.;}
    // Rain runs off both ends of a sill and leaves its grey there.
    wall*=1.-.20*(1.-smoothstep(.03,.17,abs(abs(fu)-ww-.05)))*smoothstep(y0-1.5,y0-.15,fv)*step(fv,y0-.1)*(.3+.7*id2)*step(style,2.5);
    // In the recess the lintel and one jamb throw their shadow.
    float back_,over;vec3 in_=niche(vec2(fu,fv),ww,y0,y1,recess*step(style,7.5),px,back_,over);vec2 q=in_.xy+in_.z*drop_;float litq=inside(max(abs(q.x)-ww,max(y0-q.y,q.y-y1)),px+.03);
    float hw=ww-frame,fx=in_.x,fy=in_.y,fd=max(abs(fx)-hw,max(y0+frame-fy,fy-(y1-frame)));float pane=inside(fd,px);
    float cross_=min(abs(fx),1e3);if(bars>1.5)cross_=min(cross_,abs(fy-(y1-.62)));if(bars>.5&&bars<1.5)cross_=min(cross_,min(abs(abs(fx)-ww*.5)+.012,abs(fract((fy-y0)/(y1-y0)*3.)-.5)<.5?abs(fract((fy-y0)/(y1-y0)*3.+.5)-.5)*(y1-y0)/3.+.012:1.));
    if(style==9.)cross_=min(min(abs(abs(fx)-ww*.42),abs(fract((fy-y0)/1.05+.5)-.5)*1.05),abs(fy-y1));if(style==3.)cross_=1.;if(style==7.&&low_)cross_=abs(fy-(y1-.55));
    float muntin=inside(cross_-.028,px)*pane;pane*=1.-muntin*(1.-.6*far);
    vec3 room=vec3(.018,.02,.022)+.03*id2*vec3(1.,.8,.6);
    float net=step(.38,id)*step(id,.62),side_=step(.62,id)*step(ww*.45,abs(fx+look_.x*.12)),blind=step(.55,id2)*step(y1-(y1-y0)*(.2+.6*id),fy+look_.y*.06);
    room=mix(room,vec3(.30,.29,.27),net*.75);room=mix(room,vec3(.26,.22,.18)*(.6+.8*id2),side_*.8);room=mix(room,vec3(.40,.38,.34),blind*.8);
    vec3 hole=mix(mix(vTrim*(over>.5?.60:.80),vTrim*.86,back_),room*(.5+.5*litq),pane);
    wall=mix(wall,hole,open_);sunlit*=mix(1.,litq,open_);glassy=pane*open_;crease=mix(crease,.72,open_*(1.-pane));roughly=mix(roughly,.5,open_*(1.-pane));
    if(folded>0.){float f_=open_*folded*(1.-.7*inside(abs(fu)-.012,px));wall=mix(wall,leaf_*.94,f_);glassy*=1.-f_;}
    if(style<2.5){
     // Cloth over a window on the sunny side, one paint for the whole house, faded where the sun has had it longest.
     float cloth_=step(.80,h1(seed*19.1))*step(h1(cu*2.3+cv*9.1+seed*77.),.42)*step(.05,l.z),reach_=.45+.55*id2,drop=max(abs(fu)-ww-.12,max(y1-reach_-fv,fv-y1-.08)),on_=inside(drop,px)*cloth_;
     vec3 dye=own_<.35?vec3(.50,.44,.33):own_<.6?vec3(.36,.10,.07):own_<.8?vec3(.10,.17,.13):vec3(.52,.50,.46);if(own2_>.5)dye=mix(dye,vec3(.55,.53,.48),step(.5,fract(fu*3.4))*(1.-smoothstep(.08,.25,px))+.5*smoothstep(.08,.25,px));
     wall=mix(wall,dye*(.8+.3*id),on_);sunlit=mix(sunlit,smoothstep(-.6,.6,v-shadeTop),on_);glassy*=1.-on_;
     sunlit*=1.-.75*cloth_*(1.-on_)*inside(max(abs(fu)-ww-.05,max(y1-reach_-.7*drop_.y-fv,fv-y1+reach_)),px+.05);
     if(rail_>.5){
      // Iron bars before the door, a slab underneath, and the shade of the slab on the wall below.
      // They stand half an arm out from the wall, so they move against it, and from below one sees the slab from underneath.
      float wide=ww+.24,ru=fu-look_.x*.36,rv=fv-look_.y*.36,bar_=mix(inside(abs(fract(ru/.11)-.5)*.11-.011,px),.24,smoothstep(.03,.09,px)),iron=inside(max(abs(ru)-wide,max(.10-rv,rv-1.06)),px),topr_=inside(max(abs(ru)-wide,abs(rv-1.04)-.022),px)*min(1.,.05/px+.35),slab_=inside(max(abs(ru)-wide-.05,max(-.06-rv,rv-.10)),px),under_=inside(max(abs(mix(fu,ru,.5))-wide-.05,max(-.06-fv,rv+.06)),px)*(1.-slab_);
      float on=max(iron*bar_,topr_);wall=mix(wall,vec3(.035,.036,.038),on);glassy*=1.-on;wall=mix(mix(wall,vTrim*.62,under_),vTrim*.86,slab_);sunlit*=1.-under_;glassy*=1.-max(slab_,under_);}
     // A cooler on brackets under every tenth window.
     float cool_=step(h1(cu*8.7+cv*3.9+seed*43.),.10)*(1.-rail_)*step(.5,cv),atc_=max(abs(fu-.1)-.40,abs(fv-.42)-.27),box_=inside(atc_,px)*cool_;
     wall*=1.-.45*cool_*inside(max(abs(fu-.1+.3*drop_.x)-.40,abs(fv-.42+.3*min(1.5,drop_.y))-.27),px)*(1.-box_);wall=mix(wall,mix(vec3(.52,.51,.48),vec3(.07),inside(length(vec2(fu,fv-.42))-.21,px)*.8),box_);
    }
    blur=smoothstep(.05,.4,px);lean=mix(lean,vec2(id-.5,id2-.5)*.045*(1.-.8*blur),glassy);mirror=.085;
    glow+=night*glassy*step(.55,id2)*step(1.-some,fract(id*57.3+id2*31.7))*vec3(1.,.76,.46)*(.18+.3*id);
   }
   if((style==1.||style==2.)&&L>5.){
    // Down pipes, from the gutter to the pavement, dark or in the paint of the wall, each with its line of shade.
    float gap_=L>19.?L/floor(L/12.):L,e_=abs(mod(u,gap_)-.24-.12*own_),p_=inside(e_-.055,px)*min(1.,.11/px),s_=inside(abs(mod(u,gap_)-.24-.12*own_-.10*sign(drop_.x))-.05,px)*min(1.,.10/px);
    wall*=1.-.35*s_*step(.05,l.z);wall=mix(wall,own2_<.6?vTint.rgb*.72:own2_<.8?vec3(.42,.42,.40):vec3(.13,.12,.11),p_*.8);glassy*=1.-p_;}
   // Halls are clad in panels: open joints, and streaks where the rain runs off the parapet.
   if(style==6.){float eu=3.-abs(fract(u/6.)-.5)*6.,ev=1.6-abs(fract(v/3.2)-.5)*3.2,rain=noise(vec2(u*1.7,v*.11+seed*9.));
    wall*=(1.-.42*max(inside(eu-.05,px),.7*inside(ev-.045,px)))*(1.-.20*rain*rain*smoothstep(0.,6.,v))*(.93+.14*h1(floor(u/6.)*3.7+floor(v/3.2)*7.9+seed*31.));}
   // The marquee: panels laced every five metres, some of them clear with bars in them, a hem that hangs from the roof and a skirt gone grey on the grass.
   if(cloth){float pu=abs(mod(u,5.)-2.5),no_=h1(floor(u/5.)*3.1+seed*41.),see=step(no_,.42)*inside(max(pu-2.1,max(.7-v,v-min(H-.7,2.9))),px),bar=min(1.,.06/px)*inside(min(abs(mod(pu,1.4)-.7),abs(v-1.8))-.03,px);
    wall*=1.-.30*inside(2.46-pu,px)*min(1.,.08/px+.2);wall*=.93+.09*noise(vec2(u*1.3+v*.4,v*.35+seed*7.));wall=mix(wall,vec3(.10,.115,.12),see*(1.-bar)*.86);glassy=see*(1.-bar)*.7;mirror=.05;
    wall*=1.-.30*inside(max(abs(v-(H-.42))-.07,-1.),px);wall*=mix(vec3(.70,.70,.62),vec3(1.),smoothstep(.05,.5,v));}
   // A shed or a kiosk has a door in one of its walls, of planks or of steel, in a frame, and the wall is boarded at its corners.
   else if(style==0.&&L>2.4){float at_=L*(.28+.44*h1(seed*19.)),has=step(h1(seed*71.+floor(L*7.)),.55),du=abs(u-at_)-(L>5.?1.15:.48),dd=max(du,max(.06-v,v-2.12)),leaf_=inside(dd,px)*has,frame_=inside(dd-.09,px)*has-leaf_;
    wall=mix(wall,vTrim*.8,frame_);wall=mix(wall,mix(vTint.rgb*.55,vec3(.16,.19,.17),step(.5,h1(seed*29.)))*(.86+.2*step(.5,fract(u*4.)))*mix(1.,.82,smoothstep(1.2,0.,v)),leaf_);glassy*=1.-max(leaf_,frame_);
    wall=mix(wall,vTrim*.82,inside(min(u,L-u)-.09,px)*step(4.5,vTint.w)*step(vTint.w,5.5)*.8);sunlit*=mix(1.,smoothstep(-px,px,(H-.05-v)-.40*drop_.y),step(.5,H-2.));}
   if(style==6.&&H>4.){
    // What a hall is: a skirt of concrete that the lorries have scraped, sheeting in two colours or a band of it, a strip of windows for the
    // office at one end, and a glazed way in under a canopy where the people go. No two halls have the same of it.
    float a_=h1(seed*17.),b_=h1(seed*53.),wall_=floor(L*3.)+seed*31.,skirt=inside(v-(.55+.7*b_),px);
    vec3 two=a_<.35?mix(vTrim*.85,vTint.rgb*.5,.35):a_<.6?vTint.rgb*.58:a_<.8?mix(vTint.rgb,vec3(.075,.095,.12),.72):mix(vTint.rgb,vec3(.26,.10,.075),.55);
    float from=a_<.5?H*.62:H-1.7,up_=a_<.5?inside(from-v,px):inside(abs(v-H*.5)-H*.16,px);wall=mix(wall,two*tex*(.86+.28*broad),up_*step(b_,.8));
    wall=mix(wall,vec3(.33,.32,.30)*(.75+.4*broad)*(1.-.35*smoothstep(.45,.8,noise(vec2(u*.8,v*3.)))),skirt);
    wall*=1.-.35*inside(abs(v-(.55+.7*b_)-.03)-.035,px)*min(1.,.08/px);
    // The office strip: four to nine bays of it, on two of three walls that are long enough.
    float len_=min(L*.45,8.+18.*h1(wall_)),x0=mix(1.6,L-len_-1.6,step(.5,h1(wall_*1.7))),row_=H>7.?step(H*.5,v):0.,vb=mod(v,max(3.3,H*.5));
    float strip=inside(max(abs(u-x0-len_*.5)-len_*.5,max(1.25-vb,vb-2.55)),px)*step(h1(wall_*2.3),.66)*step(14.,L),mull=inside(abs(mod(u-x0,1.35)-.675)-.63,px)*mix(1.,.93,smoothstep(.1,.5,px));
    vec3 g1=mix(vec3(.018,.022,.026),vec3(.26,.25,.23),step(.6,h1(floor((u-x0)/1.35)*7.3+row_*3.+seed))*step(1.7,vb)*.8);
    wall=mix(wall,mix(vTrim*.5,g1,mull),strip);glassy=mix(glassy,mull,strip);mirror=mix(mirror,.10,strip);sunlit*=1.-.6*strip*smoothstep(2.3,2.5,vb);
    // The way in.
    float e_=L*(.3+.4*h1(wall_*5.1)),de=max(abs(u-e_)-2.4,v-3.0),in2=inside(de,px)*step(.45,h1(wall_*3.9))*step(18.,L),pane_=inside(min(abs(mod(u-e_+2.4,1.2)-.6)-.55,1.),px)*inside(.12-abs(v-2.2),px);
    wall=mix(wall,mix(vTrim*.45,vec3(.03,.036,.04),pane_),in2);glassy=mix(glassy,pane_*.9,in2);crease*=1.-.5*in2;
    float can=inside(max(abs(u-e_)-3.1,abs(v-3.2)-.16),px)*step(.45,h1(wall_*3.9))*step(18.,L),shc=inside(max(abs(u-e_+drop_.x*1.1)-3.1,abs(v-3.1+min(drop_.y,2.4)*.8)-min(drop_.y,2.4)*.8),px)*step(.45,h1(wall_*3.9))*step(18.,L);
    sunlit*=1.-.85*shc;wall=mix(wall,vTrim*.7,can);glassy*=1.-can;}
   if(style==6.&&L>9.){float g_=L/max(1.,floor(L/14.)),p_=inside(abs(mod(u,g_)-.35)-.07,px)*min(1.,.14/px),s_=inside(abs(mod(u,g_)-.35-.13*sign(drop_.x))-.06,px)*min(1.,.12/px);wall*=1.-.35*s_;wall=mix(wall,mix(vTrim*.6,vTint.rgb*.5,step(.5,h1(seed*3.))),p_*.85);glassy*=1.-p_;}
   if(style==6.&&cv<.5){float bay=max(1.,floor(L/9.)),bw=L/bay,bu=abs(mod(u,bw)-bw*.5),dk=inside(max(bu-1.9,v-3.6),px)*step(.4,h1(floor(u/bw)+seed*9.));vec3 col=mix(vTrim*.5,vTint.rgb*.7,.4)*(.8+.3*mix(step(.5,fract(v*4.)),.5,smoothstep(.04,.10,px)));wall=mix(wall,col,dk);}
   // String course at each floor.
   if((style==2.||style==7.)&&cv>.5){float c=inside(max(fv-.16,-fv),px);wall=mix(wall,vTrim*.92,c*.8);}
  }
  // The sky reaches less of a wall under its eaves and at its foot. The lens reckons the same for what is close; this holds for a house across the valley and on every setting.
  if(style>-.5&&behind_<.5)crease*=(1.-.34*exp(-max(0.,H-v)*1.3))*(1.-.30*exp(-max(0.,v)*.9));
  STREETS
  diffuseColor.rgb=wall*mix(1.,.55+.45*dark,step(style,-.5)*.6+.4);
 }
`
// A lit flat behind its balcony: the door is bright and the wall beside it is not, a lamp hangs somewhere in the room, a curtain covers half of it,
// the rail stands dark before the light, and one in six has another lamp than the rest.
const rooms=`{float in2_=inside(max(abs(in_.x)-party*.6,in_.y-2.35),px)*back_,lamp_=exp(-1.7*length(vec2(in_.x-(id-.5)*party,in_.y-2.1))),cloth_=step(.45,id)*smoothstep(-.08,.08,in_.x*(id>.72?1.:-1.)-party*(.35*id2-.1));
     glow*=mix(mix(.10+.55*lamp_,(.42+1.9*lamp_)*mix(1.,.42,cloth_),in2_)*(1.-.72*rail),.62,calm*.7)*mix(vec3(1.),vec3(.84,1.06,1.55),step(.84,fract(id*31.3+id2*11.1)));}`
export function buildings(sc:T.Object3D,list:Building[],region:Region,sun:T.Vector3,murk:number,night:number|boolean,name:string,scale:number|((d:number)=>number)=1){
 if(!sheets||!list.length)return
 const out:Buffers={p:[],n:[],at:[],kind:[],tint:[],trim:[],far:[],i:[]},r=rand(4711)
 for(const b of list){
  const cx=b.p[0],cz=b.p[1],r_=Math.hypot(cx,cz),k=scale===1?1:typeof scale==='function'?scale(r_):Math.min(1,960/r_)
  raise(out,b,styles(region,b),r,k,!!region.fronts&&!spare,(region.gloom??2)/2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(out.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(out.n,3))
 g.setAttribute('at_',new T.Float32BufferAttribute(out.at,4));g.setAttribute('kind_',new T.Float32BufferAttribute(out.kind,4))
 g.setAttribute('tint_',new T.Float32BufferAttribute(out.tint,4));g.setAttribute('trim_',new T.Float32BufferAttribute(out.trim,3));g.setAttribute('far_',new T.Float32BufferAttribute(out.far,1));g.setIndex(out.i)
 const far_=scale!==1,own=region.distant,late=night===1.15
 // Light and air were measured on photographs taken by day. Under a low sun the same walls are half as light against the sky, and more air lies before the far ones.
 const dusk=!own?undefined:night===1?own.dusk&&[...own.dusk,far_?.10:.45,Number(far_)]:late&&far_?'low':undefined,light=!own?1:late?own.low??1:night?1:far_?own.light:name==='Town'?own.near:1,air=far_&&own?.air||1
 const shades=Number(night)?Number(night)===1?region.gloaming:undefined:region.umbra,vec=(v:readonly number[])=>`vec3(${v.map(v=>v.toFixed(3)).join()})`,umbra=shades?`*(vKind.x>-.5||vKind.x<-2.5?${shades.length>3?`mix(${vec(shades.slice(3))},${vec(shades.slice(0,3))},smoothstep(170.,420.,length(vViewPosition)*spread))`:vec(shades)}:vec3(1.))`:''
 const mat=new T.MeshStandardMaterial({roughness:.9,metalness:0}),sheet=sheets,shutter=new T.Color(region.shutter??0x506458)
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{walls:{value:sheet[0]},wallsN:{value:sheet[1]},sunAt:{value:sun},night:{value:Number(night)},shutter:{value:shutter}})
  s.vertexShader='attribute vec4 at_,kind_,tint_;attribute vec3 trim_;attribute float far_;varying vec4 vAt,vKind,vTint;varying vec3 vTrim,place_,wallN;varying float spread;\n'+s.vertexShader.replace('#include <project_vertex>',`vec3 rest_=transformed;transformed+=(1.-1./far_)*cameraPosition;\n#include <project_vertex>\nvAt=at_;vKind=kind_;vTint=tint_;vTrim=trim_;spread=far_;wallN=normal;place_=(modelMatrix*vec4(rest_,1.)).xyz;`)
  s.fragmentShader='uniform vec3 shutter;\n'+facade.replace('uniform vec3 murk_;','')+s.fragmentShader
   .replace('#include <map_fragment>',facadeMap.replace("SHUTTERS",region.shutter===undefined?'0.':'1.').replace('FLUSH',(region.balconies??.7).toFixed(2)).replace('PITCH',region.fronts?bays:'3.2').replace('FRONTS',()=>region.fronts?fronts:'').replace('STREETS',region.fronts?streets:'').replace('ROOMS',region.rooms?rooms:'')+(light===1?'':`\n if(vKind.x>-.5)diffuseColor.rgb*=${light.toFixed(2)};`))
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughly,mix(.05,.34,blur),glassy);')
   .replace('#include <normal_fragment_maps>',`{vec3 t_=normalize(vec3(-wallN.z,0.,wallN.x)+vec3(1e-4,0.,0.)),b_=cross(wallN,t_);float k_=mix(.8*(1.-smoothstep(60.,220.,vViewPosition.z)),1.,glassy);normal=normalize(normal+mat3(viewMatrix)*(t_*lean.x+b_*lean.y)*k_);}`)
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor=mix(vec3(.03),vec3(mirror),glassy);material.specularF90=mix(.35,1.,glassy);')
   .replace('#include <aomap_fragment>','reflectedLight.directDiffuse*=sunlit;reflectedLight.directSpecular*=sunlit*mix(.35,1.,glassy);reflectedLight.indirectDiffuse*=crease'+umbra+';reflectedLight.indirectSpecular*=mix(.3,1.,glassy);totalEmissiveRadiance+=glow'+(region.fronts?'*(night>.5&&night<1.1?2.8:1.)':'')+';')
   .replace('#include <fog_fragment>',veil(murk,!!region.fronts,air,dusk,region.afterglow))
 }
 mat.customProgramCacheKey=()=>'estate6'+murk+(scale===1?'':'c'+air)+(dusk==='low'?'l':dusk?'n'+dusk.join():'')+light+umbra+(region.afterglow??'')+(region.shutter===undefined?'':'s')+(region.balconies??'')+(region.fronts?'f':'')+(region.rooms?'r':'')
 const m=new T.Mesh(g,mat);m.name=name;m.castShadow=scale===1;m.receiveShadow=scale===1;m.frustumCulled=false;sc.add(m)
 return m
}

// The town from the edge of the survey to the horizon. Whoever rides sees nothing of it over the stands and the nearer roofs, so it is
// drawn only for an eye above them.
function beyond(sc:T.Scene,root:T.Object3D,d:Place,region:Region,sun:T.Vector3,murk:number,night:number|boolean){
 const t=d.town;if(!t?.length)return
 const list:Building[]=[]
 for(let i=0;i<t.length;i+=7){
  const x=t[i]/5,z=t[i+1]/5,l=t[i+2]/20,w=t[i+3]/20,a=t[i+4]/1e4,c=Math.cos(a),s=Math.sin(a),h=t[i+6]/10,
   // The ground ends before they begin, and sky showed under their feet: they reach down as far as a lens on a mast can look.
   down=.014*Math.max(0,Math.hypot(x,z)-600)
  list.push({k:h>30?2:h>9.3||l*w>105?1:0,h:h+down,b:0,y:t[i+5]/10-down,r:h>9.3||l*w>105?0:i%3?2:1,c:'',rc:'',m:'',n:'',p:[[-l,-w],[-l,w],[l,w],[l,-w]].flatMap(([u,v])=>[x+u*c-v*s,z+u*s+v*c])})
 }
 const m=buildings(root,list,region,sun,murk,night,'Town beyond',r=>(700+255*(1-Math.exp(-Math.max(0,r-700)/900)))/r)
 if(!m)return
 // The painted horizon would stand before it. That one is for the eyes below.
 const painted=sc.getObjectByName('Surveyed horizon') as T.Mesh|undefined,before=painted?.onBeforeRender,high=(eye:T.Camera)=>eye.matrixWorld.elements[13]>6
 m.onBeforeRender=(_r,_s,eye)=>m.geometry.setDrawRange(0,high(eye)?Infinity:0)
 if(painted&&before)painted.onBeforeRender=function(...a){before.apply(painted,a);painted.geometry.setDrawRange(0,high(a[2])?0:Infinity)}
}

// ---------------------------------------------------------------- ground
export function height(d:Place,x:number,z:number){
 const n=d.grid,k=(n-1)/(2*d.half),u=clip((x+d.half)*k,0,n-1.001),v=clip((z+d.half)*k,0,n-1.001),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,R=d.relief
 return ((R[j*n+i]*(1-f)+R[j*n+i+1]*f)*(1-g)+(R[(j+1)*n+i]*(1-f)+R[(j+1)*n+i+1]*f)*g)/10
}
// Metres past the edge of the water, negative on land.
function beach(img:HTMLImageElement,half:number,quay?:number){
 const n=256,c=document.createElement('canvas');c.width=c.height=n
 const x=c.getContext('2d',{willReadFrequently:true})!;x.imageSmoothingQuality='high';x.drawImage(img,0,0,n,n)
 const a=x.getImageData(0,0,n,n).data,at=(i:number,j:number)=>{const s=(a[4*(clip(j,0,n-1)*n+clip(i,0,n-1))+2]/255-.5)*2;return Math.sign(s)*s*s*100}
 const far=(X:number,Z:number)=>{const u=(X/(2*half)+.5)*n-.5,v=(Z/(2*half)+.5)*n-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g}
 // A quay cuts the land off along a straight line ahead of the ring.
 return quay===undefined?far:(X:number,Z:number)=>Math.max(far(X,Z),quay-Z)
}
// One channel of a picture of the ground, from nought to one.
function channel(img:HTMLImageElement,half:number,k:number){
 const n=512,c=document.createElement('canvas');c.width=c.height=n
 const x=c.getContext('2d',{willReadFrequently:true})!;x.drawImage(img,0,0,n,n);const a=x.getImageData(0,0,n,n).data
 return (X:number,Z:number)=>a[4*(clip(Math.floor((Z/(2*half)+.5)*n),0,n-1)*n+clip(Math.floor((X/(2*half)+.5)*n),0,n-1))+k]/255
}
function plain(img:HTMLImageElement,srgb=false){const t=new T.Texture(img);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;t.flipY=false;t.needsUpdate=true;return squeeze(t)}
// A mountain of limestone over the sea: scrub in the gullies and on the ledges, every crown with a light and a dark side, and pale
// beds of rock with cracks across them where nothing holds.
const cliffs=`{
      vec2 toSun=toSun_;float fold=noise(q*.011)*.40+noise(q*.029+3.)*.26+noise(q*.071+8.)*.17+noise(q*.19+1.)*.10+noise(q*.47+4.)*.07,steep=smoothstep(.10,.42,tilt);
      float bed=noise(vec2(at3.y*.21+2.*noise(q*.02),(q.x+q.y)*.012))*.55+noise(vec2(at3.y*.62+1.5*noise(q*.05),(q.x-q.y)*.03+7.))*.45,crack=noise(vec2((q.x+q.y)*.33,at3.y*.05+noise(q*.04)*3.))*.6+noise(vec2((q.x-q.y)*.71,at3.y*.09))*.4;
      vec3 rock=mix(vec3(.125,.118,.102),vec3(.40,.385,.345),smoothstep(.22,.74,bed*.62+crack*.38))*(.82+.36*noise(q*.23+5.));rock=mix(rock,vec3(.30,.215,.13),.34*smoothstep(.55,.80,noise(vec2(at3.y*.10,(q.x+q.y)*.02)+4.)));
      float crownA=noise(q*.24)*.55+noise(q*.57+2.)*.45,crownB=noise(q*.24+toSun*.34)*.55+noise(q*.57+2.+toSun*.42)*.45,side_=clamp(.5+2.2*(crownA-crownB),0.,1.);
      vec3 bush=mix(vec3(.016,.024,.011),mix(vec3(.066,.086,.030),vec3(.104,.102,.046),noise(q*.05+6.)),side_)*(.70+.6*crownA);
      float grown=smoothstep(.0,.045,fold+.16*(crownA-.5)-.455-.12*steep-.05*smoothstep(150.,420.,at3.y));vec3 dry=mix(vec3(.150,.132,.078),vec3(.20,.178,.120),noise(q*.31));
      cloth=mix(mix(dry,rock,max(steep,smoothstep(.42,.60,noise(q*.055+2.)))),bush,grown);}
     `
// In parts, see view/parts.ts.
export function* estate(sc:T.Scene,name:string,region:Region,sun:T.Vector3,murk:number,night:boolean,low:boolean,evening=false,white=1){
 const found=places.get(name);if(!found||!sheets)return
 const {data:d}=found,lie=region.carve?(x:number,z:number)=>region.carve!(x,z,height(d,x,z)):(x:number,z:number)=>height(d,x,z),root=new T.Group();root.name='Show ground';sc.add(root);spare=low
 const reach=sc.userData.shadeReach as {x:number,z:number,mid:number,mx?:number}|undefined??{...shadeReach,mid:0},cover=plain(found.cover),shade=plain(found.shade),sheet=sheets,axis=sun.clone().normalize()
 {
  // One grid for the lie of the land, drawn out at its edge to meet the haze.
  const n=d.water.i.length&&!low?2*d.grid-1:d.grid,N=n+2,p:number[]=[],i:number[]=[]
  const at=(k:number)=>k===0?-1700:k===N-1?1700:-d.half+(k-1)*2*d.half/(n-1)
  const shore=beach(found.shade,d.half,region.quay),slope=region.surf?30:7
  for(let j=0;j<N;j++)for(let k=0;k<N;k++){const x=at(k),z=j||!region.canal?at(j):-d.half-.02;let y=lie(clip(x,-d.half,d.half),clip(z,-d.half,d.half))-.07
   if(region.pit&&Math.abs(x)<region.pit[0]&&Math.abs(z)<region.pit[1])y=Math.min(y,-.14)
   // Behind the last ridge the ground drops away. The horizon stands there.
   if(!j&&!region.canal||!k||j===N-1||k===N-1)y=Math.min(y,1.4)
   // Fall away to the water, and pass under it a little before its edge.
   const s=d.water.i.length?shore(x,z)+1.5:-99
   if(s>-slope){const t=clip(1+s/slope);y+=(Math.min(y,d.level-.25)-y)*t*t*(3-2*t)}
   const bare=region.canal?.free;p.push(x,y,z);if(j&&k&&!(bare&&at(j)<bare[2]&&at(k-1)>bare[0]&&at(k)<bare[1])){const a=j*N+k;i.push(a-N-1,a-1,a-N,a-N,a-1,a)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({roughness:.95}),scans=region.scans
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{cover:{value:cover},shade:{value:shade},toSun_:{value:new T.Vector2(axis.x,axis.z).normalize()},walls:{value:sheet[0]},wallsN:{value:sheet[1]},half_:{value:d.half},shadeAt:{value:new T.Vector4(reach.x,reach.z,reach.mid,reach.mx??0)},lawn:{value:new T.Color(region.lawn)},field:{value:new T.Color(region.field)},earth:{value:new T.Color(region.earth)},soil:{value:new T.Color(region.soil??region.earth)},paving:{value:new T.Color(region.paving)},turfPic:{value:scans.turf},turfN:{value:scans.relief},level:{value:d.level}})
   s.vertexShader='varying vec3 at3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader=`varying vec3 at3;uniform sampler2D cover,shade,turfPic,turfN;uniform highp sampler2DArray walls,wallsN;uniform float half_,level;uniform vec2 toSun_;uniform vec4 shadeAt;uniform vec3 lawn,field,earth,soil,paving;const float spread=1.;
    ${tiles}${common}vec3 tone(float l,vec2 q,out vec3 m){q/=tile_[int(l+.5)];vec3 t=texture(walls,vec3(q,l)).rgb;m=texture(wallsN,vec3(q,l)).xyz;return t*t*2.5;}
    vec2 slope_;float cavity,open_,damp_=0.;
    ${region.beach&&region.surf&&!low?`// A foot goes four centimetres into dry sand and pushes a rim up behind it. Depth, and which way it leans.
    float prints_(vec2 q,out vec2 g){vec2 i=floor(q),f=q-i;float s=0.;g=vec2(0.);for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 k=vec2(float(a),float(b)),c=i+k;float u=h2(c),v=h2(c+17.3),w=h2(c+41.7);if(w<.22)continue;vec2 p=f-k-vec2(u,v)*.8-.1;float t=6.2832*fract(u*7.31+v*3.7),co=cos(t),si=sin(t);vec2 m=vec2(2.9+1.6*v,6.2),e=vec2(co*p.x+si*p.y,co*p.y-si*p.x)*m;float r=dot(e,e),z=exp(-r)*(.45+.55*w);s+=z-.35*exp(-.45*r);vec2 o=-2.*e*m*(z-.1575*exp(-.45*r));g+=vec2(co*o.x-si*o.y,si*o.x+co*o.y);}return s;}`:''}
      `+s.fragmentShader.replace('#include <map_fragment>',`{
     vec2 q=at3.xz,uv=clamp(q/(2.*half_)+.5,.0005,.9995);float d=length(vViewPosition),away=smoothstep(25.,140.,d);
     float n1=noise(q*.9)*.5+noise(q*3.1)*.3+noise(q*9.7)*.2;
     vec3 c=texture2D(cover,uv+(vec2(noise(q*.7),noise(q*.7+31.))-.5)*.0009).rgb;vec4 h=texture2D(shade,uv);
     // Sharpen the painted borders and let the grass nibble at them.
     float pave=smoothstep(.40,.60,c.r+.34*(n1-.5)*step(.02,c.r)),sand=smoothstep(.42,.58,c.b+.36*(n1-.5)*step(.03,c.b))*(1.-pave),green=1.-pave-sand;${region.beach&&region.surf?`
     // Where there is surf no grass grows down to the water: the last metres are sand, whatever the map says.
     {float bank=smoothstep(16.,10.,h.b<.5?(.5-h.b)*(.5-h.b)*400.:0.)*green;sand+=bank;green-=bank;}`:''}
     float rough_=clamp((1.-c.g)*2.2,0.,1.);
     ${low?'vec3 a=texture2D(turfPic,q*.62).rgb;':`// The photograph is laid larger the farther away the lawn is, so that it has a grain at every distance.
     vec2 qx=dFdx(q),qy=dFdy(q);float k_=max(0.,log2(d/7.)),k0=floor(k_),kf=smoothstep(.2,.8,k_-k0),s0=.62*exp2(-k0),s1=s0*.5;vec3 a=mix(textureGrad(turfPic,q*s0,qx*s0,qy*s0).rgb,textureGrad(turfPic,q*s1,qx*s1,qy*s1).rgb,kf);`}
     vec3 b=texture2D(turfPic,vec2(q.x*.777+q.y*.629,q.y*.777-q.x*.629)*.23+.3).rgb,f=texture2D(turfPic,q*.041+.2).rgb;vec3 mean=vec3(.1376,.2424,.0239);
     float grain=mix(dot(a/mean,vec3(.3,.6,.1)),dot(b/mean,vec3(.3,.6,.1)),.35);
     float big=noise(q*.021+7.)*.5+noise(q*.083)*.3+noise(q*.31)*.2,mow=${region.stripes?'step(.5,fract((q.x*.8+q.y*.6)/9.))*.10-.05':'0.'};
     vec3 grass=vec3(.60,.62,.66)*mix(lawn,field,clamp(rough_*1.1+.45*(big-.5),0.,1.))*(${low?'.55+.45':'.36+.64'}*grain)*(.80+.42*big)*(1.+mow*(1.-rough_));
     grass=mix(grass,field*.72,.5*smoothstep(.56,.8,noise(q*.17+3.)*rough_));
     grass*=mix(1.,.72+.56*(noise(q*.5)*.5+noise(q*1.7)*.5),away*(.35+.65*rough_));
     ${region.tufts?`{float near_=1.-smoothstep(14.,60.,d),t=noise(q*8.3)*.42+noise(vec2(q.x*21.,q.y*13.))*.34+noise(q*43.)*.24;grass*=mix(1.,.40+1.20*t,.80*near_);grass=mix(grass,grass*vec3(1.30,1.08,.70),smoothstep(.56,.78,t)*.55*near_);}`:''}
     // Clover, bent and dry tips grow in patches. No lawn is one green.
     {float w1=noise(q*.047+11.)*.6+noise(q*.19+2.)*.4,w2=noise(q*.37+23.)*.55+noise(q*1.3+5.)*.45;grass=mix(vec3(dot(grass,vec3(.3,.6,.1))),grass,.80);grass*=mix(vec3(1.),vec3(1.38,1.04,.92),smoothstep(.40,.72,w1)*.7);grass*=.80+.40*w2;grass=mix(grass,vec3(1.05,.92,.55)*dot(grass,vec3(.35,.6,.05)),smoothstep(.62,.84,w2+.25*(w1-.5))*.38);}
     ${region.worn&&!low?`// A lawn on which a show stands for a week. It grows in tufts with dark between them, it is straw where the public walks and earth in the
     // middle of that, and what the planes have dropped lies about on it.
     {float near_=1.-smoothstep(16.,80.,d),fine_=1.-smoothstep(7.,26.,d),t=mix(.5,noise(q*7.1)*.40+noise(vec2(q.x*17.,q.y*11.))*.34+noise(q*41.)*.26,near_);
      float way=noise(q*.13+19.)*.50+noise(q*.47+4.)*.32+noise(q*2.1+9.)*.18,tread=smoothstep(.47,.70,way),bare_=smoothstep(.60,.76,way+.16*(t-.5)+.05*(n1-.5));
      grass*=mix(1.,.34+1.32*t,.85*near_);grass=mix(grass,vec3(.235,.205,.098)*(.45+1.1*t),${region.worn.toFixed(2)}*tread*(.30+.45*smoothstep(.40,.66,t)));grass=mix(grass,vec3(.150,.118,.078)*(.60+.8*t),${region.worn.toFixed(2)}*.8*bare_);
      if(fine_>.01)for(int i=0;i<2;i++){vec2 g_=q*(i==0?3.1:5.3)+vec2(float(i)*17.3,3.1),c_=floor(g_);float u_=h2(c_),v_=h2(c_+31.7),w_=h2(c_+77.1);if(w_>.20)continue;vec2 p_=fract(g_)-.5-(vec2(u_,v_)-.5)*.6;float a_=u_*41.,e_=length(vec2(cos(a_)*p_.x+sin(a_)*p_.y,(cos(a_)*p_.y-sin(a_)*p_.x)*1.8))/(.10+.09*v_);grass=mix(grass,mix(vec3(.20,.125,.050),vec3(.30,.24,.085),v_)*(.7+.5*t),smoothstep(1.,.7,e_)*fine_);}}`:''}
     vec3 m1,m2,m3;vec3 tar=paving*tone(11.,q,m1)*(.82+.36*noise(q*.06+3.)),dirt=${region.soil===undefined?'earth':'mix(soil,earth,step(.03,h.b)*smoothstep(88.,72.,(.5-h.b)*(.5-h.b)*400.))'}*mix(tone(12.,q,m2),tone(13.,q*1.03,m3),${region.beach?'.75':'.4'})*(.84+.3*big);
     tar*=1.-.25*smoothstep(.55,.75,noise(vec2(q.x*.11+q.y*.09,q.y*.33)));
     ${region.barren?`// Wind has swept the fine sand off in some places and the gravel under it shows, darker and redder. Between them the sand lies in long low swells,
     // and whoever drove over it last year can still be followed.
     {float g_=noise(q*.016+3.)*.52+noise(q*.051+9.)*.30+noise(q*.19+1.)*.18,sheet_=smoothstep(.47,.66,g_),swell_=noise(vec2(q.x*.021+2.2*noise(q*.012),q.y*.085+1.4*noise(q*.017+5.))),stone_=noise(q*1.3)*.45+noise(q*4.1)*.55;
      dirt*=(.80+.40*swell_)*mix(vec3(1.),vec3(.66,.60,.56),sheet_*(.55+.45*stone_));dirt*=1.-.30*smoothstep(.62,.80,stone_)*(.35+.65*sheet_);
      for(int i=0;i<3;i++){float f_=float(i),a_=.7+2.1*f_,w_=dot(q,vec2(cos(a_),sin(a_)))+26.*(noise(q*.009+17.*f_)-.5),u_=abs(fract(w_/(61.+17.*f_))-.5)*(61.+17.*f_),t_=min(abs(u_-.85),abs(u_-2.55)),e_=max(.16,fwidth(w_)*.7);dirt*=1.-.24*(1.-smoothstep(e_*.5,e_*1.3,t_))*min(1.,.20/e_)*smoothstep(.35,.55,noise(q*.03+f_*7.));}}`:''}
     // Leaves, twigs and bare soil lie where the crowns keep the light off.
     float under=smoothstep(.13,.27,textureLod(shade,uv,1.5).g+.10*(n1-.5)+.06*(big-.5))*green;{vec2 w=q*7.+vec2(noise(q*3.),noise(q*3.+9.))*2.;float leaf=noise(w)*.6+noise(w*2.7)*.4;grass=mix(grass,mix(vec3(.030,.021,.012),vec3(.135,.082,.036),leaf)*(.7+.6*grain),under*${region.beach?'.45':'.72'}*smoothstep(.25,.6,big+.25));}
     vec3 col=grass*green+tar*pave+dirt*sand;
     vec3 gn=texture2D(turfN,q*.62).xyz;slope_=((gn.xy*2.-1.)*green*${region.worn&&!low?'1.25':'.7'}+(m1.xy*2.-1.)*pave*.5+(m3.xy*2.-1.)*sand*.8)*(1.-away*.8);cavity=mix(mix(gn.z,1.,away*.7),1.,1.-green*.8);
     // Damp towards the water, dark below it.
     float reach=h.b<.5?(.5-h.b)*(.5-h.b)*400.:0.;float wet=smoothstep(5.5,.2,reach+1.6*(n1-.5))*step(.02,h.b);
     col*=mix(vec3(1.),vec3(.50,.47,.44),wet*(sand+.4*green));
     ${region.beach&&region.surf&&!low?`// A beach by the end of a day: trodden all over, most where people go to the water, combed by the tractor in the morning and
     // driven on by the carts of the crew. Farther off one sees no single foot, only that the ground is not one colour.
     {float dry=sand*(1.-wet),near_=smoothstep(75.,22.,d),much=smoothstep(.16,.52,noise(q*.055+3.)*.65+noise(q*.21+8.)*.35),shore=q.x-.085*q.y;damp_=wet*sand;
      if(dry*near_>.02){vec2 g1,g2;float s1=prints_(q*1.55,g1),s2=prints_(q*1.05+vec2(31.7,12.9)+.3*noise(q*.4),g2);float w_=dry*near_*much;slope_+=w_*.105*vec2(1.,-1.)*(g1*1.55+g2*1.05*.9);col*=1.-w_*.30*clamp(s1+s2,-.35,1.);}
      // The wheels: two ruts, pressed flat, with the bars of the tyre across them.
      for(int i=0;i<3;i++){float at=i==0?31.5:i==1?36.2:43.4,o=shore-at-1.6*sin(q.y*.021+float(i)*2.)-.5*sin(q.y*.073+float(i)),e=abs(abs(o)-.82);float rut=smoothstep(.20,.12,e)*dry*smoothstep(95.,30.,d)*smoothstep(.25,.45,noise(vec2(q.y*.03+float(i)*9.,2.)));float bar=.5+.5*sin(q.y*34.+6.*abs(abs(o)-.82));col*=1.-rut*(.10+.16*bar*near_);slope_.y+=rut*near_*.22*cos(q.y*34.);slope_*=1.-.4*rut;}
${(region.surf??0)>=1?`      // What the sea leaves in spring: brown weed in one torn line where the last high water ended, and wisps of it farther up.
      {float line_=reach-3.4-2.1*noise(vec2(q.y*.061,3.))-.8*noise(vec2(q.y*.31,8.)),clot=noise(q*vec2(2.1,1.3))*.42+noise(q*5.3)*.34+noise(q*13.)*.24,lies=smoothstep(1.15,.15,abs(line_))*.36+.10*smoothstep(7.,1.,line_)*step(0.,line_)-.10*smoothstep(3.,11.,abs(line_));float heap_=clot+lies,weed=smoothstep(.70,.80,heap_),strand_=0.,fine_=smoothstep(30.,10.,d);
       // Close by it is no blot but a tangle of dry stalks: the sand shows between them, the outer ones lie by themselves and are the colour of straw.
       if(fine_>.01&&heap_>.60){float a_=1.-abs(2.*noise(q*vec2(37.,29.)+2.6*noise(q*11.))-1.),b_=1.-abs(2.*noise(q.yx*vec2(58.,45.)+7.+2.*noise(q*17.))-1.);strand_=max(smoothstep(.70,.95,a_),smoothstep(.74,.96,b_));weed=mix(weed,clamp(strand_*smoothstep(.635,.73,heap_)+smoothstep(.78,.90,heap_+.16*(a_-.5)),0.,1.),fine_);slope_+=fine_*weed*.5*(vec2(a_,b_)-.5);}
       weed*=sand*step(.02,h.b);col=mix(col,mix(vec3(.060,.034,.014),vec3(.205,.122,.048),strand_*fine_*.75)*(.6+.9*noise(q*19.)),weed*.92);damp_*=1.-weed;}
`:''}      float mott=noise(q*1.7)*.4+noise(q*.63)*.35+noise(q*4.3)*.25;col*=1.+dry*(1.-near_*.7)*.34*(mott-.5);col*=mix(vec3(1.),vec3(1.05,1.0,.93),dry*smoothstep(.5,.75,noise(q*.031+5.)));}`:''}
     open_=mix(${low?'h.r':'1.'},${evening?'.30+.52*h.r':'h.r'},smoothstep(-9.,-1.,max(abs(q.x-shadeAt.w)-shadeAt.x,abs(q.y-shadeAt.z)-shadeAt.y)));float around=textureLod(shade,uv,4.5).g,near_=textureLod(shade,uv,2.5).g;cavity*=1.-.55*clamp(around*1.7,0.,1.)-.2*clamp(near_*1.5,0.,1.);${region.gloom===undefined?'':`{float dim_=mix(1.,${(region.gloom*.12).toFixed(3)},smoothstep(-6.,14.,max(abs(q.x-shadeAt.w)-shadeAt.x,abs(q.y-shadeAt.z)-shadeAt.y)));open_*=dim_;cavity*=mix(1.,dim_,.6);}`}
     {float tilt=1.-normalize(cross(dFdx(at3),dFdy(at3))).y;tilt=abs(tilt)>1.?2.-abs(tilt):abs(tilt);float wild_=smoothstep(.035,.10,tilt+.03*(big-.5))*${region.cliffs?'(1.-pave*step(tilt,.05))':'green'};
      float crown=noise(q*.16)*.5+noise(q*.37+5.)*.35+noise(q*.9)*.15;vec3 cloth=${region.crag?`vec3(${new T.Color(region.crag).toArray().map(v=>v.toFixed(4)).join(',')})*tone(15.,vec2(q.x+q.y,at3.y),m1)*(.6+.8*noise(vec2(at3.y*.35,q.x*.02)))`:'mix(vec3(.010,.022,.006),vec3(.052,.088,.022),smoothstep(.25,.8,crown))*(.7+.6*noise(q*.012))'};
      ${region.cliffs?region.overgrown?cliffs.replace('fold+.16','.24*smoothstep('+region.overgrown.map(v=>v.toFixed(1)).join(',')+',q.y)+fold+.16')/* What is bare there is limestone, grey in the shade of the afternoon and not brown. */.replace('vec3(.30,.215,.13),.34*','vec3(.22,.215,.20),.34*').replace('mix(vec3(.150,.132,.078),vec3(.20,.178,.120)','mix(vec3(.098,.102,.090),vec3(.150,.152,.140)'):cliffs:''}col=mix(col,cloth,wild_);}
     diffuseColor.rgb=col;
    }`)
    .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(slope_.x,0.,-slope_.y));')
    .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>\nmaterial.specularColor*=.45;material.specularF90=.15;${region.beach&&region.surf&&!low?'material.roughness=mix(material.roughness,.16,damp_*.85);material.specularColor*=1.+1.4*damp_;material.specularF90=mix(.15,.9,damp_);':''}`)
    .replace('#include <aomap_fragment>','reflectedLight.directDiffuse*=open_;reflectedLight.directSpecular*=open_;reflectedLight.indirectDiffuse*=cavity;reflectedLight.indirectSpecular*=cavity*.5;')
    .replace('#include <fog_fragment>',veil(murk,!!region.fronts,1,undefined,region.afterglow))
  }
  mat.customProgramCacheKey=()=>'estate-ground2'+murk+(region.fronts?'f':'')+evening+low+(region.beach?region.surf?'bw':'b':'')+(region.soil===undefined?'':'e')+(region.stripes?'s':'')+(region.tufts?'t':'')+(region.worn??'')+(region.gloom??'')+(region.afterglow??'')
  const m=new T.Mesh(g,mat);m.name='Surrounding ground';m.receiveShadow=true;m.frustumCulled=false;root.add(m)
 }
 const lamps=night?region.dusk?.85:1:evening?1.15:0
 const keep=region.keep??(()=>true),own=(l:Building[],far:boolean)=>region.town?l.flatMap(b=>region.town!(b,far)??[]):l,stands=own(d.buildings,false).filter(b=>keep(b.p[0],b.p[1],b.h)),near=stands.filter(b=>Math.hypot(b.p[0],b.p[1])<130),rest=stands.filter(b=>!near.includes(b))
 buildings(root,near,region,axis,murk,lamps,'Near buildings')
 yield
 const town=buildings(root,rest,region,axis,murk,lamps,'Town');if(town)town.castShadow=town.receiveShadow=false
 buildings(root,own(d.far,true).concat(region.built??[]),region,axis,murk,lamps,'Skyline',/* Trees stand between these houses, so they stand where they are and not drawn in. */region.uphill?r=>Math.min(1,1600/r):2)
 beyond(sc,root,d,region,axis,murk,lamps)
 // The hill over a harbour after sunset is made of lamps.
 if(night&&region.fronts)townLamps(root,lampRows([...stands,...own(d.far,true)],{from:95,every:low?46:28}))
 const city=region.city&&raiseCity(root,region.city,{sun:axis,night,evening,murk,sc,low})
 const water=d.water.i.length?sea(sc,root,d,shade,region,murk,axis,night,city?.dry?undefined:city):undefined
 yield
 // Trees where the map has them. Performance keeps the nearer half.
 const plan:Plant[]=[],r=rand(977),t=d.trees,count=t.length/5,low_=(x:number,z:number,y:number,h:number)=>Math.min(h,Math.max(1.3+.13*h,(region.crown?.(x,z)??1e4)-y))
 const shore=d.water.i.length?beach(found.shade,d.half,region.quay):()=>-999,pave=channel(found.cover,d.half,0)
 // The survey has the lie of the land under the water too, and the ground is drawn down to the shore, see above. A tree stands on what is
 // drawn: one in Rio hung eighteen metres over the edge of the lagoon. The drawn height is read between the same points as the grid has.
 const bank_=region.surf?30:7,mesh=(d.water.i.length&&!low?2*d.grid-1:d.grid)-1,ground_=(x:number,z:number)=>{
  if(shore(x,z)<-bank_-2*d.half/mesh*1.5)return lie(x,z)
  const u=clip((x/(2*d.half)+.5)*mesh,0,mesh-.001),v=clip((z/(2*d.half)+.5)*mesh,0,mesh-.001),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j
  const at=(i:number,j:number)=>{const X=(i/mesh*2-1)*d.half,Z=(j/mesh*2-1)*d.half,y=lie(X,Z),t=clip(1+(shore(X,Z)+1.5)/bank_);return y+(Math.min(y,d.level-.25)-y)*t*t*(3-2*t)}
  return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g
 }
  const fair=region.fair===null?undefined:yield* villageInParts(sc,root,d,region.fair??{trim:0x2c4a6b},{height:(x,z)=>lie(x,z),wet:shore,paved:pave,inside:within},{sun:axis,night,evening,low,white})
 yield
 // No tree grows through a grandstand.
 const [c0,c1,c2,c3]=fair?.clear??[0,0,0,0],free=(x:number,z:number)=>keep(x,z,0)&&!(fair&&x>-46-c1&&x<46+c3&&z>-61-c0&&z<61+c2)&&!fair?.taken.some(([a,b,c,e])=>x>a&&x<b&&z>c&&z<e)
 // The broad trees stay below the crowns of the pines beside the ring.
 const under=(x:number,z:number)=>region.fair?.under&&Math.hypot(x,z)<230?region.fair.under:1
 for(let i=0;i<count;i++){
  const [x,y0,z,H_,k]=t.slice(5*i,5*i+5),over=lie(x,z)-ground_(x,z),hangs=over>1.2&&!region.cliffs,y=(region.carve?region.carve(x,z,y0):y0)-(hangs?over:0),h=low_(x,z,y,H_);if(hangs&&shore(x,z)>-1.5)continue
  if(low&&Math.hypot(x,z)>260&&i%2||!free(x,z)||h<1.3)continue
  plan.push({kind:k===3?'scrub':k===1||k===6?'pine':k===2?'palm' as Plant['kind']:k===5?'cypress':region.spires&&r()<region.spires?'cypress':'olive',x,y:y-.12,z,w:(k===1||k===6?h:h*under(x,z))*(k===1?.24:k===2?.3:k===3?.62:k===5?region.needles?.15:.21:k===6?region.woods==='pinede'?1.12:.92:.40)*(.85+.35*r()),h:k===1||k===6?h:h*under(x,z),yaw:r()*6.283,tint:.72+r()*.5})
  // Shrubs and saplings gather round the foot of the older trees.
  if(!low&&k<2&&Math.hypot(x,z)<210)for(let n=r()<.62?1+Math.floor(r()*2.6):0;n>0;n--){
   const a=r()*6.283,d=1+r()*2.6,X=x+d*Math.cos(a),Z=z+d*Math.sin(a),H=.6+1.7*r()*r()+.2*r();if(pave(X,Z)<.3&&shore(X,Z)<-3&&free(X,Z))plan.push({kind:'scrub',x:X,y:lie(X,Z)-.15,z:Z,w:H*(.55+.3*r()),h:H,yaw:r()*6.283,tint:.62+r()*.5})
  }
 }
 if(region.sown)plan.splice(0,plan.length,...plan.flatMap(p=>region.sown!(p)??[]))
 for(const row of region.fair?.rows??[])for(const side of row.sides){
  const l=(side%2?60:45)+row.off*.8,e=(side%2?45:60)+row.off
  for(let u=-l+row.gap*r()*.5;u<=l;u+=row.gap*(.82+.36*r())){
   const o=e+(r()-.5)*row.gap*.42,x=side%2?(side===1?-o:o):u,z=side%2?u:side?o:-o,h=row.h*(.82+.34*r())
   if(free(x,z)&&shore(x,z)<-4&&pave(x,z)<.7&&!near.some(b=>within(b.p,x,z)))plan.push({kind:row.kind,x,y:lie(x,z)-.12,z,w:h*(row.kind==='pine'?.34:row.kind==='cypress'?.2:row.kind==='palm'?.3:.42),h,yaw:r()*6.283,tint:.74+r()*.42})
  }
 }
 // What sows itself where it is too steep to build or to mow: closed macchia, low at the edge, with a tree every few steps.
 for(const g of region.thickets??[]){
  if(low&&g.rich)continue
  const taken=(g.rich?stands:near).filter(b=>{const x=b.p.filter((_,i)=>!(i%2)),z=b.p.filter((_,i)=>i%2);return Math.min(...x)<g.box[2]&&Math.max(...x)>g.box[0]&&Math.min(...z)<g.box[3]&&Math.max(...z)>g.box[1]}),gap=g.gap*(low?1.5:1)
  for(let u=g.box[0];u<g.box[2];u+=gap)for(let v=g.box[1];v<g.box[3];v+=gap){
   const x=u+gap*r()*1.1,z=v+gap*r()*1.1,y=lie(x,z),fall=Math.hypot(lie(x+3,z)-y,lie(x,z+3)-y)/3
   if(fall<g.steep*(.8+.5*r())||fall>1.2||y<(g.over??2)||pave(x,z)>.3&&fall<.38&&!(g.rich&&r()<.4)||shore(x,z)>-4||!free(x,z)||taken.some(b=>within(b.p,x,z)))continue
   const k=r(),h=low_(x,z,y,k<.34?1.6+2.6*r():4.2+5.2*r()),bush=k<.34||h<3.6,spire=k>=.44&&k<.44+(g.spires??.06);if(h<1)continue
   // Holm oak and mastic that wind and shears keep low are crowns without a trunk: the tree stands in the ground up to its lowest leaves.
   if(bush&&g.low){const H=1.9*h+1.2;plan.push({kind:'olive',name:g.low[Math.floor(r()*g.low.length)],x,y:y-H*.46,z,w:H*(.78+.30*r()),h:H,yaw:r()*6.283,tint:.52+r()*.42,dye:g.dye});continue}
   plan.push({kind:bush?'scrub':k<.44?'pine':spire?'cypress':'olive',x,y:y-.4,z,w:h*(bush?1.1:k<.44?.8:spire?.24:.66+.3*r()),h:spire?h*1.3:h,yaw:r()*6.283,tint:.62+r()*.5,dye:g.dye})
  }
 }
 for(const p of region.plants??[])if(!low||p.kind!=='scrub')plan.push({...p,y:p.on??p.at??lie(p.x,p.z)+(p.up??0)-.12})
 if(!low)for(const p of region.uphill?.(d.far)??[])plan.push({...p,y:p.at})
 if(region.greens)for(const p of plan)if(!p.dye)p.dye=region.greens(p.x,p.z)
 if(d.marks?.some(m=>m.k==='rock'))theRock(root,sheet,low,night||evening,murk,plan,(x,z)=>lie(x,z))
 const stir=landmarks(root,region.mark?(d.marks??[]).flatMap(m=>region.mark!(m)??[]):d.marks??[],{sun:axis,murk},sheet,low,night||evening)
 if(region.surf&&region.parasols)beachClub(root,beach(found.shade,d.half,region.quay),low,region.parasols,region.hut_??0)
 const wave=forest(root as unknown as T.Scene,plan,region.woods,false,{name:'Trees',point:name==='barcelona'?.2:undefined,tint:region.needles||region.gloom!==undefined?p=>(p.kind==='cypress'&&region.needles?new T.Color(...region.needles):new T.Color(1,1,1)).multiplyScalar(region.gloom??1):undefined})
 const fete=fair?.finish()
 return {root,plan,step(s:Float32Array){wave(s[0]);stir(s[0]/120);fete?.(s[0]/120);water?.(s[0]/120);city?.step(s[0]/120)},dispose(){city?.mirror.dispose();cover.dispose();shade.dispose()}}
}

// ---------------------------------------------------------------- water
function sea(sc:T.Scene,root:T.Group,d:Place,shade:T.Texture,region:Region,murk:number,sun:T.Vector3,night:boolean,city?:City){
 const g=new T.BufferGeometry(),p:number[]=[],v=d.water.v,H=d.half
 for(let i=0;i<v.length;i+=2)p.push(v[i],d.level,v[i+1])
 const index=d.water.i.slice()
 // Beyond the survey the same water runs on to the horizon.
 if(region.canal){const o=p.length/3;p.push(...region.canal.v);for(const k of region.canal.i)index.push(o+k)}
 else{const o=p.length/3,n=72,/* Where yachts lie a mile out the water stays level that far, and only the last strip of it is lifted: they sank in the slope. It ends in a circle:
  the corners of a square lay beyond what the lens draws, and looking that way the edge of the sea sagged in the middle. */rows=[0,...(city?[1480]:region.crests?[1580]:[]),region.met?2400:1700],m=rows.length
  for(const R of rows)for(let i=0;i<n;i++){const a=i/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a),q=R||H/Math.max(Math.abs(c),Math.abs(s));p.push(q*c,d.level,q*s)}
  for(let j=0;j<m-1;j++)for(let i=0;i<n;i++){const a=o+j*n+i,b=o+j*n+(i+1)%n;index.push(a,b,a+n,b,b+n,a+n)}}
 if(region.quay!==undefined){const o=p.length/3;for(const [x,z] of [[-H,-H],[H,-H],[H,region.quay],[-H,region.quay]])p.push(x,d.level,z);index.push(o,o+1,o+2,o,o+2,o+3)}
 // Triangles may be wound either way. Both faces are the same water.
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index)
 const sky=(sc.getObjectByName('Cloud layer') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material.uniforms,far=sc.getObjectByName('Surveyed horizon') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined,hills=city||far?.visible?far?.material.uniforms:undefined
 const open=region.open??0,time={value:0},dusk={value:0},deep=new T.Color(region.deep??0x0d2a33),shallow=new T.Color(region.shallow??0x3c6a5c),fog=sc.fog as T.FogExp2|null
 const m=new T.ShaderMaterial({name:'Water',side:T.DoubleSide,defines:{...(sky?.plate?{SKY:''}:{}),...(hills?.map?{HILLS:''}:{}),...(city?{CITY:''}:{})},
  uniforms:{...(city?{city:{value:city.mirror},dark:{value:night?1:0}}:{}),plate:sky?.plate??{value:null},azimuth:sky?.azimuth??{value:0},bias:sky?.bias??{value:1},gain:sky?.gain??{value:1},relief:sky?.relief??{value:1},tint:sky?.tint??{value:V(1,1,1)},most:sky?.most??{value:1e3},clear:sky?.clear??{value:0},key:hills?.key??{value:V(3,3,3)},fill:hills?.fill??{value:1},hillMap:hills?.map??{value:null},hillSpan:hills?.span??{value:new T.Vector2(0,1)},
   sun:{value:sun},shade:{value:shade},half_:{value:H},time,deep:{value:deep},shallow:{value:shallow},offing:{value:new T.Color(region.offing??region.deep??0x0d2a33)},surf:{value:region.surf??0},chop:{value:region.chop??.5},air:{value:fog?.color??new T.Color(.6,.7,.8)},wood:{value:new T.Color(.035,.05,.02)},dusk},
  // The far edge is lifted to the eye, so that the water meets the sky.
  vertexShader:'varying vec3 at3;void main(){vec4 w=modelMatrix*vec4(position,1.);'+(region.met?'':'if(length(w.xz)>1690.)w.y=max(w.y,cameraPosition.y-.7);')+'at3=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec3 at3;uniform sampler2D plate,shade,hillMap;uniform float azimuth,bias,gain,relief,most,clear,half_,time,surf,chop,fill;uniform vec2 hillSpan;uniform vec3 sun,tint,deep,shallow,offing,air,key,wood;uniform float dusk;
   ${common}
   #ifdef CITY
   uniform sampler2D city;uniform float dark;
   #endif
   vec3 heavens(vec3 d){
    #ifdef SKY
    float t=clamp(asin(clamp(d.y,0.,1.))/1.5707963,0.,1.),e=t/(bias*(1.-t)+1.),u=fract((atan(d.z,d.x)-azimuth)/6.2831853);
    vec3 x=min(pow(textureLod(plate,vec2(u,max(.004,e)),0.).rgb,vec3(2.2)),.9975);x/=1.-x;x*=gain*pow(clamp(dot(x,vec3(.2126,.7152,.0722))*3.14159,.05,60.),relief-1.);
    // The lens holds the bright cloud round the sun back (web/photo-sky.ts), and so the water must not show it lighter than it is.
    float y_=dot(x,vec3(.2126,.7152,.0722))/most;x/=sqrt(1.+y_*y_);
    // The dome has the haze taken out of its lowest part: white cloud and pale air. A pond shows the same.
    // Its clouds are white and grey as well, where the plate has them yellow and rose from so much air: they lay on the water as brown patches.
    x=mix(x,vec3(.93,1.,1.14)*dot(x,vec3(.2126,.7152,.0722)),(1.-smoothstep(1.15,1.6,x.b/max(x.r,.001)))*min(1.,clear)*.9);
    return mix(x,vec3(.955,1.,1.055)*dot(x,vec3(.2126,.7152,.0722)),.8*clear*exp(-asin(clamp(d.y,0.,1.))*2.6));
    #else
    return air;
    #endif
   }
   // Sum of travelling waves with their slope, dropped once too fine to see.
   vec2 waves(vec2 p,float px,out float lost){
    vec2 s=vec2(0.);lost=0.;float a=.055*chop${region.canal?'*.20':''},l=7.;vec2 d=vec2(.8,.6);
    for(int i=0;i<9;i++){float k=6.2831853/l,keep=1.-smoothstep(.25,.7,px/l),w=sqrt(9.81*k),f=dot(d,p)*k-w*time+float(i)*2.4+1.7*noise(p/l*.37+float(i)*3.);s+=d*k*a*l*.055*cos(f)*keep;lost+=pow(k*a*l*.055,2.)*.5*(1.-keep);d=vec2(d.x*.6-d.y*.8,d.x*.8+d.y*.6);d=normalize(d+vec2(.45,.2));l*=.68;a*=.92;}
    return s;
   }${region.canal?'':`
   // What the wind of the day has raised: waves of thirty metres down to two, sharp at the top and long in the trough, in trains that come and
   // go. One looks into the front of a wave and along its back, so each of them is a dark line with a light one behind it. Without
   // these a sea was a painted floor however right its colour. Where they close up to less than two pixels their slope goes over to \`lost\`.
   vec2 seas(vec2 p,float px,out float high,inout float lost){
    vec2 s=vec2(0.);high=0.;float l=31.,turn=${(region.surf?.10:2.2).toFixed(2)};
    for(int i=0;i<${spare?4:7};i++){float k=6.2831853/l,keep=1.-smoothstep(.22,.62,px/l),steep=chop*${region.surf?'.058':'.040'}*(i<2?.7:1.);vec2 d=vec2(cos(turn),sin(turn));
     // Beyond a few hundred metres no wave is drawn, and none is counted.
     if(keep>0.){float f=dot(d,p)*k+sqrt(9.81*k)*time+2.6*noise(p/l*vec2(.31,.23)+float(i)*5.),train=.35+1.3*noise(p/l*vec2(.17,.09)+float(i)*11.),e=exp(1.7*(sin(f)-1.))*train;
     s+=d*steep*1.9*e*cos(f)*keep;high+=(e-.34)*keep;}lost+=.5*steep*steep*(1.-keep);turn+=(mod(float(i),2.)<.5?1.:-1.)*${region.surf?'(.13+.055*float(i))':'(.35+.17*float(i))'};l*=.62;}
    return s;
   }`}
   ${region.surf?flecks([Math.cos(.10),Math.sin(.10)]):''}
   void main(){
    vec2 q=at3.xz,uv=clamp(q/(2.*half_)+.5,.0008,.9992);vec4 h=texture2D(shade,uv);float out_=max(abs(q.x),abs(q.y))-half_;
    float reach=(h.b-.5)*2.;reach=sign(reach)*reach*reach*100.;${region.canal?'if(out_<=0.&&h.b<.485)discard;':region.quay===undefined?'if(h.b<.5&&(out_>0.||h.b<.485))discard;':`float cut_=${region.quay.toFixed(2)}-q.y;if(h.b<.5&&cut_<0.&&(out_>0.||h.b<.485))discard;reach=max(reach,cut_);h.r=mix(h.r,1.,step(0.,cut_));`}reach=max(0.,reach)+max(0.,out_);
    vec3 eye=at3-cameraPosition;float dist=length(eye);eye/=dist;float px=length(fwidth(q));
    float lost;vec2 s=waves(q,px,lost);${region.canal?'':'float high_;s+=seas(q,px,high_,lost)*smoothstep(1.,14.,reach);'}${region.surf?'float outer_=smoothstep(8.,26.,dist),front_=flecks(q,time)*outer_;s*=1.-.8*outer_;high_*=1.-.85*outer_;':''}float swell=surf*(.02+.05*smoothstep(30.,4.,reach));
    float roll=reach*.42+time*.9+2.2*noise(q*.03)+.7*noise(q*.11);if(surf>0.)s+=normalize(vec2(dFdx(reach),dFdy(reach))+1e-5)*0.;
    vec3 n=normalize(vec3(-s.x,1.,-s.y));float c=clamp(-dot(eye,n),.02,1.);
    // Waves too small to resolve still tip the surface towards the eye.
    float all_=sqrt(lost+.0012+.021*chop*chop*(surf>0.?1.:.35))${region.surf?'':region.canal?'*(.80+.40*(.34*noise(q*vec2(.011,.034)+time*.004)+.33*mix(noise(q*vec2(.05,.21)-time*.01),.5,smoothstep(.12,.5,px*.21))+.33*mix(noise(q*vec2(.17,.9)+time*.03),.5,smoothstep(.12,.5,px*.9))))':'*(.62+1.05*(.6*noise(q*vec2(.004,.021)+time*.004)+.4*noise(q*vec2(.017,.083)-time*.01)))'},spread_=sqrt(lost)+.012;vec3 r=reflect(eye,n);r.y=abs(r.y)+all_*${(1.1+1.7*open).toFixed(2)};r=normalize(r);
    // On the open sea the backs of the waves are hidden behind their fronts: one looks into the water, and it is far darker than the sky.
    float f=(.02+.98*pow(1.-c,5.*exp(-2.69*all_))/(1.+22.7*pow(all_,1.5)))*${(1-.52*open).toFixed(2)};
    vec3 sky_=heavens(r);
    // Ripples too far off to be drawn one by one still glitter: at every distance those that are about three pixels long.
    float ripple=.5${region.crests?',crest_=0.':''};${region.canal||spare?'':`
    // So do the backs and fronts of waves: from two hundred metres on they closed up to one smooth sheet, and a sea without waves is a picture
    // of one. Those that are two pixels deep are drawn at every distance, long across the wind, and they travel with it.
    {float l_=log2(max(px,.3)*2.2),k_=floor(l_);vec2 w_=vec2(dot(q,vec2(.81,.59))*.22,dot(q,vec2(-.59,.81))+time*2.6);ripple=mix(noise(w_/exp2(k_)+k_*3.7),noise(w_/exp2(k_+1.)+k_*3.7+3.7),l_-k_);float far_=smoothstep(.5,3.,px)*smoothstep(3.,30.,reach)*min(1.,chop);ripple=(ripple-.5)*far_;${region.crests?`// Seen from a horse a sea is no carpet that narrows towards the horizon: the front of one wave hides the next, and what is left are
     // rows of short crests, each as long as it is and one or two points high, however far away (0111). So they keep their length across the
     // view and only close up along it. Laid out round the ring, so that they stay where they are when he rides past them.
     float R_=length(q),turn_=atan(q.x,-q.y),b_=log2(R_),i_=floor(b_),deep_=log2(max(px*2.1,4.5)),j_=floor(deep_),v_=R_+time*3.6,t1=smoothstep(0.,1.,b_-i_),t2=deep_-j_;
     vec2 near_=vec2(turn_*exp2(i_)/${region.crests.toFixed(1)},v_),next_=vec2(turn_*exp2(i_+1.)/${region.crests.toFixed(1)}+31.7,v_);float a1=exp2(-j_),a2=a1*.5,o_=j_*5.3+time*.11;
     float n1=mix(mix(noise(near_*vec2(1.,a1)+o_),noise(near_*vec2(1.,a2)+o_+5.3),t2),mix(noise(next_*vec2(1.,a1)+o_),noise(next_*vec2(1.,a2)+o_+5.3),t2),t1);
     float n2=mix(noise(near_*vec2(2.7,a1*1.3)-o_),noise(next_*vec2(2.7,a1*1.3)-o_),t1),gust_=noise(q*.0043+time*.012);
     ripple=clamp((2.0*(n1-.5)+1.5*(n2-.5))*(.70+.75*gust_),-.85,1.1)*far_;
     // Here and there a top turns over: a white fleck a metre or two long that is gone again after a few seconds, more of them where the wind falls in.
     vec2 cell_=vec2(turn_*exp2(i_)/1.15,v_*a1+o_*0.),at_=floor(cell_);float id_=h2(at_+3.7),life_=time*.19+id_*9.,born_=h2(at_*1.7+floor(life_)*13.7),t_=fract(life_);vec2 in_=abs(fract(cell_)-.5);
     crest_=max(${region.crests<3?'.30*smoothstep(.74,.92':'.55*smoothstep(.72,.90'},.62*n1+.38*n2)*smoothstep(.25,.70,gust_),/* on 0111 one counts some twenty of them between two palms, off Miami the wind stands on the shore */step(${region.crests<3?'1.-.004-.026*smoothstep(.45,.90':'1.-.012-.075*smoothstep(.35,.85'},gust_),born_)*smoothstep(0.,.15,t_)*smoothstep(1.,.45,t_)*(1.-smoothstep(.10+.32*h2(at_+9.1),.48,in_.x))*(1.-smoothstep(.22,.5,in_.y)))*far_*smoothstep(.9,1.4,chop);`:''}sky_*=1.+${region.crests?'.20':'.34'}*ripple;}`}${region.canal?`{float l_=log2(max(px,.02)*1.6),k_=floor(l_);vec2 w_=q*vec2(1.25,1.)+vec2(time*.05,time*.22),a_=exp2(vec2(k_*.5,k_)),b_=exp2(vec2(k_*.5+.5,k_+1.));ripple=mix(noise(w_/a_),noise(w_/b_+7.),l_-k_);sky_*=.84+.08*(ripple-.5);sky_=mix(sky_,dot(sky_,vec3(.25,.60,.15))*vec3(.76,1.00,1.06),.66);}`:''}
    #ifdef HILLS
    // Rough water shows a hill from its foot to its top at once: five looks one over the other, as far apart as the waves lean.
    {float turn=atan(r.x,-r.z)/6.2831853+.5,e=atan(r.y/length(r.xz)),back=step(.5,turn),u=(fract(turn*2.)*6112.+16.)/6144.;vec4 all=vec4(0.);
     for(int i=0;i<5;i++){float rise=(max(.001,e+(float(i)-2.)*.40*all_)-hillSpan.x)/(hillSpan.y-hillSpan.x);vec4 hc=textureLod(hillMap,vec2(u,1.-(back+1.-clamp(rise,.002,.998))*.5),2.);float w=hc.a*smoothstep(1.,.95,rise);all+=vec4(pow(hc.rgb,vec3(2.2))*w,w);}
     if(all.a>0.)sky_=mix(sky_,mix(all.rgb/all.a/1.6*.3183*(key*.45+fill)*mix(vec3(1.),vec3(.12,.20,.30),dusk),air,.35),all.a*.2);}
    #endif
    #ifdef CITY
    // The town across the water, seen from where the eye is and drawn out by the waves.
    {vec2 o=cameraPosition.xz,k=normalize(r.xz+s*.35);float b=dot(o,k),go=-b+sqrt(max(1.,b*b-dot(o,o)+${(across.reach**2).toFixed(1)}));vec2 t=o+k*go;float az=atan(t.x,-t.y)/6.2831853+.5,e0=max(0.,atan(r.y,length(r.xz))-all_*1.1);vec4 c_=vec4(0.);float all=0.;
     az+=(noise(vec2(dist*.21-time*.9,az*300.))-.5)*.0030;
     for(int i=0;i<7;i++){float e=e0+(float(i)+.35+.5*noise(q*vec2(.55,.12)+vec2(float(i)*7.,time*1.3)))*.034,w=exp(-e*7.);c_+=w*textureLod(city,vec2(az,e/${across.top.toFixed(3)}),0.);all+=w;}
     c_/=all;
     // Every lamp on the quay draws a line towards the eye. The waves break it.
     float lane=az*1500.,id=floor(lane),wave=noise(vec2(az*420.,dist*.16-time*.7))*.55+noise(q*vec2(.5,1.1)+time*.5)*.45,broken=smoothstep(.30,.72,wave)*1.7+.12,lamp_=pow(h2(vec2(id,3.)),7.)*smoothstep(.5,.12,abs(fract(lane)-.5));
     vec3 night_=c_.rgb*c_.rgb*vec3(9.,6.6,4.6)+c_.rgb*vec3(.55,.40,.28)+lamp_*mix(vec3(1.2,.68,.30),vec3(.9,.95,1.),step(.82,h2(vec2(id,9.))))*c_.a*smoothstep(90.,520.,dist)*.9;
     sky_=mix(sky_*(1.-c_.a)+c_.rgb*(key*.45+fill)*.75,sky_+night_*broken+vec3(.030,.018,.011)*exp(-e0*9.),dark);}
    #endif
    // What stands on the bank is seen again in the water below it.
    {vec2 dir=normalize(r.xz);float slope=max(.004,r.y/length(r.xz)),step_=3.2,hit=0.,hh=0.,far=${region.quay===undefined?'.06':'.15'};vec2 a=q,at_=q;
     // Rough water draws a bank out, the further off it is the more. Asked with yes or no, a lagoon broke up into hard grey and white bars.
     for(int i=0;i<26;i++){a+=dir*step_;float up=length(a-q)*slope;vec2 w=a/(2.*half_)+.5;if(w.x<0.||w.y<0.||w.x>1.||w.y>1.)break;float t=textureLod(shade,w,0.).g;t=t*t*90.${region.quay===undefined?'':`*step(${region.quay.toFixed(2)},a.y)`};${region.canal?'if(t>up+.3){hit=smoothstep(0.,2.5,t-up);hh=up/t;break;}':'if(t>.3){float w_=.8+.45*all_*length(a-q),c_=smoothstep(-w_,w_,t-up);if(c_>hit){hit=c_;hh=up/t;at_=a;}if(c_>.97)break;}'}step_*=1.13;}${region.canal?'':'a=at_;'}
     ${region.canal?`// The clipped walls along the canal: first the one that looks over the basin, then those beside the water.
     if(hit<.5&&dir.y<0.){vec4 w_=vec4(${region.canal.walls.map(v=>v.toFixed(1)).join(',')});float t=(q.y-w_.z)/-dir.y,x_=q.x+dir.x*max(t,0.);if(t<0.||x_>w_.x&&x_<w_.y)t=((dir.x<0.?w_.x:w_.y)-q.x)/(abs(dir.x)<1e-4?1e-4:dir.x);float up=t*max(.004,slope-all_*1.05),top=w_.w*(.93+.14*noise(vec2(x_*.13,t*.05)));if(t>0.){hit=.96*smoothstep(-top*.22,top*.30,top-up+top*.55*(ripple-.5))*(.90+.2*ripple);hh=up/top;a=q+dir*t;far=.12+.88*(1.-exp(-t*.0006));}}`:''}
     float side=.5+.5*dot(-normalize(vec2(dir)),normalize(sun.xz+1e-4));vec3 bank=wood*(key*.3183*(.16+.5*side)+fill*.3)*(.7+.6*noise(a*.9));${region.canal?'far=max(far,.24);bank=bank*1.15+air*vec3(-.02,.015,-.035);':''}sky_=mix(sky_,mix(bank,air,far),hit*${region.canal?'.26':'.92'});}
    float depth=reach*.06*${(region.fall??1).toFixed(2)};${region.surf||region.offing!==undefined?`
    // The bottom off a beach is no slope but bars and channels, and weed grows in the channels: pale and dark lie side by side in long
    // patches that follow the shore, and from the height of a rider they close up to stripes.
    float patch_=noise(q*vec2(.021,.0068)+3.+.8*noise(q*.018))*.6+noise(q*vec2(.055,.021)+17.)*.4;depth*=mix(1.,.35+1.5*smoothstep(.30,.68,patch_),smoothstep(6.,26.,reach));`:''}
    vec3 body=mix(mix(shallow,deep,1.-exp(-depth*1.15)),offing,${region.offing===undefined?'0.':'smoothstep(70.,330.,reach+90.*(patch_-.5))'})*(key*max(0.,sun.y)*mix(.5,1.,h.r)+fill)*.3183;
    ${sun.y<.4&&!night&&region.offing!==undefined?`// Late in the day little of the sun goes down into the water, and what comes back is grey green.
    body=mix(body,vec3(dot(body,vec3(.3,.55,.15)))*vec3(.80,1.,.98),${region.breakers?'.20':'.40'})*${region.breakers?'vec3(.46,.545,.50)':'.50'};f*=${region.breakers?'.48':'.56'};`:''}
    body*=1.+.35*surf;${region.canal?'':region.surf?'// They come in along the beach, and where one sees the sand through them they are hardly darker than it. At half a right angle to it\n    // their backs were straight pale stripes from the beach to the eye.\n    body*=1.+clamp(high_*.30*chop,-.24,.36)*smoothstep(5.,45.,reach);':'body*=1.+clamp(high_*.42*chop,-.30,.55);'}${region.canal||spare?'':region.crests?region.breakers?'body*=1.+ripple*vec3(.56,.42,.32);':'body*=1.+.44*ripple;':'body*=1.+.62*ripple;'}${region.surf?'body*=1.+.21*front_;f*=1.-.30*front_;':''}vec3 col=body*(1.-f)+sky_*f;${region.crests&&!spare?'col=mix(col,vec3(.90,.94,.96)*(key*max(.2,sun.y)*h.r+fill)*.3183,.62*crest_);':''}
    // The sun on the slopes that face it.
    {vec3 hv=normalize(sun-eye);float v2=.0009+lost*1.6+.0016*chop,t2=(1.-hv.y*hv.y)/(hv.y*hv.y);vec2 gl=hv.xz/hv.y+s;float g2=dot(gl,gl);float sparkle=exp(-g2/(2.*v2))/(6.2832*v2*pow(hv.y,4.));float fr=.02+.98*pow(1.-clamp(dot(hv,sun),0.,1.),5.);
     float grain=mix(1.,.15+1.7*step(.62,h2(floor(q*7.)+floor(time*6.))),smoothstep(.5,.05,px));col+=key*sparkle*fr*.25/max(.12,c)*h.r*grain;}
    if(surf>0.){
     // Breakers roll in, spill into foam and slide back down the sand.
     float shape=noise(q*.55)*.5+noise(q*1.9+time*.13)*.3+noise(q*5.3-time*.2)*.2,ph=fract(roll/6.2832*1.35),band=smoothstep(.0,.10,ph)*smoothstep(.52,.12,ph)*smoothstep(26.,9.,reach+6.*noise(q*.02+time*.02));
     float lace=smoothstep(.40,.66,shape+.35*band),edge=smoothstep(2.6+1.3*sin(time*.55+q.y*.05+3.*noise(q*.04)),.0,reach);
     float foam=clamp(${region.breakers?'0.':'band'}*smoothstep(.30,.62,shape+.10)+edge*smoothstep(.28,.6,shape+.15)+${region.breakers?'0.':'.28'}*lace*smoothstep(15.,3.,reach),0.,1.);
     float caps=smoothstep(.80,.92,noise(q*vec2(.09,.21)+vec2(time*.12,0.))*.6+noise(q*.7+time*.2)*.4)*smoothstep(20.,90.,reach)*smoothstep(1.6,.3,px)*.22*chop;
     ${region.surf&&(region.chop??0)>1?`// Under a trade wind the rollers break a first time on the bar off the beach, in long torn lines, and farther out only here and there a top does. A bay that lies in the lee of its cape has the tops alone.
     {float run=reach+time*2.1+6.*noise(q*vec2(.012,.031)),id=floor(run/14.),ph_=fract(run/14.),rag=noise(vec2(id*7.3,q.y*.034+time*.02)),line_=smoothstep(.0,.05,ph_)*smoothstep(.30+.25*rag,.06,ph_);
      ${region.breakers||(region.chop??0)<1.4?'':'foam=max(foam,line_*smoothstep(.52,.66,rag)*smoothstep(.25,.52,shape+.16*line_)*smoothstep(22.,36.,reach)*smoothstep(150.,70.,reach));'}
      caps+=.75*smoothstep(${region.breakers?'.69,.80':'.74,.84'},noise(vec2(run*.17,q.y*.050))*.72+.28*noise(vec2(run*.6,q.y*.24)))*smoothstep(60.,130.,reach)*smoothstep(6.,1.5,px);}`:''}
     col=mix(col,vec3(.90,.92,.93)*(.86+.28*shape)*(key*max(.2,sun.y)*1.05*h.r+fill)*.3183,clamp(foam+caps,0.,1.)*.92);
    }
    float far_=max(dist,min(9000.,(cameraPosition.y-(${d.level.toFixed(2)}))/max(-eye.y,2e-4))*smoothstep(half_*.9,half_*1.3,max(abs(q.x),abs(q.y))));vec3 through=exp(-far_*vec3(1.55,2.15,3.6)*1e-5*${(murk*(1-.62*open)).toFixed(2)});col=col*through+air*.92*(1.-through);
    gl_FragColor=vec4(col,${region.surf?'smoothstep(-.1,1.2,reach)':'smoothstep(-.2,.6,reach)'});
    #include <colorspace_fragment>
   }`,transparent:true,depthWrite:!!city})
 m.userData.emitter=true
 const mesh=new T.Mesh(g,m);mesh.name='Lake and sea';mesh.frustumCulled=false;mesh.renderOrder=-5;root.add(mesh)
 // The haze between here and a mirrored hill has the colour of its hour, and by night that is known only once the lamps are up. With the pale
 // one of the day the lagoon of Rio shone under a black sky.
 if(night){const air=m.uniforms.air.value=new T.Color(.012,.016,.024);mesh.onBeforeRender=()=>{const f=sc.fog as T.FogExp2|null;if(f)air.copy(f.color)}}
 // Under a sky that has gone blue the rock on the far shore is blue in the water as well.
 return (t:number)=>{time.value=t;dusk.value=fog&&fog.density>7.5?1:0}
}
