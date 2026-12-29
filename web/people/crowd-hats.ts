// The hats by which one knows where a show is: white felt in Calgary, ball caps in New York, straw in
// Jerez and on the lawn of Chantilly, blue and yellow at Falsterbo. A figure or a card comes bare-headed
// from its sheet, and the hat is put on here. Every hat of a show is made of the same rings, so all of
// them are one draw far away and one more on those who are figures.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {cardRise,frontRow} from './crowd-acting'
import {ringLight} from './crowd-light'
import {neckAt} from './crowd-necks'
import {pairFrom,type Guest} from './crowd-parties'
import {crownOf} from './crowd-scans'
import {fidgetGL} from './crowd-restless'
import {myLike,restCode,restGL,seatFirst} from './crowd-rest'
import {coolness,indoors,placeOf,type Hat,type HatKind} from './crowd-wardrobe'

const {sin,cos,max,min,abs,floor,hypot,PI,exp}=Math
const clip=(x:number)=>x<=0?0:x>=1?1:x,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)},part=(x:number)=>x-floor(x)

// ---------------------------------------------------------------- the shape
// A point of a hat in metres from the joint of the head: forward, up, to the side. `t` runs from the
// middle of the crown (0) over its edge to the band (`line`) and on to the rim (1), `q` round the head.
export const line=.65
const long=.113,broad=.096,mid=-.008,band=.080
type P3=[number,number,number]
// How far a peak reaches at an angle: only in front.
const peaked=(c:number)=>ease((c-.40)/.36)
export function at(kind:HatKind,t:number,q:number):P3{
 const c=cos(q),s=sin(q),u=min(1,t/line),v=max(0,(t-line)/(1-line)),round_=(r:number,y:number,x=0,z=0):P3=>[mid+long*r*c+x,band+y,broad*r*s+z]
 if(kind==='cap'||kind==='visor'){
  // Behind the ears it lies lower than on the brow.
  const k=peaked(c),low=-.026*max(0,-c)**1.4,cap=kind==='cap',out=(cap?.076:.092)*k*v,drop=low-.004*v-(cap?.016:.016)*k*v*v-(cap?.052:.030)*s*s*k*v
  if(v>0)return round_(1+.02*v,drop,out,0)
  if(kind==='visor')return round_(.97+.03*u,.036*(1-u)+low*u)
  // Six panels sewn together: the two in front have a lining and stand up steeply before they turn over, those behind lie on the head.
  // Between two seams the cloth swells, and where all six meet sits the button.
  const e=u*PI/2,f=ease((c+.25)/1.0),swell=1.016-.026*(1-min(1,abs(sin(3*q))*1.7))*sin(PI*min(1,u*1.05)),knob=t<.034?.0045:0
  return round_(sin(e)**(.86-.30*f)*swell*(1+.02*f*sin(PI*u)),(.090+.005*f)*cos(e)**(.72-.18*f)+low*u**3+knob)
 }
 if(kind==='bucket'){
  if(v>0)return round_(1+.02*v,-.040*v,.050*v*c,.046*v*s)
  return u<.5?round_(.80*u/.5,.098-.004*(u/.5)**2):round_(.80+.20*(u-.5)/.5,.094*(1-(u-.5)/.5)**.9)
 }
 if(kind==='stetson'){
  // Three dents: one along the middle and two where a hand takes hold of it. The brim is rolled at the sides.
  if(v>0)return round_(1,.062*v*v*s*s-.020*v*v*max(0,c)-.008*v*v*max(0,-c),.092*v*c,.080*v*s*(1-.16*v*s*s))
  // Felt turns over in a curve as wide as a thumb. The long dent is deepest in the middle and has run out before the edge, in front it is
  // narrower, and there the two others leave a ridge between them, like the bow of a boat.
  const e=u*PI/2,h=cos(e)**.46,r=sin(e)**.80,x=long*r*c,z=broad*r*s*(1-.10*max(0,c)*h),top=ease((1-r)/.34),wide=.021+.007*ease(.5-x/.12),nip=exp(-(((x-.050)/.030)**2))*exp(-(((h-.80)/.26)**2))*ease(abs(z)/.05)
  return [mid+x*(1-.05*h),band+.126*h+.012*c*r*h-.034*top*exp(-((z/wide)**2))-.006*nip,z*(1-.27*nip)]
 }
 if(kind==='sombrero'){
  if(v>0)return round_(1,-.010*sin(v*PI)+.085*v**3,.190*v*c,.185*v*s)
  return u<.3?round_(.42*u/.3,.178-.012*(u/.3)**2):round_(.42+.58*((u-.3)/.7)**.8,.166*(1-(u-.3)/.7))
 }
 if(kind==='panama'){
  // Straw that has been in the car and in the rain: the crown narrows and is pinched where it is taken off by, the brim
  // comes down in front and turns up a little behind, one side more than the other.
  if(v>0)return round_(1,v*v*(-.021*max(0,c)**2+.015*max(0,-c)+.007*s)-.003*v,.066*v*c,.069*v*s)
  const e=u*PI/2,h=cos(e)**.52,r=sin(e)**.82,x=long*r*c,z=broad*r*s,top=ease((1-r)/.36),nip=exp(-(((x-.052)/.030)**2))*exp(-(((h-.78)/.28)**2))*ease(abs(z)/.05)
  return [mid+x*(1-.04*h),band+.105*h+.011*c*r*h-.024*top*exp(-((z/.022)**2))-.004*nip,z*(1-.22*nip)]
 }
 // A flat crown and a flat brim, of felt, as they wear it in Jerez.
 if(v>0)return round_(1,-.004*v,.070*v*c,.070*v*s)
 return u<.55?round_(.985*u/.55,.092-.003*(1-u/.55)):round_(.985+.015*(u-.55)/.45,.092*(1-(u-.55)/.45))
}
// `rings` are the values of t, from the middle outwards. Zone 0 is the crown, 1 the band, 2 the brim.
export function body(kinds:HatKind[],rings:number[],n:number){
 const g=new T.InstancedBufferGeometry(),index:number[]=[],zone:number[]=[]
 for(let i=0;i<rings.length;i++)for(let j=0;j<=n;j++){zone.push(rings[i],j/n*2*PI);if(i&&j<n){const a=(i-1)*(n+1)+j,b=a+1,c=a+n+1,d=c+1;if(i>1||rings[0]>0)index.push(a,c,b);index.push(b,c,d)}}
 for(const [k,kind] of [kinds[0],kinds[1]??kinds[0]].entries()){
  const p:number[]=[],m:number[]=[]
  for(const t of rings)for(let j=0;j<=n;j++){
   const q=j/n*2*PI,e=.012,o=at(kind,t,q);p.push(...o)
   // On the outer side of the crown the cloth faces outwards, on the brim upwards. The walls of a dent face inwards: turned about by a rule
   // that looked where they face, they were lit from inside, dark leaves on top of every felt hat.
   const a=at(kind,max(0,t-e),q),b=at(kind,min(1,t+e),q),l=at(kind,max(t,.03),q-.05),r=at(kind,max(t,.03),q+.05),x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],y=[r[0]-l[0],r[1]-l[1],r[2]-l[2]]
   let u=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],f=hypot(...u);if(f<1e-9||t===0){u=[0,t<line?-1:1,0];f=1}
   const sign=t<line||u[1]<0?-1:1;m.push(...u.map(v=>sign*v/f))
  }
  g.setAttribute(k?'shapeB':'position',new T.Float32BufferAttribute(p,3));g.setAttribute(k?'turnB':'turnA',new T.Float32BufferAttribute(m,3))
 }
 g.setAttribute('zone',new T.Float32BufferAttribute(zone,2));g.setIndex(index);return g
}

