// The fences of Geneva, as they stood in the ring in December 2026: pairs of deep green arches with a gold edge, two
// towers of a castle with a gate between them, marble columns with gilded horses, black panels, a tree trunk to each
// side, red figures for the hundred years of the show. The names of firms are left out: the show and its hall stand
// in their place. What each looks like is drawn in palexpo-forms.ts.
import type {Gear,Tone} from './real/show-fences'
const row=(...c:number[]):Tone=>a=>c[a],twice=(a:number,b:number)=>row(a,b,a,b,a,b,a,b,a)
const green=0x0f6b48,gold=0xffcb1a,white=0xf5f4ef,black=0x191a1c,brown=0x4a3024,red=0xc8201d,lake=0x35b3c6,violet=0x5a3b8c
const arch=row(gold,green,green,gold,green,gold,green,green,gold),bee=row(gold,gold,green,gold,gold,gold,green,gold,gold)
export const palexpoGear:Gear={
 pieces:{
  arches:{form:'arches',wing:['arch','arch'],ink:green,poles:arch,fill:'boards',board:[green,gold,green],only:'one'},
  pair:{form:'arches',wing:['arch','arch'],ink:green,poles:arch,only:'two'},
  bees:{form:'arches',wing:['arch','arch'],ink:green,poles:bee,most:4},
  castle:{form:'castle',wing:['arch','arch'],ink:0xcdbd9d,poles:twice(green,white),fill:'letters',filler:'gate',high:1.12,only:'one'},
  towers:{form:'castle',wing:['arch','arch'],ink:0xcdbd9d,poles:row(red,gold,gold,red,gold,red,gold,gold,red),most:3},
  columns:{form:'columns',wing:['arch','arch'],ink:black,poles:row(black,gold,gold,black,gold,black,gold,gold,black)},
  black:{form:'black',wing:['black','black'],ink:black,poles:row(black,white,white,black,white,black,white,white,black),fill:'arcs',filler:'name',high:.50,only:'one'},
  dark:{form:'black',wing:['black','black'],ink:black,poles:twice(white,black),only:'two'},
  trunk:{form:'trunk',wing:['arch','arch'],ink:brown,poles:row(white,red,white,red,white,red,white,red,white),most:4},
  timber:{form:'timber',wing:['arch','arch'],ink:brown,poles:row(brown,white,white,brown,white,brown,white,white,brown)},
  yellow:{form:'yellow',wing:['arch','arch'],ink:0x202124,poles:row(gold,black,gold,gold,black,gold,gold,black,gold),fill:'boards',board:[gold,black,gold],only:'one'},
  post:{form:'yellow',wing:['arch','arch'],ink:0x202124,poles:twice(gold,black),only:'two'},
  leaves:{form:'leaves',wing:['arch','arch'],ink:red,poles:row(red,red,white,red,red,red,white,red,red)},
  gable:{form:'gable',wing:['gable','gable'],ink:0x12402f,poles:row(white,green,white,white,green,white,white,green,white)},
  moon:{form:'moon',wing:['arch','arch'],ink:white,poles:row(violet,white,violet,white,white,white,violet,white,violet),fill:'plank',filler:'trough',high:.30},
  discs:{form:'discs',wing:['disc','disc'],ink:white,poles:row(white,0x4aa832,white,0x24519c,white,0x4aa832,white,0x24519c,white),fill:'boards',board:[white,0x24519c,0x4aa832]},
  hundred:{form:'hundred',wing:['black','black'],ink:black,poles:row(red,black,red,red,black,red,red,black,red),fill:'boards',board:[black,red,red],only:'one'},
  years:{form:'hundred',wing:['black','black'],ink:black,poles:row(red,black,red,red,black,red,red,black,red),only:'two'},
  lake:{form:'lake',wing:['arch','arch'],ink:lake,poles:row(lake,white,white,lake,white,lake,white,white,lake),tray:.9,most:3}
 },
 // The Grand Prix of 13 December 2026: what stood at which number, as far as the photos show it.
 grand:{1:'arches',2:'timber',3:['black','black'],4:'castle',5:'pair',6:'discs',7:'bees',8:'columns',9:['lake','lake'],10:'hundred',11:['gable','gable'],12:'leaves',13:'trunk',14:'pair',15:'moon',16:'yellow',17:'pair'},
 rest:['timber','moon','discs','pair','gable','trunk','arches','leaves','post','castle','dark','columns','bees','lake','years','towers','black','yellow','hundred'],
 number:{block:0xf4f3ee,ink:black},firs:true,
 beds:[[-23.6,-30.2,3],[24.6,-29.4,3],[17.4,57.6,3],[-17.8,58.2,3],[-26.0,44.6,2],[-26.2,17.4,2],[26.2,40.6,2],[26.3,7.4,2],[26.2,-13.2,2],[-26.1,-9.4,2],[8.2,-33.8,2],[-6.4,-33.8,2],[-2.4,58.8,2],[5.4,58.7,1]],
 stand:[['clock',14.6,29.4],['clock',-15.8,37.6],['baubles',-21.6,31.4],['cake',20.4,-9.6]]
}
