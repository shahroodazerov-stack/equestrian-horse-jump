// From the assists and the controls straight into the saddle: the training ring, which is
// built already when the game starts, with what is set at this moment. In the pause of that
// ride both pages can be opened again. Not from a pause and not from the page before a
// ride, for there the ride is one press away as it is.
import {on} from '../app/actions'
import {input} from '../app/input'
import {pick} from '../app/pages/brief'
import {begin} from '../app/ride/ride'
import {app} from '../app/state'
import {button} from '../glyph'
import {schooling} from '../../content/courses'
import {tr} from '../../content/text'
export const canTry=(from:string)=>from==='settings'&&app.settingFrom==='home'
export const tryPrompt=(from:string)=>canTry(from)?`<button class="try" data-act="try-it" tabindex="-1"><i>${input.device==='pad'?button(input.pad,3):'<kbd>T</kbd>'}</i>${tr`Try it`}</button>`:''
on('try-it',()=>{if(!['aids','controls'].includes(app.screen)||app.settingFrom!=='home')return;pick(schooling,'home',true);begin()})
