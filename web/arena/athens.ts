// Athens: the main ring of the equestrian centre at Markopoulo, half an hour east of the city, built in fields of olives and vines for
// the summer of 2004 and used every July since the show came back. Grass in a hollow, one great stand bent round its right side, dry
// banks on the left. Every measure comes from an aerial picture and four photographs (arenas/real/athens/venue.md).
import {group} from '../mesh'
import {grounds} from './athens-bank'
import {Signs} from './athens-signs'
import {stand} from './athens-stand'
import {yard} from './athens-yard'
import type {Setting} from './places'
import {atWork} from './real/crew'
import type {Built,Stage} from './real/stage'

function* whole(s:Stage):Generator<undefined,Built,undefined>{
 const q=new Signs();grounds(s);yield
 stand(s);yield
 const screen=yard(s,q);q.print.into(group(s.sc),'Boards and cloths');yield
 return {screens:[screen],things:atWork(s)}
}
// Stables under red tiles, offices and houses in pale render, as they stand between the olive groves of the Mesogeia.
const render=2,clay=7,sheet=6,gravel=9
// Evergreen shrubs that nobody has clipped since they were planted: a wall of them between the judges' house and the screen, and a
// second lot at the far corner of it.
const wild=(seed:number)=>{const q=Math.sin(seed*91.7)*43758.5453;return q-Math.floor(q)}
const thicket=(x0:number,x1:number,z:number,tall:number)=>Array.from({length:Math.round((x1-x0)/1.05)*2},(_,i)=>{const a=wild(i+x0),b=wild(i*3.1+x1),h=tall*(.80+.34*a)*(i%2?1.06:.88);return {kind:'scrub' as const,name:'hazel0',x:x0+.525*i+.5*b,z:z+(i%2?1.15:0)+.3*a,h,w:h*(.62+.22*b),yaw:6.283*b,tint:.36+.12*a}})
// The row on the terrace behind the judges' house, one by one from the photograph of 2021: cypresses that nobody clips, open and ragged,
// with bare stems below. The survey had a hundred neat ones there.
const row:readonly (readonly [x:number,h:number,w:number])[]=[[30.4,8.9,5.2],[32.2,7.9,3.6],[28.4,7.6,4.4],[27.1,6.4,3.4],[25.7,9,3.8],[23.6,9.1,4.9],[22.2,6.2,2.8],[20.9,9.4,2.3],[15.7,8.4,2.6],[13.9,7.7,1.9],[9.1,7.9,1.6],[8,7.6,1.5],[6,7.8,2.1],[4.5,7.5,1.5],[2.5,9.4,2.1],[1.1,9,2.2],[-2.2,10.3,2.9],[-3.5,7.2,1.9],[-5.2,6.6,1.8],[-6.4,5.9,1.6],[-8.9,8.5,2.5],[-11.1,5.2,1.7],[-13.5,8.7,2.4],[-15,9.7,2.3],[-19.1,10.3,2.9],[-23.1,9,2.4],[-25.2,9.4,2.6],[-29.3,8.1,2],[-31,8.7,2.2],[-32.9,11.1,3.3],[-36.4,8.9,2.2],[-38.2,10.8,2.7],[-41,9.8,2.5],[-42.4,11.7,2.9],[-46.1,12,4.6],[-50.8,5.7,2.6]]
// What grows round the square, from the air: olives gone wild with lentisk under them in plots, a hedge along the road to the stables, single trees between the
// parked cars. All of it low, four or five metres, and so close that no trunk shows.
const plots:readonly (readonly [x0:number,x1:number,z0:number,z1:number,n:number,h:number])[]=[[8,34,-240,-158,26,4.6],[34,72,-235,-172,24,4.8],[-98,-58,-258,-205,26,5],[62,108,-128,-96,16,2.8],[205,262,-250,-140,34,6.2],[-104,-86,-104,-8,24,3.9],[-168,-104,-22,2,18,4.2],[88,150,-250,-196,14,3.9]]
const low_=plots.flatMap(([x0,x1,z0,z1,n,h],p)=>Array.from({length:n},(_,i)=>{const a=wild(i*3.7+p*41),b=wild(i*8.3+p*17),d=wild(i*1.9+p*29),H=h*(.66+.62*d);return i%4===3?{kind:'scrub' as const,name:'hazel0',x:x0+(x1-x0)*a,z:z0+(z1-z0)*b,h:H*.62,w:H*(.85+.3*a),yaw:6.283*b,tint:.40+.14*a}:{kind:'olive' as const,name:'olive'+i%4,x:x0+(x1-x0)*a,z:z0+(z1-z0)*b,up:-.18*H,h:H*1.16,w:H*(1.02+.34*b),yaw:6.283*a,tint:.3+.4*d,dye:[.54+.16*a,.53+.14*a,.38+.12*a] as [number,number,number]}}))
export const athens:Setting={fair:null,whole,land:{
 // Behind the row the square is empty as far as the hall: the olives of the survey stood in the middle of it.
 keep:(x,z,h)=>!(h===0&&z>84&&z<152&&x>-62&&x<40),
 // Olives that were cut back to the ground and came up as bushes, on the bed between the two walls.
 plants:[...low_,...([[18.9,4.9,4.7],[11.4,5,4.6],[2.5,5.1,4.4],[-22,4.8,5.2],[-9.5,3.6,3.6]] as const).flatMap(([x,h,w],i)=>[0,1,2,3].map(k=>{const r=wild(i*4+k),low=k>1;return {kind:'olive' as const,name:k%2?'olive2':'olive3',x:x+(low?(k===2?-.27:.27)*w:(k?.17:-.15)*w),z:84.5+.35*(k%2)-(low?.35:0),at:low?1.9:1.45,h:low?h*.62+1:h+1.75-.5*k,w:w*(low?.52:.60),yaw:2*i+2.6*k,tint:.3+.4*r,dye:[.50,.455,.33] as [number,number,number]}})),
  // A tree of their own, grown for this row: narrow spikes one above the other with sky between them, a bare foot.
  ...row.map(([x,h,w],i)=>{const a=wild(i*5),b=wild(i*9.7);return {kind:'cypress' as const,name:h/w>4.6?'cypress10':i%2?'cypress9':'cypress8',x,z:87.1+1.1*a,at:4.62,h:h+.1,w:w*(1.30+.30*b),yaw:6.283*b,tint:.84+.22*a,dye:[1.30,1.12,.62] as [number,number,number]}}),
  // Low ones between them hide the trunks, as in the photograph.
  ...row.filter((_,i)=>i%3!==1).map(([x,h,w],i)=>{const a=wild(i*3.3+1),b=wild(i*7.1);return {kind:'cypress' as const,name:i%2?'cypress9':'cypress8',x:x+(i%2?-.8:.8)*(.7+.5*b),z:86.6+.9*b,at:4.3,h:h*(.36+.28*a),w:w*(.80+.3*b),yaw:6.283*a,tint:.74+.20*b,dye:[1.30,1.12,.62] as [number,number,number]}}),
  // Behind the row a second one, lower and in its shade: from the stand it is one dark hedge with spikes.
  ...Array.from({length:34},(_,i)=>{const a=wild(i*2.7+5),b=wild(i*6.1+2),h=4.3+3.4*a;return {kind:'cypress' as const,name:i%3?'cypress8':'cypress9',x:-46+2.27*i+1.3*b,z:88.7+1.2*b,at:4.4,h,w:h*(.40+.16*b),yaw:6.283*a,tint:.5+.2*b,dye:[1.05,.92,.52] as [number,number,number]}}),
  // Where the wall turns by the way in they hang over it, and beside the screen two old ones are green to the ground.
  ...([[30.8,86.2,3.2,5.6,3.4],[27.6,86,3.2,5,3],[23.3,85.1,2.9,6.9,3.2],[21.9,85.2,2.9,4.6,2.4],[-31.4,66.8,0,9.6,5.4],[-34.4,67.4,0,8.2,4.8],[-32.9,65.9,0,5.2,4.6]] as const).map(([x,z,at,h,w],i)=>({kind:'cypress' as const,name:'cypress8',x,z,at,h,w,yaw:1.9*i,tint:.80,dye:[1.30,1.12,.62] as [number,number,number]})),
  ...thicket(-16.4,-5.7,64.5,4.3),...thicket(-34.5,-30.5,64.4,4.2)],
 house:{kind:1,walls:[[render,0xe2d5b8],[render,0xd6c39c],[render,0xe6dcc6]],roofs:[[clay,0x8c837a],[gravel,0xc2b7a2],[clay,0x7d746e]],trim:[0xf4f1e6],storey:3,pitch:.34},
 barn:{kind:6,walls:[[render,0xddd0b4]],roofs:[[clay,0x87695a]],trim:[0xe2dac6],storey:6,pitch:.34},
 office:{kind:0,walls:[[render,0xe9e6dc]],roofs:[[sheet,0xc6c8c4]],trim:[0xf1efe8],storey:3.8,pitch:.1}
}}
