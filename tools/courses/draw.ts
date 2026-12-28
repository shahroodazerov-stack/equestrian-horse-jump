// Finds where the lines of a drawn course lie in its ring. What the course asks is
// written in content/designs.ts and is never changed here. This moves the
// lines about until every distance is right, every turn has its room, nothing
// stands in the way and the bare sand is spread evenly. Same seed, same course.
//   npx tsx tools/courses/draw.ts masters105 490 [seeds] > plan.json
import {execFileSync} from 'node:child_process'
import {rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {len,length,type Course,type P} from '../../content/courses'
import {whole} from '../../content/distances'
import {draw,roomOf,stations,type Design,type Drawn} from '../../content/drawn'
import {designs} from '../../content/designs'
import {drawnFor,inside,open,planned,roomAt,standing,type Corner} from '../../content/small'

const {abs,max,min,sqrt,PI}=Math,hypot=(x:number,y:number)=>sqrt(x*x+y*y),near=(a:P,b:P)=>hypot(a[0]-b[0],a[1]-b[1])
// The part of the ring that a course may use, and where the riders come in. A short
// course stands together in a large ring as well. 99 is the ring at home.
const box:Record<number,{half:number,north:number}>={...planned,...Object.fromEntries([1,3,4].map(n=>[n,{half:34,north:40}])),0:{half:38,north:50},1:{half:40,north:52},2:{half:40,north:52},3:{half:36,north:46},7:{half:38,north:50},9:{half:36,north:47},4:{half:36,north:48},19:{half:40,north:52},20:{half:33,north:42},21:{half:36,north:48},22:{half:36,north:48},29:{half:38,north:50},30:{half:38,north:48},31:{half:36,north:46},10:{half:40,north:52},11:{half:37,north:48},12:{half:38,north:50},13:{half:38,north:50},14:{half:40,north:50},15:{half:37,north:49},16:{half:38,north:50},17:{half:38,north:49},18:{half:40,north:52},24:{half:38,north:50},25:{half:37,north:49},26:{half:39,north:49},27:{half:40,north:52},28:{half:36,north:50},23:{half:38,north:50},99:{half:32,north:40}}
const doors:Record<number,number>={0:-20,1:-20,2:-20,3:-20,6:-18,7:-20,9:-20,4:-20,17:-20,19:-20,20:-20,21:-20,22:-20,29:-20,30:-20,31:-20,10:-20,11:-20,12:-20,13:-20,14:-20,15:-20,16:-20,18:-20,23:-20,24:-20,25:-20,26:-20,27:-20,28:-20,5:-12,8:-15,32:-9,99:-14}
// What a course asks of its ground plan. Without a word every course comes in at the same
// corner, meets fence 1 after 20 m and turns for 43 m between two lines, and somebody who
// rides his third city thinks that he knows it. `door` is where he comes in, in metres from
// the middle, `first` the way to fence 1, and `ways` the way to a line, counted from 0:
// under 30 m he has to land turning, over 55 he rides on and pays for it.
type Asked={door?:number,first?:[least:number,most:number],ways?:Record<number,[least:number,most:number]>}
const asked:Record<string,Asked>={
 masters100:{ways:{1:[56,62],5:[26,30]}},
 masters101:{door:22,first:[32,40],ways:{2:[26,30],3:[56,62]}},
 masters102:{door:0,first:[24,30],ways:{1:[54,64],6:[26,30]}},
 masters103:{door:20,ways:{1:[28,42],7:[26,30],8:[56,64]}},
 masters104:{door:12,ways:{3:[27,30],7:[56,62]}},
 masters106:{door:14,first:[20,28],ways:{3:[26,30],8:[55,64]}},
 masters306:{door:20,first:[20,34]},gp306s:{door:20,first:[17,34]},gp306m:{door:20,first:[17,34]},challenge306:{door:20,first:[17,34]},masters306s:{door:20,first:[17,34]},
 masters107:{door:-8,ways:{1:[26,30],4:[56,62]}},
 masters109:{door:0,ways:{1:[26,30],5:[56,62]}},
 masters119:{ways:{1:[26,30],5:[56,62]}},
 masters120:{door:22,ways:{2:[56,62],4:[26,30]}},
 masters122:{door:0,ways:{1:[26,30],4:[56,62]}},
 masters129:{door:20,first:[30,38],ways:{1:[56,64],2:[26,30]}},
 masters130:{door:22,ways:{1:[26,30],5:[56,62]}},
 masters131:{door:0,ways:{1:[26,30],3:[56,62]}},
 gp100m:{door:20,ways:{1:[26,30],6:[56,62]}},
 gp101m:{door:0,ways:{1:[26,30],5:[56,62]}},
 gp102m:{first:[34,42],ways:{2:[56,62],5:[26,30]}},
 gp103m:{door:0,ways:{1:[26,30],6:[56,62]}},
 gp104m:{door:20,ways:{1:[26,30],6:[56,62]}},
 gp106m:{door:-14,ways:{5:[26,30],8:[54,64]}},
 gp107m:{door:20,ways:{1:[26,30],4:[56,62]}},
 gp109m:{door:-20,first:[17,20],ways:{1:[56,62],3:[26,30]}},
 gp119m:{door:22,first:[34,42],ways:{1:[26,30],3:[56,62]}},
 gp120m:{door:-10,ways:{1:[26,30],4:[56,62]}},
 gp122m:{door:22,ways:{2:[26,30],4:[58,66]}},
 gp129m:{door:-20,ways:{1:[56,62],3:[26,30]}},
 gp130m:{door:0,ways:{1:[26,30],5:[56,62]}},
 gp131m:{door:22,first:[30,38],ways:{1:[26,30],4:[56,62]}},
 masters110:{door:20,ways:{1:[26,30],3:[56,64]}},
 masters111:{door:0,ways:{1:[26,30],6:[56,62]}},
 masters112:{door:18,first:[22,32],ways:{1:[56,62],2:[26,30]}},
 masters113:{door:-20,ways:{1:[26,30],3:[56,62]}},
 masters114:{door:24,ways:{1:[26,30],6:[56,64]}},
 gp110m:{door:22,first:[30,38],ways:{2:[26,30],4:[56,62]}},
 gp111m:{door:20,ways:{1:[56,62],3:[26,30]}},
 gp112m:{door:4,ways:{1:[26,30],2:[26,30],5:[56,62]}},
 gp113m:{door:18,ways:{1:[56,62],4:[26,30]}},
 gp114m:{door:22,first:[22,32],ways:{2:[26,30],5:[54,62]}},
 challenge110:{door:16,ways:{3:[56,64],6:[26,30]}},
 challenge111:{door:20,ways:{4:[26,30],7:[56,62]}},
 challenge112:{door:-10,ways:{1:[26,30],8:[56,62]}},
 challenge113:{door:0,ways:{3:[54,62],6:[26,30]}},
 challenge114:{door:-18,first:[26,34],ways:{2:[26,30],4:[54,62]}},
 masters115:{door:20,ways:{1:[26,30],6:[56,62]}},
 gp115m:{door:20,ways:{3:[26,30],6:[56,62]}},
 challenge115:{door:-6,ways:{3:[26,30],6:[56,62]}},
 masters116:{door:-10,ways:{1:[26,30],2:[26,30],3:[56,62],5:[26,30],8:[26,30]}},
 gp116m:{door:16,ways:{2:[26,30],4:[26,30],5:[56,62],7:[26,30]}},
 challenge116:{door:0,ways:{2:[26,30],4:[26,30],7:[26,30],9:[26,30]}},
 masters117:{door:-22,first:[30,38],ways:{3:[26,30],6:[56,62]}},
 gp117m:{door:24,ways:{1:[26,30],4:[56,62]}},
 challenge117:{door:12,ways:{3:[26,30],6:[56,62]}},
 masters118:{door:8,ways:{1:[56,62],3:[56,62],5:[56,62],7:[26,30],8:[56,62]}},
 gp118m:{door:-14,first:[17,20],ways:{1:[56,62],2:[26,30],4:[56,62],7:[56,62]}},
 challenge118:{door:22,ways:{2:[56,62],5:[56,62],7:[26,30],9:[56,62]}},
 masters123:{door:4,first:[24,32],ways:{1:[26,30],2:[56,62]}},
 gp123m:{door:-22,ways:{1:[56,62],4:[26,30]}},
 challenge123:{door:20,ways:{3:[26,30],5:[56,62]}},
 masters116s:{door:-20,ways:{2:[26,30],6:[26,30]}},
 masters118s:{door:-20,ways:{3:[56,62]}},
 gp118s:{door:-20,ways:{1:[50,58],6:[50,58]}},
 masters124:{door:0,ways:{1:[26,30],2:[56,62]}},
 gp124m:{door:20,ways:{1:[26,30],8:[56,62]}},
 challenge124:{door:-18,ways:{3:[26,30],8:[56,62]}},
 masters125:{door:18,ways:{1:[26,30],7:[56,62]}},
 gp125m:{door:-10,ways:{1:[26,30],4:[56,62]}},
 challenge125:{door:6,ways:{1:[26,30],8:[56,62]}},
 masters324:{door:16,first:[18,26],ways:{4:[26,31]}},
 gp324m:{door:-8},
 challenge324:{door:6},
 masters300:{door:12,first:[20,30],ways:{3:[26,31],6:[56,64]}},
 gp300m:{door:-12,ways:{1:[26,31],3:[56,64]}},
 challenge300:{door:2,ways:{4:[26,31],7:[56,64]}},
 masters326:{door:18,first:[20,30],ways:{4:[26,31],6:[56,64]}},
 gp326m:{door:-10,ways:{1:[26,31],5:[56,64]}},
 challenge326:{door:4,ways:{2:[26,31],7:[54,64]}},
 masters325:{door:20,first:[18,26],ways:{1:[26,30],7:[56,64]}},
 gp325m:{door:-8,ways:{1:[26,30],4:[56,62]}},
 challenge325:{door:4,ways:{1:[26,30],8:[56,62]}},
 masters327:{door:12,first:[18,30],ways:{4:[26,31]}},
 gp327m:{door:-12,first:[18,30]},
 gp327s:{door:-12},
 masters327s:{door:-12},
 challenge327:{door:4,first:[18,30]},
 masters126:{door:-22,ways:{1:[56,62],2:[26,30],4:[56,62],6:[56,62]}},
 gp126m:{door:8,ways:{2:[56,62],3:[26,30],5:[56,62]}},
 challenge126:{door:22,ways:{2:[56,62],4:[26,30],5:[56,62],7:[56,62]}},
 masters127:{door:10,first:[28,36],ways:{1:[26,30],2:[56,62],3:[26,30],4:[56,62]}},
 gp127m:{door:-20,ways:{2:[26,30],3:[56,62],7:[26,30]}},
 challenge127:{door:-4,ways:{2:[26,30],3:[56,62],6:[56,62],10:[26,30]}},
 masters128:{door:22,ways:{2:[56,62],3:[26,30],7:[26,30]}},
 gp128m:{door:0,first:[28,36],ways:{1:[56,62],3:[26,30]}},
 challenge128:{door:-20,first:[20,28],ways:{3:[26,30],4:[56,62]}},
 gp126s:{door:-20,ways:{1:[48,58],4:[48,58]}},
 masters126s:{door:-20,ways:{3:[56,62]}},
 masters127s:{door:-20,ways:{3:[26,30],4:[56,62]}},
 gp127s:{door:-20,ways:{2:[26,30],3:[48,58]}},
 // Aachen in its real size: they come in on the right, by the lane beside the tower of the judges.
 masters301:{door:42,first:[24,34],ways:{2:[26,32],3:[58,72]}},
 gp301s:{door:36,ways:{1:[30,48]}},
 gp301m:{door:44,ways:{1:[26,32],5:[56,70]}},
 challenge301:{door:38,first:[26,36],ways:{4:[54,70]}},
 masters301s:{door:40},
 dash301:{door:40,first:[20,32]},
 masters302:{door:7,first:[24,36],ways:{1:[54,68],6:[26,32]}},
 gp302s:{door:12,first:[22,34],ways:{1:[30,48]}},
 gp302m:{door:-3,first:[24,36],ways:{1:[26,32],5:[56,70]}},
 challenge302:{door:9,first:[24,36],ways:{4:[54,70]}},
 masters302s:{door:11,first:[22,34]},
 dash302:{door:7,first:[20,32]},
 // Dublin: beside the clock tower, with the old bank on their left.
 masters303:{door:24,first:[24,38],ways:{1:[28,44],8:[56,72]}},
 gp303s:{door:25,first:[22,36],ways:{1:[30,48]}},
 gp303m:{door:24,first:[24,38],ways:{1:[26,34],6:[56,72]}},
 challenge303:{door:25,first:[24,38],ways:{4:[54,72]}},
 masters303s:{door:24,first:[22,36]},
 // Hickstead: the long way goes round the island with the pond, and never near the bank.
 masters310:{door:8,first:[24,38],ways:{1:[26,40],7:[54,70]}},
 gp310s:{door:8,first:[22,36],ways:{1:[28,46]}},
 gp310m:{door:8,first:[24,38],ways:{1:[26,36],5:[54,70]}},
 challenge310:{door:8,first:[24,38],ways:{4:[54,72]}},
 masters310s:{door:8,first:[22,36]},
 // Hamburg: out of the arch into the open middle, down the side of the stand and back between the wall and the planks.
 masters314:{door:-7,first:[24,38],ways:{1:[26,40],7:[54,70]}},
 gp314s:{door:-7,first:[22,36],ways:{1:[28,46]}},
 gp314m:{door:-7,first:[24,38],ways:{1:[26,36],5:[54,70]}},
 challenge314:{door:-7,first:[24,38],ways:{4:[54,72]}},
 masters314s:{door:-7,first:[22,36]},
 // St. Gallen: in at the corner under the oaks, across to the stand and round the whole of the square.
 masters316:{door:46,first:[24,38],ways:{1:[26,40],7:[54,70]}},
 gp316s:{door:46,first:[22,36],ways:{1:[28,46]}},
 gp316m:{door:46,first:[24,38],ways:{1:[26,36],5:[54,70]}},
 challenge316:{door:46,first:[24,38],ways:{4:[54,72]}},
 masters316s:{door:46,first:[22,36]},
 masters328:{door:-9},gp328s:{door:9},gp328m:{door:0},challenge328:{door:-9},masters328s:{door:4},
 masters329:{door:12},gp329s:{door:-4},gp329m:{door:14},challenge329:{door:4},masters329s:{door:10},
 masters330:{door:-13,first:[17,34]},gp330s:{door:-13,first:[17,34]},gp330m:{door:-13,first:[17,34]},challenge330:{door:-13,first:[17,34]},masters330s:{door:-13,first:[17,34]},
 masters331:{door:-25,first:[20,34]},gp331s:{door:-25,first:[20,34]},gp331m:{door:-25,first:[20,34]},challenge331:{door:-25,first:[20,34]},masters331s:{door:-25,first:[20,34]},
 masters319:{door:5.5,first:[20,34],ways:{5:[44,56]}},
 gp319s:{door:5.5,first:[18,34]},
 gp319m:{door:5.5,first:[22,34],ways:{3:[26,33],6:[44,56]}},
 challenge319:{door:5.5,first:[20,32],ways:{3:[26,33],8:[44,58]}},
 masters319s:{door:5.5,first:[20,36]},
 masters321:{door:-16,first:[16,30]},gp321s:{door:-16,first:[16,30]},gp321m:{door:-16,first:[16,30]},challenge321:{door:-16,first:[16,30]},masters321s:{door:-16,first:[16,30]},dash321:{door:-16,first:[16,30]},
 masters320:{door:14,first:[16,30]},gp320s:{door:14,first:[16,30]},gp320m:{door:14,first:[16,30]},challenge320:{door:14,first:[16,30]},masters320s:{door:14,first:[16,30]},dash320:{door:14,first:[16,30]},
 masters322:{door:35.5,first:[20,36]},gp322s:{door:35.5,first:[18,36]},gp322m:{door:35.5,first:[20,36]},challenge322:{door:35.5,first:[20,36]},masters322s:{door:35.5,first:[20,36]},
 masters323:{door:23,first:[20,36]},gp323s:{door:23,first:[18,34]},gp323m:{door:23,first:[20,36]},challenge323:{door:23,first:[20,36]},masters323s:{door:23,first:[20,36]}
}
const doorOf=(d:Design,site:number)=>asked[d.id]?.door??doors[site],firstOf=(d:Design)=>asked[d.id]?.first??[17,26]
// Half a fence with its uprights, how near the way may come to the middle and to the end of a fence it does not jump,
// how near two may stand, and
// the shortest turn. A ring that is hardly wider than a hall is built closer than a field.
const closeness=(d:Design)=>d.short?{wing:2.7,once:2.6,clear:1.3,apart:6.2,slim:9.2}:{wing:3.1,once:4.7,clear:1.9,apart:7.6,slim:10}
// The part of its ring that a course may use, by its name: all of it in a ring of its real size.
export const ringOf=(id:string):{half:number,north:number,outline?:readonly Corner[]}=>drawnFor(id)??box[Number(/\d+/.exec(id)?.[0])%100]
// How far a point lies outside of what is left `m` metres inside of the rail. In a ring that is no rectangle, such as the
// quay in Monaco, a horse comes nearer to the rail and turns shorter, as the real ones do there.
// What stands in the ring all year, a bandstand or a tree, keeps the way and the uprights clear of it too.
const stands=(id:string)=>{const f=drawnFor(id);return f&&(f.keep??f.isles??standing[Number(/\d+/.exec(id)?.[0])%100])||[]}
const beyond=(id:string,x:number,y:number,m:number,south:number)=>{const f=drawnFor(id);let s=0;if(!f?.keep&&!f?.isles)for(const [a,b,r] of stands(id))s+=max(0,r+(m>2?2.4:1.2)-hypot(x-a,y+b));if(f?.outline)return s+max(0,m+(m>2?.2:1)-min(open(f,x,-y),roomAt(f,x,-y)));const {half,north}=ringOf(id);return s+max(0,abs(x)-(half-m))+max(0,y-(north-m))+max(0,-south-y)}
const middle=(id:string,y:number)=>{const f=drawnFor(id);if(!f?.outline)return 0;let lo=99,hi=-99;for(let x=-70;x<70;x+=.5)if(inside(f,x,-y)>0){lo=min(lo,x);hi=max(hi,x)}return lo<hi?(lo+hi)/2:0}
export type Look={cost:number,why:Record<string,number>}
const indexOf=(c:Course)=>{let k=0;return c.g.map((g,i)=>{if(!i)return 0;let best=k,least=Infinity;for(let j=k;j<c.route.length;j++){const d=near(c.route[j],g.p);if(d<least-1e-9){least=d;best=j}if(least<.01&&d>3)break}return k=best})}
// How the way turns: radians to the right and to the left.
export function hands(c:Course){let right=0,left=0;for(let i=2;i<c.route.length;i++){const [a,b,d]=[c.route[i-2],c.route[i-1],c.route[i]],t=(b[0]-a[0])*(d[1]-b[1])-(b[1]-a[1])*(d[0]-b[0]),m=t/max(1e-9,len(a,b)*len(b,d));if(m>0)left+=m;else right-=m}return {right,left}}
export function judge(c:Course,d:Design,p:Drawn,site:number,target:number,every=.45,begun=false):Look{
 const ring=drawnFor(d.id),{north,outline}=ringOf(d.id),free=!!outline,why:Record<string,number>={},{wing,once,clear,apart,slim}=closeness(d),bow=roomOf(d).curve[0]+roomOf(d).curve[1],add=(k:string,v:number)=>{if(v>0)why[k]=(why[k]??0)+v}
 const route=c.route,count=route.length,X=new Float64Array(count),Y=new Float64Array(count);let rail=0
 for(let i=0;i<count;i++){const x=X[i]=route[i][0],y=Y[i]=route[i][1];rail+=beyond(d.id,x,y,3.4,55)}
 add('rail',60*every*rail)
 const at=indexOf(c),f=c.g.slice(1,-1)
 f.forEach((g,i)=>{
  for(const s of [-1,1]){const x=g.p[0]+s*wing*g.d[1],y=g.p[1]-s*wing*g.d[0];add('wing',200*beyond(d.id,x,y,.8,56))}
  for(let j=i+1;j<f.length;j++)if(!f[j].part||f[j].part===1||f[j].num!==g.num)add('close',60*max(0,apart-near(g.p,f[j].p)))
  // Everybody passes a fence once. Otherwise the way stays clear of its uprights.
  const own=at[i+1],reach=6/every+g.l*2,[px,py]=g.p,[dx,dy]=g.d
  let n=0,by=false,blocked=0
  for(let k=0;k<count;k++){
   const x=X[k]-px,y=Y[k]-py,h=x*x+y*y
   if(h>49){by=false;continue}
   if(h<once*once){if(!by)n++;by=true}else by=false
   if(abs(k-own)<reach)continue
   const u=max(0,abs(x*dy-y*dx)-wing),v=x*dx+y*dy;blocked+=max(0,clear-sqrt(u*u+v*v))
  }
  add('blocked',30*every*blocked);add('twice',220*(n-1))
 })
 // Between two lines: a curve has its strides, everything else is a turn that is no longer than it must be.
 let e=0
 d.lines.forEach((row,i)=>{
  const from=e;e+=row.length;const metres=length(c.route.slice(at[from],at[from+1]+1))-(i?c.g[from].l:0),[r]=p.turns[i],bend=row[0].bend
  if(bend){add('sharp',9*max(0,slim+3-r));add('straight',60*max(0,.5-(whole[bend-1]-bow)/r))}
  else if(i&&asked[d.id]?.ways?.[i]){const [least,most]=asked[d.id].ways![i];add('way',6*max(0,metres-most)+6*max(0,least-metres));add('tight',10*max(0,(most<30?slim+.2:slim+1)-r))}
  else if(i){add('bare',1.2*max(0,metres-43)+4*max(0,metres-56));add('hurry',20*max(0,(d.short?22:27)-metres));add('tight',10*max(0,slim+1-r))}
  else {add('door',10*max(0,abs(p.at[0][0]-doorOf(d,site))-5));const [least,most]=firstOf(d);add('first',5*max(0,least-metres)+3*max(0,metres-most))}
 })
 if(begun)return {cost:Object.values(why).reduce((a,b)=>a+b,0),why}
 const {right,left}=hands(c);add('hand',5*max(0,abs(right-left)-2*PI));add('loops',3*max(0,right+left-d.lines.length*2.3))
 add('length',.8*max(0,abs(c.len-target)-6))
 const [x,y]=c.g.at(-1)!.p,[u,v]=c.g.at(-1)!.d;{const go=free?9:14;add('pull up',30*beyond(d.id,x+go*u,y+go*v,2,57))}
 // The whole ring is used: three fences at least in each of its six parts would be too much, so an even spread.
 if(!free)for(const g of f)add('stair',8*max(0,min(11-abs(g.p[0]),g.p[1]-(north-10))))
 const cells=Array(6).fill(0);for(const g of f)cells[(g.p[0]>middle(d.id,g.p[1])?3:0)+min(2,max(0,Math.floor((g.p[1]+54)/(north+54)*3)))]++
 for(const n of cells)add('empty',7*max(0,1.5-n)+2*max(0,n-5))
 return {cost:Object.values(why).reduce((a,b)=>a+b,0),why}
}
// The lines as numbers for draw.cpp, and what it found as plans, best first.
export function search(d:Design,site:number,target:number,seed:number,width=1500,tries=60000):{plan:Drawn,cost:number,why:Record<string,number>}[]{
 const {half,north}=ringOf(d.id);let num=0
 const keep=stands(d.id),b_=ringOf(d.id),rim=b_.outline??(keep.length?[[-b_.half-1,60],[-b_.half-1,-b_.north-1],[b_.half+1,-b_.north-1],[b_.half+1,60]] as const:[]),text=[[half,north,target,doorOf(d,site),d.lines.length],[rim.length,...rim.flatMap(([x,z])=>[x,-z]),...rim.length?[keep.length,...keep.flatMap(([x,z,r])=>[x,-z,r])]:[],d.short?1:0],...d.lines.map((row,i)=>{const at=stations(row),b=row[0].bend,[least,most]=i?asked[d.id]?.ways?.[i]??[d.short?22:27,43]:firstOf(d);return [row.length,b??0,row[0].part?1:0,b?whole[b-1]+(row[0].more??0)-roomOf(d).curve[0]-roomOf(d).curve[1]:0,least,most,...row.flatMap((f,k)=>{if(!f.part||f.part===1)num++;return [at[k],f.l??0,num]})]})].map(r=>r.join(' ')).join('\n')
 const out=execFileSync(tool(),[seed,width,tries].map(String),{input:text,encoding:'utf8'}),f=(x:number,m=100)=>Math.round(x*m)/m
 return out.trim().split('\n').map(l=>{
  const v=l.split(' ').map(Number).slice(1),plan:Drawn={at:[],turns:[]}
  for(let i=0;i<v.length;i+=6){plan.at.push([f(v[i]),f(v[i+1]),f(((v[i+2]%360)+360)%360,1000)]);plan.turns.push([f(v[i+3]),v[i+4] as 1|-1,v[i+5] as 1|-1])}
  plan.at[0][2]=0;const c=draw(d,plan);return {plan,...c?judge(c,d,plan,site,target):{cost:1e9,why:{}}}
 }).sort((a,b)=>a.cost-b.cost)
}
let built=''
function tool(){if(!built){built=join(tmpdir(),'draw-courses-'+process.pid);execFileSync('g++',['-O3','-march=native','-ffast-math','-o',built,fileURLToPath(new URL('./draw.cpp',import.meta.url))]);process.on('exit',()=>rmSync(built,{force:true}))}return built}
if(process.argv[1]?.endsWith('draw.ts')){
 const [,,id,metres,seeds='1',width,tries]=process.argv,site=Number(/\d+/.exec(id)![0])%100,d=designs[site].find(q=>q.id===id)!
 for(const x of seeds.split(',')){const t=Date.now();for(const q of search(d,site,+metres,+x,width?+width:undefined,tries?+tries:undefined)){const c=draw(d,q.plan);console.log(JSON.stringify({id,seed:+x,cost:q.cost,len:c?.len,why:q.why,plan:q.plan}));console.error(id,x,q.cost.toFixed(1),c?.len.toFixed(0),(Date.now()-t)/1000+' s',JSON.stringify(q.why,(k,v)=>typeof v==='number'?+v.toFixed(1):v))}}
}
