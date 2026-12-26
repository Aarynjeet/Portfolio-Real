"""Original procedural texture generator. Offline only, requires NumPy and Pillow."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
rng=np.random.default_rng(75)
def field(n,k):
    return np.asarray(Image.fromarray(rng.standard_normal((k,k)).astype('f')).resize((n,n),Image.Resampling.BICUBIC))
def render(name,n):
    y,x=np.mgrid[-1:1:complex(n),-1:1:complex(n)].astype('f')
    r=np.hypot(x,y)
    a=np.arctan2(y,x)
    clouds=sum(field(n,2**i)*(.84**(i-3)) for i in range(3,11))
    fine=field(n,n)
    if name=='moon':
        h=np.sqrt(np.maximum(0,1-r*r))
        light=np.maximum(0,-.69*x-.57*y-.38*h)
        rim=np.maximum(0,1-h)
        detail=np.clip(.62+.18*clouds+.11*fine,0,1)
        rgb=[(light**.7*detail*c+rim**3*(light+.1)*280+5)*(r<1) for c in [140,191,255]]
        img=Image.fromarray(np.stack(rgb,axis=2).clip(0,255).astype('uint8'))
        img.putalpha(Image.fromarray(((r<1)*255).astype('uint8')))
        img.save('public/images/moon.webp',quality=85)
        return
    warp=field(n,12)*.09+clouds*.055
    t=a+3.6*np.log(.13+r)+warp
    arms=(.5+.5*np.cos(2*t))**5+.28*(.5+.5*np.cos(5*t+2*r))**7
    if name=='ring':
        arms=1.3*np.exp(-((r-.62+warp*.07)/.094)**2)
    dust=np.clip(.85+.29*clouds+.13*fine,0,2)**2
    fall=np.clip((1-r)*2.2,0,1)**2
    stars=(rng.random((n,n))**28*3+.28)*dust*fall*(arms+.052)
    hot=np.exp(-r*12)*(1.35+.125*clouds)+np.exp(-r*r*310)*2.1
    if name=='ring': hot*=.58
    violet=np.clip(.45+.39*np.cos(a*2+r*6)+.14*clouds,0,1)
    haze=(arms+.24)*fall*np.clip(.48+.22*clouds,0,1)
    rgb=[]
    for c,w,b,v in zip([68,146,255],[255,165,79],[16,64,135],[100,6,125]):
        f=hot*w+stars*c+haze*(b+violet*v)+stars**2*16
        rgb.append(290*(1-np.exp(-f/240)))
    img=Image.fromarray(np.stack(rgb,axis=2).clip(0,255).astype('uint8'))
    glow=Image.new('RGB',img.size)
    d=ImageDraw.Draw(glow)
    for i in range(n*5):
        j,k=rng.integers(0,n,2)
        if rng.random()<arms[k,j]*fall[k,j]:
            s=rng.exponential(.88)
            d.ellipse((j-s,k-s,j+s,k+s),fill=(150,207,255))
    img=Image.fromarray(np.clip(np.asarray(img,dtype='f')+np.asarray(glow)*.78+np.asarray(glow.filter(ImageFilter.GaussianBlur(4)))*3,0,255).astype('uint8'))
    img.save('public/images/'+name+'.webp',quality=88)
for name,n in [('moon',512),('ring',1152),('spiral',1920)]: render(name,n)
sky=Image.new('RGB',(1300,950))
d=ImageDraw.Draw(sky)
for i in range(2400):
    x,y=rng.integers([1300,950])
    l=int(30+210*rng.random()**4)
    d.point((x,y),fill=(l,l,min(255,l+28)))
    if i%75==0: d.ellipse((x-1,y-1,x+1,y+1),fill=(l,l,l))
sky.save('public/images/stars.webp',quality=95)