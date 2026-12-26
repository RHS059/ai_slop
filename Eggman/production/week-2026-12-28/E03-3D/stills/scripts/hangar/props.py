from math import exp
col('Birthday • chocolate and buttercream')
cream=material('Crème • vanilla','fff3d4',.31,.02,.03,.15)
choc=material('Chocolate ganache','582028',.29,.0,0,.11)
berry=material('Cherries','dc092e',.16,.03,.08,.32)
syrup=material('Rose icing','fa6283',.35,.03,.05,.19)
lightwax=material('Candle light','fff98f',.22,0,19)
def cakec(name,z,r,h,m):
    return cyl(name,(0,y0,z),r,h,m,72,.008)
cakec('Pedestal foot',.032,.335,.06,gold)
cakec('Pedestal skirt',.081,.25,.07,red)
cakec('Pedestal trim',.116,.216,.03,gold)
cakec('Gold rim',.41,.23,.06,gold)
cakec('Red apron',.468,.416,.061,red)
cakec('Chocolate base',.747,.398,.34,choc)
cakec('Strawberry jam',.72,.4,.04,syrup)
cakec('Filling',.74,.402,.032,cream)
cakec('Cake cap',.934,.401,.045,cream)
cakec('Cake cap glazing',.956,.39,.025,choc)
for i in range(32):
    a=i*tau/32
    ball('Cake base • piping',(.392*cos(a),y0+.392*sin(a),.595),(.047,.047,.03),cream,12)
    if i%2:continue
    ball('Whipped cream',(.337*cos(a),y0+.337*sin(a),.983),(.059,.059,.045),cream,16)
    x=.337*cos(a);y=y0+.337*sin(a)
    if i%4:continue
    ball('Cherry',(x,y,1.025),(.035,.035,.034),berry,16)
    rod('Fruit stem',[(x+.018*k*cos(a),y+.018*k*sin(a),1.049+.051*k-.016*k*k)for k in np.linspace(0,1.2,6)],.0026,inky)
# Soft, flowing icing collar
vs=[];fs=[];N=320
for i in range(N):
    a=i*tau/N
    z=.884-.093*(.5+.5*cos(15*a))**2*(.8+.21*cos(4*a))
    for r0,z0 in ((.393,z+.018),(.399,z),(.407,z-.004),(.413,z+.006),(.415,z+.023),(.414,.932),(.409,.95),(.397,.959),(.375,.961)):
        vs.append((r0*cos(a),y0+r0*sin(a),z0))
    for j in range(8):
        k=i*9+j;l=((i+1)%N)*9+j;fs.append((k,l,l+1,k+1))
mesh('Flowing icing',vs,fs,cream,smooth=True)
for i in range(60):
    t=rand(0,tau);r=rand(.1,.31);x=r*cos(t);y=y0+r*sin(t)
    box('Sprinkles',(x,y,.973),(.026,.008,.009),choice(fete),.002,rot=(0,0,rand(-pi,pi)))
for i,x in enumerate((-.168,0,.168)):
    y=y0+(.044 if i==1 else -.018)
    h=.21 if i==1 else .152
    cyl('Candle • striped',(x,y,.968+h/2),.019,h, [fete[2],fete[5],fete[3]][i],16,.003)
    rod('White wax detail',[(x+.019*cos(a*tau*4),y+.019*sin(a*tau*4),.968+h*a)for a in np.linspace(0,1,48)],.0045,cream)
    tube('Wick',(x,y,.968+h),(x,y,.994+h),.003,inky)
    ball('Flame',(x,y,1.014+h),(.021,.023,.034),hot)
    tube('Flame tip',(x,y,1.026+h),(x+.018,y,1.079+h),.019,hot,12,.002,.001)
    ball('Core',(x,y-.01,1.01+h),(.011,.014,.021),lightwax)
    lamp('Candle light',(x,y,1.021+h),(x,y,0),'ff8818',2.1,.088,'POINT')
# Metallic party whistles • anchored to the original mouth
def whistle(bot,side,m):
    p=attach(obj('Party horn',None,(0,-.037,-.007)),bot['Mouth']);rotate(p,6,0,side*18)
    tube_1=attach(tube('Mouthpiece',(0,0,0),(0,-.116,0),.018,lemon,16),p)
    tube_2=attach(tube('Kazoo',(0,-.1,0),(0,-.314,.01),.021,m,18,.004,.071),p)
    attach(tube('Kazoo bell',(0,-.30,.01),(0,-.332,.01),.075,lemon,20,.002),p)
    attach(tube('Bell center',(0,-.332,.01),(0,-.334,.01),.055,inky,20),p)
    for i in range(3):
        attach(tube('Horn trim',(0,-.136-i*.047,0),(0,-.15-i*.047,0),.035+i*.011,ivory,16),p)
whistle(p1,1,fete[2]);whistle(p2,-1,fete[3])
# Floor and floating hand-cut confetti
col('Confetti • hand cut')
def paper(x,y,z,h,orient,clr):
    pts=[];face=[]
    for j in range(7):
        t=(j-3)/6.
        for sign in (-1,1):
            pts.append((h*.16*sign,h*t,.19*h*t*t))
        if j:face.append((2*j-2,2*j-1,2*j+1,2*j))
    a=mesh('Foil',pts,face,clr,(x,y,z),True);a.rotation_euler=orient
for i in range(280):
    x,y=rand(-2.2,2.2),rand(-2.45,1.65)
    if (x*x+(y+1.07)**2)<.17:continue
    paper(x,y,.008,rand(.046,.105),(.0,.0,rand(0,pi)),choice(fete+[gold]*2))
for i in range(194):
    x,y,z=rand(-2.9,2.9),rand(-1.76,3.26),rand(.25,4.97)
    if y<.5 and (z<1.73 or (1.7<z<3 and abs(x)<.76)):continue
    paper(x,y,z,rand(.052,.135),tuple(rand(-pi,pi)for j in range(3)),choice(fete+[gold,lemon]))
def streamer(x,y,z,h,r,m,n=2.7):
    v=[];f=[]
    a0=rand(0,6)
    for i in range(73):
        u=i/72; t=u*tau*n+a0
        for s in (-1,1):
            v.append((x+r*cos(t)+u*.08,y+r*sin(t),z-u*h+s*.016))
        if i:f.append((2*i-2,2*i-1,2*i+1,2*i))
    mesh('Spiral party streamer',v,f,m,smooth=True)
for x,y,z,m in [(-1.47,-.78,2.83,lemon),(1.74,-.52,2.82,fete[2]),(.84,.72,3.58,fete[0]),(-1.2,2,3.51,fete[5]),(-.67,-.64,3.26,fete[2]),(1.29,-.37,2.48,fete[1]),(-1.73,2,2.28,fete[1])]:
    streamer(x,y,z,rand(.36,.72),rand(.037,.065),m)
