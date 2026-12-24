// Names of mares in the papers. They are not names of horses in the game, so
// that nobody meets a grandmother in the start list.
export const marePrefix='~'
export const fillies:readonly string[]=`Abendruhe Ackerwinde Adelheide Akelei Almrausch Amselruf Apfelblüte Bachstelze Birkenlicht Blaumeise Brombeere Buchenlaub Distelfee Dornbusch Edelraute Elsbeere Espenlaub Federwolke Feldrose Fingerhut Fliederduft Freesie Ginsterkatze Glockenheide Goldammer Haselnuss Heideblume Herbstzeit Himbeere Holunder Immortelle Kamille Kastanie Kleeblatt Klettrose Lavendula Lerchenau Lindenblüte Maiglocke Malve Margerite Mohnblume Nachtviole Perlgras Pfingstrose Quellwasser Ringelblume Rotbuche Schafgarbe Schleierkraut Schneeball Seerose Sommerflieder Steinnelke Sumpfdotter Tausendschön Veilchen Vogelbeere Wacholder Waldmeister Weidenkatze Wiesenknopf Zaunwinde Zitronelle Aubépine Belladone Bruyère Centaurée Clairière Digitale Églantine Fougère Giroflée Hirondelle Jonquille Lavande Libellule Marjolaine Mésange Myosotis Noisette Pâquerette Pervenche Primevère Réséda Rivière Sauterelle Tourterelle Valériane Boterbloem Dotterbloem Heideroos Kamperfoelie Klaproos Lisdodde Madelief Meidoorn Rietgors Sleutelbloem Vlinder Watermunt Wilgenkatje Bindweed Bluebell Bog_Myrtle Burnet Chaffinch Cowslip Eyebright Fennel Heartsease Honesty Ladysmock Linnet Meadow_Rue Milkwort Moonwort Pipistrelle Ragged_Robin Samphire Scabious Sea_Pink Self_Heal Silverweed Spindleberry Stitchwort Tansy Teasle Tormentil Whitethorn Wren Yellowhammer`.split(' ').map(s=>s.replace('_',' '))
// Young stallions that come into the book in later seasons, by the stud book
// that licenses them. Each country has its own idea of what a horse is called.
const list=(s:string)=>s.split(', ')
export const colts:Record<string,string[]>={
 geest:list('Tidenhuf, Taubenschlag, Tagpfau, Torfmoos, Treibholz, Turmuhr, Talwind, Tannenhäher, Tintenfass, Trittstein, Hafenlicht, Hagelkorn, Haubentaucher, Herdfeuer, Himmelsleiter, Hochmoor, Hufnagel, Hüterbube'),
 weser:list('Kaltenbach, Kahnfahrt, Karstadler, Kienspan, Kieselgrund, Klosterhof, Kreuzweg, Kupferdach, Kuckucksruf, Sandregen, Saatkrähe, Schieferdach, Schleusenwart, Senfkorn, Spätlese, Stallfunken, Steinpilz, Strandhafer'),
 bocage:list('Beaufroid, Bigarreau, Blé Noir, Bouton d’Or, Brin d’Osier, Broussaille, Buissonnier, Vagabondage, Valsonne, Vent d’Autan, Verdoyant, Verre d’Eau, Vieux Moulin, Vive Eau, Chemin Creux, Clou de Girofle, Pain Perdu, Pied Marin'),
 polder:list('Waterwolf, Weerlicht, Wierook, Winterkoning, Witlof, Woelwater, Wolkbreuk, Woudreus, Wijnrank, Duinpan, Ebstroom, Hooiberg, Kiekendief, Mistbank, Poldermolen, Schemerlamp, Stuifzand, Zandplaat'),
 liffey:list('Lantern Fly, Larch Gate, Lobster Pot, Lodging House, Lucky Heel, Lurcher, Lych Gate, Lighthouse Keeper, Ashen Key, Counting House, Dovecote, Far Paddock, Grindstone, Ironmonger, Mill Race, Orchard Wall, Penny Whistle, Turf Stack'),
 belt:list('Strandskade, Fyrtårn, Vesterlys, Stenbider, Skovsneppe, Regnbyge, Månesten, Høststorm, Klitvej, Rugbrød, Tordensky, Isfugl, Lygtemand, Bølgebryder, Kornmod, Havgus, Sivsko, Tangrose')
}

