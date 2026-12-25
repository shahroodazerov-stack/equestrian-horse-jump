// The first rounds somebody rides, for whoever comes from football or racing and has never
// watched this. Isolde says what a thing costs at the moment when it happens. Each topic comes
// once in an evening, and after a handful of rounds none of them comes at all.
import {caller,expert,type Line,type When} from '../../commentary'

const n={learner:true} as const,enter={...n,phase:'enter'} as const,ride={...n,phase:'ride'} as const,after={...n,phase:'after'} as const
const down:When={...ride,fell:true,kind:['vertical','oxer'],ago:[0,9]},quick=['only','jumpoff'] as const

export const newcomer:readonly Line[]=[...caller('cost',{
 // The call itself, with what it costs, at the first of each.
 n1:['Pole down, and that’s four faults.',{...ride,fell:true,kind:['vertical','oxer'],is:f=>(f.pair??1)<2},'ncall!!'],
 n4:['Down. Four faults.',{...ride,fell:true,kind:['vertical','oxer'],is:f=>(f.pair??1)<2},'ncall!!',-3],
 n5:['Two down, and that’s eight faults.',{...ride,pair:2},'ncall!!'],
 n2:['{He\'s} hit it, but it stays up, so no faults.',{...ride,touched:true,fell:false},'ntouch!!'],
 n3:['Stopped, and that’s four faults.',{...ride,stops:1},'nhalt!!']
}),...expert('rule',{
 // --- Before it begins ---
 n1:['Everybody clear comes back for a shorter round.',{...enter,stage:'first'},'nform!!'],
 n2:['One round each. Fewest faults wins, then the quicker time.',{...enter,stage:'only'},'nform!!'],
 n3:['They’ve all gone clear once, so now the quickest clear wins.',{...enter,stage:'jumpoff'},'nform!!'],
 // --- What it costs ---
 n10:['Four faults for a pole, however lightly {he} touched it.',down,'nfour!!'],
 n11:['Front leg or back leg, a pole is always four.',down,'nfour!!'],
 n12:['One pole and the second round’s gone, that’s how tight this is.',{...down,stage:'first',rails:1,stops:0},'ngone!!'],
 n13:['{She} hit it and got away with it. If it stays up, it costs nothing.',{...ride,touched:true,fell:false,ago:[0,7]},'nrub!!'],
 n14:['Four faults for the stop, and the clock keeps running. Another one and that’s the end of it.',{...ride,stops:1,halted:true},'nstop!!'],
 n15:['There’s a time allowed as well, and going over it costs faults.',{...ride,behind:[1,40],done:[3,20]},'ntime!!'],
 n16:['{Limit} seconds allowed. Being quicker than that gets you nothing in this round.',{...ride,stage:'first',ahead:[1,40],done:[3,20]},'ntime!!'],
 n17:['The quickest clear wins this, so you turn as short as you dare.',{...ride,stage:quick,clean:true,done:[2,20]},'ntime!!'],
 // --- What comes next ---
 n20:['Double next. That’s two jumps, and either of them can cost you four.',{...ride,nshape:'double'},'ncombo!!'],
 n21:['Three jumps in a row coming, and a pole at any of them is four.',{...ride,nshape:'treble'},'ncombo!!'],
 n22:['The next one’s an oxer. It’s wide as well as high, so you want a bit more canter.',{...ride,nshape:'oxer'},'noxer!!'],
 n23:['A vertical next. Come too fast at one of those and the pole goes.',{...ride,nshape:'vertical'},'nupright!!'],
 n24:['Water next. One foot on the tape and it’s four faults.',{...ride,nshape:'water'},'nwater!!'],
 n25:['After this next one, count the strides. It’s built for {twalk}.',{...ride,twalk:[4,8],tdist:'fair'},'nstride!!'],
 n26:['You count the strides between two fences. That gap was built for {walked}.',{...ride,walked:[3,8],ago:[0,4]},'nstride!!'],
 // --- How it stands ---
 n30:['Nothing down yet, and only the clear ones come back.',{...ride,stage:'first',clean:true,done:[4,20],left:[2,9]},'nstake!!'],
 n31:['It takes a clear round to win this now, and a quicker one than {leader}.',{...ride,stage:quick,leadClear:true,clean:true,done:[3,20]},'nstake!!'],
 n32:['Nobody’s gone clear, so a clear round goes straight to the top.',{...ride,stage:quick,clears:0,gone:[2,80],clean:true,done:[3,20]},'nstake!!'],
 n33:['People think the horse does it all. The rider picks the spot {he} jumps from.',{...ride,done:[2,20],fell:false},'nwork!!',-1.6],
 // --- What it came to ---
 n40:['That’s nothing down and inside the time, and that’s all a clear round is.',{...after,clean:true},'nclear!!'],
 n41:['No second round after a pole, because only the clear ones come back.',{...after,stage:'first',rails:[1,30]},'nclear!!'],
 n42:['Nothing fell, but {she} ran over the time, and that costs as well.',{...after,timeOnly:true},'nover!!'],
 n43:['Same faults as the leader, so it came down to the time.',{...after,stage:quick,offBy:[.01,90]},'nlevel!!'],
 n44:['Fewest faults of anybody so far, so that’s the lead.',{...after,stage:quick,leads:true,gone:[2,90],is:f=>f.leadBy===undefined},'nlevel!!']
})]
// Across the country other things cost.
export const newcomerOut:readonly Line[]=[...caller('cost',{
 u1:['Stopped, and that’s twenty faults.',{...ride,stops:1},'nhalt!!']
}),...expert('rule',{
 u1:['Nothing falls down out here. It’s a stop that costs you, or being late home.',{...ride,done:[1,20],stops:0},'nform!!'],
 u2:['Twenty faults for that stop. It’s forty for the next, and at the third {she\'s} out.',{...ride,stops:1,halted:true},'nstop!!'],
 u3:['There’s a time to keep to, and every second over it costs.',{...ride,done:[2,20]},'ntime!!'],
 u4:['Two ways to do the next one. The straight one’s quicker and the long one’s easier.',{...ride,nchoice:true},'nway!!'],
 u5:['A narrow one next. Drift off the middle and {he} can run straight past it.',{...ride,nnarrow:true},'nnarrow!!'],
 u6:['Water next. {He} can’t tell how deep it is, so {he} has to trust the rider.',{...ride,nford:true},'nford!!'],
 u7:['It’s a long way round, so you keep some of the horse for the end.',{...ride,done:[3,10],left:[4,40]},'nsave!!'],
 u8:['No stops and home in time, and nobody can do better than that.',{...after,clean:true},'nclear!!'],
 u9:['Every fence jumped, but late home, and that’s where the faults are from.',{...after,timeOnly:true},'nclear!!']
})]
