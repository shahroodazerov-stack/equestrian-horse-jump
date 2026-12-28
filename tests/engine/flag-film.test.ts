// The films of flags in public/cloth/flags.bin: tied where they should be, no longer than the cloth, and without a jump where they begin again.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readFilm} from '../../web/flag-film'
const raw=readFileSync('public/cloth/flags.bin'),f=readFilm(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength) as ArrayBuffer)
assert.deepEqual([f.reels,f.shots,f.across,f.down],[5,96,13,9])
const at=(r:number,s:number,i:number,j:number)=>{const k=4*(f.across*f.down*(r*f.shots+s)+j*f.across+i);return [0,1,2].map(n=>f.data[k+n]/16384*f.wide[r])}
const far=(a:number[],b:number[])=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),out:number[]=[]
for(let r=0;r<f.reels;r++){
 const drop=r===4,cell=f.wide[r]/12;let stir=0,close=0,worst=0,mean=0
 for(let s=0;s<f.shots;s++){
  for(let j=0;j<9;j++){
   // Tied to a mast at both corners and in the middle, to a crossbar everywhere.
   const v=f.tall[r]*j/8,home=drop?[v,0,0]:[0,-v,0]
   if(drop||j%4===0)assert.ok(far(at(r,s,0,j),home)<.002,`film ${r} came off at ${j}`)
   for(let i=1;i<13;i++)worst=Math.max(worst,far(at(r,s,i,j),at(r,s,i-1,j))/cell)
  }
  let step=0;for(let i=0;i<13;i++)for(let j=0;j<9;j++)step+=far(at(r,s,i,j),at(r,(s+1)%f.shots,i,j))/117
  if(s===f.shots-1)close=step;else stir=Math.max(stir,step)
  mean+=at(r,s,12,4)[drop?1:0]/f.wide[r]/f.shots
 }
 assert.ok(worst<1.13,`film ${r} is stretched by ${worst}`)
 assert.ok(close<=stir*1.05,`film ${r} jumps by ${close}`)
 out.push(mean);console.log(`film ${r}: reaches ${mean.toFixed(2)}, moves up to ${(stir*1000).toFixed(0)} mm a picture, ${(close*1000).toFixed(0)} where it closes, threads ${worst.toFixed(3)}`)
}
// More wind, farther out.
assert.ok(out[1]>out[0]+.1&&out[2]>out[1]+.05&&out[3]>.88)
