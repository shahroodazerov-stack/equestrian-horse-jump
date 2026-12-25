// All rosettes of a career, on rails beside each other as they hang in a tack
// room, the first season at the left. The wall is only built when somebody goes
// up to it, and it is gone when he steps back. One shape in four cuts is hung up
// many times, so that forty or four hundred cost the same few calls: only those
// near the one in the middle are there, the others take their places as one goes.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {ease} from '../loose'
import type {Box} from './door'
import {satin as dye} from './ribbons'
import type {Lens} from './stage'
import {made} from './things'
import type {Rosette} from '../won'

type P=[number,number,number]
const step_=.166,size=1.17                          // metres from one to the next, and how large they are
const slots=64,cuts=4,cell=[160,512] as const,across=16         // how many hang at once, and the sheet with their writing
const right=-1.03,edge=-.865,front=.098                         // of the box: where the last one hangs, where the boards end, and how far they stand out
const wander=1.15                                              // so far the eye goes along the boards, then the boards come along
const pinUp=.088                                               // from the middle of a rosette to its pin
const {PI}=Math
// A cut: two pleated rings, a button, two or three tails and the loop it hangs by.
// `part`: 0 the main colour, 1 the second, 2 card with writing, 3 a tail with writing, 4 cord.
function cutOut(seed:number){
 const wild=rand(4111+97*seed),pos:number[]=[],uv:number[]=[],kind:number[]=[],hang:number[]=[],tone:number[]=[],index:number[]=[]
 const grid=(rows:number,cols:number,part:number,at:(u:number,v:number)=>P,shade:(u:number,v:number)=>number,down:(v:number)=>number,st:(u:number,v:number)=>[number,number]=(u,v)=>[u,v])=>{
  const first=pos.length/3
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const u=i/cols,v=j/rows;pos.push(...at(u,v));uv.push(...st(u,v));kind.push(part);hang.push(down(v));tone.push(shade(u,v))}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=first+j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;index.push(a,c,b,b,c,d)}
 }
 const ring=(inner:number,outer:number,pleats:number,z:number,part:number)=>{
  const wide=Array.from({length:pleats},()=>.80+.40*wild()),sum=wide.reduce((a,b)=>a+b,0),start=[0];let s=0;for(const w of wide){s+=w;start.push(s/sum)}
  const lift=wide.map(()=>.7+.6*wild()),n=8,place=(u:number):[number,number,number]=>{const q=u*pleats,k=Math.min(pleats-1,Math.floor(q+1e-6)),f=clip(q-k);return [k,f,mix(start[k],start[k+1],f<.8?f*1.32:1.056-(f-.8)*.28)]}
  grid(6,pleats*n,part,(u,v)=>{const [k,f,a]=place(u),R=mix(inner,outer,v)*(1+.014*Math.sin(PI*f)*v),t=-a*2*PI,up=f<.8?f/.8:1-(f-.8)/.2;return [R*Math.sin(t),R*Math.cos(t),z+(.0008+.0072*v)*up*up*(3-2*up)*lift[k]+.0050*Math.sin(PI*v*.8)-.0036*v]},
   (u,v)=>{const [,f]=place(u);return (.16+.84*clip(f<.8?.25+f*1.0:.12))*(.36+.64*clip(v*1.5))*(v>.96?.80:1)},()=>0,(u,v)=>[u*9,v])
 }
 const tail=(part:number,width:number,long:number,lean:number,z:number)=>{
  const curl=.003+.005*wild(),turn=2*wild(),forked=wild()<.5
  grid(28,8,part,(u,v)=>{const x=(u-.5)*width*(1+.06*v),end=forked?.013*(1-Math.abs(2*u-1)):.014*u,y=-.010-v*(long-end*v**8),wave=curl*Math.sin(v*5.4+turn)*v+.0014*Math.cos(2*PI*(u-.5))+.008*v*v;return [x*Math.cos(lean)-y*Math.sin(lean),x*Math.sin(lean)+y*Math.cos(lean),z+wave]},
   (u,v)=>(.45+.55*clip(v*3.6-.75))*(1-.20*Math.abs(2*u-1)**8),v=>v,part===3?(u,v)=>[u,.34+.66*v]:(u,v)=>[u,v*4])
 }
 tail(1,.022,.166,.02,.003);tail(0,.028,.152,.17,.0055);tail(3,.028,.160,-.10,.0082)
 ring(.017,.060,27,.0125,0);ring(.015,.0425,21,.0190,1)
 // Card under satin, a little round, its edge turned under.
 grid(7,48,2,(u,v)=>{const t=-u*2*PI,R=.0234*(1-v);return [R*Math.sin(t),R*Math.cos(t),.0232+.0034*Math.sqrt(Math.max(0,1-(1-v)**4))]},(_u,v)=>v<.04?.30:v<.16?.75:1,()=>0,(u,v)=>{const t=-u*2*PI,R=(1-v)*.49;return [.5+R*Math.sin(t),.3125*(.5-R*Math.cos(t))]})
 // The loop goes up behind the rings and over the pin.
 const line=new T.CatmullRomCurve3([V(-.010,.030,.006),V(-.011,.066,.006),V(-.0035,pinUp+.0022,.004),V(.0035,pinUp+.0022,.004),V(.011,.066,.006),V(.010,.030,.006)]),tube=new T.TubeGeometry(line,30,.00115,7),tp=tube.getAttribute('position'),tu=tube.getAttribute('uv'),first=pos.length/3
 // Satin asks each place which way its threads run. A cord without a way of its own is black spots in the picture.
 for(let i=0;i<tp.count;i++){pos.push(tp.getX(i),tp.getY(i),tp.getZ(i));uv.push(tu.getX(i)*4,tu.getY(i));kind.push(4);hang.push(0);tone.push(1)}for(const i of tube.getIndex()!.array)index.push(first+i);tube.dispose()
 const g=new T.InstancedBufferGeometry(),put=(k:string,a:number[],n:number)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),n))
 for(let i=0;i<pos.length;i++)pos[i]*=size
 put('position',pos,3);put('uv',uv,2);put('part',kind,1);put('hang',hang,1);put('tone',tone,1);g.setIndex(index);g.computeVertexNormals();return g
}
// Satin with its threads round the ring, so that the light runs over the pleats
// in streaks. Card and writing are dull, cord is cotton.
function cloths(map:T.Texture,time:{value:number}){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,side:T.DoubleSide,roughness:.33,anisotropy:.80,anisotropyRotation:0,sheen:.10,sheenRoughness:.35,sheenColor:new T.Color(.5,.5,.5)})
 const moves=`attribute float part,hang;attribute vec4 swing;uniform float tick_;
  void swings(inout vec3 p){
   // Round the pin, and the ends of the tails come after.
   float k=hang*hang,a=swing.x+.010*sin(tick_*.9+swing.w),b=swing.y+.022*sin(tick_*.9+swing.w-1.1);p.y-=${(pinUp*size).toFixed(5)};
   p.x-=b*k*.12;p.z+=k*(.004+.004*sin(tick_*1.3+swing.w*1.7)+abs(b)*.05);p=vec3(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a),p.z);p.y+=${(pinUp*size).toFixed(5)};p.z+=swing.z*(1.-p.y/${(pinUp*size).toFixed(5)});
  }`
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{tick_:time,sheet_:{value:map}})
  s.vertexShader=moves+'attribute float tone;attribute vec3 main_,second_;attribute vec2 slot;varying vec3 dye_;varying vec2 ink_,own_;varying float part_;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   swings(transformed);part_=part;own_=uv;dye_=tone*(part<.5||part>2.5&&part<3.5?main_:part<1.5?second_:part<2.5?vec3(.80,.775,.71):vec3(.235,.185,.120));ink_=(slot+vec2(uv.x,1.-uv.y))/vec2(${across}.,${slots/across}.);`)
  s.fragmentShader='uniform sampler2D sheet_;varying vec3 dye_;varying vec2 ink_,own_;varying float part_;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb=dye_;float print_=0.;
   if(part_>1.5&&part_<3.5){vec4 w_=texture2D(sheet_,ink_);print_=w_.a;diffuseColor.rgb=mix(diffuseColor.rgb,pow(w_.rgb,vec3(2.2))*(part_<2.5?1.:.9),w_.a);}`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   if(part_>1.5)roughnessFactor=part_<2.5?.62:part_<3.5?mix(.33,diffuseColor.b>diffuseColor.r?.62:.24,print_):.9;`)
   // The tail with the writing lies flat to the light, and gold is read on a deep colour.
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n if(part_>2.5&&part_<3.5)material.specularColor*=.30;\n if(part_>3.5)material.specularColor*=.10;')
 }
 m.customProgramCacheKey=()=>'yard-wall-satin'
 const deep=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 deep.onBeforeCompile=s=>{s.uniforms.tick_=time;s.vertexShader=moves+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n swings(transformed);transformed.z-=.013;')}
 deep.customProgramCacheKey=()=>'yard-wall-satin-deep'
 return {m,deep}
}
export type Wall=ReturnType<typeof wall>
export function wall(b:Box,list:readonly Rosette[],at:number,low=false,narrow=false){
 // Held upright the letters stand over the middle, and the rail above keeps clear of them.
 const rows_=narrow?.52:.372
 const n=list.length,rails=n<=7?1:n<=20?2:3,per=Math.ceil(n/rails),own:{dispose():void}[]=[],root=new T.Group(),time={value:0}
 root.name='wall of rosettes';b.root.add(root)
 // Where one hangs, counted along the upper rail first, the newest at the right.
 // A last rail that is not full begins under the others at the left.
 const lastRow=n-per*(rails-1),place=(i:number)=>{const row=Math.floor(i/per),col=i%per;return {row,col}},top=1.53+rows_*(rails-1)/2,wild=(i:number)=>rand(733+41*i)()
 const where=(i:number)=>{const {row,col}=place(i);return {x:right-step_*(per-1-col),y:top-rows_*row}};void lastRow
 // --- Boards, rails and pins
 const long=step_*per+7.5,left=edge-long,planks=9,high=.205,low_=.62
 for(let i=0;i<planks;i++){
  const g=new T.BoxGeometry(long,high-.004,.022,1,1,1),uv=g.getAttribute('uv') as T.BufferAttribute,p=g.getAttribute('position'),shift=.37*i
  for(let k=0;k<uv.count;k++)uv.setXY(k,(p.getY(k)+high/2)+shift*1.7,p.getX(k)*.5+shift*2.3)
  const m=made(g,'wood',.12),tint=g.getAttribute('color');for(let k=0;k<tint.count;k++)tint.setY(k,.02+.16*((i*.37)%1));m.position.set(left+long/2,low_+high*(i+.5),front-.011);m.castShadow=false;own.push(g);root.add(m)
 }
 const rack=new T.Group();root.add(rack)
 for(let r=0;r<rails;r++){
  const g=new T.BoxGeometry(step_*per+.10,.042,.020),uv=g.getAttribute('uv') as T.BufferAttribute,p=g.getAttribute('position');for(let k=0;k<uv.count;k++)uv.setXY(k,p.getY(k)+.2*r+.05,p.getX(k)*.5+.3*r)
  const m=made(g,'wood',.75),tint=g.getAttribute('color');for(let k=0;k<tint.count;k++)tint.setY(k,.95);m.position.set(right-step_*(per-1)/2,top-rows_*r+pinUp*size,front+.010);own.push(g);rack.add(m)
 }
 const pin=new T.LatheGeometry([[0,.0370],[.0026,.0366],[.0044,.0350],[.0050,.0332],[.0044,.0314],[.0014,.0306],[.0013,0]].map(([x,y])=>new T.Vector2(x,y)),14).rotateX(PI/2),brass=new T.MeshStandardMaterial({color:new T.Color(.62,.42,.15),metalness:.95,roughness:.28}),pins=new T.InstancedMesh(pin,brass,slots);own.push(pin,brass,pins);pins.castShadow=true;pins.frustumCulled=false;rack.add(pins)
 // --- The sheet with the numbers and the towns
 const k=low?.5:1,c=document.createElement('canvas');c.width=cell[0]*across*k;c.height=cell[1]*slots/across*k;const x=c.getContext('2d')!,sheet=new T.CanvasTexture(c);sheet.anisotropy=8;own.push(sheet)
 const face='"Archivo Variable",Archivo,Arial,sans-serif'
 function write(r:Rosette,slot:number){
  x.setTransform(k,0,0,k,0,0);const l=(slot%across)*cell[0],t=Math.floor(slot/across)*cell[1],pale=r.satin==='white'||r.satin==='yellow'||r.satin==='silver'||r.satin==='gold';x.clearRect(l,t,cell[0],cell[1])
  x.save();x.beginPath();x.rect(l,t,cell[0],cell[1]);x.clip()
  x.strokeStyle='#a87a24';x.lineWidth=3;x.beginPath();x.arc(l+80,t+80,66,0,7);x.stroke();x.lineWidth=1.2;x.beginPath();x.arc(l+80,t+80,60,0,7);x.stroke()
  x.fillStyle='#7d5413';x.textAlign='center';x.textBaseline='alphabetic';x.font=`800 ${r.place>9?76:94}px ${face}`;x.fillText(String(r.place),l+80,t+80+(r.place>9?27:33))
  // Along the tail, from under the rings to its end. Gold on a deep colour, dark blue on a pale one, as they are printed.
  x.translate(l+80,t+cell[1]*.34+128);x.rotate(PI/2);x.textAlign='left';x.textBaseline='middle';x.fillStyle=pale?'#16264f':'#f0cc72'
  const line=r.town.toUpperCase()+'  '+r.year;let px=66;do{x.font=`700 ${px}px ${face}`;px-=2}while(x.measureText(line).width>186&&px>20)
  // A letter is as wide as the cloth makes it: the cell is not the shape of the tail.
  x.scale(1,1.9);x.fillText(line,0,1);x.restore()
 }
 // --- The rosettes
 const {m:cloth,deep}=cloths(sheet,time);own.push(cloth,deep)
 const swing=new T.InstancedBufferAttribute(new Float32Array(4*slots),4),each=Array.from({length:cuts},(_,q)=>{
  const g=cutOut(q),many=slots/cuts,put=(name:string,size_:number)=>{const a=new T.InstancedBufferAttribute(new Float32Array(size_*many),size_);g.setAttribute(name,a);return a}
  const a={main:put('main_',3),second:put('second_',3),slot:put('slot',2),swing:put('swing',4)};a.swing.setUsage(T.DynamicDrawUsage);const m=new T.InstancedMesh(g,cloth,many);m.customDepthMaterial=deep;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;own.push(g,m);rack.add(m);return {...a,m,g}
 });void swing
 // Which of them hangs in which place of the sheet. -1 is an empty place.
 const inSlot=new Int32Array(slots).fill(-1),state=Array.from({length:n},()=>({a:0,va:0,b:0,vb:0,z:0}))
 const o=new T.Object3D()
 // Those in the columns around the middle come, whatever is far away makes room.
 let shown=-99
 function fill(col:number){
  if(Math.abs(col-shown)<3&&shown>-99)return
  shown=col;const half=Math.floor(slots/rails/2)-1,want=new Set<number>();for(let r=0;r<rails;r++)for(let q=Math.max(0,col-half);q<=Math.min(per-1,col+half);q++){const i=r*per+q;if(i<n)want.add(i)}
  for(let s=0;s<slots;s++)if(inSlot[s]>=0){if(want.has(inSlot[s]))want.delete(inSlot[s]);else inSlot[s]=-1}
  let wrote=false
  for(const i of want){const s=inSlot.indexOf(-1);if(s<0)break;inSlot[s]=i;wrote=true;write(list[i],s)
   const e=each[s%cuts],j=Math.floor(s/cuts),[p,q]=dye(list[i].satin);e.main.setXYZ(j,...p);e.second.setXYZ(j,...q);e.slot.setXY(j,s%across,slots/across-1-Math.floor(s/across))}
  for(let s=0;s<slots;s++){
   const e=each[s%cuts],j=Math.floor(s/cuts),i=inSlot[s];if(i<0){o.scale.setScalar(0);o.updateMatrix();e.m.setMatrixAt(j,o.matrix);pins.setMatrixAt(s,o.matrix);continue}
   const w=where(i),r=wild(i);o.scale.setScalar(1);o.position.set(w.x+.006*(r-.5),w.y,front+.021);o.rotation.set(0,0,0);o.updateMatrix();e.m.setMatrixAt(j,o.matrix)
   o.position.y+=pinUp*size;o.position.z=front;o.updateMatrix();pins.setMatrixAt(s,o.matrix)
  }
  for(const e of each){e.m.instanceMatrix.needsUpdate=e.main.needsUpdate=e.second.needsUpdate=e.slot.needsUpdate=true}pins.instanceMatrix.needsUpdate=true;if(wrote)sheet.needsUpdate=true
 }
 let now=clip(at,0,n-1),passed=now;const eye={x:where(now).x,y:where(now).y},pull={x:0,y:0,on:false};let speed=0
 fill(place(now).col)
 const nearest=(x_:number,y_:number)=>{let best=now,least=1e9;for(let row=0;row<rails;row++){const col=clip(Math.round((x_-right)/step_)+per-1,0,per-1),i=Math.min(n-1,row*per+col),w=where(i),d=Math.hypot(w.x-x_,(w.y-y_)*.7);if(d<least){least=d;best=i}}return best}
 const nudge=(i:number,v:number)=>{if(state[i])state[i].va+=v}
 return {
  root,rails,per,get at(){return now},get eye(){return eye},
  // To the next one, to a rail above or below, or straight to a number.
  go(i:number){now=clip(i,0,n-1)},
  beside(way:'up'|'down'){const to=now+(way==='up'?-per:per);return to<0?now:Math.min(n-1,to)},
  // A finger draws the wall along, in metres, and lets go with a speed.
  drag(dx:number,dy:number){pull.on=true;pull.x=clip(eye.x-dx,where(0).x-.06,where(per-1<n?per-1:n-1).x+.06)-eye.x;pull.y=dy;eye.x+=pull.x;eye.y=clip(eye.y+dy,top-rows_*(rails-1),top);now=nearest(eye.x,eye.y)},
  let(v:number){if(!pull.on)return;pull.on=false;now=nearest(eye.x-v*.22,eye.y)},
  // What hangs where somebody has pressed, in metres from the middle.
  under(dx:number,dy:number){return nearest(eye.x+dx-(narrow?0:.05),eye.y+dy-.015)},
  // One picture further. True for each that is passed.
  step(dt:number){
   time.value+=dt;const w=where(now),was=eye.x
   if(!pull.on){const u=1-Math.exp(-dt*9);eye.x+=(w.x-eye.x)*u;eye.y+=(w.y-eye.y)*u}
   speed+=((eye.x-was+(pull.on?pull.x:0))/Math.max(dt,1/120)-speed)*Math.min(1,dt*14);pull.x=0
   // The eye goes along the boards for a while, then the boards go along with it.
   root.position.x=Math.max(0,right-wander-eye.x);fill(clip(Math.round((eye.x-right)/step_)+per-1,0,per-1))
   const mid=nearest(eye.x,eye.y),tick=mid!==passed;if(tick){const v=clip(Math.abs(speed)*1.1+.5,0,2.6)*(speed<0?1:-1);nudge(passed,v);nudge(mid,v*.8);passed=mid}
   for(let left_=dt;left_>1e-5;left_-=1/90){const h=Math.min(left_,1/90);for(let s=0;s<slots;s++){const i=inSlot[s];if(i<0)continue;const q=state[i],pushed=-speed*.9;q.va+=(-62*q.a-3.4*q.va+pushed*1.2)*h;q.a+=q.va*h;q.vb+=(-38*(q.b-q.a)-3.0*q.vb)*h;q.b+=q.vb*h}}
   for(let s=0;s<slots;s++){const i=inSlot[s];if(i<0)continue;const q=state[i];q.z+=((i===now?1:0)-q.z)*Math.min(1,dt*8);const e=each[s%cuts];e.swing.setXYZW(Math.floor(s/cuts),clip(q.a+.05*(wild(i+99)-.5),-.6,.6),clip(q.b,-1,1),.050*ease(q.z),1.7*i)}
   for(const e of each)e.swing.needsUpdate=true
   return tick
  },
  middle(){return b.at(eye.x+root.position.x,eye.y,front)},
  // Where one stands. `near` 1 is all the way, below it one is still coming.
  lens(near:number):Lens{
   const x_=eye.x+root.position.x,y=eye.y-.030,far=mix(1.55,1.12,ease(near))*(narrow?1.10:1),fov=narrow?34:26
   return {from:b.at(x_-.045,y+.035,front+far),to:b.at(x_+(narrow?0:-.05),y+(narrow?.02:.012),front+.03),fov,open:.022,focus:far-.095}
  },
  dispose(){root.removeFromParent();for(const q of own)q.dispose()}
 }
}
