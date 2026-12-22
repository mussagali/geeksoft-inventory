exec(open('office.py').read())
def keys(y,z,w,h):
 for i in range(11):
  for j in range(4):box((i-5)*w/11,y+(j-1.5)*h/4,z,w/12,h/4.6,.026,K,.009)
def screen(x,y,z,w,h):
 box(x,y,z,w,.12,h,K,.052)
 box(x,y-.061,z,w-.08,.01,h-.08,'4162f2',.004)
 for i in range(3):
  o=ball(x+w*(i-1)*.25,y-.069,z-h*.1,w*.164,.002,h*.28,['68cdff','8d92fe','2e42d8'][i]);o.rotation_euler.y=.57
def make(i):
 if i==0:
  box(0,0,0,2.17,1.44,.092,M)
  keys(.217,.05,1.98,.68);box(0,-.4,.05,.86,.45,.018,A)
  screen(0,.66,.73,2.17,1.38)
 if i==1:
  box(0,0,.046,.93,.61,.09,M);box(0,0,.43,.24,.16,.8,M);screen(0,-.086,1.04,2.3,1.35)
 if i==2:
  box(0,0,0,2.3,1.33,.58,'2f3c51',.14);box(0,0,.255,2.26,1.29,.12,D,.056)
  for x in [-.79,-.34,.11]:box(x,-.67,0,.29,.02,.14,K,.01);box(x,-.69,0,.22,.015,.047,L)
  ball(.83,-.67,.03,.05,.02,.046,G);cyl(-.69,.26,.315,.185,.027,N)
 if i==3:printer(0,0,0)
 if i==4:
  box(0,0,0,1.16,.17,2.2,M,.082);box(0,-.053,0,1.14,.111,2.17,K,.055);box(0,-.107,0,1.04,.029,2.06,B,.014)
  for j in range(2):ball(0,-.127,-.41+j*.8,.49,.007,.5,[L,'928fff'][j])
  box(0,-.142,.916,.32,.021,.071,K,.01)
 if i==5:
  box(0,0,0,2.38,1.05,.148,M);keys(0,.084,2.28,.89)
 if i==6:
  box(0,0,0,2.22,1.18,.4,W,.14)
  for x in [-.89,-.4,.4,.89]:cyl(x,.47,.61,.055,1.2,A);ball(x,-.59,0,.04,.03,.037,G)
 if i==7:
  ball(0,0,0, .69,1.12,.48,N);ball(0,-.03,.13,.69,1.12,.44,D);ball(0,-.54,.49,.084,.23,.087,M)
 if i==8:
  box(0,0,0,2.15,1.48,.79,W,.15)
  for y,r,h,c in [(-.74,.33,.23,D),(-.88,.25,.065,K),(-.91,.18,.04,B)]:cyl(.55,y,0,r,h,c).rotation_euler.x=pi/2
  for x in range(11):box(-.92+.09*x,-.74,0,.035,.015,.44,D)
 if i==9:
  b.ops.mesh.primitive_torus_add(major_radius=.91,minor_radius=.105,location=(0,0,1.03),rotation=(pi/2,0,0));obj(K)
  for x in [-1,1]:
   for v,col in [(.82,D),(1,M)]:ball(x*v,0,.58,.21,.55,.64,col)
for i,name in enumerate('Laptop Monitor HardDrive Printer Smartphone Keyboard Router Mouse Projector Headphones'.split()):
 for o in list(s.objects):
  if o.type=='MESH':b.data.objects.remove(o,do_unlink=True)
 make(i);view(.45 if i!=7 else -.55,[.52,.38,.62,.46,.21,1.1,.52,.82,.5,.36][i],[.64,.93,0,.46,0,0,.36,.03,0,1][i],[2.94,2.73,3.1,1.73,2.52,3.02,2.9,2.53,2.95,2.88][i],300,300);render(name)
