t=open('/home/claude/t7.py').read()
i=t.index("    AR=lambda");j=t.index("    print('ERR',errs[:4])")
new=r'''
    g.evaluate("""()=>{const L=(n,t,x,o={})=>__q.DB[n.toLowerCase()]={n,t,x,m:o.m||'',v:o.v??2,p:o.p||'',kw:o.kw||[],pr:o.pr||'',ly:''};
    L('Klaw, Master of Sound','Legendary Creature — Elemental Rogue Villain',`Deathtouch\\\\nWhenever you play a card from exile, Klaw gains indestructible until end of turn.\\\\nWhenever Klaw deals combat damage to a player, look at the top card of that player's library, then exile it face down. You may play it for as long as it remains exiled. Mana of any type can be spent to cast a spell this way.`,{p:'3/3',kw:['Deathtouch']});
    L('Alvo Caro','Creature — Elf','',{m:'{G}{G}',p:'4/4'});L('Android','Artifact Creature — Construct','Whenever you discard a card, you may exile that card from your graveyard. If you do, you may play that card this turn.',{p:'2/1'});
    L('Descarta','Sorcery','Discard a card.');L('Impulso','Sorcery','Exile the top two cards of your library. Until the end of your next turn, you may play those cards.');
    L('Coveiro','Sorcery',"Put target creature card from an opponent's graveyard onto the battlefield under your control. It gains haste. At the beginning of the next end step, exile it.");L('Agente','Sorcery','Gain control of target creature.');
    L('Klingons','Sorcery','Create two 2/1 red Klingon Warrior creature tokens with haste.')}""")
    BF=lambda:st()['bf'][0]
    def a():
        ev("base();mk('Klaw, Master of Sound','bf');mk('Alvo Caro','lib',1);__q.S.ph=1;__q.S.pl[1].bf=[];__q.draw_()");g.click('[data-do=tgt]:has-text("Bot 2")');g.locator('#mine .field .card').first.click();g.click('[data-do=attack]');W(1800);empty();W(300)
        n=g.locator('#hand .px').count();g.screenshot(path='b1.png');ok('Klaw rouba do topo',n==1,(st()['log'],n));ev("__q.S.pl[0].mp={R:2};__q.draw_()");g.locator('#hand .px').click();empty();W(200);empty();ok('joguei a carta roubada com mana errada',BF().count('Alvo Caro')==1,(BF(),st()['log']));ok('Klaw indestrutivel',ev("__q.has(Object.values(__q.S.cards).find(c=>c.k.startsWith('klaw')&&!c.tr),'Indestructible')"))
    T('klaw',a)
    def a():
        ev("base(['Descarta','Island']);mk('Android','bf');__q.draw_()");hand('Descarta');pk('Island');W(600);g.wait_for_selector('[data-do=pick]:has-text("Usar")');g.click('[data-do=pick]:has-text("Usar")');empty();ok('Android: exila o descarte',g.locator('#hand .px').count()==1,st()['log']);g.locator('#hand .px').click();W(150);ok('terreno do exilio',BF().count('Island')==1,BF())
    T('android',a)
    def a():
        ev("base(['Impulso'])");hand('Impulso');empty();ok('impulso 2 cartas',g.locator('#hand .px').count()==2)
    T('imp',a)
    def a():
        ev("base(['Coveiro','Agente']);mk('Alvo Caro','gy',2);mk('Raider','bf',1);__q.draw_()");hand('Coveiro');pk('Alvo Caro');empty();ok('reanima do oponente',BF()==['Alvo Caro'],BF());hand('Agente');pk('Raider');empty();ok('controle permanente','Raider' in BF())
        ev("mk('Elvish Visionary','bf',1);__q.draw_()");g.locator('#opps .card[aria-label^="Elvish"]').click(button='right');g.click('#menu [data-m=take]');W(100);ok('menu roubar','Elvish Visionary' in BF(),BF())
        ev("__q.DO.end()");W(900);ok('exila no fim',' '.join(BF()).count('Alvo Caro')==0 and 'Raider' in BF(),BF())
    T('roubo',a)
    def a():
        ev("__q.paused=1;base(['Klingons'])");hand('Klingons');empty();W(900);g.screenshot(path='b2.png');ok('arte da ficha',g.locator('#mine .field img').count()==2,g.evaluate("localStorage['quarteto.fichas']"))
    T('tok',a)
'''
t=t[:i]+new.lstrip('\n')+t[j:]
t=t.replace("exec(compile(head","""head=head.replace("g.route(re.compile('^https://'),sf)","g.route(re.compile('^https://'),lambda r:(r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},json={'data':[{'name':'x','image_uris':{'normal':'https://cards.scryfall.io/normal/front/a/b/ab.jpg'}}]}) if '/cards/search' in r.request.url else sf(r)))")
exec(compile(head""",1)
open('/home/claude/t9r.py','w').write(t)
