// Standing still is work. A cob sleeps through the hymn. A hot mare cannot stand while others are watching: she
// treads from one foot to the other, swings her quarters, throws her nose up and scrapes with a forefoot, and
// when the bell rings she knows what that means. In front of the bell and at the prize-giving that is all one sees of a
// horse, and by it one knows him.
//
// The core has him stand on four feet that do not move. So a foot is picked up here and put down again on
// its place, and the trunk goes over the other three first. Everything comes from the clock and the number of the
// horse, as in life.ts.
import {clip} from '../mesh'
import {bell,type Mood} from './reactions'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const die=(a:number,b:number)=>{const x=Math.sin(a*12.9898+b*78.233+9.7)*43758.5453;return x-Math.floor(x)}
const turnOf=(t:number,every:number,takes:number,seed:number,kind:number)=>{const x=t/every+die(seed,kind),n=Math.floor(x);return {age:(x-n)*every-die(seed+kind,n)*(every-takes),a:die(seed+kind+.31,n),b:die(seed+kind+.73,n)}}
// One foot up and down again in its place. Before it leaves the ground the weight is on the others.
const up=(u:number)=>u<=0||u>=1?0:Math.sin(Math.PI*u**.85)**1.8
function tread(m:Mood,age:number,limb:number,how:number,takes=.46){
 const fore=limb%2===1,side=limb<2?-1:1,over=how*bell(age+.10,.20,takes-.24,.18)
 m.picks[limb]+=how*up(age/takes)
 m.aside-=side*(fore?.016:.024)*over
 if(fore){m.bank+=side*.020*over;m.chest-=.006*over}else{m.roll+=side*.045*over;m.swing-=side*.014*over;m.tuck+=.02*over}
}
// fret is Style.fret, how hard it is for him to stand: 0 a cob, 1 a mare who dances. w takes it off, rung
// is seconds since the bell, stood since he halted, and left until the word go in a start box.
export function restless(m:Mood,t:number,seed:number,fret:number,w:number,stood=9,rung=1e3,left=1e3){
 const there=w*smooth((stood-.5)/.9),boxed=counted(left);if(there<=0)return
 inTheBox(m,t,seed,fret,there,left);bit(m,t,seed,there*boxed)
 const on=there*(1-boxed);if(on<=0)return
 // Whoever has been here before knows the bell: up comes the head, both ears are there, and then he wants to go.
 const hears=on*(.45+.55*fret)*bell(rung-.10,.16,.75,1.6),after=bell(rung-.35,.5,5,3)
 m.neck+=.125*hears;m.head+=.030*hears;m.lid-=.30*hears;m.nostril+=.5*hears;m.flag+=.35*hears*fret;for(const i of [0,1])m.ears[i]=m.ears[i]*(1-hears)+hears
 const f=clip(fret*(1+.5*after))
 // He scrapes: three or four times with the same forefoot, the nose nods with it.
 const x_=t/15.5+die(seed,23),n_=Math.floor(x_),dig={age:(x_-n_)*15.5-1.2-die(seed+23,n_)*10.6,a:die(seed+23.31,n_),b:die(seed+23.73,n_)},strokes=dig.a<1.25*(f-.38)?dig.b*5%1<.5?3:4:0
 if(strokes&&dig.age>0&&dig.age<strokes*.70+.5){
  const limb=dig.b<.5?1:3,u=(dig.age-.20)/.70,k=Math.floor(u),x=u-k,go=on*(u>0&&k<strokes?1:0),all=on*bell(dig.age,.22,strokes*.70-.22,.35)
  // Up and forward in the first half of a stroke, back along the ground in the second.
  m.picks[limb]+=.95*go*up(x/.52);m.reaches[limb]+=go*.27*(x<.5?smooth(x/.5):1-smooth((x-.5)/.5))
  m.aside-=(limb===1?-1:1)*.020*all;m.neck-=.10*all-.045*go*up(x/.52);m.chest-=.008*all;for(const i of [0,1])m.ears[i]+=.35*all
 }
 // Otherwise from one foot to the other, one at a time and never the same twice, in bouts with a rest between them.
 const slot=.64,n=Math.floor(t/slot),then=dig.age-(t-n*slot)
 if(!strokes||then>strokes*.70+.5||then<-slot-.15){
  // Whether he does it is settled when the time for it begins.
  const at=n*slot,bout=.5+.5*Math.sin(at*.52+seed*2.1+1.3*Math.sin(at*.21+seed)),dances=smooth((clip(fret*(1+.5*bell(rung-(t-at)-.35,.5,5,3)))-.12)/.88),foot=(n:number)=>{const a=die(seed+5.3,n);return a<.36?0:a<.72?2:a<.86?1:3}
  if(foot(n)!==foot(n-1)&&die(seed+8.9,n)<.94*dances**.8*(.15+.85*smooth((bout-.25)/.4)))tread(m,t-n*slot-.10,foot(n),on*(.45+.55*dances)*(.7+.3*die(seed+2.2,n)))
 }
 // The nose goes up against the hand and down again.
 const toss=turnOf(t,mix(16,5.2,f),1.3,seed,24);if(toss.a<1.1*(f-.25)){const a=on*(.4+.6*f),go=bell(toss.age,.15,.02,.24)-.55*bell(toss.age-.32,.20,.04,.45);m.neck+=.105*a*go;m.head+=.150*a*bell(toss.age,.13,.04,.34);m.jaw+=.16*a*bell(toss.age,.10,.12,.30);m.ears[0]-=.3*a*go;m.ears[1]-=.3*a*go}
 bit(m,t,seed,on)
}
// He plays with the bit: takes it up with the tongue, lets it fall, and once in a while the lower jaw goes to one side.
export function bit(m:Mood,t:number,seed:number,w:number){
 const q=turnOf(t,8.7,2.6,seed,25);if(q.a>.72)return
 const on=w*(1-clip(2*m.puff))*bell(q.age,.30,1.5,.60),beat=.5-.5*Math.cos(2*Math.PI*(1.9+.6*q.b)*q.age);m.jaw+=(.09+.15*q.b)*on*beat;m.head-=.022*on*beat;m.tilt+=(q.b>.5?1:-1)*.030*on*Math.sin(2.4*q.age)
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t

// The start box of a ride across the country. Somebody with a watch stands ahead of him to the left and counts, and he knows
// what comes at the end of it. go is the tick of the word go, or -1 while nobody counts. Whoever counts sets it,
// and sets it back when the ride is left; the horse does the rest. A groom has him by the bridle, a hand's reach
// before his nose, so nothing here goes farther than a horse can on the spot.
export const box={go:-1}
// How far he is in it: 0 he stands as he does anywhere, 1 it is all he thinks of. left is seconds to the word.
const counted=(left:number)=>smooth((5.5-left)/.7)*(1-smooth((-left-.6)/1.4))
export function inTheBox(m:Mood,t:number,seed:number,fret:number,w:number,left:number){
 const on=w*counted(left);if(on<=0)return
 const x=5-left,near=smooth(x/5),a=on*(.40+.60*fret)*(.30+.70*near)
 // From one hind leg to the other, quicker each time.
 const turns=.38*x+.03*x*x,over=Math.sin(2*Math.PI*turns)*a
 m.roll-=.066*over;m.aside+=.030*over;m.swing+=.020*over
 // The leg that has nothing to carry comes off the ground. A cob does that once, a hot one each time, and the last one higher.
 for(const [at,limb,from] of [[2.72,0,.55],[3.61,2,-1],[4.42,0,.20]] as const)if(fret>from)tread(m,x-at+.24,limb,on*(.30+.45*fret)*(.55+.45*near)*smooth((fret-from)/.15),.50)
 // Up comes the head, the quarters under him.
 m.neck+=.21*a;m.head+=.060*a;m.nostril+=.45*a;m.lid-=.30*a;m.flag+=.40*a*fret;m.tuck+=.035*a*near;m.white+=.25*a*near*fret
 // Both ears are with the man who counts. At each number he looks across to him, and for the last two straight ahead.
 const said=x-Math.floor(x),him=x<0||x>5?0:bell(said,.16,.34,.40)*(1-smooth((x-3)/.6)),look=on*him*(.6+.4*die(seed+41,Math.floor(x)))
 m.bend+=.13*look;m.face+=.15*look
 const pricked=on*(.70+.30*near);for(const i of [0,1])m.ears[i]=m.ears[i]*(1-pricked)+pricked*(i?1-.45*him:1)
}
