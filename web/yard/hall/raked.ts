// The sand of the hall at a quarter to eleven at night. The harrow went over it in the afternoon, in lanes
// along the hall, and left its lines. Since then horses have walked there. It was watered in between: where the
// water stood it is dark and closed, and beside that it has dried and is pale. Everything here comes on top of
// what the ride draws, and is taken off again when the walk is over.
import * as T from 'three'

export function raked(sc:T.Object3D){
 let on=true;const done=new Set<T.Material>()
 function rake(){
 const floor=sc.getObjectByName('Competition surface') as T.Mesh|undefined,m=floor?.material as T.MeshStandardMaterial|T.MeshLambertMaterial|undefined
 if(!m||m.customProgramCacheKey().includes('-raked'))return
 const before=m.onBeforeCompile,key=m.customProgramCacheKey;done.add(m)
 m.onBeforeCompile=(s,r)=>{
  before.call(m,s,r);if(!on)return
  // Without a graphics card the floor is a plainer stuff, and there the lines were left out without a word.
  const light=['#include <lights_physical_fragment>','#include <lights_lambert_fragment>'].find(k=>s.fragmentShader.includes(k)),physical=light?.includes('physical');if(!light||!s.fragmentShader.includes('varying vec2 groundAt'))return
  s.fragmentShader=s.fragmentShader.replace('void main() {',`
   float rh_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float rn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh_(i),rh_(i+vec2(1,0)),f.x),mix(rh_(i+vec2(0,1)),rh_(i+vec2(1,1)),f.x),f.y);}
   float rf_(vec2 p){return .52*rn_(p)+.28*rn_(p*2.13+5.1)+.20*rn_(p*4.4+1.7);}
   // One hoof has stood here, or none: how deep the sand lies there, in metres. Horses walk one behind the other, so
   // the prints lie in a few tracks that wind along the hall, and beside them there are only some.
   float hoof_(vec2 p){
    float all=0.;for(int k=0;k<4;k++){vec2 c=floor(p/.46-.5)+vec2(float(k&1),float(k>>1)),h=vec2(rh_(c+3.),rh_(c+9.)),m=(c+.5)*.46;
     float way=abs(fract((m.x+1.9*sin(m.y*.13+1.)+.8*sin(m.y*.31))/6.4)-.5)*6.4;if(rh_(c+17.)>mix(.16,.92,smoothstep(1.35,.35,way)))continue;
     vec2 d=p-(c+.22+.56*h)*.46;float a=1.57+.9*(h.x-.5)+3.1416*step(.5,h.y),x=d.x*cos(a)+d.y*sin(a),y=-d.x*sin(a)+d.y*cos(a),r_=length(vec2(x*1.06,y))+.020*(rn_(p*21.)-.5);
     // A wall of iron, open behind, the sole a little higher than it, and the sand that it pushed up in front.
     all+=-.030*smoothstep(.080,.060,r_)*(.60+.40*smoothstep(.030,.054,r_))*(1.-.6*smoothstep(-.020,-.050,x)*smoothstep(.03,.0,abs(y)))+.010*exp(-pow((r_-.094)/.017,2.))*(.7+.6*smoothstep(-.05,.07,x));}
    return all;}
   // Which lane of the harrow this is and where in it: the tractor went up and down the hall, a little less straight each time.
   vec2 lane_(vec2 p){float l=p.x/2.35+.13*rn_(vec2(p.y*.09,3.)),i=floor(l);return vec2(i,p.x+.07*sin(p.y*.19+i*2.)+.030*rn_(p*vec2(1.2,2.6))+.022*rn_(p*vec2(7.,5.))+.014*rn_(p*vec2(23.,15.))+.05*rh_(vec2(i,5.)));}
   // The teeth stand a hand's breadth apart, no two pairs alike. Each cuts as deep as it hangs, and here and there the
   // sand has run back into the line.
   float teeth_(vec2 p){vec2 l=lane_(p);float t=l.y/.074;t+=.55*rn_(vec2(t*.61,l.x));float n=floor(t),v=.5-.5*cos(6.2832*t);return pow(v,1.2)*(.45+.55*rh_(vec2(n,l.x)))*smoothstep(.16,.60,.55*rn_(vec2(n*7.3,p.y*1.1))+.45*rn_(p*vec2(2.1,1.9)));}
   float crumbs_(vec2 p){return .0085*rn_(p*23.)+.0055*rn_(p*51.);}
   float raked_(vec2 p,float fine){float e=abs(fract(p.x/2.35+.13*rn_(vec2(p.y*.09,3.)))-.5);return .0125*teeth_(p)*fine+.026*smoothstep(.455,.492,e);}
   void main() {`)
   .replace(light,`{
    // The lines run along the hall, away from whoever walks there, so what counts is how wide the picture has them, and not how long.
    vec2 q_=groundAt;float px_=length(fwidth(q_)),across_=fwidth(q_.x),near_=1.-smoothstep(.016,.040,across_),see_=1.-smoothstep(.03,.12,min(px_,4.*min(fwidth(q_.y),across_)));
    float wet_=smoothstep(.46,.66,rf_(q_*vec2(.27,.16)+11.)+.08*(rn_(q_*3.1)-.5)),e_=max(.005,min(across_*.5,.018));
    // Where many have gone the lines are trodden out.
    float lay_=smoothstep(.34,.64,rf_(q_*vec2(.30,.17)+3.)),fine_=smoothstep(.012,.004,across_);
    float h0=raked_(q_,near_)*lay_+hoof_(q_)*see_+crumbs_(q_)*fine_,hx=raked_(q_+vec2(e_,0.),near_)*lay_+hoof_(q_+vec2(e_,0.))*see_+crumbs_(q_+vec2(e_,0.))*fine_,hz=raked_(q_+vec2(0.,e_),near_)*lay_+hoof_(q_+vec2(0.,e_))*see_+crumbs_(q_+vec2(0.,e_))*fine_;
    vec3 up_=normalize(vec3(-(hx-h0)/e_,1.,-(hz-h0)/e_)*vec3(1.35,1.,1.35));normal=normalize(normal*.55+(viewMatrix*vec4(up_-vec3(0.,.55,0.),0.)).xyz);
    // Far away the lines are one tone, light and dark by the lane, as on a lawn that was mown.
    float side_=sign(fract(q_.x/4.70+.065*rn_(vec2(q_.y*.09,3.)))-.5);
    // Between two backs it is dark, because no lamp reaches down there, and the back has dried.
    float deep_=mix(1.,mix(.80,1.15,teeth_(q_)),near_*lay_),print_=hoof_(q_)*see_;
    diffuseColor.rgb*=mix(1.34,.66,wet_)*(1.+.10*side_*lay_*(1.-near_*.6))*deep_*(1.+24.*clamp(print_,-.021,.012));
    ${physical?'roughnessFactor=mix(roughnessFactor,roughnessFactor*.70,wet_);':''}
   }
   ${light}`)
 }
 m.customProgramCacheKey=()=>key.call(m)+(on?'-raked':'');m.needsUpdate=true
 }
 rake()
 return {
  // The sand of the ride is painted when its pictures have come, and that can be after the walk was made. Whoever
  // came last had the shader for himself: the lines were never seen. So it is asked before every picture.
  keep:rake,
  dispose(){on=false;for(const m of done)m.needsUpdate=true}
 }
}
