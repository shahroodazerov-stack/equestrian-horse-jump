// Mane, forelock, plaits and tail share one strand texture and one light
// model: a white glint off the surface of the fibre and a coloured one
// that has crossed it, both stretched across the direction of the hair.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {withLite} from './lite'
import {rand} from './mesh'
import {coat} from '../content/coats'
import type {Horse} from '../content/wardrobe'
import {filmOf,patchwork,patchesOf} from './hide'
import {fur} from './horse/coat-fur'
import {bodyOf} from './horse/build'
import {withFace} from './horse/face-skin'
import {grown} from './horse/whiskers'
import {marksFor} from './horse/marks'
import {maneStrands} from './horse/mane-strands'
import {banded,type Knot} from './horse/crest-band'
import {fit} from './fit'
import type {Stride} from './horse/hair-swing'

type Part='mane'|'forelock'|'plaits'|'thread'|'wisps'|'whiskers'|'long'|'lock'|'hogged'
const parts=new Map<Part,{geometry:T.BufferGeometry,base:number}>()
let strands:T.Texture|undefined,pending:Promise<void>|undefined
// Where leather and cloth lie nobody sews a plait: two of them stood on the saddle cloth in front of
// the rider's hands, and one came through the headpiece. The last three on the withers went, too: over a fence the skin
// under them stretches, and each stood alone. Gives the number of corners before the forelock.
function spared(g:T.BufferGeometry,base:number){
 const p=g.attributes.position,clear=(list:ArrayLike<number>,to=list.length)=>{const out:number[]=[];for(let i=0;i<to;i+=3){const x=(p.getX(list[i])+p.getX(list[i+1])+p.getX(list[i+2]))/3;if(x>.572&&(x<1.056||x>1.100))out.push(list[i],list[i+1],list[i+2])}return out}
 const all=g.index!.array,left=clear(all,base).length,lite=g.userData.lite as T.BufferAttribute|undefined
 g.setIndex(new T.BufferAttribute(new Uint32Array(clear(all)),1));if(lite){g.userData.liteBase=clear(lite.array,g.userData.liteBase).length;g.userData.lite=new T.BufferAttribute(new Uint32Array(clear(lite.array)),1)}
 return left
}
// Fifteen plaits by one hand are alike, and by no hand the same: one thick and one thin, one turned in too far, one that has slipped a
// little, one that sits lower. Towards the poll the hair is thinner, and so are they. As they come from the file they were beads on a string. Each is changed round its own middle, most at its
// head and not at all where its hair leaves the neck, so nothing opens.
let knots:Knot[]=[]
function uneven(list:T.BufferGeometry[]){
 const n=15,a=.507,b=1.030,at=(i:number)=>a+(b-a)*(i/(n-1))**.97,of=(x:number)=>{let i=0;while(i<n-1&&x>(at(i)+at(i+1))/2)i++;return i},mid=Array.from({length:n},()=>[0,0,0,0]),main=list[0].attributes.position
 const r=rand(1733),own=mid.map((_,i)=>({size:(.93+.36*r()**.9)*(1.06-.20*(i/(n-1))**1.6),deep:1.45+.70*r(),turn:(r()+r()-1)*1.7,along:(r()+r()-1)*.0080,down:(r()+r()-1)*.0060+.0070,in_:-.0025+.0035*r()}))
 for(let i=0;i<main.count;i++){const x=main.getX(i),y=main.getY(i),z=main.getZ(i);if(x>1.05||z<.008)continue;const m=mid[of(x)];m[0]+=x;m[1]+=y;m[2]+=z;m[3]++}
 for(const g of list){const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i);if(x>1.05)continue
   const k=of(x),m=mid[k],o=own[k];if(!m[3])continue
   const cx=m[0]/m[3],cy=m[1]/m[3],cz=m[2]/m[3],dx=x-cx,dy=p.getY(i)-cy,dz=p.getZ(i)-cz,far=Math.hypot(dx,dy)/.0205,held=Math.max(0,1-far**3)
   if(!held)continue
   const s=1+(o.size-1)*held,u=o.turn*held,c=Math.cos(u),q=Math.sin(u)
   p.setXYZ(i,cx+s*(dx*c-dy*q)+o.along*held,cy+s*(dx*q+dy*c)+o.down*held,cz-o.in_*held+dz*(dz>0?1+(o.deep-1)*held:1))
  }
  p.needsUpdate=true
 }
 knots=mid.flatMap((m,i)=>m[3]&&m[0]/m[3]>.572?[{x:m[0]/m[3]+own[i].along,z:m[2]/m[3]-.007,size:own[i].size}]:[])
}
export function loadHair(){
 return pending??=Promise.all([
  // The loose hair, and what is sewn or grows singly: plaits, thread, feelers.
  ...['hair','plaits'].map(async file=>{
   const {scene}=await new GLTFLoader().loadAsync('./horse/'+file+'.glb').then(withLite)
   scene.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    const {part,base}=o.geometry.userData as {part:Part,base:number}
    if(part==='whiskers')grown(o.geometry)
    parts.set(part,{geometry:o.geometry,base:/^(plaits|thread|wisps)$/.test(part)?spared(o.geometry,base):base})
   })
   if(file==='plaits')uneven((['plaits','thread','wisps'] as const).flatMap(k=>parts.get(k)?.geometry??[]))
  }),
  (async()=>{
   const img=new Image();img.src='./horse/strands.webp';await img.decode()
   strands=new T.Texture(img);strands.wrapS=T.RepeatWrapping;strands.anisotropy=8;strands.needsUpdate=true
  })()
 ]).then(()=>{})
}
let blank:T.DataTexture|undefined
function strandMap(){
 if(strands)return strands
 if(!blank){blank=new T.DataTexture(new Uint8Array([128,255,128,255]),1,1);blank.needsUpdate=true}
 return blank
}
export type Breeze={value:T.Vector4}                       // direction in the horse's frame, time
type Options={root:T.Color,tip:T.Color,own?:boolean,solid?:boolean,scalp?:boolean,below?:string,sway?:Breeze,cover?:number,gloss?:number,fine?:boolean,pied?:number,strand?:Strand,thin?:{value:number},bare?:boolean}
// Single hairs that run along curves kept in a picture: horse/tail-strands.ts and, shorter
// by scale, horse/mane-strands.ts. ribbon: one broad band for the whole lock, cut into hairs
// by the picture of strands.
// thin, for the broad locks of a tail: 1 where single strands are drawn as well. There the locks end
// above the hocks and leave the rest to them.
// shown: how many of them are drawn just now. The last eighth of those grows thin, so nobody sees one go. bare: the picture has one sample to a point.
export type Strand={curves:{value:T.Texture},eye:{value:T.Vector4},last:number,scale?:number,ribbon?:boolean,shown?:{value:number},bare?:boolean,veil?:boolean}
const strandCurve=({last,scale=1,ribbon,bare,veil}:Strand)=>`
   #define HAIRY ${scale.toFixed(3)}
   uniform highp sampler2D curves;uniform vec4 eye;attribute vec4 place,shape;attribute vec3 rootDye,tipDye;
   // tress_: in how far this hair has gone into its tress, because it is thinner than a point of the picture.
   ${scale===1&&!ribbon&&!bare?`// Where the hair is thick it is solid, from there on to its end it is a veil: drawn a second time, a little wider than a point
   // of the picture and ever more transparent. A solid hair thinner than a point is a row of dots, and it has an end.
   #define VEILED 1
   float down_,fade_=1.;float parts_(){return shape.z<0.?.04:.58+.15*fract(place.x*.5437)+.22*fract(place.w*5.93);}
   void along_(){float a=parts_();down_=${veil?'mix(a-.015,1.,position.x)':'position.x*a'};}`:'#define down_ position.x\n   void along_(){}'}
   vec3 strandN,strandT;float tress_=0.;${scale===1&&!ribbon?'float fin_=1.;uniform float shown;varying vec2 many_;':''}
   vec4 knot(int j){return texelFetch(curves,ivec2(clamp(j,0,${last}),int(place.x+.5)),0);}
   vec3 strandAt(){
    // In the rain a drop hangs at the end of some of them.
    float wet=smoothstep(.12,.60,soakNow.x);bool drop=wet>.25&&fract(place.w*91.7)<${ribbon?'0.':scale===1?'.014':'.008'};
    float s=(drop?shape.x-.016*(1.-down_):down_*shape.x)*${last}.,k=min(floor(s),${last-1}.),a=s-k,f=s/${last}.;int j=int(k);
    vec4 p0=knot(j-1),p1=knot(j),p2=knot(j+1),p3=knot(j+2);if(j==0)p0=2.*p1-p2;if(j==${last-1})p3=2.*p2-p1;
    vec4 c=.5*(2.*p1+(p2-p0)*a+(2.*p0-5.*p1+4.*p2-p3)*a*a+(3.*p1-p0-3.*p2+p3)*a*a*a);
    strandT=normalize(p2.xyz-p1.xyz+(p2.xyz-p0.xyz)*.5*(1.-a)+(p3.xyz-p1.xyz)*.5*a);
    vec4 out4=mix(texelFetch(curves,ivec2(j+${last+1},int(place.x+.5)),0),texelFetch(curves,ivec2(j+${last+2},int(place.x+.5)),0),a);vec3 out_=out4.xyz;
    vec3 B=normalize(cross(strandT,out_)+vec3(1e-6)),N=cross(B,strandT);
    // Wet, the strands of a lock draw together into one cord.
    float grow=smoothstep(.02,.30,f)*(1.-.75*wet),loose=shape.y*grow*f;
    // Every strand has its place in the lock, but it does not keep to it: it crosses its neighbours on the way down,
    // waves a little of its own and at the edge breaks away. The lock has a round back, and lies flat on the skin.
    float near_=1.-.90*wet*smoothstep(.05,.45,f),kin=place.y*(1.-.40*grow)+.60*grow*sin(f*(2.2+3.4*fract(place.w*7.31))+place.w*44.);
    float over=kin*c.w*1.1*near_+HAIRY*(1.-.8*wet)*(.0035*grow*sin(f*(11.+9.*place.w)+place.w*50.)+loose*(.034*place.y+.014*sin(f*7.+place.w*31.)));
    float up=c.w*.30*(.5+.5*place.z)*sqrt(max(0.,1.-kin*kin*.8))*near_+HAIRY*(1.-.7*wet)*(.0035+.0060*grow*place.z+.0025*grow*sin(f*13.+place.w*23.)+loose*(.030*place.z+.012*sin(f*9.+place.w*17.)));
    ${scale<1&&!ribbon?`// No hair keeps to its neighbour all the way: each drifts across the lock, some are kinked, and one in twelve stands off in a bow of its own.
    {float dry_=1.-.9*wet,kink=pow(fract(place.w*3.77),5.),lone=step(.92,fract(place.w*12.39));
    over+=HAIRY*dry_*grow*(.0075*sin(f*(3.+5.*fract(place.w*5.71))+place.w*63.)*(1.+1.6*lone)+.0052*kink*sin(f*(22.+16.*place.w)+place.w*9.));
    up+=HAIRY*dry_*grow*(.0040*kink*sin(f*(19.+14.*place.w)+place.w*5.)+lone*.020*sin(min(1.,f*1.25)*2.6));}`:''}
    ${scale===1&&!ribbon?`// The hair of a tail lies round in its wisp and not flat. What stands off leaves the wisp in a wide
    // bow, away from the tail, and the air plays with it.
    // Below nought it is a whole wisp that flies, and its strands stay together.
    bool pack=shape.y<0.;float own=pack?place.x*1.7:place.w*31.,keeps=pack?.30:1.,bow=abs(shape.y)*(1.-.93*wet)*f*f,round;c.w*=1.-${bare?'.88':'.58'}*smoothstep(.38,.96,down_);${bare?'':'if(shape.z<0.)c.w=1.3*c.w+.012*f;'}
    kin=place.y*(1.-.45*grow)+.62*grow*sin(f*(3.+5.*fract(place.w*7.31))+place.w*44.);
    // Where water holds a wisp together it is a round string, thick as a finger at the hocks and pointed at its end.
    near_=1.-wet*(.60*smoothstep(.05,.40,f)+.30*smoothstep(.45,.95,f));round=sqrt(max(0.,1.-kin*kin*.8));
    // A lock is wavy as a whole.
    float turn_=fract(place.x*.3711),crimp_=(1.-.9*wet)*grow*(.35+.65*fract(place.x*.7213));
    over=c.w*1.1*kin*near_+crimp_*.0095*sin(f*(17.+12.*turn_)+place.x*2.4)+(1.-.9*wet)*(.0032*grow*sin(f*(11.+9.*place.w)+place.w*50.)+.0050*pow(fract(place.w*3.77),6.)*grow*sin(f*(34.+20.*place.w)+place.w*9.)+.0105*grow*sin(f*(3.5+6.*fract(place.w*5.71))+place.w*63.)*(1.+1.2*step(.88,fract(place.w*2.39)))${bare?'':'*(shape.z<0.?2.1:1.)'})+bow*(.040*place.y*keeps+.032*sin(f*6.+own)+.016*out4.w*sin(own*3.1));
    up=.003+c.w*.85*place.z*round*near_+crimp_*.0070*sin(f*(15.+13.*turn_)+place.x*1.7)+(1.-.9*wet)*.0028*grow*sin(f*13.+place.w*23.)+bow*(.026+.030*place.z*keeps+.014*sin(f*7.+own*.55)+.018*out4.w);
    // The short hair of the dock grows out to both sides of it and lies over the long hair, down like a fountain.
    if(shape.x<.25){float x=down_,away=shape.x*1.36*(1.-.8*wet)*(x-.52*x*x);
     // On the back of the dock it lies nearly flat, or he has a brush standing up there.
     up+=away*(.15+.50*pow(fract(place.w*5.31),1.6))*mix(.18,1.,smoothstep(.30,.85,abs(out_.z)));over+=away*.55*place.y;
     // Some of it already starts on the croup, where the dye of the skin begins.
     float sooner=.042*(1.-x)*(1.-x)*fract(place.w*17.3);c.xyz+=vec3(.93,clamp(-strandT.y,-.2,.33),-strandT.z)*sooner;up-=.35*sooner;}`:''}
    vec3 p=c.xyz+B*over+N*up;
    // Hair of the mane is lit as the curtain it is part of: a lock that stands off has no side
    // of its own, and would turn away from the sun and look for its shadow inside the neck.
    strandN=HAIRY<1.?normalize(out_+.35*N+B*place.y*.35):normalize(N+B*place.y*.55);
    vec3 to=eye.xyz-p;float px=length(to)*eye.w;${scale<1&&!ribbon?'tress_=smoothstep(.8,3.2,px/(.00045*shape.z));':scale===1&&!ribbon?`// A point of the picture that is wider than a hair shows a few of them at once: their mean, which is that of the lock.
    // What one sees through is the ends, and whatever stands off alone: there a hair is less than a point wide, and the card counts
    // the share by its four samples. Never less than half a point, or it falls between those and stands there as dots.
    tress_=smoothstep(.7,4.2,px/(.00042*abs(shape.z)));fin_=max(${bare?'.62':'.50'},(1.-.50*smoothstep(.50,1.,down_))*(1.-.42*smoothstep(.30,1.1,abs(shape.y))*smoothstep(.10,.5,down_)*tress_));`:''}
    vec3 across=normalize(cross(strandT,to)+vec3(1e-6));
    ${veil?`{float u=position.x,seen=clamp((shown-float(gl_InstanceID))/(.125*shown),0.,1.);
     // One that belongs to a solid hair goes on where that stops, as strong as it was there. The others are fine from their root on.
     fade_=(shape.z<0.?(.34+.46*fract(place.w*9.17))*smoothstep(0.,.16,u)*pow(1.-u,.7):.94*pow(1.-u,.62))*seen*(1.+.5*wet);
     if(!drop)return p+across*position.y*max(.00042*abs(shape.z)*(1.-.7*f*f*f)*(1.-.5*u),px*1.3);fade_=1.;}`:''}
    ${ribbon?`// The band lies along the skin and turns only half way to the eye.
    across*=dot(across,B)<0.?-1.:1.;return p+normalize(mix(B,across,.35))*position.y*c.w*1.25*(1.-.45*wet)*(1.-.5*smoothstep(.4,1.,down_));`:''}
    if(drop)return p+across*position.y*(.0006+${scale===1?'.0021':'.0015'}*wet*pow(down_,1.4)*sqrt(max(0.,1.-pow(down_,9.))));
    return p+across*position.y*max(${scale===1&&!ribbon?'.00042':'.00026'}*shape.z*(1.-.7*f*f*f),px*${scale===1&&!ribbon?'1.10*fin_*(1.+.3*wet)*clamp((shown-float(gl_InstanceID))/(.125*shown),0.,1.)':'.58*(1.+.5*wet)*(1.-.60*smoothstep(.5,1.,down_))'});}`
