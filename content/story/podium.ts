// The page of the first three. `call` is what the speaker reads off the sheet:
// class, place, name, country, horse, owner, faults, time. `line` is what one
// person says, or nobody.
import type {Who} from '../../web/career/facts'
import type {Lang} from './text'
import {podium as en} from './en/podium'

export type Sheet={event:string,place:string,name:string,nation?:string,horse:string,owner?:string,faults?:string,time?:string,team:boolean}
export type Stand={call:(s:Sheet)=>string,line:Record<string,[Who,string][]>}
export const standOf=(_:Lang):Stand=>en
