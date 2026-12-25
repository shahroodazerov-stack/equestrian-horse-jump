// The round is over, the clock has stopped, and the horse walks on a long rein behind the page with the result. Nobody
// sits like a statue then. What he does tells how it went before one reads it, and each of the six does it in his own way:
// a glad one talks to the horse, thanks the house and blows out his cheeks, one with a rail down looks back at that fence,
// and one who has lost it all lets his head hang and strokes her all the same.
//
// The same way as ride-moments.ts, which asks for it when the gestures after the last landing are over: a function of the
// seconds since then, of who rides and of how it went. It goes on for as long as the page stands, and remembers nothing.
import {clip,mix} from '../mesh'
import type {Act,Hand} from './ride-moments'
const {sin,exp,max,PI}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const span=(t:number,a:number,up:number,b=Infinity,down=.4)=>smooth((t-a)/up)*(1-smooth((t-b)/down))
const hit=(t:number,at:number,up=.10,down=.22)=>smooth((t-at+up)/up)*(1-smooth((t-at)/down))
// How it went. glad: clear, and first to third where the place is known. so: one mistake, or clear and too slow. low: worse.
export type Went='glad'|'so'|'low'
export const went=(clean:boolean,wrong:number,place?:number):Went=>clean?place===undefined||place<4?'glad':'so':wrong<2?place===1?'glad':'so':'low'
// What the page knows and the ride doesn't: the place in the class. feature.ts says where to ask.
export const ranked:{of?:()=>number|undefined}={}

