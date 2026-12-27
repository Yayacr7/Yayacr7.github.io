# keeps only what the game needs from the two open sources
import sys,numpy as np,shutil,json; S,A,O=sys.argv[1:4]; sys.path.insert(0,S); sys.path.insert(0,'/home/user/Yayacr7.github.io/unreal/rekindle/Tools/Blender/human'); import makehuman as mh
Z=np.load(S+'/hum/ict.npz'); 
np.savez_compressed(O+'/ict_face.npz',co=Z['co'],uv=Z['uv'],counts=Z['counts'].astype(np.uint8),loops=Z['loops'].astype(np.uint16),mat=Z['mat'].astype(np.uint8),mats=Z['mats'],idn=Z['idn'][:60].astype(np.float16),exp=Z['exp'].astype(np.float16),expn=Z['expn'])
bm,ba=mh.pack(A+'/base.pack'); tm,ta=mh.pack(A+'/targets.pack')
C=[(ta[c+'lo'].astype(np.uint16)|(ta[c+'hi'].astype(np.uint16)<<8)).astype(np.int16) for c in 'xyz']
want=[t for t in tm['targets'] if t.startswith('macrodetails/') and 'proportions/' not in t and 'height/' not in t]
d={}; 
for t in want:
    o,l,s=tm['targets'][t]; d['i|'+t]=np.cumsum(ta['idx'][o:o+l].astype(int)).astype(np.uint16); d['d|'+t]=(np.stack([np.cumsum(c[o:o+l].astype(int)).astype(np.uint16).astype(np.int16) for c in C],1)*(s/.001)).round().astype(np.int16)
b={k:v for k,v in ba.items()}
np.savez_compressed(O+'/mh_body.npz',meta=json.dumps(bm),**b,**d); print(len(want))
