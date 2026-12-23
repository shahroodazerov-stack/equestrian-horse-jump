// The built trees beside the horse: every file is whole, every spray hangs
// where the picture of the same tree has its crown, and none is too heavy.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
const root='public/trees/',near=JSON.parse(readFileSync(root+'near/near.json','utf8')) as Record<string,{wood:number,faces:number,wide:boolean,sprays:number,at:number[],low:number,span:number,size:number,barks:[string,number,number,number][]}>
const book={...JSON.parse(readFileSync(root+'trees.json','utf8')),...JSON.parse(readFileSync(root+'wild.json','utf8'))} as Record<string,{metres:[number,number],top:number}>
let triangles=0
for(const [name,m] of Object.entries(near)){
 const e=book[name];assert.ok(e,name+' has a picture')
 const file=readFileSync(root+'near/'+name+'.bin'),raw=file.buffer.slice(file.byteOffset,file.byteOffset+file.length)
 assert.ok(m.at.every(o=>o%4===0),name+' is aligned');assert.equal(raw.byteLength,m.at[10]+4*m.sprays)
 const index=m.wide?new Uint32Array(raw,m.at[5],3*m.faces):new Uint16Array(raw,m.at[5],3*m.faces);assert.ok(index.every(i=>i<m.wood),name+' has a face without a corner')
 const wood=new Uint16Array(raw,m.at[0],4*m.wood),spray=new Uint16Array(raw,m.at[6],4*m.sprays),metre=(v:number)=>v/65535*m.span+m.low
 let top=0,wide=0,foot=9
 for(let i=0;i<m.wood;i++){assert.ok(wood[4*i+3]<m.barks.length);foot=Math.min(foot,metre(wood[4*i+1]))}
 for(let i=0;i<m.sprays;i++){assert.ok(spray[4*i+3]<8);top=Math.max(top,metre(spray[4*i+1]));wide=Math.max(wide,Math.hypot(metre(spray[4*i]),metre(spray[4*i+2])))}
 assert.ok(foot<.15,name+' stands on the ground: '+foot);assert.ok(Math.abs(top-e.top)<.12*e.top+m.size,name+' is as high as its picture: '+top+' '+e.top);assert.ok(wide<e.metres[0]*.75,name+' is as wide as its picture')
 assert.ok(m.sprays>250&&m.sprays<=2900,name+' '+m.sprays);const n=m.faces+2*m.sprays;assert.ok(n<17000,name+' '+n);triangles=Math.max(triangles,n)
 for(const b of m.barks)assert.ok(existsSync(root+'near/'+b[0]+'.webp'));for(const s of ['','-n'])assert.ok(existsSync(root+'near/'+name+s+'.webp'))
}
console.log(Object.keys(near).length+' trees, at most '+triangles+' triangles each')
