// Everything a line may lean on, worked out in one place from the course, the
// situation and the moments. A fact that is not known is left out, and then no
// line that asks for it or speaks it can be chosen.
import {label,len,terrain,type Course,type Gate} from '../../content/courses'
import {ford,jumpName,narrow} from '../../content/country'
import {fenceKind,walk,type Jump,type Moment} from './moments'
import {classOf} from './ring/classes'
import type {Situation,Weather,Went} from './situation'

export type Shape='vertical'|'oxer'|'water'|'double'|'treble'
// What went wrong at the last jump. `turn` is balance lost on the way round a
// tight turn, `early` an aid that came a stride too soon, `slow` too little
// canter for a wide fence. `deep` and `long` need rides from revision 22 on.
export type Why='turn'|'balance'|'early'|'slow'|'deep'|'long'|'fast'|'tired'|'line'|'sight'|'rider'
export type Facts={
 // The show and the class.
 // `phase` is when it is said: the first words of a class, the walk in, the ride
 // or the pause after it.
 phase?:'open'|'enter'|'ride'|'after'
 venue?:string,city?:string,land?:string,indoor?:boolean,sand?:boolean,light?:'day'|'evening'|'night',sky?:Weather,level?:number
 cls?:string,event?:string,part?:number,tall?:number,metres?:string,stage?:'first'|'second'|'jumpoff'|'only',limit?:number,efforts?:number,fences?:number
 // The course: what stands first and last, the numbers of the water and of the
 // treble, how many doubles, left and right turns, efforts in the last line.
 opens?:Shape,closes?:Shape,closeLabel?:string,water?:number,treble?:number,trebles?:number,doubles?:number,lefts?:number,rights?:number,rein?:'left'|'right',homeline?:number
 // The order and the board. `dry` is how many have gone since the last clear
 // round, `run` how many clears came one after the other, `lead` the best so far.
 pos?:number,of?:number,gone?:number,togo?:number,opener?:boolean,closer?:boolean,half?:boolean
 clears?:number,dry?:number,run?:number,fours?:number,outs?:number,leader?:string,leadHorse?:string,leadF?:number,leadT?:number,leadClear?:boolean,second?:number,late?:number,prev?:string,prevHorse?:string,prevF?:number,prevClear?:boolean,prevOut?:boolean
 // Fences by what they have cost today: the worst, the runner-up, all rails. A
 // foot in the water is no rail. `peak` is the most at one fence, shared or not,
 // `margin` how many more than at the runner-up.
 peak?:number,margin?:number,worst?:string,worstKind?:Shape,worstN?:number,worst2?:string,worst2N?:number,fallen?:number,waterN?:number,trebleN?:number,lastN?:number,firstN?:number
 // The pair.
 // `learner` is said of whoever listens.
 rider?:string,last?:string,you?:boolean,learner?:boolean,nation?:string,country?:string,home?:boolean,rank?:number,age?:number,form?:'up'|'down',wins?:number,champion?:boolean,quick?:boolean,grass?:boolean
 horse?:string,sex?:'mare'|'gelding'|'stallion',hage?:number,colour?:string,lastCity?:string,lastF?:number,lastClear?:boolean,lastOut?:boolean,lastPlace?:number,firstT?:number,firstIn?:number
 // Its last show, and how many shows the two have been to.
 farewell?:boolean,together?:number
 // The round so far. `pace` is seconds behind an even pace, below zero ahead.
 faults?:number,clean?:boolean,rails?:number,rubs?:number,stops?:number,clock?:number,pace?:number,ahead?:number,behind?:number,done?:number,left?:number,part3?:number,railAt?:string,since?:number,timeOnly?:boolean
 // The smallest room over any fence of this round in centimetres, 0 with a touch,
 // and the largest less the smallest.
 least?:number,spread?:number
 // Seconds against the leader at the same fence, both clear so far.
 up?:number,down?:number
 // At a fence where the display compares them: the same to the tenth, more or less than at the
 // last such fence, and that the other one is in front now.
 shown?:boolean,lost?:boolean,lag?:number,equal?:boolean,same?:boolean,gained?:number,shed?:number,turned?:boolean
 // Another horse in the ring: seconds behind it or ahead (−), more or less than at the fence before, whether the two are
 // next to each other, and the poles that it has down.
 other?:number,swing?:number,near?:boolean,theirs?:number
 // The last jump. `here` counts today's rails at this fence with this one.
 at?:string,num?:number,kind?:'vertical'|'oxer'|'water'|'timber'|'bank'|'brush'|'ditch',high?:number,parts?:number,first?:boolean,final?:boolean
 elem?:number,plane?:number,hind?:boolean,leg?:'near'|'off',strides?:number,walked?:number,out?:number,added?:number,hand?:'left'|'right',turn?:number,radius?:number,straight?:number
 fell?:boolean,touched?:boolean,soft?:boolean,hard?:boolean,air?:number,daylight?:boolean,why?:Why,balanced?:boolean,here?:number,before?:number,ago?:number,speed?:number,call?:'deep'|'right'|'long',saved?:boolean,centred?:boolean,big?:boolean,wide?:number
 // At the way out of a combination: nothing down in any part of it. How his pace
 // compares with the one the time allowed is measured with.
 combo?:boolean,tempo?:'quick'|'even'|'slow'
 // Against his own last jump: metres a minute, and balance. Metres of ground won
 // or lost on the measured track between the two.
 quicker?:boolean,slower?:boolean,better?:boolean,worse?:boolean,saves?:number,extra?:number,asked?:number,ridden?:number,pstrides?:number
 // Against everybody who has jumped this fence today. `usual` is what most of
 // them rode there, `alone` a count nobody else has tried.
 usual?:number,usualN?:number,alone?:boolean,tightest?:boolean,widest?:boolean,fastest?:boolean,slowest?:boolean,clearHere?:number,asPrev?:boolean,pfast?:number,pslow?:number
 // More than one down in the line just ridden, and where.
 pair?:number,ats?:string
 // The next fence. `to` is seconds until he takes off, `nturn` the degrees of
 // the turn before it, `ndist` how the distance rides, `nline` how many efforts
 // follow each other from there.
 stood?:number,duo?:1|2,lone?:boolean,nat?:string,nnum?:number,nkind?:'vertical'|'oxer'|'water'|'timber'|'bank'|'brush'|'ditch',nshape?:Shape,nhand?:'left'|'right',nturn?:number,nradius?:number,nwalk?:number,nrel?:boolean,ndist?:'long'|'short'|'fair',nfell?:number,nhigh?:number,nlast?:boolean,nline?:number,nwide?:number,nelem?:number,to?:number,nmost?:boolean,nprev?:boolean,nrow?:number,nusual?:number
 // Strides inside the next combination, and what follows on the same line after
 // the next fence: its shape, its number, the strides to it and how they ride.
 nin?:number,nin2?:number,tshape?:Shape,tnum?:number,twalk?:number,tdist?:'long'|'short'|'fair'
 // In the country. Fences have names there. `direct` is the straight way where there is
 // also a longer one, `nchoice` that the next fence has both. `tfence`, `tnarrow` and
 // `tchoice` say the same of a fence that follows it within a few strides, where nobody has
 // time to speak. `mins` is a full minute that has just gone, `rise` the metres uphill to
 // the next, `lmin` and `lsec` the time allowed.
 fence?:string,narrow?:boolean,ford?:boolean,longer?:boolean,direct?:boolean,table?:boolean,midway?:boolean,mins?:number
 nfence?:string,sfence?:string,nnarrow?:boolean,nford?:boolean,nchoice?:boolean,nditch?:boolean,rise?:number,tfence?:string,tnarrow?:boolean,tchoice?:boolean
 fordA?:number,fordB?:number,lmin?:number,lsec?:number,tmin?:number,tsec?:number
 // Later kinds: how strong, which side, and the cause.
 force?:number,side?:'left'|'right',cause?:string,stopWhy?:string
 // He has refused and has not jumped since.
 halted?:boolean
 // Fences in a row that have stayed up since she asked for three.
 kept?:number
 // The rounds before this one, and all of them with this one.
 carry?:number,lie?:number,cushion?:number,chase?:number,total?:number
 // No foot in the water since the last pole fell.
 dryfoot?:boolean
 // Over the round of the one who rides after you: where in it, whether you are in front, whether
 // he can still catch the leader after a rail, what becomes of it, and that he has come home.
 scene?:'in'|'rail'|'near'|'end',front?:boolean,chance?:'gone'|'open',close?:boolean,fate?:'takes'|'holds'|'passes'|'behind',across?:boolean
 // In the replay after the finish: what the deciding fence is shown for.
 look?:'rail'|'water'|'stop'|'touch'|'turn'|'bold'|'last'|'out'|'lost'|'short'|'quick'
 // How often he has fallen out of canter, and that he jumped this one from a trot.
 trots?:number,trot?:boolean
 // Seconds between the landing and the pole on the ground, when it rolled off that late.
 after?:number
 // The end of the round. `downAt` names every fence that fell, `root` is the
 // reason when all of them fell for the same one, `roots` how many reasons.
 downAt?:string,root?:Why,roots?:number,hinds?:boolean
 // Who rode beside him against the clock, and seconds in front of that one or behind. `cheap`:
 // the seconds of the one rail were all that was missing.
 mate?:string,mateUp?:number,mateDown?:number,tie?:boolean,cheap?:boolean
 time?:number,over?:number,under?:number,place?:number,leads?:boolean,leadBy?:number,offBy?:number,tied?:boolean,onlyLast?:boolean,onlyRail?:boolean,through?:boolean,retired?:boolean,allClear?:boolean
}
export type Key=keyof Facts

