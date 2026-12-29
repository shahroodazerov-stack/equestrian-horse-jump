// OPEN WATER IN A RING: a pond with a bed of sand, a tray of blue paint, a ditch in the earth. One looks through it to the ground,
// bent as water bends it, with the net of light that small waves throw on it; flat against the light it mirrors the stands and trees
// that really stand round it (pond.ts takes six small pictures of them while the place opens, and none in a running frame).
//
//   const wet=waters(s);wet.lay([[x,z],...],{bed:'sand',depth:.35});...;return {screens,things,step:wet.step}
import * as T from 'three'
import type {Corner} from '../../../content/small'
import {around} from '../../pond'
import {group} from '../../mesh'

export type Bed='sand'|'blue'|'earth'
export type Basin={bed:Bed,depth:number,
 // How far from its edge it reaches that depth, its colour (linear), how high the water stands over the ground, how much wind gets to it.
 slope?:number,tone?:readonly [number,number,number],y?:number,wind?:number,
 // How far away the nearest things stand that it mirrors, in metres. Without it, it has the sky alone.
 near?:number,
 // A tray that was filled in the morning, on an evening without wind: nothing lies in it, and what stands round it is in it once more, upside down.
 still?:boolean,
 // How high a hedge stands along the first and the third side. The mirror is then taken from above it, and the hedge drawn where a ray meets it.
 hedge?:number,
 // Seen flat, water with a breath of wind on it shows a piece of sky higher than a still one: by how much its mirror looks up.
 up?:number}
