/* ---------- online: contas, salas e partida ao vivo (Firebase) ---------- */
const FBV = '13.5.1',
  CFG = {
    apiKey: 'AIzaSyDZNJKgc86zz1pcNBOM_ybn2gaNkc2VJIg',
    authDomain: 'precontable.firebaseapp.com',
    databaseURL: 'https://precontable-default-rtdb.firebaseio.com',
    projectId: 'precontable',
    storageBucket: 'precontable.firebasestorage.app',
    messagingSenderId: '1076639655687',
    appId: '1:1076639655687:web:eb87b769737b892e6ac7a2',
  };
let FB = null,
  fbP = null,
  USER = null,
  NICK = '',
  authReady = false;
let ROOM = null; /* sala aberta: {code,meta,seats,on,chat,off:[]} */
let NET = null; /* partida ao vivo: {code,seat,m:{},v} */
const cloud = {};
function fb() {
  return (fbP ??= (async () => {
    const b = `https://www.gstatic.com/firebasejs/${FBV}/firebase-`;
    const [a, u, d] = await Promise.all(['app', 'auth', 'database'].map((x) => import(b + x + '.js')));
    const app = a.initializeApp(CFG);
    const auth = u.getAuth(app),
      db = d.getDatabase(app);
    if (window.__emu) window.__emu(u, auth, d, db);
    auth.languageCode = 'pt-BR';
    FB = { ...u, ...d, auth, db };
    await new Promise((ok) =>
      u.onAuthStateChanged(auth, async (x) => {
        USER = x;
        NICK = '';
        if (x) {
          try {
            await cloudIn();
          } catch (e) {
            console.error(e);
            toast('Entrei na conta, mas não consegui ler seus dados. Recarregue a página.');
          }
        } else if (ROOM) roomLeave(true);
        authReady = true;
        LS.set('acct', !!x);
        ok();
        if (['conta', 'online'].includes(cur) && $('game').hidden) go(cur);
        else topBar();
      }),
    );
    return FB;
  })().catch((e) => {
    fbP = null;
    throw e;
  }));
}
const R = (p) => FB.ref(FB.db, p);
const netErr = (e) => {
  const c = e?.code || e?.message || '';
  console.error(e);
  return /network|fetch|import/i.test(c)
    ? 'Sem conexão com o servidor. Confira a internet e tente de novo.'
    : /popup-closed|cancelled/.test(c)
      ? 'Entrada cancelada.'
      : /popup-blocked/.test(c)
        ? 'O navegador bloqueou a janela do Google. Libere pop-ups para este site.'
        : /invalid-credential|wrong-password|user-not-found/.test(c)
          ? 'E-mail ou senha incorretos.'
          : /email-already/.test(c)
            ? 'Esse e-mail já tem conta. Use Entrar.'
            : /weak-password/.test(c)
              ? 'A senha precisa ter pelo menos 6 caracteres.'
              : /invalid-email/.test(c)
                ? 'Esse e-mail não parece válido.'
                : /too-many/.test(c)
                  ? 'Muitas tentativas. Espere alguns minutos.'
                  : /permission/i.test(c)
                    ? 'O servidor não permitiu essa ação.'
                    : 'Algo deu errado. Tente de novo.';
};

/* decks e histórico na conta */
async function cloudIn() {
  const s = (await FB.get(R('users/' + USER.uid))).val() || {};
  NICK = s.nick || '';
  const j = (x) => {
    try {
      return JSON.parse(x || '[]');
    } catch {
      return [];
    }
  };
  const mine = j(s.mine),
    lm = LS.get('mine', []),
    h = j(s.hist),
    lh = LS.get('hist', []);
  for (const d of lm) if (!mine.some((x) => x.name === d.name)) mine.push(d);
  const ds = new Set(h.map((x) => x.d));
  for (const g of lh) if (!ds.has(g.d)) h.push(g);
  h.sort((a, b) => b.d - a.d);
  cloud.mute = true;
  LS.set('mine', mine);
  LS.set('hist', h.slice(0, 200));
  cloud.mute = false;
  if (lm.length || lh.length) await cloudOut();
}
async function cloudOut() {
  if (!USER) return;
  clearTimeout(cloud.t);
  await FB.update(R('users/' + USER.uid), { mine: JSON.stringify(LS.get('mine', [])), hist: JSON.stringify(LS.get('hist', [])) });
}
{
  const set = LS.set;
  LS.set = (k, v) => {
    set(k, v);
    if ((k === 'mine' || k === 'hist') && USER && !cloud.mute) {
      clearTimeout(cloud.t);
      cloud.t = setTimeout(() => cloudOut().catch((e) => toast(netErr(e))), 800);
    }
  };
}

