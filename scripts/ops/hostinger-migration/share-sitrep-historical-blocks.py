import datetime,fcntl,hashlib,json,os,socket,stat,struct,sys,time
from collections import defaultdict
from pathlib import Path
BASE=Path('/srv/umsa-migration/source')
ROOTS=('var/backups/sitrep','var/backups/sitrep-ui','var/backups/sitrep-demo')
EXPECTED='6fbfa1de3c6177b98e4796c73aa65a56e0d7ddbe11cb87a6001e08239f420397'
def require(ok,msg):
 if not ok:raise RuntimeError(msg)
def fstat_sig(s):return s.st_dev,s.st_ino,s.st_size,s.st_mtime_ns
def free():
 v=os.statvfs(BASE);return v.f_bavail*v.f_frsize
require(not sys.flags.optimize and socket.gethostname()=='srv2101069.hstgr.cloud','Unexpected runtime')
for root in ROOTS:require((BASE/root).resolve(strict=True)==BASE/root,'Unexpected historical root')
header,extent=struct.Struct('=QQIIII'),struct.Struct('=QQQQQIIII')
def metrics(fd):
    start=private=shared=unknown=0
    while True:
        buf=bytearray(header.pack(start,2**64-1-start,0,0,64,0)+bytes(64*extent.size))
        fcntl.ioctl(fd,0xC020660B,buf,True)
        count=header.unpack_from(buf)[3]
        if not count:break
        last=False
        for i in range(count):
            logical,_,length,_,_,flags,*_=extent.unpack_from(buf,header.size+i*extent.size)
            start=logical+length
            if flags & 0x2000: # XFS FIEMAP_EXTENT_SHARED
                shared+=length
            elif flags & ~0x801:
                unknown+=length
            else:private+=length
            last=bool(flags&1)
        if last:break
    return private,shared,unknown
def opened(path):return os.fdopen(os.open(path,os.O_RDONLY|os.O_NOFOLLOW|os.O_NOATIME),'rb')
def digest(f):
    h=hashlib.sha256()
    for b in iter(lambda:f.read(1024*1024),b''): h.update(b)
    return h.digest()
groups=defaultdict(list)
paths=[BASE/name for name in ROOTS]
for folder in paths:
 for root,dirs,files in os.walk(folder):
  for name in files:
   p=Path(root)/name;s=p.lstat()
   if stat.S_ISREG(s.st_mode) and s.st_nlink==1 and s.st_size>=1024*1024:
    groups[(s.st_size,s.st_mode,s.st_uid,s.st_gid)].append((p,folder.name,s))

pairs=[]
for group in groups.values():
 if len(group)<2:continue
 bysig=defaultdict(list)
 for p,sub,st in group:
  assert p.resolve()==p
  with opened(p) as f:
   h=hashlib.sha256(f.read(4096));f.seek(-4096,2);h.update(f.read(4096))
   bysig[h.digest()].append((p,sub,st))
 for subset in bysig.values():
  if len(subset)<2:continue
  byhash=defaultdict(list)
  for p,sub,st in subset:
   with opened(p) as f:
    tick=time.monotonic();v=metrics(f.fileno())[0];dg=digest(f).hex()
    assert fstat_sig(os.fstat(f.fileno()))==fstat_sig(st)
   byhash[dg].append((v,str(p.relative_to(BASE)),st.st_dev,st.st_ino))
   time.sleep(max(0,st.st_size/(90*1024**2)-(time.monotonic()-tick)))
  for dg,same in byhash.items():
   if len(same)<2:continue
   entries=sorted(same)
   for v,p,dev,ino in entries[1:]:
    if not v:continue
    assert entries[0][2]==dev and entries[0][3]!=ino
    pairs.append(dict(source=entries[0][1],target=p,sha256=dg,exclusive=v,source_inode=entries[0][3],target_inode=ino))

pairs.sort(key=lambda r:r['target'])
require(len(pairs)==532 and sum(r['exclusive'] for r in pairs)==1703026688,'Inventory changed')
require(hashlib.sha256(json.dumps(pairs,sort_keys=True,separators=(',',':')).encode()).hexdigest()==EXPECTED,'Reviewed inventory changed')
def pathof(name):
 p=BASE/name
 require(p.resolve(strict=True)==p and any((BASE/f) in p.parents for f in ROOTS),'Unexpected path')
 return p
mode=sys.argv[1]
require(mode in ('check','apply'),'Unexpected operation')
if mode=='check':
 paths={str(pathof(row[k])) for row in pairs for k in ('source','target')}
 for fd in Path('/proc').glob('[0-9]*/fd/*'):
  try:target=os.readlink(fd)
  except FileNotFoundError:continue
  require(target not in paths,'An archived file is open')
 print(json.dumps(dict(count=len(pairs),exclusive=sum(r['exclusive'] for r in pairs),active_consumers=0)))
else:
 # The systemd unit exposes only these three historical directories as writable.
 require(os.statvfs('/').f_flag & os.ST_RDONLY,'Read-only system root required')
 before=free();saved=count=0
 for row in pairs:
  source=pathof(row['source']); target=pathof(row['target'])
  with opened(source) as src, os.fdopen(os.open(target,os.O_RDWR|os.O_NOFOLLOW|os.O_NOATIME),'r+b') as dest:
   fcntl.flock(dest.fileno(),fcntl.LOCK_EX|fcntl.LOCK_NB)
   sa=os.fstat(src.fileno());sb=os.fstat(dest.fileno());meta=lambda s:(s.st_mode,s.st_uid,s.st_gid,s.st_size,s.st_nlink)
   require(meta(sa)==meta(sb) and sa.st_nlink==1 and sa.st_dev==sb.st_dev and sa.st_ino==row['source_inode'] and sb.st_ino==row['target_inode'],'Unexpected metadata')
   require(digest(src).hex()==row['sha256'] and digest(dest).hex()==row['sha256'],'Contents changed')
   initial=metrics(dest.fileno())[0];require(initial==row['exclusive'],'Extents changed')
   for offset in range(0,sb.st_size,16*1024**2):
    n=min(sb.st_size-offset,16*1024**2)
    buf=bytearray(struct.pack('=QQHHI',offset,n,1,0,0)+struct.pack('=qQQiI',dest.fileno(),offset,0,0,0))
    fcntl.ioctl(src.fileno(),0xC0189436,buf,True)
    _,_,done,status,_=struct.unpack_from('=qQQiI',buf,24)
    require(status==0 and done==n,'Filesystem did not confirm content equality')
   dest.seek(0);require(digest(dest).hex()==row['sha256'] and meta(os.fstat(dest.fileno()))==meta(sb),'Post-check failed')
   remaining=metrics(dest.fileno())[0];saved+=initial-remaining;count+=1
   if count%50==0: print(json.dumps(dict(verified=count,bytes_recovered=saved)),flush=True)
 print(json.dumps(dict(verified=count,bytes_recovered=saved,available_before=before,available_after=free())),flush=True)
