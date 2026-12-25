// What is at stake this season: the one thing that runs through it, and what
// those who pay for it want. Two wishes can stand against each other. Then they
// stand next to each other here, so nobody finds out in autumn.
import type {Career} from '../../career'
import type {Memory} from '../facts'
import {wishes} from '../wishes'
import {owed} from '../owners'

export type Thread={title:string,stands:string,line:string}
export type Wish={id:string,who:string,wants:string,stands:string,reward:string,clash:string|null}
export type Stakes={thread:Thread|null,wishes:readonly Wish[]}
// The story and the season hand in what they have. A wish that nobody can fulfil
// any more is not worth a line. The thread of the season stays off the page until
// its words are plain: `thread(m,c.season,tongue())` of ../spine.ts goes here.
export const atStake=(c:Career,_m:Memory):Stakes=>({thread:null,wishes:[...owed(c),...wishes(c).filter(q=>q.state!=='void').map(q=>({...q,who:q.name}))]})
