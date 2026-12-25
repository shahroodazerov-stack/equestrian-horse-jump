// The running game against its own ride. A rider of the test bench goes round in the real game, at so many pictures a second and
// between the ticks as on every screen, and the horse of each picture is held against the same ride drawn tick by tick. Whatever the
// game does otherwise than the tools shows here: they once drew a horse whose head was 7 cm away from the one on the screen, and
// up to 33. The card draws nothing meanwhile, so 1300 pictures take a minute and a half.
//   node tools/jump/in-the-game.mjs [site=5] [who=good] [most=1300] [fps=60] [port=5411]
// For each part: how far off in the mean and at the most, in millimetres, and how much of that comes from one picture to the next.
import {readFileSync} from 'node:fs'
import {root,serve,start} from '../shoot/host.mjs'
const word=Object.fromEntries(process.argv.slice(2).map(a=>a.split('='))),{vite,base}=await serve(t=>console.log(t),+(word.port??5411)),browser=await start()
try{
 const c=await browser.newContext({viewport:{width:640,height:360}}),p=await c.newPage();p.setDefaultTimeout(400000)
 p.on('pageerror',e=>console.log('PAGE '+(e.stack??e.message).slice(0,400)));await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(()=>{localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:1}))})
 // The clock and the card of tools/cost-ride.mjs.
 await p.addInitScript(readFileSync(root+'/tools/cost/ride.js','utf8'));await p.addInitScript(()=>{window.blind=window.plain=true})
 await p.goto(base+'?graphics=gl')
 while(!await p.evaluate(async()=>!!(await import('/web/app/state.ts')).app.view))await p.waitForTimeout(200)
 console.log(await p.evaluate(async([site,who,most,fps])=>{
  const own=f=>import(performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f),rest=ms=>new Promise(r=>setTimeout(r,ms))
  const {app}=await own('/web/app/state.ts'),{input}=await own('/web/app/input.ts'),{pick}=await own('/web/app/pages/brief.ts'),{visit,coursesAt}=await own('/content/circuit.ts'),{Rider,skills}=await import('/tools/riding/players.ts')
  const {action}=await own('/web/app/flow.ts'),{Run}=await own('/web/run.ts'),{coreOf}=await own('/web/riding-core.ts'),{landmarks}=await own('/web/anatomy.ts'),{travel}=await own('/web/travel.ts')
  const course=visit(coursesAt(site)[3],site,0,true);await travel(course);pick(course,'circuit');await rest(300)
  for(let i=0;i<600&&document.getElementById('preparing');i++)await rest(100)
  for(let i=0;i<900&&!document.querySelector('.before.alive');i++)await rest(100)
  await rest(1500);window.hold();for(let i=0;i<6;i++){window.tick(1000/fps);await rest(5)}
  action('start')
  const read=input.read;let run,rider;input.read=()=>{if(app.run!==run){run=app.run;rider=new Rider(app.course,skills[who],1)}return rider.ride(app.run.s)}
  // Points of the resting horse and the bone that carries each of them.
  const spots={withers:['Spine',.36,1.66,0],croup:['Pelvis',-.55,1.62,0],poll:['Neck',1.05,2,0],nose:['Poll',1.45,1.55,0]};['LH','LF','RH','RF'].forEach((l,i)=>{spots[l]=[l+'Foot',i%2?.699:-.71,0,landmarks(i)[2].z]})
  const V=app.view.camera.position.constructor,parts=Object.keys(spots),where=a=>{
   a.root.updateMatrixWorld(true);const {bones,boneInverses}=a.horse.skeleton
   return Object.fromEntries(parts.map(k=>{const [bone,...at]=spots[k],i=bones.findIndex(b=>b.name===bone);return [k,a.root.worldToLocal(new V(...at).applyMatrix4(boneInverses[i]).applyMatrix4(bones[i].matrixWorld)).toArray()]}))
  }
  const shown=[],draw=app.view.draw;app.view.draw=function(s,...rest){const r=draw.call(this,s,...rest);if(app.screen==='riding'&&app.run?.s[0]>2)shown.push([s[0],where(app.view.actor)]);return r}
  for(let n=0;n<most&&(app.screen==='riding'||n<900);n++){
   // One picture comes late, so that all the others lie between two ticks.
   app.lastDisplay=performance.now();window.tick(1000/fps*(n===20?1.35:1))
   if(n%10===9){const gl=app.view.r.getContext(),mark=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();do await rest(0);while(gl.getSyncParameter(mark,gl.SYNC_STATUS)!==gl.SIGNALED);gl.deleteSync(mark)}
   if(app.presentation)await rest(5)
  }
  input.read=read;app.view.draw=draw
  const mine=app.run,rec=structuredClone(mine.finished?mine.rec:mine.finish(6));rec.c=mine.course
  const again=app.run=new Run(coreOf(rec.version),mine.course,app.horse,rec.help,rec.fatigue,rec.start,rec),{actor}=app.view,ticks=[],last=Math.floor(shown.at(-1)[0])
  for(let k=1;k<=Math.min(last+1,rec.ticks);k++){again.seek(k);const s=again.s;actor.pose(s,s[0]/120,0,again.sinceTouchdown(s),false,again.prepared,again.leanAt(s),again.lookAt(s),rec.version,again.shoesAt(s));ticks[k]=where(actor)}
  const marks=rec.events.filter(e=>e.type===3||e.type===12),place=t=>{const e=marks.filter(e=>e.tick<=t+1).at(-1);return e?(e.type===3?'take-off ':'landing ')+(e.index+1)+' + '+(t-e.tick).toFixed(1):'tick '+t.toFixed(1)}
  return [`${shown.length} pictures up to tick ${last} of riding ${rec.version}, each ${(shown[40][0]%1).toFixed(2)} into its tick`,...parts.map(k=>{
   let sum=0,n=0,most=0,at=0,jump=0,when=0,was
   for(const [t,q] of shown){
    const i=Math.floor(t+1e-6),f=t-i,a=ticks[i]?.[k],b=ticks[i+1]?.[k]??a;if(!a)continue
    const off=a.map((x,j)=>1000*(q[k][j]-x-f*(b[j]-x))),mm=Math.hypot(...off);sum+=mm;n++;if(mm>most){most=mm;at=t}
    if(was){const j=Math.hypot(...off.map((x,i)=>x-was[i]));if(j>jump){jump=j;when=t}}was=off
   }
   return `${k.padEnd(8)} mean ${(sum/n).toFixed(1)}, most ${most.toFixed(0)} (${place(at)}), from one picture to the next ${jump.toFixed(0)} (${place(when)})`
  })].join('\n')
 },[+(word.site??5),word.who??'good',+(word.most??1300),+(word.fps??60)]))
}catch(e){console.error(e.message);process.exitCode=1}
finally{await browser.close();await vite.close()}
process.exit()
