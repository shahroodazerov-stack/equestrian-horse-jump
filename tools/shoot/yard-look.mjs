// The first look into the yard, for every horse and every hour: what a player
// sees when he has walked up to the box. One small picture for each, and
// tools/assets/yard/sheet.py lays them on one sheet. Needs the server.
//   flock /tmp/render.lock node tools/shoot/yard-look.mjs OUT-DIR
// W, H, K (scale of the drawing), Q (quality), LOOKS=0,3 HOURS=noon,wet T=6.5 (seconds after the press),
//   DOOR=comes (every horse does the same), GUEST=JSON over the guest (won, fresh, back),
//   PIN=.6 (hangs the new rosette and looks so many seconds later), EYE=x,y,z,x,y,z,fov (another lens, in the frame of the box), HIDE=1 (without the page over it).
import {chromium} from 'playwright'
const [out]=process.argv.slice(2),base=process.env.BASE||'http://127.0.0.1:5191/',W=Number(process.env.W||640),H=Number(process.env.H||360)
const looks=(process.env.LOOKS||'0,1,2,3,4,5').split(',').map(Number),all={noon:[12.6,0],evening:[18.3,0],lamp:[21.6,0],wet:[11,.9]},hours=(process.env.HOURS||'noon,evening,lamp,wet').split(',')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(900000);p.on('pageerror',e=>console.log('PAGE',e.stack?.slice(0,600)));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,600))});await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{localStorage.setItem('athens-04',JSON.stringify({quality:q}));const real=requestAnimationFrame.bind(window);let held=false;window.requestAnimationFrame=f=>held?0:real(f);window.hold=()=>{held=true}},Number(process.env.Q||3))
 const t0=Date.now();await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 for(const look of looks)for(const name of hours){
  const t=Date.now(),[at,wet]=all[name]
  const said=await p.evaluate(async([look,at,wet,sec,door,extra,pin,eye])=>{
   hold();const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f,{app}=await import(own('/web/app/state.ts')),{yard}=await import(own('/web/yard/pages/play.ts')),s=await import(own('/web/yard/pages/stalls.ts'));if(!window.alone_){window.alone_=document.createElement('style');alone_.textContent='body>*:not(#arena){display:none!important}#arena{display:block!important;opacity:1!important;transform:none!important;visibility:visible!important;filter:none!important}';document.head.append(alone_)}
   const v=app.view,q=v.r&&JSON.parse(localStorage.getItem('athens-04')).quality,low=q===1||q===0&&v.software;window.y??=await yard(v.r,v.models(),app.idle,{low,rich:!low,software:v.software},()=>[innerWidth,innerHeight]);const y=window.y
   const all=s.stalls(undefined),one=all.list[look],life=structuredClone(s.lifeIn(one,all.at));if(door){life.trust={comes:88,looks:50,waits:34,turns:12}[door];life.nature.fill(50);life.drift.fill(0)}
   window.looked??={};const worn=window.looked[look]??=s.dressed(one.horse)
   y.show({look:worn,mood:s.moodOf(life,all.at),slate:{name:one.horse.name,about:'',blood:'',rows:[],found:[],standing:'',trust:''},dirt:0,shine:50,weight:50,body:s.bodyIn(one,false),beside:s.besides(all,look,q=>s.dressed(q.horse)),week:12,hour:{at,wet},...(extra?JSON.parse(extra):{})},'in')
   for(let i=0;i<sec*30;i++)y.step(1/30,{x:0,y:0,on:false,down:false},false)
   if(pin){y.pin();for(let i=0;i<pin*30;i++)y.step(1/30,{x:0,y:0,on:false,down:false},false)}
   if(eye){const b=y.prizes.root.parent,l=y.lens,q=eye.split(',').map(Number),v3=l.from.constructor;Object.assign(l,{from:b.localToWorld(new v3(q[0],q[1],q[2])),to:b.localToWorld(new v3(q[3],q[4],q[5])),fov:q[6],open:.006,focus:undefined})}
   await y.set.ready();const {firstView}=await import(own('/web/present.ts'));for(let i=0;i<4;i++){y.draw();const w=firstView(v.r);while(w.poll()==='pending')await new Promise(r=>setTimeout(r,8));w.dispose()}
   const i=v.r.info,auto=i.autoReset;i.autoReset=false;i.reset();y.draw();const c=[i.render.calls,i.render.triangles];i.autoReset=auto;return {door:s.moodOf(life,all.at).manner.door,cost:c}
  },[look,at,wet,Number(process.env.T||6.5),process.env.DOOR,process.env.GUEST,Number(process.env.PIN||0),process.env.EYE])
  await p.waitForTimeout(120);await p.screenshot({path:`${out}/${look}-${name}.png`});console.log(look,name,JSON.stringify(said),Date.now()-t,Date.now()-t0)
 }
}finally{await browser.close()}
