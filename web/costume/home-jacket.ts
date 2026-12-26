// The jackets for work at home. All are cut from the show coat, so they move like it: no lapels, no
// flaps, no skirts, a hem at the hip, and a collar that stands up and closes (stand() in front.py).
//   0  a softshell: matt stretch cloth, sides of a darker knit, a zip from hem to chin
//   1  a quilted vest over a knitted jersey
//   2  a knitted jumper with a short zip
import * as T from 'three'
import {layer} from '../cloth'
import type {Build} from '../rider'
import {crook,pale,stuff} from './fabrics'

export type Cut=0|1|2
// Here the coat ends below the yoke: 16.5 mm from its edge. front.py writes the way to the edge.
const UNDER=(.2*(1-.0165/.035)).toFixed(4)
export function homeJacket(cut:Cut,part:'wool'|'stand',tone:T.Color,side:T.Color,fit:Build,front:[number,number]){
 const s=new T.Vector3(...fit.shoulderR),c=Math.cos(-fit.fold),n=Math.sin(-fit.fold),up=part==='stand'
 const look=[{rough:.74,shine:.6,sheen:.10,fibres:.25,sheenRough:.5,sheenTone:pale(tone,.25)},{rough:.62,shine:.8,sheen:.12,fibres:.25,sheenRough:.5,sheenTone:pale(tone,.3)},{rough:.88,shine:.5,sheen:.22,fibres:.5,sheenRough:.6,sheenTone:pale(tone,.35)}][cut]
 return stuff({...look,key:`${cut}${part}`},{tone0:{value:tone},tone1:{value:side},joint:{value:new T.Vector2(s.x*n+s.y*c,s.z)},opening:{value:new T.Vector2(...front)},elbow:{value:fit.upper}},`
  uniform vec3 tone0,tone1;uniform float elbow;uniform vec2 joint,opening;vec3 tl;float relief_,rub_,metal_,satin_,knit_;vec2 slope_;
 `,`
  slope_=vec2(0.);float edge=trim.r*.1;vec3 q=body;float az=abs(q.z),arm=(trim.g-.2)*.8;rub_=0.;metal_=0.;satin_=0.;
  vec2 sl=vec2(az-joint.y+.004,q.y-joint.x);float set_=${up?'-1.':'sl.x+.30*sl.y'};bool trunk=set_<0.&&arm<.12;
  // It ends at the hip, lower behind than in front.
  float low=q.y-mix(.078,.046,smoothstep(.09,-.09,q.x));
  ${up?'':`if(trim.a>${UNDER}||trunk&&low<0.)discard;`}
  float seam=1.,puff=0.,dip=0.;knit_=${cut===2?'1.':'0.'};
  float turned=clamp((at.x-3.)*22.5,-3.14159,3.14159);
  float rib_=${up?'0.':'trunk?smoothstep(.0262,.0258,low):smoothstep(.0242,.0238,edge)*step(.33,arm)'};
  ${up?'':cut===0?`// The sides, the under arms and a yoke are knitted. The knit ends at the seam of the sleeve.
  float waist=exp(-pow((q.y-.13)/.10,2.)),panel=q.x>.0?az-(.088-.020*waist+.10*max(0.,q.y-.30)):az-(.066+.050*smoothstep(.20,.44,q.y)-.012*waist),yoke=.395+.10*az-q.y;
  seam=min(abs(panel),length(vec2(yoke,max(0.,panel))));knit_=smoothstep(-.0006,.0006,panel)*smoothstep(-.0006,.0006,yoke)*smoothstep(.0006,-.0006,set_);`:''}
  ${up?'':'seam=min(set_>0.?1.:seam,length(vec2(set_,max(0.,max(-.10-sl.y,sl.y-.075)))));'}
  ${cut===1?`// Down in chambers one above the other. The thread draws the cloth in, and small creases run out from it.
  float down_=smoothstep(.0008,-.0008,set_)*(1.-rib_),collar_=${up?'smoothstep(.45,.55,trim.a)':'0.'},c_=mix((q.y+.012*az)/.0415,at.y/.0235+.15,step(.5,collar_)),d_=abs(fract(c_)-.5)*2.;
  float round_=mix(atan(q.z,q.x+.02)*11.,at.x*46.,step(.5,collar_)),un_=nn(vec3(round_*3.1,floor(c_+.5)*3.7,1.))-.5,fine_=nn(vec3(round_*9.,floor(c_+.5)*5.1+d_,4.))-.5,near_=min(1.,fwidth(round_));
  // On top of the shoulder they would run together, and far away they are finer than a pixel.
  float calm_=max(collar_,smoothstep(.045,.135,length(q.xz+vec2(.02,0.))));un_*=calm_*exp(-near_*near_*6.);fine_*=calm_*exp(-near_*near_*50.);
  puff=down_*(.0050*(1.-pow(d_,2.6))+(.0021*un_+.0013*fine_)*smoothstep(.05,.8,d_)*(1.-smoothstep(.93,1.,d_)));dip=down_*max(smoothstep(.72,1.,d_),4.*collar_*(1.-collar_));satin_=down_;knit_=1.-down_;`:`knit_=max(knit_,rib_);`}
  tl=mix(woven(${layer('linen')},at*${cut===1?'31.':'17.'}).rgb,woven(${layer('knit')},at*${cut===2?'17.':'26.'}).rgb,knit_);
  // On a seam its distance turns round within one dot of the picture and says nothing about how large that is on the cloth.
  float dot_=.7*max(length(dFdx(q)),length(dFdy(q)))+1e-5,w_=max(fwidth(seam),dot_),line_=smoothstep(.0011+w_,.0002,seam)*min(1.,.0016/w_);
  // Two rows of stitches beside each seam, and one along the edge of the yoke.
  float px=w_,stitch=smoothstep(.0005+px,.0,abs(seam-.0032))*min(1.,.0008/px)*(1.-knit_);
  ${up?'float pe=max(fwidth(edge),1e-5);stitch=smoothstep(.0005+pe,.0,abs(edge-.0045))*min(1.,.0008/pe);':''}
  float broad=nn(q*vec3(26.,17.,26.))-.5,sunk=exp(-seam*seam/.000040);
  vec2 fold=trunk?creased(q,${cut===1?'.45':'1.'}):vec2(0.);
  ${up?'fold=vec2(0.);':`if(!trunk){
   ${crook}
   // Knitted and soft: it folds rounder than worsted, and in low sun a steep fold had an edge like foil.
   slope_*=.58;
  }else{
   float front_=smoothstep(.0,.04,q.x),un=nn(q*vec3(17.,23.,17.)),at_=exp(-sq_((q.y-.100+.10*az)/.036))*smoothstep(.012,.07,az)*front_*(1.-stood_.x),f=folds((q.y+.30*az)/.029+1.1*un);
   fold+=vec2(.0052*f*at_,.62*(1.-f)*at_)*${cut===1?'.4':'1.'};
  }
  float own_=smoothstep(.0,.030,abs(set_));fold*=own_;slope_*=own_;`}
  // The zip: a tape on both sides, teeth between them, and the slider under the chin.
  float pz=max(fwidth(q.z),1e-5),zip=trunk&&q.x>.02${cut===2?'&&q.y>opening.y-.095':''}?q.z+.0130:9.,tape=smoothstep(.0072+pz,.0068,abs(zip)),teeth=smoothstep(.0026+pz,.0022,abs(zip));
  float tooth=mix(.5,smoothstep(.30,.42,abs(fract(${up?'at.y':'q.y'}/.0030+.5*step(0.,zip))-.5)),exp(-fwidth(q.y)*700.)),slide=${up?'smoothstep(.0052,.0046,abs(zip))*step(.006,edge)*step(edge,.0215)*step(.05,at.y)':'0.'};
  ${up?'tape*=step(.0040,edge);teeth*=step(.0040,edge);':''}
  metal_=max(teeth*.75,slide);puff*=1.-tape;
  vec3 ground=${cut===0?'mix(tone0,tone1,knit_)':cut===1?'mix(tone0,tone1,down_)':'tone0*(1.+.55*(nn(vec3(at*vec2(900.,420.),2.))-.5)*exp(-length(fwidth(at))*500.))'};
  diffuseColor.rgb=ground*(1.+.50*(tl.b-.5)+.10*broad)*(1.-.24*line_)*(1.+.22*stitch)*(1.-.42*fold.y)*(1.-.24*sunk)*(1.-.42*dip);
  float ribs=.5+.5*sin(trunk?atan(q.z,q.x+.02)*95.:turned*24.);diffuseColor.rgb*=1.-.30*rib_*ribs*exp(-fwidth(q.y)*350.);
  ${up?'':cut===1?'diffuseColor.rgb*=1.-.45*smoothstep(.010,.0,set_)*step(0.,set_);':''}
  diffuseColor.rgb=mix(diffuseColor.rgb,tone1*.55,tape);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.11,.115)*(.25+.75*tooth),teeth);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.16,.165),slide);
  if(!gl_FrontFacing)diffuseColor.rgb*=.45;
  relief_=(.0002*stitch-.0008*line_)*sharp_(w_)+fold.x-.0011*sunk+puff${up?'':'+.8*built(q)*smoothstep(.0,-.05,set_)'}+.0006*rib_*ribs+.0010*tape+.0008*teeth*tooth+.0016*slide${cut===1&&!up?'-.0022*smoothstep(-.0015,.0015,set_)*smoothstep(.02,.0,set_)':''};
 `,'roughnessFactor=mix(roughnessFactor+.10*(tl.b-.5)-.10*rub_-.03*satin_+.12*knit_,.34,metal_);',`
  normal=relief(normal,-vViewPosition,relief_,slope_);
  normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*mix(.30,${cut===2?'.75':'.45'},knit_)*(1.-.7*satin_)*(1.-metal_)*exp(-length(fwidth(at))*560.));
 `,'metalnessFactor=.8*metal_;')
}