/* páginas */
const wait = (t) => `<h1>${t}</h1><p class="sub" role="status">Conectando.</p>`;
async function need(id, t) {
  if (FB && authReady) return true;
  $(id).innerHTML = wait(t);
  try {
    await fb();
    return cur === id.slice(2);
  } catch (e) {
    $(id).innerHTML =
      `<h1>${t}</h1><div class="box"><p>${netErr(e)}</p><button data-do="go" data-a="${id.slice(2)}">Tentar de novo</button></div>`;
    return false;
  }
}
const loginBox = (t) =>
  `<div class="duo2"><section class="box"><h2 style="margin-top:0">Entrar com o Google</h2><p>${t}</p><button class="go" data-do="gin">Entrar com o Google</button></section><section class="box"><h2 style="margin-top:0">Ou com e-mail</h2><form id="mf"><label>E-mail<input id="em" type="email" autocomplete="email" required></label><br><label>Senha<input id="pw" type="password" autocomplete="current-password" minlength="6" required></label><p id="merr" role="alert"></p><div class="acts"><button class="go" type="submit" value="in">Entrar</button><button type="submit" value="up">Criar conta</button><button type="button" data-do="forgot">Esqueci a senha</button></div></form></section></div><p class="sub" style="margin-top:16px">Ao entrar você concorda com a <a href="#" data-do="priv">política de privacidade</a>.</p>`;
const nickBox = () =>
  `<div class="box"><h2 style="margin-top:0">Como quer ser chamado?</h2><p>Os outros jogadores veem este apelido, nunca o seu e-mail.</p><label>Apelido<input id="nk" maxlength="20" value="${esc(NICK || (USER.displayName || '').split(' ')[0].slice(0, 20))}"></label><div class="acts"><button class="go" data-do="savenick">Salvar apelido</button></div></div>`;
