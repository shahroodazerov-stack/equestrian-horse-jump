// Whatever stands in water shows it. A post parts the ripples: at its foot the water climbs a finger high and is white with
// a few bubbles, and small rings run outwards from it, longer on the side to which the river flows. The posts of the
// flags and the masts of the banners get them wherever they stand in a ford or where the surf runs over the sand.
import * as T from 'three'
import {landOf,riverOf,tide,waterAt} from '../../content/country'
import type {Relief} from '../wild-relief'
import {runUp} from './ashore'
import {masts} from './banners'
import {surfShader} from './strand'
import {windShader,breath} from './wind'

export type Foot={x:number,y:number,z:number,deep:number,s:number,c:number}
// Every post that stands in the water of a land, or on sand that a wave reaches.
export function feetInWater(r:Relief,poles:readonly {x:number,z:number}[]=[]):Foot[]{
 const {c}=r,sea=!!landOf(c)?.strand,R=riverOf(c),out:Foot[]=[],all=[...poles]
 for(const g of c.g)if(g.k)for(const s of [-1,1]){const e=s*(g.w/2+.16);all.push({x:g.p[0]+g.d[1]*e,z:-(g.p[1]-g.d[0]*e)})}
 for(const p of all){
  const w=waterAt(c,p.x,-p.z);if(w===undefined)continue;const h=r.height(p.x,-p.z);if(h-w>(sea?runUp:-.03)||out.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<.35))continue
  // Which way the river goes there, in the plane of the picture.
  let s=0,k=0;if(R&&!sea){const [a]=R.f.local(p.x,-p.z),u=R.f.at(a,R.r.centre(a)),v=R.f.at(a+1,R.r.centre(a+1));s=v[0]-u[0];k=-(v[1]-u[1])}
  out.push({x:p.x,y:sea?Math.max(tide,h):w,z:p.z,deep:w-h,s,c:k})}
 return out
}
export function footRings(root:T.Object3D,r:Relief,light:{sun:T.Vector3,key:T.Vector3,fill:number,clock:T.IUniform<number>}){
 const all=feetInWater(r,masts.get(root));if(!all.length)return
 const g=new T.InstancedBufferGeometry(),R=1.15,sea=!!landOf(r.c)?.strand;g.setAttribute('position',new T.Float32BufferAttribute([-R,0,-R,R,0,-R,-R,0,R,R,0,R],3));g.setIndex([0,2,1,1,2,3]);g.instanceCount=all.length
 g.setAttribute('foot',new T.InstancedBufferAttribute(new Float32Array(all.flatMap(p=>[p.x,p.y,p.z,p.deep])),4));g.setAttribute('flow',new T.InstancedBufferAttribute(new Float32Array(all.flatMap(p=>[p.s,p.c])),2))
 const m=new T.ShaderMaterial({name:'Rings round a post',transparent:true,depthWrite:false,side:T.DoubleSide,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{sun:{value:light.sun},key:{value:light.key},fill:{value:light.fill},clock:light.clock,breath},
  vertexShader:`attribute vec4 foot;attribute vec2 flow;varying vec2 p_,flow_;varying float own,lies;uniform float clock;${windShader}${sea?surfShader:''}
   void main(){p_=position.xz;flow_=flow;own=fract(foot.x*.37+foot.z*.71);lies=1.;vec3 w=foot.xyz+position;w.y+=.014;
    ${sea?'float D=tongues(foot.w,foot.xz),film=swashOf(D,foot.xz,clock).x;lies=max(smoothstep(.0,.5,film),smoothstep(.0,.05,D));w.y+=max(0.,surfAt(D,foot.xz,clock).x)*smoothstep(.0,.16,D)+.02;':''}
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(distance(cameraPosition,w)>70.||lies<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec2 p_,flow_;varying float own,lies;uniform float clock,fill;uniform vec3 sun,key;
   void main(){
    // Drawn out downstream: the rings on that side are wider and live longer.
    float down=dot(p_,flow_),r=length(p_-flow_*max(0.,down)*.38);float t=clock+own*9.,edge=smoothstep(1.05,.55,length(p_));
    float a=atan(p_.y,p_.x),bend=.012*sin(a*3.+own*20.+t*.7)+.008*sin(a*5.-t*1.1);r+=bend;
    float live=.65+.35*sin(t*.9+own*30.),wave=sin(r*46.-t*6.2)*exp(-r*3.4)*smoothstep(.05,.09,r)*edge*live;
    float side=dot(normalize(p_+1e-4),normalize(sun.xz+1e-4)),shine=max(0.,wave*(.55-.45*side)),dark=max(0.,-wave);
    float collar=smoothstep(.115,.070,r)*(.55+.45*sin(a*7.+own*40.+t*.8)*sin(a*3.-t*.5)),crumbs=smoothstep(.70,.95,sin(p_.x*61.+own*50.)*sin(p_.y*57.-t*.4)*.5+.5+.18*exp(-r*5.))*smoothstep(.55,.12,r)*.35;
    vec3 white=vec3(.78,.81,.82)*(key*max(.25,sun.y)+fill)*.3183;float foam=clamp(collar*.62+crumbs,0.,.7);
    float al=clamp(shine*.50+dark*.46+foam,0.,1.)*lies;if(al<.004)discard;vec3 c=(white*(shine*.62+foam))*lies;gl_FragColor=vec4(c,al);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Rings round what stands in the water';o.frustumCulled=false;o.renderOrder=3;o.castShadow=o.receiveShadow=false;root.add(o)
}
