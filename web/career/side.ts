// The national team at the show that is being ridden: who the other three are,
// what they have done so far, and how many of them go before you.
import * as K from '../career'
import {classes} from '../contest'
import type {Side} from './story'

export function side(c:K.Career):Side|undefined{
 const y=c.state,v=y?.visit,show=K.visiting(c);if(!y||!v?.called||!show)return
 const list=classes(show),i=v.live?.i??v.done.map((d,i)=>!!d&&['nations','championship'].includes(list[i].kind)).lastIndexOf(true),k=list[i],mine=(id:number)=>!!id&&K.teamOf(y,id)===y.team
 if(!k||!['nations','championship'].includes(k.kind)){const mates=v.line.riders.filter(mine).slice(0,3);return {mates:mates.map(id=>({n:K.nameOf(y,id),f:[],out:[]})),before:-1}}
 const live=v.live,stage=live?live.me.length:Infinity,rows=live?K.order(y,k,live,stage):v.done[i]!.rows,at=rows.findIndex(q=>!q.id),all=live?K.rowsOf(y,live).filter(q=>mine(q.id)):rows.filter(q=>mine(q.id))
 const rode=(id:number)=>live?rows.findIndex(q=>q.id===id):-1,seen=(id:number)=>live?stage+(rode(id)>=0&&rode(id)<at?1:0):Infinity
 const mates=[...all].sort((a,b)=>rode(a.id)-rode(b.id)).map(q=>{const r=q.r.slice(0,seen(q.id));return {n:K.nameOf(y,q.id),f:r.map(s=>s[0]),out:r.map(s=>!!s[2])}})
 return {mates,before:live?all.filter(q=>rode(q.id)>=0&&rode(q.id)<at).length:-1}
}
