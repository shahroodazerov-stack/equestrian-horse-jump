// Boats that travel stay on the water of the survey, and nothing at its berth lies in their way.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fleet,traffic} from '../../web/arena/monaco'
import {bay,bound} from '../../web/arena/tropez'
import {clear,track} from '../../web/arena/real/underway'

for(const [place,ways,moored,room] of [['monaco',traffic(false),fleet(),1.6],['ramatuelle',bound(false),bay(),5]] as const){
 const {water:{v,i}}=JSON.parse(readFileSync(`public/places/${place}.json`,'utf8')) as {water:{v:number[],i:number[]}}
 const side=(ax:number,az:number,bx:number,bz:number,x:number,z:number)=>(bx-ax)*(z-az)-(bz-az)*(x-ax)
 const wet=(x:number,z:number)=>{for(let t=0;t<i.length;t+=3){const [a,b,c]=[i[t],i[t+1],i[t+2]].map(k=>[v[2*k],v[2*k+1]]),p=side(a[0],a[1],b[0],b[1],x,z),q=side(b[0],b[1],c[0],c[1],x,z),r=side(c[0],c[1],a[0],a[1],x,z);if(p>=0&&q>=0&&r>=0||p<=0&&q<=0&&r<=0)return true}return false}
 for(const c of ways){
  const {x,z,n,seconds}=track(c);let dry=0,seen=0
  // The survey ends seven hundred metres out. Beyond that it is open sea.
  for(let k=0;k<n;k++)if(Math.max(Math.abs(x[k]),Math.abs(z[k]))<690){seen++;if(!wet(x[k],z[k]))dry++}
  assert.equal(dry,0,`${place}: ${c.kind} crosses land on ${dry} of ${seen} points`)
  assert.ok(seconds>60,`${place}: ${c.kind} is round in ${seconds.toFixed(0)} s`)
 }
 const left=clear(moored,ways,room);assert.ok(moored.length-left.length<=Math.max(3,moored.length*.04),`${place}: ${moored.length-left.length} of ${moored.length} berths had to go`)
 for(let a=0;a<ways.length;a++)console.log(place,ways[a].kind,(track(ways[a]).seconds/60).toFixed(1),'minutes')
}
