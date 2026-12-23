// What people have built in each landscape: farms and villages, bridges,
// walls, fences and boats. All of it stands clear of the track.
import * as T from 'three'
import {V,rand} from './mesh'
import {riverOf} from '../content/country'
import {buildings,type Building} from './estate'
import {regions} from './estate-styles'
import {skins} from './country-fence'
import {noise,type Relief} from './wild-relief'
import {noiseShader} from './wild-ground'

type Spot={x:number,v:number,r:number}
export type Field={x:number,v:number,c:number,s:number,w:number,l:number}
export const rowGap=1.85
// The nearest row of a lavender field, or nothing outside one.
export function onRow(fields:readonly Field[],x:number,v:number):[number,number]|undefined{
 for(const f of fields){const a=(x-f.x)*f.c+(v-f.v)*f.s,b=-(x-f.x)*f.s+(v-f.v)*f.c;if(Math.abs(a)<f.l&&Math.abs(b)<f.w){const q=Math.round(b/rowGap)*rowGap;return [f.x+a*f.c-q*f.s,f.v+a*f.s+q*f.c]}}
}
const plan=(x:number,z:number,w:number,d:number,a:number)=>{const c=Math.cos(a),s=Math.sin(a);return [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].flatMap(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export function settle(root:T.Object3D,r:Relief,sun:T.Vector3,low:boolean){
 const {b,c}=r,{f,r:river,l}=riverOf(c)!,q=rand(l.seed*6151),keep:Spot[]=[{x:c.spawn[0]-7*c.g[0].d[0],v:c.spawn[1]-7*c.g[0].d[1],r:15}],solid:{x:number,z:number,w:number,h:number}[]=[],list:Building[]=[]
 const house=(x:number,v:number,w:number,d:number,h:number,a:number,o:Partial<Building>={})=>{
  if(r.near(x,v)<Math.hypot(w,d)/2+11)return
  const y=Math.min(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>r.height(x+i*w*.4,v+j*d*.4)));list.push({k:0,h,b:0,y:y-.25,r:1,c:'',rc:'',m:'',n:'',p:plan(x,-v,w,d,a),...o});keep.push({x,v,r:Math.hypot(w,d)*.62+2});solid.push({x,z:-v,w:Math.max(w,d)*.55,h:h*.8})
 }
 // A place for a village: open ground the track looks across.
 const seek=(near:number,far:number,from:number,to:number,flat=.10)=>{let best:[number,number]|undefined,score=1e9;for(let i=0;i<900;i++){const s=from+(to-from)*q(),t=(q()<.5?-1:1)*(near+(far-near)*q()),[x,v]=f.at(s,t),d=r.near(x,v);if(d<26||keep.some(k=>Math.hypot(k.x-x,k.v-v)<k.r+22))continue
  const e=Math.abs(t-river.centre(s))-river.wide(s);if(!l.strand&&e<9)continue
  const slope=Math.hypot(r.height(x+7,v)-r.height(x-7,v),r.height(x,v+7)-r.height(x,v-7))/14,k=slope/flat+Math.abs(d-44)/60+q()*.3;if(k<score){score=k;best=[x,v]}}return best}
 const cluster=(n:number,spread:number,at:[number,number]|undefined,each:(x:number,v:number,i:number,a:number)=>void)=>{if(!at)return;const a=q()*6.28;for(let i=0;i<n;i++){const t=i*2.4+a,d=i?spread*Math.sqrt(i/n)*(.8+.4*q()):0;each(at[0]+d*Math.cos(t),at[1]+d*Math.sin(t),i,a+(i%3)*.5+Math.PI/2*(i%2))}}
 const h=f.half,fields:Field[]=[]
 if(c.land==='lavender'){
  // Long fields beside the track, their rows running with it.
  const R=c.route;for(let i=120;i<R.length-160;i+=150+Math.floor(q()*60)){
   const p=R[i],e=R[i+30],n=Math.hypot(e[0]-p[0],e[1]-p[1]),cs=(e[0]-p[0])/n,sn=(e[1]-p[1])/n,side=q()<.5?-1:1
   for(const o of [side,-side]){const w=13+9*q(),l=26+16*q(),x=p[0]-sn*o*(w+12.5),v=p[1]+cs*o*(w+12.5)
    if(fields.some(k=>Math.hypot(k.x-x,k.v-v)<k.l+l*.8)||[-1,0,1].some(a=>[-1,0,1].some(b=>{const u=x+a*l*cs-b*w*sn,t=v+a*l*sn+b*w*cs,[m,z]=f.local(u,t);return r.near(u,t)<9||Math.abs(z-river.centre(m))<river.wide(m)+6})))continue
    fields.push({x,v,c:cs,s:sn,w,l});for(let a=-l;a<=l;a+=9)keep.push({x:x+a*cs,v:v+a*sn,r:w+2});break}
  }
  lavender(root,r,fields)
 }
 if(b.village==='chalets'){
  for(const at of [seek(40,120,-h*.7,h*.7),seek(120,330,-300,300),seek(120,330,-300,300),seek(330,430,-300,300,.3)])cluster(4,38,at,(x,v,_,a)=>house(x,v,10+3*q(),8.5+2*q(),8.4+1.6*q(),a))
  const at=seek(60,190,-h,h);if(at){house(at[0],at[1],8.5,15,11,.4,{k:9,c:'#ece7d9'});house(at[0]+7*Math.cos(1.97),at[1]-7*Math.sin(1.97)-1,5,5,25,.4,{k:9,r:2,c:'#ece7d9'})}
 }
 if(b.village==='hamlet'){
  const at=seek(75,150,-h*.6,h*.6);cluster(11,64,at,(x,v,_,a)=>house(x,v,11+4*q(),7+1.5*q(),7.6+1.2*q(),a,{k:0}))
  if(at){house(at[0]+30,at[1]+34,9,22,12,.2,{k:9,c:'#b9ab8c'});house(at[0]+30-14.5*Math.sin(.2),at[1]+34-14.5*Math.cos(.2)*-1,7,7,31,.2,{k:9,r:2,c:'#b9ab8c'})}
  cluster(3,34,seek(120,330,-280,280),(x,v,i,a)=>house(x,v,i?22:12,i?10:7.5,i?9:7.6,a,{k:i?5:0}))
 }
 if(b.village==='minka'){
  for(const at of [seek(50,110,-h*.7,h*.7),seek(110,300,-280,280),seek(110,300,-280,280)])cluster(5,36,at,(x,v,_,a)=>house(x,v,12+4*q(),8+2*q(),7+1.4*q(),a))
 }
 if(b.village==='mas'){
  for(const at of [seek(45,120,-h*.7,h*.7),seek(110,320,-300,300)])cluster(5,20,at,(x,v,i,a)=>house(x,v,i?9+4*q():17,i?7:9,i?5.6+1.5*q():8,a-(i%2?0:0)))
  const at=seek(330,430,-200,200,.4);cluster(26,58,at,(x,v,_,a)=>house(x,v,8+4*q(),7+2*q(),8+4*q(),a));if(at)house(at[0],at[1]+4,7,7,27,.3,{k:9,r:2,c:'#c9b48f'})
 }
 if(b.village==='croft')for(const at of [seek(100,190,-h*.9,h*.9),seek(110,300,-280,280)])cluster(2,17,at,(x,v,i,a)=>house(x,v,i?9:14,6.2,i?5:6.2,a,{c:'#eceae2',rc:'#4d5156'}))
 if(b.village==='farm'){
  for(const at of [seek(45,120,-h*.7,h*.7),seek(110,300,-280,280)])cluster(4,42,at,(x,v,i,a)=>house(x,v,i===1?34:i===0?16:14,i===1?14:10,i===1?12:i===0?10:7,a,i===1?{k:5,c:'#2b2a28',rc:'#5d6263'}:i===0?{c:'#ece9e0',rc:'#4e5257'}:{k:5,c:'#f0eee7',rc:'#6b2e24'}))
 }
 if(b.village==='shore'){
  // A row of striped huts at the foot of the dunes and a lighthouse on the point.
  const hut=[['#2f6f9f'],['#f2efe6'],['#c8553d'],['#f2efe6'],['#3d7f5f'],['#e0b040']]
  for(let i=0;i<16;i++){const x=l.a[0]+150+i*4.1+(i>7?26:0),v=l.strand!-31-(i%3)*.4;if(r.near(x,v)>13)house(x,v,2.9,3.4,3.5,.03,{k:7,c:hut[i%6][0],rc:'#d8d4c8'})}
  const at=seek(60,190,-200,300);cluster(6,46,at,(x,v,_,a)=>house(x,v,10+4*q(),8+2*q(),5.2+2.8*q(),a))
 }
 buildings(root,list,regions[b.style??'weald'] as never,sun,1,false,'Farms and villages')
 const skin=skins(),set=(g:T.BufferGeometry,m:T.Material,at:T.Matrix4[],name:string)=>{if(!at.length)return;const o=new T.InstancedMesh(g,m,at.length);at.forEach((k,i)=>o.setMatrixAt(i,k));o.name=name;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;root.add(o);return o}
 const tinted=(g:T.BufferGeometry,l=1)=>{const n=g.getAttribute('position').count;g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(3*n).fill(l),3));return g}
 const between=(a:T.Vector3,e:T.Vector3,y=1,z=1)=>{const d=e.clone().sub(a),m=new T.Matrix4().makeBasis(d.clone().normalize(),V(0,1,0).cross(d.clone().normalize()).normalize().cross(d.clone().normalize()).negate(),V());const x=d.clone().normalize(),w=x.clone().cross(V(0,1,0)).normalize(),u=w.clone().cross(x);return m.makeBasis(x.multiplyScalar(d.length()),u.multiplyScalar(y),w.multiplyScalar(z)).setPosition(a.clone().add(e).multiplyScalar(.5))}
 // Fences and walls keep an even distance from the track for long stretches.
 if(b.fence){
  const posts:T.Matrix4[]=[],bars:T.Matrix4[]=[],R=c.route,off=b.fence==='board'?17.5:b.fence==='wall'?21:15.5,gap=b.fence==='board'?2.5:b.fence==='wall'?1.15:2.9
  for(const side of [-1,1]){
   let run=0,last:T.Vector3|undefined
   for(let i=2;i<R.length-3;i++){
    const dx=R[i+2][0]-R[i-2][0],dv=R[i+2][1]-R[i-2][1],n=Math.hypot(dx,dv),x=R[i][0]+dv/n*off*side,v=R[i][1]-dx/n*off*side,lay=noise(i*.0042+side*9+l.seed,1.7)>.50
    if(!lay||r.near(x,v)<off-.7||keep.some(k=>Math.hypot(k.x-x,k.v-v)<k.r)||r.height(x,v)<r.level[Math.round((-v-r.z0)/2.5)*r.nx+Math.round((x-r.x0)/2.5)]+.5){last=undefined;continue}
    const p=V(x,r.height(x,v),-v);if(last&&p.distanceTo(last)<gap)continue
    if(last&&p.distanceTo(last)<gap*1.6){
     const e=last
     if(b.fence==='board')for(const y of [.38,.72,1.06,1.40])bars.push(between(e.clone().setY(e.y+y),p.clone().setY(p.y+y),.15,.032))
     else if(b.fence==='rail')for(const y of [.45,.95])bars.push(between(e.clone().setY(e.y+y+.06*(q()-.5)),p.clone().setY(p.y+y+.06*(q()-.5)),.12+.03*q(),.10))
     else for(let k=0;k<5;k++){const y=.10+k*.205,w=(k===4?.30:.46-.05*k);bars.push(between(e.clone().lerp(p,-.04+(k%2)*.12).setY(e.y+y),p.clone().lerp(e,-.04+(k%2)*-.12).setY(p.y+y),.20+.04*q(),w*(.9+.2*q())))}
    }
    if(b.fence!=='wall')posts.push(new T.Matrix4().makeRotationFromEuler(new T.Euler((q()-.5)*.05,q()*.2+Math.atan2(dx,dv),(q()-.5)*.05)).setPosition(p.x,p.y+(b.fence==='board'?.62:.42),p.z))
    last=p;run++
   }
   void run
  }
  const wood=b.fence==='board'?new T.MeshStandardMaterial({color:0xe9e7df,roughness:.62}):skin.timber
  if(b.fence==='wall'){
   const g=new T.BoxGeometry(1,1,1,3,2,2),p=g.getAttribute('position');for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.90+.2*noise(x*3.1+y*5+7,z*4+y*2);p.setXYZ(i,x*(1-.05*k),y*k,z*k)}g.computeVertexNormals();set(tinted(g,.85),skin.slab,bars,'Dry stone wall')
  }else{set(tinted(new T.BoxGeometry(1,1,1),.9),wood,bars,'Rails');set(tinted(new T.BoxGeometry(.13,b.fence==='board'?1.7:1.35,.13),.85),wood,posts,'Posts')}
 }
 // One bridge upstream or downstream of a crossing, in sight of it.
 if(b.span){
  const s0=h+(b.falls?64:74),c0=river.centre(s0),w=river.wide(s0)+4.5,y=river.level(s0),n=28,deck=b.span==='red'?2.3:b.span==='stone'?4.4:3,rise=b.span==='red'?2.6:b.span==='stone'?2.0:.5,foot=1.15
  const top=(u:number)=>y+foot+rise*(1-u*u),pos:number[]=[],col:number[]=[],uv:number[]=[],idx:number[]=[],at=(t:number,z:number,o:number)=>{const [x,v]=f.at(s0+o,c0+t);return [x,z,-v]}
  const strip=(P:number[][],Q:number[][],L:number,su:number,sv:number)=>{const k=pos.length/3;P.forEach((p,i)=>{pos.push(...p,...Q[i]);col.push(L,L,L,L,L,L);const t=i/(P.length-1);uv.push(t*su,0,t*su,sv);if(i){const j=k+2*i;idx.push(j-2,j-1,j,j,j-1,j+1)}})}
  const line=(z:(u:number)=>number,o:number,from=-1,to=1)=>Array.from({length:n+1},(_,i)=>{const u=from+(to-from)*i/n;return at(u*w,z(u),o)})
  let material:T.Material
  if(b.span==='stone'){
   const arch=(u:number)=>{const k=Math.abs(u)<.70?Math.sqrt(1-(u/.70)**2):0;return Math.abs(u)<.70?Math.min(top(u)-.55,y-.6+(foot+rise+.05)*k):y-3}
   for(const o of [-deck/2,deck/2]){strip(line(u=>top(u)+.95,o),line(arch,o),.72,w*.5,1.6);strip(line(u=>top(u)+.95,o),line(u=>top(u)+.95,o+(o<0?.42:-.42)),.95,w*.5,.2);strip(line(u=>top(u)+.95,o+(o<0?.42:-.42)),line(top,o+(o<0?.42:-.42)),.7,w*.5,.4)}
   strip(line(arch,-deck/2,-.7,.7),line(arch,deck/2,-.7,.7),.42,w*.5,2);strip(line(top,-deck/2),line(top,deck/2),.9,w*.5,2);material=skin.slab.clone();(material as T.MeshStandardMaterial).side=T.DoubleSide;material.onBeforeCompile=skin.slab.onBeforeCompile;material.customProgramCacheKey=()=>'bridge-stone'
  }else{
   const red=b.span==='red',beam=(z:(u:number)=>number,o:number,tall:number,thick:number,L:number)=>{strip(line(u=>z(u)+tall,o-thick),line(u=>z(u)+tall,o+thick),L*1.15,w,.2);strip(line(u=>z(u)+tall,o-thick),line(z,o-thick),L,w,.2);strip(line(u=>z(u)+tall,o+thick),line(z,o+thick),L,w,.2);strip(line(z,o-thick),line(z,o+thick),L*.5,w,.2)}
   strip(line(top,-deck/2),line(top,deck/2),.55,w,1);strip(line(u=>top(u)-.28,-deck/2),line(u=>top(u)-.28,deck/2),.3,w,1)
   for(const o of [-deck/2,deck/2]){beam(u=>top(u)-.30,o,.34,.09,.9);beam(u=>top(u)+.92,o,.12,.07,1);beam(u=>top(u)+.52,o,.07,.04,.95)}
   material=red?new T.MeshStandardMaterial({color:0xb5301c,roughness:.42,side:T.DoubleSide,vertexColors:true}):new T.MeshStandardMaterial({color:0x6b4a30,roughness:.8,side:T.DoubleSide,vertexColors:true})
   const m:T.Matrix4[]=[];for(let i=0;i<=16;i++){const u=-1+i/8;for(const o of [-deck/2,deck/2]){const [x,z,k]=at(u*w,top(u)+.42,o);m.push(new T.Matrix4().makeRotationY(Math.atan2(f.e[0],-f.e[1])).setPosition(x,z,k))}}
   for(const u of [-.45,.45])for(const o of [-deck/2,deck/2]){const [x,z,k]=at(u*w,y-1+(top(u)-y)*.5,o);m.push(new T.Matrix4().makeScale(1.7,(top(u)-y+2)/1.3,1.7).setPosition(x,z,k))}
   set(tinted(new T.BoxGeometry(.13,1.3,.13),1),material,m,'Bridge posts')
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  const o=new T.Mesh(g,material);o.name='Bridge';o.castShadow=o.receiveShadow=true;root.add(o)
  for(const t of [-w-3,w+3]){const [x,v]=f.at(s0,c0+t);keep.push({x,v,r:6})}
 }
 void low
 return {keep,solid,fields,step:undefined as ((t:number)=>void)|undefined}
}

