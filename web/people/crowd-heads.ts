// The head of each of the near public has a picture of its own: round, without a
// cut, the nose in the middle and drawn larger there. A place on it is the way one
// looks at it from a point between the ears, so the shape needs no second set of
// places on a picture. tools/assets/people/crowd_heads.py bakes the two:
//   heads        colour, and in the alpha how the skin shines
//   heads-slope  the slope in the frame of the resting body, and in the alpha how
//                deep a way lies under hair, .5 at its edge and 1 a thumb inside. Below
//                .36 it is skin, and says how a laugh folds it, .18 not at all
// The two numbers here are CENTRE and SWELL there.
//
// Eyes are drawn by the shader, because they move: where somebody looks and when
// they blink is worked out here for the tick, like everything else they do.
const {sin,floor,atan2,hypot,min,max,abs}=Math,part=(x:number)=>x-floor(x)
export type Sight={yaw:number,pitch:number,lid:number}
const die=(x:number)=>part(sin(x*127.1+11.7)*43758.547)
// `at` is the way to what they look at, in the frame of the head: ahead, up, to the side. `keen` 1 is somebody who
// cannot look away from the horse, 0 one who looks at a neighbour or into a telephone.
export function sight(o:Sight,now:number,phase:number,ahead:number,up:number,side:number,keen:number,low:number){
 // An eye rests, jumps, and rests again. Now and then it goes somewhere else for a moment.
 const rest=.45+1.5*part(phase*5.3),k=floor(now/rest+phase*13),a=die(k+phase*31),b=die(k*1.7+phase*17),stray=die(k*2.3+phase*7)<.05+.22*(1-keen)
 const yaw=ahead>.05?atan2(side,ahead):side>0?1.4:-1.4,pitch=atan2(up,max(.05,hypot(ahead,side)))
 // The rest of the way is for the head: eyes that stand in their corners look afraid.
 o.yaw=min(.36,max(-.36,yaw*keen+(stray?.75:.07)*(a-.5)));o.pitch=min(.26,max(-.42,pitch*keen-low+(stray?.22:.05)*(b-.5)))
 // Every three to six seconds, and with the jump of an eye more often than not.
 const each=2.6+3.6*part(phase*3.1),t=part(now/each+phase*7.7)*each;o.lid=t<.17?1-abs(t-.075)/.095:0;if(o.lid<0)o.lid=0
}
// Who wears a scarf around the neck.
export const scarves=new Set(['seated19','seated20','seated23','seated25','standing6','standing11','rail15','rail16'])
// The same figure sits in many seats. Its hair is a little darker here and fairer there, and what is grey stays grey.
// Half the sheet is ash blonde or silver, and under the lamps of a hall both are white. In a real stand most heads are
// brown: `brown` is how many of the pale ones are, two in three of them nearly black. The far pictures follow in paleHeads.
const dark=[46,34,27],chestnut=[74,55,43]
export function hairOf(ink:number,phase:number,brown=0){
 let c=[ink%256,floor(ink/256)%256,floor(ink/65536)];const pale=min(...c)>90,was=c
 if(pale&&part(phase*7.9)<brown)c=part(phase*13.7)<.66?dark:chestnut
 // Hair mirrors the sky. In photographs of a stand in the sun a brown head has 1.1 to 1.2 parts of red to one of green and 1.2 to 1.5 to one of blue;
 // the film pulls that apart, and every warm brown came out ginger. One in thirty is.
 {const m=.3*c[0]+.6*c[1]+.1*c[2],calm=part(phase*17.9)<.035?.10:max(...c)<90||c!==was?.60:.50;if(max(...c)-min(...c)>=8)c=c.map(v=>v+calm*(m-v))}
 const grey=pale&&max(...was)-min(...was)<20&&c===was||max(...was)-min(...was)<20&&!pale,t=part(phase*11.3),u=part(phase*5.9)-.5
 const tone=grey?[1+.12*u,1+.12*u,1+.12*u]:pale&&c===was?[.96+.12*u,.94+.10*u,.92+.08*u]:t<.30?[.80,.78,.78]:t<.62?[1+.16*u,1+.10*u,1]:t<.86?[1.16,1.13,1.06]:[1.30,1.26,1.16]
 return c.reduce((n,v,i)=>n+min(255,Math.round(v*tone[i]))*256**i,0)
}
// The same for the pictures of those further away: pale hair is what has no colour above the nape and is no cloth.
export const maneOf=(phase:string)=>`(fract(${phase}*7.9)<browns?(fract(${phase}*13.7)<.66?1.:2.):0.)`
export const paleHeads=`
 vec3 paleHeads(vec3 c,float cloth,float mane_){
  if(mane_<.5)return c;float most=max(c.r,max(c.g,c.b)),l=dot(c,vec3(.2126,.7152,.0722)),none=(1.-smoothstep(.38,.50,(most-min(c.r,min(c.g,c.b)))/max(most,.004)))*smoothstep(.06,.10,l)*(1.-cloth);
  return mix(c,(mane_<1.5?vec3(.0265,.0186,.0145):vec3(.0745,.0502,.0370))*clamp(l/.155,.5,1.5),none);
 }`
