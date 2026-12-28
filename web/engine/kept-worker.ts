// Reads a packed file and unpacks it, beside the page (web/engine/kept.ts), or puts one on the player's disk.
//
// What this machine has worked out for itself lies in the private folder that a browser gives each site (kept/BUILD/PLACE.vault).
// It goes with its build: after an update the folder of the older one is thrown away. The places that
// were not visited for longest go first when it becomes more than `most`.
import {Engine} from './engine'
import {packed,shipped,unpacked,type Order} from './kept'
const most=600e6
type Own={onmessage:((e:MessageEvent<Order>)=>void)|null,postMessage(what:unknown,give:Transferable[]):void}
type Sync={getSize():number,read(to:Uint8Array):number,write(from:Uint8Array):number,truncate(n:number):void,flush():void,close():void}
type Folder=FileSystemDirectoryHandle&{entries():AsyncIterable<[string,FileSystemHandle]>}
const own=globalThis as unknown as Own
const folder=async(build:string,make:boolean)=>(await (await navigator.storage.getDirectory()).getDirectoryHandle('kept',{create:make})).getDirectoryHandle(build,{create:make}) as Promise<Folder>
const file=(f:FileSystemFileHandle)=>(f as unknown as {createSyncAccessHandle():Promise<Sync>}).createSyncAccessHandle()
const good=(b:Uint8Array|undefined)=>b&&b[0]===0x45&&b[1]===0x51?b:undefined
async function here({build,name}:Order){
 if(!build)return
 // Not there, or a browser without such a folder: then there is nothing.
 try{const s=await file(await (await folder(build,false)).getFileHandle(name+'.vault'));try{const b=new Uint8Array(s.getSize());s.read(b);return good(b)}finally{s.close()}}catch{return}
}
async function keep(o:Order,e:Engine){
 const top=await (await navigator.storage.getDirectory()).getDirectoryHandle('kept',{create:true}) as Folder
 for await(const [n] of top.entries())if(n!==o.build)await top.removeEntry(n,{recursive:true})
 const to=await folder(o.build,true),old=await here(o),all=new Map(old&&unpacked(e,old));for(const [n,b] of o.put!)all.set(n,b)
 const bytes=packed(e,all,2),s=await file(await to.getFileHandle(o.name+'.vault',{create:true}))
 try{s.truncate(0);s.write(bytes);s.flush()}finally{s.close()}
 const rest:[string,File][]=[];for await(const [n,h] of to.entries())rest.push([n,await (h as FileSystemFileHandle).getFile()])
 let sum=0;for(const [n,f] of rest.sort((a,b)=>b[1].lastModified-a[1].lastModified))if((sum+=f.size)>most)await to.removeEntry(n)
}
own.onmessage=async({data:o})=>{
 // A build that nobody packed has no such file. The program answers with 404, a server for developing with a page.
 const code=fetch(new URL('./engine.wasm',o.at)),engine=async()=>new Engine(await WebAssembly.compile(await (await code).arrayBuffer()))
 if(o.put){try{await keep(o,await engine())}finally{own.postMessage(undefined,[])}return}
 const [there,mine]=await Promise.all([shipped.includes(o.name)?fetch(new URL(`./kept/${o.name}.vault`,o.at)).then(async f=>f.ok?good(new Uint8Array(await f.arrayBuffer())):undefined):undefined,here(o)])
 const e=there||mine?await engine():undefined,all=e&&new Map([...mine&&unpacked(e,mine)||[],...there&&unpacked(e,there)||[]])
 own.postMessage(all,all?[...all.values()].map(v=>v.buffer):[])
}
