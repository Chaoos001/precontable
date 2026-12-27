/* ---------- trocar o comandante do deck ---------- */
function cmdSwap(k, l) {
  const o = LS.get('cmdr', {})[k];
  if (!l || !o?.length) return l;
  const tot = l.cmd.length + l.list.length,
    list = [...l.list];
  for (const n of o) {
    const x = list.findIndex((z) => key(z) === key(n));
    if (x >= 0) list.splice(x, 1);
  }
  for (const n of l.cmd) if (!o.some((z) => key(z) === key(n)) && o.length + list.length < tot) list.push(n);
  return { cmd: [...o], list };
}
const canCmd = (d) =>
  !!d &&
  ((/Legendary/.test(d.t) &&
    (/Creature/.test(d.t) || (/Vehicle|Spacecraft/.test(d.t) && /\d/.test(d.p || '')) || /Background/.test(d.t))) ||
    /can be your commander/.test(d.x || ''));
const ident = (d) => {
  if (!d) return '';
  if (d.ci != null) return d.ci;
  const b = /Basic/.test(d.t);
  return [
    ...new Set(
      ((d.m || '') + (b ? d.x || '' : (d.x || '').replace(/\([^)]*\)/g, '')) + (d.b ? (d.b.m || '') + (d.b.x || '') : '')).match(
        /[WUBRG](?=[}\/])/g,
      ) || [],
    ),
  ].join('');
};
const pairs = (a, b) => {
  const f = (d) => d.x || '',
    P = /\bPartner(?! with)\b/,
    w = (x, y) => f(x).includes('Partner with ' + y.n) || f(x).includes('Partner with ' + y.n.split(',')[0]);
  return (
    (P.test(f(a)) && P.test(f(b))) ||
    w(a, b) ||
    w(b, a) ||
    (/Friends forever/.test(f(a)) && /Friends forever/.test(f(b))) ||
    (/Choose a Background/.test(f(a)) && /Background/.test(b.t)) ||
    (/Choose a Background/.test(f(b)) && /Background/.test(a.t)) ||
    (/Doctor's companion/.test(f(a)) && /Time Lord Doctor/.test(b.t)) ||
    (/Doctor's companion/.test(f(b)) && /Time Lord Doctor/.test(a.t))
  );
};
const CQ = { k: null, sel: [], xtra: [] };
DO.cmdr = async (k) => {
  const l0 = precon0(k);
  if (!l0) return;
  CQ.k = k;
  CQ.sel = [...precon(k).cmd];
  CQ.xtra = [];
  CQ.back = $('dlg').open;
  dlg(`<h2>Trocar comandante</h2><p id="cqm" role="status">Carregando as cartas do deck.</p><div class="acts">${closeB}</div>`);
  await load([...l0.cmd, ...l0.list, ...CQ.sel], (t) => {
    if ($('cqm')) $('cqm').textContent = t;
  });
  if (!$('cqm') || !$('dlg').open) return;
  cqDraw();
};
function cqDraw(msg) {
  const k = CQ.k,
    l0 = precon0(k),
    all = [...new Set([...l0.cmd, ...CQ.sel, ...CQ.xtra, ...l0.list])],
    rest = [...l0.cmd, ...l0.list].map((n) => DB[key(n)]).filter(Boolean),
    off = (ci) => rest.filter((d) => [...ident(d)].some((x) => !ci.includes(x)));
  const c = all
    .map((n) => DB[key(n)])
    .filter(canCmd)
    .map((d) => ({ d, f: off(ident(d)).length }))
    .sort(
      (a, b) =>
        (l0.cmd.some((n) => key(n) === key(b.d.n)) ? 1 : 0) - (l0.cmd.some((n) => key(n) === key(a.d.n)) ? 1 : 0) ||
        a.f - b.f ||
        a.d.n.localeCompare(b.d.n),
    );
  const ss = CQ.sel.map((n) => DB[key(n)]).filter(Boolean),
    ci = [...new Set(ss.flatMap((d) => [...ident(d)]))].join(''),
    bad = off(ci),
    y = $('dlg').open && $('dlg').querySelector('#cqq') ? $('dlg').scrollTop : 0;
  dlg(`<h2>Comandante de ${esc(dname(k))}</h2><p>${c.length} cartas deste deck podem comandar. O comandante que sair volta para o deck.</p>${msg ? `<p class="tm" role="status">${esc(msg)}</p>` : ''}<div class="grid">${c
    .map(({ d, f }) => {
      const on = CQ.sel.some((n) => key(n) === key(d.n));
      return `<button class="pk ${on ? 'on' : ''}" data-do="cqs" data-a="${esc(d.n)}" aria-pressed="${on}" aria-label="${esc(d.n)}"><div class="card" style="--c:#c9a348"><div class="tx"><b>${esc(d.n)}</b></div>${d.i ? `<img src="${esc(d.i)}" alt="">` : ''}</div><span>${esc(d.n)}</span><small class="${f ? 'cw' : ''}">${l0.cmd.some((n) => key(n) === key(d.n)) ? 'Original' : f ? `${f} cartas fora das cores` : 'Todas as cores servem'}</small></button>`;
    })
    .join('')}</div>
 ${ss.length && bad.length ? `<p class="cw">Com ${esc(ss.map((d) => d.n).join(' e '))}, ${bad.length} cartas ficam fora da identidade de cor: ${esc([...new Set(bad.map((d) => d.n))].slice(0, 10).join(', '))}${bad.length > 10 ? ' e outras' : ''}. Pela regra elas não poderiam estar no deck, mas a mesa deixa jogar.</p>` : ''}
 <h3>Outro comandante, fora do deck</h3><div class="tw"><input id="cqq" placeholder="Nome em inglês, ex.: Kotori, Pilot Prodigy"><button data-do="cqa">Procurar</button></div>
 <div class="acts"><button class="go" data-do="cqok" ${CQ.sel.length ? '' : 'disabled'}>Usar ${esc(CQ.sel.join(' e ') || 'este comandante')}</button><button data-do="cqo">Voltar ao original</button>${closeB}</div>`);
  $('dlg').scrollTop = y;
  $('cqq').onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      DO.cqa();
    }
  };
}
DO.cqs = (n) => {
  const d = DB[key(n)],
    on = CQ.sel.some((x) => key(x) === key(n));
  if (on) {
    CQ.sel = CQ.sel.filter((x) => key(x) !== key(n));
    return cqDraw();
  }
  const a = CQ.sel.length === 1 && DB[key(CQ.sel[0])];
  CQ.sel = a && pairs(a, d) ? [CQ.sel[0], d.n] : [d.n];
  cqDraw();
};
DO.cqa = async () => {
  const q = $('cqq').value.trim();
  if (!q) return;
  try {
    let n = q;
    const r = await fetch('https://api.scryfall.com/cards/named?fuzzy=' + encodeURIComponent(q));
    if (!r.ok) return cqDraw('Não achei essa carta. Confira o nome em inglês.');
    n = (await r.json()).name.split(' // ')[0];
    await load([n], () => {});
    const d = DB[key(n)];
    if (!canCmd(d)) return cqDraw(`${n} não pode ser comandante.`);
    CQ.xtra.push(d.n);
    DO.cqs(d.n);
  } catch {
    cqDraw('Sem resposta do Scryfall. Tente de novo.');
  }
};
const cqSave = async (v) => {
  const k = CQ.k,
    o = { ...LS.get('cmdr', {}) };
  if (v) o[k] = v;
  else delete o[k];
  LS.set('cmdr', o);
  {
    const c = { ...LS.get('cards', {}) };
    for (const n of v || []) if (DB[key(n)]) c[key(n)] = DB[key(n)];
    LS.set('cards', c);
  }
  $('dlg').close();
  if ($('seats')) seats();
  if (typeof ROOM !== 'undefined' && ROOM && !NET && myKey() === k) {
    try {
      await FB.update(R(`rooms/${ROOM.code}/seats/${seatOf(USER.uid)}`), deckPack(k));
    } catch (x) {
      toast(netErr(x));
    }
  }
  toast(v ? `${v.join(' e ')} agora comanda ${dname(k)}.` : `${dname(k)} voltou ao comandante original.`);
  if (!$('p-decks').hidden) DO.deck(k);
};
DO.cqok = () => {
  const l0 = precon0(CQ.k),
    same = l0.cmd.length === CQ.sel.length && CQ.sel.every((n) => l0.cmd.some((z) => key(z) === key(n)));
  cqSave(same ? null : CQ.sel);
};
DO.cqo = () => cqSave(null);
DO.cmdo = () => DO.cmdr(myKey());
/* sortear decks */
DO.rnd = (a) => {
  keepSeats();
  const o = LS.get('seats', []),
    n = +$('count').value,
    u = new Set(),
    y = a === 'ano' ? PD[(Math.random() * PD.length) | 0][1] : null,
    pool = PD.filter((d) => !y || d[1] === y);
  for (let i = 0; i < n; i++)
    if (a !== 'bots' || o[i]?.bot) {
      let d,
        t = 0;
      do d = pool[(Math.random() * pool.length) | 0];
      while (u.has(d[0]) && t++ < 40);
      u.add(d[0]);
      o[i].deck = 'p:' + d[0];
    }
  LS.set('seats', o);
  seats();
  toast(y ? `Decks sorteados entre os precons de ${y}.` : 'Decks sorteados.');
};
/* números da partida, resumo e revanche */
const stat = (ev, x) => {
  const q = (p) => (P(p).st ??= { d: 0, s: 0, c: 0, k: 0 });
  if (ev === 'dmg' && x.cb) q(x.p).d += x.n;
  else if (ev === 'cast') q(x.p).s++;
  else if (ev === 'draw') q(x.p).c++;
  else if (ev === 'die') q(x.p).k++;
};
const LC = ['#4fe3d2', '#ffb03a', '#ff8a7a', '#b9a2ff'];
function chart() {
  const h = [...(S.lh || []), S.pl.map((p) => p.life)];
  if (h.length < 2) return '';
  const W = 620,
    H = 190,
    mx = Math.max(40, ...h.flat()),
    X = (i) => 34 + (i / (h.length - 1)) * (W - 44),
    Y = (v) => 10 + (1 - Math.max(0, v) / mx) * (H - 34);
  return `<h3>Vida ao longo da partida</h3><svg viewBox="0 0 ${W} ${H}" class="lh" role="img" aria-label="Vida de cada jogador por turno">${[0, 0.5, 1].map((f) => `<line x1="34" x2="${W - 10}" y1="${Y(mx * f)}" y2="${Y(mx * f)}" stroke="#ffffff22"/><text x="28" y="${Y(mx * f) + 4}" text-anchor="end">${Math.round(mx * f)}</text>`).join('')}${S.pl.map((p, j) => `<polyline fill="none" stroke="${LC[j]}" stroke-width="3" stroke-linejoin="round" points="${h.map((r, i) => X(i).toFixed(1) + ',' + Y(r[j]).toFixed(1)).join(' ')}"/>`).join('')}</svg><p class="lg">${S.pl.map((p, j) => `<span><i style="background:${LC[j]}"></i>${esc(p.name)}</span>`).join('')}</p>`;
}
DO.recap = () => {
  const t = S.g0 ? Math.round((((S.over && rcT) || Date.now()) - S.g0) / 60000) : 0,
    cm = (j) =>
      Object.values(S.cards)
        .filter((c) => c.cmd && c.o === j)
        .map((c) => D(c).n)
        .join(' e ');
  dlg(
    `<h2>${S.over ? 'Vitória de ' + esc(S.over) : 'Resumo até agora'}</h2><p>${S.round || 1} turnos${t ? `, ${t} min` : ''}.</p><div class="rt"><table><thead><tr><th>Jogador</th><th class="n">Vida</th><th class="n">Dano de combate</th><th class="n">Mágicas</th><th class="n">Compras</th><th class="n">Criaturas perdidas</th></tr></thead><tbody>${S.pl.map((p, j) => `<tr><td><strong>${esc(p.name)}</strong><br><small>${esc(S.dk?.[j] ? dname(S.dk[j]) : '')}${cm(j) ? ' · ' + esc(cm(j)) : ''}</small></td><td class="n">${p.life}</td><td class="n">${p.st?.d || 0}</td><td class="n">${p.st?.s || 0}</td><td class="n">${p.st?.c || 0}</td><td class="n">${p.st?.k || 0}</td></tr>`).join('')}</tbody></table></div>${chart()}<div class="acts">${S.over && !NET ? `<button class="go" data-do="rematch">Revanche com os mesmos decks</button><button data-do="quit2">Trocar decks</button>` : ''}<button data-do="log">Registro completo</button>${closeB}</div>`,
  );
};
DO.rematch = () => {
  $('dlg').close();
  DO.quit();
  $('start').click();
};
DO.quit2 = () => {
  $('dlg').close();
  DO.quit();
};
let rcS = null,
  rcT = 0;
