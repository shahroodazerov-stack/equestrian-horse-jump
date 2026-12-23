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
export type Lesson={id:string,name:string,from:number,to?:number,after?:string[],sex?:number[],minutes:number,drift:Partial<Record<'calm'|'bold'|'careful'|'friendly'|'quick',number>>,trust:number,skill?:Partial<Record<'strength'|'stamina'|'supple'|'rideable'|'technique'|'courage',number>>,says:string}
export const lessons:readonly Lesson[]=[
 {id:'touch',name:'Be there',from:0,to:12,minutes:10,drift:{friendly:1},trust:3,says:'Sit down in the straw and wait. The nose comes by itself.'},
 {id:'halter',name:'First headcollar',from:2,minutes:10,drift:{calm:1},trust:3,says:'On, a scratch, off again. No pulling.'},
 {id:'follow',name:'Learning to be led',from:4,after:['halter'],minutes:15,drift:{friendly:1,calm:1},trust:4,says:'A hand on the chest and one behind. The dam goes ahead, and the foal finds out that this is how it is done.'},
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
 ['Neonatal handling affects durably bonding and social development, 2009. Nineteen foals: those that were handled for an hour at birth stood later and played less at six months','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2662428/'],
 ['Søndergaard and Jago: Early handling of foals, 2010, search summary only','https://agris.fao.org/search/en/providers/122535/records/65de4e44b766d82b18fd0e02'],
 ['Henry, Richard-Yris, Hausberger: Influence of various human-foal interactions, 2006, search summary only','https://hal-univ-rennes1.archives-ouvertes.fr/hal-01359878']
]

// --- What is said about a foal --------------------------------------------------
// Sentences for the first two weeks, by the strongest trait of its character:
// first when there is much of it, then when there is little. {he}, {his} and
// {him} follow the foal.
export type Say=readonly string[]
export const traits:Record<'calm'|'bold'|'careful'|'friendly'|'quick',[much:Say,little:Say]>={
 calm:[
  ['Slept through the thunderstorm with {his} chin on the dam’s hoof.','Lies flat in the straw at noon, and visitors ask whether {he} is all right.','Yawned at the vet.','A tractor backfired beside the field. {He} went on scratching {his} ear with a hind foot.','Falls asleep standing up and wakes when {his} knees give way.'],
  ['Runs first and asks afterwards. The straw in the box is always on the wrong side.','Gallops round the dam eleven times before {he} remembers to drink.','A bucket fell over in the yard. {He} was at the far end before it stopped rolling.','Never the same corner of the box twice. The dam has given up looking round.','Squeals when the milk is late, and it is always late.']],
 bold:[
  ['Walked out of the box on the second day to see what was behind the door.','Put {his} nose into the wheelbarrow, then a foot.','Barked at by the dog, and barked back in {his} own way.','Led the dam to the field, not the other way round.','Was found on the far side of the ditch on the fourth morning, very pleased.'],
  ['Looks at the world from under the dam’s neck and thinks it can wait.','Needed four mornings for the step at the stable door.','A crow landed in the field. That was the end of the walk.','Goes everywhere with one shoulder against the dam.','Has seen {his} own shadow and did not like the look of it.']],
 careful:[
  ['Steps over the hose without touching it, every time.','Lifts all four feet over the threshold as if it were hot.','Found out what the electric fence does and has kept a metre away since.','Touched the pole at the gate once with a hind foot and looked round to see who had noticed.','Lies down like an old lady, one leg after the other.'],
  ['Walks through the water bucket, not round it.','Has a scrape on every knee and does not seem to mind.','Leans on the gate. The gate gave way.','Fell over the hose on Monday, on Tuesday and today.','Uses the dam as a cushion, a wall and a brake.']],
 friendly:[
  ['Leaves the milk to come and look at you.','Has decided that jackets are for chewing, above all yours.','Rests {his} head on whoever sits down in the straw.','Follows the feed trolley down the aisle and says good evening at every box.','Whinnies at the postman.'],
  ['Turns {his} back when you come in, with great dignity.','Lets {himself} be touched and makes clear that it is a favour.','Watches you from the far side of the dam. Always from the far side.','Has a look for strangers that some people pay to learn.','Took a week to sniff your sleeve, and has not repeated it.']],
 quick:[
  ['Opened the bolt of the hay store at the age of nine days.','Had the headcollar on twice and holds {his} nose out for it now.','Learned from the dam how to call for supper.','Knows the sound of your car.','Has worked out that the gap beside the feed room is exactly one foal wide.'],
  ['Looks for the milk between the forelegs, still.','Shown the gap in the fence, {he} waits in front of the fence.','Forgets each morning what a brush is, and is pleased each morning.','Walked into the field and stood there, waiting to be told.','Has met the same cat nine times and is astonished every time.']]
}
// A foal of the middle on all five.
export const evenly:Say=['Does what foals do: drinks, sleeps, and bites {his} mother in the tail.','No great opinions yet. Ask again in a month.','Good at everything a little, and at drinking very.','Nobody has a bad word to say about {him}, or any word at all.']
// Bold and careful at once. Few breeders see it twice.
export const rare='Goes up to everything and touches nothing. You may wait twenty years for the next one like this.'
export const loves:Record<string,Say>={
 peppermint:['One peppermint, and {he} has gone through every pocket since.','Can smell a peppermint through a waxed jacket.'],apple:['Found half an apple in the grass and has believed in the grass ever since.','Steals apples from the dam’s manger and dribbles for an hour.'],
 scratch:['Scratched at the withers {he} pulls such a long lip that the whole yard comes to look.','Backs up to people to be scratched, which frightens visitors.'],
 rain:['Stands out in the rain while the others crowd under the roof.','Came in from the first rain of {his} life looking as if {he} had won something.'],company:['Calls when the neighbour’s box is empty.','Has made friends with the goat.'],
 roll:['Rolls at once wherever somebody has just swept.','Went down in the first puddle, all four feet in the air.'],other:['Knows already what {he} likes, and stamps for it.']}
