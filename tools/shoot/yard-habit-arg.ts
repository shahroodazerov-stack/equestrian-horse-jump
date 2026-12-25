// habit=pace:.8 or habit=pace:.8,turn:-.5 of the picture tools, as the four numbers.
import {plain,type Habits} from '../../web/yard/habits'
export const habitArg=(s?:string):Partial<Habits>|undefined=>s?Object.fromEntries(s.split(',').map(q=>{const [k,v]=q.split(':');if(!(k in plain)||!Number.isFinite(+v))throw Error('No habit '+q);return [k,+v]})):undefined
