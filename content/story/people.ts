// Who is speaking: the name on the page, what somebody is to you, and which
// pictures of the face there are.
import type {Who} from '../../web/career/facts'
import type {Lang} from './text'

export type Look='rest'|'warm'|'cold'|'worry'|'hurt'|'joy'
export const people:Record<Who,{name:string,is:Record<Lang,string>}>={
 hanneke:{name:'Hanneke Boswinkel',is:{en:'your trainer',de:'deine Trainerin'}},
 tomek:{name:'Tomek Wilga',is:{en:'your groom',de:'dein Pfleger'}},
 philippa:{name:'Philippa Adeyemi',is:{en:'owns horses, rides none of them',de:'besitzt Pferde und reitet keins davon'}},
 halvard:{name:'Halvard Nesset',is:{en:'rides for Norway',de:'reitet für Norwegen'}},
 luana:{name:'Luana Prates',is:{en:'rides for Brazil',de:'reitet für Brasilien'}},
 valentin:{name:'Valentin Thorau',is:{en:'rides for Germany and buys horses',de:'reitet für Deutschland und kauft Pferde'}}
}
// public/people/<who>-<look>.webp. A picture that is not in this list is not
// asked for, and the words stand alone.
export const faces:Partial<Record<Who,readonly Look[]>>={}
