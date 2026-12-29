// What a rider wears, one function for each piece: how it shines and the few lines of shader
// that draw its seams, folds and wear. web/people/suit.ts puts them together into one draw.
import {fallEnds} from './falls'
import * as T from 'three'
import {canvasTexture} from '../mesh'
import {layer,weavesPars} from '../cloth'
import {flag} from '../flags'
import {VENT,type Stuff} from '../people/suit'
import type {Build} from '../rider'

type P3=[number,number,number]
// Shared by all pieces: relief from a height, noise, and what the back of a coat does.
export const bumpOf=weavesPars+`
 // more: what the height does from this pixel to the next one across and up, for whoever has worked that out himself.
 vec3 relief(vec3 N,vec3 P,float h,vec2 more){
  vec3 q0=dFdx(P),q1=dFdy(P),r1=cross(q1,N),r2=cross(N,q0);float det=dot(q0,r1)*(gl_FrontFacing?1.:-1.);
  vec3 g=sign(det)*((dFdx(h)+more.x)*r1+(dFdy(h)+more.y)*r2);vec3 v=abs(det)*N-g;return dot(v,v)>1e-26?normalize(v):N;
 }
 vec3 relief(vec3 N,vec3 P,float h){return relief(N,P,h,vec2(0.));}
 // Creases: narrow crests that begin and end somewhere, as in cloth that has been worn.
 float ridge(vec3 p,float keen);
 float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float ridge(vec3 p,float keen){float n=2.*(.72*nn(p)+.28*nn(p*2.1+7.3))-1.;return pow(max(0.,1.-3.2*n*n),keen);}
 float sq_(float x){return x*x;}
 // A groove no wider than a pixel catches the low sun in one pixel and not in the next: from afar only its shade is left. w is a pixel in metres.
 float sharp_(float w){return smoothstep(.0011,.00035,w);}
 // Folds side by side, crest at 1: round above and narrow below, as cloth lies.
 float folds(float t){float c=.5+.5*cos(6.2832*t);return 1.-(1.-c)*(1.-c);}
 // The small of the back. When he sits up and grows out of his waist the cloth has too much length there and lies in two or three soft
 // folds from hip to hip; when he folds over a fence it breaks once, where the back leaves the seat. Height, and the shade in the hollow.
 vec2 loin_(vec3 q){
  float up=clamp((strain_.z+.06)/.38,0.,1.),over=clamp((-strain_.z-.22)/.50,0.,1.),w=q.z/.15;if(up+over<.01||q.x>.02)return vec2(0.);
  float back=smoothstep(.02,-.04,q.x)*exp(-sq_(w)*.9),y=q.y-.090+.018*w*w-.25*strain_.x*q.z,un=nn(vec3(q.z*13.,q.y*6.,4.))-.5;
  float g=folds((y+.012*un)/.034+.25),in_=exp(-sq_(y/.040))*(.75+.7*un),cut=exp(-sq_((y+.016+.010*un)/.013))*(.8+.6*un);
  return back*vec2(.0100*up*in_*g-.0115*over*cut,1.15*up*in_*(1.-g)+.95*over*cut);
 }
 // A bent elbow leaves the cloth no room in the crook. It runs away from there in a star of soft folds, up the arm and down it,
 // wider the further they go. turn: round the arm, a half turn from the point of the elbow to the crook. s: metres from the elbow.
 float star(float turn,float s,float bent){
  vec2 w=vec2((3.14159-abs(turn))*.047,s+.004);float r=length(w),a=atan(w.y,w.x),side=turn<0.?3.7:0.;
  float t=1.75*a+.75*nn(vec3(w*17.,side))+.31*side,own=.35+.65*nn(vec3(a*1.9+5.,side,2.));
  return .120*r*exp(-sq_(r/.120))*smoothstep(.006,.030,r)*own*bent*folds(t);
 }
 // What the back of a coat does: x is height in metres, y how dark it is down in the folds.
 vec2 creased(vec3 q,float much){
  float az=abs(q.z),back=smoothstep(.015,-.02,q.x),s=q.z<0.?-1.:1.,reach=s<0.?arms_.x:arms_.y,uneven=1.5*nn(q*vec3(7.,13.,7.)+3.)+.35*q.z*8.;
  // At the waist the cloth gathers on the side that gets shorter, and the folds turn with the spine. In every stride the loin gives as
  // he comes down into the saddle and straightens as he is lifted: the folds are there and gone again, and the back lives.
  float slack=clamp(.14+9.*strain_.y*clamp(q.z/.12,-1.,1.)+.8*abs(strain_.x)+4.2*max(0.,-strain_.z),.04,1.6);
  float at=exp(-sq_((q.y-.088)/.050)),run=(q.y-clamp(2.2*strain_.x,-.6,.6)*q.z+.16*az)/.038;
  float f=folds(run+uneven*.55),h=.0072*slack*at*f,d=slack*at*(1.-f);
  // Between the shoulder blades it is pulled from the armholes when the arms go forward. The
  // shoulder that stays behind has cloth to spare, and that hangs down in folds.
  float over=smoothstep(.02,.075,az)*(1.-smoothstep(.135,.175,az)),up=exp(-sq_((q.y-.325-.25*(az-.09))/.050));
  float g=folds((q.y+.62*az)/.044+.5*uneven),pull=clamp(2.7*reach-1.75+2.2*s*-strain_.x,0.,1.15)*over*up;h+=.0048*pull*g;d+=.8*pull*(1.-g);
  float hang=clamp(2.6*s*strain_.x-.08,0.,1.)*smoothstep(.05,.09,az)*(1.-smoothstep(.15,.18,az))*exp(-sq_((q.y-.27)/.085)),k=folds(az/.036+.4*uneven);h+=.0056*hang*k;d+=.8*hang*(1.-k);
  // Too wide: what the back does not fill falls from the blades in long folds, and drags across to the waist.
  if(stood_.z>0.){float w=stood_.z*smoothstep(.40,.33,q.y),v=exp(-sq_((q.y-.215)/.095))*smoothstep(.012,.050,az),k2=folds((az+.10*(q.y-.2))/.052+.55*uneven);h+=.0125*w*v*k2;d+=1.1*w*v*(1.-k2);
   float u=exp(-sq_((q.y-.150+.35*az)/.060))*(1.-.5*smoothstep(.10,.16,az)),k3=folds((q.y-.80*az)/.058+.7*uneven);h+=.0105*w*u*k3;d+=.85*w*u*(1.-k3);}
  return vec2(h,min(d,1.))*back*much;
 }
 // The body under it: two shoulder blades and the hollow of the spine. The blade of an arm that
 // stays behind stands out more.
 float built(vec3 q){
  float az=abs(q.z),s=q.z<0.?-1.:1.,back=smoothstep(.0,-.03,q.x),reach=s<0.?arms_.x:arms_.y;
  float blade=exp(-sq_((az-.082-.020*reach)/.040)-sq_((q.y-.350+.4*(az-.082))/.070))*(1.1-.5*reach+.8*s*strain_.x);
  return back*(.0085*blade-.0065*exp(-sq_(q.z/.017))*smoothstep(.03,.12,q.y)*(1.-smoothstep(.36,.46,q.y)));
 }
`
// Each piece says how it shines and brings its own few lines of shader.
export const stuff=(look:Omit<Stuff,'uniforms'|'pars'|'colour'>,uniforms:Stuff['uniforms'],pars:string,colour:string,bumpy='',normal='',after=''):Stuff=>({...look,uniforms,pars,colour,bumpy,normal,after})
export const pale=(tone:T.Color,by:number)=>tone.clone().lerp(new T.Color(1,1,1),by)
export const crook=`// Round the crook of the elbow the sleeve lies in rings: close and deep inside, wide and shallow
   // over the point. Longer pulls run from there to the armpit and down the forearm.
   // Where the pattern is sewn together, in the crook itself, one row of triangles runs through all of it at once: shards. The points beside it all count as the crook.
   float turn_=clamp((at.x-3.)*22.5,-3.14159,3.14159);if(fwidth(at.x)>4.*length(fwidth(q))+1e-5)turn_=3.14159;
   float crook=.5-.5*cos(turn_),s_=arm-elbow,un=nn(q*vec3(23.,19.,23.)),near_=exp(-sq_((s_+.006)/(.040+.022*crook)));
   float e=folds(s_/(.0165+.013*(1.-crook))+.9*un+.35*sin(turn_*2.)),deep_=near_*(.22+.78*crook);
   float l=folds(.63662*turn_+s_*13.+1.1*un),long_=exp(-sq_(s_/.115))*(1.-.7*near_);
   float cap=exp(-sq_((arm-.055)/.040)),c=folds(turn_*.79577+arm*16.+.8*un);
   float bent_=1.-.30*smoothstep(.72,1.02,q.z<0.?arms_.x:arms_.y),st_=star(turn_,s_,bent_),ax_=turn_>3.141?0.:dFdx(turn_),ay_=turn_>3.141?0.:dFdy(turn_);if(abs(ax_)+abs(ay_)>1.)ax_=ay_=0.;
   slope_=vec2(star(turn_+ax_,s_+dFdx(s_),bent_),star(turn_+ay_,s_+dFdy(s_),bent_))-st_;
   fold=vec2(.0052*e*deep_+.0020*l*long_+.0016*c*cap,.85*(1.-e)*deep_+.30*(1.-l)*long_+.22*(1.-c)*cap+.95*bent_*exp(-sq_(length(vec2((3.14159-abs(turn_))*.047,s_)-vec2(.03,0.))/.105))*smoothstep(.0075,.0,st_));
   rub_=.8*smoothstep(.55,.95,.5+.5*sin(turn_+1.2))*smoothstep(.05,.14,arm)*(1.-smoothstep(.22,.30,arm))+.7*smoothstep(-.05,.06,s_)*(1.-crook)*.8;`
