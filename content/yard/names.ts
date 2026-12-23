// Names of mares in the papers. They are not names of horses in the game, so
// that nobody meets a grandmother in the start list.
export const marePrefix='~'
export const fillies:readonly string[]=`Abendruhe Ackerwinde Adelheide Akelei Almrausch Amselruf Apfelblüte Bachstelze Birkenlicht Blaumeise Brombeere Buchenlaub Distelfee Dornbusch Edelraute Elsbeere Espenlaub Federwolke Feldrose Fingerhut Fliederduft Freesie Ginsterkatze Glockenheide Goldammer Haselnuss Heideblume Herbstzeit Himbeere Holunder Immortelle Kamille Kastanie Kleeblatt Klettrose Lavendula Lerchenau Lindenblüte Maiglocke Malve Margerite Mohnblume Nachtviole Perlgras Pfingstrose Quellwasser Ringelblume Rotbuche Schafgarbe Schleierkraut Schneeball Seerose Sommerflieder Steinnelke Sumpfdotter Tausendschön Veilchen Vogelbeere Wacholder Waldmeister Weidenkatze Wiesenknopf Zaunwinde Zitronelle Aubépine Belladone Bruyère Centaurée Clairière Digitale Églantine Fougère Giroflée Hirondelle Jonquille Lavande Libellule Marjolaine Mésange Myosotis Noisette Pâquerette Pervenche Primevère Réséda Rivière Sauterelle Tourterelle Valériane Boterbloem Dotterbloem Heideroos Kamperfoelie Klaproos Lisdodde Madelief Meidoorn Rietgors Sleutelbloem Vlinder Watermunt Wilgenkatje Bindweed Bluebell Bog_Myrtle Burnet Chaffinch Cowslip Eyebright Fennel Heartsease Honesty Ladysmock Linnet Meadow_Rue Milkwort Moonwort Pipistrelle Ragged_Robin Samphire Scabious Sea_Pink Self_Heal Silverweed Spindleberry Stitchwort Tansy Teasle Tormentil Whitethorn Wren Yellowhammer`.split(' ').map(s=>s.replace('_',' '))
// Young stallions that come into the book in later seasons, by the letter of
// their sire. Every other breeder of the country names them like this.
const list=(s:string)=>s.split(', ')
export const colts:Record<string,string[]>={
 T:list('Tidenhuf, Taubenschlag, Tagpfau, Torfmoos, Treibholz, Turmuhr, Talwind, Tannenhäher, Tintenfass, Trittstein'),
 H:list('Hafenlicht, Hagelkorn, Haubentaucher, Herdfeuer, Himmelsleiter, Hochmoor, Holzapfel, Hopfengold, Hufnagel, Hüterbube'),
 K:list('Kaltenbach, Kahnfahrt, Karstadler, Kienspan, Kieselgrund, Klosterhof, Kreuzweg, Kupferdach, Kuckucksruf, Küstennebel'),
 S:list('Sandregen, Saatkrähe, Schieferdach, Schleusenwart, Seefahrer, Senfkorn, Spätlese, Stallfunken, Steinpilz, Strandhafer'),
 B:list('Beaufroid, Bigarreau, Blé Noir, Boisjoli, Bonne Aventure, Bouton d’Or, Brasero, Brin d’Osier, Broussaille, Buissonnier'),
 V:list('Vagabondage, Valsonne, Vent d’Autan, Verdoyant, Verre d’Eau, Vieux Moulin, Villanelle, Vive Eau, Voltigeur, Voyou'),
 W:list('Waterwolf, Weerlicht, Westkapel, Wierook, Winterkoning, Witlof, Woelwater, Wolkbreuk, Woudreus, Wijnrank'),
 L:list('Lantern Fly, Larch Gate, Lead On, Lobster Pot, Long Acre, Low Tide, Lucky Heel, Lurcher, Lych Gate, Lighthouse Keeper'),
 other:list('Ashen Key, Counting House, Dovecote, Easterly, Far Paddock, Grindstone, Ironmonger, Mill Race, Orchard Wall, Penny Whistle')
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
 {id:'newborn',name:'Newborn',until:'weeks',to:2,says:'Sleeps, drinks, falls over its legs.'},
 {id:'foal',name:'Foal at foot',until:'weeks',to:26,says:'Stays with the dam. What she thinks of you, the foal will think.'},
 {id:'weanling',name:'Weanling',until:'weeks',to:40,says:'On its own two pairs of feet. Needs company of its own age more than anything.'},
 {id:'yearling',name:'Yearling',until:'years',to:1,says:'All leg and opinion. A field, friends and no hurry.'},
 {id:'two',name:'Two-year-old',until:'years',to:2,says:'Shows in the free jump what the papers promised, or something else.'},
 {id:'three',name:'Three-year-old',until:'years',to:3,says:'Old enough to carry a saddle for twenty minutes.'},
 {id:'four',name:'Four-year-old',until:'years',to:4,says:'Learns to go straight, to stop, and that a pole on the ground does not bite.'},
 {id:'young',name:'Young horse',until:'years',to:7,says:'The classes for young horses. Every year one hole higher.'},
 {id:'rising',name:'In the making',until:'years',to:9,says:'Knows the trade and gets strong enough for it.'},
 {id:'prime',name:'Best years',until:'years',to:13,says:'If it is ever going to win, then now.'},
 {id:'senior',name:'Experienced',until:'years',to:16,says:'Knows more than most riders. Warms up slowly.'},
 {id:'old',name:'Veteran',until:'years',to:19,says:'Smaller fences, longer walks, a grandchild on its back.'},
 {id:'field',name:'Retired',until:'years',to:99,says:'The field, the sun on the back, and nobody wants anything.'}
] as const
export const bestYears:[string,string][]=[['Most horses jump their highest level at ten: 277,198 results of 3,097 Czech show jumpers, 2021, search summary only','https://starfos.tacr.cz/en/vysledky-vyzkumu/RIV%2F60460709%3A41210%2F21%3A88373']]

