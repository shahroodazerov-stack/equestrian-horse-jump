// The part of stand.mjs that runs in the page: four bays of a real stand with
// its seats, roof and light, a rail with people behind it, and nothing else.
import * as T from 'three'
import {renderer} from '../../web/render'
import {broadcast,tagSubject} from '../../web/broadcast'
import {economy} from '../../web/lite'
import {photographed,lightVenue} from '../../web/daylit'
import {loadPlate,plateFor,skyDome} from '../../web/photo-sky'
import {visit,stops} from '../../content/circuit'
import {schooling} from '../../content/courses'
import {grandstand} from '../../web/tribunes'
import {tribune} from '../../web/stand-kit'
import {illumination} from '../../web/venue'
import {bookings} from '../../web/season'
import {reservation} from '../../web/seating'
import {terraces,type Bay,type Patron} from '../../web/terrace'
import {attend,crowd,loadCrowd,roster} from '../../web/crowd'
import {handFlags} from '../../web/hand-flags'
import {photographers} from '../../web/press'
import {nearFigures} from '../../web/people/crowd-figures'
import {told} from '../../web/people/crowd-mood'
import {present,type Feel} from '../../web/people/cast'
const feels:Feel[]=['rest','warm','cold','worry','hurt','joy']
import {Happens,St,type Happening} from '../../content/ride-events'
import type {RideEvent} from '../../web/sim'
import type {Course} from '../../content/courses'
import type {Conditions} from '../../web/light/conditions'
import {V,bake,box,group,rand,rod} from '../../web/mesh'
const seatShell=()=>{const g=new T.BoxGeometry(.44,.05,.42);g.translate(0,.42,0);const b=new T.BoxGeometry(.44,.42,.05);b.translate(0,.66,-.2);return [g,b]}
export async function open(W:number,H:number,site:number,mode:string,low=false,sky?:number[]){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject()
 const night=mode==='night',evening=mode==='evening',c=visit(schooling,site,0,stops[site].sand,night&&site===0,evening)
 // WEATHER=wet,rain,cloud,mist,wind,change: the last is the rain it changes to between second 60 and 72.
 if(sky)(c as Course&{conditions?:Conditions}).conditions={seed:7,hour:14,wet:sky[0],rain:sky[1]??0,cloud:sky[2]??(sky[1]?1:.5),mist:sky[3]??0,wind:[sky[4]??4,.6],...(sky[5]===undefined?{}:{change:{from:60,to:72,rain:sky[5],cloud:1}})}
 await Promise.all([loadCrowd(),loadPlate(plateFor(c))])
 const sc=new T.Scene(),photo=photographed(c),stop=stops[site],sun=illumination(c)
 const t0=performance.now();roster.length=0
 const w=22,side=3,ang=side*Math.PI/2,at=group(sc,45,0,0);at.rotation.y=ang
 const guests:Patron[]=[],chairs:number[][]=[],bays:Bay[]=[],r_=rand(2231),clothes=rand(77)
 const made={sc,at,w,side,low,night,trim:stop.trim,gold:stop.gold,seat:stop.seat,site,guests,chairs,bays}
 const own=stop.sides?.[side]??{}
 if(own.stand)grandstand(own.stand,made);else tribune(sc,at,w,own.roof??'canopy',stop.trim,stop.gold,low,site,guests)
 // Newer stands bring rows, rails and guests of their own.
 const whole=guests.filter(g=>g.seated).length>200
 const structure=group(sc),st=group(structure,45,0,0);st.rotation.y=ang
 const world=(x:number,z:number)=>[45+Math.cos(ang)*x+Math.sin(ang)*z,-Math.sin(ang)*x+Math.cos(ang)*z]
 if(!whole){box(st,stop.trim,0,.609,-2.6,42,1.218,.24);box(st,0xf4f2ea,0,1.247,-2.57,42,.064,.26)}
 for(let b=0;b<4&&!whole;b++){
  const x=(b-1.5)*10.5;for(const h of [1.735,2.515])box(st,0xc6c5b9,x,h,-3.224,10.5,.049,.049);for(let k=0;k<63;k++)box(st,0xa7a89e,x-5.25+k/6,2.125,-3.224,k%9?.021:.042,.779,.03)
  box(st,0xb8b2a4,x,.8,-3.6,10.5,1.6,.6)
  const people:Patron[]=[],tour=bookings(stop.scene,side,b+4,11,14),places=tour?.places??reservation(14,15,Math.round(210*.8),60+b),next=tour?.rng??r_
  for(let j=0;j<14;j++){const y=1.59+j*.386,z=-4-j*.84;box(st,0xb9b3a6,x,y-.22,z,10.49,.416,.87);box(st,0x9b9688,x,y-.044,z+.41,10.12,.052,.056);box(st,0xf4f2ea,x+4.92,y-.097,z+.18,.6,.21,.43)
   for(let k=0;k<15;k++){const [u,v]=world(x-4.6+k*.614,z-.089);chairs.push([u,y,v,1,1,1,new T.Color(stop.seat).multiplyScalar(.85+.13*Math.sin(j*18.4+k*13.2)).getHex(),ang])}
  }
  for(const {row,col} of places){const y=1.59+row*.386,[u,v]=world(x-4.6+col*.614,-4-row*.84-.02);people.push({x:u,y,z:v,yaw:ang+(next()-.5)*.32,size:.846+.213*next(),width:1,kind:0,shirt:tour?.shirt()??Math.floor(clothes()*3),phase:next()*6.283,lean:0,shade:.98*(.78+.32*next()),row,...(b===2&&row>4&&row<13&&(col+row*3)%9===0?{team:5}:{})})}
  bays.push({x:0,z:0,people})
 }
 // The lane behind the rail, with people as village.ts puts them there.
 for(let i=0;i<=14;i++){const z=-21+i*3;rod(structure,0xf4f3ee,V(45.17,0,z),V(45.17,1.2,z),.06,.06,8)}for(const y of [.312,.696,1.08])box(structure,0xf4f3ee,45.1,y,0,.05,.12,42)
 box(structure,0xc9c4b8,47,-.03,0,4.6,.06,60);box(structure,stop.sand?0xd8bd90:0x5e7a35,0,-.05,0,88.4,.06,120)
 // The end of the ring with its gate, for the people who stand there.
 for(const s of [-1,1]){for(const y of [.312,.696,1.08])box(structure,0x6d4f37,-30+s*6.9,y,60,8,.12,.05);for(let i=0;i<5;i++)rod(structure,0x5d422d,V(-30+s*(2.9+2*i),0,60),V(-30+s*(2.9+2*i),1.2,60),.06,.06,8)}
 box(structure,0xb9ab90,-30,-.03,65,22,.06,10)
 bake(structure,true,32)
 terraces(bays,guests);photographers();const flags=handFlags(sc,bays,c)
 const lane=group(sc,46.9,0,0);lane.rotation.y=-Math.PI/2
 for(let x=-20,k=rand(5);x<20;){for(let n=1+Math.floor(k()*3.4);n>0;n--,x+=.62+.3*k())attend(lane,V(x,0,-.35*k()),(k()-.5)*.7,{stand:true,phase:k()*6.283,size:.93+.13*k(),shade:.92});x+=.5+2.6*k()*k()}
 const seats=seatShell(),tone=new T.Color(),m=new T.Matrix4()
 for(const g of seats){const o=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.55}),chairs.length);chairs.forEach((s,i)=>{o.setMatrixAt(i,m.makeRotationY(s[7]).setPosition(s[0],s[1],s[2]));o.setColorAt(i,tone.setHex(s[6]))});o.castShadow=o.receiveShadow=true;sc.add(o)}
 for(const o of structure.children)if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true
 let distant:ReturnType<typeof lightVenue>['distant']|undefined
 if(photo){const lit=lightVenue(sc,c,photo,low,true);lit.sun.position.copy(sun.sun.clone().normalize().multiplyScalar(50));sc.fog=lit.fog;distant=lit.distant;lit.sun.castShadow=true;Object.assign(lit.sun.shadow.camera,{left:-1,right:1,top:1,bottom:-1,near:.5,far:98});lit.sun.target.position.set(0,0,0);sc.add(new T.Mesh(new T.SphereGeometry(800,48,24),skyDome(photo.plate,sun.sun,photo.rig)))}
 else{const key=new T.DirectionalLight(0xf5f6ff,1.1);key.position.copy(sun.sun);sc.add(key,new T.HemisphereLight(sun.fill,0xd4c7a6,1.3))}
 present({tomek:'rest',hanneke:'rest',philippa:'rest'})
 const people=crowd(sc,roster.splice(0),c,low,night||sun.soft?undefined:sun.sun),picture=broadcast(r,!low,low,true)
 const cam=new T.PerspectiveCamera(42,W/H,.05,900),built=Math.round(performance.now()-t0)
 distant?.render(r,[])
 let last='',s=new Float32Array(200)
 return (eye:number[],state:Record<number,number>={},frames=3,touchdown=Infinity,more:Record<string,number[]>={})=>{
  const t1=performance.now();s=new Float32Array(200);s[1]=20;s[2]=0;s[19]=-1;for(const [k,v] of Object.entries(state))s[+k]=v
  const fence=more.to??more.rail;if(more.t)s[0]=more.t[0]*120;else if(!s[0])s[0]=6000
  if(fence){const q=schooling.g[fence[0]],b=more.to?fence[1]:-3-6*fence[1];s[24]=fence[0]+(more.to?0:1);s[4]=6;s[1]=q.p[0]-q.d[0]*b;s[2]=q.p[1]-q.d[1]*b;s[3]=Math.atan2(q.d[0],q.d[1])}
  if(Number.isFinite(touchdown)){s[24]=schooling.g.length-1;s[19]=-1}
  if(more.rail)s[64+more.rail[0]]=s[0]-120*more.rail[1]
  // What the ride has kept: a fall so many seconds ago, or events as name,seconds,value.
  // The horse goes on alone and gets slower.
  const events:RideEvent[]=[],happened=(type:number,ago:number,value=1,index=-1)=>events.push({type,tick:s[0]-ago*120,index,value,limb:-1,plane:-1,u:0,v:0}),from:[number,number]=[s[1],s[2]]
  if(more.fall){const t=more.fall[0];if(t>0){happened(Happens.RiderFall,t);s[St.Down]=t;s[St.DownSide]=1;s[4]=Math.max(0,5-1.6*t)}const on=t>0?Math.min(8,5*t-.8*t*t):5*t;s[1]+=on*Math.sin(s[3]);s[2]+=on*Math.cos(s[3])}
  if(more.event){const [type,ago,value,index]=more.event;if(ago>=0)happened(type as Happening,ago,value,index)}
  told.of=()=>({events,version:22,at:()=>from});told.scene=()=>more.scene&&{what:more.scene[0]?'prizes':'arrives',age:more.scene[1]+(s[0]/120-50)}
  nearFigures.on=!more.cards
  // How Tomek and Hanneke feel today, by number.
  present(more.mood?{tomek:feels[more.mood[0]],hanneke:feels[more.mood[1]??more.mood[0]],philippa:feels[more.mood[2]??0]}:{tomek:'rest',hanneke:'rest',philippa:'rest'})
  if(more.landed)happened(Happens.Landing,more.landed[0])
  cam.position.set(eye[0],eye[1],eye[2]);cam.fov=eye[6];cam.updateProjectionMatrix();cam.lookAt(eye[3],eye[4],eye[5]);cam.updateMatrixWorld()
  const cut=last!==eye.join();last=eye.join()
  let calls=0,tris=0
  const costs:number[]=[]
  // play=2 lets the clock run on by so many ticks with each frame, to see what the figures cost.
  for(let f=0;f<frames;f++){if(more.play&&f){s[0]+=more.play[0];const q=sc.getObjectByName('Near public')?.userData.cost;if(q)costs.push(q.ms)}people(s,touchdown);flags?.(s);economy(low);picture(sc,cam,{focus:Math.hypot(eye[0]-eye[3],eye[1]-eye[4],eye[2]-eye[5]),aperture:.01,cut:cut&&!f});economy(false)}
  r.info.autoReset=false;r.info.reset();r.info.autoReset=true
  const list=sc.children.filter(o=>o instanceof T.Mesh&&(o.geometry as T.InstancedBufferGeometry).isInstancedBufferGeometry&&!(o instanceof T.InstancedMesh)) as T.Mesh[]
  for(const o of list){const g=o.geometry as T.InstancedBufferGeometry;calls++;tris+=g.instanceCount*(g.index?.count??0)/3}
  return {png:canvas.toDataURL('image/png').split(',')[1],built,ms:Math.round(performance.now()-t1),crowd:{calls,tris},near:sc.getObjectByName('Near public')?.userData.cost,costs:costs.map(v=>+v.toFixed(1)),stars:(sc.getObjectByName('Near public')?.userData.stars as {mesh:{boundingSphere:T.Sphere}}[]|undefined)?.map(b=>b.mesh.boundingSphere.center.toArray().map(v=>+v.toFixed(2))),prams:Array.from((sc.getObjectByName('Prams') as T.InstancedMesh|undefined)?.instanceMatrix?.array??[]).filter((_,i)=>i%16>11&&i%16<15).map(v=>+v.toFixed(1)),meshes:list.map(o=>o.name+' '+(o.geometry as T.InstancedBufferGeometry).instanceCount)}
 }
}
