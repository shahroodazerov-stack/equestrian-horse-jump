// WHO HOLDS THE MEMORY? The real game rides for a while, as in cost-script.mjs, and then says how much script holds after
// it has cleaned up, how much went to the card, and the largest holders by the way that leads to them.
//
//   node tools/cost-memory.mjs                    Paris, after 25 seconds
//   node tools/cost-memory.mjs Burghley --most=40
//   node tools/cost-memory.mjs menu               the first page
//   node tools/cost-memory.mjs Paris Burghley --short    numbers only, one place after the other in the same page
//   node tools/cost-memory.mjs Burghley --script     what script itself holds, objects and lists without the arrays, by who leads to them
//   node tools/cost-memory.mjs Paris Burghley --last     holders only after the last: what is there of Paris is a leak
import {createWriteStream,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {serve,start} from './shoot/host.mjs'
import {quiet,ride} from './cost/quiet.mjs'
const args=process.argv.slice(2),value=(n,d)=>args.find(a=>a.startsWith('--'+n+'='))?.slice(n.length+3)??d,given=args.filter(a=>!a.startsWith('--')),short=args.includes('--short')
const quality=['auto','performance','balanced','cinematic'].indexOf(value('preset','cinematic')),seconds=Number(value('seconds',25)),most=Number(value('most',30));if(quality<0)throw Error('Unknown preset')
const {vite,base}=await serve(()=>{},Number(value('port',5209))),browser=await start(),file=tmpdir()+'/cost-memory-'+process.pid+'.json',trouble=new Set(),MB=n=>(n/1e6).toFixed(0).padStart(5)+' MB'
const count=()=>{
 const P=WebGL2RenderingContext.prototype,size=new WeakMap(),c=window.card_={shapes:0,top:0},{bufferData,deleteBuffer}=P,at=(g,t)=>g.getParameter(t===g.ELEMENT_ARRAY_BUFFER?g.ELEMENT_ARRAY_BUFFER_BINDING:t===g.ARRAY_BUFFER?g.ARRAY_BUFFER_BINDING:t===g.UNIFORM_BUFFER?g.UNIFORM_BUFFER_BINDING:g.PIXEL_UNPACK_BUFFER_BINDING)
 P.bufferData=function(t,d,...more){const b=at(this,t),n=typeof d==='number'?d:d?.byteLength??0;if(b){c.shapes+=n-(size.get(b)??0);size.set(b,n);c.top=Math.max(c.top,c.shapes)}return bufferData.call(this,t,d,...more)}
 P.deleteBuffer=function(b){if(b&&size.has(b)){c.shapes-=size.get(b);size.delete(b)}return deleteBuffer.call(this,b)}
}
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000);p.on('pageerror',e=>{if(trouble.size<20&&!trouble.has(e.message))console.log('! '+e.message);trouble.add(e.message)})
 await p.addInitScript(quiet);await p.addInitScript(count);await p.routeWebSocket(/./,()=>{})
 await p.goto(base+'index.html?graphics=gl&menu');await p.waitForSelector('.home')
 const c=await p.context().newCDPSession(p)
 for(const place of given.length?given:['Paris']){
  if(place!=='menu'){
   const name=await p.evaluate(ride,[place,quality])
   const go=setInterval(()=>p.evaluate(()=>{const a=window.app_;if(a.screen==='pause')document.querySelector('[data-act=continue]')?.click();else if(a.run.s[4]<2)for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:a.cfg.bindings.up,bubbles:true}))}).catch(()=>{}),700)
   await p.waitForTimeout(seconds*1000);clearInterval(go);console.log('\n'+name+', '+seconds+' s after the first stride')
  }
  await c.send('HeapProfiler.collectGarbage');const m=await c.send('Runtime.getHeapUsage'),{card,top}=await p.evaluate(()=>{const c=window.card_,top=c.top;c.top=c.shapes;return {card:c.shapes,top}})
  console.log(MB(m.usedSize)+' script\n'+MB(m.backingStorageSize??0)+' arrays\n'+MB(card)+' shapes on the card, '+MB(top).trim()+' at most since the place before')
  const gone=await p.evaluate(async()=>{const {count}=await import('/web/view/let-go.ts').catch(()=>({}));return count&&{bytes:count.bytes,back:count.back,names:count.names.splice(0)}})
  if(gone){console.log(MB(gone.bytes)+' of them held by the card alone, '+(gone.back/1e6).toFixed(1)+' MB read back since the page began');const who=new Map();for(const n of gone.names.splice(0)){const [what,by]=n.split('  by ');(who.get(by)??who.set(by,[]).get(by)).push(what.trim())}for(const [by,list] of who)console.log('        read back by '+by+': '+list.length+', '+[...new Set(list)].slice(0,6).join(', '))}
  if(short||args.includes('--last')&&place!==given.at(-1))continue
  const out=createWriteStream(file),put=({chunk})=>out.write(chunk);c.on('HeapProfiler.addHeapSnapshotChunk',put);await c.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false});await new Promise(r=>out.end(r));c.off('HeapProfiler.addHeapSnapshotChunk',put)
  const {all,rows,scenes,tree}=holders(JSON.parse(readFileSync(file,'latin1')));console.log('\nArrays of more than 100 KB: '+MB(all).trim()+'. How many, and the way to them:')
  for(const [way,[size,n]] of rows.slice(0,most))console.log((size/1e6).toFixed(1).padStart(7)+' MB'+String(n).padStart(5)+'  '+way)
  if(tree.length)console.log('\nWhat script holds without the arrays:');for(const [size,n,way] of tree.slice(0,most))console.log((size/1e6).toFixed(1).padStart(7)+' MB'+String(n).padStart(8)+'  '+way.slice(0,400))
  console.log('\nScenes, and what holds each:');for(const w of scenes)console.log('  '+w)
 }
}catch(e){console.error(e.message);process.exitCode=1}
finally{rmSync(file,{force:true});await browser.close();await vite.close()}
process.exit()
// The shortest way from the window to each large array, with alike ones in one row.
function holders({snapshot:{meta:M},nodes:N,edges:E,strings:S}){
 const nf=M.node_fields.length,ef=M.edge_fields.length,n=N.length/nf,kinds=M.edge_types[0],at=k=>M.node_fields.indexOf(k),name=at('name'),size=at('self_size'),edges=at('edge_count')
 const first=new Uint32Array(n+1);for(let i=0,k=0;i<n;i++){k+=N[i*nf+edges]*ef;first[i+1]=k}
 const from=new Int32Array(n).fill(-1),by=new Int32Array(n),line=new Uint32Array(n);let h=0,t=1;from[0]=0
 // What a weak map keeps, it keeps for as long as the key is there: the way to it leads through the key, never through the map.
 const keys=new Map(),id=at('id'),keyOf=e=>{if(kinds[E[e]]!=='internal')return 0;const k=E[e+1];let v=keys.get(k);if(v===undefined){const m=/part of key \(.*? @(\d+)\) -> value/.exec(S[k]);keys.set(k,v=m?+m[1]:0)}return v}
 while(h<t){const i=line[h++];for(let e=first[i];e<first[i+1];e+=ef){if(kinds[E[e]]==='weak')continue;const key=keyOf(e);if(key&&key!==N[i*nf+id])continue;const j=E[e+2]/nf;if(from[j]<0){from[j]=i;by[j]=e;line[t++]=j}}}
 const rows=new Map(),scenes=[];let all=0
 const road=i=>{const way=[];for(let j=i,k=0;j&&k++<24;j=from[j]){const e=by[j],kind=kinds[E[e]],what=S[N[from[j]*nf+name]];way.push((kind==='element'||kind==='hidden'?'[]':S[E[e+1]])+' of '+what.slice(0,40))}return way.join(' < ')}
 for(let i=0;i<n;i++){
  if(N[i*nf]===3&&S[N[i*nf+name]]==='Scene'&&from[i]>=0)scenes.push(road(i))
  const s=N[i*nf+size];if(s<100000||!/ArrayBufferData/.test(S[N[i*nf+name]]))continue
  all+=s;const way=[];for(let j=i,k=0;j&&k++<30;j=from[j]){const e=by[j],kind=kinds[E[e]],what=S[N[from[j]*nf+name]];if(/^(system|blink|\(|<$|native)/.test(what)&&!/Context/.test(what))continue;if(kind!=='element'&&kind!=='hidden')way.push(S[E[e+1]]+(/Context|^Object$|^Array$/.test(what)?'':' of '+what.slice(0,26)));else way.push('[]')}
  const key=way.slice(2,24).join(' < ').replace(/\d+/g,'#'),r=rows.get(key);if(r){r[0]+=s;r[1]++}else rows.set(key,[s,1])
 }
 // What script holds itself. Each thing counts for the one that first leads to it, and that one for the one before. A line is
 // where a large part stops to be mostly one thing's.
 const tree=[];if(args.includes('--script')){
  const sum=new Float64Array(n),best=new Float64Array(n),many=new Uint32Array(n);for(let i=0;i<n;i++)if(from[i]>=0||!i){const what=S[N[i*nf+name]];sum[i]=/ArrayBufferData/.test(what)?0:N[i*nf+size];many[i]=1}
  for(let k=t-1;k>0;k--){const i=line[k],u=from[i];sum[u]+=sum[i];many[u]+=many[i];if(sum[i]>best[u])best[u]=sum[i]}
  for(let k=1;k<t;k++){const i=line[k];if(sum[i]>1e6&&best[i]<.7*sum[i])tree.push([sum[i],many[i],S[N[i*nf+name]].slice(0,50)+' < '+road(i)])}
  tree.sort((a,b)=>b[0]-a[0])
 }
 return {all,scenes,tree,rows:[...rows].sort((a,b)=>b[1][0]-a[1][0])}
}