// What a young horse can learn, and when. `drift` is what a good lesson adds to
// the character, at most twenty in a life. Studies agree that stroking a
// newborn changes little for later, and that forced handling makes foals avoid
// people, so the first weeks count for little here and force counts against.
export type Lesson={id:string,name:string,from:number,to?:number,after?:string[],sex?:number[],minutes:number,drift:Partial<Record<'calm'|'bold'|'careful'|'friendly'|'quick',number>>,trust:number,skill?:Partial<Record<'strength'|'stamina'|'supple'|'rideable'|'technique'|'courage',number>>,says:string}
export const lessons:readonly Lesson[]=[
 {id:'touch',name:'Be there',from:0,to:12,minutes:10,drift:{friendly:1},trust:3,says:'Sit down in the straw and wait. The nose comes by itself.'},
 {id:'halter',name:'First headcollar',from:2,to:26,minutes:10,drift:{calm:1},trust:3,says:'On, a scratch, off again. No pulling.'},
 {id:'follow',name:'Walk beside the dam',from:4,to:24,after:['halter'],minutes:15,drift:{friendly:1,calm:1},trust:4,says:'A hand on the chest and one behind. She goes ahead, the foal learns to be led.'},
 {id:'feet',name:'Pick up feet',from:6,to:60,after:['touch'],minutes:10,drift:{calm:2},trust:3,says:'The farrier will be grateful for the next twenty years.'},
 {id:'wean',name:'Weaning with a friend',from:24,to:36,minutes:0,drift:{calm:2,friendly:1},trust:2,says:'Two together cry half as long. Alone, it remembers.'},
 {id:'show',name:'Show in hand',from:40,to:156,after:['follow'],minutes:30,drift:{bold:2,calm:-1},trust:3,skill:{courage:2},says:'Plaited and polished, and frightened of the loudspeaker for ten minutes.'},
 {id:'lorry',name:'First journey',from:40,after:['follow'],minutes:30,drift:{calm:2,bold:1},trust:3,says:'A bucket at the front, an open door, and an afternoon to spare.'},
 {id:'hack',name:'Walks in the country',from:52,to:200,after:['follow'],minutes:40,drift:{bold:3},trust:4,skill:{courage:3},says:'Tractors, puddles, a flapping sheet. It looks at you, and you go past first.'},
 {id:'loose',name:'Free jumping',from:104,to:208,minutes:20,drift:{careful:2},trust:1,skill:{technique:4,courage:2},says:'Down the lane without a rider. Now you see what you have bred.'},
 {id:'lunge',name:'On the lunge',from:140,after:['halter'],minutes:20,drift:{quick:1},trust:2,skill:{rideable:4,supple:3},says:'Walk, trot, and a voice that means the same thing every day.'},
 {id:'saddle',name:'Saddle and bit',from:148,after:['lunge'],minutes:20,drift:{calm:1},trust:2,skill:{rideable:3},says:'It humps its back once. Then there are carrots.'},
 {id:'back',name:'The first rider',from:152,after:['saddle'],minutes:15,drift:{friendly:2},trust:6,skill:{rideable:6,strength:3},says:'You lie across, you sit up, it turns an ear. You weigh nothing and everything.'},
 {id:'poles',name:'First poles',from:182,after:['back'],minutes:25,drift:{careful:1,bold:1},trust:3,skill:{technique:5,supple:4,rideable:4},says:'Three poles on the ground, then a cross the height of a bucket.'},
 {id:'field',name:'First canter in the open',from:190,after:['back'],minutes:35,drift:{bold:2,calm:1},trust:4,skill:{stamina:6,courage:4},says:'Behind an old horse, uphill, with the wind from the front.'},
 {id:'course',name:'A course of small fences',from:208,after:['poles'],minutes:30,drift:{bold:1,quick:1},trust:3,skill:{technique:6,courage:4,rideable:4},says:'Eight fences at eighty centimetres, and both of you count them.'}
]
export const handledIn:[string,string][]=[
 ['Neonatal handling affects durably bonding and social development, 2009, search summary only','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2662428/'],
 ['Søndergaard and Jago: Early handling of foals, 2010, search summary only','https://agris.fao.org/search/en/providers/122535/records/65de4e44b766d82b18fd0e02'],
 ['Henry, Richard-Yris, Hausberger: Influence of various human-foal interactions, 2006, search summary only','https://hal-univ-rennes1.archives-ouvertes.fr/hal-01359878']
]

