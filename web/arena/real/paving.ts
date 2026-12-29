// WHAT LIES ROUND A RING WHERE NOTHING GROWS: asphalt and rolled gravel, near enough to count the stones. The pictures are the two
// layers of the estate's own sheets. What makes them ground that is in use is told here in metres: the lengths in which the machine laid
// the asphalt and the seams between them, squares that were dug up and closed again, hair cracks, drops of oil, sand that boots and
// hooves have carried out of the ring. Give the material to a Body of its own (body.ts) and put that into the scene, not into settle().
//
//   const way=new Body();way.quad(paving({kind:'asphalt',tone:0x5e5751,strewn:0xc9beac,cover:.2}),...);way.into(group(s.sc))
import * as T from 'three'
import {wallSheets} from '../../estate'

export type Paving={kind:'asphalt'|'gravel',tone:number,
 // GLSL over p, the place in metres (x and z): how many metres inside its edge a point lies. With it the shape may be drawn a little
 // too large, and the edge comes out as ragged as `ragged` says, in metres. Without it the ground ends where the shape ends.
 within?:string,ragged?:number,
 // What lies loose on it: its colour, and how much of the ground it covers.
 strewn?:number,cover?:number,
 // Width of the lengths the asphalt was laid in, and along which axis they run.
 lane?:number,along?:'x'|'z',
 // Laid a year or two ago: no cracks in it yet, straight thin seams.
 sound?:boolean,low?:boolean}
