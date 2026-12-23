// A cross-country landscape: hills, woods, a river, meadows and what people
// have built there. Everything is placed from one seed and one relief.
import {loadNear} from './near-trees'
import * as T from 'three'
import {V,rand,clip} from './mesh'
import type {Course} from '../content/courses'
import {riverOf,trailOf} from '../content/country'
import {biomes,type Biome} from './wild-lands'
import {relief,survey,smooth,hills,noise,step,type Relief} from './wild-relief'
import {groundMaterial,groundTiles,loadWildGround,wildSheets,noiseShader} from './wild-ground'
import {wildWater} from './wild-water'
import {forest,loadTrees,plantRegion} from './forest'
import {undergrowth,loadWilds} from './flora'
import {wildMeadow} from './lawn'
import type {Plant,Species} from './groves'
import {rigFor,loadPlate,plate as skyPlate} from './photo-sky'
import {peaks} from './wild-peaks'
import {tune} from './wild-sound'
import {sight} from './cells'
import {loadHorizon} from './land'
import {loadWalls} from './estate'
import {loadHouses} from './wild-houses'
import {loadAnimals,pastures,wildLife} from './wild-life'
import {wallOf,rockWall,waterfall} from './wild-falls'
import {follow} from './wake'
import {resting} from './flush'
import {kickUp} from './kick-up'
import {dressFences} from './fence-dress'
import {sunbeams} from './sunbeams'
import type {Impression} from './footing'
import {settle,onRow,type Field} from './wild-homes'

const deg=Math.PI/180
export const landSun=(id:string)=>{const [e,a]=biomes[id].sun;return V(44*Math.cos(e*deg)*Math.sin(a*deg),44*Math.sin(e*deg),-44*Math.cos(e*deg)*Math.cos(a*deg))}
const ready=new Set<string>(),under=new Map<string,Promise<void>>()
export const landReady=(id:string)=>ready.has(id)
export function loadLandscape(id:string){
 if(ready.has(id))return Promise.resolve()
 let going=under.get(id)
 if(!going){
  const b=biomes[id],names=[...new Set(Object.values(b.woods).flat())]
  under.set(id,going=Promise.all([loadWildGround(),loadTrees(names),loadNear(names),loadWilds(),loadPlate(b.plate),b.horizon?loadHorizon(b.horizon):undefined,loadWalls(),loadHouses(),loadAnimals(),tune(id)]).then(()=>{plantRegion('wild-'+id,b.woods);ready.add(id)}).finally(()=>{under.delete(id)}))
 }
 return going
}

