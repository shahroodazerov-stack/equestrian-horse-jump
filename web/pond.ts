// The water of a crossing: brown and shallow, lit through the surface by
// the sky it mirrors. The mesh runs a little past the waterline, where
// wet earth takes over from the pool.
import * as T from 'three'
import {wakeShader,wakeUniform} from './shallows'

export function pondWater(){
 const clock={value:0}
 const m=new T.MeshStandardMaterial({name:'Pond water',roughness:.045,metalness:0,transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide,envMapIntensity:1.1})
 m.onBeforeCompile=s=>{
  s.uniforms.clock=clock;s.uniforms.touch=wakeUniform
  s.vertexShader='varying vec3 pondAt;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n pondAt=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`uniform float clock;varying vec3 pondAt;
   float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   // Value noise with its slope.
   vec3 pn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);float a=ph(i),b=ph(i+vec2(1,0)),c=ph(i+vec2(0,1)),e=ph(i+1.);
    return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y,d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));}
   float wetness,froth;vec3 wake;${wakeShader}
  `+s.fragmentShader.replace('#include <color_fragment>',`
   float depth=vColor.a+.20*(pn(pondAt.xz*1.9).x-.5)+.09*(pn(pondAt.xz*6.7).x-.5);
   wetness=smoothstep(.50,.54,depth);
   float deep=smoothstep(.52,.98,depth);
   float silt=pn(pondAt.xz*.8+vec2(.05*clock,0.)).x*.6+pn(pondAt.xz*2.6-vec2(0.,.04*clock)).x*.4;
   vec3 body=mix(vec3(.130,.098,.056),vec3(.046,.046,.026),deep)*(.8+.4*silt);
   vec3 margin=vec3(.082,.062,.040)*(.75+.5*pn(pondAt.xz*14.).x);
   diffuseColor=vec4(mix(margin,body,wetness),mix(.78*smoothstep(.22,.50,depth),mix(.70,.97,deep),wetness));
   // Bubbles gather in a torn lace, then thin out.
   wake=wakeAt(pondAt.xz,clock);
   {
    vec2 q=pondAt.xz+wake.xy*.06;
    float lace=1.-abs(pn(q*15.+.3*clock).x*2.-1.),fine=1.-abs(pn(q*39.-.5*clock).x*2.-1.);
    froth=smoothstep(1.02-.62*min(1.3,wake.z),1.30-.36*min(1.3,wake.z),lace*.62+fine*.38+.25*wake.z)*wetness;
    diffuseColor=mix(diffuseColor,vec4(.50,.51,.47,1.),froth*.62);
   }
  `).replace('#include <normal_fragment_maps>',`
   {
    vec2 p=pondAt.xz;float reach=length(vViewPosition),calm=1./(1.+reach*.05);
    vec2 g=pn(p*1.1+vec2(.31,.12)*clock).yz*.050+pn(vec2(p.x*.86-p.y*.5,p.x*.5+p.y*.86)*2.7-vec2(.28,.44)*clock).yz*.055+pn(p*6.9+vec2(-.5,.8)*clock).yz*.045*calm;
    normal=normalize(normal-mat3(viewMatrix)*(vec3(g.x,0.,g.y)*.62+vec3(wake.x,0.,wake.y))*wetness);
   }
  `).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.42,roughness,wetness),.75,froth);')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=mix(.35,.62,wetness);')
  .replace('#include <opaque_fragment>',`
   // A steep mirror hides the bed. Near the feet the bed shows through.
   diffuseColor.a=mix(diffuseColor.a,1.,wetness*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.));
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'pond'
 return {material:m,set(tick:number){clock.value=tick/120}}
}

// The open water of the arena: a hand of clear water over a blue liner.
// Rays bent by the ripples gather in bright threads on the vinyl.
export function poolWater(half:readonly [number,number]){
 const clock={value:0}
 const m=new T.MeshStandardMaterial({name:'Clear water',roughness:.05,metalness:0,vertexColors:true,envMapIntensity:1.1})
 m.onBeforeCompile=s=>{
  s.uniforms.clock=clock
  s.vertexShader='varying vec3 poolAt,poolEye;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n poolAt=position;poolEye=transpose(mat3(modelMatrix))*(cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz);')
  s.fragmentShader=`uniform float clock;varying vec3 poolAt,poolEye;
   float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   vec3 pn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);float a=ph(i),b=ph(i+vec2(1,0)),c=ph(i+vec2(0,1)),e=ph(i+1.);
    return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y,d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));}
   float threads(vec2 p,float t){
    mat3 m=mat3(-2.,-1.,2.,3.,-2.,1.,1.,2.,2.);vec3 a=m*vec3(p,t);a=m*a*.5;float l=length(.5-fract(a));
    a=m*a*.4;l=min(l,length(.5-fract(a)));a=m*a*.3;l=min(l,length(.5-fract(a)));return pow(l,6.)*26.;}
   vec2 ripple;float froth;
  `+s.fragmentShader.replace('#include <color_fragment>',`
   {
    vec2 p=poolAt.xz;float reach=length(vViewPosition),calm=1./(1.+reach*.045);
    ripple=pn(p*1.7+vec2(.42,.16)*clock).yz*.055+pn(vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)*4.1-vec2(.35,.62)*clock).yz*.060+pn(p*10.5+vec2(-.8,1.1)*clock).yz*.045*calm;
    // Follow the bent ray down to the vinyl.
    vec3 E=normalize(poolEye),N=normalize(vec3(-ripple.x*.8,1.,-ripple.y*.8)),D=refract(-E,N,.75);
    float path=.15/max(.35,-D.y);vec2 q=p+D.xz*path,edge=vec2(${half[0].toFixed(3)},${half[1].toFixed(3)});
    float light=threads(q*.62+3.,clock*.16),wide=pn(q*.9+vec2(.10,-.07)*clock).x;
    light=mix(light,.42,smoothstep(9.,38.,reach));
    // Folds in the liner, welded seams, and sand carried in by hooves.
    float crease=pn(vec2(q.x*.7+q.y*.4,q.y*5.5+q.x*.8)).y,seam=smoothstep(.018,.006,abs(fract(q.x/1.55+.5)-.5)*1.55);
    float sand=smoothstep(.50,.86,pn(q*2.3+7.).x*.62+pn(q*9.1).x*.38)*(.35+.65*smoothstep(.55,.0,edge.y-abs(q.y)));
    vec3 vinyl=vec3(.020,.120,.285)*(1.+.055*crease)*(1.-.20*seam)*(.86+.28*pn(q*.45+3.).x);
    vinyl=mix(vinyl,vec3(.34,.27,.18),sand*.30);
    vinyl*=.62+.95*light+.18*wide;
    vinyl*=exp(-vec3(1.9,.42,.16)*path*1.4);
    // The walls of the tray keep the sun from the rim.
    vec2 in_=edge-abs(q);float wall=smoothstep(-.02,.16,min(in_.x,in_.y));vinyl*=.40+.60*wall;
    froth=clamp(vColor.a*1.6,0.,1.)*smoothstep(.30,.72,pn(p*17.+clock).x*.55+pn(p*41.-clock*2.).x*.55+vColor.a*.35);
    diffuseColor=vec4(mix(vinyl,vec3(.72,.76,.78),froth*.8),1.);
   }
  `).replace('#include <normal_fragment_maps>','normal=normalize(normal-mat3(viewMatrix)*(mat3(1.)*vec3(ripple.x,0.,ripple.y))*.55);')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.6,froth);')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.55;')
 }
 m.customProgramCacheKey=()=>'pool'+half.join()
 return {material:m,set(tick:number){clock.value=tick/120}}
}
