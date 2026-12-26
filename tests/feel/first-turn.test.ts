// Somebody new steers from the first turn of the first lesson. The horse waits for him there, one key makes
// the turn his, and whoever does nothing or takes the wrong side still gets home over every fence.
import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {schoolmaster} from '../../content/horses'
import {unpackAssists} from '../../content/ride-events'
import {lessons} from '../../content/lessons'
import {Lesson,helpOf} from '../../web/interface/lesson'
import {coreFile,schoolVersion} from '../../web/riding-core'
import {Run,again as back} from '../../web/run'
import {approach} from '../../web/stride'
import {SharedTurn} from '../../web/ride/shared-turn'
import {Beginner} from '../interface/beginner'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(schoolVersion))),c=lessons[0]
type Hand='none'|'told'|'wrong'
function ride(seed:number,hand:Hand){
 let help=helpOf(0,false);const run=new Run(wasm,c,0,help,0,0,undefined,{version:schoolVersion,mount:{...neutral,...schoolmaster}}),s=run.s,b=new Beginner(seed),l=new Lesson(run,c,0,'Orion',()=>'',(ask,turning)=>{help=helpOf(0,ask,turning)})
 b.input.ups=()=>1;b.input.halted=()=>s[4]<.3;b.input.reverses=()=>true;b.input.saddle=()=>({help:unpackAssists(help),target:s[5],air:s[19]>=0,country:false,own:true})
 const said:string[]=[];let since=-1,wide=0,went=false,way=0
 while(!run.finished&&s[0]<120*200){
  if(l.frame()){b.again();b.input.steps.length=0;b.input.queue=0;continue}
  const line=l.say(),a=run.shares!.ahead(run.j),t=s[0]/120;if(line&&line!==said.at(-1))said.push(line)
  b.look(t,{line,near:approach(c,s),target:s[25]<0?0:s[24],alone:true},c,s)
  const cmd=b.input.read(0);cmd[6]=help
  // Half a second after the word he presses, and holds until the turn is over.
  const word=/\{(left|right)\} Turn/.exec(line);if(word&&since<0){since=t;way=word[1]==='left'?-1:1}
  if(since>=0&&a&&a.left<0)went=true;if(went&&(!a||a.left>3)){since=-1;went=false}
  cmd[0]=hand==='none'||since<0||t<since+.5?0:hand==='wrong'&&t<since+1.2?-way:way
  run.step(cmd,e=>l.event(e));if(s[25]>=0){const p=run.path[run.j];wide=Math.max(wide,Math.hypot(p[0]-s[1],p[1]-s[2]))}
 }
 ok(run.finished,hand+' '+seed+' never gets home');return {rec:run.finish(),run,said,wide,back:l.back}
}
for(const hand of ['none','told','wrong'] as const){
 const all=[1,2,3,4].map(k=>ride(k,hand))
 for(const q of all){
  ok.equal(q.rec.result.status,1);ok.equal(q.rec.result.score,0,hand+' brings a pole down');ok(q.back<2,hand+' is taken back twice')
  ok(q.said.some(t=>/\{right\} Turn/.test(t)),'He is told to turn')
  ok.equal(q.run.shares!.own,hand==='none'?0:2,hand);ok.equal(q.said.includes('That turn was yours.'),hand!=='none')
  ok(q.wide<4,hand+' leaves the line by '+q.wide.toFixed(1)+' m')
 }
 // What is kept of the ride is what the horse was told, so it plays back the same.
 const again=back(wasm,all[0].rec,all[0].rec.ticks);ok.deepEqual([...again.s],[...all[0].run.s])
 console.log(hand.padEnd(6),'home and clear, at most',Math.max(...all.map(q=>q.wide)).toFixed(1),'m beside the line')
}
// A line that only comes straight to a fence is no turn. On the first Friday "Turn right" flashed up for 13 degrees, and the way goes left.
{
 const path:[number,number][]=[[0,0]],add=(deg:number,n:number)=>{for(let i=0;i<n;i++){at+=deg/n*Math.PI/180;const [x,y]=path.at(-1)!;path.push([x+Math.sin(at),y+Math.cos(at)])}};let at=0
 add(0,20);add(13,4);add(0,10);add(-94,20);add(0,20)
 const turn=new SharedTurn(path);for(let j=0;j<40;j++)ok.notEqual(turn.asks(j,6),1);ok.equal(turn.asks(32,6),-1)
}
