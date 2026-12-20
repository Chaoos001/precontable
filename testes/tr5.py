t=open('tr.py').read().split('\n')
i=[k for k,l in enumerate(t) if 'base([\'Frostboil' in l][0]
head='\n'.join(t[:i]).replace("'quarteto.manual','true'","'x','1'").replace("'quarteto.semalvo','true'","'x2','1'")
body='''
    g.evaluate("""()=>{const L=(n,t,x,o={})=>__q.DB[n.toLowerCase()]={n,t,x,m:o.m||'',v:o.v??2,p:o.p||'',kw:o.kw||[],pr:'',ly:o.ly||''};
    L('Anthem','Enchantment','Creatures you control get +1/+1 and have indestructible.');L('Rally','Sorcery','Creatures you control get +2/+2 until end of turn.');
    L('Walker','Legendary Planeswalker — X','+1: Draw a card.\\\\n−2: Destroy target creature.\\\\n−7: You gain 7 life.',{ly:'4'});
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
        except Exception as e: print('FALHA',n,str(e)[:260].replace('\\n',' '));g.screenshot(path='f.png');ev("document.getElementById('dlg').close()")
    def a():
        ev("base(['Divination'])");hand('Divin');empty();ok('compra sozinha',st()['h']==2)
    T('div',a)
    def a():
        ev("base(['Anthem']);mk('Raider','bf');mk('Elvish Visionary','bf');__q.draw_()");hand('Anthem');empty();x=C('Raider');ok('+1/+1 em todos',x['p']==4 and C('Elvish Visionary')['p']==2,x);ok('etiqueta indestrutivel',g.locator('#mine .kws').count()==2);g.screenshot(path='t5a.png')
    T('anthem',a)
    def a():
        ev("base(['Rally']);mk('Raider','bf');__q.draw_()");hand('Rally');empty();ok('rally',C('Raider')['p']==5)
    T('rally',a)
    def a():
        ev("base(['Walker']);mk('Dead Guy','bf',1);__q.draw_()");hand('Walker');empty();ok('pw entra 4',C('Walker')['ct']==4);g.locator('#mine .card[aria-label^="Walker"]').click();g.screenshot(path='t5b.png');g.click('#menu [data-m=act0]');empty();ok('pw sobe p/ 5 e compra',C('Walker')['ct']==5 and st()['h']==1,C('Walker'))
        ev("__q.S.turn++");g.locator('#mine .card[aria-label^="Walker"]').click();g.click('#menu [data-m=act1]');pk('Dead Guy');empty();ok('pw -2 com alvo',C('Walker')['ct']==3 and C('Dead Guy') is None)
    T('pw',a)
    def a():
        ev("base(['Emerge']);mk('Raider','bf');__q.draw_()");hand('Emerge');g.wait_for_selector('.mb');g.click('.mb[aria-label^="Verm"]');pk('Raider');empty();ok('protecao do vermelho',C('Raider')['e']['kw']==['Protection from red'],g.inner_text('#mine .kws'))
        ev("mk('Redbolt','hand');__q.DB.redbolt.m='{R}';mk('Dead Guy','bf',1);__q.S.pl[0].mp={R:3};__q.draw_()");hand('Redbolt');g.wait_for_selector('.pk');ok('vermelho nao acha alvo protegido',g.locator('.pk').count()==1);pk('Dead Guy');empty()
    T('prot',a)
    def a():
        ev("base(['Digger'])");hand('Digger');g.wait_for_selector('.pk');n=g.locator('.pk').count();g.screenshot(path='t5c.png');g.locator('.pk').first.click();empty();ok('olhar o topo',n==4 and st()['h']==1,(n,st()['h']))
    T('dig',a)
    def a():
        ev("base(['Pester','Wrathy'])");hand('Pester');empty();ok('pest',C('Pest') is not None);hand('Wrathy');W(300);empty();W(600);empty();ok('pest morre: vida',st()['l'][0]==41,st()['l'])
    T('pest',a)
    def a():
        ev("base(['Snatch']);mk('Raider','bf',1);__q.draw_()");hand('Snatch');pk('Raider');empty();ok('roubou',st()['bf'][0]==['Raider'],C('Raider'));ev("__q.paused=1;__q.DO.pause()");ev("__q.DO.end?__q.DO.end():0");W(1500);ok('devolveu',st()['bf'][1][:1]==['Raider'] or 'Raider' in ' '.join(st()['bf'][1]),st()['bf'])
        ev("__q.DO.pause()")
    T('steal',a)
    def a():
        ev("base(['Hexx']);__q.S.pl[0].mp={W:3};__q.draw_()");hand('Hexx');pk('3');empty();ok('X fichas',len(st()['bf'][0])==3,st()['bf'][0])
    T('x',a)
    def a():
        ev("base(['Pathy']);mk('Raider','bf',1);mk('Island','lib',1);__q.draw_()");hand('Pathy');pk('Raider');empty();ok('path dá terreno',any(x.endswith('*') for x in st()['bf'][1]) and C('Raider') is None,st()['bf'][1])
    T('path',a)
    def a():
        ev("base(['Shielder','Wrathy']);mk('Raider','bf');mk('Dead Guy','bf',1);__q.draw_()");hand('Shielder');pk('Raider');empty();ok('escudo',C('Raider')['k']==['Shield']);hand('Wrathy');W(300);empty();W(500);ok('escudo salvou',C('Raider') is not None and C('Raider')['k']==[] and C('Dead Guy') is None)
    T('shield',a)
    def a():
        ev("base(['Edicty']);mk('Raider','bf',1);mk('Raider','bf',2);__q.draw_()");hand('Edicty');empty();ok('edito',st()['bf'][1]==[] and st()['bf'][2]==[])
    T('edict',a)
    def a():
        ev("base(['Monny']);__q.draw_()");hand('Monny');empty();x=st()['l'][0];ev("base(['Monny']);mk('Raider','bf');__q.draw_()");hand('Monny');empty();W(200);empty();ok('se controla outra',x==40 and st()['l'][0]==43,(x,st()['l'][0]))
    T('iff',a)
    def a():
        ev("base();mk('Raider','bf');__q.draw_()");g.locator('#mine .card').last.click(button='right');g.click('#menu [data-m=kwm]');g.uncheck('#kwe');g.click('[data-do=kwset]:has-text("Voar")');W(100);ok('etiqueta manual',C('Raider')['k']==['Flying'])
        ev("base(['Weird'])");hand('Weird');g.click('#ctl [data-do=quick]',timeout=9000);g.screenshot(path='t5d.png');g.click('#dlg [data-a="cat:tk"]');g.evaluate("document.querySelector('#dlg [data-a=\\"u:0\\"]').closest('details').open=true");g.click('#dlg [data-a="u:0"]');W(200);ok('painel rapido','Treasure' in ' '.join(st()['bf'][0]));g.evaluate("document.getElementById('dlg').close()")
    T('kwm',a)
    def a():
        ev("()=>{document.getElementById('dlg').close();const L=(n,t,x)=>__q.DB[n.toLowerCase()]={n,t,x,m:'',v:0,p:'',kw:[],pr:''};L('Terramorphic Expanse','Land','{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.');base();mk('Terramorphic Expanse','bf');mk('Island','bf');mk('Island','lib');__q.draw_()}")
        ok('brilha so a fetch',g.locator('#mine .rdy').count()==1);g.screenshot(path='t5e.png');g.locator('#mine .card[aria-label^="Terra"]').click();pk('Island');empty();ok('fetch com 1 toque',sorted(st()['bf'][0])==['Island','Island*'],st()['bf'][0])
    T('fetch',a)
    print('ERR',errs[:4]);b.close()
'''
exec(compile(head+'\n'+body,'t5','exec'))
