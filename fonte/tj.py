# decisões dos oponentes: ofertas, pagar, proibição de atacar; e bot usando terreno de busca
import re
s=open('/home/claude/duel.py').read();i=s.index("Y=[");pre=s[:s.index("seed=int")];exec(pre)
PD2=[x[0] for x in PD];J=open('/tmp/opp.txt').read().strip().split('\n')+["Draw a card and create a 1/1 white Rabbit creature token. Then each opponent may draw a card and create a 1/1 white Rabbit creature token. For each opponent who does, you draw a card and you create a 1/1 white Rabbit creature token."]
h=open('precontable.html').read().replace('window.__q={',open('sim.js').read()+"window.__t=s=>(0,eval)&&eval(s);window.__q={")
open('/tmp/tj.html','w').write(h)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1280,'height':800});errs=[]
    g.on('pageerror',lambda e:errs.append((e.stack or str(e))[:500]));g.route(re.compile('^https://'),sf);g.goto('file:///tmp/tj.html');g.wait_for_timeout(300);g.click('#top [data-a=mesa]')
    for i in range(4):g.evaluate("([i,d])=>{document.getElementById('d'+i).value='p:'+d}",[i,PD2[i]])
    g.click('#start');g.wait_for_selector('#ctl [data-do=keep]')
    T=lambda js:g.evaluate("s=>window.__t(s)",js)
    for t in J:
        r=T("(()=>{const p=plan(%s,true);return p?JSON.stringify([...p]).slice(0,330)+(p.ms?'  FALTA '+JSON.stringify(p.ms):''):'NULL'})()"%json.dumps(t));print('•',t[:110],'\n   ',r)
    T("deal();S.stack=[];S.pend=null;S.todo=[];paused=true;clearTimeout(timer)")
    MK="""var mk=(i,n,t,x,o={})=>{const k=n.toLowerCase();DB[k]={n,t,x,m:o.m||'',v:o.v||0,p:o.p,tt:o.tt,pr:o.pr||'',kw:'',...(o.d||{})};const id='z'+(S.n=(S.n||0)+1);S.cards[id]={id,k,o:i};P(i).bf.push(id);return id};"""
    print(T("Object.keys(S.cards).slice(0,1).map(x=>JSON.stringify([S.cards[x],D(S.cards[x])]).slice(0,500))[0]"))
    print(T("""(()=>{%s const j=mk(0,"Jace, Multiverse Architect","Legendary Planeswalker — Jace","At the beginning of combat on each opponent's turn, they may pay {2}. If they don't, creatures they control can’t attack Jaces you control this turn.");C(j).ct=4;
     const a=mk(1,'Urso','Creature — Bear','',{p:'2',tt:'2'}),a2=mk(1,'Urso B','Creature — Bear','',{p:'2',tt:'2'});DB['urso'].t2=0;
     const out=[];for(const lands of[0,2]){S.act=1;S.ph=1;S.turn++;S.na=[];S.stack=[];P(1).hand=[];P(1).bf=P(1).bf.filter(x=>!is(C(x),'Land'));for(let k=0;k<lands;k++)mk(1,'Forest','Basic Land — Forest','({T}: Add {G}.)',{pr:'G'});C(a).sick=C(a2).sick=false;fire('combat',{p:1});let g=0;settle();while(S.stack.length&&g++<9){resolve();settle()}
     S.att={[a]:0,[a2]:0};S.atw={[a]:j,[a2]:j};const n=naCut();out.push({lands,na:S.na,att:Object.keys(S.att).length,atw:Object.keys(S.atw).length,tap:P(1).bf.filter(x=>C(x).tap).length,todo:(S.todo||[]).map(q=>q.k),log:S.log.slice(-3)})}return JSON.stringify(out)})()"""%MK))
    print(T("""(()=>{%s S.act=2;S.ph=0;S.turn++;S.att={};S.stack=[];S.todo=[];P(2).landed=true;P(2).hand=[];const n0=landsN(2);const w=mk(2,'Evolving Wilds','Land','{T}, Sacrifice Evolving Wilds: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.');const l=()=>P(2).lib.length;const a=l();botStep();const st=S.stack.length;while(S.stack.length)resolve();return JSON.stringify({usou:!P(2).bf.includes(w),gy:P(2).gy.includes(w),pilha:st,terrenos:landsN(2)-n0,lib:l()-a,log:S.log.slice(-3)})})()"""%MK))
    print(T('''(()=>{%s const j=mk(0,'Jhoira, Weatherlight Corsair','Legendary Creature — Human','Whenever Jhoira enters or attacks, target opponent reveals cards from the top of their library until they reveal a historic permanent card. You put that card onto the battlefield under your control and lose life equal to that permanent\\'s mana value. That player puts the rest of the revealed cards on the bottom of their library in a random order. (Artifacts, legendaries, and Sagas are historic.)',{p:'2',tt:'3',m:'{2}{U}{B}'});S.todo=[];S.stack=[];S.act=0;S.view=0;S.ph=1;const b0=P(0).bf.length,v0=P(0).life,n0=P(0).hand.length,L0=S.pl.map(p=>p.lib.length);fire('attack',{c:C(j),p:0,t:1});window.__j=[b0,v0,L0,S.stack.length];draw_();paused=true;return JSON.stringify([S.stack.map(x=>[D(C(x)).n,full(C(x))])])})()'''%MK))
    g.wait_for_timeout(1500);g.screenshot(path='gd0.png');print('dlg',g.evaluate("document.getElementById('dlg').open&&document.getElementById('dlg').innerText.slice(0,300)"))
    q=g.query_selector_all('#dlg [data-do=pick]');q and q[0].click();g.wait_for_timeout(2500)
    print(T("JSON.stringify([window.__j,P(0).bf.length,P(0).life,S.pl.map(p=>p.lib.length),S.stack.length,S.log.slice(-5)])"))
    T("(()=>{S.stack=[];S.todo=[{p:0,k:'man',t:'each player votes for money or rats. Draw a card for each money vote. Each opponent sacrifices a creature for each rats vote.',then:[],c:{...C(P(0).bf.at(-1)),by:0}}];draw_()})()");g.wait_for_timeout(700);g.screenshot(path='gd1.png');g.set_viewport_size({'width':390,'height':780});g.wait_for_timeout(300);g.screenshot(path='gd2.png')
    g.set_viewport_size({'width':1280,'height':800})
    CB=json.dumps([K['Dack Fayden, Helping Hand'][0],K['Venser, Fervent Forger'][0]])
    T("(()=>{QT.g=null;$('dlg').close();S.todo=[];S.na=[];S.pass=[];S.stack=[];const j=P(0).bf.find(x=>D(C(x)).n.startsWith('Jhoira'));fire('attack',{c:C(j),p:0,t:1});window.__j=[P(0).bf.length,P(0).life,S.pl.map(p=>p.bf.length+'/'+p.lib.length+'/'+p.gy.length)];paused=false;speed=200;draw_()})()")
    for k in range(16):
        g.wait_for_timeout(400);q=g.query_selector_all('#dlg[open] [data-do=pick]');
        if q:q[0].click()
        if not T("S.stack.length+(S.todo||[]).length"):break
    print('JHOIRA',T("JSON.stringify([window.__j,P(0).bf.length,P(0).life,S.pl.map(p=>p.bf.length+'/'+p.lib.length+'/'+p.gy.length),S.log.slice(-3)])"))
    T("(()=>{paused=true;DO.man2();S.stack=[];S.act=0;const j=P(0).bf.find(x=>D(C(x)).n.startsWith('Jhoira'));window.__m=S.pl.map(p=>p.lib.length);fire('attack',{c:C(j),p:0,t:1});paused=false;draw_()})()");g.wait_for_timeout(400);g.screenshot(path='mn.png');g.wait_for_timeout(3200)
    print('MANUAL',T("JSON.stringify([S.man,S.stack.length,window.__m,S.pl.map(p=>p.lib.length),$('dlg').open])"));T("DO.man2()")
    print('COMBO',T('''(()=>{%s QT.g=null;$('dlg').close();S.todo=[];S.stack=[];S.act=0;S.view=0;S.ph=0;S.na=[];S.pass=[];const K=%s;for(const p of S.pl)p.bf=p.bf.filter(x=>is(C(x),'Land'));const I=K.map(q=>mk(0,q.n,q.t.replace('Creature ','Creature — '),q.x,{p:q.p,m:q.m,v:6}));
      P(0).bf=P(0).bf.filter(x=>!I.includes(x));P(0).hand.push(I[0]);const e=mk(1,'Urso','Creature — Bear','',{p:'2/2',v:2}),e2=mk(1,'Lobo','Creature — Wolf','',{p:'3/3',v:3});P(1).bf=P(1).bf.filter(x=>x!==e&&x!==e2);P(0).lib.push(e,e2,I[1]);C(e).o=0;C(e2).o=0;window.__I=I;move(I[0],0,'bf');draw_();return JSON.stringify([S.stack.map(x=>D(C(x)).n),S.log.slice(-1)])})()'''%(MK,CB)))
    T("paused=false;speed=200;draw_()")
    print(T("JSON.stringify([paused,waiting(),S.over,S.mull,S.cover,$('dlg').open,$('menu').hidden,busy,C(S.stack[0])])"))
    for k in range(60):
        g.wait_for_timeout(450);t=g.evaluate("document.getElementById('dlg').open?document.getElementById('dlg').innerText.slice(0,160):''")
        if t:
            bs=g.query_selector_all('#dlg [data-do=pick]');tx=[(x.get_attribute('aria-label') or x.inner_text()) for x in bs];
            w=0
            if any('Create two' in x for x in tx):w=[i for i,x in enumerate(tx) if 'Create two' in x][0]
            elif any('Venser' in x and 'de Bot' in x for x in tx) :w=[i for i,x in enumerate(tx) if 'Venser' in x and 'de Bot' in x][0]
            print('  ?',t.replace('\n',' / ')[:120],'|',tx,'->',tx[w] if tx else '');g.screenshot(path='cb.png') if k<9 else 0;bs and bs[w].click()
        if k in(12,30,59):print(T("JSON.stringify([S.pl.map(p=>p.bf.filter(x=>is(C(x),'Creature')).map(x=>D(C(x)).n.split(',')[0]+(C(x).goad!=null?'*':'')+(has(C(x),'Haste')?'!':''))),S.stack.map(x=>D(C(x)).n+C(x).by),S.log.slice(-3)])"))
    pass;b.close()