// --- What is said about a foal --------------------------------------------------
// Sentences for the first two weeks, by the strongest trait of its character:
// first when there is much of it, then when there is little. {he}, {his} and
// {him} follow the foal, {like} and {fear} are filled in from its own list.
export type Say=readonly string[]
export const traits:Record<'calm'|'bold'|'careful'|'friendly'|'quick',[much:Say,little:Say]>={
 calm:[
  ['Slept through the thunderstorm with {his} chin on the dam’s hoof.','Lies flat in the straw at noon, and visitors ask whether {he} is all right.','Yawned at the vet.'],
  ['Runs first and asks afterwards. The straw in the box is always on the wrong side.','Gallops round the dam eleven times before {he} remembers to drink.','A bucket fell over in the yard. {He} was at the far end before it stopped rolling.']],
 bold:[
  ['Walked out of the box on the second day to see what was behind the door.','Put {his} nose into the wheelbarrow, then a foot.','Barked at by the dog, and barked back in {his} own way.'],
  ['Looks at the world from under the dam’s neck and thinks it can wait.','Needed four mornings for the step at the stable door.','A crow landed in the field. That was the end of the walk.']],
 careful:[
  ['Steps over the hose without touching it, every time.','Lifts all four feet over the threshold as if it were hot.','Found out what the electric fence does and has kept a metre away since.'],
  ['Walks through the water bucket, not round it.','Has a scrape on every knee and does not seem to mind.','Leans on the gate. The gate gave way.']],
 friendly:[
  ['Leaves the milk to come and look at you.','Has decided that jackets are for chewing, above all yours.','Rests {his} head on whoever sits down in the straw.'],
  ['Turns {his} back when you come in, with great dignity.','Lets {himself} be touched and makes clear that it is a favour.','Watches you from the far side of the dam. Always from the far side.']],
 quick:[
  ['Opened the bolt of the hay store at the age of nine days.','Had the headcollar on twice and holds {his} nose out for it now.','Learned from the dam how to call for supper.'],
  ['Looks for the milk between the forelegs, still.','Shown the gap in the fence, {he} waits in front of the fence.','Forgets each morning what a brush is, and is pleased each morning.']]
}
// A foal of the middle on all five.
export const evenly:Say=['Does what foals do: drinks, sleeps, and bites {his} mother in the tail.','No great opinions yet. Ask again in a month.','Good at everything a little, and at drinking very.']
export const loves:Record<string,Say>={
 peppermint:['One peppermint, and {he} has gone through every pocket since.'],apple:['Found half an apple in the grass and has believed in the grass ever since.'],scratch:['Scratched at the withers {he} pulls such a long lip that the whole yard comes to look.'],
 rain:['Stands out in the rain while the others crowd under the roof.'],company:['Calls when the neighbour’s box is empty.'],roll:['Rolls at once wherever somebody has just swept.'],other:['Knows already what {he} likes.']}