const recapAuto = () => {
  if (S?.over && rcS !== S.g0) {
    rcS = S.g0;
    rcT = Date.now();
    setTimeout(() => {
      if (S?.over && !$('game').hidden && !$('dlg').open) DO.recap();
    }, 900);
  }
};
/* o que aconteceu desde o meu último turno */
const newsL = () => {
  const me = P(S.view).name,
    q = S.log.map((x, i) => (/^Turno \d+: vez de /.test(x) && x.endsWith('vez de ' + me) ? i : -1)).filter((i) => i >= 0);
  return q.length > 1 ? S.log.slice(q.at(-2) + 1, q.at(-1)) : [];
};
DO.news = () => {
  const l = newsL();
  let g = [['Seu turno anterior', []]];
  for (const x of l) {
    const m = x.match(/^Turno \d+: vez de (.+)$/);
    if (m) g.push(['Turno de ' + m[1], []]);
    else g.at(-1)[1].push(x);
  }
  g = g.filter(([t, a], i) => i || a.length);
  dlg(
    `<h2>O que aconteceu</h2>${
      g
        .slice(g[0][0] === 'Seu turno anterior' ? 1 : 0)
        .map(
          ([t, a]) =>
            `<h3>${esc(t)}</h3>${a.length ? `<ul class="nw">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p>Nada de novo.</p>'}`,
        )
        .join('') || '<p>Nada ainda.</p>'
    }<div class="acts">${closeB}</div>`,
  );
};
/* atacar com todas e força na mesa */
const atkL = () =>
  P(S.view).bf.filter((id) => {
    const c = C(id);
    return is(c, 'Creature') && !c.tap && haste(c) && !has(c, 'Defender') && pow(c) > 0 && S.att?.[id] == null;
  });
DO.allatk = () =>
  act(() => {
    for (const id of atkL()) setAtk(id);
  });
const force = (i) =>
  P(i)
    .bf.map(C)
    .filter((c) => is(c, 'Creature') && !c.tap)
    .reduce((a, c) => a + pow(c), 0);
/* fichas iguais agrupadas */
function grpTok(l) {
  if (S.ph === 1 && l.length && where(l[0].id)?.[0] === S.view && S.act === S.view) return l.map((c) => [c, 0, 0]);
  const m = new Map();
  for (const c of l) {
    const k = c.tok
      ? [
          D(c).n,
          D(c).p,
          !!c.tap,
          c.pp || 0,
          c.ct || 0,
          c.dmg || 0,
          !!c.sick,
          c.goad ?? '',
          c.stun || 0,
          JSON.stringify([c.eot, c.kwc, c.mut, c.np]),
        ].join('|')
      : c.id;
    m.has(k) ? m.get(k).push(c) : m.set(k, [c]);
  }
  return [...m.values()].flatMap((g) =>
    g.map((c, i) => [c, g.length > 2 && i ? 1 : 0, g.length > 2 && i === g.length - 1 ? g.length : 0]),
  );
}
/* ritmo dos bots durante a partida */
const SPD = [
  [2600, 'devagar'],
  [1400, 'normal'],
  [600, 'rápido'],
  [250, 'muito rápido'],
];
DO.spd = () => {
  const i = SPD.findIndex((x) => x[0] === speed);
  speed = SPD[(i + 1) % SPD.length][0];
  if ([...$('speed').options].some((o) => +o.value === speed)) {
    $('speed').value = speed;
  }
  DO.more();
};
/* texto em português, quando a carta foi impressa aqui */
DO.ptx = async (n) => {
  const e = $('ptb');
  if (!e) return;
  const c = LS.get('ptx', {});
  let t = c[n];
  if (t == null) {
    e.disabled = true;
    e.textContent = 'Procurando.';
    try {
      const r = await fetch(
        'https://api.scryfall.com/cards/search?unique=prints&include_multilingual=true&q=' +
          encodeURIComponent(`!"${n}" lang:pt`),
      );
      if (r.status === 404) t = '';
      else if (!r.ok) throw 0;
      else {
        const x = (await r.json()).data.find((z) => z.printed_text || z.card_faces?.some((f) => f.printed_text));
        t = x
          ? x.printed_text
            ? `${x.printed_name || n}\n${x.printed_type_line || ''}\n\n${x.printed_text}`
            : x.card_faces.map((f) => `${f.printed_name || ''}\n${f.printed_text || ''}`).join('\n\n')
          : '';
      }
      c[n] = t;
      LS.set('ptx', c);
    } catch {
      if ($('ptb')) {
        $('ptb').disabled = false;
        $('ptb').textContent = 'Sem resposta. Tentar de novo';
      }
      return;
    }
  }
  if (!$('ptb')) return;
  if (t) {
    $('pto').textContent = t;
    $('ptb').remove();
  } else {
    $('ptb').disabled = true;
    $('ptb').textContent = 'Não foi impressa em português';
  }
};

/* ---------- interface: ícones, folha da carta, escolha de deck, menu ---------- */
const IC = {
  auto: 'M13 3 5 14h6l-1 7 8-11h-6z',
  hand: 'M8 12V6a1.5 1.5 0 0 1 3 0v5V4.500a1.500 1.500 0 0 1 3 0V11V6a1.500 1.500 0 0 1 3 0v8c0 4-2 7-6 7-3 0-4.500-1.500-6-4l-2-3.500c-.5-1.500 1.500-2.500 2.500-1.200z',
  undo: 'M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 5l12 7-12 7z',
  tool: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  chat: 'M4 5h16v11H9l-5 4z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  dice: 'M5 5h14v14H5zM9 9h.01M15 15h.01M12 12h.01',
};
const ic = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const bb = (d, i, t, c = '', x = '') =>
  `<button data-do="${d}" class="${c}" aria-label="${t}" title="${t}" ${x}>${ic(i)}<span>${t}</span></button>`;
const barH = () => {
  const pz = NET ? S.hold : paused,
    hb = S.pl.some((p) => p.bot);
  return `<b>Precontable</b>${bb('undo', 'undo', 'Desfazer', '', undo.length ? '' : 'disabled')}${NET ? bb('chat', 'chat', ROOM?.unread ? 'Conversa (nova)' : 'Conversa', ROOM?.unread ? 'on' : '') : ''}${hb ? bb('pause', pz ? 'play' : 'pause', pz ? 'Retomar bots' : 'Pausar bots', pz ? 'on' : '') : ''}${bb('man2', S.man ? 'hand' : 'auto', S.man ? 'Manual' : 'Auto', S.man ? 'on' : '')}${bb('tools', 'tool', 'Ferramentas', 'tool')}${bb('more', 'menu', 'Menu')}<span class="turn">${NET && ROOM?.conn === false ? 'Sem conexão. ' : ''}<strong>Turno ${S.round ?? Math.max(1, Math.ceil(S.turn / S.pl.length))}</strong><span class="who">${S.act === S.view && !S.pl[S.act].bot ? 'Sua vez' : 'Vez de ' + esc(P(S.act).name)}${S.dn ? ', ' + S.dn.toLowerCase() : ''}</span><span id="clk"></span></span>`;
};
/* símbolos de mana no texto das cartas */
const sym = (t) =>
  t.replace(/\{([^}]+)\}/g, (z, x) =>
    x === 'T'
      ? '<i class="sy tp" title="Virar">↷</i>'
      : x === 'Q'
        ? '<i class="sy tp">↶</i>'
        : `<i class="sy" style="background:${MCOL[x] || MCOL[x[0]] || '#cfc4bd'}">${esc(x)}</i>`,
  );
/* folha da carta */
let mxy = [0, 0];
/* celular/tablet: sempre o painel de baixo. No iPhone, com a página afastada pelo zoom, innerWidth pode passar de 820 mesmo na tela pequena. */
const menuSheet = () =>
  innerWidth <= 820 ||
  innerHeight <= 520 ||
  matchMedia('(max-width: 820px), (max-height: 520px), (pointer: coarse)').matches ||
  !!document.getElementById('game')?.classList.contains('mv');
function sheet(m, id) {
  const c = C(id),
    d = D(c),
    w = where(id),
    bf = w[1] === 'bf',
    q = new Map([...m.querySelectorAll('button')].map((b) => [b.dataset.m, b.textContent])),
    has1 = (k) => q.has(k),
    b = (k, t, cl = '') => (has1(k) ? `<button data-m="${k}" class="${cl}">${t || esc(q.get(k))}</button>` : '');
  const A = acts(d),
    pt =
      (is(c, 'Creature') || /\d/.test(d.p || '')) && (c.np || numP(d))
        ? `${pow(c)}/${tou(c) - (c.dmg || 0)}`
        : d.t.includes('Planeswalker')
          ? `Lealdade ${c.ct ?? d.ly}`
          : '';
  const ab =
    [...q.keys()]
      .filter((k) => /^act\d+$/.test(k))
      .map((k) => {
        const a = A[+k.slice(3)],
          ok = a.hand || canAct(id, a);
        return `<button data-m="${k}" class="sa ${ok ? 'ok' : ''}"><b>${sym(esc(a.l))}</b>${a.e && !a.eq && !a.crew && !a.hand ? `<span>${sym(esc(a.e.replace(/~/g, d.n)))}</span>` : ''}</button>`;
      })
      .join('') +
    (c.prep && (c.d || DB[c.k])?.sp ? '<button data-m="prep" class="sa ok"><b>Conjurar a mágica preparada</b></button>' : '');
  const pr = [
    c.mf ? b('flip', 'Virar para cima', 'go') : '',
    b('pex', 'Jogar do exílio', 'go'),
    b('cast', is(c, 'Land') ? 'Baixar terreno' : 'Conjurar', w[1] === 'hand' || w[1] === 'cmd' ? 'go' : ''),
    b('tap'),
    b('take', bf ? 'Tomar o controle' : 'Pôr no meu campo'),
    b('lend'),
    b('free'),
    b('noxy'),
  ].join('');
  const tg = [...q.keys()]
    .filter((k) => /^trg/.test(k))
    .map((k) => b(k, esc(q.get(k).replace(/^Disparar: /, ''))))
    .join('');
  const mv =
    [
      ['zhand', 'Mão'],
      ['zbf', 'Campo'],
      ['zgy', 'Cemitério'],
      ['zex', 'Exílio'],
      ['zcmd', 'Comando'],
      ['zlib', 'Topo'],
      ['bot', 'Fundo'],
    ]
      .map(([k, t]) => b(k, t))
      .join('') + (bf ? b('sac', 'Sacrificar') : '');
  const st = (t, v, a, z) =>
    `<div class="sp"><span>${t}</span>${has1(a) ? `<button data-m="${a}" aria-label="Tirar ${t}">−</button>` : ''}<b>${v}</b><button data-m="${z}" aria-label="Pôr ${t}">+</button></div>`;
  const more = ['kwm', 'an', c.mf ? '' : 'flip', 'copy', 'ctrl'].map((k) => b(k)).join('');
  m.innerHTML = `<div class="sh"><button data-m="see" class="sc" tabindex="-1" aria-label="Ampliar a carta" style="--cw:62px">${cardH(id, { still: 1 }).replace(' tap', '')}</button><div><h3>${esc(d.n)}</h3><p>${esc(d.t)}</p>${pt ? `<strong>${pt}</strong>` : ''}<button data-m="see" class="lk">Ver carta grande</button></div></div>${(c.mk || []).map((q) => `<p class="mkt"><strong>${esc(q.n)}, de ${esc(P(q.i).name)}:</strong> when ${esc(q.c.replace('~', 'this creature'))}, ${esc(q.e)}</p>`).join('')}${ab}${pr ? `<div class="sg">${pr}</div>` : ''}${mv ? `<h4>Mover para</h4><div class="sm">${mv}</div>` : ''}${bf ? `<h4>Contadores</h4>${st('+1/+1', c.pp || 0, 'm1', 'p1')}${st(d.t.includes('Planeswalker') ? 'Lealdade' : 'Outros', c.ct || 0, 'c0', 'c1')}${is(c, 'Creature') ? st('Dano', c.dmg || 0, 'd0', 'd1') : ''}` : ''}${tg ? `<details ${unk(d).length ? 'open' : ''}><summary>Disparar um gatilho</summary>${tg}</details>` : ''}${more ? `<details><summary>Mais ações</summary>${more}</details>` : ''}`;
  m.className = menuSheet() ? 'bs' : '';
  m.querySelectorAll('details').forEach((d) =>
    d.addEventListener('toggle', () => {
      if (m.className === 'bs') {
        d.open && d.scrollIntoView({ block: 'nearest' });
        return;
      }
      const t = innerHeight - m.offsetHeight - 8;
      if (m.offsetTop > t) m.style.top = Math.max(8, t) + 'px';
    }),
  );
}
$('menu').addEventListener('click', (e) => {
  const a = e.target.closest('[data-m]')?.dataset.m,
    id = mid;
  if (/^(p1|m1|c1|c0|d1)$/.test(a || ''))
    setTimeout(() => {
      if (S && C(id) && where(id)) menu(id, ...mxy);
    });
});
/* escolher deck pela arte */
const DP = { t: '0', q: '', y: '', c: new Set() };
DO.dpick = (t) => {
  DP.t = t;
  DP.q = '';
  dpDraw(1);
};
function dpDraw(first) {
  const Y = [...new Set(PD.map((d) => d[1]))],
    my = LS.get('mine', []),
    now = DP.t === 'on' ? myKey() : $('d' + DP.t)?.value;
  dlg(
    `<h2 tabindex="-1" autofocus>Escolher deck</h2><div class="dpf"><input id="dpq" placeholder="Deck, comandante ou carta" aria-label="Buscar" value="${esc(DP.q)}"><div class="cols" role="group" aria-label="Cores do comandante">${[
      ['W', 'Branco'],
      ['U', 'Azul'],
      ['B', 'Preto'],
      ['R', 'Vermelho'],
      ['G', 'Verde'],
    ]
      .map(
        ([x, t]) =>
          `<button data-do="dpc" data-a="${x}" aria-label="${t}" aria-pressed="${DP.c.has(x)}" style="background:${COL[x]};${x === 'B' ? 'color:#fff' : ''}">${x}</button>`,
      )
      .join(
        '',
      )}</div></div><div class="chs"><button data-do="dpy" data-a="" class="${DP.y ? '' : 'on'}">Todos</button>${my.length ? `<button data-do="dpy" data-a="m" class="${DP.y === 'm' ? 'on' : ''}">Meus decks</button>` : ''}${Y.map((y) => `<button data-do="dpy" data-a="${y}" class="${DP.y === y ? 'on' : ''}">${y}</button>`).join('')}${DP.t === 'on' ? '' : `<button data-do="dpy" data-a="t" class="${DP.y === 't' ? 'on' : ''}">Treino</button>`}</div><div class="dpg" id="dpg"></div><div class="acts">${DP.t === 'on' ? '' : '<button data-do="dset" data-a="own">Colar uma lista</button>'}<button data-do="dprnd">Sortear um</button>${closeB}</div>`,
  );
  const g = () => {
    const q = DP.q.trim().toLowerCase(),
      t = (k, n, c, s) =>
        `<button class="dt ${k === now ? 'on' : ''}" data-do="dset" data-a="${esc(k)}"><span class="im">${img(artOf(c))}</span><strong>${esc(n)}</strong><small>${esc(s || c || '')}</small></button>`;
    DP.l = [];
    let h = '';
    if ((!DP.y || DP.y === 'm') && !DP.c.size)
      h += my
        .filter((m) => !q || (m.name + m.txt).toLowerCase().includes(q))
        .map((m) => t('m:' + m.name, m.name, precon('m:' + m.name)?.cmd[0]))
        .join('');
    if (DP.y === 't')
      h += names
        .map(
          (n) =>
            `<button class="dt ${n === now ? 'on' : ''}" data-do="dset" data-a="${esc(n)}"><span class="im"></span><strong>${esc(n)}</strong><small>Funciona sem internet</small></button>`,
        )
        .join('');
    else if (DP.y !== 'm') {
      DP.l = PD.filter(
        (d) =>
          (!DP.y || d[1] === DP.y) &&
          (!q ||
            (d.q ??= [d[0], ...precon0('p:' + d[0]).cmd, ...precon0('p:' + d[0]).list].join('|').toLowerCase()).includes(q)) &&
          [...DP.c].every((x) => (ART[key(PC[d[2][0]][0])]?.c || '').includes(x)),
      );
      h += DP.l.map((d) => t('p:' + d[0], d[0], precon('p:' + d[0]).cmd[0], precon('p:' + d[0]).cmd.join(' e '))).join('');
    }
    $('dpg').innerHTML = h || '<p>Nenhum deck com esse filtro. Limpe a busca ou escolha outro ano.</p>';
  };
  g();
  $('dpq').oninput = (e) => {
    DP.q = e.target.value;
    g();
  };
  arts().then?.(() => {
    if ($('dpg') && first) g();
  });
  const o = $('dpg').querySelector('.on');
  if (first && o) o.scrollIntoView({ block: 'center' });
  else $('dlg').scrollTop = 0;
}
DO.dpy = (y) => {
  DP.y = y;
  dpDraw();
};
DO.dpc = (x) => {
  DP.c.has(x) ? DP.c.delete(x) : DP.c.add(x);
  dpDraw();
};
DO.dprnd = () => {
  const l = DP.l?.length ? DP.l : PD;
  DO.dset('p:' + l[(Math.random() * l.length) | 0][0]);
};
DO.dset = async (k) => {
  if (DP.t === 'on') {
    $('dlg').close();
    LS.set('odeck', k);
    if (ROOM && !NET)
      try {
        await FB.update(R(`rooms/${ROOM.code}/seats/${seatOf(USER.uid)}`), deckPack(k));
      } catch (x) {
        toast(netErr(x));
      }
    return;
  }
  if (k === 'own') {
    const i = DP.t;
    dlg(
      `<h2>Colar uma lista</h2><p>Uma carta por linha, com o nome em inglês. Serve o texto exportado da LigaMagic, Moxfield ou Archidekt.</p><textarea id="owt" rows="12" aria-label="Lista do deck" placeholder="Commander&#10;1 Jean-Luc Picard, Luminary&#10;&#10;Deck&#10;1 Sol Ring&#10;10 Island">${esc($('t' + i).value)}</textarea><div class="acts"><button class="go" data-do="owok">Usar esta lista</button>${closeB}</div>`,
    );
    return;
  }
  $('d' + DP.t).value = k;
  $('dlg').close();
  keepSeats();
  seats();
};
DO.owok = () => {
  const i = DP.t;
  $('t' + i).value = $('owt').value;
  $('d' + i).value = 'own';
  $('dlg').close();
  keepSeats();
  seats();
};
/* lugares da mesa contra bots */
const DEFD = ['Federation Fleet', 'Klingon Fury', 'We Are the Borg', 'Landing Party'];
function seats() {
  let n = +$('count').value,
    sv = LS.get('seats', []),
    duo = $('mode').value === 'duo';
  $('seats').innerHTML = [0, 1, 2, 3]
    .slice(0, n)
    .map((i) => {
      const s = sv[i] || { name: i ? 'Bot ' + (i + 1) : 'Você', bot: i ? '1' : '', deck: 'p:' + DEFD[i], txt: '' },
        l = s.deck === 'own' ? parse(s.txt || '') : precon(s.deck),
        c = l?.cmd || [];
      return `<section class="sx" id="c${i}"><button class="sa1" data-do="dpick" data-a="${i}" aria-label="Trocar o deck de ${esc(s.name)}"><span class="im">${c
        .slice(0, 2)
        .map((x) => img(artOf(x)))
        .join(
          '',
        )}</span><span class="ov"><strong>${esc(dname(s.deck))}</strong><small>${esc(c.join(' e ') || 'Deck de treino')}</small></span></button><div class="sb"><input id="n${i}" maxlength="20" aria-label="Nome" value="${esc(s.name)}"><button data-do="sbot" data-a="${i}" aria-pressed="${!!s.bot}">${s.bot ? 'Bot' : 'Pessoa'}</button></div><div class="sb"><button data-do="dpick" data-a="${i}">Trocar deck</button>${precon0(s.deck) ? `<button data-do="cmdr" data-a="${esc(s.deck)}">Comandante</button>` : ''}</div>${duo ? `<small class="du">Dupla ${i % 2 ? 'B' : 'A'}</small>` : ''}<input type="hidden" id="d${i}" value="${esc(s.deck)}"><input type="hidden" id="b${i}" value="${s.bot ? '1' : ''}"><textarea id="t${i}" hidden>${esc(s.txt || '')}</textarea></section>`;
    })
    .join('');
  segs();
  arts().then?.(() => {
    if (!seats.a) {
      seats.a = 1;
      if (!$('setup').hidden) seats();
    }
  });
}
DO.sbot = (i) => {
  $('b' + i).value = $('b' + i).value ? '' : '1';
  keepSeats();
  seats();
};
function segs() {
  document.querySelectorAll('#setup .opts select').forEach((s) => {
    let g = s.nextElementSibling;
    if (!g?.classList.contains('seg')) {
      g = document.createElement('div');
      g.className = 'seg';
      g.setAttribute('role', 'group');
      s.hidden = true;
      s.after(g);
    }
    g.innerHTML = [...s.options]
      .map(
        (o) =>
          `<button type="button" data-do="seg" data-a="${s.id}:${esc(o.value)}" aria-pressed="${o.value === s.value}">${esc(o.dataset.s || o.textContent)}</button>`,
      )
      .join('');
  });
}
DO.seg = (a) => {
  const [i, v] = a.split(':');
  $(i).value = v;
  $(i).dispatchEvent(new Event('change', { bubbles: true }));
  segs();
};
DO.rndq = async () => {
  dlg(
    `<h2>Sortear decks</h2><div class="tg"><button data-do="rnd" data-a="bots">Só dos bots</button><button data-do="rnd" data-a="todos">De todos</button><button data-do="rnd" data-a="ano">Todos do mesmo ano</button></div><div class="acts">${closeB}</div>`,
  );
};
{
  const f = DO.rnd;
  DO.rnd = (a) => {
    if ($('dlg').open) $('dlg').close();
    f(a);
  };
}
/* menu da partida */
DO.more = () => {
  const sw = (d, t, v) => `<button data-do="${d}" class="sw" aria-pressed="${!!v}"><span>${t}</span><i></i></button>`,
    r = (d, t) => `<button data-do="${d}" data-a="m">${t}</button>`;
  dlg(
    `<h2>Menu</h2><h3>Na mesa</h3><div class="tg">${r('tools', 'Ferramentas')}${r('tidy', 'Organizar minhas cartas')}${r('dice', 'Rolar dados e moeda')}${r('reveal', 'Revelar minha mão')}${r('look', 'Aparência da mesa')}${innerWidth > 820 ? r('keys', 'Trocar atalhos') : ''}</div><h3>Partida</h3><div class="tg">${r('news', 'O que aconteceu')}${r('recap', 'Resumo')}${r('log', 'Registro')}${r('help', 'Como jogar')}</div><h3>Preferências</h3>${sw('man1', 'Efeitos automáticos das cartas', !S.man)}${sw('manual1', 'Resolver sozinho o que não tem escolha', !LS.get('manual'))}${sw('stop1', 'Parar em toda jogada dos outros', LS.get('stop'))}${innerWidth > 820 ? sw('side1', 'Registro ao lado da mesa', LS.get('side')) : ''}${S.pl.some((p) => p.bot) ? `<div class="spd"><span>Ritmo dos bots</span><div class="seg">${SPD.map(([v, t]) => `<button data-do="spdv" data-a="${v}" aria-pressed="${v === speed}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div></div>` : ''}<div class="acts"><button data-do="quit1">Sair da partida</button>${closeB}</div>`,
  );
};
DO.manual1 = () => {
  LS.set('manual', !LS.get('manual'));
  DO.more();
};
DO.stop1 = () => {
  LS.set('stop', !LS.get('stop'));
  DO.more();
};
DO.side1 = () => {
  LS.set('side', !LS.get('side'));
  draw_();
  DO.more();
};
DO.spdv = (v) => {
  speed = +v;
  if ([...$('speed').options].some((o) => o.value === v)) $('speed').value = v;
  DO.more();
};
DO.quit1 = () => {
  $('dlg').close();
  DO.quit();
};
{
  const f = DO.tidy;
  DO.tidy = () => {
    if ($('dlg').open) $('dlg').close();
    f();
  };
  const g = DO.dice;
  DO.dice = () => {
    if ($('dlg').open) $('dlg').close();
    g.call(DO);
  };
}
/* ferramentas em grupos */
const acc = (k, t, h, n) =>
  `<details class="ac" name="ac" data-k="${esc(k)}"><summary>${esc(t)}${n ? `<small>${n}</small>` : ''}</summary>${h}</details>`;
