// The people of the story, in person. Tomek, Hanneke and Philippa have a body, a face and
// clothes of their own (public/crowd/cast.bin) and come along to every show. The
// skeleton of the near figures moves them, and all they do follows from the ride at
// one tick, like the trades in crowd-jobs.ts. Tomek rides every fence along. Hanneke
// counts strides behind her back, and one nod is all that anybody gets from her.
import type {Bearing,Nature} from './crowd-acting'
import {sitsUp,type Mood} from './crowd-mood'
import {moodsOfFace} from './cast-pack'

export type Star='tomek'|'hanneke'|'philippa'
export type Feel='rest'|'warm'|'cold'|'worry'|'hurt'|'joy'
export const isStar=(who?:string):who is Star=>who==='tomek'||who==='hanneke'||who==='philippa'
// Who has come today, and how they feel about the rider. The career says it before the
// ring is built: present({tomek:'worry',hanneke:'rest'}). Whoever is not named has stayed
// at home. How somebody feels may change during the ride. Without a career Tomek and Hanneke
// are there, at rest. Philippa stands at the rail, where the owners stand, and comes only when she is named.
let today:Partial<Record<Star,Feel>>={tomek:'rest',hanneke:'rest'}
// The career's own list does as well: {tomek:{look:'worry'},luana:{look:'joy',horse:'Koenji'}}. The
// rivals in it ride and are not for this file.
export function present(ids?:Readonly<Record<string,Feel|{look:string}>>){
 if(!ids){today={tomek:'rest',hanneke:'rest'};return}
 today={};for(const [who,how] of Object.entries(ids))if(isStar(who))today[who]=(typeof how==='string'?how:how.look) as Feel
}
// Who is somewhere else at this moment and drawn there (cast-lane.ts): the place at the gate is empty meanwhile.
export const elsewhere=new Set<Star>()
export const feels=(who:Star):Feel|undefined=>today[who]
// For whoever has a camera: where somebody is at this moment of the ride. `x y z` lies between the
// eyes, `yaw` is where the face points (sin along x, cos along z), `mood` what is in it, and `strong`
// how much. Undefined when they have not come. The place holds before the first picture of them.
export type Seen={x:number,y:number,z:number,yaw:number,mood:Feel,strong:number,seated:boolean}
const here=new Map<Star,()=>Seen|undefined>()
export const castAt=(who:Star)=>here.get(who)?.()
export function arrive(who:Star,where:()=>Seen|undefined){here.set(who,where);return ()=>{if(here.get(who)===where)here.delete(who)}}
// What a face says most.
export function moodIn(face:ArrayLike<number>):[Feel,number]{let best:Feel='rest',most=.22;moodsOfFace.forEach((k,i)=>{if(k!=='blink'&&face[i]>most){most=face[i];best=k}});return [best,best==='rest'?0:Math.min(1,most)]}

