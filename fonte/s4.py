from shot import *
from s2x import FILL
def f(g,W):
    start(g,W);g.evaluate(FILL);W(400);g.mouse.move(700,500);g.keyboard.press('v');W(300);g.screenshot(path='k1.png')
    g.select_option('#zt','Creature');g.fill('#zq','a');W(150);g.hover('#dls button:nth-child(3)');W(150);n=g.inner_text('#dls button:nth-child(3)');g.click('#dls button:nth-child(3)');W(150);g.hover('#menu .mh:has-text("Mover")');W(150);g.screenshot(path='k2.png');h=g.evaluate('__q.S.pl[0].hand.length');g.click('#menu [data-m=zhand]');W(300);g.screenshot(path='k3.png');print(n,h,g.evaluate('[__q.S.pl[0].hand.length,document.getElementById("dlg").open,document.getElementById("zt")?.value,document.getElementById("zq")?.value]'))
    if g.evaluate('document.getElementById("dlg").open'):g.mouse.click(300,300)
    W(150);print('fechou',not g.evaluate('document.getElementById("dlg").open'));g.keyboard.press('Shift+G');W(200);g.screenshot(path='k4.png')
run(f,1568,744)