PAGE.conta = async () => {
  if (!(await need('p-conta', 'Conta'))) return;
  const p = $('p-conta');
  if (!USER)
    return void (p.innerHTML = `<h1>Entre para jogar online</h1>${loginBox('É o jeito mais rápido. Serve para entrar e para criar a conta.')}`);
  p.innerHTML = `<h1>${NICK ? 'Olá, ' + esc(NICK) : 'Quase lá'}</h1><p class="sub">Conectado como ${esc(USER.email || 'sua conta Google')}. Seus decks e o histórico ficam guardados na conta.</p>${nickBox()}<div class="acts"><button data-do="go" data-a="online">Jogar online</button><button data-do="logout">Sair da conta</button><button data-do="priv">Privacidade</button><button data-do="delask">Apagar minha conta</button></div>`;
};
PAGE.online = async () => {
  if (!(await need('p-online', 'Jogar online'))) return;
  const p = $('p-online');
  if (!USER)
    return void (p.innerHTML = `<h1>Jogue com seus amigos</h1><p class="sub">Crie uma sala, mande o link no WhatsApp e cada um entra com o próprio deck. Bots completam os lugares vazios.</p>${loginBox('A conta guarda seus decks e mostra seu apelido na mesa.')}`);
  if (!NICK) return void (p.innerHTML = `<h1>Quase lá</h1>${nickBox()}`);
  if (ROOM?.meta) return roomDraw();
  const h = location.hash.match(/^#sala-([A-Z2-9]{5})$/i);
  if (h && !ROOM) {
    history.replaceState(null, '', location.pathname + location.search);
    return roomEnter(h[1].toUpperCase());
  }
  const last = LS.get('room');
  p.innerHTML = `<h1>Jogar online</h1><p class="sub">Até quatro pessoas, cada uma no seu aparelho.</p>${last ? `<div class="box" style="margin-bottom:16px"><strong>Você estava na sala ${esc(last)}.</strong><div class="acts"><button class="go" data-do="rejoin" data-a="${esc(last)}">Voltar para ela</button></div></div>` : ''}
 <div class="duo2"><section class="box"><h2 style="margin-top:0">Criar sala</h2><div class="opts"><label>Formato<select id="om"><option value="ffa">Todos contra todos</option><option value="duo">Duplas 2x2</option></select></label><label>Lugares<select id="oc"><option>4</option><option>3</option><option>2</option></select></label><label>Vida inicial<input id="ol" type="number" min="1" max="200" value="40"></label><label>Quem pode entrar<select id="oo"><option value="">Só com o código</option><option value="1">Qualquer jogador</option></select></label></div><button class="go" data-do="mkroom">Criar sala</button></section>
 <section class="box"><h2 style="margin-top:0">Entrar com código</h2><label>Código da sala<input id="oj" maxlength="5" autocapitalize="characters" autocomplete="off"></label><div class="acts"><button class="go" data-do="joincode">Entrar</button></div></section></div>
 <h2>Salas abertas</h2><div id="olist" role="status">Procurando salas.</div>`;
  try {
    const s = (await FB.get(FB.query(R('lobby'), FB.orderByChild('at'), FB.limitToLast(30)))).val() || {};
    const l = Object.entries(s)
      .filter(([, x]) => x.free > 0 && Date.now() - x.at < 3 * 36e5)
      .sort((a, b) => b[1].at - a[1].at);
    if ($('olist'))
      $('olist').innerHTML = l.length
        ? l
            .map(
              ([c, x]) =>
                `<div class="mt"><strong>Sala de ${esc(x.nick)}</strong><span>${x.mode === 'duo' ? 'Duplas 2x2' : 'Todos contra todos'}, ${+x.free} ${x.free == 1 ? 'lugar' : 'lugares'}</span><span><button class="go" data-do="join" data-a="${esc(c)}">Entrar</button></span></div>`,
            )
            .join('')
        : '<p class="sub">Nenhuma sala aberta agora. Crie a primeira.</p>';
  } catch (e) {
    if ($('olist')) $('olist').textContent = netErr(e);
  }
};

/* sala de espera */
const myKey = () => LS.get('odeck', 'p:Federation Fleet');
function deckPack(k) {
  const l = precon(k) || precon('p:Federation Fleet');
  const c = new Map();
  l.list.forEach((n) => c.set(n, (c.get(n) || 0) + 1));
  return { deck: (precon(k) ? k : 'p:Federation Fleet').slice(0, 80), list: JSON.stringify({ c: l.cmd, l: [...c] }) };
}
const unpack = (s) => {
  const x = JSON.parse(s.list);
  return {
    cmd: x.c.slice(0, 2).map(String),
    list: x.l.flatMap(([n, q]) => Array(Math.min(99, Math.max(1, +q || 1))).fill(String(n))).slice(0, 250),
  };
};
const seatOf = (u) => [0, 1, 2, 3].find((i) => ROOM.seats?.[i]?.uid === u);
const isHost = () => ROOM?.meta?.host === USER?.uid;
const code5 = () => {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
    r = crypto.getRandomValues(new Uint8Array(5));
  return [...r].map((x) => a[x % a.length]).join('');
};
async function roomEnter(code, asSeat = true) {
  if (ROOM) roomLeave(false);
  ROOM = { code, meta: null, seats: {}, on: {}, chat: [], off: [], ready: 0 };
  const my = ROOM;
  $('p-online').innerHTML = wait('Sala ' + esc(code));
  try {
    const meta = (await FB.get(R(`rooms/${code}/meta`))).val();
    if (ROOM !== my) return;
    if (!meta) {
      ROOM = null;
      if (LS.get('room') === code) LS.set('room', null);
      toast('Essa sala não existe mais. Confira o código.');
      return go('online');
    }
    ROOM.meta = meta;
    ROOM.seats = (await FB.get(R(`rooms/${code}/seats`))).val() || {};
    if (seatOf(USER.uid) == null && asSeat) {
      if (meta.status !== 'lobby') {
        ROOM = null;
        toast('Essa partida já começou.');
        return go('online');
      }
      let ok = false;
      for (let i = 0; i < meta.count && !ok; i++) {
        if (ROOM.seats[i]) continue;
        try {
          await FB.set(R(`rooms/${code}/seats/${i}`), { uid: USER.uid, nick: NICK, ...deckPack(myKey()) });
          ok = true;
        } catch (e) {}
      }
      if (!ok) {
        ROOM = null;
        toast('A sala está cheia.');
        return go('online');
      }
    }
  } catch (e) {
    ROOM = null;
    toast(netErr(e));
    return go('online');
  }
  LS.set('room', code);
  const sub = (p, f) =>
    ROOM.off.push(
      FB.onValue(
        R(`rooms/${code}/${p}`),
        (s) => {
          if (ROOM === my) f(s.val());
        },
        (e) => console.error(p, e),
      ),
    );
  const on = R(`rooms/${code}/on/${USER.uid}`);
  ROOM.off.push(
    FB.onValue(R('.info/connected'), (s) => {
      if (ROOM !== my) return;
      my.conn = !!s.val();
      if (s.val()) {
        FB.onDisconnect(on).remove();
        FB.set(on, true).catch(() => {});
      }
      if (NET) draw_();
    }),
  );
  sub('meta', (m) => {
    if (!m) {
      const h = isHost();
      roomLeave(false);
      LS.set('room', null);
      if (!h) {
        toast('O anfitrião fechou a sala.');
        if (!$('game').hidden || cur === 'online') go('online');
      }
      return;
    }
    ROOM.meta = m;
    roomTick();
  });
  sub('seats', (s) => {
    ROOM.seats = s || {};
    if (ROOM.meta && seatOf(USER.uid) == null) {
      roomLeave(false);
      LS.set('room', null);
      toast('Você saiu da sala.');
      if (cur === 'online') go('online');
      return;
    }
    roomTick();
  });
  sub('on', (o) => {
    ROOM.on = o || {};
    roomTick();
    if (NET) draw_();
  });
  ROOM.off.push(
    FB.onValue(
      FB.query(R(`rooms/${code}/chat`), FB.limitToLast(60)),
      (s) => {
        if (ROOM !== my) return;
        const l = Object.values(s.val() || {});
        const n = l.length > my.chat.length && my.chat.length ? l.at(-1) : null;
        my.chat = l;
        if (n && n.u !== USER.uid && !$('chatl')) {
          toast(`${n.n}: ${n.t}`);
          my.unread = true;
          if (NET) ctlBar();
        }
        chatDraw();
      },
      (e) => console.error('chat', e),
    ),
  );
}
function ctlBar() {
  draw_();
}
async function lobbyOut() {
  if (!ROOM || !isHost()) return;
  const { code, meta, seats } = ROOM;
  const free = [...Array(meta.count).keys()].filter((i) => !seats[i]).length;
  const r = R('lobby/' + code);
  const want = meta.open && meta.status === 'lobby';
  const k = want ? free + '' : 'x';
  if (ROOM.lk === k) return;
  ROOM.lk = k;
  try {
    if (want) {
      FB.onDisconnect(r).remove();
      await FB.set(r, { uid: USER.uid, nick: NICK, mode: meta.mode, free, at: FB.serverTimestamp() });
    } else if (meta.open) await FB.remove(r);
  } catch (e) {
    console.error(e);
  }
}
function roomTick() {
  if (!ROOM?.meta) return;
  lobbyOut();
  if (ROOM.meta.status === 'play') {
    if (!NET && !ROOM.entering) netEnter();
  } else {
    if (NET) {
      netStop();
      if (!$('game').hidden) {
        $('game').hidden = true;
        $('stack').hidden = true;
        go('online');
      }
    }
    if (cur === 'online' && $('game').hidden) roomDraw();
  }
}
const deckOpts = (k) =>
  `${
    LS.get('mine', []).length
      ? `<optgroup label="Meus decks">${LS.get('mine', [])
          .map((m) => `<option value="${esc('m:' + m.name)}" ${'m:' + m.name === k ? 'selected' : ''}>${esc(m.name)}</option>`)
          .join('')}</optgroup>`
      : ''
  }${[...new Set(PD.map((d) => d[1]))]
    .map(
      (y) =>
        `<optgroup label="Precons de ${y}">${PD.filter((d) => d[1] === y)
          .map((d) => `<option value="${esc('p:' + d[0])}" ${'p:' + d[0] === k ? 'selected' : ''}>${esc(d[0])}</option>`)
          .join('')}</optgroup>`,
    )
    .join('')}`;
function roomDraw() {
  if (cur !== 'online' || !$('game').hidden) return;
  const { code, meta, seats, on } = ROOM,
    h = isHost(),
    url = location.origin + location.pathname + '#sala-' + code,
    full = [...Array(meta.count).keys()].every((i) => seats[i]);
  const had = document.activeElement?.id,
    val = $('cht')?.value || '';
  if (meta.status === 'play')
    return void ($('p-online').innerHTML =
      `<h1>Sala ${esc(code)}</h1><div class="box"><p>A partida está em andamento.</p><div class="acts"><button class="go" data-do="back">Voltar à mesa</button><button data-do="leave">Sair da sala</button></div></div>`);
  $('p-online').innerHTML =
    `<h1>Sala ${esc(code)}</h1><p class="sub">${meta.mode === 'duo' ? 'Duplas 2x2: lugares 1 e 3 contra 2 e 4' : 'Todos contra todos'}, ${+meta.life} de vida. ${meta.open ? 'Aberta a qualquer jogador.' : 'Só entra quem tem o código ou o link.'}</p>
 <div class="acts" style="margin:0 0 16px"><a class="btn" href="https://wa.me/?text=${encodeURIComponent('Bora jogar Commander no Precontable? Sala ' + code + ': ' + url)}" target="_blank" rel="noopener">Chamar no WhatsApp</a><button data-do="copylink" data-a="${esc(url)}">Copiar link</button><button data-do="leave">${h ? 'Fechar sala' : 'Sair da sala'}</button></div>
 <div class="seats">${[...Array(meta.count).keys()]
   .map((i) => {
     const s = seats[i];
     if (!s)
       return `<section class="seat"><strong>Lugar ${i + 1}</strong><span>Esperando jogador.</span>${h ? `<button data-do="addbot" data-a="${i}">Pôr um bot</button>` : ''}</section>`;
     const me = s.uid === USER.uid;
     let c = [];
     try {
       c = unpack(s).cmd;
     } catch {}
     const a = artOf(c[0]);
     return `<section class="seat"><strong>${esc(s.nick)}${me ? ' (você)' : ''}</strong><span>${s.bot ? 'Bot' : s.uid === meta.host ? 'Anfitrião' : on[s.uid] ? 'Conectado' : 'Caiu da sala'}</span><div class="cm"><figure>${img(a)}<figcaption>${esc(dname(s.deck))}</figcaption></figure></div>${me ? `<button data-do="dpick" data-a="on">Trocar deck</button><button data-do="cmdo">Trocar comandante</button>` : s.bot && h ? `<button data-do="delseat" data-a="${i}">Tirar o bot</button>` : h ? `<button data-do="delseat" data-a="${i}">Remover da sala</button>` : ''}</section>`;
   })
   .join('')}</div>
 <div class="start">${h ? `<button class="go" id="ostart" data-do="ostart" ${full ? '' : 'disabled'}>Começar partida</button><span id="omsg" role="status">${full ? '' : 'Complete os lugares com amigos ou bots.'}</span>` : `<span role="status">${full ? 'Tudo pronto. O anfitrião começa a partida.' : 'Esperando os outros jogadores.'}</span>`}</div>
 <h2>Conversa</h2><div class="box"><div id="chatl" class="chat"></div>${chatForm()}</div>`;
  chatDraw();
  if (had === 'cht') {
    $('cht').value = val;
    $('cht').focus();
  }
}
const chatForm = () =>
  `<form id="chf" class="num"><input id="cht" maxlength="300" placeholder="Escreva para a sala" aria-label="Mensagem" autocomplete="off"><button class="go">Enviar</button></form>`;
function chatDraw() {
  const c = $('chatl');
  if (!c || !ROOM) return;
  c.innerHTML =
    ROOM.chat.map((m) => `<p><strong>${esc(m.n)}:</strong> ${esc(m.t)}</p>`).join('') || '<p>Nenhuma mensagem ainda.</p>';
  c.scrollTop = c.scrollHeight;
}
function roomLeave(keep) {
  if (!ROOM) return;
  const r = ROOM;
  netStop();
  r.off.forEach((f) => f());
  if (USER) FB.remove(R(`rooms/${r.code}/on/${USER.uid}`)).catch(() => {});
  ROOM = null;
  if (!keep) return;
}

/* partida: cada ação vira só o que mudou, com número de versão para evitar conflito */
const ZK = Object.keys(ZN);
function enc(s) {
  const m = {};
  for (const id in s.cards) m['c_' + id] = JSON.stringify(s.cards[id]);
  s.pl.forEach((p, i) => {
    const x = { ...p };
    for (const z of ZK) {
      m[`p${i}_${z}`] = JSON.stringify(p[z]);
      delete x[z];
    }
    m[`p${i}_x`] = JSON.stringify(x);
  });
  const { cards, pl, log, view, cover, rec, ...g } = s;
  m.g = JSON.stringify(g);
  m.log = JSON.stringify(log.slice(-40));
  return m;
}
function dec(m) {
  const s = JSON.parse(m.g);
  s.cards = {};
  s.pl = [];
  for (const k in m) if (k.startsWith('c_')) s.cards[k.slice(2)] = JSON.parse(m[k]);
  for (let i = 0; m[`p${i}_x`]; i++) {
    const p = JSON.parse(m[`p${i}_x`]);
    for (const z of ZK) p[z] = JSON.parse(m[`p${i}_${z}`]);
    s.pl.push(p);
  }
  s.log = JSON.parse(m.log);
  s.att ??= {};
  s.pend ??= null;
  return s;
}
function netCommit() {
  if (!NET?.live) return;
  const n = enc(S),
    u = {};
  for (const k in n) if (n[k] !== NET.m[k]) u[k] = n[k];
  for (const k in NET.m) if (!(k in n)) u[k] = null;
  if (!Object.keys(u).length) return;
  NET.m = n;
  u.v = ++NET.v;
  FB.update(R(`rooms/${NET.code}/st`), u).catch((e) => {
    if (NET && Date.now() - (NET.me || 0) < 2500) toast('Outro jogador agiu ao mesmo tempo. Repita a sua jogada.');
  });
}
function netIn(x) {
  if (!NET || !x) return;
  const { v, ...m } = x;
  if (!m.g) return;
  if (
    NET.live &&
    v === NET.v &&
    Object.keys(m).length === Object.keys(NET.m).length &&
    Object.keys(m).every((k) => m[k] === NET.m[k])
  )
    return;
  const first = !NET.live;
  NET.v = v;
  NET.m = m;
  const rec = S?.rec && !first;
  S = dec(m);
  S.rec = rec;
  S.view = NET.seat;
  S.cover = false;
  undo = [];
  NET.live = true;
  if (!$('menu').hidden && !C(mid)) $('menu').hidden = true;
  if ($('dlg').open && $('dlg').querySelector('[data-do=blocked]') && !S.pend?.need.includes(NET.seat)) $('dlg').close();
  if (first) {
    sel = null;
    tgt = -1;
    force7 = false;
    paused = false;
    show();
  }
  draw_();
}
const alive1 = (i) => S.pl[i].bot || ROOM?.on[ROOM.seats[i]?.uid];
const driver = () => {
  const i = S.pl.findIndex((p, i) => !p.bot && alive1(i));
  return i === NET?.seat;
};
async function netEnter() {
  const my = ROOM;
  my.entering = true;
  const seats = [...Array(my.meta.count).keys()].map((i) => my.seats[i]);
  try {
    const lists = seats.map(unpack);
    const say = (t) => {
      if ($('omsg')) $('omsg').textContent = t;
    };
    await load(
      lists.flatMap((l) => [...l.cmd, ...l.list]),
      say,
    );
    if (ROOM !== my || my.meta.status !== 'play') return;
    await preload(
      lists
        .flatMap((l) => [...l.cmd, ...l.list])
        .flatMap((x) => {
          const d = DB[key(x)];
          return d ? [d.i, d.b?.i] : [];
        }),
    );
    if (ROOM !== my || my.meta.status !== 'play') return;
    NET = { code: my.code, seat: seatOf(USER.uid), m: {}, v: 0, live: false };
    my.off.push(
      (NET.off = FB.onValue(
        R(`rooms/${my.code}/st`),
        (s) => {
          if (ROOM === my) netIn(s.val());
        },
        (e) => {
          console.error(e);
          toast(netErr(e));
        },
      )),
    );
  } catch (e) {
    toast(netErr(e));
  } finally {
    my.entering = false;
  }
}
function netStop() {
  if (!NET) return;
  NET.off?.();
  NET = null;
  S = null;
  clearTimeout(timer);
  undo = [];
}
function netCtl(B) {
  const v = S.view,
    nm = (i) => esc(P(i).name),
    away = (i) => !P(i).bot && !alive1(i);
  if (S.over)
    return `<p><strong>Vitória de ${esc(S.over)}!</strong></p>${B('recap', 'Ver resumo')}${isHost() ? B('oagain', 'Voltar à sala', 1) : '<p>O anfitrião pode abrir uma nova partida.</p>'}`;
  if (P(v).out) return `<p>Você saiu da partida. Continue assistindo.</p>`;
  if (S.mull) {
    const w = S.pl.findIndex((p) => !p.bot && !p.kept);
    if (P(v).kept) {
      const a = S.pl.findIndex((p, i) => !p.kept && away(i));
      return `<p>Esperando ${S.pl
        .filter((p) => !p.bot && !p.kept)
        .map((p) => esc(p.name))
        .join(' e ')}.</p>${a >= 0 ? B('skipoff', 'Manter a mão de ' + nm(a), 0, a) : ''}`;
    }
    return null;
  }
  if (S.pend?.need.length) {
    if (S.pend.need.includes(v)) return `<p>Você está sob ataque.</p>${B('block', 'Escolher bloqueios', 1)}`;
    const a = S.pend.need.find(away);
    return `<p>Esperando bloqueios de ${S.pend.need.map(nm).join(' e ')}.</p>${a != null ? B('skipoff', 'Seguir sem bloqueio de ' + nm(a), 0, a) : ''}`;
  }
  if (S.stack.length) {
    const c = C(S.stack.at(-1));
    if (c.by !== v && !P(c.by).bot)
      return `<p>${nm(c.by)} conjurou ${esc(D(c).n)}.</p><div class="two">${B('counter', 'Anular')}${B('pause', S.hold ? 'Liberar' : 'Quero responder', !S.hold)}</div>${away(c.by) ? B('resolve', 'Resolver por quem caiu') : ''}`;
    if (c.by === v)
      return `<p>${S.hold ? esc(S.hold) + ' quer responder.' : esc(D(c).n) + ' está na pilha.'}</p><div class="two">${B('counter', 'Anular')}${B('resolve', 'Resolver', !S.hold)}</div>`;
  }
  if (S.act !== v && !P(S.act).bot)
    return `<p>${S.hold ? esc(S.hold) + ' pediu para esperar.' : nm(S.act) + (away(S.act) ? ' caiu da partida.' : ' está jogando.')}</p>${away(S.act) ? B('skipoff', 'Passar a vez de ' + nm(S.act), 0, S.act) : B('pause', S.hold ? 'Liberar' : 'Pedir para esperar')}`;
  return null;
}
Object.assign(DO, {
  async gin() {
    try {
      await fb();
      await FB.signInWithPopup(FB.auth, new FB.GoogleAuthProvider());
    } catch (e) {
      toast(netErr(e));
    }
  },
  async forgot() {
    const e = $('em').value.trim();
    if (!e) return void ($('merr').textContent = 'Escreva seu e-mail acima e clique de novo.');
    try {
      await FB.sendPasswordResetEmail(FB.auth, e);
    } catch (x) {
      if (!/user-not-found/.test(x.code)) return void ($('merr').textContent = netErr(x));
    }
    $('merr').textContent = 'Se houver conta com esse e-mail, o link para trocar a senha chega em instantes.';
  },
  async savenick() {
    const n = $('nk').value.trim().replace(/\s+/g, ' ');
    if (n.length < 2) return toast('O apelido precisa ter pelo menos 2 letras.');
    try {
      await FB.set(R(`users/${USER.uid}/nick`), n);
      NICK = n;
      toast('Apelido salvo.');
      go(cur);
    } catch (e) {
      toast(netErr(e));
    }
  },
  async logout() {
    try {
      await cloudOut();
      if (ROOM) roomLeave(true);
      await FB.signOut(FB.auth);
      cloud.mute = true;
      LS.set('mine', []);
      LS.set('hist', []);
      LS.set('room', null);
      cloud.mute = false;
      toast('Você saiu. Seus decks continuam guardados na conta.');
      go('conta');
    } catch (e) {
      toast(netErr(e));
    }
  },
  delask() {
    dlg(
      `<h2>Apagar sua conta?</h2><p>Apaga o apelido, os decks e o histórico guardados no Precontable. Não dá para desfazer.</p><div class="acts"><button data-do="delacc">Apagar conta</button><button class="go" data-do="close">Manter conta</button></div>`,
    );
  },
  async delacc() {
    $('dlg').close();
    if (Date.now() - Date.parse(USER.metadata.lastSignInTime) > 2.4e5)
      return toast('Por segurança, saia da conta, entre de novo e repita em até 4 minutos.');
    try {
      clearTimeout(cloud.t);
      if (ROOM) {
        if (isHost()) await FB.remove(R('rooms/' + ROOM.code));
        roomLeave(true);
      }
      await FB.remove(R('users/' + USER.uid));
      await FB.deleteUser(FB.auth.currentUser);
      cloud.mute = true;
      LS.set('mine', []);
      LS.set('hist', []);
      LS.set('room', null);
      cloud.mute = false;
      toast('Conta apagada.');
    } catch (e) {
      toast(netErr(e));
    }
  },
  priv() {
    dlg(
      `<h2>Privacidade</h2><p><strong>O que guardamos:</strong> e-mail, apelido, seus decks e o histórico das partidas. Nas salas, também a partida e as mensagens, até o anfitrião fechar a sala. Quem entra com o Google tem nome e foto registrados no serviço de login; o site não mostra isso a ninguém.</p><p><strong>Quem vê:</strong> os jogadores da sala veem o seu apelido, o seu deck e as suas mensagens. O e-mail não aparece para eles.</p><p><strong>Onde fica:</strong> no Firebase, do Google, nos Estados Unidos. A senha é guardada pelo Google e ninguém do site consegue ver. Não há anúncios nem rastreadores.</p><p><strong>Seu controle:</strong> em Conta você apaga tudo a qualquer momento. Dúvidas: abra um pedido em <a href="https://github.com/Chaoos001/precontable/issues">github.com/Chaoos001/precontable</a>.</p><div class="acts">${closeB}</div>`,
    );
  },
  async mkroom() {
    const mode = $('om').value,
      count = mode === 'duo' ? 4 : +$('oc').value,
      life = Math.min(200, Math.max(1, +$('ol').value || 40)),
      open = !!$('oo').value;
    const old = LS.get('room');
    try {
      if (old) {
        const m = (await FB.get(R(`rooms/${old}/meta`))).val();
        if (m?.host === USER.uid) await FB.remove(R('rooms/' + old));
      }
      let code;
      for (let k = 0; k < 5; k++) {
        code = code5();
        if (!(await FB.get(R(`rooms/${code}/meta`))).exists()) break;
      }
      await FB.set(R(`rooms/${code}/meta`), {
        host: USER.uid,
        mode,
        count,
        life,
        open,
        status: 'lobby',
        at: FB.serverTimestamp(),
      });
      await roomEnter(code);
    } catch (e) {
      toast(netErr(e));
    }
  },
  joincode() {
    const c = $('oj').value.trim().toUpperCase();
    if (!/^[A-Z2-9]{5}$/.test(c)) return toast('O código tem 5 letras ou números.');
    roomEnter(c);
  },
  join(c) {
    roomEnter(c);
  },
  rejoin(c) {
    roomEnter(c);
  },
  async leave() {
    const h = isHost(),
      r = ROOM,
      i = seatOf(USER.uid);
    if (h && r.meta.status === 'play' && !r.sure) {
      r.sure = true;
      return toast('Fechar a sala encerra a partida para todos. Clique de novo para confirmar.');
    }
    try {
      if (h) {
        if (r.meta.open) await FB.remove(R('lobby/' + r.code)).catch(() => {});
        roomLeave(false);
        await FB.remove(R('rooms/' + r.code));
      } else {
        if (r.meta.status === 'lobby') await FB.remove(R(`rooms/${r.code}/seats/${i}`));
        roomLeave(false);
      }
    } catch (e) {
      toast(netErr(e));
    }
    LS.set('room', null);
    go('online');
  },
  async copylink(u) {
    try {
      await navigator.clipboard.writeText(u);
      toast('Link copiado.');
    } catch {
      dlg(`<h2>Link da sala</h2><input value="${esc(u)}" readonly><div class="acts">${closeB}</div>`);
    }
  },
  async addbot(i) {
    const ds = ['Klingon Fury', 'We Are the Borg', 'Landing Party', 'Buckle Up'];
    try {
      await FB.set(R(`rooms/${ROOM.code}/seats/${i}`), { bot: true, nick: 'Bot ' + (+i + 1), ...deckPack('p:' + ds[i]) });
    } catch (e) {
      toast(netErr(e));
    }
  },
  async delseat(i) {
    try {
      await FB.remove(R(`rooms/${ROOM.code}/seats/${i}`));
    } catch (e) {
      toast(netErr(e));
    }
  },
  async ostart() {
    const r = ROOM,
      m = (t) => {
        if ($('omsg')) $('omsg').textContent = t;
      };
    $('ostart').disabled = true;
    try {
      const all = [...Array(r.meta.count).keys()].map((i) => r.seats[i]),
        lists = all.map(unpack);
      const q = await load(
        lists.flatMap((l) => [...l.cmd, ...l.list]),
        m,
      );
      if (q.off && q.bad.length) {
        roomDraw();
        return toast('Sem acesso ao Scryfall. Tente de novo.');
      }
      for (let i = 0; i < all.length; i++)
        if (lists[i].list.length + lists[i].cmd.length < 8) {
          roomDraw();
          return toast(`O deck de ${all[i].nick} está curto demais.`);
        }
      const s = build(
        all.map((a) => ({ name: a.nick, bot: !!a.bot, deck: a.deck })),
        lists,
        r.meta.mode,
        r.meta.life,
      );
      S = null;
      await FB.update(R('rooms/' + r.code), { st: { ...enc(s), v: 1 }, 'meta/status': 'play' });
    } catch (e) {
      toast(netErr(e));
      if (ROOM) roomDraw();
    }
  },
  back() {
    if (NET?.live) {
      show();
      draw_();
    } else if (!ROOM.entering) netEnter();
  },
  async oagain() {
    try {
      await FB.update(R('rooms/' + ROOM.code), { st: null, 'meta/status': 'lobby' });
    } catch (e) {
      toast(netErr(e));
    }
  },
  skipoff(a) {
    const i = +a;
    act(() => {
      if (S.mull) {
        P(i).kept = true;
        if (S.pl.every((p) => p.bot || p.kept)) deal();
      } else if (S.pend?.need.length) {
        S.pend.need = S.pend.need.filter((x) => x !== i);
        nextBlock();
      } else if (S.act === i) endTurn();
    });
  },
  chat() {
    ROOM.unread = false;
    dlg(`<h2>Conversa</h2><div id="chatl" class="chat"></div>${chatForm()}<div class="acts">${closeB}</div>`);
    chatDraw();
  },
});
function deal() {
  S.mull = false;
  S.act = S.first;
  S.turn = 0;
  begin(S.first);
}
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (e.target.id === 'chf') {
    const t = $('cht').value.trim();
    if (!t || !ROOM) return;
    $('cht').value = '';
    try {
      await FB.push(R(`rooms/${ROOM.code}/chat`), { u: USER.uid, n: NICK, t: t.slice(0, 300), at: FB.serverTimestamp() });
    } catch (x) {
      toast(netErr(x));
    }
  }
  if (e.target.id === 'mf') {
    const up = e.submitter?.value === 'up';
    $('merr').textContent = 'Entrando.';
    try {
      await (up ? FB.createUserWithEmailAndPassword : FB.signInWithEmailAndPassword)(
        FB.auth,
        $('em').value.trim(),
        $('pw').value,
      );
    } catch (x) {
      if ($('merr')) $('merr').textContent = netErr(x);
    }
  }
});
$('p-online').addEventListener('change', async (e) => {
  if (e.target.id === 'odk') {
    const k = e.target.value;
    LS.set('odeck', k);
    try {
      await FB.update(R(`rooms/${ROOM.code}/seats/${seatOf(USER.uid)}`), deckPack(k));
    } catch (x) {
      toast(netErr(x));
    }
  }
  if (e.target.id === 'om' && e.target.value === 'duo') $('oc').value = '4';
  if (e.target.id === 'oc' && e.target.value !== '4') $('om').value = 'ffa';
});
addEventListener('hashchange', () => {
  if (/^#sala-/i.test(location.hash) && !ROOM) go('online');
});
