// A mountain stream beside the way: pools as clear as glass, and between them steps over which it falls white. Its line,
// its width and the height of its water are told by the row `creek` of rooms.ts; the bed is cut from the same numbers
// (cutCreeks), and nobody of the public is set down in it (inStream). Water meets three kinds of thing: a step, a stone,
// the bank. Each of them makes foam where it stands, which the current then carries off, thins and draws into threads.
import * as T from 'three'
import {rand} from '../mesh'
import {noise,smooth,type Relief} from '../wild-relief'
import {noiseShader,wildSheets} from '../wild-ground'
import {layer} from '../wild-lands'
import {nearRows} from '../cells'
import {placeProp} from './props'
import {wayOf} from './progress'
import {waterSheets} from './waves'
import {breath,windShader} from './wind'
import {clearOf,creekAt,creekTop,roomsOf,stepsOf,type Room,pondTop} from './rooms'

type Stone={m:number,d:number,s:number}      // metre, how far from the middle of the stream, its size
const beds=new WeakMap<Relief,Map<Room,Stone[]>>()
// Great stones lie at the steps, where the flood has jammed them, and singly in the pools between.
export function stonesIn(r:Relief,o:Room):readonly Stone[]{
 let all=beds.get(r);if(!all)beds.set(r,all=new Map());const old=all.get(o);if(old)return old
 const q=rand(Math.round(o.from)*13+7),out:Stone[]=[];all.set(o,out)
 for(const s of stepsOf(o)){const [,half]=creekAt(o,s.m),n=2+Math.floor(2.6*half*.7);for(let i=0;i<n;i++){const d=((i+.5+.6*(q()-.5))/n*2-1)*(half+.55),edge=Math.abs(d)/half;out.push({m:s.m-.15+.5*(q()-.5),d,s:(edge>.7?.62:.36)+.42*q()})}}
 for(let i=0;i<(o.to-o.from)*.34;i++){const m=o.from+5+(o.to-o.from-10)*q(),[,half]=creekAt(o,m);out.push({m,d:(q()<.45?1:-1)*half*(q()<.55?.86+.4*q():.75*q()),s:.24+.62*q()*q()})}
 return out
}
const wetAt=(r:Relief,x:number,v:number)=>{const j=Math.round((-v-r.z0)/2.5),i=Math.round((x-r.x0)/2.5);return i>=0&&j>=0&&i<r.nx&&j<r.nz&&r.level[j*r.nx+i]>r.height(x,v)-.05}
// Does the water of a stream or a pond of these rooms come within `room` metres of a place?
export const streamy=(r:Relief)=>roomsOf(r.c).some(o=>o.creek?.steps||o.pond)
export function inStream(r:Relief,x:number,v:number,room=1.6){
 if(!roomsOf(r.c).some(o=>o.creek||o.pond))return false
 if(wetAt(r,x,v))return true;for(let i=0;i<8;i++){const a=i*Math.PI/4;if(wetAt(r,x+room*Math.sin(a),v+room*Math.cos(a)))return true}return false
}
// The stones and what grows on the bank. Built with the rest of a room; the water itself comes with the other water.
export function bedOf(root:T.Object3D,r:Relief,o:Room,low:boolean){
 const way=wayOf(r),c=o.creek!,p:[number,number,number]=[0,0,0],q=rand(3100+Math.round(o.from)),clear=clearOf(r),brown=r.c.land==='heather'
 const big:T.Matrix4[]=[],hues:T.Color[]=[];for(const s of stonesIn(r,o)){if(low&&s.s<.34)continue;const [mid]=creekAt(o,s.m);way.point(s.m,c.side*(mid+s.d),p);const top=creekTop(r.c,way,o,s.m+.6);if(clear(p[0],p[1])<4.5+s.s*.7)continue
{const e_=new T.Euler((q()-.5)*.7,q()*6.283,(q()-.5)*.7),k=.62*s.s;big.push(new T.Matrix4().compose(new T.Vector3(p[0],Math.min(top-.04,r.height(p[0],p[1])+.30)+.10*k,-p[1]),new T.Quaternion().setFromEuler(e_),new T.Vector3(k*(1.05+.45*q()),k*(.72+.36*q()),k*(.95+.3*q()))));const t=.62+.50*q(),w_=q();hues.push(new T.Color().setRGB(t*(1+.10*w_),t,t*(1.05-.12*w_)))}}
 if(big.length)nearRows(root,pebble(),big,'Boulders '+Math.round(o.from),low?[{g:crag(1),to:90}]:[{g:crag(6),to:16},{g:crag(3),from:16,to:55},{g:crag(1),from:55,to:200}],{g:crag(1),to:40,near:20},hues)
 // Shingle: stones from a fist to a head, wet and dark at the water, dry and pale above it.
 const at:T.Matrix4[]=[],tones:T.Color[]=[],turn=new T.Quaternion(),e=new T.Euler();for(let i=0,n=Math.round((o.to-o.from)*(low?5:17));i<n;i++){
  const m=o.from+4+(o.to-o.from-8)*q(),[mid,half]=creekAt(o,m),side=q()<.5?-1:1,d=q()<.42?(2*q()-1)*half:side*(half*.80+1.55*q()*q()+.1),s=.050+.15*q()**2.2;way.point(m,c.side*(mid+d),p);if(clear(p[0],p[1])<4.6)continue
  const y=r.height(p[0],p[1]),top=creekTop(r.c,way,o,m);at.push(new T.Matrix4().compose(new T.Vector3(p[0],y+s*.18,-p[1]),turn.setFromEuler(e.set((q()-.5)*.6,q()*6.283,(q()-.5)*.6)),new T.Vector3(s*(1+.5*q()),s*(.5+.32*q()),s*(.85+.4*q()))));const wet=smooth(.20,.02,y+s*.5-top),t=(.62+.6*q())*(1-.52*wet),warm=q();tones.push(new T.Color().setRGB(t*(1.02+.16*warm),t,t*(1.06-.20*warm)))}
 if(at.length)nearRows(root,pebble(),at,'Shingle '+Math.round(o.from),low?[{g:cobble(0),to:38}]:[{g:cobble(2),to:10},{g:cobble(1),from:10,to:30},{g:cobble(0),from:30,to:85}],undefined,tones)
}
const cobble=(fine:number)=>{const g=new T.IcosahedronGeometry(1,fine),P=g.getAttribute('position');for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=.84+.34*noise(x*1.3+7,y*1.3+z*.9+3);P.setXYZ(i,x*k,y*k,z*k)}g.deleteAttribute('uv')
 // Round, not cut: every corner shares its light.
 const N=g.getAttribute('normal');for(let i=0;i<P.count;i++){const l=Math.hypot(P.getX(i),P.getY(i)*1.6,P.getZ(i))||1;N.setXYZ(i,P.getX(i)/l,P.getY(i)*1.6/l,P.getZ(i)/l)}return g}
