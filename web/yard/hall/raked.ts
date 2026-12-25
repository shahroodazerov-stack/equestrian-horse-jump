// The sand of the hall at a quarter to eleven at night. The harrow went over it in the afternoon, in lanes
// along the hall, and left its lines. Since then horses have walked there. It was watered in between: where the
// water stood it is dark and closed, and beside that it has dried and is pale. Everything here comes on top of
// what the ride draws, and is taken off again when the walk is over.
import * as T from 'three'

export function raked(sc:T.Object3D){
 const floor=sc.getObjectByName('Competition surface') as T.Mesh|undefined,m=floor?.material as T.MeshStandardMaterial|undefined
 if(!m||!m.isMeshStandardMaterial)return {dispose(){}}
 const before=m.onBeforeCompile,key=m.customProgramCacheKey
 m.onBeforeCompile=(s,r)=>{
  before.call(m,s,r)
  if(!s.fragmentShader.includes('varying vec2 groundAt')||!s.fragmentShader.includes('#include <lights_physical_fragment>'))return
  s.fragmentShader=s.fragmentShader.replace('void main() {',`
   float rh_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float rn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh_(i),rh_(i+vec2(1,0)),f.x),mix(rh_(i+vec2(0,1)),rh_(i+vec2(1,1)),f.x),f.y);}
   float rf_(vec2 p){return .52*rn_(p)+.28*rn_(p*2.13+5.1)+.20*rn_(p*4.4+1.7);}
   // One hoof has stood here, or none: how deep the sand lies there, in metres.
   float hoof_(vec2 p){
    float all=0.;for(int k=0;k<4;k++){vec2 c=floor(p/.62-.5)+vec2(float(k&1),float(k>>1)),h=vec2(rh_(c+3.),rh_(c+9.));if(rh_(c+17.)>.30+.5*rf_(c*.13))continue;
     vec2 d=p-(c+.25+.5*h)*.62;float a=6.283*h.x,x=d.x*cos(a)+d.y*sin(a),y=-d.x*sin(a)+d.y*cos(a),r_=length(vec2(x*1.08,y));
     // A wall of iron, open behind, and the sole a little higher than it.
     all+=-.016*smoothstep(.074,.056,r_)*(.62+.38*smoothstep(.030,.054,r_))*(1.-.7*smoothstep(-.020,-.050,x)*smoothstep(.03,.0,abs(y)))+.007*exp(-pow((r_-.088)/.013,2.));}
    return all;}
   float raked_(vec2 p,float fine){float lane=p.y/2.35+.10*rn_(vec2(p.x*.11,3.)),i=floor(lane),e=abs(fract(lane)-.5),y=p.y+.05*sin(p.x*.23+i*2.)+.012*rn_(p*2.6);
    float line=.5+.5*sin(y*(6.2832/.074));line=pow(line,1.6)*(.72+.42*rn_(vec2(p.x*1.7,p.y*9.)));return (.0110*line*fine+.018*smoothstep(.462,.495,e));}
   void main() {`)
   .replace('#include <lights_physical_fragment>',`{
    vec2 q_=groundAt;float px_=length(fwidth(q_)),across_=fwidth(q_.y),near_=1.-smoothstep(.016,.036,across_),see_=1.-smoothstep(.03,.10,min(px_,4.*min(fwidth(q_.x),across_)));
    float lay_=smoothstep(.34,.62,rf_(q_*.21+3.)),wet_=smoothstep(.46,.66,rf_(q_*vec2(.16,.27)+11.)+.08*(rn_(q_*3.1)-.5)),e_=max(.006,min(px_*.5,.030));
    // Where many have gone the lines are trodden out.
    float h0=raked_(q_,near_)*lay_+hoof_(q_)*see_,hx=raked_(q_+vec2(e_,0.),near_)*lay_+hoof_(q_+vec2(e_,0.))*see_,hz=raked_(q_+vec2(0.,e_),near_)*lay_+hoof_(q_+vec2(0.,e_))*see_;
    vec3 up_=normalize(vec3(-(hx-h0)/e_,1.,-(hz-h0)/e_)*vec3(2.1,1.,2.1));normal=normalize(normal+(viewMatrix*vec4(up_-vec3(0.,1.,0.),0.)).xyz);
    // Far away the lines are one tone, light and dark by the lane, as on a lawn that was mown.
    float lane_=sign(fract(q_.y/4.70+.05*rn_(vec2(q_.x*.11,3.)))-.5);
    // In so little light the eye finds a hoof print by the dark in it, and a line of the harrow by the dry sand on its back.
    diffuseColor.rgb*=mix(1.42,.62,wet_)*(1.+.11*lane_*lay_)*(1.+mix(34.,46.,step(h0,0.))*clamp(h0-.0030*near_*lay_,-.016,.013))*(.90+.20*rn_(q_*9.));
    roughnessFactor=mix(roughnessFactor,roughnessFactor*.70,wet_);
   }
   #include <lights_physical_fragment>`)
 }
 m.customProgramCacheKey=()=>key.call(m)+'-raked';m.needsUpdate=true
 return {dispose(){m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true}}
}
