import {coursesAt,stops} from '../../content/circuit'
import {goldTime} from '../../content/pace'
import {recordOf} from '../../web/interface/records'
for(const s of (process.argv[2]??'0').split(',').map(Number))for(const [k,c] of coursesAt(s).entries()){
 const r=recordOf(c);console.log(s,k,c.id,'len',c.length?.toFixed?.(0),'limit',c.limit,'gold',goldTime(c,1),'record',r?.time,r?.name)
}
