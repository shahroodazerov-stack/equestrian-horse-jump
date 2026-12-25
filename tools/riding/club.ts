import {presets} from '../../content/ride-events'
import {skills} from './players'
import {entitled,round,rounds} from './round'
const n=+(process.env.N??40),tall=+(process.env.TALL??120),fast=+(process.env.FAST??.8)
const S:any={good:skills.good,keyboard:skills.keyboard,near:skills.near,late:{...skills.keyboard,body:{beat:.12,fold:.12,keys:true}},best:{...skills.good,react:.2,knows:.07,half:.07,see:.03,clock:.03,wander:.09,feel:.03,forget:.01,think:.25,name:'keyboard',body:{beat:.015,fold:.025,keys:true}}}
for(const w of process.env.W!.split(',')){const [who,turn]=w.split('/');let c=0,f=0,home=0;const t:number[]=[]
 for(const e of rounds(tall,n)){const r=round(e.course,S[who!],{seed:e.seed,traits:entitled(tall),fast,help:{...presets.club,turn:turn!=='own'}});c+=+(r.status===1&&!r.faults);f+=r.rails;if(r.status===1){home++;t.push(r.time/r.limit*70)}}
 t.sort((a,b)=>a-b);console.log((process.env.RIDE22??'').slice(-7,-5),process.env.TUNE??'',w,'fast',fast,'clear',(c/n*100).toFixed(0),'rails',(f/n).toFixed(2),'home',home,'time of 70 mean',(t.reduce((a,b)=>a+b,0)/t.length).toFixed(2),'median',t[t.length>>1]!.toFixed(2))}
