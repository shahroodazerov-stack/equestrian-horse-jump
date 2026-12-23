// The colours of horses as they are inherited. Everything a breeder can test
// for is a real gene with its real rules, and each row names the paper it was
// taken from. What science has not found yet is marked as ours.
import {coats,type Coat,type CoatId} from '../coats'

// Where the numbers come from. Every address was opened on 23 December 2026.
export const papers={
 breeds:['Breed distribution and allele frequencies of base coat color, dilution, and white patterning variants across 28 horse breeds, Genes 2022, 13, 1641, tables S3 and S4','https://pmc.ncbi.nlm.nih.gov/articles/PMC9498372/'],
 cream:['Mariat, Taourit, Guérin: A mutation in the MATP gene causes the cream coat colour in the horse, Genet Sel Evol 2003, 35, 119','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2732686/'],
 dun:['OMIA 001972-9796, after Imsland and others, Nat Genet 2016, 48, 152 and Adalsteinsson 1978','https://omia.org/OMIA001972/9796/'],
 grey:['An intronic copy number variation in Syntaxin 17 determines speed of greying and melanoma incidence in Grey horses, 2024','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11362437/'],
 greying:['Curik and others: Complex inheritance of melanoma and pigmentation of coat and skin in Grey horses, PLoS Genet 2013, e1003248, table 1','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3567150/'],
 roan:['Voß and others: Coat color roan shows association with KIT variants and no evidence of lethality in Icelandic horses, Genes 2020, 11, 680','https://pmc.ncbi.nlm.nih.gov/articles/PMC7348759/'],
 roanOmia:['OMIA 001216-9796, roan','https://omia.org/OMIA001216/9796/'],
 silver:['Brunberg and others: A missense mutation in PMEL17 is associated with the Silver coat color in the horse, BMC Genet 2006, 7, 46','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1617113/'],
 white:['Haase and others: Accumulating mutations at the KIT and MITF loci are major determinants of white markings in Franches-Montagnes horses, PLoS One 2013','https://pmc.ncbi.nlm.nih.gov/articles/PMC3787084/'],
 shade:['An independent locus upstream of ASIP controls variation in the shade of the bay coat colour in horses, Genes 2020, 11, 606, abstract','https://madbarn.com/research/an-independent-locus-upstream-of-asip-controls-variation-in-the-shade-of-the-bay-coat-colour-in-horses'],
 legs:['Encina and others: The role of genetic and environmental factors in white leg markings, Pura Raza Española, Life 2025, 15, 1661','https://pmc.ncbi.nlm.nih.gov/articles/PMC12653778/'],
 frame:['Incidence of the endothelin receptor B mutation that causes lethal white foal syndrome in white-patterned horses, 2001, abstract','https://madbarn.com/research/incidence-of-the-endothelin-receptor-b-mutation-that-causes-lethal-white-foal-syndrome-in-white-patterned-horses'],
 wffs:['Distribution of the warmblood fragile foal syndrome type 1 mutation (PLOD1 c.2032G>A) in different horse breeds, Genes 2020, 11, 1518, table 1','https://mdpi.com/2073-4425/11/12/1518'],
 lost:['Aurich and others: Characterization of abortion, stillbirth and non-viable foals homozygous for the warmblood fragile foal syndrome, Anim Reprod Sci 2019, abstract','https://madbarn.com/research/characterization-of-abortion-stillbirth-and-non-viable-foals-homozygous-for-the-warmblood-fragile-foal-syndrome']
} as const satisfies Record<string,readonly [string,string]>
export type Paper=keyof typeof papers

