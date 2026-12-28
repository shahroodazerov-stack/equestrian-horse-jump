// The whole way once in the running game: a career stands at the gate, a scripted rider rides
// the round, the photographer works behind the page after it, and on Monday the prints lie
// on the page of the week and one is kept. The processor draws, so he is told not to mind.
//   npx tsx tools/career/photo-game.ts OUT [level=2] [place=paris] [nth=0] [stage=0] [tall=130]
// With blind=1 nothing is drawn: the ring is built, the ride is ridden and the prints are
// empty paper. That tries the way and needs no turn at the render lock. list=1 names the gates.
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright'
import {play} from './play'
// @ts-expect-error a script without types
import {heldByCaller,take} from '../shoot/lock.mjs'
const [out,...rest]=process.argv.slice(2),o=Object.fromEntries(rest.map(a=>a.split('=') as [string,string])),W=+(process.env.W??1280),H=+(process.env.H??720);mkdirSync(out,{recursive:true})
let saved='',seen=0
try{play({level:'strong',seed:+(o.seed??7),seasons:4,on:{gate(at,t){
 if(o.list)console.log(t.show.place,t.show.level,t.cls.name,t.cls.tall,t.stage,t.course.mode);if(t.show.level<+(o.level??1)||o.place&&t.show.place!==o.place||t.stage!==+(o.stage??0)||t.course.mode!==+(o.mode??0)||o.tall&&t.cls.tall!==+o.tall||seen++<+(o.nth??0))return
 at.career.state!.memory=at.memory;saved=JSON.stringify(at.career);console.log(t.show.place,'level',t.show.level,t.cls.name,'round',t.stage+1);throw Error('enough')
}}})}catch(e){if((e as Error).message!=='enough')throw e}
if(!saved)throw Error('Nobody stands at that gate')
if(o.list)process.exit()
const free=o.blind||heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock'))
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await (await b.newContext({viewport:{width:W,height:H}})).newPage();p.setDefaultTimeout(900000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,700));process.exitCode=1});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:q}))},+(process.env.Q??3))
 const t0=Date.now(),lap=(t:string)=>console.log(((Date.now()-t0)/1000).toFixed(1).padStart(6),t),text=()=>p.evaluate(()=>document.getElementById('ui')!.innerText.replace(/\s+/g,' ').slice(0,300))
 await p.goto((process.env.BASE||'http://127.0.0.1:5411/')+'?graphics=gl');await p.waitForSelector('body:not(.coming) .home',{state:'attached'});lap('the game is open')
 const press=(a:string)=>p.evaluate(a=>{const b=document.createElement('button');b.dataset.act=a;document.getElementById('ui')!.append(b);b.click();b.remove()},a),screen=()=>p.evaluate('app.screen') as Promise<string>
 await p.evaluate(`(async()=>{window.app=(await import('/web/app/state.ts')).app;window.D=await import('/web/career/photos/desk.ts');window.S=await import('/web/career/photos/store.ts');D.trial.always=true;${o.blind?'app.view.draw=()=>{const g=app.view.r.getContext();g.bindFramebuffer(g.FRAMEBUFFER,null);g.clearColor(.45,.5,.55,1);g.clear(g.COLOR_BUFFER_BIT);window.drawn=(window.drawn??0)+1};':''}app.disk.career=${saved}})()`)
 await press('career');await p.waitForSelector('[data-act=c-ride]');lap('the page before the start')
 await p.evaluate(()=>document.querySelector<HTMLElement>('[data-act=c-ride]')!.click());await p.waitForFunction(`app.screen==='riding'&&app.run?.rec.c===app.course`);lap('in the ring')
 // The scripted rider sits on the horse of the career and brings a round home.
 lap('ridden: '+await p.evaluate(`(async()=>{const {Run}=await import('/web/run.ts'),{Rider,skills}=await import('/tools/riding/players.ts'),{coreOf}=await import('/web/riding-core.ts'),{packAssists}=await import('/content/ride-events.ts'),rec=app.run.rec
  for(let k=${+(o.try??0)};k<20;k++){const run=new Run(coreOf(rec.version),app.course,rec.horse,packAssists(skills.near.help),rec.fatigue,0,undefined,rec),r=new Rider(app.course,skills.near,String(k));while(!run.finished&&run.s[0]<120*app.course.limit*1.8)run.step(r.ride(run.s));if(run.s[29]===1){app.run=run;return run.s[26].toFixed(2)+' s, '+run.s[27]+' faults'}}})()`))
 for(let i=0;i<900&&await screen()!=='results';i++){await p.waitForTimeout(400);if(['away','verdict','watch','honour'].includes(await screen()))await p.keyboard.press('Enter')}
 lap('the result: '+await text());console.log('to be taken',await p.evaluate('D.trial.left'))
 // How long the page stands still while he works. Without a graphics card only blind=1 says something.
 await p.evaluate(`(()=>{const w=window.busy={from:performance.now(),n:0,sum:0,most:0,over:0},raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>raf(t=>{const a=performance.now();f(t);const d=performance.now()-a;w.n++;w.sum+=d;w.most=Math.max(w.most,d);if(d>12)w.over++})})()`)
 console.log('press',await p.evaluate(()=>{const b=document.querySelector<HTMLElement>('#ui .primary')!;b.click();return b.dataset.act+' '+b.innerText}));await p.waitForFunction(`app.screen!=='results'`);lap('the next page: '+(await text()).slice(0,120))
 await p.waitForFunction('D.trial.left===0');console.log('at work',await p.evaluate(`(()=>{const w=window.busy;return ((performance.now()-w.from)/1000).toFixed(1)+' s, '+w.n+' steps, '+(w.sum/w.n).toFixed(1)+' ms each, the longest '+w.most.toFixed(0)+' ms, '+w.over+' over 12 ms'})()`));await p.waitForTimeout(2000);await p.screenshot({path:out+'/behind.png'});lap('taken')
 const got=await p.evaluate(`(async()=>Promise.all(S.all(app.disk.career).map(async q=>{const a=new Uint8Array(await (await fetch(S.urlOf(q))).arrayBuffer());let s='';for(const v of a)s+=String.fromCharCode(v);return {...q,data:btoa(s)}})))()`) as {id:string,data:string,shot:{kind:string,tick:number}}[]
 for(const [i,{data,...q}] of got.entries()){writeFileSync(`${out}/print-${i}.jpg`,Buffer.from(data,'base64'));console.log(' ',JSON.stringify(q).slice(0,420),Math.round(data.length*.75/1000)+' kB')}
 // The rest of the show is left out, the lorry drives home, and it is Monday.
 const out_=()=>p.evaluate(`!app.disk.career.state.visit`);await press('career')
 for(let i=0;i<40&&!await out_();i++){
  if(await p.evaluate(`!!app.disk.career.state.visit.live`)){await press('c-scratch');await press('c-scratch')}else await press(await p.$('#ui [data-act=c-leave]')?'c-leave':'c-skip')
  await p.waitForTimeout(150)
 }
 lap('Monday: '+await text());await p.waitForSelector('.prints img');await p.waitForTimeout(400);await p.screenshot({path:out+'/monday.png'})
 await p.click('.prints [data-act^=c-print]');await p.waitForTimeout(400);await p.screenshot({path:out+'/kept.png'});lap('kept: '+await p.evaluate(`JSON.stringify(S.prints(app.disk.career).map(q=>[q.horse,q.place,q.kept,q.pos,q.among]))`))
 const h=await p.evaluate(`S.prints(app.disk.career)[0].h`);await press('c-album'+h);await p.waitForSelector('.album img');await p.waitForTimeout(300);await p.screenshot({path:out+'/album.png'});lap('the pictures: '+await text())
}finally{await b.close();await free()}
