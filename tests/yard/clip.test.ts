// A clip is made once and seen everywhere: the word in what he wears carries the style and
// how much has grown out, and one rule says where the line runs. And what the first weeks
// have in them is still there after the way to the first class.
import assert from 'node:assert/strict'
import * as K from '../../web/career.ts'
import {clipOf,clipWord,shornPars,stillShows,styles,toLine} from '../../web/horse/shorn'
import {afterWeek} from '../../web/yard/calendar'
import {chained,clips,did,thisWeek,without} from '../../web/yard/happens'
import {moment} from '../../web/yard/life'
import {lately} from '../../web/yard/meadow'
import {keep,lifeOf,wornBy} from '../../web/yard/record'

const found=(seed:number,week:number)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:0,horse:'Paperboat',hard:1,seed},120000);c.state!.week=week;return c}
const at=(c:K.Career)=>moment(c.season,c.state!.week)
// --- One number: the style and, behind the point, what has grown out.
assert.deepEqual([...clips],[...styles],'Two lists of the same cuts')
for(const s of [1,2,3]){assert.equal(clipOf(clipWord(s,1)),s);const half=clipOf(clipWord(s,.4));assert.ok(Math.floor(half)===s&&Math.abs(half-s-.6)<.011,String(half))}
assert.equal(clipWord(2,0),'none');for(const w of [undefined,'none','','mohawk'])assert.equal(clipOf(w),0)
assert.ok(clipOf('trace:7')<4,'A save that was changed by hand')
// --- Where the line runs: neck and belly come off, legs and head stay, and each cut leaves its own part.
const off=(style:number,x:number,y:number)=>toLine(style,x,y)>0,spots={neck:[.80,1.62],saddle:[.02,1.45],croup:[-.70,1.42],belly:[.05,1.05],breast:[.85,1.20],knee:[.62,.55],hock:[-.78,.62],cheek:[1.22,1.75]} as const
const left=(style:number)=>Object.entries(spots).filter(([,[x,y]])=>!off(style,x,y)).map(q=>q[0]).join(' ')
assert.equal(left(1),'saddle croup knee hock cheek');assert.equal(left(2),'saddle knee hock cheek');assert.equal(left(3),'neck saddle croup knee hock cheek')
for(let x=-1;x<1.1;x+=.05)for(let y=.4;y<1.9;y+=.05)for(const s of [1,2,3])assert.ok(Number.isFinite(toLine(s,x,y)))
// The shader has the same numbers in it. Whoever moves one line moves both.
for(const n of ['.92','.97','1.105','1.215','1.235','1.205','.62','.33','.29'])assert.ok(shornPars.includes(n),'The shader does not know '+n)
// --- He wears it wherever he is drawn, and in spring it is gone.
{
 const c=found(3,4),y=c.state!,h=y.horses[0],now=at(c);assert.equal(wornBy(h,now).clip,'none')
 keep(y,h,did(lifeOf(y,h,now),'clip',now,.9,2),now);assert.equal(wornBy(h,now).clip,'hunter');assert.match(wornBy(h,now+8).clip,/^hunter:0\.\d\d$/);assert.equal(wornBy(h,now+13).clip,'none')
 let last=1;for(let w=0;w<14;w++){const [,q]=stillShows([2,now],now+w);assert.ok(q<=last);last=q}assert.equal(last,0)
}
// --- The chain hangs there from the week after, whoever has caught him.
{const c=found(3,4),y=c.state!,l=lifeOf(y,y.horses[0],at(c)),n=at(c);assert.ok(!chained(l,n));for(const q of [did(l,'loose',n,.8),without(structuredClone(l),'loose',n)])assert.deepEqual([chained(q,n),chained(q,n+1),chained(q,n+30)],[false,true,true])}
// --- What was skipped on the way to the first class is still to come.
for(let seed=1;seed<=10;seed++){
 const c=found(seed,4),y=c.state!;for(let i=0;i<3;i++){afterWeek(y,c.season,[],false);y.week++}
 assert.ok(!lifeOf(y,y.horses[0],at(c)).met?.length);assert.ok(thisWeek(c)&&!thisWeek(c)!.done)
}
// --- In the field a line stands for two weeks at most, however often he does it again.
{
 const c=found(4,20),y=c.state!,l=structuredClone(lifeOf(y,y.horses[0],at(c))),n=at(c);l.diary=[]
 const said:string[]=[];for(let w=0;w<8;w++){l.diary.push([n+w,'seen','fears umbrella',0,0]);said.push(lately(l,'Paperboat',n+w))}
 assert.deepEqual(said.map(Boolean),[true,true,false,false,false,false,false,false],said.join('|'))
 l.diary.push([n+8,'seen','calm',1,0]);assert.ok(lately(l,'Paperboat',n+8));assert.ok(!lately(l,'Paperboat',n+10))
}
console.log('three cuts, one line, one number')
// The locks of the long coat are written behind one line of the coat's own shader. If that line is
// not found any more, the shader breaks, and a horse that is clipped or stands in the snow is not there.
{const {anchor}=await import('../../web/yard/barn/shear'),{readFileSync}=await import('node:fs');assert.match(readFileSync('web/hide.ts','utf8'),anchor)}

// The coat's shader is written by several hands, one behind the other. When two of them give the same name to two things
// it is not compiled, and there is a pair of clippers in the air and no horse. That was so for some days, and no test saw it.
{const {readFileSync,readdirSync}=await import('node:fs'),read=(f:string)=>readFileSync(f,'utf8'),kind='(?:float|vec2|vec3|vec4|mat2|mat3|bool|int)'
 const own=read('web/yard/barn/shear.ts'),pars=own.slice(own.indexOf('const pars=`'),own.indexOf('// After the coat'))
 const names=[...pars.matchAll(new RegExp(`^\\s*${kind} (\\w+)\\(`,'gm'))].map(m=>m[1]);for(const m of pars.matchAll(/;float ([^;()]+);/g))names.push(...m[1].split(',').map(q=>q.replace(/=.*/,'').trim()))
 assert.ok(names.length>7,names.join());const others=['web/hide.ts','web/yard/barn/coat.ts','web/yard/barn/contact.ts','web/yard/barn/snowed.ts','web/yard/homecoming/lying-coat.ts',...readdirSync('web/horse').map(f=>'web/horse/'+f)]
 for(const f of others)for(const m of read(f).matchAll(new RegExp(`${kind} (\\w+)\\(`,'g')))assert.ok(!names.includes(m[1]),`${m[1]} is a function in ${f} as well as in the winter coat`)}
