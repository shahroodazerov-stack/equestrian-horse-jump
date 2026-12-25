// Dead trunks that stand for thirty years after a fire or a flood: the bark is gone, the wood has turned to silver and
// split along its twist, and where the fire was hottest it is charcoal. Three trunks, each turned and stretched, in a form
// for near by and one for the hillside. In still water each of them stands on its head as well (`mirrored`).
import * as T from 'three'
import {nearRows} from '../cells'
import {rand} from '../mesh'
import {noise} from '../wild-relief'
import {noiseShader} from '../wild-ground'

// `burnt` from 0 to 1, `wet` how high the water stands on it.
export type Snag={x:number,y:number,z:number,h:number,kind:number,turn:number,lean:number,burnt:number,wet?:number}
const {sin,cos,PI}=Math
type V3=[number,number,number]
// Height 10 metres, the foot at nought; attributes: `bark` metres round and up, how far from the trunk.
function trunk(kind:number,fine:boolean){
 const pos:number[]=[],bark:number[]=[],idx:number[]=[],q=rand(5100+kind*97),H=[10,10,8.2][kind],R=[.23,.20,.30][kind],bend=[.30,.55,.18][kind],twist=[.9,-1.3,1.6][kind]
 const tube=(line:readonly V3[],r:readonly number[],n:number,off:number,rough:number,seed:number)=>{
  const base=pos.length/3;let run=0
  for(let i=0;i<line.length;i++){const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=new T.Vector3(Math.abs(d.x)>.8?0:1,0,Math.abs(d.x)>.8?1:0).cross(d).normalize(),w=d.clone().cross(u);if(i)run+=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1],line[i][2]-line[i-1][2])
   for(let j=0;j<=n;j++){const e=j%n/n*2*PI,k=r[i]*(1+rough*(noise(cos(e)*1.6+seed+i*.21,sin(e)*1.6+seed*2+i*.13)-.5)*2);pos.push(line[i][0]+k*(u.x*cos(e)+w.x*sin(e)),line[i][1]+k*(u.y*cos(e)+w.y*sin(e)),line[i][2]+k*(u.z*cos(e)+w.z*sin(e)));bark.push(j/n*2*PI*Math.max(r[0],.05),off?run:line[i][1],off)}
   if(i)for(let j=0;j<n;j++){const a_=base+(i-1)*(n+1)+j;idx.push(a_,a_+1,a_+n+1,a_+1,a_+n+2,a_+n+1)}}
 }
 const at=(y:number):V3=>{const u=y/H;return [bend*sin(u*2.6+kind)*u+.05*sin(y*1.9),y,bend*.7*sin(u*3.4+kind*2)*u]},rad=(y:number)=>R*((1-y/H)**.72*.86+.085+.42*Math.exp(-Math.max(0,y+.1)*2.6))
 const rows=fine?15:5,ys=Array.from({length:rows},(_,i)=>-.5+(H+.5)*(i/(rows-1))**(fine?1.25:1.1)),line=ys.map(at);
 // It broke off in a gale: the top is a splinter.
 tube(line,ys.map((y,i)=>i===rows-1?.012:rad(Math.max(0,y))),fine?11:5,0,.17,kind*3.1)
 if(fine)for(let i=0;i<3;i++){const e=q()*6.28,o=at(H-.55),r=rad(H-.6);tube([[o[0]+r*.5*cos(e),o[1]-.1,o[2]+r*.5*sin(e)],[o[0]+r*cos(e),o[1]+.45+.5*q(),o[2]+r*sin(e)]],[r*.55,.006],4,0,.2,i)}
 // What is left of the boughs: short, bent down, grey, thicker below, and in one of the three a whole side of them.
 const many=fine?[26,34,12][kind]:[8,11,5][kind];for(let i=0;i<many;i++){const u=.20+.76*((i+.6*q())/many),y=u*H*.97,e=kind===1?(q()-.5)*3.6+1:i*2.4+q(),l=(kind===2?.42:1.05)*(1.15-.78*u)*(.35+1.1*q()),o=at(y),r=rad(y)*.8,drop=.15+.5*q()-.45*(u>.7?1:0),a:V3=[o[0]+r*cos(e),y,o[2]+r*sin(e)],m:V3=[o[0]+(r+l*.55)*cos(e+.1),y-drop*l*.35+.05*q(),o[2]+(r+l*.55)*sin(e+.1)],z:V3=[o[0]+(r+l)*cos(e+.2*(q()-.5)),y-drop*l+.10*q(),o[2]+(r+l)*sin(e)],w=(.020+.026*(1-u))*(fine?1:1.5)
  tube(fine?[a,m,z]:[a,z],fine?[w*1.5,w,w*.30]:[w*1.3,w*.4],fine?5:3,1+y,.12,i*1.7)
  // Twigs still hang on some of them.
  if(fine&&kind!==2&&q()<.55)for(let j=0;j<2;j++){const v=.4+.5*q(),s:V3=[a[0]+(z[0]-a[0])*v,a[1]+(z[1]-a[1])*v,a[2]+(z[2]-a[2])*v],g=e+(q()<.5?-1:1)*(.5+.6*q()),k=l*(.25+.3*q());tube([s,[s[0]+k*cos(g),s[1]-k*(.2+.5*q()),s[2]+k*sin(g)]],[.009,.003],3,1+y,.1,j)}}
 // Roots where the soil has gone.
 if(fine)for(let i=0;i<5;i++){const e=i*1.26+q()*.7,l=.55+.5*q();tube([[R*.7*cos(e),.20+.12*q(),R*.7*sin(e)],[(R+l*.45)*cos(e+.1),.03,(R+l*.45)*sin(e+.1)],[(R+l)*cos(e+.25),-.16,(R+l)*sin(e+.25)]],[.11,.075,.03],6,.5,.2,i+9)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('bark',new T.Float32BufferAttribute(bark,3));g.setIndex(idx);g.computeVertexNormals()
 // The seam at the back shares its light.
 void twist;return g
}
const shapes=new Map<string,T.BufferGeometry>()
const shape=(kind:number,fine:boolean)=>{const k=kind+(fine?'f':'n');let g=shapes.get(k);if(!g)shapes.set(k,g=trunk(kind,fine));return g.clone()}
// Colour of the wood at a point: `b_` metres round and up and how far out on a bough, `w_` own number, burnt, water line.
export const silverShader=`
 vec3 silver_(vec3 b_,vec3 w_,float y,out float bump,out float shine){
  vec2 q=vec2(b_.x+y*(.05+.05*sin(w_.x*9.)),y);float grain=noise(vec2(q.x*62.,q.y*2.3+w_.x*40.))*.6+noise(vec2(q.x*150.,q.y*5.))*.4,wide=noise(vec2(q.x*15.,q.y*.55+w_.x*17.)),split_=noise(vec2(q.x*11.+1.7*noise(vec2(q.y*.8,w_.x*5.)),q.y*.42+w_.x*31.)),wide_=fwidth(split_),crack=smoothstep(.09+wide_*1.5,.0,abs(split_-.5))*clamp(.10/(wide_+.02),0.,1.)*step(b_.z,.6);
  vec3 c=mix(vec3(.150,.142,.132),vec3(.475,.462,.435),clamp(.12+.62*wide+.42*grain,0.,1.));c=mix(c,vec3(.30,.215,.135),.55*smoothstep(.60,.78,noise(vec2(q.x*5.,q.y*.7+w_.x*7.))));c*=1.-.78*crack;
  // Charcoal: from the foot up in tongues, and one whole side of some. It breaks into small shining blocks.
  float tongue=y+1.4*(noise(vec2(q.x*4.3,w_.x*13.+y*.16))-.5)*4.,coal=smoothstep(.5,-.5,tongue-w_.y*11.)*step(.02,w_.y);coal=max(coal,smoothstep(.62,.70,noise(vec2(q.x*2.1+w_.x*21.,y*.21)))*step(.35,w_.y));coal*=mix(1.,.55,step(.6,b_.z));
  vec2 k=q*vec2(31.,19.)+vec2(noise(q*9.),noise(q*9.+5.))*2.6+vec2(noise(q*23.),noise(q*23.+3.))*.8;vec2 f=abs(fract(k+vec2(.5*step(1.,mod(k.y,2.)),0.))-.5);float block=smoothstep(.34,.50,max(f.x,f.y))*(.35+.65*noise(q*4.+w_.x*9.));vec3 black=mix(vec3(.024,.022,.022),vec3(.005),block)*(.5+1.*grain);
  // The edge of the burn is brown, and ash clings above it.
  c=mix(c,vec3(.115,.070,.040),.7*smoothstep(0.,.5,coal)*smoothstep(1.,.5,coal));c=mix(c,black,smoothstep(.35,.8,coal));
  if(w_.z>0.){float s=y-w_.z;c*=mix(.34,1.,smoothstep(-.02,.34,s+.12*(grain-.5)));c=mix(c,vec3(.055,.070,.022),.7*smoothstep(.16,.02,abs(s-.07))*wide);}
  c*=mix(.55,1.,smoothstep(-.1,.7,y));bump=grain*.5-crack*1.6-block*coal*.8;shine=coal;return c;}
`
let wood:T.MeshStandardMaterial|undefined
export function silver(){
 if(wood)return wood;const m=new T.MeshStandardMaterial({roughness:.82,name:'Silver wood'});wood=m
 m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 bark;varying vec3 bark_,inst_;varying float y_;\n'+s.vertexShader.replace('#include <color_vertex>','inst_=vec3(0.,0.,0.);\n#ifdef USE_INSTANCING_COLOR\ninst_=instanceColor;\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\nbark_=bark;y_=position.y;\n#ifdef USE_INSTANCING\ny_*=length(instanceMatrix[1].xyz);\n#endif')
  s.fragmentShader=`varying vec3 bark_,inst_;varying float y_;${noiseShader}${silverShader} float bump0,coal0;\n`+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=silver_(bark_,inst_,y_,bump0,coal0);')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.84,.50,coal0);')
   .replace('#include <normal_fragment_maps>',`{float near_=smoothstep(13.,3.,length(vViewPosition));vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 a=cross(py,normal),b=cross(normal,px);float det=dot(px,a);vec2 d=vec2(dFdx(bump0),dFdy(bump0))*.007*near_;normal=normalize(abs(det)*normal-sign(det)*(d.x*a+d.y*b));}`)}
 m.customProgramCacheKey=()=>'silver wood';return m
}
const matrixOf=(s:Snag)=>new T.Matrix4().compose(new T.Vector3(s.x,s.y,s.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),s.turn).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),s.lean)),new T.Vector3(Math.max(.55,s.h/10),s.h/10,Math.max(.55,s.h/10)))
const toneOf=(s:Snag)=>new T.Color().setRGB((s.x*.37+s.z*.71)%1<0?(s.x*.37+s.z*.71)%1+1:(s.x*.37+s.z*.71)%1,s.burnt,s.wet??0)
export function raiseSnags(root:T.Object3D,list:readonly Snag[],low:boolean,name='Silver trunks'){
 for(const kind of [0,1,2]){const own=list.filter(s=>s.kind===kind);if(own.length)nearRows(root,silver(),own.map(matrixOf),`${name} ${kind}`,low?[{g:shape(kind,false),to:190}]:[{g:shape(kind,true),to:30},{g:shape(kind,false),from:30,to:330}],{g:shape(kind,false),to:90,near:30},own.map(toneOf))}
}
// THE SAME THINGS UPSIDE DOWN. A body over still water is drawn once more with its height turned over, and every point of
// it asks where its ray went through the surface: there it is hidden by what stands before the water, and there it ends at
// the shore. No second look at the land is needed, only these few bodies again. `shore` is the map of heights.
export type Glass={level:number,relief:T.Texture,box:T.Vector4,cells:T.Vector2,key:T.Vector3,fill:number,sun:T.Vector3,clock:T.IUniform<number>}
export function glass({level,relief,box,cells,key,fill,sun,clock}:Glass,colour:'silver'|'vertex'){
 const m=new T.ShaderMaterial({name:'Mirrored '+colour,transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:colour==='vertex',uniforms:{level:{value:level},relief_:{value:relief},box:{value:box},cells:{value:cells},key:{value:key},fill:{value:fill},sun:{value:sun},clock},
  vertexShader:`${colour==='silver'?'attribute vec3 bark;varying vec3 bark_;varying float y_;':''}varying vec3 at3,n_,c_;uniform float level,clock;
   void main(){vec4 w=vec4(position,1.);vec3 n=normal;c_=vec3(1.);
   #ifdef USE_INSTANCING
   w=instanceMatrix*w;n=mat3(instanceMatrix)*n;
   #endif
   #ifdef USE_INSTANCING_COLOR
   c_=instanceColor;
   #endif
   ${colour==='silver'?'bark_=bark;y_=position.y;\n#ifdef USE_INSTANCING\ny_*=length(instanceMatrix[1].xyz);\n#endif':'c_*=color;'}
   w=modelMatrix*w;n_=normalize(mat3(modelMatrix)*n);w.y=2.*level-w.y;at3=w.xyz;
   // Water that is never quite still sways what hangs in it, more the further down.
   float deep=max(0.,level-w.y);w.xz+=.020*deep*vec2(sin(clock*1.1+w.y*3.1),cos(clock*.9+w.y*2.3))+.010*min(deep,3.)*sin(clock*2.3+w.y*11.);at3=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 at3,n_,c_;${colour==='silver'?'varying vec3 bark_;varying float y_;':''}uniform sampler2D relief_;uniform vec4 box;uniform vec2 cells;uniform float level,fill,clock;uniform vec3 key,sun;uniform mat4 projectionMatrix;${noiseShader}${colour==='silver'?silverShader:''}
   void main(){
    if(at3.y>level+.01)discard;vec3 ray=at3-cameraPosition;float t=(level-cameraPosition.y)/min(-1e-4,ray.y);vec3 p=cameraPosition+ray*t;if(cameraPosition.y<level)discard;
    vec2 uv=(p.xz-box.xy)/box.zw;float bed=texture2D(relief_,(uv*(cells-1.)+.5)/cells).r,shore=smoothstep(.0,.05,level-bed);if(shore<.01)discard;
    vec4 c4=projectionMatrix*viewMatrix*vec4(p.x,p.y+.012,p.z,1.);gl_FragDepth=clamp(c4.z/c4.w*.5+.5,0.,1.);
    float c=clamp(-normalize(ray).y,.02,1.),f=.03+.97*pow(1.-c,4.4),gust=noise(p.xz*vec2(.31,.9)+clock*vec2(.10,.05));
    ${colour==='silver'?'float b0,s0;vec3 col=silver_(bark_,c_,y_,b0,s0);':'vec3 col=c_;'}
    vec3 n=normalize(gl_FrontFacing?n_:-n_);col*=.3183*(key*(.16+.62*max(0.,dot(n,sun)))+fill*(.7+.3*n.y));
    gl_FragColor=vec4(col,min(.96,f*1.35)*shore*mix(1.,.62,smoothstep(.62,.82,gust)));
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;return m
}
export function mirrorSnags(root:T.Object3D,list:readonly Snag[],o:Glass,far:number){
 const m=glass(o,'silver');for(const kind of [0,1,2]){const own=list.filter(s=>s.kind===kind);if(!own.length)continue;const e=new T.InstancedMesh(shape(kind,true),m,own.length);own.forEach((s,i)=>{e.setMatrixAt(i,matrixOf(s));e.setColorAt(i,toneOf(s))});e.name='Silver trunks in the water '+kind;e.renderOrder=3;e.computeBoundingSphere();e.userData.far=far;e.userData.noShadow=e.userData.horizon=true;root.add(e)}
}