// --- The course ---------------------------------------------------------
export type Way={i:number,label:string,num:number,part:number,parts:number,kind:NonNullable<Facts['kind']>,shape:Shape,high:number,wide:number
 // To this fence from the one before: metres and strides between them, the turn
 // in degrees to the right, its tightest radius, and metres along the track.
 room:number,walked:number,turn:number,radius:number,along:number,rel:boolean,dist:'long'|'short'|'fair',line:number}
// Everybody but the player is called by the family name.
// A name that ends in a number is one that nobody has changed yet: "Rider 1".
export const family=(n:string)=>/ \d+$/.test(n)?n:n.split(' ').slice(1).join(' ')||n
const deg=180/Math.PI,joined=(w:Way)=>w.rel&&w.walked<8
export function ways(c:Course):Way[]{
 const at=[0];for(let k=1;k<c.route.length;k++)at[k]=at[k-1]+len(c.route[k-1],c.route[k])
 const list:Way[]=[];let from=0
 c.g.forEach((g,i)=>{
  if(!g.k||g.alt)return
  let j=from,best=Infinity;for(let k=from;k<c.route.length;k++){const d=len(c.route[k],g.p);if(d<best){best=d;j=k}else if(best<1&&d>12)break}
  let turn=0,radius=Infinity
  for(let k=from+4;k+4<=j;k+=4){
   const a=c.route[k-4],b=c.route[k],d=c.route[k+4],p=Math.atan2(b[0]-a[0],b[1]-a[1]),q=Math.atan2(d[0]-b[0],d[1]-b[1]),t=Math.atan2(Math.sin(q-p),Math.cos(q-p));turn+=t
   if(Math.abs(t)>1e-4)radius=Math.min(radius,len(b,d)/Math.abs(t))
  }
  const prev=list.at(-1),room=prev?len(c.g[prev.i].p,g.p)-c.g[prev.i].l:0,parts=g.part?c.g.filter(q=>q.num===g.num&&!q.alt&&q.k).length:1,walked=prev?walk(room):0,over=(room-3.6)/3.65-walked
  list.push({i,label:label(g),num:g.num,part:g.part,parts,kind:fenceKind(g),shape:parts===3?'treble':parts===2?'double':g.k===2?'water':g.l>.01&&g.k===1?'oxer':'vertical',high:Math.round(g.h*100),wide:g.l,
   room,walked,turn:turn*deg,radius,along:at[j],rel:!!prev&&Math.abs(turn*deg)<28&&room<35,dist:over>=.2?'long':over<=-.15?'short':'fair',line:1})
  from=j
 })
 // Eight strides and more are a new canter, and no longer the same line.
 for(let k=list.length-2;k>=0;k--)if(joined(list[k+1]))list[k].line=list[k+1].line+1
 return list
}
// The biggest fence that stands there. The one that builds a class of 1.55 m may stop at 1.54.
export function height(all:Way[]):Facts{
 const top=Math.max(0,...all.map(w=>w.kind==='water'?0:w.high))
 return top?{metres:(top/100).toFixed(2)}:{}
}
export function courseFacts(c:Course,all=ways(c)):Facts{
 const a=all[0],z=all.at(-1)!,turns=all.filter(w=>Math.abs(w.turn)>55),lefts=turns.filter(w=>w.turn<0).length,rights=turns.length-lefts,numbers=(s:Shape)=>new Set(all.filter(w=>w.shape===s).map(w=>w.num))
 let home=1;for(let k=all.length-1;k>0&&joined(all[k]);k--)home++
 return {opens:a.shape,closes:z.shape,closeLabel:String(z.num),...(numbers('water').size===1?{water:[...numbers('water')][0]}:{}),...(numbers('treble').size===1?{treble:[...numbers('treble')][0]}:{}),trebles:numbers('treble').size,doubles:numbers('double').size,lefts,rights,...(lefts&&rights?{}:{rein:lefts?'left' as const:'right' as const}),homeline:home,efforts:all.length,fences:z.num,limit:c.limit}
}