// One letter to an allele, so that a horse fits into a short line. `n` is the
// plain form everywhere, and the first form named wins over the later ones.
export type Locus={
 id:string,name:string,gene:string,chromosome:number
 alleles:string            // strongest first
 rule:'dominant'|'recessive'|'incomplete'
 says:string               // what a breeder would say
 paper:Paper[],ours?:string // what is not in the paper
}
export const loci:readonly Locus[]=[
 {id:'E',name:'Extension',gene:'MC1R',chromosome:3,alleles:'Ee',rule:'dominant',says:'E allows black hair. Two e make a chestnut, whatever else is there.',paper:['breeds'],ours:'The rare second chestnut allele, e with a, is counted as e.'},
 {id:'A',name:'Agouti',gene:'ASIP',chromosome:22,alleles:'Aa',rule:'dominant',says:'A keeps black to the points, which makes a bay. Two a leave the horse black.',paper:['breeds']},
 {id:'C',name:'Cream',gene:'SLC45A2',chromosome:21,alleles:'Cn',rule:'incomplete',says:'One copy turns chestnut to palomino and bay to buckskin, and hides in a black. Two copies give cream with blue eyes.',paper:['cream','breeds'],ours:'Pearl, on the same gene, is not in the game. It is a colour of Iberian horses.'},
 {id:'D',name:'Dun',gene:'TBX3',chromosome:8,alleles:'Dud',rule:'dominant',says:'D dilutes the body and leaves the eel stripe. u keeps a faint stripe without dilution, d neither.',paper:['dun','breeds']},
 {id:'G',name:'Grey',gene:'STX17',chromosome:25,alleles:'GSn',rule:'incomplete',says:'Every grey has a grey parent. G is born dark and white at about ten. S, the slow form, first shows at five to seven and never turns white.',paper:['grey','greying','breeds']},
 {id:'K',name:'White patterns',gene:'KIT',chromosome:3,alleles:'TRWn',rule:'dominant',says:'T is tobiano, R roan, W the small white of W20 that adds to face and legs.',paper:['roan','roanOmia','white','breeds'],ours:'Roan and tobiano are treated as forms of one gene. Both lie at KIT, and the exact change behind roan is still not known.'},
 {id:'Z',name:'Silver',gene:'PMEL',chromosome:6,alleles:'Zn',rule:'dominant',says:'Bleaches black hair, mane and tail most. A chestnut carries it unseen.',paper:['silver','breeds']},
 {id:'F',name:'Flaxen',gene:'not known',chromosome:0,alleles:'nf',rule:'recessive',says:'Two f give a chestnut a pale mane.',paper:[],ours:'No gene has been found. Treated here as one recessive gene, which is how it looks in families.'},
 {id:'O',name:'Frame',gene:'EDNRB',chromosome:17,alleles:'On',rule:'dominant',says:'One copy adds white to the face. Two copies are lethal white. Test before covering.',paper:['frame','breeds'],ours:'The frame pattern itself cannot be drawn yet. A carrier shows a white face.'},
 {id:'P',name:'WFFS',gene:'PLOD1',chromosome:2,alleles:'nP',rule:'recessive',says:'One copy means nothing for the horse. Two copies end the pregnancy or the foal cannot live. Test before covering.',paper:['wffs','lost']}
]
// Extension and KIT share chromosome 3 and travel together more often than
// not. The linkage is published, the distance was not to be found, so this
// share of crossings is ours.
export const apart=.2

// What no laboratory can test. Each runs from 0 to 99 with 50 in the middle,
// is inherited in the way of height or speed, and is ours. `herits` is the
// share that comes from the parents.
export type Shade={id:string,name:string,herits:number,spread:number,says:string,paper:Paper[],ours:string}
export const shades:readonly Shade[]=[
 {id:'dark',name:'Shade',herits:.7,spread:16,says:'Bright or dark within the same colour: seal brown and liver chestnut are at the top of it.',paper:['shade'],ours:'A region beside Agouti is known to darken bays. Nobody knows how much, and the shade of chestnuts is open.'},
 {id:'dapples',name:'Dapples',herits:.5,spread:16,says:'Dapples in a dark coat.',paper:[],ours:'No gene known. Feed and season do as much.'},
 {id:'pace',name:'Pace of greying',herits:.57,spread:16,says:'How early a grey turns white.',paper:['greying'],ours:''},
 {id:'flecks',name:'Flecks',herits:.4,spread:16,says:'Rust-coloured flecks in a white coat, far more often with one copy of grey than with two.',paper:['greying'],ours:''},
 {id:'white',name:'White on face and legs',herits:.55,spread:16,says:'More in chestnuts than in bays, more behind than in front.',paper:['white','legs'],ours:'Seven known places in the blood explain half of it. Here they are one number.'}
]

// How much less white a breed wears, on the scale of the shade `white`. Of 38,825
// Spanish horses 17.9 and 14.5 per cent have white on the near and off hind leg,
// 5.3 and 4.6 on the fore legs and 1.25 on all four. For the others nothing was
// found, and they are ours.
export const plainer:Partial<Record<Kind,number>>={iberian:-13}

// How often each form occurs. The warmblood row is the mean of Hanoverian,
// Dutch and Oldenburg horses after relatives were taken out, the iberian row
// that of Andalusian, Pura Raza Española and Lusitano, the pony row that of
// Connemara and Welsh, the american row that of Quarter and Paint Horse.
// Tested horses are not a fair sample: people test where they hope or fear.
// Forms that no paper counts are marked in `guessed`.
export const kinds=['warmblood','thoroughbred','iberian','pony','american'] as const
export type Kind=(typeof kinds)[number]
export const common:Record<Kind,Record<string,number>>={
 warmblood:   {e:.384,a:.466,C:.015,D:0,   u:.181,G:.069,S:.002,T:.015,R:.002,W:.254,Z:.005,f:.18,O:0,   P:.063},
 thoroughbred:{e:.540,a:.240,C:.068,D:0,   u:.170,G:.109,S:.001,T:0,   R:.001,W:.340,Z:0,   f:.10,O:.030,P:.012},
 iberian:     {e:.284,a:.463,C:.309,D:.019,u:.715,G:.145,S:.001,T:.002,R:.001,W:.027,Z:.002,f:.12,O:.002,P:0},
 pony:        {e:.502,a:.437,C:.340,D:.020,u:.124,G:.150,S:.042,T:.003,R:.020,W:.197,Z:.007,f:.25,O:0,   P:0},
 american:    {e:.609,a:.481,C:.165,D:.094,u:.222,G:.039,S:.001,T:.039,R:.040,W:.157,Z:.001,f:.25,O:.026,P:0}
}
export const counted:Record<Kind,number>={warmblood:99,thoroughbred:66,iberian:317,pony:154,american:4207}
export const guessed=['S','R','f'] as const

