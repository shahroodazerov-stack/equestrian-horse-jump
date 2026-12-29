// Between the rooms: one or two things of the land close beside the way, so that he feels how fast he goes. An old tree
// that puts a bough over him, a wall that runs along for a while and stops, a rail, a stack of logs. The stretches are
// those that tests/nature/close.test.ts found empty. Nothing here comes at an even distance, and the way is wide where it
// lies open and narrow where something stands at its edge.
import type {Room} from './rooms'

const near=(name:string,from:number,to:number,o:Partial<Room>):Room=>({kind:'open',name,from,to,near:9,...o})
export const passages:Record<string,readonly Room[]>={
 jungle:[
  near('Out of the start',20,200,{lone:[[58,-7.0,'giant7',16,1.2],[122,6.9,'giant4',17,1.25],[166,-6.9,'palm3',13,1]],line:[['live',1,5.9,46,74],['live',-1,6.0,108,154]],way:3.8}),
  near('Before the hall',316,440,{lone:[[348,6.9,'giant4',17,1.25],[388,-7.0,'giant5',15,1.1]],line:[['live',-1,5.9,328,374]],way:3.6}),
  near('First fig',206,300,{lone:[[236,6.9,'giant4',18,1.25],[262,-7.1,'palm3',13,1]],line:[['live',-1,5.9,214,250]],way:3.4}),
  near('Behind the hall',590,706,{lone:[[606,-7.0,'giant4',17,1.2],[668,6.8,'giant7',16,1.2]],line:[['live',1,6.0,612,650]],way:3.8}),
  near('Living fence',1000,1160,{lone:[[1012,-7.0,'giant4',18,1.3],[1062,7.1,'giant7',17,1.25],[1138,-6.9,'palm3',14,1]],line:[['live',1,5.9,1006,1052],['live',-1,6.1,1040,1120]],things:[['logs',1090,7.0]],way:3.3}),
  near('The old plantation',1176,1348,{lone:[[1206,-6.9,'giant4',17,1.3],[1284,6.8,'giant7',17,1.2]],line:[['hedge',1,6.0,1184,1236],['live',-1,6.0,1226,1290]],brush:[['banana1',3.6,.6],['treefern0',2.6,.4]],things:[['logs',1306,-7.1,.1]],way:3.1}),
  near('Under two crowns',1420,1612,{lone:[[1462,6.9,'giant4',18,1.3],[1528,-7.0,'giant2',25,1.1],[1546,7.2,'palm3',14,1]],line:[['live',-1,5.8,1428,1496],['hedge',1,6.1,1514,1556]],brush:[['treefern0',3,.6],['banana1',3.6,.4]],way:3.6}),
  near('Bananas',1780,1892,{lone:[[1804,-6.9,'giant4',17,1.25],[1852,7.0,'palm3',14,1]],line:[['hedge',1,6.0,1790,1836]],brush:[['banana1',3.8,.7],['banana0',3.4,.3]],way:3.2}),
  near('Pasture gate',1934,2088,{lone:[[1958,7.0,'giant7',17,1.25],[2012,-6.9,'giant4',18,1.25]],line:[['live',-1,5.9,1940,1998],['live',1,6.1,1990,2060]],things:[['gate',1984,6.2]],way:3.7}),
  near('Fallen giant',2246,2408,{lone:[[2286,-7.0,'giant4',17,1.3],[2372,6.9,'giant2',25,1.05]],line:[['live',1,5.9,2282,2350]],things:[['logs',2330,-7.2,-.1]],way:3.4}),
  near('Edge of the bananas',2600,2746,{lone:[[2626,6.9,'giant4',17,1.25],[2700,-7.0,'palm3',14,1]],line:[['hedge',-1,6.1,2604,2664],['live',1,6.0,2646,2712]],brush:[['banana1',3.6,.6],['treefern0',2.8,.4]],way:3.5}),
  near('Last crowns',2972,3090,{lone:[[2996,-6.9,'giant7',17,1.25],[3044,7.0,'giant4',17,1.25]],line:[['live',1,6.0,2984,3040]],way:3.8}),
  // Out of the river into the green again: tree ferns and bananas dripping on one hand, one great crown over the way.
  near('Out of the river',938,996,{lone:[[960,6.9,'giant4',18,1.3],[984,-7.0,'palm3',14,1]],line:[['hedge',-1,6.0,942,982]],brush:[['treefern0',3.4,.6],['banana1',3.8,.4]],way:3.2})
 ],
 // The park has kept its iron rails since they fenced the deer in; the ha-ha is a wall of the same stone as the house.
 autumn:[
  near('Iron rail by the start',100,206,{lone:[[134,7.0,'oak1',21,1.15]],line:[['iron',-1,5.8,104,162]],way:3.6}),
  near('Second oak',214,402,{lone:[[244,-13.5,'beech1',24,.95],[340,6.9,'oak1+',21,1.15]],line:[['iron',1,5.9,226,276],['iron',-1,6.0,326,372]],way:3.8}),
  near('Out of the ride',590,696,{lone:[[604,6.9,'beech1',24,.95],[656,-7.0,'oak1',21,1.15]],line:[['iron',-1,6.0,596,640]],way:3.7}),
  near('Along the ha-ha',820,1036,{lone:[[926,-7.0,'oak1',22,1.2],[972,7.0,'beech1',25,.95]],line:[['dry',1,6.2,884,962],['iron',-1,6.0,946,1008]],things:[['logs',846,7.2]],way:3.5}),
  near('Deer rail',1042,1196,{lone:[[1056,6.9,'oak1+',21,1.15],[1124,-6.9,'oak1',21,1.2]],line:[['iron',1,5.8,1066,1142],['dry',-1,6.3,1046,1096]],things:[['stile',1101,-6.3]],way:3.3}),
  near('Between the rails',1206,1388,{lone:[[1256,-7.0,'beech1',25,.9],[1306,7.0,'oak1',21,1.2],[1362,-7.2,'oak1+',21,1.15],[1238,8.2,'oak1+',21,1.25]],line:[['iron',0,5.8,1244,1318]],things:[['logs',1236,-7.4,.1]],way:2.9}),
  near('Felled in spring',1548,1726,{lone:[[1604,7.0,'oak1',22,1.2],[1676,-6.9,'beech1',25,.95]],line:[['iron',-1,5.9,1600,1652],['dry',1,6.2,1636,1704]],things:[['logs',1590,-7.2,.06],['logs',1562,7.3,-.05]],way:3.5}),
  near('Under the wall',1732,1922,{lone:[[1784,-7.0,'oak1+',21,1.15],[1850,7.0,'beech1',25,.9],[1896,-7.2,'oak1',20,1.1]],line:[['dry',-1,6.1,1792,1868],['iron',1,6.0,1774,1830]],way:3.3}),
  near('Back to the oaks',2194,2506,{lone:[[2214,7.0,'oak1',21,1.2],[2276,-7.0,'oak1',22,1.2],[2326,7.0,'beech1',25,.95],[2380,-6.9,'oak1+',21,1.15],[2446,7.1,'oak1',21,1.1]],line:[['iron',1,5.8,2256,2316],['dry',-1,6.2,2310,2372],['iron',-1,6.0,2414,2478]],things:[['gate',2305,-6.2],['logs',2356,7.3]],way:3.5}),
  near('Below the hanger',2664,2786,{lone:[[2760,-7.0,'oak1',21,1.2]],line:[['iron',-1,5.9,2674,2744],['dry',1,6.2,2736,2782]],way:3.4}),
  near('To the finish',3014,3128,{lone:[[3034,7.1,'oak1',20,1.1]],line:[['iron',-1,6.2,3018,3092]],way:4.2}),
  // The avenue of the arrival picture is ridden: ten golden maples stand along the first gallop, and the first fence at its end.
  near('Avenue of maples',4,48,{rank:['maple1!',18.5,8.6,8.8,.78],lone:[[4,17,'beech0',14,1],[18,-18,'maple0',12,1],[29,18.5,'maple1!',13,1],[42,-17,'beech0',13,1],[47,19,'maple0',12,1]],way:3.2}),
  // The house stands between two dark oaks, and the lawn opens behind them. Where the herd has gone by, old trees of the park.
  near('Two oaks before the house',1958,1978,{lone:[[1966,-9.6,'oak1',21,1.2],[1969,9.8,'oak1+',20,1.2]],brush:[['briar0',1.2,1]],things:[['logs',1961,7.4,.1]],way:3.2}),
  near('Old trees of the lawn',2098,2190,{lone:[[2114,7.4,'oak1',21,1.2],[2150,-7.4,'beech1',25,1],[2176,7.2,'oak1+',20,1.15]],line:[['iron',1,5.9,2100,2168],['iron',-1,6.1,2126,2186]],things:[['logs',2136,-7.3,.1]],way:3.3})
 ],
 blossom:[
  near('First cherry',98,206,{lone:[[128,6.8,'cherry1',13.5,1],[168,-7.0,'cherry1',14,1]],line:[['bamboo',-1,5.7,102,152]],way:3.3}),
  near('Bamboo fence',224,326,{lone:[[252,-6.8,'cherry1',13.5,1],[284,7.0,'cherry1',14,1]],line:[['bamboo',1,5.6,232,276]],way:3.2}),
  near('Azaleas',338,456,{lone:[[368,7.0,'cherry1',13,1],[396,7.0,'cherry1',14,1],[424,-6.9,'cherry1',13.5,1]],line:[['hedge',-1,5.8,344,398],['bamboo',1,5.6,376,428]],brush:[['azalea1',1.5,1]],things:[['lantern',384,6.3],['lantern',434,6.3]],way:3.5}),
  near('Six of stone',470,640,{lone:[[494,-6.8,'cherry1',14,1],[552,6.9,'cherry1',14,1]],line:[['bamboo',1,5.6,484,536],['hedge',-1,6.0,536,574]],brush:[['azalea1',1.4,1]],things:[['jizo',589,5.9],['lantern',597,6.3]],way:3.1}),
  near('Three cherries',862,984,{lone:[[884,6.8,'cherry1',13.5,1],[911,-6.9,'cherry1',14,1],[958,7.0,'cherry1',14,.95]],line:[['bamboo',-1,5.6,918,962],['hedge',1,5.9,870,916]],brush:[['azalea1',1.4,1]],things:[['lantern',876,-6.2]],way:3.2}),
  near('To the tea house',1006,1174,{lone:[[1026,-6.8,'cherry1',13.5,1],[1078,6.9,'cherry1',14,1],[1150,-7,'cherry1',13,1]],line:[['bamboo',1,5.6,1020,1066],['hedge',-1,5.9,1046,1092]],brush:[['azalea1',1.4,1]],way:3.2}),
  near('Under the cherries',1222,1372,{lone:[[1240,6.9,'cherry1',14,1],[1263,-6.8,'cherry1',14,1],[1312,7.0,'cherry1',13.5,1]],line:[['bamboo',-1,5.6,1278,1338],['hedge',1,5.9,1250,1290]],brush:[['azalea1',1.5,1]],things:[['jizo',1326,5.9]],way:3.0}),
  near('Cedar logs',1384,1476,{lone:[[1410,-6.9,'cherry1',13.5,1]],line:[['bamboo',1,5.7,1400,1452]],things:[['logs',1434,-7.0]],way:3.4}),
  near('Way to the gates',1512,1698,{lone:[[1532,-6.9,'cherry1',14,1],[1572,6.8,'cherry1',14,1],[1628,-7.0,'cherry1',13,1]],line:[['bamboo',1,5.6,1586,1636],['bamboo',-1,5.6,1642,1692],['hedge',-1,5.9,1550,1602]],brush:[['azalea1',1.4,1]],things:[['lantern',1548,6.2],...[1604,1613,1622,1631,1640,1649,1658,1667,1676,1685].flatMap((m,i)=>[['lantern',m,6.3,.05*(i%3),.92+.05*(i%4)],['lantern',m+4,-6.6,-.04*(i%4),.9+.06*(i%3)]] as const)],way:3.0}),
  near('Out of the cedars',1846,1994,{lone:[[1874,6.8,'cherry1',14,1],[1906,-6.9,'cherry1',13,1],[1958,7.0,'cherry1',14,1]],line:[['bamboo',-1,5.6,1864,1894],['hedge',1,5.9,1890,1938]],brush:[['azalea1',1.5,1]],way:3.2}),
  near('Lanterns again',2600,2806,{lone:[[2618,-6.8,'cherry1',14,1],[2684,6.9,'cherry1',14,1],[2698,-6.9,'cherry1',14,1],[2712,7.2,'cherry1',13.5,1],[2724,-7.2,'cherry1',14,1],[2738,7.0,'cherry1',13.5,1],[2750,-7.0,'cherry1',13,1],[2762,6.8,'cherry1',13,1],[2796,-6.8,'cherry1',13.5,1]],line:[['bamboo',1,5.6,2612,2664],['hedge',-1,5.9,2690,2752],['hedge',1,5.9,2702,2744]],brush:[['azalea1',1.5,1]],way:3.1}),
  near('Last blossom',2978,3074,{lone:[[3044,7,'cherry1',13,1]],line:[['bamboo',-1,5.6,3030,3070]],things:[['jizo',2990,5.9]],way:3.3}),
  // Out of the box under the first cherries, their boughs over him from both hands, and a row of lanterns.
  near('Cherry gate',4,48,{rank:['cherry1',14,7.6,7.4,.95],lone:[[8,16.5,'cherry0',11,1],[17,-17,'cherry0',10,1],[30,17,'cherry1',11,1],[40,-16.5,'cherry0',11,1]],line:[['hedge',-1,6.0,6,44],['hedge',1,11.8,8,38]],brush:[['azalea1',1.2,1]],things:[['lantern',12,-5.9],['lantern',12,11.4],['lantern',30,-5.9],['lantern',30,11.4]],way:3.0})
 ],
 lavender:[
  near('Down from the pergola',212,300,{lone:[[228,-6.6,'olive2',9,.9],[258,7.0,'stone2',15,.95]],line:[['dry',1,5.9,232,276]],way:3.3}),
  near('First wall',98,204,{lone:[[126,6.6,'olive2',8.8,.9],[176,-7.0,'stone2',15,.9]],line:[['dry',-1,5.9,112,166]],way:3.3}),
  near('Two cypresses',308,404,{lone:[[336,6.2,'cypress2',14.5,.85],[342,-6.4,'cypress2',15.5,.85],[380,7.0,'stone2',15,.9]],line:[['dry',1,5.9,344,374]],way:3.2}),
  near('Behind the ranks',806,896,{lone:[[822,-6.6,'olive2',8.8,.9]],line:[['dry',1,6.0,814,840]],way:3.6}),
  near('Wall with a stile',902,1034,{lone:[[920,-7.0,'stone2',16,.95],[958,6.8,'olive2',9,.9],[1004,-6.6,'olive2',8.6,.9]],line:[['dry',1,5.9,908,944],['dry',-1,6.0,934,990]],things:[['stile',948,6.0],['bales',1016,7.0]],way:3.1}),
  near('Above the well',1042,1160,{lone:[[1060,6.6,'olive2',9,.9],[1082,-6.5,'cypress2',15,.85],[1122,7.1,'stone2',15.5,.9]],line:[['dry',-1,5.9,1060,1078]],way:3.4}),
  near('The bee garden',1654,1850,{lone:[[1666,-7.0,'stone2',16,.95],[1744,6.6,'olive2',9,.9],[1786,-6.5,'olive2',8.6,.9],[1812,7.0,'stone2',15.5,.9]],line:[['dry',1,5.9,1672,1704],['dry',-1,5.9,1748,1782]],things:[['hives',1764,6.6],['bales',1826,-7.0,.3]],way:3.3}),
  near('Old terrace',1862,1980,{lone:[[1884,-6.6,'olive2',9,.9],[1932,6.9,'stone2',16,.95],[1958,-6.3,'cypress2',15,.85]],line:[['dry',1,5.9,1876,1922],['dry',-1,6.0,1904,1944]],way:3.0}),
  near('Under the stone pines',2026,2244,{lone:[[2044,6.9,'stone2',16.5,1],[2076,-7.4,'stone2',16.5,.9],[2118,6.6,'olive2',9,.9],[2166,-6.6,'olive2',8.8,.9],[2202,7.0,'stone2',16,.95]],line:[['dry',-1,5.9,2084,2150],['dry',1,6.0,2130,2184]],things:[['bales',2094,6.9]],way:3.2}),
  near('Behind the lavender',2390,2470,{lone:[[2408,-6.4,'cypress2',14.5,.85]],line:[['dry',1,5.9,2394,2424]],way:3.5}),
  near('Olives on the wall',2504,2690,{lone:[[2520,6.6,'olive2',9,.9],[2566,-7.0,'stone2',16,.95],[2604,6.6,'olive2',8.6,.9],[2634,-6.4,'cypress2',15,.85]],line:[['dry',1,5.9,2526,2592],['dry',-1,6.0,2580,2626]],way:3.1}),
  near('Farm road',2696,2866,{lone:[[2716,-6.6,'olive2',9,.9],[2752,7.0,'stone2',16,.95],[2822,-7.0,'stone2',15.5,.9]],line:[['dry',-1,5.9,2724,2776],['dry',1,6.0,2762,2806]],things:[['stile',2720,6.2],['bales',2838,6.9,.2]],way:3.2}),
  // The first gallop goes under stone pines, as the old roads leave Rome.
  near('Pines of the old road',4,48,{rank:['stone2',15.5,10.6,8.2,.9],line:[['dry',-1,5.9,8,42],['dry',1,11.4,8,42]],lone:[[10,15.5,'olive2',8,1],[24,-16,'olive2',8,1],[40,16,'olive2',7.5,1]],way:3.0}),
  // Before the turn at the vineyard: three cypresses, as they stand at every fork of a farm road there, and an olive on its wall.
  near('Three cypresses',1400,1492,{lone:[[1420,-6.4,'cypress2',14,.85],[1430,-6.6,'cypress2',16,.85],[1441,-6.4,'cypress2',15,.85],[1470,6.6,'olive2',9.2,.95]],line:[['dry',1,5.9,1436,1486]],things:[['bales',1412,7.0,.2]],way:3.1}),
  near('Gate of the lavender',2246,2275,{lone:[[2250,-6.5,'cypress2',15,.85],[2257,6.5,'cypress2',16,.85],[2266,-6.7,'olive2',9,.9]],line:[['dry',1,5.9,2246,2272],['dry',-1,6.0,2256,2274]],things:[['pillar',2272,6.7]],way:2.9})
 ],
 heather:[
  near('Before the birches',528,656,{lone:[[548,6.9,'birch1',13,.95],[578,-7.0,'pine3',16,1]],line:[['dry',1,5.9,556,604]],way:3.5}),
  near('March dyke',168,214,{line:[['dry',-1,6.1,170,196]],way:3.4}),
  near('Dyke at the burn',287,310,{line:[['dry',-1,6.1,290,309]],way:3.3}),
  near('Dyke after the burn',369,398,{line:[['dry',1,5.9,371,385]],way:3.3}),
  near('Peats',404,526,{lone:[[438,7.0,'pine4',13,1.05]],line:[['posts',-1,5.8,412,470]],things:[['peats',494,-6.8],['peats',501,-7.1,.3,.85]],way:3.8}),
  near('Above the glen',792,980,{lone:[[812,-6.8,'birch2',10,1],[892,7.0,'pine3',16,1],[962,-7.0,'birch1',13,.95],[934,-7.4,'pine3',16,1],[948,7.1,'birch1',13,.95],[974,7.4,'pine4',14,1]],line:[['dry',-1,5.9,872,940],['posts',1,5.8,914,972],['dry',-1,6.1,947,978]],things:[['peats',846,6.9]],stones:9,way:3.3}),
  near('Old boundary',1402,1512,{lone:[[1420,-6.9,'pine4',13,1.05],[1486,6.8,'birch2',10,1]],line:[['dry',1,5.9,1406,1452],['posts',-1,5.8,1446,1500]],way:3.5}),
  near('To the fold',1632,1680,{things:[['peats',1640,6.9],['peats',1648,7.2,.4,.8]],way:3.3}),
  near('Wet corner',1764,1822,{lone:[[1772,7.0,'pine4',13,1.05]],line:[['rushes',-1,6.4,1766,1800]],way:3.6}),
  near('Before the drove road',1930,2044,{lone:[[1954,6.8,'birch1',13,.95],[2024,-6.9,'birch2',10,1]],line:[['dry',-1,5.9,1960,2010],['posts',1,5.8,1980,2030]],way:3.3}),
  near('Long dyke',2150,2390,{lone:[[2212,-7.0,'pine3',16,1.05],[2262,6.8,'birch1',13.5,.95],[2322,-7.0,'pine3',16.5,1.05],[2362,7.0,'pine4',13,1]],line:[['dry',1,5.9,2206,2256],['dry',1,5.9,2272,2316],['posts',-1,5.8,2226,2296],['dry',-1,5.9,2300,2350]],things:[['gate',2268,6.0],['peats',2176,-6.9]],way:3.2}),
  near('Moor road',2396,2644,{lone:[[2436,6.9,'pine4',13.5,1.05],[2502,-6.8,'birch1',13.5,.95],[2556,7.0,'pine3',16,1],[2618,-6.9,'birch2',10,1]],line:[['dry',-1,5.9,2436,2490],['posts',1,5.8,2460,2540],['dry',-1,6.0,2524,2570]],things:[['peats',2584,6.9],['peats',2592,7.2,.3,.8]],way:3.4}),
  near('Last dyke',2778,3070,{lone:[[2800,7.0,'pine3',16.5,1],[2862,-6.8,'birch1',13.5,.95],[2918,6.9,'pine4',14,1.05],[2972,-6.9,'birch2',10.5,1]],line:[['dry',1,5.9,2838,2906],['posts',-1,5.8,2880,2950],['dry',-1,5.9,2984,3040]],things:[['gate',2910,6.0],['peats',3006,6.9]],way:3.3}),
  // Out of the box between the dykes of the sheep walk, two old pines at its end.
  // A black lochan in the hollow under the line: the arches and the steam of the train stand in it upside down.
  near('Lochan under the viaduct',1124,1203,{wild:12,pond:{side:-1,at:1161,drop:.46,deep:1.1,shore:[[1131,15,19],[1138,10.5,23],[1147,7.9,26],[1157,7.0,27],[1168,7.1,27],[1179,7.8,26],[1188,9.6,23],[1197,14,19]]},line:[['posts',1,5.8,1128,1166]],way:3.2}),
  near('Sheep walk',4,48,{line:[['dry',-1,5.9,6,45],['dry',1,14.2,8,40]],lone:[[13,-8.6,'pine4',13,1.05],[27,17.5,'pine3',17,1],[43,9.8,'birch1',12.5,.95]],brush:[['briar0',1.0,1]],way:3.1})
 ],
 // The black boards of the horse farm run here already (paddocks.ts): what is missing are the old trees at the way.
 bluegrass:[
  near('First boards',92,212,{lone:[[132,-8.3,'oak1+',21,1.25],[196,7.0,'maple1+',17,1]],way:3.6}),
  near('Along the paddock',220,436,{lone:[[252,7.0,'maple3+',21,1.05],[326,-7.0,'oak1+',21,1.1],[398,7.1,'maple1+',17,1]],things:[['bales',372,-7.0]],way:3.4}),
  near('Out of the creek wood',556,674,{lone:[[574,-7.0,'maple1+',17,1],[610,6.9,'oak1+',21,1.15]],way:3.6}),
  near('Tobacco road',788,1016,{lone:[[806,7.0,'oak1+',21,1.1],[850,-6.9,'maple3+',22,1.05],[894,-8.4,'oak1+',21,1.25],[998,7.0,'maple3+',22,1.05]],things:[['bales',848,7.0,.2]],way:3.2}),
  near('Between black boards',1020,1172,{lone:[[1062,-8.4,'oak1+',21,1.25],[1118,-7.0,'maple1+',17,1]],way:2.9}),
  near('Burley field',1292,1378,{things:[['bales',1356,7.0,.1]],lone:[[1312,-7.0,'maple3+',21,1.05]],way:3.6}),
  near('Paddock on the left',1382,1570,{lone:[[1404,8.4,'oak1+',22,1.25],[1466,-8.6,'maple3+',22,1.15],[1546,6.9,'maple3+',22,1.05]],things:[['bales',1552,-7.0]],way:3.1}),
  near('Boards again',1576,1696,{lone:[[1622,-8.6,'oak1+',22,1.25],[1684,7.6,'maple1+',19,1.05]],way:3.4}),
  near('Behind the oaks',2582,2772,{lone:[[2606,7.0,'maple3+',21,1.05],[2690,-8.7,'oak1+',22,1.25],[2740,7.0,'maple3+',22,1.05]],way:3.3}),
  near('Home stretch',2776,3128,{lone:[[2800,-7.0,'oak1+',21,1.1],[2852,6.9,'maple3+',22,1.05],[2940,-8.6,'oak1+',22,1.25],[2990,9.0,'maple3+',22,1.2],[3080,-7.1,'maple3+',22,1.05]],things:[['bales',3058,7.0,.15]],way:3.3}),
  // The way bends down into a dale and out of it again: a wall leads round the bend, white sycamores mark where it turns.
  near('Sycamore bend',1962,2104,{lone:[[1976,-8.6,'maple1+',22,1.2],[2018,-8.4,'oak1+',22,1.25],[2060,-8.8,'maple1+',21,1.15],[2094,7.0,'maple3+',20,1.05]],line:[['dry',-1,5.9,1966,2006],['dry',-1,6.0,2030,2088]],things:[['bales',2042,7.0,.2]],way:3.2})
 ],
 alps:[
  near('Cut last winter',376,498,{lone:[[392,-6.9,'spruce1',24,.9],[452,7.0,'pine1',22,.95]],line:[['split',1,5.8,380,416]],things:[['logs',470,-7.0]],way:3.5}),
  near('Larches in the meadow',604,680,{lone:[[618,6.9,'spruce4',22,.95],[650,-7.0,'birch1+',15,.95]],way:3.7}),
  near('Rail on the hill',806,1052,{lone:[[826,-6.9,'spruce1',24,.9],[934,6.9,'spruce4',23,.95],[1020,-6.9,'birch1+',15.5,.95],[1032,-7.4,'birch1+',14,.9]],line:[['split',1,5.8,816,850],['split',-1,5.8,908,990]],things:[['logs',890,7.1]],way:3.3}),
  near('Below the ridge',1536,1750,{lone:[[1584,-6.9,'spruce1',24,.9],[1640,6.9,'pine1',23,.95],[1712,-7.0,'birch1+',15.5,.95]],line:[['split',1,5.8,1572,1632],['split',-1,5.9,1660,1724]],way:3.4}),
  near('Out of the aspens',1898,2110,{lone:[[1912,6.9,'spruce4',22,.95],[1998,-6.9,'spruce1',24,.9],[2062,6.9,'birch1+',15.5,.95]],line:[['split',-1,5.8,1904,1940],['split',1,5.8,1994,2050],['split',-1,5.9,2070,2106]],things:[['logs',2026,-7.1]],way:3.4}),
  near('Second meadow',2386,2492,{lone:[[2470,-7.4,'spruce1',24,.9],[2462,6.9,'pine1',23,.95]],line:[['split',-1,5.8,2440,2484]],way:3.5}),
  near('To the finish',2856,3104,{lone:[[2874,6.9,'spruce4',23,.95],[2938,-6.9,'spruce1',24,.9],[3022,7.0,'birch1+',15.5,.95],[3072,-7,'spruce4',21,.95]],line:[['split',-1,5.8,2868,2918],['split',1,5.8,2944,3002],['split',-1,5.9,3056,3098]],way:3.5}),
  // The ice left its stones here: a sunken way between banks with spruces on them, and the mountain at its end.
  {kind:'hollow',name:'Between the moraines',from:1236,to:1322,deep:24,near:7.8,step:9,roof:[['spruce4',24,.5,.95],['pine1',25,.5]],mid:[['spruce1',17,.5],['spruce3',13,.5]],young:[['spruce3',5,.6],['birch2+',5,.4]],brush:[['hazel1',1.7,.5],['briar0+',1.2,.5]],full:[5,9,8,20],bank:[2.3,1.9],roots:true,dead:5,stones:30,way:3.0,beams:5},
  // Hay is made here in June. Two old larches in the middle of it.
  near('Haymakers',1392,1484,{lone:[[1406,7.0,'spruce4',23,1],[1448,-7.0,'pine1',24,.95]],line:[['split',-1,5.8,1396,1436],['split',1,5.9,1442,1482]],things:[['bales',1421,7.0,.2],['bales',1430,8.6,.6,.9],['logs',1470,-7.1]],way:3.3}),
  // Ponderosas as they stood before the axe: red trunks far apart, sun on the grass between them.
  {kind:'wood',name:'Old ponderosas',from:2498,to:2588,deep:34,near:6.2,step:6.4,roof:[['pine1',30,.8,.95],['pine1',26,.2]],front:[['pine1',32,1,.9]],mid:[['pine1',19,.6],['spruce1',16,.4]],young:[['pine2',5,.7],['spruce3',5,.3]],brush:[['briar0+',1.0,.6],['hazel1',1.4,.4]],full:[14,14,6,9],roots:true,dead:5,stones:8,way:3.2,beams:10},
  // The fire went no further than this: green spruces and young aspens, and the rail that was put up again.
  near('Where the fire stopped',2334,2384,{lone:[[2342,-7.0,'birch1+',15,.95],[2350,7.0,'spruce4',22,.95],[2363,-7.2,'spruce1',24,.9],[2374,7.1,'birch1+',15.5,.95],[2380,-7.0,'birch2+',13,.9]],line:[['split',-1,5.7,2336,2366],['split',1,5.8,2352,2382]],things:[['logs',2357,7.2,.1]],brush:[['hazel1',1.6,.5],['briar0+',1.2,.5]],stones:12,way:3.2})
 ],
 shore:[
  near('Way to the sea',30,216,{lone:[[60,-6.9,'pine1',18,.95],[136,6.9,'pine1',19,.95]],line:[['posts',1,5.7,40,92],['sand',-1,5.6,106,176],['posts',1,5.7,166,210]],way:3.4}),
  near('Second fence of pales',318,400,{line:[['sand',1,5.6,322,356],['posts',-1,5.7,364,396]],way:3.5}),
  near('Groynes',504,696,{things:[['groyne',516,5.2],['groyne',606,-5.2],['groyne',648,5.2],['boat',632,-7.2,.15,.9]],line:[['posts',-1,5.6,652,690]],way:3.7}),
  near('Mooring posts',1004,1148,{things:[['groyne',1012,5.2],['dinghy',1040,-6.6,.4,1],['groyne',1056,-5.2],['pots',1070,6.2],['groyne',1140,-5.2]],line:[['marram',0,5.6,1096,1148],['posts',-1,5.7,1092,1132]],way:3.6}),
  near('Out of the creek',1284,1346,{line:[['posts',-1,5.7,1286,1318],['sand',1,5.6,1300,1340]],way:3.4}),
  // Marram holds the sand along the way, in clumps that the wind has combed.
  near('Bent pines',1447,1526,{lone:[[1462,-6.8,'pine1',17,.95],[1510,6.9,'pine1',18,.95],[1492,-7.2,'pine1',16,1]],line:[['marram',0,5.3],['sand',1,5.6,1450,1482],['posts',-1,5.7,1476,1520]],way:3.3}),
  near('Between the dunes',1637,1700,{line:[['posts',1,5.7,1640,1674]],way:3.4}),
  near('Low sand',1792,1986,{lone:[[1866,-7.4,'pine2',12,1.05],[1897,7.3,'pine1',15,1]],things:[['groyne',1812,5.2],['groyne',1884,-5.2],['groyne',1916,5.2],['dinghy',1902,-6.8,.5,1],['pots',1938,6.3]],line:[['marram',0,5.3],['sand',-1,5.6,1796,1830],['posts',1,5.7,1850,1880],['posts',-1,5.7,1944,1984]],way:3.6}),
  near('Down from the box',4,28,{line:[['posts',-1,5.7,5,27],['posts',1,13.4,6,27]],way:3.4})
 ]
}
// Where a moment needs the whole sky (close.ts) no tree may stand and no room begins. What is no higher than his boot may:
// in Kentucky, under the balloons, a fence of field stone that changes sides with the way, bales, a gate that stands open.
export const asides:Partial<Record<string,readonly Room[]>>={
 bluegrass:[near('Fence of field stone',1702,1952,{line:[['dry',1,5.9,1708,1752],['dry',-1,6.0,1776,1848],['dry',1,5.9,1880,1932]],things:[['gate',1758,6.2],['bales',1767,7.0,.15],['bales',1773,8.9,.6,.9],['bales',1731,-7.1,.1],['logs',1860,-7.2,.1],['bales',1868,7.2,.2],['bales',1941,-7.1,-.1]]})]
}
