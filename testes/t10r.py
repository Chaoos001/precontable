t=open('tr.py').read().split('\n')
i=[k for k,l in enumerate(t) if 'base([\'Frostboil' in l][0]
head='\n'.join(t[:i]).replace("'quarteto.manual','true'","'x','1'").replace("'quarteto.semalvo','true'","'x2','1'")
body='''
    g.evaluate("""()=>{const L=(n,t,x,o={})=>__q.DB[n.toLowerCase()]={n,t,x,m:o.m||'',v:o.v??2,p:o.p||'',kw:o.kw||[],pr:'',ly:o.ly||''};
    L('Anthem','Enchantment','Creatures you control get +1/+1 and have indestructible.');L('Rally','Sorcery','Creatures you control get +2/+2 until end of turn.');
    L('Walker','Legendary Planeswalker — X','+1: Draw a card.\\\\\\n−2: Destroy target creature.\\\\\\n−7: You gain 7 life.',{ly:'4'});
    L('Emerge','Instant','Target creature you control gains protection from the color of your choice until end of turn.');
    L('Redbolt','Instant','Redbolt deals 3 damage to target creature.',{m:'{R}'});
    L('Digger','Sorcery','Look at the top four cards of your library. Put one of them into your hand and the rest on the bottom of your library in any order.');
    L('Pester','Sorcery','Create a 1/1 black and green Pest creature token with "When this token dies, you gain 1 life."');
    L('Snatch','Sorcery','Gain control of target creature until end of turn. Untap that creature. It gains haste until end of turn.');
    L('Blinky','Instant','Exile target creature you control. Return that card to the battlefield under its owner\\\\'s control at the beginning of the next end step.');
    L('Hexx','Sorcery','Create X 1/1 white Soldier creature tokens.',{m:'{X}'});L('Pathy','Instant',"Exile target creature. Its controller may search their library for a basic land card, put that card onto the battlefield tapped, then shuffle.");
    L('Shielder','Sorcery','Put a shield counter on target creature.');L('Wrathy','Sorcery','Destroy all creatures.');L('Edicty','Sorcery','Each opponent sacrifices a creature.');L('Monny','Creature — Elf','When this creature enters, if you control another creature, you gain 3 life.',{p:'1/1'});}""")
    C=lambda n:ev("n=>{const S=__q.S,c=Object.values(S.cards).filter(c=>__q.D(c).n===n&&S.pl.some(p=>p.bf.includes(c.id))).at(-1);return c?{p:__q.pow(c),t:__q.tou(c),ct:c.ct,e:c.eot,k:c.kwc,tap:c.tap,id:c.id}:null}",n)
    W=g.wait_for_timeout
    def pk(x): g.click(f'.pk[aria-label*="{x}"], [data-do=pick]:has-text("{x}")')
    def empty(): g.wait_for_function('__q.S.stack.length===0',timeout=6000);W(80)
    def T(n,f):
        try: f()
        except Exception as e: print('FALHA',n,str(e)[:260].replace('\\\\n',' '));g.screenshot(path='f.png');ev("document.getElementById('dlg').close()")
    g.evaluate("""()=>{const L=(n,t,x,o={})=>__q.DB[n.toLowerCase()]={n,t,x,m:o.m||'',v:o.v??2,p:o.p||'',kw:o.kw||[],pr:o.pr||'',ly:''};
    L('Zap','Instant','Zap deals 3 damage to any target.');L('Slayer','Instant','Destroy target creature.');L('Cavern','Artifact','As Cavern enters, choose a creature type.\\\\nCreatures you control of the chosen type get +1/+1.');
    L('Profeta','Artifact','Artifact spells you cast cost {1} less to cast.');L('Golem','Artifact Creature — Golem','',{m:'{3}',p:'3/3',v:3});L('Contador','Creature — Elf',"Contador's power and toughness are each equal to the number of artifacts you control.",{p:'*/*'});
    L('Rajada','Sorcery','Cascade\\\\nDraw a card.',{v:5});L('Voltar','Creature — Zombie','Undying',{p:'2/2'});L('Espada','Artifact — Equipment','Equipped creature gets +1/+1 and has "Whenever this creature attacks, draw a card."\\\\nEquip {1}');
    L('Propaganda','Enchantment',"Creatures can't attack you unless their controller pays {2} for each creature they control that's attacking you.");L('Angelo','Creature — Angel',"As long as you control an artifact, Angelo gets +2/+2 and has flying.",{p:'2/2'});L('Furia','Creature — Orc','When this creature enters, untap all attacking creatures. After this phase, there is an additional combat phase.',{p:'1/1'});
    L('Vidao','Enchantment','If you would gain life, you gain twice that much life instead.');L('Cura','Sorcery','You gain 4 life.');L('Tribal','Sorcery','All nonartifact creatures get -2/-2 until end of turn.');L('Maldita','Enchantment — Aura','Enchant creature\\\\nEnchanted creature gets -1/-1.');L('Hex','Sorcery','For each opponent, destroy up to one target creature that player controls.')}""")
    g.evaluate("""()=>{const L=(n,t,x,o={})=>__q.DB[n.toLowerCase()]={n,t,x,m:o.m||'',v:o.v??2,p:o.p||'',kw:o.kw||[],pr:o.pr||'',ly:''};
    L('Klaw, Master of Sound','Legendary Creature — Elemental Rogue Villain',`Deathtouch\\\\nWhenever you play a card from exile, Klaw gains indestructible until end of turn.\\\\nWhenever Klaw deals combat damage to a player, look at the top card of that player's library, then exile it face down. You may play it for as long as it remains exiled. Mana of any type can be spent to cast a spell this way.`,{p:'3/3',kw:['Deathtouch']});
    L('Alvo Caro','Creature — Elf','',{m:'{G}{G}',p:'4/4'});L('Android','Artifact Creature — Construct','Whenever you discard a card, you may exile that card from your graveyard. If you do, you may play that card this turn.',{p:'2/1'});
    L('Descarta','Sorcery','Discard a card.');L('Impulso','Sorcery','Exile the top two cards of your library. Until the end of your next turn, you may play those cards.');
    L('Coveiro','Sorcery',"Put target creature card from an opponent's graveyard onto the battlefield under your control. It gains haste. At the beginning of the next end step, exile it.");L('Agente','Sorcery','Gain control of target creature.');
    L('Klingons','Sorcery','Create two 2/1 red Klingon Warrior creature tokens with haste.')}""")
    g.evaluate("""()=>{const L=(n,t,x,o={})=>__q.DB[n.toLowerCase()]={n,t,x,m:'',v:2,p:o.p||'',kw:[],pr:'',ly:''};L('Misto','Artifact','When Misto enters, draw two cards. Assimilate target nonartifact creature an opponent controls.');
    document.getElementById('dlg').close()}""")
    BF=lambda:st()['bf'][0];DL=lambda:g.evaluate("document.getElementById('dlg').open")
    def t(a): g.click(f'#dlg [data-do=t][data-a="{a}"]');W(130)
    def tab(a):
        if not g.locator('#dlg .tt').count(): ev("__q.DO.tools()")
        t('cat:'+a)
    def setn(n):
        c=int(g.inner_text('.tq'))
        while c!=n:
            d=5 if n-c>=5 else 1 if n>c else -5 if c-n>=5 else -1
            t(f'n:{d}');c+=d
    def pmk(*n):
        for x in n: g.locator(f'.pk[aria-label="{x}"]:not(.on)').first.click()
        g.click('#pmok');W(150)
    J=lambda s:ev("()=>{const S=__q.S,P=S.pl,c=n=>Object.values(S.cards).find(c=>__q.D(c).n===n&&P.some(p=>p.bf.includes(c.id)));return "+s+"}")
    def a():
        ev("base(['Misto']);mk('Raider','bf',1);__q.draw_()");hand('Misto');empty0=0;g.wait_for_function('()=>{const S=__q.S;return S.stack.length&&S.cards[S.stack.at(-1)].tr}');g.wait_for_selector('#ctl [data-do=quick]');g.click('#ctl [data-do=quick]');W(150);g.screenshot(path='q1.png');t('e:0');W(200);ok('parte automática',st()['h']==2,st()['h']);ok('segue na ferramenta',g.locator('.tp.ok').count()==1)
        tab('ca');t('c:take');pmk('Raider');ok('tomou controle','Raider' in BF());g.screenshot(path='q2.png');t('done');W(300);ok('saiu da pilha',st()['s']==0 and not DL())
    T('ef',a)
    def a():
        ev("base();mk('Raider','bf');mk('Dead Guy','bf',1);mk('Golem','bf',2);mk('Island','gy',3);__q.draw_();__q.DO.tools()");tab('pl');g.screenshot(path='q3.png')
        for j in range(4):
            on=g.locator(f'#dlg [data-a="w:{j}"].on').count()
            if j==0 and not on: t('w:0')
        setn(3);t('p:draw');ok('comprar 3',st()['h']==3);t('w:o');t('p:lose');ok('oponentes -3',st()['l']==[40,37,37,37],st()['l']);t('p:psn');ok('veneno',J('P.map(p=>p.poison||0)')==[0,3,3,3]);t('p:mill');ok('triturar',J('P.map(p=>p.gy.length)')==[0,3,3,4]);t('p:skip');t('p:ini');ok('iniciativa',J("P.filter(p=>p.bd?.includes('Iniciativa')).length")==1);setn(1);t('p:s_creature');W(300);ok('sacrificar',J('P[1].bf.length+P[2].bf.length')==0)
    T('pl',a)
    def a():
        ev("base();mk('Raider','bf');mk('Dead Guy','bf');mk('Golem','bf',2);mk('Elvish Visionary','bf',1);__q.draw_()");tab('ca');setn(2);t('c:p1');pmk('Raider','Dead Guy');ok('+2 em duas',J("[__q.pow(c('Raider')),__q.pow(c('Dead Guy'))]")==[5,3]);t('c:kw');pmk('Raider');g.screenshot(path='q4.png');g.click('[data-do=pick]:has-text("Voar")');g.click('[data-do=pick]:has-text("Fica na carta")');W(200);ok('voar',J("__q.has(c('Raider'),'Flying')"))
        t('c:setpt');pmk('Golem');g.fill('#atx','7/7');g.click('#atb');g.click('[data-do=pick]:has-text("Até o fim")');W(200);ok('vira 7/7',J("__q.pow(c('Golem'))")==7);t('c:mute');pmk('Elvish Visionary');ok('sem habilidades',J("__q.D(c('Elvish Visionary')).x")=='');t('c:ty');pmk('Golem');g.fill('#atx','zombie');g.click('#atb');W(200);ok('tipo',('Zombie' in J("__q.D(c('Golem')).t")))
        t('c:fight');pmk('Raider','Golem');W(200);ok('luta',J("[!!c('Raider'),!!c('Golem')]")==[False,True],J("[!!c('Raider'),!!c('Golem'),c('Golem')?.dmg]"))
        t('c:phase');pmk('Golem');ok('fora de fase',J("P[2].ph.length")==1);t('c:copy');pmk('Dead Guy');ok('copias',BF().count('Dead Guy')==3,BF());t('c:give');pmk('Dead Guy');g.click('[data-do=pick]:has-text("Bot 3")');W(200);ok('deu controle',len(st()['bf'][2])==1)
        g.click('[data-do=undo2]');W(150);ok('desfazer',len(st()['bf'][2])==0)
    T('ca',a)
    def a():
        ev("base();mk('Golem','lib');mk('Raider','gy',1);mk('Dead Guy','lib');__q.draw_()");tab('mv');
        if g.locator('#dlg [data-a="w:0"].on').count()==0:t('w:0')
        for j in (1,2,3):
            if g.locator(f'#dlg [data-a="w:{j}"].on').count():t(f'w:{j}')
        t('z:lib');g.fill('#pmq','golem');W(100);g.screenshot(path='q5.png');pmk('Golem');g.click('[data-do=pick]:has-text("Meu campo, virada")');W(300);ok('busca p/ campo virada','Golem*' in BF(),BF());t('w:1');t('z:gy');pmk('Raider');g.click('[data-do=pick]:has-text("Exílio, e eu posso jogar")');W(300);ok('roubar do cemiterio p/ jogar',g.locator('#hand .px').count()==1)
    T('mv',a)
    def a():
        tab('tk');setn(2);g.fill('#tks','dragon');t('q:');W(300);ok('busca de ficha',g.locator('#tkr .pk').count()==1);t('u:2');W(200);g.screenshot(path='q6.png');ok('pistas',J("P[0].bf.filter(i=>__q.D(S.cards[i]).n==='Clue').length")==2);g.fill('#xn','Robozao');g.fill('#xp','6/6');g.fill('#xk','Flying, Haste');t('m:');W(200);ok('do zero',J("__q.has(c('Robozao'),'Haste')&&__q.pow(c('Robozao'))")==6)
        tab('st');t('g:R');ok('mana',J('P[0].mp.R')==2);t('x:d20');ok('dado','d20' in st()['log'][-1],st()['log'][-1]);t('x:day');ok('dia',J('S.dn')=='Dia');g.screenshot(path='q7.png')
    T('tk',a)
    print('ERR',errs[:4]);b.close()
'''
head=head.replace("g.route(re.compile('^https://'),sf)","g.route(re.compile('^https://'),lambda r:(r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},json={'data':[{'name':'x','image_uris':{'normal':'https://cards.scryfall.io/normal/front/a/b/ab.jpg'}}]}) if '/cards/search' in r.request.url else sf(r)))")
exec(compile(head+'\n'+body,'t5','exec'))
