// What a point of cloth belongs to stands above its place on the picture: a shirt takes the colour of
// its guest, a cap and trousers keep theirs. And beneath a scarf there is a whole neck, because the
// scarf stays where it is when somebody looks down.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unpack,unit} from '../../web/people/crowd-pack'
import {scarves} from '../../web/people/crowd-heads'

const raw=readFileSync('public/crowd/near.bin'),{people}=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer)
const share=[0,0,0];let thinnest=1,shirts=0
for(const [key,{shape:q}] of people){
 const wear=(i:number)=>q.skin[i*8+7]>>4,matter=(i:number)=>q.skin[i*8+3],own=[0,0,0]
 for(let i=0;i<q.n;i++)assert(q.uv[i*2]>=0&&q.uv[i*2]<1024&&wear(i)<3&&(q.skin[i*8+7]&15)<4,key)
 for(const list of [q.full,q.lite])for(let t=0;t<list.length;t+=3){
  const [a,b,c]=[list[t],list[t+1],list[t+2]];assert(wear(a)===wear(b)&&wear(b)===wear(c),key+' has a triangle of two garments')
  if(matter(a)!==0)assert.equal(wear(a),1,key+': only cloth takes a colour');else if(list===q.full)own[wear(a)]++
 }
 // A suit and the uniform of a steward come in their own colour.
 assert(own[0]+own[1]+own[2]>500,key);if(own[0]>200)shirts++;own.forEach((n,k)=>share[k]+=n)
}
assert(shirts>80&&shirts<people.size,shirts+' wear a shirt that takes a colour')
// Above the collar a line from the middle of the neck in any direction meets skin, or one looks through a hole behind the scarf.
for(const key of scarves){
 const q=people.get(key)?.shape;assert(q,key);const J=(k:number)=>[0,1,2].map(e=>q.joints[k*3+e]),low=J(4),top=J(5);let hit=0,all=0
 for(let r=0;r<4;r++)for(let k=0;k<24;k++){
  const s=.52+.11*r,o=[0,1,2].map(e=>low[e]+(top[e]-low[e])*s),a=(k+.5)/24*2*Math.PI,d=[Math.cos(a),0,Math.sin(a)];all++
  for(let t=0;t<q.full.length;t+=3){
   if(q.skin[q.full[t]*8+3]!==1)continue
   const [A,B,C]=[0,1,2].map(c=>[0,1,2].map(e=>q.position[q.full[t+c]*4+e]/unit)),u=B.map((x,e)=>x-A[e]),v=C.map((x,e)=>x-A[e]),w=o.map((x,e)=>x-A[e])
   const cross=(m:number[],n:number[])=>[m[1]*n[2]-m[2]*n[1],m[2]*n[0]-m[0]*n[2],m[0]*n[1]-m[1]*n[0]],dot=(m:number[],n:number[])=>m[0]*n[0]+m[1]*n[1]+m[2]*n[2]
   const h=cross(d,v),det=dot(u,h);if(Math.abs(det)<1e-12)continue;const x=dot(w,h)/det,e=cross(w,u),y=dot(d,e)/det,far=dot(v,e)/det
   if(x>=0&&y>=0&&x+y<=1&&far>0&&far<.12){hit++;break}
  }
 }
 thinnest=Math.min(thinnest,hit/all);assert(hit/all>.98,`${key}: ${(100-100*hit/all).toFixed(0)} % of the neck is missing`)
}
console.log({shirts,cloth:share[0],own:share[1],trousers:share[2],neck:+thinnest.toFixed(3)})
