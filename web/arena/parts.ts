// Parts of a permanent grandstand: precast terraces with aisles and exits,
// seats, curved roofs on girders, commentary boxes, stairs, wind screens and
// signs. Local x runs along the rail, negative z away from the ring.
import type {Flown} from './real/flag-cloth'
import * as T from 'three'
import {canvasTexture,group,rand} from '../mesh'
import type {Making} from '../tribunes'
import {lamp} from '../bulbs'
import {glazing,pane} from '../glazing'
import type {Patron} from '../terrace'
import type {Role,Watcher} from '../crowd'
import {waving} from '../people/crowd-wardrobe'
import {Body,along,type P3} from './body'
import {bin,extinguisher,live,lot,site,thrown,tied} from './lived'
import {habit,paint,settle,structure,type Finish,type Open} from './surfaces'

const {sin,cos,PI,floor,round,hypot,atan2,max,min,abs,ceil}=Math
export const hues={white:0xf4f3ee,pale:0xe2e4e2,concrete:0xc6c2b7,precast:0xc6c2b8,zinc:0xc6cccf,dark:0x2c3236,frame:0x59636a,nosing:0xe8dca8}
export const P={
 white:()=>paint('steel',hues.white),pale:()=>paint('steel',hues.pale),dark:()=>paint('steel',hues.dark),frame:()=>paint('steel',hues.frame),
 concrete:()=>paint('concrete',hues.concrete),precast:()=>paint('precast',hues.precast),zinc:()=>paint('zinc',hues.zinc)
}
const deep=()=>paint('concrete',0x4c4a45),nosing=()=>paint('precast',hues.nosing)

// ---------------------------------------------------------------- print
// Every word and picture of a venue on one sheet, drawn in one call.
export class Print{
 private c:CanvasRenderingContext2D|null=null;private x=0;private y=0;private tall=0;private row:number[][]=[];private rows:{y:number,h:number,at:number[][]}[]=[]
 private faces=new Map<string,number[]>();private p:number[]=[];private n:number[]=[];private uv:number[]=[]
 private jobs:((c:CanvasRenderingContext2D)=>void)[]=[]
 // Set when a sign on this sheet is letters alone: what it leaves clear one looks through.
 cut=false
 // What found no room any more. Such a sign hangs there as a grey card, so tests/arenas/real.test.ts wants this empty.
 static lost:string[]=[]
 constructor(readonly w=2048,readonly h=2048){}
 // Each row holds [where, how wide, how deep it is used]. The first run of neighbours that is wide enough and leaves h free takes the picture.
 private gap(w:number,h:number):[number,number]|undefined{
  for(const {y,h:H,at} of this.rows)for(let i=0;i<at.length;i++)for(let j=i,W=0,top=0;j<at.length;j++){
   top=max(top,at[j][2]);if(top+h>H)break;W+=at[j][1];if(W<w)continue
   const x=at[i][0],rest=W-w,e=at[j];at.splice(i,j-i+1,[x,w,top+h+4],...(rest>0?[[x+w,rest,e[2]]]:[]));return [x,y+top]}
  return undefined
 }
 // Room for a picture of w by h dots. Asked for twice it is drawn once.
 face(key:string,w:number,h:number,draw:(c:CanvasRenderingContext2D,w:number,h:number)=>void){
  const old=this.faces.get(key);if(old)return old
  if(this.x+w+4>this.w){this.rows.push({y:this.y,h:this.tall,at:[...this.row,[this.x,this.w-this.x,0]]});this.row=[];this.x=0;this.y+=this.tall+4;this.tall=0}
  // A full sheet still has room under its lower pictures and at the ends of its rows.
  const at=this.y+h>this.h?this.gap(w+4,h):undefined;if(!at&&this.y+h>this.h){Print.lost.push(`${key} (${w} x ${h} on ${this.w} x ${this.h})`);return [0,0,.001,.001]}
  const [x,y]=at??[this.x,this.y];if(!at){this.row.push([x,w+4,h+4]);this.x+=w+4;this.tall=max(this.tall,h)}
  this.jobs.push(c=>{c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw(c,w,h);c.restore()})
  const f=[(x+.5)/this.w,1-(y+h-.5)/this.h,(x+w-.5)/this.w,1-(y+.5)/this.h];this.faces.set(key,f);return f
 }
 // Corners from the lower left, anticlockwise. part takes a slice of the picture.
 quad(a:P3,b:P3,c:P3,d:P3,f:number[],part:[number,number]=[0,1]){
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1
  const s0=f[0]+(f[2]-f[0])*part[0],s1=f[0]+(f[2]-f[0])*part[1]
  for(const [q,s,t] of [[a,s0,f[1]],[b,s1,f[1]],[c,s1,f[3]],[a,s0,f[1]],[c,s1,f[3]],[d,s0,f[3]]] as [P3,number,number][]){this.p.push(...q);this.n.push(n[0]/l,n[1]/l,n[2]/l);this.uv.push(s,t)}
 }
 // Any four corners with a place of their own on the sheet.
 poly(q:P3[],at:[number,number][]){
  const [a,b,c]=q,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1
  for(let i=2;i<q.length;i++)for(const j of [0,i-1,i]){this.p.push(...q[j]);this.n.push(n[0]/l,n[1]/l,n[2]/l);this.uv.push(...at[j])}
 }
 // A picture on cloth. P gives every point of it, u and v from 0 to 1, u to the right and v up on the side where it is read.
 cloth(P:(u:number,v:number)=>P3,nu:number,nv:number,f:number[],part:[number,number]=[0,1]){
  const e=.004,N=(u:number,v:number)=>{const a=P(max(0,u-e),v),b=P(min(1,u+e),v),c=P(u,max(0,v-e)),d=P(u,min(1,v+e)),x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],y=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=hypot(...n)||1;return n.map(q=>q/l)}
  const at:[P3,number[],number,number][]=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)at.push([P(i/nu,j/nv),N(i/nu,j/nv),f[0]+(f[2]-f[0])*(part[0]+(part[1]-part[0])*i/nu),f[1]+(f[3]-f[1])*j/nv])
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;for(const k of [a,a+1,a+nu+2,a,a+nu+2,a+nu+1]){const [q,n,s,t]=at[k];this.p.push(...q);this.n.push(...n);this.uv.push(s,t)}}
 }
 // Upright board in the plane of the rail. w by h metres, centre x y, facing the ring.
 board(x:number,y:number,z:number,w:number,h:number,f:number[]){this.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],f)}
 into(root:T.Object3D,name='Printed signs'){
  if(!this.p.length)return
  // The card holds only as much of the sheet as is printed. In steps of 128 dots, so that the smaller copies are the same too.
  const h=min(this.h,ceil((this.y+this.tall+4)/128)*128),uv=this.uv.map((v,i)=>i%2?1-(1-v)*this.h/h:v)
  // A sign hangs a finger's breadth before its wall. From the far end of the ring that is less than the depth of a picture can tell apart.
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const map=canvasTexture(this.w,h,c=>{c.fillStyle='#777';c.fillRect(0,0,this.w,h);for(const j of this.jobs)j(c)});map.anisotropy=8
  const m=new T.Mesh(g,new T.MeshStandardMaterial({map,/* Printed vinyl is satin. At .55 the low sun washed every navy board to grey. */roughness:.76,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-6,alphaTest:this.cut?.35:0}));m.name=name;m.receiveShadow=true;root.add(m);return m
 }
}
export const words=(text:string,paper:string,ink:string,face='600',fit=.62)=>(c:CanvasRenderingContext2D,w:number,h:number)=>{
 c.fillStyle=paper;c.fillRect(0,0,w,h);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font=`${face} ${round(h*fit)}px "Barlow Condensed",sans-serif`;c.fillText(text,w/2,h*.53,w*.94)
}