// --- The board ----------------------------------------------------------
export const better=(a:{faults:number,time:number,out?:boolean},b:{faults:number,time:number,out?:boolean})=>Number(!!a.out)-Number(!!b.out)||a.faults-b.faults||a.time-b.time
export const ranking=(went:readonly Went[])=>[...went].sort(better)
export function boardFacts(s:Situation,all:Way[],limit:number):Facts{
 const {went}=s,done=went.length,f:Facts={pos:s.start.pos,of:s.start.of,gone:done,togo:s.start.of-s.start.pos,opener:s.start.pos===1,closer:s.start.pos===s.start.of,half:done*2===s.start.of,
  clears:went.filter(q=>!q.out&&!q.faults).length,fours:went.filter(q=>!q.out&&q.faults===4).length,outs:went.filter(q=>q.out).length}
 let dry=0;for(let i=done-1;i>=0&&(went[i].out||went[i].faults);i--)dry++
 let run=0;for(let i=done-1;i>=0&&!went[i].out&&!went[i].faults;i--)run++
 if(done){
  f.dry=dry;f.run=run
  const prev=went[done-1],[a,b]=ranking(went)
  f.prev=family(prev.name);f.prevHorse=prev.horse;f.prevOut=!!prev.out;if(!prev.out)f.prevF=prev.faults;f.prevClear=!prev.out&&!prev.faults
  if(!a.out&&s.class.placed!==false){f.leader=family(a.name);f.leadHorse=a.horse;f.leadF=a.faults;f.leadT=a.time;f.leadClear=!a.faults
   if(b&&!b.out&&b.faults===a.faults)f.second=Math.round((b.time-a.time)*100)/100}
  f.late=went.filter(q=>!q.out&&q.time>limit).length
 }
 if(s.timed)for(const k of ['clears','fours','outs','dry','run','prevClear'] as const)delete f[k]
 // Rails at each element. A fence only leads the list when it leads alone.
 const {falls}=s;if(!falls)return f
 const n=all.filter(w=>w.kind!=='water').map(w=>({w,n:falls[w.i]??0})).sort((a,b)=>b.n-a.n),of=(k:(w:Way)=>boolean)=>all.filter(k).reduce((q,w)=>q+(falls[w.i]??0),0)
 f.fallen=n.reduce((q,o)=>q+o.n,0);f.peak=n[0]?.n??0;f.margin=f.peak-(n[1]?.n??0)
 if(n[0]?.n){f.worst=n[0].w.label;f.worstN=n[0].n;f.worstKind=n[0].w.shape;if(n[0].n===n[1]?.n){delete f.worst;delete f.worstN;delete f.worstKind}else if(n[1]?.n&&n[1].n!==n[2]?.n){f.worst2=n[1].w.label;f.worst2N=n[1].n}}
 // Some courses have two of them, and then nobody knows which one is meant.
 const only=(s:Shape)=>new Set(all.filter(w=>w.shape===s).map(w=>w.num)).size===1
 if(only('water'))f.waterN=of(w=>w.shape==='water')
 if(only('treble'))f.trebleN=of(w=>w.shape==='treble')
 f.lastN=of(w=>w===all.at(-1));f.firstN=of(w=>w===all[0])
 return f
}