// ---------------------------------------------------------------- who wears one
// Whom the sheets show without anything on the head, whose hair a hat can hold, and how large that hat is:
// measured on the figures, so that no more than a strand comes through.
export const size:Record<Guest['sheet'],Record<number,number>>={
 seated:{4:.97,5:.92,6:1.05,7:.92,8:.92,10:.99,11:.93,12:1,14:.98,15:1,16:.98,17:1.04,19:.95,20:.97,23:1.04,25:.98,27:.96,31:.96,32:.98,33:1.02,36:.99,37:1.06,39:.96,40:1.05},
 standing:{1:.93,2:.95,3:.92,6:.99,7:.93,9:.96,11:.92,12:1.06,13:.92},
 rail:{0:.92,2:.93,6:1.09,7:1.02,8:.94,9:.92,10:1.10,14:.99,15:1.01,16:.94,18:.92,19:.92,21:.92}}
export const bare=Object.fromEntries(Object.entries(size).map(([k,v])=>[k,Object.keys(v).map(Number)])) as Record<Guest['sheet'],number[]>
const small:Record<Guest['sheet'],number[]>={seated:[8,40],standing:[],rail:[19]},formal:Record<Guest['sheet'],number[]>={seated:[14,15],standing:[2],rail:[21]}
// Those with a bare crown burn first, and in the sun none of them sits there without a hat.
const thin:Record<Guest['sheet'],number[]>={seated:[14],standing:[],rail:[7]},sparse=new Set(['b04','b07','m13','m14'])
const flat=(k:HatKind)=>k==='cap'||k==='visor'||k==='bucket'
// What the shader makes of it: a cap, another piece of cotton, plaited straw, felt.
const manner=(k:HatKind)=>k==='cap'?1:flat(k)?.7:k==='panama'||k==='boater'?0:-.5
// An hour before the sun is down most still have it on. Against the sun nobody needs one after dark, and a cap comes off in a hall.
const worth=(h:Hat,c?:Course)=>{const dark=!!c?.night,night=dark||c?.circuit?.hour==='evening',roof=indoors(c);return h.share*(h.kind==='visor'?night||roof?0:1:h.kind==='boater'||h.kind==='panama'?dark?.35:night?.75:1:flat(h.kind)?(roof?.45:dark?.75:night?.9:1):1)*(h.kind==='visor'&&coolness(c)>1.6?.3:1)}
// What somebody has on who stands in the first row all afternoon, where more of them wear one than on a roofed stand: the kind among
// `kindsAt`, and its two colours. `r` and `q` are his lots.
export const kindsAt=(c?:Course)=>(placeOf(c).hats??[]).slice(0,2).map(h=>h.kind)
export function hatFor(c:Course|undefined,r:number,q:number){
 const hats=(placeOf(c).hats??[]).slice(0,2),all=hats.reduce((t,h)=>t+worth(h,c),0),more=c?.night||indoors(c)?1.2:min(2.1,.66/max(.01,all))
 for(const [k,h] of hats.entries()){const w=worth(h,c)*more;if(r>=w){r-=w;continue}const [a,b]=h.dye[floor(h.dye.length*q)];return {kind:k,flat:manner(h.kind),a,b}}
 return undefined
}
export type Worn={guest:Guest,kind:number,a:number,b:number}
export function hatsOf(list:Guest[],c?:Course):{kinds:HatKind[],worn:Worn[]}{
 const hats=(placeOf(c).hats??[]).slice(0,2),kinds=hats.map(h=>h.kind),worn:Worn[]=[];if(!hats.length||c?.home)return {kinds,worn}
 const dark=!!c?.night,roof=indoors(c),own=(g:Guest,n:number)=>part(sin(g.phase*(23.9+n*6.7)+g.x*2.9+g.z*4.7+n*3.1)*31758.5453),share=(h:Hat)=>worth(h,c)
 const sun=!dark&&!roof,pick=(g:Guest)=>{let r=own(g,5)*hats.reduce((n,h)=>n+(h.kind==='visor'?0:h.share),0);return hats.findIndex(h=>h.kind!=='visor'&&(r-=h.share)<=0)}
 // Of the crew those who are played by one of the public (crowd-faces.ts) wear the cap that goes with the shirt.
 const crew=stops[c?.circuit?.site??0].crew,peak=roof?-1:kinds.includes('cap')?kinds.indexOf('cap'):kinds.length<2?kinds.push('cap')-1:-1
 for(const g of list){
  if(g.twin&&g.scan){if(peak>=0&&crownOf(g.scan)<1.2&&own(g,7)<(crew?.caps??.62)*1.3){const [a,b]=crew?.cap??[g.cloth,g.cloth];worn.push({guest:g,kind:peak,a,b});g.hatted=true};continue}
  if(g.bareheaded||(g.scan?g.job||g.gear||g.wears?.includes('cap'):g.job||g.gear||g.under||g.who===undefined||!bare[g.sheet].includes(g.who)||g.sheet==='rail'&&g.who>=pairFrom))continue
  // A visor is open at the top, so it is no help to them.
  const covers=sun&&(g.scan?sparse.has(g.scan):thin[g.sheet].includes(g.who!))?pick(g):-1
  if(covers>=0){const h=hats[covers],[a,b]=h.dye[floor(h.dye.length*own(g,2))];worn.push({guest:g,kind:covers,a,b});g.hatted=true;g.brimmed=!flat(h.kind)||h.kind==='bucket';continue}
  let r=own(g,1);const child=!g.scan&&small[g.sheet].includes(g.who!)
  for(const [k,h] of hats.entries()){
   const w=share(h)*(child?flat(h.kind)?1.3:.55:1)*(!g.scan&&formal[g.sheet].includes(g.who!)&&flat(h.kind)?0:1)*(g.role==='loge'?.5:1)/(g.scan?1:.62)// six in ten come without a hat of their own
   if(r>=w){r-=w;continue}
   const [a,b]=h.dye[floor(h.dye.length*own(g,2))];worn.push({guest:g,kind:k,a,b});g.hatted=h.kind!=='visor';g.brimmed=!flat(h.kind)||h.kind==='bucket';break
  }
 }
 return {kinds,worn}
}