type Spot={x:number,v:number,r:number}
function woods(r:Relief,keep:readonly Spot[],gardens:readonly {kind:Species,x:number,v:number,h:number}[],low:boolean){
 const {b,c}=r,{f,r:river,l}=riverOf(c)!,q=rand(l.seed*977),plan:Plant[]=[],d0=b.dense,[m0,m1]=d0.mix
 const free=(x:number,v:number,w:number)=>keep.every(k=>Math.hypot(k.x-x,k.v-v)>k.r+w)
 const wet=(x:number,v:number,room:number)=>{if(l.strand)return v>l.strand-14;const [s,t]=f.local(x,v);return Math.abs(t-river.centre(s))<river.wide(s)+room}
 const add=(kind:Species,x:number,v:number,h:number,sink=.12)=>plan.push({kind,x,y:r.height(x,v)-sink-h*.004,z:-v,h,w:h*(kind==='cypress'?.2:kind==='scrub'?.62:kind==='palm'?.32:.40)*(.88+.3*q()),yaw:q()*6.283,tint:.75+.5*q()})
 const x1=r.box.x+r.box.z,z1=r.box.y+r.box.w
 for(const [gap,from,to] of [[d0.size>12?7.6:5.6,0,120],[11,120,270],[low?22:15,270,1e4]] as const){
  for(let z=r.box.y+4;z<z1-4;z+=gap)for(let x=r.box.x+4;x<x1-4;x+=gap){
   const px=x+gap*q(),pv=-(z+gap*q()),pick=q(),turn=q(),d=r.near(px,pv);if(d<from||d>=to||d<d0.clear||wet(px,pv,4.5))continue
   const i=Math.round((px-r.box.x)/step),j=Math.round((-pv-r.box.y)/step),n=j*r.nx+i,inner=r.inside[n]
   // Woods gather in patches with open ground between.
   const patch=clip((hills(px*.0105+l.seed*3,pv*.0105)-.30)/.40),far=smooth(30,150,d),share=inner?d0.near+(d0.inside-d0.near)*smooth(18,60,d):d0.near+(d0.hills-d0.near)*far
   const p=smooth(1-share-.16,1-share+.16,patch);if(pick>p*(d>270?.94:.80)||!free(px,pv,4))continue
   const slope=Math.hypot(r.h[n+1]-r.h[n-1],r.h[n+r.nx]-r.h[n-r.nx])/(2*step);if(slope>.95)continue
   const kind:Species=turn<m0?'olive':turn<m0+m1?'pine':'cypress',edge=.72+.28*smooth(.2,.9,p)
   add(kind,px,pv,d0.size*(.68+.62*q())*edge*(d>270?1.12:1)*(kind==='cypress'&&c.land==='jungle'?.36:kind==='pine'&&c.land==='jungle'?.62:1))
  }
 }
 // Shrubs and broad leaves close to the track, thinner behind.
 const g=c.land==='jungle'?3.1:4.4
 for(let z=r.box.y+4;z<z1-4;z+=g)for(let x=r.box.x+4;x<x1-4;x+=g){
  const px=x+g*q(),pv=-(z+g*q()),pick=q(),d=r.near(px,pv);if(d<6.6||d>(c.land==='shore'?120:62)||wet(px,pv,1.2)||!free(px,pv,1.5))continue
  const patch=clip((noise(px*.06+9,pv*.06)*.6+noise(px*.2,pv*.2)*.4-.25)/.5);if(pick>d0.shrubs*(.35+1.5*patch)*(1-.5*smooth(22,60,d)))continue
  add('scrub',px,pv,(c.land==='jungle'?1.7:.9)+(c.land==='jungle'?2.6:1.3)*q()*q(),.05)
 }
 // Rows of trees along stretches of the track and the banks of the river.
 if(b.rows){
  const {kind,gap,off,share,size}=b.rows,R=c.route;let run=0,k=0
  for(let i=1;i<R.length-3;i++){
   run+=Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]);if(run<gap)continue
   run=0;k++;if(noise(i*.0021*3+l.seed,4.2)<1-share-.08)continue
   const dx=R[i+2][0]-R[i-1][0],dv=R[i+2][1]-R[i-1][1],n=Math.hypot(dx,dv)
   for(const side of [-1,1]){const o=side*(off+.8*q()),x=R[i][0]+dv/n*o,v=R[i][1]-dx/n*o;if(r.near(x,v)<off-1.2||wet(x,v,3)||!free(x,v,2)||c.g.some(g=>g.k&&Math.hypot(g.p[0]-x,g.p[1]-v)<9))continue
    for(let j=plan.length-1;j>=0;j--)if(Math.hypot(plan[j].x-x,plan[j].z+v)<(plan[j].kind==='scrub'?1.5:gap*.55))plan.splice(j,1)
    add(kind,x,v,size*(.88+.26*q()))}
  }
  if(!l.strand&&(c.land==='blossom'||c.land==='autumn'))for(let s=-430;s<430;s+=10.5)for(const side of [-1,1]){
   if(q()<.3)continue
   const [x,v]=f.at(s+3*q(),river.centre(s)+side*(river.wide(s)+6.5+2*q()));if(r.near(x,v)<14||!free(x,v,3))continue
   add(kind,x,v,size*(.8+.3*q()))
  }
 }
 // Trees along the crest of a waterfall, growth on its ledges and at its foot.
 const wall=wallOf(r);if(wall)for(let i=0;i<(low?90:210);i++){
  const t=(q()-.5)*150,e=Math.abs(t),k=i%5,[x,v]=wall.at(t,k===0?-9-9*q():k===1?6+6*q():0);if(e<wall.W+(k<2?3:1.5))continue
  if(k===0)add(q()<b.dense.mix[1]*.8?'pine':q()<.5?'olive':'scrub',x,v,(c.land==='jungle'?11:9)*(.6+.7*q()));else if(k===1)add('scrub',x,v,1.1+1.9*q(),.1)
  else{const h=.12+.8*q(),p=wall.point(t,h);if(p)plan.push({kind:'scrub',x:p[0],y:p[1]-.35,z:p[2],h:.8+1.5*q()*(c.land==='jungle'?1.5:1),w:1.1+1.6*q(),yaw:q()*6.283,tint:.75+.5*q()})}
 }
 if(wall)for(let i=0;i<(low?70:230);i++){
  const t=(q()-.5)*215,e=Math.abs(t),top=q()<.66,[x,v]=wall.at(t,top?-8-62*q()*q():9+17*q());if(e<wall.W+(top?4:9)||wet(x,v,5)||r.near(x,v)<13||!free(x,v,4))continue
  add(q()<b.dense.mix[0]?'olive':'pine',x,v,b.dense.size*(c.land==='jungle'?.62:.72)*(.55+.75*q()))
 }
 for(const g of gardens)if(!wet(g.x,g.v,2))add(g.kind,g.x,g.v,g.h)
 return plan
}

