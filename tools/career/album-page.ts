// Every page of the album as a player sees it, at two sizes, and the files it saves. The
// career and the prints are those of album.ts, so nothing is drawn in the ring.
//   BASE=http://127.0.0.1:5411/ npx tsx tools/career/album-page.ts IN OUT [bare=1] [save=1] [horse=ID] [sizes=1280x720,390x844]
// `bare` shows the book of a machine without a graphics card, which has no prints. `horse`
// sells that horse and shows its pages.
import {existsSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {chromium,type Download} from 'playwright'
const [from,out,...rest]=process.argv.slice(2),o=Object.fromEntries(rest.map(a=>a.split('=') as [string,string]));mkdirSync(out,{recursive:true})
const prints=o.bare?[]:readdirSync(from).filter(f=>/^\d.*\.json$/.test(f)&&existsSync(from+'/'+f.replace('.json','.jpg'))).map(f=>({print:JSON.parse(readFileSync(from+'/'+f,'utf8')),data:readFileSync(from+'/'+f.replace('.json','.jpg')).toString('base64')}))
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox']})
try{
 const p=await (await b.newContext({viewport:{width:1280,height:720},acceptDownloads:true})).newPage();p.setDefaultTimeout(180000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,600));process.exitCode=1})
 for(const part of ['scene','stable-set'])await p.route(`**/web/${part}.ts*`,r=>r.fulfill({contentType:'text/javascript',body:"export * from '/tests/still-view.ts'"}))
 await p.addInitScript(()=>localStorage.setItem('last-stride-first','1'))
 await p.goto((process.env.BASE??'http://127.0.0.1:5411/')+'?still=/home-wide.webp');await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(`(async()=>{const {app}=await import('/web/app/state.ts'),S=await import('/web/career/photos/store.ts');window.app=app;window.S=S;await S.ready;app.disk.career=${readFileSync(from+'/career.json','utf8')}
  for(const {print,data} of ${JSON.stringify(prints)})S.put(print,new Blob([Uint8Array.from(atob(data),q=>q.charCodeAt(0))],{type:'image/jpeg'}))})()`)
 const press=(a:string)=>p.evaluate(a=>{const b=document.createElement('button');b.dataset.act=a;document.getElementById('ui')!.append(b);b.click();b.remove()},a),name=o.bare?'bare':o.horse?'horse':'year'
 const drawn=async()=>{await p.waitForFunction(()=>document.querySelector<HTMLElement>('.leaf canvas:not(.under)')?.dataset.drawn!==undefined);await p.waitForTimeout(60)}
 if(o.horse){await p.evaluate('delete app.disk.career.state.review');await press('career');await press('c-tab2');await press('c-sell'+o.horse);await press('c-sell'+o.horse)}else await press('career')
 for(const [w,h] of (o.sizes??'1280x720,390x844').split(',').map(s=>s.split('x').map(Number))){
  await p.setViewportSize({width:w,height:h})
  for(let i=0;i<12;i++){
   await drawn();await p.waitForTimeout(250);await p.screenshot({path:`${out}/${name}-${w}-${i+1}.png`})
   if(w===1280)console.log(i+1,await p.getAttribute('.leaf .paper','aria-label'))
   if(await p.evaluate(()=>document.querySelector('.leaf .primary')!.textContent==='Close'))break
   await p.keyboard.press('ArrowRight')
  }
  if(w===1280&&o.save){const files:Download[]=[];p.on('download',f=>files.push(f));await press('c-leafsave');await p.waitForSelector('.toast,.notice').catch(()=>{});await p.waitForTimeout(1500);for(const f of files){await f.saveAs(out+'/saved/'+f.suggestedFilename());console.log('saved',f.suggestedFilename())}}
  for(let i=0;i<12;i++)await p.keyboard.press('ArrowLeft')
 }
 await p.setViewportSize({width:1280,height:720});await p.keyboard.press('Escape');await p.waitForTimeout(400);console.log('after it',await p.evaluate(()=>document.querySelector('h2')?.textContent));await p.screenshot({path:`${out}/${name}-after.png`})
}finally{await b.close()}
