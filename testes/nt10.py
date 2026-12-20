from playwright.sync_api import sync_playwright
import json,random,re
src=open('../js/01-dados.js').read()
PC=json.loads(re.search(r'const PC=(".*?")\.split',src).group(1)).split('\n'); NM={tuple(x.split('|')[1:]):x.split('|')[0] for x in PC}
PD=json.loads(re.search(r'const PD=(.*);',src).group(1)); CM={PC[i].split('|')[0] for d in PD for i in d[2]}
L=[]
for nm in ['Federation Fleet','Klingon Fury','We Are the Borg','Landing Party','Buckle Up']:
    d=[x for x in PD if x[0]==nm][0]; L+=d[2]+[int(e.split('x')[0]) for e in d[3].split(',')]
json.dump([PC[i] for i in dict.fromkeys(L)],open('chk.json','w'),ensure_ascii=False)
J="""()=>{const S=__q.S;const ids=S.pl.flatMap(p=>['hand','bf','gy','ex','lib','cmd'].flatMap(z=>p[z])).concat(S.stack);return {over:S.over,turn:S.turn,life:S.pl.map(p=>p.life),n:ids.length,u:new Set(ids).size,c:Object.keys(S.cards).length,bf:S.pl.map(p=>p.bf.length),act:S.act,ph:S.ph,need:S.pend&&S.pend.need.length}}"""
def sf(route):
    H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
    if 'cards.scryfall.io' in route.request.url: return route.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="63" height="88"><rect width="63" height="88" fill="teal"/></svg>')
    if 'collection' not in route.request.url: return route.abort()
    if route.request.method=='OPTIONS': return route.fulfill(status=204,headers=H)
    ids=json.loads(route.request.post_data)['identifiers'];out=[]
    for i in ids:
        n=NM.get((i.get('set'),i.get('collector_number')),i.get('name'))
        r=random.Random(n);  B={'Plains':'W','Island':'U','Swamp':'B','Mountain':'R','Forest':'G'}
        x=dict(name=n,mana_cost='',type_line='',oracle_text='',keywords=[],color_identity=['W','U'],image_uris={'normal':'https://cards.scryfall.io/normal/'+re.sub('[^a-z]','',n.lower())+'.jpg?1'})
        if n in B: x.update(type_line='Basic Land',produced_mana=[B[n]],oracle_text='({T}: Add {%s}.)'%B[n])
        elif r.random()<.2: x.update(type_line='Land',produced_mana=list('WUBRG'),oracle_text='{T}: Add one mana of any color.')
        elif r.random()<.6 or n in CM: k=r.randint(1,6); x.update(type_line='Legendary Creature',mana_cost='{%d}'%k,power=str(k),toughness=str(k),keywords=r.sample(['Flying','Trample','Deathtouch','First strike','Lifelink'],1))
        elif r.random()<.5: x.update(type_line='Instant',mana_cost='{2}',oracle_text=r.choice(['Destroy target creature.','Draw two cards.','Destroy all creatures.','Lightning deals 3 damage to any target.']))
        else: x.update(type_line='Artifact',mana_cost='{2}',oracle_text='{T}: Add {C}{C}.',produced_mana=['C'])
        out.append(x)
    route.fulfill(status=200,headers=H,json={'data':out,'not_found':[]})
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox']);
    c=b.new_context(viewport={'width':1280,'height':847}); pg=c.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300]))
    pg.route(re.compile('^https://'),sf)
    pg.goto(__import__('pathlib').Path('../index.html').resolve().as_uri()); pg.wait_for_timeout(1500);pg.screenshot(path='h0.png',full_page=True)

    go=lambda k:pg.click(f'#top [data-a={k}]')
    go('decks');pg.fill('#dq','shorikai');print(pg.inner_text('#dn'));pg.fill('#dq','');pg.wait_for_timeout(300);pg.screenshot(path='h1.png')
    pg.fill('#dq','buckle');pg.click('#dgrid .dk');pg.wait_for_selector('.curve');pg.screenshot(path='h2.png')
    pg.click('#dlg [data-do=editdeck]');pg.click('[data-do=savedeck]');print(pg.evaluate("JSON.parse(localStorage['quarteto.mine']).map(x=>[x.name,__q.parse(x.txt).cmd,__q.parse(x.txt).list.length])"))
    pg.click('#p-decks .dk >> nth=0');pg.wait_for_selector('.curve');pg.click('#dlg [data-do=usedeck]');print(pg.input_value('#d0'));pg.screenshot(path='h3.png')
    go('torneio')
    for n in (5,8):
        pg.fill('#tpl','\n'.join(f'Dupla {k}' for k in range(1,n+1)));pg.click('[data-do=tnew]')
        for rd in range(3):
            for q in range(pg.locator('.mt .res').count()): pg.locator('.mt .res').nth(q).locator('button').nth([0,2,1,0][(q+rd)%4]).click()
            if rd<2: pg.click('[data-do=tnext]')
        T=pg.evaluate("JSON.parse(localStorage['quarteto.tor'])");ps=[tuple(sorted((m['a'],m['b']))) for R in T['rd'] for m in R if m['b'] is not None];assert len(ps)==len(set(ps)),ps
        by=[m['a'] for R in T['rd'] for m in R if m['b'] is None];assert len(by)==len(set(by))
        if n==8:pg.screenshot(path='h4.png',full_page=True)
        pg.click('[data-do=tend]')
    go('contador');pg.click('[data-do=cstart]');pg.click('[data-c="0:-1"]');pg.click('[data-c="2:c1"]');pg.mouse.move(900,600);pg.mouse.down();pg.wait_for_timeout(650);pg.mouse.up();pg.screenshot(path='h5.png');print(pg.evaluate("JSON.parse(localStorage['quarteto.cnt']).p.map(p=>[p.l,p.c])"));pg.click('[data-do=cclose]')
    go('mesa');pg.select_option('#b0','1');pg.click('#start');pg.wait_for_selector('#game:not([hidden])');pg.evaluate('__q.speed=0');pg.wait_for_function('__q.S.over',timeout=90000)
    pg.click('[data-do=quit] >> nth=0');go('historico');pg.screenshot(path='h6.png');go('inicio')
    pg.click('[data-do=again]');pg.wait_for_selector('#game:not([hidden])');print('de novo ok',pg.is_visible('#top'));pg.click('[data-do=quit] >> nth=0');pg.click('[data-do=cont]');print('continua',pg.is_visible('#game'))
    m=b.new_context(viewport={'width':390,'height':800},has_touch=True).new_page();m.route(re.compile('^https://'),sf);m.goto(__import__('pathlib').Path('../index.html').resolve().as_uri());m.wait_for_timeout(900);m.screenshot(path='h7.png')
    for k in ['decks','mesa','torneio','contador','historico']: m.click(f'#top [data-a={k}]');print(k,m.evaluate('document.documentElement.scrollWidth'))
    m.click('#top [data-a=contador]');m.click('[data-do=cstart]');m.screenshot(path='h8.png')
    print('ERR',errs)
