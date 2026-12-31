"""Second calculation in Python. Runs both on random inputs and compares. Needs Node."""
import json, math, random, subprocess, sys, os
here=os.path.dirname(os.path.abspath(__file__)); js=os.path.join(here,'assets/calc.js') if os.path.exists(os.path.join(here,'assets/calc.js')) else os.path.join(here,'site/assets/calc.js')
random.seed(7); R=random.uniform; cases=[]; want=[]
for _ in range(2000):
    # pit: integrate slices instead of the three-area formula
    i=dict(L=R(1,80),W=R(1,60),D=R(.5,8),s=R(0,2),keep=R(0,3000),swell=R(0,.6),truck=R(4,20),load=R(5000,30000),dens=R(1400,2200))
    L,W,D,s=i['L'],i['W'],i['D'],i['s']; V=L*W*D+(L+W)*s*D*D+4*s*s*D**3/3   # exact integral of (L+2sz)(W+2sz)
    o=max(0,V-i['keep']); cases.append(['pit',[i]]); want.append(dict(V=V,out=o,loose=o*(1+i['swell']),trips=max(math.ceil(o*(1+i['swell'])/i['truck']-1e-9),math.ceil(o*i['dens']/i['load']-1e-9))))
    d,n,l,p=R(6,40),random.randint(1,900),R(.3,14),R(0,.2); cases.append(['bar',[d/1000,n,l,p]]); want.append(dict(kg=n*l*(1+p)*d*d*0.7853981633974483*0.00785))
    c=dict(shape=random.choice(['box','col']),L=R(.2,40),W=R(.2,30),H=R(.05,4),n=random.randint(1,30),waste=R(0,.15),truck=R(4,12),gap=R(5,40),step=.5)
    a=c['L']*c['W'] if c['shape']=='box' else math.pi*(c['L']/2)**2; net=a*c['H']*c['n']; order=math.ceil(net*(1+c['waste'])*2-1e-9)/2
    cases.append(['concrete',[c]]); want.append(dict(net=net,order=order,trucks=math.ceil(order/c['truck']-1e-9)))
    t,rh=R(-5,40),R(10,99); es=lambda x:6.112*math.exp(17.62*x/(243.12+x)); e=es(t)*rh/100; lo,hi=-80.,60.
    for _k in range(80):
        m=(lo+hi)/2; lo,hi=(m,hi) if es(m)<e else (lo,m)
    cases.append(['dew',[t,rh]]); want.append(lo)
    pr=R(1e3,1e6); co=pr*R(.5,.98); di=R(0,.1); cases.append(['price',[dict(price=pr,cost=co,disc=di)]]); want.append(dict(left=pr-pr*di-co,eaten=(pr*di)/(pr-co)))
    m=R(.01,.5); cases.append(['target',[co,m]]); want.append(dict(right=co/(1-m)))
    ar,th,de,u=R(100,9000),R(.02,.12),R(2200,2500),R(10,2000); cases.append(['asphalt',[dict(area=ar,th=th,dens=de,used=u)]]); want.append(dict(tonnes=ar*th*de/1000,real=u*1000/ar/de))
got=json.loads(subprocess.run(['node','-e','require(process.argv[1]);let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.stringify(JSON.parse(s).map(c=>ALMECO[c[0]](...c[1])))))',os.path.abspath(js)],input=json.dumps(cases),capture_output=True,text=True,check=True).stdout)
bad=0
for c,w,g in zip(cases,want,got):
    for k,v in (w.items() if isinstance(w,dict) else [(None,w)]):
        x=g[k] if k else g
        if abs(x-v)>1e-6*max(1,abs(v)): bad+=1; print(c[0],k,v,x) if bad<9 else None
print(len(cases),'cases,',bad,'differences'); sys.exit(bad>0)
