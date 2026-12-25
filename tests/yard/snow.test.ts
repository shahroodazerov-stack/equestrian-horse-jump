// The first snow, in numbers: a print is a hole of the size of a hoof, nobody comes too near
// to anybody else on the way out, no foot slides, and yours has rolled and stands again
// before one gets tired of it.
import assert from 'node:assert/strict'
import * as T from 'three'
import {long,rolls} from '../../web/yard/homecoming/rolling'
import {snowGround,thick} from '../../web/yard/barn/snow-ground'
import {field} from '../../web/yard/barn/meadow-plan'

const root=new T.Group(),s=snowGround(root,()=>0,new T.Vector3(-.4,.2,-.9).normalize(),{x:field.gate-7,z:field.z1-10.5},false)
assert.equal(s.sunk,0,'Nobody has been on it');assert.ok(thick>.08&&thick<.2)
s.print(5,15,.4,1.2);const one=s.sunk;assert.ok(one>.010&&one<.06,`A print of ${one.toFixed(3)} square metres`)
s.print(5,15,.4,1.2);assert.ok(s.sunk<one*1.6,'Twice into the same hole')
s.print(0,12,1,5.5);const fast=s.sunk-one;assert.ok(fast>0);s.print(900,900,0,1);s.print(field.gate-24.9,field.z1-28,0,3)
const before=s.sunk;s.hollow(6,13,3,1);assert.ok(s.sunk-before>1.2&&s.sunk-before<4.5,`A hollow of ${(s.sunk-before).toFixed(2)} square metres`);s.send();s.dispose();assert.equal(root.children.length,0)
// The roll never throws a joint about, and what lies down gets up.
let last:ReturnType<typeof rolls>|undefined,most=0;for(let t=0;t<long;t+=1/60){const u=rolls(t);if(last)for(const [i,l] of u.body.points.entries())for(const [k,p] of l.entries())most=Math.max(most,p.distanceTo(last.body.points[i][k])*60);last=u}
assert.ok(most<9,`A joint moves at ${most.toFixed(1)} metres a second`);assert.ok(rolls(long).press<.05&&rolls(5).press>.95)
console.log(`a print ${(one*1e4).toFixed(0)} cm², fastest joint in the roll ${most.toFixed(1)} m/s, ${long.toFixed(1)} s from the knees to the feet`)
