// Versailles: a frog from the big basin, who was somebody at court before he said the wrong
// thing, and the sun that looks at him. Lead under gold leaf that has seen three hundred winters.
import {iron,M,type P2,type P3} from './fences-craft'
import {cos,min,PI,sin,type Job} from './fences-parts'
import {carve,lock,lumps,rough,smooth,soft,type Clay,type Lump} from './fence-giants-carve'
import {tuft} from './fence-giants-stone'
const leaf=M('brass',0xf0bd58,{rough:.46,metal:.72,wear:.25}),lead=M('zinc',0x74786f,{rough:.6,metal:.5,wear:.5}),pink=M('marble',0xb4705f,{rough:.32,wear:.35}),white=M('marble',0xdcd5c6,{rough:.45,wear:.5}),old=iron(0x3a3430,{rough:.7,wear:.7}),brass=M('brass',0x94703a,{rough:.4,metal:1,wear:.7}),oak=M('wood',0x8d7a5c,{rough:.9,wear:.8})
const bearers=({k}:Job,a:number,b:number,d:number)=>{for(const z of [-d,d])k.box(oak,(a+b)/2,.035,z,b-a,.07,.10,{b:.006})}
// The leaf is gone where rain runs off and where boys have sat.
const bare=(x:number,y:number,z:number)=>rough(x*.9+2,y*.7,z*.9)+.35*rough(x*3,y*3+1,z*3)>.80
// In the hollows the gold is brown.
const deep=(f:Clay)=>(x:number,y:number,z:number)=>(1-.40*soft(0,-.030,f(x+.026,y,z)+f(x-.026,y,z)+f(x,y,z+.026)+f(x,y,z-.026)-.040))*(1-.22*soft(-.006,-.026,f(x,y+.030,z)))
export function frog(j:Job){
 const {k,H}=j,h=.44,c=.765,S=min(1.13,(H-h)/1.17),n=k.low?12:36;bearers(j,.33,1.20,.24)
 k.turn(white,[[0,.07],[.445,.07],[.455,.085],[.455,.135],[.440,.155],[.405,.165]],c,0,0,{n});k.turn(pink,smooth([[.405,.165],[.385,.20],[.375,.27],[.390,.34],[.415,.365]],k.low?1:4),c,0,0,{n});k.turn(white,[[.410,.362],[.448,.375],[.455,.392],[.452,.425],[.436,h],[0,h+.004]],c,0,0,{n})
 const L:Lump[]=[{a:[-.20,.25,0],b:[.07,.54,0],r:.195,q:.180,flat:1.12},{a:[.08,.36,0],r:.185,k:.08,flat:1.12},{a:[.09,.60,0],b:[.15,.74,0],r:.170,q:.150,k:.08,flat:1.15},
  // Mouth wide open to the sky: this is where the water came from.
  {a:[.07,.81,0],b:[.120,1.055,0],r:.128,q:.050,k:.06,flat:1.8},{a:[.20,.73,0],b:[.410,.880,0],r:.110,q:.042,k:.05,flat:1.95},{a:[.200,.840,0],b:[.330,1.060,0],r:.055,q:.118,k:.022,flat:1.9,cut:true}]
 for(const s of [-1,1]){L.push({a:[.010,.925,s*.150],r:.066,k:.035},{a:[.035,.930,s*.198],r:.030,k:.010},{a:[.030,.86,s*.120],b:[-.150,.545,s*.115],r:.040,q:.032,k:.05},{a:[-.150,.545,s*.115],b:[-.315,.375,s*.105],r:.026,q:.018,k:.035},
  {a:[-.22,.20,s*.17],b:[.09,.345,s*.325],r:.125,q:.082,k:.05},{a:[.09,.340,s*.330],b:[-.25,.100,s*.335],r:.074,q:.050,k:.018},{a:[-.25,.075,s*.335],b:[.09,.040,s*.350],r:.048,q:.034,k:.025},
  {a:[.06,.53,s*.165],b:[.05,.300,s*.255],r:.080,q:.056,k:.05},{a:[.05,.300,s*.255],b:[.21,.055,s*.215],r:.054,q:.036,k:.02})
  for(const [x,z] of [[.31,.29],[.32,.345],[.27,.385],[-.0,.0]] as const)if(x)L.push({a:[.09,.036,s*.345],b:[x-.03,.024,s*z],r:.026,q:.016,k:.02},{a:[x-.03,.022,s*z],r:.025,k:.012})
  for(const [x,z] of [[.33,.13],[.365,.195],[.345,.265]] as const)L.push({a:[.21,.045,s*.215],b:[x,.024,s*z],r:.026,q:.016,k:.018},{a:[x,.022,s*z],r:.026,k:.012})}
 // Warts, as on every toad that has a name.
 for(let i=0;i<22;i++){const t=(i*.618)%1,a=((i*.377)%1-.5)*2.1,y=.32+.52*t,X=-.315+.33*t-.0*a;L.push({a:[X+.09*a*a,y+.02,.205*sin(a)],r:.016+.010*((i*.71)%1),k:.016})}
 const g=lumps(L),f:Clay=(x,y,z)=>Math.max(g(x,y,z)+.0016*rough(x*2,y*2,z*2),.002-y)
 k.in(c-.055,h,-.045,()=>{carve(k,leaf,f,[-.46,-.02,-.46],[.46,1.17,.46],.0205,{size:.7,shade:deep(f),part:{m:lead,at:(x,y,z)=>bare(x,y,z)||y<.030+.012*sin(x*31+z*23)}})
  k.rod(brass,[.200,.78,0],[.262,.930,0],.022,.020,k.low?5:12);k.rod(brass,[.256,.915,0],[.266,.940,0],.029,.029,k.low?5:12);if(!k.low)for(const s of [-1,1])k.ball(old,.055,.934,s*.222,[.017,.022,.009],10)
 },{s:S,ry:-PI/2+.42})
 for(const [x,z,s] of [[.36,.36,.16],[1.05,.37,.14],[.70,-.40,.18]] as const)tuft(j,x,z,s)
}
export function sun(j:Job){
 const {k,H}=j,c=.765,R=.468,y=H-.44,h=y-.50,n=k.low?10:28;bearers(j,.44,1.09,.20)
 // A pedestal of red marble from Languedoc: a break in it has been held by iron since 1794.
 k.box(white,c,.125,0,.66,.11,.54,{b:.012});k.box(white,c,.205,0,.60,.05,.48,{b:.018});k.box(pink,c,.23+(h-.36)/2,0,.52,h-.36,.40,{b:.008});if(!k.low){for(const s of [-1,1])k.box(white,c+s*.215,.23+(h-.36)/2,.203,.022,h-.44,.010,{b:.003});for(const q of [.27,h-.17])k.box(white,c,q,.203,.452,.022,.010,{b:.003})
  k.in(c,.23+(h-.36)/2,.202,()=>{const l=smooth([[0,.115],[.030,.060],[.022,.010],[.012,-.025],[-.012,-.025],[-.022,.010],[-.030,.060],[0,.115]],4);k.cut(leaf,l.slice(0,-1).reverse(),0,.014,{b:.004});for(const s of [-1,1])k.bar(leaf,smooth([[s*.020,-.025],[s*.030,.020],[s*.062,.052],[s*.090,.030],[s*.080,.004]],4),.006,.016,.012);k.box(leaf,0,-.028,.010,.090,.016,.018,{b:.004});for(const s of [-1,0,1])k.beam(leaf,[s*.016,-.036],[s*.034,-.085],.008,.016,.012)});for(const s of [-1,1])k.rod(old,[c+s*.262,.37,.09],[c+s*.262,.60,.07],.010,.010,6)}
 k.box(white,c,h-.105,0,.60,.05,.48,{b:.016});k.box(white,c,h-.050,0,.68,.06,.56,{b:.012});k.turn(pink,smooth([[.17,h-.02],[.175,h+.01],[.12,h+.035],[.11,h+.055],[0,h+.06]],k.low?1:3),c,0,0,{n})
 for(const s of [-1,1])k.rod(old,[c+s*.10,h,-.17],[c+s*.05,y-.05,-.055],.016,.016,6);k.rod(old,[c,h+.02,-.01],[c,y-.2,-.02],.026,.026,8)
 k.in(c,y,0,()=>{
  // Rays: one straight, one like a flame, none quite like its brother.
  const m=k.low?12:24;for(let i=0;i<m;i++){const a=2*PI*i/m,wave=i%2===1,l=(wave?.415:R)-.012*((i*.618)%1),w=wave?.034:.030,q=k.low?2:9,A:P2[]=[],B:P2[]=[];for(let e=0;e<=q;e++){const t=e/q,r=.19+(l-.19)*t,o=wave&&!k.low?.016*sin(t*9)*t**.6:0,W=w*(1-t)**.75+.0015;A.push([o-W,r]);B.unshift([o+W,r])}k.in(0,0,wave?-.012:.002,()=>k.cut(leaf,[...A,...B].reverse(),0,.022,{b:.005}),{rz:-a,rx:0})}
  k.turn(lead,[[0,0],[.255,0],[.262,.006],[.255,.012],[0,.012]],0,0,-.02,{n,rx:PI/2})
  const L:Lump[]=[{a:[0,.015,-.01],r:.232,flat:.56},{a:[0,-.12,.02],r:.120,k:.09,flat:.75},{a:[0,.105,.045],r:.130,k:.08,flat:.55}]
  for(const s of [-1,1])L.push({a:[s*.108,-.055,.070],r:.052,k:.05},{a:[s*.080,.024,.158],r:.038,k:.035,cut:true},{a:[s*.080,.022,.098],r:.031,k:.008},{a:[s*.034,.066,.128],b:[s*.135,.068,.092],r:.018,q:.012,k:.025},{a:[s*.052,.040,.124],b:[s*.112,.036,.106],r:.010,k:.008},{a:[s*.024,-.046,.142],r:.018,k:.016},{a:[s*.058,-.100,.112],b:[0,-.092,.140],r:.012,q:.015,k:.012},{a:[s*.048,-.118,.112],b:[0,-.126,.132],r:.013,q:.016,k:.012},{a:[s*.066,-.106,.124],b:[0,-.109,.158],r:.006,k:.008,cut:true})
  L.push({a:[0,.075,.118],b:[0,-.036,.156],r:.017,q:.026,k:.025},{a:[0,-.182,.080],r:.044,k:.045})
  const g=lumps(L),f:Clay=(x,Y,z)=>Math.max(g(x,Y,z),-.02-z);carve(k,leaf,f,[-.27,-.27,-.045],[.27,.27,.20],.0150,{size:.5,shade:deep(f),part:{m:lead,at:(x,Y,z)=>bare(x*1.6+1,Y*1.6,z*1.6)}});if(!k.low)for(const s of [-1,1])k.ball(old,s*.077,.020,.1275,[.010,.011,.004],8)
  // His hair is a wig, and lies all round.
  const N=k.low?0:30;for(let i=0;i<N;i++){const a=PI*(-.36+1.72*i/(N-1)),u:P3=[cos(a),sin(a),0],q=(i%2?1:-1)*.055,p=(r:number,t:number,z:number):P3=>[r*cos(a+t),r*sin(a+t),z];void u;lock(k,leaf,[p(.175,0,.082),p(.215,q*.6,.085),p(.255,q*1.6,.062),p(.292+.012*sin(i*5),q*.5,.045),p(.318,q*2.6,.030)],.024,{n:7,t:.5,turn:a+PI/2})}
 },{rz:.055,rx:-.05,ry:.10})
 for(const [x,z,s] of [[.40,.31,.17],[1.05,.33,.14],[.52,-.35,.16]] as const)tuft(j,x,z,s)
}