export const headGL=`
 uniform mediump sampler2DArray heads,headSlopes;
 vec3 ink_(float n){vec3 c=vec3(mod(n,256.),mod(floor(n/256.),256.),floor(n/65536.))/255.;return c*c;}
 float lock_(float x){float i=floor(x),f=x-i;f*=f*(3.-2.*f);return mix(fract(sin(i*91.17)*437.5),fract(sin((i+1.)*91.17)*437.5),f);}
 vec2 onHead(vec3 h){vec3 d=normalize(h-vec3(.035,.015,0.));vec2 f=d.zy/sqrt(max(2.*(1.+d.x),1e-5));f*=1.7/(1.+.7*dot(f,f));return vec2(.5+.5*f.x,.5-.5*f.y);}
 // From the jaw down the neck belongs to the picture of the clothes again. So does what lies behind it, beneath the
 // ear: there the rim of the picture of the head comes to its end, and beyond stand brown streaks.
 float ofHead(vec3 h){return smoothstep(-.112,-.088,h.y)*(1.-smoothstep(.455,.478,length(onHead(h)-.5))*smoothstep(-.030,-.045,h.y));}
 // What a laugh does to a cheek: 1 turns it up as far as it goes, -1 down into a fold.
 float laugh_(float a){return clamp(a/.18-1.,-1.,1.);}
 // An open mouth, drawn where the strip of the clothes has a grey one: gum, teeth that stand apart from each other,
 // the dark, and a tongue. p runs from corner to corner, -1 to 1, and from the gum down, 0 to 1.
 // Lips that only rest a little apart show a dark line and no teeth: open_ is how far a laugh or a fright has them apart.
 vec3 mouth_(vec2 p,float who,float open_){
  // Two broad ones in the middle, and narrower the further they stand round the bend.
  float t=p.x*(3.55+2.2*p.x*p.x),px=fwidth(t),i=floor(t),n=fract(sin(i*12.9+who*7.7)*437.5);
  float side=(1.-.80*p.x*p.x)*mix(.10,1.,smoothstep(.24,.55,open_)),edge=.335-.02*n-.05*p.x*p.x,crack=1.-.38*(1.-smoothstep(.02,.10+px,abs(t-floor(t+.5))))/(1.+px*2.);
  vec3 tooth=mix(vec3(.66,.59,.47),vec3(.74,.69,.60),fract(who*.61))*(.88+.12*n)*crack*side,gum=vec3(.24,.075,.065)*side,dark=vec3(.020,.006,.006),tongue=vec3(.22,.060,.055)*side*(.75+.25*smoothstep(.0,.25,abs(p.x)));
  float w=fwidth(p.y);vec3 c=mix(gum,tooth,smoothstep(.055-w,.075+w,p.y-.035*abs(t-i-.5)));c=mix(c,dark,smoothstep(edge-w,edge+w,p.y));return mix(c,tongue,smoothstep(.62,.86,p.y+.10*p.x*p.x));
 }
 // Lids, the white, an iris with a dark rim, the pupil and the light in it. e is the way from the middle of the eye.
 // sight: yaw, pitch, the colour of the iris in one number, how far the lid is down. Who is glad has the lower one up.
 vec3 eye_(vec3 e,vec4 sight,vec3 lid,float who,float px,float corner,float glad,out float open_){
  vec3 g=vec3(cos(sight.y)*cos(sight.x),sin(sight.y),cos(sight.y)*sin(sight.x)),t=e-g;float a=length(t),line=mix(.60+.55*min(0.,sight.y),-.62,sight.w);float low=mix(-1.2,-.36,glad)-.16*e.z*e.z;open_=smoothstep(line+px,line-px,e.y)*smoothstep(low-px,low+px,e.y);
  vec3 iris=ink_(sight.z);
  float rays=lock_(atan(t.y,t.z)*6.+who*3.7),white=1.-.30*smoothstep(.45,.95,abs(e.z));
  vec3 c=vec3(.50,.455,.42)*white;c=mix(c,vec3(.42,.22,.19),.55*smoothstep(.55,.95,corner));
  vec3 i_=iris*(.60+.55*rays)*mix(1.25,.55,smoothstep(.30,.50,a));i_=mix(vec3(.006),i_,smoothstep(.19-px,.21+px,a));c=mix(i_,c,smoothstep(.47-px,.52+px,a));
  // The lid throws its shadow on the eye, and the sky stands in it.
  c*=mix(1.,.38,smoothstep(line-.62,line-.06,e.y));c+=.42*(1.-smoothstep(.05,.10+px,length(e-normalize(g+vec3(0.,.26,.16)))));
  return mix(lid,c,open_);
 }
 // Hair of a head: three widths of strands, each only as long as a pixel can hold it, and the ends towards the skin.
 // h is the place from the axis of the head, c what the picture of the clothes says, x the slope to bend.
 // comb_ is the way the strands run there: down from the crown, and with some towards the back.
 vec3 comb_;
 vec3 hair_(vec3 h,vec3 c,vec3 own,float who,inout vec3 slope){
  float side=h.z/(abs(h.z)+.015),back=9.*max(0.,fract(who*.377)-.25)*smoothstep(-.03,.03,h.y)*side,a=atan(h.z,h.x)+who+back*(h.y+.03),w0=a*11.+.55*sin(h.y*34.+a*3.),w1=a*47.+1.6*sin(h.y*21.+a*7.),w2=a*170.+2.4*sin(h.y*27.+a*9.),k0=1.-smoothstep(.35,1.1,fwidth(w0)),k1=1.-smoothstep(.35,1.1,fwidth(w1)),k2=1.-smoothstep(.35,1.1,fwidth(w2));
  // The light and dark of the picture, but one colour: squeezed small, brown hair had green and red in it.
  const vec3 eye=vec3(.2126,.7152,.0722);float l=mix(1.,clamp(dot(c,eye)/max(dot(own,eye),.004),.25,1.9),.22);
  float s0=lock_(w0)-.5,s1=lock_(w1)-.5,s2=lock_(w2)-.5,r=max(length(h.xz),.01);vec3 round_=vec3(-h.z,0.,h.x)/r;
  comb_=vec3(h.x,0.,h.z)/r*max(0.,slope.y)-vec3(0.,1.-.8*max(0.,slope.y),0.)+round_*(back*r+.35*s0*k0);comb_=normalize(comb_-slope*dot(comb_,slope)+slope*(.22*s1*k1+.20*s2*k2));
  slope=normalize(slope+(round_+vec3(0.,.02,0.))*(k0*.40*(lock_(w0-.25)-lock_(w0+.25))+k1*.42*(lock_(w1-.3)-lock_(w1+.3))+k2*.30*(lock_(w2-.3)-lock_(w2+.3))));
  return own*l*(1.+k0*.42*s0+k1*.62*s1+k2*.60*s2)*mix(vec3(1.),vec3(1.12,.98,.86),k1*s1);
 }
 // Strands are threads of glass: the light runs along them as a band across the head, white on the outside and, a
 // little further down, in their own colour. t the strand, n the round of the head, v the eye, l the lamp.
 vec3 sheen_(vec3 t,vec3 n,vec3 v,vec3 l,vec3 own){
  vec3 b=normalize(l+v),t1=normalize(t+n*.10),t2=normalize(t-n*.16);float x=dot(t1,b),y=dot(t2,b),lit=smoothstep(-.1,.5,dot(n,l));
  return (vec3(.016)*pow(max(0.,1.-x*x),60.)+own*.45/(1.+3.*own)*pow(max(0.,1.-y*y),14.))*lit;
 }
 // Glasses, drawn where the picture has a coarse pair: p from the middle of the lens to its edge, -1 to 1. Nobody has the
 // shape and the weight of a neighbour's. x is how much of the pixel they cover, y how much of that is frame.
 vec2 frame_(vec2 p,float own,bool dark){
  float a=fract(own*7.31),b=fract(own*13.7),e=mix(2.1,3.7,a),r=pow(pow(abs(p.x),e)+pow(abs(p.y)*mix(1.,1.16,b),e),1./e),w=min(.6,fwidth(r)),in_=(b<.42?.945:.885)-.03*smoothstep(-.2,-.9,p.y)*step(.42,b),rim=clamp((r-in_)/w+.5,0.,1.),all=clamp((1.-r)/w+.5,0.,1.);
  return dark?vec2(all,rim):vec2(all*rim,1.);
 }
 vec3 horn_(float own){float b=fract(own*13.7),c=fract(own*23.1);return b<.42?mix(vec3(.16,.16,.17),vec3(.30,.21,.10),step(.6,c)):c<.55?vec3(.010,.009,.009):c<.85?vec3(.050,.022,.010):vec3(.014,.020,.040);}
 // Where a head shows no hair any more: strands that begin at places of their own, from 0 to 1. At the brow they run up
 // and at the temple towards the back. px is the width of a pixel on the head: what is thinner than that gives way to the
 // lock it lies in, and that one to a tuft, so that from far off the line of the hair is soft and never a row of dots.
 float ends_(vec3 h,float who,float px){
  float s=atan(h.z,h.x),c=s*118.+900.*h.y*sign(s)*smoothstep(.2,.9,abs(s))+who*7.,p=px*1500.;
  float x=mix(lock_(c),.5,smoothstep(.45,1.3,p)),y=mix(lock_(c*.27+3.),.5,smoothstep(.45,1.3,p*.27)),z=mix(lock_(c*.082+9.),.5,smoothstep(.45,1.3,p*.082));
  return clamp(x*(.28+y*.85)+.30*z-.02,0.,1.);
 }
`
