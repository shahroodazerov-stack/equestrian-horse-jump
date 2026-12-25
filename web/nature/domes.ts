// The granite of Rio behind the forest of Deodoro: sugar loaves, a hunchback, a flat-topped rock and
// two brothers, one row behind the other, each a little bluer. They are a third of their size and
// stand a third as far as in truth, like the ranges in wild-peaks.ts, so that they climb over the crowns.
// One mesh, one draw. The painted hills of the Gericino (web/land.ts) lend it sky, sun and air.
import * as T from 'three'
import {airShader} from '../land'
import {noiseShader} from '../wild-ground'
import type {Relief} from '../wild-relief'

// compass, how far, height and half the width in metres, how square its shoulders are, and how far the head hangs over.
type Dome=readonly [number,number,number,number,number,number]
const domes:readonly Dome[]=[
 [245,1650,262,150,2.3,.10],[251.5,1700,176,130,2.0,-.12],                     // two brothers
 [264,2450,398,172,2.9,.05],[269.5,2380,186,240,2.0,-.10],                     // the sugar loaf and the hill at its foot
 [233,3150,560,330,1.75,.42],[227,3300,370,520,1.6,0],                         // the hunchback and its long shoulder
 [216,4050,650,400,4.4,-.06],[208,4100,430,640,1.7,0],                         // the rock with the flat head
 [256,4000,390,900,1.6,0],[278,3700,330,820,1.6,.1],[290,3000,250,460,2.0,0],[241,4200,470,760,1.7,0]
]
// Rings from the head down to the foot, as a share of the half width. The last two are the forest at its feet.
const rings=[0,.16,.32,.46,.58,.68,.77,.85,.91,.96,1,1.30,1.9]
export function granite(root:T.Object3D,sc:T.Scene,r:Relief,clock:T.IUniform,low:boolean){
 const hills=sc.getObjectByName('Surveyed horizon') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined;if(!hills)return
 const around=low?18:32,at:number[]=[],turn:number[]=[],index:number[]=[],cx=r.box.x+r.box.z/2,cz=r.box.y+r.box.w/2
 domes.forEach(([compass,far,high,wide,square,lean],k)=>{
  const a=compass*Math.PI/180,x0=cx+far*Math.sin(a),z0=cz-far*Math.cos(a),rx=Math.cos(a),rz=Math.sin(a),first=at.length/3
  const rise=(q:number)=>q<=1?high*(.20+.80*Math.pow(Math.max(0,1-Math.pow(q,square)),1/Math.max(1.35,square*.62))):high*.20*Math.max(0,1-(q-1)/.9)**1.5
  rings.forEach((q,j)=>{for(let i=0;i<around;i++){
   const b=i/around*2*Math.PI,own=1+.13*Math.sin(2*b+k*1.7)+.07*Math.sin(3*b+k*4.1)+.045*Math.sin(5*b+k*2.3+q*2.),y=rise(q)*(1+(q>.1?.05*Math.sin(b*2+k)+.035*Math.sin(b*5+q*9+k*3):0)),s=wide*q*own*Math.cos(b)+lean*wide*Math.min(1,y/high),t=wide*q*own*Math.sin(b)*.8
   at.push(x0+rx*s+Math.sin(a)*t,y-26,z0+rz*s-Math.cos(a)*t);turn.push(k)
   if(j){const n=first+j*around+i,m=first+j*around+(i+1)%around;index.push(n,n-around,m,m,n-around,m-around)}
  }})
 })
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('own',new T.Float32BufferAttribute(turn,1));g.setIndex(index);g.computeVertexNormals()
 const u=hills.material.uniforms,thick=Math.max(0,((sc.fog as T.FogExp2|null)?.density??0)-.0012)
 const m=new T.ShaderMaterial({name:'Granite domes',side:T.DoubleSide,transparent:true,fog:false,uniforms:{clock,plate:u.plate,azimuth:u.azimuth,bias:u.bias,gain:u.gain,key:u.key,fill:u.fill,sun:u.sun,thick:{value:thick}},
  // Beyond the far plane, see wild-peaks.ts.
  vertexShader:'attribute float own;varying vec3 spot,face;varying float own_;void main(){spot=position;face=normal;own_=own;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);if(gl_Position.w>1.)gl_Position.z=gl_Position.w*(1.-.034/gl_Position.w);}',
  fragmentShader:`varying vec3 spot,face;varying float own_;uniform sampler2D plate;uniform float azimuth,bias,gain,fill,clock,thick;uniform vec3 sun,key;
   ${airShader}
   ${noiseShader}
   void main(){
    vec3 N=normalize(face);if(!gl_FrontFacing)N=-N;vec3 way=spot-cameraPosition;float d=length(way);vec2 h=normalize(way.xz),s_=vec2(-h.y,h.x);float x=spot.z*.92+spot.x*.39;
    // Forest climbs until the wall is too steep for it. Above, water has drawn dark lines down the bare rock.
    float crowns=noise(vec2(x*.075+own_*9.,spot.y*.10))*.6+noise(vec2(x*.19,spot.y*.24+own_*5.))*.4,steep=smoothstep(.80,.52,N.y+.34*(crowns-.5)-.0004*spot.y);
    float streak=noise(vec2(x*.055+own_*3.,spot.y*.006))*.6+noise(vec2(x*.17,spot.y*.013+7.))*.4;
    vec3 col=mix(vec3(.036,.060,.018)*(.55+.9*crowns),vec3(.190,.172,.152)*(.62+.72*streak),steep);
    N=normalize(N+(1.-steep)*.7*vec3(crowns-.5,0.,noise(vec2(spot.y*.11,x*.09))-.5));
    float lit_=max(0.,dot(N,sun))*smoothstep(-20.,130.,spot.y);vec3 lit=col*.3183*(key*lit_+fill*vec3(.86,1.,1.22)*(.60+.40*N.y));
    // The air is damp: each row stands paler than the one before it, and fog fills the ground between them.
    float foot=smoothstep(-10.,190.,spot.y+90.*(noise(vec2(x*.0042+own_,clock*.012))-.5)+34.*(noise(vec2(x*.017,spot.y*.02+clock*.03))-.5));
    vec3 through=exp(-d*(vec3(1.55,2.15,3.5)*1.10e-4+thick*1.1))*mix(.08,1.,foot);
    vec3 veil=(air(normalize(h+.10*s_),.05)+air(normalize(h-.10*s_),.05)+air(normalize(h+.24*s_),.09)+air(normalize(h-.24*s_),.09))*.225;veil=mix(vec3(dot(veil,vec3(.3,.6,.1))),veil,.75);
    veil*=mix(.80,1.,1.-foot)*(1.+.35*pow(max(0.,dot(way/d,sun)),6.));
    gl_FragColor=vec4(lit*through+veil*(1.-through),1.);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true
 const o=new T.Mesh(g,m);o.name='Granite domes';o.frustumCulled=false;o.renderOrder=-19;o.castShadow=o.receiveShadow=false;Object.assign(o.userData,{noShadow:true,horizon:true});root.add(o)
}
