// Life in the countryside: herds at grass and birds on the wing.
import * as T from 'three'
import {rand} from './mesh'
import {riverOf} from '../content/country'
import {noiseShader} from './wild-ground'
import type {Relief} from './wild-relief'

type Entry={at:number,n:number,f:number}
let shapes:Map<string,T.BufferGeometry>|undefined,going:Promise<void>|undefined
export const loadAnimals=()=>going??=(async()=>{
 const [meta,blob]=await Promise.all([fetch('./wild/animals.json').then(r=>r.json() as Promise<Record<string,Entry>>),fetch('./wild/animals.bin').then(r=>r.arrayBuffer())]);shapes=new Map()
 for(const [name,{at,n,f}] of Object.entries(meta)){
  const g=new T.BufferGeometry(),p=new Float32Array(n*3),q=new Int16Array(blob,at,n*4);for(let i=0;i<n;i++)for(let k=0;k<3;k++)p[3*i+k]=q[4*i+k]/8000
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(blob,at+8*n,4*n),4),3,0,true))
  g.setAttribute('open_',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(blob,at+8*n,4*n),4),1,3,true));g.setAttribute('part',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Uint8Array(blob,at+12*n,4*n),4),1,0));g.setAttribute('neck',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Uint8Array(blob,at+12*n,4*n),4),1,1,true))
  g.setIndex(new T.BufferAttribute(new Uint16Array(blob,at+16*n,f),1));shapes.set(name,g)
 }
})().catch(e=>{going=undefined;throw e})

