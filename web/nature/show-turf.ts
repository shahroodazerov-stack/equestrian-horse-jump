// Show grass: a short, dense sward that the mower has laid in stripes. The
// ground (ground-scan.ts) and the blades that stand on it (lawn.ts) ask the
// same functions for its colour, so nothing shows where the blades end.
import * as T from 'three'
import {treadShader} from './treads'

// green  the healthy sward, as the share of light it gives back (linear)
// pale   the same where it drains and the sun has bleached the tips
// dry    how much of the ring is pale: 0 none, 1 half of it
// nap    how strongly the stripes stand out
//        (little: in films of real rings one hardly sees them from the saddle, and only just from the stand)
// gang   the fine lines that the separate reels of a wide mower leave
// lumps  0 a bowling green, 1 an old pasture
// cross  a second set of stripes from the day before, across the first
// worn   how far take-off and landing are cut up
export type Turf={green:[number,number,number],pale:[number,number,number],dry:number,nap:number,gang:number,lumps:number,cross:number,worn:number,
 // Half the width and half the length of the ring, in metres. ring-soil.ts knows it.
 half?:readonly [number,number],
 // How far its middle lies towards the gate, and whether it has another shape than a rectangle:
 // there the mower goes straight on to the edge.
 mid?:number,open?:boolean,
 // A lawn with round ends, mown round and round along its edge: its half width and where the middle line of it ends, far and near.
 round?:readonly [number,number,number],
 // Where forty horses have gone before this one, see treads.ts.
 tread?:T.Texture,
 // The ground under the roots where it is no brown garden soil: how much more red, green and blue it gives back.
 earth?:readonly [number,number,number],
 // How much of the light and dark between the bunches is left some metres away: 1 all of it. Lawns that are watered at night and lit from four masts
 // lie there like cloth in photographs.
 calm?:number,
 // How much of its tufts a low sun finds all the same when one looks down on it from the stand: a lawn that is cloth from the saddle is all light and
 // shade from up there (photograph 0417 of Aachen).
 hills?:number}