// A block that the ice has carried and the water has worn: a ball with its sides cut off, the edges rounded.
const crag=(fine:number)=>{
 const g=new T.IcosahedronGeometry(1,fine),P=g.getAttribute('position'),q=rand(771),cuts=Array.from({length:11},()=>{const a=q()*6.283,y=q()*1.7-.8,c=Math.sqrt(Math.max(0,1-y*y));return [c*Math.cos(a),y,c*Math.sin(a),.62+.26*q()] as const}),sum=new Map<string,T.Vector3>(),key=(i:number)=>[P.getX(i),P.getY(i),P.getZ(i)].map(e=>e.toFixed(3)).join()
 for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);for(const [a,b,c,d] of cuts){const e=x*a+y*b+z*c-d;if(e>0){x-=a*e*.86;y-=b*e*.86;z-=c*e*.86}}const k=1+.10*(noise(x*2.7+4,y*2.7+z*1.9)-.5)+.05*(noise(x*7+1,z*7+y*5)-.5);P.setXYZ(i,x*k,y*k,z*k)}
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1).sub(a);c.fromBufferAttribute(P,i+2).sub(a);b.cross(c);for(let j=0;j<3;j++){const k=key(i+j),v=sum.get(k);if(v)v.add(b);else sum.set(k,b.clone())}}
 const N=g.getAttribute('normal');for(let i=0;i<P.count;i++){const v=a.copy(sum.get(key(i))!).normalize();N.setXYZ(i,v.x,v.y,v.z)}g.deleteAttribute('uv');return g}
