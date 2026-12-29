// Turf under the horse: greens that a pasture has, small flowers that keep
// together in patches with nothing between them, and a budget for all of it.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {biomes as lands} from '../../web/wild-lands'
import {living} from '../../web/nature/tussock'
import {finds,heap} from '../../web/nature/small-things'
import {growths,rings} from '../../web/nature/grass-tufts'
import {turfAt} from '../../web/nature/show-turf'

for(const c of trails){
 const b=lands[c.land!];assert.ok(b,c.land+' has a ground')
 for(const hex of [b.rich,b.pale]){
  const was=new T.Color(hex),is=living(hex,c.land)
  // Photographs of turf give back three times as much green as blue at the most, paint up to ten.
  assert.ok(is.g/is.b<4.6&&(is.g/is.b<was.g/was.b||is.g/is.b<2.8),`${c.land}: ${(is.g/is.b).toFixed(1)} times as much green as blue`)
  assert.ok(is.r/is.g>.5&&is.r/is.g<1.2,c.land+' is neither mint nor orange')
 }
 // The small things are one more draw for a land that has them, and the dunes have none.
 const g=growths[c.land!],all=rings(false,g),few=rings(true,g),things=all.filter(r=>r.kind==='thing')
 assert.equal(things.length,c.land!in finds?1:0,c.land);assert.ok(all.length<=6&&few.length<=6)
 if(things.length){const a=things[0],b=few.find(r=>r.kind==='thing')!;assert.ok(b.reach*b.reach*b.tufts<.25*a.reach*a.reach*a.tufts,'Performance draws a quarter of them')}
}
assert.ok(heap().index!.count/3<=64,'a small thing is small')
// The same noise as in the shader, to feel where the daisies are.
const fract=(x:number)=>x-Math.floor(x),h2=(x:number,y:number)=>{x=fract(x*.1031);y=fract(y*.1030);const d=x*(y+33.33)+y*(x+33.33);x+=d;y+=d;return fract((x+y)*x*13.7)}
const noise=(x:number,y:number)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return (h2(i,j)*(1-f)+h2(i+1,j)*f)*(1-g)+(h2(i,j+1)*(1-f)+h2(i+1,j+1)*f)*g}
{
 let some=0,all=0,widest=0
 for(let z=0;z<500;z+=10){let gap=0;for(let x=0;x<500;x++){const m=noise(x*.052+140,z*.052+140)*.62+noise(x*.29+8,z*.29+8)*.38;all++;if(m>.58){some++;gap=0}else widest=Math.max(widest,++gap)}}
 assert.ok(some/all>.05&&some/all<.40,`daisies on ${(100*some/all).toFixed(0)} % of the land`);assert.ok(widest>50,`the widest place without a daisy is ${widest} m`)
}
// Show rings: olive, not emerald. In 123 photographs of six of them the lawn has .35 to .5 as much blue as green to the eye.
// Aachen in the evening light of its best ones has less: 21 beside 119 near the lens, 43 beside 154 far off.
for(const n of ['aachen','calgary','dublin','rome','hickstead','hamburg','stgallen','labaule','falsterbo','barcelona']){const {green,pale}=turfAt(n);for(const c of [green,pale]){assert.ok(c[0]/c[1]>.52&&c[0]/c[1]<1.2,n);assert.ok(c[1]/c[2]<(n==='labaule'||n==='aachen'?7.6:5.2),n)}}
console.log('Turf: greens of a pasture, flowers in patches, small things within their budget')
