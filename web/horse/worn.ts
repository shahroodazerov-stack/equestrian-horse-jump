// Tack that has been ridden in for some years. Every mark has a reason and a place: leather
// is dark and smooth where the leg lies, its dye is gone from the edges, it is creased where
// a buckle bends it, the hole that is used has been pulled long and the ones beside it show
// that he was fatter once. Sweat leaves a tide mark on girth and cloth, hairs of the horse
// stick in the cloth, the pile of the half pad lies matted, steel has fine scratches and is
// dull where no cloth reaches. Nothing is the same left and right.
//
// These are pieces of shader for soil.ts: soilPlace is the place on the standing horse, at the
// pattern of the part in metres, trim.r its distance from the cut edge in tenths of a metre.
import * as T from 'three'

// Where a buckle sits on the left side (tools/assets/horse/tack.py), and the way of its strap.
const buckles:readonly [number,number,number,number,number][]=[
 // ahead, up, way ahead, way up, how strong its bend is
 [1.227,1.805,-.36,.93,1],[1.044,1.885,.29,.96,.8],[1.178,1.900,-.36,.93,.7],[.271,1.236,.0,1,1.2],[.316,1.237,.0,1,1.2],[1.322,1.585,.50,.86,.7],[.418,1.546,-.86,.52,.9]
]
const f=(n:number)=>{const s=n.toFixed(4);return s==='-0.0000'?'0.0000':s}
export const wornPars=`
 uniform vec3 wornHair;uniform vec3 wornWork;
 vec3 wornLean(vec3 N,vec3 P,float h){vec3 x_=dFdx(P),y_=dFdy(P),a_=cross(y_,N),b_=cross(N,x_);float d_=dot(x_,a_);return normalize(abs(d_)*N-sign(d_)*(dFdx(h)*a_+dFdy(h)*b_));}
 // Short hairs of the horse that stick where they were rubbed off. q in metres, how likely.
 float wornHairs(vec2 q,float many,float px,float seed){
  if(px>.0016||many<=.0)return 0.;
  float c=0.;vec2 g0=q/.0125,i=floor(g0),f=fract(g0);
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
   vec2 g=vec2(float(x),float(y)),k=i+g;if(dh(vec3(k,seed))>many)continue;
   vec2 o=(f-g-.2-.6*vec2(dh(vec3(k,seed+3.)),dh(vec3(k,seed+5.))))*.0125;float t=.9+1.5*(dh(vec3(k,seed+7.))-.5),l=.0035+.0045*dh(vec3(k,seed+9.));
   vec2 d=vec2(cos(t),sin(t));float s=dot(o,d),e=abs(dot(o,vec2(-d.y,d.x))+55.*(dh(vec3(k,seed+11.))-.5)*s*s);
   c=max(c,clamp((.00022-e)/max(px,.00012)+.5,0.,1.)*step(abs(s),l)*min(1.,.0004/px));}
  return c;}
 void wornBuckle(vec3 R,vec2 at_,vec2 b,vec2 way,float firm,float side,inout float crease,inout float hole){
  vec2 d=R.xy-b;float r=length(d);if(r>.12)return;
  float along=dot(d,way),near=smoothstep(.040,.006,abs(along))*smoothstep(.12,.05,r);
  float w=1.-abs(2.*dn(vec3(along*560.,at_.y*70.,side*9.+b.y*31.))-1.);crease=max(crease,firm*near*w*w*w);
  // Holes a thumb's breadth apart. The one beside the tongue was used for a long time: it is
  // drawn long, towards the pull. On the other side of the horse it is the next but one.
  float n=floor(along/.0205+.5),off=along-n*.0205,used=step(abs(n-(side<.5?1.:-1.)),.1);
  float e=length(vec2(off*(used>.5?.52:1.),at_.y*(1.+.15*used)))-.00135;
  hole=max(hole,step(.5,abs(n))*step(abs(n),3.5)*smoothstep(.0004,-.0003,e)+.45*used*smoothstep(.0040,.0004,e));}
`
export const wornLeather=`
 {
  vec3 R=soilPlace;float side_=step(0.,R.z),own_=side_*5.7,px=length(fwidth(R)),cl=dn(R*34.+own_)-.5,fi=dn(R*vec3(170.,95.,170.)+own_)-.5,edge_=trim.r*.1;
  bool saddle_=R.x<.50&&R.x>-.36&&R.y>1.10;vec3 tone_=diffuseColor.rgb;float h_=0.,shine_=0.;
  #define NEAR_(x,y,a,b) exp(-dot((R.xy-vec2(x,y))*vec2(a,b),(R.xy-vec2(x,y))*vec2(a,b)))
  if(saddle_){
   // Knee, calf and seat. The right leg lies a little farther back than the left one.
   float rub_=max(max(NEAR_(.33-.02*side_,1.47,7.5,6.5),.95*NEAR_(.20-.03*side_,1.25+.02*side_,8.,4.6)),smoothstep(1.62,1.70,R.y)*smoothstep(.17,.07,abs(R.z))*exp(-pow((R.x-.02)*4.6,2.)));
   rub_*=clamp(.86+.9*cl,0.,1.);shine_=rub_;tone_*=mix(vec3(1.),vec3(.60,.55,.52),.75*rub_);
   // Long soft creases where the flap bends round the ribs, and what the girth buckles press through.
   float c_=1.-abs(2.*dn(vec3(R.x*9.+own_,R.y*52.+R.x*16.,own_))-1.);c_=c_*c_*c_*c_*NEAR_(.27,1.17,5.5,9.);
   float d_=1.-abs(2.*dn(vec3(R.x*44.-R.y*9.,R.y*7.,own_+3.))-1.);d_=d_*d_*d_*d_*NEAR_(.12,1.50,8.,9.);
   h_-=.0008*(c_+d_);tone_*=1.-.32*(c_+d_);
   float press_=NEAR_(.271,1.236,42.,30.)+NEAR_(.316,1.237,42.,30.);h_+=.0010*press_;shine_=max(shine_,.7*press_);tone_*=1.-.14*press_;
   // Scratches of a zip and of twigs, finer than a millimetre, most of them old.
   if(px<.0024){vec2 q=mat2(.86,.5,-.5,.86)*R.xy;float s0=abs(dn(vec3(q.x*340.,q.y*11.,own_+7.))-.5),s1=abs(dn(vec3(q.y*300.,q.x*13.,own_+9.))-.5);
    float s_=smoothstep(.016,.0,s0)*smoothstep(.55,.75,dn(vec3(q*21.,own_)))+smoothstep(.013,.0,s1)*smoothstep(.62,.80,dn(vec3(q*17.,own_+4.)));s_*=1.-smoothstep(.0008,.0024,px);tone_=mix(tone_,tone_*1.7+.012,.55*min(1.,s_));h_-=.00012*s_;}
  }else{
   // A strap is polished by hand down its middle.
   shine_=.55*smoothstep(.0,.006,edge_)*clamp(.6+1.2*cl,0.,1.);
   float crease_=0.,hole_=0.;
${buckles.map(([x,y,a,b,s])=>`   wornBuckle(R,at,vec2(${f(x)},${f(y)}),normalize(vec2(${f(a)},${f(b)})),${f(s)},side_,crease_,hole_);\n`).join('')}   h_-=.00045*crease_+.0010*hole_;tone_*=(1.-.42*crease_)*(1.-.80*min(1.,hole_));
   // Where it is bent again and again: before the elbow and round the poll.
   float bent_=1.-abs(2.*dn(vec3(at.x*330.,at.y*36.,own_))-1.);bent_=bent_*bent_*bent_*.5*max(NEAR_(.62,1.41,7.,7.),NEAR_(1.08,2.05,12.,12.));h_-=.0003*bent_;tone_*=1.-.25*bent_;
   // Sweat dries on the girth and breast plate with a pale edge.
   float low_=smoothstep(1.24,1.14,R.y)*step(R.x,.46)+.45*smoothstep(.50,.60,R.x)*step(R.y,1.52)*step(R.x,.90);
   if(low_>0.){float line_=edge_-.0045-.0055*(cl+.5)-.006*fi;float salt_=smoothstep(.0022+px,.0004,abs(line_))*clamp(.4+1.4*cl+1.2*fi,0.,1.)+.30*smoothstep(.0,-.003,line_);
    tone_=mix(tone_,tone_*.6+vec3(.115,.105,.090),low_*salt_*(.34+.4*wornWork.y));shine_*=1.-.7*low_*salt_;}
  }
  // The dye has gone from the edge, most where hands and mouth reach it.
  float bare_=smoothstep(.0020,.0004,edge_)*step(.0001,trim.r)*smoothstep(-.10,.28,cl+.7*fi)*(1.-smoothstep(.0010,.0030,px));
  tone_=mix(tone_,tone_*2.1+vec3(.018,.008,.003),.60*bare_);
  roughnessFactor=clamp(roughnessFactor-.17*shine_+.10*bare_+.12*(1.-shine_)*(.5+cl),.17,.9);
  diffuseColor.rgb=tone_*(1.+.16*cl);normal=wornLean(normal,-vViewPosition,h_);
 }`
