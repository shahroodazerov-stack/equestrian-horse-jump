// On a slope a foot leaves the ground from where it stood. The height of the ground behind him
// used to count twice there: at the gallop one step in ten to twenty went up by 6 to 30 cm in a tick.
//   npx tsx tests/physics/downhill.test.ts
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {trails} from '../../content/country'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {coreFile,newest} from '../../web/riding-core'
import {setWorld} from '../../web/physics/module'
import {Run} from '../../web/run'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const version=newest(2),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),who=skills.good
for(const land of [2,6]){
 const c=trails[land],run=new Run(wasm,c,0,packAssists(who.help),0,3,undefined,{version,mount:neutral}),rider=new Rider(c,who,1),was=[0,0,0,0]
 let mask=0,left=0,down=0,worst=0,far=0
 while(!run.finished&&run.s[0]<120*c.limit*1.5){
  run.step(rider.ride(run.s));const s=run.s
  for(let i=0;i<4;i++){
   // Its height in the world, and what it goes up by in the tick in which it leaves the ground.
   const y=s[49+4*i]+s[33]
   if(s[0]>1&&s[19]<0&&mask>>i&1&&!(s[15]>>i&1)){const up=Math.abs(y-was[i]);left++;if(s[49+4*i]>.05)down++;if(up>worst)worst=up;if(up>.06)far++}
   was[i]=y
  }
  mask=s[15]
 }
 console.log(`${c.name}: ${left} times a foot leaves the ground, ${down} of them from higher ground, at most ${(100*worst).toFixed(1)} cm in a tick, ${far} times more than six`)
 assert(down>50,'He never goes downhill');assert(worst<.10&&far<=left/500,`A foot jumps off the ground by ${(100*worst).toFixed(1)} cm, ${far} times by more than six`)
}