// ---- Small scenes ----------------------------------------------------------------------------
// u: seconds since it began. s: the side of his free hand, 1 right. h: that hand. m: how it went, 1 glad, .5, 0.
type Scene={long:number,does(a:Act,u:number,s:1|-1,h:Hand,m:number,who:number):void}
const says=(u:number,at:number,syllables:number)=>{let j=0;for(let i=0;i<syllables;i++)j+=[.8,1,.6,.9,.5][i%5]*hit(u,at+.21*i+.05*(i%3),.08,.12);return j}
const scenes={
 // A long stroke from the crest down to the withers, twice, and a word that is meant for her alone.
 neck:{long:5.0,does(a,u,s,h,m){
  const there=span(u,.25,.60,4.05,.60),go=u<2.35?smooth((u-.95)/1.25):1-smooth((u-2.45)/.45)+smooth((u-2.95)/1.15),lifts=.045*hit(u,2.62,.22,.28)
  a.pelvis+=.09*there;a.chest+=.24*there;a.lean+=.05*s*there;a.nod-=.36*there;a.raise-=.20*there;a.look+=.20*s*there
  h.off=max(h.off,span(u,.05,.25,4.45,.40));h.lap=(h.lap??0)*(1-there);h.neck=there;h.on=[mix(.13,-.13,go),mix(.03,-.04,go),lifts+.05*(1-smooth((u-.55)/.4))+.05*smooth((u-4.0)/.4)];h.flat=mix(h.flat,1,there);h.shut=mix(h.shut,.45,there)
  const f=a.face,word=says(u,1.5,3)+says(u,2.9,2);f.jaw+=.12*word;f.smileL+=(.06+.22*m)*there;f.smileR+=(.05+.20*m)*there;f.close+=.24*there;f.browIn+=(.40-.25*m)*there;f.press+=.22*(1-m)*there*(1-clip(word))
 }},
 // Three that one hears across the ring.
 clap:{long:3.4,does(a,u,s,h,m){
  const there=span(u,.10,.40,2.35,.50),beat=(u-.62)/.40,n=Math.floor(beat),x=beat-n,high=beat<0?.10*(1-smooth((u-.25)/.35)):n<4?.085*sin(PI*x)**1.4:.05*smooth((u-2.25)/.3)
  a.pelvis+=.07*there;a.chest+=.20*there;a.lean+=.05*s*there;a.nod-=.12*there;a.look+=.24*s*there;a.raise-=.10*there
  h.off=max(h.off,span(u,.02,.20,2.70,.36));h.lap=(h.lap??0)*(1-there);h.neck=there;h.on=[.05,.05*high,high];h.flat=mix(h.flat,1,there);h.shut=mix(h.shut,.40,there)
  const f=a.face;f.smileL+=.26*m*there;f.smileR+=.24*m*there;f.grin+=.40*m*there;f.cheekL+=.20*m*there;f.cheekR+=.20*m*there;f.jaw+=.10*says(u,.9,3)
 }},
 // Between the ears, where she likes it, as far as his arm goes.
 ears:{long:5.2,does(a,u,s,h,m){
  const there=span(u,.20,.75,4.10,.75),rub=sin(2*PI*u/.42)*span(u,1.0,.3,3.7,.4)
  a.up=max(a.up,.45*there);a.pelvis+=.26*there;a.chest+=.42*there;a.nod-=.10*there;a.raise-=.10*there;a.look+=.10*s*there;a.lean+=.03*s*there
  h.off=max(h.off,span(u,.05,.25,4.60,.40));h.lap=(h.lap??0)*(1-there);h.neck=there;h.on=[.25+.018*rub,.075+.010*rub,.03*(1-smooth((u-.8)/.4))+.05*smooth((u-4.05)/.5)];h.flat=mix(h.flat,.45,there);h.shut=mix(h.shut,.35,there)
  const f=a.face;f.smileL+=.40*m*there;f.smileR+=.42*m*there;f.grin+=.45*m*there;f.cheekL+=.35*m*there;f.cheekR+=.35*m*there;f.jaw+=.13*says(u,1.6,5);f.close+=.12*there
 }},
 // Round at the people, and thanks to them: an open hand beside the shoulder. Without a smile it is only a look.
 house:{long:4.6,does(a,u,s,h,m){
  const at=span(u,.05,.65,3.55,.80),arm=m>.6?span(u,.75,.50,2.75,.60):0,w=sin(2*PI*(u-1.1)/.62)*span(u,1.1,.25,2.6,.35)
  a.look+=(1.05-.35*u/4.6)*s*at;a.turn+=.20*s*at;a.gaze+=.22*s*span(u,0,.30,3.3,.5);a.raise+=.12*at;a.nod+=.06*at-.10*hit(u,2.55,.25,.35)
  if(m>.6){h.off=max(h.off,span(u,.55,.28,2.95,.45));h.to=[.17,.10-.02*w*w,.24+.055*w];h.air=arm;h.lap=(h.lap??0)*(1-arm);h.flat=max(h.flat,.9*arm);h.shut=mix(h.shut,0,arm);a.shoulders+=.010*arm}
  const f=a.face;f.smileL+=.40*m*at;f.smileR+=.40*m*at;f.grin+=.60*m*at;f.cheekL+=.45*m*at;f.cheekR+=.45*m*at;f.browOut+=.22*m*hit(u,1.0,.3,.7);f.jaw+=.14*m*says(u,1.5,2);f.press+=.24*(1-m)*at
 }},
 // The breath that has waited for the whole round, cheeks and all, and what he thinks of it: a shake of the head.
 puff:{long:3.9,does(a,u,s,h,m){
  const takes=span(u,.10,.70,.85,.50),out=span(u,.95,.22,1.75,.45),shake=span(u,1.9,.3,3.0,.45)*sin(2*PI*(u-1.9)/(m>.6?.66:.86))
  a.breath+=takes;a.shoulders+=.030*takes-.014*out;a.chest+=-.07*takes+.07*out;a.nod+=.10*takes-.14*out;a.look+=(.13+.05*m)*shake
  const f=a.face;f.blow+=.75*out;f.jaw+=.06*out;f.browOut+=.35*out;f.close+=.55*span(u,1.0,.16,1.55,.25);f.smileL+=.42*m*span(u,1.8,.4,3.2,.5);f.smileR+=.40*m*span(u,1.8,.4,3.2,.5);f.grin+=.55*m*span(u,1.9,.4,3.2,.5);f.press+=.35*(1-m)*span(u,2.0,.4,3.2,.5)
 }},
 // Over the shoulder to that fence.
 back:{long:4.4,does(a,u,s,h,m){
  const at=span(u,.05,.60,2.05,.65),shake=span(u,2.65,.25,3.7,.45)*sin(2*PI*(u-2.65)/.84)
  a.look+=1.35*s*at;a.turn+=.34*s*at;a.gaze+=.38*s*span(u,0,.25,2.0,.4);a.lean+=.05*s*at;a.shoulders+=.010*at;a.pelvis-=.03*at
  a.look+=.14*(1-m)*shake;a.nod-=.22*(1-m)*span(u,2.3,.5,3.8,.6)
  const f=a.face;f.browDownL+=.28*(1-m)*at;f.browDownR+=.24*(1-m)*at;f.press+=.40*(1-m)*span(u,.4,.4,3.6,.6);f.smileL+=.30*m*span(u,1.2,.4,3.6,.6);f.smileR+=.30*m*span(u,1.2,.4,3.6,.6);f.cheekL+=.22*at;f.cheekR+=.18*at
 }},
 // The flat hand on his own thigh, once. It was his fault and he knows it.
 slap:{long:3.0,does(a,u,s,h,m){
  const raised=span(u,.10,.34,.46,.17),lands=hit(u,.74,.17,.50)
  a.nod-=.16*lands+.16*span(u,.6,.4,2.2,.7);a.chest+=.05*lands;a.shoulders-=.010*span(u,.6,.4,2.2,.7);a.look+=.10*(1-m)*sin(2*PI*(u-1.1)/.8)*span(u,1.1,.3,2.2,.4)
  h.off=max(h.off,span(u,0,.22,2.3,.45));h.lap=max(h.lap??0,span(u,0,.30,2.2,.5));h.over=.15*raised;h.flat=mix(h.flat,.85,span(u,.1,.3,2.0,.4));h.shut=mix(h.shut,.18,span(u,.1,.2,2.0,.4))
  const f=a.face;f.press+=.50*span(u,.3,.2,2.1,.6);f.noseL+=.20*lands;f.noseR+=.16*lands;f.browDownL+=.30*span(u,.2,.2,1.4,.5);f.browDownR+=.26*span(u,.2,.2,1.4,.5);f.close+=.35*span(u,.6,.12,1.0,.3)
 }},
 // Up at the board, and a nod: that is how it is.
 board:{long:3.8,does(a,u,s,h,m){
  const at=span(u,.05,.55,2.75,.70)
  a.look+=-.70*s*at;a.turn-=.08*s*at;a.raise+=.22*at;a.nod+=.16*at-.16*hit(u,2.35,.22,.34);a.gaze-=.20*s*span(u,0,.25,2.6,.4)
  const f=a.face;f.browOut+=.24*at;f.press+=(.34-.10*m)*span(u,1.5,.35,3.0,.5);f.smileL+=.30*m*span(u,1.6,.4,3.1,.5);f.smileR+=.26*m*span(u,1.6,.4,3.1,.5);f.cheekL+=.10*at;f.cheekR+=.10*at
 }},
 // The chin on the chest.
 hangs:{long:5.4,does(a,u,s,h,m){
  const at=span(u,.05,1.1,4.0,1.2),sigh=span(u,1.5,.8,2.3,.5),out=span(u,2.45,.3,3.3,.6)
  a.nod-=.52*at-.10*sigh;a.raise-=.20*at;a.chest+=.13*at-.08*sigh+.03*out;a.shoulders+=-.018*at+.026*sigh-.008*out;a.breath+=sigh;a.pelvis-=.04*at
  const f=a.face;f.browIn+=.45*at;f.close+=.30*at+.50*span(u,1.7,.3,2.3,.4);f.blow+=.50*out;f.down+=.20*at;f.press+=.25*at*(1-out)
 }},
 // Down on her neck with his face beside the mane, and there he stays for a while. She has done nothing wrong.
 rests:{long:6.4,does(a,u,s,h,m){
  const at=span(u,.10,1.0,4.70,1.05),breath=span(u,1.7,.8,2.6,.7)
  a.pelvis+=.80*at;a.chest+=.95*at+.02*breath;a.lean+=.10*s*at;a.nod-=.32*at;a.look-=.50*s*at;a.raise-=.10*at;a.shoulders-=.010*at;a.breath+=breath
  h.off=max(h.off,span(u,.05,.30,5.55,.45));h.lap=(h.lap??0)*(1-at);h.neck=at;h.on=[.30+.02*sin(2*PI*u/2.6)*at,-.05,.05*(1-smooth((u-1.0)/.4))+.05*smooth((u-4.75)/.5)];h.flat=mix(h.flat,1,at);h.shut=mix(h.shut,.40,at)
  const f=a.face,word=says(u,2.9,4);f.close+=.80*span(u,.9,.4,2.7,.5)+.25*at;f.browIn+=.42*at;f.jaw+=.10*word;f.press+=.26*at*(1-clip(word));f.down+=.10*at
 }},
 // Two fingers under the chin: the strap has been too tight for the whole of the way, and only now he feels it.
 strap:{long:5.0,does(a,u,s,h,m){
  const there=span(u,.15,.65,3.05,.70),pull=hit(u,1.35,.22,.30)+hit(u,2.05,.22,.34),out=span(u,2.75,.30,3.60,.55)
  a.nod+=.10*there+.05*pull-.16*out;a.raise+=.10*there;a.look+=-.16*s*there+.10*s*pull;a.chest+=-.05*there+.06*out;a.shoulders+=.012*there-.016*out;a.breath+=span(u,1.9,.7,2.7,.5)
  h.off=max(h.off,span(u,0,.24,3.45,.45));h.to=[.128+.006*pull,.168-.018*pull,-.110+.012*pull];h.air=there;h.lap=(h.lap??0)*(1-there);h.flat=mix(h.flat,.2,there);h.shut=mix(h.shut,.62,there)
  const f=a.face;f.close+=.35*there*(1-m);f.browIn+=.22*there;f.press+=.30*there*(1-out);f.jaw+=.05*pull+.05*out;f.blow+=.60*out
 }},
 // Up into the roof, eyes shut. Then it goes on.
 sky:{long:4.4,does(a,u,s,h,m){
  const at=span(u,.05,.75,2.35,.80),out=span(u,2.2,.3,2.9,.5)
  a.nod+=.40*at;a.raise+=.20*at;a.chest-=.10*at;a.shoulders+=.016*at-.012*out;a.breath+=at
  const f=a.face;f.close+=.85*span(u,.6,.3,2.0,.4);f.browIn+=.40*at;f.press+=.35*at*(1-out);f.blow+=.45*out;f.jaw+=.05*out
 }}
} satisfies Record<string,Scene>
type Named=keyof typeof scenes

