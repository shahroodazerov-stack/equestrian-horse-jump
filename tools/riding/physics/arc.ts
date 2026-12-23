// The arc over uprights from the right spot, beside what was measured.
import {single,module,row,head,Dev} from './lib'
const wasm=await module()
const measured:Record<string,string>={'1':'2.5 up, 6.7 on (oxer)','1.8':'3.3 up, 5.1 on','2.09':'3.7 up, 5.7 on','2.19':'3.9 up, 5.1 on'}
console.log(head('upright','up','on','rise','take-off','landing','push s','in all s','top past','fore cm','hind cm','measured'))
const horse={power:90,scope:80,care:60,courage:80,temper:50,stamina:50,stride:50,trust:80}
for(const [h,l] of [[1,0],[1,1],[1.3,0],[1.6,0],[1.8,0],[1.6,1.6],[2.09,0]]){
 const r=single(wasm,{off:0,h,l,imp:.9,traits:horse,speed:h>1.7?5.6:6}),j=r.jump
 if(!j){console.log(h,l,'no jump',r.events.filter(e=>e.type>2&&e.type!==1));continue}
 const land=r.events.find(e=>e.type===12)!,take=r.events.find(e=>e.type===3)!
 console.log(row(h.toFixed(2)+(l?' × '+l:''),j.up,j.forward,j.peak,j.takeOff,j.landing,NaN,(land.tick-take.tick)/120,j.top+l/2,(j.fore*100).toFixed(0),(j.hind*100).toFixed(0),l&&h>1?'':measured[String(h)]??''))
}
