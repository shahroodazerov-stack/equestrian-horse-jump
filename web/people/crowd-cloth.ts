// What clothes are made of, for those who come close to the lens. A stand in plain
// colours is a stand of toys: half of any real one wears a stripe, a check, a print or
// a jumper with a band. And cloth creases where a body bends. Both are laid over the
// figures in the frame of the body at rest, so nothing slides when somebody claps. A
// pattern that is finer than a pixel becomes its mean colour, and that is what the
// cards far away wear from the start.
import * as T from 'three'
import type {Guest} from './crowd-parties'
import type {Dress} from './crowd-wardrobe'

const {abs,cos,exp,floor,hypot,max,min,sin,PI}=Math
export const Weave={plain:0,breton:1,stripe:2,gingham:3,tartan:4,band:5,print:6,melange:7,yoke:8,quilt:9} as const
// How much of the second colour each of them shows from afar.
const coverage=[0,.36,.34,.5,.34,.16,.22,.5,.34,.05]
// What is worn above the waist, in the order of the three sheets (`top` in crowd.py).
// The empty ones have a robe, a suit or a pattern of their own in the picture.
type Top='shirt'|'tee'|'polo'|'knit'|'blouse'|'hoodie'|'jacket'|'coat'|'gilet'|''
const tops:Record<string,Top[]>={
 seated:['polo','tee','shirt','blouse','tee','tee','polo','shirt','tee','','knit','','gilet','gilet','','','hoodie','knit','jacket','jacket','jacket','jacket','','coat','','jacket','jacket','shirt',
  'polo','','hoodie','shirt','blouse','knit','jacket','hoodie','tee','tee','polo','shirt',''],
 standing:['polo','tee','','shirt','gilet','tee','gilet','tee','jacket','hoodie','blouse','jacket','','knit','',''],
 rail:['gilet','jacket','gilet','knit','tee','polo','shirt','','hoodie','tee','shirt','jacket','gilet','polo','knit','jacket','coat','hoodie','','tee','','','','']
}
const {plain,breton,stripe,gingham,tartan,band,print,melange,yoke,quilt}=Weave
// The figures of men. Dots and flowers are for the others.
export const men:Record<string,number[]>={seated:[0,2,4,6,9,11,13,14,17,18,20,22,27,28,30,31,34,35,37,38,40],standing:[0,2,4,5,8,12,14],rail:[1,3,5,7,10,12,13,17,20,22,23]}
// Of a hundred who wear it. What is left over is plain.
const cuts:Record<Exclude<Top,''>,[number,number][]>={
 shirt:[[stripe,.30],[gingham,.20],[tartan,.18]],tee:[[breton,.24],[band,.10],[print,.10]],polo:[[band,.18],[breton,.16]],knit:[[melange,.26],[breton,.18],[band,.14]],
 blouse:[[print,.46],[stripe,.16]],hoodie:[[band,.16],[yoke,.12]],jacket:[[yoke,.24],[melange,.14],[tartan,.08]],coat:[[tartan,.24],[melange,.34]],gilet:[[quilt,1]]
}
const part=(x:number)=>x-floor(x),light=(c:number)=>(.30*(c>>16)+.59*(c>>8&255)+.11*(c&255))/255
const mix=(a:number,b:number,k:number)=>{const f=(s:number)=>Math.round(Math.sqrt((a>>s&255)**2*(1-k)+(b>>s&255)**2*k))<<s;return f(16)|f(8)|f(0)}
const chalk=0xe0dcd2,navy=0x202b41,inks=[navy,0x1b1c20,0x2c4d86,0x532630,0x233d2f,0x3d5273]
// Gives each guest who is not in uniform a cloth of their own, from who they are and where they sit.
export function weave(list:Guest[],dress:Dress){
 for(const g of list){
  if(g.job||g.weave!==undefined||g.cloth===0xcfccc3)continue
  const top=tops[g.sheet]?.[g.who??-1];if(!top)continue
  const r=(k:number)=>part(sin(g.phase*(12.9898+k*7.13)+k*4.1)*43758.5453)
  // Where people dress up they leave the checks at home. A padded vest is a padded vest everywhere.
  let q=r(1)/(top==='gilet'?1:dress.calm??1),kind:number=plain;for(const [k,w] of cuts[top]){if(q<w){kind=k;break}q-=w}
  if(kind===print&&men[g.sheet]?.includes(g.who??-1))kind=r(5)<.5?band:breton
  if(kind===plain)continue
  const dark=light(g.cloth)<.34,pick=(a:readonly number[])=>a[floor(r(2)*a.length)]
  let base=g.cloth,alt:number
  if(kind===breton&&r(3)<.5&&!dark){base=chalk;alt=pick([navy,navy,0x1b1c20,0x94282a,0x2c4d86])}
  else if(kind===stripe||kind===gingham){const lit=dark&&r(4)<.34;if(lit)base=pick([chalk,0xa9bfd4,0xd0a7a6]);alt=dark&&!lit?pick([0x858d98,0x94282a,0x5e6773]):pick(inks)}
  else if(kind===print)alt=dark?pick([chalk,0xd0a7a6,0xc9b88e,0xa9bfd4]):pick([...inks,...dress.rare])
  else if(kind===melange)alt=mix(g.cloth,dark?chalk:0x1b1c20,dark?.14:.30)
  else if(kind===quilt)alt=mix(g.cloth,0x0c0d10,.75)
  else if(kind===yoke)alt=dark?pick([0x5e6773,0x7f7c74,...dress.rare]):pick([navy,0x32373f,0x474a37])
  else alt=dark?pick([chalk,0xc9b88e,0x858d98,...dress.rare]):pick(inks)
  // Two colours that nobody can tell apart are none.
  if(kind!==quilt&&kind!==melange&&abs(light(base)-light(alt))<.12)alt=light(base)<.34?chalk:navy
  g.weave=kind;g.alt=alt;g.cloth=base
 }
}
// Whose shirt has buttons the game has to draw: 1 a polo shirt, 2 a shirt.
export const buttons=(g:{sheet:string,who?:number,job?:unknown,figure?:string})=>{const top=g.job||g.figure?'':tops[g.sheet]?.[g.who??-1];return top==='polo'?1:top==='shirt'?2:0}
// What somebody wears seen from far away.
export const meanCloth=(g:Guest)=>g.weave?mix(g.cloth,g.alt!,coverage[g.weave]):g.cloth

