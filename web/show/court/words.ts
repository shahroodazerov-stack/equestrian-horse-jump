// What the two at the microphone say about a dressage test. Nobody talks loudly here and
// nobody talks for long: a word when something has been judged, and before a figure that
// comes for the first time, what it is. No names, no sexes: every sentence is recorded whole.
import type {Voice} from '../commentary'
export type Figure='halt'|'line'|'trot'|'circle'|'shoulder'|'half'|'long'|'walk'|'canter'|'changes'|'pirouette'|'passage'|'piaffe'
type Say=readonly string[]
// F is Fergal, everything else is Isolde.
export const voiceOf=(s:string):Voice=>s.startsWith('F: ')?'caller':'expert',textOf=(s:string)=>s.replace(/^F: /,'')
export const court={
 enter:['F: Quiet in here now. They come in at A, straight up the middle.','F: This is the dressage. No fences, no hurry, and every step is judged.'],
 count:['The judges give each part a mark out of ten, and some of them count double.','Ten is the best mark there is, and hardly anybody gets one.'],
 // Before a figure that comes for the first time.
 next:{
  circle:['A circle now, twenty metres. It should be round, and it nearly never is.'],
  shoulder:['Shoulder-in next. The front legs come in off the track, and the back legs stay on it.'],
  half:['Now the half-pass, forwards and sideways at once. You want to see the legs cross.'],
  long:['F: And now the trot gets bigger. Same rhythm, longer steps.'],
  walk:['F: Walk now. It looks like a rest, and it counts like all the others.'],
  canter:['Into the canter. Watch the first stride, that’s where it goes wrong.'],
  changes:['F: Now the flying changes. That’s a skip, in the air, from one leg to the other.'],
  pirouette:['F: The pirouette. A whole circle, on a spot about the size of a dinner table.'],
  passage:['Passage next. It’s a trot that hangs in the air for a moment.'],
  piaffe:['F: This is the piaffe. Trotting, and going nowhere.']
 } as Partial<Record<Figure,Say>>,
 good:{
  halt:['Four square, and not a foot moved.','That’s a proper halt.'],
  line:['Dead straight. The judge at C sees that first.'],
  trot:['Nice and even, that trot.','Good corners. You get marks for corners.'],
  circle:['That was round, and the same speed all the way.'],
  shoulder:['Lovely angle, and it stayed the same right down the wall.'],
  half:['Really good crossing there, and it kept going forwards.','F: That floated across.'],
  long:['F: Look at that go.','Big steps, and never got quicker. That’s the hard bit.'],
  walk:['Four clear beats, and the neck’s nice and long.'],
  canter:['That canter’s going uphill. Very nice.','Good clean start to the canter.'],
  changes:['F: One, two, three, four, all clean.','Clean changes, front and back together.'],
  pirouette:['F: Round it goes, and the canter never stopped.','Small, and still cantering. That’s a good pirouette.'],
  passage:['F: There it is. Look at the height of that.','Lots of height, and both sides the same.'],
  piaffe:['F: On the spot, and still dancing.','That’s what a good piaffe looks like. Sat down behind, and stayed there.']
 } as Record<Figure,Say>,
 bad:{
  halt:['Didn’t stand still there. That’s cheap marks gone.','F: A foot moved.'],
  line:['Bit of a wobble on the centre line.'],
  trot:['That lost the rhythm for a moment.','Cut the corner there.'],
  circle:['More of an egg than a circle, that.'],
  shoulder:['The angle came and went. Should be one angle, all the way.'],
  half:['The quarters got left behind in that one.'],
  long:['That got quicker, not longer.'],
  walk:['Bit tense in the walk, it wants to jog.'],
  canter:['Wrong leg, or late onto it.','That canter ran away a little.'],
  changes:['F: Missed one of the changes.','Late behind in those changes.'],
  pirouette:['Too big, that. It’s meant to stay on one spot.'],
  passage:['Lost the height halfway through.'],
  piaffe:['Got stuck there. It has to keep trotting.']
 } as Record<Figure,Say>,
 // Nothing at all was given for it.
 missed:['F: That one never happened. No marks for it.','F: They’ve gone past it. That’s a nought.'],
 after:['Forget it and ride the next one. There’s a new mark for every part.'],
 half:['F: Half way.'],
 going:{
  high:['This is going really well, I don’t want to say too much.','They’re well up on what I expected.'],
  fair:['It’s tidy. A bit more power and it would be good.','Plenty of sixes. A few sevens would help.'],
  low:['They need something out of the second half.','It’s been a bit of a struggle, this.']
 },
 end:['F: And that’s the last halt. Reins in one hand, and salute.','F: They salute, and it’s done.'],
 best:{
  halt:['The halts were the best of it.'],line:['The centre lines were the best of it.'],trot:['The working trot was the best of it.'],circle:['I liked the circle best.'],shoulder:['The shoulder-in was the best of it.'],half:['I liked the half-pass best.'],long:['The big trot was the best of it.'],
  walk:['Funny, the walk was the best of it.'],canter:['The canter was the best of it.'],changes:['The changes were the best of it.'],pirouette:['The pirouette was the best of it, and that’s the hardest one.'],passage:['The passage was the best of it.'],piaffe:['The piaffe was the best of it, and hardly anyone can say that.']
 } as Record<Figure,Say>,
 worst:{
  halt:['And it’s the halts that cost them. That’s just practice.'],line:['And I’d ride a lot of centre lines at home.'],trot:['And the plain trot needs work.'],circle:['And the circle needs work.'],shoulder:['The shoulder-in is where the marks went.'],half:['The half-pass is where the marks went.'],long:['The big trot is where the marks went.'],
  walk:['The walk is where the marks went, and that hurts, because it’s only a walk.'],canter:['The canter is where the marks went.'],changes:['The changes are where the marks went.'],pirouette:['The pirouette is where the marks went.'],passage:['The passage is where the marks went.'],piaffe:['The piaffe is where the marks went.']
 } as Record<Figure,Say>
} as const
const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'],ones=['','one','two','three','four','five','six','seven','eight','nine']
// The mark for the whole test, to the nearest whole one.
export const percent=(n:number)=>{const k=Math.max(20,Math.min(99,Math.round(n))),w=tens[Math.floor(k/10)]+(k%10?'-'+ones[k%10]:'');return `F: Around ${w} per cent.`}
// Everything there is to record.
export function script():string[]{
 const out:string[]=[],add=(x:unknown)=>{if(typeof x==='string')out.push(x);else for(const v of Object.values(x as object))add(v)}
 add(court);for(let n=20;n<100;n++)out.push(percent(n))
 return out
}
