// For bench.mjs: things of the ring alone on the ground, in a row, to judge
// them from near. Each is a line in the words of web/arena/ring-props.ts:
//   node tools/arena/bench.mjs shot OUT '{"name":"olive","site":0,"module":"/tools/arena/pieces.ts","fn":"row","args":[["P.crown(\"olive\",2.1,1.15)"],3,[-20,30]],"views":{...}}'
import * as T from 'three'
import {dyes} from '../../web/flora'
import {Craft,craftMaterial} from '../../web/arena/fences-craft'
import {identity} from '../../web/arena/identity'
import {Leaves} from '../../web/arena/planters-leaves'
import * as P from '../../web/arena/ring-props'
import {painted,M} from '../../web/arena/fences-craft'
export async function row(root:T.Group,{site,low,stop}:{site:number,low:boolean,stop:{sand?:boolean}},lines:string[],gap=3,at:[number,number]=[-20,30],fine=low?.4:.5){
 const id=identity(site),k=new Craft(low,1,fine),l=new Leaves(low,1,fine)
 for(const [i,line] of lines.entries()){
  const a=new Craft(low,i*7+site,fine),b=new Leaves(low,i*7+site,fine),p=new Function('P','painted','M','return '+line)(P,painted,M) as P.Prop
  p({k:a,l:b,size:'corner',site,paint:id.paint,d:id.dyes.map(d=>[...dyes(d)]),r:b.r})
  console.warn(line,'wood',Math.round(a.tris),'leaves',Math.round(b.tris))
  const m=new T.Matrix4().setPosition(at[0]+(i-(lines.length-1)/2)*gap,0,at[1]);k.take(a,m);l.take(b,m)
 }
 const g=new T.Group();g.name='Flower border';root.add(g);if(k.tris)g.add(k.build(craftMaterial(site,low,!!stop.sand),false));if(l.tris)g.add(l.build());await new Promise(r=>setTimeout(r,2500))
}