// Plants around the rider in three levels of detail.
function ground(sc:T.Scene,r:Relief,wood:(x:number,v:number)=>number,fields:readonly Field[],low:boolean){
 const {b,c}=r,kinds:string[]=[...new Set(b.herbs.map(h=>h[0])),...(fields.length?['lavender']:[])],rows=kinds.length-1,width=9,range=low?3:5,grid=2*range+1,amount=low?52:c.land==='shore'?78:116,capacity=grid*grid*amount
 const live=undergrowth(sc,kinds,capacity);if(!live)return
 const roots=new Float32Array(16*capacity),tints=new Float32Array(3*capacity),kind=new Uint8Array(capacity),cells=Array.from({length:grid*grid},()=>({x:Infinity,v:Infinity})),wrap=(n:number)=>(n%grid+grid)%grid
 const matrix=new T.Matrix4(),size=new T.Vector3(),lean=new T.Matrix4(),seen=new T.Vector3(Infinity,0,0);let hx=0,hv=0,oa=Infinity,ob=Infinity,stale=true
 const {r:river,f,l}=riverOf(c)!,reeds=kinds.indexOf('tall')
 function fill(a:number,e:number){
  const index=wrap(a)*grid+wrap(e),cell=cells[index];if(cell.x===a&&cell.v===e)return
  cell.x=a;cell.v=e
  const q=rand(Math.imul(a,12255671)^Math.imul(e,349125177)^l.seed*7717);let x=0,v=0,main=0
  for(let i=0;i<amount;i++){
   if(i%5===0){
    // One kind leads in every drift, others mix in.
    x=(a+q())*width;v=(e+q())*width
    const shade=wood(x,v),w=b.herbs.map(([,share,,at],k)=>share*Math.max(.04,1-1.5*Math.abs(at-shade))*(.12+2.2*smooth(.36,.74,noise(x*.075+k*31.7,v*.075+k*7.1))));let p=q()*w.reduce((m,n)=>m+n,0);main=0
    while(main<w.length-1&&(p-=w[main])>0)main++
   }
   const t=index*amount+i;let u=x+3*(q()-.5),o=v+3*(q()-.5);const row=fields.length?onRow(fields,u,o):undefined;if(row)[u,o]=row
   const y=r.height(u,o),d=r.near(u,o);let k=q()<.82?main:Math.floor(q()*b.herbs.length)
   const wild=.6+.4*noise(u*.11+3,o*.11),open=c.land==='shore'?smooth(4.5,9,d):smooth(2.15,3.6,d+.7*(noise(u*.9,o*.9)-.5));let s=b.herbs[k][2]*(.62+.66*q())*wild*Math.min(1,.35+open*.75)*Number(open>.08)
   if(!l.strand){const [m,n]=f.local(u,o),far=Math.abs(n-river.centre(m))-river.wide(m);if(y<r.level[Math.round((-o-r.z0)/step)*r.nx+Math.round((u-r.x0)/step)]+.05)s=0;else if(far<3.2&&reeds>=0&&q()<.6&&d>7){k=reeds;s=1.35+.5*q()}}
   else{const sea=o-l.strand;if(sea>-15||y<.35)s=0;if(noise(u*.05,o*.05+5)<.46)s*=Number(q()<.1)}
   for(const g of c.g)if(g.k&&Math.abs(u-g.p[0])<4&&Math.abs(o-g.p[1])<4)s=0
   if(row)s=open>.5?.82+.35*q():0
   const sx=(r.height(u+.4,o)-y)/.4,sz=(r.height(u,o-.4)-y)/.4,flat=b.herbs[k][0]==='leaves'||b.herbs[k][0]==='petals'
   matrix.makeRotationY(q()*6.283).scale(size.set(1,flat?1:.82+.42*q(),1).multiplyScalar(Math.max(.01,s)))
   lean.set(1,0,0,0,sx,1,sz,0,0,0,1,0,0,0,0,1);matrix.premultiply(lean).setPosition(u,y-(s<.05?.4:.006),-o);matrix.toArray(roots,16*t)
   kind[t]=row?rows:s>1.3&&k===reeds&&!l.strand?k:kinds.indexOf(b.herbs[k][0]);const z=.80+.36*q(),w1=.94+.12*q();tints.set([z*w1,z,z/w1],3*t)
  }
 }
 return {update(s:Float32Array){
   const a=Math.floor(s[1]/width),e=Math.floor(s[2]/width);hx=s[1];hv=s[2];live.step(s[0])
   if(a!==oa||e!==ob){oa=a;ob=e;stale=true;for(let i=a-range;i<=a+range;i++)for(let j=e-range;j<=e+range;j++)fill(i,j)}
  },
  select(camera:T.PerspectiveCamera){
   const at=camera.position;if(!stale&&(at.x-seen.x)**2+(at.y-seen.y)**2+(at.z-seen.z)**2<.0625)return
   seen.copy(at);stale=false
   const lens=1/Math.max(.35,camera.projectionMatrix.elements[5]/2.36),near=(low?0:6/lens)**2,mid=(low?8:16/lens)**2,far=(range*width-1.5)**2,start=(range*width-13)**2,count=live.levels.map(()=>[0,0,0])
   for(let i=0;i<capacity;i++){
    const o=16*i,x=roots[o+12],y=roots[o+13],z=roots[o+14],r2=(x-hx)**2+(z+hv)**2;if(r2>=far||Math.abs(roots[o+5])<.04)continue
    const d2=(x-at.x)**2+(y-at.y)**2+(z-at.z)**2,level=d2<near?0:d2<mid?1:2,g=clip((far-r2)/(far-start)),k=g*g*(3-2*g);if(k<.03)continue
    const {m,season}=live.levels[kind[i]][level],n=count[kind[i]][level]++,data=m.instanceMatrix.array
    for(let j=0;j<12;j++)data[16*n+j]=roots[o+j]*k
    for(let j=12;j<16;j++)data[16*n+j]=roots[o+j]
    for(let j=0;j<3;j++)season.array[3*n+j]=tints[3*i+j]
   }
   live.levels.forEach((row,k)=>row.forEach(({m,season},j)=>{m.count=count[k][j];m.visible=m.count>0;m.instanceMatrix.clearUpdateRanges();season.clearUpdateRanges();if(m.count){m.instanceMatrix.addUpdateRange(0,16*m.count);season.addUpdateRange(0,3*m.count)}m.instanceMatrix.needsUpdate=season.needsUpdate=true}))
  }}
}