const {abs,floor,max,min,sin}=Math
const clip=(x:number)=>x<=0?0:x>=1?1:x,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)},swell=(t:number,end:number,rise:number,fall:number)=>t<=0||t>=end?0:ease(t/rise)*ease((end-t)/fall),part=(x:number)=>x-floor(x),chance=(x:number)=>part(sin(x*12.9898)*43758.5453)
const [Joy,Worry,Warm,Cold,Hurt,Blink]=moodsOfFace.map((_,i)=>i)
// Over the rail, in seconds after a fall: hands on it, a foot on the middle bar, astride, down.
export const climb={hands:.12,foot:.42,over:.86,down:1.42,there:1.85,far:.98}
export function play(names:string[]){
 const N:Record<string,number>={};names.forEach((p,i)=>N[p]=i)
 const over=(o:Bearing,pose:string,w:number)=>{const id=N[pose];if(w<=.001||id===undefined||o.count>=10)return;for(let i=0;i<o.count;i++)o.weight[i]*=1-w;o.pose[o.count]=id;o.weight[o.count++]=min(1,w)}
 const claps=(o:Bearing,p:string,now:number,rate:number,w:number)=>{const b=part(now*rate);over(o,p+'clapA',w);over(o,p+'clapB',w*(b<.32?1-ease((b+.32)/.42):ease((b-.32)/.22)*(1-ease((b-.68)/.40))))}
 return (n:Nature,now:number,m:Mood,o:Bearing)=>{
  if(n.guest.job==='philippa')return owner(n,now,m,o)
  const who=n.guest.job as Star,his=who==='tomek',p=who+' ',f=o.face,mood=feels(who)??'rest',ph=n.guest.phase
  o.count=1;o.pose[0]=N[p+'watch']??0;o.weight[0]=1;o.lean=o.twist=o.lift=o.bounce=o.look=o.yaw=o.pitch=o.cheer=o.dismay=o.tied=o.held=o.forth=0;f.fill(0)
  const still=ease((m.hush-.5)/.32),fell=m.fall.power>0?m.fall.age-(his?.10:.16):-1,rail=m.groan.power>0?m.groan.age-.22:-1,start=m.gasp.age<0?-1:m.gasp.age-(his?.10:.16)
  // The face at rest is that of the day.
  if(mood==='warm')f[Warm]=.75;else if(mood==='cold')f[Cold]=.85;else if(mood==='worry')f[Worry]=.70;else if(mood==='hurt'){f[Hurt]=.55;f[Worry]=.35}else if(mood==='joy')f[his?Joy:Warm]=his?.55:.9
  o.sway=(his?.012:.004)*sin(now*.33+ph*5)*(1-.8*still)
  // Between two jumps he shifts his weight and takes hold of the towel; she stands.
  const span=his?mood==='worry'?6.5:9.5:21,u=now/span+ph,k=floor(u),t=(u-k)*span,what=(q:number)=>{const r=chance(q+ph*3.7);return his?r<(mood==='worry'?.62:.40)?'towel':r<.70?'other':'watch':r<(mood==='cold'?.8:.38)?mood==='cold'?'side':'other':'watch'}
  const [then,nowDoes]=[what(k-1),what(k)],turn=ease(t/(his?.95:1.5))
  if(then!=='watch'&&then!==nowDoes)over(o,p+then,(1-turn)*(1-still));if(nowDoes!=='watch')over(o,p+nowDoes,(then===nowDoes?1:turn)*(1-still))
  if(his){
   // The thumb runs along the hem.
   if(nowDoes==='towel'||then==='towel'){o.held=0;o.lean-=.012*sin(now*4.1)*(1-still)*turn}
   over(o,p+'still',still)
   // Down a little with the horse in the last strides, and up with him.
   const air=m.air>=0,down=air?1-ease(m.air/.14):ease(m.breath/.6),up=air?ease((m.air-.04)/.17):m.landed>=0?1-ease(m.landed/.30):0,sink=!air&&m.landed>=0?swell(m.landed-.1,.75,.22,.45)*.55:0
   if(fell<0&&m.roar<=0){// Never twice the same: some fences he rides to the last button, others with half an eye.
    const each=.86+.14*sin(now*.83+ph*7);over(o,p+'low',.85*each*max(down*(1-up),sink));over(o,p+'toes',up*each)
    // He holds his breath from three strides out, and his shoulders come down when the horse has.
    o.lift+=air||m.landed<0?.9*max(ease(m.breath/.5),air?1:0):-.8*swell(m.landed-.12,1.5,.35,.9)+.9*ease(m.breath/.5);f[Worry]=max(f[Worry],.30*down)}
   o.lean-=.05*jolt(start,1.2);f[Worry]=max(f[Worry],.9*swell(start,1.6,.10,.8))
   if(rail>0){const w=swell(rail,1.9,.20,.7);over(o,p+'head',w);f[Hurt]=max(f[Hurt],.85*swell(rail,2.8,.12,1.4));f[Worry]*=1-w}
   if(m.roar>0){
    const t=m.roar-.05,joy=swell(t,14,.14,3);f[Joy]=max(f[Joy],joy);f[Worry]*=1-joy;f[Hurt]*=1-joy;over(o,p+'raise_',swell(t,1.9,.20,.5));over(o,p+'pump',swell(t-1.6,1.7,.3,.4)*(.55+.45*sin(t*9)))
    claps(o,p,now,3.1,swell(t-3.2,6.5,.35,.9));o.bounce=.085*abs(sin(t*6.3))*swell(t,2.4,.15,.8)
   }
   if(m.polite>0){const t=m.polite-.4;f[Warm]=max(f[Warm],.8*swell(t,7,.6,2));claps(o,p,now,2.7,swell(t,4,.4,.8))}
   if(fell>0){
    // Nobody has told him to. He is over before the rest have got up.
    const c=climb,on=fell>c.foot?1:0;f.fill(0);f[Hurt]=ease(fell/.15)*(1-.7*ease((fell-sitsUp)/1.5));f[Worry]=.8*ease((fell-sitsUp)/1.2)
    over(o,p+'rail',ease((fell-c.hands+.10)/.24));over(o,p+'mount',on*ease((fell-c.foot)/.30));over(o,p+'over',ease((fell-c.over)/.30));over(o,p+'low',ease((fell-c.down)/.26));over(o,p+'still',ease((fell-c.there)/.55))
    o.forth=.06*ease((fell-c.foot)/.3)+.44*ease((fell-c.over)/.36)+(c.far-.50)*ease((fell-c.down+.10)/.34);o.sway=0
   }
  }else{
   const count=fell<0&&m.air<0&&m.roar<=0&&m.polite<=0?1:0
   // One finger for each stride, also when all the rest of her has gone still.
   over(o,p+'beat',count*swell(part(m.stride+.06),.42,.12,.22))
   const s=jolt(start,1.5);over(o,p+'forward',max(.75*s,.35*still));f[Worry]=max(f[Worry],.55*s)
   // Her knees bend before a fence. She has never noticed. They are straight again long before he lands.
   if(fell<0&&m.roar<=0){const down=m.air>=0?1-ease((m.air-.05)/.34):ease((m.breath-.15)/.75);over(o,p+'ready',(.62+.24*sin(now*.57+ph*11))*down)}
   if(rail>0){const w=swell(rail,3,.35,1.2);f[Cold]=max(f[Cold],.8*w);o.look=max(o.look,.5*swell(rail-.7,1.5,.4,.6));o.pitch-=.16*swell(rail-.7,1.5,.4,.6)}
   if(m.roar>0){const t=m.roar-.9,w=ease((m.roar-.3)/1.1)*(1-ease((m.roar-12)/3));f[Warm]=max(f[Warm],w);f[Worry]*=1-w;f[Cold]*=1-w;f[Hurt]*=1-w
    // One clap, and a nod. That is all.
    const once=swell(m.roar-1.15,1.25,.35,.55);over(o,p+'clapA',once);over(o,p+'clapB',once*swell(m.roar-1.68,.26,.07,.14))
    o.pitch-=.27*swell(t-1.7,.95,.34,.52)}
   // With something down she looks at the ground first and nods to herself, as if it had told her why.
   if(m.polite>0){const t=m.polite-.7;f[Warm]=max(f[Warm],.35*swell(t-2.2,6,1,2));o.look=max(o.look,.85*swell(t,3,.5,.8));o.pitch-=.36*swell(t,3,.5,.8)+.15*swell(t-1.25,.75,.25,.4)}
   if(fell>0){const up=ease((fell-sitsUp-.3)/1.6);f.fill(0);f[Hurt]=ease(fell/.2)*(1-.75*up);f[Worry]=.5*up;over(o,p+'ready',ease(fell/.42)*(1-up));over(o,p+'rail',.9*up)}
  }
  if(mood==='hurt'&&fell<0&&m.roar<=0){o.look=max(o.look,.35*(1-still));o.pitch-=.10*(1-still)}
  // A look that is held blinks less.
  const beat=now/(his?3.3:4.4)+ph*1.7,b=floor(beat),at=(beat-b)*(his?3.3:4.4)-1.6*chance(b*1.31+ph)
  f[Blink]=max(f[Blink],(1-.8*still*(m.air>=0||m.breath>.3?1:0))*swell(at-.3,.19,.07,.10))
  return o
 }

 // Philippa stands apart. When something moves her she looks down at the list, so that nobody sees it.
 function owner(n:Nature,now:number,m:Mood,o:Bearing){
  const p='philippa ',f=o.face,mood=feels('philippa')??'rest',ph=n.guest.phase,still=ease((m.hush-.5)/.32),span=15,u=now/span+ph,k=floor(u),t=(u-k)*span
  const what=(q:number)=>{const r=chance(q+ph*3.7);return r<.34?'list':r<.58?'other':r<.68?'scarf':'watch'},read=(w:number)=>{over(o,p+'list',w);o.look=max(o.look,.92*w);o.pitch-=.42*w}
  o.count=1;o.pose[0]=N[p+'watch']??0;o.weight[0]=1;o.lean=o.twist=o.lift=o.bounce=o.look=o.yaw=o.pitch=o.cheer=o.dismay=o.tied=o.held=o.forth=0;f.fill(0);o.sway=.003*sin(now*.29+ph*5)
  if(mood==='warm')f[Warm]=.7;else if(mood==='cold')f[Cold]=.8;else if(mood==='worry')f[Worry]=.65;else if(mood==='hurt')f[Hurt]=.6;else if(mood==='joy')f[Joy]=.6
  for(const [w,q] of [[what(k-1),1-ease(t/1.3)],[what(k),ease(t/1.3)]] as [string,number][]){const v=q*(1-still);if(w==='list')read(v);else if(w!=='watch')over(o,p+w,v)}
  const moved=max(swell(m.groan.power>0?m.groan.age-.5:-1,3,.5,1.2),swell(m.roar>0?m.roar-3.4:-1,4.5,.7,1.5));f[Hurt]=max(f[Hurt],.6*swell(m.groan.power>0?m.groan.age-.2:-1,3,.2,1.2))
  if(m.roar>0){f[Worry]=0;f[Joy]=max(f[Joy],.8*swell(m.roar-.5,9,.6,2));claps(o,p,now,2.3,swell(m.roar-.9,2.6,.4,.6))}
  if(m.polite>0){f[Warm]=max(f[Warm],.6*swell(m.polite-.6,6,.8,2));claps(o,p,now,2.1,swell(m.polite-.8,2.8,.4,.7))}
  read(moved)
  if(m.fall.power>0){const e=m.fall.age-.25,up=ease((e-sitsUp-.4)/1.8);f.fill(0);f[Hurt]=.9*ease(e/.25)*(1-.7*up);f[Worry]=.5*ease(e/.4);over(o,p+'scarf',ease((e-.15)/.5)*(1-up));o.look=o.pitch=0;o.lean-=.05*ease(e/.4)*(1-up)}
  const beat=now/4.1+ph*1.7,b=floor(beat);f[Blink]=max(f[Blink],(1-.7*still)*swell((beat-b)*4.1-1.6*chance(b*1.31+ph)-.3,.19,.07,.10));return o
 }
}
const jolt=(t:number,end:number)=>swell(t,end,.12,.7)
