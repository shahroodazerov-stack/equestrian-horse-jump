// The ratings of a horse that decide on the way to the fence, ridden: courage and rideability.
import {strict as ok} from 'node:assert'
import {base,go,rate,wins} from './ratings-kit'
wins('courage','looks')
// Easier to shorten: how strong he is in the hand in front of the fences. Up to 25 it was read
// off the rails. On 26 a hot horse brings his own canter along and has fewer of them under a
// rider who drives every stride himself, and he pulls all the same.
{const a={temper:base.temper+22},b={temper:base.temper-22},[x,y]=[go(a),go(b)];ok.ok(rate(b).rideability>rate(a).rideability&&y.heat<x.heat*.8,`rideability: ${x.heat} and ${y.heat} in the hand`);console.log('rideability, in the hand',x.heat.toFixed(2),y.heat.toFixed(2),'rails',x.rails,y.rails)}
