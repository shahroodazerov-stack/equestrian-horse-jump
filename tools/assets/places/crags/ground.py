# The survey is thirty metres wide from point to point and has the rocks in it, so the sand between them comes out fifteen metres high. A
# photograph from the deck, whose camera is solved, shows it from the side: level as far as the first rock, a dune of six metres in the
# gap, and behind it no more than nine.
import numpy as np
ramp=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def low(X,Y,G):
    d=np.hypot(X-25.5,Y-20.8);W=1.8*ramp(d,170,250)+7.*ramp(d,290,520)+4.4*np.exp(-((X+238)**2/(2*30**2)+(Y-66)**2/(2*24**2)))+.5*np.sin(X*.021+Y*.033)*ramp(d,150,260)
    return G+(np.minimum(W,np.maximum(G,W*.5))-G)*ramp(-X,50,110)*ramp(Y,-420,-300)*ramp(Y,560,430)
