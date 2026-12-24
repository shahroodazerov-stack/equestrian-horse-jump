// What a change of the plan costs, in sentences, the most important first.
import {counted,tr} from '../../../content/text'
import {places,series,showOf} from '../../../content/season-plan'
import * as K from '../../career'
import {money} from '../../show'
import type {Cost} from '../plan'
const city=(id:string,season:number)=>places[showOf(season,id)!.place].city

export function costText(c:K.Career,q:Cost):string[]{
 const out:string[]=[],horse=(id:number)=>c.state!.horses.find(h=>h.id===id)?.name??''
 if(q.broke)out.push(tr`You promised ${city(q.broke,c.season)}.`)
 if(q.shut)out.push(tr`Closed today: ${q.shut.why}.`)
 if(q.tired)out.push(tr`${horse(q.tired.h)} would start at ${Math.round(q.tired.fresh)} per cent in ${city(q.tired.show,c.season)}.`)
 if(q.tour)out.push(tr`${counted(q.tour.have,'result')} for the ${series[q.tour.tour].name} instead of ${q.tour.had}.`)
 if(q.water)out.push(tr`The water in ${city(q.water.show,c.season)} then comes at ${K.metres(q.water.high)} without practice.`)
 const sum=Math.round(q.money/100)*100;if(sum)out.push(sum<0?tr`About ${money(-sum)} less at the end of the year.`:tr`About ${money(sum)} more at the end of the year.`)
 return out.slice(0,3)
}
