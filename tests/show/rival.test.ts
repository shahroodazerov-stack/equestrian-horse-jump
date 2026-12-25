// What is said over the round of the one who rides after you: it is true, it never comes over
// the last jump, and nobody speaks while another one does. SAY=1 prints it.
import {strict as assert} from 'node:assert'
import {wordsOver,type Rival} from '../../web/show/rival'
import {en} from '../../web/show/lines/en'
const seen=new Set<string>();let n=0,silent=0
for(const front of [true,false])for(const [f,extra] of [[0,-.05],[0,-1.4],[0,.2],[0,1.9],[4,-1],[4,.6],[8,2]] as const)for(const mine of [0,4])for(let seed=0;seed<30;seed++){
 const jumps=[900,1300,1750,2300,2800,3300].map((tick,i)=>({tick,...(f&&i===2||f>4&&i===4?{down:true}:{})}))
 const r:Rival={name:'Marlene Holm',horse:'Koenji',sex:'mare',from:1200,to:3600,jumps:jumps.filter(j=>j.tick>1200),before:0,ends:{faults:f,time:42+extra},against:{faults:mine,time:42,name:'Sample'},front}
 const said=wordsOver(en,r,seed);n++
 const won=f<mine||f===mine&&extra<0,last=jumps.at(-1)!.tick,text=said.map(q=>q.text).join(' ')
 if(process.env.SAY&&!seed)console.log(front?'in front':'behind',f,extra,'against',mine,'\n  ',said.map(q=>`${(q.at/120).toFixed(1)} ${q.voice[0]} ${q.text}`).join('\n   '))
 for(const [i,q] of said.entries()){seen.add(q.id.replace(/\/\d$/,''));if(i)assert.ok(q.at>=said[i-1].until,`${text}: two at once`)
  assert.ok(q.until<last-.25*120||q.at>last,`${q.text} is said over the last fence`);assert.ok(!/\{|undefined/.test(q.text),q.text)}
 const ends=said.filter(q=>q.on==='after');assert.ok(ends.length&&ends[0].at>=r.to,`${text}: no result`)
 if(!said.some(q=>q.at<last))silent++
 // The result is that of the sheet.
 const fates=ends.map(q=>en.lines.find(l=>l.id===q.id)!.when.fate).flat();assert.ok(fates.includes(won?front?'takes':'passes':front?'holds':'behind'),`${f} ${extra} ${mine} ${front}: ${text}`)
 // A rail that takes the chance is not called one that leaves it open.
 if(said.some(q=>en.lines.find(l=>l.id===q.id)?.when.chance==='gone'))assert.ok(f>mine)
}
// A rail decides it, and he is left there: nobody names a time that he has not ridden yet, and the
// winner is whoever has led.
for(const wins of [undefined,'Louise Rochemont'])for(let seed=0;seed<40;seed++){
 const said=wordsOver(en,{name:'Theo Kaenzig',horse:'Linen Anchor',from:1200,to:2100,jumps:[{tick:1400},{tick:1790,down:true}],before:0,ends:{faults:4,time:39.71},against:{faults:0,time:43.88,name:'Sample'},front:!wins,early:true,...(wins?{wins}:{})},seed),text=said.map(q=>q.text).join(' ')
 if(process.env.SAY&&seed<4)console.log('early',wins??'you','\n  ',said.map(q=>`${(q.at/120).toFixed(1)} ${q.voice[0]} ${q.text}`).join('\n   '))
 assert.ok(!/39|\{/.test(text),text);assert.ok(said.some(q=>q.at>2100),`${text}: no result`);assert.ok(said.some(q=>q.at>1790&&q.at<1960),`${text}: nobody sees the rail`)
 for(const [i,q] of said.entries())if(i)assert.ok(q.at>=said[i-1].until,`${text}: two at once`)
 assert.ok(!/Sample wins/.test(text)||!wins,text)
}
const own=en.lines.filter(l=>l.group==='rival').map(l=>l.id),never=own.filter(id=>!seen.has(id))
assert.ok(!silent,`${silent} rounds without a word before the last fence`);assert.ok(never.length<4,`never said: ${never}`)
console.log(`rival ok, ${n} rounds, ${seen.size} of ${own.length} lines`,never.join(' '))
