// When the horse is seen coming home at night, and which one it is. No picture in here.
// It is asked for by the button that leaves the show, before the week is over. What that
// button does is then done afterwards, once, and exactly as it is done without a picture.
import {showOf} from '../../../content/season-plan'
import {classes} from '../../contest'
import type {Career,Horse} from '../../career'
import {greatOf} from '../../career/day'
import {moment,type Moment} from '../life'
import {rosettesOf,type Rosette} from '../won'

// It is twenty to two when the lorry stands in the yard, wherever it comes from.
export const clock='01:40'
// `guest`: a horse of the single rides, before there is a career. The page finds its box itself.
export type Night={horse:Pick<Horse,'id'|'name'>,at:Moment,won?:Rosette,key:string,guest?:number}
// The horse that went in the biggest class of the weekend, the last one if there were two:
// after a Grand Prix, a final, or one of the great days. Nobody rides home from a small one,
// except from the very first show of a career: there it is the horse that was ridden last,
// whatever came of it.
export function firstHome(c:Pick<Career,'state'>|undefined):boolean{
 const y=c?.state,v=y?.visit,week=v&&showOf(v.season,v.show)?.week
 return !!y&&!!v&&!v.live&&y.log.length>0&&y.log.every(q=>q.s===v.season&&q.w===week)
}
export function nightOf(c:Pick<Career,'state'>|undefined):Night|undefined{
 const y=c?.state,v=y?.visit,s=v&&showOf(v.season,v.show);if(!y||!v||!s||v.live)return
 const early=firstHome(c),big=classes(s).map((k,i)=>({k,d:v.done[i]})).filter(({k,d})=>d&&d.rows.some(r=>!r.id)&&(early||k.kind==='grandprix'||k.kind==='final'||!!greatOf({cls:k.kind,place:s.place,level:s.level}))).at(-1)
 const horse=big&&y.horses.find(h=>h.id===big.d!.horse&&v.horses.includes(h.id));if(!horse)return
 const at=moment(v.season,s.week)
 return {horse,at,won:rosettesOf(c as Career,horse).find(r=>r.at===at),key:[v.season,v.show,horse.id].join()}
}
// The page puts itself in here. It says whether it shows the picture, and calls `on` when that is over.
// Without a night of his own the career is asked for one.
export const gate:{open?:(on:()=>void,night?:Night)=>boolean}={}