// Creases: short, curved, sharp on one side and soft on the other, over a tile without an
// edge. Red and green hold the slope, blue the height.
export function creases(size=256){
 const h=new Float32Array(size*size);let s=20261;const r=()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return ((s^s>>>14)>>>0)/4294967296}
 for(let k=0;k<64;k++){
  const cx=r()*size,cy=r()*size,turn=(r()-.5)*1.1,L=(.10+.22*r())*size,w=(.012+.020*r())*size,bend=(r()-.5)*1.4/L,deep=(.45+.55*r()),c=cos(turn),n=sin(turn),R=Math.ceil(hypot(L,4*w+abs(bend)*L*L))
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){
   const a=x*c+y*n;if(abs(a)>L)continue;const d=-x*n+y*c-bend*a*a;if(abs(d)>4*w)continue
   const taper=(1-(a/L)**2)**1.5,wide=w*(.55+.45*taper),ridge=exp(-((d/wide)**2)),dip=exp(-(((d-1.5*wide)/(.62*wide))**2))
   h[((floor(cy+y)%size+size)%size)*size+(floor(cx+x)%size+size)%size]+=deep*taper*(ridge-.75*dip)*w
  }
 }
 const out=new Uint8Array(size*size*4),at=(x:number,y:number)=>h[((y+size)%size)*size+(x+size)%size],byte=(v:number)=>Math.round(max(0,min(1,v))*255)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4;out[i]=byte(.5+.32*(at(x+1,y)-at(x-1,y))/2);out[i+1]=byte(.5+.32*(at(x,y+1)-at(x,y-1))/2);out[i+2]=byte(.5+.07*at(x,y));out[i+3]=255}
 const t=new T.DataTexture(out,size,size,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t
}
// Slot 64 holds the second colour and the kind, slot 65 the shoulder (up, out), a number of
// the person's own and how strongly they crease.
export const clothGL=`
 uniform sampler2D creased;uniform float hall_;
 float band_(float x,float period,float duty,float px){float q=x/period,w=px/period;float f=abs(fract(q)-.5)*2.;return mix(clamp((duty-f)/max(1e-4,2.*w)+.5,0.,1.),duty,smoothstep(.22,.55,w));}
 // Where a point lies on the garment: across, along (down the sleeve, or up the body), and whether it is a sleeve.
 // A pattern has a seam where the front meets the side. A crease runs on round it, so both ways of counting across
 // are kept, how much of the second counts, and how far the seam of the sleeve and that of the belt are.
 vec3 across2_;float sewn_;
 vec3 seam_(vec3 p,vec3 n,vec4 s){
  vec2 k=vec2(abs(p.z)-s.y,p.y-s.x);float down=dot(k,vec2(.663,-.748)),over=dot(k,vec2(.748,.663)),in_=min(down,over+.088);
  bool sleeve=in_>0.;sewn_=smoothstep(0.,.016,min(abs(in_),abs(p.y+.04)));across2_=sleeve?vec3(p.x,over,smoothstep(.48,.76,abs(n.x))):vec3(p.x,p.z,smoothstep(.41,.69,abs(n.x)));
  return vec3(across2_.z>.5?across2_.y:across2_.x,sleeve?-down:k.y,sleeve?1.:0.);
 }
 // How much of the second colour is here.
 float weave_(vec3 q,float kind,float own,float px){
  float u=q.x,v=q.y;
  if(kind<1.5)return band_(v,.034+.014*own,.36,px)*(q.z>.5?1.:smoothstep(-.035,-.045,v));
  if(kind<2.5)return band_(u,.013+.009*own,.34,px);
  if(kind<3.5)return .5*(band_(u,.026+.020*own,.5,px)+band_(v,.026+.020*own,.5,px));
  if(kind<4.5){float s=.066+.030*own;return min(1.,.62*max(band_(u,s,.13,px),band_(v,s,.13,px))+.34*(band_(u+.31*s,s,.42,px)+band_(v+.31*s,s,.42,px))*.5);}
  if(kind<5.5){float a=q.z>.5?-.10:-.13,e=max(px,.002);return clamp((.034-abs(v-a))/e+.5,0.,1.);}
  if(kind<6.5){
   vec2 g=vec2(u,v)/(.036+.020*own)+own*7.,c=floor(g),f=fract(g)-.5;float a=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453),b=fract(a*57.31);f-=.32*(vec2(a,b)-.5);
   float w=px/.046,leaf=length(f*vec2(1.+.7*b,1.7-.7*b))-.24-.10*a;return mix(clamp(.5-leaf/max(.02,w),0.,1.)*step(.16,b),.22,smoothstep(.3,.8,w));}
  if(kind<7.5){vec2 c=floor(vec2(u,v)/.0045);return mix(fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453),.5,smoothstep(.002,.006,px));}
  if(kind<8.5){float e=max(px,.002);return clamp((v+(q.z>.5?.13:.115))/e+.5,0.,1.);}
  return band_(v,.058,.10,px)*step(q.z,.5);
 }
 // From an arm's length one sees the yarn, a little thicker here than there. Without it cotton looks like satin.
 float slub_(float x){float i=floor(x),f=x-i;return mix(fract(sin(i*78.233)*437.5),fract(sin((i+1.)*78.233)*437.5),f*f*(3.-2.*f))-.5;}
 float yarn_(vec3 q,float px){float k=1.-smoothstep(.0008,.0032,px);return k<=0.?1.:1.+.11*k*(slub_(q.x*430.+9.*slub_(q.y*41.))+slub_(q.y*390.+9.*slub_(q.x*37.)));}
 // Cloth hangs from the armpits, lies in rolls above the belt, and bunches at elbow, hip, knee and shoe.
 float bunch_(vec3 q,vec3 p,float px){
  float a;if(p.y<-.04)a=.17+.52*exp(-pow((p.y+.42)/.075,2.))+.45*exp(-pow((p.y+.06)/.09,2.))+.42*exp(-pow((p.y+.80)/.07,2.));
  else if(q.z>.5)a=.34+.85*exp(-pow((q.y+.245)/.075,2.))+.35*smoothstep(-.07,.0,q.y);
  else a=.40+.55*smoothstep(-.24,-.38,q.y)+.45*exp(-dot(vec2(abs(p.z)-.15,q.y+.12),vec2(abs(p.z)-.15,q.y+.12))/.006);
  return a*smoothstep(.020,.004,px);
 }
 vec2 fold_(float u,vec3 q,vec3 p){return p.y<-.04?vec2(u*1.9+sign(p.z)*.23,p.y*1.55):q.z>.5?vec2(u*2.6+sign(p.z)*.31,q.y*2.4+.5*abs(u)):vec2(p.z*1.9+u*.6,(q.y-.62*abs(p.z)*smoothstep(-.36,-.08,q.y))*2.2);}
 vec3 crease_(vec3 q,vec3 p,float own){
  vec2 to=own*vec2(3.7,5.3);return (mix(texture(creased,fold_(across2_.x,q,p)+to).xyz,texture(creased,fold_(across2_.y,q,p)+to).xyz,across2_.z)-.5)*sewn_;
 }
 // Buttons, 1 for the two of a polo shirt and 2 for the row of a shirt. p is the place, up_ that of the shoulder.
 // What comes back is how much of it there is and how light, and in z the shadow it throws on the cloth.
 vec3 button_(vec3 p,float up_,float kind,float px){
  float y=p.y-up_,x=p.z+(kind<1.5?.0105:0.),step_=kind<1.5?.042:.088,top=kind<1.5?.013:-.012,k=clamp(floor((top-y)/step_+.5),0.,kind<1.5?1.:4.),d=length(vec2(x,y-top+k*step_)),e=max(px,.0003),far=smoothstep(.0045,.0016,px);
  return vec3(clamp((.0056-d)/e+.5,0.,1.)*far,1.-.42*smoothstep(.0030,.0050,d)-.5*step(d,.0014)*smoothstep(.0011,.0005,px),.45*far*smoothstep(.0095,.0050,length(vec2(x,y-top+k*step_+.0014))));
 }`
