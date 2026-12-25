// The piece of hide the short hair is drawn from: single hairs with two edges, as light as dark on the whole,
// without a seam, and quiet when it is seen from farther away.
import assert from 'node:assert/strict'
import {combing,shortHair} from '../../web/horse/short-hair'

const t=shortHair(),{data,width:N,height}=t.image as unknown as {data:Uint8Array,width:number,height:number},at=(x:number,y:number,k=0)=>data[2*(((y%N+N)%N)*N+(x%N+N)%N)+k]
assert.equal(N,height);assert.equal(shortHair(),t,'one picture for all horses')
let sum=0,square=0;for(let i=0;i<N*N;i++){sum+=data[2*i];square+=data[2*i]**2}
const mean=sum/N/N,spread=Math.sqrt(square/N/N-mean**2)
assert.ok(Math.abs(mean-128)<2,`a coat gets neither lighter nor darker by its hairs: ${mean}`)
assert.ok(spread>28&&spread<45,`light and dark hairs lie side by side: ${spread}`)
// Along a hair little changes, across it much: that is what makes it a hair and not a grain.
let along=0,across=0;for(let y=0;y<N;y+=3)for(let x=0;x<N;x+=3){along+=Math.abs(at(x+3,y)-at(x,y));across+=Math.abs(at(x,y+3)-at(x,y))}
assert.ok(across>1.5*along,`hairs run one way: ${across/along}`)
// The seam is no rougher than the middle.
const step=(x:number)=>{let s=0;for(let y=0;y<N;y++)s+=Math.abs(at(x+1,y)-at(x,y));return s/N}
assert.ok(step(N-1)<1.35*step(N/2),'the left edge goes on where the right one ends')
// No cloud a finger wide is left when the hairs have run together, or he is blotched from the rail.
const blocks:number[]=[];for(let y=0;y<N;y+=64)for(let x=0;x<N;x+=64){let s=0;for(let j=0;j<64;j++)for(let i=0;i<64;i++)s+=at(x+i,y+j);blocks.push(s/4096)}
assert.ok(Math.max(...blocks)-Math.min(...blocks)<14,`even from afar: ${Math.max(...blocks)-Math.min(...blocks)}`)
assert.ok(!/undefined|NaN/.test(combing))
console.log('short hair: mean',mean.toFixed(1),'spread',spread.toFixed(1),'across/along',(across/along).toFixed(2))