function accUI() {
  const D0 = [...$('dlg').querySelectorAll('details.ac')];
  if (!D0.length) return;
  (D0.find((d) => d.dataset.k === QT.op) || D0[0]).open = true;
  D0.forEach((d) =>
    d.addEventListener('toggle', () => {
      if (d.open) QT.op = d.dataset.k;
    }),
  );
  const q = $('tqs');
  if (q)
    q.oninput = () => {
      const x = q.value.trim().toLowerCase();
      D0.forEach((d) => {
        d.removeAttribute('name');
        let n = 0;
        d.querySelectorAll('.tg button').forEach((b) => {
          const h = !!x && !b.textContent.toLowerCase().includes(x);
          b.hidden = h;
          if (!h) n++;
        });
        d.hidden = !!x && !n;
        d.open = x ? !!n : d.dataset.k === QT.op;
      });
    };
}

/* as cartas encolhem até caber no campo */
function fit() {
  if ($('game').hidden) return;
  document.querySelectorAll('#game .field').forEach((f) => {
    f.style.removeProperty('--cw');
    if (getComputedStyle(f).flexDirection === 'row') return;
    let w = parseFloat(getComputedStyle(f).getPropertyValue('--cw')) || 64;
    const mn = w * 0.52;
    for (let k = 0; k < 9 && w > mn && f.scrollHeight > f.clientHeight + 2; k++) {
      w *= 0.92;
      f.style.setProperty('--cw', w.toFixed(1) + 'px');
    }
  });
}
addEventListener('resize', () => {
  if (S) fit();
});