// ---------------------------------------------------------------- on their heads
// Dents and stains of cloth.
const lumps=`float lump(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.99,78.23)),dot(i+vec2(1.,0.),vec2(12.99,78.23)),dot(i+vec2(0.,1.),vec2(12.99,78.23)),dot(i+1.,vec2(12.99,78.23))))*4375.85);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
`
type Live=Record<string,{value:unknown}>
// How a thing on a head hangs and what is painted on it: a hat, or the hair somebody wears loose (crowd-manes.ts).
type Make={key:string,bent:string,paint:string,rough?:number,matt?:string,bump?:string}
const hat:Make={key:'hats2',bent:`// No two brims are alike after some summers: one is narrow, one shades the shoulders, and each hangs in its own way.
 vec3 bent(vec3 p){if(dyeA.w>.5)return p;float a=fract(dyeB.w*7.31),b=fract(dyeB.w*3.77),v=max(0.,(zone.x-${line})/${(1-line).toFixed(2)}),k=1.+dyeA.w;
  p.xz*=1.+v*k*(.40*a*a-.10);if(zone.x<${line})p.y=${band}+(p.y-${band})*(1.+k*(.22*b-.13));p.y+=k*v*v*(.013*sin(zone.y*2.+a*19.)+.009*sin(zone.y*3.+b*23.)-.024*a*b);return p;}`,paint:`
   // At the back of a cap the edge stands upright. Turned up like a brim, as the rings have it there, it caught a low sun in a row of sparks.
   if(dyeA_.w>.9&&cos(on_.y)<.37){n_.y=mix(n_.y,min(n_.y,.05),smoothstep(.50,.60,t_));n_=normalize(n_);}
   bool away=dot((viewMatrix*vec4(n_,0.)).xyz,vViewPosition)<0.,under=away&&t_>${(line-.05).toFixed(3)};if(under)n_=-n_;
   // Only a brim is seen from below. The far side of a dent looks away as well, and it was black.
   float q_=mod(on_.y+3.14159265,6.2831853)-3.14159265,peak=smoothstep(${(line-.005).toFixed(3)},${(line+.012).toFixed(3)},t_),ribbon=smoothstep(.555,.57,t_)*(1.-peak);
   // A cap has a peak of the second colour, a hat a ribbon.
   vec3 one_=dyeA_.rgb,two_=dyeB_.rgb;diffuseColor.rgb=mix(one_,two_,dyeA_.w>.5?peak*smoothstep(.30,.46,cos(q_)):ribbon);
   // Six panels with a seam between them, which only somebody near can see.
   float seam=abs(fract(q_*.9549297+.5)-.5),wide_=fwidth(q_*.9549297),lift_=0.,close_=1.-smoothstep(.0025,.0075,length(fwidth(vViewPosition)));
   if(dyeA_.w>.5&&peak<.5)diffuseColor.rgb*=1.-.30*smoothstep(max(.035,wide_),0.,seam)*min(1.,.04/max(wide_,.001))*smoothstep(.05,.2,t_);
   // Straw is plaited in a strip and the strip is sewn round and round. Where the forehead was it has darkened, and the brim is bleached.
   if(abs(dyeA_.w)<.1){float s_=t_*mix(40.,26.,step(${line},t_)),e_=fwidth(s_),b_=abs(fract(s_)-.5)*2.,n_1=sin(q_*9.+dyeB_.w*40.)*sin(q_*23.+t_*31.);diffuseColor.rgb*=(1.-.30*(1.-ribbon)*smoothstep(.62,1.,b_)*smoothstep(.55,.15,e_))*(1.+.022*n_1)*mix(vec3(1.),vec3(.80,.74,.66),smoothstep(.42,.555,t_)*(1.-peak)*(1.-ribbon)*(.35+.65*fract(dyeB_.w*5.9)));}
   // Behind the ears a cap has no peak: what the rings still make there is a sliver on the band.
   if(dyeA_.w>.9&&t_>${(line-.012).toFixed(3)}&&cos(q_)<.37)discard;
   if(dyeA_.w>.9){
    float own_=dyeB_.w,v_=(t_-${line})/(1.-${line}),fore=smoothstep(-.1,.7,cos(q_)),high_=.094*pow(max(.0001,cos(min(1.57,t_*${(PI/2/line).toFixed(4)}))),.56);vec2 lie=t_*vec2(cos(q_),sin(q_))*.17;
    // Behind there is a hole under the edge, and a strap below it.
    vec2 gap_=vec2((3.14159-abs(q_))/.40,(.595-t_)/.17);if(t_<.595&&dot(gap_,gap_)<1.&&fract(own_*9.7)<.8)discard;
    if(!under){
     // What a firm or a club has sewn on it: a round patch, a shield, letters, a line of small print, and on many nothing.
     vec2 m_=vec2(q_*.105,high_-.044);float say=fract(own_*4.1),a_=max(.0006,fwidth(m_.x)+fwidth(m_.y)),d_=1.;
     if(cos(q_)>.5&&t_<.63){
      if(say>.86)d_=max(abs(length(m_)-.0155)-.0050,-(length(m_)-.0080));
      else if(say>.70){vec2 k_=vec2(abs(m_.x),m_.y);d_=max(k_.x-.015+.9*max(0.,-.004-k_.y),abs(k_.y)-.0175);d_=max(d_,-max(abs(k_.x-.006)-.0022,abs(k_.y-.004)-.007));}
      else if(say>.52){float i_=floor(m_.x/.0135+1.5),x_=(fract(m_.x/.0135+1.5)-.5)*.0135;d_=i_<0.||i_>2.?1.:min(max(abs(abs(x_)-.0036)-.0014,abs(m_.y)-.0105),max(abs(x_)-.0045,abs(m_.y-(i_-1.)*.007)-.0014));}
      else if(say>.36){float i_=floor(m_.x/.0052);d_=max(abs(m_.y+.004)-.0032-.0014*step(.5,fract(i_*.37+own_*3.)),max(abs(m_.x)-.025,abs(fract(m_.x/.0052)-.5)*.0052-.0019));}
     }
     float on_it=1.-smoothstep(-a_,a_,d_);vec3 thread=dot(abs(one_-two_),vec3(1.))>.08?two_:dot(one_,vec3(.33))>.25?(fract(own_*17.)<.5?vec3(.020,.032,.075):vec3(.16,.016,.020)):vec3(.72,.70,.66);
     diffuseColor.rgb=mix(diffuseColor.rgb,thread*.9,on_it*(1.-peak));lift_+=.0008*on_it;
     // Rows of stitches run along the peak, and its edge is bound.
     float row_=v_*8.5,rw=fwidth(row_),sew=(1.-smoothstep(.10,.10+max(.10,rw),abs(fract(row_)-.5)))*min(1.,.25/max(rw,.01))*step(.5,row_)*(1.-smoothstep(.90,.93,v_))*peak;
     diffuseColor.rgb*=1.-.12*sew;lift_-=.0006*sew*(1.-smoothstep(.06,.16,rw));
     float rim_=smoothstep(.945,.955,v_);diffuseColor.rgb*=1.-.16*rim_*smoothstep(.3,.5,cos(q_));lift_+=.0008*rim_;
    }
    // Months of sun on its top and of salt along its band. Cloth that has been in a bag keeps its dents, least of all in front.
    float worn_=lump(lie*46.+own_*31.),fine_=lump(lie*140.+own_*7.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.5,.2)))*1.25+.012,(.10+.22*fract(own_*13.))*(.4+.6*worn_)*smoothstep(-.1,.8,n_.y));
    diffuseColor.rgb*=1.-(.10+.20*fract(own_*5.3))*exp(-pow((t_-.615+.03*worn_)/.030,2.))-.10*(fine_-.5);
    lift_+=(1.-peak)*((worn_-.5)*.0052*mix(1.,.30,fore)+(fine_-.5)*.0011-.0013*smoothstep(.055,0.,seam)*smoothstep(.04,.12,t_)+.0010*(1.-smoothstep(.034,.038,t_)));
    lift_*=close_;
   }
   // The middle of a crown lies in no shade, the angle between crown and brim does.
   diffuseColor.rgb*=(under?.42:1.)*mix(1.,.70,exp(-pow((t_-${line})/.05,2.))*(dyeA_.w>.5?.5:1.));`,bump:`
   if(dyeA_.w>.9&&close_>.01){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 g_=sign(dt)*(clamp(dFdx(lift_),-.0015,.0015)*r1+clamp(dFdy(lift_),-.0015,.0015)*r2);normal=normalize(abs(dt)*normal-g_);}`,
 // Cotton and straw have no shine at the edge: seen flat along its peak a green cap was pale as mint.
 matt:'material.specularF90=.16;material.specularColor*=.45;'}
