// HOW LONG DOES THE GAME THINK FOR ONE PICTURE? The real game rides, with a card
// that draws nothing, and every picture is timed: riding, poses, sound, display
// and all that three.js does before the card has its orders. What the card and
// its driver need comes on top. Seconds are those of this machine, so compare
// before with after and never with a player's computer.
//
//   node tools/cost-script.mjs                          Paris on Cinematic
//   node tools/cost-script.mjs Rome --preset=balanced
//   node tools/cost-script.mjs "Athens night"           under the lamps
//   node tools/cost-script.mjs "Dublin rain"            on a wet day
//   node tools/cost-script.mjs Burghley                 one of the landscapes
//   node tools/cost-script.mjs --seconds=40 --most=40   longer, and more lines
//   node tools/cost-script.mjs --json=before.json       keep the numbers
//   node tools/cost-script.mjs --query=engine=off        the same without the compiled engine
//   node tools/cost-script.mjs --tree=draw,update --least=.05   what these call, level by level
//   node tools/cost-script.mjs --who=toArray,normalize  who calls these, and how much of their time is whose
import {writeFileSync} from 'node:fs'
import {serve,start} from './shoot/host.mjs'
import {heldByCaller,take} from './shoot/lock.mjs'
import {nameOf,quiet,ride} from './cost/quiet.mjs'
const args=process.argv.slice(2),value=(n,d)=>args.find(a=>a.startsWith('--'+n+'='))?.slice(n.length+3)??d,place=args.find(a=>!a.startsWith('--'))??'Paris'
const quality=['auto','performance','balanced','cinematic'].indexOf(value('preset','cinematic')),seconds=Number(value('seconds',20)),most=Number(value('most',25))
if(quality<0)throw Error('Unknown preset')
const free=heldByCaller()?()=>{}:await take(()=>console.error('waiting for the render lock')),trouble=new Set()
const {vite,base}=await serve(t=>trouble.add(t),5199),browser=await start()
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}});p.setDefaultTimeout(180000)
 p.on('pageerror',e=>trouble.add('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')trouble.add(m.text().slice(0,300))})
 await p.addInitScript(quiet)
 await p.routeWebSocket(/./,()=>{})
 await p.goto(base+'index.html?graphics=gl&menu'+(value('query','')&&'&'+value('query','')));await p.waitForSelector('body:not(.coming) .home')
 const city=await p.evaluate(ride,[place,quality])
 const c=await p.context().newCDPSession(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:250})
 // Setting off. Guided, he needs one word and then goes by himself.
 const go=setInterval(()=>p.evaluate(()=>{const a=window.app_;if(a.screen==='pause')document.querySelector('[data-act=continue]')?.click();else if(a.run.s[4]<2)for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:a.cfg.bindings.up,bubbles:true}))}).catch(()=>{}),700)
 await p.waitForTimeout(3000)
 await p.evaluate(()=>{window.frames_.length=0;window.ticks_=window.app_.run.s[0]})
 const born=(await (async()=>{await c.send('Performance.enable');return (await c.send('Performance.getMetrics')).metrics})()).find(m=>m.name==='NavigationStart').value
 await c.send('Profiler.start');await p.waitForTimeout(seconds*1000)
 const {profile}=await c.send('Profiler.stop');clearInterval(go)
 // What the engine holds, part by part. The game has loaded this module already, so it is the same one.
 const held=await p.evaluate(async()=>(await import('/web/engine/engine.ts')).engine()?.report().memory??[]).catch(()=>[])
 const {frames,screen,ticks,jumps}=await p.evaluate(()=>({frames:window.frames_,screen:window.app_.screen,ticks:window.app_.run.s[0]-window.ticks_,jumps:window.app_.run.s[24]}))
 // A frame can hold several callbacks. Those with the same time belong together.
 const beats=[];let was;for(const [at,ms,t] of frames){if(t!==was)beats.push({at,ms,to:at+ms});else{const b=beats.at(-1);b.ms+=ms;b.to=at+ms}was=t}
 const line=beats.map(b=>b.ms).sort((a,b)=>a-b),q=x=>+line[Math.min(line.length-1,Math.floor(line.length*x))].toFixed(2),mid=q(.5)
 const n=beats.length,sum={place:city,preset:value('preset','cinematic'),pictures:n,screen,ridden:+(ticks/120).toFixed(1),fence:jumps,ms:{middle:mid,slow:q(.95),slowest:q(.99),worst:q(1)},over:line.filter(b=>b>8).length}
 // Own time by function, and time with all that it calls. Pictures that took
 // more than twice the usual are stops and are told apart from the rest.
 const node=new Map(profile.nodes.map(k=>[k.id,k])),up=new Map();for(const k of profile.nodes)for(const j of k.children??[])up.set(j,k.id)
 const name=nameOf
 // For a function of three.js that everybody uses: the nearest file of the game above it.
 const roots=(value('tree')??'').split(',').filter(Boolean).map(w=>({w,t:0,in:new Map()}))
 const asked=(value('who')??'').split(',').filter(Boolean),callers=new Map(asked.map(w=>[w,new Map()]))
 const add=(m,k,t)=>m.set(k,(m.get(k)??0)+t),own=new Map(),all=new Map(),files=new Map(),usual=beats.filter(b=>b.ms<=2*mid).length
 let clock=profile.startTime/1000-born*1000,j_=0
 profile.samples.forEach((id,i)=>{
  clock+=profile.timeDeltas[i]/1000;const t=(profile.timeDeltas[i+1]??0)/1000;while(j_<n-1&&beats[j_].to<clock)j_++
  const b=beats[j_];if(clock<b.at||clock>b.to)return
  const me=name(node.get(id)),stop=b.ms>2*mid,A=stop?b.all??=new Map():all
  if(!stop){add(own,me,t);add(files,me.split(' ')[0],t)}
  if(!stop&&asked.length){const line=[];for(let j=id;j;j=up.get(j))line.push(name(node.get(j)));for(const w of asked){const at=line.findLastIndex(l=>l.replace(/:\d+$/,'').endsWith(w));if(at>=0)add(callers.get(w),line.slice(at+1).filter(l=>l.startsWith('web/')).slice(0,3).join(' < ')||'three alone',t)}}
  if(!stop&&roots.length){const line=[];for(let j=id;j;j=up.get(j))line.push(name(node.get(j)));for(const root of roots){let at=line.findLastIndex(l=>l.replace(/:\d+$/,'').endsWith(' '+root.w));if(at<0)continue;root.t+=t;for(let k=root;--at>=0;){let q=k.in.get(line[at]);if(!q)k.in.set(line[at],q={t:0,in:new Map()});q.t+=t;k=q}}}
  const seen=new Set();let under;for(let j=id;j;j=up.get(j)){const w=name(node.get(j));if(!seen.has(w)){seen.add(w);add(A,w,t);if(b.ms>1.45*mid)add(b.each??=new Map(),w,t)}if(stop&&under)((b.calls??=new Map()).get(w)??b.calls.set(w,new Set()).get(w)).add(under);under=w}})
 const top=(m,k=most)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,k).map(([w,t])=>[w,+(t/usual).toFixed(3)])
 // Of a stop only what took longer than it does in a usual picture, and of those only the deepest: a caller whose
 // delay is nearly all one callee's says nothing.
 const beyond=b=>{
  const more=new Map([...b.all].map(([w,t])=>[w,t-(all.get(w)??0)/usual]).filter(([w,t])=>t>1&&!/^\(root|^ |loop\.ts/.test(w))),hides=new Set()
  for(const [w,t] of more)for(const j of b.calls.get(w)??[])if(j!==w&&(more.get(j)??0)>.8*t)hides.add(w)
  return [...more].filter(([w])=>!hides.has(w)).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([w,t])=>w+' '+t.toFixed(1))
 }
 const stops=beats.filter(b=>b.all).sort((a,b)=>b.ms-a.ms).slice(0,Number(value('stops',6))).map(b=>({after:+((b.at-beats[0].at)/1000).toFixed(1),ms:Math.round(b.ms),in:beyond(b)}))
 // Whatever interrupts the page falls on everything alike, in step with how long it usually takes. What takes far more of a
 // slow picture than its share is the cause of slow pictures.
 const slow=beats.filter(b=>b.ms>1.45*mid),share=(m,k)=>[...m].map(([w,t])=>[w,t/k]),late=new Map();for(const b of slow)for(const [w,t] of b.each??[])add(late,w,t)
 const rate=slow.reduce((m,b)=>m+b.ms,0)/Math.max(1,slow.length)/mid,causes=share(late,Math.max(1,slow.length)).map(([w,t])=>[w,t-rate*(all.get(w)??0)/usual,t,(all.get(w)??0)/usual]).filter(c=>c[1]>.05).sort((a,b)=>b[1]-a[1]).slice(0,14).map(c=>[c[0],...c.slice(1).map(x=>+x.toFixed(3))])
 Object.assign(sum,{slow:slow.length,causes,usual,files:top(files),own:top(own),all:top(all,most*2),stops})
 console.log(`${city}, ${sum.preset}: ${n} pictures in ${seconds} s, ${sum.ridden} s ridden, at fence ${jumps}, page ${screen}\nScript for one picture: middle ${sum.ms.middle} ms, 95 of 100 under ${sum.ms.slow}, 99 under ${sum.ms.slowest}, worst ${sum.ms.worst}. ${sum.over} over 8 ms.`)
 if(held.length)console.log('Memory of the engine, MB now and at most: '+held.filter(h=>h[2]).map(([part,now,most])=>`${part} ${(now/1048576).toFixed(2)} and ${(most/1048576).toFixed(2)}`).join(', ')+'.')
 for(const b of stops)console.log('  stop of '+b.ms+' ms after '+b.after+' s: '+b.in.join(', '))
 {console.log(`\nWhat ${sum.slow} slow pictures have more than their share of: beyond the share, there, usually, ms`);for(const c of sum.causes)console.log(c.slice(1).map(x=>x.toFixed(2).padStart(7)).join('')+'  '+c[0])}
 for(const [w,m] of callers){console.log('\nWho calls '+w+', ms in a usual picture');for(const [l,t] of top(m,10))console.log('  '+t.toFixed(3).padStart(7)+'  '+l)}
 const least=+(value('least')??.05),branch=(k,deep)=>{for(const [w,q] of [...k.in].sort((a,b)=>b[1].t-a[1].t))if(q.t/usual>=least){console.log((q.t/usual).toFixed(3).padStart(9)+'  '+'  '.repeat(deep)+w);branch(q,deep+1)}}
 for(const root of roots){console.log('\nWhat '+root.w+' calls, ms in a usual picture: '+(root.t/usual).toFixed(3));branch(root,0)}
 for(const [title,list] of [['By file, own time',sum.files],['By function, own time',sum.own],['With all it calls',sum.all]]){console.log('\n'+title+', ms in a usual picture');for(const [w,t] of list)console.log('  '+t.toFixed(3).padStart(7)+'  '+w)}
 if(value('json'))writeFileSync(value('json'),JSON.stringify(sum,null,1))
}catch(e){console.error(e.message);process.exitCode=1}
finally{await browser.close();await vite.close();await free()}
for(const t of trouble)console.log('! '+t.split('\n')[0])
process.exit()
