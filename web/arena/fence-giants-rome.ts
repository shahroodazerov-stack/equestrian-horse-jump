// Rome: what is left of a figure ten metres high. A foot in its sandal and an open hand, broken
// marble on blocks of travertine, with the iron that some mason of 1780 has put into them.
import {iron,M,type P2,type P3} from './fences-craft'
import {cos,PI,sin,type Job} from './fences-parts'
import {carve,join,lumps,reachOf,rough,soft,strapOn,type Clay,type Lump} from './fence-giants-carve'
const marble=M('marble',0xd9d2c3,{rough:.55,wear:.5}),trav=M('travertine',0xcdbc98,{rough:.9,wear:.8}),old=iron(0x3a2f28,{rough:.8,wear:.9}),oak=M('wood',0x8f7a5a,{rough:.9,wear:.8})
// Rain keeps white what it washes and leaves black what it never reaches.
const weather=(f:Clay)=>(x:number,y:number,z:number)=>{const under=soft(-.006,-.026,f(x,y+.030,z)),deep=soft(-.003,-.026,f(x+.022,y,z)+f(x-.022,y,z)+f(x,y,z+(z>0?.022:-.022))-.022),run=soft(.15,.75,Math.abs(sin(x*37+z*29+.6*sin(y*3)))*soft(0,1,.5+.5*sin(x*11+z*7+2)));return (1-.36*under)*(1-.46*deep)*(1-.13*run)*(.96+.06*rough(x*.33,y*.12,z*.4))}
function plinth({k}:Job,a:number,b:number,h:number,d:number,left=false){
 for(const z of [-d*.62,d*.62])k.box(oak,(a+b)/2,.045,z,b-a+.02,.09,.12,{b:.006});k.box(trav,(a+b)/2,.09+(h-.09)*.5,0,b-a,h-.09,2*d,{b:.018,ry:.006});k.box(trav,(a+b)/2+.006,h-.035,0,b-a+.030,.060,2*d+.036,{b:.016})
 // Letters of an inscription that began on the next stone.
 if(!k.low){k.in(left?a+b:0,0,0,()=>{const y=.09+(h-.125)*.52,s=(h-.12)*.34,z=d+.0015,m=M('soil',0x4a3c2c,{rough:1});let x=a+.09;for(const c of left?['M','A','N','V','M']:['V','I','A','T','O','R']){const p:P2[][]=({V:[[[-.7,1],[0,-1],[.7,1]]],I:[[[0,1],[0,-1]]],A:[[[-.7,-1],[0,1],[.7,-1]],[[-.4,-.2],[.4,-.2]]],T:[[[-.7,1],[.7,1]],[[0,1],[0,-1]]],N:[[[-.6,-1],[-.6,1],[.6,-1],[.6,1]]],M:[[[-.8,-1],[-.5,1],[0,-.6],[.5,1],[.8,-1]]],O:[[[0,1],[.55,.7],[.75,0],[.55,-.7],[0,-1],[-.55,-.7],[-.75,0],[-.55,.7],[0,1]]],R:[[[-.6,-1],[-.6,1],[.2,1],[.55,.72],[.55,.32],[.2,.05],[-.6,.05]],[[.05,.05],[.7,-1]]]} as Record<string,P2[][]>)[c];const w=c==='I'?.045:.105;if(x+w>b-.03)break;for(const l of p)for(let i=1;i<l.length;i++)k.beam(m,[x+w/2+l[i-1][0]*s*.62,y+l[i-1][1]*s*.6],[x+w/2+l[i][0]*s*.62,y+l[i][1]*s*.6],z,.011,.002,0);x+=w+.030}},{flip:left})}
}
const clamp=({k}:Job,p:P3,q:P3)=>{k.rod(old,p,q,.013,.013,6);for(const o of [p,q])k.ball(old,...o,.019,7)}
const green=(j:Job,list:readonly (readonly [number,number,number,number])[])=>{for(const [x,y,z,s] of list)j.l.dome('grass',[x,y+s*.28,z],[s*.5,s*.4,s*.45],j.k.low?3:6,s,{from:-.3})}

