// The letters of a dressage arena stand where every rider looks for them.
import assert from 'node:assert/strict'
import {manege} from '../../web/interface/manege'
const svg=manege(),at=new Map([...svg.matchAll(/<text class="\w*" x="([\d.]+)" y="([\d.]+)">(\w)</g)].map(m=>[m[3],[+m[1],+m[2]]]))
assert.equal(at.size,17)
// Up the left side from A, down the right side, and the centre line.
for(const way of ['AKVESHC','AFPBRMC','ADLXIGC'])for(let i=1;i<way.length;i++)assert.ok(at.get(way[i])![1]<at.get(way[i-1])![1],`${way[i]} does not follow ${way[i-1]}`)
for(const [l,m,r] of ['KDF','VLP','EXB','SIR','HGM']){const [a,b,c]=[l,m,r].map(k=>at.get(k)!);assert.ok(a[0]<b[0]&&b[0]<c[0]&&a[1]===b[1]&&b[1]===c[1],l+m+r)}
console.log('Seventeen letters')
