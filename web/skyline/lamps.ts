// All the small lights of the town in one draw: red ones on the roofs, those in the
// streets and on the bridge, and the cars, which are only ever seen as lights.
import * as T from 'three'
import type {Kit} from './kit'
import type {Light} from './facade'
import {borrowed,carried,dice,halo,heavens} from './facade'

// from, to, colour, phase, speed, life, size. See Site.lamp. A speed below nothing is the number of
// the boat that carries it.
export const lampRow=13
export function lamps(k:Kit,l:Light){
 const rows=k.lamps
 const g=new T.BufferGeometry(),put=(name:string,at:number,size:number)=>g.setAttribute(name,new T.Float32BufferAttribute(rows.flatMap(r=>r.slice(at,at+size)),size))
 put('position',0,3);put('goal',3,3);put('dye',6,3);put('life',9,4)
 const b=borrowed(l,k),m=new T.ShaderMaterial({name:'City lamps',transparent:true,depthWrite:false,blending:T.AdditiveBlending,defines:b.defines,uniforms:{...b.uniforms,tall:{value:1080}},
  vertexShader:`attribute vec3 goal,dye;attribute vec4 life;uniform float time,tall,lamps,night,damp;varying vec3 glow;
   ${carried}
   void main(){
    vec3 p=position;if(life.y<-.5)p+=carried(int(-life.y-.5),time);if(life.y>0.){float l=distance(position,goal),k=fract(life.x+time*life.y/max(l,1.));k=mix(k,k+.012*sin(k*40.+life.x*60.),step(.001,life.y));p=mix(position,goal,k);}
    vec4 v=viewMatrix*vec4(p,1.);float d=length(v.xyz);
    float on=1.;if(life.z>.5&&life.z<1.5)on=.12+.88*pow(.5+.5*sin(time*(1.5+.7*life.x)+life.x*40.),1.6);if(life.z>1.5)on=step(.86,fract(time*.9+life.x));
    if(life.z<.5&&life.y<=0.)on=step(life.x,lamps*1.4);
    // Half a metre of lamp and its halo. It never gets smaller than two points, only weaker.
    v.xyz*=1.-1.6/d;gl_Position=projectionMatrix*v;float s=life.w*(life.z>.5?2.3:2.9)*tall*.5*projectionMatrix[1][1]/d,q=clamp(s,2.2,14.);gl_PointSize=q;
    // While the sun is still up a red lamp on a mast is a speck. At the strength of the night every tower of Manhattan wore a string of pink beads.
    glow=dye*on*max(lamps*step(.3,lamps)*(lamps<.9?.14:1.),life.z>.5?.25*smoothstep(0.,.3,night):0.)*min(1.,s*s/(q*q)*1.6+.35)*exp(-d*.00035*damp);
   }`,
  fragmentShader:`varying vec3 glow;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float k=1.-r;gl_FragColor=vec4(glow*(k*k*k*1.5+.10*k),1.);
   #include <colorspace_fragment>
  }`})
 m.userData.emitter=true
 const o=new T.Points(g,m);o.name='City lamps';o.frustumCulled=false;o.renderOrder=4;o.userData.noShadow=true
 const size=new T.Vector2();o.onBeforeRender=r=>{r.getDrawingBufferSize(size);const t=r.getRenderTarget();m.uniforms.tall.value=t?t.height:size.y}
 return o
}
// The glow of the town in the air behind it. It lies on the sky itself, so that every
// roof has an edge before it, and it drowns all but the brightest stars.
export function glow(l:Light,k?:Kit){
 const b=borrowed(l,k),g=new T.CylinderGeometry(1,1,1.5,48,8,true).translate(0,.72,0)
 const m=new T.ShaderMaterial({name:'City glow',side:T.BackSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,defines:{...b.defines,TINT_:`vec3(${(k?.air??[1,1,1]).map(v=>v.toFixed(3))})`,HIDES_:(k?.hides??1).toFixed(3)},uniforms:b.uniforms,
  vertexShader:'varying vec3 ray;void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;gl_Position.z*=.999999;}',
  fragmentShader:`varying vec3 ray;uniform sampler2D plate;uniform float azimuth,bias,gain,fill,night,time,damp,dusk;uniform vec3 air,key,sun,gild;
   ${dice}${heavens}${halo}
   float thin(float az,float el){vec2 q=vec2(az*3.2+time*.0016,el*9.);return ns(q)*.5+ns(q*2.3+7.)*.28+ns(q*5.1+3.)*.15+ns(q*11.+1.)*.07;}
   void main(){
    vec3 d=normalize(ray);float el=asin(clamp(d.y,-1.,1.)),az=atan(d.x,-d.z);
    float town=.26+.74*exp(-pow((az-.10)/.62,2.))+.45*exp(-pow((3.14159-abs(az))/.75,2.)),top=1.-smoothstep(.62,.95,d.y);
    if(night>.5){
     // Thin cloud, lit from below. It drifts in from the sea.
     // Straight behind the start, where the angle jumps, one end of it grows into the other.
     float c=thin(az,el);if(az>2.1)c=mix(c,thin(az-6.2831853,el),smoothstep(2.1,3.1416,az));c=smoothstep(.40,.78,c)*smoothstep(-.02,.10,el)*exp(-el*4.6);
     vec3 h=halo(el)*town*(1.+.12*damp);h+=TOWN_*vec3(.052,.036,.031)*c*town*(.4+exp(-el*7.));h*=TINT_;
     gl_FragColor=vec4(h,clamp(.62+.36*exp(-el*3.)+.3*c,0.,.985)*top*HIDES_);gl_FragColor.rgb*=top;
    }else{
     // By day a band of haze, lighter than the sky above.
     vec3 h=mix(heavens(normalize(vec3(d.x,.05,d.z))),air,.35)*1.02;float a=.46*exp(-max(0.,el)*11.);h=mix(h,vec3(dot(h,vec3(.3,.5,.2))),.3*exp(-max(0.,el)*8.));
     // In the evening the sun is behind all that air, and the edge of the sky takes its colour, most of all on his side.
     float near_=.5+.5*dot(normalize(d.xz+1e-4),normalize(sun.xz+1e-4));h=mix(h,h*vec3(1.42,1.06,.74)+key*gild*vec3(.05,.034,.018),dusk*(.25+.75*near_*near_));a=mix(a,.80*exp(-max(0.,el)*6.5),dusk*(.45+.55*near_));
     // Fair weather over the sea behind the town: a drawn-out bank of thin cloud, and a veil of ice high up.
     // They only come with the sun; under a closed sky there is nothing to add.
     float fair=smoothstep(1.4,3.,key.y)*smoothstep(.012,.05,el);
     if(fair>0.&&el<.62){
      vec2 q=vec2(az*3.4-time*.0007,el*17.+1.7*sin(az*2.3));float w=ns(q*vec2(.45,.6)+3.),f=ns(q*2.3+7.)*.52+ns(q*5.3+vec2(0.,time*.003))*.29
       #ifdef LOW
       +.095
       #else
       +ns(q*11.7)*.19
       #endif
       ,o=ns(q*2.3+7.+vec2(sun.x>0.?.16:-.16,.30))*.52+ns(q*5.3+vec2(.08,.2))*.29;
      float c=smoothstep(.55,.80,w*.62+f*.62)*smoothstep(.40,.14,el)*smoothstep(0.,.4,3.1416-abs(az)),lit=clamp(.55+2.2*(f-.19*.5-o),0.,1.);
      vec2 p=d.xz/(max(d.y,0.)+.17);p=vec2(p.x*.88-p.y*.47,p.x*.47+p.y*.88)+vec2(time*.0009,0.);p.y+=.35*ns(p*.7);
      float ice=smoothstep(.44,.92,ns(p*vec2(.55,2.3)+4.)*.50+ns(p*vec2(1.5,7.4)+9.)*.31
       #ifdef LOW
       +.09)
       #else
       +ns(p*vec2(5.6,21.))*.19)
       #endif
       *smoothstep(.07,.26,el)*smoothstep(.62,.36,el)*.24;
      vec3 bright=(key*gild*.30+fill*vec3(.34,.37,.42)),dull=h*.80+fill*.03,k=mix(dull,bright,lit*mix(.8,.42,dusk));float b=c*.70*fair;
      h=mix(h*a,k,b)+bright*mix(.62,.24,dusk)*ice*(1.-b)*fair;a=1.-(1.-a)*(1.-b)*(1.-ice*fair);gl_FragColor=vec4(h,a);
     }else gl_FragColor=vec4(h*a,a);
    }
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true
 const o=new T.Mesh(g,m);o.name='City glow';o.frustumCulled=false;o.renderOrder=-15;o.userData.noShadow=true;return o
}
