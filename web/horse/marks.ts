// What makes one horse this horse and no other: where the hair turns in a whorl, what has
// scarred it, white hairs where a saddle once pressed, a nick in an ear, socks that end at a
// different height on every leg, black spots in the white over the hoof, a mane that has
// never quite agreed on a side, a tail rubbed short at the top. The six that everybody knows
// have theirs written down. Every other horse draws its own from its number, always the same.
// All of it is small. It is found at two metres, not seen across the yard.
import * as T from 'three'
import {seeded} from '../../content/horse'

// Places are metres on the standing horse: ahead, up, and to the right above nought.
type At=readonly [number,number,number]
export type Marks={
 whorls:readonly (readonly [...At,number])[]          // and how wide, below nought the hair turns the other way
 scars:readonly (readonly [...At,number,number,number])[]   // length and width in metres, degrees from upright. Below nought long hairless and dark, above it healed over in white
 rubs:readonly (readonly [...At,number])[]            // white hairs under old tack, and how far they reach
 nick:readonly [...At,number]|undefined               // on the rim of an ear
 socks:readonly number[]                              // each leg: how much higher the white ends, metres. LH LF RH RF
 spots:readonly number[]                              // black spots over each hoof, 0 to 1
 other:readonly (readonly [number,number])[]          // where the mane falls to the left, from the withers 0 to the poll 1
 brow:readonly [number,number]                        // the forelock: to which side, and how long. Near 0 it parts in the middle
 rubbed:number                                        // how short the hair on top of the dock is broken
 bleach:number                                        // how pale the sun has made the ends
 feelers:number                                       // 1 as they grow, 0 cut
 cloud:At                                             // moves every drift of colour, star and blaze: no two alike
}
const neck=(x:number,up:number,side:number):At=>[x,up,side*.10],flank=(x:number,y:number,side:number):At=>[x,y,side*.25]
export const none:Marks={whorls:[],scars:[],rubs:[],nick:undefined,socks:[0,0,0,0],spots:[0,0,0,0],other:[],brow:[0,1],rubbed:0,bleach:0,feelers:1,cloud:[0,0,0]}
const of=(m:Partial<Marks>):Marks=>({...none,...m})
export const known:readonly Marks[]=[
 // Thalia: one whorl low between the eyes, a long healed graze on the left stifle, ermine over her one white foot.
 of({whorls:[[1.285,1.905,.006,.026],[...neck(.86,1.80,-1),.034],[...neck(.93,1.84,1),-.028],[...flank(-.43,1.27,-1),.040],[...flank(-.46,1.31,1),-.036]],scars:[[-.575,1.02,-.24,.085,.0035,-24],[.655,.62,.20,.022,-.006,10]],rubs:[[.455,1.60,.09,.020],[.462,1.57,-.10,.013],[.30,.94,-.16,.016]],
  socks:[.012,0,0,0],spots:[.8,0,0,0],brow:[.35,1],rubbed:.15,bleach:.25}),
 // Orion: two whorls one over the other, an old wire cut before the right cannon, a nick from another horse.
 of({whorls:[[1.262,1.945,-.012,.024],[1.300,1.872,-.004,-.020],[...neck(.79,1.70,-1),-.040],[...neck(.82,1.77,1),.030],[...flank(-.40,1.30,1),.044]],scars:[[.640,.40,.185,.060,-.0060,72],[-.60,1.30,.27,.040,.0040,40],[-.66,1.26,.27,.030,.0032,36]],rubs:[[.470,1.61,.075,.026],[.445,1.60,-.085,.017]],nick:[1.226,2.112,.150,.0062],
  brow:[-.5,.72],rubbed:.45,bleach:.55,cloud:[3.1,1.7,.4]}),
 // Sienna: a whorl off the middle, half her mane on the wrong side, ends like straw.
 of({whorls:[[1.272,1.925,.018,-.028],[...neck(.90,1.86,-1),.030],[...neck(.76,1.68,1),.040],[...flank(-.44,1.25,-1),-.042],[...flank(-.42,1.28,1),.034]],scars:[[1.30,1.70,-.09,.026,.0030,-60],[-.82,.66,-.18,.034,-.0055,8]],rubs:[[.452,1.60,-.095,.018],[.36,.93,.17,.022]],
  socks:[-.018,0,0,0],spots:[.35,0,0,0],other:[[.12,.30],[.71,.82]],brow:[.32,1.30],rubbed:.30,bleach:1,feelers:1,cloud:[7.3,.6,2.2]}),
 // Selene: whorls high up, bitten on the croup as a filly, a smooth, kept mare.
 of({whorls:[[1.245,1.968,.002,.022],[...neck(.95,1.88,1),-.026],[...neck(.88,1.80,-1),.026],[...flank(-.46,1.29,-1),.038],[...flank(-.41,1.26,1),-.040]],scars:[[-.70,1.46,-.15,.030,.0045,55],[-.735,1.44,-.155,.026,.0040,48]],rubs:[[.458,1.62,.070,.015]],nick:[1.226,2.128,-.092,.0045],
  brow:[-.38,1.12],rubbed:.1,bleach:.2,feelers:.45,cloud:[1.9,5.2,3.3]}),
 // Mistral: a horse that has lived outside. Scars, girth galls, a mane like a hedge.
 of({whorls:[[1.292,1.888,-.014,.034],[1.258,1.925,.020,-.022],[...neck(.72,1.62,-1),.046],[...neck(.88,1.76,1),-.040],[...flank(-.45,1.28,1),.046]],scars:[[.60,1.40,.235,.095,.0045,-52],[.650,.545,-.19,.034,-.0090,84],[-.62,.95,.23,.055,.0040,14]],rubs:[[.455,1.61,-.085,.030],[.462,1.59,.095,.022],[.335,.92,-.17,.030],[.30,.95,.19,.018]],nick:[1.249,2.150,-.134,.0070],
  other:[[.03,.12],[.40,.52],[.86,.93]],brow:[.45,1.10],rubbed:.75,bleach:.85,cloud:[4.4,3.9,6.1]}),
 // Vesper: four white feet, none like the other, black spots in three of them.
 of({whorls:[[1.275,1.915,-.008,.022],[...neck(.92,1.85,-1),-.030],[...neck(.84,1.74,1),.032],[...flank(-.42,1.31,-1),.036],[...flank(-.44,1.27,1),-.042]],scars:[[-.86,1.10,.17,.048,.0036,-12],[.665,.30,-.185,.020,-.0050,80]],rubs:[[.448,1.615,.080,.020],[-.40,1.53,-.12,.024]],
  socks:[.034,-.022,-.030,.028],spots:[.9,.3,.0,.65],brow:[.55,.75],rubbed:.2,bleach:.4,feelers:.7,cloud:[8.8,2.4,5.0]})
]
const names=['Thalia','Orion','Sienna','Selene','Mistral','Vesper']
// Around these places a horse has them, more or less.
export function marksOf(id:number,name=''):Marks{
 const six=names.indexOf(name);if(six>=0)return known[six]
 const r=seeded(id,0x3a71),two=()=>r()+r()-1,side=()=>r()<.5?-1:1,turn=(w:number)=>w*side()*(.8+.5*r())
 const whorls:[number,number,number,number][]=[[1.272+.022*two(),1.920+.034*two(),.018*two(),turn(.025)]]
 if(r()<.24)whorls.push([1.262+.03*two(),1.905+.045*two(),.024*two(),turn(.020)])
 for(const s of [-1,1]){
  if(r()<.86)whorls.push([.85+.11*two(),1.77+.08*two(),.10*s,turn(.033)])
  whorls.push([-.435+.03*two(),1.28+.035*two(),.25*s,turn(.040)])
 }
 const spots:At[]=[[-.60,1.02,.24],[-.62,1.31,.27],[.60,1.38,.23],[-.72,1.45,.15],[-.84,.80,.18],[.65,.55,.19],[.645,.36,.185],[1.30,1.70,.09],[-.84,1.12,.17],[.68,1.02,.19]]
 const scars=Array.from({length:Math.floor(1+2.6*r()*r()+.7*r())},()=>{const [x,y,z]=spots[Math.floor(spots.length*r())],bare=y<.7&&r()<.6;return [x+.03*two(),y+.03*two(),z*side(),.02+.065*r()*r(),(bare?-1:1)*(.003+.004*r()),y<.7?80+16*two():75*two()] as const})
 const rubs=Array.from({length:Math.floor(3.4*r())},()=>{const at=r();return (at<.68?[.455+.012*two(),1.60+.02*two(),side()*(.085+.02*r()),.012+.018*r()]:[.33+.03*two(),.94+.02*two(),side()*.17,.012+.018*r()]) as [number,number,number,number]})
 const ear=([[1.226,2.112,.150],[1.226,2.128,.092],[1.249,2.150,.134],[1.206,2.080,.149]] as At[])[Math.floor(4*r())]
 const falls=r(),from=r()
 return {whorls,scars,rubs,nick:r()<.22?[ear[0],ear[1],ear[2]*side(),.0038+.0036*r()]:undefined,
  socks:[two(),two(),two(),two()].map(v=>.045*v),spots:[r(),r(),r(),r()].map(v=>v<.45?0:v),
  other:falls<.35?[]:falls<.75?[[.86*from,.86*from+.05+.13*r()]]:[[.35*from,.35*from+.05+.14*r()],[.62+.2*from,.66+.2*from+.10*r()]],
  brow:[two()*.9,.75+.6*r()],rubbed:r()*r(),bleach:r(),feelers:r()<.25?.3+.4*r():1,cloud:[9*r(),7*r(),8*r()]}
}
// A body belongs to one horse. Whoever makes one from a record says whose it is.
const whose=new WeakMap<object,Marks>()
export const owned=<B extends object>(build:B,m:Marks)=>{whose.set(build,m);return build}
export const marksFor=(build:object|undefined,mount?:number):Marks=>build&&whose.get(build)||(mount===undefined?undefined:known[mount])||none

