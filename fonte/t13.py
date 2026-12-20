t=open('/home/claude/t9r.py').read()
i=t.index("    BF=lambda");j=t.index("    print('ERR',errs[:4])")
new=r'''
    g.evaluate("""()=>{const L=(n,t,x,o={})=>__q.DB[n.toLowerCase()]={n,t,x,m:o.m||'',v:o.v??2,p:o.p||'',kw:o.kw||[],pr:'',ly:o.ly||'',...(o.sp?{sp:o.sp}:{})};document.getElementById('dlg').close();
    L('Mana Andarilha','Legendary Planeswalker — Y','+1: You gain 2 life.\\\\n−3: You gain 9 life.',{ly:'3'});L('Coletivo','Sorcery','Assimilate target nonartifact creature an opponent controls.');L('Caos','Instant',"The owner of target permanent shuffles it into their library, then reveals the top card of their library. If it's a permanent card, they put it onto the battlefield.");
    L('Oculto','Sorcery','Manifest the top card of your library.');L('Flash Antigo','Sorcery','You gain 3 life.\\\\nFlashback {R}');L('Voto','Sorcery',"Each player puts a vow counter on a creature they control and sacrifices the rest. Each of those creatures can't attack you or planeswalkers you control for as long as it has a vow counter on it.");
    L('Aventura','Creature — Elf','',{p:'2/2',sp:{n:'Passeio',t:'Sorcery — Adventure',x:'You gain 5 life.',m:'',v:1,p:'',kw:[],pr:''}});L('Aluno','Creature — Wizard','When Aluno enters, Aluno becomes prepared.',{p:'1/1',sp:{n:'Truque',t:'Sorcery',x:'Draw two cards.',m:'',v:1,p:'',kw:[],pr:''}});
    L('Rico','Sorcery','You gain 2 life.\\\\nRebound');L('Condic','Sorcery','Draw a card. Then if you control a creature, you gain 4 life.')}""")
    BF=lambda k=0:st()['bf'][k]
    def a():
        ev("base();mk('Raider','bf');mk('Mana Andarilha','bf',1,{ct:3});__q.S.ph=1;__q.draw_()");g.click('[data-do=tgt]:has-text("Mana Andarilha")');g.locator('#mine .field .card').first.click();W(200);g.screenshot(path='f1.png');g.click('[data-do=attack]');W(1500);empty();ok('ataca planeswalker',st()['l'][1]==40 and BF(1)==[],(st()['l'],BF(1)))
    T('pw',a)
    def a():
        ev("base(['Coletivo']);mk('Raider','bf',1);__q.draw_()");hand('Coletivo');pk('Raider');empty();ok('assimila',BF()==['Raider'] and C('Raider')['p']==4)
        ev("base(['Caos']);mk('Raider','bf',1);mk('Island','lib',1);__q.draw_()");hand('Caos');pk('Raider');empty();ok('caos',len(BF(1))<=1,BF(1))
        ev("base(['Oculto'])");hand('Oculto');empty();ok('manifesta',BF()==['Carta virada para baixo'],BF());g.locator('#mine .field .card').first.click(button='right');g.click('#menu [data-m=flip]');W(100);ok('vira para cima',BF()!=['Carta virada para baixo'] and len(BF())==1,BF())
    T('as',a)
    def a():
        ev("base(['Flash Antigo']);__q.S.pl[0].mp={R:1};__q.draw_()");hand('Flash Antigo');empty();W(150);ok('flashback aparece',g.locator('#hand .px').count()==1);g.locator('#hand .px').click();empty();ok('flashback usa e exila',st()['l'][0]==46 and ev('__q.S.pl[0].ex.map(i=>__q.D(__q.S.cards[i]).n).includes("Flash Antigo")'),st()['l'])
        ev("base(['Aventura'])");hand('Aventura');g.click('[data-do=pick]:has-text("Passeio")');empty();W(150);ok('aventura',st()['l'][0]==45 and g.locator('#hand .px').count()==1);g.locator('#hand .px').click();empty();ok('criatura depois',BF()==['Aventura'],BF())
        ev("base(['Aluno'])");hand('Aluno');g.click('[data-do=pick]:has-text("Aluno")');empty();W(400);empty();g.locator('#mine .field .card').first.click();W(200)
        if g.locator('#dlg [data-do=pick]').count(): g.locator('#dlg [data-do=pick]').first.click()
        W(300);empty();ok('preparada',st()['h']==2,(st()['h'],st()['log']))
    T('fb',a)
    def a():
        ev("base(['Voto']);for(const k of [0,1])for(const n of ['Raider','Dead Guy'])mk(n,'bf',k);__q.draw_()");hand('Voto');W(1300);pk('Raider');W(500);empty();ok('cada um fica com uma',len(BF())==1 and len(BF(1))==1,st()['bf'])
        ev("base(['Condic','Condic'])");hand('Condic');empty();x=st()['l'][0];ev("mk('Raider','bf');__q.draw_()");hand('Condic');empty();ok('condicao no meio',x==40 and st()['l'][0]==44,(x,st()['l'][0]))
    T('voto',a)
    def a():
        ev("()=>{__q.DB['dinastia']={n:'Dinastia',t:'Enchantment — Saga',x:`(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)\\\\nI, II — For each opponent, tap up to one target creature that player controls. Goad those creatures. Until your next turn, whenever any of those creatures deals combat damage to a player, draw a card.\\\\nIII — Target creature you control gets +1/+1 until end of turn for each card in your hand and can't be blocked this turn.`,m:'',v:0,p:'',kw:[],pr:''};base(['Dinastia']);mk('Raider','bf',1);mk('Dead Guy','bf',2);mk('Golem','bf',3);__q.draw_()}")
        hand('Dinastia')
        for n in ('Raider','Dead Guy','Golem'): pk(n);W(80)
        W(300);g.screenshot(path='k1.png');empty();J=lambda s:ev("()=>{const S=__q.S,c=n=>Object.values(S.cards).find(c=>__q.D(c).n===n&&S.pl.some(p=>p.bf.includes(c.id)));return "+s+"}")
        ok('Kang I: vira, incita e marca',J("['Raider','Dead Guy','Golem'].map(n=>[c(n).tap,c(n).goad,c(n).mk?.length])")==[[True,0,1]]*3,J("['Raider','Dead Guy','Golem'].map(n=>[c(n).tap,c(n).goad,c(n).mk?.length])"));g.screenshot(path='k2.png');h=st()['h']
        ev("()=>{const S=__q.S,c=Object.values(S.cards).find(c=>__q.D(c).n==='Raider'&&S.pl[1].bf.includes(c.id));c.tap=false;S.act=1;S.ph=1;S.view=0;__q.paused=0;S.pl[1].hand=[];__q.draw_()}");W(300);g.evaluate('__q.speed=15');W(200)
        for _ in range(160):
            W(60)
            if st()['h']>h: break
        ok('dano compra para o dono da saga',st()['h']>h,(h,st()['h'],st()['log'],ev('()=>{const S=__q.S;return [S.stack.length,S.act,S.ph,S.todo?.length,__q.paused,S.prio,S.pl.map(p=>[p.lib.length,p.hand.length])]}')));g.screenshot(path='k3.png')
    T('kang',a)
'''
t=t[:i]+new.lstrip('\n')+t[j:]
open('/home/claude/t13r.py','w').write(t)
