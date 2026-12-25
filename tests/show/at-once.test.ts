// A rider may set off while the commentator still speaks. What the round is for is said all the
// same, before the first fence or in the first quiet stretch, and a sentence that was taken back
// does not count as said.
import {strict as assert} from 'node:assert'
import {create,pairs,stagesOf} from '../../web/competition'
import {comment,Commentary,seconds,type Tongue} from '../../web/show/commentary'
import {fromProgram} from '../../web/show/from-program'
import {en} from '../../web/show/lines/en'
import {ridden} from '../../tools/show/program'

const tongue={...en,spoken:(_:unknown,p:readonly string[])=>seconds(p.join(' '),en.pace)} as Tongue
let rounds=0,clear=0,told=0,later=0
for(const [id,stage] of [['jump',0],['jump',2],['jump',3],['short',0],['short',1]] as const)for(let die=0;die<3;die++){
 const s=create(id,0,20482+die);s.stage=stage
 const c=stagesOf(s)[stage],you=pairs[0],sit=fromProgram(c,0,{name:you.name,team:you.team,horse:you.horse},[],s)!
 const {reader}=ridden(c,0,'good',die),start=reader.moments.find(m=>m.kind==='start')!.tick,first=reader.moments.find(m=>m.kind==='rail'||m.kind==='stop')?.tick??Infinity
 // The words begin a second before the start line, as they do when there is no walk in.
 const talk=new Commentary(tongue,c,sit,die*100+stage);talk.enter(9,start-120)
 const planned=talk.said.filter(q=>q.at>=start).length
 for(const m of reader.moments)talk.hear([m],m.tick)
 const task=talk.said.filter(q=>q.group==='task');rounds++
 assert.ok(planned,`${id} ${stage}: nothing was planned behind the start line`)
 if(task.length&&task[0].at<first){told++;if(task[0].at>start)later++}
 // A pole in the first line is spoken of first, and then the round is about that.
 if(first-start>20*120){clear++;assert.ok(task[0]?.at<first,`${id} ${stage} ${die}: nobody says what it is about`)}
 assert.equal(new Set(talk.said.map(q=>q.id)).size,talk.said.length,'a line twice')
 // With a walk in it is said where it belongs, and once.
 const calm=comment(tongue,c,sit,die*100+stage,reader.moments,undefined,9).said.filter(q=>q.group==='task')
 assert.ok(calm.length&&calm[0].at<0,`${id} ${stage}: silent about the class at the walk in`)
}
console.log(`at once ok, ${told} of ${rounds} rounds hear what it is about, all ${clear} that begin without a pole`);assert.ok(clear>=8&&later>5)
