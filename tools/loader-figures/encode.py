"""The loader's figures, step 2 of 2 (export.mjs is the first): mesh and poses as short text, one printable character a value,
for src/utils/loadingClicker/figures.json. Read back by figures.ts there.   python tools/loader-figures/encode.py <folder>"""
import json, sys, gzip, numpy as np
AB=[chr(c) for c in range(40,127) if chr(c) not in '\\<`$']; N=len(AB); ESC=N-1
def sym(vals):
    out=[]
    for v in vals:
        v=int(v)
        if v<ESC: out.append(AB[v])
        else:
            v-=ESC; assert v<N*N,(v,); out.append(AB[ESC]+AB[v//N]+AB[v%N])
    return ''.join(out)
zz=lambda v:(v<<1)^(v>>31) if v>=0 else ((-v)<<1)-1
Q=360
def mats(fr): return np.array(fr[0]['m']).reshape(-1,4,4).transpose(0,2,1)
def quat(R):
    t=np.trace(R)
    if t>0: s=2*np.sqrt(1+t); q=[(R[2,1]-R[1,2])/s,(R[0,2]-R[2,0])/s,(R[1,0]-R[0,1])/s,s/4]
    else:
        i=int(np.argmax(np.diag(R))); j,k=(i+1)%3,(i+2)%3; s=2*np.sqrt(max(1e-9,1+R[i,i]-R[j,j]-R[k,k])); q=[0]*4; q[i]=s/4; q[j]=(R[j,i]+R[i,j])/s; q[k]=(R[k,i]+R[i,k])/s; q[3]=(R[k,j]-R[j,k])/s
    q=np.array(q); q/=np.linalg.norm(q); return q
HEAD=4   # root, hips, torso, neck, head: every humanoid rig counts so (rigs/humanoid.ts)
def enc(name,anims):
    d=json.load(open(f'{sys.argv[1]}/{name}.json')); m=d['meshes'][0]; A=m['attrs']
    P=np.array(A['position']['a']).reshape(-1,3); C=np.array(A['color']['a']).reshape(-1,A['color']['s'])[:,:3]; I=np.array(m['index']).reshape(-1,3)
    J=np.array(A['skinIndex']['a']).reshape(-1,4); W=np.array(A['skinWeight']['a']).reshape(-1,4)
    glow=np.zeros(len(I),bool)
    for g in m['groups']:
        if g['materialIndex']==1: glow[g['start']//3:(g['start']+g['count'])//3]=True
    M0=mats(d['frames']['idle'][0]); H=np.c_[P,np.ones(len(P))]
    B=np.einsum('vk,vkij,vj->vi',W,M0[J],H)[:,:3]
    _,uid=np.unique(np.round(P*4000).astype(int),axis=0,return_inverse=True); uid=uid.ravel(); nv=uid.max()+1
    first=np.zeros(nv,int); first[uid]=np.arange(len(uid)); q=np.round(B[first]*Q).astype(int)
    T=uid[I]; ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]); T=T[ok]; It=I[ok]; glow=glow[ok]
    NR=np.array(A['normal']['a']).reshape(-1,3); NW=np.einsum('vk,vkij,vj->vi',W,M0[J][:,:,:3,:3],NR)
    fnn=np.cross(B[It[:,1]]-B[It[:,0]],B[It[:,2]]-B[It[:,0]]); bad=(fnn*NW[It].sum(1)).sum(1)<0
    print(name,'turned round',round(float(bad.mean()),3),'det',np.round(np.linalg.det(M0[:3,:3,:3]),2)); T[bad]=T[bad][:,[0,2,1]]; It[bad]=It[bad][:,[0,2,1]]
    srgb=np.clip(C,0,1); fc=np.clip(srgb[It].mean(1),0,1)**(1/2.2)
    # palette by k-means
    rng=np.random.default_rng(1); K=40; pal=fc[rng.choice(len(fc),K,False)]
    for _ in range(30):
        a=((fc[:,None]-pal[None])**2).sum(-1).argmin(1)
        for k in range(K):
            if (a==k).any(): pal[k]=fc[a==k].mean(0)
    o=np.argsort(np.bincount(a,minlength=K))[::-1]; inv=np.argsort(o); a=inv[a]; pal=pal[o]
    # triangle order: grow over shared edges
    from collections import defaultdict,deque
    ed=defaultdict(list)
    for t,(x,y,z) in enumerate(T):
        for e in((x,y),(y,z),(z,x)): ed[tuple(sorted(e))].append(t)
    seen=np.zeros(len(T),bool); order=[]
    for s in range(len(T)):
        if seen[s]: continue
        st=[s]; seen[s]=True
        while st:
            t=st.pop(); order.append(t); x,y,z=T[t]
            for e in((x,y),(y,z),(z,x)):
                for n in ed[tuple(sorted(e))]:
                    if not seen[n]: seen[n]=True; st.append(n)
    new={}; hw=0; si=[]; sp=[[],[],[]]; qq=[]; seq=[]
    for t in order:
        tri=list(T[t]); r=[k for k in range(3) if tri[k] not in new]
        # turn it so that a new corner comes last
        if len(r)==1: s=(r[0]+1)%3; tri=tri[s:]+tri[:s]
        known=[]
        for v in tri:
            if v in new: si.append(hw-new[v]); known.append(qq[new[v]])
            else:
                si.append(0); pr=(np.sum(known,0)//len(known)) if known else (qq[-1] if qq else np.zeros(3,int))
                for c in range(3): sp[c].append(zz(int(q[v][c]-pr[c])))
                new[v]=hw; hw+=1; qq.append(q[v]); seq.append(v); known.append(q[v])
    b0,b1,w1=[],[],[]
    for v in seq:
        i=first[v]; k=np.argsort(-W[i])[:2]; b0.append(J[i][k[0]]); r=W[i][k[1]]/(W[i][k[0]]+W[i][k[1]]); u=int(round(r*8)); w1.append(u); b1.append(J[i][k[1]] if u else J[i][k[0]])
    used=sorted(set(b0)|set(b1)); mp={b:i for i,b in enumerate(used)}
    keys=[]; inv0=np.linalg.inv(M0)
    for an,sel in anims:
        for f in sel:
            K=mats(d['frames'][an][f])@inv0
            # A pose here is a turn and a shift. A mouth that stretches (a shout) is neither: it goes with the head, or it flies off the face.
            for b in range(len(K)):
                if np.abs(np.linalg.norm(K[b][:3,:3],axis=0)-1).max()>.08 or np.abs(np.linalg.norm(K[b][:3,:3],axis=1)-1).max()>.08: print(name,an,f,'bone',b,'stretches'); K[b]=K[HEAD]
            keys.append(K)
    qs=[[] for _ in range(6)]
    for b in used:
        prev=np.zeros(6,int)
        for k in keys:
            R=k[b][:3,:3]; s=np.cbrt(np.linalg.det(R)); u=quat(R/s); u=u if u[3]>=0 else -u
            v=np.r_[np.round(u[:3]*110),np.round(k[b][:3,3]*200)].astype(int)
            for c in range(6): qs[c].append(zz(int(v[c]-prev[c])))
            prev=v
    # sword: the farthest point of the weapon from its hand
    S=[sym(si),*[sym(x) for x in sp],sym([mp[b] for b in b0]),sym([mp[b] for b in b1]),sym(w1),sym([a[t] for t in order]),*[sym(x) for x in qs],''.join('%03x'%int(sum(int(round(c*15))<<(8-4*i) for i,c in enumerate(p))) for p in pal)]
    gl=[i for i,t in enumerate(order) if glow[t]]
    head=[len(order),hw,len(used),len(keys)]
    bones=[b.index for b in []]
    return head,S,dict(parts={k:len(gzip.compress(v.encode(),9)) for k,v in zip(['index','x','y','z','b0','b1','w','col','q0','q1','q2','t0','t1','t2','pal'],S)},seq=seq,first=first,b0=[mp[b] for b in b0],used=[int(b) for b in used])
plan={'hero':[('idle',[0,2,4]),('attack:0',[1,2,3,4,5,6,7,8,9,11,12])],'goblin':[('idle',[0,2,4])],'treant':[('idle',[0,2,4])]}
out={}; used={}
for n,p in plan.items():
    h,s,i=enc(n,p); out[n]=[h,*s]; used[n]=i['used']; j=json.dumps(out[n],separators=(',',':')); print(n,h,'chars',len(j),'gz',len(gzip.compress(j.encode(),9)),i['parts'])
j=json.dumps(out,separators=(',',':')); open('src/utils/loadingClicker/figures.json','w',newline='\n').write(j+'\n'); print('all',len(j),'gz',len(gzip.compress(j.encode(),9)))
