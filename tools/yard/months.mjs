// One career through the eleven months, week by week, the way a player goes:
// the mare is covered, every week ends by the rules, and each hour is opened
// from the stable, answered and photographed. Without the 3D picture, so the
// hand on the flank shows what a machine without light shows.
//   node tools/yard/months.mjs OUT-PREFIX   (BASE, SEED, BY=you|camera|alone, W, H, TOUCH=1, TWINS=1, BOTH=1 leaves both)
import {chromium} from 'playwright'
const [out]=process.argv.slice(2),W=Number(process.env.W||1280),H=Number(process.env.H||720),base=process.env.BASE||'http://127.0.0.1:5183/',by=process.env.BY||'camera'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox']})
try{
 const x=await browser.newContext({viewport:{width:W,height:H},...(process.env.TOUCH?{hasTouch:true,isMobile:true}:{})}),p=await x.newPage();p.setDefaultTimeout(40000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,700));process.exitCode=1});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))})
 for(const part of ['scene','stable-set'])await p.route(`**/web/${part}.ts*`,r=>r.fulfill({contentType:'text/javascript',body:"export * from '/tests/still-view.ts'"}))
 await p.routeWebSocket(/./,()=>{})
 // Somebody who has been here before: a new player would get the first minute.
 await p.addInitScript(()=>localStorage.setItem('last-stride-first','1'))
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.K=await import(own('/web/career.ts'));window.S=await import(own('/web/yard/shelf.ts'));window.I=await import(own('/web/yard/waiting.ts'));window.G=await import(own('/web/yard/foal.ts'))})
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('#ui').firstElementChild.append(b)}b.click()},a)
 const home=async()=>{for(let i=0;i<8&&!await p.locator('.home').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(60)}}
 const shot=async n=>{await p.waitForTimeout(700);await p.screenshot({path:out+n+'.png'});console.log('  picture',n)}
 await act('career');await p.locator('#horsename').fill('Bright Harbour');await act('c-look3');await act('c-found');await p.waitForTimeout(200)
 console.log(await p.evaluate(([seed,twins])=>{const c=window.c=s.disk.career,m=c.state.horses[0];m.sex=0;c.state.week=12;c.cash=90000
  // Eleven months with a foal at the end, one or two of them at the beginning.
  for(let k=seed;k<seed+900;k++){const no=S.coverMare(c,m.id,S.suitors(c)[1].key);if(no)return no;const d=window.d=S.shelfOf(c.state).due[0];d.c.seed=k*7919;d.end=['foal',d.c.at+48,''];if(G.twoOf(d.c)===!!twins)return 'covered, '+m.name;S.shelfOf(c.state).due.length=0}return 'nobody'},[Number(process.env.SEED||1),process.env.TWINS==='1']))
 const seen=[]
 for(let week=0;week<56;week++){
  const now=await p.evaluate(()=>({hour:I.waiting(c)[0]?.hour,born:S.shelfOf(c.state).young[0]?.name===''?S.shelfOf(c.state).young[0].miss??0:-1,weeks:d?S.now(c)-d.c.at:0,trust:Math.round(c.state.horses[0].record?.life?.trust??0)}))
  if(now.born>=0){console.log('week',now.weeks,'born, miss',now.born,'trust',now.trust);await home();await act('stable');await p.waitForTimeout(500);await shot('stable');await act(now.born?'yard-morning':'yard-night');await p.waitForTimeout(600);await shot('born');break}
  if(now.hour&&!seen.includes(now.hour)){
   seen.push(now.hour);console.log('week',now.weeks,now.hour,'trust',now.trust);await home();await act('stable');await p.waitForTimeout(400)
   const lit=await p.locator('[data-act="yard-wait"]').count();console.log('  the way in is there:',lit>0);if(now.hour==='scan')await shot('way')
   await act('yard-wait');await p.waitForTimeout(700)
   if(now.hour==='scan'||now.hour==='heart'){
    await act('wait-seek');await p.waitForSelector('[data-act=wait-on],[data-act=wait-one]');await shot(now.hour)
    if(await p.locator('[data-act=wait-one]').count()){await act(process.env.BOTH&&now.hour==='scan'?'wait-both':'wait-one');await p.waitForTimeout(500);await shot(now.hour+'2')}
    await act('wait-on')
   }else if(now.hour==='sex'){await shot('sex');await act('wait-know');await p.waitForTimeout(500);await shot('sex2');await act('wait-on')}
   else if(now.hour==='hand'){await p.waitForTimeout(900);await shot('hand');await p.keyboard.press('Escape')}
   else{await shot('watch');await act('wait-by-'+by);await p.waitForTimeout(500);await shot('watch2');await act('wait-on')}
   await p.waitForTimeout(200)
  }
  await p.evaluate(()=>{K.endWeek(c)})
 }
 const left=['scan','heart','sex','hand','watch'].filter(h=>!seen.includes(h));if(left.length){console.log('Never came:',left.join(', '));process.exitCode=1}
}finally{await browser.close()}
