// The shots of the prize-giving, in seconds, in the order in which they come.
export type Name='line'|'you'|'winner'|'salute'|'given'|'honoured'|'hall'|'lift'|'post'|'lead'|'shoulder'|'ride'|'together'
export type Cut={shot:Name,long:number}
// All in line, your own face, the salute. Then the lap: from a tripod inside the
// ring, from low in front, and over the shoulder towards the stand.
export const full:Cut[]=[{shot:'line',long:4.4},{shot:'you',long:4},{shot:'salute',long:4.6},{shot:'post',long:4.8},{shot:'lead',long:4.2},{shot:'shoulder',long:4.6}]
// A slow machine shows the two pictures that stand still. A canter at one picture a
// second is no canter. With reduced motion it is one picture.
export const brief:Cut[]=[{shot:'line',long:4.5},{shot:'you',long:4.5}],still:Cut[]=[{shot:'you',long:7}]
// In a Grand Prix the cup is handed over first: off the table, across the sand, and up into two hands (web/people/handing.ts).
// It is the longest picture of the evening, and nothing cuts into it.
export const given:Cut={shot:'given',long:9.8}
// In a Grand Prix the hymn follows for whoever has won it, on the face first and then from
// the whole hall down to the three, until the last chord. It is as long as the music, see web/music/pieces.ts.
export const hymn:Cut[]=[{shot:'honoured',long:5.6},{shot:'hall',long:6}]
// Then it is quiet for a moment, and he lifts the cup: at this second of the picture it leaves the saddle.
export const lift:Cut={shot:'lift',long:4.4},lifts=.7
// The cup is in his hands in these.
export const cupped=(n:Name)=>n==='given'||n==='honoured'||n==='hall'||n==='lift'
// Television has the first pictures of the lap: all of them go by, and then you from the front
// with the others behind you. After that the player has the reins and nobody is seen behind him.
export const off:Cut={shot:'post',long:5.4},facing:Cut={shot:'lead',long:3.4}
export const lapping=(n:Name)=>n==='post'||n==='lead'||n==='shoulder'||n==='ride'||n==='together'
// And the last picture of the evening: side by side before the stand, see together.ts.
export const together:Cut={shot:'together',long:7.5}
export const lasts=(cuts:readonly Cut[])=>cuts.reduce((t,c)=>t+c.long,0)
