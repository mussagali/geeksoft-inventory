import bpy as b, math, random, os, sys, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from math import cos,sin,pi
random.seed(213)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
try:
 prefs=b.context.preferences.addons['cycles'].preferences
 prefs.compute_device_type='OPTIX';prefs.get_devices()
 for d in prefs.devices:d.use=d.type=='OPTIX'
 if any(d.use for d in prefs.devices):s.cycles.device='GPU'
except:pass
s.cycles.denoiser='OPTIX';s.cycles.samples=14;s.cycles.max_bounces=4;s.cycles.use_denoising=True
s.render.resolution_percentage=100;s.render.film_transparent=True
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.world=b.data.worlds.new('soft');s.world.use_nodes=True
s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.68,.77,1,1)
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
def light(x,y,z,p,size,color):
 b.ops.object.light_add(type='AREA',location=(x,y,z));o=b.context.object;o.data.energy=p;o.data.shape='DISK';o.data.size=size;o.data.color=color;o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
light(-5,-5,10,1550,6,(1,.95,.87));light(7,3,8,1050,5,(.66,.8,1));light(-4,6,5,700,4,(.8,.85,1))
b.ops.object.camera_add();cam=b.context.object;cam.data.type='ORTHO';s.camera=cam
def view(a,h,z,scale,w,y):
 s.render.resolution_x=w;s.render.resolution_y=y;cam.data.ortho_scale=scale
 v=Vector((sin(a)*20,-cos(a)*20,h*20));cam.location=v+Vector((0,0,z));cam.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler();b.context.view_layer.update()
def render(name):
 s.render.filepath=os.path.abspath(name+'.png');b.ops.render.render(write_still=True)
W='f4f7ff';A='c8d5e9';D='182339';B='3254e8';L='89bafc';N='344973';G='43b690';Y='ffb247';K='101527';T='ecba87';M='869ab2'
mats={}
def obj(c,r=0):
 o=b.context.object
 if c not in mats:
  mat=b.data.materials.new(c);mat.use_nodes=True
  m=mat.node_tree.nodes.get('Principled BSDF');m.inputs['Base Color'].default_value=tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,);m.inputs['Roughness'].default_value=.32
  if c==M:m.inputs['Metallic'].default_value=.55
  mats[c]=mat
 o.data.materials.append(mats[c])
 if r:
  mod=o.modifiers.new('round','BEVEL');mod.width=r;mod.segments=4;mod.harden_normals=True
  o.modifiers.new('norm','WEIGHTED_NORMAL')
 return o
def box(x,y,z,w,d,h,c=W,r=.035,a=0):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=b.context.object
 for v in o.data.vertices:v.co.x*=w;v.co.y*=d;v.co.z*=h
 o.rotation_euler.z=a
 return obj(c,r)
def cyl(x,y,z,r,h,c=W):
 b.ops.mesh.primitive_cylinder_add(vertices=32,radius=r,depth=h,location=(x,y,z));return obj(c,min(.028,r/5,h/4))
def ball(x,y,z,u,v,w,c):
 b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=(x,y,z));o=obj(c);o.scale=(u,v,w)
 for p in o.data.polygons:p.use_smooth=True
 return o
def plant(x,y,z=0,k=1):
 cyl(x,y,z+.26*k,.31*k,.52*k,W);cyl(x,y,z+.52*k,.255*k,.03*k,D)
 for i in range(13):
  a=i*2.4;t=.2+.92*i/13
  o=ball(x+.31*k*sin(t)*cos(a),y+.31*k*sin(t)*sin(a),z+k*(.53+.44*cos(t)),.14*k,.06*k,k*(.46+random.random()*.2),['1a805e','33ba85','248562','88cf73'][i%4]);o.rotation_euler=(0,t,a)
def chair(x,y,f=1,c=B):
 cyl(x,y,.28,.064,.48,D)
 for a in [k*pi/3 for k in range(3)]:box(x,y,.08,.72,.065,.065,D,.024,a)
 box(x,y,.47,.72,.66,.16,c,.077)
 box(x,y-f*.3,.84,.72,.155,.81,c,.077).rotation_euler.x=f*.13
 for i in [-1,1]:box(x+i*.35,y,.64,.085,.42,.24,c,.04)
def monitor(x,y,z,w=1.18):
 box(x,y,z+.043,w*.44,.32,.064,M);box(x,y,z+.33,.135,.09,.6,M)
 box(x,y-.05,z+.65,w,.095,w*.61,K,.045);box(x,y-.103,z+.65,w-.076,.014,w*.61-.08,'224590',.006)
 box(x-w*.28,y-.116,z+.65,w*.27,.01,w*.41,B,.003)
 for i in range(3):box(x+w*.12,y-.12,z+.78-.125*i,w*(.46-i*.07),.01,.048,[L,W,L][i],.003)
