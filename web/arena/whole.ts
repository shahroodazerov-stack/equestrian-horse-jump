// Stands that bring their own lower rows, so that venue code leaves theirs
// out. Only venue code imports this file: until it does, these stands
// stand behind the standard rows and build none of their own.
import {takes} from './aachen'
import {owns} from './rows'
takes.rows=true
export const whole=(stop:Parameters<typeof owns>[0],side:number)=>{const k=stop.sides?.[side].stand;return k==='gradoni'||k==='soers'||side===0&&stop.scene==='cable'||owns(stop,side)}
