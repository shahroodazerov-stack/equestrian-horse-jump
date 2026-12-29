import {digs,drags} from './plough'
import type {Hit} from '../impacts'
import {hoofTake} from '../impacts'
import {mix,type Takes} from './takes'
import type {Answer} from './answers'
import {his,nobody} from './lungs'
// What a hit sounds like in recorded takes. `level` is the loudness in dB that a
// hit of level 1 has in the mix, whatever the take was recorded at. Hooves stay
// where the computed ones were. The rail stands well above them: a knock is
// 5 to 12 dB over a galloping hoof, a rub 3 to 6. A second layer from the same
// group asks for its take at a fraction later, so that it gets another one.
export type Layer={group:string,take:number,level:number,rate:number,after:number,cut?:number,pan?:number}
// A number from 0 to 1 that belongs to a moment, for what varies on its own.
const near=(at:number)=>(mix(at*3+11)>>>8)%1024/1023
const ratio=(v:number)=>20*Math.log10(Math.max(.001,v))
export function layers(h:Hit,takes:Takes):Layer[]{
 const at=h.tick*8+(h.limb&3)+(h.back?4:0),{kind,rate}=h,f=h.force??.5
 if(kind==='wood'){
  // A hoof that meets a rail on its way down, and one that hits hard and is lucky.
  if(h.how==='tap')return [{group:'knock',take:takes.pick('knock',at,5),level:-15,rate,after:0,cut:1900}]
  if(h.how==='rap')return [{group:'knock',take:takes.pick('knock',at,5,Math.round(8*f)),level:-9.5+2*f,rate:rate*1.04,after:0,cut:2600+5000*f},
   {group:'rattle',take:takes.pick('rattle',at,12),level:-5.5,rate,after:.02}]
  // The poles of the newest ridings: the leg alone, and what the pole does then comes by itself.
  // A brush is all horn on paint. The more it takes, the more of the timber speaks.
  if(h.how==='hit')return [{group:'rub',take:takes.pick('rub',at,12),level:-5-5*f*f,rate,after:0,cut:2800+6000*f},
   {group:'knock',take:takes.pick('knock',at,5,Math.round(11*f)),level:-13+7*f,rate:rate*(h.flat?.88:1),after:0,cut:1500+7500*f}]
  // Wood on wood, or on the coping of a wall, somewhere on its way down.
  if(h.how==='clack')return [{group:'clash',take:takes.pick('clash',at,10),level:-6,rate,after:0,cut:2600+3400*f}]
  // The heavier the blow, the deeper into the group and the more of its edge.
  if(h.down)return [{group:'knock',take:takes.pick('knock',at,5,Math.round(11*f)),level:-8+3.5*f,rate,after:0,cut:2600+9000*f}]
  // A rubbed pole stays in its cups and rocks there until it has settled.
  // Those seconds are the suspense of the sport.
  return [{group:'rub',take:takes.pick('rub',at,12),level:-7,rate,after:0,cut:2800+6000*f},
   {group:'rattle',take:takes.pick('rattle',at,12),level:-6.5-4*(1-f),rate,after:.034}]
 }
 // It drops back into its cups: one blow of dull wood with the metal round it, and the other
 // end a moment later. Both ends never lie quite the same.
 if(h.how==='seat'){
  const first=takes.pick('seat',at,16),low=h.flat?.86:1
  return [{group:'seat',take:first,level:-5,rate:rate*low,after:0,cut:1900+6500*f},{group:'seat',take:(first+5)%16,level:-9-3*near(at),rate:rate*low*.97,after:.004+.016*near(at+3),cut:1500+4500*f}]
 }
 if(kind==='cup')return [{group:'loose',take:takes.pick('loose',at,10),level:-6.5+2.5*f,rate,after:.012}]
 if(kind==='pole'){
  // A plank or a gate lies flat on the ground at once: a dull slap, and no wood that rings on.
  if(h.flat){
   const n=h.nth??0,soft=h.on==='sand'
   return [{group:'thud',take:takes.pick('thud',at,10),level:n?-12:-6,rate:1.12+.1*near(at),after:0,cut:soft?1500:2100},{group:soft?'hopsand':'hopgrass',take:takes.pick(soft?'hopsand':'hopgrass',at,8),level:n?-13:-9,rate:.8*rate,after:.004,cut:soft?900:1300},{group:soft?'drag':'brush',take:takes.pick(soft?'drag':'brush',at,14),level:-19,rate:1.1,after:.012,cut:5200}]
  }
  const n=h.nth??0,soft=h.on==='sand',list:Layer[]=[]
  if(n)list.push(soft?{group:'hopsand',take:takes.pick('hopsand',at,8),level:-8,rate,after:0}:{group:'hopgrass',take:takes.pick('hopgrass',at,8),level:-6,rate,after:0})
  else{
   list.push(soft?{group:'fallsand',take:takes.pick('fallsand',at,10),level:-11,rate:rate*1.1,after:0}:{group:'fallgrass',take:takes.pick('fallgrass',at,12),level:-10,rate,after:0})
   // It came down on another pole as well: two timbers and the ground at once.
   if(h.met)list.push({group:'clash',take:takes.pick('clash',at,10),level:-12,rate,after:.004})
  }
  if(h.last)list.push({group:soft?'rollsand':'rollgrass',take:takes.pick(soft?'rollsand':'rollgrass',at,6),level:n?-9:-20,rate,after:.07})
  return list
 }
 if(kind==='breath'){
  const {rate:own,edge,own:who}=h.lungs??nobody,one=(group:string,count:number)=>takes.pick(group,at,count,0,h.lungs?his(who,at,count):undefined)
  // Long and slow, with loose nostrils.
  if(h.how==='blow')return [{group:'blow',take:one('blow',6),level:-4,rate:own*(.92+.1*near(at)),after:.05}]
  // Air that goes in has no chest under it.
  if(h.how==='draw')return [{group:'draw',take:takes.pick('draw',at,12),level:-6+2*near(at),rate:own*(.93+.12*near(at+5)),after:0,cut:edge*(2600+3600*(h.work??.5))}]
  if(h.how==='huff')return [{group:'huff',take:one('huff',8),level:-4,rate:own*(.95+.12*near(at)),after:0}]
  if(h.how==='snort')return [{group:'snort',take:one('snort',6),level:-4,rate:own*rate,after:0}]
  if(h.how==='grunt')return [{group:'grunt',take:one('grunt',6),level:-4,rate:own*(.94+.12*near(at)),after:.05},{group:'puff',take:takes.pick('puff',at,28),level:-10,rate:.9*own,after:.07,cut:3e3*edge}]
  // Hard work opens the nostrils: brighter and longer. An easy canter is a soft huff.
  const work=h.work??.5,rough=h.rough??0
  // Tired, the air rasps on its way out.
  return [...(rough>.12?[{group:'huff',take:one('huff',8),level:-15+9*rough,rate:own*(.9+.1*near(at+2)),after:0}]:[]),{group:'puff',take:takes.pick('puff',at,28),level:-7+2.5*near(at),rate:own*(.9+.16*near(at+5))*(1.06-.1*work),after:0,cut:edge*(1900+5200*work)}]
 }
 if(kind==='leather'){
  if(h.how==='heave')return [{group:'heave',take:takes.pick('heave',at,8),level:-4,rate:.94+.12*near(at),after:0}]
  // How far it has swung decides how hard it comes back.
  if(h.how==='swing')return [{group:'swing',take:takes.pick('swing',at,12),level:-4,rate:.9+.2*near(at+1),after:0}]
  const under=h.how==='lift'?.25:h.how==='rein'?(h.pan??0)<0?.5:.625:.75,creak=(level:number,rate:number,cut:number,after=0):Layer=>({group:'creak',take:takes.pick('creak',at+under,14),level,rate:rate*(.94+.12*near(at+3)),after,cut})
  // A soft seat, low and short. One feels it more than one hears it.
  if(h.how==='lift')return [creak(-4,.78,1500)]
  // In the air the girth and the flaps stretch, long and low.
  if(h.how==='air')return [creak(-3,.77,1900),{group:'heave',take:takes.pick('heave',at+.25,8),level:-11,rate:.8,after:.05,cut:1300}]
  // It comes in every stride, so it stays under the hooves: one looks for it and finds it.
  // A leg in time is a boot that closes round him, and all of him takes it up. One
  // that comes too late or too early slaps on leather.
  if(h.how==='leg'){
   const good=h.good??0,thud:Layer={group:'thud',take:takes.pick('thud',at+under,10),level:-14-3*(1-good),rate:(1.3-.45*good)*(.96+.08*near(at)),after:0,cut:2600-1900*good}
   return good>.5?[thud,{group:'heave',take:takes.pick('heave',at+.25,8),level:-16.5,rate:.86,after:.02,cut:1300}]:[thud,creak(-9,1.35,5200,.01)]
  }
  // The rider himself: a tongue, and a flat hand on the neck.
  if(h.how==='cluck')return [{group:'cluck',take:takes.pick('cluck',at,6),level:0,rate:.97+.06*near(at+3),after:h.late??0}]
  if(h.how==='pat')return [{group:'pat',take:takes.pick('pat',at+under,8),level:0,rate:.94+.10*near(at+4),after:0}]
  // He throws his head up against the hand: the bit and all its rings.
  if(h.how==='caught')return [{group:'ring',take:takes.pick('ring',at+under,14),level:-3,rate:.9+.08*near(at+4),after:0},creak(-6,1.3,5200,.012)]
  // The rider comes down in the saddle.
  if(h.how==='sit')return [{group:'heave',take:takes.pick('heave',at+.25,8),level:-5,rate:.88+.08*near(at),after:0},{group:'thud',take:takes.pick('thud',at+under,10),level:-10,rate:1.15,after:.006,cut:900}]
  // The rider is pushed into the front of the saddle, and it takes the weight back when he stands.
  if(h.how==='brace')return [creak(-5,.86,2600,digs),{group:'heave',take:takes.pick('heave',at+.25,8),level:-4,rate:.84,after:h.late??0,cut:2600}]
  // Two straps that carry weight: a low dry creak, longer the more it is, and the bit that lies hard against his mouth.
  if(h.how==='strain')return [creak(-7,1.02,3000+2200*f),{group:'ring',take:takes.pick('ring',at+under,14),level:-17-4*near(at)**2,rate:.86+.08*near(at+4),after:.012}]
  // Thin leather, and the bit moves in his mouth.
  if(h.how==='rein')return [creak(-8,1.22,5200),{group:'ring',take:takes.pick('ring',at+under,14),level:-14-5*near(at)**2,rate:.94+.1*near(at+4),after:.03}]
  const list:Layer[]=[{group:'creak',take:takes.pick('creak',at,14),level:-3-7*near(at),rate:rate*(.92+.16*near(at+3)),after:.01,cut:h.landed?undefined:3600}]
  if(h.landed)list.push({group:'iron',take:takes.pick('iron',at,6),level:-5-5*near(at+1),rate:.94+.12*near(at+2),after:.045})
  return list
 }
 // Every ring lies differently each time, and on some strides hardly speaks.
 // Irons, rings and buckles, all of them and not together.
 if(kind==='buckle'&&h.how==='loose')return [0,1,2].map(k=>({group:k===1?'iron':'ring',take:takes.pick(k===1?'iron':'ring',at+.25*k,k===1?6:14),level:6-3*k,rate:.92+.16*near(at+k),after:[0,.035,.075][k]+.02*near(at+7+k)}))
 if(kind==='buckle')return [{group:'ring',take:takes.pick('ring',at,14),level:10-12*near(at)**2,rate:.9+.2*near(at+4),after:.012}]
 if(kind==='scuff'&&h.how){
  const sand=h.on==='sand',thud=(level:number,rate:number,cut:number,after=0):Layer=>({group:'thud',take:takes.pick('thud',after?at+.25:at,10),level,rate:rate*(.96+.08*near(at)),after,cut})
  // The ground that goes with it.
  const torn=(level:number,after:number,part=.1875):Layer=>({group:sand?'drag':'brush',take:takes.pick(sand?'drag':'brush',at+part,14),level,rate:.9+.1*near(at+2),after,cut:4200})
  if(h.how==='scrape')return [{group:sand?'scrapesand':'scrape',take:takes.pick('scrape',at,8),level:-5,rate:.95+.1*near(at),after:0}]
  if(h.how==='skid')return [{group:sand?'skidsand':'skid',take:takes.pick('skid',at,6),level:-5,rate:.95+.1*near(at),after:0}]
  // One long scrape, lower and duller the slower he gets, and then his whole weight comes
  // forward again onto feet that stand.
  if(h.how==='plough'){
   const long=h.late??.4,one=(i:number)=>i%2?takes.pick('scrape',at+i/16,8):takes.pick('skid',at+i/16,6)
   return [...drags(long).map(({after,slow},i):Layer=>({group:i%2?(sand?'scrapesand':'scrape'):sand?'skidsand':'skid',take:one(i),level:-5-9*slow,rate:1-.24*slow,after,cut:6500-4300*slow})),
    thud(-6,.84,900,long),torn(-15,long+.02,.4375)]
  }
  // Half a ton of horse: the recordings are of a person, so slower, and under them the ground itself. The saddle and the irons go with it.
  if(h.how==='fell'){
   const q=f,level=-9*(1-q)
   return [{group:sand?'fallensand':'fallen',take:takes.pick('fallen',at,5),level:level-3,rate:.70+.06*near(at),after:0},thud(level-1,.62,420+500*q),thud(level-7,.86,1500,.012),torn(level-9,.02),
    {group:'heave',take:takes.pick('heave',at+.25,8),level:level-9,rate:.82,after:.015},...(q>.5?[{group:'iron',take:takes.pick('iron',at,6),level:-15,rate:.9,after:.05} as Layer]:[])]
  }
  // Against a fence that stands where it stands: a log or a table rings once, deep and short, brush tears, a wall and a bank only take it.
  if(h.how==='struck')return [thud(0,.66,900),thud(-6,.95,2600,.006),torn(h.flat?-3:-14,.01),
   ...(h.met?[{group:'knock',take:takes.pick('knock',at,5,11),level:-3,rate:.58,after:0,cut:3200},{group:'clash',take:takes.pick('clash',at,10),level:-12,rate:.6,after:.02,cut:2000}] as Layer[]:[])]
  if(h.how==='body')return [{group:sand?'fallensand':'fallen',take:takes.pick('fallen',at,5),level:-4,rate:.96+.06*near(at),after:h.late??0}]
  // The knee gives, and the ground takes what the leg did not.
  if(h.how==='stagger')return [thud(-7,.96,2400),torn(-13,.03)]
  // Both hind feet drive into the ground, or all of him comes down on it. Deep and
  // without an edge.
  const q=h.good
  if(q===undefined)return h.how==='push'?[thud(-8,1.04,1100),torn(-19,.05)]:[thud(-7,.9,800),torn(-20,.03)]
  // The better it was, the more the two feet are one, and the deeper and the
  // cleaner. A bad one is two feet, a harder edge and torn ground.
  if(h.how==='push')return [thud(-8+2*q,1.12-.22*q,1500-800*q),...(q<.6?[thud(-10-4*q,1.2,1700,.05+.05*(1-q))]:[]),
   // When all of it is there the push is felt more than heard, and dry: no ground flies.
   ...(q>.7?[{...thud(-9+6*(q-.7),.75,300,.004),take:takes.pick('thud',at+.5,10)}]:[torn(-14-9*q,.05)])]
  return [thud(-5.5-2.5*q,1-.16*q,1500-850*q),torn(-15-8*q,.03)]
 }
 if(kind==='scuff'){
  const turf=h.turf||(h.grassMix??0)>.5
  return [{group:turf?'brush':'drag',take:takes.pick(turf?'brush':'drag',at,14),level:turf?-3:-5,rate:rate*(.95+.17*near(at)),after:0,cut:h.light?3400:5200}]
 }
 // The splash itself, the drops that come down again, and him under it.
 if(h.how==='plunge'){
  const one=takes.pick('plunge',at,3)
  return [{group:'plunge',take:one,level:-3,rate:.86+.08*near(at),after:0},{group:'plunge',take:(one+1)%3,level:-13,rate:1.12,after:.16,cut:7000},{group:'thud',take:takes.pick('thud',at+.5625,10),level:-9,rate:.8,after:0,cut:500}]
 }
 // A pole that falls flat into five centimetres of water: a wide slap, then the drops. Two takes of a hoof in it, one slow and one quick.
 if(h.how==='slap'){const one=takes.pick('hoof',at,16);return [{group:'water',take:one,level:-5,rate:.80+.06*near(at),after:0,cut:7000},{group:'water',take:(one+5)%16,level:-9,rate:1.24,after:.03}]}
 const foot=kind==='grass'||kind==='earth'||kind==='sand'||kind==='water'
 if(!foot)return []
 // The engine has its own order for the feet. It can only repeat itself across
 // a pause, a halt or a long flight.
 const take=takes.pick('hoof',at,16,0,hoofTake(h.tick,h.limb)),other=(m:number,k:number)=>(take*m+k)&15
 if(h.base==='bridge')return [{group:'wood',take,level:-10,rate:rate*1.03,after:0}]
 if(h.base==='road')return [{group:'road',take,level:-12,rate:rate*1.03,after:0}]
 if(kind==='water')return [{group:'water',take,level:-9.5,rate,after:0}]
 // A foot set down gently, or one that is just unloading, has no edge to it.
 const {deep=0,dull=0,hard=0}=h,w=h.wet??0,list:Layer[]=[]
 // Weight that falls on a forefoot has no spring in it.
 const cut=h.light?3200:h.beat===1?2700:h.rolling&&h.beat!==3?2400:dull>.25?6200-3400*dull:h.beat===2?5200:undefined
 if(kind==='sand')list.push({group:'sand',take,level:-13.5-4*w,rate:rate*1.03,after:0,cut})
 else{
  // A packed track is turf without the grass, with a little loose grit on it.
  const bare=kind==='earth'?1-(h.grassMix??0):0
  list.push({group:'turf',take,level:-13.5-.6*bare-4*w,rate:rate*(1.04-.05*bare),after:0,cut:bare?Math.min(cut??9e3,7000-5200*bare):cut})
  // Woodchip gives, so the step loses its edge, and it rustles. Grit crunches.
  if(h.spread===1){list[0].cut=Math.min(list[0].cut??9e3,1900);list.push({group:'brush',take:takes.pick('brush',at+.25,14),level:-17,rate:.82,after:.004,cut:4200})}
  else if(h.spread)list.push({group:'sand',take:other(5,9),level:-14,rate:rate*1.22,after:0,cut:9500},{group:'drag',take:takes.pick('drag',at+.25,14),level:-19,rate:1.2,after:.012,cut:8000})
  if(bare)list.push({group:'sand',take:other(7,3),level:-21+ratio(bare),rate:rate*1.12,after:0,cut})
 }
 // Under the step what the whole horse does: a soft drum when he pushes, a flat blow
 // when he falls on his forehand.
 const body=(level:number,rate:number,cut:number):Layer=>({group:'thud',take:takes.pick('thud',at+.5,10),level,rate:rate*(.96+.08*near(at)),after:0,cut})
 if(deep>.12)list.push(body(-16+ratio(deep),.8,420));if(dull>.2)list.push(body(-17+ratio(dull),1.02,1300))
 // And in a hurry everything flies.
 if(hard>.2)list.push({group:kind==='sand'?'drag':'brush',take:takes.pick(kind==='sand'?'drag':'brush',at+.5,14),level:-21+ratio(hard),rate:1.15,after:.01,cut:6500})
 if(w>.02)list.push({group:'wet',take:other(5,6),level:-13.5+ratio(w),rate:rate*(kind==='sand'?1.08:1),after:.003,cut})
 return list
}
// The stand answers from both sides, with different people on each. The bigger
// it is the more takes, and behind a big one the mass of a stadium.
export function chorus(x:Answer,takes:Takes):Layer[]{
 // Hands and voices of their own length, see burst() in ovation.ts.
 if(x.kind==='cheer'||x.kind==='stir')return []
 const at=x.tick*8,groan=x.kind==='groan',r=(k:number)=>(Math.imul(x.tick+k*37,2654435761)>>>0)%1000/1000
 const level=-22+18*Math.log10(x.size)+(groan?ratio(.4+.6*x.force):-3+ratio(.55+.45*x.force))-(x.again?7:0),cut=5400-1500*x.size
 // An ooh comes from behind the whole ring at once, low, under everything else.
 if(x.kind==='ooh'){
  const o=takes.pick('ooh',at,8),soft=-33+16*Math.log10(x.size)+ratio(.5+.5*x.force)
  return [{group:'ooh',take:o,level:soft,rate:.95+.1*r(1),after:0,cut,pan:-.45},{group:'ooh',take:(o+3)%8,level:soft-1.5,rate:.92+.1*r(2),after:.05+.09*r(3),cut,pan:.5}]
 }
 // Only those who sit nearest have seen it. They are near, however big the stand.
 if(x.few)return [{group:'gasp',take:takes.pick('gasp',at,10),level:-29+6*x.force,rate:.98+.08*r(1),after:0,cut,pan:.4*x.few}]
 // Never the same people on two sides of the ring.
 const first=takes.pick(x.kind,at,10)
 const one=(k:number,pan:number,less:number,after:number):Layer=>({group:x.kind,take:(first+3*k)%10,level:level-less,rate:.96+.08*r(k),after,cut,pan})
 const list=[one(0,-.5,2,0),one(1,.55,3,.03+.08*r(5))]
 if(x.size>.6)list.push(one(2,-.05,5,.06+.1*r(6)))
 if(groan&&x.size>.35)list.push({group:'mass',take:takes.pick('mass',at,5),level:level-9+8*x.size,rate:.97+.06*r(7),after:.05,cut,pan:.1})
 return list
}
