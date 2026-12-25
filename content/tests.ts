import {P,line,arc,len,length} from './courses'
export type Movement={name:string,path:P[],gait:number,coef:number,aid:string,special:number,lead:number}
const pi=Math.PI
export const track=9.2 // metres from the centre line, where a horse goes along the rail
const clip=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x))
export function test(id:string,revision=2){
 const m:Movement[]=[],advanced=['gp','special','music'].includes(id)
 let path:P[]=[[0,0]]
 function go(x:number,y:number){line(path,[x,y])}
 function turn(x:number,y:number,r:number,a:number,b:number){arc(path,x,y,r,a*pi,b*pi)}
 function mark(name:string,gait:number,aid='',coef=1,special=0,lead=0){
  m.push({name,path,gait,coef,aid,special,lead});path=[path.at(-1)!]
 }
 go(0,30);mark('A to X · Centre line',2,'Straight up the middle')
 mark('X · Halt and salute',0,'Hold still for 3 s, then press Space')
 go(0,55);turn(5,55,5,1,.5);turn(5,55,5,.5,0);go(10,54)
 mark('C · Track right to M',2,'Trot on, then turn right')
 if(advanced){
  go(10,32);mark('M to B · Shoulder-in',2,'Hold V, stay on the track',2,4)
  // A horse with legs of his own crosses them only so far: from 4 on the diagonals are as steep as he can go.
  if(revision<4)go(0,16);
  go(-10,6);mark('B to K · Half-pass',2,'Hold V and cross the diagonal',2,5)
 }else{
  go(-9.6,6);mark('M to K · Lengthen',2,'Lengthen with E as far as K',2,6)
 }
 go(-10,5);turn(-5,5,5,1,1.5);go(5,0);turn(5,5,5,-.5,0);go(10,6)
 mark('K to F · Across A',2,'Two even corners')
 go(10,30);mark('F to B · Working trot',2,'Get ready to turn left')
 if(id!=='event'){
  turn(0,30,revision<4?10:track,0,2);mark('B · 20 m circle left',2,'Round to the far side and back to B',2)
 }else{
  go(10,49);mark('B to M · Right canter',3,'Canter on the right lead',2,0,1)
 }
 if(advanced){
  go(10,55);turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,54)
  mark('B to H · Collected canter',3,'Left lead, stay collected',2,7,-1)
  go(10,6);mark('H to F · Flying changes',3,'Ask for four lead changes with X',2,8)
  go(10,5);turn(5,5,5,0,-.5);go(0,0);turn(0,5,5,-.5,-1);go(-5,28);mark('A to X · Collect',3,'Prepare for the pirouette',1,7)
  turn(-6,28,1,0,2);mark('Left pirouette',3,'Hold Space, collect and circle left',2,3,-1)
  go(-5,41);mark('Passage',2,'Hold Space, high steps',2,2)
  mark('Piaffe',2,'Hold Space, trot on the spot',2,1)
  go(0,52);go(8,54);mark('Passage to M',2,'Hold Space and ride forward',1,2)
  if(id==='special'){
   go(10,55);turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,31)
   mark('H to E · Extended trot',2,'Lengthen the stride with E',2,6)
   go(9,revision<4?16:6);mark('E to P · Half-pass',2,'Hold Z to move left',2,-5)
   go(10,54);mark('P to M · Changes',3,'Four changes with X, a few strides apart',2,8)
  }
  if(id==='music'){
   go(10,55);turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,54);mark('H · Musical transition',2,'Find the downbeat',1,7)
   // Up to 4 the diagonal ended at the boards, and he had to turn round there on the spot. Now it runs into the circle.
   if(revision>=5){go(5+5*Math.cos(-.876*pi),30+5*Math.sin(-.876*pi));turn(5,30,5,-.876,0)}else go(10,30);
   mark('H to B · Across the beat',3,'Four changes with the music',2,8)
   turn(0,30,revision<4?10:track,0,2);go(10,52);mark('B to M · Reprise',3,'Stay with the music',2,7,-1)
  }
  if(revision>=2){
   // Change rein at the walk, then build to the second piaffe on the centre line.
   go(10,55);turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,42)
   mark('M through C to S · Collected trot',2,'Steady the tempo with Shift',1,7)
   go(10,6);mark('S to F · Extended walk',1,'Lengthen with E, four clear beats',2,6)
   go(10,5);turn(5,5,5,0,-.5);go(-5,0);turn(-5,5,5,-.5,-1);go(-10,6)
   mark('F through A to K · Medium walk',1,'Shorter again, two even corners')
   go(-10,18);mark('K to V · Trot transition',2,'Trot at K, then prepare the diagonal')
   go(0,38);mark('V to the centre line · Half-pass',2,'Hold V, finish straight',2,5)
   go(0,54);mark('Towards G · Passage',2,'Hold Space, even high steps',2,2)
   mark('G · Piaffe',2,'Hold Space for six seconds, stay straight',2,1)
   go(0,55);turn(5,55,5,1,.5);turn(5,55,5,.5,0);go(10,54)
   mark('G to M · Passage',2,'Hold Space through the right turn',2,2)
   // A counterbalancing right pirouette and a second change of rein.
   go(5,36);go(5,30);mark('M to the quarter line · Canter',3,'Right lead, then collect with Shift',2,7,1)
   turn(4,30,1,0,-2);mark('Right pirouette',3,'Hold Space through the right turn',2,3,1)
   go(5,6);turn(0,6,5,0,-.5);go(-5,1);turn(-5,6,5,-.5,-1)
   mark('Quarter line through A · Canter',3,'Ride out on the right lead',1,0,1)
   go(10,54);mark('K to M · Tempi changes',3,'Four changes along the diagonal with X',2,8)
   if(id!=='music'){
    go(10,55);turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,54)
    mark('C to H · Collected trot',2,'Trot before the corner',1,7)
    go(-10,6);go(-10,5);turn(-5,5,5,1,1.5);go(5,0);turn(5,5,5,-.5,0);go(10,6)
    mark('H through A to F · Working canter',3,'Ask for the left lead along the track',1,0,-1)
    go(10,54);mark('F to M · Extended trot',2,'Lengthen with E and shorten just before M',2,6)
   }
   if(id==='special'){
    go(10,55);turn(5,55,5,0,.5);go(-5,60);turn(-5,55,5,.5,1);go(-10,54)
    mark('C · Collected trot',2,'Collect before the passage',2,7)
    go(-10,30);mark('H to E · Passage',2,'Hold Space, keep the beat',2,2)
    mark('E · Piaffe',2,'Hold Space, stay straight for six seconds',2,1)
    go(-10,18);mark('E to V · Passage',2,'Forward, and keep the beat',1,2)
    go(-10,5);turn(-5,5,5,1,1.5);go(5,0);turn(5,5,5,-.5,0);go(10,18)
    mark('V through A to P · Collected canter',3,'Collect with Shift for the left turn',2,7,-1)
    go(10,54);mark('P to M · Uphill canter',3,'Forward with E, settle at M',1,6)
   }
  }
 }
 go(10,55);
 // From 4 on the free walk of the long tests has a corner to be one in.
 if(advanced&&revision>=4){turn(5,55,5,0,.5);go(0,60)}
 mark(advanced?'M · Free walk':'B to M · Walk',1,'Walk, four clear beats')
 if(!(advanced&&revision>=4))turn(5,55,5,0,.5);
 go(-5,60);turn(-5,55,5,.5,1);go(-10,34)
 mark('C to E · Trot',2,'Trot on the short side')
 turn(-6,34,4,1,1.5);go(6,30);turn(6,26,4,.5,0);go(10,6)
 mark('E to B · Across X',2,'Turn left, then right towards F')
 go(10,5);turn(5,5,5,0,-.5);turn(5,5,5,-.5,-1);go(0,30)
 mark('A to X · Finish line',2,'Prepare to halt at X')
 mark('X · Final salute',0,'Halt for 3 s, then press Space',2)
 // The rail stands at 10 m. From 4 on the track lies beside it, half a horse's width and a foot inside.
 if(revision>=4)for(const q of m)q.path=q.path.map(([u,v])=>[clip(u,-track,track),clip(v,10-track,50+track)])
 return m
}
export type Mark={name:string,mark:number,coef:number,reason:string,tick:number,metrics:number[]}
export const pct=(scores:Mark[])=>scores.reduce((p,m)=>p+m.mark*m.coef,0)*10/Math.max(1,scores.reduce((p,m)=>p+m.coef,0))
const usual=[.88,.97,.82,.74,.97,.5]
const figures:Record<number,string>={0:'Lighter in the hand, quieter in the leg',1:'More lift, and on the spot',2:'More lift in every step',3:'Turn him round the inner hind leg',4:'Bring the shoulders further in',5:'Let him cross further',6:'Longer steps, not quicker ones',7:'Shorter and rounder steps',8:'Four clean changes'}
const bends=(p:P[])=>p.some((q,i)=>{const a=p[i-4],b=p[i+4];return !!a&&!!b&&(q[0]-a[0])*(b[0]-q[0])+(q[1]-a[1])*(b[1]-q[1])<.8*len(a,q)*len(q,b)})
function remark(m:Movement,weights:number[],values:number[]){
 if(values[1]<.44&&m.path.length>1)return 'Into the gait that was asked for, sooner'
 const lost=weights.map((w,i)=>w*(usual[i]-values[i])),worst=lost.indexOf(Math.max(...lost)),kind=Math.abs(m.special)
 if(lost[worst]<.012)return 'Good, with more to come'
 if(worst===0)return m.path.length<2?kind===1?'Stay on the spot':'Halt on the letter':m.name.includes('circle')?'Make the circle rounder':kind===3?'Smaller, on a dinner plate':kind===5?'Keep to the diagonal':bends(m.path)?'Look round the corner sooner':'Straighten the line'
 if(worst===2)return figures[kind]
 return ['','Keep the beat','','Sit him down before the turn','Ask for the new gait sooner','Listen for the phrase'][worst]
}
export function scoreMark(m:Movement,values:number[],tick:number,miss=false,music=false){
 let weights=music?[.24,.22,.19,.13,.08,.14]:[.30,.25,.20,.15,.10]
 const diagnostics=['Straighten the line','Restore the rhythm','Prepare the requested aid','Rebalance earlier','Time the transition','Listen for the phrase']
 const result=weights.reduce((sum,w,i)=>sum+w*values[i],0)
 // The seventh, from revision 5 of the judging on: how much of it the rider rode, 1 all of it.
 const own=values[6]??1
 let worst=0;weights.forEach((w,i)=>{if(w*(1-values[i])>weights[worst]*(1-values[worst]))worst=i})
 // From 5 on the note says what was behind in this movement, beside what a good ride has there.
 const says=values.length>6?remark(m,weights,values):diagnostics[worst]
 return {name:m.name,coef:m.coef,tick,metrics:values,mark:miss?0:Math.min(result*10*(1-.16*(1-own)),values[1]<.44?4:values[2]<.22?5:10),
 reason:miss?'Omitted':result>.93?own<.7?'Accurate, with a lot of help':'Even and accurate':says}
}
export const stationary=(m:Movement)=>m.path.length===1
export const works=(m:Movement)=>m.path.length>1?length(m.path):0
