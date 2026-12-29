// Plays the free jumping in the real page: through the yard, with keys, one
// tick after the other, so that a slow machine plays like a fast one.
//   BASE=http://127.0.0.1:5184/ flock /tmp/render.lock node tools/shoot/yard-lane-play.mjs OUT-PREFIX player rounds [shot=round/place ...]
// Players: reads, holds, never, half (lets go after three seconds), late. BOX=2 another horse. DRAW=1 with pictures. CAREER=1 a horse that is saved.
// W, H, Q (quality), TOUCH=1, SKIP=1 does not watch.
import {chromium} from 'playwright'
const [out,player='reads',rounds='8',...shots]=process.argv.slice(2),W=Number(process.env.W||1280),H=Number(process.env.H||720)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']})
try{
 const c=await browser.newContext({viewport:{width:W,height:H},...(process.env.TOUCH?{hasTouch:true,isMobile:true}:{})}),p=await c.newPage();p.setDefaultTimeout(100000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|vite|parallel_shader/.test(m.text()))console.log(m.type(),m.text().slice(0,600))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{
  localStorage.setItem('athens-04',JSON.stringify({...JSON.parse(localStorage.getItem('athens-04')||'{}'),quality:q}))
  const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[]
  performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length}
  window.hold=()=>{mine=clock();held=true};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}
 },Number(process.env.Q||1))
 await p.goto(process.env.BASE||'http://127.0.0.1:5184/');await p.waitForSelector('body:not(.coming) .home');await p.evaluate(()=>window.hold())
 await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.lane=await import(own('/web/yard/pages/lane.ts'));window.present=await import(own('/web/present.ts'))})
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('.home nav, .yard, #ui').append(b)}b.click()},a)
 if(process.env.CAREER){await act('career');if(await p.locator('[data-act=c-found]').count()){if(await p.locator('#horsename').count()){await p.locator('#horsename').fill('Bright Harbour');await act('c-look3')}await act('c-found')}await act('back');await p.waitForSelector('body:not(.coming) .home')}
 await act('stable');await p.waitForSelector('.yard');if(process.env.BOX)await act('yard-box'+process.env.BOX);await p.evaluate(()=>tick(16));console.log('way in the yard',await p.locator('[data-act=yard-lane]').count());await act('yard-lane');await p.waitForSelector('.lane')
 const t0=Date.now();for(;;){if(await p.evaluate(()=>{tick(1);return lane.peekLane().showing}))break;await p.waitForTimeout(60);if(Date.now()-t0>60000)throw Error('the lane stays dark')}console.log('light after',Date.now()-t0)
 const drawn=async name=>{await p.evaluate(async()=>{for(let i=0;i<3;i++){s.lastView=0;tick(4);const w=present.firstView(s.view.r);while(w.poll()==='pending')await new Promise(r=>setTimeout(r,8));w.dispose()}});await p.waitForTimeout(120);await p.screenshot({path:out+name+'.png'})}
 const wanted=shots.filter(q=>q.includes('=')).map(q=>q.split('=')[1].split('/').map(v=>isNaN(v)?v:Number(v)))
 let changed=0
 for(let n=0;n<Number(rounds);n++){
  const mine=wanted.filter(w=>w[0]===n+1).map(w=>w[1])
  for(let stage=0;stage<400;stage++){
   const state=await p.evaluate(([player,n,mine,skip])=>{
    const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,key:code,bubbles:true,cancelable:true})),q=lane.peekLane(),P=()=>lane.peekLane()
    for(let i=0;i<6;i++){
     const {play,s:game,mode}=P();if(mode!=='lane'||!play)return {over:true};const st=play.state,g=game.going,h=game.h,was=st.p,phase=st.phase
     if(st.phase==='lane'&&!st.done){
      const A=h=>h.own-Math.min(1,Math.max(0,(play.set.high/h.top-.76)/.2))*(1.05-.5*h.bold)*(1.15-.35*h.trust),left=-st.p-1.6,need=h.pace+Math.min(1,Math.max(-.4,(play.set.high-115)/45))*.45
      const want=player==='holds'?true:player==='never'?false:player==='half'?st.t<3:player==='late'?left<9:A(h)+(g.v-A(h))*Math.exp(-Math.max(0,left)/g.v/(h.answer*1.55))<need-.02&&g.v<need+.5&&left>5*h.frets
      if(want!==!!window.down){window.down=want;key('Space',want)}
     }else if(window.down){window.down=false;key('Space',false)}
     // SKIP=1: one press during the slow picture, as soon as both numbers stand there.
     if(skip&&phase==='slow'&&st.t>1.2){key('Space',true);s.lastView=1e15;tick(1000/60);window.time+=1/60;key('Space',false)}
     s.lastView=1e15;tick(1000/60);window.time=(window.time??0)+1/60
     const now=P();if(now.play&&now.play.state.phase==='lane'&&phase!=='lane'&&game.tries.length>n)return {next:true}
     for(const m of mine)if(typeof m==='number'&&phase==='lane'&&was<m&&now.play.state.p>=m||m==='slow'&&st.phase==='slow'&&st.p>.9&&!window.shotslow||m==='far'&&st.phase==='far'&&st.t>1&&!window.shotfar){if(m==='slow')window.shotslow=1;if(m==='far')window.shotfar=1;return {shot:m}}
    }
    return {phase:P().play?.state.phase,tries:P().s.tries.length,t:P().play?.state.t}
   },[player,n,mine,!!process.env.SKIP])
   if(state.over)break
   if(state.shot!==undefined)await drawn(`-${n+1}-${state.shot}`)
   // In the slow picture it reads the numbers and changes the oxer.
   if((state.phase==='far'||state.next)&&changed<=n){changed=n+1
    const t=await p.evaluate(([player])=>{const {s:game}=lane.peekLane(),t=game.tries.at(-1),key=code=>dispatchEvent(new KeyboardEvent('keydown',{code,key:code,bubbles:true,cancelable:true})),ok=t.went==='clear'||t.went==='touched';if(ok){key('ArrowUp');if(Math.min(t.front,t.hind)>7)key('ArrowUp')}else if(game.tries.at(-2)?.high===t.high)key('ArrowDown');if(player==='reads'&&Math.abs(t.off)>.09)key(t.off>0?'ArrowLeft':'ArrowRight');return {...t,time:+window.time.toFixed(1),set:lane.peekLane().set}},[player])
    console.log(n+1,`${t.high}/${t.wide}/${t.far}`,t.went,t.front,t.hind,'pace',t.pace,'off',t.off,'fret',t.fret.toFixed(2),'seconds',t.time,'next',Object.values(t.set).join('/'))
   }
   if(state.next)break
  }
 }
 if(shots.includes('end')||process.env.END){await p.evaluate(()=>dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true,cancelable:true})));await p.evaluate(()=>{for(let i=0;i<270;i++){s.lastView=1e15;tick(1000/60)}});if(shots.includes('end'))await drawn('-end');console.log('sheet',(await p.locator('.result').innerText()).replace(/\n+/g,' | '))}
 const heard=await p.evaluate(()=>window.time);console.log('seconds played',heard?.toFixed(0))
}finally{await browser.close()}
