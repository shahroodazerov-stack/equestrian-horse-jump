// The blocks that a leg runs into at a fence of the country are as high and as broad as the fence that is drawn.
import assert from 'node:assert/strict'
import blocks from '../../content/fence-blocks.json'
import {trails} from '../../content/country'
import {skins} from '../../web/country-fence'
import {drawn} from '../../tools/riding/fence-blocks'
let fences=0,most=0
for(const c of trails){
 const rows=(blocks as Record<string,number[][]>)[c.land!],skin=skins();assert.equal(rows.length,c.g.length,`${c.land} has other fences by now: tools/riding/fence-blocks.ts`)
 c.g.forEach((g,i)=>{
  const row=rows[i];if(g.k<3||g.k===6||g.k===7){assert.equal(row.length,0);return}
  // What is drawn in the middle half of it, and what stands there as blocks.
  const t=drawn(c,g,skin);let high=0;for(let k=0;k<t.length;k+=3)if(Math.abs(t[k])<g.w/4&&t[k+2]<.5&&t[k+2]>-g.l-.5)high=Math.max(high,t[k+1])
  let up=0,left=9,right=-9;for(let k=0;k<row.length;k+=5){const [x,,w,,h]=row.slice(k,k+5).map(q=>q/100);if(Math.abs(x)-w<g.w/4)up=Math.max(up,h);left=Math.min(left,x-w);right=Math.max(right,x+w)}
  const name=`${c.land} ${g.num}${g.alt?' outside':''}`;assert.ok(Math.abs(up-high)<.09,`${name}: drawn ${high.toFixed(2)} m high, told ${up.toFixed(2)}`)
  assert.ok(row.length&&row.length<=60);if(!g.corner)assert.ok(right-left>g.w-.35,`${name}: ${(right-left).toFixed(2)} m of ${g.w}`);fences++;most=Math.max(most,row.length/5)
 })
}
console.log(fences,'fences, at most',most,'blocks')
