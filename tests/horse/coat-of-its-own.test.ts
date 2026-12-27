// A horse of the career wears in the ring what it wears at home, and nobody else's horse
// is asked for. The rein goes round a thicker neck and stays where it was on the others.
import assert from 'node:assert/strict'
import {Mesh} from 'three'
import {schooling} from '../../content/courses'
import {horseOf} from '../../content/wardrobe'
import {besideNeck,builds,coatFor,onCoat,shaped} from '../../web/horse/build'
import {mare} from '../rig-canvas'

const entry={mount:2,rider:0,name:'A',team:'gb',horse:'Bilberry'},own={...horseOf(undefined,2),coat:'dapple',face:'blaze'}
onCoat(({entry:e})=>(e as typeof entry).horse==='Bilberry'?own:undefined)
assert.equal(coatFor({entry}),own);assert.equal(coatFor({entry:{...entry,horse:'Rook'}}),undefined);assert.equal(coatFor(schooling),undefined);assert.equal(coatFor(undefined),undefined)
const model=await mare(true)
const room=builds.map(b=>{let skin:Mesh|undefined;model.traverse(o=>{if(o instanceof Mesh&&o.name==='Thalia')skin=o});return besideNeck(shaped(skin!.geometry,b))*1000})
// The head of the standard horse is bent to the mean of living ones since (head-mean.ts), and his cheek stands 1.7 mm further out
// beside the rein. Since slice 22 the neck has no waist behind the jaw any more: 7 mm more to each side in its upper half. Since slice 24
// it opens at its foot into the shoulders, and 3 mm of that reach the rein.
assert(room[0]<12,'the standard neck moves the rein by '+room[0]);assert(room[4]>30&&room[4]<70,'the stoutest neck: '+room[4]);assert(room.every(v=>v>=0&&v<70))
console.log('Own coats reach the ring. Room for the rein: '+room.map(v=>v.toFixed(0)).join(', ')+' mm')
