from playwright.sync_api import sync_playwright
import re
src=open('nt10.py').read();i=src.index("with sync_playwright()");exec(src[:i])
CARDS=r"""
const L=(n,t,x,o={})=>({n,t,x,m:o.m||'',v:o.v||0,p:o.p||'',kw:o.kw||[],pr:o.pr||''});
const T=[L('Frostboil Snarl','Land',"As this land enters, you may reveal an Island or Mountain card from your hand. If you don't, this land enters tapped.\n{T}: Add {U} or {R}.",{pr:'UR'}),
L('Radiant Summit','Land — Mountain Plains',"({T}: Add {R} or {W}.)\nThis land enters tapped unless you control two or more basic lands.",{pr:'RW'}),
L('Sulfur Falls','Land',"This land enters tapped unless you control an Island or a Mountain.\n{T}: Add {U} or {R}.",{pr:'UR'}),
L('Risa','Land',"This land enters tapped.\nWhen this land enters, you gain 1 life.\n{T}: Add {G} or {W}.",{pr:'GW'}),
L('Jean-Luc Picard, Luminary','Legendary Creature — Human Officer',"Whenever another historic permanent you control with mana value 3 or greater enters, draw a card.\nSeek out — Whenever you draw your second card each turn, put a +1/+1 counter on up to one other target creature and two charge counters on up to one target Spacecraft.",{p:'2/4',v:4,m:'{1}{U}{R}{W}'}),
L('Elvish Visionary','Creature — Elf Shaman',"When Elvish Visionary enters, draw a card.",{p:'1/1',v:2}),
L('Ravenous Chupacabra','Creature — Beast Horror',"When this creature enters, destroy target creature an opponent controls.",{p:'2/2',v:4}),
L('Big Rock','Artifact',"",{v:3}),L('Dead Guy','Creature — Zombie',"When this creature dies, each opponent loses 2 life and you gain 2 life.",{p:'1/1',v:1}),
L('Phyrexian Arena','Enchantment',"At the beginning of your upkeep, you draw a card and you lose 1 life.",{v:3}),
L('Elesh Saga','Enchantment — Saga',"(As this Saga enters and after your draw step, add a lore counter. Sacrifice after II.)\nI — Draw a card.\nII — Create two 1/1 white Soldier creature tokens.",{v:3}),
L('Divination','Sorcery',"Draw two cards.",{v:3}),L('Shock','Instant',"Shock deals 2 damage to any target.",{v:1,m:'{R}'}),L('Cancelo','Instant',"Counter target spell.",{v:3,m:'{0}'}),
L('Raider','Creature — Human',"Whenever this creature attacks, draw a card.\nWhenever this creature deals combat damage to a player, create a Treasure token.",{p:'3/3',v:3}),
L('Weird','Artifact',"When this artifact enters, choose a color and shuffle everything.",{v:1}),L('Island','Basic Land — Island',"({T}: Add {U}.)",{pr:'U'})];
for(const d of T)__q.DB[d.n.toLowerCase()]=d;
window.mk=(n,z,i=0,o={})=>{const S=__q.S,id='c'+(++S.n);S.cards[id]={id,k:n.toLowerCase(),o:i,...o};S.pl[i][z].push(id);return id};
window.base=(hand=[])=>{const S=__q.S;S.stack=[];S.pend=null;S.att={};S.act=0;S.ph=0;S.pass=[];S.ending=false;S.pdraw=false;delete S.todo;delete S.mon;for(const p of S.pl){p.bf=[];p.hand=[];p.gy=[];p.life=40;p.landed=false;p.dw=1;p.mp={};p.cl=[];p.out=false}hand.forEach(h=>mk(h,'hand'));__q.draw_()};
"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1280,'height':800});g.set_default_timeout(6000);errs=[]
    g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300]));g.route(re.compile('^https://'),sf);g.add_init_script("addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='#menu.dk .msub{display:grid!important;position:static!important;width:auto!important}body #menu.dk{overflow:auto!important;max-height:96vh!important}';document.head.append(s)});new MutationObserver(()=>document.querySelectorAll('details').forEach(d=>{d.removeAttribute('name');d.open=true})).observe(document,{childList:true,subtree:true});localStorage.setItem('quarteto.manual','true');localStorage.setItem('quarteto.semalvo','true')");g.goto('file:///home/claude/precontable.html')
    g.click('#top [data-a=mesa]');g.click('#start');g.wait_for_selector('#ctl [data-do=keep]',timeout=30000);g.evaluate('__q.speed=30;__q.S.first=0');g.click('[data-do=keep]');g.evaluate('()=>{'+CARDS+'}')
    ev=g.evaluate;ok=lambda n,c,x='':print('OK ' if c else 'FALHA',n,x)
    def hand(n):
        g.locator(f'#hand .card[aria-label^="{n}"]').first.click(position={"x":16,"y":34})
    def res():
        g.wait_for_selector('#ctl [data-do=resolve]');g.click('#ctl [data-do=resolve]');g.wait_for_timeout(120)
    st=lambda:ev("()=>({h:__q.S.pl[0].hand.length,l:__q.S.pl.map(p=>p.life),s:__q.S.stack.length,bf:__q.S.pl.map(p=>p.bf.map(x=>__q.D(__q.S.cards[x]).n+(__q.S.cards[x].tap?'*':''))),log:__q.S.log.slice(-3)})")
    ev("base(['Frostboil Snarl','Island'])");hand('Frostboil');g.wait_for_selector('.pk');g.screenshot(path='tr1.png');g.click('.pk');g.wait_for_timeout(100);s=st();ok('snarl revela',s['bf'][0]==['Frostboil Snarl'],s['log'][-1])
    ev("base(['Frostboil Snarl','Island'])");hand('Frostboil');g.click('[data-do=pick]:has-text("Não revelar")');g.wait_for_timeout(100);ok('snarl nao revela',st()['bf'][0]==['Frostboil Snarl*'])
    ev("base(['Frostboil Snarl'])");hand('Frostboil');g.wait_for_timeout(100);ok('snarl sem carta',st()['bf'][0]==['Frostboil Snarl*'])
    ev("base(['Radiant Summit'])");hand('Radiant');ok('summit virado',st()['bf'][0]==['Radiant Summit*'])
    ev("base(['Radiant Summit']);mk('Island','bf');mk('Island','bf');__q.draw_()");hand('Radiant');ok('summit desvirado','Radiant Summit' in st()['bf'][0])
    ev("base(['Sulfur Falls']);mk('Island','bf');__q.draw_()");hand('Sulfur');ok('check land','Sulfur Falls' in st()['bf'][0])
    ev("base(['Risa'])");hand('Risa');s=st();ok('risa gatilho',s['s']==1);res();ok('risa vida',st()['l'][0]==41)
    ev("base(['Elvish Visionary','Big Rock','Elvish Visionary']);mk('Jean-Luc Picard, Luminary','bf');__q.S.pl[0].dw=0;__q.draw_()");hand('Elvish');res();ok('visionary na pilha',st()['s']==1);g.screenshot(path='tr2.png');res();ok('visionary compra',st()['h']==3)
    hand('Big Rock');res();s=st();ok('picard historico',s['s']==1,s['log'][-1]);res();s=st();ok('picard segunda carta',s['s']==1,s['log'][-1][:80]);res();[(g.wait_for_timeout(250),[b.click() for b in g.query_selector_all('#dlg[open] [data-do=pick]')[-1:]]) for _ in range(5)];ok('picard dois marcadores',st()['s']==0)
    ev("base(['Ravenous Chupacabra']);mk('Raider','bf',1);mk('Dead Guy','bf',2);__q.draw_()");hand('Raven');res();g.wait_for_selector('#ctl [data-do=resolve]');g.click('#ctl [data-do=resolve]');g.wait_for_selector('.pk');n=g.locator('.pk').count();g.click('.pk >> nth=1');g.wait_for_timeout(300);s=st();ok('chupacabra',n==2 and s['bf'][2]==[],s['log']);g.wait_for_timeout(500);ok('morte dispara (bot)',st()['l'][0]==38 and st()['l'][2]==42,st()['l'])
    ev("base(['Divination'])");hand('Divin');res();ok('divination',st()['h']==2)
    ev("base(['Weird'])");hand('Weird');res();res();g.wait_for_selector('#dlg .gd');ok('manual',True);g.click('#dlg [data-a="gk:"]');g.wait_for_timeout(150);ok('limpa',st()['s']==0)
    ev("base();mk('Phyrexian Arena','bf');mk('Elesh Saga','bf',0,{ct:0});__q.S.act=3;__q.S.ph=2;__q.draw_()")
    g.wait_for_function("__q.S.act===0&&__q.S.stack.length",timeout=9000);h0=st()['h'];res();s=st();ok('arena compra e perde, depois compra do turno',s['h']==h0+2 and s['l'][0]==39,(h0,s['h'],s['l'][0]));ok('saga I',s['s']==1);res();ok('saga I compra',st()['h']==h0+3)
    # bot anula
    k=0
    for _ in range(12):
        ev("base(['Divination']);mk('Cancelo','hand',1);__q.draw_()");hand('Divin');g.wait_for_timeout(450)
        if ev("__q.S.stack.length===0||__q.S.log.slice(-3).some(x=>/anulada/.test(x))"):k+=1
    ok('bot anula às vezes',k>3,k)
    # eu respondo a mágica de bot
    ev("base(['Shock']);const S=__q.S;for(const q of[1])0;mk('Island','bf');__q.DB['shock'].m='{0}';const id=mk('Elvish Visionary','hand',1);S.pl[1].hand.pop();S.cards[id].by=1;S.stack=[id];S.pass=[];__q.draw_()")
    g.wait_for_selector('#ctl [data-do=pass]');g.screenshot(path='tr3.png');ok('pergunta se respondo',True,g.inner_text('#ctl p >> nth=0'));hand('Shock');g.wait_for_selector('#ctl [data-do=resolve]');g.click('#ctl [data-do=resolve]');g.click('[data-do=pick]:has-text("Bot 3")');g.wait_for_timeout(200);ok('shock',st()['l'][2]==38);g.wait_for_timeout(900);s=st();ok('mágica do bot segue','Elvish Visionary' in s['bf'][1],s['s'])
    # ataque e dano de combate
    ev("base();mk('Raider','bf');__q.S.ph=1;__q.draw_()");g.locator('#mine .card').last.click();h=st()['h'];g.click('[data-do=attack]');res();g.wait_for_timeout(200);s=st();ok('ataca: compra',s['h']==h+1);res();s=st();ok('dano: tesouro','Treasure' in s['bf'][0],s['l'])

    g.evaluate("""()=>{const L=(n,t,x,o={})=>__q.DB[n.toLowerCase()]={n,t,x,m:o.m||'',v:o.v??2,p:o.p||'',kw:o.kw||[],pr:''};
    L('Thrill of Possibility','Instant','As an additional cost to cast this spell, discard a card.\\nDraw two cards.');L('Frantic Search','Instant','Draw two cards, then discard two cards. Untap up to three lands.');
    L('Faithful Mending','Instant','You gain 2 life, draw two cards, then discard two cards.\\nFlashback {1}{W}{U} (You may cast this card from your graveyard for its flashback cost. Then exile it.)');
    L('Abrade','Instant','Choose one —\\n• Abrade deals 3 damage to target creature.\\n• Destroy target artifact.');L('Cryptic Command','Instant',"Choose two —\\n• Counter target spell.\\n• Return target permanent to its owner's hand.\\n• Tap all creatures your opponents control.\\n• Draw a card.");
    L('Swords to Plowshares','Instant','Exile target creature. Its controller gains life equal to its power.');L('Pongify','Instant',"Destroy target creature. It can't be regenerated. Its controller creates a 3/3 green Ape creature token.");
    L('Supreme Verdict','Sorcery',"This spell can't be countered.\\nDestroy all creatures.");L('Ensign Harry Kim, Operations','Legendary Creature — Human Officer','Whenever another creature you control enters, if it has greater power than Ensign Kim, put a +1/+1 counter on Ensign Kim.',{p:'1/2'});
    L('Vic Fontaine, One Night Only','Legendary Creature — Hologram','Seek out — Whenever you draw your second card each turn, one or two target creatures each get +2/+0 and gain lifelink until end of turn.',{p:'3/3'});
    L('Tom Paris, Risk-Taker','Legendary Creature — Human Officer','Seek out — Whenever you draw your second card each turn, creatures you control gain flying, double strike, vigilance, and haste until end of turn.',{p:'2/2'});
    L('Malfunctioning Holodeck','Artifact','When this artifact enters, exile target nonland permanent an opponent controls until this artifact leaves the battlefield.');L('Howling Mine','Artifact',"At the beginning of each player's draw step, if this artifact is untapped, that player draws an additional card.");
    L('Captain Janeway, Endgame','Legendary Creature — Human Officer','Whenever one or more Officers you control deal combat damage to a player, you draw a card and create a 1/1 red Officer creature token.',{p:'3/3'});L('Ro Laren, Double Agent','Legendary Creature — Bajoran Officer','Seek out — Whenever you draw your second card each turn, Ro Laren deals 2 damage to each opponent.',{p:'3/2'});
    L('Spot, Felis catus','Legendary Creature — Cat',"Whenever Spot or another nontoken legendary permanent you control enters, create a Food token. (It's an artifact.)",{p:'1/1'});L('U.S.S. Enterprise-E, Sovereign','Legendary Artifact — Spacecraft','When U.S.S. Enterprise-E enters, destroy all tapped creatures.');L('Beverly Crusher, Ship\\'s Doctor','Legendary Creature — Human Officer','Seek out — Whenever you draw your second card each turn, put a +1/+1 counter on each of up to three target creatures.',{p:'2/2'});
    L('Rom and Leeta, Unlikely Pair','Legendary Creature — Ferengi','Seek out — Whenever you draw your second card each turn, create two tapped Treasure tokens.',{p:'2/2'});L('Loran of the Third Path','Legendary Creature — Human Artificer','Vigilance\\nWhen Loran enters, destroy up to one target artifact or enchantment.',{p:'2/1'});L('Fevered Visions','Enchantment',"At the beginning of each player's end step, that player draws a card. If the player is your opponent and has four or more cards in hand, this enchantment deals 2 damage to that player.");}""")
    pick=lambda t=None:(g.wait_for_selector('.pk, #dlg[open] [data-do=pick]'),(g.click(f'#dlg [data-do=pick]:has-text("{t}")') if t else g.click('#dlg [data-do=pick] >> nth=0')),g.wait_for_timeout(120))
    go=lambda:(g.wait_for_selector('#ctl [data-do=resolve]'),g.click('#ctl [data-do=resolve]'),g.wait_for_timeout(120))
    gy=lambda i=0:ev("i=>__q.S.pl[i].gy.map(x=>__q.D(__q.S.cards[x]).n)",i)
    ev("base(['Thrill of Possibility','Big Rock','Island'])");hand('Thrill');pick('Big Rock');go();s=st();ok('Thrill: custo e compra',s['h']==3 and 'Big Rock' in gy(),(s['h'],gy()))
    ev("base(['Thrill of Possibility'])");hand('Thrill');g.wait_for_timeout(100);ok('Thrill sem carta para descartar',st()['h']==1 and st()['s']==0)
    ev("base(['Frantic Search','Big Rock']);for(let k=0;k<4;k++)mk('Island','bf',0,{tap:true});__q.draw_()");hand('Frantic');go();pick();pick();s=st();ok('Frantic: compra 2, descarta 2, desvira 3',s['h']==1 and len(gy())==3 and s['bf'][0].count('Island')==3,(s['h'],gy(),s['bf'][0]))
    ev("base(['Faithful Mending','Big Rock'])");hand('Faithful');go();pick();pick();s=st();ok('Faithful Mending',s['l'][0]==42 and s['h']==1,(s['l'][0],s['h']))
    ev("base(['Abrade']);mk('Raider','bf',1);mk('Big Rock','bf',2);__q.draw_()");hand('Abrade');go();pick('Destroy target artifact');pick('Big Rock');ok('Abrade modo 2','Big Rock' in gy(2))
    ev("base(['Cryptic Command']);mk('Raider','bf',1);mk('Elvish Visionary','bf',2);__q.draw_()");hand('Cryptic');go();pick('Tap all');pick('Draw a card');s=st();ok('Cryptic virar e comprar',s['h']==1 and s['bf'][1]==['Raider*'] and s['bf'][2]==['Elvish Visionary*'],s['bf'])
    ev("base(['Swords to Plowshares']);mk('Raider','bf',1);__q.draw_()");hand('Swords');go();pick('Raider');s=st();ok('Swords',s['bf'][1]==[] and s['l'][1]==43,s['l'])
    ev("base(['Pongify']);mk('Raider','bf',1);__q.draw_()");hand('Pongify');go();pick('Raider');s=st();ok('Pongify',s['bf'][1]==['Ape'],s['bf'][1])
    ev("base(['Supreme Verdict']);mk('Raider','bf',1);mk('Raider','bf',0);__q.draw_()");hand('Supreme');go();s=st();ok('Verdict',s['bf'][0]==[] and s['bf'][1]==[])
    ev("base(['Raider','Elvish Visionary']);mk('Ensign Harry Kim, Operations','bf');__q.draw_()");hand('Raider');go();go();ok('Harry Kim cresce',ev("__q.S.pl[0].bf.map(x=>__q.S.cards[x].pp||0)")[0]==1);hand('Elvish');go();ok('Harry Kim ignora menor',st()['s']==1 and 'Visionary' in st()['log'][-1]);go()
    ev("base(['Divination']);__q.S.pl[0].dw=0;for(const n of['Ro Laren, Double Agent','Rom and Leeta, Unlikely Pair','Tom Paris, Risk-Taker'])mk(n,'bf');__q.draw_()");hand('Divin');go();s=st();ok('três gatilhos da 2ª carta',s['s']==3,s['s']);go();go();go();s=st();ok('Ro Laren, Rom e Tom',s['l'][1:]==[38]*3 and s['bf'][0].count('Treasure*')==2 and ev("__q.S.pl[0].bf.map(x=>__q.S.cards[x]).filter(c=>c.eot&&c.eot.kw.includes('Flying')).length")==3,(s['l'],s['bf'][0]))
    ev("base(['Divination']);__q.S.pl[0].dw=0;mk('Vic Fontaine, One Night Only','bf');mk('Raider','bf');__q.draw_()");hand('Divin');go();go();pick('Vic');pick('Raider');ok('Vic +2/+0 em duas',ev("__q.S.pl[0].bf.map(x=>(__q.S.cards[x].eot||{}).p)")==[2,2])
    ev("base(['Malfunctioning Holodeck']);mk('Big Rock','bf',1);__q.draw_()");hand('Malf');go();go();pick('Big Rock');a=st()['bf'][1]==[];g.wait_for_timeout(200);g.locator('#mine .card[aria-label^=\"Malf\"]').last.click(button='right');g.click('#menu [data-m=zgy]');g.wait_for_timeout(150);ok('Holodeck exila e devolve',a and st()['bf'][1]==['Big Rock'],st()['bf'][1])
    ev("base(['Spot, Felis catus'])");hand('Spot');go();go();ok('Spot faz Food','Food' in st()['bf'][0])
    ev("base(['U.S.S. Enterprise-E, Sovereign']);mk('Raider','bf',1,{tap:true});mk('Raider','bf',2);__q.draw_()");hand('U.S.S.');go();go();s=st();ok('Enterprise-E só viradas',s['bf'][1]==[] and s['bf'][2]==['Raider'])
    ev("base();mk('Captain Janeway, Endgame','bf');mk('Ro Laren, Double Agent','bf');__q.S.ph=1;__q.draw_()")
    for n in ('Captain','Ro Laren'): g.locator(f'#mine .card[aria-label^="{n}"]').last.click()
    g.click('[data-do=attack]');g.wait_for_timeout(200);s=st();ok('Janeway dispara uma vez',s['s']==1,s['s']);go();ok('Janeway ficha','Officer' in st()['bf'][0])
    ev("base();mk('Howling Mine','bf');mk('Fevered Visions','bf');__q.S.act=3;__q.S.ph=2;for(let k=0;k<3;k++)mk('Island','hand',3);mk('Island','hand',3);__q.draw_()");t0=0
    for _ in range(6):
        g.wait_for_timeout(250)
        if g.locator('#ctl [data-do=resolve]').count() and ev("__q.S.act")==3:go()
        if ev("__q.S.act")==0:break
    g.wait_for_timeout(300);l=ev("__q.S.pl[3].life");
    while g.locator('#ctl [data-do=resolve]').count():go()
    s=st();ok('Fevered no bot e Howling em mim',l==38 and s['h']==2,(l,s['h'],s['log']))

    g.evaluate("""()=>{const L=(n,t,x,o={})=>__q.DB[n.toLowerCase()]={n,t,x,m:o.m||'',v:o.v??2,p:o.p||'',kw:o.kw||[],pr:o.pr||'',ly:o.ly||''};
    L('Omnath, Locus of the Void','Legendary Creature — Elemental','Omnath gets +1/+1 for each unspent mana you have.\\nIf you would lose unspent mana, that mana becomes colorless instead.\\nLandfall — Whenever a land you control enters, add {C}{C}.',{p:'6/6'});
    L('Evolving Wilds','Land','{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.');L('Cultivate','Sorcery','Search your library for up to two basic land cards, reveal those cards, put one onto the battlefield tapped and the other into your hand, then shuffle.');
    L('Swiftfoot Boots','Artifact — Equipment','Equipped creature has hexproof and haste.\\nEquip {1}',{m:''});L('Bonesplitter','Artifact — Equipment','Equipped creature gets +2/+0.\\nEquip {0}');L('Pacto','Enchantment — Aura','Enchant creature\\nEnchanted creature gets +2/+2 and has flying.\\nWhen enchanted creature dies, draw a card.');
    L('Commander William Riker','Legendary Creature — Human Officer','Vigilance, haste\\n{0}, {T}: You and target opponent each draw two cards.',{p:'3/3',kw:['Vigilance','Haste']});L('Glorious Anthem','Enchantment','Creatures you control get +1/+1.');L('Jace','Legendary Planeswalker — Jace','+1: Draw a card.\\n−2: Return target creature to its owner\\'s hand.',{ly:'3'});
    L('Battlefield Forge','Land','{T}: Add {C}.\\n{T}: Add {R} or {W}. This land deals 1 damage to you.',{pr:'CRW'});L('Estranha','Creature — Beast','Whenever a player wins a coin flip, draw a card.',{p:'1/1'});L('Rejeitar','Instant','Destroy target creature. Flip a coin and dance.');L('Edicto','Sorcery','Each opponent sacrifices a creature.');L('Vidente','Sorcery','Scry 2, then draw a card.');L('Drenar','Sorcery','Each opponent loses 2 life and you gain 2 life.')
    L('Altar','Artifact','Sacrifice a creature: Scry 1.');L('Pira','Creature — Human','At the beginning of your end step, if you control three or more creatures, create a 1/1 white Soldier creature token.',{p:'1/1'})}""")
    mn=lambda n,m:(g.locator(f'#mine .card[aria-label^="{n}"]').last.click(button='right'),g.click(f'#menu [data-m={m}]'),g.wait_for_timeout(120))
    ev("base(['Island']);mk('Omnath, Locus of the Void','bf');mk('Battlefield Forge','bf');mk('Island','bf');__q.draw_()");pw=lambda:ev("(()=>{const c=__q.S.cards[__q.S.pl[0].bf[0]];return __q.pow(c)})()")
    g.locator('#mine .card[aria-label^="Island"]').last.click();g.wait_for_timeout(150);ok('mana na reserva e Omnath 7/7',pw()==7 and ev("JSON.stringify(__q.S.pl[0].mp)")=='{"U":1}',pw());g.screenshot(path='tm.png')
    g.locator('#mine .card[aria-label^="Battlefield"]').last.click();g.click('.mb[aria-label=Vermelha]');g.wait_for_timeout(150);ok('terreno de dor: cor e 1 de vida',pw()==8 and st()['l'][0]==39)
    hand('Island');go();ok('landfall do Omnath: +2 mana',pw()==10,pw());g.click('#ctl [data-do=next]');g.wait_for_timeout(150);ok('mana vira incolor, não some',ev("JSON.stringify(__q.S.pl[0].mp)")=='{"C":4}' and pw()==10)
    ev("base();mk('Island','bf');__q.S.pl[0].mp={};__q.draw_()");g.locator('#mine .card[aria-label^="Island"]').last.click();g.wait_for_timeout(100);g.locator('#mine .card[aria-label^="Island"]').last.click();g.wait_for_timeout(100);ok('desvirar devolve a mana',ev("JSON.stringify(__q.S.pl[0].mp)")=='{}' and st()['bf'][0]==['Island'])
    ev("base();mk('Evolving Wilds','bf');for(let k=0;k<3;k++)mk('Island','lib');__q.draw_()");mn('Evolving','act0');go();pick('Island');s=st();ok('Evolving Wilds',s['bf'][0]==['Island*'],s['bf'][0])
    ev("base(['Cultivate'])");hand('Cultivate');go();pick('Island');pick('Island');s=st();ok('Cultivate',s['bf'][0]==['Island*'] and s['h']==1,(s['bf'][0],s['h']))
    ev("base();mk('Bonesplitter','bf');mk('Raider','bf');__q.draw_()");mn('Bonesplitter','act0');pick('Raider');ok('equipar +2/+0',ev("__q.pow(__q.S.cards[__q.S.pl[0].bf[1]])")==5)
    ev("base(['Pacto']);mk('Raider','bf');__q.draw_()");hand('Pacto');go();pick('Raider');c=ev("(()=>{const c=__q.S.cards[__q.S.pl[0].bf[0]];return [__q.pow(c),__q.has(c,'Flying')]})()");ok('aura',c==[5,True],c);mn('Raider','zgy');s=st();ok('aura cai e dispara',s['bf'][0]==[] and s['s']==1 and 'Pacto' in gy(),(s['bf'][0],s['s'],gy()));go()
    ev("base();mk('Commander William Riker','bf');__q.draw_()");mn('Commander','act0');go();pick('Bot 3');s=st();ok('Riker',s['h']==2 and ev("__q.S.pl[2].hand.length")==2 and s['bf'][0]==['Commander William Riker*'])
    ev("base();mk('Glorious Anthem','bf');mk('Raider','bf');__q.draw_()");ok('hino',ev("__q.pow(__q.S.cards[__q.S.pl[0].bf[1]])")==4)
    ev("base(['Jace']);mk('Raider','bf',1);__q.draw_()");hand('Jace');go();mn('Jace','act0');go();ok('planeswalker +1',ev("__q.S.cards[__q.S.pl[0].bf[0]].ct")==4 and st()['h']==1);mn('Jace','act1');g.wait_for_timeout(80);ok('uma lealdade por turno',ev("__q.S.cards[__q.S.pl[0].bf[0]].ct")==4)
    ev("base(['Estranha'])");hand('Estranha');go();ok('aviso de gatilho não percebido',g.locator('#mine .un').count()==1);mn('Estranha','trg0');go();ok('disparo manual',st()['h']==1)
    ev("base(['Edicto']);mk('Raider','bf',1);mk('Raider','bf',2);__q.draw_()");hand('Edicto');go();ok('edito',st()['bf'][1]==[] and st()['bf'][2]==[])
    ev("base(['Vidente'])");hand('Vidente');go();pick('Deixar no topo');pick('Mandar para o fundo');ok('vidência antes de comprar',st()['h']==1 and not ev("!!__q.S.todo"))
    ev("base();mk('Altar','bf');mk('Dead Guy','bf');__q.draw_()");mn('Altar','act0');pick('Sacrificar');s=st();ok('sacrificar dispara morte',s['s']==2,s['s']);go();g.wait_for_timeout(150)
    while ev("__q.S.stack.length") or ev("!!__q.S.todo"):
        if g.locator('#dlg[open] [data-do=pick]').count():pick('Deixar')
        else:go()
    ok('dreno da morte',st()['l'][1]==38,st()['l'])
    # arrastar
    ev("base(['Big Rock']);mk('Raider','bf');__q.draw_()");f=g.locator('#mine .field').bounding_box();b0=g.locator('#mine .card[aria-label^="Raider"]').last.bounding_box();g.mouse.move(b0['x']+40,b0['y']+50);g.mouse.down();g.mouse.move(f['x']+300,f['y']+80,steps=6);g.screenshot(path='td.png');tx,ty=f['x']+200,f['y']+120;g.mouse.move(tx,ty,steps=4);g.mouse.up();g.wait_for_timeout(150);b1=g.locator('#mine .card.free').bounding_box();ok('carta fica onde soltei',abs(b1['x']+40-tx)<6 and abs(b1['y']+50-ty)<6,(b1['x']+40-tx,b1['y']+50-ty));ok('arrastar não vira',st()['bf'][0]==['Raider'])
    h0=g.locator('#hand .card').first.bounding_box();g.mouse.move(h0['x']+50,h0['y']+60);g.mouse.down();g.mouse.move(f['x']+300,f['y']+60,steps=8);g.mouse.up();g.wait_for_timeout(250);g.screenshot(path='/home/claude/dr.png');go();ok('da mão para o lugar escolhido',g.locator('#mine .card.free[aria-label^="Big Rock"]').count()==1)
    g.keyboard.press('o');g.wait_for_timeout(100);ok('organizar',g.locator('#mine .card.free').count()==0);g.keyboard.press('d');g.wait_for_timeout(100);ok('atalho comprar',st()['h']==1);g.keyboard.press('Control+z');g.wait_for_timeout(100);ok('ctrl+z',st()['h']==0)
    print('turno',ev("[__q.S.turn,__q.S.round]"),g.inner_text('#bar .turn'))
    print('ERR',errs[:4])