export function foot(j:Job){
 const {k,H}=j,h=.40;plinth(j,.300,1.240,h,.30)
 const L:Lump[]=[{a:[.425,h+.130,0],r:.128,flat:.95},{a:[.46,h+.26,0],b:[.475,h+.52,0],r:.128,q:.128,k:.10,flat:.92},{a:[.475,h+.52,0],b:[.455,h+1.10,0],r:.128,q:.178,k:.08},{a:[.395,h+.20,0],b:[.375,h+.62,0],r:.052,q:.050,k:.07},
  {a:[.52,h+.29,.01],b:[.80,h+.150,.02],r:.128,q:.105,k:.12},{a:[.55,h+.13,-.03],b:[.90,h+.095,-.07],r:.105,q:.088,k:.09},{a:[.60,h+.12,.05],b:[.93,h+.098,.085],r:.085,q:.095,k:.08}]
 for(const [z,s] of [[.115,1],[-.110,-1]] as const)L.push({a:[.475,h+.335-(s<0?.03:0),z],r:.045,k:.05})
 // Toes: the second is the longest, as with the Greeks; the little one has been gone since the Goths.
 const toes=[[.112,.955,1.130,.060,.050],[.022,.975,1.150,.043,.040],[-.058,.955,1.115,.040,.036],[-.128,.925,1.065,.038,.033]] as const
 for(const [z,a,b,r,q] of toes)L.push({a:[a,h+.105,z*.95],b:[(a+b)/2,h+.098,z],r:r,q:r*.86,k:.035},{a:[(a+b)/2+.012,h+.095,z],b:[b,h+.062,z*1.02],r:r*.88,q,k:.022},{a:[b+.006,h+.082,z*1.02],b:[b-.030,h+.120,z*1.02],r:.017,q:.016,k:.007,cut:true})
 for(const [i,[z,a]] of toes.entries())if(i<3){const n=toes[i+1];L.push({a:[(a+n[1])/2+.055,h+.17,(z+n[0])/2],b:[(a+n[1])/2+.10,h+.02,(z+n[0])/2],r:.016,q:.015,k:.018,cut:true})}
 L.push({a:[.60,h+.0,.16],b:[.80,h-.01,.16],r:.055,k:.05,cut:true})
 for(const s of [-1,1])for(const [a,b,c,d] of [[.56,.42,.74,.27],[.50,.60,.52,.90]] as const)L.push({a:[a,h+a*0+b-.05,s*.085],b:[c,h+d-.05,s*.07],r:.012,k:.03})
 const g=lumps(L),f:Clay=(x,y,z)=>{const n=rough(x*.6,y*.6,z*.6)*.004;let v=g(x,y,z)+n
  // The sole, and the break through the shin.
  const X=x-.735,Z=z-.01,o=Math.max(Math.hypot(X/.455,Z/(.185+.05*soft(-.1,.4,X)))-1,-1)*.17;v=join(v,Math.max(o,Math.abs(y-h-.026)-.028),.014);const cut=y-(h+.93+.16*(x-.45)+.10*z)+.030*rough(x*1.1,1,z*1.3)+.02*sin(x*33);v=Math.max(v,cut);return Math.max(v,h-.004-y)}
 k.in(0,0,0,()=>{carve(k,marble,f,[.24,h-.03,-.30],[1.262,h+1.12,.30],.0205,{size:1,shade:weather(f)})
  const q=(c:P3,u:P3,w:number,a=0,b=2*PI)=>strapOn(k,marble,f,c,u,[0,0,1],w,.011,a,b,k.low?10:26)
  q([.905,h+.10,0],[.12,.99,0],.050,-1.45,1.45);q([.70,h+.16,0],[.42,.91,0],.046,-1.5,1.5);q([.47,h+.44,0],[1,.10,0],.052);q([.47,h+.60,0],[1,-.08,0],.044);if(!k.low)for(const s of [-1,1]){const on=(x:number,y:number):P3=>[x,y,s*(reachOf(f,[x,y,0],[0,0,s])+.006)];let p=on(.90,h+.17);for(const [x,y] of [[.84,.205],[.77,.25],[.70,.29],[.63,.35],[.58,.42]]){const e=on(x,h+y);k.rod(marble,p,e,.017,.017,7);p=e}}
  clamp(j,[.60,h+.62,.075],[.595,h+.80,.090]);clamp(j,[.33,h+.68,.085],[.31,h+.83,.105])
 },{s:[1,Math.min(1.12,H/1.80),1]})
 // Splinters of it lie about, and somebody has numbered them.
 for(const [x,z,s,a] of [[.36,.36,.10,.4],[1.12,.37,.075,1.2],[.98,-.37,.11,2.2]] as const){k.in(x,s*.42+.012,z,()=>k.cut(marble,[[-s,-s*.4],[s*.7,-s*.42],[s*.9,s*.2],[.1*s,s*.55],[-s*.8,s*.25]],0,s*1.1,{b:.012}),{ry:a,rz:.1})}
 green(j,[[.52,0,.36,.18],[.95,0,.35,.15],[.72,0,-.37,.18],[.40,h-.01,-.2,.11]])
}

