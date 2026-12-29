// Thin high cloud over a town, drawn out by the wind up there: broad soft bands with finer threads in them, more of it to one side.
// The photographed sky of a hazy day has none of it in its lowest thirty degrees, and that is all one sees over the roof of a stadium
// (photograph 605 of Shanghai). The bands lie on a plane five miles up, so they get closer and flatter towards the horizon, and they
// travel. Only by day and in the sun, and not on a weak machine.
import * as T from 'three'
import {borrowed,dice,type Light} from './facade'
import type {Kit} from './kit'

export function streaks(l:Light,k:Kit){
 const b=borrowed(l,k),g=new T.SphereGeometry(1,48,14,0,Math.PI*2,0,1.62)/* closed overhead: an open one ended in a ring round the zenith */
 const m=new T.ShaderMaterial({name:'Thin cloud',side:T.BackSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,defines:{...b.defines,ICE_:k.ice.toFixed(3)},uniforms:b.uniforms,
  vertexShader:'varying vec3 ray;void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;gl_Position.z*=.9999895;}',
  fragmentShader:`varying vec3 ray;uniform float fill,time,dusk;uniform vec3 key,gild;
   ${dice}
   void main(){
    vec3 d=normalize(ray);float el=asin(clamp(d.y,-1.,1.)),fair=smoothstep(1.4,2.9,key.y)*smoothstep(.03,.16,el)*(1.-dusk);
    if(fair<=.001)discard;
    vec2 p=d.xz/(max(d.y,0.)+.16);p=vec2(p.x*.80-p.y*.60,p.x*.60+p.y*.80)+vec2(time*.0021,time*.0006);p.y+=.55*ns(p*.55)+.16*ns(p*1.7+5.);
    float wide=ns(p*vec2(.42,.95)+4.)*.62+ns(p*vec2(.9,2.6)+9.)*.38,threads=ns(p*vec2(1.6,8.)+2.)*.55+ns(p*vec2(3.7,19.)+6.)*.30+ns(p*vec2(8.,43.)+1.)*.15;
    float a=smoothstep(.34,.80,wide)*(.62+.76*(threads-.5)+.38*wide)*ICE_*fair;a=clamp(a,0.,.9);
    gl_FragColor=vec4((key*gild*.30+fill*vec3(.34,.37,.42))*a,a);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true
 const o=new T.Mesh(g,m);o.name='Thin cloud';o.frustumCulled=false;o.renderOrder=-15;o.userData.noShadow=true;return o
}
