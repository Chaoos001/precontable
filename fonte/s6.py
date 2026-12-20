from shot import *
def f(g,W):
    start(g,W);g.click('#bar [data-do=more]');W(300);g.screenshot(path='k1.png');g.click('#dlg [data-do=side1]') if g.locator('#dlg [data-do=side1]').count() else 0;W(200);print('segue lateral',g.evaluate("document.getElementById('dlg').className"));g.click('#dlg [data-do=again]');W(150);g.screenshot(path='k2.png');t=g.evaluate('__q.S.g0');g.click('#dlg [data-do=again]');g.wait_for_selector('#ctl [data-do=keep]',timeout=20000);print('recomecou',g.evaluate('__q.S.g0')!=t);g.click('#ctl [data-do=keep]');W(300)
    g.click('#bar [data-do=more]');g.click('#dlg [data-do=giveup]');g.click('#dlg [data-do=giveup]');W(400);print('fora',g.evaluate('__q.S.pl[0].out'));g.screenshot(path='k3.png')
    g.evaluate("document.getElementById('dlg').close()");g.click('#bar [data-do=more]');W(200);g.click('#dlg [data-do=look]');W(200);g.screenshot(path='k4.png')
run(f,1568,744)