export const dreads:Record<string,Say>={
 bag:['The feed bag rustled, and {he} was behind the dam.','A plastic bag blew across the field. {He} remembers which corner it came from.'],water:['Goes round every puddle. The dam goes through and waits.','Jumped the stream that the others walked through.'],
 farrier:['The hiss of the forge sent {him} into the corner.','Knows the farrier’s van already, and not as a friend.'],clippers:['The clippers hummed three boxes away, and {he} trembled.','Went off {his} milk on the day the others were clipped.'],
 umbrella:['An umbrella went up in the yard. Not a good day.','Watches anybody with a stick, in case it opens.'],lorry:['Hides from the rattle of the ramp.','The lorry left with the neighbour. {He} stared at the gate until dark.'],other:['There is one thing in the yard {he} does not trust.']}
// One thing that people remember of the night, by the time of year.
export const scenes:Record<'cold'|'spring'|'warm'|'any'|'day',Say>={
 day:['In the field, in front of everybody.','The dam looked as surprised as you were.','The farrier held the lamp, though it was broad daylight.','The children from next door saw it from the fence.'],
 cold:['Frost on the inside of the window.','It snowed all night, and nobody noticed.','Steam rose from both of them.','The water in the bucket had a skin of ice.','Everybody wore two jackets, and the foal wore none.'],spring:['The swallows had come back that day.','It rained on the tin roof, and nobody heard a thing.','The first night without frost.','The apple tree by the gate had opened that afternoon.','The frogs in the pond were louder than the dam.','Somebody had left the radio on, very low.'],
 warm:['Warm enough to leave the top door open.','The nightingale would not stop.','It was already getting light behind the poplars.','There was hay on the ground outside, and it smelt of it.','A moth went round the lamp all night.'],
 any:['The lamp had been on for four nights.','You had gone to fetch coffee.','The dam had waited until everybody was asleep.','The vet arrived when it was all over.','The cat saw the whole of it from the hay rack.','You had closed your eyes for five minutes.','She did it alone, and wanted no advice.']}
