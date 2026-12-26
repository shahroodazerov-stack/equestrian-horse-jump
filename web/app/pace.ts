// HOW MANY PICTURES A SECOND ARE WORTH THEIR HEAT. A display of 144 or 165 a second asked for that
// many, and the card of a laptop worked flat out for them with its fans at full speed, also behind
// a menu. So by itself the game draws every second or third beat of a fast display, about sixty a
// second and never under 55, and always at even distances. Whoever wants every beat can say so.
//
// Shortest time between pictures for each frame limit, in milliseconds: by itself, 60, 40, 30, every beat.
// A limit that does not divide the rate of the display still gives its pictures on average.
export const gaps=[0,1000/60,25,1000/30,0]
const least=55,few=24
let last=0,seen:number[]=[],beat=0
export const beats=(ms:number)=>Math.max(1,Math.floor(1000/ms/least+.02))
// Called with the time of every beat. A beat that comes late is somebody's work, and one that
// comes early makes up for it, so the rate is the one just under the middle.
export function tick(now:number){
 const d=now-last;last=now;if(d<2||d>60)return
 seen.push(d);if(seen.length<few)return
 const ms=seen.sort((a,b)=>a-b)[few*.42|0];seen=[]
 // A busy stretch only shows fewer beats than there are. Slower is believed when it is said several times.
 if(!beat||ms<beat*.96||ms>beat*1.04&&++slower>=5){beat=ms;slower=0}else if(ms<=beat*1.04)slower=0
 const n=beats(beat);gaps[0]=n>1?n*beat-beat*.4+1.5:0
}
let slower=0
export const forget=()=>{last=beat=slower=0;seen=[];gaps[0]=0}
// Behind a menu, when nobody has touched anything for a moment, thirty are enough for a horse that breathes.
export const calm=(gap:number)=>Math.max(gap,1000/30)