// Fine worsted. Seams, the front edge and topstitching are drawn from the
// flat pattern, so they stay sharp at any distance.
export function worsted(tone:T.Color,fit:Build,front:[number,number],pipe?:T.Color,tailed=false){
 const look={rough:.82,shine:.5,sheen:.11,fibres:.4,sheenRough:.55,sheenTone:pale(tone,.30),key:tailed?'t':''}
 const s=new T.Vector3(...fit.shoulderR),c=Math.cos(-fit.fold),n=Math.sin(-fit.fold)
 const shoulder=new T.Vector2(s.x*n+s.y*c,s.z)
 return stuff(look,{tone0:{value:tone},pipe:{value:pipe??tone},piped:{value:pipe?1:0},joint:{value:shoulder},opening:{value:new T.Vector2(...front)},elbow:{value:fit.upper}},`
  uniform vec3 tone0,pipe;uniform float piped,elbow;uniform vec2 joint,opening;vec3 tl;float relief_,rub_,sand_,deep_,under_;vec2 run_,slope_;
  // How the upper half lies, in metres. A sleeve is wider than the hole it is sewn into: its head is eased in, and stands off the seam in
  // small soft gathers. From the point of the shoulder the cloth is drawn towards the chest and the armpit, and nowhere is it quite flat.
  float hung_(vec3 q){
   vec2 l=vec2(abs(q.z)-joint.y+.004,q.y-joint.x);float d=l.x+.30*l.y,r=length(vec3(q.x,l));
   float head_=smoothstep(.0,.006,d)*exp(-sq_(max(0.,d-.008)/.020)),up_=smoothstep(.12,.26,q.y);
   return .0046*head_*(nn(vec3(q.x*62.,l.y*62.,q.z*6.))-.5)+.0024*head_
    // Across the upper arm lie a few long creases: there the sleeve is drawn to the armpit when the hands are in front.
    +.0130*smoothstep(.004,.03,d)*exp(-sq_((r-.090)/.062))*(nn(vec3(r*34.+22.*q.x,q.x*9.,q.z*5.))-.5)
    +up_*(.0110*(nn(vec3(q.x*15.,q.y*9.+q.x*9.,q.z*15.)+4.)-.5)+.0050*(nn(vec3(q.x*31.-q.y*17.,q.y*19.,q.z*29.)+9.)-.5));
  }
 `,`
  tl=woven(${layer('wool')},at*23.).rgb;rub_=0.;float edge=trim.r*.1;vec3 q=body;float az=abs(q.z),arm=(trim.g-.2)*.8;
  // The line of the armhole on the flat pattern, and not the triangles, says where the trunk ends.
  vec2 sl=vec2(az-joint.y+.004,q.y-joint.x);float set_=sl.x+.30*sl.y;bool trunk=set_<0.&&arm<.12;
  ${tailed?`// A tailcoat ends at the waist in front and over the hips. Two points of the waistcoat look out below it.
  float cut_=1.,vest_=0.;
  if(arm<.02&&trim.a<.75||trim.a>.75&&q.y<.3){float point_=max(0.,1.-abs(az-.040)/.036)*smoothstep(.02,.05,q.x),from_=mix(.082,.074,smoothstep(-.06,.09,q.x));cut_=q.y-from_+.008*point_;if(cut_<-(.011+.030*point_)*smoothstep(.02,.05,q.x))discard;vest_=step(cut_,0.);}`:''}
  // How large a dot of the picture is on the cloth. On a seam its distance turns round within one dot and says nothing about
  // that, and the edge in front stood there in black dashes from three metres.
  float seam=1.,lap=0.,dot_=.7*max(length(dFdx(q)),length(dFdy(q)))+1e-5,step_=max(.0005,2.*dot_);
  if(trim.a<.25){
   // All of it is drawn on the flat pattern and ends round: a seam that stopped at a triangle would show the triangle.
   {
    float waist=exp(-pow((q.y-.13)/.10,2.));
    float panel=q.x>.0?az-(.080-.017*waist):az-(.060+.050*smoothstep(.20,.44,q.y)-.012*waist);
    seam=min(seam,length(vec2(panel,max(0.,q.y-joint.x+.055))));
    if(q.x<0.)seam=min(seam,length(vec2(az,max(0.,.06-q.y))));
    // Left over right, closed by the buttons.
    if(q.x>.02&&az<.05){float up_=max(0.,max(q.y-opening.y+.003,opening.x-.03-q.y));lap=smoothstep(-.0130-step_,-.0130+step_,q.z)*smoothstep(.022,-.004,q.z)*smoothstep(.012,.0,up_);seam=min(seam,length(vec2(max(0.,abs(q.z+.0130)-.0002),up_)));}
   }
   seam=min(seam,length(vec2(set_,max(0.,max(-.10-sl.y,sl.y-.075)))));
  }
  // Two vents behind. They stand open as far as the skirts have come up, and one sees the breeches.
  float gape=1.,shadow_=0.;
  if((trim.a<.25||trim.a>.9&&arm<.02&&q.y<-.06)&&q.x<-.01&&q.y<${VENT.top}){
   float open_v=q.z<0.?flap_.x:flap_.y,deep=(${VENT.top}-q.y)/.17,wide=.0005+.010*open_v*pow(deep,1.3);
   gape=abs(az-${VENT.at}-.010*deep)-wide;
   // It opens from a point. Beside the opening and where it hardly opens one sees the layer below, the same cloth in the dark.
   if(gape+wide<1.3*(wide-.0030))discard;
   shadow_=max(smoothstep(.0085,.0,gape)*(.35+.65*smoothstep(.0,.3,deep)),1.5*step(gape,0.));
  }
  float w_=max(fwidth(seam),dot_),line_=smoothstep(.0011+w_,.0002,seam)*min(1.,.0016/w_);
  float hem=smoothstep(.0007+fwidth(edge),.0,abs(edge-.0060))*min(1.,.0010/max(fwidth(edge),1e-5))*step(.0001,trim.r);
  float broad=nn(q*vec3(26.,17.,26.))-.5;
  // Cloth sinks towards a seam on both sides. That is what one sees of it from ten metres.
  vec2 fold;float sunk=exp(-seam*seam/.000050);
  // The folds of trunk and sleeves were found by cloth (falls.ts): how steep it is here, and how much light the cloth beside it takes away.
  int arm_=trunk?-1:q.z>0.?1:0;vec2 p_=placed_(q,arm_),a_=placed_(q+dFdx(q),arm_)-p_,b_=placed_(q+dFdy(q),arm_)-p_;a_.x-=floor(a_.x+.5);b_.x-=floor(b_.x+.5);
  vec4 h_=fallen_(p_,arm_,a_,b_);float hem_=${fallEnds};slope_=hem_*vec2(dot(h_.xy,a_),dot(h_.xy,b_));run_=vec2(0.);
  if(dot(lie_.xyz,lie_.xyz)>.2){
   // How many metres one turn round it and the whole way along it are at this place, on the coat as it was sewn.
   vec2 far_;if(arm_<0){vec2 r_=vec2((q.x-.03)/.13,q.z/.20);far_=vec2(6.2831853*max(.05,length(vec2(.13*r_.y,.20*r_.x))),-.80);}
   else{int k_=7*arm_;vec3 r_=q-way_[k_],d_=way_[k_+1];float s_=dot(r_,d_),u_=clamp(s_,.08,.50);r_-=s_*d_+way_[k_+2]+u_*(way_[k_+3]+u_*way_[k_+4]);far_=vec2(6.2831853*max(.02,length(r_))*(arm_>0?1.:-1.),.52);}
   // Sleeve and trunk each have pictures of their own. At the armhole both are sewn flat.
   run_=hem_*smoothstep(.0,.028,abs(set_))*h_.xy/far_*(gl_FrontFacing?1.:-1.)*(1.-.45*smoothstep(.04,.22,dot(tone0,vec3(.2126,.7152,.0722))));slope_=vec2(0.);}   // light goes round a fold in pale wool, so it looks shallower there
  if(trim.a<.25){float o_=hung_(q);slope_+=vec2(hung_(q+dFdx(q)),hung_(q+dFdy(q)))-o_;}
  fold=vec2(0.);deep_=hem_*min(1.,2.6*h_.w);
  if(trunk&&trim.a<.25){vec3 x_=dFdx(q),y_=dFdy(q);vec2 l_=loin_(q);float gone_=exp(-sq_(max(length(x_),length(y_))/.014));slope_+=gone_*(vec2(loin_(q+x_).x,loin_(q+y_).x)-l_.x);deep_=min(1.,deep_+l_.y);}
  // In the pit of the arm the cloth lies folded against itself. Little light gets in there.
  {float pit_=exp(-sq_(set_/.050)-sq_(max(0.,abs(sl.y+.105)-.030)/.040));deep_=max(deep_,.58*pit_);}
  if(!trunk)rub_=.8*smoothstep(.0,.006,h_.z);
  else if(trim.a<.25){
   // Sitting closes the hip: in front the coat breaks over the lap, and it is drawn to its buttons.
   float front_=smoothstep(.0,.04,q.x),un=nn(q*vec3(17.,23.,17.)),at_=exp(-sq_((q.y-.072+.10*az)/.034))*smoothstep(.012,.07,az)*front_*(1.-stood_.x),f=folds((q.y+.30*az)/.026+1.1*un);
   float draw_=front_*exp(-sq_(az/.085))*smoothstep(.0,.015,az)*(1.-smoothstep(opening.y-.03,opening.y,q.y))*smoothstep(opening.x,opening.x+.03,q.y),g_=folds((q.y+.42*az)/.041+.7*un);
   fold+=vec2(.0050*f*at_+.0014*g_*draw_,.62*(1.-f)*at_+.20*(1.-g_)*draw_);
   rub_=smoothstep(.095,.14,az)*smoothstep(.10,.18,q.y)*(1.-smoothstep(.30,.38,q.y));
  }
  // A morning at the show: a pale bloom of dust along the very hem.
  sand_=trim.a<.25&&arm<.02&&q.y<.03?smoothstep(.020,.002,edge)*step(.0001,trim.r)*(.55+.45*nn(q*vec3(210.))):0.;
  diffuseColor.rgb=tone0*(1.+.55*(tl.b-.5)+.10*broad)*(1.-.24*line_)*(1.-.16*hem)*(1.-.36*fold.y)*(1.-.30*deep_*(1.-.6*smoothstep(.04,.22,dot(tone0,vec3(.2126,.7152,.0722)))))*(1.-.26*sunk)*(1.-.55*shadow_);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(tone0,vec3(.30,.25,.19),.5),.10*sand_);${tailed?'\n  diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.5*smoothstep(.0035,.0,abs(cut_-.0045))*min(1.,.001/max(fwidth(cut_),1e-5))),vec3(.60,.43,.13)*(1.+.3*(tl.b-.5))*(.45+.55*smoothstep(.0,-.008,cut_))*(1.-.35*smoothstep(.0012,.0,abs(cut_+(.011+.030*max(0.,1.-abs(az-.040)/.036))-.0035))),vest_);':''}
  relief_=lap*.0007*sharp_(w_)-.0004*line_*sharp_(w_)-.0004*hem*sharp_(fwidth(edge))+fold.x-.0013*sunk+built(q)*smoothstep(.0,-.05,set_);
  // A corded edge along the hems, the cuffs and the front.
  float cord_=piped*smoothstep(.0030+fwidth(edge),.0028,edge)*step(.0001,trim.r);
  if(piped>.5&&trim.a<.25&&arm<.02&&q.x>.02&&q.y<opening.y&&q.y>opening.x-.03)cord_=max(cord_,smoothstep(.0014+w_,.0010,abs(q.z+.0130)));
  diffuseColor.rgb=mix(diffuseColor.rgb,pipe*(1.+.3*(tl.b-.5)),cord_);relief_+=.0009*cord_;
 `,'roughnessFactor+=.10*(tl.b-.5)-.15*rub_+.10*sand_;',`
  // Behind the crest of a fold the cloth turns away. What is still seen there is its edge, and an edge does not shine. And where it turns
  // down, the next fold lies below and not the bright sand.
  vec3 flat_=normal,see_=normalize(vViewPosition);normal=relief(normal,-vViewPosition-vNormal*lie_.w,relief_,slope_);
  // The folds run by arm and trunk and not by the triangle (web/costume/lie.ts).
  if(dot(run_,run_)>0.){vec3 up_=normalize(lie_.xyz-flat_*dot(lie_.xyz,flat_));normal=normalize(normal-run_.x*cross(up_,flat_)-run_.y*up_);}
  float away_=dot(normal,see_),least_=min(.16,max(.02,dot(flat_,see_)));if(away_<least_)normal=normalize(normal+see_*(least_-away_)*1.02);
  under_=dot(flat_-normal,viewMatrix[1].xyz);
  normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.27*(1.-.5*rub_)*exp(-length(fwidth(at))*560.));
 `,`// Pale cloth hands the light on from one side of a fold to the other. As deep as in navy, the folds of a grey coat were stains.
  float pale_=smoothstep(.04,.22,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))),lit_=1.-mix(.75,.26,pale_)*max(deep_,.6*smoothstep(.15,.95,under_)),edge_=lit_*(1.-.9*smoothstep(.05,.45,under_));reflectedLight.indirectDiffuse*=lit_;reflectedLight.indirectSpecular*=edge_;sheenSpecularIndirect*=edge_;
  // Fine hairs stand out of wool and no dye darkens what they throw back from their outside: straight on it is a ninetieth of the light that comes in, and
  // where the eye skims over the cloth several times that. On a pale coat nobody sees it. On navy it is near half of all there is, and it is what draws
  // the blades of the shoulders and the folds in the shade, where the sun does not. It has a third of the colour of the dye, and none of warm sand, or navy is brown.
  // One sun or lamp comes from one side, and each thread shades the next. In a pale or a red cloth light goes through the thread and fills that up, in navy and
  // black it does not: with all of it navy in the sun of Rome was a pale blue (74 of 255, and no coat in ten photographs is over 46).
  reflectedLight.directDiffuse*=mix(.70,1.,smoothstep(.022,.042,dot(tone0,vec3(.2126,.7152,.0722))));
  {float skims_=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);const vec3 eye_=vec3(.2126,.7152,.0722);vec3 falls_=dot(irradiance,eye_)*mix(vec3(1.),min(tone0/max(dot(tone0,eye_),.002),vec3(3.)),.35);reflectedLight.indirectDiffuse+=falls_*(RECIPROCAL_PI*(1.-pale_)*edge_)*(.011+.055*skims_*skims_*skims_);}`)
}
// The tails of a dressage coat: the same cloth outside, a light satin inside, lead in the corners.
export function tailcloth(tone:T.Color){
 return stuff({rough:.82,shine:.5,sheen:.11,fibres:.4,sheenRough:.55,sheenTone:pale(tone,.30)},{tone0:{value:tone}},'uniform vec3 tone0;vec3 tl;float relief_,inside_;',`
  tl=woven(${layer('wool')},at*23.).rgb;float far_=body.y,over_=body.x,edge=min(min(over_,.692-far_),over_/max(abs(body.z),.02)-over_);inside_=gl_FrontFacing?0.:1.;
  float p_=max(fwidth(edge),1e-5),hem_=smoothstep(.0007+p_,.0,abs(edge-.0080))*min(1.,.0011/p_)*step(.012,far_),seam_=smoothstep(.0016+fwidth(far_),.0,far_)+smoothstep(.0012+fwidth(far_),.0,abs(far_-.004))*.5;
  // The cloth falls in two or three soft folds that begin at the waist and open towards the hem.
  float un=nn(vec3(over_*21.,far_*5.,body.z*9.)),f_=folds(over_/.066+.8*un+far_*.6),down_=smoothstep(.02,.16,far_)*(1.-.45*smoothstep(.38,.60,far_))*(.55+.9*flap_.z);
  float lead_=smoothstep(.0130,.0050,length(vec2(over_-.021,far_-.668)));
  relief_=(.0024*f_*down_-.0005*hem_*sharp_(p_)+.0004*lead_-.0010*seam_*sharp_(fwidth(far_)))*(1.-2.*inside_);
  diffuseColor.rgb=mix(tone0*(1.+.55*(tl.b-.5)),(tone0*1.5+vec3(.010,.010,.012))*(1.+.10*(tl.b-.5)),inside_)*(1.-.16*(1.-f_)*down_)*(1.-.24*hem_)*(1.-.45*min(1.,seam_));
 `,'roughnessFactor+=.10*(tl.b-.5)-.24*inside_;','normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.27*(1.-.7*inside_)*exp(-length(fwidth(at))*560.));')
}
// The collar is cut from facing cloth: the wool of the coat, closer shorn. Its colour is a shade beside the
// coat and not a signal, and only where it bends does it shine a little.
export function facing(tone:T.Color){
 return stuff({rough:.84,shine:.5,sheen:.30,fibres:.4,sheenRough:.42,sheenTone:pale(tone,.16)},{tone0:{value:tone}},'uniform vec3 tone0;float nap;vec3 tl;',`
  float edge=trim.r*.1;tl=woven(${layer('wool')},at*31.).rgb;nap=mix(.5,nn(vec3(at*700.,1.)),exp(-length(fwidth(at))*900.));
  float hem=smoothstep(.0008+fwidth(edge),.0,abs(edge-.0040))*min(1.,.0010/max(fwidth(edge),1e-5));
  diffuseColor.rgb=tone0*(.86+.16*nap+.30*(tl.b-.5))*(1.-.30*hem);
 `,'roughnessFactor+=.08*(tl.b-.5);','normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.16*exp(-length(fwidth(at))*560.));')
}
export function linen(tone:T.Color,pipe=tone){
 return stuff({rough:.78,sheen:.2,sheenRough:.6,sheenTone:new T.Color(.6,.6,.6)},{tone0:{value:tone},tone1:{value:pipe}},'uniform vec3 tone0,tone1;vec3 tl;float silk_,near_;',`if(trim.g>.05&&trim.g<.2)discard;tl=woven(${layer('linen')},at*14.).rgb;diffuseColor.rgb=tone0*(1.+.12*(tl.b-.5));
  // What web/costume/neckwear.ts lays on it: collars with a row of stitches beside the edge, and a tie of heavy silk, woven in fine slanting ribs.
  silk_=step(.75,trim.g);near_=exp(-length(fwidth(at))*620.);
  if(silk_>.5)diffuseColor.rgb=tone0*vec3(1.02,1.,.965)*(1.-.07*near_*(.5+.5*cos(at.x*6.28318/.0011)));
  else if(trim.g>.25){float edge=trim.r*.1,p_=max(fwidth(edge),1e-5),row_=smoothstep(.0004+p_,.0,abs(edge-.0052))*min(1.,.0008/p_);diffuseColor.rgb*=(1.-.20*row_*(.6+.4*step(.4,fract((at.x+at.y)*430.))))*(1.-.10*smoothstep(.0011+p_,.0002,edge));
   // The edge of a woman's collar is piped.
   if(trim.g<.42)diffuseColor.rgb=mix(diffuseColor.rgb,tone1,smoothstep(.0019+p_,.0017,edge));}
  // A band down the front with two rows of stitches and small buttons of shell. The collar
  // closes over it, one end on the other.
  if(body.x>.03){float az=abs(body.z),px=max(fwidth(body.z),1e-5),band=smoothstep(.0009+px,.0002,abs(az-.0125))*min(1.,.0011/px),stitch=smoothstep(.0006+px,.0001,abs(az-.0105))*min(1.,.0007/px)*step(.35,fract(body.y*420.));
   diffuseColor.rgb*=1.-.30*band-.16*stitch;
   vec2 b_=vec2(body.z,fract((body.y-.018)/.040)*.040-.020);float r_=length(b_),pr=max(fwidth(b_.x),1e-5),shell_=smoothstep(.0047+pr,.0047,r_);
   diffuseColor.rgb*=1.-.45*smoothstep(.0062+pr,.0050,r_)*(1.-shell_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.73,.70)*(1.-.35*smoothstep(.0010+pr,.0006,abs(r_-.0034))-.5*smoothstep(.0007+pr,.0004,length(abs(b_)-.0009))),shell_);}`,'if(silk_>.5)roughnessFactor=.50;','normal=bend(normal,-vViewPosition,at,mix((tl.xy*2.-1.)*.22,vec2(.09*near_*sin(at.x*6.28318/.0011),0.),silk_));','reflectedLight.directDiffuse*=smoothstep(.10,.42,trim.b);')
}
// Four-way stretch breeches with a tone-on-tone grip on the inner leg.
// mended: the leg of whom, if one knee has been sewn. On the left, where everybody at the rail sees it.
export function stretch(dye:T.Color,mended?:Build){
 // White cloth throws back somewhat more than half of the light. What is brighter loses its folds in the sun.
 const tone=dye.clone().multiplyScalar(Math.min(1,.56/Math.max(.001,dye.r,dye.g,dye.b)))
 // White sports cloth is washed with a brightener that gives back blue. Without it it stands there like chalk.
 const white=Math.max(0,Math.min(1,(Math.min(tone.r,tone.g,tone.b)-.30)/.16));tone.multiply(new T.Color(1-.025*white,1-.008*white,1+.035*white))
 const at=mended?new T.Vector3(.018,-mended.thigh+.004,-mended.hip-.042):undefined
 return stuff({key:at?'mended':'',rough:.80,shine:.6,sheen:.25,fibres:.35,sheenRough:.5,sheenTone:pale(tone,.12)},{tone0:{value:tone},...(at?{knee:{value:at}}:{})},'uniform vec3 tone0;vec3 tl;float grip_,relief_,shut_,dots_;vec2 slope_;'+(at?'uniform vec3 knee;':'')+`
 // How high the cloth lies in its folds, in metres, and how much light they shut out.
 float pulled_(vec3 q,out float cut){
  float leg=abs(q.z)-.093,front_=smoothstep(-.02,.04,q.x),behind_=smoothstep(.03,-.03,q.x),wide_=abs(leg);
  // Sitting, the cloth is drawn from the fork up to both hips: a fan of soft pulls, the same way on both sides, none over the fly.
  vec2 fork_=vec2(abs(q.z),q.y+.125);float fan_=atan(fork_.y,fork_.x),out_=length(fork_);
  float hip_=front_*smoothstep(.028,.075,out_)*smoothstep(.215,.12,out_)*smoothstep(1.42,1.02,fan_)*smoothstep(-.30,.10,fan_),thigh_=exp(-sq_((q.y+.20)/.12))*smoothstep(-.10,-.05,-abs(q.y+.20)+.10),bow_=(.25+.75*behind_)*exp(-sq_((q.y+.425)/.050)),boot_=exp(-sq_((q.y+.505)/.036)),seat_=behind_*exp(-sq_((q.y+.075-.30*wide_)/.040));
  float turn_=atan(leg,q.x)*.075;
  float f1=ridge(vec3(fan_*4.6+.6*out_,out_*6.5,3.+sign(q.z)),1.35),f2=ridge(vec3((turn_+.20*q.y)*34.,q.y*7.,11.+sign(q.z)),1.5),f3=ridge(vec3(turn_*13.,(q.y+.12*q.x)*58.,17.+sign(q.z)),1.4),f4=ridge(vec3(turn_*17.,q.y*80.,23.+sign(q.z)),1.4),f5=ridge(vec3(turn_*10.,(q.y-.55*wide_)*40.,29.),1.6);
  cut=hip_*(1.-f1)*.8+thigh_*(1.-f2)*.34+bow_*(1.-f3)+boot_*(1.-f4)*.7+seat_*(1.-f5)*.8;
  return .0130*hip_*f1+.0070*thigh_*f2+.0120*bow_*f3+.0070*boot_*f4+.0085*seat_*f5;
 }`,`
  #define HAIRS(P,K) {vec2 c_=(P)*K,i_=floor(c_),f_=fract(c_)-.5;float h_=hh(vec3(i_,K)),a_=6.2832*fract(h_*7.31),l_=dot(f_,vec2(cos(a_),sin(a_)))+.0,d_=abs(dot(f_,vec2(-sin(a_),cos(a_)))+1.1*l_*l_-.05),w_=max(.00010*K,.7*fwidth(c_.x));coat_=max(coat_,smoothstep(w_,.0,d_)*min(1.,.00016*K/w_)*step(abs(l_),.36)*step(1.-lies_,fract(h_*13.7)));}
  tl=woven(${layer('twill')},at*13.).rgb;vec3 q=body;float side=sign(q.z),leg=abs(q.z)-.093;
  float in_=atan(leg,q.x),px_=max(length(fwidth(at)),1e-5);  // -90 degrees faces the saddle
  float edge_=abs(in_+1.45)-1.02-.35*smoothstep(-.30,-.42,q.y);
  // Between the legs in front there is neither grip nor inset, but the fly: one seam down the middle, and the stitches that hold its flap on the left.
  float fly_=smoothstep(.0,.03,q.x)*smoothstep(.075,.045,abs(q.z))*smoothstep(-.12,-.09,q.y);
  grip_=smoothstep(.03,-.03,edge_)*smoothstep(.02,-.04,q.y)*(1.-fly_);
  // Seams: down the outside with two rows of stitches, round the inset that grips, and a pocket on the hip.
  float outer=(in_-1.45)*.075,inset=edge_*.070+step(.0,q.y)+fly_,pocket=max(abs((q.y-.030)+.55*(q.x-.035)),step(.050,abs(q.x-.035))+step(leg,.0));
  float middle_=abs(q.z)+step(q.x,.02),flap_=abs(length(vec2(q.z+.030-.030*smoothstep(-.03,-.075,q.y),0.)))+step(q.x,.02)+step(q.y,-.074);
  float seam=min(min(abs(outer),abs(inset)),min(pocket,middle_)),line_=smoothstep(.0011+px_,.0002,seam)*min(1.,.0015/px_);
  float sew_=min(abs(abs(outer)-.0032),min(min(abs(inset-.0030),abs(pocket-.0036)),min(flap_,abs(middle_-.0030)))),way_=abs(inset-.0030)<sew_+1e-5?at.x+at.y:q.y,on_=smoothstep(.00042+px_*.6,.00008,sew_)*min(1.,.0010/px_),stitch_=on_*mix(smoothstep(.40,.28,abs(fract(way_/.0030)-.5)),.6,smoothstep(.0005,.0013,px_));
  // The grip is printed in small rounds of silicone.
  vec2 g_=vec2(at.x+at.y,at.x-at.y)*95.;float dots=smoothstep(.32,.20,length(fract(g_)-.5))*exp(-length(fwidth(at))*260.);
  diffuseColor.rgb=tone0*(1.+.22*(tl.b-.5))*(1.-.09*grip_-.13*grip_*dots)*(1.-.30*line_)*(1.-.22*on_*(1.-stitch_))*(.97+.06*nn(q*21.));
  dots_=dots;relief_=.0004*grip_*dots-.0010*exp(-seam*seam/.00003)*smoothstep(.0035,.0012,px_)+sharp_(px_)*(.0003*stitch_-.0003*on_-.0008*line_)+.0003*grip_;
  // Worn all day. The lap breaks where the hip closes, long pulls run from there down the thigh, the hollow
  // of the knee lies in deep rings, and above the boot the cloth is pushed together.
  float un=nn(q*vec3(17.,9.,17.)),front_=smoothstep(-.02,.04,q.x);
  // From eight metres such a fold is four pixels wide. The card knows how a height changes only for four pixels together, and
  // the seat of the breeches frayed into grey dots. So each pixel asks for itself, and where a fold is narrower than three it fades.
  float cut_,h0_=pulled_(q,cut_),less_;vec3 across_=dFdx(q),upward_=dFdy(q);float gone_=exp(-sq_(max(length(across_),length(upward_))/.011));
  slope_=gone_>.01?gone_*(vec2(pulled_(q+across_,less_),pulled_(q+upward_,less_))-h0_):vec2(0.);
  diffuseColor.rgb*=1.-.20*min(1.,cut_);shut_=min(1.,cut_);
  // Whoever has groomed and ridden carries it on the leg: short hairs of the horse, and dust where the thigh meets the flap.
  float lies_=.62*smoothstep(.05,-.10,q.y)*smoothstep(1.9,.2,edge_+1.)+.10,coat_=0.;
  HAIRS(at,58.) HAIRS(at+.31,83.)
  float soil=smoothstep(.35,.85,.6*un+.4*nn(q*vec3(70.)))*smoothstep(.02,-.20,q.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.060,.034),.62*coat_);diffuseColor.rgb*=1.-vec3(.05,.075,.11)*soil;
  // The leather of the saddle comes off on the inside, and arena dust hangs on the knee.
  float rubbed_=grip_*smoothstep(.02,-.16,q.y)*(.35+.65*nn(q*vec3(34.,21.,34.)));diffuseColor.rgb*=1.-vec3(.10,.16,.24)*rubbed_;
  float sand_=smoothstep(-.28,-.46,q.y)*front_*smoothstep(.36,.86,.45*nn(q*48.)+.55*nn(q*210.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.35,.26),(.05+.32*tone0.g)*sand_);${at?`
  // One knee went through, and she has sewn a patch on it herself: whiter than the rest, the stitches not quite even.
  {vec2 m_=vec2((atan(q.z-knee.z,q.x-knee.x)+.42)*.056,q.y-knee.y-.004);if(q.z<0.&&abs(m_.y)<.06){float cut_=length(max(abs(m_)-vec2(.0155,.0215),0.))-.010+.0012*sin(m_.y*310.),p_=max(fwidth(cut_),1e-5),on_=smoothstep(p_,-p_,cut_),way_=atan(m_.y,m_.x)*.034;
   float hold_=smoothstep(.0012+p_,.0002,abs(cut_+.0032+.0011*sin(way_*640.)))*min(1.,.0024/p_),rim_=smoothstep(.0014+p_,.0,abs(cut_))*min(1.,.0022/p_);
   diffuseColor.rgb=mix(diffuseColor.rgb,(tone0*1.35+.05)*(1.+.30*(tl.b-.5))*(1.-.10*un),on_);diffuseColor.rgb*=1.-.42*rim_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.17,.20),.62*hold_*on_);relief_+=.0011*on_-.0009*hold_;grip_*=1.-on_;}}`:''}
 `,'roughnessFactor-=.20*grip_*(.4+.6*dots_);',`
  // Behind the crest of a fold the cloth turns away from the lens. What is still seen there is its edge, and not the light of the other side.
  vec3 flat_=normal,see_=normalize(vViewPosition);normal=relief(normal,-vViewPosition,relief_,slope_);
  float away_=dot(normal,see_),least_=min(.16,max(.02,dot(flat_,see_)));if(away_<least_)normal=normalize(normal+see_*(least_-away_)*1.02);
  normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.40*exp(-length(fwidth(at))*420.));`,`
  reflectedLight.indirectDiffuse*=1.-.34*shut_;reflectedLight.directDiffuse*=1.-.16*shut_;
  // A leg is round. Where the cloth turns away it lies against saddle, boot and coat, and less of the hall reaches it.
  {float turns_=1.-smoothstep(.0,.62,dot(nonPerturbedNormal,normalize(vViewPosition)));reflectedLight.indirectDiffuse*=1.-vec3(.40,.37,.31)*turns_;sheenSpecularIndirect*=1.-.8*turns_;}`)
}
export function polished(tone:T.Color,finish:string){
 return stuff({rough:.38,coat:.8,coatRough:.18},{tone0:{value:tone},tone1:{value:new T.Color().setRGB(.150,.060,.0235)},topped:{value:finish==='tops'?1:0},lacquer:{value:finish==='patent'?1:0}},'uniform vec3 tone0,tone1;uniform float topped,lacquer;float turned;vec3 tl;float dust,relief_,worn,shine_,fold,dent_,stem_;vec2 sk;',`
  sk=vec2(at.x*.36,at.y);tl=woven(${layer('leather')},sk*13.).rgb;float hgt=body.x,rear=abs(at.x-.5)*.36;
  float shaft=smoothstep(.02,.05,hgt);stem_=smoothstep(.05,.13,hgt);float px_=length(fwidth(sk)),near_=1.-smoothstep(.0006,.0022,px_);
  // Zip and its facing down the back, a turned band at the top.
  float teeth=smoothstep(.0024+.5*px_,.0024-.5*px_,rear)*min(1.,.0055/px_)*shaft,faced=smoothstep(.0008+px_,.0,abs(rear-.0125))*min(1.,.0011/px_)*shaft;
  float bw=max(.0009,fwidth(at.y)*1.2),bs=.0009/bw,band=bs*(smoothstep(bw,.0,abs(at.y-.052))+smoothstep(bw,.0,abs(at.y-.0555)));
  worn=nn(vec3(sk*31.,2.))*.6+nn(vec3(sk*90.,5.))*.4;
  // The leather folds where the ankle bends: boots.py has the same lines in the shape, here they get their edges.
  float a_=at.x*6.2832,k_=body.z<0.?-1.:1.,soft_=nn(vec3(sk*46.,9.))-.5;
  float p_=hgt*232.+.8*sin(a_+1.1*k_)+.5*sin(2.*a_+2.)+.35*sin(3.*a_-k_)+1.1*soft_,q_=hgt*151.-1.1*sin(a_-.7*k_)+.6*cos(2.*a_+k_)-1.3*soft_;
  float bends=exp(-pow((hgt-.058)/.042,2.))*(.42+.58*abs(cos(a_)))+.16*exp(-pow((hgt-.17)/.07,2.)),keen=.10+px_*150.;
  fold=bends*(.62*pow(sin(p_)*sin(p_)+keen*keen,.30)+.38*pow(sin(q_)*sin(q_)+keen*keen,.34)-.64);
  // Finer creases here and there beside them, and across the ball of the foot, where every step bends it.
  float top_=smoothstep(.30,.12,min(at.x,1.-at.x)),ball_=exp(-pow((body.y-.130-.008*cos(a_))/.011,2.))*top_*(1.-shaft),fine_f=smoothstep(.05,.35,soft_+.12);
  fold+=.16*bends*fine_f*(pow(sin(p_*1.9+3.*soft_)*sin(p_*1.9+3.*soft_)+4.*keen*keen,.30)-.6)+.20*ball_*(pow(pow(sin(body.y*430.+4.*soft_+.8*sin(a_*2.)),2.)+4.*keen*keen,.30)-.6);
  // A cap over the toe and a counter round the heel are laid on, each with two rows of stitches.
  float low_=1.-smoothstep(.035,.05,hgt),cap_=(body.y-.1545)*low_,heel_=(.0860-length(vec2(body.y+.058,(hgt+.078+.12*body.y)*1.02)));
  float lap_=max(smoothstep(-.0004,.0006,cap_)*low_,smoothstep(-.0004,.0006,heel_)),in_=cap_>-.01&&low_>.5?cap_:heel_;
  float row_=min(abs(in_-.0022),abs(in_-.0046)),way_=(cap_>-.01&&low_>.5?at.x*.24:atan(hgt+.078,body.y+.058)*.086)/.0026,on_=smoothstep(.00055+px_*.6,.0001,row_)*step(.0,in_);
  float sewn_=on_*mix(smoothstep(.40,.30,abs(fract(way_)-.5)),.6,smoothstep(.0004,.0012,px_));
  dust=smoothstep(-.035,-.078,hgt)*smoothstep(.30,.75,worn)*.55+.05*worn;
  // Where the leg lies on the horse all day the leather is polished.
  float inner=smoothstep(.17,.04,abs(at.x-(body.z<0.?.31:.69)))*smoothstep(.06,.16,hgt)*(1.-smoothstep(.36,.43,hgt));dust=mix(dust*1.3,0.,inner);
  shine_=inner;dust*=1.-.8*lacquer;dust+=.10*on_*(1.-lacquer);turned=topped*smoothstep(.0835,.0825,at.y)*shaft;
  diffuseColor.rgb=mix(mix(tone0,tone1,turned)*(1.+.5*(tl.b-.5)*(1.-lacquer)),vec3(.20,.165,.125),dust*.55)*(1.-.4*faced)*(1.-.4*clamp(band,0.,1.));
  // Wax and dust stay in the folds, and the crests lose their black.
  diffuseColor.rgb*=1.+.9*clamp(fold,-.6,.5)*(1.-.7*lacquer);diffuseColor.rgb+=vec3(.012,.010,.008)*clamp(fold*1.6,0.,1.)*worn*(1.-lacquer)+vec3(.018)*sewn_;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030)*(.4+.9*mix(step(.5,fract(at.y/.0030)),.5,smoothstep(.0005,.0014,px_))),teeth);
  // A shaft is never a smooth tube: it gives way in broad soft dents, and the light on it runs in and out of them.
  dent_=shaft*smoothstep(.41,.36,hgt)*(.0030*nn(vec3(sk.x*15.,hgt*24.+2.6*sin(sk.x*17.),k_*4.))+.0011*nn(vec3(sk.x*34.,hgt*61.,k_*7.+3.)));
  relief_=sharp_(px_)*(-.0005*faced-.0004*band-.0006*teeth)+dent_+near_*(.0030*fold+.0007*lap_-.0003*on_+.0004*sewn_);
 `,'roughnessFactor+=.30*dust+.12*(tl.b-.5)+.10*(worn-.5)-.14*lacquer-.13*shine_-.10*clamp(fold,-1.,1.);roughnessFactor=clamp(roughnessFactor,.12,.95);',`
  normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,sk,(tl.xy*2.-1.)*.24*(1.-.9*lacquer));`,`
  reflectedLight.indirectSpecular*=mix(.62,1.,stem_)*(1.+.8*clamp(fold,-.8,0.));
  clearcoatSpecularDirect*=1.-dust;clearcoatSpecularIndirect*=(1.-dust)*mix(.7,1.25,stem_)*(1.+.8*clamp(fold,-.8,0.));
  // Seen from the height of a face a shaft mirrors the sand, all of it the same brown, and stood there as a sock. What makes it leather
  // is the streak: the light runs down the whole length of the shaft, whatever its height, and breaks in every dent.
  reflectedLight.indirectSpecular*=1.-.45*stem_*(1.-turned);clearcoatSpecularIndirect*=1.-.25*stem_*(1.-turned);
#if NUM_DIR_LIGHTS>0
  {vec3 up_=viewMatrix[1].xyz,to_=normalize(vViewPosition),half_=normalize(to_-dot(to_,up_)*up_)+.85*normalize(directionalLights[0].direction-dot(directionalLights[0].direction,up_)*up_),round_=normal-dot(normal,up_)*up_;
   float turn_=dot(normalize(round_+1e-4),normalize(half_+1e-4)),much_=nn(vec3(sk.x*21.,body.x*13.,4.+sign(body.z))),streak_=.13*smoothstep(.45,1.,turn_)+(.80+1.0*much_)*pow(smoothstep(.915,.998,turn_),1.2);
   vec3 light_=reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.004));light_=mix(light_,vec3(dot(light_,vec3(.2126,.7152,.0722))),.75);
   clearcoatSpecularIndirect+=light_*stem_*(1.-turned)*(1.-dust)*(.070+.035*shine_)*streak_*(1.+.8*clamp(fold,-.8,.5));}
#endif
`)
}
// A riding glove: goat leather, a back of stretch cloth, ribs over the knuckles and thread that can be
// seen. All of it is drawn in one pattern (gloves.py): below the slopes and the wear, above the thread,
// the cloth and the dark of the folds. The rein in the hand goes with it: rubber on leather.
export function supple(glove:T.Color,strap:T.Color,sheet:T.Texture){
 const {r,g,b}=glove,light=.3*r+.6*g+.1*b,thread=light>.16?new T.Color(r*.42,g*.42,b*.42):new T.Color(.21+r*.8,.205+g*.8,.195+b*.8)
 return stuff({rough:.62,sheen:.10,fibres:.25,sheenRough:.5,sheenTone:pale(glove,.25)},{sheet:{value:sheet},tone0:{value:glove},tone1:{value:strap},tone2:{value:thread}},'uniform sampler2D sheet;uniform vec3 tone0,tone1,tone2;vec3 tl,cut_,sewn_;',`
  cut_=vec3(.5);sewn_=vec3(0.);
  if(trim.a>.5){tl=woven(${layer('leather')},at*16.).rgb;float edge=trim.r*.1,p_=max(fwidth(edge),1e-5),row_=smoothstep(.00035+p_,.0,abs(edge-.0021))*min(1.,.0008/p_),st=row_*smoothstep(.30,.42,abs(fract(at.x*330.)-.5));
   diffuseColor.rgb=tone1*(1.+.7*(tl.b-.5))*(1.-.35*row_)*(1.+.25*smoothstep(.0012,.0,edge));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.145,.125),.65*st);}
  else if(trim.a>.2){tl=woven(${layer('leather')},at*9.).rgb;vec2 c_=fract(at/.0034+vec2(0.,.0))-.5;float near_=1.-smoothstep(.12,.45,fwidth(at.x)/.0034),knob=smoothstep(.42,.16,length(c_));diffuseColor.rgb=vec3(.035,.020,.0146)*(.86-.30*near_*(1.-knob));}
  else{
   tl=woven(${layer('leather')},at*5.).rgb;vec2 half_=clamp(at,.002,.998)*vec2(1.,.5);cut_=texture2D(sheet,half_).rgb;sewn_=texture2D(sheet,half_+vec2(0.,.5)).rgb;
   // Black leather greys where it rubs, and is never blacker than in its folds.
   float t_=cut_.b-.5;vec3 hide_=(tone0+.0085)*(1.+.7*(tl.b-.5))*(1.+1.3*t_)+(.010+.2*tone0)*max(0.,t_)*2.2;
   vec3 cloth_=(tone0*1.25+.017)*(.80+.40*fract(sin(dot(floor(at*vec2(900.,900.)),vec2(12.99,78.23)))*43758.5));
   diffuseColor.rgb=mix(hide_,cloth_,sewn_.g)*(1.-.72*sewn_.b*(1.-sewn_.r));diffuseColor.rgb=mix(diffuseColor.rgb,tone2,sewn_.r*.85);
  }
 `,'if(trim.a<.2)roughnessFactor+=.22*(tl.b-.5)-1.1*max(0.,cut_.b-.54)+.28*max(sewn_.g,sewn_.r)+.2*sewn_.b;else if(trim.a<.5)roughnessFactor=.9;else roughnessFactor+=.12;roughnessFactor=clamp(roughnessFactor,.40,.95);',`
  if(trim.a<.2)normal=bend(normal,-vViewPosition,at,(cut_.xy-.5)*2.4*1.15);normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*(trim.a<.2?.55*(1.-sewn_.g)*exp(-length(fwidth(at))*60.):.42));`,`
  reflectedLight.indirectSpecular*=1.-.7*sewn_.b;reflectedLight.indirectDiffuse*=1.-.35*sewn_.b;`)
}
export function shell(tone:T.Color,panel:T.Color,cover:boolean,finish:string,which:number){
 // Seven riders of ten wear a lacquered shell. The day lies on it: a sharp spot of sky on top, and below a dark band of whatever stands
 // around the ring. The others are covered in suede, with a nap so short that it takes the light in, and their peak is lacquered. Only
 // the velvet cap of the old days has none of it. Down the middle runs a strip of suede, which one of them has left out, and a shell
 // that was bought second-hand is dull and full of scratches. A peak lies nearly flat before the lens, where lacquer mirrors most: as sharp
 // as the shells it carried the beams of a roof and looked like marble, so its lacquer is satin.
 const shiny=finish==='gloss',nap=finish==='velvet',suede=!cover&&!shiny&&!nap
 return stuff({rough:cover?.5:shiny?.26:nap?.92:.86,shine:nap?.4:suede?.42:cover?1:.5,graze:shiny?1:nap?.1:suede?.22:undefined,coat:cover?0:shiny?.9:suede?.55:0,coatRough:which===4?.17:suede?.34:.085,fibres:cover?undefined:nap?.3:suede?.25:0,sheen:cover?.5:nap?.22:suede?.10:.12,sheenRough:.45,sheenTone:pale(tone,.3),key:String(cover)},{tone0:{value:tone},tone1:{value:panel},gems:{value:finish==='crystal'?1:0},suede_:{value:suede||nap?1:0},lacquer_:{value:shiny?1:0},peaked_:{value:suede?1:0},band_:{value:shiny&&which===1?0:1},used_:{value:which===4?.42:.80},full_:{value:nap?2.5:suede?2.38:1},grainy:{value:shiny?.12:1},steel_:{value:new T.Vector3(...([[.30,.29,.28],[.075,.076,.080],[.42,.36,.27],[.050,.044,.036],[.13,.13,.135],[.42,.42,.43]] as P3[])[which])}},'uniform vec3 tone0,tone1,steel_;uniform float gems,grainy,suede_,full_,lacquer_,peaked_,band_,used_;float relief_,soft_,glaze_,peak_,gem_,worn_,nick_,metal_,strip_,floor_,mark_,dusty_,wire_;vec2 cut_;',`
  // What the piece is made of (dress.py): shell, strip of suede, floor of an intake, metal, our mark.
  float made_=trim.a<.5?trim.g:-1.;strip_=${cover?'0.':'step(.1,made_)*step(made_,.3)*band_'};floor_=${cover?'0.':'step(.3,made_)*step(made_,.5)'};metal_=${cover?'0.':'step(.5,made_)*step(made_,.7)'};mark_=${cover?'0.':'step(.7,made_)'};
  float fine=nn(body*2600.),far_px=length(fwidth(body)),bear_=atan(at.y,at.x);
  // The strip is suede: a short nap that lies one way here and another way there, and is pale at a flat angle.
  float lie_=nn(body*vec3(70.,50.,110.)+5.)*.35+nn(body.zxy*vec3(260.,200.,320.))*.30+nn(body.yzx*900.)*.35,flat_=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
  peak_=step(.5,trim.a);soft_=suede_*(1.-peaked_*peak_);glaze_=max(lacquer_,peaked_*peak_);satin_=.20*lacquer_*peak_;float brushed_=nn(body*vec3(26.,19.,34.)+11.)*.6+nn(body.zxy*vec3(61.,47.,55.))*.4;
  vec3 skin_=mix(tone0*(1.+grainy*(.22*fine-.11)),(tone0*1.05+.0022)*(.66+.68*mix(lie_,.5,.45*peak_))*(.86+.28*brushed_),soft_);
  diffuseColor.rgb=mix(skin_,(tone1*1.15+.0045)*(.62+.76*lie_)*(1.+1.6*flat_*flat_*flat_),strip_);
  // Small cut stones set close together in the strip.
  gem_=0.;cut_=vec2(0.);
  if(gems>.5&&strip_>.5){vec2 g_=vec2(body.z,bear_*.11)/.0050;g_.x+=.5*mod(floor(g_.y),2.);vec2 f_=fract(g_)-.5;float r_=length(f_),fade_=exp(-length(fwidth(g_))*1.6);gem_=smoothstep(.46,.38,r_);float h_=hh(vec3(floor(g_),3.)),a_=floor((atan(f_.y,f_.x)+h_*6.)*1.2732)/1.2732;cut_=(vec2(cos(a_),sin(a_))*.75*step(.2,r_)+(vec2(h_,fract(h_*17.))-.5)*.35)*gem_*fade_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.37,.40)*(.35+.9*h_),gem_);}
  // The intake: a net of six-cornered wire over a dark hollow. The wire stands off the hollow, so its shadow moves with the eye.
  wire_=0.;
  if(floor_>.5){vec2 g_=vec2(body.z,bear_*.11)/.0036,s_=vec2(1.,1.7320508),a_=mod(g_,s_)-.5*s_,b_=mod(g_-.5*s_,s_)-.5*s_,h_=abs(dot(a_,a_)<dot(b_,b_)?a_:b_);float p_=length(fwidth(g_)),e_=.5-max(h_.x,dot(h_,vec2(.5,.8660254)));wire_=smoothstep(.115+.5*p_,.075-.5*p_,e_);wire_=mix(wire_,.36,smoothstep(.35,1.1,p_));
   diffuseColor.rgb=mix(vec3(.0012),vec3(.030,.031,.033),wire_);}
  diffuseColor.rgb=mix(diffuseColor.rgb,steel_,metal_);
  // Our mark is a hoofprint: a crescent open below and the frog in it, enamel on metal.
  if(mark_>.5){vec2 m_=at;float p_=max(fwidth(m_.x),1e-4),r_=length(m_*vec2(1.05,.92)),hoof_=smoothstep(.13+p_,.13-p_,abs(r_-.46))*smoothstep(-.42-p_,-.42+p_,m_.y),frog_=smoothstep(p_,-p_,max(abs(m_.x)*1.9-.5*(.14-m_.y)-.02,abs(m_.y+.16)-.24)),edge_=smoothstep(.80-p_,.80+p_,length(m_*vec2(1.22,1.)));metal_=max(max(hoof_,frog_),edge_);diffuseColor.rgb=mix(tone1*.8+vec3(.004),steel_*1.5,metal_);}
  // The peak and the rim are bound: a welt, and a row of stitches beside it.
  float bound_=0.,stitch_=0.;
  if(trim.a>.5&&trim.g<.5){float e_=trim.r*.1,p_=max(fwidth(e_),1e-5);bound_=smoothstep(.0006+p_,.0,abs(e_-.0052))*min(1.,.0012/p_);stitch_=smoothstep(.00035+p_,.0001,abs(e_-.0036))*min(1.,.0008/p_)*smoothstep(.22,.34,abs(fract(at.x*310.)-.5));}
  // Months in the tack room: thumb marks, hairlines where it was put down, the dust of the last ring in the lee of the strip and on the back.
  worn_=smoothstep(.30,.85,.5*nn(body*vec3(23.,31.,27.)+7.)+.3*nn(body.yzx*61.)+.2*nn(body.zxy*170.));nick_=0.;
  for(int k_=0;k_<2;k_++){vec2 c_=(k_==0?vec2(body.z,body.y+.4*body.x):vec2(body.x,body.y-.3*body.z)+.37)*(k_==0?31.:47.),i_=floor(c_),f_=fract(c_)-.5;float h_=hh(vec3(i_,3.+float(k_))),a_=.7*(h_*9.7-floor(h_*9.7))+(k_==0?.4:2.2),l_=dot(f_,vec2(cos(a_),sin(a_))),t_=dot(f_,vec2(-sin(a_),cos(a_)))+.25*l_*l_;nick_=max(nick_,smoothstep(.008+fwidth(c_.x),.0,abs(t_))*step(used_,h_)*smoothstep(.46,.15,abs(l_))*min(1.,.012/max(fwidth(c_.x),1e-4)));}
  nick_*=(1.-max(max(strip_,floor_),max(metal_,mark_)))*(1.-soft_*(1.-.5*peak_));
  dusty_=${cover?'0.':'1.'}*(1.-floor_)*(1.-gem_)*(.35+.4*nn(body*vec3(31.,24.,37.)+3.)+.45*nn(body.zxy*310.))*(.30+.70*smoothstep(.02,-.10,body.x));
  diffuseColor.rgb*=(1.-.45*bound_)*(1.+.06*(worn_-.4));diffuseColor.rgb+=.020*nick_+(tone0*.9+.010)*stitch_+vec3(.030,.026,.020)*dusty_*(strip_>.5?.34:.24);
  relief_=-.0006*bound_+.0003*stitch_-.00005*nick_+.000022*grainy*fine*exp(-far_px*1600.)+.0009*wire_*floor_*exp(-far_px*700.)+.00022*lie_*max(strip_,.5*soft_*(1.-peak_))*exp(-far_px*500.);
 `,'roughnessFactor=mix(roughnessFactor,.94,strip_*(1.-gem_));roughnessFactor=mix(roughnessFactor,.40+.5*(1.-wire_),floor_);roughnessFactor=mix(roughnessFactor,.30,metal_);roughnessFactor-=.20*soft_*peak_;roughnessFactor+=(.10*(.5-worn_)-.10*nick_+.18*dusty_)*(1.-gems)*(1.-strip_)*(1.-metal_);roughnessFactor=mix(roughnessFactor,.08,gem_);',`metalnessFactor=metal_;normal=relief(normal,-vViewPosition,relief_);if(gem_>0.)normal=normalize(normal+vec3(cut_,0.));`,`
  // Only the shell is lacquered. Suede, wire and hollow swallow the light.
  float clear_=glaze_*(1.-.35*lacquer_*peak_)*(1.-max(strip_*(1.-gem_),max(floor_,metal_)));clearcoatSpecularDirect*=clear_;clearcoatSpecularIndirect*=clear_;
  {float dull_=max(.9*strip_*(1.-gem_),.7*floor_*(1.-wire_)),bright_=mix(1.,full_,max(metal_,gem_));reflectedLight.directSpecular*=bright_;reflectedLight.indirectSpecular*=bright_;reflectedLight.directSpecular*=1.-dull_;reflectedLight.indirectSpecular*=1.-dull_;reflectedLight.indirectDiffuse*=1.-.6*floor_;reflectedLight.directDiffuse*=1.-.5*floor_;}`)
}
const pal:[number,number,number,number,number][]=[
 [.56,.55,.53,.22,1],[.40,.405,.42,.30,1],[.66,.47,.20,.25,1],[.60,.43,.17,.30,1],[.016,.015,.014,.72,0],[.012,.012,.013,.50,0],[.018,.018,.020,.95,0],[.020,.020,.022,.60,0],[.013,.013,.014,.38,0],[.80,.43,.018,.62,0]]
