// What each show ground is known for, by its city. The best thing comes first: it stands
// behind the first fence that one sees, and the second one has a picture of its own.
// The measures were read out of the built scenes: `tall` is what one sees of it over the stands
// from the ring, with whatever towers behind it in the same picture. In Paris they are
// those of the great ring, and they move with its far end where the ring is smaller.
import {floorAt} from '../../../content/small'
import type {Known} from './known'
export const arenas:Record<string,readonly Known[]>={
 Paris:[
  {what:'the golden staircase with the red carpet',at:[0,7,-floorAt(5).north-11.7],tall:14,half:15},
  {what:'the glass roof, and the clock below it',at:[0,15,-floorAt(5).north-13],tall:26,half:22,move:'tilt'}],
 Athens:[
  {what:'the long stand under its roof',at:[62,14,-4],tall:20,half:62}],
 Aachen:[
  {what:'the great covered stand',at:[72,15,0],tall:30,half:60},
  {what:'the open bow of the stadium',at:[0,11,-92],tall:22,half:55}],
 Calgary:[
  {what:'the clock tower over the gravel road',at:[4.6,13,65.4],tall:25,half:9},
  {what:'the half-timbered clubhouses',at:[-44,8,-75.6],tall:15,half:34},
  {what:'the long stand with the green fascia',at:[63,5,2.4],tall:9,half:34}],
 Dublin:[
  {what:'the new stand across the lawn',at:[52,9,-49],tall:19,half:67},
  {what:'the white cloth over the Grandstand',at:[-46,11,-42],tall:18,half:60},
  {what:'the clock tower by the gate',at:[23.6,6,69],tall:12,half:4}],
 Rome:[
  {what:'the clock house behind the pavilions',at:[-81,9,7],tall:22,half:16},
  {what:'the public on the slope, and the villa under the pines',at:[50,6,-30],tall:14,half:34}],
 Monaco:[
  {what:'the palace on the rock',at:[0,93,-344],tall:80,half:134},
  {what:'the great yachts',at:[-60,18,-90],tall:45,half:60},
  {what:'the casino',at:[-18,22,165],tall:47,half:32}],
 Doha:[
  {what:'the star lattice',at:[0,22,-92],tall:28,half:37},
  {what:'the fort',at:[2,18,165],tall:36,half:80}],
 Geneva:[
  {what:'the halo over the ring',at:[0,15,0],tall:6,half:22},
  {what:'the lake at dusk',at:[0,15,-74],tall:14,half:43}],
 London:[
  {what:'the court of the hospital',at:[0,20,-92],tall:42,half:81},
  {what:'the bridge of lamps',at:[-14,18,196],tall:44,half:150},
  {what:'the dome',at:[185,52,-300],tall:106,half:40}],
 Hickstead:[
  {what:'the Derby Bank',at:[-43,2,-93],tall:9,half:13},
  {what:'the houses along the lawn',at:[71,6,1],tall:15,half:25},
  {what:'the judges’ house beside the arch',at:[-4.4,6,64],tall:13,half:8}],
 Versailles:[
  {what:'the palace at the end of the canal',at:[8,56,-2820],tall:60,half:300,from:[4,13,62],fov:15},
  {what:'the public on the great stand',at:[0,11,84],tall:24,half:46}],
 Chantilly:[
  {what:'the great stables',at:[-124,14,-43],tall:44,half:98},
  {what:'the castle behind the race track',at:[-92,8,-512],tall:52,half:66,from:[6,7,40],fov:17}],
 'La Baule':[
  {what:'the grand hotel over its tents',at:[52,20,-60],tall:42,half:112},
  {what:'the villas on the dune',at:[17,26,220],tall:52,half:92},
  {what:'the regatta',at:[220,9,-240],tall:19,half:158}],
 Hamburg:[
  {what:'the Derby wall',at:[28,2,-44],tall:7,half:10},
  {what:'the old stand with its blue seats',at:[-72,8,-17],tall:17,half:57},
  {what:'the gatehouse',at:[-5.7,4,70],tall:10,half:13}],
 Stockholm:[
  {what:'the towers and walls of the stadium',at:[0,27,-87],tall:54,half:62},
  {what:'the white ship',at:[-8,40,245],tall:80,half:76},
  {what:'the spires of the old town',at:[108,58,-324],tall:117,half:75}],
 'St. Gallen':[
  {what:'the bank full of people under the flags',at:[62,6,-38],tall:14,half:34},
  {what:'the stand with the red seats',at:[-80,7,-6],tall:16,half:47},
  {what:'the arch at the way in',at:[49,3.5,62],tall:8,half:7}],
 Rotterdam:[
  {what:'the canal houses and the drawbridge',at:[-22,12,-87],tall:26,half:41},
  {what:'the mill by the lake',at:[82,20,-84],tall:42,half:18},
  {what:'the bridge with the bent mast',at:[380,95,-530],tall:160,half:106}],
 Falsterbo:[
  {what:'the lighthouse',at:[-7,28,-97],tall:49,half:17},
  {what:'the bathing huts',at:[18,24,-65],tall:46,half:50},
  {what:'the long bridge',at:[312,66,-745],tall:140,half:210}],
 Wellington:[
  {what:'the green board with the clock',at:[5.5,5.5,70],tall:12,half:17},
  {what:'the white hall along the ring',at:[62,6,9],tall:13,half:56},
  {what:'the three clubs behind the seats',at:[-66,5,-6],tall:12,half:42}],
 'Miami Beach':[
  {what:'the hotels with their neon',at:[-15,25,-98],tall:52,half:88},
  {what:'the white ship',at:[368,22,-560],tall:49,half:98}],
 'New York':[
  {what:'Lower Manhattan across the water',at:[-330,45,-800],tall:120,half:330},
  {what:'the long tent beside the ring',at:[28.7,4,14],tall:9,half:61},
  {what:'the two bridges',at:[-30,20,-1080],tall:36,half:130}],
 'Mexico City':[
  {what:'the mosaic tower',at:[-55,17,-100],tall:34,half:10},
  {what:'the castle on its hill',at:[128,48,-318],tall:56,half:55},
  {what:'the cut paper over the ring',at:[0,10,0],tall:9,half:48}],
 'Rio de Janeiro':[
  {what:'the statue on the mountain',at:[-6,281,-700],tall:77,half:27},
  {what:'the cable way',at:[291,115,-658],tall:202,half:119},
  {what:'the hill of houses',at:[310,34,-213],tall:72,half:150}],
 Shanghai:[
  {what:'the edge of the roof over the stands',at:[44,19,8],tall:24,half:50},
  {what:'the tables on the terraces, and the second roof over them',at:[0,14,-52],tall:22,half:40}],
 Tokyo:[
  {what:'the east stand under its screen',at:[60,14,3],tall:27,half:44},
  {what:'the main office over the far end',at:[0,9,-70],tall:18,half:40}],
 Sydney:[
  {what:'the stand under its bowed roof',at:[60,6,1],tall:14,half:44},
  {what:'the pavilions of the judges',at:[-20,3,29],tall:6,half:5,move:'slide'}],
 AlUla:[
  {what:'the towers of sandstone behind the boards',at:[-215,44,15],tall:88,half:95},
  {what:'the terrace under its sails',at:[30,5,0],tall:10,half:50},
  {what:'the great cliff past the far end',at:[-80,45,-560],tall:95,half:190}],
 'Saint-Tropez':[
  {what:'the harbour front and the bell tower',at:[-19,28,-124],tall:56,half:60},
  {what:'the citadel',at:[92,30,-194],tall:52,half:45},
  {what:'the old racers',at:[250,18,-215],tall:37,half:177}],
 Cascais:[
  {what:'the rose palace',at:[-14,22,-133],tall:49,half:33},
  {what:'the lighthouse and the fort',at:[63,22,-117],tall:49,half:29},
  {what:'the barque under sail',at:[216,29,-160],tall:50,half:46}],
 Vejer:[
  {what:'the white village',at:[34,70,-294],tall:129,half:146},
  {what:'the mills behind the gate',at:[8,24,201],tall:48,half:70},
  {what:'the old mill',at:[-144,22,-285],tall:38,half:12}],
 Barcelona:[
  {what:'the pavilions of tile',at:[0,20,-86],tall:44,half:64},
  {what:'the winding bench',at:[0,8,-78],tall:20,half:55},
  {what:'the church on the hill',at:[31,135,-558],tall:110,half:68}]
}
