// Standing grass around the horse and the lens. Cards never move in the
// world: the vertex shader wraps a fixed pattern around the view, so no
// buffer is written while riding. Each root reads the tint and the wear
// of the ring below it, and folds away under the latest hoofprints.
import * as T from 'three'
import {rand} from './mesh'
import {bendAt} from './turf'
import type {Impression} from './footing'
import type {Ground} from './ground-scan'
import type {Course} from '../content/courses'
import {wake,wakeShader} from './wake'
import {turfShader,turfUniforms} from './nature/show-turf'
import {breath,windShader} from './nature/wind'
import {drawable} from './view/drawable'

const prints=20
let image:HTMLImageElement|undefined,cards:T.Texture|undefined
export async function loadBlades(){
 try{const img=new Image();img.src='./footing/blades.webp';await drawable(img);image=img}catch{/* The scanned floor stands alone. */}
}
// Where the blades stand: a flat ring with its own map, or rolling
// country with a mask of the trail. The snippets run once per blade.
type LayerSpec={span:number,density:number,wide:number,solid?:number,widthScale?:number,pixScale?:number}
type Site={uniforms:Record<string,T.IUniform>,declare:string,place:string,key:string,height:number,layers:LayerSpec[],dispose:T.Texture[],short?:boolean,wild?:readonly string[]}
export type Lawn={update:(s:Float32Array,camera:T.Vector3)=>void,clear:()=>void,meshes:T.Mesh[]}
export function lawn(sc:T.Scene,ring:T.Texture,g:Pick<Ground,'width'|'length'|'mid'|'colour'|'base'|'sward'|'mower'>,
 grows:(x:number,z:number)=>number,records:Impression[],low:boolean,sun:T.Vector3){
 // Blade length over the ring, four samples to a metre.
 const mw=g.width*4+1,mh=g.length*4+1,cover=new Uint8Array(mw*mh)
 for(let j=0;j<mh;j++)for(let i=0;i<mw;i++)cover[j*mw+i]=Math.round(255*Math.min(1,Math.max(0,grows(i*.25-g.width/2,j*.25-g.length/2+g.mid))))
 const map=new T.DataTexture(cover,mw,mh,T.RedFormat)
 map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
 // Not more than this: every blade near him has 14 triangles. With 165 a square metre Calgary was built of 2.09 million, and
 // one picture of St. Gallen drew 2.25. Half as many and twice as wide was tried: up close the lawn went flat and pale.
 // Performance has fewer and wider ones. The roots outside the picture end early in the shader below.
 return blades(sc,{height:.056,key:'ring',dispose:[map],short:true,
  layers:low
   ?[{span:9,density:18,wide:.17,solid:6,widthScale:1.38,pixScale:1.38}]
   :[{span:11,density:130,wide:.126,solid:14},{span:27,density:50,wide:.125,solid:5}],
  uniforms:{ring:{value:ring},cover:{value:map},extent:{value:new T.Vector3(g.width,g.length,g.mid)},lawnTint:{value:new T.Vector3(...g.base.map(v=>1/v))},...turfUniforms(g.sward!,g.mower!,sun)},
  declare:`#define STANDS_
   uniform sampler2D ring,cover;uniform vec3 extent;uniform vec3 lawnTint;
   float groundNoise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);
    return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
   }
   ${turfShader}`,
  place:`
   // The same torn outline as the ground underneath.
   vec2 q=vec2(at.x,-at.y);
   vec2 torn=(vec2(groundNoise(q*2.3),groundNoise(q*2.3+17.))-.5)*.62+(vec2(groundNoise(q*8.7+3.),groundNoise(q*8.7+29.))-.5)*.24;
   vec2 look_=vec2(at.x+torn.x,at.y-torn.y);
   tall=textureLod(cover,(look_-vec2(0.,extent.z))/extent.xy+.5,0.).r;
   tall*=step(abs(at.x),extent.x*.5-.05)*step(abs(at.y-extent.z),extent.y*.5-.05);
   lawnBase=swardAt(q,textureLod(ring,vec2(look_.x/extent.x+.5,.5-(look_.y-extent.z)/extent.y),1.6).rgb*lawnTint);
   // The roller laid them over, and an old pasture grows in tufts.
   combed=layAt(at,1.);
   tall*=1.+turfWay.z*.9*(groundNoise(q*1.7)-.42);
   vec3 eye_=normalize(vec3(cameraPosition.xz-at,max(.2,cameraPosition.y)));
   lawnBase*=napTint(at,eye_,1.)*(1.+.24*turfWay.z);
   // Ridden down, and gone where a hoof has cut the sod.
   {vec4 tread=treadAt(at);tall*=1.-.45*tread.x-.25*tread.w;if(tall>.05&&tread.x+tread.w>.05){vec4 hoof=hoofAt(at,tread,0.);tall*=(1.-.92*hoof.x)*(1.-.60*hoof.y);}}
   // Seen from straight above a blade is a point.
   tall*=1.-smoothstep(.80,.96,eye_.z);
  `},records,low,sun)
}
// Grass across the open course, kept clear of the galloping lane.
export function meadow(sc:T.Scene,c:Course,room:(x:number,v:number)=>number,records:Impression[],low:boolean,sun:T.Vector3){
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
 for(const [x,v] of c.route){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,-v);z1=Math.max(z1,-v)}
 x0-=30;z0-=30;x1+=30;z1+=30
 const cell=1.5,w=Math.ceil((x1-x0)/cell),h=Math.ceil((z1-z0)/cell),data=new Uint8Array(w*h).fill(255)
 // Only the cells beside the lane need a distance.
 const seen=new Set<number>()
 for(const [x,v] of c.route)for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++)seen.add((Math.floor((-v-z0)/cell)+j)*w+Math.floor((x-x0)/cell)+i)
 for(const g of c.g)for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++)seen.add((Math.floor((-g.p[1]-z0)/cell)+j)*w+Math.floor((g.p[0]-x0)/cell)+i)
 for(const k of seen)if(k>=0&&k<data.length)data[k]=Math.round(255*Math.min(1,room(x0+(k%w+.5)*cell,-(z0+(Math.floor(k/w)+.5)*cell))))
 const map=new T.DataTexture(data,w,h,T.RedFormat);map.unpackAlignment=1
 map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
 return blades(sc,{height:.17,key:'field',dispose:[map],
  layers:low?[{span:13,density:34,wide:.20},{span:32,density:7,wide:.30}]:[{span:17,density:58,wide:.24},{span:52,density:14,wide:.36}],
  uniforms:{lane:{value:map},laneBox:{value:new T.Vector4(x0,z0,w*cell,h*cell)}},
  declare:`uniform sampler2D lane;uniform vec4 laneBox;
   float hash2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),f.x),mix(hash2(i+vec2(0.,1.)),hash2(i+1.),f.x),f.y);}`,
  place:`
   vec2 laneAt=(at-laneBox.xy)/laneBox.zw;
   float clear=textureLod(lane,laneAt,0.).r;
   float v=-at.y;
   ground=2.7*sin(at.x*.016)*cos(v*.011)+1.9*sin(v*.022)+.43*sin((at.x+v)*.045);
   float rich=soft(at*.09)*.5+soft(at*.41)*.3+soft(at*1.9)*.2;
   tall=smoothstep(.12,.9,clear)*(.34+1.15*smoothstep(.3,.75,rich));
   float ripe=smoothstep(.35,.7,soft(at*.13+9.)*.6+soft(at*.8)*.4);
   lawnBase=mix(vec3(.105,.140,.040),vec3(.290,.240,.140),ripe*.8);
  `},records,low,sun)
}
// Short grass near the lens, blade by blade. Each root carries a bunch of
// leaves, each leaf one long triangle with a lean, an age and a green of its own.
function standBlades(sc:T.Scene,site:Site,{span,density,blades,widthScale=1,pixScale,mid}:{span:number,density:number,blades:number,widthScale?:number,pixScale?:number,mid:boolean},meshes:T.Mesh[],centres:T.Vector2[],steps:T.Vector4[],low:boolean,sun:T.Vector3,clock:T.IUniform<number>){
 const n=Math.round(span*span*density),r=rand(5101+(mid?1:0)),geo=new T.InstancedBufferGeometry(),at:number[]=[],index:number[]=[],root=new Float32Array(n*4)
 for(let b=0;b<blades;b++){const k=at.length/3;at.push(-1,0,b,1,0,b,0,1,b);index.push(k,k+1,k+2)}
 for(let i=0;i<n;i++)root.set([((i*.7548776662+r()*.004)%1)*span,((i*.5698402910+r()*.004)%1)*span,r()*Math.PI*2,r()],4*i)
 geo.setAttribute('position',new T.Float32BufferAttribute(at,3));geo.setIndex(index);geo.setAttribute('root',new T.InstancedBufferAttribute(root,4));geo.instanceCount=n
 const centre=new T.Vector2(),pix={value:.001},mat=new T.MeshLambertMaterial({side:T.DoubleSide});centres.push(centre)
 // Unified per-layer uniform parameters so near, mid, and low tiers share 1 shader program.
 const uBlade0={value:new T.Vector4(span,blades,.60/Math.sqrt(density),site.height)}
 const uBlade1={value:new T.Vector4(.0021*widthScale,pixScale??(low?1.25:.92),low?1:0,mid&&!low?1:0)}
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,site.uniforms,{centre:{value:centre},steps:{value:steps},toSun:{value:sun.clone().normalize()},pix,uBlade0,uBlade1,breath,uClock:clock})
  shader.vertexShader=`attribute vec4 root;uniform vec2 centre;uniform float pix,uClock;uniform vec3 toSun;uniform vec4 uBlade0,uBlade1;uniform vec4 steps[${prints}];varying vec3 lawnBase;varying float bladeUp,bladeSide,bladeFar,bladeBack;
   ${windShader}
   ${site.declare}
  `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
   float span=uBlade0.x;vec2 at=root.xy+span*floor((centre-root.xy)/span+.5);vec2 away=at-centre;
   float tall=1.,ground=0.,combed=0.,b_=position.z,t_=position.y;bladeUp=t_;bladeSide=position.x;
   vec3 made=vec3(0.,-50.,0.),objectNormal=vec3(0.,1.,0.);lawnBase=vec3(0.);bladeFar=0.;bladeBack=1.;
   float edge=1.-smoothstep(span*.30,span*.495,length(away));
   // Exact per-root view-frustum cull before running sward texture fetches & 20-hoofprint loop.
   vec4 cp_=projectionMatrix*viewMatrix*vec4(at.x,.04,at.y,1.);
   bool onScreen_=edge>.001&&cp_.w>-.45&&(cp_.w<=0.||(abs(cp_.x)<=cp_.w*1.18+.60&&abs(cp_.y)<=cp_.w*1.25+.60));
   if(onScreen_){
    float phi=2.399963*b_+root.z;vec2 o_=vec2(cos(phi),sin(phi)),off_=o_*sqrt((b_+.5)/uBlade0.y)*uBlade0.z;
    vec4 h_=fract(sin(vec4(b_*3.17+root.w*61.3,b_*1.73-root.w*17.9+2.,b_*2.9+root.z*7.,b_*.71+root.z*23.))*vec4(4375.85,2215.47,3571.13,5113.71));
    ${site.place}
    tall*=step(root.w*.92+.04*h_.x,edge)*smoothstep(0.,.25,edge);
    ${gone('root.w*.92+.04*h_.x')}
    if(tall>=.06){
     float load=0.;vec2 push=vec2(0.);at+=off_;
     for(int i=0;i<${prints};i++){vec2 d=at-steps[i].xy;float w=(1.-smoothstep(.045,.115,length(d)))*steps[i].z;if(w>load){load=w;push=d;}}
     // Now and then a leaf that the mower missed. Some lie flat.
     float len=uBlade0.w*tall*(.62+.62*h_.x+.55*step(.965,h_.w))*(1.-.80*load),dead=step(h_.y*.9+.1*h_.x,.045),flat_=step(.88,h_.z);
     vec2 B_=layDir*combed*.95+(h_.yz-.5)*1.15+o_*.30;B_*=1.+1.4*flat_;B_+=push*load*9.;
     // Subtle GPU vertex-shader breeze sway on mown tips.
     float g_=gustAt(at,uClock);B_+=breath.xy*g_*.16*(1.+.3*sin(uClock*2.4+h_.x*6.283));
     float A_=min(length(B_),1.36);B_/=max(length(B_),.001);
     float an=A_*(.45+.55*t_);vec3 T_=vec3(B_.x*sin(an),cos(an),B_.y*sin(an)),stem=vec3(at.x,ground-.003,at.y)+T_*len*t_;
     vec3 look_e=cameraPosition-stem;float far_=length(look_e);look_e/=far_;vec3 W_=normalize(cross(look_e,T_)+vec3(1e-4,0.,0.));
     float w_=max(uBlade1.x*(.75+.6*h_.w)${low?'*mix(1.,1.28,smoothstep(2.2,9.,far_))':''},.5*pix*far_*uBlade1.y);
     made=stem+W_*position.x*w_;
     // Seven metres off a pale tip is one dot among dark ones, and a lawn full of them glitters like confetti. So with the distance every blade takes the colour of its ground.
     bladeFar=smoothstep(3.5,10.,far_);
     float varShade=mix(.68+.60*h_.z,.42+1.02*h_.z*h_.z+.2*h_.z,uBlade1.w);
     lawnBase*=mix(mix(vec3(.78,.91,.92),vec3(1.18,1.07,.92),h_.y)*varShade,vec3(.88+.14*h_.z),.85*bladeFar);
     lawnBase=mix(lawnBase,dot(lawnBase,vec3(.3,.6,.1))*vec3(2.05,1.62,.78),dead);lawnBase*=1.-.35*load;
     // Against the sun the ground they stand on is lit through its leaves. The last blades before it were black ticks on that.
     bladeBack=1.+max(0.,-dot(normalize(look_e.xz+1e-4),toSun.xz))*(1.-look_e.y*look_e.y)*mix(.10,.85,smoothstep(4.2,8.,far_));
     vec3 N_=normalize(cross(T_,W_));N_*=N_.y<0.?-1.:1.;
     // Leaves that the mower laid towards a low sun lie in light all the same: it comes through them, and from those beside them. By
     // their angle alone one stripe of the mower was black and the next one yellow.
     float r_=toSun.y/max(length(toSun.xz),.05),even_=mix(min(1.,.1+r_),1.,turfCalm);N_.xz*=min(1.,.12+.72*r_)*even_;objectNormal=normalize(N_*.55+vec3(0.,.75,0.)+W_*position.x*.30*even_);
    }
   }
  `).replace('#include <begin_vertex>','vec3 transformed=made;')
  shader.fragmentShader='varying vec3 lawnBase;varying float bladeUp,bladeSide,bladeFar,bladeBack;uniform vec3 toSun;uniform vec4 uBlade1;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   // The feet stand in the shade of the others, the tips in the sun.
   vec3 nearTone=mix(.36,2.02,smoothstep(0.,.85,bladeUp))*vec3(.98,.97,1.27);
   vec3 midTone=mix(mix(.80,2.05,smoothstep(0.,.7,bladeUp))*vec3(1.02,.98,1.34),vec3(mix(.92,1.18,bladeUp)),.85*bladeFar);
   vec3 lowTone=vec3(mix(.66,1.00,bladeUp));
   vec3 bladeTone=mix(mix(nearTone,midTone,uBlade1.w),lowTone,uBlade1.z);
   diffuseColor=vec4(lawnBase*bladeTone,1.);
  `).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   float through=pow(max(0.,dot(normalize(vViewPosition),-normalize((viewMatrix*vec4(toSun,0.)).xyz))),2.5);
   reflectedLight.directDiffuse*=vec3(bladeBack)+through*bladeUp*(1.-.7*bladeFar)*vec3(.80,.72,.24);
   reflectedLight.indirectDiffuse*=mix(.58+.66*bladeUp,.45+.6*bladeUp,uBlade1.z);
  `)
 }
 mat.customProgramCacheKey=()=>'show-blades-uber-'+site.key+low
 const m=new T.Mesh(geo,mat);m.name=mid?'Distant blades':'Standing blades';m.frustumCulled=false;m.renderOrder=3;m.receiveShadow=true;m.castShadow=false;m.userData.noShadow=true
 dots(m,pix)
 sc.add(m);meshes.push(m)
}
// From the stand a blade is narrower than a dot of the picture. What is still drawn there speckles, and the
// horse rides on a rug with a round edge. So they go, one after the other, and the photograph of the lawn stays.
// A long lens does not bring them back: then the rug would lie in the middle of the picture.
const gone=(own:string)=>`{float dot_=max(pix,.00095)*length(cameraPosition-vec3(at.x,0.,at.y));tall*=step(${own},1.-smoothstep(.0085,.0175,dot_));}`
const dots=(m:T.Mesh,pix:{value:number})=>{m.onBeforeRender=(gl,_,lens)=>{const c=lens as T.PerspectiveCamera;if(!c.isPerspectiveCamera)return;const target=gl.getRenderTarget();pix.value=2/(c.projectionMatrix.elements[5]*Math.max(1,target?target.height:gl.domElement.height))}}
function blades(sc:T.Scene,site:Site,records:Impression[],low:boolean,sun:T.Vector3):Lawn|undefined{
 if(!image||typeof document==='undefined')return
 if(!cards){
  cards=new T.Texture(image);cards.anisotropy=4;cards.needsUpdate=true
  cards.minFilter=T.LinearMipmapLinearFilter
 }
 const {layers,height}=site
 const steps=Array.from({length:prints},()=>new T.Vector4(0,0,0,0))
 const meshes:T.Mesh[]=[],centres:T.Vector2[]=[],clock={value:0}
 layers.forEach(({span,density,wide,solid,widthScale,pixScale},layer)=>{
  if(solid){standBlades(sc,site,{span,density,blades:solid,widthScale,pixScale,mid:layer>0},meshes,centres,steps,low,sun,clock);return}
  const n=Math.round(span*span*density),r=rand(5101+layer)
  const geo=new T.InstancedBufferGeometry()
  // Near cards keep a hinge halfway up; distant outer-ring cards use 2-tri flat quads.
  geo.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,.5,0,.5,.5,0,-.5,1,0,.5,1,0],3))
  geo.setIndex(layer>0?[0,1,4,1,5,4]:[0,1,2,1,3,2,2,3,4,3,5,4])
  const root=new Float32Array(n*4),look=new Float32Array(n*4)
  // A low discrepancy sequence spaces the roots evenly.
  for(let i=0;i<n;i++){
   root.set([((i*.7548776662+r()*.004)%1)*span,((i*.5698402910+r()*.004)%1)*span,r()*Math.PI*2,r()],4*i)
   look.set([Math.floor(r()*4),.72+.56*r(),(r()-.5)*.9,.86+.28*r()],4*i)
  }
  geo.setAttribute('root',new T.InstancedBufferAttribute(root,4))
  geo.setAttribute('look',new T.InstancedBufferAttribute(look,4))
  geo.instanceCount=n
  const centre=new T.Vector2(),pix={value:.001};centres.push(centre)
  const mat=new T.MeshLambertMaterial({map:cards,side:T.DoubleSide,alphaTest:low?.4:.34})
  mat.alphaToCoverage=!low
  const uCard0={value:new T.Vector4(span,wide,height,layer>0?0:1)}
  const uCard1={value:new T.Vector4(low?1:0,site.wild?(low?.20:.42):.55,low&&site.height>.1?1:0,0)}
  mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,site.uniforms,{centre:{value:centre},steps:{value:steps},toSun:{value:sun.clone().normalize()},pix,uCard0,uCard1,breath,uClock:clock})
   shader.vertexShader=`
    attribute vec4 root,look;
    uniform vec2 centre;uniform float pix,uClock;uniform vec4 uCard0,uCard1;uniform vec4 steps[${prints}];
    varying vec3 lawnBase;varying float bladeUp;${site.wild?'varying float lawnAge;':''}
    ${windShader}
    ${site.declare}
   `+shader.vertexShader.replace('#include <uv_vertex>',`
    vec2 card=vec2(mod(look.x,2.),floor(look.x*.5));
    vMapUv=vec2((card.x+uv0().x)*.5,(1.-card.y+uv0().y)*.5);
    bladeUp=position.y;
   `).replace('void main() {','vec2 uv0(){return vec2(position.x+.5,position.y);}\nvoid main() {').replace('#include <beginnormal_vertex>',`
    // Light falls on the lawn as a whole, not on each paper-thin card.
    ${site.short?'// A low sun would light one card and leave the next one black, so short grass leans less.\n    vec3 objectNormal=normalize(vec3(.09*sin(root.z),1.,.09*cos(root.z)));':'vec3 objectNormal=normalize(vec3(.28*sin(root.z),1.,.28*cos(root.z)));'}
   `).replace('#include <begin_vertex>',`
    float span=uCard0.x;
    vec2 at=root.xy+span*floor((centre-root.xy)/span+.5);
    vec2 away=at-centre;
    float tall=1.,ground=0.;${site.short?'float combed=0.;':''}
    ${site.place}
    float edge=1.-smoothstep(span*.34,span*.49,length(away));
    tall*=step(root.w,.25+.75*edge)*edge;
    ${site.short?gone('root.w*.96'):''}
    float load=0.;vec2 push=vec2(0.);
    if(uCard0.w>.5){
     for(int i=0;i<${prints};i++){
      vec2 d=at-steps[i].xy;float q=1.-smoothstep(.045,.115,length(d));
      float w=q*steps[i].z;if(w>load){load=w;push=d;}
     }
    }
    float h=uCard0.z*look.y*tall*(1.-.88*load);
    float c=cos(root.z),s=sin(root.z);
    float g_=gustAt(at,uClock);
    float lean=(look.z*.55+.22*sin(at.x*3.1+at.y*1.7))*position.y*h+load*.05*position.y;
    vec2 gustPush=breath.xy*g_*position.y*h*(.28+.12*sin(uClock*2.2+at.x*.9+at.y*.7));
    vec3 transformed=vec3(at.x+c*position.x*uCard0.y-s*lean+push.x*load*.5*position.y+gustPush.x,ground+h*position.y-.004,at.y+s*position.x*uCard0.y+c*lean+push.y*load*.5*position.y+gustPush.y);
    ${site.short?'transformed.xz+=layDir*combed*.55*position.y*h;transformed.y-=.14*abs(combed)*position.y*h;':''}
    ${site.uniforms.wake?'{vec2 b_=bow(at)*position.y*h*1.5;transformed.xz+=b_;transformed.y-=dot(b_,b_)/max(h,.05)*.45;}':''}
    if(tall<.06)transformed=vec3(0.,-50.,0.);
    lawnBase*=look.w*(1.-.35*load);
   `)
   shader.fragmentShader='varying vec3 lawnBase;varying float bladeUp;uniform vec3 toSun;uniform vec4 uCard1;\n'+(site.wild?`varying float lawnAge;const vec3 lawnDry=vec3(${site.wild.join(',')});\n`:'')+shader.fragmentShader.replace('#include <map_fragment>',`
    vec4 leaf=texture2D(map,vMapUv);
    // Hold the coverage of thin leaves in the smaller mip levels.
    leaf.a*=1.+max(0.,.5*log2(max(1.,dot(fwidth(vMapUv*vec2(1024.,512.)),vec2(.5)))))*uCard1.y;
    if(uCard1.z>.5){
     // Without several samples a small card would fill up to a solid mat. Cut the
     // outline of the tuft as separate pointed blades of unequal height.
     float k_=vMapUv.x*18.+1.3*bladeUp*sin(vMapUv.x*37.),i_=floor(k_),c_=abs(fract(k_)-.5)*2.,h_=.50+.50*fract(sin(i_*91.7)*437.5);leaf.a*=smoothstep(-.12,.16,(1.-bladeUp/h_)*1.25-c_);
    }
    ${site.wild?`// Every blade has its own age: fresh, ripe or straw. The feet stand in each other's shade.
    vec3 hue_=leaf.rgb/max(.02,dot(leaf.rgb,vec3(.3,.6,.1)));float dry_=clamp((hue_.r-1.02)*2.6+.42*lawnAge+.25*bladeUp*bladeUp,0.,1.);
    leaf.rgb=mix(leaf.rgb,vec3(dot(leaf.rgb,vec3(.3,.6,.1))),.45);vec3 lawnTone=mix(lawnBase,lawnDry,dry_*.72)*(.40+.82*smoothstep(-.05,.85,bladeUp));`:site.short?`// The scan holds dead and pale leaves. In a kept lawn they stand out less.
    float grey_=dot(leaf.rgb,vec3(.3,.6,.1));leaf.rgb=mix(vec3(mix(.180,grey_,mix(.36,.10,uCard1.x))),leaf.rgb,mix(.14,.05,uCard1.x))*mix(1.80,1.95,uCard1.x);vec3 lawnTone=lawnBase*(mix(.64,.84,uCard1.x)+mix(.52,.18,uCard1.x)*bladeUp);`:'vec3 lawnTone=lawnBase;'}
    diffuseColor=vec4(lawnTone*leaf.rgb*2.1,leaf.a);
   `).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    // Leaves between the lens and the sun glow with transmitted light.
    float through=pow(max(0.,dot(normalize(vViewPosition),-normalize((viewMatrix*vec4(toSun,0.)).xyz))),2.5);
    reflectedLight.directDiffuse*=vec3(1.)+through*bladeUp*${site.short?'vec3(.62,.56,.18)':'vec3(1.5,1.35,.5)'};
    reflectedLight.indirectDiffuse*=.7+.3*bladeUp;
    ${site.short?'// A wet leaf stands on edge. It does not mirror the sky as a flat field would.\n    normal=normalize(normal+1.1*normalize(vViewPosition));':''}
   `)
  }
  mat.customProgramCacheKey=()=>'lawn-uber-'+site.key
  const m=new T.Mesh(geo,mat)
  m.name=layer?'Distant blades':'Standing blades';m.frustumCulled=false;m.renderOrder=3;m.receiveShadow=true;m.castShadow=false
  m.userData.noShadow=true;if(site.short)dots(m,pix)
  sc.add(m);meshes.push(m)
 })
 ;(meshes[0].material as T.Material).addEventListener('dispose',()=>site.dispose.forEach(t=>t.dispose()))
 return {meshes,clear(){for(let i=0;i<prints;i++)steps[i].set(0,0,0,0)},update(s,camera){
  clock.value=s[0]/120
  // Cover the ground between the lens and the horse.
  const dx=camera.x-s[1],dz=camera.z+s[2]
  const d=Math.hypot(dx,dz),invD=1/Math.max(d,.01)
  for(let i=0;i<centres.length;i++){
   // Farther from the lens than this a blade is finer than a pixel: with the horse far away they stand before the lens.
   const reach=Math.min(d*(i?.5:.38),(i?.33:.28)*layers[i].span)*invD,off=Math.max(0,d*(1-reach)-(i?9:7))*invD
   centres[i].set(s[1]+dx*(reach+off),-s[2]+dz*(reach+off))
  }
  let n=0
  for(let i=records.length-1;i>=0&&n<prints;i--){
   const m=records[i]
   if(m.tick>s[0]+1)continue
   if(Math.hypot(m.x-s[1],m.v-s[2])>7)break
   steps[n++].set(m.x,-m.v,Math.min(1,1.25*bendAt(m,s[0])),m.dir)
  }
  for(;n<prints;n++)steps[n].set(0,0,0,0)
 }}
}

