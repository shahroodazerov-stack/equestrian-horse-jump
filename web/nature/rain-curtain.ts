// A shower that falls over one glen, two kilometres off, and the foot of the rainbow in it.
// The bow stands where physics puts it: a ring of 42 degrees round the point that lies opposite
// the sun, so it goes with him, and it shows only where drops are. One sheet, 48 triangles.
import * as T from 'three'
import {airShader} from '../land'
import {noiseShader} from '../wild-ground'

// at: compass of the glen, half: half its width in degrees, far and high in metres. dim: what the lens leaves of the sky.
export type Shower={at:number,half:number,far:number,high:number}
export function rainCurtain(s:Shower,cx:number,cz:number,land:T.ShaderMaterial,dim:number,low:boolean){
 const n=24,at:number[]=[],uv:number[]=[],index:number[]=[]
 for(let i=0;i<=n;i++){const a=(s.at+s.half*(i/n*2-1))*Math.PI/180;for(const v of [0,1]){at.push(cx+s.far*Math.sin(a),v*s.high-30,cz-s.far*Math.cos(a));uv.push(i/n,v)}if(i){const k=2*i;index.push(k-2,k-1,k,k,k-1,k+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
 const u=land.uniforms,wide=(2*s.half*Math.PI/180*s.far).toFixed(1),high=s.high.toFixed(1)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,uniforms:{clock:u.clock,plate:u.plate,azimuth:u.azimuth,bias:u.bias,gain:u.gain,key:u.key,sun:u.sun,dim:{value:dim}},
  // Beyond the far plane, before the mountains: see wild-peaks.ts.
  vertexShader:'varying vec3 spot;varying vec2 at_;void main(){spot=(modelMatrix*vec4(position,1.)).xyz;at_=uv;gl_Position=projectionMatrix*viewMatrix*vec4(spot,1.);if(gl_Position.w>1.)gl_Position.z=gl_Position.w*(1.-.036/gl_Position.w);}',
  fragmentShader:`varying vec3 spot;varying vec2 at_;uniform sampler2D plate;uniform float azimuth,bias,gain,clock,dim;uniform vec3 sun,key;
   ${airShader}
   ${noiseShader}
   void main(){
    vec3 d=normalize(spot-cameraPosition);vec2 h=normalize(d.xz);
    // Metres along the sheet and up. The wind leans the threads, the lower the further they are blown.
    float x=at_.x*${wide},y=at_.y*${high},lean=x-clock*2.2+.42*y-.00022*y*y;
    float thread=noise(vec2(lean*.021,y*.0011+clock*.05))*.42+noise(vec2(lean*.057+9.,y*.0019+clock*.09))*.32${low?'+.13':'+noise(vec2(lean*.143+4.,y*.0034+clock*.16))*.26'};
    float body=noise(vec2(lean*.0036+3.,2.7+y*.0007))*.62+noise(vec2(lean*.0088,7.1+y*.0012))*.38,side=min(at_.x,1.-at_.x);
    // Soft at both sides, thin where one shaft ends and the next begins, gone where it leaves the cloud.
    float a=smoothstep(.0,.34,side+.20*(body-.5))*(.34+.66*smoothstep(.30,.62,body))*(.86+.13*(thread-.5))*smoothstep(1.,.45,at_.y+.16*(body-.5));
    // The falling water is darker than the sky behind it, in one broad sheet: pale threads were taken for rays of the sun.
    vec3 sky_=air(h,.13)*dim;float grey=dot(sky_,vec3(.3,.6,.1));vec3 veil=mix(sky_,vec3(grey),.30)*mix(.68,.84,smoothstep(.15,.85,thread*.22+body*.78))*vec3(.96,.99,1.03);
    float ring=acos(clamp(dot(d,-sun),-1.,1.))*57.29578,t=(ring-40.6)/1.9,o=(ring-50.2)/3.1;
    vec3 bow=exp(-pow((vec3(t)-vec3(.98,.55,.10))/vec3(.30,.27,.30),vec3(2.)))+.22*exp(-pow((vec3(o)-vec3(.05,.45,.92))/vec3(.30,.27,.30),vec3(2.)));
    // Inside the first bow the drops send a little of every colour, between the two hardly any.
    bow=bow*vec3(1.,.86,1.05)+.13*smoothstep(.2,-1.6,t);
    a*=.88;float lit=smoothstep(.02,.40,a)*smoothstep(-.004,.03,d.y);
    veil+=key*.062*bow*lit*mix(.85,1.,thread);
    if(a<.004)discard;gl_FragColor=vec4(veil,a);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true
 const o=new T.Mesh(g,m);o.name='Rain over the glen';o.frustumCulled=false;o.renderOrder=-18;o.castShadow=o.receiveShadow=false;Object.assign(o.userData,{noShadow:true,horizon:true});return o
}