// --- This fence, and everybody who has jumped it ------------------------------
// What to keep of a round for the ones that follow.
export function logOf(r:{jumps:readonly Jump[],moments:readonly Moment[]}):Pick<Went,'at'|'strides'|'radius'|'downs'|'lost'>{
 const at:Record<number,number>={},strides:Record<number,number>={},radius:Record<number,number>={},downs:number[]=[]
 for(const m of r.moments)if((m.kind==='clear'||m.kind==='land')&&m.jump){const j=m.jump;at[j.gate]=Math.round(m.clock*100)/100;if(j.related&&j.part<2)strides[j.gate]=j.strides;if(Math.abs(j.turn)>60)radius[j.gate]=Math.round(j.radius*10)/10;if(j.down||j.wet)downs.push(j.gate)}
 const lost=r.moments.find(m=>m.kind==='rail'||m.kind==='stop'||m.kind==='splash')?.gate
 return {at,strides,radius,downs,...(lost===undefined?{}:{lost})}
}
const modal=(n:number[])=>{const c=new Map<number,number>();for(const v of n)c.set(v,(c.get(v)??0)+1);return [...c].sort((a,b)=>b[1]-a[1])[0]}
export function compareFacts(j:Jump,clock:number,went:readonly Went[]):Facts{
 const f:Facts={},g=j.gate,at=went.flatMap(q=>q.at?.[g]===undefined?[]:[q.at[g]]),n=at.length,prev=went.at(-1)
 if(n>=5){if(clock<Math.min(...at)-.05)f.fastest=true;if(clock>Math.max(...at)+.05)f.slowest=true}
 if(prev?.at?.[g]!==undefined){const d=Math.round((clock-prev.at[g])*10)/10;if(d<=-.5)f.pfast=-d;if(d>=.5)f.pslow=d}
 if(prev?.downs&&j.down)f.asPrev=prev.downs.includes(g)
 const s=went.flatMap(q=>q.strides?.[g]===undefined?[]:[q.strides[g]])
 if(s.length>=5&&j.related&&j.part<2&&j.walked>3){const [v,k]=modal(s);if(k>s.length*.5){f.usual=v;f.usualN=k}f.alone=!s.includes(j.strides)}
 const r=went.flatMap(q=>q.radius?.[g]===undefined?[]:[q.radius[g]])
 if(r.length>=6&&Math.abs(j.turn)>60){if(j.radius<Math.min(...r)-.2)f.tightest=true;if(j.radius>Math.max(...r)+.2)f.widest=true}
 if(n>=4&&went.every(q=>q.at))f.clearHere=went.filter(q=>q.at![g]!==undefined&&(q.lost===undefined||q.lost>g)).length
 return f
}
// --- The show and the pair ----------------------------------------------
export function pairFacts(s:Situation):Facts{
 const {show,rider,horse}=s,cls=s.class,f:Facts={venue:show.venue,city:show.city,land:show.country,indoor:show.indoor,sand:show.sand,light:show.light,sky:show.weather,level:show.level,
  cls:classOf(cls.name),event:cls.kind,part:cls.part,tall:cls.tall,metres:(cls.tall/100).toFixed(2),stage:cls.stage,rider:rider.name,last:family(rider.name),horse:horse.name,nation:rider.nation,country:rider.country,rank:rider.rank,age:rider.age,wins:rider.wins,sex:horse.sex,hage:horse.age,colour:horse.colour?.toLowerCase(),you:!!rider.you}
 if(s.learner)f.learner=true
 if(s.sum)Object.assign(f,s.sum)
 if(s.duo){f.duo=s.duo;if(s.duo>1)f.lone=!!s.went.at(-1)?.out}
 if(rider.nation&&show.nation)f.home=rider.nation===show.nation
 if(rider.champion!==undefined)f.champion=rider.champion
 if(rider.form!==undefined)f.form=rider.form>=5?'up':rider.form<=-5?'down':undefined
 if(rider.quick!==undefined)f.quick=rider.quick>=4
 if(rider.grass!==undefined)f.grass=rider.grass>=4
 const l=horse.last;if(l&&l.city!==show.city){f.lastCity=l.city;f.lastOut=!!l.out;if(!l.out){f.lastF=l.faults;f.lastClear=!l.faults;f.lastPlace=l.place}}
 if(horse.farewell){f.farewell=true;f.together=horse.farewell}
 if(s.first){f.firstT=s.first.time;f.firstIn=Math.round((s.first.limit-s.first.time)*100)/100}
 return f
}