// ---- Six people ------------------------------------------------------------------------------
// hand: the one that leaves the reins, 1 right. rests: it lies on his thigh between the scenes, and not at the reins.
// tall: how upright he is about it. much: how large he makes everything.
type One={hand:1|-1,rests:boolean,tall:number,much:number,glad:Named[],so:Named[],low:Named[]}
const six:readonly One[]=[
 {hand:1,rests:false,tall:.03,much:1,glad:['neck','house','puff','ears','board','clap'],so:['back','neck','puff','board'],low:['sky','neck','back','hangs','strap','rests']},
 {hand:-1,rests:true,tall:-.02,much:1.12,glad:['house','clap','puff','back','neck'],so:['slap','back','neck','puff'],low:['hangs','slap','neck','back','strap','puff']},
 {hand:1,rests:false,tall:.02,much:.80,glad:['puff','board','neck','house','clap'],so:['board','back','puff','neck'],low:['back','hangs','neck','strap','board','rests']},
 {hand:1,rests:true,tall:-.05,much:.75,glad:['clap','puff','house','neck','back'],so:['puff','neck','back','board'],low:['neck','hangs','strap','puff','back','sky']},
 {hand:-1,rests:true,tall:0,much:1.18,glad:['ears','house','clap','back','puff'],so:['back','slap','ears','puff'],low:['slap','hangs','rests','back','strap','neck']},
 {hand:1,rests:false,tall:.05,much:.90,glad:['board','neck','house','puff','clap'],so:['back','board','neck','puff'],low:['sky','board','strap','neck','back','hangs']}
]
const chance=(n:number)=>{const x=sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
// Which scene it is at t, and since when. A breath or two lies between them, never quite as long. Who has lost comes back to
// it sooner: whoever looks up from the page at any moment can read in him how it went.
export function sceneAt(t:number,who:number,how:Went):{name:Named,u:number}|undefined{
 const list=(six[who]??six[0])[how];let from=1.6
 for(let n=0;from<=t;n++){const name=list[n%list.length],{long}=scenes[name];if(t<from+long)return {name,u:t-from};from+=long+(how==='low'?.4+1.0*chance(7*who+n):.7+2.2*chance(7*who+n))}
}
export function home(a:Act,t:number,who:number,how:Went){
 const one=six[who]??six[0],j=one.hand>0?1:0,h=a.hands[j],here=smooth(t/1.5),m=how==='glad'?1:how==='so'?.4:0,low=how==='low'?1:0,f=a.face
 a.long=here*(.72+.28*low);a.pelvis=here*(-.02-.08*low);a.chest=here*(-one.tall+.05*(1-m)+.23*low);a.shoulders=here*(-.004-.008*(1-m)-.026*low);a.nod=here*(.03*m-.07*(1-m)-.40*low);a.raise=here*(-.03*(1-m)-.22*low)
 // He has worked: he breathes hard, and slower from breath to breath.
 const beats=.30*t+.34*15*(1-exp(-t/15)),deep=here*(.35+.65*exp(-t/22)),in_=.5-.5*Math.cos(2*PI*beats);a.breath=deep*in_*.6;a.shoulders+=.011*deep*(in_-.4);a.chest-=.022*deep*(in_-.4)
 f.jaw+=.05*deep*(1-in_)*exp(-t/14)
 if(one.rests||how==='low'&&who!==5){h.off=here;h.lap=here;h.shut=.42;h.flat=.35*here}
 // What is left in his face between the scenes. Who has lost it all has no smile left from before.
 a.hush=here*low;f.smileL+=here*m*.36;f.smileR+=here*m*.33;f.grin+=here*max(0,m-.5)*.44;f.cheekL+=here*m*.30;f.cheekR+=here*m*.30;f.browIn+=here*(.10*(1-m)+.22*low);f.press+=here*.16*(1-m);f.down+=here*.10*low
 const now=sceneAt(t,who,how);if(!now)return
 const was={...a},q=one.much;(scenes[now.name] as Scene).does(a,now.u,one.hand,h,m,who)
 // The big ones do it big. Only the trunk and the head: a hand has a place where it goes.
 for(const k of ['chest','lean','turn','nod','look'] as const)a[k]=was[k]+(a[k]-was[k])*q
}
