// The rail of one place set into the kept ring of the bench, without the rail that stands there:
// {"name":"r2","site":1,"module":"/tools/arena/rails.ts","fn":"rail","args":[2],"hide":["Ring rail"],"views":{…}}
import type * as T from 'three'
import {ringRail} from '../../web/arena/ringside'
import {enclosure} from '../../web/perimeter'
import {hedgerow} from '../../web/village'
export function rail(root:T.Group,{low}:{low:boolean},site:number){
 const green=ringRail(root,site,-30,[0,1,2,3].flatMap(side=>enclosure(side,-30).map(({start,finish})=>({side,start,finish}))),low)
 hedgerow(root,green,low)
}
