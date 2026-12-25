// A ride across country has a place, names and somebody just ahead.
// Run: npx tsx tests/interface/across.test.ts
import {strict as ok} from 'node:assert'
import {trails} from '../../content/country'
import {acrossRule,acrossWords,boardAcross,isAcross,order,starters,type Home} from '../../web/interface/across'
import {boardOf} from '../../web/interface/finish-words'
const watch=(s:number)=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const all=trails.filter(isAcross);ok.equal(all.length,trails.length)
for(const c of all)for(const level of [20,50,100]){
 const them=starters(c,1,level),clear=them.filter(q=>!q.out&&!q.faults).length
 ok.deepEqual(them,starters(c,1,level),'The same riders each time one comes back');ok.ok(clear>=3&&clear<=14,`${c.id} ${level}: ${clear} clear`)
 // Whoever comes home clear and nearly on time is among the first three, and can still be beaten.
 const me=(faults:number,d:number,more:Partial<Home>={}):Home[]=>[...them,{name:'You',team:'GRE',horse:'Thalia',faults,time:c.limit+d,you:true,...more}],place=(rows:Home[])=>1+order(c,rows).findIndex(q=>q.you)
 ok.ok(place(me(0,0))<=2,c.id);ok.ok(place(me(0,-5))>place(me(0,-.5))||place(me(0,-5))===1||place(me(0,-.5))<=3)
 ok.ok(place(me(20,-4))>clear&&place(me(20,-4))<=them.length+1);ok.ok(place(me(1.2,2.5))>clear,'A second over the time is behind everybody who was in it')
 const table=boardAcross(c,me(0,-5.06),watch),{shown,mine}=boardOf(table);ok.ok(shown[mine].you&&shown[0].place===1&&shown.length===5)
 for(const r of table)ok.ok(r.gap===undefined||r.gap===''||/^\+\d+\.\d$/.test(r.gap),r.gap)
 const lost=boardAcross(c,me(0,-90,{out:true}),watch).find(r=>r.you)!;ok.ok(!lost.place&&lost.faults===undefined&&lost.clock===undefined)
 for(const [f,d,stop] of [[0,-5.06,''],[0,-.01,''],[0,-60,''],[1.2,2.6,''],[20,-4,'7'],[60,20,'4A']] as const){
  const t=acrossWords(c,me(f,d),stop);ok.ok(t.length>20&&t.length<120&&!/NaN|undefined|\{|-\d/.test(t),t)
 }
}
const c=all[0],one=(name:string,d:number,faults=0,you=false):Home=>({name,team:'GER',horse:'',faults,time:c.limit+d,you})
ok.equal(acrossWords(c,[one('Clara Heller',-1),one('You',-3.5,0,true)]),'3.50 s inside the time allowed. Clara Heller came home 2.50 s nearer to it.')
ok.equal(acrossWords(c,[one('Clara Heller',-4),one('You',-3.5,0,true)]),'3.50 s inside the time allowed. That is 0.50 s nearer than Clara Heller.')
ok.equal(acrossWords(c,[one('Clara Heller',-4),one('You',2.5,1.2,true)]),'2.50 s over the time allowed. That costs 1.2 faults. On time you are 1st.')
ok.equal(acrossWords(c,[one('Clara Heller',-4),one('Noah Delcourt',5,2),one('You',-3,20,true)],'7'),'Without the stop at fence 7 you are 2nd.')
ok.ok(acrossRule().length<110)
console.log('Across country there is always somebody ahead')