const kept=new Map<string,T.MeshStandardMaterial>()
const three=(v:number)=>'vec3('+new T.Color(v).toArray().map(x=>x.toFixed(4)).join(',')+')',n=(v:number)=>v.toFixed(3)
export function paving(o:Paving){
 const id=JSON.stringify(o),was=kept.get(id);if(was)return was
 const m=new T.MeshStandardMaterial({roughness:.95}),{kind,low=false}=o,tar=kind==='asphalt',lane=o.lane??3.4,[a,c]=o.along==='x'?['y','x']:['x','y'];m.name=tar?'Asphalt':'Gravel'
 m.userData.gives=new T.Color(o.tone).multiplyScalar(.92).toArray();m.userData.kept=true
 m.onBeforeCompile=s=>{
  const [walls,lean]=wallSheets()??[];Object.assign(s.uniforms,{walls:{value:walls??null},wallsN:{value:lean??null}})
  s.vertexShader='varying vec3 at3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`varying vec3 at3;uniform highp sampler2DArray walls,wallsN;
   float ph(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float pn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(ph(i),ph(i+vec2(1.,0.)),f.x),mix(ph(i+vec2(0.,1.)),ph(i+1.),f.x),f.y);}
   vec3 stone_(float l,vec2 q,out vec2 k){vec3 t=texture(walls,vec3(q,l)).rgb;k=texture(wallsN,vec3(q,l)).xy*2.-1.;return t*t*2.5;}
   vec2 tilt_;float rough_;
  `+s.fragmentShader.replace('#include <map_fragment>',`{
    vec2 p=at3.xz,n1,n2;float px=max(length(dFdx(p)),length(dFdy(p))),near=1.-smoothstep(.012,.10,px),mid=1.-smoothstep(.06,.5,px);
    ${o.within?`float in_=${o.within};in_+=${n(o.ragged??.2)}*((pn(p*1.1)-.5)*1.2+(pn(p*4.3+7.)-.5)*.7+(pn(p*13.)-.5)*.3);if(in_<0.)discard;`:''}
    float big=pn(p*.047+3.)*.5+pn(p*.15)*.3+pn(p*.47)*.2,fine=pn(p*2.1)*.5+pn(p*6.7)*.3+pn(p*19.)*.2;rough_=.95;
    ${tar?`${o.sound?'/* The sheet of old asphalt has a crack in it. A new road shows its small stones instead. */vec3 a_=stone_(9.,p*1.9,n1),b_=stone_(9.,vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6)*1.1+.3,n2);a_=vec3(.35+.65*dot(a_,vec3(.34,.5,.16)));b_=vec3(.35+.65*dot(b_,vec3(.34,.5,.16)));n1*=.5;n2*=.5;':'vec3 a_=stone_(11.,p*.62,n1),b_=stone_(11.,vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6)*.27+.3,n2);'}
    vec3 col=${three(o.tone)}*mix(vec3(1.),mix(a_,b_,.35),.35+.65*mid)*(.80+.34*big)*(.94+.12*fine);
    // Each length has its own batch, and a seam filled with pitch.
    float u=p.${a}/${n(lane)}+${o.sound?'.006':'.035'}*(pn(vec2(p.${c}*.21,2.))-.5),i_=floor(u),s_=abs(fract(u)-.5)*2.;col*=.95+.10*ph(vec2(i_,4.));
    ${low?'':`col*=1.-${o.sound?'.18':'.40'}*smoothstep(1.-${n(.05/lane)}-px*.8,1.,s_)*mix(.35,1.,near);
    // Dug up and closed again: darker, smoother, a line of pitch round it.
    {vec2 k=floor(p/9.),h_=vec2(.5+1.4*ph(k+1.),.35+.9*ph(k+5.)),o_=abs(p-(k+.5)*9.-3.*(vec2(ph(k+2.),ph(k+3.))-.5))-h_;float e_=max(o_.x,o_.y);if(ph(k+8.)>.62){col=mix(col,col*.74,smoothstep(.01,-.01,e_));col*=1.-.38*smoothstep(.035+px,.0,abs(e_));}}
    // Hair cracks wander where the ground below has given way.
    ${o.sound?'':`{float w=abs(pn(p*.55+3.*vec2(pn(p*1.3),pn(p*1.3+5.)))-.5),v=abs(pn(p*.9+9.+2.*vec2(pn(p*2.1),pn(p*2.1+3.)))-.5),z_=smoothstep(.50,.66,pn(p*.09+11.));col*=1.-.5*mid*z_*max(smoothstep(.007+px*.5,.001,w),.7*smoothstep(.006+px*.5,.001,v));}`}
    // Oil under every cart that ever stood here.
    {vec2 k=floor(p/2.3),o_=(k+.2+.6*vec2(ph(k+.3),ph(k+.7)))*2.3;float r_=.04+.26*pow(ph(k+4.1),4.);if(ph(k+6.2)>.55){float d_=length((p-o_)*vec2(1.,.8+.5*ph(k)))+.10*(pn(p*7.)-.5);col*=1.-.42*smoothstep(r_,r_*.35,d_);rough_-=.25*smoothstep(r_,0.,d_);}}`}
    tilt_=(n1*.8+n2*.4)*near;`
    :`vec3 a_=stone_(9.,p*.66,n1),b_=stone_(9.,vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6)*.41+.4,n2),st=mix(a_,b_,.42);float l_=dot(st,vec3(.34,.5,.16));
    vec3 col=${three(o.tone)}*mix(vec3(1.),mix(vec3(l_),st,.45)*(.60+.40*l_),.4+.6*mid)*(.80+.40*big);
    // Fine dust where feet and wheels have pressed it down, loose stones thrown up beside.
    float walked=smoothstep(.42,.66,pn(p*vec2(.34,.27)+21.)*.7+pn(p*1.6)*.3);col=mix(col,${three(o.tone)}*(.90+.20*fine)*1.10,.55*walked);
    col*=1.-.30*smoothstep(.74,.84,pn(p*31.))*near*(1.-walked);
    // Twigs, dry leaves, a weed.
    {vec2 k=floor(p*3.1),o_=fract(p*3.1)-.25-.5*vec2(ph(k+.1),ph(k+.6));float t_=6.28*ph(k+3.),q_=length(vec2(o_.x*cos(t_)+o_.y*sin(t_),(o_.y*cos(t_)-o_.x*sin(t_))*(2.5+4.*ph(k+5.))));if(ph(k+9.)>.80)col=mix(col,mix(vec3(.10,.065,.035),vec3(.24,.17,.08),ph(k+2.)),.8*smoothstep(.13,.09,q_)*near);}
    tilt_=(n1+n2*.7)*.75*near*(1.-.6*walked);`}
    ${o.strewn!==undefined?`{float s1=pn(p*.61+13.)*.5+pn(p*2.7)*.3+pn(p*9.1)*.2,s2=smoothstep(.50,.74,s1+${n((o.cover??.2)-.42)});col=mix(col,${three(o.strewn)}*(.82+.36*fine),s2*(.55+.45*smoothstep(.35,.65,pn(p*37.))*near));rough_=mix(rough_,.97,s2);tilt_*=1.-.7*s2;}`:''}
    ${o.within?`col*=mix(.66,1.,smoothstep(0.,.22,in_));`:''}
    diffuseColor.rgb=col;}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=rough_;')
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(tilt_.x,0.,-tilt_.y)*.55);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.5;material.specularF90=.2;')
 }
 m.customProgramCacheKey=()=>'paving'+id;kept.set(id,m);return m
}
