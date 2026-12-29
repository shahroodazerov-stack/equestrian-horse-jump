// Who sits there when one rides past. Every guest has a card for far away, and a body for near. The bodies are people of
// the Rocketbox library in photographed clothes (crowd-scans.ts), forty-seven of them: here each guest gets the one that
// goes with the card, the weather and the place, in the shirt of the card or in the own one, and never the one who sits
// two seats away. What somebody keeps on goes back to the card, so that the colours stay when the one becomes the other.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {men} from './crowd-cloth'
import type {Guest} from './crowd-parties'
import {pairFrom} from './crowd-parties'
import {crownOf,publicNames,wornBy,type ScanName} from './crowd-scans'
import {bared} from './crowd-bodies'
import {alike,colourFor,coolness,dressOf,hotLegs,indoors,kitOf,placeOf} from './crowd-wardrobe'

const {hypot,min,max,floor,sin,abs}=Math
const part=(x:number)=>x-floor(x)
// From how warm to how cool a day somebody would come like this (coolness in crowd-wardrobe.ts), and how often the
// clothes are the own ones: a print or a check says who it is, so it comes seldom twice.
type One={of:'m'|'w'|'k',from:number,to:number,own:number,face?:'a'|'b',smart?:1,legs?:0}
const folk:Partial<Record<ScanName,One>>={
 b01:{of:'m',from:.6,to:3,own:.8,smart:1},b02:{of:'m',from:.6,to:3,own:.7,face:'a',smart:1},b04:{of:'m',from:.4,to:2.4,own:.6,smart:1},b05:{of:'m',from:.8,to:3,own:.8,face:'b',smart:1},b06:{of:'m',from:0,to:1.8,own:.35},b07:{of:'m',from:.3,to:2,own:.6},
 m01:{of:'m',from:0,to:.9,own:.5},m02:{of:'m',from:1,to:3,own:.4},m03:{of:'m',from:1.1,to:3,own:.7,smart:1},m04:{of:'m',from:1.3,to:3,own:.6,face:'b'},m05:{of:'m',from:.9,to:2.6,own:.5},m06:{of:'m',from:.5,to:2.2,own:.35},m07:{of:'m',from:1.2,to:3,own:.6,smart:1},m08:{of:'m',from:0,to:1.7,own:.45},m09:{of:'m',from:0,to:1.1,own:.4,face:'a'},m10:{of:'m',from:.8,to:2.6,own:.3,face:'a'},m11:{of:'m',from:0,to:1.5,own:.4},m12:{of:'m',from:.2,to:2.4,own:.6,face:'b'},m13:{of:'m',from:1.2,to:3,own:.6},m14:{of:'m',from:0,to:1.8,own:.4},m16:{of:'m',from:0,to:1.2,own:.3},m17:{of:'m',from:1,to:2.8,own:.3,face:'b'},m20:{of:'m',from:.9,to:2.8,own:.4},
 f01:{of:'w',from:0,to:1.2,own:.3},f02:{of:'w',from:.5,to:2.4,own:.5},f03:{of:'w',from:0,to:.7,own:.25,face:'a'},f04:{of:'w',from:1,to:2.8,own:.5},f05:{of:'w',from:.7,to:2.4,own:.45,smart:1},f06:{of:'w',from:.6,to:3,own:.4},f07:{of:'w',from:1.1,to:3,own:.6},f08:{of:'w',from:0,to:1.2,own:.3},f09:{of:'w',from:.8,to:2.8,own:.4},f11:{of:'w',from:.9,to:3,own:.6,face:'b',smart:1},f12:{of:'w',from:.5,to:1.6,own:.5},f13:{of:'w',from:0,to:1.3,own:.5},f14:{of:'w',from:.8,to:2.8,own:.4},f15:{of:'w',from:.3,to:2,own:.4,smart:1},f17:{of:'w',from:0,to:1,own:.25},
 p02:{of:'w',from:0,to:1.2,own:.8,face:'b',smart:1,legs:0},s02:{of:'w',from:0,to:.8,own:.4,face:'a'},w01:{of:'w',from:.8,to:3,own:.6,face:'b',smart:1},w02:{of:'w',from:1,to:3,own:.6,smart:1},w03:{of:'w',from:.8,to:2.8,own:.5,face:'a',smart:1,legs:0},w04:{of:'w',from:.7,to:3,own:.7,smart:1},
 g01:{of:'k',from:0,to:3,own:0},k01:{of:'k',from:0,to:3,own:.25},k02:{of:'k',from:0,to:1.2,own:.3,face:'b'}
}
// Who can put on the shirt of the crew: a T-shirt, a polo or a plain shirt of their own under the dye, and shoes to walk on sand. Nobody carries a pole in a skirt or on heels.
const toil:readonly ScanName[]=['m06','m08','m09','m11','m14','m16','m02','b06','f01','f17','f08'],toilCool:readonly ScanName[]=['m02','m08','m10','m14','m20','m06','b06','f14','f17','f01']
// Trousers and skirts. Half of all are blue jeans, and those the pictures have already.
const below=[0x1f2738,0x1c1e23,0x1f2738,0x2b2d33,0x8f8061,0x8b7f68,0x3c4a5e,0x2a3a55,0x565742,0xb3ab98,0x4a3b30],bright=[0xd2cdc0,0xc4b797,0x9fb0c0]
// Shorts are denim, khaki, black or white. Those who were photographed in a skirt or in shorts have bare legs already.
const shorts=[0x4a5f7d,0x33425a,0x9a8c70,0x1f2024,0x23293a,0xcfcabd,0x6b7a90,0xb3a583],legged=new Set<ScanName>(['f02','f11','f12','f15','m01','k02','p01','p02','w03','f06','m05'])
const dim=(c:number)=>.3*(c>>16&255)+.59*(c>>8&255)+.11*(c&255)<74
// Those with a flag in their hands are drawn: nobody else knows how to hold one.
const holds:Record<Guest['sheet'],number[]>={seated:[28,29,30],standing:[16,17],rail:[]}
// Hair in daylight. Four in ten keep their own.
const [black,dark,brown,chestnut,fair,blond,grey]=[0x1a1412,0x2c1f18,0x46301f,0x6a4526,0x80603a,0x80623f,0x77736e]
const manes=[dark,brown,brown,chestnut,fair,blond,dark,black],darks=[black,black,dark,dark,brown],inks=[0x120f0e,0x15110f,0x1a1513,0x1f1815,0x2c211b],greys=[0x5c5752,grey,0x918c84],northern=[brown,chestnut,fair,brown,dark,blond,fair,chestnut]
// A fishing vest, a pattern of diamonds and a mop of curls are what one remembers, and in a hall nobody goes fishing.
const loud=new Set<ScanName>(['m05','m13','m04'])
// What is on the shirt. A blouse has leaves on it, a man's shirt a check or fine stripes, a T-shirt the name of some summer on its back. In a coat nobody shows it.
const printOf=(of:One['of'],n:ScanName,cool:number,p:number,q:number)=>{if(folk[n]!.smart||cool>1.2)return 0;return of==='w'?p<.27?2:p<.35?3:p<.42?4:p<.46?1:0:of==='k'?p<.34?4:p<.42?1:0:p<.17?1:p<.25?3:p<.39?4:p<.44&&q<.7?2:0}
// White curls over the face of a boy were a wig: only these have the years for it.
const elder=new Set<ScanName>(['b04','b07','m03','m05','m07','m13','m14','m20','f08','f09','f14','f15','w02','w04'])
export function seatPublic(course:Course|undefined,list:Guest[],walkers:Guest[],has:(g:Guest)=>boolean,pairOf:(who:number)=>readonly number[]|undefined,workers:Guest[]=[]){
 const names=publicNames().filter(n=>folk[n]);if(!names.length)return
 const cool=coolness(course),dress=dressOf(course),place=placeOf(course),roof=indoors(course),sun=!roof&&!course?.night,smart=place.smart??0,hot=hotLegs(course),deep=place.dark??.3,site=course?.circuit?.site??0,gulf=stops[site].scene==='crescent'
 // In Shanghai and Tokyo most of them are at home there, whatever the card says. The library has few such faces, so not all.
 const asian=(place.who?.a??0)>.5?.6*(place.who?.a??0):0
 // The further from the weather of the day, the seldomer, and hardly anybody wears a jacket and a tie on a hot stand. Nobody is left out where nobody would be left.
 const fits=(n:ScanName)=>{const o=folk[n]!,off=cool<o.from?o.from-cool:cool>o.to?cool-o.to:0;return (off?off<.35?.35:0:1)*(o.smart?(cool<.5&&sun?.14:.45)+1.2*smart:1.05-.6*smart)*(n==='f06'?gulf?2:0:1)*(loud.has(n)?roof?.22:.6:1)}
 const pools=new Map<string,{n:ScanName,w:number}[]>(),pool=(of:One['of'],face:string)=>{const k=of+face;let p=pools.get(k);if(!p){const all=names.filter(n=>folk[n]!.of===of),own=all.filter(n=>(folk[n]!.face??'')===face);p=(own.length?own:all).map(n=>({n,w:fits(n)})).filter(o=>o.w>0);if(p.length<(face?2:4))p=(own.length>1||!face?own:all).map(n=>({n,w:.2+fits(n)}));if(!p.length)p=all.map(n=>({n,w:1}));pools.set(k,p)}return p}
 // Whoever stands among people who sit is seen from the whole ring: two in the same jersey were found ten metres apart.
 // Where many stand close together, at a rail, that can't be had and nobody looks for it.
 const stood:{x:number,z:number,n:ScanName}[]=[],/* The same for the crew: they stand on open sand in one shirt, so a face that comes twice is found across the whole ring. */hired:{x:number,z:number,n:ScanName}[]=[],feet=[...list,...walkers].filter(g=>g.stand),alone=(g:Guest)=>{let n=0;for(const o of feet)if(hypot(o.x-g.x,o.z-g.z)<5&&++n>5)return false;return true}
 // Whoever walks up the steps or along a row is somewhere else in a minute, so each of them is counted over the whole ground.
 const came=new Map<ScanName,number>(),goes=new Set(walkers)
 const cell=2.2,given=new Map<string,{x:number,y:number,z:number,n:ScanName,top:number,print:number}[]>(),key=(x:number,z:number)=>floor(x/cell)+','+floor(z/cell)
 // Fair hair is dyed where hardly anybody has it, and at any show there is a good share of grey.
 const maneOf=(n:ScanName,hair:number,of:One['of'],face:string,same:number,p:number,q:number,v:number)=>{
  if(face==='a')return p<(of==='w'?.06:.2)?grey:undefined;if(face==='b'||n==='f06')return undefined
  const native=v<deep,fair=hair>(deep>.88?11:24),north=deep<.2;if(p<(same>6.5?.46:.24)*(north&&!fair?.4:1)&&!(native&&fair))return undefined
  // On the flag side of Campo Marte a third of the picture is darker than 20 of 255, most of it hair, and its black has hardly any red.
  // The women of the library are all young in the face: hardly one of them is grey.
  return elder.has(n)&&p>(of==='w'?.90:deep>.5?.72:.55)?greys[floor(q*3)]:native?(deep>.88?inks:darks)[floor(q*5)]:(north?northern:manes)[floor(q*8)]
 }
 // Somebody within an arm's length has a shirt of that colour on.
 const beside=(x:number,y:number,z:number,c:number)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of given.get((floor(x/cell)+i)+','+(floor(z/cell)+j))??[])if(hypot(o.x-x,o.z-z,1.6*(o.y-y))<1.5&&alike(o.top,c))return true;return false}
 // Two in the same check side by side came out of one parcel.
 const twice=(x:number,y:number,z:number,k:number)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of given.get((floor(x/cell)+i)+','+(floor(z/cell)+j))??[])if(o.print===k&&hypot(o.x-x,o.z-z,1.6*(o.y-y))<1.05)return true;return false}
 const cast=(g:Guest,x:number,z:number,of:One['of'],face:string,seed:number,fine=0,busy=false):{scan:ScanName,dressed:NonNullable<Guest['dressed']>,mane?:number}=>{
  const own=part(sin(seed*37.7+x*3.1+z*1.7)*24634.6345),r=(k:number)=>part(own*(17.3+k*9.7)+k*.37),near=new Map<ScanName,number>();let same=0
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(const o of given.get((floor(x/cell)+i)+','+(floor(z/cell)+j))??[]){const d=hypot(o.x-x,o.z-z,1.6*(o.y-g.y));near.set(o.n,min(near.get(o.n)??99,d))}
  let best:ScanName|undefined,far=-99;const moves=goes.has(g),up=!!g.stand&&!busy&&!moves&&alone(g),able=busy?(cool>1.3?toilCool:toil).filter(n=>names.includes(n)&&folk[n]!.of===of).map(n=>({n,w:1})):[];(able.length?able:pool(of,face)).forEach(({n,w},i)=>{const k=w*(folk[n]!.smart?1+2*fine:1-.6*fine),v=min(near.get(n)??8,8)*(.35+.65*k)+3.4*k*part(own*7.31+i*.618)-(up?.4*max(0,24-stood.reduce((d,o)=>o.n===n?min(d,hypot(o.x-x,o.z-z)):d,99)):0)-(moves?4.5*(came.get(n)??0):0)-(busy?.3*max(0,60-hired.reduce((d,o)=>o.n===n?min(d,hypot(o.x-x,o.z-z)):d,99)):0);if(v>far){far=v;best=n;same=near.get(n)??99}})
  // The rose blouse of f05 is as pale as skin, so no dye finds it: she keeps it.
  // Those who were photographed in black have left it at home on a hot day.
  const o=folk[best!]!,mine=wornBy(best!)!,keeps=same>6.5&&r(1)<o.own*(cool<.7&&!roof?dim(mine.top)?.1:.45:1),own_=g.cloth===0xcfccc3||g.weave?colourFor(dress,cool,r(2),r(3)):g.cloth,cloth=keeps?mine.top:beside(x,g.y,z,own_)?[.382,.764,.146].map(k=>colourFor(dress,cool,part(r(2)+k),r(3))).find(c=>!beside(x,g.y,z,c))??own_:own_,short=!busy&&!fine&&!o.smart&&!legged.has(best!)&&bared(seed,hot,1)>0,jeans=!short&&r(4)<(o.legs===0?1:same>6.5?.55:.3)
  const /* Fine stripes are on a pale shirt, on mustard they were a deckchair. */drawn=busy||keeps||fine||best==='f05'?0:printOf(of,best!,cool,r(10),r(11)),other=drawn&&twice(x,g.y,z,drawn)?drawn===1?3:drawn===2?of==='w'?3:1:drawn===3?1:0:drawn,print=other===3&&min(cloth>>16,cloth>>8&255,cloth&255)<130?of==='w'?2:1:other,at=key(x,z),l=given.get(at)??[];l.push({x,y:g.y,z,n:best!,top:cloth,print});given.set(at,l);if(up)stood.push({x,z,n:best!});if(busy)hired.push({x,z,n:best!});if(moves)came.set(best!,(came.get(best!)??0)+1)
  return {scan:best!,dressed:{...(keeps||best==='f05'?{}:{top:cloth}),...(short?{bare:(of==='w'?2:1) as 1|2,legs:shorts[floor(r(6)*shorts.length)]}:jeans?{}:{legs:cool<.8&&r(5)<.24?bright[floor(r(6)*3)]:below[floor(r(6)*below.length)]}),...(print?{print}:{}),cloth},mane:maneOf(best!,mine.hair,of,face,same,r(7),r(8),r(9))}
 }
 // Those on the stairs have no card. Who comes with a child by the hand is as often a father as a mother.
 for(const g of workers){if(!g.twin||g.scan||g.gear)continue;const c=cast(g,g.x,g.z,part(g.phase*7.7)<.78?'m':'w','',g.phase,0,true),was={scan:g.scan,alt:g.alt};Object.assign(g,{scan:c.scan,dressed:{top:g.cloth,legs:g.legs??c.dressed.legs,cloth:g.cloth},mane:c.mane,alt:undefined,weave:0,wears:sun&&part(g.phase*5.3)<.66?['glasses']:undefined});if(!has(g))Object.assign(g,was,{dressed:undefined,mane:undefined})}
 for(const g of walkers){if(g.scan||g.gear)continue;const c=cast(g,g.x,g.z,kitOf(g).includes('K')?'k':part(g.phase*7.7)<.5?'m':'w','',g.phase),was={scan:g.scan,cloth:g.cloth};Object.assign(g,{scan:c.scan,dressed:c.dressed,mane:c.mane});if(!has(g))Object.assign(g,was,{dressed:undefined,mane:undefined})}
 for(const g of list){
  if(g.scan||g.job||g.gear||g.under||g.who===undefined||g.role&&g.role!=='loge'||holds[g.sheet].includes(g.who))continue
  const kit=kitOf(g),men_=men[g.sheet];if(kit.includes('G'))continue
  const seed=g.phase,face=kit.includes('a')?'a':kit.includes('b')?'b':part(seed*3.77)<asian?'a':''
  if(g.sheet==='rail'&&g.who>=pairFrom){
   const two=pairOf(g.who);if(!two)continue
   g.pair=two.map((who,k)=>{const way=(k?1:-1)*.225*g.size*(g.mirror?-1:1);return cast(g,g.x-Math.cos(g.yaw)*way,g.z+Math.sin(g.yaw)*way,men_.includes(who)?'m':'w',face,seed+k*1.7)});continue
  }
  // The library has three young ones. A second of them on his feet in the same stand is somebody grown up instead.
  const young=kit.includes('K')&&!(g.stand&&stood.some(o=>folk[o.n]!.of==='k'&&hypot(o.x-g.x,o.z-g.z)<22))
  const c=cast(g,g.x,g.z,young?'k':(kit.includes('K')?part(seed*7.7)<.5:men_.includes(g.who))?'m':'w',face,seed,+(g.role==='loge')),was={scan:g.scan,cloth:g.cloth,weave:g.weave,alt:g.alt}
  Object.assign(g,{scan:c.scan,dressed:c.dressed,mane:c.mane,cloth:c.dressed.cloth,weave:0,alt:undefined})
  if(!has(g)){Object.assign(g,was,{dressed:undefined,mane:undefined});continue}
  const q=part(seed*5.31);if(sun&&q<(cool<.8?.36:.22)&&!kit.includes('K'))g.wears=['glasses']
  if(crownOf(c.scan)>1.24)g.bareheaded=true
 }
}
