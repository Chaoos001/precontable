t=open('/home/claude/t13r.py').read()
i=t.index("    BF=lambda");j=t.index("    print('ERR',errs[:4])")
new=r'''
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
            print('FALHA',nm,str(e)[:160].replace('\n',' '),st()['log'][-4:]);g.screenshot(path='f_%s.png'%nm.replace(' ','_'));ev("document.getElementById('dlg').close()")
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
    S('tipo escolhido','Choose a creature type. Destroy all creatures that aren\'t of the chosen type.',"mk('Golem','bf');mk('Raider','bf',1)",['Golem'],"[n(0,'Golem'),n(1,'Raider')]",[1,0])
    S('limite de valor','Exile up to one target nonland permanent you don\'t control with mana value 4 or less. You gain life equal to its mana value.',"mk('Raider','bf',1)",['Raider'],"[n(1,'Raider'),P[0].life>40]",[0,True])
    S('do topo','Look at the top five cards of your library. You may reveal a creature card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.',"mk('Golem','lib');mk('Island','lib')",['Golem'],"P[0].hand.length",1)
    S('gatilho criatura','When this creature enters, put a +1/+1 counter on each other creature you control and create a 1/1 white Soldier creature token.',"mk('Raider','bf')",[],"[__q.pow(c('Raider')),__q.pow(c('Efeito')),n(0,'Soldier'),__q.pow(c('Soldier'))]",[4,2,1,1],'Creature — Human')
    S('saga em ordem','(As this Saga enters and after your draw step, add a lore counter.)\nI — Create a 2/2 green Bear creature token. Put a +1/+1 counter on it.\nII — Draw a card.\nIII — Draw a card.',"",[],"[n(0,'Bear'),__q.pow(c('Bear')),c('Efeito').ct]",[1,3,1],'Enchantment — Saga')
    S('exila ate sair','When this enchantment enters, for each opponent, exile up to one target nonland permanent that player controls until Efeito leaves the battlefield.',"mk('Raider','bf',1);mk('Golem','bf',2)",['Raider','Golem'],"[P[1].bf.length,P[2].bf.length,P[1].ex.length>0]",[0,0,True],'Enchantment')
    S('storm','Efeito deals 1 damage to any target.\nStorm',"",['Bot 2'],"P[1].life",39)
    S('animado','When this land enters, until end of turn, Efeito becomes a 3/3 red Elemental creature with haste. It\'s still a land.',"",[],"[D(c('Efeito')).t.includes('Creature'),D(c('Efeito')).t.includes('Land'),__q.pow(c('Efeito'))]",[True,True,3],'Land')
    S('escolha dificil','Target opponent faces a villainous choice — They lose 4 life, or you draw two cards.',"",['Bot 2'],"P[1].life===36?1:P[0].hand.length===2?1:[P[1].life,P[0].hand.length]",1)
'''
t=t[:i]+new.lstrip('\n').replace('\\','\\\\')+t[j:]
open('/home/claude/t14r.py','w').write(t)