export const dreads:Record<string,Say>={
 bag:['The feed bag rustled, and {he} was behind the dam.'],water:['Goes round every puddle. The dam goes through and waits.'],farrier:['The hiss of the forge sent {him} into the corner.'],
 clippers:['The clippers hummed three boxes away, and {he} trembled.'],umbrella:['An umbrella went up in the yard. Not a good day.'],lorry:['Hides from the rattle of the ramp.'],other:['There is one thing in the yard {he} does not trust.']}
// What the trainer sees when the foal trots beside the dam. Much, then little.
export const gifts:Record<'strength'|'stamina'|'supple'|'rideable'|'technique'|'courage',[much:Say,little:Say]>={
 strength:[['a hind leg like a spring','quarters that belong on a bigger horse'],['not much of an engine yet','light behind the saddle']],
 stamina:[['lungs for two rounds and a jump-off','never out of breath'],['soon blown','likes a rest between two gallops']],
 supple:[['a back that swings like a hammock','bends like a cat'],['a little stiff in the back','as straight as a plank']],
 rideable:[['a mouth to be careful with','will be easy to sit on'],['will want to discuss things','not a horse for a nervous rider']],
 technique:[['folds {his} knees over a straw bale already','quick with the forelegs'],['lets {his} forelegs hang','has not found out yet what knees are for']],
 courage:[['the heart of a lion','would go through a wall if you asked nicely'],['will need a rider with confidence for two','looks for a way round first']]
}
// Whose child it is. {sire} and {dam} are names, {what} comes from `inherited`.
export const kin={
 sire:['That is {sire}: {what}.','{What}. {sire} all over.'],dam:['{What}, exactly as the dam.','From {dam} {he} has {what}.'],
 both:['{What}, as both parents.','{What}. It could come from either side.'],
 neither:['{What}, and nobody knows where that comes from.','{What}. Not from the sire, not from the dam.']
}
export const inherited:Record<string,[much:string,little:string]>={
 strength:['the big hind leg','the light quarters'],stamina:['the wind','the short breath'],supple:['the soft back','the stiff back'],rideable:['the good manners','the strong will'],technique:['the quick knees','the lazy foreleg'],courage:['the heart','the second look at everything'],
 calm:['the steady nerves','the hot blood'],bold:['the curiosity','the caution'],careful:['the respect for a pole','the indifference to a pole'],friendly:['the kind eye','the cool look down the nose'],quick:['the quick mind','the slow and thorough mind'],stride:['the long stride','the short, quick stride'],size:['the height','the small frame']
}
export const months=['January','February','March','April','May','June','July','August','September','October','November','December']
// A loss is told in one sentence, and the season is over for this mare.
export const losses:Record<'nature'|'wffs'|'frame',string>={
 nature:'{dam} is not in foal any more. The vet says it happens to one in five, and that next spring is a good time.',
 wffs:'{dam} lost her foal. Both parents carried the gene for fragile foals, and next time the test comes first.',
 frame:'{dam} lost her foal. Both parents carried the frame gene, and next time the test comes first.'
}
export const empties:Say=['Nothing to see on the screen. {dam} comes into season again in three weeks.','Empty. {dam} does not mind, and there is another chance in three weeks.']
