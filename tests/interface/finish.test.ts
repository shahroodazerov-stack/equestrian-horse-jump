// What a round means in one line, and which five lines stand on the board.
import assert from 'node:assert/strict'
import {boardOf,gained,lostWords,meaning,rankOf,teamRows,type Row} from '../../web/interface/finish-words'
import {advance,create,type Result} from '../../web/competition'
const row=(place:number,name:string,faults:number|undefined,time:number,you=false):Row=>({place,name,horse:'',...(faults===undefined?{}:{faults}),time,...(you?{you}:{})})
const say=(rows:Row[],more={},late=0)=>{const me=rows.find(r=>r.you)!;return meaning({score:me.faults??0,time:me.time!,limit:70,late,standing:{rows,open:false,...more}})}
// In front, and by how much.
assert.equal(say([row(1,'You',0,60.1,true),row(2,'Clara Heller',0,60.52)]),'0.42 s ahead of Clara Heller.')
assert.equal(say([row(1,'You',0,60.1,true),row(2,'Clara Heller',4,58)]),'Nobody else clear.')
assert.equal(say([row(1,'You',4,60,true),row(2,'Clara Heller',8,58)]),'')
// Behind, by time or by a rail.
assert.equal(say([row(1,'Clara Heller',0,59),row(2,'Noah Delcourt',0,60),row(3,'You',0,60.5,true)]),'1.50 s behind Clara Heller.')
assert.equal(say([row(1,'Clara Heller',0,59),row(2,'Noah Delcourt',0,62),row(3,'Iris Vos',0,64),row(4,'You',4,61,true)]),'With one rail less 2nd.')
// Four faults without a rail down, all of them for the time as the judges counted it. One
// second may cost one fault or a quarter of one, depending on the riding.
for(const time of [73.98,83.98])assert.equal(say([row(1,'Clara Heller',0,59),row(2,'Noah Delcourt',0,62),row(3,'Iris Vos',4,64),row(4,'You',4,time,true)],{},4),'Inside the time 3rd.')
// Six rails and 27.9 s too long are 31 faults, and the time was not what cost the place.
assert.equal(say([row(1,'Clara Heller',0,59),row(2,'Noah Delcourt',4,62),row(3,'Iris Vos',8,64),row(4,'You',31,97.9,true)],{},7),'')
assert.equal(say([row(1,'Clara Heller',0,59),row(2,'Noah Delcourt',4,62),row(3,'Iris Vos',5,64),row(4,'You',6,71.5,true)],{},2),'With one rail less 2nd.')
assert.equal(say([row(1,'Clara Heller',0,59),row(2,'You',1,61,true)]),'')
assert.equal(say([row(1,'Clara Heller',0,59),row(2,'Noah Delcourt',12,60),row(3,'You',20,61,true)]),'')
assert.equal(say([row(1,'Clara Heller',0,59),row(2,'Noah Delcourt',1,60),row(3,'You',1,61.25,true)]),'1.25 s behind Noah Delcourt, same faults.')
// A jump-off, a total over several rounds, and a course without a class.
assert.equal(say([row(0,'Clara Heller',0,59),row(0,'Noah Delcourt',4,59),row(0,'You',0,61,true)],{waiting:true}),'Into the jump-off with 1 other.')
assert.equal(say([row(1,'Clara Heller',2,59),row(2,'You',6,61,true)],{points:true,open:true}),'4 behind Clara Heller.')
assert.equal(say([row(1,'You',2,59,true),row(2,'Clara Heller',6,61)],{points:true,open:true}),'4 ahead of Clara Heller.')
// In dressage more is better, and the clock counts for nothing.
assert.equal(say([row(1,'Clara Heller',85.77,328),row(3,'You',84.61,401,true)],{points:true,high:true,open:true}),'1.16 behind Clara Heller.')
assert.equal(say([row(1,'You',85.77,401,true),row(2,'Clara Heller',84.61,328)],{points:true,high:true}),'1.16 ahead of Clara Heller.')
assert.equal(say([row(1,'Clara Heller',84.61,328),row(1,'You',84.61,401,true)],{points:true,high:true}),'')
// The page of the career shows seven riders, so nobody counts how many there were.
const seven=[row(1,'Clara Heller',0,59),...Array.from({length:5},(_,i)=>row(i+2,'R'+i,0,60+i)),row(15,'You',4,61,true)]
assert.equal(say(seven,{cut:true}),'')
assert.equal(say(seven.map((r,i)=>({...r,faults:0,place:i+1})),{cut:true,waiting:true}),'Into the jump-off.')
assert.equal(say(seven.map((r,i)=>({...r,faults:i>1&&!r.you?4:0,place:i+1})),{cut:true,waiting:true}),'Into the jump-off with 2 others.')
assert.equal(say([row(1,'Clara Heller',2,59),row(12,'You',6,61,true)],{cut:true,points:true}),'4 behind Clara Heller.')
assert.equal(say([row(1,'Clara Heller',4,59),row(2,'You',4,60.02,true)],{points:true}),'Level with Clara Heller, 1.02 s slower.')
assert.equal(meaning({score:0,time:61.5,limit:70}),'8.50 s inside the time allowed.')
assert.equal(meaning({score:5,time:71.5,limit:70}),'1.50 s over the time allowed.')
// Five lines: the leader, and you between your neighbours. Among the first five the list stands still.
const all=Array.from({length:24},(_,i)=>row(i+1,'R'+(i+1),0,60+i)),at=(n:number)=>{const rows=all.map(r=>({...r,you:r.place===n})),b=boardOf(rows);assert.ok(b.shown[b.mine].you);return b.shown.map(r=>r.place)}
assert.deepEqual([1,4,5,6,12,24].map(at),[[1,2,3,4,5],[1,2,3,4,5],[1,2,3,4,5],[1,4,5,6,7],[1,10,11,12,13],[1,21,22,23,24]])
assert.equal(boardOf(all.slice(0,3).map((r,i)=>({...r,you:i===2}))).shown.length,3)
// Why it was not more: the turn that cost most and who led by how much. Whoever
// leads never hears of a leader, and less than the gap is not called the reason.
const turn={seconds:.63,from:'4',to:'5',turn:true}
assert.equal(lostWords(turn,{seconds:.41,name:'Marco Keller',first:true},2,1),'0.63 s lost in the turn from fence 4 to 5. Keller led by 0.41.')
assert.equal(lostWords(turn,{seconds:.41,name:'Marco Keller'},7,6),'0.63 s lost in the turn from fence 4 to 5. Keller was 0.41 ahead.')
assert.equal(lostWords(turn,undefined,1,1),'0.63 s lost in the turn from fence 4 to 5.')
assert.equal(lostWords(undefined,{seconds:.41,name:'Marco Keller',first:true},2,1),'0.41 s behind Marco Keller.')
assert.equal(lostWords(undefined,undefined,1,1),'')
// What the ride gained on the best one, never on itself.
assert.equal(gained({score:0,time:59.31},{score:0,time:60.43},'0 / 60.43'),'1.12 s faster than your best')
assert.equal(gained({score:0,time:66},{score:4,time:60},'4 / 60.00'),'4 faults fewer than your best')
assert.equal(gained({score:4,time:58},{score:0,time:60.43},'0 / 60.43'),'Your best 0 / 60.43')
assert.equal(gained({score:0,time:58},undefined,''),'')
assert.deepEqual([1,2,3,11,22].map(n=>rankOf(n).join('')),['1st','2nd','3rd','11th','22nd'])
// A rail in the jump-off costs places in it. Whoever is in it does not get into it.
{const of=(name:string,faults:number,time:number,place:number,you=false,off=true):Row=>({place,name,horse:'',faults,time,off,you}),rows=(off:boolean)=>[of('A',0,39.14,1),of('B',0,40.48,2),of('You',4,35.89,3,true,off),of('C',4,51.2,4,false,false)]
assert.equal(say(rows(true)),'With one rail less 1st.');assert.equal(say(rows(false)),'With one rail less you are in the jump-off.')}
// The team championship is won by nations: the page shows them, with the place that stands above
// the list. A rider from a country that is none of the eighteen has a team as well.
for(const nation of ['GRE','NOR']){
 const own=create('team',0,7,{name:'Elena Vardis',team:nation,bib:124});for(let i=0;i<2;i++)advance(own,{status:1,score:4,time:67} as Result,0)
 const rows=teamRows(own),me=rows.filter(r=>r.you)
 assert.equal(own.reason,'Championship complete');assert.equal(rows.length,18);assert.equal(me.length,1);assert.equal(me[0].name,nation);assert.ok(me[0].place>0)
 assert.ok(me[0].horse.split(', ').length===3);assert.ok(rows.every((r,i)=>!i||!r.place||r.place>=rows[i-1].place),'In order')
}
console.log('The line after a round and the five lines of the board')
