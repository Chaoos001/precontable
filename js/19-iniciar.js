/* ---------- preparar ---------- */
const names = Object.keys(PRE);
const cmdr = (k) => {
  const d = precon(k);
  return d
    ? d.cmd
        .map((n) => {
          const u = ART[key(n)]?.a || DB[key(n)]?.i?.replace('/normal/', '/art_crop/');
          return `<figure>${u ? `<img src="${esc(u)}" alt="" loading="lazy">` : ''}<figcaption>${esc(n)}</figcaption></figure>`;
        })
        .join('') + `<button class="cqb" data-do="cmdr" data-a="${esc(k)}">Trocar comandante</button>`
    : '';
};
function seats0() {
  const n = +$('count').value,
    sv = LS.get('seats', []);
  $('seats').innerHTML = [0, 1, 2, 3]
    .slice(0, n)
    .map((i) => {
      const s = sv[i] || {
        name: i ? 'Bot ' + (i + 1) : 'Você',
        bot: i ? '1' : '',
        deck: 'p:' + ['Federation Fleet', 'Klingon Fury', 'We Are the Borg', 'Landing Party'][i],
        txt: '',
      };
      return `<section class="seat"><div class="r"><label>Nome<input id="n${i}" maxlength="20" value="${esc(s.name)}"></label><label>Quem joga<select id="b${i}"><option value="">Pessoa</option><option value="1" ${s.bot ? 'selected' : ''}>Bot</option></select></label></div><label>Deck<select id="d${i}"><option value="own" ${s.deck === 'own' ? 'selected' : ''}>Colar minha lista</option>${
        LS.get('mine', []).length
          ? `<optgroup label="Meus decks">${LS.get('mine', [])
              .map(
                (m) =>
                  `<option value="${esc('m:' + m.name)}" ${'m:' + m.name === s.deck ? 'selected' : ''}>${esc(m.name)}</option>`,
              )
              .join('')}</optgroup>`
          : ''
      }${[...new Set(PD.map((d) => d[1]))]
        .map(
          (y) =>
            `<optgroup label="Precons de ${y}">${PD.filter((d) => d[1] === y)
              .map((d) => `<option value="${esc('p:' + d[0])}" ${'p:' + d[0] === s.deck ? 'selected' : ''}>${esc(d[0])}</option>`)
              .join('')}</optgroup>`,
        )
        .join(
          '',
        )}<optgroup label="Treino, funciona sem internet">${names.map((x) => `<option ${x === s.deck ? 'selected' : ''}>${x}</option>`).join('')}</optgroup></select></label><div class="cm" id="c${i}">${cmdr(s.deck)}</div><label id="w${i}" ${s.deck === 'own' ? '' : 'hidden'}>Lista exportada em texto (nomes em inglês)<textarea id="t${i}" placeholder="Commander&#10;1 Jean-Luc Picard, Luminary&#10;&#10;Deck&#10;1 Sol Ring&#10;10 Island">${esc(s.txt)}</textarea></label></section>`;
    })
    .join('');
}
const keepSeats = () => {
  const o = LS.get('seats', []);
  for (let i = 0; i < 4; i++)
    if ($('n' + i)) o[i] = { name: $('n' + i).value, bot: $('b' + i).value, deck: $('d' + i).value, txt: $('t' + i).value };
  LS.set('seats', o);
  LS.set('opt', { mode: $('mode').value, count: $('count').value, life: $('life0').value, speed: $('speed').value });
  return o;
};
$('setup').addEventListener('change', (e) => {
  if (e.target.id === 'count') {
    if (+e.target.value < 4) $('mode').value = 'ffa';
    seats();
  }
  if (e.target.id === 'mode' && e.target.value === 'duo' && $('count').value !== '4') {
    $('count').value = '4';
    seats();
  }
  if (0) {
    $('w' + e.target.id[1]).hidden = e.target.value !== 'own';
    $('c' + e.target.id[1]).innerHTML = cmdr(e.target.value);
  }
  keepSeats();
});
let skip = false;
/* baixa as artes antes da partida; o Chrome guarda em cache para as próximas */
const GOT = new Set();
async function preload(urls) {
  const l = [...new Set(urls)].filter((u) => u && !GOT.has(u));
  if (!l.length) return true;
  let done = 0,
    bad = 0,
    stop = '';
  const t0 = Date.now();
  dlg(
    `<h2>Preparando as cartas</h2><p id="plt" role="status">Baixando ${l.length} artes.</p><div class="pbar"><i id="plb"></i></div><div class="acts"><button class="go" data-do="plskip">Começar já</button><button data-do="plstop">Cancelar</button></div><p style="margin-top:14px">Na primeira vez demora mais. Depois as artes ficam guardadas no Chrome.</p>`,
  );
  DO.plskip = () => {
    stop = 'go';
    $('dlg').close();
  };
  DO.plstop = () => {
    stop = 'no';
    $('dlg').close();
  };
  const one = (u) =>
    new Promise((ok) => {
      const im = new Image(),
        t = setTimeout(() => {
          bad++;
          ok();
        }, 20000);
      im.onload = () => {
        clearTimeout(t);
        GOT.add(u);
        ok();
      };
      im.onerror = () => {
        clearTimeout(t);
        bad++;
        ok();
      };
      im.src = u;
    });
  let k = 0;
  const halt = new Promise((ok) => {
    $('dlg').addEventListener(
      'close',
      () => {
        if (!stop) stop = 'go';
        ok();
      },
      { once: true },
    );
  });
  const work = async () => {
    while (k < l.length && !stop) {
      await one(l[k++]);
      done++;
      if (!stop && $('plb')) {
        $('plb').style.width = (done / l.length) * 100 + '%';
        const s = Math.ceil((((Date.now() - t0) / done) * (l.length - done)) / 1000);
        $('plt').textContent = `${done} de ${l.length} artes.` + (done > 12 && s > 1 ? ` Faltam cerca de ${s} segundos.` : '');
      }
    }
  };
  await Promise.race([Promise.all(Array.from({ length: 8 }, work)), halt]);
  if (!stop) {
    stop = 'go';
    $('dlg').close();
  }
  if (bad) toast(`${bad} arte(s) não carregaram e vão aparecer em texto.`);
  return stop !== 'no';
}
function build(all, lists, mode, life) {
  S = {
    man: all.some((s) => s.bot) ? 0 : 1,
    n: 0,
    cards: {},
    pl: [],
    stack: [],
    log: [],
    turn: 0,
    act: 0,
    ph: 0,
    att: {},
    view: 0,
    mull: true,
    first: (Math.random() * all.length) | 0,
    dk: all.map((s) => s.deck),
  };
  all.forEach((s, i) => {
    const l = lists[i];
    if (!l.cmd.length) {
      const k = l.list.findIndex((x) => /Legendary.*(Creature|Vehicle)/.test(DB[key(x)]?.t || ''));
      if (k >= 0) l.cmd = l.list.splice(k, 1);
    }
    const p = {
      name: s.name.trim() || 'Jogador ' + (i + 1),
      bot: !!s.bot,
      team: mode === 'duo' ? i % 2 : i,
      life,
      poison: 0,
      cd: {},
      lib: [],
      hand: [],
      bf: [],
      gy: [],
      ex: [],
      cmd: [],
    };
    S.pl.push(p);
    p.lib = shuffle(l.list.map((x) => add(key(x), i)));
    p.cmd = l.cmd.map((x) => add(key(x), i, { cmd: true }));
    draw(i, 7);
  });
  return S;
}
$('start').onclick = async () => {
  if (ROOM) roomLeave(false);
  const n = +$('count').value,
    all = keepSeats().slice(0, n),
    msg = (t) => ($('msg').textContent = t);
  const lists = all.map((s) => (s.deck === 'own' ? parse(s.txt) : precon(s.deck) || parse(PLIST[s.deck] || PLIST[names[0]])));
  for (let i = 0; i < n; i++)
    if (lists[i].list.length + lists[i].cmd.length < 8)
      return msg(`O deck de ${all[i].name} está vazio ou curto demais. Cole uma linha por carta, como "1 Sol Ring".`);
  $('start').disabled = true;
  const r = await load(
    lists.flatMap((l) => [...l.cmd, ...l.list]),
    msg,
  );
  $('start').disabled = false;
  if (r.off && r.bad.length)
    return msg(
      'Sem acesso ao Scryfall, os precons não abrem. Baixe o arquivo e abra no Google Chrome, ou escolha um deck de treino.',
    );
  if (r.bad.length && !skip) {
    skip = true;
    return msg(
      (r.off ? 'Não consegui falar com o Scryfall. ' : '') +
        `Sem dados de ${r.bad.length} carta(s): ${r.bad.slice(0, 12).join(', ')}${r.bad.length > 12 ? '...' : ''}.\nCorrija os nomes ou clique em Começar de novo para jogar assim mesmo.`,
    );
  }
  skip = false;
  {
    const o = {};
    for (const l of lists) for (const x of [...l.cmd, ...l.list]) if (DB[key(x)]) o[key(x)] = DB[key(x)];
    const all = { ...LS.get('cards', {}), ...o };
    LS.set('cards', Object.keys(all).length > 1500 ? o : all);
  }
  msg(r.off ? 'Sem internet: jogando sem as imagens.' : '');
  $('start').disabled = true;
  const ok = await preload(
    [...lists.flatMap((l) => l.cmd), ...lists.flatMap((l) => l.list)].flatMap((x) => {
      const d = DB[key(x)];
      return d ? [d.i, d.b?.i] : [];
    }),
  );
  $('start').disabled = false;
  if (!ok) return msg('');
  speed = +$('speed').value;
  undo = [];
  paused = false;
  const life = Math.max(1, +$('life0').value || 40);
  build(all, lists, $('mode').value, life);
  const h = S.pl.findIndex((p) => !p.bot);
  if (h < 0) {
    S.view = 0;
    S.mull = false;
    show();
    begin(S.first);
  } else {
    S.view = h;
    S.cover = S.pl.filter((p) => !p.bot).length > 1;
    show();
  }
  draw_();
};
function show() {
  for (const x of ['setup', 'top', 'foot', ...PG.map((p) => 'p-' + p[0])]) if ($(x)) $(x).hidden = true;
  $('game').hidden = false;
}
$('resume').onclick = () => {
  if (ROOM) roomLeave(false);
  const s = LS.get('save');
  if (!s) return;
  Object.assign(DB, s.db);
  S = s.S;
  undo = [];
  speed = +$('speed').value;
  show();
  draw_();
};
Object.assign(DB, LS.get('cards', {}));
const op = LS.get('opt');
if (op) {
  $('mode').value = op.mode;
  $('count').value = op.count;
  $('life0').value = op.life;
  $('speed').value = op.speed;
}
seats();
go(/^#sala-/i.test(location.hash) ? 'online' : 'inicio');
if (LS.get('acct')) fb().catch(() => {});
$('resume').hidden = !LS.get('save');
addEventListener('beforeunload', () => {});
window.__q = {
  pre: precon,
  DB,
  trigs,
  cond,
  plan,
  clean,
  acts,
  D,
  act,
  draw_,
  pow,
  tou,
  has,
  move,
  unk,
  full,
  get NET() {
    return NET;
  },
  get ROOM() {
    return ROOM;
  },
  get S() {
    return S;
  },
  set speed(v) {
    speed = v;
  },
  parse,
  DO,
};
