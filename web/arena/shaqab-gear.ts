// The fences of Al Shaqab, as they stood in the ring in February 2024 to 2026: navy boards with a steel watch as wide as
// an arm, white hollow boxes, a dhow with its sails up, black screens with holes, wheels of red tracery, gilded horses
// on violet feet. The names of firms are left out: the ground and its town stand in their place. What each looks like is
// drawn in shaqab-forms.ts, the photos are listed in arenas/real/doha/venue.md.
import type {Gear,Tone} from './real/show-fences'
const row=(...c:number[]):Tone=>a=>c[a],twice=(a:number,b:number)=>row(a,b,a,b,a,b,a,b,a)
const navy=0x14284f,white=0xf4f2ec,black=0x17181b,orange=0xf0621a,cream=0xefe3bf,red=0xc22a22,wine=0x5c142e,oak=0xc79a66,walnut=0x5a3521,gold=0xe2b93c,violet=0x2b1656,sky=0x3c8fd0,teal=0x2aa08c,forest=0x12463c,royal=0x1a4fc4,brown=0x3b2a2b,mustard=0xd9a62a,grass=0x3f9c35
// White at both ends and short bands in the middle, as most of them are painted there.
const banded=(c:number,w=white)=>row(w,w,c,w,c,w,c,w,w)
export const shaqabGear:Gear={
 pieces:{
  navy:{form:'navy',wing:['navy','navy'],ink:navy,poles:banded(navy),fill:'boards',board:[white,white,navy],only:'one'},
  watch:{form:'navy',wing:['navy','navy'],ink:navy,poles:banded(navy)},
  tall:{form:'tall',wing:['tall','tall'],ink:white,poles:row(white,white,white,navy,white,navy,white,navy,white)},
  boxes:{form:'tall',wing:['tall','tall'],ink:white,poles:row(white,white,white,navy,white,navy,white,navy,white),fill:'boards',board:[white,white,navy],only:'one'},
  bridge:{form:'bridge',wing:['navy','navy'],ink:royal,poles:row(cream,cream,royal,cream,royal,cream,royal,cream,cream),fill:'arcs',filler:'roof',high:.80,only:'one'},
  wheels:{form:'wheels',wing:['wheel','wheel'],ink:orange,poles:row(orange,orange,black,cream,orange,cream,black,orange,orange)},
  petals:{form:'petals',wing:['petals','petals'],ink:grass,poles:row(grass,gold,grass,gold,gold,grass,gold,grass,gold),fill:'arcs',filler:'half',high:.52,only:'one'},
  bloom:{form:'petals',wing:['petals','petals'],ink:grass,poles:row(red,gold,red,gold,gold,red,gold,red,gold),only:'two'},
  screen:{form:'screen',wing:['navy','navy'],ink:black,poles:row(navy,white,navy,white,navy,white,navy,white,navy),fill:'arcs',filler:'lattice',high:.46},
  screens:{form:'screen',wing:['navy','navy'],ink:black,poles:row(black,white,white,black,white,black,white,white,black),only:'two'},
  ogee:{form:'ogee',wing:['ogee','ogee'],ink:white,poles:()=>0x1f6aa8},
  orange:{form:'orange',wing:['navy','navy'],ink:orange,poles:row(orange,white,orange,white,orange,white,orange,white,orange),most:4},
  star:{form:'star',wing:['star','star'],ink:oak,poles:row(oak,oak,oak,white,oak,white,oak,oak,oak),fill:'boards',board:[oak,oak,white],only:'one'},
  stars:{form:'star',wing:['star','star'],ink:oak,poles:row(oak,oak,oak,white,oak,white,oak,oak,oak),only:'two'},
  neck:{form:'neck',wing:['neck','neck'],ink:white,poles:row(wine,white,wine,white,white,white,wine,white,wine)},
  sickle:{form:'sickle',wing:['navy','navy'],ink:white,poles:row(white,forest,white,white,forest,white,white,forest,white)},
  doors:{form:'doors',wing:['door','door'],ink:walnut,poles:row(0x9a4a24,white,0x9a4a24,0x7cc4c8,white,0x7cc4c8,0x9a4a24,white,0x9a4a24)},
  dhow:{form:'dhow',wing:['navy','navy'],ink:sky,poles:row(0xb5673a,sky,white,0xb5673a,white,sky,white,0xb5673a,sky),fill:'plank',filler:'sail',high:.34},
  tower:{form:'tower',wing:['dial','dial'],ink:0xd2502a,poles:row(teal,white,red,white,red,white,red,white,teal)},
  carved:{form:'carved',wing:['brass','brass'],ink:walnut,poles:row(walnut,cream,cream,walnut,cream,walnut,cream,cream,walnut),fill:'plank',filler:'beam',high:.40},
  riders:{form:'riders',wing:['rider','rider'],ink:brown,poles:row(brown,mustard,brown,brown,mustard,brown,brown,mustard,brown)},
  horses:{form:'horses',wing:['navy','navy'],ink:violet,poles:row(violet,white,gold,white,gold,white,gold,white,violet),tray:.8}
 },
 // The Grand Prix. The plan of the course gives the kind of every fence, the photos what stood in it.
 grand:{1:'watch',2:'stars',3:'ogee',4:'dhow',5:'horses',6:['tall','tall','tall'],7:'screen',8:'wheels',9:['neck','neck','neck'],10:'carved',11:['sickle','sickle','sickle'],12:'boxes',13:'watch'},
 rest:['watch','sickle','screen','wheels','doors','neck','petals','orange','tall','tower','riders','stars','carved','dhow','bloom','horses','screens','navy','boxes','star','bridge','ogee'],
 number:{block:white,ink:navy},firs:true,
 stand:[['clock',-20.5,-25.5],['clock',24.5,8.5],['brook',15.4,-1],['pond',-24.6,-2.4],['pond',3.4,28],['pond',4.2,-36],['tubs',-3.6,-16],['tubs',22.6,-41],['tubs',.4,16]],
 beds:[[-34.6,-4.5,2],[-34.8,40.5,3],[35.4,-41.2,2],[35.6,13.4,3],[18.2,56.8,2],[-24.8,56.6,2],[8.6,-56.6,2],[-13.4,-56.8,3]]
}