type Herd={kind:'cow'|'sheep'|'deer',coat:string,n:number,herds:number,size:number}
const coats:Record<string,string>={
 // Red and white Simmental beside grey-brown Swiss cattle.
 alpine:`if(seed<.55){float p=noise(at.xy*1.9+seed*41.)*.6+noise(at.zy*3.7+seed*17.+at.x)*.4;fur=mix(vec3(.52,.475,.40),vec3(.215,.092,.040),smoothstep(.43,.49,p));if(part>.5&&part<1.5)fur=vec3(.50,.455,.385);if(part>2.5&&part<3.5)fur=vec3(.44,.40,.335);}
  else{fur=mix(vec3(.205,.150,.105),vec3(.105,.074,.052),smoothstep(.75,1.4,at.x)+.4*noise(at.xy*2.));fur=mix(fur,vec3(.36,.30,.23),smoothstep(.75,.5,at.y)*.5);if(part>.5&&part<1.5)fur=vec3(.095,.07,.052);if(part>1.5&&part<2.5)fur=vec3(.38,.34,.29);}
  if(part>4.5&&part<5.5)fur=vec3(.60,.38,.31);if(part>1.5&&part<2.5&&seed<.55)fur=vec3(.55,.34,.28);if(part>3.5&&part<4.5)fur=at.y<.2?vec3(.06,.05,.045):vec3(.42,.37,.28);`,
 fleece:`fur=vec3(.56,.52,.43)*(.74+.42*noise(at.xy*9.+seed*9.))*mix(vec3(1.),vec3(.74,.66,.52),smoothstep(.55,.30,at.y));if(part>.5&&part<4.5||part>5.5&&part<6.5)fur=vec3(.46,.41,.34);if(part>1.5&&part<2.5)fur=vec3(.10,.08,.075);`,
 blackface:`fur=vec3(.53,.49,.40)*(.70+.46*noise(at.xy*9.+seed*9.))*mix(vec3(1.),vec3(.70,.62,.48),smoothstep(.55,.30,at.y));if(part>.5&&part<3.5||part>5.5&&part<6.5)fur=mix(vec3(.028,.026,.025),vec3(.45),smoothstep(.62,.70,noise(at.xy*21.+seed*5.)));if(part>3.5&&part<4.5&&at.y>.2)fur=vec3(.36,.31,.22);`,
 stag:`fur=mix(vec3(.165,.085,.042),vec3(.105,.058,.032),smoothstep(.95,1.14,at.y))*(.8+.4*noise(at.xy*6.));fur=mix(fur,vec3(.10,.066,.042),smoothstep(.40,.62,at.x)*smoothstep(1.35,.95,at.y)*.6);if(at.x<-.66&&at.y>.8)fur=vec3(.50,.42,.29);if(part>1.5&&part<2.5)fur=vec3(.03);if(part>2.5&&part<3.5)fur=vec3(.12,.075,.045);if(part>3.5&&part<4.5)fur=at.y<.1?vec3(.03):vec3(.20,.155,.10);`,
 sika:`fur=vec3(.40,.225,.105)*(.8+.35*noise(at.xy*6.));vec2 g=at.xy*12.+1.9*vec2(noise(at.xy*4.1+3.),noise(at.xy*4.1+8.));float dot_=smoothstep(.30,.14,length(fract(g)-.5+.34*(vec2(noise(floor(g)*3.1),noise(floor(g)*3.1+7.))-.5)))*step(.42,noise(floor(g)*1.7+seed*9.))*smoothstep(.86,.95,at.y)*step(part,.5)*smoothstep(.55,.35,at.x);fur=mix(fur,vec3(.62,.55,.43),dot_*.6);fur=mix(fur,vec3(.50,.42,.31),smoothstep(.82,.72,at.y)*step(part,.5));if(at.x<-.68)fur=vec3(.62,.58,.5);if(part>1.5&&part<2.5)fur=vec3(.03);if(part>3.5&&part<4.5)fur=at.y<.1?vec3(.03):vec3(.24,.18,.12);`
}
const herds:Partial<Record<string,Herd[]>>={alps:[{kind:'cow',coat:'alpine',n:9,herds:4,size:1}],heather:[{kind:'sheep',coat:'blackface',n:11,herds:4,size:1.06},{kind:'deer',coat:'stag',n:6,herds:2,size:1.12}],autumn:[{kind:'sheep',coat:'fleece',n:13,herds:4,size:1.1}],blossom:[{kind:'deer',coat:'sika',n:6,herds:4,size:.86}],lavender:[{kind:'sheep',coat:'fleece',n:12,herds:2,size:1.05}]}
type Flock={n:number,groups:number,span:number,back:number,tip:number,belly:number,beat:number,glide:number,high:readonly [number,number],wide:readonly [number,number],speed:number,near:number,vee?:boolean}
const flocks:Partial<Record<string,Flock[]>>={
 shore:[{n:11,groups:5,span:1.35,back:0x9aa2a6,tip:0x17181a,belly:0xf0efe9,beat:7.5,glide:.65,high:[5,20],wide:[10,46],speed:8,near:46}],
 jungle:[{n:4,groups:4,span:1.05,back:0xb01a10,tip:0x12408f,belly:0xc01c10,beat:13,glide:.12,high:[13,30],wide:[26,80],speed:11,near:50},{n:6,groups:3,span:1.45,back:0xefeee6,tip:0xe8e6dc,belly:0xf2f0e8,beat:8,glide:.3,high:[9,24],wide:[36,95],speed:8,near:70}],
 alps:[{n:14,groups:3,span:.36,back:0x14161c,tip:0x101114,belly:0xc9c4b8,beat:24,glide:.45,high:[3,16],wide:[10,42],speed:12,near:40},{n:1,groups:2,span:2.2,back:0x2b2015,tip:0x17120d,belly:0x3a2b1c,beat:3,glide:.97,high:[48,90],wide:[40,90],speed:10,near:110}],
 autumn:[{n:15,groups:2,span:1.65,back:0x4a4238,tip:0x1d1a17,belly:0x8a8172,beat:9,glide:.05,high:[46,80],wide:[300,420],speed:15,near:160,vee:true},{n:13,groups:3,span:.92,back:0x0c0c0e,tip:0x0b0b0d,belly:0x101013,beat:10,glide:.35,high:[12,30],wide:[14,52],speed:9,near:60}],
 blossom:[{n:5,groups:3,span:2.35,back:0xf1efe8,tip:0x0f0f10,belly:0xf3f1ea,beat:5.5,glide:.35,high:[16,36],wide:[60,150],speed:10,near:80,vee:true},{n:12,groups:3,span:.24,back:0x4b4a2c,tip:0x25251c,belly:0xa8a27c,beat:32,glide:.3,high:[3,11],wide:[7,26],speed:9,near:30}],
 lavender:[{n:13,groups:4,span:.36,back:0x14161c,tip:0x101114,belly:0xc9c4b8,beat:24,glide:.45,high:[3,17],wide:[10,42],speed:12,near:40}],
 heather:[{n:13,groups:2,span:1.6,back:0x5a5146,tip:0x201d19,belly:0x9a9080,beat:9,glide:.05,high:[40,70],wide:[260,380],speed:15,near:150,vee:true},{n:1,groups:2,span:2.3,back:0x2b2015,tip:0x17120d,belly:0x3a2b1c,beat:3,glide:.97,high:[45,85],wide:[40,90],speed:10,near:100}],
 bluegrass:[{n:14,groups:4,span:.36,back:0x14161c,tip:0x101114,belly:0xc9a47c,beat:24,glide:.45,high:[2.5,15],wide:[10,40],speed:12,near:36}]
}
export type Spot={x:number,v:number,r:number}
// Meadows where a herd can stand in sight of the track.
export function pastures(r:Relief,keep:Spot[]):{kind:Herd,x:number,v:number}[]{
 const {c}=r,own=herds[c.land!]??[],{f,r:river}=riverOf(c)!,q=rand(77123),R=c.route,out:{kind:Herd,x:number,v:number}[]=[]
 for(const kind of own)for(let h=0;h<kind.herds;h++){
  let best:[number,number]|undefined,score=1e9
  for(let i=0;i<260;i++){
   const k=Math.floor(R.length*((h+.15+.7*q())/kind.herds)),a=q()*6.283,d=(kind.kind==='deer'?50:kind.kind==='cow'?34:27)+42*q(),x=R[k][0]+d*Math.cos(a),v=R[k][1]+d*Math.sin(a),e=r.near(x,v);if(e<(kind.kind==='sheep'?21:30)||keep.some(o=>Math.hypot(o.x-x,o.v-v)<o.r+13))continue
   const [s,t]=f.local(x,v);if(Math.abs(t-river.centre(s))<river.wide(s)+17)continue
   const slope=Math.hypot(r.height(x+9,v)-r.height(x-9,v),r.height(x,v+9)-r.height(x,v-9))/18,w=slope*7+Math.abs(e-30)/40+.3*q();if(w<score){score=w;best=[x,v]}
  }
  if(best){out.push({kind,x:best[0],v:best[1]});keep.push({x:best[0],v:best[1],r:13})}
 }
 return out
}
// How near a horse may come before they move off, how far they go and how long it takes.
const shy={cow:undefined,sheep:{near:36,far:17,time:5.2,hop:.05},deer:{near:74,far:46,time:6.4,hop:.24}}
type Beast={x:number,z:number,turn:number,size:number,herd:number,graze:boolean,late:number,veer:number}
export function wildLife(root:T.Object3D,r:Relief,meadows:readonly {kind:Herd,x:number,v:number}[],key:T.Vector3,fill:number,clock:T.IUniform,low:boolean){
 const {c}=r,q=rand(90211),levels:{kind:Herd['kind'],mesh:T.InstancedMesh[],run:T.InstancedBufferAttribute[],all:Beast[],still:T.Matrix4[]}[]=[],left=meadows.map(()=>Infinity),way=meadows.map(()=>0)
 const Y=new T.Vector3(0,1,0),n_=new T.Vector3(),P=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion(),Q2=new T.Quaternion()
 const pose=(x:number,z:number,turn:number,s:number,hop:number,rock:number,out:T.Matrix4)=>{const v=-z,y=r.height(x,v),dx=(r.height(x+.8,v)-r.height(x-.8,v))/1.6,dz=(r.height(x,v-.8)-r.height(x,v+.8))/1.6;Q.setFromAxisAngle(Y,turn);if(rock)Q.multiply(Q2.setFromAxisAngle(n_.set(0,0,1),rock));Q.premultiply(Q2.setFromUnitVectors(Y,n_.set(-dx*.8,1,-dz*.8).normalize()));return out.compose(P.set(x,y-.02+hop,z),Q,S.set(s,s,s))}
 if(shapes)for(const kind of new Set(meadows.map(m=>m.kind))){
  const all:Beast[]=[]
  meadows.forEach((m,herd)=>{if(m.kind!==kind)return;const n=Math.round(kind.n*(low?.6:1)),lead=q()*6.283;for(let i=0;i<n;i++)for(let k=0;k<6;k++){
   const a=q()*6.283,d=2.5+11.5*Math.sqrt(q()),x=m.x+d*Math.cos(a)*1.25,v=m.v+d*Math.sin(a);if(r.near(x,v)<(kind.kind==='sheep'?13:19)||all.some(s=>Math.hypot(s.x-x,s.z+v)<(kind.kind==='cow'?2.6:1.3)))continue
   all.push({x,z:-v,turn:q()<.6?lead+(q()-.5)*1.1:q()*6.283,size:kind.size*(.88+.2*q()),herd,graze:q()<.68,late:q(),veer:(q()-.5)*.7});break
  }})
  if(!all.length)continue
  const mat=new T.MeshStandardMaterial({roughness:.86});mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{clock});s.vertexShader='attribute float open_,part,neck,run;varying vec3 body_;varying float part_,seed_,air_;uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;body_=position;part_=part;air_=open_;seed_=0.;
    #ifdef USE_INSTANCING
    seed_=fract(instanceMatrix[3].x*.731+instanceMatrix[3].z*.413);
    // Legs of a running animal: fore and hind pairs reach in turn.
    {float hip=${kind.kind==='cow'?'.86':kind.kind==='deer'?'.66':'.40'},k=max(0.,hip-position.y),w=run+(position.x>0.?0.:2.7)+(position.z>0.?.0:.65);if(run>.0&&part>-.5){transformed.x+=k*.62*sin(w);transformed.y+=k*.34*max(0.,cos(w));}}
    #endif
    {float t=clock*(.5+.4*seed_)+seed_*40.,w=neck*neck;transformed.y+=w*(.022*sin(t*5.1)+.05*smoothstep(.2,1.,sin(t*.31)));transformed.z+=w*.09*sin(t*.23+seed_*9.);
     if(position.x<${kind.kind==='cow'?'-1.03':kind.kind==='deer'?'-.72':'-9.'})transformed.z+=(${kind.kind==='cow'?'1.3':'1.05'}-position.y)*.35*sin(t*3.1)*smoothstep(-.2,.6,sin(t*.7));}`)
   s.fragmentShader=`varying vec3 body_;varying float part_,seed_,air_;${noiseShader}\n`+s.fragmentShader.replace('#include <map_fragment>',`{vec3 at=body_,fur=vec3(.4);float part=floor(part_+.5),seed=seed_;${coats[kind.coat]}
     float hair=noise(vec2(at.x*60.+at.z*90.,at.y*26.))*.6+noise(vec2(at.x*140.+at.z*180.,at.y*70.))*.4;diffuseColor.rgb=fur*(.80+.40*hair)*(.86+.28*fract(seed*7.31));}`)
    .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.55;')
    .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=.30+.70*air_;reflectedLight.indirectSpecular*=air_*.7;reflectedLight.directDiffuse*=.72+.28*air_;')}
  mat.customProgramCacheKey=()=>'herd-'+kind.coat
  const run:T.InstancedBufferAttribute[]=[]
  const mesh=['graze-0','graze-1','stand-0','stand-1'].map(k=>{
   const from=shapes!.get(`${kind.kind}-${k}`)!,g=new T.BufferGeometry(),own=new T.InstancedBufferAttribute(new Float32Array(all.length),1);for(const [n,a] of Object.entries(from.attributes))g.setAttribute(n,a);g.setIndex(from.index);own.setUsage(T.DynamicDrawUsage);g.setAttribute('run',own);run.push(own)
   const o=new T.InstancedMesh(g,mat,all.length);o.name='Herd';o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;root.add(o);return o})
  levels.push({kind:kind.kind,mesh,run,all,still:all.map(a=>pose(a.x,a.z,a.turn,a.size,0,0,new T.Matrix4()))})
 }
 birds(root,r,key,fill,clock,low)
 const seen=new T.Vector3(1e9,0,0),m4=new T.Matrix4();let tick=0,moving=false
 return {
  // Sheep trot off and deer run for cover when a horse comes close.
  meet(s:Float32Array){tick=s[0];meadows.forEach((m,i)=>{const k=shy[m.kind.kind];if(!k)return;let t=left[i];if(tick<t)t=Infinity;if(t===Infinity&&Math.hypot(m.x-s[1],m.v-s[2])<k.near*(.4+.6*Math.min(1,s[4]/7))){t=tick;let b=0,far=-1;for(let a=0;a<6.28;a+=.2){const e=r.near(m.x+k.far*Math.cos(a),m.v+k.far*Math.sin(a))+.25*Math.hypot(m.x+k.far*Math.cos(a)-s[1],m.v+k.far*Math.sin(a)-s[2]);if(e>far){far=e;b=a}}way[i]=b}if(t!==left[i]){left[i]=t;moving=true}})},
  roam(eye:T.Vector3){
   if(!moving&&eye.distanceToSquared(seen)<9)return;seen.copy(eye);moving=false
   for(const {kind,mesh,run,all,still} of levels){const n=[0,0,0,0],k=shy[kind];all.forEach((o,i)=>{
    const since=left[o.herd]===Infinity||!k?-1:(tick-left[o.herd])/120-.5*o.late;let at=still[i],gait=0,stand=!o.graze
    if(k&&since>0){const u=Math.min(1,since/k.time),w=u*u*(3-2*u),d=k.far*(.8+.4*o.late)*w,a=way[o.herd]+o.veer,face=Math.atan2(Math.sin(a),Math.cos(a)),speed=6*u*(1-u)*k.far/k.time,turn=Math.min(1,since/.5);let e=face-o.turn;e=Math.atan2(Math.sin(e),Math.cos(e));gait=u<1?.001+since*(kind==='deer'?13:15)+o.late*6:0;const lift=Math.min(1,speed/4);stand=true;if(u<1)moving=true;at=pose(o.x+d*Math.cos(a),o.z-d*Math.sin(a),o.turn+e*turn,o.size,k.hop*lift*Math.max(0,Math.sin(gait)),kind==='deer'?.16*lift*Math.cos(gait):0,m4)}
    const e=at.elements,far=Math.hypot(e[12]-eye.x,e[13]-eye.y,e[14]-eye.z);if(far>520)return;const j=(stand?2:0)+(far<(low?14:44)?0:1);run[j].setX(n[j],gait);mesh[j].setMatrixAt(n[j]++,at)
   });mesh.forEach((m,j)=>{m.count=n[j];m.visible=n[j]>0;m.instanceMatrix.needsUpdate=run[j].needsUpdate=true})}
  }}
}
function birds(root:T.Object3D,r:Relief,key:T.Vector3,fill:number,clock:T.IUniform,low:boolean){
 const {c}=r,own=flocks[c.land!];if(!own)return
 const q=rand(4409),A:number[]=[],B:number[]=[],C:number[]=[],D:number[]=[],E:number[]=[],col=new T.Color()
 for(const k of own)for(let g=0;g<k.groups;g++){
  const p=c.route[Math.floor(c.route.length*((g+.2+.6*q())/k.groups))],a=q()*6.283,x=p[0]+k.near*Math.cos(a),v=p[1]+k.near*Math.sin(a),R0=k.wide[0]+(k.wide[1]-k.wide[0])*q(),h0=k.high[0]+(k.high[1]-k.high[0])*q(),t0=q()*6.283,way=q()<.5?-1:1,ground=Math.max(0,r.height(x,v)),n=low?Math.ceil(k.n*.6):k.n
  for(let i=0;i<n;i++){
   const wing=k.vee?(i%2?-1:1)*Math.ceil(i/2):0,R=k.vee?R0+wing*k.span*1.15:Math.max(3,R0+(q()-.5)*R0*.9),t=k.vee?t0-way*Math.abs(wing)*k.span*1.25/R0+(q()-.5)*.004:q()*6.283,h=k.vee?h0+.5*(q()-.5):h0+(q()-.5)*h0*.7
   A.push(x+(k.vee?0:(q()-.5)*14),ground+h,-v+(k.vee?0:(q()-.5)*14),R);B.push(way*k.speed/(k.vee?R0:R)*(k.vee?1:.8+.4*q()),t,k.span*(.88+.24*q()),k.beat);C.push(k.glide,q(),k.vee?.2:1,0)
   col.setHex(k.back);D.push(col.r,col.g,col.b);col.setHex(k.tip);E.push(col.r,col.g,col.b);col.setHex(k.belly);C[C.length-1]=col.g
  }
 }
 // Half a span each side: body, tail and two-part wings.
 const p=[[.30,0,0],[.12,.045,.045],[.12,-.05,.045],[-.18,.03,.04],[-.18,-.03,.04],[-.30,0,0],[-.47,.004,.085],[-.45,.004,0]],v:number[]=[],w:number[]=[],f:number[][]=[[0,1,2],[1,3,2],[3,4,2],[3,5,4],[5,6,7],[7,6,3]]
 for(const s of [1,-1]){for(const t of f)for(const j of s>0?t:[t[0],t[2],t[1]]){const [a,b,d]=p[j];v.push(a,b,d*s);w.push(0)}
  const u=[[.13,.02,.04],[-.09,.02,.04],[.17,.02,.26],[-.05,.02,.26],[.055,.02,.50],[-.02,.02,.44]];for(const t of [[0,2,1],[1,2,3],[2,4,3],[3,4,5]])for(const j of s>0?t:[t[0],t[2],t[1]]){const [a,b,d]=u[j];v.push(a,b,d*s);w.push(d*2)}}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('wing',new T.Float32BufferAttribute(w,1));const put=(n:string,a:number[],k:number)=>g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(a),k));put('ring',A,4);put('fly',B,4);put('way',C,4);put('back',D,3);put('tips',E,3);g.instanceCount=A.length/4
 const m=new T.ShaderMaterial({name:'Birds',side:T.DoubleSide,uniforms:{clock,key:{value:key},fill:{value:fill}},vertexShader:`attribute float wing;attribute vec4 ring,fly,way;attribute vec3 back,tips;uniform float clock;varying vec3 tone_,at_;varying float under_;
   void main(){
    float a=fly.y+clock*fly.x,wob=way.z,s=sign(fly.x),R=ring.w*(1.+.22*wob*sin(a*2.3+way.y*20.)),beat=clock*fly.w+way.y*40.;float on=smoothstep(way.x-.25,way.x+.05,.5+.5*sin(clock*.55+way.y*31.));if(way.x>.9)on=0.;
    vec3 fwd=vec3(-sin(a)*s,0.,cos(a)*s),up=vec3(0.,1.,0.),out_=vec3(cos(a),0.,sin(a));vec3 c=ring.xyz+out_*R+up*(wob*(ring.y*.02+1.6)*sin(a*1.7+way.y*50.)-.05*fly.z*sin(beat)*on);
    float bank=.42*wob*(way.x>.9?.6:1.);vec3 side=normalize(cross(fwd,up));float w=abs(position.z)*2.,flap=mix(.10,.62*sin(beat),on),tip=mix(.12,.55*sin(beat-.9),on);
    vec3 q=position*fly.z;q.y+=fly.z*.5*(flap*w+(w>.5?(w-.5)*tip*1.3:0.));q.z*=mix(1.,cos(flap*.9),step(.05,wing));float lean=dot(side,out_)>0.?bank:-bank;
    vec3 sd=side*cos(lean)-up*sin(lean),u2=up*cos(lean)+side*sin(lean);vec3 p=c+fwd*q.x+u2*q.y+sd*q.z;
    tone_=mix(back,tips,smoothstep(.62,.80,wing));tone_=mix(tone_,vec3(way.w)*mix(vec3(1.),back/max(.02,max(back.r,max(back.g,back.b))),.5),wing<.02&&position.y<0.?.9:0.);at_=p;under_=way.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 tone_,at_;varying float under_;uniform vec3 key;uniform float fill;void main(){vec3 n=normalize(cross(dFdx(at_),dFdy(at_)));float l=.35+.65*abs(n.y);vec3 c=tone_*.3183*(key*l*.8+fill*1.1);gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Birds';o.frustumCulled=false;root.add(o)
}
