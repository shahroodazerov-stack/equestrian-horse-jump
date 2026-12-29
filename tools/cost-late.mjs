// WHICH SHADERS COME TOO LATE? The real game rides, as in cost-script.mjs, and every shader that is asked for after the
// first stride is named, with the lines of it that no earlier one has. On Windows one such shader can hold the picture
// for a second. cost-hitches.mjs asks the same of single pictures; what is only seen from the saddle shows itself here.
//
//   node tools/cost-late.mjs                                 Athens, Paris, Burghley
//   node tools/cost-late.mjs "Athens night" Geneva --seconds=30
//   node tools/cost-late.mjs Rome --preset=balanced --port=5205 --strict     ends with code 1 if there is one
import {serve,start} from './shoot/host.mjs'
import {quiet,ride} from './cost/quiet.mjs'
const args=process.argv.slice(2),value=(n,d)=>args.find(a=>a.startsWith('--'+n+'='))?.slice(n.length+3)??d,given=args.filter(a=>!a.startsWith('--'))
const quality=['auto','performance','balanced','cinematic'].indexOf(value('preset','cinematic')),seconds=Number(value('seconds',16));if(quality<0)throw Error('Unknown preset')
const {vite,base}=await serve(()=>{},Number(value('port',5203))),browser=await start();let late=0
// Runs before the game: keeps the text of every shader, and who asked for it once the ride has begun.
const listen=()=>{
 const P=WebGL2RenderingContext.prototype,link=P.linkProgram;window.asked_=[]
 P.linkProgram=function(q){window.asked_.push({text:this.getAttachedShaders(q).map(s=>this.getShaderSource(s)).join('\n'),late:!!window.riding_});return link.call(this,q)}
}
for(const place of given.length?given:['Athens','Paris','Burghley'])try{
 const p=await browser.newPage({viewport:{width:960,height:540}});p.setDefaultTimeout(90000);const gone=new Promise((_,no)=>p.on('crash',()=>no(Error('the page crashed'))));gone.catch(()=>{})
 await p.addInitScript(quiet);await p.addInitScript(listen);await p.routeWebSocket(/./,()=>{})
 await p.goto(base+'index.html?graphics=gl&menu');await p.waitForSelector('body:not(.coming) .home')
 const name=await Promise.race([p.evaluate(ride,[place,quality]),gone]);await p.evaluate(()=>{window.riding_=true})
 const go=setInterval(()=>p.evaluate(()=>{const a=window.app_;if(a.screen==='pause')document.querySelector('[data-act=continue]')?.click();else if(a.run.s[4]<2)for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:a.cfg.bindings.up,bubbles:true}))}).catch(()=>{}),700)
 await p.waitForTimeout(seconds*1000);clearInterval(go)
 const all=(await p.evaluate(()=>window.asked_)).map(q=>({...q,lines:new Set(q.text.split('\n'))})),before=all.filter(q=>!q.late),after=all.filter(q=>q.late);late+=after.length
 console.log(`${name}: ${before.length} shaders before the ride, ${after.length} during ${seconds} s of it`)
 for(const {lines} of after){
  let least=Infinity,like;for(const q of before){let n=0;for(const l of lines)if(!q.lines.has(l))n++;for(const l of q.lines)if(!lines.has(l))n++;if(n<least){least=n;like=q.lines}}
  const cut=l=>l.map(t=>t.trim()).filter(Boolean).slice(0,6).map(t=>t.slice(0,130))
  console.log('  '+[...lines].filter(l=>/SHADER_(NAME|TYPE)/.test(l)).map(l=>l.replace(/.*SHADER_\w+ ?/,'')).join(' ')+', '+least+' lines unlike the nearest before it')
  for(const l of cut([...lines].filter(l=>!like?.has(l))))console.log('    + '+l);for(const l of cut([...like??[]].filter(l=>!lines.has(l))))console.log('    - '+l)
 }
 await p.close()
}catch(e){console.log(place+': '+e.message.split('\n')[0]);process.exitCode=1}
await browser.close();await vite.close();process.exit(process.exitCode||(args.includes('--strict')&&late?1:0))
