// WHAT STOPS THE PICTURE DURING A RIDE? A shader that is compiled or a picture
// that is sent to the card after the loading screen costs a visible jerk. This
// opens a venue, rides the first seconds, looks through every camera, lets the
// weather turn, and lists what came after the first picture.
//
//   node tools/cost-hitches.mjs                       Athens, Aachen, Burghley on Cinematic
//   node tools/cost-hitches.mjs Geneva --preset=balanced
// It ends with code 1 if --strict is given and a shader came too late.
import {readFileSync} from 'node:fs'
import {page as html,root,serve,start} from './shoot/host.mjs'
import {heldByCaller,take} from './shoot/lock.mjs'
const args=process.argv.slice(2),value=(n,d)=>args.find(a=>a.startsWith('--'+n+'='))?.slice(n.length+3)??d,wanted=args.filter(a=>!a.startsWith('--')),preset=value('preset','cinematic')
const free=heldByCaller()?()=>{}:await take(()=>console.error('waiting for the render lock')),trouble=new Set()
const {vite,base}=await serve(t=>trouble.add(t),5197),browser=await start(),read=n=>readFileSync(root+'/tools/'+n,'utf8')
let late=0
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(300000)
 p.on('pageerror',e=>trouble.add('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&/ktx2/i.test(m.text()))trouble.add(m.text().slice(0,300))})
 await p.route('**/cost.html*',r=>r.fulfill({contentType:'text/html',body:html('<canvas></canvas><script>'+read('shoot/keeper.js')+'</script><script>'+read('cost/gl.js')+'</script>')}))
 await p.goto(base+'cost.html')
 const places=await p.evaluate(async()=>{window.hitch=await (await import('/tools/cost/hitch.ts')).open();const {stops}=await import('/content/circuit.ts'),{trails}=await import('/tools/cost/parts.ts');return [...stops.map((s,i)=>[s.city,i<10?i:i+90]),...trails.map((c,i)=>[c.name,200+i])]})
 for(const w of wanted.length?wanted:['Athens','Aachen','Burghley']){
  const [name,site]=places.find(([n])=>n.toLowerCase().includes(w.toLowerCase())),land=site>=200
  const moments=[...[12,60,120,240,360].map(t=>['tick '+t,{tick:t}]),...[1,2,3,4,5].map(c=>['camera '+c,{tick:360,cam:c}]),...(land?[]:[['a jump',{near:[3,1]}]])]
  const rows=await p.evaluate(([a,w,m])=>window.hitch(a,w,m),[{site,tick:0,cam:0,night:false,evening:false,mount:0},{preset,frames:1,pace:2},moments])
  console.log('\n'+name+', '+preset)
  for(const q of rows){
   const mb=l=>l.reduce((n,t)=>n+t.mb,0).toFixed(1),after=!['building','first picture'].includes(q.at)
   if(after)late+=q.shaders
   if(!after||q.shaders||q.made.length||q.again.length||q.targets)console.log('  '+q.at.padEnd(15),(q.shaders+' shaders').padEnd(12),(q.made.length+' new pictures, '+mb(q.made)+' MB').padEnd(28),q.again.length+' sent again, '+mb(q.again)+' MB, '+q.targets+' targets')
   if(after){for(const n of q.names)console.log('      shader  '+n);for(const [k,l] of [['new',q.made],['again',q.again]])for(const t of l)if(t.mb>.02)console.log('      '+k.padEnd(7)+t.name+' '+t.w+'x'+t.h+' '+t.mb+' MB  '+t.from.join(' < '))}
  }
 }
}catch(e){console.error(e.message);process.exitCode=1}
finally{await browser.close();await vite.close();await free()}
for(const t of trouble)console.log('! '+t.split('\n')[0])
console.log('\n'+late+' shaders after the first picture')
process.exit(process.exitCode||(args.includes('--strict')&&late?1:0))
