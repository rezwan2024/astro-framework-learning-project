"""
Cuts the people out of the free photos, matches their light and colors to the design, and paints the walls behind them.
The photos are listed in CREDITS.md. They are not in the repository, only the finished pictures in screens/ are.
Run it from a folder that has photos/<name>.jpg and photos/<name>-mask.png (white = person).
With names behind it, for example "prep.py smile wall", it makes only those pictures.
"""
import os, sys
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
N='photos/'; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'screens',''); Z=1500
# colors as the eye sees them (CIE Lab), there and back
M=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]); I=np.linalg.inv(M); W=np.array([.95047,1,1.08883])
def rgb2lab(a):
    a=np.clip(a,0,1).astype(np.float32); l=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4); x=l@M.T.astype(np.float32)/W.astype(np.float32); f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116); return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
def lab2rgb(l):
    y=(l[...,0]+16)/116; f=np.stack([y+l[...,1]/500,y,y-l[...,2]/200],-1); x=np.where(f>.206893,f**3,(f-16/116)/7.787)*W; r=np.clip(x@I.T,0,None); return np.clip(np.where(r<=.0031308,r*12.92,1.055*np.maximum(r,1e-9)**(1/2.4)-.055),0,1)
def load(n,erode=2,blur=1.5):
    a=np.asarray(Image.open(N+n+'.jpg').convert('RGB')).astype(float)/255; m=np.asarray(Image.open(N+n+'-mask.png').convert('L').resize((a.shape[1],a.shape[0]))).astype(float)/255
    m=nd.gaussian_filter(nd.minimum_filter(m,2*erode+1),blur) if erode else m; return a,m
def clean(a,m,r=14):   # edge pixels take the color of the person further inside, so no old background shows
    core=(m>.98); core=nd.binary_erosion(core,iterations=r); i=nd.distance_transform_edt(~core,return_distances=False,return_indices=True); b=nd.gaussian_filter(a[i[0],i[1]],(6,6,0))
    la,lb=rgb2lab(a),rgb2lab(b); band=np.clip(nd.gaussian_filter((~core&(m>0)).astype(float),3),0,1)[...,None]; out=la.copy(); out[...,1:]=la[...,1:]*(1-band)+lb[...,1:]*band; return np.clip(lab2rgb(out),0,1)
def tone(a,bright=0,gamma=1,sat=1,warm=0,con=1):
    l=rgb2lab(np.clip(a,0,1)); L=l[...,0]/100; L=L**gamma; L=(L-.5)*con+.5+bright/100; l[...,0]=np.clip(L,0,1)*100; l[...,1]*=sat; l[...,2]=l[...,2]*sat+warm; return np.clip(lab2rgb(l),0,1)
def place(a,m,scale,cx,cy,sx,sy,size=1500,rot=0):   # photo point (sx,sy) lands on (cx,cy) of a 1000 square
    k=size/1000; f=scale*k; im=Image.fromarray(np.dstack([a*255,m*255]).clip(0,255).astype('u1'),'RGBA').convert('RGBa'); t=np.radians(rot); c,s=np.cos(t)/f,np.sin(t)/f
    big=im
    if f<.6: g=int(1/f/1.3) or 1; 
    if f<.75: im=im.resize((max(1,int(im.width*f*1.0)),max(1,int(im.height*f))),Image.LANCZOS); sx*=f; sy*=f; c*=f; s*=f
    X,Y=cx*k,cy*k; im=im.transform((size,size),Image.AFFINE,(c,s,sx-c*X-s*Y,-s,c,sy+s*X-c*Y),Image.BICUBIC).convert('RGBA'); q=np.asarray(im).astype(float)/255; return q[...,:3],q[...,3]
def over(bg,a,m,shadow=0,off=(0,8),r=30): 
    if shadow: sh=nd.shift(nd.gaussian_filter(m,r),off)[...,None]*shadow; bg=bg*(1-sh)
    return bg*(1-m[...,None])+a*m[...,None]
