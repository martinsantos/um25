"""Temporary admission control for GET/HEAD on the filtered UMSA archive only."""
import fcntl
import hashlib
import os
from pathlib import Path
import re
import shutil
import socket
import stat
import subprocess
import sys
import tempfile
import time

VHOST = Path('/srv/umsa-public-vhosts/ultimamilla.com.ar.conf')
CONFIG = '/srv/umsa-migration/sitrep-public-ingress/40607817805-1/nginx.conf'
BASE = '856e820a5d876bc19a897921e284fe0944c28b37afcb229274a17fba63bc1612'
POLICY = '''# UMSA archive surge protection, 2026-12-01
map "$request_method:$uri:$is_args" $umsa_filtered_archive {
    default "";
    "GET:/antecedentes:?" archive;
    "HEAD:/antecedentes:?" archive;
    "GET:/antecedentes/:?" archive;
    "HEAD:/antecedentes/:?" archive;
}
limit_req_zone $umsa_filtered_archive zone=umsa_filtered_archive:1m rate=4r/s;
'''
RULE = '''        limit_req zone=umsa_filtered_archive burst=8 nodelay;
        limit_req_status 429;
'''
def need(ok,msg):
    if not ok:raise RuntimeError(msg)
def digest(data):
    return hashlib.sha256(data).hexdigest()
def transform(data):
    text=data.decode()
    anchor='    server_name www.ultimamilla.com.ar;'
    need(text.count(anchor)==1,'Unexpected canonical host configuration')
    left,right=text.split(anchor)
    block,suffix=right.split('\n}',1)
    match=list(re.finditer(r'^    location / \{$',block,re.M))
    need(len(match)==1 and 'limit_req ' not in block[match[0].start():].split('\n    }',1)[0],'Unexpected application location')
    at=match[0].end()+1
    block=block[:at]+RULE+block[at:]
    return (POLICY+left+anchor+block+'\n}'+suffix).encode()
def replace(expected,data):
    need(VHOST.resolve()==VHOST and VHOST.read_bytes()==expected,'Configuration changed')
    fd,tmp=tempfile.mkstemp(prefix='.umsa-archive-',dir=VHOST.parent)
    try:
        with os.fdopen(fd,'wb') as out:
            out.write(data);out.flush();os.fsync(out.fileno())
        shutil.copystat(VHOST,tmp)
        os.chown(tmp,VHOST.stat().st_uid,VHOST.stat().st_gid)
        need(VHOST.read_bytes()==expected,'Concurrent edit')
        os.replace(tmp,VHOST)
    finally:
        Path(tmp).unlink(missing_ok=True)
def reload():
    subprocess.run(['/usr/sbin/nginx','-t','-c',CONFIG],check=True)
    subprocess.run(['systemctl','kill','--kill-who=main','--signal=HUP','umsa-sitrep-ingress.service'],check=True)
def healthy():
    r=subprocess.run(['curl','-fsS','--max-time','7','--compressed','-H','Cache-Control: no-cache','https://www.ultimamilla.com.ar/'],capture_output=True)
    return r.returncode==0 and b'<h1' in r.stdout and b'ultimamilla.com.ar' in r.stdout
def main(mode):
    need(mode in ('apply','undo'),'Unsupported operation')
    need(socket.gethostname()=='srv2101069.hstgr.cloud' and os.environ.get('GITHUB_ACTIONS')=='true','Wrong execution environment')
    with open('/run/umsa-web-publish.lock','rb') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        current=VHOST.read_bytes()
        if current.startswith(POLICY.encode()):
            original=current[len(POLICY.encode()):].replace(RULE.encode(),b'',1)
        else:original=current
        need(digest(original)==BASE,'Unreviewed vhost')
        wanted=transform(original) if mode=='apply' else original
        need(current in (original,transform(original)),'Original did not round trip')
        if current==wanted:
            print('Configuration already matches');return
        replace(current,wanted)
        try:
            reload()
            for attempt in range(15):
                if healthy() and healthy():break
                time.sleep(2)
            else:raise RuntimeError('External homepage health did not recover')
        except Exception:
            replace(wanted,current);reload();raise
        print('Verified UMSA home; config SHA-256',digest(wanted))
if __name__=='__main__':main(sys.argv[1])