// own: colour comes with the vertices. solid: no gaps between the strands.
// scalp: every strand starts at its own distance from the hairline, and a net
// holds the bun. below: single hairs lie on it, so it is the dark ground between them. It says
// what share of them is drawn (shareIn in people/groom.ts). fine: edges fade over a pixel by multisampled coverage.
export function hairMaterial(o:Options){
 // The single strands of a tail: no two shine alike, and at the thin end the light comes through, brown even where
 // the hair looks black.
 const veil=!!o.strand?.veil,tail=!!o.strand&&!o.strand.scale,loose=!!o.strand?.scale&&!o.strand.ribbon
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.62,side:T.DoubleSide,vertexColors:!!o.own})
 m.alphaToCoverage=!!o.fine||!!o.thin&&!o.bare
 // Laid over what is there by its share. The order does not count: what is left of the ground behind them is a product.
 if(veil){m.transparent=true;m.depthWrite=false;m.forceSinglePass=true}
 // A place with a lamp near by can take some of the gloss off (yard/loose.ts).
 const shine={value:o.gloss??1};m.userData.shine=shine;if(o.strand?.shown)m.userData.shown=o.strand.shown
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{strandMap:{value:strandMap()},rootTone:{value:o.root},tipTone:{value:o.tip},coverAt:{value:o.cover??.44},gloss0:shine})
  if(o.sway)shader.uniforms.sway=o.sway
  if(o.thin)shader.uniforms.thin=o.thin
  if(o.pied)shader.uniforms.patchAt={value:patchesOf(o.pied)}
  if(o.strand)Object.assign(shader.uniforms,{curves:o.strand.curves,eye:o.strand.eye,shown:o.strand.shown??{value:1e6}})
  // How far the rain has got (web/light/soak.ts sets it, nought when it is dry).
  shader.vertexShader=`uniform vec4 soakNow;varying float wet_;varying vec2 lockAt;varying vec4 lockOf;${veil?'varying float veil_;':''}${o.scalp?'varying vec3 netAt;':''}${o.below?'varying float bed_;':''}${o.sway?'varying float under_;':''}${o.pied?'varying float bare_;'+patchwork:''}\n${o.own?o.strand?'varying vec3 flowAt;'+strandCurve(o.strand):'attribute vec3 uv1,flow;varying vec3 flowAt;':'attribute vec4 color;'}\n${o.sway?'uniform vec4 sway;':''}\n`+(o.strand?shader.vertexShader.replace('#include <color_vertex>','along_();vColor.rgb=mix(rootDye,tipDye,'+(tail?'down_*(.35+.65*down_)':'down_')+')'+(loose?'*mix(1.,shape.w,.85*tress_)':tail?';{float own_=fract(place.w*5.17),pale_=clamp(7.*dot(rootDye,vec3(.3,.6,.1)),0.,1.);vColor.rgb*=1.15*mix(.50+1.*pow(own_,1.7)+pale_*(.27-.62*pow(own_,1.7)+.12*own_),.87,.78*tress_);}':'')+';').replace('#include <beginnormal_vertex>','vec3 strandP=strandAt();vec3 objectNormal=strandN;'):shader.vertexShader).replace('#include <shadowmap_vertex>',T.ShaderChunk.shadowmap_vertex.replace(/directionalLightShadow\.shadowNormalBias/g,'(directionalLightShadow.shadowNormalBias+.055)')).replace('#include <begin_vertex>',`#include <begin_vertex>
   wet_=smoothstep(.12,.60,soakNow.x);
   ${o.scalp?'netAt=position;':''}
   ${o.sway?'under_=position.x-.497+.2*max(0.,1.65-position.y);':''}
   ${o.pied?'bare_=dyed(position,.05*sin(position.x*31.+color.r*4.));':''}
   ${o.strand?'transformed=strandP;flowAt=normalMatrix*strandT;'+(loose?'float own_=fract(place.w*3.31)<tress_*1.05?fract(place.x*.6180+.27*floor(place.y*2.+2.)):place.w;':tail?'float own_=fract(place.w*3.31)<tress_*.85?fract(place.x*.6180+.27*floor(place.y*1.5+1.5)):place.w;many_=vec2(tress_,own_);'+(veil?'veil_=fade_;':''):'')+'lockAt='+(loose?'vec2(own_*7.3,.12+.5*down_)':o.strand.ribbon?'vec2(place.w*7.3+position.y*.13,down_)':'vec2(own_*7.3,.12+.5*down_)')+';lockOf=vec4(fract('+(loose||tail?'own_':'place.w')+'*13.7),down_,HAIRY<1.?clamp(.72+.34*place.z'+(loose?'*(1.-.65*tress_)':'')+',.12,1.):mix(shape.w,1.,.55*down_)*(.80+.20*place.z)'+(tail?'*(shape.x<.25?.62:1.)':'')+','+(tail?'fract(place.x*.618)':loose?'tress_':'0.')+');':o.own?'flowAt=normalMatrix*flow;lockAt=uv1.xy;lockOf=vec4(.5,uv1.y,uv1.z,0.);':'lockAt=uv;lockOf=color;'}
   ${o.sway?`{
    // Neighbouring locks lift together, the ends a little later than the roots.
    float w=color.a,ph=position.x*23.+color.r*2.4;
    float gust=.62+.38*sin(sway.w*7.3+ph)+.22*sin(sway.w*13.1-ph*1.7-2.*color.g);
    transformed+=w*(sway.xyz*gust+vec3(.0025*sin(sway.w*5.1+ph),.0015*sin(sway.w*6.7+ph*1.3),.003*sin(sway.w*4.3-ph)));
   }`:''}`)
  if(o.below)shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n bed_='+o.below+';')
  shader.fragmentShader=`${o.scalp?'varying vec3 netAt;':''}${o.below?'varying float bed_;':''}${o.sway?'varying float under_;':''}${o.pied?'varying float bare_;':''}${o.own?'varying vec3 flowAt;':''}varying float wet_;varying vec2 lockAt;varying vec4 lockOf;uniform sampler2D strandMap;uniform vec3 rootTone,tipTone;uniform float coverAt,gloss0;${o.thin?'uniform float thin;':''}${tail?'varying vec2 many_;':''}${veil?'varying float veil_;':''}
   vec3 hairDye;float hairSky;
   // The first light off a hair has the colour of the day and not of the hair: on a chestnut mane the bright places are pale
   // and a little pink. With the colour laid over everything it was a wig of orange plush.
   float tinted_(vec3 c){float l=dot(c,vec3(.3,.6,.1)),m=max(c.r,max(c.g,c.b));return smoothstep(.02,.10,l)*smoothstep(.25,.6,1.-min(c.r,min(c.g,c.b))/max(m,.004));}
   vec3 fibre(vec3 L,vec3 V,vec3 N,vec3 S,float shift,float tight,float wide){
    vec3 H=normalize(L+V);vec3 a=normalize(S+N*shift);float d=dot(a,H);float s=sqrt(max(0.,1.-d*d));
    float reach=smoothstep(-.35,.45,dot(N,L));
    return vec3(pow(s,tight),pow(s,wide),reach);}
  `+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 st=texture2D(strandMap,lockAt).rgb;${veil?'if(veil_<.004)discard;diffuseColor.a=min(1.,veil_);':''}
   ${o.sway?'// The end of the mane lies under the saddle pad.\n   if(under_<.008*(st.r-.5))discard;':''}
   // Hold the coverage as the strands shrink below a pixel, and let them
   // merge into one soft sheen in place of a glitter of separate hairs.
   float lod=clamp(log2(max(length(dFdx(lockAt)*vec2(1.,.4)),length(dFdy(lockAt)*vec2(1.,.4)))*512.),0.,6.),merge=smoothstep(1.2,3.6,lod);
   ${o.strand?o.strand.ribbon?'if(st.g*(1.+.22*lod)+merge*.30*smoothstep(0.,.12,st.g)<coverAt+.42*smoothstep(.45,1.,lockAt.y))discard;':'':o.own?`{
    // Near the dock single hairs come out of the coat.
    float a=st.g*(1.+.22*lod)+merge*.5*smoothstep(0.,.12,st.g),cut_=coverAt+(.52-.30*merge)*smoothstep(.118,.062,lockAt.y);
    ${o.thin?`// Under strands the locks are only what is dark between those. Cut out hard, their gaps stood in the outline as rows of dots.
    cut_+=thin*(1.7*smoothstep(${o.bare?'.52,.88':'.34,.66'},lockAt.y)-.20*smoothstep(.12,.18,lockAt.y));a=clamp((a-cut_)/max(fwidth(a),.10)+.5,0.,1.);if(a<${o.bare?'.5':'.10'})discard;${o.bare?'':'diffuseColor.a=a;'}`:'if(a<cut_)discard;'}
   }`:o.fine?`{
    // Hairs thinner than a pixel cover their share of it.
    float a=st.g+.05*lod,e=max(fwidth(a),.05);a=clamp((a-coverAt)/e+.5,0.,1.);a=mix(a,st.g,.8*smoothstep(1.,3.,lod));a*=smoothstep(1.,.86,lockAt.y)*.25+.75;
    if(a<.03)discard;diffuseColor.a=a;
   }`:o.solid?'':`
   // From afar the hairs gather into a few thicker strands, each with an end
   // of its own.
   // Towards the ends there are fewer of them, or a mane is cut with scissors.
   vec3 wide=texture2D(strandMap,vec2(lockAt.x*.80+lockOf.r*3.1,lockAt.y)).rgb;
   if(mix(st.g*(1.+.22*lod),wide.g*(1.+.12*lod),merge)<coverAt+.26*smoothstep(.45,1.,lockAt.y))discard;`}
   ${o.scalp?`{
    float own_=texture2D(strandMap,vec2(lockAt.x,.22)).r,grain_=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    // At the outline of the nape no skin lies behind it, and the street showed through in bright dots. There it ends at once.
    if(lockOf.g<mix(.04+.92*mix(clamp((own_-.2)*1.7,0.,1.),grain_,.35+.65*merge),.60+.16*(own_-.5),smoothstep(.45,.80,1.-abs(normalize(vNormal).z))*step(lockOf.a,.5)))discard;
   }`:''}
   float along=lockOf.g;
   // Wet hair gathers into a few cords with gaps between them, darker and round.
   float cord=fract(lockAt.x*6.3+lockOf.r*2.+.12*sin(along*7.))-.5,cling=wet_*smoothstep(.04,.55,along);
   ${o.solid||o.scalp||o.strand?'cord=0.;':'if(cling*abs(cord)*2.>.60+.25*(st.r-.5))discard;'}
   ${loose?'merge=max(merge,lockOf.a);':tail?'merge=max(merge,.75*many_.x);':''}${o.own||o.solid||o.fine?'st.rb=mix(st.rb,vec2(.5),merge*.75);':`{
    st.rb=mix(st.rb,wide.rb,merge*.85);
   }`}
   // The colour of the material is a filter over it, white unless a scene asks for another (yard/barn/key.ts).
   vec3 dye=diffuse*mix(rootTone,tipTone,smoothstep(.25,1.05,along))*(.55+.95*st.r)*(.8+.4*lockOf.r);
   ${o.pied?'dye=mix(dye,vec3(.50,.465,.41)*(.62+.8*st.r)*(.86+.28*lockOf.r),smoothstep(-.02,.03,bare_+.05*(st.r-.5)));':''}
   // At the edge of a thin strand the colour is carried on past its end and falls below nought.
   // A power of that is no number, and the picture had black squares there.
   ${o.own?'dye=max(vColor.rgb,vec3(0.));dye*=.34+1.3*dot(dye,vec3(.3,.6,.1));dye*=.62+.85*st.r;diffuseColor.rgb=vec3(1.);':''}
   ${o.solid&&!o.scalp?'// The band under the plaits is hair packed on hair. What shines is the plait, and between them it is black.\n   dye*=1.-.50*lockOf.a*smoothstep(.16,.03,dot(dye,vec3(.3,.6,.1)));':''}
   ${o.scalp?`if(lockOf.a>.5){
    // The knot is a rope of two strands laid round one and a half times. Between its turns no light comes, and seen from the
    // rail that is all one sees of it: without it a ball sat on the nape. At its outline single hairs stand off.
    dye*=mix(.26,1.22,smoothstep(.36,.70,lockOf.r+.10*(st.r-.5)))*(.42+1.16*texture2D(strandMap,vec2(lockAt.x*.17+.3,.24)).r);
    {float rim_=1.-abs(normalize(vNormal).z);if(rim_>.70+.34*fract(st.r*7.3+lockAt.x*3.1))discard;}
    // A net of fine thread, spread over the knot in lozenges.
    vec2 k_=netAt.zy/.0062+vec2(.06*sin(netAt.y*900.),.06*sin(netAt.z*800.));k_=vec2(k_.x+k_.y,k_.x-k_.y);vec2 e_=abs(fract(k_)-.5),y_=max(fwidth(k_),vec2(1e-4));
    float net=max(smoothstep(.5-.035-y_.x,.5,e_.x)*min(1.,.07/y_.x),smoothstep(.5-.035-y_.y,.5,e_.y)*min(1.,.07/y_.y));dye=mix(dye,rootTone*.45,.75*net);
   }`:''}
   ${o.below?'dye*=mix(1.,.38,bed_*step(lockOf.a,.5));':''}
   ${o.scalp||o.fine?'':`// Pale hair is full of small shadows. In the sun it is cream and silver, not paper.
   dye/=1.+1.9*max(0.,dot(dye,vec3(.3,.6,.1))-.05);`}
   // A red mane keeps to its coat (hide.ts): brown with red in it, and browner under cold lamps.
   dye+=vec3(-.05,.046,.050)*max(0.,dye.r-dye.b);
   #if NUM_DIR_LIGHTS>0
   {vec3 l_=directionalLights[0].color;float v_=dot(dye,vec3(.3,.6,.1));dye=mix(dye,v_*vec3(1.30,.92,.52),.30*smoothstep(1.05,1.35,l_.b/max(.001,l_.r)));}
   #endif
   hairDye=dye*mix(vec3(1.),vec3(.40,.37,.34)*(1.-.30*smoothstep(.35,1.,along)),wet_);dye=mix(dye,hairDye,.62);
   // The bake took every lock for solid. Light finds its way through, and
   // pale hair hands it on from strand to strand.
   hairSky=pow(clamp(lockOf.b,.004,1.),mix(1.,.62,clamp(1.4*sqrt(dot(dye,vec3(.25,.65,.10))),0.,1.)));diffuseColor.rgb=dye;
  `).replace('#include <color_fragment>','').replace('#include <normal_fragment_maps>',`
   // Both faces of a lock belong to one rounded surface.
   ${o.own?'normal=normalize(vNormal);vec3 hairT=normalize(flowAt+vec3(1e-6)),hairB=normalize(cross(hairT,normal)+vec3(1e-6));':`
   vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(lockAt),s1=dFdy(lockAt);
   vec3 along0=cross(q1,normal)*s0.y+cross(normal,q0)*s1.y,over0=cross(q1,normal)*s0.x+cross(normal,q0)*s1.x;
   vec3 hairT=normalize(along0+vec3(1e-9)),hairB=normalize(over0+vec3(1e-9));`}
   hairT=normalize(hairT+hairB*(st.r-.5)*.22);
   normal=normalize(normal+hairB*((st.b-.5)*1.25*(1.-.6*wet_)+cord*2.2*cling));
  `).replace('#include <lights_physical_fragment>',`
   #include <lights_physical_fragment>
   // Three lets every surface turn into a mirror at flat angles, however dull it is. A lamp
   // behind a black mane made it blond that way.
   material.specularColor*=.12;material.specularF90*=.10;
   // The strands of a lock lie together, so seen from afar each lock still
   // catches the light at its own place and strength.
   float lockTone=texture2D(strandMap,vec2(lockAt.x*.31+lockOf.r*3.7,lockAt.y*.045+lockOf.r),1.).r;
   float glint=(st.r-.5)*.34+(lockTone-.5)*.42*merge+(lockOf.r-.5)*.16;
   ${tail?`// Where a wisp bends away it lights up over its whole width and is black again below. The wisps of a
   // tail bend at nearly the same height, so it has broad bands of silver, torn at the edges. The mean is one.
   float roll_=.62+1.2*pow(.5+.5*sin(along*8.5+lockOf.a*2.8+.9*(lockOf.r-.5)),3.);`:''}
   float gleam=mix(1.,clamp(.10+2.4*(lockTone-.18),.08,1.7),.85*merge);
   ${o.thin?'// Under the strands lies the heart of the tail. It mirrors nothing, or a black tail is grey from afar.\n   gleam*=1.-.6*thin;':''}
  `).replace('#include <lights_fragment_begin>',`
   // Light that has been through a hair takes its colour. Through a black one hardly any comes, and what does is grey: raised to
   // a power like that of a chestnut, the last trace of brown or blue in its dye stood out as a brown or a violet mane.
   vec3 inner_=pow(max(hairDye,vec3(0.)),vec3(.58));
   ${o.scalp?'':'{float l_=dot(hairDye,vec3(.3,.6,.1)),k_=smoothstep(.010,.055,l_);inner_=mix(vec3(1.08,.98,.93)*pow(max(l_,0.),.58)*.72,inner_,k_);}'}
   #undef RE_Direct
   #define RE_Direct(L,P,N,V,C,M,R) RE_Direct_Physical(L,P,N,V,C,M,R);{vec3 f0=fibre(L.direction,V,N,hairT,-.10+glint*(1.-.5*wet_),130.+190.*wet_,20.),f1=fibre(L.direction,V,N,hairT,.16+glint,30.,9.);R.directSpecular+=L.color*gloss0*gleam*${o.solid&&!o.scalp?'(1.-lockOf.a)*':''}(${loose?'mix(.14+3.9*pow(lockOf.r,6.),.38+.80*lockOf.r*lockOf.r,lockOf.a)*.5*':o.strand?.scale?'.3*':''}${tail?'roll_*mix(.55+7.*pow(lockOf.r,4.5),.80+2.2*lockOf.r*lockOf.r,many_.x)*1.05*':''}(1.+2.4*wet_)*${o.strand?.scale&&!o.strand.ribbon?'vec3(.0104,.0086,.0079)*(1.+3.2*tinted_(hairDye))':'vec3(.0112,.0102,.0092)'}*(f0.x+.2*f0.y)*f0.z+inner_*${o.own?'mix(.55,1.,smoothstep(.0,.05,dot(hairDye,vec3(.3,.6,.1))))*':''}(.066*f1.x+.018*f1.y)*f1.z)*(.35+.65*hairSky);R.directDiffuse+=L.color*hairDye*.318*.35*max(0.,.55-max(0.,dot(N,L.direction)))*hairSky;${o.strand?'R.directDiffuse+=L.color*'+(tail?'(hairDye*.42+(1.-wet_)*vec3(.0170,.0088,.0044)*smoothstep(.22,1.,lockOf.g)*(.35+1.5*lockOf.r))':'hairDye*.36')+'*pow(saturate(-dot(L.direction,V)),3.)*(.25+.75*smoothstep(.15,.95,lockOf.g));':''}}
   #include <lights_fragment_begin>
   #undef RE_Direct
  `).replace('#include <opaque_fragment>',(o.solid&&!o.scalp?'outgoingLight*=1.-.50*lockOf.a*smoothstep(.10,.02,dot(diffuseColor.rgb,vec3(.3,.6,.1)));\n   ':'')+'#include <opaque_fragment>').replace('#include <aomap_fragment>',`
   ${o.strand?.scale?`// In the shadow of the lock above, pale hair still glows with what its neighbours hand on.
   {float pale_=dot(hairDye,vec3(.3,.6,.1));reflectedLight.indirectDiffuse*=(1.+2.6*sqrt(pale_))*pow(hairDye/max(pale_,1e-3),vec3(.20));}`:''}
   reflectedLight.indirectDiffuse*=hairSky;reflectedLight.indirectSpecular*=hairSky*.6;${o.solid&&!o.scalp?'reflectedLight.indirectSpecular*=1.-.8*lockOf.a;':''}
   ${veil?`// Alone before the light a black hair is brown: day comes through it where it is thin.
   #if NUM_HEMI_LIGHTS>0||defined(USE_ENVMAP)
   reflectedLight.indirectDiffuse+=irradiance*vec3(.0062,.0034,.0018)*(1.-wet_)*smoothstep(.45,1.,along)*(.3+1.5*lockOf.r);
   #endif`:''}
   #if NUM_HEMI_LIGHTS>0||defined(USE_ENVMAP)
   reflectedLight.indirectSpecular+=reflectedLight.indirectDiffuse*pow(max(hairDye,vec3(.004)),vec3(-.42))*.055${o.solid&&!o.scalp?'*(1.-.8*lockOf.a)':''};
   #endif
   ${o.own?`#if defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)
   {
    // A strand is a thin round mirror: it shows the sky where the tail arches
    // over and the far side of the ring where it hangs. That draws its bends.
    vec3 V=normalize(vViewPosition),N=normalize(V-hairT*dot(V,hairT)+normal*.3+vec3(1e-4));
    // A black tail seen from behind hung there as a hole: hair by hair it gives back a little of
    // the light from all sides, hardly coloured: a black hair is neither blue nor brown.
    vec3 round_=getIBLRadiance(V,N,.42);round_=mix(round_,dot(round_,vec3(.3,.6,.1))*vec3(1.10,.975,.93),.80);
    // Wet hair is black: the drops stand in for the gloss, and nothing scatters between the strands.
    reflectedLight.indirectSpecular+=round_*${o.thin?'(1.-.78*thin)*':''}(1.-(.64+.20*smoothstep(.35,1.,along))*wet_)*gloss0*${o.strand?.scale?(o.strand.ribbon?'.6*':'mix(.22+3.2*pow(lockOf.r,5.),.42+.95*lockOf.r*lockOf.r,lockOf.a)*(1.+4.0*tinted_(hairDye))*')+'hairSky*.6*(.010+.034':tail?'roll_*mix(.45+8.*pow(lockOf.r,6.),.70+2.0*lockOf.r*lockOf.r,many_.x)*(1.-.4*merge)*hairSky*(.008+.060':'mix(hairSky,sqrt(hairSky),.5)*(.016+.060'}*pow(clamp(.55+1.6*(st.r-.5)+.9*(lockTone-.5),0.,1.3),2.));
   }
   #endif`:''}
  `)
 }
 // A mane lies open to the sky and to every lamp of the ring, with hair beside hair: half
 // of what a single strand would mirror is lost on the next.
 m.customProgramCacheKey=()=>'hair-32'+[!!o.own,!!o.solid,!!o.scalp,!!o.sway,!!o.fine,!!o.below,...(o.pied?['pied']:[]),...(o.thin?[o.bare?'thin-bare':'thin']:[]),...(o.strand?['strand'+[o.strand.last,o.strand.scale,!!o.strand.ribbon,!!o.strand.bare,veil]]:[])].join()
 return m
}
// The hair of a rider far away, as one of the pieces of web/people/suit.ts: the same strands
// and the same hairline, without the light inside each hair.
export function hairFromAfar(root:T.Color,tip:T.Color){
 return {rough:.62,sheen:.25,sheenRough:.45,sheenTone:tip.clone(),uniforms:{strandMap:{value:strandMap()},rootTone:{value:root},tipTone:{value:tip}},pars:'uniform sampler2D strandMap;uniform vec3 rootTone,tipTone;vec3 st;',colour:`
  st=texture2D(strandMap,at).rgb;float own_=texture2D(strandMap,vec2(at.x,.22)).r;if(trim.g<.04+.92*mix(clamp((own_-.2)*1.7,0.,1.),.5,.6))discard;
  diffuseColor.rgb=mix(rootTone,tipTone,smoothstep(.25,1.05,trim.g))*(.55+.95*st.r)*(.8+.4*trim.r);`}
}
// The shadow pass needs the same gaps.
export function hairDepth(own=false){
 const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 d.onBeforeCompile=shader=>{
  shader.uniforms.strandMap={value:strandMap()}
  shader.vertexShader=`varying vec2 lockAt;${own?'attribute vec3 uv1;':''}\n`+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n lockAt=${own?'uv1.xy':'uv'};`)
  shader.fragmentShader='varying vec2 lockAt;uniform sampler2D strandMap;\n'+shader.fragmentShader.replace('#include <map_fragment>','if(texture2D(strandMap,lockAt).g<.4)discard;')
 }
 d.customProgramCacheKey=()=>'hair-depth-'+own
 return d
}
// The same for a lock that hangs on curves in a picture.
export function strandDepth(strand:Strand){
 // A veil leaves no depth, and the lens would take the hair for the ground behind it and wash it away with that. So every other hair of it is
 // laid once more, narrow and unseen, for the depth alone: soft ground stays soft between them.
 const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});if(strand.veil){d.colorWrite=false;d.transparent=true}
 d.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{strandMap:{value:strandMap()},curves:strand.curves,eye:strand.eye,shown:strand.shown??{value:1e6},soakNow:{value:new T.Vector4()}})
  shader.vertexShader='uniform vec4 soakNow;varying vec2 lockAt;'+strandCurve(strand)+'\n'+shader.vertexShader.replace('#include <begin_vertex>','along_();vec3 transformed=strandAt();lockAt=vec2(place.w*7.3+position.y*.13,down_);')
  if(strand.veil){shader.vertexShader=shader.vertexShader.replace('varying vec2 lockAt;','varying vec2 lockAt;varying float veil_;').replace('vec3 transformed=strandAt();','vec3 transformed=strandAt();veil_=fade_;');shader.fragmentShader='varying float veil_;\n'+shader.fragmentShader.replace('#include <map_fragment>','if(veil_<.10)discard;');return}
  shader.fragmentShader='varying vec2 lockAt;uniform sampler2D strandMap;\n'+shader.fragmentShader.replace('#include <map_fragment>',`if(texture2D(strandMap,lockAt).g<${strand.scale?'.56':'.4'})discard;`)
 }
 d.customProgramCacheKey=()=>'strand-depth-2'+[strand.last,strand.scale,!!strand.veil]
 return d
}
// Single hairs: feelers, and what escapes from a plait. From the rail each is
// far finer than a pixel. It is drawn a pixel wide, covers only its true
// share of it and goes before that share is too small to see.
// kept: how much of their length is left by the scissors, which take some of them off altogether. glint: how much of the light it
// throws back; one that shines is drawn to its very end, or a feeler three steps away was a stubble.
export function single(color:T.ColorRepresentation,kept=1,glint=.5){
 const m=new T.MeshStandardMaterial({color,roughness:.5});m.alphaToCoverage=true
 m.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec4 color;varying vec2 share;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {
    // Half a pixel at this distance against half the width of the hair.
    float half_=-(modelViewMatrix*vec4(transformed,1.)).z/(projectionMatrix[1][1]*900.),own_=.0006*color.a;
    transformed+=normal*max(0.,half_*.8-own_);share=vec2(min(1.,${glint>.5?'step(1e-6,own_)*max(.36,own_/(half_*.8))':'own_/(half_*.8)'})*smoothstep(.0016,.0006,half_)${kept<1?`*step(color.r,${(.35+kept*.65).toFixed(3)})`:''},color.g);
   }`)
  // Too fine to be seen is decided for each point of the picture. Decided for each corner, a lash
  // whose tip had gone and whose root had not was drawn from the eye to the middle of the picture.
  // A hair is no mirror at a flat angle: with the sun beside it, it stood there as a white dot.
  shader.fragmentShader='varying vec2 share;\n'+shader.fragmentShader.replace('#include <map_fragment>','if(share.x<.04)discard;'+(kept<1?`if(share.y>${kept.toFixed(3)})discard;`:'')+'diffuseColor.a=share.x*(1.-.55*share.y);diffuseColor.rgb*=1.+.7*share.y;').replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>\n material.specularColor*=${glint.toFixed(2)};material.specularF90*=${(.24*glint).toFixed(2)};`)
 }
 m.customProgramCacheKey=()=>'single-hair-5-'+glint+(kept<1?kept.toFixed(3):'')
 return m
}
// From five metres on (three through the wide lens he is ridden with) nothing of such a hair is left, and still every bundle of them was
// a call to the graphics card: lashes, feelers and what stands off the plaits are four of the fifty that horse and rider may take. A bundle
// that is farther away than that is not sent. at: where it is on the standing horse. by: the joint that carries it from there. reach: how far
// from there one of its hairs can be.
const from_=new T.Vector3(),eye_=new T.Vector3()
export function unsent(m:T.Mesh,at:readonly [number,number,number],reach:number,by?:T.Object3D){
 const count=m.geometry.drawRange.count
 m.onBeforeRender=(_gl,_scene,camera)=>{
  from_.set(...at);if(by)from_.applyMatrix4(by.matrix)
  const off=from_.applyMatrix4(m.matrixWorld).distanceTo(eye_.setFromMatrixPosition(camera.matrixWorld))-reach
  if(off>.0016*900*camera.projectionMatrix.elements[5])m.geometry.drawRange.count=-1
 }
 // The shape belongs to every horse there is.
 m.onAfterRender=()=>{m.geometry.drawRange.count=count}
}
export function crest(root:T.Object3D,horse:T.SkinnedMesh,look:Horse,plaited:boolean,bonnet:boolean,how?:boolean,enough?:number){
 // enough: how many single hairs at most, for a place where six of them stand about (the yard).
 // Who does not say how much he can draw (the yard) keeps the cards, the forelock too.
 const low=how??true,few=how===true
 const mane=new T.Group();mane.name='Mane';root.add(mane);fur(mane,horse)
 const {pied,hair}=coat(look.coat),{mane:base,tip}=hair,pale=new T.Color(base).getHSL({h:0,s:0,l:0}).l>.2
 const dye=new T.Color(base),end=new T.Color(tip).lerp(dye,pale?.35:.6),sway:Breeze={value:new T.Vector4()}
 let laid:ReturnType<typeof banded>|undefined
 const add=(part:Part,mat:T.Material,all=true)=>{
  const found=part==='plaits'&&laid||parts.get(part)
  if(!found)return
  let g=found.geometry
  if(!all){g=g.clone();g.setDrawRange(0,found.base)}
  const m=new T.SkinnedMesh(g,mat);m.name=part==='plaits'?'Button plaits':part;m.bind(horse.skeleton,new T.Matrix4());m.frustumCulled=false
  m.castShadow=m.receiveShadow=true;mane.add(m)
  return m
 }
 // Who plaits for a show takes the scissors to the feelers as well. At home they are as long as they grow. They are little paler than
 // the skin they stand in: in the colour of straw he had straw sticking to him under the eye.
 const own=marksFor(bodyOf(horse.skeleton)),fine=add('whiskers',single(pale?0x8d867d:dye.clone().lerp(new T.Color(0x9c8266),.03+.6*Math.min(.16,dye.r)),plaited?Math.min(.5,own.feelers):own.feelers,.9));if(fine){fine.castShadow=false;unsent(fine,[1.42,1.72,0],.5,horse.skeleton.getBoneByName('Poll'));const film=low?undefined:filmOf(horse.material as T.Material);if(film)withFace(fine.material as T.Material,film,horse.skeleton.bones.findIndex(b=>b.name==='Jaw'),true)}
 if(plaited){
  const sewn=parts.get('plaits');if(sewn){const band=banded(sewn.geometry,horse.geometry,fit.crest,knots,sewn.base,low);laid=band}
  add('plaits',hairMaterial({root:dye.clone().multiplyScalar(pale?1.15:.85),tip:end.clone().lerp(dye,.6),solid:true,gloss:1.35,pied}),!bonnet)
  // Half a millimetre thick, it has no shadow of its own that anybody could see.
  const thread=add('thread',new T.MeshStandardMaterial({color:pale?0xb9b4aa:0x231d1a,roughness:1}),!bonnet);if(thread)thread.castShadow=false
  const stray=add('wisps',single(dye.clone().lerp(end,.35)),!bonnet);if(stray){stray.castShadow=false;unsent(stray,[.85,1.88,0],.6,horse.skeleton.getBoneByName('Neck'))}
  return {mane,plaited,set:(_t:number,_speed:number,_sweep:number,_touch:number,_ride?:Stride)=>{}}
 }
 // The hair that hangs over the forehead keeps the light from it (foretop in web/hide.ts).
 if(!bonnet&&look.mane!=='hogged')filmOf(horse.material as T.Material)?.foretop.set(own.brow[0],own.brow[1]*(look.mane==='long'?1.2:1),1)
 // Where every detail is drawn, a loose mane hangs hair by hair. On a small machine the forelock does: as cards it was a row of spikes.
 let brow:ReturnType<typeof maneStrands>|undefined
 if((!low||few&&!bonnet&&look.mane!=='hogged')&&horse.geometry.attributes.skinIndex){
  const body=coat(look.coat).hair,palette=body.tail.map(h=>new T.Color(h)),streak=new T.Color(body.streak),rust=new T.Color(body.rust??body.tip),bare=new T.Color().setRGB(.50,.465,.41),patches=pied?patchesOf(pied):[]
  const long=look.mane==='long',brush=look.mane==='hogged',hairy=maneStrands(mane,horse,long?'long':brush?'hogged':'pulled',!bonnet&&!brush,{at(i,kind,x,y,z,r){
   // The mane of a coloured horse is white where it grows from white skin.
   if(patches.length&&kind!==1&&!patches.some(q=>Math.hypot(x-q.x,y-q.y,z-q.z)<q.w)){const t=.75+.35*r();return [bare.clone().multiplyScalar(t*.8),bare.clone().multiplyScalar(t)]}
   const a=palette[i%palette.length].clone().lerp(dye,.35).lerp(streak,.22*r()**2).multiplyScalar((.62+.36*r())*(brush?1.7:1))
   return [a,a.clone().lerp(new T.Color(tip),Math.min(1,(pale?.35:.22)*(.5+r())*(1+1.5*own.bleach)))]
  // Nobody pulls the mane of a heavy horse with hair on its heels as short.
  },rust,sunned:pale?.30:.05+.13*own.bleach,mixed:body.silver&&!patches.length?[...palette,streak,streak,new T.Color(0x3d3e44),new T.Color(0x55565c)]:undefined},long||brush?1:1+1.1*bodyOf(horse.skeleton).feather,low,enough)
  if(low)brow=hairy;else return {mane,plaited,set:(t:number,speed:number,sweep:number,_touch:number,ride?:Stride)=>hairy.set(t,speed,sweep,ride)}
 }
 const mat=hairMaterial({root:dye,tip:end,sway,pied}),depth=hairDepth(),styles={pulled:['mane','forelock'],long:['long','lock'],hogged:['hogged']} as Record<string,Part[]>
 for(const part of (styles[look.mane]??styles.pulled).slice(0,bonnet||brow?1:2)){const m=add(part,mat);if(m)m.customDepthMaterial=depth}
 function set(t:number,speed:number,sweep:number,touch:number,ride?:Stride){
  const drive=T.MathUtils.clamp(speed/9,0,1),land=Math.exp(-(((touch-.09)/.12)**2))
  brow?.set(t,speed,sweep,ride)
  sway.value.set(-.055*drive*drive-.012*drive,.030*drive*drive+.034*land+.006*sweep*drive,.012*drive+.020*land,t)
 }
 return {mane,plaited,set}
}
