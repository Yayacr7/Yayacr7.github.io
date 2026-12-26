import gzip,json,struct,numpy as np
D={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Uint16Array':'<u2','Int16Array':'<i2','Int32Array':'<i4','Int8Array':'i1'}
def load(f):
    b=gzip.decompress(open(f,'rb').read()); assert b[:4]==b'MHP1'
    n=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+n]); 
    base=8+n
    out={}
    for a in h['arrays']: out[a['name']]=np.frombuffer(b,D[a['type']],a['length'],base+a['offset'])
    return h['meta'],out
