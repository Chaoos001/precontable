import sys,json,re,random,time
from playwright.sync_api import sync_playwright
src=open('nt10.py').read();exec(src[:src.index("with sync_playwright()")])
K=json.load(open('corpus.json'))['C'];BAS={'Plains':'W','Island':'U','Swamp':'B','Mountain':'R','Forest':'G'}
def mk(n):
    f=K.get(n)
    if n in BAS:return dict(type_line='Basic Land — '+n,oracle_text='({T}: Add {%s}.)'%BAS[n],mana_cost='',produced_mana=[BAS[n]])
    if not f:return dict(type_line='Artifact',oracle_text='',mana_cost='{2}')
    d=f[0];x=dict(type_line=d['t'].replace('Creature ','Creature — ',1) if 'Creature ' in d['t'] else d['t'],oracle_text=d['x'],mana_cost=d.get('m',''),keywords=[k for k in d.get('kw',[]) if ' ' not in k or 'strike' in k])
    if d.get('p'):x['power'],x['toughness']=(d['p'].split('/')+['0'])[:2]
    if 'Planeswalker' in d['t']:x['loyalty']=str(d.get('ly') or 4)
    pm=set(re.findall(r'[WUBRG]',' '.join(re.findall(r'Add ([^.]+)',d['x']))));
    if 'any color' in d['x']:pm=set('WUBRG')
    if pm or '{C}' in d['x']:x['produced_mana']=sorted(pm) or ['C']
    return x
def sf(route):
    H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
    if 'cards.scryfall.io' in route.request.url:return route.abort()
    if 'collection' not in route.request.url:return route.abort()
    if route.request.method=='OPTIONS':return route.fulfill(status=204,headers=H)
    out=[]
    for i in json.loads(route.request.post_data)['identifiers']:
        n=NM.get((i.get('set'),i.get('collector_number')),i.get('name'));out.append(dict(name=n,color_identity=['W','U'],**{**dict(keywords=[]),**mk(n)}))
    route.fulfill(status=200,headers=H,json={'data':out,'not_found':[]})
AP="""()=>{if(!__q.S)return'no';const S=__q.S,$=q=>document.querySelector(q),vis=e=>e&&!e.disabled&&e.offsetParent!==null,r=a=>a[Math.random()*a.length|0];
 if(S.over)return'over';const d=document.getElementById('dlg');if(d.open){const o=[...d.querySelectorAll('[data-do=pick]')];if(o.length){const z=r(o);z.click();return'pick'}const g=[...d.querySelectorAll('button')].find(b=>/go/.test(b.className))||[...d.querySelectorAll('button')].at(-1);g?.click();return'dlg '+(g?.textContent||'')}
 const c=[...document.querySelectorAll('#ctl button')];const by=k=>c.find(b=>b.dataset.do===k&&!b.disabled);
 for(const k of['uncover','keep','block','resolve'])if(by(k)){by(k).click();return k}if(by('pass')){by('pass').click();return'pass'}
 if(S.stack.length||S.act!==0)return'w';
 const can=[...document.querySelectorAll('#hand .card.can')];if(can.length&&S.ph!==1){r(can).click();return'cast'}
 if(S.ph!==1&&Math.random()<.35){const l=S.pl[0].bf.flatMap(id=>__q.acts(__q.D(S.cards[id])).map((a,k)=>[id,k,a]).filter(x=>!x[2].hand));if(l.length){const x=r(l);const nn=__q.D(S.cards[x[0]]).n;window.__act(x[0],x[1]);return'act '+nn}}
 if(S.ph===1){const a=[...document.querySelectorAll('#mine .card.can:not(.sel)')];if(a.length&&Math.random()<.7){a[0].click();return'atk'}if(by('attack')){by('attack').click();return'attack'}}
 if(by('next')){by('next').click();return'next'}if(by('end')){by('end').click();return'end'}return'?'}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    Y=[x[0] for x in PD if (x[1]=='2026')==(sys.argv[3]=='n')];seed=int(sys.argv[1]);random.seed(seed)
    html=open('precontable.html').read().replace('window.__q={','window.__act=activate;window.__q={');open('/tmp/soak.html','w').write(html)
    for gme in range(int(sys.argv[2])):
        ds=random.sample(Y,4);g=b.new_page(viewport={'width':1280,'height':800});errs=[];g.on('console',lambda m:errs.append('C '+m.text[:400]) if m.type=='error' and 'Failed to load' not in m.text and 'ERR_' not in m.text else None);g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:400]));g.route(re.compile('^https://'),sf);g.goto('file:///tmp/soak.html');g.set_default_timeout(20000)
        g.click('#top [data-a=mesa]')
        for i,d in enumerate(ds):
            g.evaluate("([i,d])=>{const s=document.getElementById('d'+i),o=[...s.options].find(o=>o.textContent.includes(d));if(o)s.value=o.value}",[i,d])
            g.evaluate(f"document.getElementById('d{i}').dispatchEvent(new Event('change',{{bubbles:true}}))")
        g.click('#start');g.wait_for_selector('#ctl [data-do=keep]');g.evaluate('__q.speed=20');n0=g.evaluate("Object.values(__q.S.cards).filter(c=>!c.tok&&!c.tr).length")
        t=time.time();last=None;same=0;hist=[];res='tempo'
        while time.time()-t<75:
            a=g.evaluate(AP);hist.append(a)
            if a in('over','no'):res=a;break
            sig=g.evaluate("JSON.stringify([__q.S.turn,__q.S.ph,__q.S.stack.length,__q.S.log.length,__q.S.pl[0].hand.length,__q.S.n])")
            same=same+1 if sig==last else 0;last=sig
            if same>250:res='TRAVOU '+str(hist[-6:])+g.evaluate("document.getElementById('ctl').innerText+' | '+__q.S.log.at(-1)");g.screenshot(path=f'stuck{seed}_{gme}.png');break
            g.wait_for_timeout(15)
        q=g.evaluate("""()=>{const S=__q.S,z=S.pl.flatMap(p=>['hand','bf','gy','ex','lib','cmd'].flatMap(k=>p[k])).concat(S.stack);return{turno:S.round,vida:S.pl.map(p=>p.life),dup:z.length-new Set(z).size,real:z.filter(i=>S.cards[i]&&!S.cards[i].tok&&!S.cards[i].tr).length,fant:z.filter(i=>!S.cards[i]).length,bf:S.pl.map(p=>p.bf.length),over:S.over}}""")
        print(ds,res,q,'cartas',n0,'ERR',list(dict.fromkeys(errs))[:3],flush=True);g.close()
    b.close()