// --- Growing up -------------------------------------------------------------------
// Each measure as a share of the grown one, by age in weeks.
//
// Height: 0.82, 0.89, 0.95, 0.99 and 1 at 6, 12, 24, 36 and 48 months are the
// values that the Hanoverian and Oldenburg breeders plan with, as quoted in a
// study of 81 foals raised in France (2024). Birth, 62 to 64 per cent, comes
// from Mangalarga Marchador foals, three months from a university extension.
// Trunk: body length of the Mangalarga foals to twelve months, then ours.
// Leg: from knee to ground 93 per cent at six months, grown at one year
// (extension). Birth is ours, set so that height is half leg and half depth of
// the chest, which also gives the depth.
// Weight: 0.40, 0.56, 0.75, 0.86 and 0.92 at 6, 12, 24, 36 and 48 months, the
// same study. Birth is the usual tenth, ours.
// Head, neck and joints: no measurements found, set by eye from photographs of
// foals. A foal has a short neck, a short face and knees like doorknobs.
export type Part='height'|'leg'|'depth'|'trunk'|'neck'|'head'|'joint'|'weight'
type Curve=readonly (readonly [week:number,share:number])[]
const curve=(...c:[number,number][]):Curve=>c
export const measures:Record<Part,Curve>={
 height:curve([0,.63],[13,.73],[26,.82],[52,.89],[104,.95],[156,.99],[208,1]),
 leg:curve([0,.80],[13,.875],[26,.93],[52,.985],[78,1],[208,1]),
 depth:curve([0,.46],[13,.585],[26,.71],[52,.795],[104,.90],[156,.98],[208,1]),
 trunk:curve([0,.44],[13,.60],[26,.73],[52,.86],[104,.94],[156,.98],[208,1]),
 neck:curve([0,.50],[13,.62],[26,.72],[52,.83],[104,.93],[156,.98],[208,1]),
 head:curve([0,.58],[13,.69],[26,.77],[52,.87],[104,.95],[156,.99],[208,1]),
 joint:curve([0,.72],[13,.80],[26,.86],[52,.93],[104,.98],[156,1],[208,1]),
 weight:curve([0,.10],[13,.27],[26,.40],[52,.56],[104,.75],[156,.86],[208,.92],[260,1])
}
export const measuredIn:[string,string][]=[
 ['Growth of Hanoverian and Oldenburg warmbloods from birth to five years, European Workshop on Equine Nutrition 2024, search summary only','https://repositorio.ipsantarem.pt/entities/publication/949354e3-8f27-437e-81a0-ebf0f572818a'],
 ['Growth of Mangalarga Marchador foals from birth to twelve months, abstract','https://scielo.br/j/rbz/a/bG8W99fnC9fhfxbGzJRQXdb/abstract/?lang=en'],
 ['Estimating the mature height of a young horse, university extension','https://horses.extension.org/?p=975'],
 ['Cannon bone and leg at six months, university extension, search summary only','https://horses.extension.org/?p=954']
]

// The stages of a life. `until` says whether `to` counts weeks or calendar years.
export const ages=[
 {id:'newborn',name:'Newborn',until:'weeks',to:2},
 {id:'foal',name:'Foal at foot',until:'weeks',to:26},
 {id:'weanling',name:'Weanling',until:'weeks',to:40},
 {id:'yearling',name:'Yearling',until:'years',to:1},
 {id:'two',name:'Two-year-old',until:'years',to:2},
 {id:'three',name:'Three-year-old',until:'years',to:3},
 {id:'four',name:'Four-year-old',until:'years',to:4},
 {id:'young',name:'Young horse',until:'years',to:7},
 {id:'rising',name:'In the making',until:'years',to:9},
 {id:'prime',name:'Best years',until:'years',to:13},
 {id:'senior',name:'Experienced',until:'years',to:16},
 {id:'old',name:'Veteran',until:'years',to:19},
 {id:'field',name:'Retired',until:'years',to:99}
] as const
export const bestYears:[string,string][]=[
 ['The best years are ten to thirteen: 54 per cent of the horses in a long international study, and a review of others. A comparison of the performance of horses from the international WBFSH rankings, Animals 2026, 16, 1509','https://pmc.ncbi.nlm.nih.gov/articles/PMC13203135/'],
 ['Most horses jump their highest level at ten: 277,198 results of 3,097 Czech show jumpers, 2021, search summary only','https://starfos.tacr.cz/en/vysledky-vyzkumu/RIV%2F60460709%3A41210%2F21%3A88373']
]

