// The breaking wave itself: a sheet with a real back, a hollow face and a lip
// that falls over it. The surface of the sea is a field of heights and cannot
// hang over, so this strip rides on it wherever a front comes in. It reads the
// same clock and the same rules as the sea and the sand (strand.ts).
import * as T from 'three'
import {tide} from '../../content/country'
import {noiseShader} from '../wild-ground'
import {windShader} from './wind'
import {surf,surfShader} from './strand'
import {frothSheet,frothShader} from './waves'

// The cut through a wave, from its back (0) over the crest (3) and the tip of
// the lip (5) down the hollow of the face to the toe (8). Metres for a wave of
// one metre, towards the land and up: standing, tipping over, tumbling.
const cuts=[
 [[-4.6,.30],[-2.5,.60],[-1.0,.91],[-.05,1.0],[.30,.93],[.52,.76],[.70,.55],[.92,.30],[1.55,0]],
 [[-4.6,.30],[-2.5,.60],[-1.0,.95],[.00,1.10],[.80,1.04],[1.42,.52],[.88,.80],[.45,.40],[1.35,0]],
 [[-4.6,.22],[-2.6,.42],[-1.3,.62],[-.15,.78],[.62,.74],[1.22,.52],[1.52,.32],[1.70,.14],[1.95,0]]
]
export function breaker(root:T.Object3D,water:T.ShaderMaterial,strand:number,sands:string,low:boolean){
 // Three fronts at once: the one that runs out, the one that breaks, the next.
 const columns=low?64:176,rows=low?9:20,fronts=3,p:number[]=[],index:number[]=[],n=columns+1
 for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
  // Fine where the eye is, coarse at the ends. More rows at the lip than on the back.
  const u=i/columns*2-1,v=j/rows;p.push(u,8*(v<.2?v*1.25:.25+(v-.2)*.9375),0)
  if(i&&j){const a=j*n+i;index.push(a-n-1,a-1,a-n,a-n,a-1,a)}
 }
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.instanceCount=fronts
 const u=water.uniforms,middle={value:0},points=(k:number)=>cuts[k].map(([x,y])=>`vec2(${x.toFixed(2)},${y.toFixed(2)})`).join(',')
 const head=`uniform float middle,clock;uniform sampler2D relief_;uniform vec4 box;uniform vec2 cells;varying vec3 at3,out3;varying vec4 state;varying vec3 skin;
   ${windShader}${surfShader}
   const vec2 A_[9]=vec2[9](${points(0)}),B_[9]=vec2[9](${points(1)}),C_[9]=vec2[9](${points(2)});
   float deep(vec2 p){vec2 uv=clamp((p-box.xy)/box.zw,.001,.999);return ${tide.toFixed(3)}-texture2D(relief_,(uv*(cells-1.)+.5)/cells).r+max(0.,-p.y-${sands})*.03;}
   // Where front n stands in the column x: z and the depth of still water there.
   vec2 frontAt(float x,float n){
    float reach=1.414+(n-surfWander(x))*${(surf.every/surf.pace).toFixed(4)}-clock*${(1/surf.pace).toFixed(4)},R=reach*abs(reach)-2.,want=R*${surf.slope},z=-${(strand+6).toFixed(1)}-R,D=0.;
    for(int i=0;i<5;i++){D=deep(vec2(x,z));z-=clamp((want-D)*${(.9/surf.slope).toFixed(2)},-12.,12.);}
    return vec2(z,want);
   }
   vec2 cut(int i,float curl,float roll){i=clamp(i,0,8);return mix(mix(A_[i],B_[i],curl),C_[i],roll);}
   vec2 profile(float v,float curl,float roll){int i=int(min(7.,floor(v)));float t=v-float(i);vec2 a=cut(i-1,curl,roll),b=cut(i,curl,roll),c=cut(i+1,curl,roll),d=cut(i+2,curl,roll);
    return .5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t);}
   // height, how far the lip has gone over, how far it has fallen into foam
   vec3 lifeOf(float D,float x,float n){float size=surfHeight(n,x),go=breakAt(D,size,n,x);
    return vec3(1.75*size*(.13+.44*smoothstep(3.8,1.,D))*smoothstep(-.02,.50,D)*smoothstep(-1.3,-.15,go),smoothstep(-.05,.42,go),smoothstep(.50,1.05,go));}
   vec3 place(float x,float v,float n,out vec4 s,out float run){
    vec2 f=frontAt(x,n);vec3 l=lifeOf(f.y,x,n);vec2 c=profile(v,l.y,l.z);float H=l.x,front_=smoothstep(2.4,4.,v);
    // The roller boils: lumps ride down its front and its toe runs out in tongues.
    float boil=windPatch(vec2(x*1.15+n*9.,v*.95-clock*2.1))-.5,fine=windPatch(vec2(x*3.1,v*1.9-clock*3.3+n))-.5;
    c+=l.z*front_*(vec2(.50,.34)*boil+vec2(.24,.18)*fine)*smoothstep(8.4,7.,v);c.x+=l.z*smoothstep(5.5,8.,v)*.9*(windPatch(vec2(x*.62+n*3.,clock*.5))-.4);
    c.x+=(1.-l.z)*l.y*.34*(windPatch(vec2(x*.8+n*5.,clock*.6))-.5)*smoothstep(3.4,5.,v)*smoothstep(7.,5.6,v);
    float z=f.x-.75+c.x*H,D=deep(vec2(x,z)),base=${tide.toFixed(3)}-.16*H;
    float y=base+c.y*H,sea_=${tide.toFixed(3)}+surfAt(D,vec2(x,z),clock).x+.012;
    y=mix(sea_,y,smoothstep(.2,2.6,v)*smoothstep(8.05,7.2,v)+0.);y=max(y,${tide.toFixed(3)}-D+.035);
    run=(c.x-c.y)*H;s=vec4(l,v);return vec3(x,y,z);
   }
`
 const mat=new T.ShaderMaterial({name:'Breaking wave',side:T.DoubleSide,transparent:true,depthWrite:true,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  defines:{...(water.defines.SKY!==undefined?{SKY:''}:{}),...(low?{PLAIN:''}:{})},
  uniforms:{middle,relief_:u.relief_,box:u.box,cells:u.cells,clock:u.clock,sun:u.sun,key:u.key,fill:u.fill,air:u.air,haze:u.haze,breath:u.breath,laceMap:u.laceMap,frothMap:{value:frothSheet()},plate:u.plate,azimuth:u.azimuth,bias:u.bias,gain:u.gain},
  vertexShader:head+`void main(){
    float u=position.x,x=middle+24.*u+150.*u*u*u,n=floor(clock/${surf.every.toFixed(1)})+1.+float(gl_InstanceID),v=position.y;vec4 a,b;float run,other;
    vec3 p=place(x,v,n,a,run),q=place(x+.35,v,n,b,other);float e=v>7.8?-.12:.12;vec4 o;vec3 r=place(x,v+e,n,o,other);
    out3=normalize(cross((r-p)*sign(e),q-p)+1e-6);state=a;at3=p;skin=vec3(x,run,n);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    if(a.x<.035||abs(u)>1.)gl_Position=vec4(2.,2.,2.,1.);
   }`,
  fragmentShader:`varying vec3 at3,out3;varying vec4 state;varying vec3 skin;uniform sampler2D laceMap,plate;uniform float azimuth,bias,gain,clock,fill,haze;uniform vec3 sun,key,air;
   ${noiseShader}${frothShader}
   vec3 heavens(vec3 d){
    #ifdef SKY
    float t=clamp(asin(clamp(d.y,0.,1.))/1.5707963,0.,1.),e=t/(bias*(1.-t)+1.),u=fract((atan(d.z,d.x)-azimuth)/6.2831853);vec3 x=min(pow(textureLod(plate,vec2(u,max(.004,e)),0.).rgb,vec3(2.2)),.9975);return x/(1.-x)*gain;
    #else
    return air;
    #endif
   }
   void main(){
    float H=state.x,curl=state.y,roll=state.z,v=state.w,x=skin.x,s=skin.y;vec3 eye=at3-cameraPosition;float dist=length(eye);eye/=dist;
    // Ripples run up the back and are drawn out down the face.
    vec2 z=vec2(x*.62,s*.5-clock*.12);vec3 n=normalize(out3);vec4 l1=texture2D(laceMap,z*vec2(.5,.21)),l2=texture2D(laceMap,z*vec2(1.7,.6)+.3);
    n=normalize(n+vec3(l1.b-.5,0.,l2.b-.5)*.30);if(dot(n,eye)>0.)n=-n;
    float c=clamp(-dot(n,eye),.03,1.),f=.02+.98*pow(1.-c,5.)*.75;vec3 r=reflect(eye,n);r.y=abs(r.y)+.05;
    // Thick at the foot, thin as glass where it stands up to fall. The light behind it comes through green.
    float thick=mix(1.5,.05,smoothstep(1.2,3.6,v)*(1.-.55*smoothstep(5.2,8.,v)))*(.4+H),clear=exp(-1.9*thick);
    float behind=pow(max(0.,dot(eye,sun)*.5+.5),2.);vec3 glow=vec3(.066,.104,.074)*(key*(.10+.62*behind)+fill*.60),depth_=vec3(.020,.034,.027)*(key*(.22+.4*max(0.,dot(n,sun)))+fill*.8);
    vec3 body=mix(depth_,glow,clear*(.35+.65*(1.-roll)))*.3183*1.5;body*=mix(1.,.62,smoothstep(5.2,6.4,v)*smoothstep(8.,6.8,v)*curl);
    // The hollow of the face looks at the water before it, not at the sky.
    float in_=smoothstep(4.6,6.,v)*smoothstep(8.2,7.2,v);vec3 col=mix(body,heavens(normalize(r)),f*(1.-.62*in_));
    // White water. The lip is a thin bright edge; behind it the water falls in strings with gaps between them, and what has
    // fallen tumbles down the front. One speed for all of it: a speed that changes over the sheet would tear the pattern out.
    vec2 w=vec2(x*.62+.06*sin(s*2.1+x*.7),s*.70-clock*.55);w+=.16*(vec2(texture2D(laceMap,w*.17).b,texture2D(laceMap,w*.17+.5).b)-.5);float px=length(fwidth(skin.xy));
    float grain=texture2D(laceMap,vec2(x*1.9,s*1.9-clock*.8)).a,strings=texture2D(frothMap,vec2(x*.42+.02*sin(s*3.),s*.085-clock*.16)).r*.6+texture2D(frothMap,vec2(x*1.31+.4,s*.21-clock*.33)).r*.4;
    float curtain=curl*(1.-roll)*smoothstep(4.35,5.05,v)*smoothstep(6.6,5.5,v),lip=curl*smoothstep(.26,.0,abs(v-4.75-.5*(strings-.5)))*(1.-.6*roll);
    float much=max(roll*smoothstep(1.9,3.4,v)*1.08,roll*.46*smoothstep(.4,2.2,v));much=max(much,.26*curl*smoothstep(6.2,7.7,v));
    vec2 torn=frothAt(w,1.-min(1.,much),px);float net=torn.y;
    float foam=torn.x*smoothstep(.05,.3,much)*mix(1.,.62+.38*net,.8);foam=max(foam,curtain*smoothstep(.40,.72,strings)*.86);foam=max(foam,lip*(.55+.45*smoothstep(.2,.6,strings)));
    // The lumps shade each other: bright above, blue-grey in the hollows.
    float lump=.7*(texture2D(laceMap,w*.7+vec2(.0,.02)).b-texture2D(laceMap,w*.7+vec2(.03,.09)).b)+.42*(texture2D(frothMap,w*.36).r-texture2D(frothMap,w*.36+vec2(.004,.022)).r),hollow=smoothstep(5.,6.4,v)*smoothstep(8.2,6.8,v);
    float day=clamp(.34+.66*max(0.,dot(n,sun))+1.6*lump,.14,1.15)*(1.-.45*hollow*(1.-.5*roll));vec3 white=vec3(.80,.83,.84)*(key*max(.25,sun.y)*1.15*day+fill*(1.-.40*hollow)*(.80+.6*lump))*.3183*(1.0+.40*net);
    col=mix(col,white,foam);
    float cover=mix(mix(.93,.70,clear),1.,foam);
    // The foot dissolves into lace and the back sinks into the sea.
    float bubble=texture2D(laceMap,vec2(x*.55,s*.55-clock*.10)).r*.6+texture2D(laceMap,vec2(x*1.7,s*1.7-clock*.16)).r*.4;
    cover*=mix(smoothstep(8.,6.9,v),1.,foam*.6)*smoothstep(-.02,.20,(7.96-v)*mix(.9,.42,roll)-roll*.85*(1.-bubble))*smoothstep(.15,1.9,v)*smoothstep(.035,.11,H);
    // Water that has fallen lies torn at the toe, and the strings let the hollow show behind them.
    if(roll>.3)cover*=mix(1.,smoothstep(.10,.40,torn.x+.72*(1.-smoothstep(5.5,8.,v))),roll*.9);
    if(cover<.03)discard;
    float veil=1.-exp(-pow(haze*dist,2.));col=mix(col,air,veil)*cover;
    gl_FragColor=vec4(col,cover);
    #include <colorspace_fragment>
   }`})
 mat.userData.emitter=true
 const m=new T.Mesh(g,mat);m.name='Breaking wave';m.frustumCulled=false;m.renderOrder=3;m.castShadow=m.receiveShadow=false
 const eye=new T.Vector3();m.onBeforeRender=(_,__,camera)=>{middle.value=eye.setFromMatrixPosition(camera.matrixWorld).x}
 root.add(m)
 // The wind blows the crest off backwards while it falls: a veil of drops that thins out behind the wave.
 if(!low){
  const q:number[]=[],list:number[]=[],up=5;for(let j=0;j<=up;j++)for(let i=0;i<n;i++){q.push(i/columns*2-1,j/up,0);if(i&&j){const a=j*n+i;list.push(a-n-1,a-1,a-n,a-n,a-1,a)}}
  const veil=new T.InstancedBufferGeometry();veil.setAttribute('position',new T.Float32BufferAttribute(q,3));veil.setIndex(list);veil.instanceCount=fronts
  const drops=new T.ShaderMaterial({name:'Spray off the crest',side:T.DoubleSide,transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:mat.uniforms,
   vertexShader:head+`void main(){float u=position.x,x=middle+24.*u+150.*u*u*u,n=floor(clock/${surf.every.toFixed(1)})+1.+float(gl_InstanceID),h=position.y;vec4 a;float run;vec3 p=place(x,3.7,n,a,run);
    float gust=windPatch(vec2(x*.13-clock*.5,n*3.+clock*.4)),tall=a.x*(.35+1.25*gust);p+=vec3(.5*h,tall*(h*1.5-h*h*.75)-.03,0.)+vec3(0.,0.,-1.)*tall*2.6*h*h;
    out3=vec3(0.);skin=vec3(x,h*tall,n);state=vec4(a.y*(1.-.75*a.z)*smoothstep(.30,.62,gust),h,a.x,0.);at3=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(a.x<.12||abs(u)>1.||state.x<.02)gl_Position=vec4(2.,2.,2.,1.);}`,
   fragmentShader:`varying vec3 at3;varying vec4 state;varying vec3 skin;uniform sampler2D laceMap,frothMap;uniform float clock,fill,haze;uniform vec3 sun,key,air;
    void main(){float h=state.y,thin=texture2D(laceMap,vec2(skin.x*.16+h*.10,h*.22-clock*.42)).b,fine=texture2D(frothMap,vec2(skin.x*.55+.2*h,h*.45-clock*.9)).g;
     float a=state.x*smoothstep(.0,.10,h)*pow(1.-h,1.5)*smoothstep(.20+.34*h,.92,thin*.95+fine*.16)*.46;if(a<.01)discard;
     vec3 c=vec3(.80,.83,.84)*(key*max(.3,sun.y)*1.05+fill)*.3183;float veil=1.-exp(-pow(haze*distance(at3,cameraPosition),2.));gl_FragColor=vec4(mix(c,air,veil)*a,a);
     #include <colorspace_fragment>
    }`})
  drops.userData.emitter=true;const w=new T.Mesh(veil,drops);w.name='Spray off the crest';w.frustumCulled=false;w.renderOrder=4;root.add(w)
 }
 return m
}
