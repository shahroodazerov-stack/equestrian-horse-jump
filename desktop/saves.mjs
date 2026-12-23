// Save files as plain JSON in the player's data folder, so that Steam Cloud or
// the player can copy them. A file is written beside the old one and then
// takes its place, and three older copies are kept.
import {copyFile,mkdir,open,readFile,rename,stat} from 'node:fs/promises'
import {join} from 'node:path'
const keys=new Set(['progress','settings','awards']),copies=3
export function saves(folder,spacing=10*60e3){
 const at=(key,n=0)=>join(folder,key+(n?'.'+n:'')+'.json')
 let last=Promise.resolve()
 // One write after the other, in the order the game asked for them.
 const queue=job=>{const run=last.then(job);last=run.catch(()=>{});return run}
 const sound=async file=>{const text=await readFile(file,'utf8');JSON.parse(text);return text}
 const age=async file=>{try{return Date.now()-(await stat(file)).mtimeMs}catch{return Infinity}}
 async function write(key,text){
  if(!keys.has(key)||typeof text!=='string'||text.length>64e6)throw Error('Not a save file')
  JSON.parse(text)
  await mkdir(folder,{recursive:true})
  // A copy at most every ten minutes, so that three of them reach back to
  // before the start of a bad evening.
  if(!spacing||await age(at(key,1))>spacing)try{
   await sound(at(key))
   for(let n=copies;n>1;n--)await rename(at(key,n-1),at(key,n)).catch(()=>{})
   await copyFile(at(key),at(key,1))
  }catch{}
  const file=await open(at(key)+'.new','w')
  try{await file.writeFile(text,'utf8');await file.sync()}finally{await file.close()}
  await rename(at(key)+'.new',at(key))
 }
 async function read(key){
  if(!keys.has(key))return null
  for(let n=0;n<=copies;n++){
   try{return await sound(at(key,n))}catch(e){
    // Keep a damaged file for a look, and go on with the copy before it.
    if(!n&&e instanceof SyntaxError)await rename(at(key),at(key)+'.damaged').catch(()=>{})
   }
  }
  return null
 }
 return {write:(key,text)=>queue(()=>write(key,text)),read:key=>queue(()=>read(key)),settled:()=>last}
}
