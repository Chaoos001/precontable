from shot import *
def f(g,W):
    start(g,W);g.evaluate("()=>{const S=__q.S,c=S.cards[S.pl[0].lib[0]];const b=__q.DB[c.k];b.tk=[['Soldier','ab12'],['Clue','cd34'],['Dragon','ef56']];__q.draw_()}");W(200);g.mouse.move(700,500);g.keyboard.press('n');W(400);g.screenshot(path='k1.png')
    g.click('[data-do=ntn][data-a="1"]');g.click('[data-do=ntn][data-a="1"]');g.click('#ntt');g.click('#ntg [data-a="u:0"]');W(300);print('tesouros',g.evaluate("[__q.S.pl[0].bf.length,__q.S.pl[0].bf.every(i=>__q.S.cards[i].tap)]"));g.screenshot(path='k2.png')
    g.keyboard.press('n');W(200);g.fill('#ntq','dragon');W(900);g.screenshot(path='k3.png');g.fill('#ntq','');g.click('.ntd summary');g.fill('#tn','Teste');g.fill('#tp','5/5');g.fill('#tka','flying, haste');g.click('[data-a="m:"]');W(300)
    print(g.evaluate("(()=>{const c=__q.S.cards[__q.S.pl[0].bf.at(-1)];return [__q.D(c).n,__q.pow(c),__q.has(c,'Flying')]})()"));g.keyboard.press('n');W(200);g.click('#ntg [data-a^="i:"]');W(500);g.screenshot(path='k4.png');print(g.evaluate("__q.S.pl[0].bf.length"))
run(f,1568,744)