// He is born with his whorls, his white and the way his hair falls. What has torn him, rubbed him and bleached him comes with the years: `grown` is
// how deep his trunk is beside that of a grown horse. A foal of seven weeks had the healed wound of a horse of twelve on his flank.
export function youth(m:Marks,grown:number):Marks{
 const u=Math.min(1,Math.max(0,(grown-.88)/.12));if(u>=1)return m
 return {...m,scars:m.scars.slice(0,Math.floor(u*m.scars.length)),rubs:u>.75?m.rubs:[],nick:u>.5?m.nick:undefined,rubbed:m.rubbed*u,bleach:m.bleach*u}
}

const room={whorls:6,scars:4,rubs:4}
export function markUniforms(m:Marks){
 const list=<A,>(all:readonly A[],n:number,f:(a:A)=>number[])=>({value:Array.from({length:n},(_,i)=>i<all.length?new T.Vector4(...f(all[i]) as [number,number,number,number]):new T.Vector4(0,-9,0,0))})
 return {whorlAt:list(m.whorls,room.whorls,a=>[...a]),scarAt:list(m.scars,room.scars,a=>[a[0],a[1],a[2],a[3]]),scarWay:list(m.scars,room.scars,a=>[Math.sin(a[5]*Math.PI/180),Math.cos(a[5]*Math.PI/180),Math.abs(a[4]),a[4]<0?1:0]),
  rubAt:list(m.rubs,room.rubs,a=>[...a]),nickAt:{value:m.nick?new T.Vector4(...m.nick):new T.Vector4(0,-9,0,0)},sockOwn:{value:new T.Vector4(...m.socks as [number,number,number,number])},sockSpot:{value:new T.Vector4(...m.spots as [number,number,number,number])},cloudOwn:{value:new T.Vector3(...m.cloud)}}
}
// lay_ is the way the hair lies. In a whorl it runs round and outwards, from the flank up in
// a long feather. whorlHere says how much of it is here, whorlTurn how the light finds it.
export const markPars=`
 uniform vec4 whorlAt[${room.whorls}],scarAt[${room.scars}],scarWay[${room.scars}],rubAt[${room.rubs}],nickAt,sockOwn,sockSpot;uniform vec3 cloudOwn;
 float whorlHere,scarHere,scarBare,scarHigh;vec2 whorlTurn;
 vec3 whorled(vec3 R,vec3 lay_){
  whorlHere=0.;whorlTurn=vec2(0.);
  for(int i=0;i<${room.whorls};i++){
   vec4 w=whorlAt[i];vec3 d=R-w.xyz;float wide=abs(w.w);if(w.y<0.||dot(d,d)>wide*wide*16.)continue;
   // Seen along the skin: on the forehead across and down, on neck and flank ahead and up.
   bool brow_=w.x>1.15;vec3 u=brow_?vec3(0.,0.,1.):vec3(1.,0.,0.),v=brow_?normalize(vec3(-.64,.768,0.)):vec3(0.,1.,0.);
   vec2 q=vec2(dot(d,u),dot(d,v));if(!brow_&&q.y>0.)q.y*=.45;
   float r=length(q),g=exp(-r*r/(wide*wide)*1.1);vec2 o=q/max(r,.0004),t=vec2(-o.y,o.x)*sign(w.w);
   vec2 way=normalize(t*(.75-.35*smoothstep(0.,wide,r))+o*.75);
   // Where the new way runs against the old one, half of each is nothing, and the hair turned round from one point to the next: on a black
   // forehead that was a straight edge of light above the whorl. It goes round by the side.
   float in_=smoothstep(.12,.55,g);vec3 to_=u*way.x+v*way.y;lay_=mix(lay_,to_,in_)+(brow_?u:v)*sign(w.w)*4.*in_*(1.-in_)*.7*smoothstep(.1,-.9,dot(normalize(lay_),to_));whorlHere=max(whorlHere,g);whorlTurn+=way*g*smoothstep(0.,.22*wide,r);
  }
  return normalize(lay_+vec3(1e-5));}
 // Skin that healed: a thin ridge with white hair, or a bare dark one with none.
 void scarred(vec3 R,float torn){
  scarHere=scarBare=scarHigh=0.;
  for(int i=0;i<${room.scars};i++){
   vec4 s=scarAt[i],w=scarWay[i];if(s.y<0.||R.z*s.z<0.)continue;vec2 d=R.xy-s.xy;if(dot(d,d)>s.w*s.w*2.)continue;
   float l=dot(d,w.xy),e=abs(dot(d,vec2(w.y,-w.x))+.16*l*sin(l/s.w*3.+s.x*40.)),k=w.z*sqrt(max(0.,1.-pow(l/s.w*1.9,2.)));
   float c=smoothstep(k+.0012,k*.35,e+.0022*torn)*step(.0001,k);scarHere=max(scarHere,c*(1.-w.w));scarBare=max(scarBare,c*w.w);scarHigh+=c*.0007;
  }
 }
 // White hairs stand singly, thickest in the middle. fine is the noise of single hairs.
 float saddled(vec3 R,float fine,float tone){
  float a=0.;for(int i=0;i<${room.rubs};i++){vec4 s=rubAt[i];if(s.y<0.)continue;vec3 d=(R-s.xyz)*vec3(1.25,.8,.6);float g=exp(-dot(d,d)/(s.w*s.w)*1.2);a=max(a,smoothstep(.62,1.05,g+.34*fine+.45*tone+.10));}
  return a;}
`
