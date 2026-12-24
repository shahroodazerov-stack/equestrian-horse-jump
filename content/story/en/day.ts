import type {DayText} from '../day'
// {When} and {brief} are the last time in this class. {Infirst} and {tall0} are
// the first start of the horse with you.
export const day:DayText={
 name:{final:'The final',championship:'The championship',nations:'The Nations Trophy',aachen:'The Grand Prix of Aachen'},
 head:{eve:'The evening before',walk:'On foot',gate:'At the gate',after:'Behind the gate',drive:'The road home'},
 see:{
  'eve.nations':[
   'The four of you eat at one table. They talk about dogs, about motorways and about a wedding. Nobody says tomorrow.',
   'Four saddle cloths with the same flag are hanging over the bar. Nobody says who had {horse}’s last year.',
   'At eleven there is light in one of the four rooms. At breakfast nobody asks whose it was.'],
  'eve.championship':[
   'Hanneke asks whether you have eaten. On other evenings she asks about the last line.',
   'The start list is longer than the door it hangs on. Tomek has folded it so that you only see {horse}.'],
  'eve.final':[
   'Hanneke says that breakfast is at seven. On other evenings she says what you did wrong at number five.',
   'Everybody on this list needed a year to get onto it. You have stopped reading at your own name.'],
  'eve.aachen':[
   'You can hear them rolling the grass in the big ring. Hanneke hears it too, and shuts the window.',
   'The lights over the big ring go out one after the other. Tomek counts along and doesn’t say how far he got.'],
  'eve.back':[
   '{Here} again. {When}: {brief}. Nobody mentions it, and you notice that nobody does.',
   'The same ring, the same class. {When}: {brief}. A corner of the old list is sticking out of Hanneke’s bag.',
   '{When}: {brief}. They have given {horse} a box from which you can see the ring. Tomek has hung a rug in front of it.'],
  eve:[
   'Nobody has told you to go to bed. On other evenings somebody always does.',
   'Tomek is sitting in front of the box and peeling an apple. He doesn’t say who it’s for.',
   'The radio in the stable is off. It is the first evening of the week on which you can hear them chewing.',
   'Hanneke has forgotten her glasses on your table. You have never known her to forget anything.'],
  'walk.nations':[
   'The four of you walk it together, and everybody counts alone. At number {n} all four stop, and nobody says a number.',
   'From the stand it must look like a school trip, sixty people in good jackets. At number {n} it goes quiet.'],
  'walk.championship':[
   '{Count} fences. Hanneke walks past number {n} without a word. On other days she stops there.',
   'Everybody paces out the same line with the same steps. You pace it out again when they have gone.'],
  'walk.final':[
   'There is a queue at number {n}. You wait until it is your turn to look at it.',
   'Hanneke walks the last line twice. She tells you about neither.'],
  'walk.aachen':[
   'The dew is still on the grass. You can see your own footprints from number one to number {count}.',
   'The wall with the names is on the way in. Hanneke walks on the side from which you can’t read it.'],
  walk:[
   'Hanneke has her hands behind her back, as always. Today they are holding on to each other.',
   'You get to number {count} and couldn’t say who walked beside you.',
   'Halfway round somebody says good morning. You have been here for twenty minutes, and it is the first word.',
   'A child is sitting on the bottom rail of the fence and counting out loud. It is the only one who does.',
   'You wanted to ask Hanneke something about number {n}. When you get there you have forgotten what.'],
  'gate.first':[
   'With you {horse} began {infirst}, at {tall0}. The man at the gate says the name as if he had always known it.',
   'Somebody behind the rail asks how you say {horse}. Tomek tells them. Then he tells them again, more slowly.',
   'It was {tall0} the first time, {infirst}, and it is {tall} today. The gate is no wider.'],
  'gate.nations':[
   'You have a flag on your jacket. {Horse} smells it once and finds that there is nothing to eat in it.',
   'Somebody you have never seen before calls the name of {nation} and then yours. In that order.'],
  'gate.championship':[
   'Hanneke tightens the girth by one hole. You wait for the sentence that comes with it. That was it.',
   'Over the loudspeaker they say {nation} first, and then your name.'],
  'gate.final':[
   'Tomek doesn’t wish you luck. He never has. Today you notice it.',
   'It is so quiet that you can hear {horse} playing with the bit.'],
  'gate.aachen':[
   'They clap when you ride in. {Horse} stands still for a moment, to see who it’s for.',
   'There are forty thousand seats around the ring. In front of the gate a man is sweeping and doesn’t look up.'],
  gate:[
   'Tomek takes the rug off and forgets to let go of it.',
   'The one who was in before you rides past. Neither of you says how it was.',
   'Hanneke looks at the clock, and at {horse}, and then at her shoes.',
   'Tomek wipes a boot that is clean. Then he wipes the other one, so that it isn’t left out.',
   'You ask how many have been clear. Hanneke says that it has stopped raining. It hasn’t rained all day.'],
  'after.won':[
   'You come out, and for about three seconds nobody says anything. Then everybody does.',
   'Tomek has got hold of {horse} before you are down. You only see his back, and his back is laughing.',
   'Hanneke is still looking into the ring, although there is nothing left in it.'],
  'after.placed':[
   'You are among the first three on the big board. Hanneke reads it to the end, as if there might be more.',
   'Hanneke shakes your hand. She has a very small hand. You hadn’t known that.',
   'Somebody puts a ribbon into your hand, and somebody else takes the rein out of it.'],
  'after.clear':[
   'Nothing fell. Hanneke opens her notebook, and shuts it again without having written anything.',
   'You have to ask what the time was. Nobody had thought of telling you.',
   'Nothing is lying there. You look back all the same, from the gate, to be sure.',
   'Tomek asks {horse} how it was, and waits for the answer.'],
  'after.rail':[
   'One pole. Nobody says which. {Horse} is being scratched behind the ear, for longer than usual.',
   'You look back, and it is all standing again, as if nothing had happened. It was {fence}.',
   'You say what it was before anybody asks. Nobody was going to ask. Hanneke wants to know whether you are cold.'],
  'after.rails':[
   '{Rails} down. Hanneke holds out your jacket to you, and not the list.',
   'Tomek is walking {horse} in a circle that is bigger than it has to be.',
   'You begin a sentence with number {down}. Hanneke says: later.'],
  'after.stop':[
   'All those people said “oh” at the same moment. Behind the gate nobody repeats it.',
   '{Horse} looks back at the ring once. You don’t.'],
  'after.out':[
   'They are already raking the place where you were. Hanneke says: tea. On other days she says what it was.',
   'You ride out on a long rein. The people at the gate make room, more room than you need.'],
  'after.fell':[
   'Tomek has {horse}, and the doctor has you. You look past the doctor until you have counted four legs.',
   'Somebody brings your helmet after you. Nobody asks. They look at how you walk.'],
  'after.hand':[
   'You put your hand up in front of all of them. Hanneke loosens the girth herself. She never does that.',
   'You came out at a walk. An old man at the rail takes his hat off, to {horse} or to you.'],
  'drive.won':[
   'The cup is on the floor of the cab. In every bend it rolls over to Tomek, and he rolls it back.',
   'For two hours nobody talks about it. Then all of you begin at once.'],
  'drive.good':[
   'Tomek drives slower than he may. Nobody asks him why.',
   'You tell {horse} through the little window how far it still is. On other days you talk to the telephone.',
   'It is long past midnight when you get in. Nobody goes to bed. Somebody puts the kettle on.',
   'Hanneke is asleep with her mouth open. You and Tomek look at each other and turn the heater up.',
   'At the petrol station you see yourself in the glass door, in white breeches, with two sandwiches.'],
  'drive.bad':[
   'Nobody turns the radio on. At the petrol station Hanneke buys three ice creams, without asking who wants one.',
   'Somebody has left the programme on the seat. You sit on it until you are home.',
   '{Horse} is asleep before the motorway. You are the only one who is going through it again.']
 }
}
