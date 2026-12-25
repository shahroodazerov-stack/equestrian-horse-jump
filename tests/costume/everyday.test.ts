// Work at home and a show are two sets of clothes, and the cloth has no scratches in it.
//   npx tsx tests/costume/everyday.test.ts
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Color} from 'three'
import {stock} from '../../content/wardrobe'
import {workHorse,workRider} from '../../web/costume/everyday'
const light=(h:string)=>{const c=new Color(h);return .2126*c.r+.7152*c.g+.0722*c.b}
for(const r of stock.riders){
 const w=workRider(r),was=JSON.stringify(r)
 assert(light(w.breeches)<.18,r.name+' does not ride at home in white breeches')
 assert(light(w.gloves)<.25,r.name+' does not work in white gloves')
 assert.equal(w.piping,'none');assert.notEqual(w.jacket,r.jacket,r.name+' keeps the show coat clean')
 assert.equal(JSON.stringify(r),was,'the clothes for the show stay as they were chosen')
}
for(const h of stock.horses){const w=workHorse(h);assert.notEqual(w.mane,'plaited',h.name+' is not plaited at home');assert.equal(w.bonnet,'none');assert.equal(w.cord,w.pad)}
// A needle is longer than 2 cm and narrower than 0.6 mm. The light on it is wrong, and it shows as a
// scratch. Before the thinning turned them there were 20 on a coat and 20 on the breeches.
const width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4} as Record<string,number>,types={5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array} as Record<number,any>
for(const name of ['elena','marcus','valentin','luana','marta','halvard']){
 const b=readFileSync(`public/rider/${name}-suit.glb`),n=b.readUInt32LE(12),doc=JSON.parse(b.toString('utf8',20,20+n)),bin=b.subarray(28+n)
 const read=(i:number)=>{
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],Type=types[a.componentType],w=width[a.type],step=v.byteStride??w*Type.BYTES_PER_ELEMENT,from=(v.byteOffset??0)+(a.byteOffset??0),out=new Float64Array(a.count*w),scale=a.normalized?a.componentType===5122?32767:65535:1
  const raw=new Type(bin.buffer.slice(bin.byteOffset+from,bin.byteOffset+from+(a.count-1)*step+w*Type.BYTES_PER_ELEMENT)),s=step/Type.BYTES_PER_ELEMENT
  for(let k=0;k<a.count;k++)for(let c=0;c<w;c++)out[k*w+c]=raw[k*s+c]/scale
  return out
 }
 for(const p of doc.meshes[0].primitives){
  const part=p.extras?.part;if(part!=='wool'&&part!=='twill')continue
  const at=read(p.attributes.POSITION),list=read(p.indices),far=(a:number,b:number)=>Math.hypot(at[a*3]-at[b*3],at[a*3+1]-at[b*3+1],at[a*3+2]-at[b*3+2]);let needles=0
  for(let i=0;i<(p.extras.base??list.length);i+=3){
   const [a,b,c]=[list[i],list[i+1],list[i+2]],x=far(a,b),y=far(b,c),z=far(c,a),long=Math.max(x,y,z),s=(x+y+z)/2,area=Math.sqrt(Math.max(0,s*(s-x)*(s-y)*(s-z)))
   if(long>.020&&2*area/long<.0006)needles++
  }
  console.log(name.padEnd(9),part.padEnd(6),needles,'needles');assert(needles<=(part==='wool'?14:4),`${name}: ${needles} needles in ${part}`)
 }
}
