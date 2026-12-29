import {solve} from '../courses/lay'
for(const n of [1,300]){const t=Date.now();const q=solve('masters313',1,n);console.log(n,Date.now()-t,q?.cost,q&&JSON.stringify(q.why),q?.c.len)}
