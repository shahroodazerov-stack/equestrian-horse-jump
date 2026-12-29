// The fronts above a harbour on the Riviera, for the town that asks for them (Region.fronts). Blocks of
// flats from the sixties whose balconies run round the whole house, towers with a grid of recessed
// loggias, a frame of concrete filled with brick, a dark tower of glass, a sheath of pale lattice, and
// the rows of the old town, where every ten metres somebody else chose the paint.
// The numbers go with Style.kind; a hundred times the colour of the awnings and a thousand times what the
// balconies are closed with may be added to them.
export const front={long:10,loggia:11,frame:12,glass:13,lattice:14,row:15} as const
export const cloth={none:0,blue:1,yellow:2,white:3,orange:4,green:5,plain:6,rose:7,/* White, and hardly one of them let down. */linen:8,/* The same in blue. */azure:9} as const
export const parapet={any:0,solid:1000,glass:2000,bars:3000} as const
// Width of one bay in metres. It takes the place of the last case in the table of the other fronts.
export const bays='mod(style,100.)==10.?6.2:mod(style,100.)==11.?3.7:mod(style,100.)==12.?3.1:mod(style,100.)==13.?3.0:mod(style,100.)==15.?3.3:3.2'
// After dark the lamps of the streets paint the foot of every house orange. In the half hour after sunset (0059) they are only just on: a
// little of it by the doors, and the fronts above stand violet in what is left of the sky.
export const streets='if(night>.5&&night<1.1&&wallN.y<.5&&style>-.5&&vKind.w>-500.)glow+=wall*vec3(1.,.50,.17)*(.055*(.62+.38*cos(u*.23+seed*40.))*exp(-v/3.2)+.0012)*/* Up on the hill the lamps stand behind garden walls: from the port one sees no light on the foot of a house there (0059). */mix(1.,.05,smoothstep(170.,420.,length(vViewPosition)*spread));'
export const fronts=/* glsl */`else if(style>9.5){
    float shut_=floor(style/1000.),awn=floor((style-1000.*shut_)/100.),kin=mod(style,100.),calm=smoothstep(.07,.34,px),lie=smoothstep(-.6,.6,v-shadeTop);
    if(kin>14.5){
     // Old houses, wall to wall. Each has its own paint, its own shutters and its own height of storey.
     float n=max(1.,floor(L/10.5+.4)),hw_=L/n,no=floor(u/hw_),pick=h1(no*17.3+seed*131.),pick2=h1(no*5.9+seed*47.);
     vec3 dye=pick<.16?vec3(.74,.48,.20):pick<.28?vec3(.72,.39,.26):pick<.46?vec3(.80,.67,.44):pick<.60?vec3(.76,.54,.39):pick<.78?vec3(.81,.75,.61):pick<.86?vec3(.62,.29,.19):vec3(.80,.61,.26);
     float ns=max(1.,floor(H/(3.1+.7*pick2)+.3)),sh_=H/ns,kv=floor(v/sh_),yv=v-kv*sh_,nw=pick2<.5?3.:2.,bw=hw_/nw,xu=mod(u,hw_),kb=floor(xu/bw),xb=xu-(kb+.5)*bw;
     float me=h1(no*31.7+kv*7.1+kb*3.3+seed*203.),me2=h1(no*11.3+kv*3.7+kb*9.1+seed*77.);
     wall=dye*tex*(.80+.34*broad)*(.86+.2*smoothstep(.25,.75,streak))*mix(vec3(.70,.68,.66),vec3(1.),smoothstep(0.,1.6,v));
     float up=min(yv-.30,sh_-.45-yv),wx=.50,wy0=kv<.5?.3:.62,wy1=min(sh_-.5,kv<.5?2.7:2.5),dw=max(abs(xb)-wx,max(wy0-yv,yv-wy1)),op=inside(dw,px),fr=inside(dw-.13,px)-op;
     float back_,over;vec3 in_=niche(vec2(xb,yv),wx,wy0,wy1,.20,px,back_,over);vec2 q_=in_.xy+in_.z*drop_;
     float shad=inside(max(abs(q_.x)-wx,max(wy0-q_.y,q_.y-wy1)),px+.03);
     wall=mix(wall,vec3(.74,.70,.62),fr*.8);
     vec3 leaf=pick2<.3?vec3(.10,.21,.17):pick2<.55?vec3(.20,.30,.33):pick2<.75?vec3(.36,.35,.32):vec3(.07,.13,.22);
     float shutg=step(.5,kv)*inside(max(abs(abs(xb)-wx-.27)-.25,max(wy0-yv,yv-wy1)),px);wall=mix(wall,leaf*(.85+.3*step(.5,fract(yv*12.))*(1.-calm)),shutg);
     float shutc=step(.80,me)*step(.5,kv);vec3 room=mix(vec3(.022,.024,.026),vec3(.30,.28,.24),step(.55,me2)*.7);
     vec3 pan=mix(room*(.5+.5*shad),leaf*.95,shutc);float cr=inside(min(abs(in_.x)-.028,abs(in_.y-wy1+.62)-.028),px)*(1.-shutc)*(1.-calm)*back_;pan=mix(vec3(.74,.70,.62)*(over>.5?.6:.8),pan,max(back_,shutc));wall=mix(wall,mix(pan,vec3(.62),cr),op);
     sunlit*=mix(1.,mix(shad,1.,shutc),op);glassy=op*back_*(1.-shutc)*(1.-cr)*(1.-step(.55,me2)*.6);crease=mix(1.,.75,op);
     // A balcony of iron before the middle window of the better houses, and a cornice on each.
     float bal=step(.62,pick)*step(.5,kv)*step(abs(kb-floor(nw*.5)),.1);wall=mix(wall,vec3(.05,.055,.06),bal*inside(max(abs(xb)-.95,max(.42-yv,yv-1.45)),px)*mix(.55,.45,calm));wall=mix(wall,vec3(.66,.62,.54),bal*inside(max(abs(xb)-1.05,max(.30-yv,yv-.44)),px));
     wall*=1.-.5*inside(min(xu,hw_-xu)-.05,px)*(1.-calm);float eav=H-v;wall=mix(wall,vec3(.70,.65,.55),inside(eav-.35,px));sunlit*=1.-.75*inside(max(.35-eav,eav-.35-.35*drop_.y),px);
     glow+=night*op*(1.-shutc)*(1.-cr)*step(.52,me2)*step(1.-(fogDensity>8.5?.12:max(some,.55)),fract(me*57.3))*(fogDensity>8.5?mix(vec3(1.,.70,.42),vec3(.94,.92,.86),fract(me*13.7))*(.04+.22*fract(me*31.3)):mix(vec3(1.,.60,.27),vec3(1.,.82,.58),fract(me*13.7))*(.10+.32*fract(me*31.3)));mirror=.08;blur=smoothstep(.05,.4,px);
    }else if(kin>13.5){
     // Scaffold dressed in a lattice of pale metal: close by one sees neither windows nor floors, only a weave.
     float a=abs(fract(u/1.5+.5*mod(floor(v/3.1),2.))-.5)*1.5,c=min(fv,s-fv),g=inside(.30-a,px)*(1.-inside(c-.16,px));g=mix(g,.52,calm);wall=mix(vTrim*(.92+.12*broad),vTint.rgb*.34,g);
     // From across the harbour the weave is one tone, and what stays are the decks behind it and the standards (0183).
     wall*=1.-.34*inside(c-.30,px)-.20*inside(min(u,L-u)-.16,px);sunlit*=mix(1.,.55,g);roughly=.55;glassy=g*.35;mirror=.06;
    }else{
     // Floors, rooms and awnings are metres wide and stay apart until a pixel is as large; only rails and
     // frames run together sooner.
     float haze_=smoothstep(.34,1.05,px);
     // ring_: a tower of glass whose balconies run round it without a break, parapet.bars.
     float ring_=step(12.5,kin)*step(2.5,shut_),deep_=kin<10.5?1.5:kin<11.5?1.15:kin<12.5?.20:mix(.75,1.7,ring_),edge=kin<10.5?.34:kin<11.5?.26:kin<12.5?.40:mix(.42,.62,ring_),side=kin<10.5?w*.5-.08:kin<11.5?w*.5-.40:kin<12.5?w*.5-.15:w*.5-.03+.04*ring_;
     // The narrow end of such a house is a plain wall with one row of small balconies in it.
     float gable=step(L,17.)*step(L+1.,H)*(kin<11.5?step(h1(seed*19.),.75):0.),mid_=step(abs(cu-floor(cols*.5)),.1);side=mix(side,min(side,1.35),gable);gable*=1.-behind_;if(behind_>.5){edge=0.;side=w*.5+.01;}
     float hole=behind_>.5?1.:inside(max(abs(fu)-side,max(edge-fv,fv-(s-.03))),px);if(behind_<.5)hole=mix(hole,(2.*side/w)*(1.-edge/s),smoothstep(.5,1.4,px/s*2.))*mix(1.,mid_,gable);
     float litf=clamp(1.-deep_*drop_.y/(s-edge),.0,1.)*clamp(1.-deep_*abs(drop_.x)/(2.*side),0.,1.);
     // Where real balconies stand before it (behind_), the wall is already as far back as it should be.
     float back_=1.,over=0.;vec3 in_=vec3(fu,fv,deep_);if(behind_<.5)in_=niche(vec2(fu,fv),side,min(.05,edge),s-.03,deep_,px,back_,over);
     float lit=smoothstep(-px-.05,px+.05,(s-.03)-in_.y-in_.z*drop_.y)*smoothstep(-.1,.1,side-abs(in_.x+in_.z*drop_.x))*(1.-over*(1.-back_));lit=mix(lit,litf,haze_);
     float doorw=kin<10.5?abs(abs(in_.x)-side*.52)-side*.36:kin<12.5?abs(in_.x)-side*.72:mix(abs(fract(in_.x/1.5+.5)-.5)*1.5-.70,abs(fract((in_.x+cu*w)/9.3+seed)-.5)*9.3-4.1,ring_),door=mix(inside(max(doorw,in_.y-min(s-.3,2.45)),px),.52,haze_)*back_;
     float cur=door*mix(step(.36,id2)*step(abs(fract(in_.x*.62+id)-.5),.36),.46,haze_)*(kin>12.5?.4:1.);
     vec3 back=mix(vTint.rgb*tex*mix(over>.5?.66:.95,.84,back_),kin>12.5?vec3(.022,.028,.034):vec3(.062,.074,.082),door);back=mix(back,vec3(.50,.47,.41),cur);
     // What the edge of the floor and what the parapet is made of.
     vec3 face=kin<10.5||kin>12.5?vTrim*(.92+.14*broad):kin<11.5?wall:vTrim*(.90+.16*broad);wall=gable>.5?wall:kin<11.5&&kin>10.5?wall:face;
     wall=mix(wall,back,hole);glassy=hole*door*(1.-cur);sunlit*=mix(1.,lit,hole);
     // A room behind a balcony sees a strip of sky and nothing else: on 0183 it is less than half as light as the edge of its floor.
     crease=mix(1.,mix(.34,.76,clamp((s-fv)/(s-edge),0.,1.)),hole*(kin>11.5&&kin<12.5?.5:1.));
     float kr=shut_>2.5?.9:shut_>1.5?.6:shut_>.5?.1:h1(seed*41.)*.8,top_=edge+(kin>11.5&&kin<12.5?.92:1.02),rail=(1.-behind_)*hole*mix(inside(fv-top_,px),(1.02)/(s-edge),haze_);
     float full=kin<10.5?(kr<.36?1.:kr<.70?.40:.42):kin<11.5?(h1(cu*2.7+seed*3.)<.55?1.:.40):kin<12.5?1.:.55;
     vec3 stuff=kin<10.5?(kr<.36?vTrim*.95:kr<.70?vec3(.30,.38,.38):vec3(.42,.42,.40)):kin<11.5?(full>.9?vTint.rgb*tex*.97:vec3(.16,.17,.17)):kin<12.5?vTint.rgb*tex:vec3(.17,.20,.22);
     if(kin<10.5&&kr>.70)full*=mix(step(.55,fract(fu*7.)),.45,smoothstep(.03,.10,px))*1.6;
     wall=mix(wall,stuff,rail*full);sunlit=mix(sunlit,lie,rail*full);glassy*=1.-rail*full*.9;crease=mix(crease,1.,rail*full);
     // A rail on top of the parapet catches the light.
     wall=mix(wall,vec3(.55),(1.-behind_)*hole*inside(abs(fv-top_)-.03,px)*(1.-calm)*.8);
     // Awnings, let down where somebody is at home: one here, three in a row there.
     float choice=awn>.5?awn:floor(h1(seed*73.)*9.),some_=awn>7.5?.07:awn>.5?.34:.20,here=step(h1(floor(cu*.5+cv*.37)*3.3+cv*19.1+seed*61.),some_)*step(.12,id);
     if((choice<6.5||awn>6.5)&&choice>.5&&kin<12.5&&behind_<.5){vec3 dye=awn>8.5?vec3(.030,.17,.50):awn>7.5?vec3(.66,.65,.63):awn>6.5?vec3(.60,.27,.27):choice<1.5?vec3(.030,.17,.50):choice<2.5?vec3(.80,.53,.05):choice<3.5?vec3(.70,.67,.60):choice<4.5?vec3(.62,.20,.05):choice<5.5?vec3(.04,.19,.11):vec3(.46,.38,.26);
      float fall_=kin>11.5?.7:.75+.75*id2,aw=inside(max(abs(fu)-side*.94,abs(fv-(s-.06-fall_*.5))-fall_*.5),px);aw=mix(aw*here,some_*.17,haze_)*mix(1.,mid_*.6,gable);
      wall=mix(wall,dye*(.86+.22*smoothstep(s-.06-fall_,s-.06,fv)),aw);sunlit=mix(sunlit,lie,aw);glassy*=1.-aw;crease=mix(crease,1.,aw);}
     // Pots and hedges that hang over the edge, most of them on the top floor.
     float green_=(1.-behind_)*step(h1(cu*5.3+cv*3.1+seed*7.),cv>rows-1.5?.60:.13)*hole*inside(max(abs(fu)-side*.8,abs(fv-top_-.18-.22*noise(vec2(u*2.7,cv)))-.34*noise(vec2(u*3.9+4.,cv*3.))),px)*(kin>12.5?0.:1.)*(1.-haze_*.6);
     wall=mix(wall,vec3(.045,.085,.022)*(.7+.7*noise(vec2(u,v)*6.)),green_);sunlit=mix(sunlit,lie,green_*.8);glassy*=1.-green_;
     roughly=mix(.86,.5,rail*(1.-full));// A lit room shines through its curtain as well, weaker, and no two of them have the same bulb.
     float lit_=fogDensity>8.5?.11:max(some,.55);glow+=night*hole*door*mix(1.,.40,cur)*(1.-rail*full*.9)*mix(step(.58,id2)*step(1.-lit_,fract(id*57.3+id2*31.7))*(.35+1.1*fract(id*23.1+id2*5.7)),.33*lit_,haze_)*(fogDensity>8.5?mix(vec3(1.,.70,.42),vec3(.94,.92,.86),fract(id2*17.3+id*7.9))*(.03+.14*fract(id*91.7+id2*13.1)):mix(vec3(1.,.58,.25),vec3(1.,.84,.60),fract(id2*17.3))*.21);mirror=kin>12.5?.10:.09;lean=mix(lean,vec2(0.),hole);blur=smoothstep(.05,.4,px);
    }
   }`