export const wornCloth=`
 {
  vec3 R=soilPlace;float side_=step(0.,R.z),own_=side_*5.7,px=length(fwidth(R)),cl=dn(R*21.+own_)-.5,fi=dn(R*vec3(90.,120.,90.)+own_)-.5,edge_=trim.r*.1;
  vec3 tone_=diffuseColor.rgb;float light_=dot(tone_,vec3(.3,.6,.1));
  // Washed often: the ridges of the quilting have lost colour, and it never lies quite flat.
  tone_=mix(tone_,vec3(light_)*1.15+.008,.10+.10*(cl+.5));
  // How far the sweat came today and how far it came before. It dries with a white edge.
  // Outside the line it is sharp, inside it fades: salt was carried to the edge of the wet.
  float low_=smoothstep(1.60,1.24,R.y),far_=dn(vec3(at*9.,own_))-.5,deep_=edge_-.034-.040*(cl+.5)*(1.-.35*side_)-.030*far_-.004*fi-.04*wornWork.y*low_;
  float wet_=smoothstep(.012,-.012,deep_)*low_*smoothstep(.10,.5,wornWork.y),salt_=smoothstep(.003+px,-.001,deep_)*smoothstep(-.026,-.001,deep_)*low_*clamp(.45+1.1*fi+1.2*far_,0.,1.);
  float d2_=edge_-.078-.050*far_*(1.+.6*side_)-.012*cl,old_=smoothstep(.004+px,-.002,d2_)*smoothstep(-.030,.0,d2_)*low_*clamp(.25+1.1*fi+1.4*far_,0.,1.);
  tone_*=1.-.34*wet_;tone_=mix(tone_,vec3(.30,.285,.26),.115*max(salt_*(.35+.65*wornWork.y),.6*old_));
  // Boot polish where the heel lies.
  vec2 heel_=(R.xy-vec2(.10-.03*side_,1.13+.02*side_))*vec2(12.,15.);tone_=mix(tone_,tone_*.45+vec3(.006,.005,.0045),.55*exp(-dot(heel_,heel_))*clamp(.7+1.2*cl,0.,1.));
  // His own hair, along the lower edge and behind.
  float hairs_=wornHairs(at,.50*smoothstep(.055,.0,edge_)*max(low_,smoothstep(-.22,-.32,R.x)),px,own_+2.);tone_=mix(tone_,wornHair*1.25,.85*hairs_);
  diffuseColor.rgb=tone_;normal=wornLean(normal,-vViewPosition,.0016*cl*smoothstep(.0,.03,edge_)+.0006*fi);
 }`