// --- The last jump ------------------------------------------------------
// The largest single reason a jump went wrong. Later rides say it themselves,
// and only once he has landed and been judged. Older ones are measured.
export function reason(j:Jump,judged:boolean):Why|undefined{
 const c=judged?j.report?.cause:undefined
 if(c&&c!=='none')return ({balance:j.radius<13?'turn':'balance',aid:'early',impulsion:'slow',slow:'slow',fast:'fast',tired:'tired',line:'line',sight:'sight',rider:'rider',distance:j.report?.call==='deep'?'deep':j.report?.call==='long'?'long':undefined} as Partial<Record<string,Why>>)[c]
 if(j.report?.call==='deep'&&(j.report.off??0)<-.3)return 'deep'
 if(j.report?.call==='long'&&(j.report.off??0)>.3)return 'long'
 if(j.aid<.4)return 'early'
 if(j.balance<.56)return j.radius<13?'turn':'balance'
 if(j.kind==='oxer'&&j.plane===1&&j.speed<5.6)return 'slow'
}
export function jumpFacts(j:Jump,before:number|undefined,judged:boolean,evenly:number):Facts{
 const turn=Math.abs(j.turn),f:Facts={at:j.label,num:parseInt(j.label),kind:j.kind,high:Math.round(j.height*100),parts:j.parts,elem:j.part,first:j.gate===1,final:j.last,fell:j.down||j.wet,touched:j.touched||j.wet,...(before===undefined?{}:{before}),speed:Math.round(j.speed*60),balanced:j.balance>=.85,centred:Math.abs(j.offset)<.12}
 if((j.down||j.wet)&&before!==undefined)f.here=before+1
 if(j.gate>1&&j.room){f.turn=Math.round(turn);if(turn>40){f.hand=j.turn<0?'left':'right';f.radius=Math.round(j.radius*10)/10}f.straight=Math.round(j.straight)
  if(j.related){f.strides=j.strides;f.walked=j.walked;if(j.part<2&&j.walked>3){f.out=Math.max(0,j.walked-j.strides);f.added=Math.max(0,j.strides-j.walked)}}}
 if(j.kind==='vertical'||j.kind==='oxer'){
  if(j.touched&&j.leg>=0){f.plane=j.kind==='oxer'?j.plane:0;f.hind=j.leg===0||j.leg===2;f.leg=j.leg<2?'near':'off';f.soft=j.air>-.025;f.hard=j.air<-.1}
  if(!j.touched&&j.air<9){f.air=Math.round(j.air*100);f.daylight=j.air>=.22}
 }
 f.big=j.kind==='oxer'&&j.height>=1.4;f.wide=Math.round(j.spread*100)
 f.tempo=j.speed>evenly*1.14?'quick':j.speed<evenly*.97?'slow':'even'
 const why=j.touched||j.wet||judged?reason(j,judged):undefined;if(why)f.why=why
 if(j.report?.call)f.call=j.report.call
 if(j.trot)f.trot=true
 if(j.fell&&j.land&&j.fell-j.land>12)f.after=(j.fell-j.land)/120
 if(judged&&j.report?.saved!==undefined)f.saved=j.report.saved
 return f
}
export const nextFacts=(w:Way|undefined,known:Readonly<Record<number,number>>|undefined,all:Way[],went:readonly Went[]=[]):Facts=>{
 if(!w)return {}
 const falls=known??{};let row=0;for(let k=went.length-1;k>=0&&went[k].downs?.includes(w.i);k--)row++
 const ridden=went.flatMap(q=>q.strides?.[w.i]===undefined?[]:[q.strides[w.i]]),usual=ridden.length>=5?modal(ridden):undefined
 const turn=Math.abs(w.turn),fell=w.parts>1?all.filter(q=>q.num===w.num).reduce((n,q)=>n+(falls[q.i]??0),0):falls[w.i]??0,most=Math.max(...all.map(q=>falls[q.i]??0))
 return {nat:w.parts>1?String(w.num):w.label,nnum:w.num,nkind:w.kind,nshape:w.shape,nelem:w.part,nhigh:w.high,nwide:Math.round(w.wide*100),nlast:w===all.at(-1),nline:w.line,...(known&&w.kind!=='water'?{nfell:fell}:{}),nmost:w.kind!=='water'&&most>1&&(falls[w.i]??0)===most&&all.filter(q=>(falls[q.i]??0)===most).length===1,
  ...(w.kind==='water'?{}:{nprev:!!went.at(-1)?.downs?.includes(w.i),nrow:row}),...(usual&&usual[1]>ridden.length*.6?{nusual:usual[0]}:{}),...inside(w,all),...(w.i>1?{nturn:Math.round(turn),...(turn>40?{nhand:w.turn<0?'left' as const:'right' as const,nradius:Math.round(w.radius*10)/10}:{}),nrel:w.rel,...(w.rel?{nwalk:w.walked,ndist:w.dist}:{})}:{})}
}
const inside=(w:Way,all:Way[]):Facts=>{
 const k=all.indexOf(w),b=all[k+1],after=all.slice(k+1).find(q=>q.num!==w.num),f:Facts=w.part===1&&b?{nin:b.walked,...(w.parts>2?{nin2:all[k+2].walked}:{})}:{}
 if(after?.rel)Object.assign(f,{tshape:after.shape,tnum:after.num,twalk:after.walked,tdist:after.dist})
 return f
}
export const sinceFacts=(m:Moment):Facts=>({faults:m.faults,clean:m.faults===0&&!m.stops,stops:m.stops,clock:m.clock,pace:m.pace,ahead:m.pace<0?Math.round(-m.pace):undefined,behind:m.pace>0?Math.ceil(m.pace):undefined})
// --- Across the country ---------------------------------------------------------
const slim=(c:Course,g:Gate)=>narrow(g)||!c.land&&g.w<4
// The cider press, and never the The fox.
export const named=(c:Course,i:number)=>'the '+jumpName(c,c.g[i]).replace(/^The /,'')
export const trailFacts=(c:Course):Facts=>({...(c.fords?.length===2?{fordA:c.fords[0],fordB:c.fords[1]}:{}),lmin:Math.floor(c.limit/60),...(c.limit%60>9?{lsec:c.limit%60}:{})})
// Who takes the longer way jumps a fence of its own, which follows the straight one in the list.
export const overFacts=(c:Course,j:Jump):Facts=>{
 const g=c.g[j.gate],longer=!!g.alt
 return {at:label({...g,alt:0}),fence:named(c,j.gate),narrow:slim(c,g),ford:ford(c,g),longer,direct:!longer&&!!c.g[j.gate+1]?.alt,table:g.k===4&&g.l>=1}
}
export const aheadFacts=(c:Course,w:Way,all:readonly Way[],from:readonly number[]):Facts=>{
 const g=c.g[w.i],t=all[all.indexOf(w)+1],then=t&&t.room<48?{tfence:named(c,t.i),tnarrow:slim(c,c.g[t.i]),tchoice:!!c.g[t.i+1]?.alt}:{tchoice:false}
 return {...then,nfence:named(c,w.i),nnarrow:slim(c,g),nford:ford(c,g),nchoice:!!c.g[w.i+1]?.alt,nditch:c.g.some(q=>q.num===g.num&&q.k===6),rise:c.land?Math.round(terrain(g.p[0],g.p[1])-terrain(from[0],from[1])):0}
}
