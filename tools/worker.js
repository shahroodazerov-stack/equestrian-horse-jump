// The packer supplies `version`, `files` (all assets + SHA-256 digests), and `shell`
// (the <1 MB boot-shell subset precached on install). All other assets are cached
// on demand while playing, and all of them when somebody asks to play offline
// (web/app/offline.ts sends the list in portions).
const scopePath=new URL(self.registration.scope).pathname
const prefix='stride-'+encodeURIComponent(scopePath)+'-'
const cache=prefix+version
const expectedByPath=new Map(files)
const shellSet=new Set(typeof shell!=='undefined'?shell:files.map(([p])=>p))
const shellRecords=files.filter(([p])=>shellSet.has(p))

async function sha256Hex(buffer){
 const digest=await crypto.subtle.digest('SHA-256',buffer)
 return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
}

async function fetchAndStore(box,path,expected,fresh){
 if(!fresh){
  const existing=await box.match(path)
  if(existing?.ok){
   // Entries in this versioned cache were already verified on insertion; re-verify shell entries only when asked.
   if(!expected||!shellSet.has(path))return
   if(await sha256Hex(await existing.arrayBuffer())===expected)return
  }
 }
 const res=await fetch(path,{cache:fresh?'reload':'default'})
 if(!res.ok)throw Error('Fetch failed for '+path+' ('+res.status+')')
 const buf=await res.arrayBuffer()
 // Verify SHA-256 ONCE on the fetched buffer (zero double-hashing!).
 if(expected&&await sha256Hex(buf)!==expected)throw Error('Check failed for '+path)
 await box.put(path,new Response(buf,{status:res.status,statusText:res.statusText,headers:res.headers}))
}

async function provisionList(records,fresh,concurrency=8){
 const box=await caches.open(cache)
 let next=0,firstError=null
 const workers=Array.from({length:Math.min(concurrency,Math.max(1,records.length))},async()=>{
  while(!firstError&&next<records.length){
   const [path,expected]=records[next++]
   try{await fetchAndStore(box,path,expected,fresh)}
   catch(e){firstError=e;break}
  }
 })
 await Promise.all(workers)
 if(firstError){
  if(fresh)await caches.delete(cache)
  throw firstError
 }
}

// Install precaches ONLY the tiny boot shell (<1 MB) in parallel, keeping failed updates atomic.
self.addEventListener('install',e=>e.waitUntil(provisionList(shellRecords,true,8)))

self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==cache)await caches.delete(id)
 await clients.claim()
})()))

self.addEventListener('message',e=>{
 const port=e.ports[0]
 if(e.data==='verify'&&port){
  e.waitUntil(provisionList(shellRecords,false,8).then(()=>port.postMessage(true),()=>port.postMessage(false)))
  return
 }
 if(e.data&&typeof e.data==='object'&&e.data.type==='cache'&&Array.isArray(e.data.paths)){
  const list=e.data.paths.map(p=>p.startsWith('./')?p:'./'+p.replace(/^\//,'')).filter(p=>expectedByPath.has(p)).map(p=>[p,expectedByPath.get(p)])
  e.waitUntil(provisionList(list,false,8).then(()=>port?.postMessage(true),()=>port?.postMessage(false)))
 }
})

self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return
 const range=/^bytes=(\d+)-(\d*)$/.exec(event.request.headers.get('range')??'')
 if(event.request.headers.has('range')){
  // A piece of a file that is kept here is cut from it, or the voices and packs would be missing without a line.
  // Everything else goes to the server, which knows pieces itself.
  if(range)event.respondWith((async()=>{
   const hit=await (await caches.open(cache)).match(event.request.url,{ignoreSearch:true})
   if(!hit)return fetch(event.request)
   const all=await hit.blob(),from=+range[1],to=Math.min(range[2]?+range[2]:all.size-1,all.size-1)
   if(from>to)return new Response(null,{status:416,headers:{'content-range':'bytes */'+all.size}})
   return new Response(all.slice(from,to+1),{status:206,headers:{'content-type':hit.headers.get('content-type')??'application/octet-stream','content-length':String(to-from+1),'content-range':`bytes ${from}-${to}/${all.size}`,'accept-ranges':'bytes'}})
  })())
  return
 }
 event.respondWith((async()=>{
  const box=await caches.open(cache)
  const url=new URL(event.request.url)
  const isNav=event.request.mode==='navigate'&&url.pathname===scopePath
  const request=isNav?'./index.html':event.request
  const hit=await box.match(request,{ignoreSearch:true})
  if(hit)return hit
  const res=await fetch(event.request)
  // On-demand background caching for verified manifest assets (0 ms added latency to caller).
  if(res.ok&&res.status===200){
   const rel='./'+url.pathname.slice(scopePath.length)
   if(expectedByPath.has(rel)){
    const copy=res.clone(),expected=expectedByPath.get(rel)
    event.waitUntil((async()=>{
     try{
      const buf=await copy.arrayBuffer()
      if(!expected||await sha256Hex(buf)===expected){
       await box.put(rel,new Response(buf,{status:copy.status,statusText:copy.statusText,headers:copy.headers}))
      }
     }catch{}
    })())
   }
  }
  return res
 })())
})
