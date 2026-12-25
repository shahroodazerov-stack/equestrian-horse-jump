// The head of each of the near public has a picture of its own: round, without a
// cut, the nose in the middle and drawn larger there. A place on it is the way one
// looks at it from a point between the ears, so the shape needs no second set of
// places on a picture. tools/assets/people/crowd_heads.py bakes the two:
//   heads        colour, and in the alpha how the skin shines
//   heads-slope  the slope in the frame of the resting body, and in the alpha how
//                deep a way lies under hair, .5 at its edge and 1 a finger inside. Below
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
 o.yaw=min(.60,max(-.60,yaw*keen+(stray?.75:.07)*(a-.5)));o.pitch=min(.26,max(-.42,pitch*keen-low+(stray?.22:.05)*(b-.5)))
 // Every three to six seconds, and with the jump of an eye more often than not.
 const each=2.6+3.6*part(phase*3.1),t=part(now/each+phase*7.7)*each;o.lid=t<.17?1-abs(t-.075)/.095:0;if(o.lid<0)o.lid=0
}
// The same figure sits in many seats. Its hair is a little darker here and fairer there, and what is grey stays grey.
export function hairOf(ink:number,phase:number){
 const c=[ink%256,floor(ink/256)%256,floor(ink/65536)],grey=max(...c)-min(...c)<20,t=part(phase*11.3),u=part(phase*5.9)-.5
 const tone=grey?[1+.12*u,1+.12*u,1+.12*u]:t<.30?[.80,.78,.78]:t<.62?[1+.16*u,1+.10*u,1]:t<.86?[1.24,1.18,1.06]:[1.42,1.36,1.18]
 return c.reduce((n,v,i)=>n+min(255,Math.round(v*tone[i]))*256**i,0)
}
export const headGL=`
 uniform mediump sampler2DArray heads,headSlopes;
 vec3 ink_(float n){vec3 c=vec3(mod(n,256.),mod(floor(n/256.),256.),floor(n/65536.))/255.;return c*c;}
 float lock_(float x){float i=floor(x),f=x-i;f*=f*(3.-2.*f);return mix(fract(sin(i*91.17)*437.5),fract(sin((i+1.)*91.17)*437.5),f);}
 vec2 onHead(vec3 h){vec3 d=normalize(h-vec3(.035,.015,0.));vec2 f=d.zy/sqrt(max(2.*(1.+d.x),1e-5));f*=1.7/(1.+.7*dot(f,f));return vec2(.5+.5*f.x,.5-.5*f.y);}
 // From the jaw down the neck belongs to the picture of the clothes again.
 float ofHead(vec3 h){return smoothstep(-.112,-.088,h.y);}
 // What a laugh does to a cheek: 1 turns it up as far as it goes, -1 down into a fold.
 float laugh_(float a){return clamp(a/.18-1.,-1.,1.);}
 // An open mouth, drawn where the strip of the clothes has a grey one: gum, teeth that stand apart from each other,
 // the dark, and a tongue. p runs from corner to corner, -1 to 1, and from the gum down, 0 to 1.
 vec3 mouth_(vec2 p,float who){
  // Two broad ones in the middle, and narrower the further they stand round the bend.
  float t=p.x*(3.55+2.2*p.x*p.x),px=fwidth(t),i=floor(t),n=fract(sin(i*12.9+who*7.7)*437.5);
  float side=1.-.80*p.x*p.x,edge=.335-.02*n-.05*p.x*p.x,crack=1.-.38*(1.-smoothstep(.02,.10+px,abs(t-floor(t+.5))))/(1.+px*2.);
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
 vec3 hair_(vec3 h,vec3 c,vec3 own,float who,inout vec3 slope){
  float a=atan(h.z,h.x)+who,w0=a*11.+.55*sin(h.y*34.+a*3.),w1=a*47.+1.6*sin(h.y*21.+a*7.),w2=a*170.+2.4*sin(h.y*27.+a*9.),k0=1.-smoothstep(.35,1.1,fwidth(w0)),k1=1.-smoothstep(.35,1.1,fwidth(w1)),k2=1.-smoothstep(.35,1.1,fwidth(w2));
  // The light and dark of the picture, but one colour: squeezed small, brown hair had green and red in it.
  const vec3 eye=vec3(.2126,.7152,.0722);float l=mix(1.,clamp(dot(c,eye)/max(dot(own,eye),.004),.25,1.9),.75);
  float s0=lock_(w0)-.5,s1=lock_(w1)-.5,s2=lock_(w2)-.5;
  slope=normalize(slope+normalize(vec3(-h.z,.02,h.x))*(k0*.50*(lock_(w0-.25)-lock_(w0+.25))+k1*.42*(lock_(w1-.3)-lock_(w1+.3))+k2*.30*(lock_(w2-.3)-lock_(w2+.3))));
  return own*l*(1.+k0*.55*s0+k1*.60*s1+k2*.55*s2)*mix(vec3(1.),vec3(1.12,.98,.86),k1*s1);
 }
 // Where a head shows no hair any more: fine ends, some longer than others.
 float ends_(vec3 h,float who){float a=atan(h.z,h.x)+who,y=h.y+h.x*.6;return (.12+.62*lock_(a*118.+2.*sin(y*40.+a*9.))*(.35+.65*lock_(a*31.+y*20.)));}
`
