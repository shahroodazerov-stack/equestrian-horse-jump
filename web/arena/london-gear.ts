// The fences of the South Grounds as they stood there between 2017 and 2025: the navy watch, sentry boxes with a guardsman on the
// back wall, red kiosks, black cabs, the clock tower beside the bridge, arches of box, turquoise laths. The names of firms are left
// out: the town and houses of our own stand in their place. What each looks like is drawn in london-forms.ts, the photos are listed
// in arenas/real/london/venue.md.
import type {Gear,Tone} from './real/show-fences'
const row=(...c:number[]):Tone=>a=>c[a]
const navy=0x233763,white=0xf4f2ec,black=0x17181b,red=0xc7262a,wine=0x86202c,teal=0x4fb0b4,aqua=0x3fb9bd,sand=0xc9a36a,green=0x3f7a55,grey=0x66788a,gold=0xe0b53a,orange=0xe2701f,violet=0x7a5fb0,rose=0xdb8ea6,brown=0x4b3a26,sky=0x9cc6d8
// White with short bands near both ends and in the middle, as nearly all of them are painted here.
const banded=(c:number,w=white)=>row(w,c,w,w,c,w,w,c,w)
export const londonGear:Gear={
 pieces:{
  watch:{form:'disc',wing:['ring','ring'],ink:navy,poles:banded(navy)},
  ring:{form:'ring',wing:['ring','ring'],ink:navy,poles:row(white,navy,white,white,white,white,white,navy,white),fill:'plank',face:'cap',high:.20},
  hex:{form:'hex',wing:['hex','hex'],ink:navy,poles:banded(navy)},
  league:{form:'league',wing:['league','league'],ink:red,poles:row(red,white,red,white,red,white,red,white,red)},
  hedge:{form:'hedge',wing:['ring','ring'],ink:green,poles:row(rose,white,rose,white,rose,white,rose,white,rose),fill:'plank',filler:'hedge',high:.46,only:'one'},
  ribs:{form:'ribs',wing:['slab','slab'],ink:teal,poles:row(teal,white,teal,white,teal,white,teal,white,teal)},
  slabs:{form:'slab',wing:['slab','slab'],ink:sky,poles:row(white,sky,white,white,sky,white,white,sky,white)},
  farrier:{form:'farrier',wing:['sign','sign'],ink:wine,poles:row(wine,white,wine,white,white,white,wine,white,wine),fill:'arcs',filler:'arch',high:.74,only:'one'},
  farriers:{form:'farrier',wing:['sign','sign'],ink:wine,poles:row(wine,white,wine,white,white,white,wine,white,wine),only:'two'},
  cabs:{form:'cabs',wing:['cab','cab'],ink:black,poles:row(black,white,gold,white,white,white,gold,white,black)},
  kiosk:{form:'kiosk',wing:['tel','tel'],ink:red,poles:row(red,white,red,white,red,white,red,white,red)},
  sentry:{form:'sentry',wing:['guard','guard'],ink:grey,poles:row(grey,white,red,grey,red,grey,red,white,grey)},
  guard:{form:'guard',wing:['guard','guard'],ink:navy,poles:row(white,black,white,black,red,black,white,black,white),tray:.8},
  tower:{form:'tower',wing:['shaft','shaft'],ink:green,poles:row(sand,green,white,green,white,green,white,green,sand),fill:'arcs',filler:'bridge',high:.78,only:'one'},
  rose:{form:'rose',wing:['rose','rose'],ink:white,poles:row(green,white,red,white,green,white,red,white,green)},
  fret:{form:'fret',wing:['ring','ring'],ink:white,poles:()=>red},
  lattice:{form:'lattice',wing:['ring','ring'],ink:aqua,poles:row(white,aqua,white,white,aqua,white,white,aqua,white)},
  heads:{form:'heads',wing:['head','head'],ink:navy,poles:row(navy,white,white,navy,white,navy,white,white,navy),fill:'arcs',filler:'wave',high:.42,only:'one'},
  horns:{form:'horns',wing:['ring','ring'],ink:black,poles:row(black,gold,black,gold,black,gold,black,gold,black)},
  scrolls:{form:'scrolls',wing:['ring','ring'],ink:red,poles:row(red,white,red,white,red,white,red,white,red)},
  twist:{form:'twist',wing:['marble','marble'],ink:orange,poles:row(violet,white,aqua,white,orange,white,violet,white,gold)},
  roofs:{form:'roofs',wing:['sky','sky'],ink:0x14313d,poles:row(orange,white,0x2a8f86,white,orange,white,0x2a8f86,white,orange)},
  shields:{form:'shields',wing:['shield','shield'],ink:brown,poles:row(brown,sand,brown,sand,brown,sand,brown,sand,brown),tray:.8}
 },
 // The Grand Prix: 2 and 8 can be read on their blocks in the photos (0001, 0477), and so can the watch in the third part of the treble.
 grand:{1:'hedge',2:'twist',3:'heads',4:'sentry',5:'tower',6:'kiosk',7:'farrier',8:'ribs',9:['watch','watch','watch'],10:['cabs','cabs'],11:'scrolls',12:'slabs',13:'watch'},
 rest:['watch','sentry','rose','kiosk','slabs','horns','hex','cabs','ribs','farrier','league','twist','guard','lattice','ring','hedge','scrolls','fret','tower','roofs','shields','heads','farriers'],
 number:{block:navy,ink:white,tall:1.55},firs:true
}
