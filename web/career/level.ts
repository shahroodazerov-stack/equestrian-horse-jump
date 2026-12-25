// The strength of the other riders in a career: what it is, how it is set, and
// what the last ten results say about it. The career proposes, the player
// decides, and nothing changes by itself.
import {language} from '../../content/text'
import {levelOf,tip,whole,type Lang,type Tip} from '../../content/strength'
import {stamp} from '../rivals'
import type {Career} from '../career'

export {levelOf}
export function setLevel(c:Career,n:number):number{const y=c.state!;y.level=whole(n);delete y.mute;return y.level}
// Classes in which the strength of the others decides the place. Team classes,
// six bars and the country go by other rules.
const counts=['speed','clock','phases','jumpoff','grandprix','final','derby']
// Results since the number was last changed, oldest first. Older saves have no
// number beside their results and start counting again.
export const since=(c:Career)=>{
 const y=c.state!,now=levelOf(y),out:{n:number,of:number}[]=[]
 for(let i=y.log.length-1;i>=0&&out.length<10;i--){const q=y.log[i];if(!counts.includes(q.k))continue;if(q.d!==now)break;out.unshift({n:q.n,of:q.of})}
 return out
}
export type Advice={from:number,to:number,why:string}&Omit<Tip,'to'>
// `{from,to,why}` or nothing. Ask it when a show is over, not between two classes.
export function advice(c:Career,l:Lang=language==='de'?'de':'en'):Advice|undefined{
 const y=c.state!,from=levelOf(y);if(y.mute!==undefined&&y.mute>stamp(c.season,y.week))return
 const t=tip(since(c),from);return t?{from,...t,why:reason(t,l)}:undefined
}
// "Leave it as it is": nothing more is said about it for ten weeks.
export const later=(c:Career)=>{c.state!.mute=stamp(c.season,c.state!.week)+10}
const en=['none','one','two','three','four','five','six','seven','eight','nine','ten'],de=['keine','eine','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn'],nth=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
export function reason(t:Tip,l:Lang):string{
 if(!t.easy&&!t.best)return l==='de'?`Von den letzten ${de[t.classes]} Prüfungen hast du keine beendet.`:`You finished none of the last ${en[t.classes]} classes.`
 if(l==='de')return t.easy?`Von den letzten ${de[t.classes]} Prüfungen hast du ${de[t.wins]} gewonnen.`:`In den letzten ${de[t.classes]} Prüfungen war Platz ${t.best} dein bester.`
 return t.easy?`You won ${en[t.wins]} of the last ${en[t.classes]} classes.`:`Your best place in the last ${en[t.classes]} classes was ${nth(t.best)}.`
}
