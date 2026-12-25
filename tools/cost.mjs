// WHAT DOES A PICTURE COST? Triangles, draw calls, shaders and memory of one
// Follow frame, for each venue, preset and department, beside the limits of
// the studio rules. It counts without drawing. It says nothing about speed.
//
//   node tools/cost.mjs                                 every arena and landscape, all presets
//   node tools/cost.mjs --quick                         six typical places, for a merge check
//   node tools/cost.mjs Athens Burghley 7               places by name or by site number
//   node tools/cost.mjs Athens --preset=performance     one preset (cinematic, balanced, performance)
//   node tools/cost.mjs Rome --detail                   also the twenty largest things, and how much of a planting is in sight
//   node tools/cost.mjs Rome --textures                 the 25 largest pictures on the card, who made them and how
//   node tools/cost.mjs --quick --json=before.json      keep the numbers
//   node tools/cost.mjs --quick --against=before.json   what has changed since
// More: --evening   --jobs=2 pages at once   --out=FILE.md   --camera=3
// To check it against a real picture: --software --size=1280x720 gives the numbers of quick.mjs.
// It ends with code 1 only if a part is over its limit and --strict is given.
//
// No dev server is needed. A mesh belongs to the file that made it, see
// tools/cost/parts.ts. That is also where the limits and the owners stand.
import {readFileSync,writeFileSync} from 'node:fs'
import {page as html,root,serve,start} from './shoot/host.mjs'
import {heldByCaller,take} from './shoot/lock.mjs'
const args=process.argv.slice(2),flag=n=>args.includes('--'+n),value=(n,d)=>args.find(a=>a.startsWith('--'+n+'='))?.slice(n.length+3)??d
const wanted=args.filter(a=>!a.startsWith('--')),presets=value('preset','cinematic,balanced,performance').split(',')
const size=value('size')?.split('x').map(Number)
const t0=Date.now(),free=heldByCaller()?()=>{}:await take(()=>console.error('waiting for the render lock'))
const trouble=new Set(),{vite,base}=await serve(text=>trouble.add(text),5195),browser=await start()
const read=n=>readFileSync(root+'/tools/'+n,'utf8')
async function page(){
 const p=await browser.newPage({viewport:{width:1920,height:1080}});p.setDefaultTimeout(300000)
 p.on('pageerror',e=>trouble.add('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')trouble.add(m.text().slice(0,400))})
 await p.addInitScript(on=>{window.asSoftware=on},flag('software'))
 await p.route('**/cost.html*',r=>r.fulfill({contentType:'text/html',body:html('<canvas></canvas><script>'+read('shoot/keeper.js')+'</script><script>'+read('cost/gl.js')+'</script>')}))
 await p.goto(base+'cost.html')
 return p
}
let results=[],owners
try{
 const first=await page()
 const {places,...more}=await first.evaluate(async()=>{
  const {presets}=await import('/web/view/presets.ts'),{stops}=await import('/content/circuit.ts'),{trails}=await import('/content/country.ts'),{limits,share,titles}=await import('/tools/cost/parts.ts')
  return {limits,share,titles,scales:Object.fromEntries(Object.values(presets).map(p=>[p.name,p.scale[0]])),places:[
   ...stops.map((s,i)=>({name:s.city,also:s.name,site:i<10?i:i+90,land:false,light:s.scene})),
   {name:'Dressage court',site:10,court:true},{name:'Attica',also:'cross-country',site:11,land:true},
   ...trails.map((c,i)=>({name:c.name,also:c.land,site:200+i,land:true}))]}
 })
 owners=more
 for(const p of presets)if(!more.scales[p])throw Error('Unknown preset '+p)
 const quick=['Athens','Geneva','Doha','Aachen','202','203']
 const chosen=(flag('quick')?quick:wanted).map(w=>{const q=places.find(p=>String(p.site)===w)??places.find(p=>(p.name+' '+(p.also??'')).toLowerCase().includes(w.toLowerCase()));if(!q)throw Error('No place is called '+w+'. There are: '+places.map(p=>p.name+' ('+p.site+')').join(', '));return q})
 const list=chosen.length?chosen:places
 // Presets of one place stay on one page: Balanced needs no second building.
 const jobs=[...list],all=list.length*presets.length
 const work=async p=>{
  await p.evaluate(async()=>{window.count=await (await import('/tools/cost/page.ts')).open()})
  for(let place;place=jobs.shift();)for(const preset of presets){
   const scale=owners.scales[preset],way={preset}
   await p.setViewportSize(size?{width:size[0],height:size[1]}:{width:Math.round(1920*scale),height:Math.round(1080*scale)})
   const evening=flag('evening')&&!place.land&&!place.court
   const ask={site:place.site,tick:place.land||place.court?600:0,cam:Number(value('camera',0)),night:false,evening,mount:0,...(place.court?{}:place.land&&place.site>11?{at:[4,14]}:{near:[3,9]})}
   try{results.push({place:place.name,site:place.site,preset,...(evening?{evening}:{}),...await p.evaluate(([a,w])=>window.count(a,w),[ask,{...way,frames:1,pace:2}])})}
   catch(e){trouble.add(place.name+' '+preset+': '+String(e.message).split('\n')[0])}
   if(process.stderr.isTTY)process.stderr.write('\r'+results.length+' of '+all+'  ')
  }
 }
 const n=Math.max(1,Math.min(Number(value('jobs',3)),jobs.length))
 await Promise.all([first,...await Promise.all(Array.from({length:n-1},page))].map(work))
}catch(e){console.error(e.message.split('\n')[0]);process.exitCode=1}
finally{await browser.close();await vite.close();await free();if(process.stderr.isTTY)process.stderr.write('\n')}
if(process.exitCode)process.exit()
const order=results.map(r=>r.site+(r.site>=200?1000:r.site===10||r.site===11?900:0))
results=results.map((r,i)=>[r,order[i]]).sort((a,b)=>a[1]-b[1]||presets.indexOf(a[0].preset)-presets.indexOf(b[0].preset)).map(([r])=>r)
for(const r of results)if(r.drawn.calls!==r.scene.calls+r.shadow.calls+r.mirror.calls+r.passes.calls)trouble.add(r.place+' '+r.preset+': '+r.drawn.calls+' draw calls reached the card, but the parts add up to '+(r.scene.calls+r.shadow.calls+r.mirror.calls+r.passes.calls))
const {limits,share,titles}=owners,took=((Date.now()-t0)/1000).toFixed(0)
const k=n=>n>=1e6?(n/1e6).toFixed(2)+' M':Math.round(n/1000)+' k',mb=b=>Math.round(b/1048576)
const both=q=>({calls:q.scene.calls+q.shadow.calls+q.mirror.calls,triangles:q.scene.triangles+q.shadow.triangles+q.mirror.triangles})
const line=cells=>'| '+cells.join(' | ')+' |',head=cells=>[line(cells),line(cells.map((_,i)=>i?'---:':'---'))]
const text=[],over=[]
const mark=(n,limit,show)=>{const bad=limit!==undefined&&n>limit;return bad?'**'+show+'**':show}
const names=Object.keys(titles).filter(p=>p!=='unassigned')
for(const preset of presets){
 const rows=results.filter(r=>r.preset===preset);if(!rows.length)continue
 const s=share[preset]
 text.push('','## '+preset[0].toUpperCase()+preset.slice(1)+', '+rows[0].size.join(' x '),'','Triangles / draw calls of each part, shadows and reflections included. Bold is over the limit.','',
  ...head(['Place',...names.map(p=>titles[p]),'All','of it shadows']),
  line(['Limit',...names.map(p=>limits[p]?k(limits[p][0]*s[0])+' / '+Math.floor(limits[p][1]*s[1]):''),k(Object.values(limits).reduce((n,l)=>n+l[0],0)*s[0])+' / '+Object.values(limits).reduce((n,l)=>n+Math.floor(l[1]*s[1]),0),'']))
 for(const r of rows){
  const cells=names.map(p=>{const q=both(r.parts[p]),l=limits[p]
   if(l&&(q.triangles>l[0]*s[0]||q.calls>Math.floor(l[1]*s[1])))over.push({r,p,q,l:[l[0]*s[0],Math.floor(l[1]*s[1])]})
   return l?mark(q.triangles,l[0]*s[0],k(q.triangles))+' / '+mark(q.calls,Math.floor(l[1]*s[1]),String(q.calls)):k(q.triangles)+' / '+q.calls})
  const all=Object.values(r.parts).map(both).reduce((n,q)=>({calls:n.calls+q.calls,triangles:n.triangles+q.triangles}),{calls:0,triangles:0})
  text.push(line([r.place+(r.evening?' evening':''),...cells,k(all.triangles)+' / '+all.calls,k(r.shadow.triangles)+' / '+r.shadow.calls]))
 }
 text.push('','Memory of the same frame in MB, and what else it needs.','',
  ...head(['Place','Shaders','Textures','Textures MB','of it compressed','Targets MB','Geometry MB','Camera passes','Still shadows, once']))
 for(const r of rows){const m=r.memory;text.push(line([r.place,m.programs,m.textures,mb(m.textureBytes),mb(m.packedBytes),mb(m.targetBytes),mb(m.geometryBytes),r.passes.calls,k(r.still.triangles)+' / '+r.still.calls]))}
}
const loose=new Map();for(const r of results)for(const q of r.rows)if(q.part==='unassigned')loose.set(q.file+' · '+q.name,(loose.get(q.file+' · '+q.name)??0)+1)
text.push('','## Could not be assigned','',...(loose.size?[...loose].map(([n,c])=>'- '+n+' ('+c+' frames)'):['Nothing.']))
if(flag('detail'))for(const r of results){
 text.push('','### '+r.place+', '+r.preset+': the largest things','',...head(['Thing','Made by','Part','Scene','Shadow','Mirror']))
 for(const q of r.rows.slice(0,20))text.push(line([q.name,q.file,titles[q.part],...['scene','shadow','mirror'].map(s=>q[s].calls?k(q[s].triangles)+' / '+q[s].calls+(q[s].inside===undefined?'':', '+Math.round(100*q[s].inside/q[s].triangles)+'% inside'):'')]))
 text.push('','Largest textures: '+r.memory.largest.slice(0,8).map(t=>t.w+' x '+t.h+(t.d?' x '+t.d:'')+' '+t.mb+' MB').join(', '))
}
const formats={8058:'RGBA8','8c43':'sRGB8 A8',8229:'R8','822b':'RG8','881a':'RGBA16F','822d':'R16F','822f':'RG16F','8c3a':'R11G11B10F','8c4f':'BC7 sRGB','8e8d':'BC7 sRGB','8e8c':'BC7','83f0':'BC1','83f3':'BC3','8c4d':'BC1 sRGB','8c4f':'BC3 sRGB',9278:'ETC2',9279:'ETC2 sRGB',9274:'ETC2 RGB',9275:'ETC2 RGB sRGB','93b0':'ASTC','93d0':'ASTC sRGB',8814:'RGBA32F'}
if(flag('textures'))for(const r of results){
 const show=(title,list)=>text.push('','### '+r.place+', '+r.preset+': '+title,'',...head(['Picture','Size','Levels','Format','From','Made by','MB']),...list.map(t=>line([t.name,t.w+' x '+t.h+(t.d?' x '+t.d:''),t.levels,formats[t.format]??t.format,t.kind.replace('HTML','').replace('Element',''),t.from.join(' < '),t.mb.toFixed(1)])))
 show('the 25 largest pictures',r.memory.pictures.slice(0,Number(value('most',25))))
 if(r.memory.idle.length)show('on the card and not used in this frame ('+mb(r.memory.heldTextureBytes-r.memory.textureBytes)+' MB)',r.memory.idle.slice(0,8))
}
const against=value('against')
if(against){
 const old=JSON.parse(readFileSync(against,'utf8')).results,rows=[]
 for(const r of results){
  const o=old.find(q=>q.site===r.site&&q.preset===r.preset&&!!q.evening===!!r.evening);if(!o){rows.push([r.place,r.preset,'not in that file','',''] );continue}
  for(const p of Object.keys(titles)){const a=both(o.parts[p]),b=both(r.parts[p]),dt=b.triangles-a.triangles,dc=b.calls-a.calls;if(Math.abs(dt)>Math.max(500,a.triangles*.01)||dc)rows.push([r.place,r.preset,titles[p],k(a.triangles)+' to '+k(b.triangles),a.calls+' to '+b.calls])}
  const a=mb(o.memory.textureBytes),b=mb(r.memory.textureBytes);if(Math.abs(a-b)>1)rows.push([r.place,r.preset,'Texture memory',a+' to '+b+' MB',''])
  if(o.memory.programs!==r.memory.programs)rows.push([r.place,r.preset,'Shaders',o.memory.programs+' to '+r.memory.programs,''])
 }
 text.unshift('## Against '+against,'',...(rows.length?[...head(['Place','Preset','Part','Triangles','Draw calls']),...rows.map(line)]:['No change.']))
}
text.unshift('Counted in '+took+' s, '+results.length+' frames, '+new Date().toISOString().slice(0,16)+' UTC. A count, not a speed.','')
if(trouble.size)text.push('','## Trouble','',...[...trouble].slice(0,20).map(t=>'- '+t.split('\n')[0]))
const done=text.join('\n')+'\n',out=value('out'),json=value('json')
if(out)writeFileSync(out,done);else console.log(done)
if(json)writeFileSync(json,JSON.stringify({took:+took,limits,share,results}))
console.error(took+' s, '+over.length+' of '+results.length*Object.keys(limits).length+' parts over their limit'+(trouble.size?', '+trouble.size+' troubles':''))
process.exit(trouble.size&&!results.length||flag('strict')&&over.length?1:0)
