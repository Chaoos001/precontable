/* ---------- o oponente decide: pagar, aceitar, recusar ---------- */
F2.unshift(
  [
    RX('pay \\{1\\} for each (.+ they control)'),
    (m) => (amtOk('the number of ' + plu(m[1])) ? { k: 'opay', w: 'the number of ' + plu(m[1]) } : null),
  ],
  [RX('(?:they|that player|that opponent) may pay \\{1\\} for each (\\w+) they control'), (m) => ({ k: 'opay', f: sing(m[1]) })],
  [
    RX('(?:they|that player|that opponent) may pay \\{X\\}, where X is the number of cards in their hand'),
    () => ({ k: 'opay', h: 1 }),
  ],
  [
    RX("creatures (?:they|that player|that opponent) controls? can't attack (.+?)s? you control (?:this turn|this combat)"),
    (m) => ({
      k: 'noatk',
      w: /^planeswalker$/i.test(m[1]) || /Jace/.test(m[1]) || /~/.test(m[1]) || /^[A-Z]/.test(m[1]) ? 'pw' : 'me',
      ...(/^planeswalker/i.test(m[1]) ? {} : { n: (m[1].match(/^[A-Z][\w']+/) || [''])[0] }),
    }),
  ],
  [RX("creatures can't attack (?:this combat|this turn)"), () => ({ k: 'noatk', w: 'all' })],
  [
    RX(
      "(?:they|that player|that opponent|creatures (?:they|that player) controls?) can't attack you(?: or (?:permanents|planeswalkers) you control)? (this combat|this turn|during their next turn)",
    ),
    (m) => ({ k: 'noatk', w: 'me', ...(/next/.test(m[1]) ? { nx: 1 } : {}) }),
  ],
);
const naOn = (p) =>
  (S.na || []).filter((e) =>
    e.nx ? e.p === p && S.act === p && S.turn > e.t && (e.u ??= S.turn) === S.turn : e.t === S.turn && (e.p == null || e.p === p),
  );
/* tira do combate os ataques proibidos; devolve quantos saíram */
function naCut() {
  let n = 0;
  for (const e of naOn(S.act))
    for (const a in S.att) {
      const w = S.atw?.[a],
        j = S.att[a];
      if (
        e.w === 'all' ||
        (e.w === 'me' && j === e.of) ||
        (e.w === 'pw' && w && j === e.of && (!e.n || D(C(w)).t.includes(e.n) || D(C(w)).n.includes(e.n)))
      ) {
        if (e.w === 'pw' && P(S.act).bot) {
          delete S.atw[a];
          continue;
        }
        delete S.att[a];
        if (S.atw) delete S.atw[a];
        n++;
      }
    }
  return n;
}
{
  const d0 = declare;
  declare = function () {
    const h = !P(S.act).bot,
      n = naCut();
    if (n && h) {
      toast('Um efeito impede esse ataque neste turno. As criaturas impedidas saíram do combate.');
      if (!Object.keys(S.att).length) return;
    }
    return d0();
  };
  const b0 = botPw;
  botPw = function (i) {
    b0(i);
    naCut();
  };
  const s0 = doStep0;
  doStep0 = function (i, c, s, ch) {
    if (s.k === 'noatk') {
      if (s.w === 'pw' && !s.n && !/planeswalkers you control/.test(D(c).x || '')) s = { ...s, n: D(c).t.split(' ').pop() };
      const j = s.w === 'all' ? null : (c.on ?? S.act);
      (S.na = (S.na || []).filter((e) => (e.nx && e.u == null) || e.t === S.turn)).push({
        p: j,
        of: i,
        w: s.w,
        n: s.n || '',
        t: S.turn,
        ...(s.nx ? { nx: 1 } : {}),
      });
      say(
        s.w === 'all'
          ? 'Criaturas não podem atacar neste turno'
          : `${P(j).name} não pode atacar ${s.w === 'pw' ? (s.n || 'planeswalkers') + ' de ' : ''}${P(i).name} ${s.nx ? 'no próximo turno' : 'neste turno'}`,
      );
      return;
    }
    if (s.k === 'opay') {
      const j = c.on ?? S.act,
        n = s.h ? P(j).hand.length : s.w ? amt(j, c, s.w) : P(j).bf.filter((x) => filt(s.f, C(x))).length;
      return s0(i, c, { k: 'pay', m: `{${n}}`, on: 1 }, ch);
    }
    if (s.k === 'ofr') {
      for (const j of pls(i, c, s.w, ch)) {
        const y = [...s.y, ...(s.my.length ? [{ k: 'as', i, L: s.my }] : [])],
          n = [...s.n, ...(s.mn.length ? [{ k: 'as', i, L: s.mn }] : [])];
        const v = (l) => planVal(j, l, c),
          us = (l) => planVal(i, l, c);
        pedeO(
          j,
          { ...c, on: j },
          s.t.replace(/~/g, D(c).n),
          [
            { l: 'Sim', go: 1, did: true, L: y },
            { l: 'Não', did: false, L: n },
          ],
          P(j).bot && v(s.y) - 0.4 * us(s.my) < v(s.n) - 0.4 * us(s.mn) ? 1 : 0,
        );
      }
      return;
    }
    return s0(i, c, s, ch);
  };
}
/* paga só quando sobra mana ou quando a punição é pior que o preço */
function payBot(j, i, c, m) {
  const k = costT(costOf(m)),
    own = S.act === j,
    left = own && S.ph !== 2 ? availM(j) - hand2(j).used : availM(j);
  if (i === j) return 0;
  const x = D(c).x || '',
    at = crs(j).filter((b) => !b.tap && haste(b) && pow(b) > 0);
  if (/can't attack/.test(x)) {
    if (!at.length) return 1;
    if (/can.t attack \w+s you control/.test(x) && !/can.t attack you/.test(x) && at.length < 2) return 1;
    return left >= k || sum(at, pow) >= 6 + 2 * k ? 0 : 1;
  }
  return left >= k ? 0 : 1;
}
/* "pode fazer X. Quem não fizer, Y" */
{
  const p0 = plan2;
  plan2 = function (tx, part) {
    const r = p0(tx, part);
    if (r && !r.miss) return r;
    const un = n2t(tx).match(/^([^.]+?),? unless (?:that player|they|that opponent) pays? ((?:\{[^}]+\})+)\.?$/i);
    if (un) {
      const q = p0(`that player may pay ${un[2]}. If they don't, ${un[1]}.`, false);
      if (q && !q.miss) return q;
    }
    const t = n2t(tx.trim().replace(/\s+/g, ' ')).replace(/([^."])$/, '$1.');
    const m = t.match(
      /^(?:(.+?)(?:,? and |\. Then |, then ))?(each opponent|that player|that opponent|target opponent|they) may (.+?)\. (?:(Each (?:opponent|player) who doesn't|If (?:they|the player|that player) (?:don't|doesn't),)|(For each opponent who (?:does|accepts|did)(?: so)?,|If (?:they|the player) do(?:es)?,)) (.+)\.$/i,
    );
    if (!m) return r;
    const q = (x) => (x ? plan2L(x.replace(/\.?$/, '.')) : []),
      pre = q(m[1]),
      hv = m[3].match(/^have you (.+)$/),
      y = hv ? [] : q(YOU(m[3]));
    let my = hv ? q(hv[1]) : [],
      n = [],
      mn = [];
    if (m[4]) {
      const z = m[6].match(/^(.+?) and (you .+)$/);
      if (/^Each/.test(m[4])) {
        n = q(
          (z ? z[1] : m[6])
            .replace(/^loses/, 'lose')
            .replace(/^discards/, 'discard')
            .replace(/^sacrifices/, 'sacrifice'),
        );
        mn = z ? q(z[2]) : [];
      } else mn = q(m[6]);
    } else {
      const e = q(m[6]);
      my = e && my && [...my, ...e];
    }
    if (!pre || !y || !my || !n || !mn) return r;
    const w = m[2].toLowerCase(),
      o = [
        ...pre,
        {
          k: 'ofr',
          w,
          t: m[3][0].toUpperCase() + m[3].slice(1) + '?',
          y,
          my,
          n,
          mn,
          ...(/target/.test(w) ? { pl: 1, opp: 1 } : {}),
        },
      ];
    o.v2 = 1;
    o.miss = false;
    return o;
  };
}
/* "revela até achar": qualquer jogador, com destino para quem controla o efeito */
F2.unshift(
  [
    RX(
      '(target opponent|target player|that player|that opponent|each opponent|an opponent|its controller|they) (reveals?|exiles?) cards from the top of (?:their|that) library until (?:they|he or she) (?:reveals?|exiles?) an? (.+?) ?cards?(, then puts? those cards into their graveyards?)?',
    ),
    (m) => {
      const f = m[3].replace(/^(\w+), (\w+),? or (\w+)$/, '$1 or $2 or $3');
      return okF(f)
        ? {
            k: 'rvp',
            w: m[1].toLowerCase(),
            f,
            ...(m[4] ? { gy: 1 } : {}),
            ex: /^ex/i.test(m[2]) ? 1 : 0,
            ...(/target|^an opp/i.test(m[1]) ? { pl: 1, opp: /opponent/i.test(m[1]) ? 1 : 0 } : {}),
          }
        : null;
    },
  ],
  [
    RX(
      "(?:that player |they |each opponent |you )?(?:then )?puts? (?:the rest(?: of the (?:revealed|exiled) cards)?|the (?:exiled|revealed|other) cards (?:that weren't cast|not cast|they revealed|revealed)? ?(?:this way)?) on the bottom(?: of (?:their|that|your) library)? in (?:a random|any) order",
    ),
    () => ({ k: 'nada' }),
  ],
  [RX('(?:you )?may cast (?:that|the exiled) card without paying its mana cost'), () => ({ k: 'frc' })],
  [
    RX('(?:you )?put (?:that|the) card onto the battlefield under your control( tapped)?'),
    (m) => ({ k: 'mybf', tap: m[1] ? 1 : 0 }),
  ],
  [RX("lose life equal to (?:that|the) (?:permanent|card|creature|spell)'s mana value"), () => ({ k: 'lmv' })],
);
{
  const s0 = doStep0;
  doStep0 = function (i, c, s, ch) {
    if (s.k === 'rvp') {
      const all = [];
      for (const j of pls(i, c, s.w, ch)) {
        const L = P(j).lib,
          rest = [];
        let g = null;
        for (let k = L.length - 1; k >= 0 && !g; k--) filt(s.f, C(L[k])) ? (g = L[k]) : rest.push(L[k]);
        c.on = j;
        if (g) {
          all.push(g);
          say(
            `${P(j).name} ${s.ex ? 'exilou' : 'revelou'} ${rest.length ? `${rest.length + 1} cartas até achar ` : ''}${D(C(g)).n}`,
          );
        } else say(`${P(j).name} não tinha nenhuma carta do tipo pedido`);
        if (s.gy && g) rest.push(g);
        for (const x of shuffle(rest)) s.gy ? move(x, j, 'gy') : move(x, j, 'lib', true);
        if (g && s.ex) move(g, j, 'ex');
      }
      c.it = c.last = all;
      c.nt = !all.length;
      c.did = all.length > 0;
      c.mvv = all.reduce((a, x) => a + D(C(x)).v, 0);
      return;
    }
    if (s.k === 'mybf') {
      const l = refs(c).filter((x) => where(x) && where(x)[1] !== 'bf');
      for (const x of l) {
        move(x, i, 'bf');
        if (s.tap && C(x)) C(x).tap = true;
        say(`${P(i).name} ficou com ${D(C(x)).n}`);
      }
      c.it = c.last = l;
      return;
    }
    if (s.k === 'lmv') {
      const n = c.mvv ?? refs(c).reduce((a, x) => a + D(C(x)).v, 0);
      if (n) lossL(i, n);
      return;
    }
    if (s.k === 'frc') {
      const l = refs(c).filter((x) => where(x) && !is(C(x), 'Land'));
      if (!l.length) return;
      for (const x of l) if (where(x)[1] !== 'ex') move(x, C(x).o, 'ex');
      pedeP(i, c, { l, n: 1, min: 0, t: 'Conjurar agora sem pagar?', op: 'frc' });
      return;
    }
    return s0(i, c, s, ch);
  };
}
OPS.frc = (i, c, l) => {
  for (const x of l)
    if (C(x) && where(x)) {
      const o = where(x);
      if (o[0] !== i) move(x, o[0], 'ex');
      cast(i, x, true);
    }
  c.did = l.length > 0;
};
/* nada fica preso na pilha: o que a mesa não entende vira um passo guiado, um de cada vez */
{
  const p0 = plan;
  plan = function (tx, part) {
    const r = p0(tx, part);
    if (r && r[0]?.k === 'until' && r[0].of === 'on' && /^target (?:opponent|player)/i.test(tx.trim()))
      r[0] = { ...r[0], of: 'tg', pl: 1, opp: /^target opp/i.test(tx.trim()) ? 1 : 0 };
    if (r || !part || !tx || !tx.trim() || modal(tx)) return r;
    const o = [{ k: 'man', t: tx }];
    o.v2 = 1;
    return o;
  };
}
function guide(q) {
  QT.g = { nm: D(q.c).n, i: D(q.c).i || D(C(q.c.src) || q.c).i || '', l: sents(q.t).map((x) => x.replace(/~/g, D(q.c).n)), k: 0 };
  setTimeout(() => {
    if (S && !$('dlg').open) tools();
  }, 60);
}
const GDS = [
  ...SG,
  [/onto the battlefield/i, 'z:gy'],
  [/into (?:your|their) hand/i, 'z:gy'],
  [/counter/i, 'c:p1'],
  [/damage/i, 'p:lose'],
  [/life/i, 'p:lose'],
  [/cards?/i, 'p:draw'],
];
{
  const t0 = tools;
  tools = function () {
    const G = QT.g;
    if (!S || !G) return t0();
    const x = G.l[G.k],
      sg = [...new Set(GDS.filter(([r]) => r.test(x)).map((z) => z[1]))].slice(0, 3);
    dlg(
      `<div class="gd"><div class="gi">${G.i ? `<img src="${esc(G.i)}" alt="${esc(G.nm)}">` : ''}</div><div><h2>${esc(G.nm)}</h2><p class="gs">${G.l.length > 1 ? `Passo ${G.k + 1} de ${G.l.length}` : 'Falta um passo'}</p><p class="gx">${esc(x)}</p>${QT.msg ? `<p class="tm" role="status">${esc(QT.msg)}</p>` : ''}<div class="gq"><span>Quantidade</span>${tb('n:-1', '−')}<b>${QT.n}</b>${tb('n:1', '+')}</div><div class="gb">${sg.map(sgB).join('')}${tb('gm:', 'Outra ação')}<button data-do="t" data-a="gk:" class="go">${G.k + 1 < G.l.length ? 'Feito, próximo passo' : 'Feito'}</button></div></div></div>`,
    );
    QT.msg = '';
  };
  const d0 = DO.t;
  DO.t = async (a) => {
    if (a === 'gk:') {
      QT.msg = '';
      if (QT.g && ++QT.g.k < QT.g.l.length) return tools();
      QT.g = null;
      $('dlg').close();
      return draw_();
    }
    if (a === 'gm:') {
      QT.g = null;
      QT.cat = 'pl';
      return t0();
    }
    return d0(a);
  };
  DO.quick = DO.tools = () => {
    QT.g = null;
    tools();
  };
}

/* cópias com ímpeto, criaturas divididas entre os oponentes, incitadas para sempre */
RW.push(
  [
    /\b([Pp]ut (?:an?|one|two|three) \S+ counters? on [^.]*?) and (an?|one|two|three) (\w+) counters? on (up to|target|each)/g,
    '$1, then put $2 $3 counters on $4',
  ],
  [
    /\b(tokens? (?:that are|that's) (?:a )?cop(?:ies|y) of [^.]+?)\. (?:They|[Ii]t|That token|Those tokens) gains? ([\w ]+?)(?: until end of turn)?\./g,
    (z, a, k) => `${a}, except it has ${k}.`,
  ],
  [/\bthey're goaded for the rest of the game\b/gi, 'It is goaded forever'],
  [/\b(?:it's|that creature is) goaded for the rest of the game\b/gi, 'It is goaded forever'],
);
F2.unshift(
  [RX('it is goaded forever'), () => ({ k: 'gdx' })],
  [RX('for each of those (?:permanents|creatures|cards), choose a different opponent'), () => ({ k: 'nada' })],
  [RX('each opponent gains control of the (?:permanent|creature|card) for which they were chosen'), () => ({ k: 'spread' })],
);
{
  const s0 = doStep0;
  doStep0 = function (i, c, s, ch) {
    if (s.k === 'gdx') {
      for (const x of refs(c)) {
        C(x).goad = i;
        C(x).gp = 1;
      }
      return;
    }
    if (s.k === 'spread') {
      const L = refs(c).filter((x) => where(x)?.[1] === 'bf');
      return OPS.spr(i, c, null, { L, F: foes(i), x: null });
    }
    return s0(i, c, s, ch);
  };
}
OPS.spr = (i, c, l, a) => {
  let { L, F, x } = a;
  if (l && x) {
    const j = +l[0][1];
    if (C(x)) {
      take(x, j);
      say(`${P(j).name} ficou com ${D(C(x)).n}`);
    }
    F = F.filter((k) => k !== j);
  }
  if (!L.length || !F.length) return;
  const n = L[0];
  pedeP(i, c, {
    l: F.map((j) => 'p' + j),
    n: 1,
    min: 1,
    t: `Quem recebe ${D(C(n)).n}?`,
    op: 'spr',
    a: { L: L.slice(1), F, x: n },
  });
};
/* regra das lendas: fica uma de cada nome */
const legK = (c) =>
  (c.cmd ? 50 : 0) +
  (c.tok ? 0 : 20) +
  (c.pp || 0) +
  (c.ct || 0) +
  (S.pl.some((p) => p.bf.some((b) => C(b)?.at === c.id)) ? 5 : 0) +
  (c.tap ? 0 : 0.5) +
  (c.sick ? 0 : 0.5);
function legR() {
  if (S.todo?.length) return;
  S.pl.forEach((p, i) => {
    if (p.out || mn(i)) return;
    const g = {};
    for (const id of p.bf) {
      const c = C(id);
      if (c && !c.mf && /Legendary/.test(D(c).t)) (g[D(c).n] ??= []).push(id);
    }
    for (const n in g) {
      const l = g[n];
      if (l.length < 2 || p.bf.some((x) => /"?legend rule"? doesn't apply/i.test(D(C(x)).x || ''))) continue;
      l.sort((a, b) => legK(C(b)) - legK(C(a)));
      const same = legK(C(l[0])) === legK(C(l[1])) || C(l[0]).cmd;
      if (p.bot || same || l.some((x) => C(x).tok)) OPS.leg(i, {}, [l[0]], { l });
      else
        pedeP(
          i,
          { k: C(l[0]).k, d: C(l[0]).d, by: i },
          { l, n: 1, min: 1, ask: 1, t: 'Regra das lendas: qual fica?', op: 'leg', a: { l } },
        );
    }
  });
}
OPS.leg = (i, c, s, a) => {
  for (const x of a.l)
    if (x !== s[0] && where(x)?.[1] === 'bf') {
      say(`Regra das lendas: ${D(C(x)).n} foi para o cemitério`);
      move(x, where(x)[0], 'gy');
    }
};
{
  const s0 = settle;
  settle = function () {
    if (S && !S.over) legR();
    s0();
  };
}
/* trava de segurança: bot não entra em laço infinito */
{
  const p0 = pushT;
  pushT = function (c, i, e, x = {}, ab) {
    if (P(i).bot) {
      const t = S.tcn?.t === S.turn && S.tcn.a === S.act ? S.tcn : (S.tcn = { t: S.turn, a: S.act, n: {} }),
        k = i + D(c).n;
      t.n[k] = (t.n[k] || 0) + 1;
      if (t.n[k] > 40) {
        const id = p0(c, i, '', x, ab);
        C(id).nul = 1;
        return id;
      }
    }
    if (!P(i).bot && !ab) {
      const h = S.tch?.t === S.turn ? S.tch : (S.tch = { t: S.turn, n: {} });
      if ((h.n[c.k] = (h.n[c.k] || 0) + 1) === 6 && i === S.view)
        toast(`${D(c).n} disparou 6 vezes neste turno. Se for um laço, use Menu, Combo infinito.`);
    }
    return p0(c, i, e, x, ab);
  };
}
/* combo infinito: atalho depois de mostrar o laço */
DO.combo = async () => {
  if (!S || S.over) return;
  const v = S.view,
    hum = foes(v).some((j) => !P(j).bot),
    r = await ask('Combo infinito', 'Você montou o laço? Escolha o resultado e a mesa aplica de uma vez.', [
      ...(hum ? [] : [{ l: 'Ganhei a partida', v: 'win', go: 1 }]),
      { l: 'Fichas infinitas com ímpeto', v: 'tok' },
      { l: 'Mana infinita', v: 'mana' },
      { l: 'Vida infinita', v: 'life' },
      { l: 'Dano infinito em um jogador', v: 'dmg' },
      { l: 'Triturar o grimório de um jogador', v: 'mill' },
    ]);
  if (!r) return;
  let j = null,
    w = null;
  if (r === 'dmg' || r === 'mill') {
    j = await askP('Em quem?');
    if (j == null) return;
  }
  if (r === 'tok') {
    const l = S.pl.flatMap((p) => p.bf).filter((x) => is(C(x), 'Creature'));
    const z = await ask(
      'Fichas infinitas',
      'Cópia de qual criatura?',
      l.map((x) => ({ l: D(C(x)).n, v: x, card: x })),
    );
    if (!z) return;
    w = z;
  }
  act(() => {
    say(`${P(v).name} declarou combo infinito`);
    if (r === 'win') for (const k of foes(v)) lose(k, 'perdeu para o combo infinito');
    if (r === 'mana') for (const k of MC) addMana(v, k, 100);
    if (r === 'life') gain(v, 1e4);
    if (r === 'dmg') lossL(j, 1e4);
    if (r === 'mill') while (P(j).lib.length) move(P(j).lib.at(-1), j, 'gy');
    if (r === 'tok' && C(w)) {
      const b = C(w),
        d = JSON.parse(JSON.stringify(D(b)));
      d.t = d.t.replace('Legendary ', '');
      d.x = '';
      const p = parseInt(d.p) || 1;
      for (let k = 0; k < 10; k++) {
        const t = tokenIn(v, { d });
        C(t).pp = 100;
        C(t).kwc = ['Haste'];
      }
    }
  });
};
{
  const m0 = DO.more;
  DO.more = () => {
    m0();
    const g = $('dlg').querySelector('.tg');
    if (g && S && !S.over && !S.mull && !P(S.view).out)
      g.insertAdjacentHTML('beforeend', '<button data-do="combo">Combo infinito</button>');
  };
}

/* perguntas curtas: a pergunta em destaque e o texto da carta recolhido */
function askS(t) {
  t = String(t || '');
  if (t.length < 110) return `<p>${esc(t)}</p>`;
  const m = t.match(/^([\s\S]*?)((?:Escolha|Qual|Quem|Quantos?|Pagar|Conjurar|Só falta)[^.?]*[.?][^.?]{0,60})$/);
  return `${m ? `<p class="aq">${esc(m[2])}</p>` : ''}<details class="at"><summary>Ler o efeito</summary><p>${esc(m ? m[1] : t)}</p></details>`;
}

/* troca rápida entre automático e manual, só para as suas cartas */
DO.man2 = () => {
  act(() => {
    S.man = S.man ? 0 : 1;
    say(`${P(S.view).name} passou para o modo ${S.man ? 'manual' : 'automático'}`);
  });
  toast(
    S.man
      ? 'Modo manual: suas cartas não fazem nada sozinhas. Os gatilhos só aparecem como lembrete e você aplica. Os bots seguem jogando.'
      : 'Modo automático: os efeitos das suas cartas entram sozinhos.',
  );
};

/* modos sem nenhum alvo possível não aparecem */
function modeOk(c, md, k) {
  const f = (x) => {
    try {
      const p = plan(md.l[x]);
      if (!p) return true;
      return !p.some((s) =>
        s.k === 'cps2' && s.tgs
          ? !S.stack.some((z) => C(z) !== c && !C(z).tr && /Instant|Sorcery/.test(D(C(z)).t))
          : s.tg && !s.tg.o && !s.pl && s.k !== 'dmg' && !legal(c.by, s, c).length,
      );
    } catch {
      return true;
    }
  };
  return f(k) || !md.l.some((_, x) => f(x));
}

/* decayed: não bloqueia; quando ataca, é sacrificada no fim do combate */
{
  const d0 = declare;
  declare = function () {
    for (const a in S.att) if (C(a) && has(C(a), 'Decayed')) C(a).dk = S.turn;
    return d0();
  };
  const f0 = fire;
  fire = function (ev, x) {
    if ((ev === 'main2' || ev === 'end') && S)
      for (const p of S.pl)
        for (const id of [...p.bf]) {
          const c = C(id);
          if (c?.dk === S.turn && where(id)?.[1] === 'bf') {
            delete c.dk;
            say(`${D(c).n} (decayed) foi sacrificada no fim do combate`);
            sacf(id);
          }
        }
    return f0(ev, x);
  };
}