// Straw, felt and cotton. `vertex` says where a hat is, with `transformed` and `turned_`.
export function cloth(course:Course|undefined,low:boolean,live:Live,more:Live,kit:Make=hat){
 const bounce=ringLight(!!stops[course?.circuit?.site??0].sand,false,!!course?.night)
 const common=`
 attribute vec4 dyeA,dyeB,hold;attribute vec3 shapeB,turnA,turnB;attribute vec2 zone;attribute float slot;varying vec3 slope_,on_;varying vec4 dyeA_,dyeB_;
 ${kit.bent}`
 const paint=`slope_=turned_;on_=vec3(zone,hold.x);dyeA_=dyeA;dyeB_=dyeB;`
 return (vertex:string,main:string,key:string)=>{
  const m=low?new T.MeshLambertMaterial():new T.MeshStandardMaterial({roughness:kit.rough??.82});m.side=T.DoubleSide
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,live,{bounce:{value:bounce}},more)
   s.vertexShader=common+vertex+'\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>',main+paint)
    // The hair under a hat threw shards of shadow into the dents of its crown. What falls on a hat falls from above it.
    .replace('#include <shadowmap_vertex>','#ifdef USE_SHADOWMAP\nworldPosition.xyz+=.02*normalize(turned_)+vec3(0.,'+(key!=='far'?'on_.x<.66?.075:.03':'.03')+',0.);\n#endif\n#include <shadowmap_vertex>')
   s.fragmentShader='varying vec3 slope_,on_;varying vec4 dyeA_,dyeB_;uniform vec3 bounce;\n'+lumps+s.fragmentShader.replace('#include <map_fragment>',`
   vec3 n_=normalize(slope_);float t_=on_.x;${kit.paint}`)
   .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(n_,0.)).xyz);'+(kit.bump??''))
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n'+(kit.matt??''))
   .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vec3(.92)+bounce*(.45-.4*dot(normal,viewMatrix[1].xyz));')
  }
  m.customProgramCacheKey=()=>'crowd-'+kit.key+'-'+key+low;return m
 }
}
const beyond=15
export type Hats=NonNullable<ReturnType<typeof hats>>
// What sits on a head and turns with it: a hat, or the hair somebody wears loose (crowd-manes.ts).
export type Kit=Make&{name:string,worn:Worn[],far:T.InstancedBufferGeometry,near:()=>T.InstancedBufferGeometry,
 // What those wear who are figures and stand more than `beyond` metres off, where a hat is thirty dots wide.
 mid?:()=>T.InstancedBufferGeometry,
 // How large it is on this head, its two colours with a number behind each, and how much of it goes where.
 size(g:Guest,kind:number):number,dye(w:Worn,a:number[],b:number[]):void,
 // How much of a place goes with the chest and not with the head, from the y of it.
 rests?:string}
