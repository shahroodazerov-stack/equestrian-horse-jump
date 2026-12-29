// The built trees beside the horse: every file is whole, every spray hangs
// where the picture of the same tree has its crown, and none is too heavy.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {crowns} from '../web/near-trees'
import {biomes} from '../web/wild-lands'
const root='public/trees/',near=JSON.parse(readFileSync(root+'near/near.json','utf8')) as Record<string,{wood:number,faces:number,wide:boolean,base?:number,sprays:number,at:number[],low:number,span:number,size:number,stem?:number,rows?:number,file?:string,sheet?:string,barks:[string,number,number,number][]}>
const book={...JSON.parse(readFileSync(root+'trees.json','utf8')),...JSON.parse(readFileSync(root+'wild.json','utf8'))} as Record<string,{metres:[number,number],top:number}>
// Where they grow decides what can stand together: no oak among the giants of Rio.
const rio=new Set(Object.values(biomes.jungle.woods).flat().map(n=>n.replace(/!$/,''))),most=[{all:0,boughs:0},{all:0,boughs:0},{all:0,boughs:0}]
for(const [name,m] of Object.entries(near)){
 const e=book[name];assert.ok(e,name+' has a picture')
 const file=readFileSync(root+'near/'+(m.file??name)+'.bin'),raw=file.buffer.slice(file.byteOffset,file.byteOffset+file.length)
 assert.ok(m.at.every(o=>o%4===0),name+' is aligned');assert.equal(raw.byteLength,m.at.at(-1)!+4*m.sprays);assert.equal(m.at.length,m.stem===undefined?11:14)
 const index=m.wide?new Uint32Array(raw,m.at[5],3*m.faces):new Uint16Array(raw,m.at[5],3*m.faces);assert.ok(index.every(i=>i<m.wood),name+' has a face without a corner')
 const wood=new Uint16Array(raw,m.at[0],4*m.wood),spray=new Uint16Array(raw,m.at[6],4*m.sprays),metre=(v:number)=>v/65535*m.span+m.low
 let top=0,wide=0,foot=9
 for(let i=0;i<m.wood;i++){assert.ok(wood[4*i+3]<m.barks.length);foot=Math.min(foot,metre(wood[4*i+1]))}
 for(let i=0;i<m.sprays;i++){assert.ok(spray[4*i+3]<4*(m.rows??2));top=Math.max(top,metre(spray[4*i+1]));wide=Math.max(wide,Math.hypot(metre(spray[4*i]),metre(spray[4*i+2])))}
 assert.ok(foot<.15,name+' stands on the ground: '+foot);assert.ok(Math.abs(top-e.top)<.12*e.top+m.size,name+' is as high as its picture: '+top+' '+e.top);assert.ok(wide<e.metres[0]*.75,name+' is as wide as its picture')
 // The grown species carry more and smaller sprays: twigs with gaps between them instead of balls of leaves. Broad crowns
 // have up to 5200 since their outline ends in short shoots. Thinner wood pays for them, the sum below has not moved.
 // The old cypresses of Rome are closed columns of 20 and 30 m with their cushions on the outside, full down to the grass, and the Monterey cypresses
 // broad plates of the finest twigs. Both stand alone or in a row: what a whole picture may cost is asked in venues.ts.
 const closed=/^cypress([4-7]|1[12])$/.test(name),plates=/^monterey/.test(name);assert.ok(m.sprays>250&&m.sprays<=(closed?14000:plates?7000:m.stem===undefined?2900:5200),name+' '+m.sprays);const n=(m.base??m.faces)+2*m.sprays;assert.ok(n<(closed?30000:plates?19000:17000),name+' '+n);if(closed)continue;const sum=most[plates?2:name.startsWith('giant')?1:0];sum.all=Math.max(sum.all,n);if(rio.has(name))most[1].all=Math.max(most[1].all,n)
 // The thinner boughs are only drawn on the few trees one stands under. The thick ones come first in the file.
 if(m.base){assert.ok(m.base<=m.faces&&m.base>3000,name+' keeps '+m.base);for(const sum of plates?[most[2]]:rio.has(name)?most.slice(0,2):[most[0]])sum.boughs=Math.max(sum.boughs,m.faces-m.base)}
 // Each of their sprays grows in some direction, and none points nowhere.
 if(m.stem!==undefined){const axis=new Int8Array(raw,m.at[11],4*m.sprays);for(let i=0;i<m.sprays;i++){const l=Math.hypot(axis[4*i],axis[4*i+1],axis[4*i+2]);assert.ok(l>120&&l<134,name+' spray '+i+' '+l)}}
 for(const b of m.barks)assert.ok(existsSync(root+'near/'+b[0]+'.webp'));for(const s of ['','-n'])assert.ok(existsSync(root+'near/'+(m.sheet??name)+s+'.webp'))
}
// Twenty-six stand near at most, six of them with every bough. That is the whole share of the built trees.
for(const [land,b] of Object.entries(biomes))if(land!=='jungle')assert.ok(!Object.values(b.woods).flat().some(n=>n.startsWith('giant')),land+' has giants')
// The belt of Monterey cypresses behind the stands of La Baule may cost a seventh more: nothing else stands near by there, and its
// pictures stay under 1.6 million all the same.
for(const [i,{all,boughs}] of most.entries())assert.ok(26*all+crowns*boughs<=(i===2?515000:450000),'built trees '+(26*all+crowns*boughs))
console.log(Object.keys(near).length+' trees, at most '+most.map(m=>26*m.all+crowns*m.boughs).join(' / ')+' triangles')