export const wornFleece=`
 {
  vec3 R=soilPlace;float side_=step(0.,R.z),own_=side_*5.7,px=length(fwidth(R)),cl=dn(R*30.+own_)-.5,fi=dn(R*vec3(130.,80.,130.)+own_)-.5,edge_=trim.r*.1;
  // Brushed in tufts that lie one way, flat and yellow-grey where it is sat upon and touched.
  float tuft_=dn(vec3(at.x*150.+18.*dn(vec3(at*26.,own_)),at.y*46.,own_))-.5,mat_=clamp(.35+1.5*cl+.55*smoothstep(.018,.0,edge_)+.4*side_*cl,0.,1.);
  vec3 tone_=diffuseColor.rgb*(1.+.42*tuft_*(1.-.5*mat_));tone_*=mix(vec3(1.),vec3(.70,.645,.55),.62*mat_);
  tone_=mix(tone_,wornHair*1.2,.85*wornHairs(at,.34*smoothstep(.05,.0,edge_),px,own_+4.));
  diffuseColor.rgb=tone_;normal=wornLean(normal,-vViewPosition,.0011*tuft_+.0010*cl+.0004*fi);
 }`
export const wornMetal=`
 {
  vec3 R=soilPlace;float side_=step(0.,R.z),own_=side_*5.7,px=length(fwidth(R)),cl=dn(R*70.+own_)-.5,fi=dn(R*260.+own_)-.5,near_=1.-smoothstep(.0007,.0020,px);
  if(R.y>.2){
   // Fine scratches in two directions, broken light by light, and grease from hands.
   vec2 a_=mat2(.77,.64,-.64,.77)*R.xy+R.z*.4,b_=mat2(.26,-.97,.97,.26)*R.xy-R.z*.3;
   float s_=smoothstep(.030,.0,abs(dn(vec3(a_.x*1500.,a_.y*40.,own_))-.5))+smoothstep(.026,.0,abs(dn(vec3(b_.x*1300.,b_.y*46.,own_+3.))-.5))*step(-.1,cl);
   roughnessFactor+=(.16*s_*near_+.05*(1.-near_))+.13*smoothstep(-.12,.30,cl)+.05*fi;
   // The side that lies against him sees no cloth. There it is grey and brown.
   float back_=smoothstep(.85,.35,trim.b);roughnessFactor=mix(roughnessFactor,.52,back_);diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.47,.40),back_*.8);diffuseColor.rgb*=1.-.10*s_*near_;
   // What dries on the ring of the bit.
   float mouth_=smoothstep(.034,.012,length(vec3(R.x-1.306,R.y-1.500,abs(R.z)-.055)))*clamp(.5+1.8*cl+fi,0.,1.);
   roughnessFactor=mix(roughnessFactor,.62,.7*mouth_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.36,.30),.42*mouth_);metalnessFactor*=1.-.55*mouth_;roughnessFactor=clamp(roughnessFactor,.12,.85);
  }
 }`