// What the trainer sees when the foal trots beside the dam. Much, then little.
export const gifts:Record<'strength'|'stamina'|'supple'|'rideable'|'technique'|'courage',[much:Say,little:Say]>={
 strength:[['a hind leg like a spring','quarters that belong on a bigger horse','look at that push from behind','pushes the ground away as if it owed {him} money'],['not much of an engine yet','light behind the saddle','{he} will need a hill and two winters behind']],
 stamina:[['lungs for two rounds and a jump-off','never out of breath','the rest of them are lying down and {he} is still going','that one would gallop to the coast'],['soon blown','likes a rest between two gallops','no wind to speak of']],
 supple:[['a back that swings like a hammock','bends like a cat','moves as if {he} had been oiled','a trot that you could carry a glass of water on'],['a little stiff in the back','as straight as a plank','turns like a lorry']],
 rideable:[['a mouth to be careful with','will be easy to sit on','listens with both ears','waits for the question before {he} answers'],['will want to discuss things','not a horse for a nervous rider','{he} will have opinions about the half-halt']],
 technique:[['folds {his} knees over a straw bale already','quick with the forelegs','put {his} feet away over the drain like a grown horse','knees up to the chin, and only over a broom','makes a jump out of every shadow, and a good one'],['lets {his} forelegs hang','has not found out yet what knees are for','drags a toe']],
 courage:[['the heart of a lion','would go through a wall if you asked nicely','nothing that {he} would not have a go at','you will need brakes before you need spurs'],['will need a rider with confidence for two','looks for a way round first','{he} asks before {he} does anything']]
}
export const ring:readonly [from:number,say:Say][]=[
 [160,['Could be one for the big ring','If I were you I would not sell this one','I would like to be young again for this one','Do not tell the neighbours yet','I have had two like this in forty years']],
 [150,['A good sport horse, if all goes well','I would put my name down','Somebody will have fun with this one','Worth the patience','That is what we did it for']],
 [140,['Something for national classes','A decent horse, and there are never enough of them','Will earn {his} oats','Honest work for an honest horse','A Sunday at the county show, and home with a ribbon']],
 [0,['A pleasure to own, not a jumper','Not every horse has to jump','For the woods and for the children']]
]
export const worries:Say=['Nothing that worries me','No holes that I can see','I looked for the fault and did not find it, which worries me','I would change nothing','Four good feet, and that is half of it','Clean legs, dry joints, a decent shoulder']
// Said in place of the above when the parents are near relatives.
export const tooClose:Say=['Next time somebody from outside','What it lacks is a stranger in the papers','The papers go round in a circle, and one day the horses do too']
export const doubts:Say=['and I have been wrong before','if you ask me today','but this is a foal, not a contract','and that is a guess with straw in its hair','if {his} legs stay straight','and the rest is oats and patience','but ask me again when {he} is three','give or take a good winter']
// When no quality stands out. The trainer is polite about it.
export const middling:Say=['correct all over','nothing to shout about yet, nothing to hide either','I have seen worse on a Tuesday','straight legs, and a trot that arrives where it is going']
// A foal without any white, in the words of whoever wrote the card.
export const plain:Say=['not a white hair anywhere','no white at all','no white, so nobody has to wash {him} for shows','one colour from nose to tail','no white, though somebody will look for it with a torch','without a mark, as in the old photographs']
// Whose child it is. {sire} and {dam} are names, {what} comes from `inherited`.
export const kin={
 sire:['That is {sire}: {what}.','{What} came with {sire}.','From {sire} {he} has {what}.'],dam:['{What}, exactly like {dam}.','From {dam} {he} has {what}.','{dam} gave {him} {what}.'],
 both:['Both parents gave {him} {what}.','{What} on both sides of the papers, and here again.','{What}, which surprises nobody who knew the parents.','{What} came from {sire} and from {dam}, and nothing got lost on the way.'],
 neither:['{What}, and nobody knows where that comes from.','{What}. Not from the sire, not from the dam.','A grandparent must have had {what}. The parents have not.']
}
export const inherited:Record<string,[much:Say,little:Say]>={
 strength:[['the big hind leg','the strong quarters'],['the light quarters']],stamina:[['the wind','the big heart girth'],['the short breath']],supple:[['the soft back','the swinging trot'],['the stiff back']],rideable:[['the good manners','the light mouth'],['the strong will']],technique:[['the quick knees','the neat forelegs'],['the lazy foreleg']],courage:[['the heart','the look forward'],['the second look at everything']],
 calm:[['the steady nerves'],['the hot blood']],bold:[['the curiosity'],['the caution']],careful:[['the respect for a pole'],['the indifference to a pole']],friendly:[['the kind eye'],['the cool look down the nose']],quick:[['the quick mind'],['the slow and thorough mind']],stride:[['the long stride'],['the short, quick stride']],size:[['the height','the long legs'],['the small frame']]
}
// A loss is told in one sentence, and the season is over for this mare.
export const losses:Record<'nature'|'wffs'|'frame',string>={
 nature:'{dam} is not in foal any more. The vet says it happens to one in five, and that next spring is a good time.',
 wffs:'{dam} lost her foal. Both parents carried the gene for fragile foals, and next time the test comes first.',
 frame:'{dam} lost her foal. Both parents carried the frame gene, and next time the test comes first.'
}
export const empties:Say=['Nothing to see on the screen. {dam} comes into season again in three weeks.','Empty. {dam} does not mind, and there is another chance in three weeks.']
