// Everything the set dresser puts into one ring, gathered so that vessels and
// number markers become one mesh and all their plants another.
import * as T from 'three'
import {Craft} from './fences-craft'
import type {Leaves} from './planters-leaves'
// Where the wings of a fence lie in the shared mesh: their middle and hand, and which
// vertices are theirs. Whoever lets a wing rock moves these and no others.
export type WingSpan={x:number,z:number,side:number,from:number,count:number}
export type Lot={site:number,low:boolean,craft:Craft,leaves:Leaves,wings:WingSpan[]}
const lots=new WeakMap<T.Object3D,Lot>()
const top=(o:T.Object3D)=>{while(o.parent)o=o.parent;return o}
export const openLot=(root:T.Object3D,lot:Lot)=>{lots.set(top(root),lot);return lot}
export const ringLot=(o:T.Object3D)=>lots.get(top(o))
export const closeLot=(root:T.Object3D)=>{const t=top(root),l=lots.get(t);lots.delete(t);return l}