rng=np.random.default_rng(4)
def noise(s,n=1000):
    a=nd.gaussian_filter(rng.standard_normal((n//4,n//4)),s/4,mode='wrap'); a=(a-a.min())/(a.max()-a.min()); return np.asarray(Image.fromarray((a*255).astype('u1')).resize((n,n),3))/255.
def cut(name,scale,ox,oy,stretch=0,n=1000):
    i=Image.open(f'photos/{name}.jpg').convert('RGB'); m=Image.open(f'photos/{name}-mask.png').convert('L').resize(i.size).filter(ImageFilter.GaussianBlur(1.2))
    i.putalpha(m); w,h=i.size; i=i.resize((int(w*scale),int(h*scale)),1)
    if stretch:
        W=i.width; e=130; L=i.crop((0,0,e,i.height)).resize((e+stretch,i.height)); R=i.crop((W-e,0,W,i.height)).resize((e+stretch,i.height)); M=i.crop((e,0,W-e,i.height))
        j=Image.new('RGBA',(W+2*stretch,i.height)); j.paste(L,(0,0)); j.paste(M,(e+stretch,0)); j.paste(R,(W-e+stretch,0)); i=j
    c=Image.new('RGBA',(n,n)); c.paste(i,(int(ox),int(oy))); return c
def grade(im,mul,add=(0,0,0),con=1.):
    a=np.asarray(im).astype(float); rgb=((a[...,:3]-128)*con+128)*np.array(mul)+np.array(add); a[...,:3]=rgb.clip(0,255); return Image.fromarray(a.astype('u1'),im.mode)
def sv(n,rgb,a=None): Image.fromarray((np.dstack([rgb,a]) if a is not None else rgb).__mul__(255).round().clip(0,255).astype('u1')).save(OUT+n,quality=94)
def smile():
    a,m=load('smile',0); H,W=m.shape; y0,y1,x0,x1=900,H,500,3750; a,m=a[y0:y1,x0:x1],m[y0:y1,x0:x1]; l=rgb2lab(a); yy,xx=np.mgrid[0:m.shape[0],0:m.shape[1]]
    # the white wall shines through at the edge: light, colorless pixels near the outline go away
    near=nd.gaussian_filter((nd.binary_dilation(m<.5,iterations=60)).astype(float),12); white=np.clip((l[...,0]-80)/8,0,1)*np.clip((14-np.hypot(l[...,1],l[...,2]))/6,0,1)*near; white[(xx>2150)&(yy>1480)]=0; m=np.clip(nd.minimum_filter(m,7)-nd.gaussian_filter(white,2)*1.2,0,1); m=nd.gaussian_filter(m,1.8)
    # knitted sweater: lavender -> the reference's pink, its light and shade kept
    ch=l[...,1]-.25*l[...,2]; hue=l[...,2]; h2=nd.gaussian_filter(hue,4); c2=nd.gaussian_filter(np.hypot(l[...,1],hue),4); sw=np.clip((11.5-h2)/3.5,0,1)*np.clip((19-c2)/4,0,1)*np.clip((l[...,0]-14)/10,0,1); sw=nd.gaussian_filter(nd.maximum_filter(sw,5),4); 
    chin=2150-0; xx=np.mgrid[0:m.shape[0],0:m.shape[1]][1]; sw*=np.clip((yy-(1500-np.abs(xx-1330)*.05))/60,0,1); sw=np.clip((sw-.25)*2,0,1)
    from PIL import ImageDraw
    def area(pts,soft=4): i=Image.new('L',(m.shape[1]//2,m.shape[0]//2),0); ImageDraw.Draw(i).polygon([(((x/1.1-505)/.4+1290)/2,((y/1.1-120)/.4+106)/2) for x,y in pts],fill=255); return nd.gaussian_filter(np.asarray(i.resize((m.shape[1],m.shape[0]),1)).astype(float)/255,soft)
    hand=area([(622,700),(770,700),(884,826),(872,838),(845,858),(790,884),(722,926),(690,916),(655,905),(634,870),(618,800)]); collar=area([(452,784),(520,801),(600,799),(628,790),(634,846),(560,850),(470,822)],5); left=area([(200,600),(440,600),(440,772),(380,800),(355,790),(310,800),(255,830),(200,830)],3)
    sw=np.clip(np.maximum(sw,collar)*(1-hand)*(1-left),0,1)[...,None]
    return a,m,l,sw,yy
def do_smile():
    a,m,l,sw,yy=smile(); pk=l.copy(); L=l[...,0]; pk[...,0]=np.clip(49+(L-66)*1.0,8,82); pk[...,1]=np.clip(67-(L-66)*.35,30,76); pk[...,2]=14-(L-66)*.05; b=lab2rgb(l*(1-sw)+pk*sw)
    b=tone(b,gamma=1.0,sat=1.12,warm=4,con=1.08); ys,xs=np.where(m>.5); print('smile',m.shape,xs.min(),xs.max(),ys.min(),ys.max()); q,k=place(b,m,.365,500,128,1290,ys.min(),Z); sv('cut-smile.png',q,k)
def do_call():
    a,m=load('call',2,1.6); a=clean(a,m,8); a=tone(a,gamma=1.12,sat=1.08,warm=2,con=1.04); H,W=m.shape; yy,xx=np.mgrid[0:H,0:W]
    # the hair touches the photo's upper edge: round it off softly
    top=np.clip((yy-(4+((xx-1300)/330.)**2*46))/16,0,1); m=np.where(yy<90,m*top,m); q,k=place(a,m,.60,470,1000,1255,1463,Z); sv('cut-call.png',q,k)
def do_man():
    a,m=load('man',2,1.4); l=rgb2lab(a); y0,y1,x0,x1=150,1734,700,1900; a,m,l=a[y0:y1,x0:x1],m[y0:y1,x0:x1],l[y0:y1,x0:x1]; yy,xx=np.mgrid[0:m.shape[0],0:m.shape[1]]
    skin=np.clip((np.hypot(l[...,1],l[...,2])-13)/8,0,1)*np.clip((l[...,0]-14)/10,0,1); red=np.clip((l[...,1]-14)/6,0,1); sleeve=(xx<720)&(yy>880)&(yy<1500)&(l[...,2]>14); low=np.clip((yy-590)/70,0,1)
    knit=np.where(sleeve,1,(1-skin)*(1-red))*low; knit=nd.gaussian_filter(knit,3)[...,None]; g=l.copy(); base=np.where(sleeve,l[...,0]*.85+7,l[...,0]*1.6+25); rng=np.random.default_rng(3); tex=nd.gaussian_filter(rng.standard_normal(m.shape),2.2)*9; g[...,0]=np.clip(base+tex,8,70); g[...,1]=-14; g[...,2]=30; b=lab2rgb(l*(1-knit)+g*knit); b=tone(b,gamma=.80,sat=1.05,con=1.02)
    Y,X=np.mgrid[0:600,0:600]/600.; bg=np.stack([.93-.10*Y*X-.05*Y,.90-.10*Y*X-.05*Y,.80-.12*Y*X-.05*Y],-1); seam=np.exp(-(((X*7)%1-.5)/.03)**2)[...,None]*.03; bg=bg-seam
    q,k=place(b,m,.86,500,110,600,95,600); sv('man.jpg',over(bg,q,k,.18,(0,6),14))
def do_jump():
    a,m=load('jump',2,1.2); H,W=m.shape; sky=a[60:1560,350:1850].copy(); l=rgb2lab(sky); L=l[...,0]; cl=np.clip((L-84)/17,0,1)*.86; cl=nd.gaussian_filter(cl,2); blue=np.array([52.,-4.,-40.]); wh=np.array([90.,-2.,1.]); t=(cl**1.1)[...,None]; s=lab2rgb(blue*(1-t)+wh*t); s=np.asarray(Image.fromarray((s*255).astype('u1')).resize((900,900),1)).astype(float)/255
    lp=rgb2lab(a); pants=np.clip((-lp[...,2]-3)/6,0,1)*np.clip((lp[...,0]-20)/10,0,1); pants=nd.gaussian_filter(pants,2)[...,None]; d=lp.copy(); d[...,0]=lp[...,0]*.42; d[...,1]=1; d[...,2]=-17; b=lab2rgb(lp*(1-pants)+d*pants); b=tone(b,gamma=.92,sat=1.02)
    ys,xs=np.where(m>.5); q,k=place(b,m,.30,475,560,(xs.min()+xs.max())/2,(ys.min()+ys.max())/2,900,rot=24); sv('jump.jpg',over(s,q,k))
def do_wall():
    rng=np.random.default_rng(21); n=Z; from PIL import ImageDraw
    y,x=np.mgrid[0:n,0:n]/n
    # leaves of a tree in front of the sun: many small ovals along bent twigs, drawn as shadow
    lf=Image.new('L',(n,n),0); d=ImageDraw.Draw(lf)
    def leaf(cx,cy,l,w,a):
        t=np.linspace(0,2*np.pi,22); u=np.cos(t)*l/2; v=np.sin(t)*w/2*(1-.35*np.cos(t)); d.polygon([(cx+u_*np.cos(a)-v_*np.sin(a),cy+u_*np.sin(a)+v_*np.cos(a)) for u_,v_ in zip(u,v)],fill=255)
    for _ in range(46):
        px,py=rng.uniform(-.05,1.05)*n,rng.uniform(-.1,1)*n; a=rng.uniform(.3,1.3)
        for k in range(9): px+=np.cos(a)*32; py+=np.sin(a)*32; a+=rng.normal(0,.16); [leaf(px+rng.normal(0,14),py+rng.normal(0,14),rng.uniform(48,86),rng.uniform(17,30),a+q*rng.uniform(.4,1.1)) for q in (-1,1)]
    shade=np.asarray(lf).astype(float)/255; shade=nd.gaussian_filter(shade,7)*.6+nd.gaussian_filter(shade,20)*.4
    g=lambda cx,cy,sx,sy,a=0:np.exp(-((((x-cx)*np.cos(a)+(y-cy)*np.sin(a))/sx)**2+((-(x-cx)*np.sin(a)+(y-cy)*np.cos(a))/sy)**2))
    sun=np.clip(g(.84,.22,.20,.30,.5)*1.0+g(.93,.66,.13,.2,.4)*.55+g(.05,.62,.13,.34,-.3)*.62+g(.36,.05,.16,.10)*.35+g(.10,.2,.08,.09)*.35,0,1)
    s=np.clip(sun*(1-1.15*shade),0,1); soft=np.clip(g(.75,.45,.5,.45)*.55+g(.1,.7,.3,.5)*.5,0,1)[...,None]
    dark=np.array([.29,.415,.36]); mid=np.array([.455,.60,.525]); teal=np.stack([.0*x-.05*y,-.035*y,.015*y],-1); b=dark*(1-soft)+mid*soft+teal; lit=np.array([.77,.81,.63]); b=b*(1-s[...,None])+lit*s[...,None]
    weave=nd.gaussian_filter(rng.standard_normal((n,n)),(9,.6))*.028+nd.gaussian_filter(rng.standard_normal((n,n)),(.6,9))*.024; sv('wall-green.jpg',np.clip(b+weave[...,None],0,1))
def do_flowers():
    f=noise(150); y=np.mgrid[0:1000,0:1000][0]/1000.; g=np.array([196,152,112])*(0.86+.28*f+.1*(1-y))[...,None]+rng.normal(0,2,(1000,1000,1)); Image.fromarray(g.clip(0,255).astype('u1')).save(OUT+'wall-warm.jpg',quality=93)
    a=np.asarray(grade(cut('flower',.47,0,-20,77),(1.05,.98,.86),con=1.04)).astype(float)/255; sv('cut-flowers.png',tone(a[...,:3],gamma=.76,sat=1.16,con=1.04),a[...,3])
if __name__=='__main__':
    with ProcessPoolExecutor(3) as p: [f.result() for f in [p.submit(globals()['do_'+k]) for k in sys.argv[1:] or ['smile','call','man','jump','wall','flowers']]]