// The lightness of a grey through its life, in the units of the paper (0 black,
// 100 white). Two copies of G stand at 70 with seven years and gain 5.9 a
// year. One copy is 13.8 behind. Horses of the same age and blood differ by 10
// either way, which is what `pace` holds. For the slow form the paper gives
// words and no numbers: first hairs at five to seven, dappled at about 15.
export const grey={at7:70.15,year:5.88,single:-13.78,spread:9.96,slow:{first:6,at15:52,year:2.6,double:8,most:70},
 // Below the first a grey wears the colour it was born with. These limits are ours.
 steel:32,dapple:52,white:74}
// Flecks on a scale from 0 to 5: about 0.4 at seven years with two copies, and
// 1.36 more with one.
export const fleck={double:.39,single:1.36,spread:.62,shown:1.9}

// Colours that the 23 lack. `like` is what stands in for each until Horse has
// joined them: `coats` in content/coats.ts takes these rows as they are.
export type NewCoat=Coat&{like:CoatId}
const cream=coats.cremello.hair,ink=coats.black.hair,pale:Coat['hair']={mane:0x9a9388,streak:0xcfc8b8,tip:0xe8e0cd,tail:[0xb3aa9a,0x8f877b,0xc2b9a7,0xd2c9b6,0x7e776e,0xa29a8c],silver:true}
export const moreCoats={
 perlino:{like:'cremello',label:'Perlino',group:'Dun and cream',coat:[.640,.535,.385],pale:[.690,.605,.475],dark:[.470,.315,.180],points:.7,mealy:.6,gloss:.85,sheen:.2,hair:{...cream,mane:0xb8a07c,streak:0xd8c09a}},
 smokycream:{like:'cremello',label:'Smoky cream',group:'Dun and cream',coat:[.600,.505,.385],pale:[.660,.580,.470],dark:[.500,.385,.270],points:.6,mealy:.5,gloss:.85,sheen:.2,hair:{...cream,mane:0xb5a48a}},
 smoky:{like:'black',label:'Smoky black',group:'Black and grey',coat:[.0190,.0125,.0092],pale:[.062,.034,.019],dark:[.0100,.0080,.0072],points:1,mealy:.9,gloss:1.05,sheen:.07,hair:{...ink,tip:0x5a3d2a}},
 silver:{like:'liver',label:'Silver dapple',group:'Silver',coat:[.052,.036,.027],pale:[.135,.096,.070],dark:[.040,.030,.025],points:.8,mealy:.7,gloss:1.02,sheen:.12,dapple:[.9,.6,.3],hair:pale},
 silverbay:{like:'flaxen',label:'Silver bay',group:'Silver',coat:[.170,.058,.0195],pale:[.310,.140,.058],dark:[.050,.037,.030],points:.9,mealy:.8,gloss:1.02,sheen:.18,hair:pale},
 reddun:{like:'dun',label:'Red dun',group:'Dun and cream',coat:[.330,.170,.082],pale:[.500,.330,.200],dark:[.130,.048,.020],points:.7,mealy:.9,gloss:.78,sheen:.18,line:1,hair:{mane:0x6b3a20,streak:0xb07a4c,tip:0xcfa06c,tail:[0x7f4a2b,0x653519,0x935b37,0xa87549,0x532a16,0x74412a]}},
 dunbuckskin:{like:'dun',label:'Dunskin',group:'Dun and cream',coat:[.420,.275,.135],pale:[.600,.450,.285],dark:[.050,.032,.021],points:.9,mealy:.9,gloss:.8,sheen:.18,line:1,hair:coats.dun.hair},
 foalbay:{like:'bright',label:'Bay foal',group:'Foal',coat:[.190,.098,.047],pale:[.390,.270,.170],dark:[.085,.056,.040],points:.45,mealy:1,gloss:.6,sheen:.24,hair:{mane:0x2a1d17,streak:0x5a3c28,tip:0x8f6a4a,tail:[0x4a3022,0x2f201a,0x5c4130,0x745640,0x271a15,0x3a281e]}},
 foalblack:{like:'black',label:'Black foal',group:'Foal',coat:[.064,.050,.042],pale:[.165,.135,.110],dark:[.036,.029,.026],points:.6,mealy:1,gloss:.55,sheen:.2,hair:{mane:0x231d1b,streak:0x43352c,tip:0x6d5646,tail:[0x352a25,0x241d1b,0x43372f,0x564539,0x1e1918,0x2c2422]}},
 foalchestnut:{like:'chestnut',label:'Chestnut foal',group:'Foal',coat:[.235,.098,.040],pale:[.420,.250,.140],dark:[.190,.085,.040],points:.4,mealy:1,gloss:.6,sheen:.24,hair:{...coats.chestnut.hair,tip:0xd29a68}}
} as const satisfies Record<string,NewCoat>
export type NewCoatId=keyof typeof moreCoats
// Weeks after which the first coat has gone. Ours, from what breeders say.
export const shed=16
