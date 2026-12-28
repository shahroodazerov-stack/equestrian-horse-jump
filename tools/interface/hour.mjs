// The first hour as a script. After the eight lessons somebody goes on who
// presses only what the plate lies on, which is Enter, and reads what stands on
// the page: the first Grand Prix class, then the career from its first page to
// the end of the first weekend. It writes down at which minute he sees which
// page, how many words he has to read there and what he presses.
//   PORT=5181 node tools/interface/hour.mjs [out.json]
// The rides are ridden in the real simulation, without the picture, by the
// beginner of tools/riding/players.ts, who steers himself. Reading takes 0.24 s a word, at most 80 words a
// page, and each press 1.2 s. The lessons themselves are in tests/interface/beginner.ts.
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const {chromium}=createRequire(pathToFileURL(process.cwd()+'/package.json'))('playwright')
const base=process.env.BASE||`http://127.0.0.1:${process.env.PORT||5181}/`,start=+(process.env.START||460),out=process.argv[2],speed=+(process.env.SPEED||8),most=+(process.env.MOST||3600)
const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox']}),p=await b.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',e=>console.log('ERROR ON THE PAGE',e.message.slice(0,300)))
for(const part of ['scene','stable-set'])await p.route(`**/web/${part}.ts*`,r=>r.fulfill({contentType:'text/javascript',body:"export * from '/tests/still-view.ts'"}))
await p.addInitScript(()=>{
 localStorage.setItem('last-stride-first','1')
 window.warp=1
 const now=performance.now.bind(performance),raf=requestAnimationFrame.bind(window);let last=now(),t=last
 const at=()=>{const n=now();t+=(n-last)*window.warp;last=n;return t}
 performance.now=at;window.requestAnimationFrame=f=>raf(()=>f(at()))
})
await p.goto(base+'?still=/venues/0.webp');await p.waitForSelector('body:not(.coming) .home',{timeout:120000})
await p.evaluate(async()=>{
 const [{app},{input},{lessons}]=await Promise.all(['/web/app/state.ts','/web/app/input.ts','/content/lessons.ts'].map(q=>import(q)))
 window.app=app
 for(const c of lessons.slice(0,-1))app.disk.best[c.id+'-a1-0']=5
 const {Rider,skills}=await import('/tools/riding/players.ts'),skill={...skills.beginner,line:false,wander:.3}
 let run,rider,rides=0
 input.read=()=>{
  if(app.run!==run){run=app.run;rider=new Rider(app.course,skill,++rides)}
  const cmd=rider.ride(app.run.s);cmd[6]=input.cfg.help;return cmd
 }
})
let clock=start;const log=[],stamp=()=>`${Math.floor(clock/60)}:${String(Math.floor(clock%60)).padStart(2,'0')}`
const look=()=>p.evaluate(()=>{
 const ui=document.querySelector('#ui'),seen=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0},here=ui.querySelector('.here')??ui.querySelector('[data-first]')??ui.querySelector('.primary')
 const text=(ui.innerText??'').replace(/\s+/g,' ').trim(),shown=[...ui.querySelectorAll('*')].filter(e=>!e.children.length||[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())).filter(seen).map(e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join(' ')).join(' ')
 return {screen:window.app.screen,title:ui.querySelector('h1,h2,h3')?.innerText??'',text,words:shown.split(/\s+/).filter(w=>/[\p{L}\d]/u.test(w)).length,press:here?.innerText?.replace(/\s+/g,' ').trim()??'',act:here?.dataset?.act??'',ticks:window.app.run?.s[0]??0,choices:[...ui.querySelectorAll('[data-act]')].filter(seen).map(e=>e.dataset.act)}
})
const moving=['riding','boot','away','salute','bow','replay']
async function settled(){let a=await look();for(let i=0;i<20;i++){await p.waitForTimeout(150);const q=await look();if(q.screen===a.screen&&q.text===a.text)return q;a=q}return a}
async function ride(){
 const from=stamp();let last=0,course='',held=0
 for(let i=0;i<4000;i++){
  await p.evaluate(s=>window.warp=s,speed);await p.waitForTimeout(100);const q=await look()
  if(q.screen==='riding'){if(q.ticks<last)clock+=last/120;last=q.ticks;course=await p.evaluate(()=>app.course.name)}
  else if(!moving.includes(q.screen)){break}
  else if(++held>25){held=0;await p.keyboard.press('Enter')}
 }
 await p.evaluate(()=>window.warp=1);clock+=last/120+4
 const r=await p.evaluate(()=>app.lastResult?.result);log.push({at:from,ride:course,seconds:Math.round(last/120),faults:r?.score,status:r?.status});console.log(from,'  RIDE',course,Math.round(last/120)+' s',r?.status===1?r.score+' faults':'status '+r?.status)
}
async function read(q){
 log.push({at:stamp(),screen:q.screen,title:q.title,words:q.words,press:q.press,act:q.act,text:q.text});console.log(stamp(),q.screen.padEnd(10),String(q.words).padStart(4)+' words ',q.title.slice(0,34).padEnd(35),'>',q.press.slice(0,60),'['+q.act+']')
 clock+=1.2+.24*Math.min(80,q.words)
}
// Presses the plate until `end` says that it is enough.
async function on(end){
 let same=0,before=''
 while(clock<most){
  const q=await settled()
  if(moving.includes(q.screen)){await ride();continue}
  // A slow machine loses the focus of the page. Nobody reads that.
  if(q.screen==='pause'){await p.keyboard.press('Enter');await p.waitForTimeout(300);continue}
  await read(q);if(end(q))return q
  const key=q.screen+q.text;same=key===before?same+1:0;before=key
  if(same>2){console.log('STUCK. Choices: '+q.choices.join(' '));return q}
  if(same)await p.locator('.here,.primary').first().click({timeout:2000}).catch(()=>{});else await p.keyboard.press('Enter')
  // The place may still be building behind the page.
  for(let i=0;i<30;i++){await p.waitForTimeout(150);const n=await look();if(n.screen!==q.screen||n.text!==q.text)break}
 }
}
const step=async(act)=>{await p.evaluate(a=>{const e=document.querySelector(`[data-act="${a}"]`);e?.click()},act);await p.waitForTimeout(300)}
// The last lesson, then what its report proposes.
await p.evaluate(async()=>{const {action}=await import('/web/app/flow.ts').catch(()=>({}));action?.('lesson7')});await p.waitForFunction(()=>app.screen==='riding',undefined,{timeout:60000})
let reports=0
await on(q=>q.screen==='results'&&++reports===3)
console.log('--- the career')
await step('home');let q=await settled();await read(q)
if(q.choices.includes('career'))await step('career')
const career=process.env.WEEKEND?new RegExp(process.env.WEEKEND):/$^/
await on(q=>career.test(q.text))
if(out)writeFileSync(out,JSON.stringify(log,null,1))
await p.screenshot({path:(process.env.SHOT||'/tmp/hour')+'.png'});await b.close()
