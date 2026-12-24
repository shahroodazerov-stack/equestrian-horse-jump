// The countries as they are read out. German wants an article for some of them.
import {nations} from '../people'
import type {Lang} from './text'

const german:Record<string,string>={GER:'Deutschland',FRA:'Frankreich',NED:'die Niederlande',BEL:'Belgien',GBR:'Großbritannien',USA:'die Vereinigten Staaten',IRL:'Irland',ITA:'Italien',SUI:'die Schweiz',SWE:'Schweden',ESP:'Spanien',BRA:'Brasilien',CAN:'Kanada',DEN:'Dänemark',AUT:'Österreich',NOR:'Norwegen',POR:'Portugal',GRE:'Griechenland',JPN:'Japan',AUS:'Australien',NZL:'Neuseeland',MEX:'Mexiko',POL:'Polen',FIN:'Finnland',QAT:'Katar',UAE:'die Emirate'}
const of:Record<string,string>={NED:'der Niederlande',USA:'der Vereinigten Staaten',SUI:'der Schweiz',UAE:'der Emirate'}
// {nation} after "for" and "für", {ofnation} as in "the team of".
export function nationOf(code:string|undefined,l:Lang):Record<string,string>{
 const en=code?nations[code]?.country:undefined;if(!code||!en)return {}
 const name=l==='de'?german[code]:en;if(!name)return {}
 return {nation:name,ofnation:l==='de'?of[code]??'von '+name:en}
}
export const nationCodes=Object.keys(nations)
