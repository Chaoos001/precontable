p='/home/claude/precontable.html';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:110]
    s=s.replace(a,b,n)
def fn(name,new):
    global s
    i=s.index('\nfunction '+name+'(')+1;j=s.index('\n',i)
    while s[j+1]==' ':j=s.index('\n',j+1)
    s=s[:i]+new+s[j:]
r("/* site */",""".pk{background:none;padding:0;width:calc(var(--cw) + 8px);display:grid;gap:6px;justify-items:center;font-size:13px;align-content:start}.pk .card{pointer-events:none}body #stack{left:50%;right:auto;top:50%;transform:translateX(-50%);width:auto;max-width:min(620px,94vw);display:flex;gap:16px;align-items:center;--cw:150px;box-shadow:0 18px 60px #000c;border:2px solid var(--turq)}body #stack[hidden]{display:none}body #stack.min .skc,body #stack.min .why{display:none}.skm{justify-self:start;font-size:12px;padding:5px 10px;min-height:0}.skc{display:flex;padding-left:110px}.ski{margin-left:-110px;opacity:.75}.ski.top{opacity:1;position:relative;z-index:2}.ski.top .card{outline:3px solid var(--turq)}.skt{display:grid;gap:6px;max-width:270px}.skw{font-size:13px;color:var(--turq)}@media(max-width:820px){body #stack{width:min(360px,94vw);--cw:88px;gap:10px;padding:8px}.skc{flex:none}.skt{flex:1;min-width:0}.why{max-height:96px!important}.skc{padding-left:64px}.ski{margin-left:-64px}.skt{font-size:13px}}
#stack .why{font-size:14px;margin:8px 0 0;font-weight:400;background:var(--mat);border-radius:8px;padding:8px;max-height:150px;overflow:auto}
.mb{width:60px;height:60px;border-radius:50%;color:#1d0812;font-weight:800;font-size:22px;padding:0}.mp{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;color:#1d0812;font:800 13px Rubik,sans-serif}
#pool{display:flex;flex-wrap:wrap;gap:4px;align-items:center;background:var(--mat);border-radius:10px;padding:5px 8px;min-height:0;width:100%;justify-content:flex-start}#pool span{display:flex;align-items:center;gap:3px;font-weight:700}
.field{position:relative}.card.card.free{position:absolute;margin:0!important;translate:-50% -50%}.card.ghost{position:fixed;z-index:90;pointer-events:none;opacity:.92;box-shadow:0 14px 30px #000b;transition:none}.ghost.tap{transform:rotate(90deg) scale(.8)}.card.from{opacity:.3}#mine .card,.opp .card{touch-action:none}#hand .card{touch-action:pan-x}
.un{position:absolute;z-index:2;top:-5px;right:-5px;width:20px;height:20px;border-radius:10px;background:var(--hit);color:var(--ink);font:800 13px/20px Rubik,sans-serif;text-align:center}.att{position:absolute;z-index:2;left:0;right:0;bottom:22%;background:#1d0812e0;color:var(--bone);font-size:11px;text-align:center;padding:1px 3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#clk{font-weight:400;font-size:14px;color:var(--soft);margin-left:10px;font-variant-numeric:tabular-nums}.mo{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin-top:12px}.mo button{display:flex;justify-content:space-between;align-items:center}kbd{font:600 13px Rubik,sans-serif;background:var(--deep);border-radius:6px;padding:2px 7px}
#side{position:fixed;right:0;top:54px;bottom:200px;width:250px;z-index:25;background:var(--deep);padding:12px;overflow:auto;font-size:13px;border-radius:14px 0 0 14px}#side p{margin:0 0 7px;color:var(--soft);overflow-wrap:anywhere}#side p.t{color:var(--turq);font-weight:700;margin-top:10px}
.nm[data-do]{background:none;padding:0;text-align:left;min-height:0;cursor:pointer}.opp.foc{--cw:78px}.bad{display:inline-block;background:var(--bone);color:var(--ink);border-radius:6px;padding:0 5px;margin-left:5px;font-size:12px;font-weight:700}
/* site */""")
r("/* ---------- online: contas",open('/home/claude/trig.js').read()+open('/home/claude/drag.js').read()+open('/home/claude/tools.js').read()+open('/home/claude/extra.js').read()+open('/home/claude/ui.js').read()+"/* ---------- online: contas")
for f in('resolve','sources','cost','pay'):fn(f,'')
r("const pow=c=>Math.max(0,(parseInt(D(c).p)||0)+(c.pp||0)),tou=c=>(parseInt((D(c).p||'').split('/')[1])||0)+(c.pp||0);","const pow=c=>Math.max(0,(parseInt(D(c).p)||0)+(c.pp||0)+(c.eot?.p||0)+buff(c).p),tou=c=>(parseInt((D(c).p||'').split('/')[1])||0)+(c.pp||0)+(c.eot?.t||0)+buff(c).t;")
r("const has=(c,k)=>(D(c).kw||[]).includes(k);","const has=(c,k)=>(D(c).kw||[]).includes(k)||!!c.eot?.kw.includes(k)||!!c.kwc?.includes(k)||buff(c).kw.includes(k);")
# mover
r("const c=C(id),w=pull(id);if(!w)return;","const c=C(id),w0=where(id);if(!w0)return;const off=w0[1]==='bf'&&z!=='bf',host=off?P(w0[0]).bf.concat(...S.pl.map(p=>p.bf)).filter(b=>C(b)?.at===id):[],cre=off&&is(c,'Creature'),w=pull(id);")
r("if(w[1]!=='bf'||z!=='bf'){for(const k of ['tap','pp','ct','dmg',","const snap=off?{...c}:null;if(w[1]!=='bf'||z!=='bf'){for(const k of ['eot','holds','lt','seen','at','lu','goad','mn','lki','back','tap','pp','ct','dmg',")
r("'an','f','dt'])delete c[k]}","'an','dt'])delete c[k]}if(z!=='bf'){delete c.f;delete c.xy;delete c.zi}") if "'an','f','dt'])delete c[k]}" in s else r("if(z!=='bf')delete c.f;","if(z!=='bf'){if(w[1]!=='stack'&&z!=='stack')delete c.f;delete c.xy;delete c.zi}")
r(" if(c.tok&&z!=='bf'){delete S.cards[id];return}\n if(bottom)P(i)[z].unshift(id);else P(i)[z].push(id)}",""" const after=()=>{if(!off)return;for(const h of snap.holds||[])if(C(h)&&where(h)?.[1]==='ex'){say(D(C(h)).n+' voltou ao campo');move(h,C(h).o,'bf')}for(const b of new Set(host)){const a=C(b);if(!a)continue;if(isAura(a))move(b,a.o,'gy');else delete a.at}const x={c:snap,p:w[0],host};fire('leave',x);if(z==='gy'||(c.cmd&&z==='cmd'&&z0!=='cmd')){fire('gy',x);if(cre)fire('die',x)}};
 if(c.tok&&z!=='bf'){delete S.cards[id];return after()}
 if(bottom)P(i)[z].unshift(id);else P(i)[z].push(id);after();if(w[1]==='hand'&&z==='gy')fire('disc',{c,p:w[0]});if(z==='bf'&&w[1]!=='bf'&&C(id)){if(D(c).t.includes('Planeswalker'))c.ct=parseInt(D(c).ly)||0;fire('enter',{c,p:i});lore(c,i);warnU(c,i)}}
const warnU=(c,i)=>{const u=unk(D(c));if(u.length&&!P(i).bot&&!S.mull)toast(`${D(c).n} tem um gatilho que a mesa não percebe sozinha. Ela ganhou um “!”: quando acontecer, abra o menu da carta e clique em Disparar.`)};""")
r(" if(c.cmd&&(z==='gy'||z==='ex')&&w[1]!=='cmd')"," const z0=z;if(c.cmd&&(z==='gy'||z==='ex')&&w[1]!=='cmd')")
r("move(id,i,'hand')}}\nfunction lose","move(id,i,'hand');if(!S.mull){P(i).dw=(P(i).dw||0)+1;fire('draw',{p:i,n:P(i).dw})}}}\nfunction lose")
# conjurar
r("function cast(i,id,free){","function cast(i,id,free,o={}){")
r("if(P(i).landed&&!free)","if(P(i).landed&&P(i).xl&&!free){P(i).xl--;P(i).landed=false}if(P(i).landed&&!free)")
r("P(i).landed=true;move(id,i,'bf');c.sick=false;if(/enters tapped\\./.test(D(c).x))c.tap=true;say(`${P(i).name} baixou ${D(c).n}`);return true}","const e=entry(i,c);let tap=e.tap||o.tap;if(P(i).bot&&e.ask){if(e.ask==='reveal'){if(e.opts.length)o={rev:e.opts[0]};else tap=true}else if(P(i).life>12)o={pay:e.n};else tap=true}P(i).landed=true;say(`${P(i).name} baixou ${D(c).n}${tap?', virado':''}${o.rev?', revelando '+D(C(o.rev)).n:''}${o.pay?', pagando '+o.pay+' de vida':''}`);if(o.pay)lossL(i,o.pay);if(tap)c.tp0=1;move(id,i,'bf');c.sick=false;if(tap)c.tap=true;delete c.tp0;return true}")
r("s.forEach(x=>x.tap=true)}","spend(i,s)}")
r("c.by=i;say(`${P(i).name} conjurou ${D(c).n}`);return true}","if(P(i).bot){const a=addCost(D(c));if(a?.k==='disc')discardN(i,a.n,c)}c.by=i;S.pass=[];(P(i).cl??=[]).push(id);say(`${P(i).name} conjurou ${D(c).n}`);fire('cast',{c,p:i});return true}")
# turno
r("function begin(i){S.turn++;","function begin(i){S.turn++;S.t0=Date.now();S.g0??=S.t0;S.evn=(S.evn||0)+1;S.round=S.turn===1?1:(S.round??Math.ceil((S.turn-1)/S.pl.length))+(S.wrap?1:0);S.wrap=false;for(const q of S.pl){q.dw=0;q.cl=[]}P(i).xl=0;for(const id of P(i).bf){delete C(id).mn;if(C(id).tap)fire('untap',{c:C(id),p:i})}")
r("C(id).tap=false;C(id).sick=false}say(`Turno ${S.turn}: ${p.name}`);draw(i);\n if(!p.bot&&S.view!==i&&!S.over){S.cover=true;S.view=i}if(!alive(i)&&!S.over)endTurn()}","C(id).tap=false;C(id).sick=false}say(`Turno ${S.round}: vez de ${p.name}`);S.pass=S.stack.length?S.pass:[];S.pdraw=true;S.ending=false;if(!p.bot&&S.view!==i&&!S.over){S.cover=true;S.view=i}fire('upkeep',{p:i});if(!S.stack.length)settle()}")
r("function endTurn(){for(const id in S.cards){const c=C(id);delete c.dmg;delete c.an;delete c.dt}","function endTurn(){if(S.over)return;emptyPools();S.ph=3;S.ending=true;if(!P(S.act).out){if(S.mon===S.act){draw(S.act);say(`${P(S.act).name} comprou por ser o monarca`)}fire('end',{p:S.act})}if(!S.stack.length&&!S.todo?.length){S.ending=false;finishEnd()}}\nfunction finishEnd(){emptyPools();for(const id in S.cards){const c=C(id);delete c.dmg;delete c.an;delete c.dt;delete c.eot;if(c.goad===S.act)delete c.goad}")
r("do i=(i+1)%S.pl.length;while(P(i).out);begin(i)","do{i=(i+1)%S.pl.length;if(i===(S.first??0))S.wrap=true}while(P(i).out);begin(i)")
# combate
r("if(!has(C(id),'Vigilance'))C(id).tap=true;","if(!has(C(id),'Vigilance')){C(id).tap=true;fire('tap',{c:C(id),p:S.act})}")
r("const def=[...new Set(Object.values(S.att))];S.pend=","S.evn=(S.evn||0)+1;for(const id of ids)fire('attack',{c:C(id),p:S.act,t:S.att[id]});if(ids.length)fire('attackp',{p:S.act,ids});const def=[...new Set(Object.values(S.att))];S.pend=")
r(" damage();S.pend=null;"," if(S.stack.length||S.todo?.length)return;if(!S.pend.bf){S.pend.bf=1;const bl=S.pend.bl;for(const b in bl)if(C(b)&&where(b)?.[1]==='bf')fire('block',{c:C(b),p:where(b)[0]});for(const a of new Set(Object.values(bl)))if(C(a)&&where(a)?.[1]==='bf')fire('blocked',{c:C(a),p:S.act});if(S.stack.length)return}\n S.evn=(S.evn||0)+1;damage();S.pend=null;emptyPools();")
r("if(!S.over)S.ph=2;","if(!S.over){S.ph=2;fire('main2',{p:S.act})}")
r("say(`${D(X).n} causou ${n} em ${P(t).name}`)}","say(`${D(X).n} causou ${n} em ${P(t).name}`);if(S.mon===t){S.mon=own;say(`${P(own).name} é o monarca`)}fire('dmg',{c:X,p:own,t,n,cb:1});fire('loss',{p:t,n})}")
r("if(has(X,'Deathtouch'))C(t).dt=true}","if(has(X,'Deathtouch'))C(t).dt=true;fire('hurt',{c:C(t),p:where(t)[0],n});fire('dmgc',{c:X,p:own,n})}")
r("if(has(X,'Lifelink'))P(own).life+=n}","if(has(X,'Lifelink'))gain(own,n)}")
r("next(){act(()=>{S.ph++})}","next(){act(()=>{emptyPools();S.ph++;if(S.ph===1)fire('combat',{p:S.act});if(S.ph===2)fire('main2',{p:S.act})})}")
r("if(S.ph===2)return endTurn();S.ph=1;return}","if(S.ph===2)return endTurn();S.ph=1;fire('combat',{p:i});return}")
r("else S.ph=2;return}\n endTurn()}","else{S.ph=2;fire('main2',{p:i})}return}\n endTurn()}")
fn('loop',"""function loop(){clearTimeout(timer);prio();if(S?.todo?.length){setTimeout(todo);return}if(!S||S.over||(NET?S.hold||!driver():paused)||S.mull||S.cover||$('dlg').open||!$('menu').hidden||dg?.g)return;const go=(f,t)=>timer=setTimeout(()=>{if(dg?.g)return loop();S.evn=(S.evn||0)+1;f();check();settle();draw_()},t);
 if(S.stack.length){const w=waiting(),b=w.find(i=>P(i).bot);if(b!=null)return go(()=>botPass(b),Math.min(350,speed/3));if(!w.length&&P(C(S.stack.at(-1)).by).bot)go(()=>resolve(),speed);return}
 if(S.pend?.need.length||!P(S.act).bot)return;go(botStep,speed)}""")
