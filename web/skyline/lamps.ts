// All the small lights of the town in one draw: red ones on the roofs, those in the
// streets and on the bridge, and the cars, which are only ever seen as lights.
import * as T from 'three'
import type {Light} from './facade'
import {borrowed,dice,halo,heavens} from './facade'

// from, to, colour, phase, speed, life, size. See Site.lamp.
export const lampRow=13
export function lamps(rows:number[][],l:Light){
 const g=new T.BufferGeometry(),put=(name:string,at:number,size:number)=>g.setAttribute(name,new T.Float32BufferAttribute(rows.flatMap(r=>r.slice(at,at+size)),size))
 put('position',0,3);put('goal',3,3);put('dye',6,3);put('life',9,4)
 const b=borrowed(l),m=new T.ShaderMaterial({name:'City lamps',transparent:true,depthWrite:false,blending:T.AdditiveBlending,defines:b.defines,uniforms:{...b.uniforms,tall:{value:1080}},
  vertexShader:`attribute vec3 goal,dye;attribute vec4 life;uniform float time,tall,lamps,night,damp;varying vec3 glow;
   void main(){
    vec3 p=position;if(life.y>0.){float l=distance(position,goal),k=fract(life.x+time*life.y/max(l,1.));k=mix(k,k+.012*sin(k*40.+life.x*60.),step(.001,life.y));p=mix(position,goal,k);}
    vec4 v=viewMatrix*vec4(p,1.);float d=length(v.xyz);
    float on=1.;if(life.z>.5&&life.z<1.5)on=.12+.88*pow(.5+.5*sin(time*(1.5+.7*life.x)+life.x*40.),1.6);if(life.z>1.5)on=step(.86,fract(time*.9+life.x));
    if(life.z<.5&&life.y<=0.)on=step(life.x,lamps*1.4);
    // Half a metre of lamp and its halo. It never gets smaller than two points, only weaker.
    v.xyz*=1.-1.6/d;gl_Position=projectionMatrix*v;float s=life.w*(life.z>.5?2.3:2.9)*tall*.5*projectionMatrix[1][1]/d,q=clamp(s,2.2,14.);gl_PointSize=q;
    glow=dye*on*max(lamps*step(.3,lamps),life.z>.5?.25:0.)*min(1.,s*s/(q*q)*1.6+.35)*exp(-d*.00035*damp);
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
export function glow(l:Light){
 const b=borrowed(l),g=new T.CylinderGeometry(1,1,1.5,48,8,true).translate(0,.72,0)
 const m=new T.ShaderMaterial({name:'City glow',side:T.BackSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,defines:b.defines,uniforms:b.uniforms,
  vertexShader:'varying vec3 ray;void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;gl_Position.z*=.9999895;}',
  fragmentShader:`varying vec3 ray;uniform sampler2D plate;uniform float azimuth,bias,gain,night,time,damp;uniform vec3 air;
   ${dice}${heavens}${halo}
   void main(){
    vec3 d=normalize(ray);float el=asin(clamp(d.y,-1.,1.)),az=atan(d.x,-d.z);
    float town=.26+.74*exp(-pow((az-.10)/.62,2.))+.45*exp(-pow((3.14159-abs(az))/.75,2.)),top=1.-smoothstep(.62,.95,d.y);
    if(night>.5){
     // Thin cloud, lit from below. It drifts in from the sea.
     vec2 q=vec2(az*3.2+time*.0016,el*9.);float c=ns(q)*.5+ns(q*2.3+7.)*.28+ns(q*5.1+3.)*.15+ns(q*11.+1.)*.07;c=smoothstep(.40,.78,c)*smoothstep(-.02,.10,el)*exp(-el*4.6);
     vec3 h=halo(el)*town*(1.+.12*damp);h+=vec3(.052,.036,.031)*c*town*(.4+exp(-el*7.));
     gl_FragColor=vec4(h,clamp(.62+.36*exp(-el*3.)+.3*c,0.,.985)*top);gl_FragColor.rgb*=top;
    }else{
     // By day a band of haze, lighter than the sky above.
     vec3 h=mix(heavens(normalize(vec3(d.x,.05,d.z))),air,.35)*1.02;float a=.34*exp(-max(0.,el)*15.);gl_FragColor=vec4(h*a,a);
    }
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true
 const o=new T.Mesh(g,m);o.name='City glow';o.frustumCulled=false;o.renderOrder=-15;o.userData.noShadow=true;return o
}
