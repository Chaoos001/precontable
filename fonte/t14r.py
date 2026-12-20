t=open('/home/claude/tr.py').read().split('\n')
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
    J=lambda s:ev("()=>{const S=__q.S,P=S.pl,D=__q.D,c=n=>Object.values(S.cards).find(c=>D(c).n===n&&P.some(p=>p.bf.includes(c.id))),n=(k,x)=>P[k].bf.filter(i=>D(S.cards[i]).n===x).length;return "+s+"}")
    def S(nm,txt,setup,picks,chk,want,typ='Sorcery',wait=0):
        try:
            g.evaluate("([x,t])=>{__q.DB['efeito']={n:'Efeito',t,x,m:'',v:3,p:/Creature/.test(t)?'2/2':'',kw:[],pr:'',ly:''}}",[txt,typ])
            ev("base(['Efeito']);"+setup+";__q.draw_()");hand('Efeito')
            for x in picks:
                if x=='@gk':
                    g.wait_for_selector('#dlg .gd',timeout=4000);g.click('#dlg [data-a="gk:"]');W(90);continue
                g.wait_for_selector(f'.pk[aria-label*="{x}"], #dlg [data-do=pick]:has-text("{x}")',timeout=4000);pk(x);W(90)
            empty();W(250+wait);empty();r=J(chk);ok(nm,r==want,(r,st()['log'][-5:]))
        except Exception as e:
            print('FALHA',nm,str(e)[:160].replace('\\n',' '),st()['log'][-4:]);g.screenshot(path='f_%s.png'%nm.replace(' ','_'));ev("document.getElementById('dlg').close()")
    S('compra e perde X','You draw X cards and you lose X life, where X is the number of creatures you control.',"mk('Raider','bf');mk('Golem','bf')",[],"[P[0].hand.length,P[0].life]",[2,38])
    S('cada oponente descarta e perde','Each opponent discards a card and loses 2 life.',"mk('Raider','hand',1);mk('Raider','hand',2);mk('Raider','hand',3)",[],"[1,2,3].map(k=>[P[k].hand.length,P[k].life])",[[0,38]]*3)
    S('revela ate achar','Reveal cards from the top of your library until you reveal a land card. Put that card onto the battlefield tapped and the rest on the bottom of your library in a random order.',"mk('Island','lib');mk('Raider','lib');mk('Golem','lib')",[],"[n(0,'Island'),c('Island').tap,P[0].lib.map(i=>D(S.cards[i]).n).slice(0,2).sort()]",[1,True,['Golem','Raider']])
    S('se fizer','You may sacrifice a creature. If you do, draw two cards and you gain 3 life.',"mk('Raider','bf');mk('Golem','bf')",['Usar','Golem'],"[P[0].hand.length,P[0].life,n(0,'Golem')]",[2,43,0])
    S('nao fez','You may sacrifice a creature. If you do, draw two cards and you gain 3 life.',"mk('Raider','bf')",['Não usar'],"[P[0].hand.length,P[0].life,n(0,'Raider')]",[0,40,1])
    S('destroi e conta','Destroy all creatures. You gain 1 life for each creature destroyed this way.',"mk('Raider','bf');mk('Golem','bf',1);mk('Elvish Visionary','bf',2)",[],"P[0].life",43)
    S('copia sem lenda',"Create a token that's a copy of target creature you control, except it isn't legendary and it has haste. Sacrifice it at the beginning of the next end step.","mk('Klaw, Master of Sound','bf')",['Klaw'],"P[0].bf.map(i=>[D(S.cards[i]).t.includes('Legendary'),__q.has(S.cards[i],'Haste')])",[[True,False],[False,True]])
    S('vira copia','~ becomes a copy',"",[],"1",1) if 0 else None
    S('marcador em cada','Put a +1/+1 counter on each creature you control, then you gain life equal to the greatest power among creatures you control.',"mk('Raider','bf');mk('Golem','bf')",[],"[__q.pow(c('Raider')),__q.pow(c('Golem')),P[0].life]",[4,4,44])
    S('escolha do cemiterio',"Return up to two creature cards from your graveyard to the battlefield. Each opponent loses 1 life.","mk('Raider','gy');mk('Golem','gy');mk('Island','gy')",['Raider','Golem'],"[n(0,'Raider'),n(0,'Golem'),P[2].life]",[1,1,39])
    S('procura e compra','Search your library for a creature card, reveal it, put it into your hand, then shuffle. Draw a card.',"mk('Raider','lib')",['Raider'],"P[0].hand.length",2)
    S('senao','If you control an artifact, draw three cards. Otherwise, you gain 5 life.',"mk('Raider','bf')",[],"[P[0].hand.length,P[0].life]",[0,45])
    S('alvo e luta','Put two +1/+1 counters on target creature you control. Then it fights target creature an opponent controls.',"mk('Raider','bf');mk('Golem','bf',1)",['Raider','Golem'],"[n(0,'Raider'),n(1,'Golem')]",[1,0])
    S('oponente escolhido','Target opponent sacrifices a creature, discards a card, and loses 3 life. You draw a card and gain 3 life.',"mk('Raider','bf',2);mk('Golem','hand',2)",['Bot 3'],"[P[2].bf.length,P[2].hand.length,P[2].life,P[0].hand.length,P[0].life]",[0,0,37,1,43])
    S('parcial','You gain 2 life. Florp the zonk. Draw a card.',"",['@gk'],"[P[0].hand.length,P[0].life]",[1,42])
    S('manas','Add {W}{W}, {W}{U}, or {U}{U}.',"",['WU'],"[P[0].mp.W,P[0].mp.U]",[1,1])
    S('tipo escolhido','Choose a creature type. Destroy all creatures that aren\\'t of the chosen type.',"mk('Golem','bf');mk('Raider','bf',1)",['Golem'],"[n(0,'Golem'),n(1,'Raider')]",[1,0])
    S('limite de valor','Exile up to one target nonland permanent you don\\'t control with mana value 4 or less. You gain life equal to its mana value.',"mk('Raider','bf',1)",['Raider'],"[n(1,'Raider'),P[0].life>40]",[0,True])
    S('do topo','Look at the top five cards of your library. You may reveal a creature card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.',"mk('Golem','lib');mk('Island','lib')",['Golem'],"P[0].hand.length",1)
    S('gatilho criatura','When this creature enters, put a +1/+1 counter on each other creature you control and create a 1/1 white Soldier creature token.',"mk('Raider','bf')",[],"[__q.pow(c('Raider')),__q.pow(c('Efeito')),n(0,'Soldier'),__q.pow(c('Soldier'))]",[4,2,1,1],'Creature — Human')
    S('saga em ordem','(As this Saga enters and after your draw step, add a lore counter.)\\nI — Create a 2/2 green Bear creature token. Put a +1/+1 counter on it.\\nII — Draw a card.\\nIII — Draw a card.',"",[],"[n(0,'Bear'),__q.pow(c('Bear')),c('Efeito').ct]",[1,3,1],'Enchantment — Saga')
    S('exila ate sair','When this enchantment enters, for each opponent, exile up to one target nonland permanent that player controls until Efeito leaves the battlefield.',"mk('Raider','bf',1);mk('Golem','bf',2)",['Raider','Golem'],"[P[1].bf.length,P[2].bf.length,P[1].ex.length>0]",[0,0,True],'Enchantment')
    S('storm','Efeito deals 1 damage to any target.\\nStorm',"",['Bot 2'],"P[1].life",39)
    S('animado','When this land enters, until end of turn, Efeito becomes a 3/3 red Elemental creature with haste. It\\'s still a land.',"",[],"[D(c('Efeito')).t.includes('Creature'),D(c('Efeito')).t.includes('Land'),__q.pow(c('Efeito'))]",[True,True,3],'Land')
    S('escolha dificil','Target opponent faces a villainous choice — They lose 4 life, or you draw two cards.',"",['Bot 2'],"P[1].life===36?1:P[0].hand.length===2?1:[P[1].life,P[0].hand.length]",1)
    print('ERR',errs[:4]);b.close()
'''
head=head.replace("g.route(re.compile('^https://'),sf)","g.route(re.compile('^https://'),lambda r:(r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},json={'data':[{'name':'x','image_uris':{'normal':'https://cards.scryfall.io/normal/front/a/b/ab.jpg'}}]}) if '/cards/search' in r.request.url else sf(r)))")
exec(compile(head+'\n'+body,'t5','exec'))