// Clipped rows, mounded and close. Single plants stand on them near the lens.
function lavender(root:T.Object3D,r:Relief,fields:readonly Field[]){
 const p:number[]=[],col:number[]=[],idx:number[]=[],side=[[-.56,.02],[-.44,.30],[-.17,.47],[.17,.47],[.44,.30],[.56,.02]]
 for(const f of fields)for(let b=-Math.floor(f.w/rowGap);b<=f.w/rowGap;b++){
  const o=b*rowGap,n=Math.ceil(2*f.l/1.1);let old=-1
  for(let i=0;i<=n;i++){
   const a=-f.l+2*f.l*i/n+.5*noise(b*3.1,i*.7),x=f.x+a*f.c-o*f.s,v=f.v+a*f.s+o*f.c
   if(r.near(x,v)<8){old=-1;continue}
   const k=.78+.42*noise(a*.8+b*17,b*5.3),k0=p.length/3
   side.forEach(([w,h])=>{const px=x-w*k*f.s,pv=v+w*k*f.c;p.push(px,r.height(px,pv)+h*k*(i&&i<n?1:.1),-pv);col.push(h/.47,k,noise(a*1.7,b*9.1))})
   if(old>=0)for(let j=0;j<5;j++){const a0=old+j,b0=k0+j;idx.push(a0,b0,a0+1,a0+1,b0,b0+1)}
   old=k0
  }
 }
 if(!idx.length)return
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({roughness:.95,vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 at3;'+noiseShader+'vec2 nap;\n'+s.fragmentShader.replace('#include <color_fragment>',`{
   vec2 q=at3.xz;float up=vColor.r,d=length(vViewPosition),away=smoothstep(14.,90.,d);vec3 a=pn(q*7.),e=pn(q*19.+at3.y*30.);nap=(a.yz*.35+e.yz*.45)*(1.-.7*away);
   float spike=mix(smoothstep(.25,.75,a.x*.45+e.x*.55),.55,away),bloom=smoothstep(.10,.62,up+.5*(a.x-.5));vec3 leaf=vec3(.085,.105,.052)*(.6+.7*e.x),purple=mix(vec3(.105,.050,.165),vec3(.310,.180,.385),spike)*(.85+.3*vColor.b);
   diffuseColor.rgb=mix(leaf,purple,bloom)*(.45+.55*smoothstep(-.05,.5,up));}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal-mat3(viewMatrix)*vec3(nap.x,0.,nap.y)*.8);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.3;')
 }
 m.customProgramCacheKey=()=>'lavender'
 const o=new T.Mesh(g,m);o.name='Lavender rows';o.castShadow=o.receiveShadow=true;root.add(o)
}
