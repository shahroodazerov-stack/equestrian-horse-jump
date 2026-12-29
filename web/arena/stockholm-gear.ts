// The fences of the week in the stadium as they stood there from 2021 to 2024: grey boxes with yellow poles, the navy watch, black
// pillars with a lantern on top, town houses in white with a purple roof, birch, the town hall in red board. Where a firm had its
// name stands that of the show, of the town or of one of our own houses. What each looks like is drawn in stockholm-forms.ts, the
// photos are listed in arenas/real/stockholm/venue.md.
import type {Gear,Tone} from './real/show-fences'
const row=(...c:number[]):Tone=>a=>c[a]
const white=0xf4f2ec,navy=0x1f3567,yellow=0xf0b51c,violet=0x7a2f86,gold=0xc99c45,blue=0x1f55a8,red=0xd2202c,leaf=0x5f9a35,pine=0x0f5a4a,ice=0xa9cdd8,black=0x17181b,bark=0xe9e6df,knot=0x4c4843,plum=0x5c3f97,aqua=0x3fa7b5,rose=0xd9527e
export const stockholmGear:Gear={
 pieces:{
  // 0061: every pole yellow from end to end.
  boxes:{form:'boxes',wing:['mark','mark'],ink:0x5d5f60,poles:()=>yellow,fill:'plank',filler:'boxes',high:.44},
  boxed:{form:'boxes',wing:['mark','mark'],ink:0x5d5f60,poles:()=>yellow,most:4},
  // 0001, 0503
  house:{form:'house',wing:['front','front'],ink:white,poles:row(violet,white,white,violet,white,violet,white,white,violet),tray:.7,most:3},
  watch:{form:'watch',wing:['ring','ring'],ink:navy,poles:row(white,navy,white,white,navy,white,white,navy,white)},
  watched:{form:'watch',wing:['ring','ring'],ink:navy,poles:row(navy,white,navy,white,white,white,navy,white,navy),fill:'plank',filler:'navy',high:.40,only:'one'},
  // 0799
  lantern:{form:'lantern',wing:['crest','crest'],ink:black,poles:()=>gold,most:3},
  // 0921
  lattice:{form:'lattice',wing:['name','name'],ink:white,poles:row(white,blue,red,white,white,white,red,blue,white),fill:'plank',filler:'blue',high:.40,only:'one'},
  laths:{form:'lattice',wing:['name','name'],ink:white,poles:row(white,blue,red,white,white,white,red,blue,white),tray:.7,most:3},
  // 0114, 0834
  slant:{form:'slant',wing:['slant','slant'],ink:white,poles:row(red,white,white,red,white,red,white,white,red)},
  league:{form:'league',wing:['hexa','hexa'],ink:white,poles:row(white,red,white,red,white,red,white,red,white)},
  // 0540, 0912
  wheel:{form:'wheel',wing:['wheel','wheel'],ink:0x4a4e52,poles:row(white,leaf,white,white,leaf,white,white,leaf,white),fill:'plank',filler:'grey',high:.48,only:'one'},
  wheels:{form:'wheel',wing:['wheel','wheel'],ink:0x4a4e52,poles:row(white,leaf,white,white,leaf,white,white,leaf,white)},
  // 0951
  rearing:{form:'rearing',wing:['horse','horse'],ink:pine,poles:row(white,pine,white,white,pine,white,white,pine,white)},
  // 0901
  ice:{form:'ice',wing:['ice','ice'],ink:ice,poles:row(red,ice,ice,ice,white,ice,ice,ice,red),fill:'plank',filler:'ice',high:.42,only:'one'},
  iced:{form:'ice',wing:['ice','ice'],ink:ice,poles:row(ice,ice,ice,white,ice,white,ice,ice,ice)},
  // 0478
  hall:{form:'hall',wing:['tower','tower'],ink:0xb3262a,poles:row(ice,ice,ice,ice,ice,ice,ice,ice,ice),fill:'wall',filler:'hall',only:'one'},
  // 0148
  splash:{form:'splash',wing:['splash','splash'],ink:white,poles:row(white,plum,white,aqua,white,yellow,white,rose,white),fill:'wall',filler:'splash',only:'one'},
  colours:{form:'splash',wing:['splash','splash'],ink:white,poles:row(white,plum,white,aqua,white,leaf,white,rose,white),only:'two'},
  // 0137: the poles are birch too, dark where a branch was.
  birch:{form:'birch',wing:['birch','birch'],ink:bark,poles:row(bark,knot,bark,bark,knot,bark,bark,knot,bark)},
  // 0877
  timber:{form:'timber',wing:['timber','timber'],ink:0x6d6a66,poles:row(0x8b8781,0x8b8781,navy,0x8b8781,0x8b8781,0x8b8781,navy,0x8b8781,0x8b8781)}
 },
 // The Grand Prix of 2022. 5 can be read on its block (0061), the house has the water before it (0001); the others are where a picture
 // from the roof shows their colour, or free.
 grand:{1:'lantern',2:'slant',3:'colours',4:'birch',5:['boxes','boxes'],6:'laths',7:'watch',8:'wheel',9:['league','league','league'],10:'rearing',11:'hall',12:'watched',13:'house'},
 rest:['watch','house','birch','boxed','wheels','slant','laths','lantern','rearing','iced','splash','lattice','league','timber','wheel','boxes','colours','ice','watched','hall'],
 number:{block:navy,ink:white,tall:1.35},firs:true,
 // The clock, the posts of the town and tubs by themselves, as on 0061, 0067, 0070, 0106 and 0137.
 stand:[['clock',-24.5,6.5],['clock',29.5,49],['totem',-34.5,38.5],['totem',22.5,4.5],['totem',-8.5,55],['tubs',-35.5,24],['tubs',34,29],['tubs',8.5,2.4],['tubs',21,55.5]],
 // Along the boards, a stride inside them, whatever the florist had over: he carries it there two pots at a time.
 beds:[[-38.4,51.5,3],[-38.5,44.2,2],[-38.3,30.6,3],[-38.4,18.5,2],[-37.6,9.2,3],[-29.5,3.2,2],[-21.8,-1.6,3],[-12.2,-3.9,2],[10.6,-3.8,3],[19.8,-1.2,2],[29.4,3.4,3],[37.2,10.2,2],[38.5,22.5,3],[38.4,35.8,2],[38.3,47.6,3],[30.5,58.8,2],[14.6,58.9,3],[-3.2,58.9,2],[-20.4,58.8,3]]
}