// Blades of a cross-country landscape: they follow its hills, thin out in
// the shade of a wood and stop at the water and on the worn track.
export function wildMeadow(sc:T.Scene,chart:T.Texture,ground:T.Texture,box:T.Vector4,cells:T.Vector2,look:{tall:number,cover:number,base:readonly number[],ripe:readonly number[],above?:number},records:Impression[],low:boolean,sun:T.Vector3){
 const v3=(v:readonly number[])=>`vec3(${v.map(n=>n.toFixed(4)).join(',')})`
 return blades(sc,{height:.225*look.tall,key:'wild'+look.base.join()+look.tall+(look.above??''),dispose:[],
  wild:look.ripe.map(v=>(v*1.12).toFixed(4)),
  layers:low?[{span:13,density:38,wide:.19},{span:34,density:7.5,wide:.31}]:[{span:17,density:84,wide:.17},{span:54,density:21,wide:.27},{span:176,density:4.2,wide:.60}],
  uniforms:{wake,chart_:{value:chart},relief_:{value:ground},box_:{value:box},cells_:{value:cells}},
  declare:`${wakeShader}uniform sampler2D chart_,relief_;uniform vec4 box_;uniform vec2 cells_;
   float hash2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),f.x),mix(hash2(i+vec2(0.,1.)),hash2(i+1.),f.x),f.y);}`,
  place:`
   vec2 uv_=(at-box_.xy)/box_.zw;vec4 ch_=textureLod(chart_,uv_,0.);vec2 hl_=textureLod(relief_,(uv_*(cells_-1.)+.5)/cells_,0.).rg;
   ground=hl_.r;float route=ch_.r*16.,rich=soft(at*.09)*.5+soft(at*.41)*.3+soft(at*1.9)*.2;
   float tread=smoothstep(.75,2.0,route+.8*(soft(at*1.7)-.5));
   tall=tread*(.40+.95*smoothstep(.3,.75,rich)*smoothstep(1.4,4.2,route))*smoothstep(.02,.22,ground-hl_.g)*mix(1.,.18,smoothstep(.35,.8,ch_.g))*${look.cover.toFixed(2)};
   ${look.above===undefined?'':`tall*=smoothstep(${look.above.toFixed(2)},${(look.above+1.4).toFixed(2)},ground)*smoothstep(.36,.60,soft(at*.16+4.)*.6+soft(at*.55)*.4)*1.5;`}
   tall=tall<.30?0.:tall;
   float ripe=smoothstep(.35,.7,soft(at*.13+9.)*.6+soft(at*.8)*.4);
   lawnBase=mix(${v3(look.base)},${v3(look.ripe)},ripe*.45);lawnAge=ripe+(root.w-.5)*.8;
  `},records,low,sun)
}
