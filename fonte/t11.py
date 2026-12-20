import re
s=open('/home/claude/soak.py').read();i=s.index("with sync_playwright() as p:");exec(s[:i])
ok=lambda n,c,x='':print('OK ' if c else 'FALHA',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1280,'height':800});errs=[];g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300]));g.route(re.compile('^https://'),sf);open('/tmp/s11.html','w').write(open('/home/claude/precontable.html').read().replace('window.__q={','window.__act=activate;window.__q={'));g.goto('file:///tmp/s11.html');g.set_default_timeout(9000);W=g.wait_for_timeout
    g.click('#top [data-a=mesa]');g.click('#c0 [data-do=cmdr]');g.wait_for_selector('#cqq');W(200);g.screenshot(path='c1.png');n=g.locator('#dlg .pk').count();names=g.locator('#dlg .pk').evaluate_all('l=>l.map(e=>e.dataset.a)');print(n,names[:6])
    old=g.evaluate("JSON.stringify([__q.pre('p:Federation Fleet').cmd,__q.pre('p:Federation Fleet').list.length])");g.locator('#dlg .pk').nth(1).click();W(150);g.screenshot(path='c2.png');sel=g.locator('#dlg .pk.on').evaluate_all('l=>l.map(e=>e.dataset.a)');g.click('[data-do=cqok]');W(300);new=g.evaluate("JSON.stringify([__q.pre('p:Federation Fleet').cmd,__q.pre('p:Federation Fleet').list.length])");ok('trocou',old!=new and sel[0] in new,(old,new));ok('cartao mostra',sel[0] in g.inner_text('#c0'))
    g.screenshot(path='c3.png');g.click('#start');g.wait_for_selector('#ctl [data-do=keep]');cm=g.evaluate("__q.S.pl[0].cmd.map(i=>__q.D(__q.S.cards[i]).n)");tot=g.evaluate("__q.S.pl[0].lib.length+__q.S.pl[0].hand.length+__q.S.pl[0].cmd.length");ok('joga com ele',cm==sel and tot==100,(cm,tot))
    g.evaluate('__q.speed=20');t=0
    import time;t0=time.time();nw=False
    while time.time()-t0<80:
        if not nw and g.locator('#ctl [data-do=news]').count() and not g.evaluate("document.getElementById('dlg').open"):
            g.click('#ctl [data-do=news]');W(100);g.screenshot(path='c4.png');ok('o que aconteceu',g.locator('#dlg .nw li').count()>1);g.click('#dlg [data-do=close]');nw=True
        if g.evaluate(AP)=='over':break
        W(15)
    W(1300);g.screenshot(path='c5.png');ok('resumo no fim',g.locator('#dlg svg.lh').count()==1 and g.locator('#dlg [data-do=rematch]').count()==1);g.click('#dlg [data-do=rematch]');g.wait_for_selector('#ctl [data-do=keep]');ok('revanche',g.evaluate("__q.S.turn")==0 and g.evaluate("__q.S.pl[0].cmd.map(i=>__q.D(__q.S.cards[i]).n)")==sel)
    g.click('#bar [data-do=more]');W(150);g.click('#dlg [data-do=quit1]');W(200);g.click('#top [data-a=mesa]');g.click('[data-do=rndq]');g.click('[data-do=rnd][data-a=ano]');W(200);ok('sorteio',len(set(g.evaluate("[0,1,2,3].map(i=>document.getElementById('d'+i).value)")))==4)
    g.evaluate("localStorage.setItem('x','1')");print('ERR',errs[:3]);b.close()
