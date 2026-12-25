// Every sentence can be recorded: a name or a number stands at the start or at the
// end of a phrase and is alone there, so that a studio reads each of them once.
// And the parts make the sentence again.
import {strict as assert} from 'node:assert'
import {fill} from '../../web/show/commentary'
import {en} from '../../web/show/lines/en'
import {number} from '../../web/show/lines/en/words'
import {bare,close,crumbs,from,isValue,pieces,to} from '../../web/show/voice/pieces'
import {grandPrix} from './gp'

const mark=(s:string)=>s.replace(/\[/g,from).replace(/\]/g,to),made=(s:string)=>pieces(mark(s),number)
assert.deepEqual(made('Not rushing any of it. Good.'),['Not rushing any of it. Good.'])
assert.deepEqual(made('This is [Thalia], [twelve] years old. Good age.'),['This is …','Thalia,','12,','… years old.','Good age.'])
assert.deepEqual(made('[Thalia] says no.'),['Thalia,','… says no.']);assert.deepEqual(made('Time, [68.42].'),['Time,','68.42.'])
assert.deepEqual(crumbs('68.42.'),['68,','.42.']);assert.deepEqual(crumbs('Ana Lane,'),['Ana,','Lane,']);assert.equal(crumbs('12.'),undefined);assert.equal(crumbs('This is …'),undefined)
assert.ok(close('This is …','Thalia,')&&close('12,','… years old.')&&!close('Thalia.','Good age.'))
assert.equal(number('Twelve'),'12');assert.equal(number('Twenty-one'),'21');assert.equal(number('third'),'3rd');assert.equal(number('Thalia'),undefined)

// The table.
const word=new Set(['she','her','he','him','his'])
let slots=0
for(const l of [...en.lines,...en.woods!])for(const t of l.text.split(' | ')){
 const say={...en.rider.they,...en.horse('mare')},text=en.before!(t,say).replace(/\{([^}:]+)\}/g,(m,k:string)=>say[k[0].toLowerCase()+k.slice(1)]??m)
 for(const p of text.split(/(?<=[.,?;:])\s+/)){
  const all=[...p.matchAll(/\{([^}:]+)[^}]*\}/g)].filter(m=>!word.has(m[1])&&!en.inside!.has(m[1][0].toLowerCase()+m[1].slice(1)));if(!all.length)continue
  slots++;assert.ok(all.length===1,`${l.id}: two in one phrase: ${p}`)
  const left=p.slice(0,all[0].index),right=p.slice(all[0].index+all[0][0].length)
  assert.ok(!left||/^[.,?;:]*$/.test(right),`${l.id}: in the middle of a phrase: ${p}`);assert.ok(!/^[^\s.,?;:]/.test(right),`${l.id}: glued to a word: ${p}`)
 }
}
// A class: what is said and what is played are the same words, and the lists stay short.
const on:Record<string,Set<string>>={caller:new Set(),expert:new Set()};let said=0
const heard={...en,spoken:(voice:string,p:readonly string[])=>{for(const q of p)on[voice].add(q);return p.length*.8}}
for(const site of [1,8])for(const r of grandPrix(heard as never,{site,seed:3,count:20}).rounds)for(const s of r.talk.said){
 said++;const words=(t:string)=>t.toLowerCase().replace(/[^a-z0-9.]+/g,' ').replace(/\.(?!\d)/g,' ').split(' ').filter(Boolean).map(w=>number(w)??w).join(' ')
 if(s.pieces){assert.equal(words(s.pieces.join(' ').replace(/…/g,'')).replace(/-/g,' '),words(s.text.replace(/’/g,'’').split(' ').map(w=>{const m=/^([\w-]+)([.,?]*)$/.exec(w),n=m&&number(m[1]);return n?n+m[2]:w}).join(' ')),s.id)}
}
const all=[...on.caller,...on.expert],values=all.filter(p=>isValue(p)&&p.split(' ').length<4)
assert.ok(en.lines.every(l=>fill(l.text,{},{},en)===undefined||!bare(l.text).includes(from)))
console.log('pieces ok,',slots,'phrases with a slot,',said,'sentences of',on.caller.size,'and',on.expert.size,'pieces,',values.length,'short ones')