const row=(green:[number,number,number],pale:[number,number,number],dry:number,nap:number,gang:number,lumps:number,cross:number,worn:number):Turf=>({green,pale,dry,nap,gang,lumps,cross,worn})
const plots:Record<string,Turf>={
 //              green              pale              dry  nap  gang lump cross worn
 athens:    row([.107,.157,.028],[.159,.179,.044],.20,.06,.12,.32,.03,.42),
 // The banks beside that lawn, where nobody waters: straw with some green low down.
 markopoulo:row([.150,.150,.052],[.300,.246,.126],.62,.05,.10,.42,.03,.60),
 // Cut every morning and rolled: under its low sun the tufts are a fine grain in the photographs (0417, 0285), no waves.
 aachen:    {...row([.091,.158,.040],[.137,.188,.058],.05,.15,.30,.08,.10,.26),calm:.25,hills:.74},
 calgary:   row([.078,.150,.050],[.116,.176,.064],.05,.15,.34,.14,.08,.50),
 dublin:    row([.074,.139,.051],[.108,.162,.063],.05,.09,.16,.19,.05,.55),
 // Late May after a warm fortnight: yellow green, no two square metres alike, pale where it drains, with thin places round every fence.
 // Its far half stands a good deal lighter than what is at the photographer's feet: at that angle one sees nothing but the tips.
 rome:      {...row([.139,.243,.093],[.210,.279,.125],.26,.20,.16,.44,.10,.52),round:[33,-71,27.98],calm:.5},
 hickstead: row([.094,.178,.049],[.186,.226,.092],.20,.11,.42,.22,.07,.26),
 // Old turf of a racecourse on chalk. What is worn goes to straw and white dust, not to mud (light/lawn.ts dyes it dry).
 // It is ridden on in the middle of July: in the median of 117 photographs red stands level with green (0.98),
 // straw with green in the hollows.
 chantilly: {...row([.152,.203,.087],[.292,.280,.165],.44,.10,.20,.36,.06,.46),earth:[1.05,1.85,1.35]},
 // Fresh after the rain of May, never without water in the week of the show: with the sun behind it the blades let its light through.
 labaule:   {...row([.123,.236,.070],[.180,.284,.100],.05,.08,.12,.24,.03,.28),earth:[1,1.35,1]},
 hamburg:   {...row([.115,.194,.068],[.159,.211,.074],.16,.16,.22,.27,.12,1.15),earth:[1.45,1.42,1.55]},
 stgallen:  row([.098,.192,.055],[.184,.207,.074],.22,.14,.18,.20,.10,.48),
 rotterdam: row([.081,.148,.065],[.123,.170,.077],.10,.17,.30,.24,.10,.55),
 // Under a hand of grass the whole spit is blown sand: what a hoof turns up there is grey and light.
 falsterbo: {...row([.166,.240,.061],[.240,.264,.096],.33,.20,.12,.22,.06,.95),calm:.62,earth:[2.1,2.2,2.35]},
 cascais:   {...row([.114,.171,.058],[.146,.189,.079],.14,.15,.20,.14,.12,.14),calm:.27},
 vejer:     {...row([.091,.143,.024],[.152,.170,.042],.13,.20,.18,.22,.08,.36),calm:.6},
 // Watered every night and cut every morning: a light, yellow green, and the only ring where one counts the stripes from the saddle.
 mexico:    row([.098,.168,.036],[.146,.188,.050],.17,.33,.22,.24,.05,.48),
 // Kikuyu of western Sydney in September, mown by a tractor: olive, dry at the tips. It lies round the sand, not under it.
 sydney:    row([.102,.140,.030],[.166,.172,.048],.34,.05,.10,.40,.04,.20),
 barcelona: row([.099,.154,.061],[.161,.178,.088],.28,.18,.34,.18,.12,.55),
}
// Seen in daylight the greens were a shade too emerald: photographs of show rings are more olive.
// Mown turf gives back a tenth of the light and is yellower than one thinks. A third darker it
// was the cloth of a billiard table.
for(const p of Object.values(plots))for(const c of [p.green,p.pale]){c[0]*=1.06;c[1]*=.95;c[2]*=.74}
export const turfAt=(place?:string):Turf=>plots[place??'']??plots.aachen
// Two numbers that everybody who draws the sward needs, besides the mower.
export const turfUniforms=(t:Turf,mower:T.Vector4,sun:T.Vector3)=>({
 ...swardUniforms,turfTread:{value:t.tread??null}, mower:{value:mower},turfHalf:{value:t.round?new T.Vector4(...t.round,2):new T.Vector4(...(t.half??[0,0]),t.mid??0,t.open?0:1)},turfGreen:{value:new T.Vector3(...t.green)},turfPale:{value:new T.Vector3(...t.pale)},
 turfWay:{value:new T.Vector4(t.nap,t.gang,t.lumps,t.dry)},turfEarth:{value:new T.Vector3(...(t.earth??[1,1,1]))},turfCalm:{value:t.calm??1},turfHills:{value:t.hills??0},turfSun:{value:new T.Vector3(sun.x,sun.z,t.cross).multiply(new T.Vector3(1/sun.length(),1/sun.length(),1))}
})
// The lawn itself is a photograph of nothing: tools/assets/sward grows a piece of it leaf by leaf and writes down what
// lies on top. `leafAt` lays that piece out over the ring, near by with the depth between the leaves, and farther off at
// the fineness of a pixel, so that a lawn is a lawn at every distance and nothing in it has a grid.
// Needs `groundNoise` and `turn`. at is x and z of the world, q the same with z turned round.
export const swardTiles=['sward','sward-lean','sward-wide'] as const
const pieces=[new T.Texture(),new T.Texture(),new T.Texture()]
export const swardUniforms={swardMap:{value:pieces[0]},swardLean:{value:pieces[1]},swardWide:{value:pieces[2]}}
export const swardFrom=(of:(name:typeof swardTiles[number])=>T.Texture|undefined)=>{const u=Object.values(swardUniforms);swardTiles.forEach((n,i)=>{const t=of(n);if(t)u[i].value=t})}
// What the ground does with it: one leaf beside the other. `low` leaves out the depth.
export const leafShader=(low:boolean)=>`
 // tone and openness around 1, hue around 0, xy which way the leaf on top leans, high how near the tips.
 float across_=.004;float leafTone=1.,leafOpen=1.,leafHue=0.,leafHigh=.55,leafDead=0.;vec2 leafLean=vec2(0.);
 ${low?'':`// From the saddle nobody looks down on a lawn: ten metres on one sees leaves from the side, one bunch before the other, light at the
 // tip and dark at the foot. The line of sight passes through upright sheets of them, two centimetres behind each other, that stand
 // still in the world. Farther off a pixel is wider than a leaf, and the bunches grow with it. One on average.
 float stroke(vec2 q,vec2 way,float k_){
  bool ax=abs(way.x)>abs(way.y);vec2 a=ax?q:q.yx,w=ax?way:way.yx;float wide=exp2(k_),gap=.024*wide,high=.038*exp2(.2*k_),leaf=.0088*wide;
  // The sheets are no rows of beans: each wanders to and fro by more than its distance from the next.
  float dir=sign(w.x),run=max(abs(w.x),.3);a.x+=wide*.11*clamp(1.9-.4*run,.08,1.)*(textureLod(swardWide,vec2(a.y*1.9,a.x*.21)/wide,1.).r-.5);
  float k=floor(a.x*dir/gap)+1.,to=k*gap-a.x*dir,sum=0.,left=1.,soft_=clamp(across_/leaf,.12,.9);
  for(int n=0;n<7;n++){
   float d=to+float(n)*gap,v=1.-d/(run*high);if(v<0.)break;
   float id=(k+float(n))*dir+(ax?0.:371.),u=(a.y+w.y/run*d)/leaf+fract(sin(id*12.9898)*43758.5453)*41.,i=floor(u);
   vec3 h=fract(sin(vec3(i*127.1+id*311.7,i*269.5+id*183.3,i*419.2+id*371.9))*43758.5453);
   float tall_=.42+.58*h.x,f=abs(u-i-.5+(h.y-.5)*.8*v),in_=smoothstep(soft_,-soft_,(f-.66*(1.-v/tall_))*2.)*step(v,tall_);
   // Its own tone, and that of the tuft it stands in.
   vec2 c_=vec2(a.x+d*dir,a.y+w.y/run*d);float own_=(.56+.88*h.z)*(.74+.52*clamp((textureLod(swardWide,c_*2.3/wide+.17,2.).r-.5)*2.2+.5,0.,1.));
   sum+=left*in_*(.56+.66*v)*own_;left*=1.-in_;if(left<.06)break;
  }
  return (sum+left*.38)*1.30;
 }
 float strokes(vec2 q,vec3 eye,float shares){
  float w=shares*smoothstep(.62,.38,eye.z);if(w<.01)return 1.;
  vec2 way=-eye.xy/max(eye.z,.03);float l=log2(max(max(across_/.0042,length(way)/3.6),1.)),k=floor(l),f=smoothstep(.25,.75,l-k),far=1.-.55*smoothstep(1.,3.6,l);if(l>4.4)return 1.;
  float s=stroke(q,way,k);if(f>.01)s=mix(s,stroke(q+7.3,way,k+1.),f);
  // The camera's curve doubles what is dark in a lawn, so three quarters of the shade between the bunches are enough.
  return mix(1.,1.+(s-1.)*.74,w*far*smoothstep(4.4,3.4,l));
 }`}
 void leafAt(vec2 q,vec3 eye,float px,float tall){
  float mound_=.5;
  ${low?'':`// A mown lawn is no floor: it stands in tufts as large as a fist, and at a shallow angle one sees their tops and, between
  // them, the shade. The line of sight goes on until it meets one. What is finer than a pixel is left out.
  float tufts_=1.-smoothstep(.018,.052,px);
  if(tufts_>0.&&tall>.2){
   vec2 run=-eye.xy/max(eye.z,.09)*.028*tall*tufts_;float lod_=clamp(log2(max(px*.55*512.*.83,1.)),0.,4.),step_=.1,t=step_*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),was=0.;
   for(int i=0;i<10;i++){vec2 p=q+run*t;p=turn(p,vec2(.914,.406))*.83+.41;mound_=clamp((textureLod(swardWide,p,lod_).r-textureLod(swardWide,p,4.6).r)*4.4+.5,0.,1.);if(mound_>=1.-t)break;was=1.-t-mound_;t+=step_;}
   float over=max(0.,mound_-(1.-t));t=clamp(t-step_*over/max(over+was,1e-3),0.,1.);q+=run*t;mound_=mix(.5,1.-t,tufts_);
  }`}
  // Two ways of laying the piece, side by side with a ragged seam that no one finds.
  bool other=texture2D(swardWide,q*.071+.31,1.5).r+.5*(texture2D(swardWide,q*.23).r-.5)>.5;
  vec2 dx_=dFdx(q),dy_=dFdy(q);if(other){dx_=turn(dx_,vec2(.777,.629))*.928;dy_=turn(dy_,vec2(.777,.629))*.928;}dx_*=.625;dy_*=.625;
  vec2 uv=other?turn(q,vec2(.777,.629))*.58+.37:q*.625;
  ${low?'':`// The eye goes in between the leaves until it meets one. Far away a pixel holds too many of them for that.
  float near_=1.-smoothstep(.006,.018,px);
  if(near_>0.&&tall>.2){
   vec2 run=-eye.xy/max(eye.z,.15)*.024*tall*near_;if(other)run=turn(run,vec2(.777,.629))*.928;run*=.625;
   // Along the line of sight a pixel is long only on flat ground. Leaves stand up.
   vec2 gx=dx_*.8,gy=dy_*min(1.,.8*length(dx_)/max(length(dy_),1e-6)*2.);
   float step_=1./14.,t=step_*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),was=1.,h=1.;vec2 p=uv;
   for(int i=0;i<14;i++){p=uv+run*t;h=textureGrad(swardMap,p,gx,gy).b*1.25;if(h>=1.-t)break;was=h-(1.-t);t+=step_;}
   float over=max(0.,h-(1.-t));t-=step_*over/max(over-min(was,0.),1e-3);uv=uv+run*clamp(t,0.,1.);dx_=gx;dy_=mix(dy_,gy,near_);
  }`}
  vec4 a=textureGrad(swardMap,uv,dx_,dy_),b=textureGrad(swardLean,uv,dx_,dy_);
  leafTone=a.r/.596;leafHue=a.g-.346;leafHigh=a.b;leafOpen=b.b/.668;leafLean=b.rg*2.-1.;leafDead=smoothstep(.62,.80,a.g);
  if(other)leafLean=back(leafLean,vec2(.777,.629));
  // Tufts, and between them the hollows: soft clouds as large as a hand and as a coat, never the shape of a leaf.
  vec3 t1=texture2D(swardWide,turn(q,vec2(.342,.9397))*.43+.73).rgb,t2=texture2D(swardWide,turn(q,vec2(.914,.406))*.151+.19,1.).rgb;float tuft_=(t1.r-.5)*.50+(t2.r-.5)*.50;
  leafTone*=(1.+(tuft_>0.?tuft_:tuft_*.6)*(.15+.72*turfWay.z)*(1.-.5*smoothstep(.030,.120,px)))*(1.+.24*(mound_-.5));leafHue+=(t2.g-.5)*.16;leafLean+=(vec2(t1.b,t2.b)-.5)*.5;
 }
 // What is light in a lawn is the sky on the face of a leaf, pale and a little blue. What is dark is light that has come through other
 // leaves, and that is all green: in photographs of rings the blue of the lightest tenth is a third higher against the green than in the darkest.
 vec3 leafTint(float g){float t=clamp(g-1.,-.55,.8);return vec3(1.+.05*t,1.,1.+.62*t);}
`
export const turfShader=`
 uniform float turfCalm,turfHills;uniform vec4 mower,turfWay;uniform vec3 turfGreen,turfPale,turfSun,turfEarth;uniform vec4 turfHalf;
 uniform sampler2D swardMap,swardLean,swardWide;
 // Clouds of every size, 51 m wide before they repeat. A blade asks at its root, the ground by its pixel.
 #ifdef STANDS_
  #define wideAt(p) textureLod(swardWide,p,0.)
 #else
  #define wideAt(p) texture2D(swardWide,p)
 #endif
 float softAt(vec2 p){return clamp((textureLod(swardWide,p*.0173,1.).r-.5)*2.5+.5,0.,1.);}
 vec2 layDir=vec2(1.,0.);float layTurn=0.;
 ${treadShader}
 float laneOf(float k){return fract(sin(k*91.7+2.)*437.5);}
 // Which way the roller laid the leaves: -1 to 1 along mower.xy. fine is 1 near by
 // and 0 where the lines of the reels are thinner than a pixel.
 float layAt(vec2 at,float fine){
  vec2 run=mower.xy;float calm=1.,along=dot(at,run),across=dot(at,vec2(-run.y,run.x)),wide=3.14159265/mower.z;
  if(turfHalf.w>1.5){vec2 off_=at-vec2(0.,clamp(at.y,turfHalf.y,turfHalf.z));float far_=max(length(off_),.01);run=vec2(-off_.y,off_.x)/far_;across=turfHalf.x-far_;along=atan(off_.x,off_.y)*20.+at.y;calm=smoothstep(.2,1.8,far_);}
  layDir=run;layTurn=0.;
  // Nobody drives a straight line on grass. Every seam between two passes wanders by itself, so
  // that one lane is broad here and narrow there, and where two passes overlap a strip is cut twice.
  float u0=(across*mower.z+mower.w)/3.14159265,seam=floor(u0+.5),own=laneOf(seam+7.);
  float off=(softAt(vec2(along*.047+seam*17.3,seam*3.7))-.5)*wide*.30+(softAt(vec2(along*.33,seam*9.1+40.))-.5)*.20+(softAt(vec2(along*2.7,seam*5.3))-.5)*.07*fine;
  float s=(u0-seam)*wide-off,lane=seam-step(s,0.),lay=(1.-2.*mod(lane,2.))*smoothstep(0.,1.,abs(s)/mix(.55,.34,fine));
  // One driver sits heavier than the other, and the roller bites less where the ground is hard.
  lay*=(.40+.80*laneOf(lane))*(.62+.76*softAt(vec2(along*.030+lane*5.1,lane*2.3)));
  lay-=.55*sign(s)*(1.-2.*mod(lane,2.))*smoothstep(.34*own+.04,.0,abs(s-.10))*step(.35,own)*fine;
  float u=u0*3.14159265-off*mower.z;lay+=turfWay.y*(.34*sin(u*7.)+.22*sin(u*3.+lane*1.7))*fine*(.4+softAt(vec2(along*.08,lane*3.)));
  float v=(along+.9*softAt(vec2(across*.05,7.)))*mower.z*1.13;
  lay+=turfSun.z*clamp(sin(v)*6.,-1.,1.)*smoothstep(.25,.65,softAt(at*.021+60.));
  // At the rail the mower turns. Two rounds along the boards close the pattern, and where it swung
  // about the wheels have scuffed the turf.
  if(turfHalf.x*turfHalf.w>0.&&turfHalf.w<1.5){vec2 rail=turfHalf.xy-abs(at-vec2(0.,turfHalf.z));float side=step(rail.y,rail.x),e=min(rail.x,rail.y),run_=mix(at.y,at.x,side),edge=wide*1.62+(softAt(vec2(run_*.09,side*31.+4.))-.5)*1.5+(softAt(vec2(run_*.7,side*13.))-.5)*.35,head=smoothstep(.12,-.12,e-edge);
   layTurn=smoothstep(3.4,.6,abs(e-edge-.7))*smoothstep(.46,.72,softAt(vec2(run_*.31+3.,e*.35+side*9.)));
   if(head>.01){float round_=e<wide*.80+(softAt(vec2(run_*.06,side*7.+80.))-.5)*.7?1.:-1.;lay=mix(lay,round_*(.45+.5*softAt(vec2(run_*.04,round_*9.))),head);if(head>.5)layDir=mix(vec2(0.,1.),vec2(1.,0.),side);}}
  // The mower came at six. Since then forty horses have laid the leaves their own way.
  lay*=calm;vec4 tread=treadAt(at);if(tread.x>.01){vec2 laid=layDir*lay*(1.-.85*tread.x)+(tread.yz*2.-1.)*tread.x*1.25;lay=length(laid);layDir=laid/max(lay,1e-3);}
  return lay;
 }
 // The narrow rings of a lawn that is mown round and round: a pale and a dark one for each turn of the mower,
 // to be seen from every side. They go where they would be finer than a pixel.
 float ringsAt(vec2 at){
  vec2 off_=at-vec2(0.,clamp(at.y,turfHalf.y,turfHalf.z)),to_=at-cameraPosition.xz;float far_=max(length(off_),.01),d=max(length(to_),.5),cut=abs(dot(to_/d,off_/far_)),foot=mix(d*.0011,d*d*.0011/max(cameraPosition.y,1.2),cut);
  float along=atan(off_.x,off_.y)*20.+at.y,across=turfHalf.x-far_+(softAt(vec2(along*.09,3.))-.5)*.5+(softAt(vec2(along*.6,far_*.4))-.5)*.16,turn_=floor(across/1.25),s=abs(fract(across/1.25)-.5)*2.;
  float w=.16+foot*.6,ring=smoothstep(.5-w,.5+w,s+.24*(laneOf(turn_)-.5))*2.-1.;
  return ring*(.55+.75*laneOf(turn_+31.))*(.45+1.1*softAt(vec2(along*.05+turn_*3.7,turn_*1.9)))*smoothstep(1.15,.35,foot)*smoothstep(.3,2.4,far_);
 }
 // Leaves that lean away show their pale, glossy backs. Leaves that lean towards
 // the eye open the shade between them. So the stripes swap when one turns round.
 vec3 napTint(vec2 at,vec3 eye,float fine){
  float side=layAt(at,fine)*(.86*dot(eye.xy,layDir)+.19*dot(turfSun.xy,layDir))*turfWay.x;
  // A leaf lets a third of the light through. Against the sun one sees that, and the sward glows
  // yellow-green; with the sun in one's back it is flat and greyer.
  // The thick mat in Rome (warm-season grass, mown very short) hardly lets any through: seen against the sun it stays a plain green.
  float against=clamp(-1.25*dot(eye.xy,turfSun.xy),-1.,1.);
  if(turfHalf.w>1.5)side-=.105*ringsAt(at);
  return (vec3(1.)-side*vec3(1.12,.94,.98))*mix(vec3(1.),vec3(1.10,.96,.72),.55*layTurn)*mix(vec3(1.),against>0.?(turfHalf.w>1.5?vec3(.98,1.10,.96):vec3(1.34,1.22,.78)):vec3(.95,.96,1.05),abs(against));
 }
 // The colour of the sward. ring is the map of the ring over its paint: how light
 // it is there, shadows and all, and how far horses have turned it from green.
 vec3 swardAt(vec2 q,vec3 ring){
  vec3 w1=wideAt(q*.02453).rgb,w2=wideAt(vec2(q.x*.8+q.y*.6,q.y*.8-q.x*.6)*.0713+.37).rgb;
  float broad=(w1.r-.5)*.66+(w2.r-.5)*.34,thirst=clamp(w1.g*.80+w2.g*.28,0.,1.),tired=smoothstep(1.08,1.75,ring.r/max(ring.g,.01));
  // It does not wear like paint: tufts hold out in the middle of it, and single ones have gone where the rest still stands.
  tired*=smoothstep(.30,.62,.5*tired+.42*(wideAt(q*.83+.41).r-.5)*2.2+.40*(wideAt(q*.31+.17).r-.5)*2.2+.22);
  vec3 c=mix(turfGreen,turfPale,clamp(turfWay.w*(.55*thirst+1.1*broad)+.8*broad*(.4+turfWay.z)+.16,0.,1.));
  // Patches in a lawn are pale more often than dark: dry leaf and seed heads, seldom a hollow.
  c*=1.+(.30+.44*turfWay.z)*(broad>0.?broad:broad*.5);
  // Where it is thin the straw of last year shows, in small places everywhere and in larger ones where the ground is dry.
  c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(1.62,1.14,.52),clamp(thirst*(.10+.9*turfWay.w),0.,.62));
  // Clover and coarser grasses stand in it as darker, bluer patches.
  c=mix(c,c*vec3(.80,.93,.97),clamp(w1.b*(.30+1.0*turfWay.z)+w2.b*.55*turfWay.z,0.,.7));
  // Trodden grass goes flat and yellow before it goes.
  c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(1.24,1.10,.74),tired*.55);
  {vec4 tread=treadAt(vec2(q.x,-q.y));c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(1.18,1.05,.66),clamp(tread.x*.12+tread.w*.30,0.,.5));}
  return c*dot(ring,vec3(.12,.80,.08));
 }
`
