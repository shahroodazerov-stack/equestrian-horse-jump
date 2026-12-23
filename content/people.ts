// Fictional riders and horses. No name here belongs to a known rider or a
// known horse; tests/career.ts keeps a list of surnames to stay away from.
type Nation={size:number,home:[number,number],yard:string,country:string,first:string,last:string}
// How many riders each nation has on the world list, and where they keep their
// horses. Riders from overseas live near the shows, as most of them do.
const flanders:[number,number]=[51.05,4.05]
export const nations:Record<string,Nation>={
 GER:{size:25,home:[51.96,7.63],yard:'Münsterland',country:'Germany',first:'Clara Jonas Lena Moritz Greta Felix Anneke Till Frieda Konrad Paula Lukas Merle Anton',last:'Heller Brandis Vossberg Lindhorst Kessling Rademann Osterholt Fahrendorf Weidlich Stromeyer Hagedorn Tiedtke Wiesinger Ahrensfeld'},
 FRA:{size:25,home:[49.1,.2],yard:'Pays d’Auge',country:'France',first:'Hugo Nina Camille Théo Margaux Antoine Élodie Bastien Louise Adrien Inès Rémi Solène Victor',last:'Legrand Moreau Vaucourt Delmasse Rochemont Perrigaud Lestrange Aubrac Montrevel Charrier Beaulne Tassin Dervaux Saint-Clar'},
 NED:{size:21,home:[51.6,5.4],yard:'Brabant',country:'the Netherlands',first:'Iris Bram Femke Daan Lotte Thijs Sanne Joost Maaike Ruben Fenna Sjoerd',last:'Vos Terpstra Hoogland Kooiman Brouwerse Dijkgraaf Wolthuis Zandstra Postelmans Boonstra Veldkamp Rijswaard'},
 BEL:{size:21,home:flanders,yard:'Flanders',country:'Belgium',first:'Noah Elise Jef Amélie Wout Justine Seppe Charlotte Arno Laure Mathis Ine',last:'Delcourt Vandermeulen Claessens Maertens Baeyens Duhamel Verstraelen Goossens Vanhoutte Renard Decoster Wauters'},
 GBR:{size:21,home:[52.9,-1.2],yard:'Leicestershire',country:'Great Britain',first:'Jo Imogen Callum Harriet Rory Tilly Angus Bea Edmund Freya Gethin Nell',last:'Vale Thornbury Ashdown Hartwell Lockyer Marsden Wetherby Colclough Fairbairn Penrose Oakshott Haverill'},
 USA:{size:21,home:[29.19,-82.14],yard:'Ocala, Florida',country:'the United States',first:'Max Savannah Cole Avery Wyatt Piper Grant Mackenzie Reid Hollis Quinn Tess',last:'Winter Calloway Prescott Harlan Whitlock Sayer Kittredge Ransome Ogilvie Pruitt Stockbridge Vandeveer'},
 IRL:{size:19,home:[53.2,-6.8],yard:'Kildare',country:'Ireland',first:'Fiona Cathal Aoife Oisín Niamh Declan Saoirse Eoin Maeve Tadhg Orla Ronan',last:'Quill Costigan Hanratty Mulvey Kilbride Tiernan Lanigan Devaney Fogarty Loughran Keaveney Rafferty'},
 ITA:{size:15,home:[45.4,10.9],yard:'Veneto',country:'Italy',first:'Dario Chiara Matteo Elisa Tommaso Bianca Nicolò Ginevra Riccardo Alessia',last:'Fiore Belardi Castellani Montefalco Serafini Valsecchi Orsolini Galvani Rinaldini Baroncelli'},
 SUI:{size:13,home:[47.2,7.8],yard:'Oberaargau',country:'Switzerland',first:'Theo Selina Reto Lorena Urs Céline Nino Mélanie Flurina Gian',last:'Berger Rüegger Hofstetter Imboden Caduff Wyssling Grandjean Bühlmann Känzig Thommen'},
 SWE:{size:13,home:[55.7,13.4],yard:'Skåne',country:'Sweden',first:'Lina Axel Tuva Viggo Ebba Hampus Signe Nils Moa Arvid',last:'Sund Ekholm Åkerlund Bergvall Nordenskär Wikander Söderblom Rosengård Tegner Vretblad'},
 ESP:{size:12,home:[36.6,-6.1],yard:'Jerez',country:'Spain',first:'Luis Inés Álvaro Carmen Gonzalo Lucía Iñigo Pilar Rafael Nuria',last:'Castro Arizmendi Bustamante Echevarne Montalbán Olavide Quiroga Revilla Urrutia Zaldívar'},
 BRA:{size:12,home:flanders,yard:'Flanders',country:'Brazil',first:'Maya Caio Larissa Thiago Helena Bruno Isadora Rafael Luiza Davi',last:'Freire Cavalcanti Vasconcelos Barroso Sampaio Nogueira Figueira Bittencourt Drummond Lacerda'},
 CAN:{size:9,home:[29.3,-82.3],yard:'Ocala, Florida',country:'Canada',first:'Kara Étienne Morgan Brooke Luc Sloane Gavin Maëlle',last:'Page Boisvert Lachance Whitcombe Trudel Macready Harcourt Lavallée'},
 DEN:{size:8,home:[55.5,9.5],yard:'Jutland',country:'Denmark',first:'Nora Magnus Freja Emil Sofie Rasmus Astrid Jeppe',last:'Holm Vestergaard Kjærsgård Bruun Damgaard Lindegaard Thorning Ravnkilde'},
 AUT:{size:7,home:[48.2,14.1],yard:'Upper Austria',country:'Austria',first:'Julia Florian Magdalena Xaver Theresa Leopold',last:'Auinger Stadlbauer Reithmayr Kofler Winkelhofer Moosbrugger'},
 NOR:{size:7,home:[51.4,5.6],yard:'Brabant',country:'Norway',first:'Elsa Sindre Ingrid Håkon Maren Eirik Sunniva',last:'Lind Haugland Fossum Brekke Solvang Tveit Nygard'},
 POR:{size:7,home:[38.8,-9.1],yard:'Lisbon',country:'Portugal',first:'Dani Beatriz Duarte Leonor Tomás Mafalda Vasco',last:'Rosa Vilhena Abrantes Sequeira Noronha Quintela Figueiredo'},
 GRE:{size:6,home:[37.89,23.94],yard:'Attica',country:'Greece',first:'Alix Nikos Danae Petros Ioanna Stavros',last:'Asteri Kallergis Mavrides Stathaki Lykouris Drakatos'},
 JPN:{size:7,home:[51.5,5.2],yard:'Brabant',country:'Japan',first:'Yuki Haruto Aoi Ren Mizuki Sora Nanami Kaito',last:'Mori Hayasaka Kitamura Shiraishi Onodera Minegishi Asakura Tsukamoto'},
 AUS:{size:7,home:flanders,yard:'Flanders',country:'Australia',first:'Ana Lachlan Matilda Cooper Indi Heath Georgie Darcy',last:'Lane Birdsell Cootes Merrigan Tarrant Wyndhall Hollingdale Kirkbride'},
 NZL:{size:6,home:[51.2,.3],yard:'Kent',country:'New Zealand',first:'Ivo Anika Tane Briar Hemi Ruby',last:'Hart Cargill Penhallow Rewiti Strachan Mapleton'},
 MEX:{size:7,home:[19.43,-99.3],yard:'Valle de México',country:'Mexico',first:'Regina Emiliano Ximena Santiago Renata Mateo',last:'Villaseñor Escandón Arriaga Montaño Urquiza Zepeda'},
 POL:{size:6,home:[52.4,16.9],yard:'Wielkopolska',country:'Poland',first:'Zofia Mikołaj Hania Igor Kinga Tymon',last:'Borowiec Sobczak Wrona Madej Kaczmar Zaremba'},
 FIN:{size:5,home:[53.6,9.9],yard:'Holstein',country:'Finland',first:'Aino Eero Venla Otso Helmi',last:'Koskela Rautio Virolainen Heikkala Salmela'},
 QAT:{size:5,home:flanders,yard:'Flanders',country:'Qatar',first:'Lucas Hamad Noora Khalid Layla',last:'Haddad Darwish Khayyat Jaziri Mansouri'},
 UAE:{size:5,home:[51.3,.5],yard:'Kent',country:'the Emirates',first:'Omar Saif Mariam Rashed Hessa',last:'Nasser Bahri Safar Rayes Noor'}
}
const single=`Alder Amaretto Anemone Argento Avocet Azurite Balmoral Basalt Belvoir Bergamot Blackthorn Borealis Bramble Brightwater Caledonia Campion Candela Capercaillie Caravel Cardamom Carillon Cassia Castanet Cedarwood Cinnabar Clementine Coriander Corvus Curlew Damask Dandelion Decibel Delphinium Dovetail Drumlin Dunlin Eiderdown Elderflower Equinox Esperanto Estuary Fandango Farthing Fenland Fieldfare Firecrest Foxglove Galatea Gallivant Garnet Gentian Gingham Goldcrest Gossamer Greenshank Halcyon Hawthorn Heirloom Hollyhock Hopscotch Hourglass Inkling Isobar Jacaranda Jasper Jubilate Kingfisher Kittiwake Lacewing Lamplight Lapwing Larkspur Latitude Lodestar Lupin Madrigal Mandolin Marigold Marlinspike Martello Meadowsweet Merganser Meridian Minuet Moonstone Mulberry Nightjar Nocturne Nutmeg Ocarina Octave Oleander Opaline Osprey Overture Palisade Paprika Parable Pennant Periwinkle Pimpernel Plainsong Plover Pomander Quarterdeck Quicksilver Quince Redshank Redwing Rosewood Rubicon Saffron Sandpiper Sarabande Saxifrage Semaphore Sextant Silverbirch Skylark Sorrel Speedwell Starling Stonechat Sundial Swiftlet Tamarind Tarantella Teasel Terracotta Thistledown Tourmaline Tremolo Turnstone Umber Undertow Valerian Vermilion Viridian Wagtail Watermark Weathervane Whinchat Whitebeam Wildwood Windrose Winterbourne Wisteria Woodsmoke Yarrow Zephyrine Zinnia Abendrot Morgentau Wolkenlied Silbermond Eichenlaub Sturmvogel Nordlicht Bernstein Étincelle Mirabelle Coquelicot Tournesol Brindille Capucine Ardoise Zonnebloem Windroos Meikever Noordster Girasole Farfalla Ginestra Ventaglio Zafferano Golondrina Azahar Duende Relámpago Romería Andorinha Maresia Vinterljus Norrsken Blåklocka Midsommar Hoshizora Kogarashi Sazanka Nawras Barq`.split(/\s+/)
const before='Silver Quiet Northern Little Old Winter Summer River Velvet Copper Blue Wild Golden Second Early Late Long Bright Hidden Island Amber Ash Autumn Barley Chalk Clear Coastal Distant Evening Fallow Granite Linen Marsh Misty Morning Rowan Russet Salt Sunday Tall'.split(' '),after='Harbour Lantern Meadow Compass Fiddle Weather Promise Thunder Letter Bridge Orchard Ferry Minstrel Tide Story Garden Voyage Signal Acre Verse Almanac Anchor Banner Beacon Bell Chapel Drummer Errand Feather Harvest Kite Ledger Miller Postcard Rambler Sparrow Sail Tinker Waltz Whistle'.split(' ')
export const horseNames:readonly string[]=[...single,...before.flatMap(a=>after.map(b=>a+' '+b))]
// A repeatable stream of numbers from words and numbers.
export type Dice=()=>number
export function dice(...from:(string|number)[]):Dice{
 let h=2166136261;for(const ch of from.join('/'))h=Math.imul(h^ch.charCodeAt(0),16777619)
 let a=h>>>0
 return ()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
}
export const bell=(r:Dice)=>Math.sqrt(-2*Math.log(1-r()*.999999))*Math.cos(6.283185307*r())
export const pickOf=<X>(r:Dice,list:readonly X[])=>list[Math.floor(r()*list.length)]