// Boulders by the water and in the hills, with moss on their backs.
function boulders(root:T.Object3D,r:Relief,keep:readonly Spot[],low:boolean){
 const sheets=wildSheets()!,{b,c}=r,{f,r:river,l}=riverOf(c)!,q=rand(l.seed*4421),lists:T.Matrix4[][]=[[],[],[],[]]
 const put=(x:number,v:number,s:number,sink:number)=>{lists[Math.floor(q()*4)].push(new T.Matrix4().compose(V(x,r.height(x,v)-sink*s,-v),new T.Quaternion().setFromEuler(new T.Euler((q()-.5)*.5,q()*6.283,(q()-.5)*.5)),V(s*(1+.6*q()),s*(.55+.35*q()),s*(.8+.5*q()))))}
 if(!l.strand)for(let s=-560;s<560;s+=2.6/b.stones){
  const side=q()<.5?-1:1,bed=q()<.34*b.water.rush+.06,w=river.wide(s),[x,v]=f.at(s,river.centre(s)+side*(bed?w*(.2+.75*q()):w+(-1.5+6*q()*q())));if(r.near(x,v)<8)continue
  put(x,v,(bed?.5+1.0*q():.28+1.15*q()*q()),bed?.05:.22)
 }
 const wall=wallOf(r);if(wall)for(let i=0;i<150;i++){const t=(q()-.5)*110,e=Math.abs(t),[x,v]=wall.at(t,3+(e<wall.W?2+5*q():7*q()*q()));if(e<wall.W&&q()<.6)continue;put(x,v,.5+1.9*q()*q(),.3)}
 const N=Math.round(900*b.stones*(b.hills.crag+.12));for(let i=0;i<N;i++){const k=c.route[Math.floor(q()*c.route.length)],a=q()*6.283,d=9+130*q()*q(),x=k[0]+Math.cos(a)*d,v=k[1]+Math.sin(a)*d;if(r.near(x,v)<8.5||l.strand||keep.some(o=>Math.hypot(o.x-x,o.v-v)<o.r))continue;put(x,v,.25+1.35*q()**3,.25)}
 const mat=new T.MeshStandardMaterial({roughness:.9})
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{sheet:{value:sheets[0]},slopes:{value:sheets[1]}})
  s.vertexShader='varying vec3 at3,up3;varying float own;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 w=vec4(transformed,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;n=mat3(instanceMatrix)*n;own=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.71);\n#endif\nat3=(modelMatrix*w).xyz;up3=mat3(modelMatrix)*n;}')
  s.fragmentShader=`varying vec3 at3,up3;varying float own;uniform highp sampler2DArray sheet,slopes;${noiseShader}
  vec2 bump_;float crev;
`+s.fragmentShader.replace('#include <map_fragment>',`{
   vec3 N=normalize(up3),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;float k=.55,L=${b.rock===7?'10.':b.rock.toFixed(1)};
   vec4 a=texture(sheet,vec3(at3.zy*k,L))*w.x+texture(sheet,vec3(at3.xz*k,L))*w.y+texture(sheet,vec3(at3.xy*k,L))*w.z;vec3 n=texture(slopes,vec3(at3.zy*k,L)).xyz*w.x+texture(slopes,vec3(at3.xz*k,L)).xyz*w.y+texture(slopes,vec3(at3.xy*k,L)).xyz*w.z;
   float m=smoothstep(.45,.85,N.y+.5*(noise(at3.xz*2.3)-.5)+.25*(noise(at3.xz*9.)-.5));vec3 moss=texture(sheet,vec3(at3.xz*.8,9.)).rgb*vec3(.34,.46,.20);
   ${b.rock===10?'a.rgb*=vec3(.30,.285,.26)/vec3(.524,.364,.246);':''}diffuseColor.rgb=mix(a.rgb*(.75+.5*own),moss,m*${c.land==='lavender'?'.12':'.62'});bump_=n.xy*2.-1.;crev=n.z;}`)
   .replace('#include <normal_fragment_maps>','{vec3 t_=normalize(cross(up3,vec3(.3,1.,.2))),b_=cross(normalize(up3),t_);normal=normalize(normal+mat3(viewMatrix)*(t_*bump_.x+b_*bump_.y)*.8);}')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.55;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=crev;reflectedLight.indirectSpecular*=crev*.5;')
 }
 mat.customProgramCacheKey=()=>'wild-stone'+b.rock+(c.land==='lavender')
 lists.forEach((m,i)=>{
  if(!m.length)return
  const g=new T.IcosahedronGeometry(1,low?3:5),p=g.getAttribute('position')
  for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),o=i*13.7;let k=.72+.62*hills(x*1.1+o,y*1.1+z*.8+o)+.20*Math.abs(noise(x*2.7+z+o,y*2.7-z)-.5)
   // Flat faces where the frost split it.
   for(const [a,e,h,d] of [[.8,.3,.5,.74],[-.6,.5,.6,.78],[.1,-.3,-.95,.8],[-.5,.75,-.4,.72]]){const u=(x*a+y*e+z*h)*k;if(u>d)k*=1-(u-d)/u*.8}
   p.setXYZ(j,x*k,y*k,z*k)}
  g.deleteAttribute('uv');g.computeVertexNormals()
  const o=new T.InstancedMesh(g,mat,m.length);m.forEach((k,j)=>o.setMatrixAt(j,k));o.name='Boulders '+i;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;root.add(o)
 })
}