// ---------------------------------------------------------------- seats
// A blown shell on a bracket, back and front, 0.45 m wide. Origin on the tread, facing +z.
function shell(low:boolean){
 const line=low?[[.20,.42],[-.19,.42],[-.25,.80]]:[[.215,.395],[.19,.43],[-.02,.412],[-.17,.43],[-.215,.50],[-.255,.79],[-.275,.80]],under=low?[[-.27,.79],[-.21,.38],[.19,.385]]:[[-.275,.80],[-.235,.47],[-.18,.385],[.19,.385],[.215,.395]]
 const p:number[]=[],n:number[]=[],i:number[]=[],w=.222
 const strip=(s:number[][],turn:number)=>{for(let j=1;j<s.length;j++){const [z0,y0]=s[j-1],[z1,y1]=s[j],l=hypot(z1-z0,y1-y0),nz=-(y1-y0)/l*turn,ny=(z1-z0)/l*turn,o=p.length/3
  // The sides of the shell turn up, and the light with them.
  for(const [z,y] of [[z0,y0],[z1,y1]])for(const x of [-w,w]){p.push(x,y,z);n.push(-.5*Math.sign(x)*(turn<0?1:-.6),-ny,-nz)}
  i.push(o,o+1,o+3,o,o+3,o+2)}}
 strip(line,1);strip(under,1)
 for(const s of [-1,1]){const o=p.length/3,q=low?[[.20,.42],[.19,.385],[-.21,.38],[-.19,.42],[-.27,.79],[-.25,.80]]:[[.215,.395],[-.18,.385],[-.17,.43],[-.235,.47],[-.275,.80],[-.255,.79]];for(const [z,y] of q){p.push(s*w,y,z);n.push(s,0,0)};for(const [a,b,c] of [[0,1,2],[2,1,3],[2,3,5],[5,3,4]])s>0?i.push(o+a,o+b,o+c):i.push(o+a,o+c,o+b)}
 const bolts=p.length/3
 if(!low){const b=[[-.05,.0,-.33],[.05,0,-.33],[.05,.385,-.10],[-.05,.385,-.10]];for(const [x,y,z] of b){p.push(x,y+.02,z);n.push(0,.3,.95)}i.push(bolts,bolts+1,bolts+2,bolts,bolts+2,bolts+3)}
 const g=new T.BufferGeometry(),k=p.length/3,ink=new Uint8Array(4*k),lay=new Int8Array(4*k)
 for(let j=0;j<k;j++){const y=p[3*j+1],v=j>=bolts?90:y<.4?205:255;ink.set([v,v,v,j>=bolts?3:10],4*j);lay.set([127,0,0,j>=bolts?60:y<.45?105:127],4*j)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('ink',new T.BufferAttribute(ink,4,true));g.setAttribute('lay',new T.BufferAttribute(lay,4,true));g.setIndex(i)
 g.computeBoundingSphere();return g
}
export type Seat=[x:number,y:number,z:number,turn:number,colour:number,open:number]
export function seats(root:T.Object3D,list:Seat[],low:boolean,span=44){
 const cells=new Map<number,Seat[]>();for(const s of list){const k=floor((s[0]+span/2)/span);cells.set(k,[...cells.get(k)??[],s])}
 const form=shell(low),c=new T.Color(),to=new T.Matrix4()
 for(const part of cells.values()){
  const g=form.clone(),m=new T.InstancedMesh(g,structure(low),part.length),dim=new Float32Array(part.length)
  part.forEach(([x,y,z,turn,colour,open],i)=>{m.setMatrixAt(i,to.makeRotationY(turn).setPosition(x,y,z));m.setColorAt(i,c.set(colour));dim[i]=1-open})
  g.setAttribute('dim',new T.InstancedBufferAttribute(dim,1));m.name='Seats';m.castShadow=false;m.receiveShadow=true;m.computeBoundingSphere();root.add(m)
 }
}

// ---------------------------------------------------------------- one stand
// Everything a stand needs while it is built, and end() to put it in the scene.
export function begin(m:Making,open:Open,seed:number){
 live(m.site,m.low)
 const root=group(m.sc,m.at.position.x,m.at.position.y,m.at.position.z);root.rotation.copy(m.at.rotation);root.name='Grandstand frame'
 const a=m.at.rotation.y,s=sin(a),c=cos(a),r=dice(4409+seed),list:Seat[]=[],flags=waving(m.site)
 const k:Work={b:new Body(),glass:group(root),rooms:group(root),print:new Print(),low:m.low,r,open,seats:list,
  fly:f=>m.flown?.push({...f,at:[m.at.position.x+c*f.at[0]+s*f.at[2],m.at.position.y+f.at[1],m.at.position.z-s*f.at[0]+c*f.at[2]],dir:f.dir-a}),
  // One in eighty waves a small flag, most of them that of the country; how many it really is, the place says. Those go to the bays, whose hands hold things.
  person(x,y,z,sit,turn=0,as){const at=as==='leans'||as==='peers'?as:undefined,role=at?undefined:as as Role|undefined,lit=.5+.5*open(x,y+.9,z,0,1,0),p:Patron={x:m.at.position.x+c*x+s*z,y:m.at.position.y+y,z:m.at.position.z-s*x+c*z,yaw:a+turn+(r()-.5)*(role==='tv'?.06:at?.34:sit?.3:.9),size:.92+.14*r(),width:.86+.2*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.283,lean:0,shade:(1.02-.26*r())*lit,row:0,seated:sit,...(at?{watches:at}:role?{role}:{})}
   if(!role&&m.bays&&sit&&p.phase*97%1<flags){p.team=[5,5,5,0,1,2][floor(p.phase*31)%6];if(!m.bays.length)m.bays.push({x:0,z:0,people:[]});m.bays[0].people.push(p)}else m.guests?.push(p)}}
 k.b.dry=m.side<4
 return {root,k,end(){
  const frame=group(root);k.b.into(frame);settle(frame,{open})
  glazing(m.air??m.sc as T.Scene,k.rooms as T.Group,m.night,false,'Lounge windows');glazing(m.air??m.sc as T.Scene,k.glass as T.Group,m.night,false,'Wind screens',true)
  root.remove(k.glass,k.rooms);seats(root,list,m.low);k.print.into(root)
  return root
 }}
}

// ---------------------------------------------------------------- terrace
// glass: clear sheets. rooms: windows with a room behind.
export type Work={b:Body,glass:T.Object3D,rooms:T.Object3D,print:Print,low:boolean,r:()=>number,open:Open,seats:Seat[],
 // `role`: a guest of the boxes or somebody who waits on them (web/people/crowd-loge.ts). Everybody else is the public.
 /* lawn: they sit on the ground, which falls so many metres on one before their feet. */person:(x:number,y:number,z:number,sit:boolean,turn?:number,role?:Role|Watcher,lawn?:number)=>void,
 // The cloth of a flag, in the metres of the work. Whoever has nowhere to put it leaves the pole bare.
 fly?:(f:Flown)=>void}
// `floor` is where one walks in, when the way out is cut down to the ground: then the front wall is open there too. `lined` is a paint on the
// inside of the cheeks and over the door, `side` a narrow stair on either hand of it.
export type Exit={x:number,w:number,from:number,to:number,name?:string,way?:string,floor?:number,lined?:T.Material,side?:number}
// What is a good day for a stand is not yet a Grand Prix: there the last seats go too. How many of them come is up to the
// class (attendance() in season.ts). A stand that is kept half empty on purpose stays so.
const sold=(full=.74)=>full<.6?full:1-.2*(1-full)
// Performance leaves out one guest in four, never two one above the other: every second seat left blue stripes in a full stand.
export const taken=(low:boolean,seat:number,row:number)=>!low||(seat+2*row)%4!==3
type Bank={x0:number,x1:number,y:number,z:number,rows:number,up:number,back:number,blocks:number,aisle?:number,pitch?:number,exits?:Exit[],seat:(x:number,row:number)=>number,full?:number,foot?:number,first?:number,rail?:'tube'|'glass',shade?:number,step?:T.Material,wall?:T.Material}
// Rows of precast steps in units as long as a block, with a stair at every joint.
const tone=new T.Color(),hsl={h:0,s:0,l:0}
const fresh=(c:number,t:number)=>{tone.set(c).getHSL(hsl);return tone.setHSL(hsl.h+.018*(t-.4),min(1,hsl.s*(1.02+.12*t)),hsl.l*(t<.5?.84:1.14)).getHex()}
const faded=(c:number,t:number)=>{if(habit.low)return c;tone.set(c).getHSL(hsl);return tone.setHSL(hsl.h,hsl.s*(1-.22*habit.age*t),min(.97,hsl.l*(1+.10*habit.age*(t-.3)))).getHex()}
export function bank(k:Work,o:Bank){
 const {b,low}=k,{y,z,rows,up,back,blocks}=o,w=(o.x1-o.x0)/blocks,aisle=o.aisle??1.2,pitch=o.pitch??.56,full=sold(o.full),foot=o.foot??0,step=o.step??P.precast(),dark=deep()
 const zf=(j:number)=>z-j*back+back/2,ty=(j:number)=>y+j*up,cut=(j:number)=>(o.exits??[]).filter(e=>j>=e.from&&j<=e.to)
 // What shows in the joints, and the underside of the terrace for whoever walks behind it. Both stop at the ways out, or one would look at a slope
 // where the passage is.
 const outs=o.exits??[],rake=(j:number)=>y+(ty(rows-1)-y)*j/rows,bands=[...new Set([0,rows,...outs.flatMap(e=>[max(0,e.from),min(rows,e.to+1)])])].sort((p,q)=>p-q)
 for(let i=0;i+1<bands.length;i++){const [j,q]=[bands[i],bands[i+1]];let part:[number,number][]=[[o.x0,o.x1]]
  for(const e of cut(j))part=part.flatMap(([m,n])=>e.x+e.w/2<=m||e.x-e.w/2>=n?[[m,n]]:[[m,e.x-e.w/2],[e.x+e.w/2,n]].filter(([m,n])=>n-m>.05) as [number,number][])
  for(const [m,n] of part){const z0=zf(j)-.03,z1=zf(q)-.03;b.quad(dark,[m,rake(j)-.5,z0],[n,rake(j)-.5,z0],[n,rake(q)-.5,z1],[m,rake(q)-.5,z1]);b.quad(P.concrete(),[n,rake(j)-.62,z0],[m,rake(j)-.62,z0],[m,rake(q)-.62,z1],[n,rake(q)-.62,z1],[1,0,0])}}
 for(let j=0;j<rows;j++)for(let i=0;i<blocks;i++){
  let part:[number,number][]=[[o.x0+i*w+.008,o.x0+(i+1)*w-.008]]
  for(const e of cut(j))part=part.flatMap(([p,q])=>e.x+e.w/2<=p||e.x-e.w/2>=q?[[p,q]]:[[p,e.x-e.w/2],[e.x+e.w/2,q]].filter(([m,n])=>n-m>.05) as [number,number][])
  const Y=ty(j),Z=zf(j),low_=j?Y-up:Y-.45,cast=lot([o.x0+i*w,j,z],1)
  // Units were cast on different days. One in thirty is newer than the rest.
  if(!low){const t=1+habit.age*(cast<.035?.12:.13*(cast-.75));b.hue=[t,t,t*.995]}
  for(const [p,q] of part){
   b.quad(step,[p,low_,Z],[q,low_,Z],[q,Y-.018,Z],[p,Y-.018,Z],[1,0,0])
   b.quad(step,[p,Y-.018,Z],[q,Y-.018,Z],[q,Y,Z-.018],[p,Y,Z-.018],[1,0,0])
   b.quad(step,[p,Y,Z-.018],[q,Y,Z-.018],[q,Y,Z-back],[p,Y,Z-back],[1,0,0])
  }
 }
 b.hue=undefined
 // Seats, and whoever has come.
 const n=floor((w-aisle-.1)/pitch)
 for(let j=o.first??0;j<rows;j++)for(let i=0;i<blocks;i++){
  const c=o.x0+(i+.5)*w;let here=k.r()<full,left=1+floor(k.r()*3)
  // The works ordered new shells for part of a row, and the maker's colour had moved a little. The sun does the rest.
  const q=lot([c,j,z],7),from=floor(n*lot([c,j,z],8)*.7),to=q<.07*habit.age+.012?from+3+floor(n*.6*lot([c,j,z],9)):-1
  for(let s=0;s<n;s++){
   const x=c+(s-(n-1)/2)*pitch;if(cut(j).some(e=>abs(x-e.x)<e.w/2+.24+(e.side??0)))continue
   const lit=k.open(x,ty(j)+.5,z-j*back,0,1,0)*(o.shade??1);k.seats.push([x,ty(j),z-j*back-.06,0,s>=from&&s<to?fresh(o.seat(x,j),q*97%1):faded(o.seat(x,j),lot([x,j,z],3)),lit])
   if(--left<0){left=floor(k.r()*3.2);here=k.r()<full}
   if(here&&taken(low,s,j))k.person(x,ty(j),z-j*back-.02,true)
  }
 }
 // Stairs: half steps with a pale edge, a number on each row, a tube to hold.
 for(let i=0;i<=blocks;i++){
  const inner=i>0&&i<blocks,x=o.x0+i*w+(i===0?aisle/4+.12:i===blocks?-aisle/4-.12:0),W=inner?aisle:aisle/2
  for(let j=0;j<rows;j++){
   if(cut(j).some(e=>abs(x-e.x)<e.w/2))continue
   const Y=ty(j),Z=zf(j);if(!low){const t=1-habit.age*.42*lot([x,j,Z],4)**2;b.hue=[t,t,t]}
   if(j<rows-1)b.slab(step,x,Y+up/4,Z-back*.75,W,up/2,back/2,'bk',[1,0,0])
   if(!low){b.slab(nosing(),x,Y+.004,Z-.05,W-.06,.012,.055,'bk',[1,0,0]);if(j<rows-1)b.slab(nosing(),x,Y+up/2+.004,Z-back/2-.05,W-.06,.012,.055,'bk',[1,0,0])}
   if(!low&&inner){const f=k.print.face('row'+j,44,32,words(String(j+1),'#d8d4c8','#22303a','700',.8));k.print.board(x-W/2+.16,Y+up/4,Z-back/2+.004,.2,up/2*.8,f)}
  }
  b.hue=undefined
  // On the steps: two friends or somebody alone, one who waits for the end of the round, and one at the top without a seat.
  if(inner&&rows>5&&full>.9&&!(o.exits??[]).some(e=>abs(x-e.x)<e.w/2+W/2)){const t=lot([x,rows,z],11),u=lot([z,x,rows],12),j=1+floor(t*(rows-5)),late=2+floor(((t+.45)%1)*(rows-4)),way=u<.5?-1:1
   if(t<.55)for(const e of t<.30?[-1,1]:[way])k.person(x+.25*e,ty(j)-.04,zf(j+1)-.10,true,-.22*e)
   if(u<.45&&abs(late-j)>1)k.person(x-.28*way,ty(late),zf(late)-.20,false,.25*way)
   if(u>.40)k.person(x+.26*way,ty(rows-1),zf(rows-1)-.42,false,-.2*way)}
  if(inner&&!low)for(let j=0;j+2<rows;j+=4){const e=min(rows-1,j+3);if(outs.some(q=>abs(x-q.x)<q.w/2&&q.from<=e&&q.to>=j))continue
   const A:P3=[x+.06,ty(j),zf(j)-.2],B:P3=[x+.06,ty(e),zf(e)-.2],u=(p:P3,h:number):P3=>[p[0],p[1]+h,p[2]];b.pipe(P.zinc(),[A,u(A,.9),u(along(A,B,.03),.96),u(along(A,B,.97),.96),u(B,.9),B],.022,6);b.pipe(P.zinc(),[u(along(A,B,.01),.5),u(along(A,B,.99),.5)],.014,5)}
 }
 // The narrow stairs beside a way out.
 for(const e of outs)if(e.side)for(const h of [-1,1])for(let j=e.from;j<=e.to;j++){const x=e.x+h*(e.w/2+.17+e.side/2),W=e.side-.1,Y=ty(j),Z=zf(j);b.slab(step,x,Y+up/4,Z-back*.75,W,up/2,back/2,'bk',[1,0,0]);if(!low){b.slab(nosing(),x,Y+.004,Z-.05,W-.06,.012,.055,'bk',[1,0,0]);b.slab(nosing(),x,Y+up/2+.004,Z-back/2-.05,W-.06,.012,.055,'bk',[1,0,0])}}
 // Front wall with thickness, a coping, and a rail that keeps the front row back.
 const Z=zf(0)+.13,top=y+.34,bays=blocks*2,ends=outs.filter(e=>e.floor!==undefined&&!e.from&&e.floor<y-.6).sort((p,q)=>p.x-q.x).flatMap(e=>[e.x-e.w/2-.16,e.x+e.w/2+.16]),line=[o.x0,...ends,o.x1]
 for(let g=0;g<line.length;g+=2){const [a,c]=[line[g],line[g+1]],n=max(1,round((c-a)/(o.x1-o.x0)*bays)),v=(c-a)/n
  for(let i=0;i<n;i++){b.slab(o.wall??P.concrete(),a+(i+.5)*v,(top+foot)/2,Z,v-.014,top-foot,.2,'b',[1,0,0]);b.slab(P.precast(),a+(i+.5)*v,top+.03,Z,v-.014,.06,.3,'',[1,0,0])}
  fence(b,[a,top+.06,Z],[c,top+.06,Z],.72,o.rail??'tube',low,k.glass)}
 if(!low){
  // What a day leaves on the front of a stand: marks of water at the joints, a coat or a rug over the rail.
  for(let g=0;g<line.length;g+=2)b.wall(o.wall??P.concrete(),0,[line[g],0,Z+.1],[line[g+1],0,Z+.1],foot,top,[1,0,0]);const stands=(x:number)=>line.filter(q=>q<x).length%2===1;for(let i=1;i<bays*2;i++){const x=o.x0+i*(o.x1-o.x0)/bays/2,t=lot([x,foot,Z]);if(t<.6&&stands(x))b.drip(0,[x+.2*(t-.3),top,Z+.1],.14+.4*t,.4+1.6*t*t,.6+.2*t)}
  for(let g=0;g<line.length;g+=2)if(line[g+1]-line[g]>8)tied(b,line[g],line[g+1],top+.32,Z+.13)
  for(let i=0,n=round((o.x1-o.x0)/11);i<n;i++){const t=lot([i+site()*.37,o.x0,Z],2),x=o.x0+(i+.15+.7*t)*(o.x1-o.x0)/n;if(t<.35&&stands(x))thrown(b,x,top+.78,Z,.2+.14*lot([i,o.x0,Z],3),[0x34506e,0x8d2f2f,0xd8cfb8,0x3d5a43,0x7d6b4d,0x2a2d31][floor(t*31)%6],t)}
 }
 for(const e of o.exits??[])exit(k,o,e)
}
// A rail on flat posts from a to b. Tubes, or sheets of glass between the posts.
export function fence(b:Body,p:P3,q:P3,h:number,kind:'tube'|'glass',low:boolean,glass?:T.Object3D,every=1.5){
 const len=hypot(q[0]-p[0],q[2]-p[2]),n=max(1,round(len/every)),up=(o:P3,y:number):P3=>[o[0],o[1]+y,o[2]],zinc=P.zinc(),yaw=-atan2(q[2]-p[2],q[0]-p[0])
 for(let i=0;i<=n;i++){const o=along(p,q,i/n);b.pipe(zinc,[o,up(o,h)],.02,low?4:6);if(!low)b.slab(zinc,o[0],o[1]+.008,o[2],.11,.016,.11,'b')}
 b.pipe(zinc,[up(p,h),up(q,h)],.026,low?4:7,.026,true)
 if(kind==='tube')for(const t of h>.9?[.28,.5,.72]:[.36,.68])b.pipe(zinc,[up(p,h*t),up(q,h*t)],.011,4)
 else if(glass)for(let i=0;i<n;i++){const o=along(p,q,(i+.5)/n);clear(glass,o[0],o[1]+h*.5,o[2],len/n-.08,h*.82,yaw)}
}
// A sheet of clear glass. glazing() collects them into one call.
export function clear(g:T.Object3D,x:number,y:number,z:number,w:number,h:number,yaw=0){const o=new T.Group();o.position.set(x,y,z);o.rotation.y=yaw;g.add(o);pane(o,0x5d747c,0,0,0,w,h,.012)}
// A way out through the seats: cheeks, a lintel with a sign, and the passage behind.
function exit(k:Work,o:Bank,e:Exit){
 const {b,low}=k,{up,back}=o,wall=P.concrete(),zf=(j:number)=>o.z-j*back+back/2,ty=(j:number)=>o.y+j*up,l=e.x-e.w/2,r=e.x+e.w/2
 const f=e.floor??ty(e.from)-up,z0=zf(e.from),z1=zf(e.to+1),top=ty(e.to+1),t=.16,head=min(ty(e.from)-up+2.15,top-.18),lined=e.lined??wall
 b.quad(paint('precast',0x8f8b81),[l,f+.01,z0+.02],[r,f+.01,z0+.02],[r,f+.01,z1-5],[l,f+.01,z1-5],[1,0,0])
 for(const s of [-1,1]){
  const x=s<0?l:r,i=x-s*t/2+s*t,a=min(x,x+s*t),c=max(x,x+s*t);void i
  // The cheek climbs with the rows and stands above the seats.
  const y0=ty(e.from)+.55,y1=top+.62,P0:P3[]=[[0,f-.4,z0+.05],[0,f-.4,z1],[0,y1,z1],[0,y0,z0+.05]],at=(q:P3,x_:number):P3=>[x_,q[1],q[2]]
  b.quad(s<0?lined:wall,at(P0[0],c),at(P0[1],c),at(P0[2],c),at(P0[3],c),[0,0,1]);b.quad(s<0?wall:lined,at(P0[1],a),at(P0[0],a),at(P0[3],a),at(P0[2],a),[0,0,1])
  b.quad(P.precast(),at(P0[3],a),at(P0[3],c),at(P0[2],c),at(P0[2],a),[0,0,1]);b.quad(wall,at(P0[0],a),at(P0[0],c),at(P0[3],c),at(P0[3],a),[0,1,0])
  b.pipe(P.zinc(),[[(a+c)/2,y0,z0],[(a+c)/2,y0+.32,z0-.05],[(a+c)/2,y1+.32,z1]],.024,6)
 }
 // A bin on one side, the extinguisher the fire officer asked for on the other.
 if(!low){bin(b,r-.36,f+.01,z1-.45);const y=f+.75;b.slab(paint('steel',0xf0efe8),l+.09,y+.98,z1-.7,.012,.24,.24,'l');b.slab(paint('steel',0xb8231f),l+.1,y+.98,z1-.7,.012,.18,.18,'l');extinguisher(b,l+.18,y,z1-.7)}
 // Lintel, its parapet and the number of the block.
 b.slab(lined,e.x,(head+top+.62)/2,z1-.1,e.w,top+.62-head,.2,'',[1,0,0]);b.pipe(P.zinc(),[[l-.08,top+.94,z1-.1],[r+.08,top+.94,z1-.1]],.024,6)
 if(e.name){const s=k.print.face('exit'+e.name,256,72,(c,w,h)=>{c.fillStyle='#1d3f7d';c.fillRect(0,0,w,h);c.fillStyle='#f4f2ea';c.font='700 56px "Barlow Condensed",sans-serif';c.textBaseline='middle';c.textAlign='left';c.fillText(e.name!,14,h*.54);c.font='500 24px "Barlow Condensed",sans-serif';c.fillText('Block',92,h*.34);c.fillText(e.way??'Rows 1–14',92,h*.72);c.textAlign='right';c.font='700 44px sans-serif';c.fillText('⇩',w-12,h*.54)});k.print.board(e.x,(head+top+.5)/2,z1+.006,min(e.w-.3,1.75),.49,s)}
 // Behind it the light falls away.
 const D=6,shade=(v:number)=>paint('render',new T.Color(0xb9b2a2).multiplyScalar(v).getHex()),n=low?1:3
 for(let i=0;i<n;i++){const a=z1-.2-D*i/n,c=z1-.2-D*(i+1)/n,m=shade([.42,.2,.1][i]);b.quad(m,[l,f,a],[l,f,c],[l,head,c],[l,head,a],[0,0,1]);b.quad(m,[r,f,c],[r,f,a],[r,head,a],[r,head,c],[0,0,1]);b.quad(shade([.3,.14,.07][i]),[l,head,c],[r,head,c],[r,head,a],[l,head,a],[0,0,1])}
 b.quad(shade(.07),[l,f,z1-D],[r,f,z1-D],[r,head,z1-D],[l,head,z1-D])
 lamp(k.glass,e.x,head-.05,z1-1.6,.9,.05,.16)
}
// The end of a terrace: a wall that climbs with the seats, a hand rail on its edge.
export function flank(b:Body,x:number,s:number,line:[number,number][],back:number,m:T.Material){
 const t=.24,a=s>0?x:x-t,c=s>0?x+t:x,[z0]=line[0]
 for(let i=1;i<line.length;i++){const [p,h]=line[i-1],[q,g]=line[i];b.quad(m,[c,0,p],[c,0,q],[c,g,q],[c,h,p],[0,0,1]);b.quad(m,[a,0,q],[a,0,p],[a,h,p],[a,g,q],[0,0,1]);b.quad(P.precast(),[a-.02,h,p],[c+.02,h,p],[c+.02,g,q],[a-.02,g,q],[0,0,1]);const m1:P3=[(a+c)/2,h,p],m2:P3=[(a+c)/2,g,q],l=hypot(q-p,g-h),n=max(1,round(l/2))
  for(let j=0;j<=n;j++){const o=along(m1,m2,j/n);b.pipe(P.zinc(),[o,[o[0],o[1]+.45,o[2]]],.018,5)}b.pipe(P.zinc(),[[m1[0],h+.45,p],[m2[0],g+.45,q]],.026,6)}
 b.quad(m,[a,0,z0],[c,0,z0],[c,line[0][1],z0],[a,line[0][1],z0],[0,1,0]);const [e,h]=line[line.length-1];if(e>back+.1){b.quad(m,[c,0,e],[c,0,back],[c,h,back],[c,h,e],[0,0,1]);b.quad(m,[a,0,back],[a,0,e],[a,h,e],[a,h,back],[0,0,1])}
}

// ---------------------------------------------------------------- roof
export type Curve=(t:number)=>[number,number]
// Height over depth, by three points: nose, crown and tail.
export function arch(nose:number[],crown:number[],tail:number[]):Curve{
 const [z0,z1,z2]=[nose[1],crown[1],tail[1]],k0=(nose[0]-crown[0])/((z0-z1)**2),k2=(tail[0]-crown[0])/((z2-z1)**2)
 return t=>{const z=z0+(z2-z0)*t,d=z-z1;return [crown[0]+(z>z1?k0*Math.pow(abs(d),2.15)/Math.pow(abs(z0-z1),.15):k2*d*d),z]}
}
type Roof={x0:number,x1:number,line:Curve,bents:number,deep:(t:number)=>number,sheet:number,under:number,steel:number,column:number,floor:number,tail:number,trim?:number,tip?:number,ends?:boolean}
// Girders that taper to a point, purlins, a ribbed sheet, gutter and downpipes.
export function roof(k:Work,o:Roof){
 const {b,low}=k,N=low?8:18,steel=paint('steel',o.steel),L=(t:number,d=0):[number,number]=>{const [y,z]=o.line(t),[y1,z1]=o.line(min(1,t+.01)),[y0,z0]=o.line(max(0,t-.01)),l=hypot(y1-y0,z1-z0);return [y-d*abs(z1-z0)/l,z-d*(y1-y0)/l]}
 const top=paint('sheet',o.sheet),below=paint('sheet',o.under),x0=o.x0,x1=o.x1
 for(let i=0;i<N;i++){
  const [y0,z0]=L(i/N,-.06),[y1,z1]=L((i+1)/N,-.06),[u0,v0]=L(i/N,.02),[u1,v1]=L((i+1)/N,.02),l=hypot(y1-y0,z1-z0),way:P3=[0,(y1-y0)/l,(z1-z0)/l]
  const nrm=(t:number,s:number):P3=>{const [a,c]=L(t,0),[d,e]=L(t,-1);return [0,(d-a)*s,(e-c)*s]},n0=nrm(i/N,1),n1=nrm((i+1)/N,1),m0=nrm(i/N,-1),m1=nrm((i+1)/N,-1)
  b.tri(top,[x0,y0,z0],[x1,y0,z0],[x1,y1,z1],way,n0,n0,n1);b.tri(top,[x0,y0,z0],[x1,y1,z1],[x0,y1,z1],way,n0,n1,n1)
  b.tri(below,[x1,u0,v0],[x0,u0,v0],[x0,u1,v1],way,m0,m0,m1);b.tri(below,[x1,u0,v0],[x0,u1,v1],[x1,u1,v1],way,m0,m1,m1)
  for(const x of [x0,x1])b.leaf(steel,[x,u0-.16,v0],[x,u1-.16,v1],[x,y1+.05,z1],[x,y0+.05,z0],way)
 }
 // The front edge: a folded trim over the open ends of the ribs.
 {const [y,z]=L(0,0);b.slab(paint('steel',o.trim??o.steel),(x0+x1)/2,y,z+.05,x1-x0,.22,.05,'',[1,0,0]);b.slab(steel,(x0+x1)/2,y+.12,z-.04,x1-x0,.02,.24,'',[1,0,0])}
 // Purlins lie on the girders and carry the sheet.
 const Q=low?6:15;for(let i=0;i<=Q;i++){const t=.012+.976*i/Q,[y,z]=L(t,.11);b.slab(steel,(x0+x1)/2,y,z,x1-x0-.1,.16,.07,'',[1,0,0]);if(!low)b.slab(steel,(x0+x1)/2,y-.085,z+.03,x1-x0-.1,.012,.12,'',[1,0,0])}
 const tc=(()=>{let t=0;while(t<1&&o.line(t)[1]>o.column)t+=.005;return t})(),bays=o.bents
 const chord=(x:number,t:number,s:number):P3=>{const [y,z]=L(t,.26+s*o.deep(t));return [x,y,z]}
 for(let i=0;i<=bays;i++){
  const x=x0+.9+(x1-x0-1.8)*i/bays,n=low?7:14,tip=o.tip??0
  // Two chords and a zigzag between them, with a plate at every node.
  const up=Array.from({length:n+1},(_,j)=>chord(x,j/n,0)),dn=Array.from({length:n+1},(_,j)=>chord(x,j/n,1))
  b.pipe(steel,up,.085,low?4:8);b.pipe(steel,dn,.085,low?4:8)
  if(tip){const a=chord(x,0,0),c=chord(x,.04,0),d:P3=[x,a[1]+(a[1]-c[1])*tip,a[2]+(a[2]-c[2])*tip];b.pipe(steel,[a,d],.085,low?4:8,.02);b.pipe(steel,[dn[0],d],.085,low?4:8,.02)}
  for(let j=0;j<n;j++){
   const a=j%2?dn[j]:up[j],c=j%2?up[j+1]:dn[j+1];if(o.deep((j+.5)/n)<.22)continue
   b.pipe(steel,[a,c],.045,low?4:6);b.pipe(steel,[up[j+1],dn[j+1]],.04,low?4:6)
   if(!low)for(const q of [j%2?dn[j]:up[j],j%2?up[j+1]:dn[j+1]])b.slab(steel,q[0],q[1]+(q===a?1:-1)*(j%2?.1:-.1),q[2],.022,.32,.42,'',[0,0,1])
  }
  // The column stands on a plate and opens like a hand under the girder.
  const cy=L(tc,.26+o.deep(tc))[0],fork=cy-2.7,foot:P3=[x,o.floor,o.column]
  b.pipe(steel,[foot,[x,fork,o.column]],.21,low?8:14);b.pipe(steel,[[x,o.floor+.02,o.column],[x,o.floor+.3,o.column]],.225,low?8:14,.225);b.slab(steel,x,o.floor+.02,o.column,.72,.04,.72,'b')
  if(!low)for(const u of [-1,1])for(const v of [-1,1])b.pipe(P.zinc(),[[x+u*.28,o.floor+.03,o.column+v*.28],[x+u*.28,o.floor+.12,o.column+v*.28]],.022,6,.022,true)
  for(const dt of [-.13,.12]){const [y,z]=L(min(.98,max(.02,tc+dt)),.26+o.deep(tc+dt));b.pipe(steel,[[x,fork-.05,o.column],[x,y,z]],.13,low?6:10,.1)}
  for(const s of [-1,1])if((s<0?i>0:i<bays)){const [y,z]=L(tc,.3);b.pipe(steel,[[x,fork+.2,o.column],[x+s*2.6,y,z]],.06,low?4:8)}
  b.slab(steel,x,fork,o.column,.46,.5,.46,'')
  // Tail post, and the water on its way down.
  const [ty,tz]=L(.965,.26+o.deep(.965));b.pipe(steel,[[x,o.tail,tz],[x,ty,tz]],.13,low?6:10)
  if(i%2===0){const [gy,gz]=L(1,.1);b.pipe(P.zinc(),[[x+.4,gy-.1,gz-.12],[x+.4,gy-.6,gz-.12],[x+.2,gy-1.1,tz-.2],[x+.2,0,tz-.2]],.06,low?5:8);for(let y=2;y<gy-1.6;y+=2.6)b.slab(P.zinc(),x+.2,y,tz-.13,.2,.06,.16)}
 }
 // Long members: two ridge beams on the forks, and a half-round gutter along the back.
 {const [y,z]=L(tc,.38);b.slab(steel,(x0+x1)/2,y,z,x1-x0-.6,.3,.16,'',[1,0,0]);const [gy,gz]=L(1,.02),q=(a:number,r:number):[number,number]=>[gy-.04-r*sin(a),gz-.12-r*cos(a)];for(let i=0;i<5;i++){const [a,c]=[q(i*PI/5,.1),q((i+1)*PI/5,.1)];b.leaf(P.zinc(),[x0,a[0],a[1]],[x1,a[0],a[1]],[x1,c[0],c[1]],[x0,c[0],c[1]],[1,0,0])}}
 // Wind bracing between the girders at both ends and in the middle.
 if(!low)for(const i of [0,floor(bays/2),bays-1])for(const [t0,t1] of [[.04,.3],[.3,.56],[.56,.82]]){const w=(x1-x0-1.8)/bays,a=x0+.9+i*w,[y0,z0]=L(t0,.24),[y1,z1]=L(t1,.24);b.pipe(steel,[[a,y0,z0],[a+w,y1,z1]],.022,5);b.pipe(steel,[[a+w,y0,z0],[a,y1,z1]],.022,5)}
 return {at:L,column:tc}
}
// Speakers hang in a bent row under the nose. x faces the ring.
export function speakers(b:Body,x:number,y:number,z:number,n=6){
 const ink=paint('steel',0x24282b);b.slab(P.frame(),x,y+.1,z-.1,.6,.05,.7)
 for(const s of [-1,1])b.pipe(P.zinc(),[[x+s*.2,y+.1,z],[x+s*.2,y+.75,z]],.008,4)
 for(let i=0;i<n;i++){const a=.06*i+.02*i*i,c:P3=[x,y-.12-i*.26,z-.05*i-.012*i*i];b.bar(ink,[x-.36,c[1],c[2]],[x+.36,c[1],c[2]],.44,.235);b.slab(paint('steel',0x3b4145),x,c[1],c[2]+.225,.62,.17,.012,'k');void a}
}
// Flood lamps in pairs under a purlin.
export function heads(b:Body,g:T.Object3D,x:number,y:number,z:number){
 const ink=paint('steel',0x33393d);b.slab(P.frame(),x,y+.24,z,.08,.3,.08,'t');for(const s of [-1,1]){b.slab(ink,x+s*.32,y,z,.5,.14,.36);lamp(g,x+s*.32,y-.085,z+.03,.44,.03,.3)}
}
// ---------------------------------------------------------------- boxes and stairs
// Commentary: a row of booths with a desk, two screens, a lamp and two people.
export function commentary(k:Work,o:{x0:number,x1:number,y:number,z:number,h:number,trim:number}){
 const {b}=k,n=round((o.x1-o.x0)/2.625),w=(o.x1-o.x0)/n,oak=paint('timber',0xb99c74),felt=paint('render',0x54606a),ink=paint('fibre',0x15191c)
 b.quad(felt,[o.x0,o.y,o.z-2.5],[o.x1,o.y,o.z-2.5],[o.x1,o.y+o.h,o.z-2.5],[o.x0,o.y+o.h,o.z-2.5])
 for(let i=0;i<=n;i++)b.slab(P.white(),o.x0+i*w,o.y+o.h/2,o.z-1.2,.08,o.h,2.6,'bk')
 for(let i=0;i<n;i++){
  const x=o.x0+(i+.5)*w
  b.slab(P.white(),x,o.y+.42,o.z+.02,w-.08,.84,.07,'b');b.slab(oak,x,o.y+.87,o.z-.27,w-.08,.05,.72)
  const f=k.print.face('box'+i%12,96,48,words(String(i%12+1),'#f1efe6','#1d3f7d','700',.86));k.print.board(x-w*.32,o.y+.56,o.z+.06,.34,.17,f)
  for(const s of [-1,1]){
   const u=x+s*.56;b.slab(ink,u,o.y+1.17,o.z-.12,.52,.31,.035,'');b.slab(ink,u,o.y+.96,o.z-.12,.05,.14,.05,'b')
   // The screen glows towards the seat, and a little of it shows from the ring on the glass behind.
   k.print.quad([u+.24,o.y+1.03,o.z-.14],[u-.24,o.y+1.03,o.z-.14],[u-.24,o.y+1.31,o.z-.14],[u+.24,o.y+1.31,o.z-.14],k.print.face('screen'+(i+s+9)%3,96,56,(c,W,H)=>{c.fillStyle=['#2c6d3c','#23445f','#3f7a48'][(i+s+9)%3];c.fillRect(0,0,W,H);c.fillStyle='#eef2ee';c.fillRect(4,H-13,W*.5,9);c.fillStyle='#17304e';c.fillRect(W-28,4,24,12)}))
   if(k.r()<.8)k.person(u,o.y,o.z-.85,true)
  }
  b.pipe(ink,[[x+.9,o.y+.89,o.z-.1],[x+.9,o.y+1.28,o.z-.1],[x+.78,o.y+1.36,o.z-.2]],.012,5)
  lamp(k.glass,x,o.y+o.h-.04,o.z-1.1,1.1,.04,.14)
 }
}
// A flight of steel stairs from a up to b (both the middle of the edge), with strings, treads and two rails.
export function flight(b:Body,a:P3,c:P3,w:number,low:boolean){
 const rise=c[1]-a[1],run=hypot(c[0]-a[0],c[2]-a[2]),n=max(2,round(rise/.172)),d:P3=[(c[0]-a[0])/run,0,(c[2]-a[2])/run],s:P3=[-d[2],0,d[0]],steel=P.white(),off=(o:P3,k:number,y=0):P3=>[o[0]+s[0]*k,o[1]+y,o[2]+s[2]*k]
 for(const q of [-1,1]){b.bar(steel,off(a,q*w/2,-.02),off(c,q*w/2,-.02),.05,.3);const r=(o:P3,y:number)=>off(o,q*(w/2+.02),y);b.pipe(P.zinc(),[r(a,0),r(a,.95),r(c,.95),r(c,0)],.022,6);if(!low){for(const h of [.3,.62])b.pipe(P.zinc(),[r(a,h),r(c,h)],.011,4);for(let i=1;i<n/6;i++){const o=along(a,c,i*6/n);b.pipe(P.zinc(),[r(o,0),r(o,.95)],.018,5)}}}
 for(let i=0;i<n;i++){const o=along(a,c,(i+.5)/n);b.bar(P.zinc(),off(o,-w/2,rise/n/2-.02),off(o,w/2,rise/n/2-.02),run/n+.03,.045)}
}
// A screen of steel and glass that closes the end of a stand against the wind.
export function screen(k:Work,x:number,foot:(z:number)=>number,head:(z:number)=>number,z0:number,z1:number,step=2.1,colour=0x8f999e){
 const {b}=k,n=round((z0-z1)/step),d=(z0-z1)/n,m=paint('steel',colour)
 for(let i=0;i<=n;i++){const z=z0-i*d,h=head(z);if(h-foot(z)>.3)b.slab(m,x,(foot(z)+h)/2,z,i%3?.08:.16,h-foot(z),i%3?.08:.16,'tb')}
 const y0=foot(z0),y1=max(head(z0),head(z1),head((z0+z1)/2));for(let y=ceil(y0/1.02)*1.02;y<y1;y+=1.02){let a:number|undefined;for(let i=0;i<=n*2+1;i++){const z=z0-i*d/2,ok=i<=n*2&&y>foot(z)&&y<head(z)-.05;if(ok&&a===undefined)a=z;if(!ok&&a!==undefined){const e=z+d/2;if(a-e>.2)b.slab(m,x,y,(a+e)/2,.06,.06,a-e,'kf');a=undefined}}}
 for(let i=0;i<n;i++){const z=z0-(i+.5)*d,lo=max(foot(z),foot(z+d/2)),h=min(head(z-d/2),head(z+d/2))-lo;if(h>.4)clear(k.glass,x,lo+h/2,z,d-.1,h-.06,PI/2)}
}
// A lounge behind glass: frames, a sill, and rooms drawn by glazing.ts.
export function lounge(k:Work,o:{x0:number,x1:number,y:number,h:number,z:number,bay?:number,frame?:Finish,colour?:number,deep?:number}){
 const w=o.x1-o.x0,n=round(w/(o.bay??2.6)),v=w/n,m=paint(o.frame??'steel',o.colour??0x4a545a),x=(o.x0+o.x1)/2,d=o.deep??5
 k.b.slab(paint('render',0x6b655a),x,o.y+o.h/2,o.z-d/2-.12,w,o.h,d-.1)
 for(let i=0;i<n;i++)pane(k.rooms,0x5d747c,o.x0+(i+.5)*v,o.y+o.h/2,o.z-.02,v-.06,o.h-.08,.06)
 for(let i=0;i<=n;i++)k.b.slab(m,o.x0+i*v,o.y+o.h/2,o.z+.05,.07,o.h,.14,'tb')
 for(const h of [.05,o.h*.74,o.h-.05])k.b.slab(m,x,o.y+h,o.z+.05,w,.07,.12)
}
// A terrace that turns a corner. Angles run from the axis away from the ring towards +x.
export function bend(k:Work,o:{cx:number,cz:number,r0:number,from:number,to:number,y:number,rows:number,up:number,back:number,blocks:number,seat:(row:number)=>number,full?:number,step?:T.Material,wall?:T.Material}){
 const {b,low}=k,{cx,cz,rows,up,back}=o,step=o.step??P.precast(),wall=o.wall??P.concrete(),cap=o.step??P.precast(),span=o.to-o.from,dir=Math.sign(span),at=(r:number,a:number,y:number):P3=>[cx+r*sin(a),y,cz-r*cos(a)],per=low?3:6,aisle=1.2
 for(let j=0;j<rows;j++){
  const r=o.r0+j*back,y=o.y+j*up,w=y-(j?up:.45),n=o.blocks*per
  for(let i=0;i<n;i++){
   const g=.006/r*dir,a=o.from+span*i/n+(i%per?0:g),c=o.from+span*(i+1)/n-((i+1)%per?0:g),[A,C]=dir>0?[a,c]:[c,a],l:P3=[cos((A+C)/2),0,sin((A+C)/2)]
   b.quad(step,at(r,A,w),at(r,C,w),at(r,C,y-.018),at(r,A,y-.018),l);b.quad(step,at(r,A,y-.018),at(r,C,y-.018),at(r+.018,C,y),at(r+.018,A,y),l);b.quad(step,at(r+.018,A,y),at(r+.018,C,y),at(r+back,C,y),at(r+back,A,y),l)
  }
  const mid=r+back*.5,arc=abs(span)*mid/o.blocks,s=floor((arc-aisle)/.56)
  for(let i=0;i<o.blocks;i++){let here=k.r()<sold(o.full),left=2
   for(let q=0;q<s;q++){const a=o.from+span*((i+.5)+((q-(s-1)/2)*.56)/arc)/o.blocks,p=at(mid+.06,a,y);k.seats.push([...p,-a,o.seat(j),k.open(p[0],y+.5,p[2],0,1,0)]);if(--left<0){left=floor(k.r()*3.2);here=k.r()<sold(o.full)}if(here&&taken(low,q,j))k.person(p[0],y,p[2],true,-a)}}
  // Half steps in the aisles.
  for(let i=1;i<o.blocks;i++)if(j<rows-1){const a=o.from+span*i/o.blocks,h=aisle/2/(r+back*.75),q=y+up/2,[A,C]=[a-h,a+h],r1=r+back/2,r2=r+back,l:P3=[cos(a),0,sin(a)];b.quad(step,at(r1,A,y),at(r1,C,y),at(r1,C,q),at(r1,A,q),l);b.quad(step,at(r1,A,q),at(r1,C,q),at(r2,C,q),at(r2,A,q),l);if(!low)for(const [R,Y] of [[r,y],[r1,q]])b.quad(nosing(),at(R+.02,A,Y+.008),at(R+.02,C,Y+.008),at(R+.075,C,Y+.008),at(R+.075,A,Y+.008),l)}
 }
 if(!low)for(let i=1;i<o.blocks;i++){const a=o.from+span*i/o.blocks;for(let j=0;j+2<rows;j+=4){const e=min(rows-1,j+3),A=at(o.r0+j*back+.2,a,o.y+j*up),B=at(o.r0+e*back+.2,a,o.y+e*up),u=(p:P3,h:number):P3=>[p[0],p[1]+h,p[2]];b.pipe(P.zinc(),[A,u(A,.93),u(B,.93),B],.022,6)}}
 // Front wall and rail follow the curve, in straight pieces.
 const n=o.blocks*3,r=o.r0-.13,top=o.y+.34
 for(let i=0;i<n;i++){const a=o.from+span*i/n,c=o.from+span*(i+1)/n,[A,C]=dir>0?[a,c]:[c,a];b.quad(wall,at(r-.1,A,0),at(r-.1,C,0),at(r-.1,C,top),at(r-.1,A,top),[1,0,0]);b.quad(cap,at(r-.15,A,top+.06),at(r-.15,C,top+.06),at(r+.15,C,top+.06),at(r+.15,A,top+.06),[1,0,0]);b.quad(cap,at(r-.15,A,top),at(r-.15,C,top),at(r-.15,C,top+.06),at(r-.15,A,top+.06),[1,0,0]);fence(b,at(r,A,top+.06),at(r,C,top+.06),.72,'tube',low)}
}
export const dice=(seed:number)=>rand(seed)
