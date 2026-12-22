import {loadLeaves} from './leaf-atlas'
import {loadRelief} from './relief'
import {loadPlates} from './photo-sky'
import {loadLand} from './land'
import {loadType} from './led-wall'

// Everything the horizon and the woodland need before a venue is built.
let pending:Promise<void>|undefined
export function loadSkies(){
 return pending??=Promise.all([loadLeaves(),loadRelief(),loadPlates(),loadLand(),loadType()]).then(()=>{})
}
