// The fences in Bercy, one after the other as they stood on 2 December 2026: black panels with the red mark, panels
// with red arches, red ones, a dark red wall, a wall of letters, a plain white fence over blue water. The names of
// firms are left out. In their place stands the name of the hall, of the show or of the town.
import type {Gear,Tone} from './real/show-fences'
const red=0xd8301e,black=0x17181a,white=0xf6f4ee
const row=(...c:number[]):Tone=>a=>c[a]
const checked=row(white,black,white,black,white,black,white,black,white),rings=row(white,red,white,red,white,red,white,red,white),dark=row(black,red,black,red,black,red,black,red,black),mixed=row(white,black,white,white,red,white,white,black,white),wine=row(red,red,white,red,red,red,white,red,red),plain:Tone=()=>white
export const bercyGear:Gear={
 pieces:{
  opening:{wing:['hall','hall'],ink:black,poles:mixed,fill:'arcs',high:.52,most:3},
  mark:{wing:['mark','mark'],ink:black,poles:rings,fill:'arcs',high:.46,most:3},
  // The same wings again and again, and never the same thing between them.
  second:{wing:['mark','mark'],ink:black,poles:checked,most:3},
  panel:{wing:['mark','mark'],ink:black,poles:rings,fill:'wall',face:'wall',only:'one'},
  dark:{wing:['mark','mark'],ink:black,poles:dark,fill:'plank',high:.16},
  crimson:{wing:['red','red'],ink:0xb3201a,poles:wine,fill:'arcs',high:.46,most:3},
  town:{wing:['town','town'],ink:0xb3201a,poles:wine,only:'one'},
  arches:{wing:['arch','round'],round:true,ink:black,poles:rings},
  over:{wing:['arch','round'],round:true,ink:black,poles:rings,tray:.85,most:3},
  wall:{wing:['side','side'],block:.34,ink:0x5d1716,poles:plain,fill:'wall',face:'wall',only:'one'},
  letters:{wing:['bare','bare'],block:.34,ink:black,poles:plain,fill:'letters',face:'letters',high:1.02,only:'one'},
  boards:{wing:['side2','side2'],ink:black,poles:dark,fill:'boards',only:'one'},
  last:{wing:['side2','side2'],ink:black,poles:mixed},
  water:{wing:['white','white'],ink:black,poles:plain,tray:.85,most:3}
 },
 grand:{1:'opening',2:'second',3:['dark','mark'],4:'water',5:'dark',6:'crimson',7:'wall',8:['arches','arches','arches'],9:'boards',10:'over',11:'town',12:['mark','panel'],13:'last'},
 rest:['opening','arches','crimson','water','dark','wall','second','boards','town','over','last','mark'],
 // The wall of letters stood between the lines and nobody jumped it.
 aside:[['letters',-2.5,-.7,Math.PI/2]],
 number:{block:0xe02a1f,ink:white},green:true,
 beds:[[-4.3,50,6],[-17.6,-3.9,3],[-8.9,58.7,3],[15.6,52.6,3],[-17.7,19.5,2]]
}
