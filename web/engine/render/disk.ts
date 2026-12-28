// WHAT THE OTHER CORE HAS WORKED OUT STAYS ON THE PLAYER'S DISK. Cutting the shapes of a hall into pieces takes half a
// minute beside the first ride there, and until it is through the card draws all of them in full. The next time
// the answers lie in the private folder that a browser gives each site, and are read in a moment.
//
// The name of an answer is a key of 256 bits of everything it depends on: all numbers of the question and the engine
// itself. So an old answer can never meet a changed shape, and nobody has to think of what else might matter.
type Sync={getSize():number,read(to:Uint8Array):number,write(from:Uint8Array):number,truncate(n:number):void,flush():void,close():void}
type Folder=FileSystemDirectoryHandle&{entries():AsyncIterable<[string,FileSystemHandle]>}
const kinds={Float32Array,Uint8Array,Int8Array,Uint16Array,Int16Array,Uint32Array,Int32Array}
type Kind=keyof typeof kinds
type Numbers=InstanceType<typeof kinds[Kind]>
// Bytes on the disk. When it is more, the oldest go.
export const room={most:400e6}
// The numbers of the question itself, for a changed line in pieces-core.ts, which the key of the engine does not see.
const lines=1
const hex=(b:ArrayBuffer)=>[...new Uint8Array(b)].map(n=>n.toString(16).padStart(2,'0')).join('')
const digest=(b:ArrayBufferView|ArrayBuffer)=>crypto.subtle.digest('SHA-256',b as BufferSource)
// Splits something into a line of JSON and the arrays in it.
function parts(what:unknown):[string,Numbers[]]{
 const arrays:Numbers[]=[]
 return [JSON.stringify(what,(_,v)=>v instanceof ArrayBuffer?{'#':arrays.push(new Uint8Array(v))-1,k:'ArrayBuffer',n:v.byteLength}:ArrayBuffer.isView(v)?{'#':arrays.push(v as Numbers)-1,k:v.constructor.name,n:(v as Numbers).length}:v),arrays]
}
export async function keyOf(question:object,engine:string){
 const [text,arrays]=parts(question),same=new Map<Numbers,Promise<ArrayBuffer>>()
 const all=await Promise.all(arrays.map(a=>{let d=same.get(a);if(!d)same.set(a,d=digest(a));return d}))
 return hex(await digest(new TextEncoder().encode(JSON.stringify([engine,lines,text,all.map(hex)]))))
}
// Its own key first, then how long the words are, the words, and the arrays, each from a multiple of eight.
export async function written(answer:object){
 const [text,arrays]=parts(answer),words=new TextEncoder().encode(text)
 let size=40+words.length;for(const a of arrays)size=(size+7&~7)+a.byteLength
 const out=new Uint8Array(size);new Uint32Array(out.buffer,32,1)[0]=words.length;out.set(words,40);let at=40+words.length
 for(const a of arrays){at=at+7&~7;out.set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),at);at+=a.byteLength}
 out.set(new Uint8Array(await digest(out.subarray(32))));return out
}
// Nothing if a single bit is wrong: a disk may be full or a computer switched off half way.
export async function read(b:Uint8Array<ArrayBuffer>):Promise<object|undefined>{
 if(b.length<41||hex(await digest(b.subarray(32)))!==hex(b.slice(0,32).buffer))return
 const n=new Uint32Array(b.buffer,b.byteOffset+32,1)[0];let at=40+n
 return JSON.parse(new TextDecoder().decode(b.subarray(40,40+n)),(_,v)=>{
  if(!v||typeof v!=='object'||typeof v['#']!=='number')return v
  at=at+7&~7;const from=b.byteOffset+at,A=v.k==='ArrayBuffer'?Uint8Array:kinds[v.k as Kind],bytes=v.n*A.BYTES_PER_ELEMENT;at+=bytes
  const own=b.buffer.slice(from,from+bytes);return v.k==='ArrayBuffer'?own:new A(own)
 }) as object
}
const access=(f:FileSystemFileHandle)=>(f as unknown as {createSyncAccessHandle():Promise<Sync>}).createSyncAccessHandle()
// One for each engine. What an older one left behind is thrown away.
export async function open(engine:string){
 // A browser without such a folder, or one that keeps nothing: then everything is worked out each time.
 let to:Folder;try{
  const top=await (await navigator.storage.getDirectory()).getDirectoryHandle('detail',{create:true}) as Folder,own=engine.slice(0,16)
  for await(const [n] of top.entries())if(n!==own)await top.removeEntry(n,{recursive:true}).catch(()=>{})
  to=await top.getDirectoryHandle(own,{create:true}) as Folder
 }catch{return}
 let sum=-1
 return {
  async get(key:string){
   try{const s=await access(await to.getFileHandle(key));try{const b=new Uint8Array(s.getSize());s.read(b);return await read(b)}finally{s.close()}}catch{return}
  },
  async put(key:string,b:Uint8Array){
   try{
    const s=await access(await to.getFileHandle(key,{create:true}));try{s.truncate(0);if(s.write(b)!==b.length)s.truncate(0);s.flush()}finally{s.close()}
    if(sum>=0&&(sum+=b.length)<=room.most)return
    const all:[string,File][]=[];for await(const [n,h] of to.entries())all.push([n,await (h as FileSystemFileHandle).getFile()])
    sum=0;for(const [n,f] of all.sort((a,b)=>b[1].lastModified-a[1].lastModified))if(sum+f.size>room.most)await to.removeEntry(n);else sum+=f.size
   }catch{/* No room on the disk: the ride does not depend on it. */}
  }
 }
}