r("const r=f();if(r!==false){","S.evn=(S.evn||0)+1;const r=f();if(r!==false&&S){")
r("if(undo.length>60)undo.shift()}check();draw_()}","if(undo.length>60)undo.shift()}if(!S)return;check();settle();draw_()}")
r("function act(f){","function act(f){if(NET)NET.me=Date.now();")
r("if(NET&&S&&!P(S.act).bot)toast(","if(NET&&Date.now()-(NET.me||0)<2500)toast(")
# painel da pilha e controles
r("const nh=NET?netCtl(B):null;","const td=S.todo?.[0],nh=!S.over&&!S.cover&&!S.mull&&td&&(NET&&td.p!==v)?`<p>Esperando ${esc(P(td.p).name)} escolher.</p>`:!S.over&&!S.cover&&!S.mull&&S.stack.length&&!P(v).out?stCtl(B):NET?netCtl(B):null;")
r("cardH(id,{can:S.act===v&&!S.mull&&(is(C(id),'Land')?!me.landed:!!pay(v,id))})","cardH(id,{can:!S.mull&&((S.stack.length||S.act!==v)?quick(id)&&!!pay(v,id):is(C(id),'Land')?!me.landed||!!me.xl:!!pay(v,id))})")
r("!/can't be blocked(\\.|$)/m.test(D(a).x)","!/can't be blocked(\\.|$)/m.test(D(a).x)&&!has(a,'Unblockable')")
r("function damage(){","function damage(){if(S.fog===S.turn)return;")
r("if(S.over)return;let i=S.act;","if(S.over)return;for(const q of S.pl)for(const id of[...q.bf]){const b=C(id);if(b.back!=null){const z=b.back;delete b.back;if(P(z)&&!P(z).out){pull(id);P(z).bf.push(id)}}}if(S.xt>0&&!P(S.act).out){S.xt--;return begin(S.act)}let i=S.act;")
r("fire('end',{p:S.act})}","fire('end',{p:S.act});if(S.dl){const l=S.dl;delete S.dl;for(const id of l)if(C(id)&&where(id)?.[1]==='ex'){say(D(C(id)).n+' voltou ao campo');move(id,C(id).o,'bf')}}}")
r("q.dw=0;q.cl=[]}","q.dw=0;q.cl=[];q.oa=0;q.gn=0}")
r("function declare(){const ids=Object.keys(S.att);","function declare(){const ids=Object.keys(S.att);P(S.act).oa=new Set(Object.values(S.att)).size;")
r("for(const id of p.bf){C(id).tap=false;C(id).sick=false}","for(const id of p.bf){if(C(id).stun>0)C(id).stun--;else C(id).tap=false;C(id).sick=false}")
r("cre=off&&is(c,'Creature'),w=pull(id);","cre=off&&is(c,'Creature'),w=pull(id);if(cre&&z==='gy')S.cd=S.turn;if(off){delete c.stun;delete c.kwc}")
# barra enxuta
i=s.index("<button data-do=\"token\">Criar ficha</button>");j=s.index("<button data-do=\"quit\">Sair</button>",i)
s=s[:i]+"<button data-do=\"log\">Registro</button><button data-do=\"more\">Mais</button>"+s[j:]
r("Turno ${S.turn}: ${esc(P(S.act).name)}</span>`","Turno ${S.round??Math.max(1,Math.ceil(S.turn/S.pl.length))}: vez de ${esc(P(S.act).name)}<span id=\"clk\"></span></span>`")
r("d:Date.now(),t:S.turn,","d:Date.now(),t:S.round||S.turn,")
# oponentes: nome abre em foco e mostra comandante
r("""<div class="nm">${esc(p.name)}<small>${p.out?""","""<button class="nm" data-do="focus" data-a="${i}" title="Ampliar esta mesa">${esc(p.name)}${badges(i)}<small>${p.out?""")
r("""${p.poison?' · Veneno '+p.poison:''}</small></div>${zb(i,'cmd','Com.')}""","""${p.poison?' · Veneno '+p.poison:''}</small></button>${zb(i,'cmd','Com.')}""")
r("""<section class="opp ${S.act===i?'act':''}""","""<section class="opp ${foc===i?'foc':''} ${S.act===i?'act':''}""")
r(" $('mine').className="," $('opps').style.gridAutoColumns=foc>=0&&foc!==v&&innerWidth>820?'unset':'';$('opps').style.gridTemplateColumns=foc>=0&&foc!==v&&innerWidth>820?[...Array(n-1)].map((_,k)=>(v+k+1)%n===foc?'2.4fr':'1fr').join(' '):'';\n $('mine').className=")
r("""<div class="nm">${esc(me.name)}<small>""","""<div class="nm">${esc(me.name)}${badges(v)}<small>""")
r("""aria-label="Sua vida">${me.life}</button>`;""","""aria-label="Sua vida">${me.life}</button><button id="pool" data-do="mana" aria-label="Reserva de mana">${poolN(v)?MC.filter(k=>pool(v)[k]).map(k=>`<span><i class="mp" style="background:${MCOL[k]}">${k}</i>${pool(v)[k]}</span>`).join(''):'<small>Mana: 0</small>'}</button>`;let sd=$('side');if(LS.get('side')&&innerWidth>820){if(!sd){sd=document.createElement('aside');sd.id='side';$('game').append(sd)}sd.innerHTML=[...S.log].reverse().slice(0,80).map(x=>`<p class="${/^Turno/.test(x)?'t':''}">${esc(x)}</p>`).join('')}else sd?.remove();""")
r("const zb=(i,z,t)=>","const badges=i=>{const p=P(i);return`${S.mon===i?'<span class=\"bad\">Monarca</span>':''}${p.en?`<span class=\"bad\">Energia ${p.en}</span>`:''}${p.xp?`<span class=\"bad\">Exp. ${p.xp}</span>`:''}${poolN(i)&&i!==S.view?`<span class=\"bad\">Mana ${poolN(i)}</span>`:''}`};\nconst zb=(i,z,t)=>")
# cartas: posição livre, anexos, aviso de gatilho
r("if(c.cmd)cl.push('cmd');","if(c.cmd)cl.push('cmd');const fr=o.bf&&!o.still&&c.xy;if(fr)cl.push('free');const fy=fr?(o.flip?100-c.xy[1]:c.xy[1]):0;")
r("""draggable="${!o.still}" tabindex""","""draggable="false" tabindex""")
r("""'#9aa0a6')}"><div class="tx">""","""'#9aa0a6')}${fr?`;left:${c.xy[0]}%;top:${fy}%;z-index:${3+(c.zi||0)%900}`:''}"><div class="tx">""")
r("""${c.ct?`<span class="ct">${c.ct}</span>`:''}</div>`}""","""${c.ct?`<span class="ct">${c.ct}</span>`:''}${o.bf&&unk(d).length?'<span class="un" title="Tem gatilho para disparar à mão">!</span>':''}${o.bf&&c.at&&C(c.at)?`<span class="att">em ${esc(D(C(c.at)).n)}</span>`:c.cmd&&c.tax&&!o.bf?`<span class="att">Taxa +${2*c.tax}</span>`:''}</div>`}""")
r("cr=cs.filter(c=>is(c,'Creature')),ld=","free=cs.filter(c=>c.xy),cs0=cs.filter(c=>!c.xy),cr=cs0.filter(c=>is(c,'Creature')),ld=")
r("ld=cs.filter(c=>!is(c,'Creature')&&is(c,'Land'))","ld=cs0.filter(c=>!is(c,'Creature')&&is(c,'Land'))")
r("ot=cs.filter(c=>!cr.includes(c)&&!ld.includes(c));","ot=cs0.filter(c=>!cr.includes(c)&&!ld.includes(c));")
r("${ot.map(c=>cardH(c.id,{bf:1})).join('')}${lands}</div></div>`}","${ot.map(c=>cardH(c.id,{bf:1})).join('')}${lands}</div>${free.map(c=>cardH(c.id,{bf:1,flip:i!==S.view,can:atk&&is(c,'Creature')&&!c.tap&&haste(c)&&!has(c,'Defender')})).join('')}</div>`}")
# pilha no centro da mesa
i=s.index("function stack(){");j=s.index("\n",i)
s=s[:i]+'''function stack(){const st=$('stack');st.hidden=!S.stack.length;if(!S.stack.length)return;const n=S.stack.length,id=S.stack.at(-1),c=C(id),lab=x=>x.ab?'Habilidade':x.tr?'Gatilho':'Mágica',w=waiting();st.innerHTML=`<div class="skc">${S.stack.slice(-5).map((x,k,a)=>`<div class="ski ${k===a.length-1?'top':''}">${cardH(x,{still:1})}</div>`).join('')}</div><div class="skt"><strong>${lab(c)} de ${esc(P(c.by).name)}</strong><span>${esc(D(c).n)}${n>1?`, resolve primeiro (${n} na pilha)`:''}</span>${c.tr?`<p class="why">${esc(pretty(c))}</p>`:''}<span class="skw">${w.length?'Pode responder: '+w.map(i=>esc(P(i).name)).join(', '):'Todos passaram, vai resolver'}</span><button class="skm" data-do="stmin">${stMin===id?'Mostrar carta':'Minimizar'}</button></div>`;st.classList.toggle('min',stMin===id);const m=$('mine')?.getBoundingClientRect().top||innerHeight/2,h=st.offsetHeight;st.style.top=Math.max(56,m+14-h)+'px'}let stMin=null;'''+s[j:]
# clique
r("return w[0]===v?act(()=>{c.tap=!c.tap}):menu(id,e.clientX,e.clientY)}","return w[0]===v?void tapMana(id):menu(id,e.clientX,e.clientY)}")
r("if(S.act!==v&&!/Instant/.test(D(c).t)&&!has(c,'Flash'))return toast('Espere o seu turno para jogar essa carta.');act(()=>cast(v,id))}}","if((S.act!==v||S.stack.length)&&!quick(id))return toast(S.stack.length?'Resolva a pilha antes. Agora só dá para jogar mágicas instantâneas ou com lampejo.':'Espere o seu turno para jogar essa carta.');if(is(c,'Land'))return void playLand(v,id);castH(v,id)}}")
# menu da carta
r("b('copy','Criar ficha igual')","b('sac','Sacrificar')+b('copy','Criar ficha igual')")
r("m.innerHTML=`<h3>${esc(d.n)}</h3>`+(","const ab=acts(d).map((a,k)=>[a,k]).filter(([a])=>a.hand?w[1]==='hand':bf);m.innerHTML=`<h3>${esc(d.n)}</h3>`+ab.map(([a,k])=>b('act'+k,esc(a.eq||a.hand||a.crew?a.l:'Ativar: '+a.l+(a.e?' → '+a.e.replace(/~/g,d.n).slice(0,70):'')))).join('')+(bf?trigs(d).map((t,k)=>b('trg'+k,'Disparar: '+esc(t.c.startsWith('cap ')?'capítulo '+t.c.slice(4):t.c.replace(/~/g,d.n).slice(0,60)))).join(''):'')+(c.xy&&bf?b('noxy','Voltar ao lugar padrão'):'')+(")
r("const own=w[1]==='bf'?w[0]:c.o;\n act(()=>{if(a==='tap')c.tap=!c.tap;","const own=w[1]==='bf'?w[0]:c.o;if(a.startsWith('act'))return void activate(id,+a.slice(3));if(a==='cast')return void(is(c,'Land')?playLand(own,id):castH(own,id));if(a==='tap'&&w[0]===S.view)return void tapMana(id);\n act(()=>{if(a==='tap')c.tap=!c.tap;else if(a==='sac')sacf(id);else if(a==='noxy')delete c.xy;else if(a.startsWith('trg')){const t=trigs(D(c))[+a.slice(3)];pushT(c,own,t.e,{p:own})}")
r("P(own).bf.push(add(c.k,own,{d:c.d,tok:true,sick:true,f:c.f}))","tokenIn(own,{d:c.d,k:c.k})")
r("P(S.view).bf.push(add('',S.view,{tok:true,sick:true,d:{n,t:cre?'Token Creature':'Token Artifact',m:'',v:0,p:cre?p:'',kw:k?[k]:[],pr:'',x:k}}))","tokenIn(S.view,{n,p:cre?p:'',kw:k?[k]:[]})")
# exílio e cemitério: jogar dali pelo menu já existe; bots
r("function wants(i,id){const e=fx(C(id));if(!e)return false;","function wants(i,id){const c=C(id),ad=addCost(D(c));if(ad&&(ad.k!=='disc'||P(i).hand.length<ad.n+2))return false;const e=fx(c);if(!e){const x=clean(D(c)).split('\\n').filter(l=>!STR.test(l)).join(' '),q=plan(x);if(!q)return false;return q.every(z=>/^(draw|gain|search|tok|raise|plus|look|shuf|nada|opp|prolif|mon)$/.test(z.k))&&(!q.some(z=>z.k==='raise')||P(i).gy.length>2)&&(!q.some(z=>z.k==='plus')||P(i).bf.some(b=>is(C(b),'Creature')))&&P(i).hand.length<9}if(e.k==='counter')return false;")
r("let m;\n if(m=x.match(/(?:^|\\n)(Destroy|Exile) all creatures/))","let m;if(/(?:^|\\n)Counter target/.test(x))return{k:'counter'};\n if(m=x.match(/(?:^|\\n)(Destroy|Exile) all creatures/))")
r("!/Aura/.test(D(C(id)).t)&&(","!/Aura/.test(D(C(id)).t)&&addCost(D(C(id)))?.k!=='?'&&(")
# arrastar antigo sai
i=s.index("let drag=null;document.addEventListener('dragstart'");j=s.index("const clr=()=>",i);s=s[:i]+"const drag=null;"+s[j:]
i=s.index("document.addEventListener('dragover'");j=s.index("/* ---------- gatilhos",i) if s.find("/* ---------- gatilhos",i)>0 else s.index("\n\n",i);k=s.index("act(()=>{move(id,+i,k)})});",i)+len("act(()=>{move(id,+i,k)})});");s=s[:i]+s[k:]
s=s.replace("if(drag&&!C(drag))drag=null;","")
r("Math.abs(e.movementX)+Math.abs(e.movementY)>4","dg?.g")
# ajuda
i=s.index("<p><strong>Mão:</strong> clique para jogar.");j=s.index("<div class=\"acts\">${closeB}</div>`)}",i)
s=s[:i]+"""<p><strong>Jogar:</strong> clique numa carta da mão ou arraste para a mesa. Ela fica onde você soltar; para arrumar tudo, aperte O.<br><strong>Mana:</strong> clique num terreno para gerar mana na sua reserva, ou jogue direto que a mesa paga sozinha.<br><strong>Habilidades e gatilhos:</strong> botão direito na carta, ou segure no celular.<br><strong>Ampliar:</strong> clique no nome de um oponente.</p><p><strong>A mesa faz sozinha</strong> os gatilhos e efeitos que entende por inteiro. Quando o texto é complexo, ela para, mostra o texto e espera você aplicar. Cartas com “!” têm um gatilho que você dispara pelo menu.</p><p><strong>Responder:</strong> a mesa para quando você tem uma instantânea que pode pagar. Em Mais, dá para parar sempre.</p><p><strong>Bots</strong> usam criaturas, remoções, buscas, compras e anulações. Não usam auras nem habilidades ativadas.</p><h2>Atalhos</h2>${KEYS.map(([k,t])=>`<div class="line"><span>${t}</span><kbd>${k}</kbd></div>`).join('')}"""+s[j:]
# deck: mão de teste, cores e copiar lista
r("${closeB}</div><div class=\"curve\"","<button data-do=\"sample\" data-a=\"${esc(k)}\">Mão de teste</button><button data-do=\"copylist\" data-a=\"${esc(k)}\">Copiar lista</button>${closeB}</div><div id=\"smp\"></div>${colorS(ds)}<div class=\"curve\"")
r("function deckForm(n,t){","""const colorS=ds=>{const nd={},sr={};for(const d of ds){for(const x of (d.m||'').match(/[WUBRG]/g)||[])nd[x]=(nd[x]||0)+1;if(/Land/.test(d.t))for(const x of new Set(d.pr||''))if('WUBRG'.includes(x))sr[x]=(sr[x]||0)+1}const l=MC.slice(0,5).filter(x=>nd[x]);const tot=l.reduce((a,x)=>a+nd[x],0)||1;return l.length?`<h2>Cores</h2>${l.map(x=>`<div class="line"><span><i class="mp" style="background:${MCOL[x]}">${x}</i> ${MN[x]}</span><span>${Math.round(nd[x]/tot*100)}% dos símbolos, ${sr[x]||0} terrenos geram</span></div>`).join('')}<h2>Curva de mana</h2>`:''};
DO.sample=k=>{const l=precon(k),a=shuffle([...l.list]).slice(0,7);$('smp').innerHTML=`<h2>Mão de teste</h2><div class="grid">${a.map(n=>{const d=DB[key(n)]||{n};return`<div class="card" style="cursor:default"><div class="tx"><b>${esc(d.n)}</b></div>${d.i?`<img src="${esc(d.i)}" alt="">`:''}</div>`}).join('')}</div><p>${a.filter(n=>/Land/.test(DB[key(n)]?.t||'')).length} terrenos em 7 cartas. Clique em Mão de teste para outra.</p>`};
DO.copylist=async k=>{const l=precon(k),c=new Map();l.list.forEach(n=>c.set(n,(c.get(n)||0)+1));const t=`Commander\\n${l.cmd.map(n=>'1 '+n).join('\\n')}\\n\\nDeck\\n${[...c].map(([n,q])=>q+' '+n).join('\\n')}`;try{await navigator.clipboard.writeText(t);toast('Lista copiada. Dá para colar no Moxfield, Archidekt ou LigaMagic.')}catch{toast('O navegador não deixou copiar.')}};
function deckForm(n,t){""")
r('window.__q={','window.__q={pre:precon,DB,trigs,cond,plan,clean,acts,D,act,draw_,pow,tou,has,move,unk,full,')
r("const canBlock=(b,a)=>!b.tap&&","const canBlock=(b,a)=>!b.tap&&!prot(a,b)&&")
r("loop(){clearTimeout(timer);prio();","loop(){clearTimeout(timer);prio();auto();")
r("return w[0]===v?void tapMana(id)","return w[0]===v&&is(C(id),'Planeswalker')?menu(id,e.clientX,e.clientY):w[0]===v?void smartTap(id,e)")
r("pt&&(o.bf||!d.i)?","pt&&(o.bf||!d.i)&&!(o.bf&&d.t.includes('Planeswalker'))?")
r("${c.ct?`<span class=\"ct\">${c.ct}</span>`:''}","${c.ct?`<span class=\"ct${d.t.includes('Planeswalker')?' loy':''}\">${c.ct}</span>`:''}${o.bf&&c.pp?`<span class=\"pp\">${c.pp>0?'+':'−'}${Math.abs(c.pp)}</span>`:''}${o.bf?kwB(c):''}")
r("function cardH(id,o={}){","const kwB=c=>{if(!c.eot&&!c.kwc&&!is(c,'Creature'))return'';const own=D(c).kw||[],l=[...new Set([...(c.kwc||[]),...(c.eot?.kw||[]),...buff(c).kw])].filter(k=>!own.includes(k));if(c.stun)l.push('Atordoada '+c.stun);if(c.goad!=null)l.push('Incitada');return l.length?`<span class=\"kws\">${l.slice(0,4).map(k=>`<i>${esc(kwPt(k))}</i>`).join('')}</span>`:''};\nfunction cardH(id,o={}){")
r("/* site */",""".kws{position:absolute;left:2px;right:2px;top:34%;z-index:2;display:grid;gap:2px;justify-items:start;pointer-events:none}.kws i{font-style:normal;font-weight:700;font-size:10px;line-height:14px;background:var(--turq);color:#0a2422;border-radius:4px;padding:0 4px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pp{position:absolute;right:-3px;top:-3px;z-index:2;background:#1f7a3a;color:#fff;font-weight:800;font-size:12px;line-height:18px;border-radius:6px;padding:0 5px}.ct.loy{background:#111;color:#fff;left:auto;right:-3px;border:1px solid #fff;font-size:15px}.chk{display:flex;gap:8px;align-items:center;margin:0 0 12px}.chk input{width:auto}
/* site */""")
r("b('p1','Marcador +1/+1')","b('kwm','Dar habilidade ou proteção')+b('p1','Marcador +1/+1')")
r("if(a.startsWith('act'))return void activate","if(a==='kwm')return DO.kw();if(a.startsWith('act'))return void activate")
r("if(o.can)cl.push('can');","if(o.can)cl.push('can');if(o.bf&&!o.still&&where(id)?.[0]===S.view&&S.ph!==1&&ready(id).length)cl.push('rdy');")
r("/* site */",""".card.rdy{outline:2px solid #ffd45e;box-shadow:0 0 6px 2px #ffd45e,0 0 18px 5px #ffb32e99;animation:rdy 1.6s ease-in-out infinite alternate}@keyframes rdy{to{box-shadow:0 0 10px 4px #ffd45e,0 0 28px 9px #ffb32ecc}}
/* site */""")
r("</style></head><body>","""html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
dialog .acts:last-child{position:sticky;bottom:-20px;background:var(--deep);padding:10px 0;margin-bottom:-12px;z-index:4}
.see{display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap;--cw:min(300px,70vw)}.see>div:last-child{flex:1 1 220px;white-space:pre-line}
@media(orientation:landscape) and (max-height:520px){
 #game{height:100dvh;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 172px;grid-template-rows:minmax(84px,29%) minmax(0,1fr) 88px;overflow:hidden}
 #opps{grid-area:1/1;grid-auto-columns:minmax(0,1fr);overflow:hidden;min-height:0}#mine{grid-area:2/1;min-height:0}#low{display:contents}
 #bar,#low #ctl,#me{background:var(--deep);padding:5px 8px}
 #bar{grid-area:1/2;display:grid;grid-template-columns:1fr 1fr;gap:4px;align-content:start;overflow:hidden}#bar b{display:none}#bar .turn{grid-column:1/-1;order:-1;margin:0;font-size:12px;line-height:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bar button{min-height:29px;padding:2px 4px;font-size:12px;border-radius:8px;white-space:nowrap;overflow:hidden}#bar [data-do=log]{display:none}
 #low #ctl{grid-area:2/2;order:0;display:flex;flex-direction:column;justify-content:flex-end;gap:5px;min-height:0;overflow:auto}#ctl p{font-size:12px;line-height:15px;min-height:0}#ctl button{min-height:34px;padding:4px 6px;font-size:13px;border-radius:9px}.ph{flex:none;margin-bottom:auto;gap:3px}.ph span{font-size:9px;padding:2px 0;letter-spacing:-.04em;white-space:nowrap;overflow:hidden}
 #me{grid-area:3/2;display:grid;grid-template-columns:62px 1fr;gap:2px 6px;align-content:center}#me .nm{grid-area:1/2;font-size:13px}#me .nm small{font-size:11px}#me .life{grid-area:1/1/3/2;width:62px;min-height:58px;font-size:26px;padding:0}#me #pool{grid-area:2/2;min-height:26px;padding:2px 6px;font-size:12px;width:100%;margin:0}
 #hand{grid-area:3/1;background:var(--deep);--cw:86px;height:88px;padding:6px 8px 0;justify-content:center;overflow:hidden}#hand .card{margin-left:min(0px,calc((100% - var(--n)*86px)/var(--n)))}#hand .card:first-child{margin-left:0}#hand .card:hover{transform:none}
 .opp{padding:3px 5px;--cw:31px;min-width:0}.head{gap:3px}.opp .life{min-width:32px;min-height:28px;font-size:15px;padding:0 4px}.opp .nm{font-size:12px;padding:0;min-height:0}.opp .nm small{font-size:10px}.opp .bad{display:none}.opp .z{min-height:28px;min-width:20px;padding:1px 2px;font-size:8.5px;line-height:1.1;border-radius:6px}.opp .z b{font-size:12px}
 .opp .field{flex-direction:row;justify-content:flex-start;align-items:center;gap:8px;overflow-x:auto;overflow-y:hidden;padding:2px}.opp .row{flex-wrap:nowrap;gap:4px;min-width:0;flex:none}.opp .card.free{position:relative;translate:none;left:auto!important;top:auto!important}
 #mine{--cw:45px;padding:4px 6px;gap:6px;grid-template-columns:auto minmax(0,1fr)}#mine .side{width:118px;grid-template-columns:44px 70px;grid-template-rows:repeat(4,1fr);gap:3px 4px;align-content:stretch;min-height:0}#mine .side>div{grid-row:1/-1;align-self:center;--cw:44px!important}#mine .side .z{min-height:0;padding:0 6px;font-size:10px;display:flex;align-items:center;gap:4px;border-radius:7px}#mine .side .z b{display:inline;font-size:13px}#mine .field{gap:3px;padding:3px 2px}#mine .row{gap:5px}
 .card .pt,.card .ct{font-size:11px;line-height:15px;padding:0 3px}.card .pp{font-size:10px;line-height:13px;padding:0 3px}.kws i{font-size:8px;line-height:10px;padding:0 2px}.opp .kws{display:none}.card.cmd::before{width:14px;font-size:9px;line-height:14px}.att{font-size:8px}.card.rdy{animation:none}
 body #stack{left:calc(50% - 86px);--cw:92px;padding:8px;width:min(380px,56vw);max-height:94vh}body #stack .why{font-size:12px;padding:6px;margin:0;max-height:70px!important}.skt{font-size:12px;gap:3px;min-width:0;flex:1}
 #toast{bottom:94px;left:calc(50% - 86px);max-width:70vw;font-size:13px;padding:7px 12px}#zoom{display:none}#menu{max-height:94vh}#menu button{min-height:32px}
 dialog{padding:12px 14px;max-height:94vh;--cw:88px}dialog h2{font-size:18px}dialog p{margin-bottom:6px;font-size:14px}.grid{margin:6px 0;gap:8px}dialog .acts:last-child{bottom:-12px;margin:6px 0 -8px;padding:7px 0}.see{--cw:calc(62vh*.716);flex-wrap:nowrap}
 #side{display:none}
}
body #stack.aim{--cw:62px;width:auto;padding:5px;min-width:0}body #stack.aim .skt{display:none}body #stack.aim .skc{padding-left:44px}body #stack.aim .ski{margin-left:-44px}
</style></head><body>""")
r("m.innerHTML=`<h3>${esc(d.n)}</h3>`+","m.innerHTML=`<h3>${esc(d.n)}</h3>`+b('see','Ver carta grande')+")
r("if(a==='kwm')return DO.kw();","if(a==='see')return dlg(`<div class=\"see\">${cardH(id,{still:1}).replace(' tap','')}<div><h2>${esc(D(c).n)}</h2><p>${esc(D(c).t)}</p>${esc(D(c).x)}</div></div><div class=\"acts\">${closeB}</div>`);if(a==='kwm')return DO.kw();")
r("Math.max(56,m+14-h)","Math.max(innerHeight<520?6:56,m+14-h)")
r("if(!NET)LS.set('save',{S,db:used()});loop()}","if(!NET)LS.set('save',{S,db:used()});arrows();loop()}")
r("const canBlock=(b,a)=>!b.tap&&!prot(a,b)&&","const canBlock=(b,a)=>!b.tap&&!prot(a,b)&&!noBlk(b,a)&&")
r("}P(i).xl=0;for(","}P(i).xl=xLand(i);S.xc=0;S.atkd=[];for(")
r("if(p.bot)while(p.hand.length>7)","if(p.bot&&!noMax(S.act))while(p.hand.length>7)")
r("if(P(S.view).hand.length>7&&!force7)","if(P(S.view).hand.length>7&&!noMax(S.view)&&!force7)")
r("${P(v).hand.length>7?'Mão com","${P(v).hand.length>7&&!noMax(v)?'Mão com")
r("P(S.act).oa=new Set(Object.values(S.att)).size;","P(S.act).oa=Math.max(P(S.act).oa||0,new Set(Object.values(S.att)).size);S.atkd=[...new Set([...(S.atkd||[]),...ids])];")
r("if(!S.over){S.ph=2;fire('main2',{p:S.act})}","if(!S.over){if(S.xc>0){S.xc--;S.ph=1;say('Fase de combate adicional');fire('combat',{p:S.act})}else{S.ph=2;fire('main2',{p:S.act})}}")
r("if(S.ph===1){botAttack(i);","if(S.ph===1){botAttack(i);botTax(i);")
r("is(c,'Creature')&&/^\\d+\\/\\d+$/.test(D(c).p||'')","is(c,'Creature')&&numP(D(c))")
r("const pt=is(c,'Creature')||d.p?(/^\\d+\\/\\d+$/.test(d.p||'')?","const pt=is(c,'Creature')||d.p?(numP(d)&&(o.bf||!/\\*/.test(d.p))?")
r("const kwB=c=>{if(!c.eot&&!c.kwc&&!is(c,'Creature'))return'';","const numP=d=>/^\\d+\\/\\d+$/.test(d.p||'')||(/\\*/.test(d.p||'')&&statics(d).some(s=>s.mul));\nconst kwB=c=>{if(!c.eot&&!c.kwc&&!c.cho&&!is(c,'Creature'))return'';")
r("if(c.stun)l.push(","if(c.cho)l.unshift(PTC[c.cho]?'Cor: '+PTC[c.cho]:c.cho);if(c.stun)l.push(")
r("for(const k of ['back',","for(const k of ['ch','pre','cho','ltid','cnt','back',") if "for(const k of ['back'," in s else r("for(const k of ['eot',","for(const k of ['ch','pre','cho','ltid','cnt','eot',")
r("/* site */","""#arw{position:fixed;inset:0;width:100vw;height:100dvh;z-index:36;pointer-events:none}#arw .fl{stroke-dasharray:14 9;animation:fl .7s linear infinite}@keyframes fl{to{stroke-dashoffset:-23}}#arw .rg{animation:rg .8s ease-in-out infinite alternate}@keyframes rg{to{stroke-opacity:.35}}
/* site */""")
r("if(fs?.[1]&&fs[1].image_uris)o.b=face(fs[1],c);","if(fs?.[1]&&fs[1].image_uris)o.b=face(fs[1],c);const tk=(c.all_parts||[]).filter(z=>z.component==='token').map(z=>[z.name,z.id]);if(tk.length)o.tk=tk;")
r("for(const k of ['ch','pre',","for(const k of ['pb','fd','ch','pre',")
r("delete c.dt;delete c.eot;","delete c.dt;delete c.eot;") if "delete c.dt;delete c.eot;" in s else None
r("function finishEnd(){emptyPools();","function finishEnd(){emptyPools();pbEnd();")
r("fire('cast',{c,p:i});return true}","fire('cast',{c,p:i});if(w[1]==='ex')fire('pex',{c,p:i});if(w[1]!=='hand')fire('pnh',{c,p:i});return true}")
r("if(tap)c.tap=true;delete c.tp0;return true}","if(tap)c.tap=true;delete c.tp0;if(w[1]==='ex')fire('pex',{c,p:i});if(w[1]!=='hand')fire('pnh',{c,p:i});return true}")
r("me.hand.map(id=>cardH(id,{can:","[...me.hand,...pbL(v)].map(id=>cardH(id,{px:where(id)[1]==='ex',can:")
r("setProperty('--n',me.hand.length||1)","setProperty('--n',(me.hand.length+pbL(v).length)||1)")
r("if(w[0]===v&&(w[1]==='hand'||w[1]==='cmd')){","if((w[0]===v&&(w[1]==='hand'||w[1]==='cmd'))||playable(v,id)){")
r("const land=p.hand.find(","const land=[...p.hand,...pbL(i)].find(")
r("const o=[...p.cmd,...p.hand].filter(","const o=[...p.cmd,...p.hand,...pbL(i)].filter(")
r("if(o.can)cl.push('can');","if(o.can)cl.push('can');if(o.px)cl.push('px');if(c.fd!=null&&c.fd!==S.view&&where(id)?.[1]==='ex')return`<div class=\"card back\" data-id=\"${id}\" tabindex=\"0\" role=\"button\" aria-label=\"Carta virada para baixo\"></div>`;const art=c.tok?tokImg(d):d.i;")
r("${d.i?`<img src=\"${esc(d.i)}\" alt=\"\" decoding=\"sync\">`:''}","${art?`<img src=\"${esc(art)}\" alt=\"\" decoding=\"sync\" onerror=\"this.remove()\">`:''}${o.px?'<span class=\"pxl\">Do exílio</span>':''}")
r("function menu(id,x,y){const c=C(id),w=where(id);if(!c||!w)return;","function menu(id,x,y){const c=C(id),w=where(id);if(!c||!w||(c.fd!=null&&c.fd!==S.view&&w[1]==='ex'))return;")
r("b('see','Ver carta grande')+","b('see','Ver carta grande')+(playable(S.view,id)?b('pex','Jogar do exílio'):'')+(w[0]!==S.view&&w[0]>=0?b('take',bf?'Roubar: tomar o controle':'Pôr no meu campo')+(bf?'':b('lend','Exilar e poder jogar')):'')+")
r("if(a==='kwm')return DO.kw();","if(a==='pex')return void(is(c,'Land')?playLand(S.view,id):castH(S.view,id));if(a==='take')return act(()=>{take(id,S.view);say(`${P(S.view).name} tomou o controle de ${D(C(id)).n}`)});if(a==='lend')return act(()=>{if(w[1]!=='ex')move(id,c.o,'ex');if(C(id))C(id).pb={i:S.view,u:'x',t:S.turn,any:1};say(`${P(S.view).name} pode jogar ${D(C(id)).n} do exílio`)});if(a==='kwm')return DO.kw();")
r("/* site */",""".card.px{outline:2px solid #ffb03a}.pxl{position:absolute;z-index:3;left:0;right:0;top:46%;background:#ffb03a;color:#2a1000;font-weight:800;font-size:11px;line-height:16px;text-align:center}.card.back{background:repeating-linear-gradient(45deg,#5b2a46 0 8px,#472036 8px 16px);border:3px solid #1a0710}
/* site */""")
r("const D=c=>{const d=c.d||DB[c.k]||{n:c.k,t:'',m:'',v:0,kw:[],pr:'',x:''};return c.f&&d.b?d.b:d};","const D=c=>{let d=c.d||DB[c.k]||{n:c.k,t:'',m:'',v:0,kw:[],pr:'',x:''};if(c.f&&d.b)d=d.b;return c.mut?mutD(d,c.mut):d};")
r("(parseInt(D(c).p)||0)","(parseInt(c.np||D(c).p)||0)")
r("(parseInt((D(c).p||'').split('/')[1])||0)","(parseInt((c.np||D(c).p||'').split('/')[1])||0)")
r("(numP(d)&&(o.bf||","((c.np||numP(d))&&(o.bf||")
r("is(c,'Creature')&&numP(D(c))","is(c,'Creature')&&(c.np||numP(D(c)))")
r("for(const k of ['pb',","for(const k of ['np','npe','mut','pb',")
r("delete c.dt;delete c.eot;","delete c.dt;delete c.eot;if(c.npe){delete c.np;delete c.npe}")
r("}while(P(i).out);begin(i)}","}while(P(i).out||skipT(i));if(P(i).xtn>0){P(i).xtn--;S.xt=(S.xt||0)+1}begin(i)}")
r("function begin(i){","function begin(i){if(P(i).ph?.length){const l=P(i).ph;P(i).ph=[];for(const id of l)if(C(id))P(i).bf.push(id)}")
r("const badges=i=>{const p=P(i);return`","const badges=i=>{const p=P(i);return`${(p.bd||[]).map(t=>`<span class=\"bad\">${esc(t)}</span>`).join('')}${p.ph?.length?`<span class=\"bad\">Fora de fase ${p.ph.length}</span>`:''}")
r("<button data-do=\"log\">Registro</button>","<button data-do=\"tools\" class=\"tool\">Ferramentas</button><button data-do=\"log\">Registro</button>")
r("vez de ${esc(P(S.act).name)}<span","vez de ${esc(P(S.act).name)}${S.dn?' · '+S.dn:''}<span")
r("/* site */",""".tt{display:flex;gap:6px;overflow-x:auto;position:sticky;top:-20px;z-index:5;background:var(--deep);margin:-20px -20px 10px;padding:14px 20px 10px;border-radius:18px 18px 0 0}.tt button{flex:none;white-space:nowrap}.tt .on,.tw .on,.tg .on{background:var(--turq);color:var(--ink);font-weight:700}.tw{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}.tw span{color:var(--soft);font-size:14px;min-width:86px}.tw input{flex:1 1 200px;width:auto}.tw button{padding:6px 12px;min-height:38px}.tq{min-width:34px;text-align:center;font-size:22px}.tg{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:7px;margin:0 0 6px}.tg button{text-align:left;font-size:14px;line-height:1.2;padding:8px 11px}dialog h3{margin:14px 0 7px;font-size:15px;color:var(--turq)}.tp{background:var(--mat);border-radius:12px;padding:10px 12px;margin:0 0 9px}.tp p{color:var(--bone);margin:0 0 8px}.tp.ok{opacity:.65}.tp.ok p::before{content:"Feito: ";color:var(--turq);font-weight:700}.tp small{color:var(--soft)}.tn{margin:0 0 8px}.tm{background:var(--turq);color:var(--ink)!important;border-radius:10px;padding:7px 12px;font-weight:600}.pmh{display:flex;gap:8px;align-items:center;margin-top:10px}.pmh button{min-height:32px;padding:4px 10px;font-size:13px}.pk.on .card{outline:4px solid var(--turq)}.pk.on span{color:var(--turq);font-weight:700}.pk[hidden]{display:none}
/* site */""")
r("#bar [data-do=log]{display:none}","#bar [data-do=log],#bar .tool{display:none}.tt{top:-12px;margin:-12px -14px 6px;padding:8px 14px 6px}.tt button,.tw button{min-height:32px;padding:4px 10px;font-size:13px}.tg{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}.tg button{min-height:34px;font-size:13px;padding:5px 9px}")
r("const precon=k=>{","const precon=k=>cmdSwap(k,precon0(k));\nconst precon0=k=>{")
r("if(fs?.[1]&&fs[1].image_uris)o.b=face(fs[1],c);","if(fs?.[1]&&fs[1].image_uris)o.b=face(fs[1],c);if(c.color_identity)o.ci=c.color_identity.join('');")
r("if(!S||S.mull||S.over)return;if(ev==='enter'","if(!S||S.mull||S.over)return;stat(ev,x);if(ev==='enter'")
r("function begin(i){","function begin(i){(S.lh??=[]).push(S.pl.map(p=>p.life));")
r("arrows();loop()}","arrows();recapAuto();loop()}")
r("${B('quit','Nova partida',1)}`;","${B('recap','Ver resumo')}<div class=\"two\">${B('rematch','Revanche',1)}${B('quit','Nova partida')}</div>`;")
r("<p><strong>Vitória de ${esc(S.over)}!</strong></p>${isHost()","<p><strong>Vitória de ${esc(S.over)}!</strong></p>${B('recap','Ver resumo')}${isHost()")
r("${k?B('attack','Atacar com '+k,1)","${atkL().length?B('allatk',`Todas em ${esc(P(tgt).name)}`):''}${k?B('attack','Atacar com '+k,1)")
r("${S.ph===0?B('next','Ir para o combate',1):''}","${S.ph===0&&!S.stack.length&&newsL().length>2?B('news','O que aconteceu'):''}${S.ph===0?B('next','Ir para o combate',1):''}")
r("'Mão '+p.hand.length}","'Mão '+p.hand.length+(force(i)?' · Força '+force(i):'')}")
r("${cr.map(c=>cardH(c.id,{bf:1,can:atk","${grpTok(cr).map(([c,sm,xn])=>cardH(c.id,{bf:1,same:sm,xn,can:atk")
r("${o.px?'<span class=\"pxl\">","${o.xn?`<span class=\"xn\">×${o.xn}</span>`:''}${o.px?'<span class=\"pxl\">")
r("${esc(D(c).x)}</div></div><div class=\"acts\">${closeB}</div>`);if(a==='pex')","${esc(D(c).x)}<p id=\"pto\" class=\"pto\"></p>${c.tok?'':`<button id=\"ptb\" data-do=\"ptx\" data-a=\"${esc(D(c).n)}\">Ver em português</button>`}</div></div><div class=\"acts\">${closeB}</div>`);if(a==='pex')")
r("['reveal','Revelar","['recap','Resumo da partida',''],['spd','Ritmo dos bots: '+(SPD.find(x=>x[0]===speed)||SPD[1])[1],''],['reveal','Revelar")
r("<div class=\"seats\" id=\"seats\"></div>","<div class=\"tw\" style=\"margin-top:14px\"><span>Sortear decks:</span><button data-do=\"rnd\" data-a=\"bots\">Só dos bots</button><button data-do=\"rnd\" data-a=\"todos\">De todos</button><button data-do=\"rnd\" data-a=\"ano\">Todos do mesmo ano</button></div>\n<div class=\"seats\" id=\"seats\"></div>")
r("${deckOpts(s.deck)}</select></label>`","${deckOpts(s.deck)}</select></label><button data-do=\"cmdo\">Trocar comandante</button>`")
r("<button data-do=\"sample\" data-a=\"${esc(k)}\">Mão de teste</button>","<button data-do=\"cmdr\" data-a=\"${esc(k)}\">Trocar comandante</button><button data-do=\"sample\" data-a=\"${esc(k)}\">Mão de teste</button>")
r("/* site */",""".xn{position:absolute;z-index:3;left:50%;top:50%;translate:-50% -50%;background:#1a0710e6;color:#fff;font-weight:800;font-size:17px;border-radius:9px;padding:2px 8px;pointer-events:none}.cw{color:#ffcf8a!important}.pk small{font-size:11.5px;color:var(--soft);line-height:1.15}.rt{overflow-x:auto}.rt td small{color:var(--soft)}.lh{width:100%;height:auto;display:block}.lh text{fill:var(--soft);font:12px Rubik,sans-serif}.lg{display:flex;flex-wrap:wrap;gap:14px;font-size:14px}.lg span{display:flex;align-items:center;gap:6px}.lg i{width:18px;height:4px;border-radius:2px}.nw{margin:0 0 8px;padding-left:20px;color:var(--bone);font-size:15px;line-height:1.4}.pto{white-space:pre-line;color:var(--bone)!important}.pto:not(:empty){background:var(--mat);border-radius:10px;padding:10px 12px;margin:12px 0!important}#ptb{margin-top:12px}.cm{flex-wrap:wrap}.cqb{flex:1 0 100%}.pk.on,.pk.on:hover{background:none}.pk.on small{color:var(--soft)}
/* site */""")
r("<figcaption>${esc(n)}</figcaption></figure>`}).join(''):''}","<figcaption>${esc(n)}</figcaption></figure>`}).join('')+`<button class=\"cqb\" data-do=\"cmdr\" data-a=\"${esc(k)}\">Trocar comandante</button>`:''}")
r("if(c.f&&d.b)d=d.b;return c.mut","if(c.mf)return MFD;if(c.f&&d.b)d=d.b;else if(c.sd&&d.sp)d=d.sp;return c.mut")
r("let S=null,undo=[]","const MFD={n:'Carta virada para baixo',t:'Creature',m:'',v:0,p:'2/2',kw:[],pr:'',x:''};let S=null,undo=[]")
r("if(c.color_identity)o.ci=","if(fs?.[1]&&!fs[1].image_uris){o.sp=face(fs[1],c);o.sp.i=o.i}if(c.color_identity)o.ci=")
r("for(const k of ['np','npe',","for(const k of ['prep','sd','fh','np','npe',")
r("function move(id,i,z,bottom){const c=C(id),w0=where(id);if(!w0)return;","function move(id,i,z,bottom,mf){const c=C(id),w0=where(id);if(!w0)return;if(c.mf&&!mf)delete c.mf;")
r("a==='flip')c.f=!c.f;","a==='flip'){if(c.mf){delete c.mf;say(`${D(c).n} foi virada para cima`)}else c.f=!c.f}")
r("(d.b||c.f?b('flip','Virar a face'):'')","(d.b||c.f||c.mf?b('flip',c.mf?'Virar para cima':'Virar a face'):'')")
r("fire('cast',{c,p:i});if(w[1]==='ex')","c.fh=w[1]==='hand'?1:0;fire('cast',{c,p:i});if(w[1]==='ex')")
r("fire('upkeep',{p:i})","reb(i);fire('upkeep',{p:i})")
r("if(k==='p'){P(t).life-=n;","if(k==='p'&&pwHit(s,n)){}else if(k==='p'){P(t).life-=n;")
r("return act(()=>{S.att[id]=tgt})}","return act(()=>setAtk(id))}")

