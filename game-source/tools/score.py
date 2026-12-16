"""Original loopable toy orchestra and arcade sound design."""
import os
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
import soundfile as sf
out=Path(__file__).resolve().parents[2]/"game/sounds"
sr=32000
rng=np.random.default_rng(15241)
V=np.pi*2
def sec(n):return np.arange(round(sr*n))/sr
def freq(n):return 440*2**((n-69)/12)
def export(name,y,peak=.84,music=False):
    y=np.tanh(y)
    y=y/(np.max(np.abs(y))+1e-6)*peak
    with sf.SoundFile(out/(name+('.ogg' if music else '.wav')),'w',sr,2 if music else 1) as f:
        for i in range(0,len(y),8192): f.write(y[i:i+8192])
def pluck(n,d=.4,instrument=0):
    t=sec(d)
    p=V*freq(n)*t
    if instrument==0: # bells
        f=np.sin(p+.18*np.sin(p*2)*np.exp(-12*t))+.23*np.sin(p*2.002)*np.exp(-6*t)+.11*np.sin(p*3.003)
        return f*(1-np.exp(-350*t))*np.exp(-4*t/d)*(1-t/d)
    if instrument==1: # felt keys
        f=np.sin(p)+.38*np.sin(2*p)+.12*np.sin(3*p)+.07*np.cos(p*4+.001*t)
        return f*(1-np.exp(-130*t))*np.exp(-2*t/d)*(1-t/d)
    f=np.sin(p+.06*np.sin(29*t))+.31*np.sin(2*p)+.23*np.sin(p*3.01)
    return f*np.sin(np.pi*t/d)**.6
def noise(s,hz,hp='lowpass'):
    return sosfilt(butter(3,hz,btype=hp,fs=sr,output='sos'),rng.normal(size=round(s*sr)))
def chirp(a,b,d,k=2):
    t=sec(d)
    return np.sin(V*(a*t+(b-a)/d*t*t*.5))*(1-t/d)**k*np.minimum(1,t*250)
def put(dst,src,at=0,v=1):
    n=round(at*sr)
    dst[n:n+len(src)]+=src*v
def riff(name,notes,step=.09):
    y=sec(len(notes)*step+.62)*0
    for i,n in enumerate(notes):
        put(y,pluck(n,.54),step*i)
        put(y,pluck(n+12,.46),step*i+.026,.24)
    export(name,y)
riff('tap',[79,86],.044)
riff('star',[83,90],.056)
riff('good',[76,80,83,88],.082)
riff('finish',[72,76,79,84,88,91,96,91,100],.108)
riff('shimmer',[79,84,88,91,96,100],.052)
riff('paw',[79,76,83],.058)
t=sec(.16)
export('turn',chirp(820,210,.16,.9)+.11*noise(.16,5000)*(1-t/.16)**3)
export('laser',chirp(1420,160,.14,2.3),.5)
export('oops',np.r_[chirp(400,295,.115),chirp(330,218,.225)],.62)
t=sec(.44)
export('smash',2*chirp(175,22,.44,4)+3*noise(.44,2650)*np.exp(-14*t)+noise(.44,5000)*np.exp(-45*t))
export('boing',np.sin(V*(470*t-12*np.sin(23*t)))*np.exp(-11*t))
t=sec(.7)
export('drive',(.55+.32*np.sin(171*t))*chirp(71,363,.7,.4)+noise(.7,1600)*.25*np.sin(np.pi*t/.7))
export('zoom',chirp(170,1090,.7,.5)*np.sin(np.pi*t/.7)+noise(.7,1800)*np.sin(np.pi*t/.7)**1.2)
export('guard',chirp(220,1250,.4,1)+.65*pluck(98,.4))
export('blast',noise(.7,1200)*np.exp(-6*t)*3+chirp(242,19,.7,3)+chirp(175,16,.7,4))
t=sec(.3)
export('pick',chirp(350,55,.3,4)+noise(.3,2900)*np.exp(-19*t)*.7+pluck(94,.3)*.55)
# 32 bars of an original melody. Circular mix so note tails cross the loop.
chords=[[48,55,60,64,67],[43,55,59,62,67],[45,52,57,60,64],[41,53,57,60,65],[50,53,57,62,65],[40,52,55,59,64],[41,53,57,60,65],[43,50,55,59,62]]
tune=[[76,79,81,79,0,76,72,74],[71,0,74,76,79,0,0,0],[81,79,76,72,0,76,79,81],[77,0,76,74,72,0,0,0],[74,77,81,0,81,83,84,81],[79,0,76,79,0,74,76,0],[72,0,69,72,77,0,76,74],[71,74,79,0,74,0,0,0]]
for fast in (False,True):
    step=.25 if fast else .32
    buf=np.zeros(round(256*step*sr)+sr*3)
    for bar in range(32):
        pos=bar%8
        if fast:pos=[2,3,0,1,2,3,4,7][pos]
        ch=chords[pos]
        for j in range(8):
            s=(bar*8+j)*step
            if j in [0,4] or (fast and j in [3,6]):
                put(buf,pluck(ch[0]-12 if j!=4 else ch[1]-12,step*2.5,1),s,.46)
                put(buf,chirp(106,35,.19,2),s,.48 if fast else .23)
            if j in [2,6]:
                for n in ch[1:]:
                    put(buf,pluck(n,.46,1),s,.093)
                put(buf,noise(.17,6500)*np.exp(-23*sec(.17)),s,.19 if fast else .075)
            if fast or j%2:
                put(buf,noise(.09,7500,'highpass')*np.exp(-52*sec(.09)),s,.058)
            if bar//8!=2 or j%2==0:
                put(buf,pluck(ch[1+[0,2,1,3,1,0,3,2][j]]+12,.47),s,.105)
            if fast and j%2:put(buf,pluck(ch[0],.18,1),s,.17)
            note=tune[pos][j]
            if note and (bar<16 or bar>=24):
                if bar//8==1 and j in [1,6]:note=ch[3]+12
                put(buf,pluck(note,step*(1.76 if j==7 or not tune[pos][j+1] else 1.1),2 if fast or (bar//8==1) else 0),s,.189)
            if bar//8==2 and j in (0,3,6):put(buf,pluck(ch[2+j//3]+12,step*3,2),s,.18)
    n=round(256*step*sr)
    buf[:len(buf)-n]+=buf[n:]
    buf=buf[:n]
    buf+=np.roll(buf,round(sr*step*1.5))*.117
    export('rush' if fast else 'home',np.stack([buf+.11*np.roll(buf,339),buf+.12*np.roll(buf,570)],axis=-1),.75,True)

