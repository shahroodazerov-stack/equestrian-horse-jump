// A save from the morning after the first evening, for the pages: fourth in Paris, and nothing else.
import {others} from '../../web/interface/first-class'
import {eveningOf} from '../../web/interface/morning'
import {fresh} from '../../web/vault'
const night=eveningOf([...others(50),{name:'Elena Vardis',team:'GRE',horse:'Thalia',faults:4,time:52.4,you:true}],0,'Thalia',1)
console.log(JSON.stringify({...fresh(),night}))
