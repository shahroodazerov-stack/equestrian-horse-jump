// Who can still be beaten after a rail, web/interface/reach.ts.
import {strict as ok} from 'node:assert'
import {inReach,type Gone} from '../../web/interface/reach'
const field:Gone[]=[{name:'A',faults:0,time:70},{name:'B',faults:4,time:71},{name:'C',faults:4,time:74},{name:'D',faults:4,time:78},{name:'E',faults:12,time:69},{name:'F',faults:16,time:60}]
const who=(faults:number,pace?:number,list=field)=>{const r=inReach(faults,list,pace);return r&&r.who.name+(r.level?'=':'>')}
ok.equal(who(4,75),'C=','The next one in front of this pace');ok.equal(who(4,79),'D=');ok.equal(who(4,70),'B=','In front of all of them: the best of them follows')
ok.equal(who(4),'D=','Without a pace the slowest');ok.equal(who(8,75),'E>','Nobody has eight: the next one with more');ok.equal(who(20),undefined,'Nobody is behind any more')
ok.equal(who(4,79,field.map(q=>q.name==='B'?{...q,rival:true}:q)),'B=','The rival comes before everybody else')
ok.equal(who(4,75,[]),undefined)
console.log('The next one to beat is found.')
