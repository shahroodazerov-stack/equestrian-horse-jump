// The first evening is remembered with the one who was next, and the morning says it in two
// sentences. A save without an evening, or with a broken one, is read as before.
import assert from 'node:assert/strict'
import {checkedEvening} from '../../web/evening'
import {others} from '../../web/interface/first-class'
import {eveningOf,morningWords,timeThere} from '../../web/interface/morning'
import {checked,fresh} from '../../web/vault'
import type {Line} from '../../web/show'
const field=()=>others(50),me=(o:Partial<Line>):Line=>({name:'Elena Vardis',team:'GRE',horse:'Thalia',faults:0,time:60,you:true,...o})
const flags=['GRE','SUI','BRA','FRA','IRL','GER','GBR','USA','SWE','ESP','ITA','DEN','NOR','NED','BEL','AUT','CAN','JPN','LBN','EGY','FIN','POR','AUS','IND','MEX','ARG','QAT','UAE','KSA','NZL','POL','CZE','HUN','TUR','MAR','TUN','CHN','KOR','THA','PHI','ISR','URU','CHI','COL','VEN','EST','LAT','LTU','UKR','BUL','ROU','SRB','CRO','SLO','SVK','LUX','LIE','MON','ISL','RSA']
let named=0
for(const [faults,off] of [[0,undefined],[0,{faults:0,time:20}],[0,{faults:4,time:45}],[0,{faults:99,time:98}],[4,undefined],[8,undefined],[20,undefined],[31,undefined]] as [number,Line['off']][]){
 const e=eveningOf([...field(),me({faults,off})],0,'Thalia',5)!,w=morningWords(e)
 assert.ok(e.rival&&e.rival.name!=='Elena Vardis');assert.ok(w.length>=1&&w.every(s=>s.length<=96),w.join(' '))
 // Who is named was ahead, or behind the winner, and nobody is told a gap of nothing.
 assert.ok(!/NaN|undefined| 0 (?:rail|fault)|^0|\b99 fault/.test(w.join(' ')),w.join(' '))
 if(e.place===1)assert.match(w[0],/^You won in Paris/);else assert.match(w[0],/less\.$|quicker\.$|finished the jump-off\.$/)
 if(timeThere(e.rival!.name))named++
 console.log(e.place+' of '+e.of+': '+w.join(' '))
 assert.deepEqual(checkedEvening(JSON.parse(JSON.stringify(e)),flags.concat(e.rival!.team)),e)
}
assert.ok(named>=5,'Most of them ride in Rome as well: '+named)
// Whoever did not come home hears of the last one who did.
const lost=eveningOf([...field(),me({out:true,faults:0,time:0})],0,'Thalia',5)!;assert.equal(lost.place,0);assert.match(morningWords(lost)[0],/^Paris is still open/);console.log(morningWords(lost).join(' '))
// The save.
assert.equal(checked(fresh()).night,undefined);assert.ok(!('night' in checked(fresh())))
const kept=checked({...fresh(),night:lost});assert.deepEqual(kept.night,lost)
const there={...lost,site:5,c:'night105'};assert.deepEqual(checked({...fresh(),night:there}).night,there);assert.deepEqual(checked({...fresh(),night:{...there,site:-1,c:'<b>'}}).night,lost)
for(const bad of [1,'x',{},{...lost,look:9},{...lost,horse:'<b>'},{...lost,time:NaN}])assert.equal(checked({...fresh(),night:bad as never}).night,undefined)
assert.equal(checked({...fresh(),night:{...lost,rival:{...lost.rival!,team:'XXX'}}}).night?.rival,undefined)
