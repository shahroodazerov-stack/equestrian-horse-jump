// The shots of the prize-giving, in seconds, in the order in which they come.
export type Name='line'|'you'|'winner'|'salute'|'post'|'lead'|'shoulder'
export type Cut={shot:Name,long:number}
// All in line, your own face, the salute. Then the lap: from a tripod inside the
// ring, from low in front, and over the shoulder towards the stand.
export const full:Cut[]=[{shot:'line',long:4.4},{shot:'you',long:4},{shot:'salute',long:4.6},{shot:'post',long:4.8},{shot:'lead',long:4.2},{shot:'shoulder',long:4.6}]
// A slow machine shows the two pictures that stand still. A canter at one picture a
// second is no canter. With reduced motion it is one picture.
export const brief:Cut[]=[{shot:'line',long:4.5},{shot:'you',long:4.5}],still:Cut[]=[{shot:'you',long:7}]
export const lapping=(n:Name)=>n==='post'||n==='lead'||n==='shoulder'
export const lasts=(cuts:readonly Cut[])=>cuts.reduce((t,c)=>t+c.long,0)