export const studs:Record<string,[number,number,number,number,number]>={silver:[.56,.55,.53,.22,1],dark:[.014,.013,.013,.32,0]}
export function hardware(xc:boolean,buttons:string){
 const palette=pal.map((p,i)=>i===3&&studs[buttons]||p)
 return stuff({rough:.4,key:String(xc)},{pal:{value:palette.map(p=>new T.Vector4(p[0],p[1],p[2],p[3]))},metal:{value:palette.map(p=>p[4])}},'uniform vec4 pal[10];uniform float metal[10];int pick_;',
  'pick_=int(trim.a*16.);'+(xc?'if(pick_==3||pick_==2||pick_>6&&pick_<9&&body.y>.045)discard;':'')+`diffuseColor.rgb=pal[pick_].rgb;
  // Buttons: four holes with thread in them, or a rim and a horseshoe struck in metal.
  // The intake in front: bars of a fine grille over a dark hollow.
  if(pick_==7){vec2 g_=vec2(at.x+at.y*.577,at.y*1.155)/.0021,f_=abs(fract(g_)-.5);float p_=fwidth(g_.y),bar=smoothstep(.30-p_*.5,.36+p_,max(f_.x,f_.y));diffuseColor.rgb=mix(vec3(.0016),vec3(.032,.032,.034),mix(bar,.40,smoothstep(.4,1.3,p_)));}
  if(pick_==3){float r_=length(at),p_=max(fwidth(at.x),1e-4),in_=step(r_,.80);
   if(metal[pick_]<.5){vec2 h_=abs(at)-.19;diffuseColor.rgb*=1.-.8*in_*smoothstep(.10+p_,.10-p_,length(h_));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.085,.08),in_*smoothstep(.055+p_,.055-p_,abs(abs(at.y)-.19))*step(abs(at.x),.20));}
   else{float a_=atan(at.x,at.y),shoe=smoothstep(.10+p_,.10-p_,abs(length(at*vec2(1.12,1.))-.42))*step(abs(a_),2.55);diffuseColor.rgb*=1.-.42*in_*shoe-.45*smoothstep(.05+p_,.0,abs(r_-.72));}}`,'roughnessFactor=pal[pick_].a;','metalnessFactor=metal[pick_];')
}
export function crested(team:string){
 const map=canvasTexture(192,128,c=>{c.scale(3.2,3.2);flag(c,team)})
 return stuff({rough:.8,done:()=>map.dispose()},{map:{value:map}},'uniform sampler2D map;','diffuseColor.rgb=texture2D(map,at).rgb;')
}
