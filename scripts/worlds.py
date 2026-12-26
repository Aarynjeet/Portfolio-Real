"""Render original space artwork with NumPy and Pillow (offline)."""
import numpy as np
from PIL import Image, ImageFilter
rng=np.random.default_rng(4929)
def field(w,h,k):
    a=rng.standard_normal((k,2*k)).astype('f')
    a[:,-1]=a[:,0]
    return np.asarray(Image.fromarray(a).resize((w,h),Image.Resampling.BICUBIC))
def save(name,data):
    Image.fromarray(np.uint8(np.clip(data,0,255))).save('public/images/'+name+'.webp',quality=88)
def scene(tail):
    h,w=800,1600
    y,x=np.mgrid[-1:1:complex(h),-2:2:complex(w)]
    fog=sum(field(w,h,2**k)*.78**(k-2) for k in range(2,10))
    grains=rng.random((h,w))
    if not tail:
        r=np.hypot(x,y*1.34)
        hot=1.6*np.exp(-5*r)
        band=np.exp(-13*np.abs(y)) * np.exp(-x*x*.85)
        light=band*(.52+.12*fog+2*grains**18)
        shade=1-.98*np.exp(-((y-.036+.04*x*x+.008*fog)/.046)**2)
        save('horizon',np.stack([(hot*c+light*b)*shade for c,b in zip([255,185,100],[142,178,255])],2))
    else:
        hot=np.exp(-np.hypot(x-1.12,y+.21)*7)
        curve=.44*np.sin(x*1.95-1.95)-.14
        tail=np.exp(-((y-curve+.025*fog)/.158)**2)*np.clip(1.8-abs(x),0,1)*np.clip(.84-x*.55,0,1)
        mist=np.clip(.45+.27*fog,0,2)**2*(hot+tail*.28)
        specks=(grains**70)*5*(tail+hot)*np.clip(1+fog,0,1.8)
        save('trail',np.stack([hot*c+mist*b+specks*k for c,b,k in zip([320,178,71],[144,91,148],[96,179,255])],2))
    return
scene(False)
scene(True)
w,h=768,384
y,x=np.mgrid[-1:1:complex(h),-1:1:complex(w)]
for i,(name,pale,deep) in enumerate([
 ('flow',[184,255,238],[9,53,97]),('circumplex',[212,182,251],[48,20,121]),
 ('agriculture',[255,215,152],[103,33,14]),('math',[136,217,252],[18,23,78]),
 ('coursework',[179,193,214],[68,53,79]),('portfolio',[255,231,175],[99,48,20]),
 ('earth',[138,184,109],[14,72,151])]):
    n=sum(field(w,h,2**k)*.76**(k-2) for k in range(2,9))
    f=field(w,h,32)
    if i in [1,3,5]:
        n=.9*np.sin(y*17+n*.55)+.4*np.sin(y*60+n*.83)+.18*np.cos(y*131+f)
    v=np.clip(n*.32+.45,0,1)
    if i==6:v=np.clip(n*2-.55,0,1)
    c=np.stack([l+(u-l)*v for l,u in zip(deep,pale)],2)
    if i in [0,6]:
        clouds=np.clip(field(w,h,8)*.45+.25*f+.22*n-.08,0,1)
        c+=(245-c)*clouds[:,:,None]*.82
    c[:,-16:]=c[:,-16:]*(1-np.linspace(0,1,16)[None,:,None])+c[:,:1]*np.linspace(0,1,16)[None,:,None]
    save('world-'+name,c)