export const wornBoot=`
 {
  vec3 R=soilPlace;float side_=step(0.,R.z)*5.7+step(0.,R.x)*3.1,px=length(fwidth(R)),cl=dn(R*46.+side_)-.5,fi=dn(R*190.+side_)-.5;
  // Struck by the other foot, scraped by rails.
  vec2 q=mat2(.94,.34,-.34,.94)*vec2(R.x+R.z,R.y);float s_=smoothstep(.030,.0,abs(dn(vec3(q.y*260.,q.x*16.,side_))-.5))*smoothstep(.52,.74,dn(vec3(q*24.,side_)))*(1.-smoothstep(.0010,.0034,px));
  float bare_=smoothstep(.0026,.0,trim.r*.1)*step(.0001,trim.r)*smoothstep(-.1,.3,cl+fi);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.6+vec3(.022,.020,.018),max(.75*s_,.6*bare_));roughnessFactor=clamp(roughnessFactor+.18*s_+.14*cl+.08*bare_,.2,.95);
  normal=wornLean(normal,-vViewPosition,-.00025*s_+.0006*cl);
 }`
// No keeper sits straight. They are pieces of 28 points without a pattern of their own
// (loop_ in tack.py). Each is turned a few degrees about the skin and slid along the strap.
export function askew(g:T.BufferGeometry){
 const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,c=g.attributes.color,v=new T.Vector3(),m=new T.Vector3(),a=new T.Vector3(),q=new T.Quaternion(),along=new T.Vector3()
 if(!p||!n||!u||!c)return g
 const keeper=(i:number)=>u.getX(i)===0&&u.getY(i)===0&&Math.abs(c.getX(i)-.04)<.012&&c.getY(i)<.01
 let k=0
 for(let i=0;i<p.count;){
  if(!keeper(i)){i++;continue}
  let e=i;while(e<p.count&&e<i+56&&keeper(e))e++
  if(e-i===56){
   m.set(0,0,0);a.set(0,0,0);for(let j=i;j<e;j++)m.add(v.fromBufferAttribute(p,j));m.multiplyScalar(1/56)
   for(let j=i;j<i+28;j++)a.add(v.fromBufferAttribute(n,j))
   const t=Math.sin(++k*12.9898+(m.z<0?0:4.1))*43758.5453,x=2*(t-Math.floor(t))-1
   // Out of the strap, and the way of the strap from the first corner of the band to the last.
   a.normalize();along.fromBufferAttribute(p,i+3).sub(v.fromBufferAttribute(p,i)).normalize();q.setFromAxisAngle(a,.05*Math.sign(x)+.13*x)
   for(let j=i;j<e;j++){v.fromBufferAttribute(p,j).sub(m).applyQuaternion(q).add(m).addScaledVector(along,.0022*Math.sin(7.7*t));p.setXYZ(j,v.x,v.y,v.z);v.fromBufferAttribute(n,j).applyQuaternion(q);n.setXYZ(j,v.x,v.y,v.z)}
  }
  i=e
 }
 return g
}
export const worked={leather:wornLeather,cloth:wornCloth,fleece:wornFleece,metal:wornMetal,boot:wornBoot} as Partial<Record<string,string>>
// The bit came with its ends in the middle of the rings, held by nothing. A loose ring runs
// through a hole in the end of the mouthpiece, and with the reins behind it the ring lies
// back: so the end comes out between the lips where the ring is in front.
export function threaded(g:T.BufferGeometry){
 const p=g.attributes.position,cx=1.3032,cy=1.5072
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=Math.abs(p.getZ(i));if(x<1.285||x>1.345||y<1.49||y>1.525||z>.0885||z>.0695&&Math.hypot(x-cx,y-cy)>.0225)continue
  const t=Math.min(1,Math.max(0,(z-.028)/.038)),s=t*t*(3-2*t);p.setXYZ(i,x+.0300*s,y-.0174*s,p.getZ(i))
 }
 p.needsUpdate=true;return g
}
