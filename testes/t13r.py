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
    print('ERR',errs[:4]);b.close()
'''
head=head.replace("g.route(re.compile('^https://'),sf)","g.route(re.compile('^https://'),lambda r:(r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},json={'data':[{'name':'x','image_uris':{'normal':'https://cards.scryfall.io/normal/front/a/b/ab.jpg'}}]}) if '/cards/search' in r.request.url else sf(r)))")
exec(compile(head+'\n'+body,'t5','exec'))
