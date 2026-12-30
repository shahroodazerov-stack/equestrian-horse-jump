// The walls of the city. A storey seven hundred metres away is five points high, so
// nothing here is drawn that would be smaller than a point: every edge of a window is
// the exact share of the point that it covers, summed over the two storeys and two bays
// the point can touch. Whatever is finer fades into its mean.
import * as T from 'three'
import type {Kit} from './kit'

export type Light={sun:T.Vector3,night:boolean,evening:boolean,murk:number,sc:T.Scene,low:boolean}
export const widthOfRow=8
export function skins(k:Kit){
 const n=k.rows.length,d=new Float32Array(4*widthOfRow*n);k.rows.forEach((r,i)=>d.set(r,4*widthOfRow*i))
 const t=new T.DataTexture(d,widthOfRow,n,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t
}
export const dice=`
 float h1(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}
 float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}`
export const heavens=`
 vec3 heavens(vec3 d){
  #ifdef SKY
  float t=clamp(asin(clamp(d.y,0.,1.))/1.5707963,0.,1.),e=t/(bias*(1.-t)+1.),u=fract((atan(d.z,d.x)-azimuth)/6.2831853);
  vec3 x=min(pow(textureLod(plate,vec2(u,max(.004,e)),0.).rgb,vec3(2.2)),.9975);return x/(1.-x)*gain;
  #else
  return air;
  #endif
 }`
// What the city gives back to the air above it, by height over the horizon.
export const halo=`
 vec3 halo(float el){el=max(el,0.);return TOWN_*(vec3(.235,.128,.066)*exp(-el*14.)+vec3(.044,.032,.043)*exp(-el*5.)+vec3(.0052,.0066,.0145)*exp(-el*1.2));}`
export const veil=`
 // The haze of the harbour. It is thickest over the water and the streets and has their light in
 // it, and the roofs stand clear of it. Towards the sun it is white, away from him blue.
 vec3 veiled(vec3 c,vec3 p,float dist,vec3 eye){
  float y=max(p.y,0.),low_=exp(-y/75.),d=max(0.,dist-480.)*(.55+1.1*low_)*1.05e-3*damp;
  if(night<.5){d=max(0.,dist-300.)*(.10+.28*exp(-y/150.)+1.02*exp(-y/36.))*1e-3*damp;
   // Three depths by day: the first row stands clear, the last one is nearly air.
   d*=mix(mix(.50,2.35,smoothstep(800.,1260.,dist)),1.,dusk);
   d+=smog*max(0.,dist-90.)*1e-3*(.55+.45*exp(-y/60.));}
  float glare=.5+.5*dot(normalize(eye.xz),normalize(sun.xz+1e-4));
  vec3 t=exp(-d*mix(vec3(.72,.86,1.12),vec3(.62,.70,.86),night)),day=mix(heavens(normalize(vec3(eye.x,.05,eye.z))),air,.35)*mix(vec3(1.00,1.01,1.02),vec3(1.18,1.08,.96),glare*glare);
  day=mix(day,vec3(dot(day,vec3(.3,.5,.2))),.42)*vec3(1.03,1.,.965);
  // Air takes the colour out of a wall sooner than the light. Without this a red wall in blue haze is pink.
  c=mix(c,dot(c,vec3(.30,.56,.14))*vec3(1.01,1.02,.92),clamp((1.-t.g)*1.7,0.,.88)*(1.-night));
  vec3 lit=mix(day,(halo(max(0.,eye.y)*.8+.02)*.95+vec3(.020,.012,.007)*low_),night);
  return c*t+lit*(1.-t);
 }`
// Boats and a helicopter: where one of them is after so many seconds. Those that turn back rest at
// both ends, the others go round out of sight. from: a place and its share of the way, by: the way and its seconds.
export const ways=8
export const carried=`
 uniform vec4 from_[${ways}],by_[${ways}];
 vec3 carried(int i,float t){
  vec4 a=from_[i],b=by_[i];float k=fract(a.w+t/abs(b.w));
  if(b.w>0.){k=abs(2.*k-1.);k=clamp((k-.04)/.92,0.,1.);k=k*k*(3.-2.*k)*.35+k*.65;}
  return b.xyz*k+vec3(0.,a.y>20.?1.2*sin(t*.31):.10*sin(t*.55+a.x),0.);
 }`
const vertex=`
 attribute vec4 at_;attribute vec4 dye;attribute vec2 kind;uniform float time;
 varying vec4 vAt,vDye;varying vec3 vP,vN;flat varying vec2 vKind;
 ${carried}
 void main(){vAt=at_;vDye=vec4(dye.rgb*dye.rgb/65025.,dye.a/51.);vKind=vec2(kind.x,mod(kind.y,16.));vP=(modelMatrix*vec4(position,1.)).xyz;int own=int(kind.y/16.);if(own>0)vP+=carried(own-1,time);vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`
const fragment=`
 varying vec4 vAt,vDye;varying vec3 vP,vN;flat varying vec2 vKind;
 uniform highp sampler2D rows,shadow;uniform sampler2D plate;uniform float azimuth,bias,gain,fill,night,lamps,time,damp,casts,dusk,tone_,shade_,afar,shore,smog,cloudy,quiet;uniform vec3 last_;uniform vec2 west_;uniform float mist;uniform vec3 hue_;uniform vec3 sun,key,gild,air,ax,ay;uniform vec4 frame;
 #define KEY (key*gild)
 ${dice}${heavens}${halo}${veil}
 float cover(float a,float b,float lo,float hi){return max(0.,min(b,hi)-max(a,lo));}
 vec3 warmth(float k){float t=clamp((k-2.6)/2.4,0.,1.);return mix(vec3(1.,.50,.17),vec3(.93,.97,1.),pow(t,1.05))*mix(1.05,.90,t);}
 float shaded(vec3 p){
  if(casts<.5)return 1.;
  vec2 q=(vec2(dot(p,ax),dot(p,ay))-frame.xy)*frame.zw,n=vec2(textureSize(shadow,0));if(min(q.x,q.y)<.002||max(q.x,q.y)>.998)return 1.;
  float d=dot(p,sun)+4.;q=q*n-.5;ivec2 i=ivec2(floor(q));vec2 f=fract(q);vec4 s=vec4(texelFetch(shadow,i,0).r,texelFetch(shadow,i+ivec2(1,0),0).r,texelFetch(shadow,i+ivec2(0,1),0).r,texelFetch(shadow,i+ivec2(1,1),0).r);
  s=step(s,vec4(d));return mix(mix(s.x,s.y,f.x),mix(s.z,s.w,f.x),f.y);
 }
 // Red brick in blue air turns pink on a screen. The clay of this coast has iron and lime in it: it goes to rust, not to rose.
 vec3 clay(vec3 c){float red=clamp((c.r-max(c.g,c.b))/max(c.r,1e-3)*1.7-.40,0.,1.)*(1.-night)*(1.-step(.01,smog));return vec3(c.r*(1.-.10*red),c.g+.10*red*c.r,c.b*(1.-.45*red));}
 // The light behind one window. c is its bay and its storey.
 vec3 home_(vec2 c,float cols,vec4 use,float seed,out float drawn){
  float a=h2(vec2(c.y+3.,seed*917.)),one=h2(c+vec2(seed*531.,7.));drawn=one;
  if(use.x<.5){
   // Offices. A firm has a part of a storey, or three storeys together. The cleaners are on one more.
   float parts=1.+floor(3.4*h2(vec2(c.y,seed*77.))),part_=floor(c.x/cols*parts),firm=h2(vec2(floor(c.y/3.+3.*seed),seed*313.)),b=h2(vec2(c.y+part_*17.,seed*197.));
   float on=max(step(b,use.y),step(firm,use.y*.55)*step(b,.8)),bright=.16+1.15*pow(h2(vec2(c.y*3.+part_,seed*411.)),2.8),k=use.z-.25+2.*(h2(vec2(c.y+part_*5.,seed*29.))-.5);
   float room=h2(vec2(floor((c.x+floor(3.*b*9.))/(2.+floor(3.*a)))+c.y*13.,seed*271.));
   on*=step(.07,one)*step(.24,room)*(.40+1.15*room*room)*(.72+.56*h2(c.yx+seed*61.));
   float desk=(1.-on)*step(.945,one)*(.5+.9*room);
   vec3 l=warmth(k)*on*bright+warmth(3.)*desk*.5;
   if(a>.972)l=vec3(.62,.80,1.)*.42; // machines that never sleep
   return l*use.w;
  }
  if(use.x<1.5){
   // Flats. Two windows to a room, a lamp or two in each, now and then a screen.
   float room=floor((c.x+floor(2.*a))*.5),r=h2(vec2(room+c.y*31.,seed*171.)),q=h2(vec2(room*3.+c.y,seed*63.)),late=step(r,use.y);
   vec3 l=warmth(use.z+.9*q*q-.2)*(.16+1.1*q*q*q)*(.65+.7*one);
   l=mix(l,vec3(.35,.52,1.)*.3,step(.93,q));
   return l*late*use.w;
  }
  if(use.x<2.5){
   // Workshops and stores: the whole floor of one tenant, big old lamps.
   float on=step(a,use.y);return warmth(use.z+.7*a*4.)*on*(.35+.8*h2(vec2(c.y,seed*7.)))*step(.12,one)*use.w+warmth(2.8)*step(.965,one)*.5;
  }
  return vec3(0.);
 }
 void main(){
  ivec2 r=ivec2(0,int(vKind.x+.5));int what=int(vKind.y+.5);
  vec4 k0=texelFetch(rows,r,0),k1=texelFetch(rows,r+ivec2(1,0),0),k2=texelFetch(rows,r+ivec2(2,0),0),k3=texelFetch(rows,r+ivec2(3,0),0),k4=texelFetch(rows,r+ivec2(4,0),0),k5=texelFetch(rows,r+ivec2(5,0),0),k6=texelFetch(rows,r+ivec2(6,0),0),k7=texelFetch(rows,r+ivec2(7,0),0);
  // Brick and stone in the sun are a little lighter than their colour on the card. More than this and a town of concrete
  // turns to cream: beside the ground of the same photograph its walls give back a fifth to a third of the light.
  k0.rgb=mix(pow(k0.rgb,vec3(.92)),k0.rgb,night);k1.rgb=mix(pow(k1.rgb,vec3(.92)),k1.rgb,night);k0.rgb=clay(k0.rgb);k1.rgb=clay(k1.rgb);
  vec3 eye=vP-cameraPosition,n=normalize(vN);float dist=length(eye);eye/=dist;if(dot(n,eye)>0.)n=-n;
  vec3 right=normalize(vec3(n.z,0.,-n.x)+vec3(1e-5,0.,0.));
  float seed=k4.w,ndl=dot(n,sun),lit=ndl>0.?shaded(vP+n*1.5):0.;
  // Under fair clouds one tower stands in the sun and the next one waits for it. Their shadows cross the town at the pace of a cyclist.
  if(cloudy>0.&&night<.5){vec2 q=(vP.xz-sun.xz/max(sun.y,.25)*vP.y)*.0034+vec2(time*.0142,-time*.0061);lit*=1.-cloudy*smoothstep(.45,.62,ns(q)*.72+ns(q*2.9+5.)*.28);}
  float late_=max(dusk,1.-smoothstep(.34,.46,sun.y));
  // At the foot of these hotels lies their own shadow by then, and nothing gold comes up from it under the balconies.
  vec3 skylight=fill*mix(mix(vec3(.80,.96,1.24),vec3(.66,.90,1.42),dusk),vec3(.99,1.,1.02),night)*mix(mix(.385,.74,dusk),.84,night)*max(.52+.48*n.y,/* The slab below lights the ceiling of a balcony. */.34*shore*late_*(1.-night))*mix(.42,1.,max(step(dist,560.),smoothstep(0.,70.,vP.y)))+(KEY*max(0.,sun.y)+fill)*vec3(.060,.056,.048)*(1.-n.y)*(1.-.62*shore*late_*(1.-night));
  // In haze the whole sky is a lamp, and it is white.
  skylight=mix(skylight,vec3(dot(skylight,vec3(.3,.56,.14)))*(1.+1.5*mist),mist*(1.-night));
  // Beside the sun the sky is brighter than opposite to it.
  skylight*=shade_*(1.+.28*dot(n.xz,normalize(sun.xz+1e-4)));
  // Open sea and pale sand on one side: what lies in the shade there is a clear blue grey, 139, 157 and 178 on a white wall.
  // Late in the day the lit sand looks at them, and it is plain grey: 145, 149 and 152 on the photograph where nothing else lights it. From the far stand, whose hotels stand open to the sea, the same white is 170.
  skylight*=mix(vec3(1.),mix(vec3(1.50,1.94,2.76),vec3(3.05,3.42,3.80),late_),shore*(1.-night)*(1.-dusk));/* Down the coast the walls are pale and warm through a mile of air over the sand. */skylight*=mix(vec3(1.),vec3(1.95,1.72,1.42),smoothstep(350.,900.,dist)*late_*shore*(1.-night));
  // After dark: lamps in the street, the sky over the town, and a trace of whoever lives across.
  // Some streets are avenues with theatres, and the light of those climbs up the walls.
  float avenue=smoothstep(.52,.80,ns(vP.xz*.0105+4.));k5.w*=mix(1.,.50+.95*h1(k4.w*77.),night);
  vec3 street=vec3(1.,.66,.36)*(.60*exp(-vP.y/15.)+(.070+.20*avenue)*exp(-vP.y/62.)+.022)+vec3(.044,.045,.062)*(1.+.8*n.y);
  float across=ns(vP.xz*.021+seed*9.)*ns(vec2(vP.y*.045,seed*40.));street+=vec3(.17,.125,.082)*across;
  vec3 around=skylight+street*max(night,.10*lamps)*quiet+last_*(.62+1.25*max(0.,dot(n,vec3(west_.x,.62,west_.y)))),col,shine=vec3(0.);
  float pw_=max(abs(dFdx(vAt.x))+abs(dFdy(vAt.x)),1e-3),up=clamp((vP.y-k6.x)/k6.y,0.,1.4),wash=vP.y<k6.x?0.:k6.z*exp(-up*2.3)*(vP.y>k6.x+k6.y*1.6?0.:1.);
  vec3 flood=warmth(k6.w)*wash*lamps*2.6;
  if(what==3){
   // Trees along the shore.
   float b=ns(vP.xy*.9+vP.z)*.6+ns(vP.xy*2.3)*.4;col=vDye.rgb*(.35+1.1*b)*.3183*(KEY*max(0.,ndl*.7+.25)*lit+around*1.2);
  }else if(what!=0){
   vec3 base=vDye.rgb*mix(.80+.26*ns(vP.xy*.5+vP.z*.3)+.18*ns(vec2(vP.x+vP.z,vP.y*.09)*1.3),1.,.72*max(shore,step(.01,smog)));
   // Stone that stands out in the wind and the rain: streaks, and soot where the rain does not come.
   if(what==1)base=clay(mix(base,vec3(dot(base,vec3(.3,.5,.2))),.24*(1.-night)));
   if(what==1)base*=mix(1.,.70+.42*ns(vec2((vP.x-vP.z)*1.1,vP.y*.13+seed*20.)),(1.-night)*k0.w);col=base*.3183*(KEY*max(0.,ndl)*lit+around+flood);
   if(what==2)shine=vDye.rgb*vDye.a*lamps*(.75+.5*smoothstep(0.,1.,ns(vP.xy*.4)));
   // A rail of glass: a post every step and a half, a bar along the top, and behind it whatever a flat keeps on its balcony, darker here and lighter there.
   if(what==5){float st_=clamp((.03+.5*pw_-abs(fract(vAt.x/1.4+.5)-.5)*1.4)/pw_,0.,1.)*min(1.,.06/pw_)*smoothstep(1.2,.3,pw_);
    col*=.70+.62*h2(vec2(floor(vAt.x/2.8),floor(vP.y/2.8))+seed*7.);col=mix(col,vec3(.17)*(KEY*max(0.,ndl)*lit+around),max(st_,.8*smoothstep(.10,.03,vAt.w-vAt.y)));}
   if(what==5){vec3 q=reflect(eye,n);float skim=pow(1.-abs(dot(eye,n)),3.);col=col*.62+heavens(vec3(q.x,abs(q.y)+.03,q.z))*(.035+.30*skim);shine=vec3(1.,.94,.84)*vDye.a*lamps*.35;}
   if(what==4){float fin=smoothstep(1.6,.5,pw_)*.30*smoothstep(.38,.5,abs(fract(vAt.x/1.5)-.5));vec3 q=reflect(eye,n);col=col*.5+heavens(vec3(q.x,abs(q.y)+.03,q.z))*vDye.rgb*(.35+.4*pow(1.-abs(dot(eye,n)),3.));shine=vec3(1.,.94,.84)*vDye.a*lamps*.35*(.6+.8*ns(vec2(vAt.x*.2,vAt.y*.5)));
    // A screen, not a wall: the sky comes through it, most of all at the top.
    float through=(1.-night)*.42*smoothstep(-9.,0.,vAt.y-vAt.w);col=mix(col,heavens(normalize(vec3(eye.x,max(eye.y,.03),eye.z)))*mix(vec3(.92),.80*vDye.rgb/max(.05,max(vDye.r,max(vDye.g,vDye.b))),.45),through)*(1.-fin);}
  }else{
   float u=vAt.x,v=vAt.y-k4.z,L=vAt.z,S=k3.x,pu=max(abs(dFdx(u))+abs(dFdy(u)),1e-3),pv=max(abs(dFdx(v))+abs(dFdy(v)),1e-3);
   // In the evening one lamp after another comes on.
   k5.y*=mix(min(1.,.5+time*.005),1.,night);
   float form=k1.w,cols=max(1.,floor(L/k3.y+.3)),w=L/cols,wide=min(k3.z*w/k3.y,w-.12),lo=.5*(w-wide),hi=lo+wide,sill=k4.x,tall=min(k3.w,S-sill-.2),head=sill+tall,topmost=vAt.w-k4.z;
   if(v<0.&&k4.z>0.){S=k4.z;v=vAt.y;sill=.7;tall=S*.74;head=sill+tall;float m=max(1.,floor(L/5.2+.5));cols=m;w=L/m;lo=w*.1;hi=w*.9;wide=hi-lo;topmost=S;}
   float bar=form>.1&&form<.4?.17:0.;
   bool shop=v>=0.&&S==k4.z&&k4.z>0.&&vAt.y<k4.z;
   float mean=mix(clamp(max(pu/w,pv/S)*1.1-1.1,0.,1.),clamp(pu/w*1.4-.7,0.,1.),afar),level=afar*clamp(pv/S*7.-.45,0.,1.),grid=afar*clamp(pv/S*4.-1.5,0.,1.),/* Two or three points to a window beat with the grid of the screen: over the water each point asks a wider neighbourhood. */Pu=min(pu*(1.+.7*afar),w),Pv=min(pv*(1.+.7*afar),S),ua=clamp(u,0.,L)-.5*Pu,va=v-.5*Pv;
   vec3 to=vec3(dot(sun,right),sun.y,max(.05,ndl));float rv=k4.y,sx=clamp(rv*to.x/to.z,-wide,wide),sy=clamp(rv*to.y/to.z,0.,tall);
   float age_=k0.w,x0=floor(ua/w),y0=floor(va/S),glass=0.,strip=0.,band=0.,sunny=0.,ledge=0.,blind=0.,upper=0.,cool_=0.;vec3 inner=vec3(0.),tone=vec3(0.);
   // A wide window is made of panes, each as wide as a step, with a frame between them. Whoever lives behind them draws his curtains pane by pane, or
   // lets a blind down from the top. One grey for a whole window was the wall of a model.
   float np=clamp(floor(wide/1.3+.5),1.,8.),pw=wide/np,at=(mod(u,w)-lo)/pw,sub=clamp(floor(at),0.,np-1.),sharp=(1.-afar)*step(form,2.6)*(shop?0.:1.)*smoothstep(.75,.30,max(pu,pv)),
    frame_=np>1.5&&at>.3&&at<np-.3?sharp*min(.07/Pu,clamp((.035+.5*Pu-abs(fract(at+.5)-.5)*pw)/Pu,0.,1.)):0.;
   for(int j=0;j<2;j++){
    float cy=y0+float(j),f0=cy*S,gv=cover(va,va+Pv,f0+sill,f0+head)/Pv,here=cover(va,va+Pv,f0,f0+S)/Pv;if(here<=0.)continue;
    float gl=cover(va,va+Pv,f0+sill,f0+head-sy)/Pv,gs=cover(va,va+Pv,f0+sill-.22,f0+sill)/Pv,plant=k7.y>0.&&mod(cy+1.,k7.y)<1.5&&!shop?1.:0.;
    // No row of windows is cut by the edge of the roof.
    if(f0+head>topmost-.6||cy<0.){gv=0.;gl=0.;gs=0.;}
    // On one floor in forty the builders are in: no blinds, bare bulbs, sheets of plastic.
    float raw=what==0&&k5.x<2.5&&h2(vec2(cy,seed*59.))<.028?1.:0.,firms=2.+floor(5.*h2(vec2(cy,seed*33.)));
    for(int i=0;i<2;i++){
     float cx=x0+float(i),b0=cx*w,mid_=b0+.5*w,gu=(cover(ua,ua+Pu,b0+lo,b0+hi)-(bar>0.?cover(ua,ua+Pu,mid_-bar,mid_+bar):0.))/Pu;if(cx<0.||cx>=cols)continue;
     // Behind some bays run the lifts and the chimneys: brick from the street to the roof. A new tower hides them.
     if(form<.5&&age_>.04&&cols>5.&&!shop&&h2(vec2(cx,seed*83.))<.075)continue;
     float su=cover(ua,ua+Pu,b0+lo+max(0.,-sx),b0+hi-max(0.,sx))/Pu*(bar>0.?max(0.,1.-(2.*bar+abs(sx))/wide):1.),g=gu*gv*(1.-plant)*(1.-frame_);
     if(j==0)strip+=gu;glass+=g;sunny+=su*gl*(1.-plant);ledge+=smog>0.&&form<.5?sharp*max(0.,cover(ua,ua+Pu,b0+lo-.20,b0+hi+.20)*cover(va,va+Pv,f0+sill-.24,f0+head+.18)/(Pu*Pv)-gu*gv)+(1.-sharp)*gu*gs:gu*gs;upper+=gu*here*plant;
     float drawn;vec3 h=home_(vec2(cx,cy),cols,k5,seed+(shop?.37:0.),drawn);
     if(shop){float q=h2(vec2(cx,seed*91.));h=warmth(2.7+2.*q)*(q<.76?.75+2.2*q*q:.04);}
     // Whoever rents a part of a floor lets the blinds down as one. Between them somebody has other ideas.
     float who=h2(vec2(floor(cx/cols*firms)+cy*7.,seed*43.)),alike=step(who,k7.x*.75)*step(drawn,.86);
     float bl=(1.-raw)*max(alike*(.35+.6*h1(who*71.)),step(drawn,k7.x*.7)*(.25+.75*h1(drawn*91.)));float own_=h2(vec2(cx*9.+sub+seed*17.,cy*3.+1.));
     bl=mix(bl,np>1.5&&h1(drawn*77.)<.62?step(own_,bl):gv>0.?clamp(cover(va,va+Pv,f0+head-bl*tall,f0+head)/(Pv*gv),0.,1.):bl,sharp);blind+=g*bl;
     if(raw>.5)h=vec3(1.,.90,.70)*step(.62,drawn)*.55;
     if(form<1.5&&age_>.5&&h1(drawn*37.)<.30*k7.x+.12)cool_+=cover(ua,ua+Pu,b0+lo+.15,b0+lo+.95)*cover(va,va+Pv,f0+sill-.12,f0+sill+.46)/(Pu*Pv);
     // The ceiling is bright, the floor is dark, a half drawn blind glows.
     float in_=clamp((v-f0-sill)/tall,0.,1.),far_=smoothstep(.75,.25,pv);h*=mix(1.,mix(.50,1.65,in_*in_),far_)*mix(1.,.72,bl);
     inner+=h*g;tone+=g*(1.+sharp*.5*(own_-.5))*mix((.62+.50*h1(who*23.))*(.72+.56*h1(drawn*57.)),drawn<.4?3.2:.5,raw);
    }
    band+=gv;
   }
   // Close enough to look in: a ceiling with its lamps, a far wall with something on it, a floor.
   float near_=smoothstep(.62,.22,pv);
   if(near_>0.&&glass>0.&&night>.5){
    vec3 in_=vec3(dot(eye,right),eye.y,max(.05,-dot(eye,n))),room=vec3(w*2.,S,5.5),p=vec3(mod(u,room.x),mod(v,S),0.),t=vec3((in_.x>0.?room.x-p.x:-p.x)/(abs(in_.x)<1e-4?1e-4:in_.x),(in_.y>0.?S-p.y:-p.y)/(abs(in_.y)<1e-4?1e-4:in_.y),room.z/in_.z);
    vec3 q=p+in_*min(t.x,min(t.y,t.z));vec2 id=vec2(floor(u/room.x),floor(v/S))+seed*37.;float far_=h2(id),c;
    if(t.y<t.x&&t.y<t.z)c=in_.y>0.?.9+2.6*step(abs(fract(q.z*.45)-.5),.13)*step(abs(q.x-w),w*.7):.32;else c=(t.z<t.x?.95:.62)*(.55+.55*q.y/S)*mix(1.,.45,step(t.z,t.x)*step(abs(q.x-room.x*(.25+.5*far_)),.75)*step(abs(q.y-1.7),.55));
    vec2 l=vec2(q.x-room.x*(.2+.6*h2(id+3.)),q.y-1.5);c+=2.4*exp(-dot(l,l)*5.)*step(.5,far_);inner*=mix(1.,c*1.05,near_);
   }
   float mg=(wide-2.*bar)*tall/(w*S);
   if(mean>0.){vec3 q=vec3(0.);float z;for(int i=0;i<4;i++)q+=home_(vec2(floor(u/w)+float(i-2)*2.,floor(v/S)+float(i)),cols,k5,seed,z);glass=mix(glass,mg,mean);strip=mix(strip,wide/w,mean);band=mix(band,tall/S,mean);sunny=mix(sunny,mg*.7,mean);inner=mix(inner,q*.25*mg,mean);}
   // Two miles off a window is smaller than a point, and one with a blind beside one without it was a grain of salt. So every window of a
   // front is alike there. The floors stay as long as a storey is four points high: through a longer lens a tower shows its grid, as on the
   // photographs, and with the eye it is a bundle of upright lines with a trace of the floors in it.
   if(level>0.){glass=mix(glass,form<1.5?mix(strip*tall/S,mg,.25):strip*tall/S,grid);band=mix(band,tall/S,grid);sunny=mix(sunny,glass*.7,level);blind=mix(blind,glass*k7.x*.45,level);tone=mix(tone,vec3(glass*.87),level);cool_*=1.-level;inner*=mix(1.-level,1.,night);ledge*=1.-.6*level;
    // What is left of the windows is who has the blinds down: four bays by three storeys of one tenant are darker than the next.
    float firm_=h2(vec2(floor(u/(w*4.)),floor(v/(S*3.)))+seed*13.),line_=h2(vec2(floor(v/S),seed*47.));glass=min(.92,glass*mix(1.,(form<2.5?.60+.80*firm_:.84+.32*firm_)*(.86+.28*line_),level*(1.-night)));}
   // The wall. Rain has run down it from every ledge.
   float age=k0.w*(1.-.62*afar),broad=ns(vec2(u*.07,v*.05)+seed*50.),rain=ns(vec2(u*.9,v*.035)+seed*80.),patch_=ns(vec2(u*.31,v*.27)+seed*20.);
   vec3 wall=k0.rgb*(1.+age*(.42*(broad-.5)+.30*(rain-.5)*smoothstep(1.4,.5,pu)+.22*(patch_-.5)))*(.97+.06*h2(vec2(floor(v/S),seed*70.)));
   // Soot under the cornice and in long tongues below it, and shade where a tower meets the roof it stands on.
   wall*=mix(1.,.62+.38*smoothstep(0.,6.,topmost-v),age)*(1.-age*.34*smoothstep(26.,0.,topmost-v)*smoothstep(.35,.75,rain));
   float foot_=k7.w>0.?.50+.50*smoothstep(-1.,11.,vP.y-k7.w):1.;wall*=foot_;
   // Stone hangs in plates: a joint at every floor and at every bay, and no two plates from the same block. Blank walls have them as large as a door.
   if(smog>0.&&afar<.5&&(form<.5||form>3.5&&form<4.5)){vec2 g_=form<.5?vec2(w,S):vec2(2.6,S*.5),o_=vec2(u,v)/g_,d_=abs(fract(o_+.5)-.5)*g_,P_=vec2(Pu,Pv),c_=min(.05/P_,clamp((.025+.5*P_-d_)/P_,0.,1.));
    wall*=(1.-.42*max(c_.x,c_.y)*smoothstep(.9,.3,max(pu,pv)))*(1.+(form<.5?.07:.13)*(h2(floor(o_)+seed*29.)-.5)*smoothstep(1.4,.5,max(pu,pv)));}
   vec3 deep=k1.rgb*(.9+.2*broad),recess=wall;float hollow=0.;
   if(form<.5){recess=wall;hollow=0.;wall=mix(wall,deep*1.1,clamp(ledge,0.,1.)*.75);}
   else if(form<1.5){hollow=clamp(strip-glass,0.,1.);recess=deep;}
   else if(form<2.5){hollow=0.;wall=mix(wall,deep,clamp(band-glass,0.,1.));}
   else if(form<3.5){hollow=clamp(strip-glass,0.,1.)*.9;recess=mix(k2.rgb*.7,deep,mix(.45,1.,shore));}
   else if(form<4.5){glass=0.;inner=vec3(0.);float e=min(abs(fract(v/S)-.5),.5);wall*=1.-.25*smoothstep(.47,.5,e)*smoothstep(1.2,.3,pv)*(smog>0.&&afar<.5?0.:1.);}
   else{glass=0.;inner=vec3(0.);float s=.5+.5*sin(v*9.)*smoothstep(.5,.15,pv);wall*=.55+.5*s;}
   if(upper>0.){wall=mix(wall,wall*.42,upper*.85);inner*=1.-upper;}
   glass=clamp(glass,0.,1.);
   // Sun on the wall, less of it in the recess, and a line of shade under each head.
   float face=max(0.,ndl)*lit,rs=clamp(1.-abs(sx)/max(wide,.1),0.,1.);
   vec3 E=KEY*face,A=around;
   col=(1.-glass-hollow)*wall*.3183*(E+A+flood)+hollow*recess*.3183*(E*mix(1.,rs,step(form,1.5))+A*.72+flood*.5);
   // The room by day, and what its pane shows of the sky.
   float open_=glass>0.?clamp(sunny/max(glass,1e-3),0.,1.):0.,bl=glass>0.?blind/glass:0.;tone/=max(glass,1e-3);bl=mix(bl,k7.x*.45,mean*afar);tone=mix(tone,vec3(.87),mean*afar);
   vec3 room=mix(mix(vec3(.030,.032,.034),k2.rgb*mix(.22,mix(.42,.62,step(2.5,form)),shore*step(1.5,form)),max(shore,step(2.5,form))),mix(mix(vec3(.40,.37,.31),vec3(.21,.20,.18),step(2.5,form)),vec3(.36,.38,.40),shore),bl*.62)*(.82+.36*tone);
   vec2 pane=vec2(floor(u/w)+.13*sub*step(.01,sharp),floor(v/S)),tilt=(vec2(h2(pane+seed*11.),h2(pane.yx+seed*23.))-.5)*mix(.050,.011,step(2.5,form))*smoothstep(3.,.8,pu/w)*(1.-.9*level);
   vec2 bent=(vec2(ns(vec2(u,v)*.045+seed*3.),ns(vec2(v,u)*.045+seed*5.))-.5)*.022*step(2.5,form);
   vec3 m=normalize(n+right*(tilt.x+bent.x)+vec3(0.,tilt.y+bent.y,0.)),q=reflect(eye,m);float c=clamp(-dot(eye,m),0.,1.),F=k2.a+(1.-k2.a)*pow(1.-c,5.);
   vec3 mirror=heavens(normalize(vec3(q.x,max(q.y,.0)+.02+.34*afar,q.z)));
   // The street is in the glass: the houses across it with their own roofs, and over them a cloud. On a beach nothing stands across.
   // Each pane hangs a little askew, so every edge breaks from one pane to the next.
   if(form>1.5&&night<.5){
    float qn=max(.24,dot(q,n)),D=48.+80.*h1(seed*51.);vec2 hit=vec2(u+dot(q,right)/qn*D,vAt.y+q.y/qn*D);
    float cell=hit.x/(19.+15.*h1(seed*7.))+seed*40.,id=floor(cell),high=vAt.w*(.10+.80*h1(id*1.7+seed*19.))*step(.26,h1(id*3.1+seed*31.)),cut=smoothstep(high+.8,high-.8,hit.y);
    float cloud=smoothstep(.46,.74,ns(hit*vec2(.013,.024)+seed*19.)*.66+ns(hit*vec2(.041,.066)+seed*7.)*.34);
    /* A cloud is white and lighter than the blue round it, at noon and long after the walls have turned to gold. In the colour of the sun it made the panes brown. */vec3 sunned=mix(KEY,vec3(dot(KEY,vec3(.30,.56,.14))),.78);mirror=mix(mirror,max(sunned*.21+vec3(fill)*.34,vec3(dot(mirror,vec3(.30,.56,.14)))*1.2),cloud*.72*(1.-.85*afar)*(1.-.45*shore));
    vec3 other=mix(vec3(.26,.20,.155),vec3(.10,.115,.13),step(.5,h1(id*5.3)))*(.5+h1(id*2.3))*.3183*(KEY*(.10+.5*max(0.,dot(sun.xz,-q.xz)))+around*.9)*(1.+.35*(step(.5,fract(hit.y/3.7))*2.-1.)*smoothstep(3.,1.,pv));mirror=mix(mirror,other,cut*.88*(1.-.8*afar)*(1.-shore));
   }else if(form>1.5){
    float a=atan(q.z,q.x)*9.+seed*30.,roof=.015+.14*h1(floor(a))*step(.35,h1(floor(a)+7.)),cut=smoothstep(roof+.01,roof-.01,q.y-.012);mirror=mix(mirror,vec3(.20,.18,.165)*.3183*around*.9*(.8+.4*step(.5,fract(q.y*90.))),cut*.85);
   }
   mirror+=night*halo(max(0.,q.y))*1.3;
   float g2=max(0.,dot(q,sun));vec3 glint=KEY*(900.*pow(g2,2600.)+9.*pow(g2,130.))*.10*lit*step(0.,ndl)*(.6+tone.x*.4);
   // Here and there one pane catches the sun, and lets go of it a few strides later.
   float big=exp2(ceil(log2(max(1.,max(pu/w,pv/S)*.45)))),one=h2(floor(pane/big)+seed*9.);
   glint+=KEY*(smog>0.?.7:2.4)*(1.-afar)*step(.982,one)*smoothstep(.07,.02,abs(fract(one*371.+dot(eye,right)*9.+eye.y*5.)-.5))*lit*step(.03,ndl);
   // Glass that stands at the right angle hands the sun on, and only to whoever crosses that line.
   if(form>2.5&&night<.5)glint+=KEY*.60*pow(max(0.,dot(normalize(q.xz+1e-4),normalize(sun.xz+1e-4))),130.)*lit*smoothstep(0.,.08,ndl)*(.45+.55*tone.x);
   if(smog>0.&&form>2.5)mirror*=mix(vec3(1.),k2.rgb/max(.05,max(k2.r,max(k2.g,k2.b))),.62*(1.-night));
   F=min(.9,F*mix(1.,1.45,step(2.5,form)));
   glass=max(0.,glass-cool_);col+=cool_*vec3(.40,.395,.375)*.3183*(E*.85+A);
   col+=glass*(room*.3183*(E*open_+A*.8+flood*.4)+F*(mirror+glint));
   // Glass over the harbour has the blue of the whole sky in it, not only of the piece that this one pane mirrors.
   if(afar>.5&&form>1.5){
    // Its lower part has the town before it in the glass: dark blocks with roofs of their own height. Over them there is nothing but sky, paler towards the top.
    float own_=h1(seed*71.),block=floor(u/(9.+9.*own_)+seed*5.),roof=vAt.w*(.10+.34*h1(block*1.9+seed*23.)),low_=smoothstep(roof+1.2,roof-1.2,vAt.y)*step(2.5,form);
    vec3 pale=dot(col,vec3(.30,.59,.11))*mix(vec3(.65,1.,1.70),vec3(.82,1.,1.34),own_)*mix(.78,1.02,smoothstep(.1,1.,vAt.y/max(vAt.w,1.)));
    col=mix(col,pale*(1.-.34*low_),(form>2.5?.74:.35)*(1.-night));}
   // Where white walls and a white beach light every room, a lamp behind the pane is lost by day.
   shine=inner*lamps*mix(vec3(1.30,.72,.28)*mix(1.,.2,shore*(1.-dusk)),vec3(1.),night);
  }
  // White stone beside black glass: over the water of a clear morning the one still shines and the other is a hole.
  if(afar>.5)col*=mix(pow(clamp(dot(col,vec3(.30,.59,.11))/.17,.05,4.),.34),1.,night);
  gl_FragColor=vec4(veiled(col*tone_*hue_+shine,vP,dist+k7.z,eye),1.);
  #include <colorspace_fragment>
 }`
// The uniforms of sky and air are those of the dome itself, so that the city follows the weather.
export function borrowed(l:Light,k?:Kit){
 const of=(n:string)=>(l.sc.getObjectByName(n) as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material.uniforms,sky=of('Cloud layer'),hills=of('Surveyed horizon'),fog=l.sc.fog as T.FogExp2|null
 const code=Math.abs(fog?.density??0)%1,haze=code>.25&&code<.35?code-.3:code
 return {defines:{...(sky?.plate?{SKY:''}:{}),...(l.low?{LOW:''}:{}),TOWN_:(k?.town??1).toFixed(3)} as Record<string,string>,uniforms:{plate:sky?.plate??{value:null},azimuth:sky?.azimuth??{value:0},bias:sky?.bias??{value:1},gain:sky?.gain??{value:1},
  key:l.night?{value:new T.Vector3()}:hills?.key??{value:new T.Vector3(3,3,3)},fill:l.night?{value:.012}:hills?.fill??{value:1},air:{value:fog?.color??new T.Color(.6,.7,.8)},
  night:{value:l.night?1:0},from_:{value:Array.from({length:ways},(_,i)=>new T.Vector4(...(k?.movers[i]?.slice(0,4)??[0,0,0,0])))},by_:{value:Array.from({length:ways},(_,i)=>new T.Vector4(...(k?.movers[i]?.slice(4)??[0,0,0,1])))},lamps:{value:l.night?1:l.evening?.6:k?.mist||k?.afar||k?.dry||k?.smog?.05:.22},mist:{value:k?.mist??0},smog:{value:l.night?0:k?.smog??0},damp:{value:(1+Math.min(7,Math.max(0,haze-.0005)*2600))*(l.evening?.9:1)*(k?.clear??1)},time:{value:0},sun:{value:l.sun},
   // Late in the day the light that reaches the towers has come through all the air of the river: gold on one side, blue on the other.
   gild:{value:l.evening?new T.Vector3(1.62,1.02,.50):k?.afar?new T.Vector3(1.27,1.26,1.22):k?.smog?new T.Vector3(1.09,1.06,1.03):new T.Vector3(1.14,1.08,.99)},dusk:{value:l.evening?1:0}}}
}
export type Shadow={map:T.Texture,ax:T.Vector3,ay:T.Vector3,frame:T.Vector4}|undefined
export function facade(k:Kit,l:Light,shadow:Shadow){
 const b=borrowed(l,k),m=new T.ShaderMaterial({name:'Skyline',side:T.DoubleSide,defines:b.defines,vertexShader:vertex,fragmentShader:fragment,
  uniforms:{...b.uniforms,rows:{value:skins(k)},shadow:{value:shadow?.map??null},casts:{value:shadow?1:0},tone_:{value:k.tone*(l.night?(.3+.7*k.town):k.dry&&l.sun.y<.4?.52:1)},shade_:{value:k.shade*(k.dry&&l.sun.y<.4?1.53:1)*(l.evening?k.late:1)},quiet:{value:l.evening?k.late:l.night&&k.last?.25:1},last_:{value:new T.Vector3(...(l.night&&k.last?k.last.slice(0,3).map(v=>v*Math.PI/(.3+.7*k.town)):[0,0,0]) as [number,number,number])},west_:{value:new T.Vector2(...(k.last?.slice(3)??[0,0]) as [number,number])},cloudy:{value:l.evening?0:k.cloudy},hue_:{value:new T.Vector3(...(l.night||l.evening?[1,1,1]:k.hue))},afar:{value:k.afar},shore:{value:Number(k.dry)},ax:{value:shadow?.ax??new T.Vector3()},ay:{value:shadow?.ay??new T.Vector3()},frame:{value:shadow?.frame??new T.Vector4()}}})
 m.userData.emitter=true;m.addEventListener('dispose',()=>{m.uniforms.rows.value.dispose();shadow?.map.dispose()});return m
}
