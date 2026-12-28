// PICTURES OF THE GAME, without playing it. All drawing is done by the processor.
//
//   node tools/shoot/quick.mjs OUT_DIR "VIEW" "VIEW" ...    use this one
//   node tools/shoot/shoot.mjs OUT_DIR "VIEW" "VIEW" ...    the same picture from a fresh browser
//
// quick.mjs keeps a browser open and starts it by itself. It needs no dev server,
// takes /tmp/render.lock by itself and notices every changed file. Both tools
// give the same pixels. shoot.mjs takes the files from BASE (http://127.0.0.1:5173/),
// so `npm run dev -- --port 5173` must be running for it.
//
// COPY AND CHANGE
//   DRAFT=1 node tools/shoot/quick.mjs out "a@0:0:0:near=3,9"             shape and composition: 640 x 360, one frame
//   W=640 H=360 FRAMES=1 node tools/shoot/quick.mjs out "a@0:0:0:near=3,9"   small, light and colour as in the big one
//   node tools/shoot/quick.mjs out "a@0:0:0:near=3,9"                     the full picture for a pull request
//   node tools/shoot/quick.mjs out "a@0:0:3:near=3,1:crop=head"           only the head, each pixel as in the full picture
//   node tools/shoot/quick.mjs out "a@203:600:0:at=4,14:crop=0,.5,.4,.5"  only the lower left of Burghley park
//   LOW=1 node tools/shoot/quick.mjs out "a@202:0:0"                      Norfolk on Performance
//   node tools/shoot/quick.mjs --stop                                     close the browser
// Several views in one call are quicker when views of one place follow each other.
//
// A VIEW is  [name@]site:tick:camera[:more][:more]
//   site    0 to 9 the first ten arenas, 100 and up the later ones (number + 90),
//           10 dressage court, 11 cross-country in Attica, 200 to 207 the landscapes
//           alps, jungle, shore, autumn, blossom, lavender, heather, bluegrass
//   tick    moment of the recorded round, 120 a second. near= and at= choose it for you
//   camera  0 Follow 1 Tactical 2 Rider 3 Trackside 4 Overhead 5 Portrait 6 Footwork 7 Grandstand 8 Close-up
// more:
//   near=n,metres     ride on until so far before jump n        at=n,metres   stand the pair there
//   evening  night    the hour (night only in Athens)           m0 to m5      another horse
//   rider=good,1,22   the round of a scripted rider on the newest riding (pace, beginner, good or near,
//                  a seed and a version). rider=stop is one who stops at the third fence, rider=old is the guided round of the riding before it, for comparison
//                  rider=paces the riding school of school.ts: every change of pace, both hands, no fence
//   before            the horse without what web/horse/pace-change.ts does
//   weather=wet,rain,cloud,mist,wind   each from 0 to 1, the wind in metres a second. weather=.9,.5 is steady rain
//   turn=from,to,rain,cloud   what the weather turns to between two seconds of the ride. weather=0,0,.6:turn=2,10,.9 brings a shower
//   crop=x,y,w,h      fractions of the frame, from the top left
//   crop=NAME         head neck shoulder quarters front hind hoofs horse rider face fence, or a joint like LFFoot
//   course=ID     a course where the game itself puts it, ridden on the newest riding: a lesson
//                  (walk, steer, course), an exercise (home-double-110) or the free ride (yard-free)
//   hour=at,wet,week   the time at home for those: hour of the day, 0 dry to 1 wet, week of the year
//   eye=ahead,up,side,ahead,up,side,fov   free camera around the horse, from and to
//   world=x,y,z,x,y,z,fov                 fixed camera, from and to
//   gate=n,ahead,up,side,fov              look at jump n
//   round    the whole schooling round of 5768 ticks. Without it the ride ends six metres after jump 1
//   calm     with reduced motion
//   without=Mist,Sunbeams   leaves out what bears one of these names, to find where something in a picture comes from
//   scene=arrives,SECONDS   what the public does while a pair rides in, 0 while it is still in the lane, or scene=prizes,SECONDS at
//                    the prize-giving, and after another comma the seconds since the winner waved to the stand on the lap of honour
//                    (99: not yet), then the seconds at which the winner is called and the name is out, then hymn or lap where it is that
//   ring=n   the nth championship course  title  the picture of the home screen
//   falls=n  he falls at this moment over the fence that he is at, seen n seconds later (web/horse/falls.ts)
//   done=n   the crowd n seconds after a clear round, or after the one of ride= with its rails
//   ride=FILE   a saved ride in a file of its own, as it lies in a save. After a fall eye= is
//                  counted from where the horse was when the rider came off
//   feel=type,value,side,ago   something happens to horse and rider that the ride does not know: the
//                  number of the event in content/ride-events.ts, its strength, its side and how many
//                  seconds ago. feel=30,1,1,0.6 is a fall to the right. eye= is then counted from there
//   face=place,seconds   the face of the prize-giving, so many seconds after the rider's name fell, or with place 0 so many seconds into the hymn
//   who=n    another rider: 0 Elena 1 Marcus 2 Marta 3 Halvard 4 Luana 5 Valentin
//   rival=Maya_Freire,BRA   somebody whom nobody has drawn, with the body, face, skin and hair of the prize-giving
//   home=n,far,side,fov   herd=n,far,angle,fov   flock=n,seconds,...   houses and animals of a landscape
//
// SWITCHES before the command
//   W= H=  size (1280 x 720)    FRAMES=  frames gathered into the picture (12)    PACE=  ticks between them (2)
//   LOW=1  Performance          RICH=0   without contact shadow, beams and focus blur
//   DRAFT=1  640 x 360, one frame, drawn once    CROP=  crop for all views    TIME=1  where the time goes, TIME=2 thing by thing
//   PRESET=balanced  performance, balanced or cinematic, from web/view/presets.ts. The size of the picture stays yours
//   FRESH=1  build the place again, to rule out anything left from the last view
//   LOOK=contrast,colour,exposure    YARD=  the wardrobe of a save as JSON    ASK=  JavaScript to run in the page afterwards
//   THREADS=  cores that draw (all). TRACE=1, GPU=1 and ENGINE=off (without engine.wasm) or ENGINE=1 (on one core) only in shoot.mjs, CHROME=path in both
//
// WHERE A CROP DIFFERS from the same rectangle of the whole picture: see crop.ts and the numbers in
// faster-pictures.md of Light and lens. Judge exposure, glow and the last pixels of the edge in a full picture.
import {mkdirSync,writeFileSync} from 'node:fs'
import {plainPage,start} from './host.mjs'
import {parse,switches} from './views.mjs'
import {heldByCaller,take} from './lock.mjs'
const [out='shots',...views]=process.argv.slice(2)
mkdirSync(out,{recursive:true})
const {W,H,...way}=switches(),free=heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock'))
const browser=await start()
try{
 const p=await plainPage(browser,process.env.BASE||'http://127.0.0.1:5173/',{width:W,height:H},text=>console.log(text))
 for(const v of views){
  const {name,o}=parse(v)
  const {png,...info}=await p.evaluate(([o,way])=>window.shoot(o,way),[o,way])
  writeFileSync(out+'/'+name+'.png',Buffer.from(png,'base64'))
  console.log(name,JSON.stringify(info))
  if(process.env.ASK)console.log(JSON.stringify(await p.evaluate(process.env.ASK)))
 }
}finally{await browser.close();await free()}
