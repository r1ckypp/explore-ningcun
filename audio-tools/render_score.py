"""Render the original fair arrangements and one-shots with numpy and ffmpeg."""
from pathlib import Path
import subprocess
import numpy as np

OUT = Path(__file__).resolve().parents[1] / 'dist' / 'audio'
SR = 32000
BEAT = .625
rng = np.random.default_rng(713)
def instrument(kind, note, duration):
    freq = 440 * 2 ** ((note-69)/12)
    t = np.arange(int(duration*SR))/SR
    phase = 2*np.pi*freq*t
    if kind in ('string','guitar'):
        # Two slightly detuned strings, a short pick transient and a resonant wooden body.
        sig = np.zeros_like(t)
        for h in range(1,10):
            amp = np.sin(.24*np.pi*h)/(h**1.16)
            sig += amp*(np.sin(phase*h)+.34*np.sin(phase*h*1.002))*np.exp(-t*(2.6+h*.92))
        if kind=='guitar': sig += .19*np.sin(2*np.pi*104*t)*np.exp(-14*t)
    elif kind=='flute':
        p = phase + .54*np.sin(2*np.pi*4.9*t)*np.minimum(1,t*4) + .75*np.exp(-t*34)
        sig = (.71*np.sin(p)+.15*np.sin(2*p)+.08*np.sin(3*p))*np.minimum(1,t/.07)*(1+.055*np.sin(t*22))
        sig *= np.minimum(1,(duration-t)/.16)
    elif kind in ('gong','cymbal'):
        ratios = [1,1.46,2.18,2.79,3.71,4.93] if kind=='gong' else [1,1.63,2.33,3.48,4.09,5.61,7.12]
        sig = sum(np.sin(phase*r+.65*r*np.exp(-t*9))*np.exp(-t*(3+r*.7))/(1+j*.49) for j,r in enumerate(ratios))*.34
    elif kind=='drum':
        sig = np.sin(phase+5.3*(1-np.exp(-t*32)))*np.exp(-14*t)+.27*np.sin(phase*1.55)*np.exp(-21*t)
    else:
        sig = (.68*np.sin(phase)+.32*np.sin(phase*1.61))*np.exp(-53*t)
    return sig*np.minimum(1,t/.004)*np.minimum(1,(duration-t)/.025)

def save(name, audio):
    audio=np.ascontiguousarray(audio,dtype='<f4')
    channels=1 if audio.ndim==1 else 2
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac',str(channels),'-i','pipe:0','-codec:a','libmp3lame','-b:a','112k',str(OUT/(name+'.mp3'))],input=audio.tobytes(),check=True)

# Each tuple is a scale degree in D major pentatonic, timing in half-beats.
phrases=[
 [(0,2),(2,1),(3,1),(4,3)],[(3,1),(2,1),(1,2),(0,3)],
 [(2,1),(3,1),(4,2),(5,2),(4,1)],[(3,3),(1,1),(2,3)],
 [(4,2),(5,1),(6,1),(5,2),(3,1)],[(4,1),(2,2),(1,1),(0,3)],
 [(1,2),(3,2),(2,1),(1,1),(0,1)],[(0,5)]]
scale=[62,64,66,69,71,74,76]
def score(name):
    bars=16; n=round(bars*4*BEAT*SR); out=np.zeros((n,2))
    def add(beat,kind,pitch,dur,amp,pan=0):
        s=instrument(kind,pitch,dur)*amp
        idx=(round(beat*BEAT*SR)+np.arange(len(s)))%n
        out[idx,0]+=s*np.sqrt((1-pan)/2);out[idx,1]+=s*np.sqrt((1+pan)/2)
    for bar in range(bars):
        start=bar*4; root=[50,45,47,50,43,45,45,50][bar%8]
        phrase=phrases[(bar+{'street':0,'dragon':2,'theatre':4,'cloth':6,'cut':0,'river':1}[name])%8]
        cursor=start
        for j,(deg,length) in enumerate(phrase):
            pitch=scale[deg];dur=length*BEAT/2
            if name=='street':
                kind='flute' if bar//4%2==0 else 'string'
                add(cursor,kind,pitch+12*(kind=='flute'),dur*.89 if kind=='flute' else .9,.18 if kind=='flute' else .34,.22)
            elif name=='river' and j==0:add(cursor,'flute',pitch+12,1.4,.13,.33)
            elif name=='dragon':
                if j%2==0:add(cursor,'string',pitch+12,.62,.32,.12)
            elif name=='theatre':
                add(cursor+.08,'string',pitch+(12 if bar%2==0 else 0),.68,.35,-.1)
            elif name=='cloth' and j%2==0:add(cursor,'flute',pitch,.94*dur,.14,-.26)
            elif name=='cut' and j!=1:add(cursor,'string',pitch+12,.98,.24,.28)
            cursor+=length/2
        for i,offset in enumerate([0,2.5] if name=='river' else [0,1.5,2.5]):
            add(start+offset,'string',root+[0,7,12][i],1.20,.28 if name=='cloth' else .21,-.36)
        if name in ('street','cut'):
            for offset in ([1,3,3.5] if bar%4==3 else [1,3]): add(start+offset,'wood',76,.13,.12,.40)
        if name in ('dragon','theatre'):
            offsets=([0,.75,1,2,2.5,3.5] if bar%2 else [0,1.5,2,3]) if name=='dragon' else [0,2.5]
            for offset in offsets:add(start+offset,'drum',43 if offset%2==0 else 50,.42,.45 if name=='dragon' else .21)
            add(start+(0 if bar%2==0 else 3),'gong',53 if name=='dragon' else 64,1.5,.30,.25)
            for offset in ([1,3] if name=='dragon' else [1.5]):add(start+offset,'cymbal' if name=='dragon' else 'wood',77,.43,.13,-.28)
    out+=.11*np.roll(out[:,::-1],round(.093*SR),axis=0)+.065*np.roll(out,round(.177*SR),axis=0)
    out*=.15/np.sqrt((out**2).mean())
    save(name,np.tanh(out))
for name in ['street','dragon','theatre','cut','cloth','river']:score(name)
for name,wood in [('step-stone',False),('step-wood',True)]:
    t=np.arange(int(SR*.18))/SR
    noise=rng.normal(size=len(t));scuff=np.convolve(noise,np.ones(9)/9,'same')
    sig=.45*instrument('drum',51 if wood else 40,.18)+scuff*(.8*np.exp(-25*t)+.22*np.exp(-((t-.069)/.028)**2))
    if wood:sig+=.17*instrument('wood',68,.18)
    save(name,sig*np.minimum(1,t/.003))
for name,kind,notes in [('street-guitar','guitar',[50,57,64,66,69,64,57]),('street-strings','string',[69,71,74,71,69]),('street-gong','gong',[61,66])]:
    sound=np.zeros(3*SR)
    for j,note in enumerate(notes):
        s=instrument(kind,note,.92)*.58;start=round(j*(.24 if kind!='gong' else .48)*SR);sound[start:start+len(s)]+=s
    save(name,sound)