// What a young horse can learn, and when. `drift` is what a good lesson adds to
// the character, at most twenty in a life. Studies agree that stroking a
// newborn changes little for later, and that forced handling makes foals avoid
// people, so the first weeks count for little here and force counts against.
// The headcollar and the leading have no last day: whoever starts late can still
// have a riding horse, only later.
export type Lesson={id:string,name:string,from:number,to?:number,after?:string[],sex?:number[],minutes:number,drift:Partial<Record<'calm'|'bold'|'careful'|'friendly'|'quick',number>>,trust:number,skill?:Partial<Record<'strength'|'stamina'|'supple'|'rideable'|'technique'|'courage',number>>}
export const lessons:readonly Lesson[]=[
 {id:'touch',name:'First contact',from:0,to:12,minutes:10,drift:{friendly:1},trust:3},
 {id:'halter',name:'First headcollar',from:2,minutes:10,drift:{calm:1},trust:3},
 {id:'follow',name:'Leading',from:4,after:['halter'],minutes:15,drift:{friendly:1,calm:1},trust:4},
 {id:'feet',name:'Picking up feet',from:6,to:60,after:['touch'],minutes:10,drift:{calm:2},trust:3},
 {id:'wean',name:'Weaning',from:24,to:36,minutes:0,drift:{calm:2,friendly:1},trust:2},
 {id:'show',name:'In-hand show',from:40,to:156,after:['follow'],minutes:30,drift:{bold:2,calm:-1},trust:3,skill:{courage:2}},
 {id:'lorry',name:'Loading',from:40,after:['follow'],minutes:30,drift:{calm:2,bold:1},trust:3},
 {id:'hack',name:'Hacking in hand',from:52,to:200,after:['follow'],minutes:40,drift:{bold:3},trust:4,skill:{courage:3}},
 {id:'loose',name:'Free jumping',from:104,to:208,minutes:20,drift:{careful:2},trust:1,skill:{technique:4,courage:2}},
 {id:'lunge',name:'Lungeing',from:140,after:['halter'],minutes:20,drift:{quick:1},trust:2,skill:{rideable:4,supple:3}},
 {id:'saddle',name:'Saddle and bit',from:148,after:['lunge'],minutes:20,drift:{calm:1},trust:2,skill:{rideable:3}},
 {id:'back',name:'Backing',from:152,after:['saddle'],minutes:15,drift:{friendly:2},trust:6,skill:{rideable:6,strength:3}},
 {id:'poles',name:'First poles',from:182,after:['back'],minutes:25,drift:{careful:1,bold:1},trust:3,skill:{technique:5,supple:4,rideable:4}},
 {id:'field',name:'Canter outside',from:190,after:['back'],minutes:35,drift:{bold:2,calm:1},trust:4,skill:{stamina:6,courage:4}},
 {id:'course',name:'Small course',from:208,after:['poles'],minutes:30,drift:{bold:1,quick:1},trust:3,skill:{technique:6,courage:4,rideable:4}}
]
export const handledIn:[string,string][]=[
 ['Neonatal handling affects durably bonding and social development, 2009. Nineteen foals: those that were handled for an hour at birth stood later and played less at six months','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2662428/'],
 ['Søndergaard and Jago: Early handling of foals, 2010, search summary only','https://agris.fao.org/search/en/providers/122535/records/65de4e44b766d82b18fd0e02'],
 ['Henry, Richard-Yris, Hausberger: Influence of various human-foal interactions, 2006, search summary only','https://hal-univ-rennes1.archives-ouvertes.fr/hal-01359878']
]

// --- What is said about a foal --------------------------------------------------
// One word for much of a thing and one for little. A note about a foal is a list
// of these, as it stands on the card of a stud farm.
type Pair=readonly [much:string,little:string]
export const traits:Record<'calm'|'bold'|'careful'|'friendly'|'quick',Pair>={
 calm:['calm','nervous'],bold:['bold','timid'],careful:['careful','careless'],friendly:['friendly','shy with people'],quick:['learns fast','learns slowly']
}
// What the trainer sees when the foal trots beside the dam.
export const gifts:Record<'strength'|'stamina'|'supple'|'rideable'|'technique'|'courage',Pair>={
 strength:['strong behind','weak behind'],stamina:['good stamina','tires early'],supple:['supple','stiff'],rideable:['easy to ride','strong-willed'],technique:['quick in front','slow in front'],courage:['brave','needs a lead']
}
export const inherited:Record<string,Pair>={
 strength:['strength','light quarters'],stamina:['stamina','little stamina'],supple:['suppleness','a stiff back'],rideable:['rideability','a strong will'],technique:['technique','a slow front leg'],courage:['courage','little courage'],
 calm:['calm','nerves'],bold:['boldness','caution'],careful:['carefulness','carelessness'],friendly:['friendliness','distance'],quick:['quickness','slowness'],stride:['a long stride','a short stride'],size:['size','small size']
}
