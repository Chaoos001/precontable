# bots novos contra bots antigos, com decks e lugares sorteados: python3 duel.py <semente> <partidas>
import sys
s=open('/home/claude/soak.py').read();i=s.index("with sync_playwright() as p:");exec(s[:i])
seed=int(sys.argv[1]);random.seed(seed);Y=[x[0] for x in PD]
h=open('precontable.html').read().replace('window.__q={','window.__ev=()=>S.pl.map((p,i)=>[p.bf.filter(x=>isFetch(D(C(x)))&&!C(x).tap).length,landsN(i)]);'+open('/home/claude/sim.js').read()+'window.__q={')
a="botStep=function(){";assert a in h
M=sys.argv[3] if len(sys.argv)>3 else 'sab'
h=h.replace(a,"const OL={};const oS=botStep,oA=botAttack,oB=botBlock;window.__old=OL;"+a+"if(OL[S.act]){const aa=botAttack;botAttack=oA;try{return oS()}finally{botAttack=aa}}",1)
h=h.replace("botBlock=function(i){","botBlock=function(i){if(OL[i])return oB(i);",1)

if 's' not in M:h=h.replace("if(OL[S.act]){const aa=botAttack;botAttack=oA;","if(1){const aa=botAttack;if(OL[S.act]||%s)botAttack=oA;"%('false' if 'a' in M else 'true'),1)
elif 'a' not in M:h=h.replace("botAttack=function(i){const f=foes(i);","botAttack=function(i){return oA(i);const f=foes(i);",1)
if 'b' not in M:h=h.replace("if(OL[i])return oB(i);","return oB(i);",1)
open('/tmp/duel%s%d.html'%(M,seed),'w').write(h);W={'novo':0,'antigo':0,'nada':0};F=[0,0];errs=[];log=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for k in range(int(sys.argv[2])):
        ds=random.sample(Y,4);g=b.new_page(viewport={'width':1280,'height':800});g.on('console',lambda m:errs.append(m.text[:500]) if m.type=='error' and 'Failed to load' not in m.text and 'ERR_' not in m.text else None);g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:400]));g.route(re.compile('^https://'),sf);g.goto('file:///tmp/duel%s%d.html'%(M,seed));g.set_default_timeout(20000);g.wait_for_timeout(300);g.click('#top [data-a=mesa]')
        for i,d in enumerate(ds):g.evaluate("([i,d])=>{document.getElementById('d'+i).value='p:'+d}",[i,d])
        g.click('#start');g.wait_for_selector('#ctl [data-do=keep]');g.evaluate('__q.speed=0')
        old=[0,2] if k%2 else [1,3];g.evaluate("l=>{l.forEach(i=>window.__old[i]=1)}",old);g.evaluate("__q.S.pl[0].bot=true");r=g.evaluate('window.__sim(25000)');o=g.evaluate('__q.S.over')
        if not o:print('SIM',str(r)[:1100])
        z=g.evaluate("({n:__q.S.pl.map(p=>p.name),v:__q.S.pl.map(p=>p.life),t:__q.S.round,l:__q.S.log.slice(-3),e:window.__ev(),s:__q.S.stack.length,td:__q.S.todo})")
        w='nada' if not o else ('antigo' if z['n'].index(o) in old else 'novo');W[w]+=1
        for j in range(4):F[0 if j in old else 1]+=z['e'][j][0]
        print(w,z['t'],z['v'],'terrenos de busca parados',z['e'],'' if o else (z['l'],z['s'],z['td']),flush=True);g.close()
    print(W,'parados antigo/novo',F,'ERR',list(dict.fromkeys(errs))[:5]);b.close()