export function hand(j:Job){
 const {k,H}=j,h=.46,B=h+.02,S=Math.min(1.08,(H+.62-h)/1.86);plinth(j,.42,1.235,h,.29,true)
 const c=.835,L:Lump[]=[{a:[c+.01,B,0],b:[c,B+.42,0],r:.165,q:.128,flat:.86},{a:[c,B+.42,0],b:[c-.01,B+.55,0],r:.118,q:.135,k:.08,flat:.72}]
 // The palm: four bones, the ball of the thumb, the heel of the hand, and a hollow in the middle.
 const x=[-.148,-.050,.048,.138],tops=[.935,.965,.945,.890];for(let i=0;i<4;i++)L.push({a:[c+x[i]*.55,B+.58,-.012],b:[c+x[i],B+tops[i],-.020],r:.078,q:.066,k:.07})
 L.push({a:[c-.080,B+.60,.045],b:[c-.150,B+.76,.075],r:.080,q:.062,k:.08},{a:[c+.095,B+.60,.040],b:[c+.120,B+.80,.030],r:.066,q:.050,k:.07},{a:[c+.01,B+.77,.105],b:[c+.02,B+.84,.100],r:.062,k:.07,cut:true})
 // Thumb and fingers. They are not straight: this hand has just let something go.
 const seg=(p:readonly P3[],r:number)=>{for(let i=1;i<p.length;i++)L.push({a:p[i-1],b:p[i],r:r*(1-.10*(i-1)),q:r*(1-.10*i)*.96,k:i>1?.018:.05},{a:p[i-1],r:r*(1.05-.09*(i-1)),k:.02});const e=p[p.length-1],d=p[p.length-2];L.push({a:[e[0],e[1],e[2]-r*.80],b:[e[0]-(e[0]-d[0])*.45,e[1]-(e[1]-d[1])*.45,e[2]-(e[2]-d[2])*.45-r*.98],r:r*.36,k:.008,cut:true})}
 seg([[c-.160,B+.74,.080],[c-.245,B+.90,.135],[c-.262,B+1.03,.175]],.060)
 seg([[c-.150,B+.95,-.018],[c-.175,B+1.17,-.005],[c-.182,B+1.30,.030],[c-.180,B+1.39,.070]],.050);seg([[c-.050,B+.985,-.018],[c-.052,B+1.235,-.012],[c-.050,B+1.40,.018],[c-.046,B+1.505,.058]],.052)
 seg([[c+.050,B+.965,-.018],[c+.062,B+1.19,.015],[c+.066,B+1.325,.075],[c+.064,B+1.385,.150]],.050);seg([[c+.142,B+.905,-.012],[c+.182,B+1.07,.020],[c+.196,B+1.17,.070],[c+.196,B+1.22,.125]],.042)
 // The lines that a woman at the gate would read.
 L.push({a:[c-.12,B+.90,.050],b:[c+.05,B+.80,.066],r:.010,k:.012,cut:true},{a:[c+.05,B+.80,.066],b:[c+.15,B+.80,.050],r:.010,k:.012,cut:true},{a:[c-.105,B+.86,.060],b:[c-.030,B+.66,.090],r:.010,k:.012,cut:true})
 const g=lumps(L),f:Clay=(x,y,z)=>{let v=g(x,y,z)+rough(x*.6,y*.6,z*.6)*.0035;
  // Two breaks: the tip of the third finger, and the wrist, which was set again a finger's breadth out of line.
  v=Math.max(v,-(Math.hypot(x-(c+.066),y-(B+1.44),z-.17)-.075-.012*rough(x*2,y*2,z*2)));const crack=Math.abs(y-(B+.335+.10*(x-c)+.02*sin(x*41)+.018*sin(z*37)))-.0045;v=Math.max(v,-Math.max(crack,-(v+.016)));return Math.max(v,h-.004-y)}
 k.in(0,h,0,()=>k.in(0,-h,0,()=>{carve(k,marble,f,[c-.36,h-.03,-.24],[c+.31,B+1.60,.28],.0185,{size:1,shade:weather(f)});clamp(j,[c-.06,B+.26,.125],[c-.055,B+.42,.108]);clamp(j,[c+.07,B+.27,.120],[c+.066,B+.43,.100]);clamp(j,[c+.02,B+.27,-.13],[c+.02,B+.43,-.11])}),{s:[1,S,1]})
 // A drum of a column beside it, on end, on which the photographer sits when nobody looks.
 const n=k.low?10:40;k.skin(trav,n,2,(u,v)=>{const a=-2*PI*u,r=.118-.007*Math.abs(sin(a*8));return [.385+r*cos(a)*.98,.01+.40*v,.05+r*sin(a)]},{t:0,back:false,scale:[.7,.4]});k.turn(trav,[[.118,0],[0,.004]],.385,.408,.05,{n:16})
 green(j,[[.36,0,.22,.13],[.62,0,.36,.17],[.97,0,.34,.16],[.80,0,-.36,.19],[1.04,h-.01,-.2,.11]])
}