export function hats(sc:T.Object3D,all:Guest[],course:Course|undefined,low:boolean,live:Live,acting:string,necks:()=>T.DataTexture,seen:{stage?:{value:T.DataTexture}}){
 const {kinds,worn}=hatsOf(all,course);if(!worn.length)return
 const tone=new T.Color()
 return headwear(sc,all,course,low,live,acting,necks,seen,{...hat,name:'Hats',worn,far:body(kinds,[0,.40,line,1],7),near:()=>body(kinds,[0,.033,.036,.13,.25,.36,.46,.56,line,.67,.76,.88,1],26),mid:()=>body(kinds,[0,.09,.28,.48,line,.80,1],16),
  size:p=>p.scan?crownOf(p.scan):size[p.sheet][p.who!],
  dye({guest:p,kind,a,b},A,B){
   const v=(.80+.22*part(p.phase*5.3))*p.shade;tone.setHex(a);A.push(tone.r*v,tone.g*v,tone.b*v,manner(kinds[kind]));tone.setHex(b);B.push(tone.r*v,tone.g*v,tone.b*v,p.phase)}})
}
// `all` in the order in which `seat` counts them: the guests, then those at work.
export function headwear(sc:T.Object3D,all:Guest[],course:Course|undefined,low:boolean,live:Live,acting:string,necks:()=>T.DataTexture,seen:{stage?:{value:T.DataTexture}},kit:Kit){
 const {worn}=kit,figures=!low&&!!seen.stage,n=worn.length
 const place=new Float32Array(n*4),trait=new Float32Array(n*4),cell=new Float32Array(n*4),dyeA=new Float32Array(n*4),dyeB=new Float32Array(n*4),hold=new Float32Array(n*4),box=new T.Box3(),at_=new T.Vector3()
 const of=new Int32Array(all.length).fill(-1),order=new Map(all.map((g,i)=>[g,i]))
 worn.forEach((w,i)=>{
  const {guest:p,kind}=w,seated=p.sheet==='seated',A:number[]=[],B:number[]=[];kit.dye(w,A,B)
  place.set([p.x,p.y,p.z,p.yaw],i*4);trait.set([p.who??0,p.phase,(p.mirror?-1:1)*p.size,p.follow??1],i*4)
  cell.set([neckAt[p.sheet],seated?128/118:128/131,seated?176/118:256/131,seated?1:0],i*4)
  dyeA.set(A,i*4);dyeB.set(B,i*4)
  hold.set([kind,kit.size(p,kind),p.tilt,(p.near?1:0)+(p.behind?2:0)+restCode(p)],i*4);box.expandByPoint(at_.set(p.x,p.y,p.z));of[order.get(p)!]=i
 })
 const make=cloth(course,low,live,figures?{stage:seen.stage!,neckTable:{value:necks()}}:{neckTable:{value:necks()}},kit)
 const add=(g:T.InstancedBufferGeometry,m:T.Material,name:string)=>{const mesh=new T.Mesh(g,m);mesh.name=name;mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;sc.add(mesh);return mesh}
 // On the cards: where the picture has its head, by the same table and the same turn as the card itself.
 // Who is still a card stands thirty metres off, where a hat is a dozen pixels wide. A side of the ring that is not in the picture is not drawn. Where all of them
 // together are few triangles, one draw call for the whole ring is the cheaper way.
 const few=n*(kit.far.index?.count??kit.far.attributes.position.count)/3<60000,sides:number[][]=[[],[],[],[]],rowOf:[number,number][]=[];worn.forEach(({guest:p},i)=>{const s=few?0:abs(p.x)>.62*abs(p.z)?p.x<0?0:1:p.z<0?2:3;rowOf.push([s,sides[s].length]);sides[s].push(i)})
 const slots=sides.map(l=>new T.InstancedBufferAttribute(new Float32Array(l.length).fill(-1),1).setUsage(T.DynamicDrawUsage)),far=sides.map((l,s)=>{
  const g=s?kit.far.clone():kit.far,near_=new T.Box3();for(const i of l)near_.expandByPoint(at_.fromArray(place,i*4));near_.expandByScalar(2.4)
  for(const [k,v] of [['place',place],['trait',trait],['cell',cell],['dyeA',dyeA],['dyeB',dyeB],['hold',hold]] as const)g.setAttribute(k,new T.InstancedBufferAttribute(Float32Array.from(l.flatMap(i=>[...v.subarray(i*4,i*4+4)])),4))
  g.setAttribute('slot',slots[s]);g.instanceCount=l.length;g.boundingBox=near_;g.boundingSphere=near_.getBoundingSphere(new T.Sphere());return g})
 box.expandByScalar(2.4)
 const card=make('attribute vec4 place,trait,cell;float pose_;'+acting+restGL+fidgetGL+`
 uniform sampler2D neckTable;
 vec3 neckOf(float k){int i=int(k+.5)+int(cell.x+.5);return texelFetch(neckTable,ivec2(i%64,i/64),0).xyz;}`,`
  vec3 facing=vec3(sin(place.w),0.,cos(place.w)),right=vec3(-facing.z,0.,facing.x),eye=cameraPosition-place.xyz;eye.y=0.;eye=normalize(eye);
  float size=abs(trait.z),flip=sign(trait.z),seated=cell.w,up_,rise_,back_=step(1.5,mod(hold.w,4.));pose_=act(seated*${frontRow.toFixed(2)}*(1.-back_),up_,rise_);rise_*=back_*seated;pose_=min(pose_,4.);${myLike}
  float rest_k=seated>.5&&hold.w>3.5?restAt(hold.w,trait.y):0.,stands=seated*step(3.5,pose_),bad=step(2.5,pose_)*step(pose_,3.5),first=trait.x*8.;if(seated>.5)first=${seatFirst('rest_k')};
  vec3 n0=neckOf(first);
  // Hands at the face or arms in the air: these pictures have no neck of their own, so that of one who claps is taken.
  if(n0.y>1.5&&seated>.5){first=mine<27.5?mine*25.+5.:1156.+(mine-31.)*30.+5.;n0=neckOf(first);}
  vec2 horse=ride.xz-place.xz;float gap=length(horse),seen_=atan(dot(horse,right.xz),dot(horse,facing.xz)),swing_=swings(seen_,gap)*(1.-seated),keen=mix(.30+.55*fract(trait.y*4.7),.94+.12*fract(trait.y*4.7),mood.x),reach=trait.w*keen*smoothstep(150.,35.,gap)*notices(),aim=clamp(seen_-swing_,-1.3,1.3);
  facing=vec3(sin(place.w-swing_),0.,cos(place.w-swing_));right=vec3(-facing.z,0.,facing.x);
  vec4 own_=fidget(seated,easy(abs(cell.x-${neckAt.rail}.)<.5?.45:.85),flip);
  float whole=step(1.5,n0.y),turned=aim*mix(.24,mix(.80,.66,seated),whole)*reach+own_.z,gaze=turned+clamp(mix(-n0.z*flip,aim-turned,min(1.,reach))+own_.w,-1.02,1.02);
  float view=atan(dot(eye,right),dot(eye,facing)),a=(mod(view-turned+3.14159265,6.2831853)-3.14159265)*flip,turn_=seated>.5?clamp(a/.50615+2.,0.,4.):mod(a/.785398+8.,8.),i0=seated>.5?min(3.,floor(turn_)):floor(turn_),i1=seated>.5?i0+1.:mod(i0+1.,8.);
  vec2 stem=mix(neckOf(first+i0).xy,neckOf(first+i1).xy,smoothstep(.22,.78,turn_-i0));if(stem.y>1.5)stem=vec2(.5,.69);
  vec3 across=normalize(cross(vec3(0.,1.,0.),eye));float high_=stem.y*cell.z-mix(.02,0.,seated)+.40*stands,cs=cos(gaze),sn=sin(gaze);vec3 f_=facing*cs+right*sn,r_=right*cs-facing*sn;
  vec3 joint=place.xyz+eye*mix(.05,.24,seated)+facing*(stands*.16+.05*mood.x+.07*mood.y+.05*bad+own_.x*high_)+right*(hold.z+own_.y)*high_+across*((stem.x-.5)*flip*cell.y*size)
   +vec3(0.,(high_+.035)*size-.035*bad+.02*mood.y-stands*(1.-min(1.,up_))*.42+max(0.,up_-1.)+${cardRise.toFixed(2)}*rise_,0.)-f_*.01;
  vec3 local=bent(hold.x>.5?shapeB:position)*hold.y,turn=hold.x>.5?turnB:turnA;
  vec3 transformed=joint+size*(f_*local.x+vec3(0.,local.y,0.)+r_*local.z*flip),turned_=f_*turn.x+vec3(0.,turn.y,0.)+r_*turn.z*flip;if(slot>-.5)transformed=place.xyz;`,'far'),cards=far.flatMap((g,s)=>sides[s].length?[add(g,card,kit.name)]:[])
 // On the figures: the joint of the head, as the stage has it in this picture.
 const most=600,own=(figures?[kit.near(),kit.mid?.()]:[]).filter(g=>!!g).map(g=>({g:g!,slot:new Float32Array(most),dyeA:new Float32Array(most*4),dyeB:new Float32Array(most*4),hold:new Float32Array(most*4),n:0}))
 let heads_:T.Mesh[]=[]
 if(own.length){
  for(const o of own){for(const k of ['slot','dyeA','dyeB','hold'] as const)o.g.setAttribute(k,new T.InstancedBufferAttribute(o[k],k==='slot'?1:4).setUsage(T.DynamicDrawUsage));o.g.instanceCount=0;o.g.boundingBox=box;o.g.boundingSphere=box.getBoundingSphere(new T.Sphere())}
  const m=make(`
 uniform highp sampler2D stage;
 #define SLOT(i) texelFetch(stage,ivec2(i,int(slot+.5)),0)
 vec3 moved(vec4 q,vec4 d,vec3 p){p+=2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);return p+2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));}
 vec3 spun(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}`,`
  vec4 pl=SLOT(52),q=SLOT(10);float s=sin(pl.w),c=cos(pl.w),z=SLOT(53).w;vec3 local=bent(hold.x>.5?shapeB:position)*hold.y,p=moved(q,SLOT(11),SLOT(63).xyz+local)${kit.rests?`,rest_p=moved(SLOT(6),SLOT(7),SLOT(63).xyz+local)`:''},m=spun(q,hold.x>.5?turnB:turnA);
${kit.rests?`  p=mix(p,rest_p,${kit.rests});\n`:''}  vec3 transformed=pl.xyz+abs(z)*(vec3(s,0.,c)*p.x+vec3(0.,p.y,0.))+z*vec3(-c,0.,s)*p.z,turned_=vec3(s,0.,c)*m.x+vec3(0.,m.y,0.)+vec3(-c,0.,s)*m.z*sign(z);if(SLOT(55).x<=0.)transformed=pl.xyz;`,'near');heads_=own.map((o,i)=>add(o.g,m,kit.name+(i?' a little way off':' of the figures')))
 }
 return {cards,figures:heads_[0] as T.Mesh|undefined,count:n,
  // Which guests are figures in this picture, and in which row of the stage each of them lies.
  seat(lines:number,who:(row:number)=>number){
   if(!own.length)return
   for(const s of slots)(s.array as Float32Array).fill(-1);for(const o of own)o.n=0
   const lens=live.nearTo.value as T.Vector4
   for(let i=0;i<lines;i++){const g=who(i),h=g<0?-1:of[g];if(h<0)continue;const [s,row]=rowOf[h],o=own[own.length>1&&hypot(place[h*4]-lens.x,place[h*4+1]+1.2-lens.y,place[h*4+2]-lens.z)*lens.w>beyond?1:0];if(o.n>=most)continue
    (slots[s].array as Float32Array)[row]=i;const k=o.n++;o.slot[k]=i;for(let e=0;e<4;e++){o.dyeA[k*4+e]=dyeA[h*4+e];o.dyeB[k*4+e]=dyeB[h*4+e];o.hold[k*4+e]=hold[h*4+e]}}
   own.forEach((o,i)=>{o.g.instanceCount=o.n;heads_[i].visible=o.n>0;for(const e of ['slot','dyeA','dyeB','hold'])o.g.attributes[e].needsUpdate=true});for(const s of slots)s.needsUpdate=true
  }}
}
