// Who throws a shadow into the closer map of the sun: what stands in the ring, and the people, who choose for themselves who is in it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {ringOnly} from '../../web/light/nightfall'
const sc=new T.Scene(),put=(name:string,size:number,own=false)=>{const g=new T.BoxGeometry(1,1,1);g.boundingBox=new T.Box3(new T.Vector3().setScalar(-size),new T.Vector3().setScalar(size));const o=new T.Mesh(g);o.name=name;o.castShadow=true;if(own)o.userData.ownShade=true;sc.add(o);return o}
const fence=put('Fence',2),stand=put('Stand',30),people=put('The public, near',1e4,true)
ringOnly(sc)
assert.ok(fence.castShadow&&!stand.castShadow&&people.castShadow,'the fence and the people throw one, the stand is in the distant map')
// All four kinds of people say so.
for(const f of ['crowd-figures','crowd-scans','posed','crowd-tools'])assert.match(readFileSync(new URL(`../../web/people/${f}.ts`,import.meta.url),'utf8'),/castShadow=[^;]*userData\.ownShade=true/,`${f} chooses its own shade`)
console.log('people near the pair throw a shadow')