r("botAttack(i);botTax(i);","botAttack(i);botTax(i);botPw(i);")
r("if(S.stack.length)return resolve();\n if(S.ph===0||S.ph===2){","if(S.stack.length)return resolve();\n if((S.ph===0||S.ph===2)&&botLoy(i))return;if(S.ph===0||S.ph===2){")
r("damage();S.pend=null;","damage();S.atw={};S.pend=null;")
r("i===tgt?'class=\"on\"':'class=\"\"')).join('')}</div>","i===tgt&&!tgw?'class=\"on\"':'class=\"\"')).join('')}${f.flatMap(pwOf).map(id=>B('tgt',`${esc(D(C(id)).n.split(',')[0])} (${C(id).ct||0})`,0,'w'+id).replace('class=\"\"',tgw===id?'class=\"on\"':'class=\"\"')).join('')}</div>")
r("`Todas em ${esc(P(tgt).name)}`","`Todas em ${esc(tgw&&C(tgw)?D(C(tgw)).n.split(',')[0]:P(tgt).name)}`")
r("aimEl('p'+S.att[a])","(S.atw?.[a]&&C(S.atw[a])?aimEl(S.atw[a]):aimEl('p'+S.att[a]))")
r("if(c.stun)l.push(","if(c.prep)l.push('Preparada');if(c.stun)l.push(")
r("const kwB=c=>{if(!c.eot&&!c.kwc&&!c.cho&&","const kwB=c=>{if(!c.eot&&!c.kwc&&!c.cho&&!c.prep&&")
r("'<span class=\"pxl\">Do exílio</span>'","`<span class=\"pxl\">${where(id)?.[1]==='gy'?gyF(S.view,id)?.l||'Cemitério':'Do exílio'}</span>`")
r("px:where(id)[1]==='ex',can:","px:/ex|gy/.test(where(id)[1]),can:where(id)[1]==='gy'?true:")
i=s.index(" $('bar').innerHTML=`");j=s.index("\n",i);s=s[:i]+" $('bar').innerHTML=barH();"+s[j:]
r("function seats(){const n=","function seats0(){const n=")
r("const a=e.target.dataset.m;if(!a)return;","const a=e.target.closest('[data-m]')?.dataset.m;if(!a)return;if(a==='prep'){const i=mid;closeMenu();return prepCast(S.view,i)}")
r("m.hidden=false;const r=m.getBoundingClientRect();","mxy=[x,y];sheet(m,id);m.hidden=false;m.scrollTop=0;const r=m.getBoundingClientRect();")
i=s.index("<label>Seu deck<select id=\"odk\">");j=s.index("</select></label>",i)+len("</select></label>");s=s[:i]+"<button data-do=\"dpick\" data-a=\"on\">Trocar deck</button>"+s[j:]
i=s.index("<div class=\"tw\" style=\"margin-top:14px\"><span>Sortear decks:");j=s.index("</div>",i)+6;s=s[:i]+s[j:]
r("<button class=\"go\" id=\"start\">Começar partida</button>","<button class=\"go\" id=\"start\">Começar partida</button><button data-do=\"rndq\">Sortear decks</button>")
r("<option value=\"ffa\">Todos contra todos</option><option value=\"duo\">Duplas 2x2 (1 e 3 contra 2 e 4)</option>","<option value=\"ffa\" data-s=\"Todos contra todos\">Todos contra todos</option><option value=\"duo\" data-s=\"Duplas 2x2\">Duplas 2x2 (1 e 3 contra 2 e 4)</option>")
r("<p>Jogue contra bots ou passe o aparelho entre amigos. Escolha entre 181 precons oficiais ou cole a sua lista. As imagens das cartas vêm do Scryfall, então é preciso internet.</p>","<p>Toque num deck para trocar. São 181 precons, ou cole a sua lista.</p>")
r("/* site */",""".ic{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}#bar button{display:inline-flex;align-items:center;gap:7px;background:#ffffff12}#bar button:hover{background:#ffffff24}#bar button.on{background:var(--bone)}#bar .turn{display:flex;align-items:baseline;gap:9px}#bar .who{color:var(--turq);font-weight:700}
.sy{display:inline-grid;place-items:center;min-width:1.35em;height:1.35em;padding:0 .2em;border-radius:1em;font:700 .8em/1 Rubik,sans-serif;font-style:normal;color:#1d0812;vertical-align:-.15em;margin:0 1px}.sy.tp{background:#cfc4bd}
body #menu{width:310px;background:var(--deep);color:var(--bone);border:1px solid #8a4a68;border-radius:16px;padding:12px;max-height:88vh}body #menu button{color:var(--bone);border-radius:9px}body #menu button:hover{background:#753053}.sh{display:flex;gap:12px;margin-bottom:10px}.sh h3{margin:0 0 2px;font-size:17px;line-height:1.15}.sh p{margin:0;font-size:13px;color:var(--soft)}.sh strong{display:block;margin-top:4px}body #menu .sc{width:auto;padding:0;min-height:0;background:none;flex:none}body #menu .lk{width:auto;padding:0;min-height:26px;color:var(--turq);font-size:13px;background:none;text-decoration:underline;text-underline-offset:3px}
body #menu .sa{background:var(--mat);margin-bottom:6px;padding:9px 11px;min-height:0}body #menu .sa.ok{box-shadow:inset 0 0 0 2px #ffd45e}.sa b{display:block}.sa span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;line-height:1.35;color:var(--soft);margin-top:3px}.sg{display:grid;grid-template-columns:repeat(auto-fit,minmax(124px,1fr));gap:6px}body #menu .sg button{background:var(--mat2);text-align:center;font-size:14px;line-height:1.2;min-height:42px}body #menu .sg .go{background:var(--turq);color:var(--ink);font-weight:700}body #menu h4{margin:12px 0 6px;font-size:13px;font-weight:500;color:var(--soft)}.sm{display:flex;flex-wrap:wrap;gap:6px}body #menu .sm button{display:inline-block;width:auto;background:var(--mat2);font-size:13px;padding:6px 11px;min-height:34px}.sp{display:flex;align-items:center;gap:6px;min-height:40px}.sp span{flex:1;font-size:14px}.sp b{min-width:28px;text-align:center;font-size:17px}body #menu .sp button{width:38px;min-height:34px;padding:0;text-align:center;background:var(--mat2);font-size:18px}body #menu details{border-top:1px solid #ffffff1c;margin-top:10px}body #menu summary{padding:11px 2px 9px;cursor:pointer;font-weight:500}body #menu details button{font-size:14px;background:none}
body #menu.bs{left:8px!important;right:8px;top:auto!important;bottom:8px;width:auto;max-width:520px;margin:auto;max-height:74dvh;box-shadow:0 0 0 100vmax #12040acc}
.seg{display:flex;background:var(--deep);border-radius:11px;padding:3px;gap:2px}.seg button{flex:1;background:none;min-height:36px;padding:5px 10px;font-size:14px;line-height:1.15;border-radius:9px;color:var(--soft)}.seg button[aria-pressed=true]{background:var(--bone);color:var(--ink);font-weight:700}
.sx{position:relative;background:var(--deep);border-radius:18px;overflow:hidden;display:grid;gap:8px;padding-bottom:12px}.sa1{position:relative;display:block;padding:0;border-radius:0;background:var(--mat2);aspect-ratio:1.42;text-align:left;overflow:hidden}.sa1 .im{position:absolute;inset:0;display:flex}.sa1 img{flex:1;min-width:0;height:100%;object-fit:cover}.sa1:hover img{filter:brightness(1.12)}.sa1 .ov{position:absolute;left:0;right:0;bottom:0;padding:44px 14px 11px;background:linear-gradient(#1d081200,#1d0812f2)}.ov strong{display:block;font-size:20px;line-height:1.12;font-weight:800}.ov small{font-size:13px;color:#f1dfd0}.sb{display:flex;gap:7px;padding:0 12px}.sb input{flex:1;min-width:0;background:var(--mat);padding:7px 11px}.sb button{font-size:14px;padding:6px 12px;flex:1}.sb input+button{flex:none;min-width:78px;background:var(--mat)}.du{position:absolute;top:10px;right:10px;background:var(--bone);color:var(--ink);font-weight:700;border-radius:8px;padding:2px 9px}#setup .opts{align-items:end}#setup .opts label{flex:1 1 190px}#setup .opts label:nth-child(2){flex:0 1 130px}#setup .opts label:nth-child(3){flex:0 1 110px}#life0{min-height:42px}
.dpf{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.dpf input{flex:1 1 220px;width:auto;background:var(--mat)}.chs{display:flex;gap:6px;overflow-x:auto;padding:11px 0}.chs button{flex:none;min-height:34px;padding:5px 13px;font-size:14px;border-radius:17px}.dpg{display:grid;grid-template-columns:repeat(auto-fill,minmax(172px,1fr));gap:10px;min-height:280px;align-content:start}.dt{display:block;text-align:left;padding:0 0 9px;background:var(--mat);border-radius:13px;overflow:hidden}.dt .im{display:block;aspect-ratio:1.75;background:var(--mat2)}.dt img{display:block;width:100%;height:100%;object-fit:cover}.dt strong,.dt small{display:block;padding:0 11px;line-height:1.2}.dt strong{margin-top:8px;font-size:15px}.dt small{color:var(--soft);font-size:12.5px;font-weight:400;margin-top:2px}.dt.on{background:var(--mat);color:var(--bone);outline:3px solid var(--turq)}
.sw{display:flex;width:100%;align-items:center;gap:12px;background:none;padding:9px 2px;text-align:left;border-radius:0;border-bottom:1px solid #ffffff14}.sw:hover{background:none}.sw span{flex:1}.sw i{width:44px;height:25px;border-radius:13px;background:var(--mat2);position:relative;transition:background .15s}.sw i::after{content:"";position:absolute;left:3px;top:3px;width:19px;height:19px;border-radius:50%;background:var(--bone);transition:left .15s}.sw[aria-pressed=true] i{background:var(--turq)}.sw[aria-pressed=true] i::after{left:22px;background:var(--ink)}.spd{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 2px}.spd>span{flex:1 1 120px}.spd .seg{flex:2 1 300px;background:var(--mat)}
.ac{background:var(--mat);border-radius:13px;margin:0 0 8px;padding:0 12px}.ac summary{list-style:none;cursor:pointer;padding:12px 2px;font-weight:700;display:flex;align-items:center;gap:8px}.ac summary::-webkit-details-marker{display:none}.ac summary::after{content:"";margin-left:auto;width:8px;height:8px;border:solid var(--soft);border-width:0 2px 2px 0;transform:rotate(45deg) translate(-2px,-2px)}.ac[open] summary::after{transform:rotate(225deg) translate(-2px,-2px)}.ac summary small{color:var(--soft);font-weight:400}.ac[open]{padding-bottom:12px}.tqs{margin:0 0 10px;background:var(--mat)}.ac .opts label>*{background:var(--deep)}.ac .tw input{background:var(--deep)}
.ph{background:var(--mat);border-radius:10px;padding:3px;gap:2px}.ph span{background:none;padding:4px 0}#low #ctl{display:flex;flex-wrap:wrap}#ctl>.ph,#ctl>p,#ctl>.two{flex:1 0 100%}#ctl>p:empty{display:none}#low #ctl>button{flex:1 1 132px}#ctl p{line-height:1.3}
.opp .card.ld:not(.same):not(:first-child){margin-left:0}.card.tap{margin-inline:calc(var(--cw)*.09)}.opp .card.ld.tap.same,.card.tap.same{margin-left:calc(var(--cw)*-.8)}dialog h2:focus{outline:none}.field>.row{flex-shrink:0}body #menu h3{margin:0 0 2px;padding:0}body #menu:not(.bs){max-height:calc(100dvh - 16px);overflow:auto}
/* site */""")
r("</style></head><body>","""@media(max-width:820px) and (orientation:portrait){
 #game{height:100dvh;min-height:0;grid-template-rows:auto minmax(150px,27%) minmax(0,1fr) auto;overflow:hidden}
 #bar{flex-wrap:nowrap;gap:6px;padding:6px 8px}#bar b{display:none}#bar button{padding:0;width:40px;justify-content:center}#bar button span{display:none}#bar .turn{flex-direction:column;align-items:flex-end;gap:0;font-size:13px;line-height:1.25;min-width:0}#bar #clk{display:none}
 .opp{padding:5px 8px;--cw:46px}.opp .life{min-height:36px;min-width:44px;font-size:19px}
 #mine{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;padding:4px 8px 6px;gap:4px;--cw:56px}#mine .field{grid-row:1}#mine .side{grid-row:2;width:auto;display:flex;gap:6px;align-items:stretch}#mine .side>div{--cw:34px!important;display:flex;gap:4px}#mine .side .z{flex:1;width:auto;min-height:44px;padding:3px 4px;text-align:center;font-size:11.5px}
 #low{position:static;grid-template-columns:76px minmax(0,1fr);padding:7px 8px 8px;gap:7px 8px}#hand{height:116px;--cw:80px;padding:8px 4px 0}#me .life{min-height:46px;font-size:26px}#me .nm{font-size:14px}#ctl button{min-height:42px}
 dialog{width:calc(100vw - 16px);max-width:none;max-height:92dvh;padding:18px 16px;margin:auto auto 8px}.tt{margin:-18px -16px 10px;padding:12px 16px 10px;top:-18px}dialog .acts:last-child{bottom:-18px}.dpg{grid-template-columns:1fr 1fr}.seats{grid-template-columns:1fr}.sa1{aspect-ratio:2.1}#setup{padding:14px 14px 90px}#setup h1{font-size:30px;margin:0}.start{position:sticky;bottom:8px;z-index:5}.start .go{flex:1;box-shadow:0 6px 24px #000a}
}
@media(orientation:landscape) and (max-height:520px){#bar button{justify-content:center}#bar button .ic{width:15px;height:15px}#bar .turn{flex-direction:row;gap:6px}#bar #clk{display:none}body #menu.bs{left:auto!important;right:8px;top:8px!important;bottom:8px;width:330px;max-height:none;margin:0}#low #ctl{flex-flow:column nowrap}#low #ctl>*{flex:none!important;width:100%}#bar{grid-template-columns:repeat(4,1fr)!important}#bar button span{display:none}#bar .tool{display:inline-flex!important}#bar button .ic{width:18px!important;height:18px!important}}
</style></head><body>""")
r("stat(ev,x);","stat(ev,x);mkFire(ev,x);")
r("if(c.goad===S.act)delete c.goad","")
r("function begin(i){(S.lh??=[])","function begin(i){for(const id in S.cards)if(C(id).goad===i)delete C(id).goad;mkEnd(q=>q.u==='b'&&q.i===i);(S.lh??=[])")
r("function finishEnd(){emptyPools();pbEnd();","function finishEnd(){emptyPools();pbEnd();mkEnd(q=>q.u==='t'||(q.u==='n'&&q.i===S.act&&S.turn>q.t));")
r("for(const k of ['prep',","for(const k of ['mk','all','prep',")
r("botAttack(i);botTax(i);","botAttack(i);botGoad(i);botTax(i);")
r("if(c.prep)l.push('Preparada');","if(c.mk)for(const n of new Set(c.mk.map(q=>q.n)))l.unshift('★'+n.split(',')[0]);if(c.prep)l.push('Preparada');")
r("!c.prep&&","!c.prep&&!c.mk&&")
r("l.slice(0,4).map(k=>`<i>${esc(kwPt(k))}</i>`)","l.slice(0,4).map(k=>k[0]==='★'?`<i class=\"mkb\">${esc(k.slice(1))}</i>`:`<i>${esc(kwPt(k))}</i>`)")
r("/* site */",""".kws .mkb{background:#ffd45e;color:#2a1000}.mkt{margin:0 0 8px;font-size:13px;line-height:1.35;background:#ffd45e;color:#2a1000;border-radius:9px;padding:8px 10px}
/* site */""")
r("arrows();recapAuto();loop()}","fit();arrows();recapAuto();loop()}")
r(".opp .card.ld:not(.same):not(:first-child){margin-left:calc(var(--cw)*-.3)}","")
open(p,'w').write(s)
