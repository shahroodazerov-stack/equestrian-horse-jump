// The far public sits and stands as restlessly as the near one: both read the same recording at the same place.
import assert from 'node:assert/strict'
import {fidgetGL,fidgets,recorded,signals} from '../../web/people/crowd-restless'

const sheet=fidgets().image as {data:Float32Array,width:number,height:number},ns=/mix\((\d+)\.,(\d+)\.,sits\)/.exec(fidgetGL)!.slice(1).map(Number),fract=(x:number)=>x-Math.floor(x),to=new Float32Array(signals)
assert(ns.every(n=>n>600&&n<=sheet.width),'A recording does not fit into the sheet: '+ns)
let worst=0,least=9,alike=0,pairs=0
for(const sits of [0,1]){
 const n=ns[sits],lines:number[][]=[]
 for(let p=0;p<60;p++){
  const f=fract(p*.6180339),line:number[]=[]
  for(let t=0;t<60;t+=.37){
   // What `fidget` works out on the graphics card, before it is bent.
   const u=(t*12*(.85+.3*fract(f*53.17))+fract(f*17.31)*n)%n,i=Math.floor(u),over=fract(f*29.7)<.5?-1:1,at=(k:number,i_:number)=>sheet.data[(sits*sheet.width+i_%n)*4+k],card=[0,1,2,3].map(k=>(at(k,i)+(at(k,i+1)-at(k,i))*(u-i))*(k?over:1))
   recorded(to,t,f,!!sits);for(let k=0;k<4;k++)worst=Math.max(worst,Math.abs(card[k]-to[k+1]));line.push(card[3])
  }
  // Nobody is still for a whole minute.
  const m=line.reduce((a,b)=>a+b)/line.length;least=Math.min(least,Math.sqrt(line.reduce((a,b)=>a+(b-m)**2,0)/line.length));lines.push(line.map(v=>v-m))
 }
 // And no two turn their heads together.
 for(let a=0;a<60;a++)for(let b=0;b<a;b++){let xy=0,xx=0,yy=0;lines[a].forEach((v,i)=>{const w=lines[b][i];xy+=v*w;xx+=v*v;yy+=w*w});pairs++;if(xy/Math.sqrt(xx*yy)>.8)alike++}
}
assert(worst<.10,'Card and figure are '+worst+' apart');assert(least>.05,'Somebody does not move for a minute: '+least);assert(alike<pairs*.005,alike+' of '+pairs+' pairs turn together')
console.log({apart:+worst.toFixed(3),stillest:+least.toFixed(3),together:alike+' of '+pairs})
