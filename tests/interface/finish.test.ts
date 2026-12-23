// What a round means in one line, and which five lines stand on the board.
import assert from 'node:assert/strict'
import {boardOf,meaning,type Row} from '../../web/interface/finish-words'
const row=(place:number,name:string,faults:number|undefined,time:number,you=false):Row=>({place,name,horse:'',...(faults===undefined?{}:{faults}),time,...(you?{you}:{})})
const say=(rows:Row[],more={})=>{const me=rows.find(r=>r.you)!;return meaning({score:me.faults??0,time:me.time!,limit:70,standing:{rows,open:false,...more}})}
// In front, and by how much.
assert.equal(say([row(1,'You',0,60.1,true),row(2,'Clara Heller',0,60.52)]),'Clear and in front, 0.42 s ahead of Clara Heller.')
assert.equal(say([row(1,'You',0,60.1,true),row(2,'Clara Heller',4,58)]),'Clear and in front. Nobody else is clear.')
assert.equal(say([row(1,'You',4,60,true),row(2,'Clara Heller',8,58)]),'4 faults, and still in front.')
// Behind, by time or by a rail.
assert.equal(say([row(1,'Clara Heller',0,59),row(2,'Noah Delcourt',0,60),row(3,'You',0,60.5,true)]),'Clear. 3rd, 1.50 s behind Clara Heller.')
assert.equal(say([row(1,'Clara Heller',0,59),row(2,'Noah Delcourt',0,62),row(3,'Iris Vos',0,64),row(4,'You',4,61,true)]),'4 faults. With one rail less it would have been 2nd.')
assert.equal(say([row(1,'Clara Heller',0,59),row(2,'You',1,61,true)]),'Behind Clara Heller, who was clear.')
assert.equal(say([row(1,'Clara Heller',0,59),row(2,'Noah Delcourt',12,60),row(3,'You',20,61,true)]),'Behind Noah Delcourt, who had 12 faults.')
assert.equal(say([row(1,'Clara Heller',0,59),row(2,'Noah Delcourt',1,60),row(3,'You',1,61.25,true)]),'1.25 s behind Noah Delcourt, on the same faults.')
// A jump-off, a total over several rounds, and a course without a class.
assert.equal(say([row(0,'Clara Heller',0,59),row(0,'Noah Delcourt',4,59),row(0,'You',0,61,true)],{waiting:true}),'Clear, and in the jump-off with 1 other.')
assert.equal(say([row(1,'Clara Heller',2,59),row(2,'You',6,61,true)],{points:true,open:true}),'2nd of 2, 4 behind Clara Heller.')
assert.equal(say([row(1,'You',2,59,true),row(2,'Clara Heller',6,61)],{points:true,open:true}),'In front, 4 ahead of Clara Heller.')
// The page of the career shows seven riders, so nobody counts how many there were.
const seven=[row(1,'Clara Heller',0,59),...Array.from({length:5},(_,i)=>row(i+2,'R'+i,0,60+i)),row(15,'You',4,61,true)]
assert.equal(say(seven,{cut:true}),'4 faults. 15th.')
assert.equal(say(seven.map((r,i)=>({...r,faults:0,place:i+1})),{cut:true,waiting:true}),'Clear, and in the jump-off.')
assert.equal(say(seven.map((r,i)=>({...r,faults:i>1&&!r.you?4:0,place:i+1})),{cut:true,waiting:true}),'Clear, and in the jump-off with 2 others.')
assert.equal(say([row(1,'Clara Heller',2,59),row(12,'You',6,61,true)],{cut:true,points:true}),'12th, 4 behind Clara Heller.')
assert.equal(say([row(1,'Clara Heller',4,59),row(2,'You',4,60.02,true)],{points:true}),'2nd, level with Clara Heller and 1.02 s slower.')
assert.equal(meaning({score:0,time:61.5,limit:70}),'Clear, 8.50 s inside the time allowed.')
assert.equal(meaning({score:5,time:71.5,limit:70}),'5 faults, and 1.50 s over the time allowed.')
// Five around you. At both ends the list stands still.
const all=Array.from({length:24},(_,i)=>row(i+1,'R'+(i+1),0,60+i)),at=(n:number)=>{const rows=all.map(r=>({...r,you:r.place===n})),b=boardOf(rows);return [b.shown[0].place,b.shown.length,b.mine]}
assert.deepEqual([at(1),at(2),at(12),at(24)],[[1,5,0],[1,5,1],[10,5,2],[20,5,4]])
assert.equal(boardOf(all.slice(0,3).map((r,i)=>({...r,you:i===2}))).shown.length,3)
console.log('The line after a round and the five lines of the board')
