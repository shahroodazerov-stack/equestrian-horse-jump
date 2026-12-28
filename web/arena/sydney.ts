// Sydney: the main arena of the equestrian centre at Horsley Park, forty kilometres west of the harbour, dug into a hill beside the
// motorway for the summer of 2000 and still ridden on every October. Sand in a hollow of grass, one long stand, gum trees behind a
// road full of lorries. Every measure comes from photographs and an aerial picture (arenas/real/sydney/venue.md).
import {group} from '../mesh'
import type {Setting} from './places'
import {atWork} from './real/at-work'
import type {Built,Stage} from './real/stage'
import {grounds,wallHead} from './sydney-bank'
import {Signs} from './sydney-signs'
import {stand} from './sydney-stand'
import {yard} from './sydney-yard'

// Cloths on the wall on the left and at the far end: from, to, height of their upper edge.
const hung=[[-50.2,-2.6,-50.1,-8,'blue'],[-48.9,-30.4,-48.4,-36.6,'park'],[-49.95,19.8,-50.05,14.6,'navy'],[13,-70.45,19,-70.05,'park'],[-31,-69.2,-25.4,-70.1,'navy']] as const
function* whole(s:Stage):Generator<undefined,Built,undefined>{
 const q=new Signs();grounds(s,q);yield
 for(const [x0,z0,x1,z1,k] of hung){const l=Math.hypot(x1-x0,z1-z0),n=[-(z1-z0)/l,(x1-x0)/l];q.hang((t,y)=>[x0+(x1-x0)*t+n[0]*.09,wallHead-.05+y,z0+(z1-z0)*t+n[1]*.09],1.02,k,s.low)}
 stand(s,q);yield
 const {screen,things}=yard(s,q);q.print.into(group(s.sc),'Cloths');yield
 return {screens:[screen],things:[...things,...atWork(s)]}
}
// Brick houses under tiles and long sheds of sheet along the road to the south, as Western Sydney builds them.
const render=2,brick=0,sheet=6,clay=7
// The gums behind the road at the far end and on the left. In the photographs they are a closed belt, crown in crown, two and three
// deep, tallest where the hill is highest; the survey has every second one.
const lot=(i:number,k:number)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)}
// How wide each of the three grows for its height.
const wide={gum2:.81,gum3:.59,gum4:1.0}
const belt=Array.from({length:190},(_,i)=>{const u=lot(i,1),deep=lot(i,2),far=i<132,x=far?-132+262*u:-98-34*deep,z=far?-117-34*deep-9*Math.sin(u*7):-112+150*u,young=i%4===3,h=young?4.5+4.5*lot(i,3):(10.5+7.5*lot(i,3)**1.4)*(.86+.2*deep),name=young?'gum4' as const:(['gum2','gum3','gum2','gum4'] as const)[Math.floor(lot(i,4)*3.99)];
 return {kind:'olive' as const,name,x,z,h,w:h*wide[name]*(.92+.2*lot(i,5)),yaw:6.3*lot(i,6),tint:.78+.34*lot(i,7)}})
const brush=Array.from({length:110},(_,i)=>{const u=lot(i,11),h=1.3+2.2*lot(i,12);return {kind:'scrub' as const,x:-130+258*u,z:-119-26*lot(i,13)-9*Math.sin(u*7),h,w:h*1.2,yaw:6.3*lot(i,14),tint:.6+.35*lot(i,15)}})
export const sydney:Setting={fair:null,whole,land:{pit:[56,74],plants:[...belt,...brush],
 house:{kind:1,walls:[[brick,0xa06a50],[brick,0x8c5a44],[render,0xddd3bf],[brick,0xb18666]],roofs:[[clay,0x8a5140],[sheet,0x7f8b8e],[clay,0x5d4a43]],trim:[0xefece2],storey:2.8,pitch:.42},
 office:{kind:0,walls:[[render,0xe2d8c2],[sheet,0xc9cbc4]],roofs:[[sheet,0xb8bfbf]],trim:[0xe9e8e1],storey:3.6,pitch:.12}
}}
