// What moves the hair of mane and forelock besides the wind: he himself does.
//
// On a ride everything follows from the stride. At the canter the crest goes up and down by a hand's breadth nearly twice in a
// second. At the top the hair has no weight and floats, at the bottom it is pressed down with twice of it, and because
// it hangs behind its root it comes later than the neck, the ends last, and wisp after wisp from the poll to the withers.
// Over a fence it lifts in the air and claps down after the landing. All of it is worked out from the phase and from the seconds
// to the ground, and nothing is remembered.
//
// In the yard there is no stride, but a horse who nods, turns his head or shakes it. There the hair trails behind the
// place where its roots were a tenth of a second ago. Those places are known only as long as the pictures follow one another: a
// picture out of the blue shows the hair at rest, the same one every time.
import {clip} from '../mesh'
const {sin,cos,sqrt,PI}=Math,ease=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
// steps: the gaits that are in him now, each on its own clock (gait-change.ts). ground: 1 while the stride runs, nought in the air.
// touch: seconds since the landing, below nought until it. flight: how long the whole jump lasts.
export type Stride={steps:readonly {phase:number,gaits:{walk:number,trot:number,canter:number}}[],ground:number,touch:number,flight:number,bounce:number}
// The phase at which the crest is highest, for each gait, measured on the skin over a round.
export const highest={walk:-2.21,trot:-1.08,canter:-.55}
const KEPT=48,LATE=.115
export function swinging(rows:number,n:number){
 const by=new Float32Array(3*rows*(n+1)),up=new Float32Array(rows*(n+1)),was:{t:number,ends:Float32Array}[]=[],ends=new Float32Array(6*rows),late=new Float32Array(12*rows)
 let own:Float32Array|undefined,step:Float32Array|undefined,calm=true
 // The roots and the ends of all locks so many seconds ago.
 const ago=(t:number,to:number,seconds:number)=>{
  let i=was.length-1;while(i>0&&was[i-1].t>t-seconds)i--
  const b=was[i],a=was[Math.max(0,i-1)],f=a===b?1:clip((t-seconds-a.t)/(b.t-a.t));for(let k=0;k<6*rows;k++)late[to+k]=a.ends[k]+(b.ends[k]-a.ends[k])*f
 }
 function to(t:number,aim:Float32Array,ride?:Stride){
  if(!own||!step)return
  if(ride){was.length=0;calm=false;return stride(ride)}
  const last=was.at(-1);if(last&&!(t>last.t&&t<last.t+.2))was.length=0
  for(let i=0;i<rows;i++){const a=3*i*(n+1),e=a+3*n;for(let c=0;c<3;c++){ends[6*i+c]=aim[a+c];ends[6*i+3+c]=aim[e+c]}}
  was.push({t,ends:was.length>=KEPT?was.shift()!.ends:new Float32Array(6*rows)});was.at(-1)!.ends.set(ends)
  if(was.length<2){if(!calm){by.fill(0);up.fill(0);calm=true}return}
  calm=false;ago(t,0,LATE);ago(t,6*rows,2.1*LATE)
  for(let i=0;i<rows;i++){
   const kind=own[4*i+3],loose=kind===3?.05:(.75+.35*own[4*i])*(kind===1?1:.8),L=step[i]*n,k=6*i,q=k+6*rows
   for(let c=0;c<3;c++){
    // How far root and end have come since, and how the hair that was thrown swings past the place where it stopped.
    const r=(late[k+c]-ends[k+c])*1.15-(late[q+c]-late[k+c])*.42,e=(late[k+3+c]-ends[k+3+c])*1.15-(late[q+3+c]-late[k+3+c])*.42
    for(let j=1;j<=n;j++){const f=j/n,g=(j-1)/n,most=(x:number,y:number)=>(r+(e-r)*x)*x*y;let v=(most(f,1)-most(g,1))/L*n*loose;v=1.1*Math.tanh(v/1.1);by[3*(i*(n+1)+j)+c]=v}
   }
  }
 }
 function stride({steps,ground,touch,flight,bounce}:Stride){
  // The foremost locks of the mane are short of weight above them and curled up like a hook: they get a third of it.
  // In the air the stride stands still, and weight is gone from the moment the hind feet leave the ground until the forefeet are down.
  const air=touch<0&&flight>0?-touch:0,gone=air?flight+touch:0
  for(let i=0;i<rows;i++){
   const soft=own![4*i],moment=own![4*i+2],kind=own![4*i+3],free=(kind===3?.04:kind===2?.5:kind===1?.70:1)*(.65+.35*soft)*(kind===1?1:.30+.70*ease(moment/2.2)),row=i*(n+1),front=kind===1
   for(let j=1;j<=n;j++){
    const f=j/n,lag=.75+.9*f+(front?.10:.16)*moment,w=free*(.15+.85*f),k=row+j
    let lift=0,high=0,side=0
    if(ground>.001)for(const {phase,gaits:g} of steps){
     // Floating goes farther than falling: down there is the neck.
     if(g.canter){const a=phase-highest.canter-lag,c=cos(a);lift+=g.canter*(c>0?.29*c*sqrt(c):.11*c);high+=.17*g.canter*sin(a+.5);side+=.09*g.canter*sin(a+moment*.5)}
     if(g.trot){const c=cos(2*phase-highest.trot-1.3*lag);lift+=g.trot*(c>0?.16*c:.07*c)}
     if(g.walk)lift+=.035*g.walk*cos(2*phase-highest.walk-.8*lag)
    }
    lift*=ground*(1+.5*bounce);high*=ground;side*=ground
    // Off the ground it is pressed on for a moment, then it floats, and the air of the leap plays with its ends.
    if(air){const u=clip((gone-.05-.10*f-.02*(moment%4))/.22),v=clip((air+.05)/.12);lift+=.56*ease(u)*(.55+.45*v)+.15*u*clip(air/.1)*sin(gone*31+moment*2.3+4*f);high+=.42*ease(u)*v-.22*sin(PI*clip(gone/.2))}
    // After the landing it comes down late, claps on the neck and springs off once more.
    else if(touch<1.2){const s=Math.max(0,touch-.05*f-.02*(moment%1)),out=Math.exp(-8*s)*(1-ease((touch-.8)/.4));lift+=.41*out*cos(s*21);high+=out*(.175*cos(s*19)+.42*sin(s*19))}
    up[k]=lift*w;by[3*k]=(front?.10:-.06)*lift*w;by[3*k+1]=high*w;by[3*k+2]=side*w
   }
  }
 }
 return {by,up,to,of(o:Float32Array,s:Float32Array){own=o;step=s}}
}
