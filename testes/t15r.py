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
    J=lambda s:ev("()=>{const S=__q.S,P=S.pl,D=__q.D,c=n=>Object.values(S.cards).find(c=>D(c).n===n&&P.some(p=>p.bf.includes(c.id)));return "+s+"}")
    def a():
        ev("base(['Elvish Visionary']);mk('Raider','bf');mk('Golem','bf',1);__q.S.man=1;__q.draw_()");hand('Elvish Visionary');g.wait_for_function('__q.S.stack.length===0',timeout=6000);W(150);ok('manual nao dispara',J("[P[0].hand.length,!!c('Elvish Visionary')]")==[0,True],J("[P[0].hand.length,!!c('Elvish Visionary')]"))
    T('man',a)
    def a():
        ev("base();mk('Raider','bf');mk('Golem','bf',1);mk('Island','gy');mk('Island','lib');__q.draw_()");g.mouse.move(5,300);g.locator('#mine .field .card').first.hover();g.keyboard.press('+');W(120);ok('tecla +',J("c('Raider').pp")==1)
        g.locator('#mine .field .pp').first.click();W(120);ok('clique no marcador soma',J("c('Raider').pp")==2);g.locator('#mine .field .pp').first.click(button='right');W(120);ok('botao direito tira',J("c('Raider').pp")==1)
        g.locator('#mine .field .card').first.hover();g.keyboard.press('w');g.locator('.opp .card[aria-label^=Golem]').click();W(250);ok('seta a mao',len(J("S.ar"))==1);g.screenshot(path='q8.png')
        g.keyboard.press('Shift+G');W(200);ok('ver cemiterio',g.locator('#dlg').inner_text().startswith('Cemit'));g.click('#dlg [data-do=close]');W(100)
        g.click('#me [data-do=pmn][data-a="0:lib"]');g.click('#cx button:has-text("Comprar uma")');W(150);ok('menu do grimorio',J("P[0].hand.length")==1)
        g.click('.opp [data-do=lq][data-a="1:-1"]');W(150);ok('vida rapida',J("P[1].life")==39);g.keyboard.press('3');W(150);g.screenshot(path='q9.png');ok('foco',g.locator('#game').get_attribute('data-foc')=='1');g.keyboard.press('3')
        g.evaluate("localStorage.setItem('quarteto.keys',JSON.stringify({d:'y'}))");g.mouse.move(5,300);g.keyboard.press('y');W(150);ok('tecla trocada',J("P[0].hand.length")==2 or J("P[0].lib.length")==0,J("[P[0].hand.length,P[0].lib.length]"));g.evaluate("localStorage.removeItem('quarteto.keys')")
    T('mesa',a)
    print('ERR',errs[:4]);b.close()
'''
head=head.replace("g.route(re.compile('^https://'),sf)","g.route(re.compile('^https://'),lambda r:(r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},json={'data':[{'name':'x','image_uris':{'normal':'https://cards.scryfall.io/normal/front/a/b/ab.jpg'}}]}) if '/cards/search' in r.request.url else sf(r)))")
exec(compile(head+'\n'+body,'t5','exec'))
