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
    AR=lambda:ev("()=>document.querySelectorAll('#arw .fl').length")
    def a():
        ev("base(['Zap']);mk('Raider','bf',1);mk('Raider','bf');__q.draw_()");hand('Zap');pk('Bot 3');W(250);n=AR();g.screenshot(path='a1.png');a0=st()['l'][2];empty();ok('seta na vida antes do efeito',n==1 and a0==40 and st()['l'][2]==37,(n,a0,st()['l']));W(150);ok('seta some',AR()==0)
    T('zap',a)
    def a():
        ev("base(['Slayer']);mk('Raider','bf',2);mk('Dead Guy','bf',1);__q.draw_()");hand('Slayer');pk('Raider');W(250);ok('seta na criatura',AR()==1 and C('Raider') is not None);g.screenshot(path='a2.png');empty();ok('destruiu',C('Raider') is None)
    T('slay',a)
    def a():
        ev("base();mk('Raider','bf');__q.draw_();const S=__q.S;const id=mk('Slayer','hand',1);S.pl[1].hand.pop();S.cards[id].by=1;S.stack=[id];S.pass=[];__q.speed=1500;__q.act(()=>{})");W(400);ok('bot mira com seta',AR()==1,ev("JSON.stringify(Object.values(__q.S.cards).filter(c=>c.ch).map(c=>c.ch))"));g.screenshot(path='a3.png');ev("__q.speed=30");empty();ok('bot destruiu',C('Raider') is None)
    T('bot',a)
    def a():
        ev("base(['Cavern']);mk('Elvish Visionary','bf');mk('Raider','bf');__q.draw_()");hand('Cavern');g.click('[data-do=pick]:has-text("Outro tipo")');g.fill('#atx','elf');g.click('#atb');W(200);ok('tipo escolhido',C('Elvish Visionary')['p']==2 and C('Raider')['p']==3,(C('Elvish Visionary'),C('Raider')))
    T('tipo',a)
    def a():
        ev("base(['Golem']);mk('Profeta','bf');__q.S.pl[0].mp={W:2};__q.draw_()");hand('Golem');empty();ok('custo menor',C('Golem') is not None)
        ev("mk('Contador','bf');mk('Angelo','bf');__q.draw_()");ok('*/* conta artefatos',C('Contador')['p']==2,C('Contador'));ok('enquanto controla',C('Angelo')['p']==4 and ev("__q.has(__q.S.cards['%s'],'Flying')"%C('Angelo')['id']),C('Angelo'))
    T('estat',a)
    def a():
        ev("base(['Rajada']);mk('Cura','lib');__q.draw_()");hand('Rajada');W(2500);print(ev("JSON.stringify([__q.S.log.slice(-5),__q.S.todo,__q.S.stack.map(x=>[__q.S.cards[x].x,__q.S.cards[x].ch]),document.getElementById('dlg').innerText])"));g.wait_for_selector('[data-do=pick]:has-text("Conjurar sem pagar")');g.click('[data-do=pick]:has-text("Conjurar sem pagar")');empty();ok('cascata',st()['l'][0]==44 and st()['h']==1,st())
    T('casc',a)
    def a():
        ev("base(['Slayer']);mk('Voltar','bf');__q.draw_()");hand('Slayer');pk('Voltar');empty();W(300);empty();ok('imortal volta com +1',C('Voltar')['p']==3,C('Voltar'))
    T('und',a)
    def a():
        ev("base();const r=mk('Raider','bf'),e=mk('Espada','bf');mk('Elvish Visionary','bf');__q.S.cards[e].at=__q.S.pl[0].bf[2];__q.S.pl[1].bf=[];mk('Propaganda','bf',1);__q.S.ph=1;__q.S.pl[0].mp={W:2};__q.draw_()");g.click('[data-do=tgt]:has-text("Bot 2")');g.locator('#mine .card[aria-label^="Elvish"]').click();W(200);n=AR();g.screenshot(path='a4.png');g.click('[data-do=attack]');g.click('[data-do=pick]:has-text("Pagar 2")');W(1500);empty();W(300);ok('propaganda, seta de ataque e habilidade dada',n==1 and st()['l'][1]==38 and st()['h']==1,(n,st()['l'],st()['h'],st()['log']))
    T('prop',a)
    def a():
        ev("base(['Cura']);mk('Vidao','bf');__q.draw_()");hand('Cura');empty();ok('vida em dobro',st()['l'][0]==48)
        ev("base(['Tribal']);mk('Dead Guy','bf',1);mk('Golem','bf',1);__q.draw_()");hand('Tribal');empty();ok('nao artefato -2/-2',C('Dead Guy') is None and C('Golem')['p']==3)
    T('vida',a)
    def a():
        ev("base(['Maldita']);mk('Raider','bf',1);__q.draw_()");hand('Maldita');pk('Raider');W(200);n=AR();empty();ok('aura com seta',n==1 and C('Raider')['p']==2,(n,C('Raider')))
        ev("base(['Hex']);for(const k of [1,2,3])mk('Raider','bf',k);__q.draw_()");hand('Hex');
        for k in range(3): pk('Raider');W(60)
        W(200);n=AR();g.screenshot(path='a5.png');empty();ok('tres setas',n==3 and C('Raider') is None,n)
    T('multi',a)
    print('ERR',errs[:4]);b.close()
'''
exec(compile(head+'\n'+body,'t5','exec'))
