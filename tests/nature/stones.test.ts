// Stones have distance steps: a landscape full of them stays below its share of
// the picture, near ones are fine, far ones rough, and none is drawn twice.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {stones,walk} from '../../web/nature/stones'

const said:string[]=[]
for(const c of trails){
 const r=relief(c)!;let line=c.land+''
 for(const low of [false,true]){
  const root=new T.Group();stones(root,r,[],new T.Vector3(.5,.6,.4).normalize(),new T.Vector3(1,1,1),1,{value:0},low)
  const rows=root.children.filter((o):o is T.InstancedMesh=>o instanceof T.InstancedMesh);assert.ok(rows.length<=7,c.land+': rows of stones')
  for(const o of rows)assert.match(o.name,/^Stones \d$/,'web/in-sight.ts knows them by this name')
  let most=0,cast=0,all=0;const at=new T.Matrix4()
  for(let i=6;i<c.route.length;i+=12){
   const [x,v]=c.route[i],[a,b]=c.route[i-6],l=Math.hypot(x-a,v-b)||1,d=[(x-a)/l,-(v-b)/l];walk.step?.(x,-v);let n=0,s=0,k=0;const seen=new Set<string>()
   for(const o of rows){const t=o.geometry.getAttribute('position').count/3
    for(let j=0;j<o.count;j++){o.getMatrixAt(j,at);const e=at.elements,key=e[12].toFixed(3)+' '+e[14].toFixed(3);assert.ok(!seen.has(key),c.land+': a stone is drawn twice');seen.add(key);k++
     const X=e[12]-x+7*d[0],Z=e[14]+v+7*d[1],D=Math.hypot(X,Z);if(D<4||(X*d[0]+Z*d[1])/D>.68)n+=t;if(o.castShadow&&D<100)s+=t}}
   most=Math.max(most,n);cast=Math.max(cast,s);all=Math.max(all,k)
  }
  assert.ok(most+cast<=(low?50000:200000),`${c.land}${low?' on Performance':''}: stones cost ${most} and ${cast} for their shadows`)
  line+=` ${most}+${cast}`
 }
 said.push(line)
}
console.log('stones, triangles in view + in the shadow map, High then Performance: '+said.join('; '))
