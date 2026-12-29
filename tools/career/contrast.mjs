// Can every word of the career be read? Opens the pages of a saved career, puts the brightest
// or the darkest photograph behind them, and measures each line of text against the pixels
// that lie under it. Small text needs 4.5 to 1, large text 3 to 1 (24 px, or 18.7 px and bold).
//
//   BASE=http://127.0.0.1:5361/ node tools/career/contrast.mjs <save.json> <picture> <W> <H> "act,act>name,…"
//
// The picture is the name of a file in public/venues, or "own" for the one of the page. A step
// is what stands in data-act, `load:<file>` for another save, ride:<status>:<faults>:<seconds>
// for a round without riding it, `prize` for the prize-giving after it, or `wait` for 3 seconds. OUT keeps the pictures. Ends with 1 if something can't be read.
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
const [save,photo,W,H,script]=process.argv.slice(2),out=process.env.OUT
const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox']}),p=await b.newPage({viewport:{width:+W,height:+H}})
p.setDefaultTimeout(60000)
for(const part of ['scene','stable-set'])await p.route(`**/web/${part}.ts*`,r=>r.fulfill({contentType:'text/javascript',body:"export * from '/tests/still-view.ts'"}))
if(photo!=='own')await p.route('**/venues/*.webp',r=>r.fulfill({contentType:'image/webp',body:readFileSync('public/venues/'+photo)}))
await p.addInitScript(()=>localStorage.setItem('last-stride-first','1'))
await p.goto((process.env.BASE||'http://127.0.0.1:5361/')+'?still=/home-wide.webp');await p.waitForSelector('body:not(.coming) .home')
const load=f=>p.evaluate(async c=>{const at=f=>performance.getEntriesByType('resource').find(e=>e.name.includes(f)).name,{app}=await import(at('/web/app/state.ts'));app.disk.career=c.career??c},JSON.parse(readFileSync(f,'utf8')))
const career=()=>p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='career';document.getElementById('ui').append(b);b.click()})
const round=(status,faults,time)=>p.evaluate(async([status,faults,time])=>{
 const at=f=>performance.getEntriesByType('resource').find(e=>e.name.includes(f)).name,{app}=await import(at('/web/app/state.ts')),{career}=await import(at('/web/app/pages/career.ts')),{results}=await import(at('/web/app/pages/results.ts')),c=app.course,ev=[];let tick=200
 for(const [k,{i}] of c.g.map((g,i)=>({g,i})).filter(q=>q.g.k&&!q.g.alt).entries()){tick+=500;ev.push({type:3,index:i,tick,attempt:k,approach:[8,.9,.9,.9,0,0]},{type:4,index:i,tick:tick+80,attempt:k,penalty:0},{type:32,index:i,tick:tick+160,attempt:k,jump:{call:'right',strides:6,fold:0,mouth:0}})}
 app.lastResult={id:'x'+Math.random(),c,horse:app.horse,help:0,fatigue:0,start:0,version:30,hash:0,steps:[],events:ev,marks:[],time:Date.now(),result:{status:+status,score:+faults,time:+time},ticks:tick+400,follow:false};app.earned=[];app.outcome=undefined;career.finished(app.lastResult,c,.1);results()
},[status,faults,time])
let bad=0
async function measure(name){
 await p.waitForTimeout(500)
 if(out)await p.screenshot({path:`${out}/${name}.jpg`,type:'jpeg',quality:88})
 const lines=await p.evaluate(()=>{
  const list=[],walk=document.createTreeWalker(document.getElementById('ui'),NodeFilter.SHOW_TEXT);let n
  while((n=walk.nextNode())){
   const e=n.parentElement,t=n.data.trim();if(!t||!e.checkVisibility?.({checkOpacity:true,checkVisibilityCSS:true}))continue
   const s=getComputedStyle(e),r=document.createRange();r.selectNodeContents(n);let o=1;for(let q=e;q;q=q.parentElement)o*=+getComputedStyle(q).opacity
   for(const c of r.getClientRects()){let {left:x,top:y,right,bottom}=c;for(let q=e.parentElement;q&&q.id!=='ui';q=q.parentElement)if(/auto|scroll|hidden/.test(getComputedStyle(q).overflow)){const w=q.getBoundingClientRect();x=Math.max(x,w.left);y=Math.max(y,w.top);right=Math.min(right,w.right);bottom=Math.min(bottom,w.bottom)}
    x=Math.max(0,x);y=Math.max(0,y);right=Math.min(innerWidth,right);bottom=Math.min(innerHeight,bottom);if(right-x>3&&bottom-y>6)list.push({t:t.slice(0,40),x,y,w:right-x,h:bottom-y,color:s.color,o,size:parseFloat(s.fontSize),bold:+s.fontWeight>=700})}
  }
  return list})
 const hide=await p.addStyleTag({content:'#ui *{color:transparent!important;text-decoration-color:transparent!important;transition:none!important;animation:none!important}'}),shot=(await p.screenshot()).toString('base64');await hide.evaluate(e=>e.remove())
 const found=await p.evaluate(async({lines,shot})=>{
  const img=new Image();img.src='data:image/png;base64,'+shot;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0)
  const lin=v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4,lum=(r,g,b)=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b)
  return lines.map(l=>{
   const d=g.getImageData(l.x,l.y,Math.max(1,l.w),Math.max(1,l.h)).data,m=l.color.match(/[\d.]+/g).map(Number),a=(m[3]??1)*l.o,all=[]
   for(let i=0;i<d.length;i+=4){const back=lum(d[i],d[i+1],d[i+2]),front=lum(...[0,1,2].map(k=>m[k]*a+d[i+k]*(1-a)));all.push((Math.max(back,front)+.05)/(Math.min(back,front)+.05))}
   // The worst twentieth of the pixels: a white dot in the crowd is no line that is lost.
   all.sort((x,y)=>x-y);return {...l,ratio:all[Math.floor(all.length*.05)]}})
 },{lines,shot})
 const wrong=found.filter(l=>l.ratio<(l.size>=24||l.size>=18.66&&l.bold?3:4.5)).sort((a,b)=>a.ratio-b.ratio);bad+=wrong.length
 console.log(`${name.padEnd(16)} ${String(found.length).padStart(3)} lines, least ${Math.min(...found.map(l=>l.ratio)).toFixed(1)}`+wrong.slice(0,+(process.env.MOST??6)).map(l=>`\n   ${l.ratio.toFixed(2)}  ${l.size.toFixed(0)}px  "${l.t}"`).join(''))
}
await load(save)
for(const raw of script.split(',').filter(Boolean)){
 const [a,name]=raw.split('>')
 if(a==='prize')await p.evaluate(async()=>{const at=f=>performance.getEntriesByType('resource').find(e=>e.name.includes(f)).name;(await import(at('/web/app/pages/career.ts'))).career.act('c-prize')})
 else if(a==='wait')await p.waitForTimeout(3000);else if(a==='career')await career();else if(a.startsWith('load:'))await load(a.slice(5));else if(a.startsWith('ride:'))await round(...a.split(':').slice(1));else if(a)await p.locator(`[data-act="${a}"]`).first().click({timeout:20000}).catch(e=>console.log('no '+a+' here: '+String(e).split('\n').slice(0,14).join(' ').slice(0,600)))
 await p.waitForTimeout(150);if(name)await measure(name)
}
await b.close();process.exit(bad?1:0)
