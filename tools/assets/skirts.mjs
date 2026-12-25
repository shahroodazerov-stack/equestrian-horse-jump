// How low the crown of every built tree hangs, read out of public/trees/near: twelve sectors round the trunk, twelve
// rings of a metre, the lowest twig in each in quarter metres (z is nearly nine and more). web/nature/rooms.ts asks it, so
// that no bough and no liana hangs into the way.   node tools/assets/skirts.mjs > web/nature/skirts.ts
import {readFileSync} from 'node:fs'
const dir='public/trees/near/',list=JSON.parse(readFileSync(dir+'near.json','utf8')),wild=JSON.parse(readFileSync('public/trees/wild.json','utf8'))
export function skirt(name){
 const i=list[name],raw=readFileSync(dir+(i.file??name)+'.bin'),buf=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),low=new Float32Array(144).fill(99)
 const see=(x,y,z,wide)=>{for(const [a,b] of wide?[[0,0],[wide,0],[-wide,0],[0,wide],[0,-wide]]:[[0,0]]){const X=x+a,Z=z+b,r=Math.hypot(X,Z);if(r>=12)continue;const s=Math.floor((Math.atan2(Z,X)/6.283185+1)%1*12)%12,k=12*s+Math.floor(r);low[k]=Math.min(low[k],y-wide)}}
 for(const [at,n,wide] of [[i.at[0],i.wood,0],[i.at[6],i.sprays,.5*i.size]]){const p=new Uint16Array(buf,at,4*n);for(let j=0;j<n;j++)see(p[4*j]/65535*i.span+i.low,p[4*j+1]/65535*i.span+i.low,p[4*j+2]/65535*i.span+i.low,wide)}
 return [...low].map(y=>Math.max(0,Math.min(35,Math.floor(y*4))).toString(36)).join('')
}
if(process.argv[1]?.endsWith('skirts.mjs')){
 const names=Object.keys(list).filter(n=>wild[n]&&!/^(hazel|briar|azalea|blossom)/.test(n))
 console.log(`// Written by tools/assets/skirts.mjs. The height of the tree and how wide its crown is come first, in metres.\nexport const skirts:Record<string,readonly [number,number,string]>={\n${names.map(n=>` '${n}':[${wild[n].top.toFixed(2)},${wild[n].metres[0].toFixed(2)},'${skirt(n)}']`).join(',\n')}\n}`)
}