let shingle:T.MeshStandardMaterial|undefined
function pebble(){
 if(shingle)return shingle;const [sheet]=wildSheets()??[null],m=new T.MeshStandardMaterial({color:new T.Color(.205,.200,.190),roughness:.62,name:'Shingle'});shingle=m
 m.onBeforeCompile=s=>{s.uniforms.sheet={value:sheet};s.vertexShader='varying vec3 l_;varying float o_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nl_=position;o_=fract(instanceMatrix[3].x*3.7+instanceMatrix[3].z*7.1);')
  s.fragmentShader=`varying vec3 l_;varying float o_;uniform highp sampler2DArray sheet;${noiseShader}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec4 a=texture(sheet,vec3(l_.xz*.09+l_.y*.07+o_*9.,${layer.cliff}.));float l=dot(a.rgb,vec3(.3,.6,.1))/.40,band=noise(vec2(dot(l_,vec3(2.1,5.3,1.4))+o_*40.,o_*9.));diffuseColor.rgb*=(.45+.62*l)*mix(.72,1.35,band)*mix(vec3(1.),o_>.72?vec3(1.18,.92,.72):o_>.45?vec3(.86,1.,1.04):vec3(1.),.8);}`)}
 m.customProgramCacheKey=()=>'shingle';return m
}
// Still water beside the way is one more piece of the sheet that the river has: it mirrors as the river does.
export function pondSheets(r:Relief,p:number[],along:number[],index:number[]){
 const way=wayOf(r),e:[number,number,number]=[0,0,0]
 for(const o of roomsOf(r.c)){const w=o.pond;if(!w)continue;const y=pondTop(r.c,o),S=w.shore,a=S[0][0]-5,b=S[S.length-1][0]+5,n=Math.ceil((b-a)/3),off0=Math.min(...S.map(v=>v[1]))-1.5,off1=Math.max(...S.map(v=>v[2]))+5,k=14,at=p.length/3
  for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){way.point(a+(b-a)*i/n,w.side*(off0+(off1-off0)*(j/k)**1.4),e);p.push(e[0],y,-e[1]);along.push(0,0);if(i&&j){const t=at+i*(k+1)+j;index.push(t-k-2,t-k-1,t-1,t-1,t-k-1,t)}}}
}
// The surface. Attributes: `run` metres along and across, `deed` how white it is made here, how fast it goes, how near the
// bank, and how steep it falls.
export type Air={key:T.Vector3,fill:number,sun:T.Vector3,clock:T.IUniform<number>,low:boolean}
export function streams(sc:T.Scene,root:T.Object3D,r:Relief,{key,fill,sun,clock,low}:Air){
 const way=wayOf(r),p:[number,number,number]=[0,0,0]
 for(const [no,o] of roomsOf(r.c).entries()){
  const c=o.creek;if(!c?.steps)continue
  // Peat water falls in threads and rings, it does not boil.
  const brown=r.c.land==='heather'
  const dm=low?.95:.42,cols=low?7:15,pos:number[]=[],run:number[]=[],deed:number[]=[],idx:number[]=[],steps=stepsOf(o),rocks=stonesIn(r,o),n=Math.floor((o.to-o.from-4)/dm)
  const spray:number[]=[]
  for(let i=0;i<=n;i++){
   const m=o.from+2+i*dm,[mid,half]=creekAt(o,m),y=creekTop(r.c,way,o,m),end=Math.min(1,(m-o.from)/6,(o.to-m)/6),next=creekTop(r.c,way,o,m+.35),fall=Math.max(0,(y-next)/.35),near=rocks.filter(s=>Math.abs(s.m-m)<5)
   for(let j=0;j<=cols;j++){
    const u=j/cols*2-1,d=u*(half+1.15)*Math.max(.05,end);way.point(m,c.side*(mid+d),p)
    let white=0,lift=0;for(const s of steps){const a=m-s.m,big=s.drop/.30,rag=.8*(noise(d*1.4+s.m,3)-.5);if(a>-.7&&a<9)white=Math.max(white,big**.5*(a<.15?smooth(-.55,.15,a-rag*.3)*.92:Math.exp(-Math.max(0,a-.75+rag)/(1.5+1.3*big))));if(a>.4&&a<5)lift+=.075*big*Math.sin((a-.4)*3.3+d*.8)*Math.exp(-(a-.4)/1.5)}
    // A stone parts the water: a cushion before it, two threads and a slick behind it.
    for(const s of near){const a=m-s.m,e=Math.abs(d-s.d),w=s.s*.62;if(a>-w*2&&a<.1)white=Math.max(white,.66*smooth(w*1.9,w*.9,Math.hypot(a,e)));if(a>=0&&a<4.5)white=Math.max(white,.80*Math.exp(-a/(1.0+1.7*s.s))*smooth(.34,.04,Math.abs(e-w*(.80+.10*a))));if(a>-.6&&a<.5&&e<w*1.5)lift+=.035*smooth(w*1.6,w*.6,Math.hypot(a,e))}
    const bank=smooth(half+.6,half-.35,Math.abs(d));pos.push(p[0],y+lift*bank,-p[1]);run.push(m,d);deed.push(white*(brown?.62:1),.35+1.9*Math.min(1,fall*2.4)+.7*Math.min(1,white),bank,Math.min(1,fall))
    if(!low&&white>.8&&fall>.25&&j%2===0&&i%1===0&&bank>.8)spray.push(p[0],y,-p[1],p[2])
   }
   if(i)for(let j=1;j<=cols;j++){const a=i*(cols+1)+j,b=a-cols-1;idx.push(b-1,b,a-1,a-1,b,a)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('run',new T.Float32BufferAttribute(run,2));g.setAttribute('deed',new T.Float32BufferAttribute(deed,4));g.setIndex(idx);g.computeVertexNormals();{const N=g.getAttribute('normal');for(let i=0;i<N.count;i++)if(N.getY(i)<0)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i))}g.computeBoundingSphere()
  // Which way the water runs, for the slopes of its ripples: along the course, which turns.
  const flow:number[]=[];for(let i=0;i<=n;i++){way.point(o.from+2+i*dm,0,p);for(let j=0;j<=cols;j++)flow.push(Math.cos(p[2]),-Math.sin(p[2]))}g.setAttribute('flow',new T.Float32BufferAttribute(flow,2))
  const e=new T.Mesh(g,water(sc,r,{key,fill,sun,clock,low}));e.name='Stream '+no;e.renderOrder=2;e.userData.far=low?150:300;e.userData.noShadow=true;root.add(e)
  if(spray.length)leaping(root,spray,{key,fill,sun,clock,low},no)
 }
}
function water(sc:T.Scene,r:Relief,{key,fill,sun,clock,low}:Air){
 const sky=(sc.getObjectByName('Cloud layer') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material.uniforms,fog=sc.fog as T.FogExp2|null,{waves,lace}=waterSheets(),peat=r.c.land==='heather',w=r.b.wood,l=.3*w[0]+.59*w[1]+.11*w[2],k=Math.min(1,.06/l)
 const m=new T.ShaderMaterial({name:'Stream',transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,defines:{...(sky?.plate?{SKY:''}:{}),...(low?{PLAIN:''}:{})},
  uniforms:{plate:sky?.plate??{value:null},azimuth:sky?.azimuth??{value:0},bias:sky?.bias??{value:1},gain:sky?.gain??{value:1},key:{value:key},fill:{value:fill},sun:{value:sun},clock,breath,waves:{value:waves},lace:{value:lace},wood:{value:new T.Vector3(w[0]*k,w[1]*k,w[2]*k)},chart:{value:r.map??null},box:{value:r.box},air:{value:fog?.color??new T.Color(.6,.7,.8)},haze:{value:fog?.density??0},body:{value:new T.Vector3(...(peat?[.0125,.0062,.0022]:[.010,.027,.022]) as [number,number,number])}},
  vertexShader:`attribute vec2 run,flow;attribute vec4 deed;varying vec2 run_,flow_;varying vec4 deed_;varying vec3 at3,up3;void main(){run_=run;flow_=flow;deed_=deed;at3=position;up3=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 run_,flow_;varying vec4 deed_;varying vec3 at3,up3;uniform sampler2D plate,waves,lace,chart;uniform vec4 box;uniform float azimuth,bias,gain,clock,fill,haze;uniform vec3 key,sun,wood,air,body;${noiseShader}${windShader}
   vec3 heavens(vec3 d){
    #ifdef SKY
    float t=clamp(asin(clamp(d.y,0.,1.))/1.5707963,0.,1.),e=t/(bias*(1.-t)+1.),u=fract((atan(d.z,d.x)-azimuth)/6.2831853);vec3 x=min(pow(textureLod(plate,vec2(u,max(.004,e)),1.).rgb,vec3(2.2)),.9975);return x/(1.-x)*gain;
    #else
    return air;
    #endif
   }
   void main(){
    vec3 eye=at3-cameraPosition;float dist=length(eye);eye/=dist;vec2 q=run_;float px=length(fwidth(q)),speed=max(.1,deed_.y),fall=clamp(deed_.w,0.,1.),bank=clamp(deed_.z,0.,1.);
    // Two copies of the ripples ride down with the current and take turns, so that nothing is ever drawn out for long.
    vec2 s=vec2(0.);float net=0.,body_=0.,fine_=0.,t0=clock*.55;for(int i=0;i<2;i++){float t=fract(t0+.5*float(i)),k=1.-abs(2.*t-1.);vec2 z=vec2(q.x-(t-.5)*speed*1.85,q.y)+float(i)*vec2(7.3,3.1);z.y+=.10*sin(z.x*1.7+float(i));
     vec4 a=texture2D(waves,z*vec2(.21,.33)),b=texture2D(waves,z.yx*vec2(.83,.57)+.4);s+=k*((a.xy-.502)*.75+(b.yx-.502)*.62);vec2 y=z+.16*(texture2D(lace,z*.21).ba-.5);
     net+=k*(texture2D(lace,y*vec2(.62,1.05)).r*.52+texture2D(lace,y*vec2(1.9,2.7)+.3).r*.48);body_+=k*texture2D(lace,z*vec2(.10,.34)+.31).b;fine_+=k*texture2D(lace,y*vec2(4.7,6.1)).r;}
    s*=(.22+.55*min(1.6,speed))*(1.+1.4*clamp(deed_.x,0.,1.));
    // Where it falls it is drawn into cords, and each cord breaks up on the way down.
    float cord=noise(vec2(q.y*5.1+.6*noise(vec2(q.x*2.,q.y*2.)),(q.x-clock*2.6)*.55))*.6+noise(vec2(q.y*13.,(q.x-clock*3.1)*1.3))*.4;
    vec2 along=flow_,side=vec2(-flow_.y,flow_.x);vec3 n=normalize(normalize(up3)-vec3(along.x*s.x+side.x*s.y,0.,along.y*s.x+side.y*s.y));
    float c=clamp(-dot(eye,n),.02,1.);vec3 r=reflect(eye,n);r.y=abs(r.y)+.02;r=normalize(r);float f=.02+.98*pow(1.-c,5.);
    vec3 sky_=heavens(r);
    // Trees and banks stand round it and take the lower half of the sky.
    float up=r.y/max(.05,length(r.xz)),trees=smoothstep(.62,.18,up+.42*(noise(vec2(atan(r.z,r.x)*9.,up*3.+at3.x*.05))-.5));sky_=mix(sky_,wood*.3183*(key*.36+fill)*(.5+.9*noise(at3.xz*.9+r.xz*5.)),trees*.84);
    float open_=textureLod(chart,(at3.xz-box.xy)/box.zw,0.).b,lum=1.;
    vec3 col=sky_*f;float cover=f;
    // A clear pool: the deeper, the more of its own colour; at the bank one sees the stones as they are.
    float deep=bank*(1.-.75*clamp(speed*.6-.2,0.,1.));vec3 own=body*(key*.30*open_+fill*.55);float thick=${peat?'.90':'.40'}*smoothstep(.05,1.,deep);col+=own*thick*(1.-f);cover=mix(cover,1.,thick*.72);
    {vec3 hv=normalize(sun-eye);float v2=.0032+.010*min(1.,speed);vec2 gl=hv.xz/max(.05,hv.y)-n.xz/max(.2,n.y);float g=exp(-dot(gl,gl)/(2.*v2))/(6.2832*v2);col+=key*min(g*.010,2.4)*open_*(.25+1.2*smoothstep(.45,.75,fine_))*(.18+.82*smoothstep(.35,1.1,speed));}
    float white=clamp(deed_.x,0.,1.),much=clamp(white*1.34+.30*smoothstep(.62,.95,body_)*smoothstep(.4,.9,speed)+.16*(body_-.5),0.,1.25);
    float foam=smoothstep(1.02-.98*much,1.30-.86*much,net*.80+.30*(fine_-.4)+.16*body_);foam=max(foam,smoothstep(.40,.66,cord+.30*white)*smoothstep(.10,.42,fall));
    // Rags of it turn in the pools and gather at the edge.
    foam=max(foam,.60*smoothstep(.80,.95,net*.62+.50*body_+.20*(1.-bank))*smoothstep(.56,.74,noise(vec2(q.x*.21,q.y*.5)+7.)));foam*=smoothstep(.0,.42,bank+.15*(fine_-.5));
    float shade=.58+.55*(fine_*.5+net*.5)+.24*cord*step(.1,fall);vec3 w=vec3(${peat?'.50,.47,.40':'.78,.83,.84'})*.3183*(key*(.52*open_+.06)*(.74+.4*dot(n,sun))+fill*1.05)*shade;
    // Under the foam the water is full of air and glows green.
    float milk=smoothstep(.25,1.,white)*(1.-foam)*.55*bank;col=mix(col,mix(w,w*vec3(${peat?'1.05,.80,.52':'.62,.92,.86'}),.8)*.62,milk);cover=mix(cover,1.,milk*.85);
    col=mix(col,w,foam*.96);cover=mix(cover,1.,foam*.96);
    float edge=smoothstep(0.,.16,bank);col*=edge;cover*=edge;float veil=1.-exp(-pow(haze*dist,2.));col=mix(col,air*cover,veil);
    // At the rim of a triangle a sample can lie outside of it: nothing of that may reach the lens.
    if(!(dot(col,col)<1e6)){col=air*.2;cover=.5;}gl_FragColor=vec4(max(col,vec3(0.)),clamp(cover,0.,1.));
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;return m
}
// Drops that leap where it strikes.
function leaping(root:T.Object3D,at:readonly number[],{key,fill,clock}:Air,no:number){
 const q=rand(911+no),many=Math.min(700,Math.floor(at.length/4)*3),spot=new Float32Array(4*many),own=new Float32Array(4*many),mid=new T.Vector3();for(let i=0;i<many;i++){const k=4*Math.floor(q()*at.length/4);spot.set([at[k]+.3*(q()-.5),at[k+1],at[k+2]+.3*(q()-.5),at[k+3]],4*i);own.set([q(),q(),q(),q()],4*i);mid.add(new T.Vector3(at[k],at[k+1],at[k+2]))}mid.multiplyScalar(1/many)
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,-.5,.5,0,.5,.5,0],3));g.setIndex([0,1,2,1,3,2]);g.setAttribute('spot',new T.InstancedBufferAttribute(spot,4));g.setAttribute('own',new T.InstancedBufferAttribute(own,4));g.instanceCount=many;g.boundingSphere=new T.Sphere(mid,110)
 const m=new T.ShaderMaterial({name:'Drops of the stream',transparent:true,depthWrite:false,uniforms:{clock,key:{value:key},fill:{value:fill}},
  vertexShader:`attribute vec4 spot,own;uniform float clock;varying vec2 p_;varying float a_;void main(){float T_=.34+.30*own.x,u=fract(clock/T_+own.y*7.),t=u*T_,s=.5+1.1*own.z,h=.7+1.5*own.w*own.w;vec3 at=spot.xyz+vec3(cos(spot.w)*s*t+.5*(own.x-.5)*t,h*t-4.9*t*t,-sin(spot.w)*s*t+.5*(own.w-.5)*t),go=mat3(viewMatrix)*vec3(cos(spot.w)*s,h-9.8*t,-sin(spot.w)*s);vec4 v=viewMatrix*vec4(at,1.);vec2 d=normalize(go.xy+vec2(.001));v.xy+=(vec2(d.y,-d.x)*position.x*(.006+.010*own.z)+d*position.y*(.022+.016*length(go.xy)));p_=position.xy*2.;a_=step(spot.y-.05,at.y)*smoothstep(34.,16.,-v.z)*smoothstep(1.,.75,u);gl_Position=a_<.01?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,
  fragmentShader:`varying vec2 p_;varying float a_;uniform vec3 key;uniform float fill;void main(){float a=smoothstep(1.,.2,length(p_))*a_*.8;if(a<.01)discard;gl_FragColor=vec4(vec3(.85,.90,.92)*.3183*(key*.62+fill*1.1),a);
   #include <colorspace_fragment>
  }`})
 m.userData.emitter=true;const e=new T.Mesh(g,m);e.name='Drops of the stream '+no;e.renderOrder=5;e.userData.far=1;e.userData.far=60;e.userData.horizon=true;e.userData.noShadow=true;root.add(e)
}
