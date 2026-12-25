// The rival: always somebody, at your shows, in your classes, before you where the lot
// decides, and beaten about as often as not. Nobody else's round changes because of
// them. Run: npx tsx tests/career/rival.test.ts
import {strict as ok} from 'node:assert'
import {calendar,places} from '../../content/season-plan'
import {classes,sheets} from '../../web/contest'
import {lineups,stamp} from '../../web/rivals'
import * as K from '../../web/career'
import {ahead,apart,rival} from '../../web/career/rival'
import {pull} from '../../tools/career/pull'
import {checked,fresh} from '../../web/vault'

const found=(seed=5)=>K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed})
const c=found(),y=c.state!,first=rival(c)!
ok.equal(first.name,'Luana Prates','Before anybody has seen you ride it is the one from the yard next door');ok.equal(first.last,undefined);ok.deepEqual([first.you,first.they],[0,0])
// --- One more on the list, and the others ride as they would have -------------------------
for(const s of calendar(1).filter(s=>s.week<30&&!places[s.place].land)){
 y.week=s.week;const line=K.lineOf(c,s),plain=lineups(y.world,y.seed,1,s.week,K.ranks(c))[s.id];if(line.foe!==y.foe!.id)continue
 ok.deepEqual(line.riders.filter(q=>q!==line.foe),plain.riders.filter(q=>q!==line.foe))
 const all=lineups(y.world,y.seed,1,s.week,K.ranks(c)),on=apart(all,{show:s.id,line});ok.ok(Object.entries(on).every(([id,l])=>id===s.id||!l.riders.includes(line.foe!)),'Nobody is at two shows in one week')
 for(const [i,k] of classes(s).entries()){
  if(k.final||plain.teams)continue
  const a=sheets(y.world,s,1,k,i,line,y.seed).rows,b=sheets(y.world,s,1,k,i,plain,y.seed).rows,rest=(r:typeof a)=>r.filter(q=>q.id!==line.foe).sort((p,q)=>p.id-q.id)
  ok.ok(a.some(q=>q.id===line.foe),'They start in every class');ok.deepEqual(rest(a),rest(b),s.id+' '+k.name)
 }
}
const rows=[1,2,3,4,5,6].map(id=>({id,h:'',r:[]}))
ok.deepEqual(ahead(rows,2,5,.5).rows.map(q=>q.id),[1,5,2,3,4,6]);ok.equal(ahead(rows,2,5,.5).at,3,'You start after the same two as before, and after them');ok.equal(ahead(rows,4,2,.5).at,4);ok.equal(ahead(rows,0,2,.5).at,0,'Nobody goes before the first')
// --- Over some years -------------------------------------------------------------------------
const share=(level:'weak'|'fair'|'strong')=>{const all=[4,9,2,7].map(n=>pull(level,n,2)),sum=(k:'met'|'won'|'shows'|'there'|'before'|'classes')=>all.reduce((n,q)=>n+q[k],0);return {won:sum('won')/sum('met'),there:sum('there')/sum('shows'),before:sum('before')/sum('classes'),n:all.flatMap(q=>q.rivals)}}
// Over fourteen careers the weakest wins two of five, 0.39 of a thousand meetings, and four
// careers are three hundred of them, which can lie 0.05 beside that.
for(const [level,low,high] of [['weak',.33,.65],['fair',.4,.65],['strong',.45,.7]] as const){
 const q=share(level);ok.ok(q.won>low&&q.won<high,level+' beats the rival in '+q.won.toFixed(2));ok.ok(q.there>.7,level+' has them there: '+q.there.toFixed(2));ok.ok(q.before>.7,level+': before you '+q.before.toFixed(2));ok.ok(!q.n.includes('nobody'))
}
// --- The save ---------------------------------------------------------------------------------
const disk={...fresh(),career:c};y.week=5;ok.deepEqual(checked(JSON.parse(JSON.stringify(disk))).career.state!.foe,y.foe)
const old=JSON.parse(JSON.stringify(disk));delete old.career.state.foe;delete old.career.state.near;const back=checked(old).career;ok.equal(rival(back),undefined);K.wanted(back);ok.ok(rival(back),'A career from before there was one finds one when it is opened')
old.career.state.foe={id:'x'};ok.equal(checked(old).career.state!.foe,undefined,'What cannot be read is left out')
void stamp
console.log('The rival holds.')
