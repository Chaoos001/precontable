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
    print('ERR',errs[:4]);b.close()
'''
head=head.replace("g.route(re.compile('^https://'),sf)","g.route(re.compile('^https://'),lambda r:(r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},json={'data':[{'name':'x','image_uris':{'normal':'https://cards.scryfall.io/normal/front/a/b/ab.jpg'}}]}) if '/cards/search' in r.request.url else sf(r)))")
exec(compile(head+'\n'+body,'t5','exec'))
