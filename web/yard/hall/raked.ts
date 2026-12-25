// The sand of the hall at a quarter to eleven at night. The harrow went over it in the afternoon, in lanes
// along the hall, and left its lines. Since then horses have walked there. It was watered in between: where the
// water stood it is dark and closed, and beside that it has dried and is pale. Everything here comes on top of
// what the ride draws, and is taken off again when the walk is over.
import * as T from 'three'

export function raked(sc:T.Object3D){
 let on=true;const done=new Set<T.Material>()
 function rake(){
 const floor=sc.getObjectByName('Competition surface') as T.Mesh|undefined,m=floor?.material as T.MeshStandardMaterial|T.MeshLambertMaterial|undefined
 if(!m||m.customProgramCacheKey().includes('-raked3'))return
 const before=m.onBeforeCompile,key=m.customProgramCacheKey;done.add(m)
 m.onBeforeCompile=(s,r)=>{
  before.call(m,s,r);if(!on)return
  // Without a graphics card the floor is a plainer stuff, and there the lines were left out without a word.
  const light=['#include <lights_physical_fragment>','#include <lights_lambert_fragment>'].find(k=>s.fragmentShader.includes(k)),physical=light?.includes('physical');if(!light||!s.fragmentShader.includes('varying vec2 groundAt'))return
  s.fragmentShader=s.fragmentShader.replace('void main() {',`
   float rh_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float rn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh_(i),rh_(i+vec2(1,0)),f.x),mix(rh_(i+vec2(0,1)),rh_(i+vec2(1,1)),f.x),f.y);}
   float rf_(vec2 p){return .52*rn_(p)+.28*rn_(p*2.13+5.1)+.20*rn_(p*4.4+1.7);}
   // One hoof has stood here, or none: how deep the sand lies there, in metres, and how much of the old floor is gone.
   // Horses walk one behind the other, so the prints lie in tracks that wind along the hall, each trodden by one horse on his way
   // up or down. At a walk the hind foot comes down where the fore foot of that side has just left, half a hand farther on, and
   // then the other side, half a stride later: two and two, left and right, always the same four feet.
   float trail_(float id,float y){return (id+.5+.42*(rh_(vec2(id,3.))-.5))*1.72+.62*sin(y*.13+id*2.1)+.22*sin(y*.37+id*4.);}
   vec2 print_(vec2 d,float dir_,float lean_,vec2 c,float old_,float hind_){
    float a=1.5708*dir_+lean_+.16*(rh_(c+3.)-.5),x=d.x*cos(a)+d.y*sin(a),y=-d.x*sin(a)+d.y*cos(a);
    // Round in front, open and flat at the heels. The hind one is narrower and more pointed.
    float r_=length(vec2(x*mix(.98,.84,old_)*(x<0.?.90:1.),y*mix(1.02,1.12,hind_)))+(.010+.024*old_)*(rn_(vec2(.8*d.x+.6*d.y,.8*d.y-.6*d.x)*19.+c)-.5)+(.007+.010*old_)*(rn_(vec2(.5*d.x-.87*d.y,.5*d.y+.87*d.x)*43.+c)-.5);
    float in_=smoothstep(.075+.016*old_,.056-.026*old_,r_),toe_=smoothstep(-.065,.060,x),heel_=smoothstep(-.040,-.066,x);vec2 all;
    all.x=-in_*mix(.007+.036*toe_*toe_,.007+.009*toe_,old_)*(1.-.65*heel_)+(1.-old_)*.011*in_*smoothstep(.016,-.050,x)*smoothstep(.026,.004,abs(y)*(1.+6.*max(0.,x+.02)))
     // The toe digs in and throws the sand back, over the heel and out behind it. In front stands a small wall that the toe has pushed up.
     +(1.-.60*old_)*(.013*smoothstep(.018,.0,abs(r_-.090))*smoothstep(.045,.085,x)*(.4+rn_(d*31.+c))+.010*smoothstep(-.070,-.095,x)*smoothstep(-.190,-.115,x)*smoothstep(.060,.020,abs(y))*(.3+1.1*rn_(d*37.+c)));
    all.y=max(in_,smoothstep(.135,.090,r_)*.55)*(1.-.25*old_);return all;}
   vec2 hoof_(vec2 p){
    vec2 all=vec2(0.);for(int j=0;j<3;j++){float id=floor(p.x/1.72-.5)+float(j)-.0,late_=rh_(vec2(id,11.)),dir_=rh_(vec2(id,7.))>.38?1.:-1.,slip_=1.64*rh_(vec2(id,5.));if(late_>.86)continue;
     for(int k=0;k<2;k++){float s_=float(k),n=floor((p.y-slip_)/1.64-.5*s_+.5),y0=(n+.5*s_)*1.64+slip_,mid=trail_(id,y0),turn_=-(trail_(id,y0+.3)-trail_(id,y0-.3))/.6;if(abs(p.x-mid)>.36||abs(p.y-y0)>.42)continue;
      for(int f=0;f<2;f++){float h_=float(f);vec2 c=vec2(id*7.+s_*3.+h_,n),o_=vec2(rh_(c+13.),rh_(c+19.))-.5,at_=vec2(mid+(s_*2.-1.)*dir_*(.115-.014*h_)+.045*o_.x,y0+dir_*(h_*.155-.05)+.070*o_.y),d=p-at_;if(dot(d,d)>.042)continue;
       vec2 q=print_(d,dir_,turn_,c,clamp(.20+.75*late_*late_+.40*(rh_(c+23.)-.5)-.12*h_,0.,1.),h_);all=vec2(q.x+all.x*(1.-.75*q.y),max(all.y,q.y));}}}
    return all;}
   // Which lane of the harrow this is and where in it. The tractor went up and down the hall, a little less straight each
   // time, and in places it came back at a slant over what it had done.
   vec3 lane_(vec2 p){if(rf_(p*vec2(.21,.13)+31.)>.56)p=vec2(.985*p.x+.17*p.y,.985*p.y-.17*p.x)+13.;float l=p.x/2.35+.16*rn_(vec2(p.y*.09,3.));return vec3(floor(l),p.x+.07*sin(p.y*.19+floor(l)*2.)+.040*rn_(p*vec2(1.2,2.0))+.012*rn_(p*vec2(7.,5.))+.005*rn_(p*vec2(31.,19.)),fract(l)-.5);}
   // The tines stand three centimetres apart and no two of them alike: one is bent, one is gone, one hangs deep. With all of
   // them as deep as each other the floor was laid with boards. Here and there the sand has run back into the line.
   float teeth_(vec2 p,vec3 l){float t=l.y/.033;t+=.75*rn_(vec2(t*.43,l.x));float n=floor(t),v=.5-.5*cos(6.2832*t),h_=rh_(vec2(n,l.x));return v*(.12+.88*h_*h_)*smoothstep(.30,.66,.50*rn_(vec2(n*7.3,p.y*.9))+.50*rn_(p*vec2(4.3,2.3)));}
   // Its wheels: two bands with the print of the lugs, where nobody has gone since.
   float wheels_(vec2 p,vec3 l){float u=abs(l.z)*2.35-.80,on_=smoothstep(.15,.12,abs(u))*smoothstep(.46,.62,rn_(vec2(p.y*.21,l.x*5.+sign(l.z))));return on_*(-.008+.010*smoothstep(.30,.42,abs(fract((p.y+abs(u)*.9)/.115+.03*rn_(p*9.))-.5)));}
   // What lies loose: grit, and clods as large as a nut.
   // Each layer is turned against the others, or the squares that the noise is made of are seen, and the sand is a woven mat.
   float crumbs_(vec2 p){vec2 a=vec2(.80*p.x+.60*p.y,.80*p.y-.60*p.x),b=vec2(.34*p.x-.94*p.y,.34*p.y+.94*p.x);a+=.012*rn_(p*31.);return .0050*rn_(a*21.)+.0046*rn_(b*47.)+.0024*rn_(a*103.)+.0068*smoothstep(.66,.90,rn_(b*33.+4.))*rn_(a*13.+7.);}
   // The floor without a hoof: long hollows, lines while nobody has trodden them out, and lumps where they have.
   float bare_(vec2 p,float lay,float near,float fine){vec3 l=lane_(p);return .030*rf_(p*1.6)+mix(.018*rf_(p*7.),.0085*teeth_(p,l)*near+wheels_(p,l)*near+.010*smoothstep(.455,.495,abs(l.z))*rn_(p*vec2(3.,2.)),lay)+crumbs_(p)*fine;}
   void main() {`)
   .replace(light,`{
    // The lines run along the hall, away from whoever walks there, so what counts is how wide the picture has them, and not how long.
    vec2 q_=groundAt;float px_=length(fwidth(q_)),across_=fwidth(q_.x),near_=1.-smoothstep(.007,.019,across_),see_=1.-smoothstep(.03,.12,min(px_,4.*min(fwidth(q_.y),across_)));
    float wet_=smoothstep(.44,.70,rf_(q_*vec2(.27,.16)+11.)+.14*(rn_(q_*3.1)-.5)+.06*(rn_(q_*11.)-.5)),e_=max(.004,min(across_*.5,.014));
    // Where many have gone the lines are trodden out.
    float lay_=smoothstep(.36,.62,rf_(q_*vec2(.30,.17)+3.)+.10*(rn_(q_*2.3)-.5)),fine_=smoothstep(.012,.004,across_);
    vec2 p0=hoof_(q_)*see_,px=hoof_(q_+vec2(e_,0.))*see_,pz=hoof_(q_+vec2(0.,e_))*see_;float w_=1.-p0.y;
    float h0=bare_(q_,lay_,near_,fine_)*w_+p0.x,hx=bare_(q_+vec2(e_,0.),lay_,near_,fine_)*w_+px.x,hz=bare_(q_+vec2(0.,e_),lay_,near_,fine_)*w_+pz.x;
    vec3 up_=normalize(vec3(-(hx-h0)/e_,1.,-(hz-h0)/e_)*vec3(1.25,1.,1.25));normal=normalize(normal*.45+(viewMatrix*vec4(up_-vec3(0.,.45,0.),0.)).xyz);
    // Far away the lines are one tone, light and dark by the lane, as on a lawn that was mown.
    vec3 lane0_=lane_(q_);float side_=sign(fract(lane0_.x*.5)-.25);
    // Between two backs a little more is damp, and a back has dried. What a hoof turned up from below is darker, and in the hole itself no lamp reaches down.
    float deep_=mix(1.,mix(.93,1.07,teeth_(q_,lane0_)),near_*lay_*w_),grit_=1.+.20*(rn_(vec2(.80*q_.x+.60*q_.y,.80*q_.y-.60*q_.x)*113.)-.5)*fine_+.14*(rf_(q_*2.7)-.5);
    // Sand with felt in it is grey and yellow, and never the brown of earth or of a floor of wood.
    {float v_=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,v_*vec3(1.13,1.,.80),.60);}
    diffuseColor.rgb*=mix(1.70,.98,wet_)*(1.+.07*side_*lay_*(1.-near_*.7))*deep_*grit_*(1.+10.*clamp(p0.x,-.030,.012))*(1.-.08*p0.y);
    ${physical?'roughnessFactor=mix(max(roughnessFactor,.90),.84,wet_);':''}
   }
   ${light}`)
 }
 m.customProgramCacheKey=()=>key.call(m)+(on?'-raked3':'');m.needsUpdate=true
 }
 rake()
 return {
  // The sand of the ride is painted when its pictures have come, and that can be after the walk was made. Whoever
  // came last had the shader for himself: the lines were never seen. So it is asked before every picture.
  keep:rake,
  dispose(){on=false;for(const m of done)m.needsUpdate=true}
 }
}