def desk(x,y):
 box(x,y,.8,2.33,1.01,.115,W,.05)
 for i in [-1,1]:box(x+i*.98,y,.4,.12,.88,.79,A)
 monitor(x-.14,y+.23,.86)
 box(x-.11,y-.24,.89,.83,.28,.05,N);box(x+.53,y-.27,.9,.14,.2,.07,M)
 plant(x+.83,y+.16,.86,.41);chair(x-.1,y-.9)
def printer(x,y,z):
 box(x,y,z+.32,1.1,.87,.62,A,.09);box(x,y,z+.56,1.12,.88,.29,D,.05)
 box(x,y,z+.75,1.16,.93,.16,W,.064);box(x,y-.28,z+.48,.73,.68,.04,W)
 box(x+.37,y-.45,z+.65,.21,.04,.12,B);box(x,y-.43,z+.19,.84,.07,.21,W)
def cabinet(x,y,w):
 box(x,y,.54,w,.72,1.08,A)
 for i in range(3):
  d=x-w/3+i*w/3
  box(d,y-.37,.54,w/3-.035,.06,1.02,W);box(d,y-.411,.84,.21,.035,.053,M)
 box(x,y,1.09,w+.035,.8,.085,T)
def office():
 box(0,0,-.31,13.56,7.45,.28,'6985cc',.13);box(0,0,-.16,13.65,7.55,.32,W,.14)
 for i in [-1,1]:
  for j in [-1,1]:box(i*3.26,j*1.77,.01,6.43,3.43,.042,'d6e1f6' if i*j==1 else 'e1e8f6',.016)
 box(0,3.57,1,13.34,.19,2,W)
 for x in [-5.2,-2.4,1.05,5.45]:
  box(x,3.45,1.23,2.13,.1,1.31,A);box(x,3.39,1.23,2,.04,1.19,'8dbcf4')
  box(x,3.33,1.23,.065,.1,1.19,W);box(x,3.28,.61,2.22,.3,.1,W)
 for x in [-6.57,0,6.57]:
  box(x,1.8,.84,.17,3.61,1.68,W)
  box(x,-1.8,.35,.17,3.61,.7,W)
 for x in [-4.1,4.1]:
  box(x,0,.59,5.12,.17,1.18,W)
  box(x,-3.58,.13,5.12,.16,.28,W)
  box(x,0,1.19,5.13,.18,.05,'a1beff')
 desk(-4.78,2.29);desk(-2.26,2.29);plant(-.53,2.76,0,1.22)
 box(3.25,1.79,.81,3.65,1.19,.17,T,.083)
 for x in [2.22,4.28]:cyl(x,1.79,.4,.18,.8,W)
 for x in [2,3.23,4.48]:
  chair(x,.85,1,N);chair(x,2.73,-1,N)
  box(x,1.57,.92,.46,.33,.036,W,.02)
 plant(5.93,2.76,0,1.23);plant(3.18,1.93,.91,.36)
 box(3.25,3.38,1.35,2.19,.12,1.22,K);box(3.25,3.305,1.35,2.08,.05,1.12,B)
 for i in range(5):box(2.64+i*.31,3.27,1.12+i*.06,.16,.03,.24+i*.12,L)
 desk(-4.92,-1.06);cabinet(-2.06,-.63,2.6);printer(-2.5,-.73,1.14);plant(-1.26,-.62,1.14,.59)
 plant(-5.9,-2.93,0,1.16)
 box(3.25,-1.97,.056,4.42,2.66,.064,'98bcff')
 box(3.1,-.87,.33,3.64,1.18,.56,B,.19);box(3.1,-.44,.74,3.64,.39,1.06,B,.17)
 for x in [1.47,4.73]:box(x,-.9,.57,.39,1.25,.79,B,.16)
 for i in range(3):box(2.17+i*.94,-1,.63,.91,.94,.25,'5777ff',.12)
 for x in [1.98,4.18]:box(x,-.83,.99,.52,.29,.55,Y,.13,.22)
 cyl(3.1,-2.4,.3,.24,.49,N);cyl(3.1,-2.4,.57,.77,.12,W);plant(3.3,-2.38,.64,.48)
 plant(5.91,-.68,0,1.37);cyl(5.54,-2.66,.4,.48,.74,'fda84c')
 plant(.71,-2.82,0,.86)
if 'icons' not in sys.argv:
 office()
 for j in ([0] if 'test' in sys.argv else range(9,-10,-1)):
  if j!=0 and os.path.exists("map%d.png"%j):continue
  view(.34+j*.031,.76,.79,16.2,1344,900)
  pts=[world_to_camera_view(s,cam,Vector((x,y,1.58))) for x,y in [(-3.26,-1.86),(-3.26,1.68),(3.26,1.68),(3.26,-1.86)]]
  open('map%d.json'%j,'w').write(json.dumps([[round(p.x*100,2),round((1-p.y)*100,2)] for p in pts]))
  render('map%d'%j)



