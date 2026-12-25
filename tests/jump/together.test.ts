// A jump that came together looks like one (web/jump/together.ts), and rides from before riding 30, which
// don't know the number, look as they did.
import assert from 'node:assert/strict'
import {freed,goesOn,jabbed,TOGETHER,WEIGHT} from '../../web/jump/together'
import {formOf,good,hoofForm,jumpShape,plain} from '../../web/horse/jump-form'
import {opens} from '../../web/jump/flight'
import {calm,type Mood} from '../../web/horse/reactions'
import {skeleton} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'
const at=(x:number)=>{const s=new Float32Array(192);s[TOGETHER]=x;return s}
for(const x of [0,.3,.7,1])assert.equal(freed(at(x),29),0)
assert.equal(freed(at(0),30),-1);assert.equal(freed(at(.37),30),0);assert.equal(freed(at(1),30),1)
for(let x=0;x<1;x+=.01)assert(freed(at(x+.01),30)>=freed(at(x),30)&&freed(at(x+.01),30)-freed(at(x),30)<.06)
assert.equal(formOf(undefined).free,0);assert.deepEqual(formOf(undefined),good)
// Over the top: rounder, neck lower, nose out. And it begins at nothing in the tick of the take-off, where the number is set.
const jump=(free:number,t:number)=>jumpShape(t,.85-t,.2,1,{...good,free},plain),top=[-1,0,1].map(f=>jump(f,.52))
assert(top[2].neck<top[1].neck-.15&&top[1].neck<top[0].neck-.10&&top[2].arch>1.4*top[1].arch&&top[0].arch<.7*top[1].arch&&top[2].head>top[1].head)
for(const f of [-1,1])for(const [k,v] of Object.entries(jump(f,0)))assert(Math.abs(v-jump(0,0)[k as 'neck'])<1e-6,k+' leaps at the take-off')
for(const f of [-1,1])for(let t=0;t<1.1;t+=1/120){const a=jump(f,t),b=jump(f,t+1/120);for(const k of ['pitch','neck','head','chest','tuck'] as const)assert(Math.abs(a[k]-b[k])<.045,`${k} goes too fast at ${t.toFixed(2)}`)}
// The hind legs open wider, and at the rail nobody's hoof is moved.
const back=[-1,0,1].map(free=>opens(0,3,.85,{...good,free},plain).back);assert(back[0]<.6*back[1]&&back[2]>1.2*back[1]&&back[2]<.50)
for(const free of [-1,1]){assert.equal(opens(.2,.04,.85,{...good,free},plain).back,0);assert.deepEqual(Object.values(hoofForm(true,.24,.9,.4,{...good,free})).map(Math.abs),[0,0,0])}
// Afterwards he goes on with a long neck and both ears in front, and it rings out with the number.
const after=(x:number,t:number,version=30)=>{const m:Mood=structuredClone(calm);goesOn(m,at(x),t,version);return m}
assert(after(1,.8).ears[0]>.6&&after(1,.8).neck<-.08);assert.deepEqual(after(1,.8,26),calm);assert.deepEqual(after(.35,.8),calm);assert.deepEqual(after(1,.05),calm)
// Whoever is left behind hangs on his mouth: head up, back hollow, ears flat. Only over the fence and only for him.
const jab=(behind:number,flight:number,version=30)=>{const m:Mood=structuredClone(calm),s=at(.37);s[WEIGHT]=-behind;s[19]=flight;s[43]=.8;jabbed(m,s,version);return m}
assert(jab(1,.5).neck>.18&&jab(1,.5).head>.15&&jab(1,.5).arch<-.01&&jab(1,.5).ears[0]<-1)
for(const m of [jab(1,0),jab(.55,.5),jab(-1,.5),jab(1,-1),jab(1,1),jab(1,.5,25)])assert.deepEqual(m,calm)
// It grows with how far behind he is and leaves with him: he comes forward again within a third of a second, and from the last quarter alone the head snapped down by 2 degrees more from one tick to the next.
{const turn=(i:number)=>{const m=jab(Math.min(1,1-.03*i),.5);return (m.neck+m.head)*180/Math.PI};for(let i=0;i<30;i++)assert(Math.abs(turn(i+1)-2*turn(i)+turn(i-1))<1.1,`the head snaps ${i} ticks after he has begun to come forward`)}
// On a horse: this rider hangs on the mouth and gets his balance back within a twentieth of a second. The head comes down slower than that.
{const run=ridden({rider:'good',seed:2,site:5,tall:160,drops:11,horse:1,most:3520}),off=run.rec.events.filter(e=>e.type===3).at(-1)!,bodies=await skeleton(run,1),poll:number[]=[]
 let hung=0;for(let i=20;i<100;i++){const j=bodies.at(off.tick+i,i/120);poll.push(j.poll.y);hung=Math.max(hung,-run.s[WEIGHT])}
 const most=Math.max(...poll.slice(2).map((y,k)=>Math.abs(y-2*poll[k+1]+poll[k])));assert(hung>.9,'he no longer hangs there');assert(most<.010,`his head lets go of the hand by ${(1000*most).toFixed(1)} mm in one tick`)}
console.log('A jump that came together is rounder over the top, opens behind and goes on with a long neck')
