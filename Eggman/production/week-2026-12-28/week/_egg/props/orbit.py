from test import *
for g in setup['groups']:
 a=group(g['id'])
 imgs=[]
 for az in (0,41,90,135,180,225,270,315,360):
  imgs.append(fit(a,m,az,11,108,108))
 assert np.array_equal(imgs[0],imgs[-1]),g['label']
print('All 23 assemblies passed 0 and 360 degree closure.')
