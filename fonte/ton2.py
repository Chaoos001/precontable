import re,subprocess,time,json
src=open('nt10.py').read();i=src.index("with sync_playwright()");exec(src[:i])
srv=subprocess.Popen(['node','srv.js'],cwd='fb',stdout=open('srv.log','w'),stderr=subprocess.STDOUT);time.sleep(1.5)
def rt(route):
    u=route.request.url;m=re.search(r'firebase-(app|auth|database)\.js',u)
    if m:return route.fulfill(status=200,content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'},body=open(f'fb/fake-{m[1]}.js').read())
    return sf(route)
errs=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def mk(n,mob=False):
        c=b.new_context(viewport={'width':390,'height':800} if mob else {'width':1280,'height':800});g=c.new_page();g.set_default_timeout(15000)
        g.on('pageerror',lambda e:errs.append(n+': '+str(e)+(e.stack or '')[:300]));g.on('console',lambda m:errs.append(n+' C '+m.text[:200]) if m.type=='error' and 'ERR_' not in m.text else None)
        g.route(re.compile('^https://'),rt);g.goto('file:///home/claude/precontable.html');return g
    def login(g,n):
        g.click('#top [data-a=online]');g.fill('#em',n+'@t.com');g.fill('#pw','x'*8);g.click('#mf button[value=up]');g.wait_for_selector('#nk');g.fill('#nk',n.title());g.click('[data-do=savenick]');g.wait_for_selector('[data-do=mkroom]')
    A=mk('ana');B=mk('bia');D=mk('caio',True)
    A.screenshot(path='o0.png');A.click('#top [data-a=online]');A.wait_for_selector('#em');A.screenshot(path='o1.png');A.click('#top [data-a=inicio]')
    login(A,'ana');login(B,'bia');login(D,'caio');A.screenshot(path='o2.png')
    A.select_option('#oo','1');A.click('[data-do=mkroom]');A.wait_for_selector('#ostart');code=A.evaluate('__q.ROOM.code');print(code)
    B.click('#top [data-a=online]');B.wait_for_selector('[data-do=join]');B.click('[data-do=join]');B.click('#p-online [data-do=dpick]');B.fill('#dpq','Buckle Up');B.click('#dpg .dt')
    D.evaluate(f"location.hash='sala-{code}'");D.click('#top [data-a=online]');D.wait_for_selector('#p-online [data-do=dpick]')
    A.click('[data-do=addbot]');A.wait_for_selector('#ostart:not([disabled])')
    B.fill('#cht','<b>oi</b> pessoal');B.press('#cht','Enter');A.wait_for_function("document.getElementById('chatl').textContent.includes('oi')");A.wait_for_timeout(300);A.screenshot(path='o3.png',full_page=True);D.screenshot(path='o4.png',full_page=True)
    A.click('#ostart')
    P=[A,B,D]
    for g in P:g.wait_for_function('__q.NET&&__q.NET.live');g.evaluate('__q.speed=0')
    for g in P:g.click('[data-do=keep]')   # quase simultaneo
    for _ in range(30):
        A.wait_for_timeout(100)
        for g in P:
            if g.locator('#ctl [data-do=keep]').count():g.click('#ctl [data-do=keep]')
        if not A.evaluate('__q.S.mull'):break
    assert not A.evaluate('__q.S.mull')
    CMP="()=>{const {view,cover,rec,log,...s}=__q.S;return JSON.stringify(s,Object.keys(s).sort&&undefined)}"
    def same():
        A.wait_for_timeout(250)
        r=[g.evaluate("()=>{const S=__q.S;const o=(x)=>Array.isArray(x)?x.map(o):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().filter(k=>!['view','cover','rec','log'].includes(k)).map(k=>[k,o(x[k])])):x;return [__q.NET.v,JSON.stringify(o(S)),S.view]}") for g in P];return r
    shot=False;res=0;blocks=0;t0=time.time();off=False
    for k in range(2500):
        st=A.evaluate('({o:__q.S.over,t:__q.S.turn,a:__q.S.act})')
        if st['o'] or time.time()-t0>170:break
        for gi,g in enumerate(P):
            try:
                a=g.evaluate("""()=>{const q=s=>document.querySelector(s);if(q('#dlg[open] [data-do=blocked]')){q('[data-do=blocked]').click();return'bl'}
                const gk=q('#dlg[open] [data-a="gk:"]');if(gk){gk.click();return'gk'}const pk=q('#dlg[open] [data-do=pick]');if(pk){pk.click();return'pick'}for(const d of ['pass','block','resolve','attack']){const e=q('#ctl [data-do='+d+']');if(e){e.click();return d}}
                if(__q.S.act!==__q.S.view||__q.S.stack.length||__q.S.pend)return'';
                if(__q.S.ph===1){const c=q('#mine .card.can:not(.sel)');if(c){c.click();return'sel'}}
                if(__q.S.ph!==1){const c=q('#hand .card.can');if(c&&!window.__t){window.__t=1;setTimeout(()=>window.__t=0,50);c.click();return'cast'}}
                const e=q('#ctl [data-do=next]')||q('#ctl [data-do=end]');if(e){e.click();return'nx'}return''}""")
                res+=a=='resolve';blocks+=a=='bl'
            except Exception as e:errs.append(str(e)[:200])
        if st['t']>14 and not shot:
            shot=True;A.wait_for_timeout(300);A.screenshot(path='o5.png');D.screenshot(path='o6.png');r=same();print('v',[x[0] for x in r],'iguais',len({x[1] for x in r})==1,'assentos',[x[2] for x in r])
        if st['t']>18 and not off:
            off=True;D.reload();D.wait_for_selector('#top');D.click('#top [data-a=online]');D.wait_for_selector('[data-do=rejoin]');D.click('[data-do=rejoin]');D.wait_for_function('__q.NET&&__q.NET.live');D.evaluate('__q.speed=0');print('caio reconectou')
    r=same();print(st,'resolve',res,'bloqueios',blocks,'v',[x[0] for x in r],'iguais',len({x[1] for x in r})==1,A.evaluate('__q.S.pl.map(p=>p.life)'))
    # queda de jogador
    if not st['o']:
        D.context.close();A.wait_for_timeout(600);A.screenshot(path='o7.png');print('ctl',A.inner_text('#ctl')[:200])
    while A.query_selector('#dlg[open] [data-a="gk:"]'):A.click('#dlg [data-a="gk:"]');A.wait_for_timeout(200)
    A.click('#bar [data-do=more]');A.click('#dlg [data-do=quit1]');A.wait_for_selector('#p-online [data-do=back]');A.click('[data-do=back]');print('voltou',A.is_visible('#game'))
    # bots local continua
    A.click('#bar [data-do=more]');A.click('#dlg [data-do=quit1]');A.click('#top [data-a=mesa]');A.click('#start');A.wait_for_selector('#ctl [data-do=keep]');print('bots ok',A.evaluate('!__q.NET&&!!__q.S'))
    print('negadas',len(A.evaluate("__call('deny',{})")),A.evaluate("__call('deny',{})")[:6])
    # ataque: estranho tenta ler/gravar
    X=mk('zed');login(X,'zed')
    print(X.evaluate(f"""async()=>{{const r={{}};const t=async(n,f)=>{{try{{await f();r[n]='PERMITIDO'}}catch(e){{r[n]='negado'}}}};
     await t('ler partida',()=>__call('get',{{path:'rooms/{code}/st'}}));await t('ler dados da ana',()=>__call('get',{{path:'users/u_ana'}}));await t('ler usuarios',()=>__call('get',{{path:'users'}}));await t('listar salas',()=>__call('get',{{path:'rooms'}}));
     await t('gravar partida',()=>__call('update',{{path:'rooms/{code}/st',val:{{v:1,g:'x'}}}}));await t('trocar anfitriao',()=>__call('update',{{path:'rooms/{code}/meta',val:{{host:'u_zed'}}}}));await t('apagar sala',()=>__call('set',{{path:'rooms/{code}',val:null}}));await t('ler chat',()=>__call('get',{{path:'rooms/{code}/chat'}}));await t('fingir ser ana',()=>__call('set',{{path:'rooms/{code}/on/u_ana',val:true}}));return r}}"""))
    print('ERR',errs[:8])
finally: srv.kill()
