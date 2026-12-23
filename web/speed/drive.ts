// Presses of the speed test. The page's own buttons and keys do the work.
import {action} from '../app/flow'
import {app} from '../app/state'
export function perform(what:'up'|'continue'){
 if(what==='continue'){action('continue');return}
 const code=app.cfg.bindings.up
 for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}))
}