const f=(v:number)=>v.toFixed(3),v3=(a:readonly number[])=>`vec3(${a.map(v=>v.toFixed(4)).join()})`
// What the trays of the open water are painted, linear, from photographs of the water at Aachen, Calgary, Hickstead and Hamburg: nowhere is
// one black. A place that is not here has the dark liner of pond.ts.
export const trays:Record<string,readonly [number,number,number]>={aachen:[.21,.52,.86],calgary:[.080,.190,.520],dublin:[.065,.190,.400],hickstead:[.035,.230,.375],hamburg:[.055,.150,.360],stgallen:[.060,.175,.380]}
// The bed, how fast its colour is lost with the depth, and what floats in the water.
const beds:Record<Bed,{tone:[number,number,number],lost:[number,number,number],milk:[number,number,number],thick:number}>={
 sand:{tone:[.46,.375,.25],lost:[1.9,.95,1.15],milk:[.090,.098,.055],thick:1.5},
 blue:{tone:[.030,.185,.470],lost:[1.4,.34,.16],milk:[.030,.075,.100],thick:.35},
 earth:{tone:[.095,.070,.045],lost:[2.4,1.7,2.0],milk:[.040,.042,.024],thick:2.6}
}
function surface(p:readonly Corner[],o:Basin,clock:T.IUniform<number>,mirror:T.IUniform<T.Texture|null>,ready:()=>T.IUniform<number>,from:T.Vector4){
 const b=beds[o.bed],n=p.length,m=new T.MeshStandardMaterial({name:'Water of the ring',roughness:.05,metalness:0,envMapIntensity:1})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{clock,mirror,ready:ready(),from:{value:from}})
  s.vertexShader='varying vec3 at3,eye3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n at3=(modelMatrix*vec4(transformed,1.)).xyz;eye3=cameraPosition-at3;')
  s.fragmentShader=`uniform float clock,ready;uniform samplerCube mirror;uniform vec4 from;varying vec3 at3,eye3;
   const vec2 rim[${n}]=vec2[${n}](${p.map(q=>`vec2(${f(q[0])},${f(q[1])})`).join()});
   float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   vec3 pn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);float a=ph(i),b=ph(i+vec2(1,0)),c=ph(i+vec2(0,1)),e=ph(i+1.);
    return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y,d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));}
   float threads(vec2 p,float t){mat3 m=mat3(-2.,-1.,2.,3.,-2.,1.,1.,2.,2.);vec3 a=m*vec3(p,t);a=m*a*.5;float l=length(.5-fract(a));
    a=m*a*.4;l=min(l,length(.5-fract(a)));a=m*a*.3;l=min(l,length(.5-fract(a)));return pow(l,6.)*26.;}
   float shoreOf(vec2 p){float d=1e3;for(int i=0;i<${n};i++){vec2 a=rim[i],e=rim[(i+1)%${n}]-a,w=p-a;d=min(d,length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.)));}return d;}
   vec2 ripple;float mirrors;
  `+s.fragmentShader.replace('#include <color_fragment>',`
   {vec2 p=at3.xz;float reach=length(vViewPosition),calm=1./(1.+reach*.05),gust=${f(o.wind??(o.still?.07:o.bed==='blue'?.42:1))}*(.22+.78*smoothstep(.30,.72,pn(p*.17+vec2(.09,.05)*clock).x));
    ripple=(pn(p*1.5+vec2(.36,.15)*clock).yz*.040+pn(vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)*3.9-vec2(.33,.58)*clock).yz*.042+pn(p*10.3+vec2(-.8,1.)*clock).yz*.030*calm)*gust;
    vec3 E=normalize(eye3),N=normalize(vec3(-ripple.x,1.,-ripple.y)),D=refract(-E,N,.75);mirrors=${o.still?'.05+.95*pow(1.-clamp(dot(E,N),0.,1.),3.3)':'.02+.98*pow(1.-clamp(dot(E,N),0.,1.),5.)'};
    float shore=shoreOf(p),deep=${f(o.depth)}*smoothstep(-.02,${f(o.slope??.5)},shore),path=deep/max(.35,-D.y);vec2 q=p+D.xz*path;
    float light=mix(threads(q*.66+3.,clock*.15),.42,smoothstep(8.,34.,reach)),broad=pn(q*.55+3.).x*.6+pn(q*1.9+9.).x*.4,fine=pn(q*7.3).x*.6+pn(q*21.).x*.4;
    vec3 bed=${v3(o.tone??b.tone)}*${o.still?'(.96+.05*broad+.04*fine)':'(.74+.34*broad+.26*fine)'};
    ${o.bed==='blue'?`// Paint on concrete: the lengths of the tray, silt in its corners, leaves and clods that hooves have thrown in.
    {float seam=abs(fract((q.x+q.y)*.41)-.5)*2.;bed*=1.-.35*smoothstep(.985,1.,seam);float silt=${o.still?'.18*':''}smoothstep(.50,.92,.62*pn(q*2.1+31.).x+.26*pn(q*6.7).x+.42*exp(-shore*4.));bed=mix(bed,vec3(.115,.090,.058)*(.6+.7*fine),silt*.62);}`
    :`// Pebbles, wood that has sunk, weed where nobody rides.
    {vec2 c=floor(q*7.),o_=fract(q*7.)-.25-.5*vec2(ph(c+1.),ph(c+5.));float r_=.10+.20*ph(c+2.);bed=mix(bed,bed*mix(vec3(.45,.46,.44),vec3(1.35,1.3,1.2),ph(c+7.)),step(.66,ph(c))*smoothstep(r_,r_*.6,length(o_)));
     bed=mix(bed,vec3(.050,.062,.022)*(.6+.8*fine),.62*smoothstep(.55,.80,pn(q*.83+17.).x*.7+pn(q*3.1).x*.3));}`}
    bed=mix(bed,vec3(.10,.075,.035),step(${o.still?'.994':'.955'},ph(floor(q*13.)+3.))*smoothstep(.42,.2,length((fract(q*13.)-.5)*vec2(1.,1.9)))*.8);
    bed*=${o.still?'(.98+.12*light)':o.bed==='blue'?'(.84+.50*light)':'(.66+.85*light)'}*exp(-${v3(b.lost)}*path*1.5);
    bed=mix(bed,${v3(b.milk)}*(.85+.3*broad),1.-exp(-path*${f(b.thick)}));
    // Bits of straw and dust lie on the lee side.
    float raft=smoothstep(.70,.86,pn(p*vec2(2.1,3.7)+vec2(.02,.01)*clock).x*.40+pn(p*23.).x*.42+.34*exp(-shore*3.));bed=mix(bed,vec3(.24,.20,.12),raft*${o.still?'.05':'.34'});
    diffuseColor=vec4(bed*(1.-mirrors),1.);}
  `).replace('#include <normal_fragment_maps>','normal=normalize(normal-mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y)*.8);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor=vec3(.02);')
   .replace('#include <aomap_fragment>',`#include <aomap_fragment>
   {vec3 E=normalize(eye3),R=reflect(-E,normalize(vec3(-ripple.x*.8,1.,-ripple.y*.8)));R.y=max(R.y,.012);${o.up?`R.y+=${f(o.up)}*(1.-R.y)*(.55+.9*pn(at3.xz*.31+vec2(.05,.03)*clock).x);`:''}vec3 sky_=reflectedLight.indirectSpecular;
    if(ready>.5){vec3 q=normalize(R),c=at3-from.xyz;float b=dot(c,q),l=-b+sqrt(max(b*b-dot(c,c)+from.w*from.w,.01));vec3 d=c+q*l;
     sky_=textureLod(mirror,vec3(-d.x,d.yz),${o.still?'':'.4+'}26.*length(ripple)).rgb*mirrors${o.still?'*mix(2.5,1.,mirrors)':''};
     ${o.hedge?`{float side_=R.z<0.?rim[0].y-.16:rim[2].y+.16,go_=(side_-at3.z)/(abs(R.z)<1e-4?1e-4:R.z),x_=at3.x+R.x*go_,h_=go_*R.y,top_=${f(o.hedge)}+.16*(pn(vec2(x_*3.1,side_)).x-.5)+.10*(pn(vec2(x_*11.,side_)).x-.5);
      float in_=smoothstep(rim[0].x-.12,rim[0].x-.02,x_)*(1.-smoothstep(rim[1].x+.02,rim[1].x+.12,x_))*(1.-smoothstep(top_-.03,top_+.03,h_));sky_=mix(sky_,vec3(.030,.052,.017)*(.35+1.3*pn(vec2(x_*17.,h_*17.)).x)*(.5+h_)*mirrors*2.,in_);}`:''}}
    reflectedLight.indirectSpecular=sky_;}`)
 }
 m.customProgramCacheKey=()=>'ring water'+JSON.stringify([p,o]);return m
}
export function waters(s:{sc:T.Object3D,low:boolean}){
 const clock={value:0},g=group(s.sc);g.name='Water'
 return {
  lay(p:readonly Corner[],o:Basin){
   const v=p.map(q=>new T.Vector2(q[0],-q[1])),geo=new T.ShapeGeometry(new T.Shape(v)).rotateX(-Math.PI/2),xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),y=o.y??.05,x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2
   const mirror={value:null as T.Texture|null},seen={value:0};let from=new T.Vector4(x,y+(o.hedge?o.hedge+.55:.12),z,o.near??12),ready:T.IUniform<number>=seen
   const m=new T.Mesh(geo,undefined as unknown as T.Material);m.name='Water of the ring';m.position.y=y;m.receiveShadow=true;m.castShadow=false
   if(o.near&&!s.low){const a=around(m,[x,y+(o.hedge?o.hedge+.55:.12),z]);mirror.value=a.map;ready=a.ready;geo.addEventListener('dispose',()=>a.dispose())}
   m.material=surface(p,o,clock,mirror,()=>ready,from);g.add(m)
  },
  step(t:Float32Array){clock.value=t[0]/120}
 }
}
