"""The model with its reins in our hands.

Kokoro works in steps: how long each sound lasts, how high and how strong it is,
then the sound itself. Between the steps this file changes the length, the pitch
and the strength, so that a rail coming down is not said like a statistic. The
colour of a voice (who speaks) and its temper (how) are two halves of one style
vector and may come from different built-in voices. Nothing here clones anybody.
"""
import json
from pathlib import Path
import numpy as np
import torch

RATE=24000
FRAME=600            # samples in one step of length, 25 ms
STOP='.!?'
class Speaker:
    def __init__(self,folder):
        from kokoro.model import KModel
        self.dir=Path(folder)
        self.net=KModel(repo_id='hexgrad/Kokoro-82M',config=str(self.dir/'config.json'),model=str(self.dir/'kokoro-v1_0.pth')).eval()
        self.packs={}
    def pack(self,name):
        if name not in self.packs:self.packs[name]=torch.load(self.dir/'voices'/(name+'.pt'),weights_only=True,map_location='cpu')
        return self.packs[name]
    def mix(self,parts,row):
        whole=sum(parts.values());return sum(self.pack(n)[row]*(w/whole) for n,w in parts.items())
    @torch.no_grad()
    def say(self,sounds,colour,temper=None,rate=1.,lift=0.,span=1.,force=1.,gap=1.,tail=0.,row=None,end=0.,tilt=0.):
        """rate: 1.1 is a tenth quicker. lift: semitones. span: how far the melody
        moves around its middle. gap: length of the pauses. tail: seconds held on
        the last word. end: semitones that the last word goes up or down."""
        net=self.net;keep=[c for c in sounds if c in net.vocab]
        ids=torch.LongTensor([[0,*(net.vocab[c] for c in keep),0]]);n=ids.shape[1]
        row=min(509,max(0,len(keep)-1 if row is None else row))
        a,b=self.mix(colour,row),self.mix(temper or colour,row);who,how=a[:,:128],b[:,128:]
        lens=torch.LongTensor([n]);mask=torch.zeros(1,n,dtype=torch.bool)
        d=net.predictor.text_encoder(net.bert_encoder(net.bert(ids,attention_mask=(~mask).int())).transpose(-1,-2),how,lens,mask)
        x,_=net.predictor.lstm(d);dur=torch.sigmoid(net.predictor.duration_proj(x)).sum(-1)[0].numpy().copy()
        chars=[' ',*keep,' '];speech=np.array([c not in ' ,.;:!?—…' for c in chars])
        dur[speech]/=rate
        for i,c in enumerate(chars[1:-1],1):
            if c in ',.;:!?—…' and i<n-3:dur[i]=max(dur[i]*gap/rate**.5,2)
        # The last vowel may be held a little. Nothing is added after it: with more
        # room than it asks for the model fills the silence with a syllable.
        last=[i for i in range(n) if speech[i]];z=last[-1]
        if tail:
            k=z
            while k>last[0] and chars[k] not in 'AIOQWYaeiouæɑɒɔəɛɜɪʊʌᵊ':k-=1
            dur[k]+=tail/.025
        steps=torch.from_numpy(np.maximum(1,np.round(dur)).astype(np.int64))
        line=torch.zeros(1,n,int(steps.sum()));line[0,torch.repeat_interleave(torch.arange(n),steps),torch.arange(line.shape[2])]=1
        f,e=net.predictor.F0Ntrain(d.transpose(-1,-2)@line,how)
        g=f[0].numpy().copy();on=g>50
        if on.any():
            mid=np.median(np.log2(g[on]));t=np.arange(len(g));edges=np.concatenate([[0],np.cumsum(steps.numpy())])*2
            v=mid+(np.log2(g[on])-mid)*span+lift/12
            if tilt:v=v+tilt/12*(t[on]/len(g)-.5)
            if end:
                # From the last stressed vowel on.
                k=max((i for i in range(n) if chars[i]=='ˈ'),default=z);a0,a1=edges[k],edges[z+1];v=v+end/12*np.clip((t[on]-a0)/max(1,a1-a0),0,1)
            g[on]=2**v
        f=torch.from_numpy(g)[None]
        out=net.decoder(net.text_encoder(ids,lens,mask)@line,f,e*force,who).squeeze().numpy()
        edges=np.concatenate([[0],np.cumsum(steps.numpy())])*FRAME
        return out,[(c,int(edges[i]),int(edges[i+1])) for i,c in enumerate(chars)]
