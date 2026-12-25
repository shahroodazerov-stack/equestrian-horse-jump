// node tools/assets/people/part.mjs public/rider/NAME.glb ...
// Take a rider apart: NAME.glb keeps the person (skin, teeth, eyes, brows, lashes, hair), and
// NAME-suit.glb gets everything that is worn. The locks have shown groom.py the way and stay out. Two people can then work on one rider. No vertex
// changes its place in its list, because NAME-face.bin counts them. Run it after dress.py and
// lite.mjs. SUIT=1 writes only the clothes, HEAD=1 only the person: what the other file holds stays.
import {readFileSync,writeFileSync} from 'node:fs'
const person=['skin','eye','strand','hair'],gone=['locks'],heads=/^(globe|face|neck|skull|nod|brim|lids[LR]|eye_[LR])$/
for(const file of process.argv.slice(2)){
 const data=readFileSync(file),n=data.readUInt32LE(12),doc=JSON.parse(data.toString('utf8',20,20+n)),bin=data.subarray(28+n)
 const all=doc.meshes.flatMap(m=>m.primitives),write=(name,own,mine)=>{
  const out={...doc,accessors:[],bufferViews:[],meshes:[{...doc.meshes[0],primitives:[]}]},chunks=[],seen=new Map();let length=0
  const take=i=>{
   if(seen.has(i))return seen.get(i)
   const a={...doc.accessors[i]},v={...doc.bufferViews[a.bufferView]};while(length&3){chunks.push(Buffer.alloc(1));length++}
   chunks.push(bin.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength));v.byteOffset=length;length+=v.byteLength
   a.bufferView=out.bufferViews.push(v)-1;const k=out.accessors.push(a)-1;seen.set(i,k);return k
  }
  const list=all.filter(p=>!gone.includes(p.extras.part)&&person.includes(p.extras.part)===own).map(p=>({...p,attributes:Object.fromEntries(Object.entries(p.attributes).map(([k,i])=>[k,take(i)])),indices:take(p.indices),extras:{...p.extras}}))
  // The short lists come last, so that lite.mjs can cut them off and begin again.
  while(length&3){chunks.push(Buffer.alloc(1));length++}
  const full={views:out.bufferViews.length,accessors:out.accessors.length,bytes:length}
  for(const p of list)if(p.extras.lite!==undefined)p.extras.lite=take(p.extras.lite)
  out.meshes[0].primitives=list;out.extras={...doc.extras,full,fit:Object.fromEntries(Object.entries(doc.extras.fit).filter(([k])=>heads.test(k)===own))}
  if(own)delete out.extras.tails
  while(length&3){chunks.push(Buffer.alloc(1));length++}
  out.buffers=[{...doc.buffers[0],byteLength:length}]
  let text=Buffer.from(JSON.stringify(out));text=Buffer.concat([text,Buffer.alloc(-text.length&3,32)])
  const head=Buffer.alloc(20),mid=Buffer.alloc(8);head.write('glTF');[2,28+text.length+length,text.length,0x4e4f534a].forEach((v,i)=>head.writeUInt32LE(v,4+4*i));mid.writeUInt32LE(length,0);mid.writeUInt32LE(0x004e4942,4)
  writeFileSync(name,Buffer.concat([head,text,mid,...chunks]));console.log(name,list.map(p=>p.extras.part).join(' '),Math.round(length/1024),'KB')
 }
 if(!all.some(p=>p.extras.part==='wool')||!all.some(p=>p.extras.part==='skin')){console.log(file,'has been taken apart already');continue}
 if(!process.env.HEAD)write(file.replace(/\.glb$/,'-suit.glb'),false)
 if(!process.env.SUIT)write(file,true)
}
