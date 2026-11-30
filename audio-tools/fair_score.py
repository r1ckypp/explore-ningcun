"""Note events shared by the recorded and live fair arrangements."""
BEAT=.625
# Each tuple is a scale degree in D major pentatonic, timing in half-beats.
phrases=[
 [(0,2),(2,1),(3,1),(4,3)],[(3,1),(2,1),(1,2),(0,3)],
 [(2,1),(3,1),(4,2),(5,2),(4,1)],[(3,3),(1,1),(2,3)],
 [(4,2),(5,1),(6,1),(5,2),(3,1)],[(4,1),(2,2),(1,1),(0,3)],
 [(1,2),(3,2),(2,1),(1,1),(0,1)],[(0,5)]]
scale=[62,64,66,69,71,74,76]
def events(name):
    notes=[]
    def add(beat,kind,pitch,dur,amp,pan=0):
        notes.append((beat,kind,pitch,dur,amp,pan))
    bars=16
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
    return notes
