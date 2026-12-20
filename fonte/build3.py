s=open('/home/claude/precontable-base.html').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:90]
    s=s.replace(a,b,n) if n else s.replace(a,b)
r("/* site */",""".num .go{flex:none}.btn{display:inline-flex;align-items:center;min-height:40px;border-radius:10px;padding:8px 14px;background:var(--turq);color:var(--ink);font-weight:700;text-decoration:none}.chat{max-height:240px;overflow:auto;margin-bottom:12px}.chat p{margin:0 0 6px;color:var(--bone);overflow-wrap:anywhere}.box p{color:var(--soft)}
/* site */""")
r('<main class="pg" id="p-historico" hidden></main>','<main class="pg" id="p-historico" hidden></main><main class="pg" id="p-online" hidden></main><main class="pg" id="p-conta" hidden></main>')
r("['mesa','Nova partida'],","['mesa','Contra bots'],['online','Jogar online'],")
r("['historico','Histórico']]","['historico','Histórico'],['conta','Conta']]")
r("$('top').innerHTML='<b>Precontable</b>'+","topBar();")  if False else None
i=s.index(" $('top').innerHTML='<b>Precontable</b>'");j=s.index("join('');",i)+len("join('');")
bar=s[i:j];s=s[:i]+" topBar();"+s[j:]
r("function go(p){","function topBar(){const p=cur;"+bar.strip().replace("${t}</button>","${k==='conta'&&NICK?esc(NICK):t}</button>")+"}\nfunction go(p){if(p!=='online'&&p!=='mesa'&&!$('game').hidden)$('game').hidden=true;")
r("/* ---------- preparar ---------- */",open('/home/claude/online.js').read()+"/* ---------- preparar ---------- */")
# montagem compartilhada
a=s.index(" S={n:0,cards:{}");b=s.index(" const h=S.pl.findIndex(p=>!p.bot);if(h<0)")
blk=s[a:b]
s=s[:a]+" build(all,lists,$('mode').value,life);\n"+s[b:]
blk=blk.replace("Math.random()*n|0","Math.random()*all.length|0").replace("$('mode').value==='duo'","mode==='duo'")
r("$('start').onclick=async()=>{","function build(all,lists,mode,life){"+blk.strip()+"return S}\n$('start').onclick=async()=>{if(ROOM)roomLeave(false);")
r("$('resume').onclick=()=>{","$('resume').onclick=()=>{if(ROOM)roomLeave(false);")
# ganchos na partida
r("function draw_(){if(!S)return;record();","function draw_(){if(!S)return;if(NET){S.view=NET.seat;S.cover=false}record();netCommit();")
r("LS.set('save',{S,db:used()});loop()","if(!NET)LS.set('save',{S,db:used()});loop()")
r("S&&LS.set('save',S.over?null:{S,db:used()});","if(NET){$('game').hidden=true;$('stack').hidden=true;$('toast').hidden=true;$('zoom').hidden=true;return go('online')}S&&LS.set('save',S.over?null:{S,db:used()});")
r("||paused||S.mull","||(NET?S.hold||!driver():paused)||S.mull")
r("{n:p.name,k:S.dk?.[i]||'',b:p.bot,","{n:p.name,k:S.dk?.[i]||'',b:NET?i!==NET.seat:p.bot,")
r("pause(){paused=!paused;draw_()}","pause(){if(NET)return act(()=>{S.hold=S.hold?null:P(S.view).name});paused=!paused;draw_()}")
r("""<button data-do="pause" class="${paused?'on':''}">${paused?'Retomar bots':'Pausar bots'}</button>""","""${NET?`<button data-do="chat">Conversa${ROOM?.unread?' (nova)':''}</button>${S.pl.some(p=>p.bot)?`<button data-do="pause" class="${S.hold?'on':''}">${S.hold?'Retomar bots':'Pausar bots'}</button>`:''}`:`<button data-do="pause" class="${paused?'on':''}">${paused?'Retomar bots':'Pausar bots'}</button>`}""")
r("Turno ${S.turn}: ${esc(P(S.act).name)}</span>`","${NET&&ROOM?.conn===false?'Sem conexão. ':''}Turno ${S.turn}: ${esc(P(S.act).name)}</span>`")
r("if(S.over)h=`<p><strong>Vitória","const nh=NET?netCtl(B):null;if(nh!=null)h=nh;else if(S.over)h=`<p><strong>Vitória")
r("${paused?'Bots pausados. Responda e retome.'","${(NET?S.hold:paused)?'Bots pausados. Responda e retome.'")
r("${B('pause',paused?'Retomar bots':'Pausar e responder',paused)}","${B('pause',(NET?S.hold:paused)?'Retomar bots':'Pausar e responder',NET?S.hold:paused)}")
r("""'Mão '+p.hand.length}""","""'Mão '+p.hand.length}${NET&&!p.bot&&!p.out&&!alive1(i)?' · caiu':''}""")
r("act(()=>{const nx=S.pl.findIndex","if(NET)return act(()=>{p.kept=true;if(S.pl.every(q=>q.bot||q.kept))deal()});act(()=>{const nx=S.pl.findIndex")
r("function blockD(){const i=S.pend.need[0]","function blockD(){const i=NET?NET.seat:S.pend.need[0]")
r("S.pend.need.shift();nextBlock()});$('dlg').close();if(S.pend?.need.length&&!S.cover)blockD()","if(!S.pend)return false;S.pend.need=NET?S.pend.need.filter(x=>x!==NET.seat):S.pend.need.slice(1);nextBlock()});$('dlg').close();if(S.pend?.need.length&&!S.cover&&!NET)blockD()")
r("""<button data-do="concede" data-a="${i}">Tirar da partida</button>""","""${NET&&i!==NET.seat&&alive1(i)?'':`<button data-do="concede" data-a="${i}">${NET&&i===NET.seat?'Desistir da partida':'Tirar da partida'}</button>`}""")
r("<button data-do=\"go\" data-a=\"mesa\">Nova partida</button>${sv?","<button data-do=\"go\" data-a=\"mesa\">Jogar contra bots</button><button data-do=\"go\" data-a=\"online\">Jogar com amigos</button>${sv?")
r("Commander para quatro, na sua tela</h1><p>${PD.length} precons oficiais, bots para completar a mesa e duplas 2x2 para treinar.</p>","Commander para quatro, na sua tela</h1><p>Chame os amigos para uma sala online ou treine contra bots. São ${PD.length} precons oficiais.</p>")
r("<h1>Nova partida</h1>","<h1>Partida contra bots</h1>")
r("seats();go('inicio');","seats();go(/^#sala-/i.test(location.hash)?'online':'inicio');if(LS.get('acct'))fb().catch(()=>{});")
r("window.__q={get S(){return S},","window.__q={get NET(){return NET},get ROOM(){return ROOM},get S(){return S},")
r("permitido pela <a","permitido pela <a")
r("<footer id=\"foot\">","<footer id=\"foot\"><a href=\"#\" data-do=\"priv\">Privacidade</a>. ")
r("if(b){if(!$('menu').hidden)closeMenu();","if(b){if(b.tagName==='A')e.preventDefault();if(!$('menu').hidden)closeMenu();")
open('/home/claude/precontable.html','w').write(s)
