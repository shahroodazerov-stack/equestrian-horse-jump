// What the ring announcer says over the loudspeakers. He is no commentator: he reads
// out what everybody in the ground has to know. Each has several forms, the fullest
// first. If nobody has recorded a name, the next one does without it.
export type Call='five'|'four'|'three'|'two'|'ones'|'go'|'open'|'ground'|'single'|'through'|'decider'|'ride'|'last'|'again'|'clear'|'lead'|'off'|'faults'|'over'|'one'|'out'|'gone'|'sixth'|'fifth'|'fourth'|'third'|'second'|'winner'|'shared'|'thirdTeam'|'secondTeam'|'winnerTeam'
export const lines:Record<Call,readonly string[]>={
 // A class begins.
 open:['Ladies and gentlemen, welcome to {city}. This is {cls}.','Ladies and gentlemen, this is {cls}.','Ladies and gentlemen, welcome to {city}.'],
 ground:['The first round is over {efforts} jumps, and the time allowed is {limit} seconds.'],
 single:['One round, over {efforts} jumps, and the time allowed is {limit} seconds.'],
 through:['Every clear round goes through to the jump-off.'],
 decider:['The jump-off is over {efforts} jumps, and the time allowed is {limit} seconds.'],
 // A pair comes in. These and the results are heard when the two at the microphone are off.
 ride:['Now in the ring, for {country}, {rider}, riding {horse}.','Now in the ring, for {country}, riding {horse}.','Now in the ring, for {country}, {rider}.','Now in the ring, for {country}.'],
 last:['The last to go, for {country}, {rider}, riding {horse}.','The last to go, for {country}, riding {horse}.','The last to go, for {country}.'],
 again:['Back for the jump-off, for {country}, {rider}, riding {horse}.','Back for the jump-off, for {country}, riding {horse}.','Back for the jump-off, for {country}.'],
 // The result.
 clear:['Clear. The time, {time}.'],
 lead:['Clear, and in the lead. The time, {time}.'],
 off:['Clear, and through to the jump-off.'],
 faults:['{faults} faults. The time, {time}.'],
 over:['{faults} faults, for the time.'],
 one:['One fault, for the time.'],
 out:['The pair is eliminated.'],
 gone:['The rider has retired.'],
 // In the start box of a ride across the country, one word a second.
 five:['Five.'],four:['Four.'],three:['Three.'],two:['Two.'],ones:['One.'],
 go:['Off you go, and good luck.'],
 // The prize-giving, from the last to the first.
 sixth:['In sixth place, for {country}, {rider}.','In sixth place, for {country}, riding {horse}.','In sixth place, for {country}.'],
 fifth:['In fifth place, for {country}, {rider}.','In fifth place, for {country}, riding {horse}.','In fifth place, for {country}.'],
 fourth:['In fourth place, for {country}, {rider}.','In fourth place, for {country}, riding {horse}.','In fourth place, for {country}.'],
 third:['In third place, for {country}, {rider}.','In third place, for {country}, riding {horse}.','In third place, for {country}.'],
 second:['In second place, for {country}, {rider}.','In second place, for {country}, riding {horse}.','In second place, for {country}.'],
 winner:['The winner of {cls}, for {country}, {rider}, riding {horse}.','The winner of {cls}, for {country}, riding {horse}.','The winner of {cls}, for {country}, {rider}.','The winner of {cls}, for {country}.','The winner, for {country}, {rider}, riding {horse}.','The winner, for {country}, {rider}.','The winner, for {country}.'],
 shared:['Sharing first place, for {country}, {rider}.','Sharing first place, for {country}, riding {horse}.','Sharing first place, for {country}.'],
 thirdTeam:['In third place, the team from {country}.'],
 secondTeam:['In second place, the team from {country}.'],
 winnerTeam:['The winners of {cls}, the team from {country}.','The winners, the team from {country}.']
}
