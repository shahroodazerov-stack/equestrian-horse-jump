// Who is speaking: the name on the page, what somebody is to you, and which
// pictures of the face there are.
import type {Who} from '../../web/career/facts'
import type {Lang} from './text'

export type Look='rest'|'warm'|'cold'|'worry'|'hurt'|'joy'
export const people:Record<Who,{name:string,is:Record<Lang,string>}>={
 hanneke:{name:'Hanneke Boswinkel',is:{en:'your trainer',de:'deine Trainerin'}},
 tomek:{name:'Tomek Wilga',is:{en:'your groom',de:'dein Pfleger'}},
 philippa:{name:'Philippa Adeyemi',is:{en:'owner',de:'Besitzerin'}},
 halvard:{name:'Halvard Nesset',is:{en:'rider, Norway',de:'Reiter, Norwegen'}},
 luana:{name:'Luana Prates',is:{en:'rider, Brazil',de:'Reiterin, Brasilien'}},
 valentin:{name:'Valentin Thorau',is:{en:'rider, Germany',de:'Reiter, Deutschland'}}
}
// public/people/<who>-<look>.webp. A picture that is not in this list is not
// asked for, and the words stand alone.
export const faces:Partial<Record<Who,readonly Look[]>>={hanneke:['rest','warm','cold','worry','hurt','joy'],tomek:['rest','warm','cold','worry','hurt','joy'],philippa:['rest','warm','cold','worry','hurt','joy'],
 halvard:['rest','warm','cold','worry','hurt','joy'],luana:['rest','warm','cold','worry','hurt','joy'],valentin:['rest','warm','cold','worry','hurt','joy']}