// Leaves, petals, seeds or fine rain in the air around the lens.
function adrift(root:T.Object3D,b:Biome,sun:T.Vector3,key:T.Vector3,fill:number,clock:T.IUniform,low:boolean){
 if(!b.drift)return
 const mode=['leaves','petals','pollen','mist','spray'].indexOf(b.drift),n=Math.round([240,620,420,380,240][mode]*(low?.4:1)),g=new T.InstancedBufferGeometry(),q=rand(515),a=new Float32Array(4*n)
 for(let i=0;i<4*n;i++)a[i]=q()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);g.setAttribute('seed',new T.InstancedBufferAttribute(a,4));g.instanceCount=n
 const ink=[[V(.44,.055,.022),V(.52,.27,.03)],[V(.86,.62,.68),V(.90,.78,.80)],[V(.9,.82,.55),V(.95,.92,.8)],[V(.8,.85,.85),V(.7,.8,.6)],[V(.85,.88,.9),V(.85,.88,.9)]][mode]
 const m=new T.ShaderMaterial({name:'Adrift',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock,sun:{value:sun},key:{value:key},fill:{value:fill},one:{value:ink[0]},two:{value:ink[1]}},
  vertexShader:`attribute vec4 seed;uniform float clock;varying vec2 p_;varying float tone,face,near_;uniform vec3 sun;
   void main(){vec3 box=vec3(${mode<2?'34.,13.,34.':'26.,8.,26.'});float t=clock*(.7+.6*seed.w);
    vec3 at=seed.xyz*box+vec3(${mode<2?'.9':'.25'}*t+.7*sin(t*.9+seed.w*40.),${mode<2?'-.62':mode===3?'-.05':'.06'}*t+.25*sin(t*1.7+seed.x*30.),.45*t+.6*cos(t*.7+seed.y*37.));
    vec3 c=cameraPosition;at=mod(at-c+box*.5,box)-box*.5+c;vec4 v=viewMatrix*vec4(at,1.);
    float s=${['.030','.014','.0065','.0055','.006'][mode]}*(.7+.6*seed.w);float a=t*${mode<2?'2.6':'.3'}+seed.x*6.28,e=t*${mode<2?'1.9':'.2'}+seed.y*6.28;vec2 o=position.xy*vec2(1.,${mode===0?'.8':mode===1?'.7':'1.'});
    ${mode<2?'vec3 u=vec3(cos(a),sin(a)*cos(e),sin(a)*sin(e)),w=vec3(-sin(a),cos(a)*cos(e),cos(a)*sin(e));v.xyz+=(u*o.x+w*o.y)*s;face=abs(dot(normalize(cross(u,w)),(viewMatrix*vec4(sun,0.)).xyz));':'v.xy+=o*s;face=pow(max(0.,dot(normalize(at-c),sun)),3.);'}
    p_=position.xy;tone=seed.z;near_=smoothstep(.5,1.6,-v.z)*smoothstep(${mode<2?'17.,11.':'13.,8.'},-v.z);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec2 p_;varying float tone,face,near_;uniform vec3 key,one,two;uniform float fill;
   void main(){float r=length(p_*vec2(1.,${mode===0?'1.+.4*abs(p_.x)':'1.'}));if(r>1.)discard;vec3 c=mix(one,two,tone)*.3183*(key*${mode<2?'(.25+.9*face)':'(.10+3.2*face)'}+fill);gl_FragColor=vec4(c,${mode<2?'smoothstep(1.,.8,r)':'smoothstep(1.,.1,r)*'+['0','0','.75','.5','.45'][mode]}*near_);
   #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Adrift';o.frustumCulled=false;o.renderOrder=8;root.add(o)
}
// Low mist over the water and in the hollows.
function mist(root:T.Object3D,r:Relief,sc:T.Scene,sun:T.Vector3,key:T.Vector3,clock:T.IUniform,low:boolean){
 const {b,c}=r,{f,r:river,l}=riverOf(c)!;if(b.mist<.05)return
 const q=rand(616),at:number[]=[],put=(x:number,v:number,w:number,h:number,y:number,k:number)=>at.push(x,y,-v,w,h,q(),k,0)
 const n=Math.round(b.mist*(low?46:110));for(let i=0;i<n;i++){const s=-420+840*q(),[x,v]=l.strand?[l.a[0]-100+900*q(),l.strand-60-90*q()]:f.at(s,river.centre(s)+(q()-.5)*(2*river.wide(s)+40));put(x,v,26+30*q(),4+5*q(),(l.strand?r.height(x,v):river.level(s))-.8,.16+.16*q())}
 if(c.land==='jungle')for(let i=0;i<70;i++){const k=c.route[Math.floor(q()*c.route.length)],a=q()*6.28,d=45+190*q(),x=k[0]+d*Math.cos(a),v=k[1]+d*Math.sin(a);put(x,v,60+50*q(),14+14*q(),r.height(x,v)+3,.12+.10*q())}
 const wall=wallOf(r);if(wall)for(let i=0;i<34;i++){const [x,v]=wall.at((q()-.5)*wall.W*2.1,2.5+5*q());put(x,v,5+7*q(),3+7*q()*q(),wall.low-.7,.55)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));g.setIndex([0,1,2,1,3,2])
 const data=new T.InstancedInterleavedBuffer(new Float32Array(at),8);g.setAttribute('spot',new T.InterleavedBufferAttribute(data,4,0));g.setAttribute('kind',new T.InterleavedBufferAttribute(data,4,4));g.instanceCount=at.length/8
 const fog=sc.fog as T.FogExp2,m=new T.ShaderMaterial({name:'Mist',transparent:true,depthWrite:false,uniforms:{clock,sun:{value:sun},key:{value:key},air:{value:fog.color}},
  vertexShader:`attribute vec4 spot,kind;varying vec2 p_;varying float own,dens,glow;uniform vec3 sun;void main(){vec3 e=cameraPosition-spot.xyz;float d=length(e.xz);vec3 side=normalize(vec3(e.z,0.,-e.x));vec3 w=spot.xyz+side*position.x*spot.w+vec3(0.,position.y*kind.x,0.);p_=vec2(position.x+.5,position.y);own=kind.y;dens=kind.z*smoothstep(9.,34.,d)*smoothstep(620.,300.,d);glow=pow(max(0.,dot(normalize(w-cameraPosition),sun)),4.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec2 p_;varying float own,dens,glow;uniform float clock;uniform vec3 key,air;${noiseShader}
   void main(){vec2 q=p_*vec2(3.2,1.3)+own*47.+vec2(clock*.03,0.);float n=noise(q)*.55+noise(q*2.3+9.)*.3+noise(q*5.1)*.15,a=smoothstep(.0,.3,p_.x)*smoothstep(1.,.7,p_.x)*smoothstep(.0,.35,p_.y)*smoothstep(1.,.35,p_.y)*smoothstep(.28,.72,n)*dens;gl_FragColor=vec4(air*1.05+key*glow*.16,a);
   #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Mist';o.frustumCulled=false;o.renderOrder=6;root.add(o)
}
export function wildLand(sc:T.Scene,c:Course,low:boolean){
 const r=relief(c)!,{b}=r,root=new T.Group(),sun=landSun(c.land!).normalize(),rig=rigFor(c),key=V(...rig.tint).multiplyScalar(rig.sun),clock={value:0},focus={value:V()};root.name='Countryside';sc.add(root)
 // People first, then the woods around them.
 const homes=settle(root,r,sun,low),meadows=pastures(r,homes.keep),plan=woods(r,homes.keep,homes.trees,low),{map,wood}=survey(r,[...plan.map(p=>({x:p.x,z:p.z,w:p.w,h:p.h})),...homes.solid],sun)
 const tiles=groundTiles(root,r,groundMaterial(r,sun,focus,clock,low),low);tiles(c.spawn[0],-c.spawn[1])
 dressFences(root,r,low);boulders(root,r,homes.keep,low);rockWall(root,r,low);const photo=b.falls?.peaks?skyPlate(c,sun):undefined,range=photo&&peaks(root,r,photo,rig,sun,low);root.userData.homes=homes.homes;root.userData.herds=meadows
 const wave=forest(root as unknown as T.Scene,plan,'wild-'+c.land,false,{name:'Trees'}),plants=ground(sc,r,wood,homes.fields,low)
 const cells=new T.Vector2(r.nx,r.nz),blades=b.blade.cover>0?(sunny:T.Vector3)=>wildMeadow(sc,map,r.ground,r.box,cells,b.blade,[],low,sunny):undefined
 let tick=0
 const life=wildLife(root,r,meadows,key,rig.sky,clock,low),flushed=resting(root,r,clock,low,[...homes.keep,...meadows.map(m=>({x:m.x,v:m.v,r:15}))]);life.roam(V(c.spawn[0],2,-c.spawn[1]))
 const litter=({autumn:'leaves',blossom:'petals',jungle:'litter',heather:'litter'} as const)[c.land as 'autumn'],kick=litter&&kickUp(root,litter,(x,v)=>r.height(x,v),sun,key,rig.sky,clock,low)
 const see=sight(root)
 return {root,blades,wild:plants&&{select:(camera:T.PerspectiveCamera)=>{see(camera.position);plants.select(camera);tiles(camera.position.x,camera.position.z);life.roam(camera.position)}},
  // Water and air want the fog and sky, which are set up after the ground.
  finish(){wildWater(sc,root,r,sun,key,rig.sky,clock,low,range);waterfall(root,r,key,rig.sky,clock);mist(root,r,sc,sun,key,clock,low);sunbeams(root,r,plan,sun,key,clock,({jungle:1.5,autumn:1.15,blossom:.55,heather:.7,alps:.5,bluegrass:.6} as Record<string,number>)[c.land!]??0,low);adrift(root,b,sun,key,rig.sky,clock,low)},
  // Leaves fly from the hooves.
  tread:(m:Impression)=>kick?.strike(m),settle:()=>kick?.clear(),
  step(s:Float32Array){tick=s[0];clock.value=tick/120;focus.value.set(s[1],s[33],-s[2]);follow(s);life.meet(s);flushed(s);wave(tick);plants?.update(s);homes.step?.(tick/120)}}
}
void trailOf
