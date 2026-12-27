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

/* ---------- gatilhos que faltavam (revisão da partida de 21/12) ---------- */
RW.unshift([/’/g, "'"]);
RW.push(
  [/\bYou may play that card until you exile another card with ~/g, 'You may play that card for as long as it remains exiled'],
  [/\bif you cast it(?: from your hand)?, /gi, ''],
  [/\bcreate an? (?:~|[A-Z][^.]*?)brute token/g, 'create a 1/1 colorless Food Golem artifact creature token with haste'],
  [/\bDestroy target artifact, target creature, target enchantment, and target land\./g, 'Destroy target artifact. Destroy target creature. Destroy target enchantment. Destroy target land.'],
  [/\bExile all creatures and graveyards\b/g, 'Exile all creatures. Exile all graveyards'],
);
const WNUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, ten: 10, twenty: 20 };
F2.unshift(
  [RX("(?:it|he|she) deals that much damage to each other opponent(?: if ~'s power is (\\d+) or greater)?"), (m) => ({ k: 'dmo', n: +(m[1] || 0) })],
  [RX('it deals damage equal to the number of (.+?) you control to defending player'), (m) => ({ k: 'bwal', f: sing(m[1]) })],
  [
    RX('create a number of (\\d+)/(\\d+) (\\w+) ([\\w ]+?) creature tokens equal to the number of opponents who control more creatures than you'),
    (m) => ({ k: 'heid', p: m[1] + '/' + m[2], c: m[3], n: m[4] }),
  ],
  [RX('if you control (\\w+) or more (\\w+?)s?, you win the game'), (m) => ({ k: 'winif', n: WNUM[m[1]] ?? +m[1], f: m[2].toLowerCase() })],
  [RX('each player gains control of all creatures they own'), () => ({ k: 'ownb' })],
  [
    RX('(?:you may )?attach (up to one|any number of|an?) (?:target )?Equipment(?: you control)? to (it|~|target (\\w+) you control)'),
    (m) => ({ k: 'att', many: /any/.test(m[1]), to: m[2] === 'it' ? 'it' : m[2] === '~' ? 'src' : 'tg', f: m[3] ? sing(m[3]).toLowerCase() : '' }),
  ],
  [
    RX('if that creature has greater power than ~, put a number of \\+1/\\+1 counters on ~ equal to the difference'),
    () => ({ k: 'cdif' }),
  ],
);
{
  const s0 = doStep0;
  doStep0 = function (i, c, s, ch) {
    if (s.k === 'dmo') {
      const src = C(c.src) || c;
      if (s.n && pow(src) < s.n) return;
      const n = c.cnt ?? c.sum ?? c.amt ?? 0;
      if (!n) return;
      for (const j of foes(i)) if (j !== c.on) {
        lossL(j, n);
        say(`${D(src).n} causou ${n} de dano a ${P(j).name}`);
      }
      return;
    }
    if (s.k === 'bwal') {
      const n = P(i).bf.filter((x) => filt(s.f, C(x))).length,
        j = S.att?.[c.src] ?? c.on;
      if (n && P(j) && j !== i) {
        lossL(j, n);
        say(`${D(C(c.src) || c).n} causou ${n} de dano a ${P(j).name}`);
      }
      return;
    }
    if (s.k === 'heid') {
      const me = P(i).bf.filter((x) => is(C(x), 'Creature')).length,
        n = foes(i).filter((j) => P(j).bf.filter((x) => is(C(x), 'Creature')).length > me).length;
      if (n) return s0(i, c, { k: 'tok', q: n, tap: false, p: s.p, n: s.n, kw: [], art: false, ench: false }, ch);
      return;
    }
    if (s.k === 'winif') {
      const n = P(i).bf.filter((x) => filt(s.f, C(x))).length;
      if (n >= s.n) {
        say(`${P(i).name} controla ${n} ${s.f}s e venceu a partida`);
        for (const j of foes(i)) lose(j, 'perdeu pela habilidade de ' + D(C(c.src) || c).n);
      }
      return;
    }
    if (s.k === 'ownb') {
      for (const p of S.pl)
        for (const x of [...p.bf]) {
          const cd = C(x),
            w = where(x);
          if (cd && is(cd, 'Creature') && w && cd.o !== w[0] && P(cd.o) && !P(cd.o).out) take(x, cd.o);
        }
      say('Cada jogador recuperou as criaturas que são suas');
      return;
    }
    if (s.k === 'att') {
      const to = s.to === 'src' ? c.src : s.to === 'it' ? (refs(c)[0] ?? c.ev ?? c.src) : null;
      const eq = P(i).bf.filter((x) => /Equipment/.test(D(C(x)).t));
      if (!eq.length) return;
      const go = (tgt, l) => {
        if (!C(tgt) || where(tgt)?.[1] !== 'bf') return;
        for (const e of l) {
          C(e).at = tgt;
          say(`${D(C(e)).n} foi anexado a ${D(C(tgt)).n}`);
        }
      };
      const pickT = (fn) => {
        if (to) return fn(to);
        const l = P(i).bf.filter((x) => is(C(x), 'Creature') && (!s.f || filt(s.f, C(x))));
        if (!l.length) return;
        if (P(i).bot || l.length === 1) return fn(l.sort((a, b) => pow(C(b)) - pow(C(a)))[0]);
        pedeP(i, c, { l, n: 1, min: 1, t: 'Em qual criatura anexar?', op: 'attT', a: { eq: null, fn: 0 } });
        OPS._attNext = fn;
      };
      if (P(i).bot) return pickT((t) => go(t, s.many ? eq : [eq.filter((e) => !C(e).at || !C(C(e).at))[0] || eq[0]]));
      pedeP(i, c, { l: eq, n: s.many ? eq.length : 1, min: 0, t: s.many ? 'Quais equipamentos anexar?' : 'Qual equipamento anexar?', op: 'attE', a: { to, f: s.f } });
      return;
    }
    if (s.k === 'cdif') {
      const t = C(c.ev),
        me = C(c.src);
      if (t && me && pow(t) > pow(me)) {
        const d = pow(t) - pow(me);
        me.pp = (me.pp || 0) + d;
        say(`${D(me).n} recebeu ${d} marcador(es) +1/+1`);
      }
      return;
    }
    return s0(i, c, s, ch);
  };
}
OPS.attE = (i, c, l, a) => {
  if (!l?.length) return;
  const go = (t) => {
    if (!C(t) || where(t)?.[1] !== 'bf') return;
    for (const e of l) {
      C(e).at = t;
      say(`${D(C(e)).n} foi anexado a ${D(C(t)).n}`);
    }
  };
  if (a.to) return go(a.to);
  const L = P(i).bf.filter((x) => is(C(x), 'Creature') && (!a.f || filt(a.f, C(x))));
  if (L.length === 1) return go(L[0]);
  pedeP(i, c, { l: L, n: 1, min: 1, t: 'Em qual criatura anexar?', op: 'attT', a: { eq: l } });
};
OPS.attT = (i, c, l, a) => {
  const t = l?.[0];
  if (!t || !a.eq) return;
  for (const e of a.eq) {
    C(e).at = t;
    say(`${D(C(e)).n} foi anexado a ${D(C(t)).n}`);
  }
};
/* ---------- revisão das cartas de todas as partidas (21/12) ---------- */
RW.push(
  [/\bDraw X cards, then discard X cards\b/g, 'Draw X cards. Discard X cards'],
  [/\bDestroy all permanents except for artifacts and lands\b/g, 'Destroy all nonartifact, nonland permanents'],
  [/ with "[^"]*" where X is/g, ', where X is'],
  [/( tokens?) named [^.]+?(?=\.)/g, '$1'],
  [/\b(Gain control of target creature) with mana value X\b/g, '$1'],
  [/\b(exile target creature an opponent controls) until an opponent becomes the monarch\b/gi, '$1'],
  [
    /\b(it|~) deals (\d+) damage to any target and (\d+) damage to each of up to two other targets\b/g,
    '$1 deals $2 damage to any target. It deals $3 damage to any target. It deals $3 damage to any target',
  ],
  [/damage equal to (?:her|his) power/g, 'damage equal to its power'],
  [/\b([Pp])ut a \+1\/\+1 counter on that (?:\w+) and a \+1\/\+1 counter on ~/g, '$1ut a +1/+1 counter on that creature. Put a +1/+1 counter on ~'],
  [/\b([Pp])ut a \+1\/\+1 counter on that creature and a (\w+) counter on ~/g, '$1ut a +1/+1 counter on that creature. Put a $2 counter on ~'],
  [/\bExile any number of target players' graveyards\b/g, "Exile each opponent's graveyard"],
);
RW.unshift(
  [
    /\bUntil end of turn, creatures you control gain (\w+) and get \+X\/\+X, where X is ([^.]+?)(?:\.|$)/g,
    'Creatures you control get +X/+X until end of turn, where X is $2. Creatures you control gain $1 until end of turn.',
  ],
);
const XSRC = (w) =>
  !w ? { a2: 'X' } : /greatest power among creatures you control/.test(w) ? { gp: 1 } : /~'s power|its power/.test(w) ? { pow: 1 } : { a2: w };
F2.unshift(
  [RX('discard X cards'), () => ({ k: 'disc', n: 1, mul: { a2: 'X' } })],
  [
    RX("(?:~|it) deals X damage to each creature without flying(?: and each planeswalker)?"),
    () => ({ k: 'dmgall', n: 1, nf: true, plr: false, opx: false, mul: { a2: 'X' } }),
  ],
  [RX('all creatures get -X/-X until end of turn'), () => ({ k: 'pump', p: -1, t: -1, kw: [], every: 1, mul: { a2: 'X' } })],
  [
    RX('(?:until end of turn, )?creatures you control gain (\\w+) and get \\+X/\\+X(?: until end of turn)?, where X is (.+?)'),
    (m) => ({ k: 'pump', p: 1, t: 1, kw: [m[1][0].toUpperCase() + m[1].slice(1)], all: 'creature', o: false, mul: XSRC(m[2]) }),
  ],
  [
    RX('target creature( you control)? gets \\+X/\\+(X|0)(?: and gains (hexproof and indestructible|trample))? until end of turn'),
    (m) => ({
      k: 'pump',
      p: 1,
      t: m[2] === 'X' ? 1 : 0,
      kw: m[3] ? m[3].split(' and ').map((w) => w[0].toUpperCase() + w.slice(1)) : [],
      tg: { o: false, q: 1, x: false, f: 'creature', ...(m[1] ? { w: ' you control' } : {}) },
      mul: { a2: 'X' },
    }),
  ],
  [RX('you get (\\w+) \\{E\\}'), (m) => ({ k: 'energy', n: WNUM[m[1]] ?? +m[1] })],
  [RX('you get that many \\{E\\}'), () => ({ k: 'energy', n: 1, mul: { amt: 1 } })],
  [RX('proliferate X times'), () => ({ k: 'xprol' })],
  [RX('you gain half X life and draw half X cards(?:\\. Round down each time)?'), () => ({ k: 'halfx' })],
  [RX('create half X Food tokens, rounded up'), () => ({ k: 'halffood' })],
  [RX('double its power until end of turn'), () => ({ k: 'dblp' })],
  [RX('shuffle your hand and graveyard into your library, then draw seven cards'), () => ({ k: 'clock' })],
  [
    RX('each player discards their hand, then draws cards equal to the greatest number of cards a player discarded this way'),
    () => ({ k: 'windf' }),
  ],
  [
    RX('that creature gets \\+1/\\+0 until end of turn for each other attacking creature that shares a creature type with it'),
    () => ({ k: 'shanim' }),
  ],
);
{
  const s0 = doStep0;
  const subT = (b) => (D(b).t.split('—')[1] || '').trim().split(/\s+/).filter(Boolean);
  doStep0 = function (i, c, s, ch) {
    const X = () => amt(i, c, 'X');
    if (s.k === 'xprol') {
      for (let k = X(); k > 0; k--) s0(i, c, { k: 'prolif' }, ch);
      return;
    }
    if (s.k === 'halfx') {
      const h = Math.floor(X() / 2);
      if (h) {
        s0(i, c, { k: 'gain', n: h }, ch);
        draw(i, h);
      }
      return;
    }
    if (s.k === 'halffood') {
      const h = Math.ceil(X() / 2),
        st = plan('Create a Food token.', false)?.[0];
      if (h && st) s0(i, c, { ...st, q: h }, ch);
      return;
    }
    if (s.k === 'dblp') {
      const b = C(c.src);
      if (b && where(b.id)?.[1] === 'bf') {
        const p = pow(b);
        if (p > 0) b.eot = addE(b.eot, p, 0, []);
        say(`${D(b).n} dobrou o poder até o final do turno`);
      }
      return;
    }
    if (s.k === 'clock') {
      const p = P(i);
      for (const h of [...p.hand]) move(h, i, 'lib');
      for (const g of [...p.gy]) move(g, i, 'lib');
      shuffle(p.lib);
      draw(i, 7);
      say(`${p.name} embaralhou mão e cemitério no grimório e comprou 7 cards`);
      return;
    }
    if (s.k === 'windf') {
      let mx = 0;
      S.pl.forEach((p, j) => {
        if (p.out) return;
        mx = Math.max(mx, p.hand.length);
        for (const h of [...p.hand]) move(h, j, 'gy');
      });
      S.pl.forEach((p, j) => !p.out && mx && draw(j, mx));
      say(`Cada jogador descartou a mão e comprou ${mx} cards`);
      return;
    }
    if (s.k === 'shanim') {
      const b = C(c.ev);
      if (!b) return;
      const ty = subT(b),
        n = Object.keys(S.att || {}).filter((a) => a !== b.id && C(a) && subT(C(a)).some((t) => ty.includes(t))).length;
      if (n) {
        b.eot = addE(b.eot, n, 0, []);
        say(`${D(b).n} recebeu +${n}/+0 até o final do turno`);
      }
      return;
    }
    return s0(i, c, s, ch);
  };
}
/* ---------- deck do Doom (Doom Prevails): gatilhos que faltavam ---------- */
RW.unshift(
  [/^(?:[A-Z][\w'’!,.-]*\s?){1,5} — (?=[A-Z])/, ''],
  [/\bchoose one at random\. If you discarded a card this turn, you choose one instead\.?/, 'Typhoid choice'],
  [/\bexile cards from the top of your library until you exile a nonland card\. Put (\w+) time counters on that card\. If it doesn't have suspend, it gains suspend\.?/, 'Suspend from library $1'],
  [/\bexile target nonland card from your graveyard with (\w+) time counters on it\. If it doesn't have suspend, it gains suspend\.?/, 'Suspend from graveyard $1'],
  [/\b((?:you may )?draw a card for each other creature you control that shares a creature type with it)\. If you do, discard a card\.?/, 'Titan draw'],
  [
    /\bexile it, then exile cards from the top of your library until you exile a nonland card\. [^.]+? deals damage to each opponent equal to the difference between that spell's mana value and that nonland card's mana value\. You may cast that card without paying its mana cost\.?/,
    'Lady Loki effect',
  ],
);
RW.push(
  [/\. It gains "[^"]*can't be sacrificed" until the end of your next turn\b/g, ''],
  [/\bIf that spell would be put into your graveyard, exile it instead\. If you cast a spell this way, put a \+1\/\+1 counter on ~/g, 'If you do, put a +1/+1 counter on ~'],
);
F2.unshift(
  [RX('black market choice'), () => ({ k: 'bmc' })],
  [RX('typhoid choice'), () => ({ k: 'tmary' })],
  [RX('titan draw'), () => ({ k: 'titan' })],
  [RX('lady loki effect'), () => ({ k: 'lloki' })],
  [RX('suspend from (library|graveyard) (\\w+)'), (m) => ({ k: 'susp', n: WNUM[m[2]] ?? +m[2], from: m[1] === 'library' ? 'lib' : 'gy' })],
  [RX('choose one or more — • Sell Contraband — .+'), () => ({ k: 'bmc' })],
  [RX('choose one at random\\. If you discarded a card this turn, you choose one instead\\. • Mary — .+'), () => ({ k: 'tmary' })],
  [RX('choose one at random\\. If you discarded a card this turn, you choose one instead'), () => ({ k: 'tmary' })],
  [RX('(?:you may )?draw a card for each other creature you control that shares a creature type with it\\. If you do, discard a card'), () => ({ k: 'titan' })],
  [RX('draw a card for each other creature you control that shares a creature type with it'), () => ({ k: 'titan', nod: 1 })],
  [RX('for each opponent, ~ deals (\\d+) damage to up to one target creature that player controls'), (m) => ({ k: 'tris', n: +m[1] })],
  [
    RX("exile cards from the top of your library until you exile a nonland card\\. Put (\\w+) time counters on that card\\. If it doesn't have suspend, it gains suspend"),
    (m) => ({ k: 'susp', n: WNUM[m[1]] ?? +m[1], from: 'lib' }),
  ],
  [
    RX("exile target nonland card from your graveyard with (\\w+) time counters on it\\. If it doesn't have suspend, it gains suspend"),
    (m) => ({ k: 'susp', n: WNUM[m[1]] ?? +m[1], from: 'gy' }),
  ],
);
{
  const s0 = doStep0;
  const ctypes = (b) => {
    const t = (D(b).t.split('—')[1] || D(b).t.replace(/^.*?Creature\s*/, '')).trim().split(/\s+/).filter(Boolean);
    if (b.cho && typeof b.cho === 'string') t.push(b.cho);
    if (/Changeling/.test(D(b).x || '') || (D(b).kw || '').includes?.('Changeling')) t.push('*');
    return t;
  };
  const shares = (a, b) => {
    const x = ctypes(a),
      y = ctypes(b);
    return x.includes('*') || y.includes('*') || x.some((t) => y.includes(t));
  };
  const tok1 = (txt) => plan(txt, false)?.[0];
  doStep0 = function (i, c, s, ch) {
    if (s.k === 'bmc') {
      const T = { k: 'tok_', st: tok1('Create a Treasure token.') },
        M = tok1('Create a 3/2 colorless Shapeshifter creature token with changeling.');
      const parts = { t: [T.st, { k: 'lose', n: 1 }], d: [{ k: 'draw', n: 1 }, { k: 'lose', n: 2 }], m: [M, { k: 'lose', n: 3 }] };
      const mk = (ks, l) => ({ l, L: ks.flatMap((x) => parts[x]).filter(Boolean) });
      const O = [
        mk(['t', 'd', 'm'], 'Tesouro + carta + mercenário 3/2 (perde 6 de vida)'),
        mk(['t', 'd'], 'Tesouro + carta (perde 3)'),
        mk(['t', 'm'], 'Tesouro + mercenário (perde 4)'),
        mk(['d', 'm'], 'Carta + mercenário (perde 5)'),
        mk(['t'], 'Só o Tesouro (perde 1)'),
        mk(['d'], 'Só a carta (perde 2)'),
        mk(['m'], 'Só o mercenário (perde 3)'),
      ];
      const life = P(i).life,
        bot = life > 20 ? 0 : life > 12 ? 1 : life > 6 ? 4 : 4;
      pedeO(i, c, 'Black Market Connections: escolha um ou mais', O, bot);
      return;
    }
    if (s.k === 'tmary') {
      const O = [
        { l: 'Mary: criar um Tesouro', L: [tok1('Create a Treasure token.')].filter(Boolean) },
        { l: 'Typhoid Mary: comprar um card', L: [{ k: 'draw', n: 1 }] },
        { l: 'Bloody Mary: cada oponente perde 2 e você ganha 2', L: plan('Each opponent loses 2 life and you gain 2 life.', false) || [] },
      ];
      if (!(P(i).ds > 0)) {
        const k = (Math.random() * 3) | 0;
        say(`${D(C(c.src) || c).n}: sorteou "${O[k].l}"`);
        return runO(i, c, O[k]);
      }
      return pedeO(i, c, 'Typhoid Mary: você descartou neste turno, escolha um', O, 2);
    }
    if (s.k === 'titan') {
      const me = C(c.src);
      if (!me) return;
      const n = P(i).bf.filter((x) => x !== me.id && is(C(x), 'Creature') && shares(me, C(x))).length;
      if (!n) {
        c.did = false;
        return say(`${D(me).n}: nenhuma outra criatura com tipo em comum`);
      }
      if (s.nod) {
        c.did = true;
        return draw(i, n);
      }
      const L = [{ k: 'draw', n }, { k: 'disc', n: 1 }];
      return pedeO(i, c, `${D(me).n}: comprar ${n} card(s) e descartar 1?`, [
        { l: `Comprar ${n} e descartar 1`, L, did: true },
        { l: 'Não comprar', did: false },
      ], 0);
    }
    if (s.k === 'lloki') {
      const src = C(c.src) || c,
        sp = c.ev,
        mv = (id) => D(C(id))?.v || 0;
      if (!C(sp) || !S.stack.includes(sp)) return say(`${D(src).n}: a mágica já saiu da pilha`);
      const v0 = mv(sp);
      move(sp, C(sp).o ?? i, 'ex');
      say(`${D(src).n} exilou ${D(C(sp)).n}`);
      const p = P(i);
      let got = null;
      while (p.lib.length) {
        const id = p.lib.at(-1);
        move(id, i, 'ex');
        say(`${D(C(id)).n} foi exilado`);
        if (!is(C(id), 'Land')) {
          got = id;
          break;
        }
      }
      if (!got) return;
      const d = Math.abs(v0 - mv(got));
      if (d) for (const j of foes(i)) lossL(j, d);
      say(`${D(src).n} causou ${d} de dano a cada oponente`);
      if (P(i).bot) {
        say(`${p.name} conjurou ${D(C(got)).n} de graça`);
        return cast(i, got, true);
      }
      return pedeO(i, c, `Conjurar ${D(C(got)).n} de graça?`, [
        { l: 'Conjurar de graça', L: [{ k: 'susCast', id: got }] },
        { l: 'Não conjurar', L: [] },
      ]);
    }
    if (s.k === 'tris') {
      const src = C(c.src) || c,
        L = foes(i).flatMap((j) => P(j).bf.filter((x) => is(C(x), 'Creature')));
      if (!L.length) return;
      if (P(i).bot) {
        for (const j of foes(i)) {
          const l = P(j).bf.filter((x) => is(C(x), 'Creature'));
          if (!l.length) continue;
          const kill = l.filter((x) => tou(C(x)) - (C(x).dmg || 0) <= s.n);
          const t = (kill.length ? kill : l).sort((a, b) => val(b) - val(a))[0];
          hurt(t, s.n, src);
        }
        return;
      }
      pedeP(i, c, { l: L, n: foes(i).length, min: 0, t: `${D(src).n}: escolha até uma criatura de cada oponente (${s.n} de dano)`, op: 'trisP', a: { n: s.n } });
      return;
    }
    if (s.k === 'susp') {
      const put = (id) => {
        if (!C(id)) return;
        move(id, i, 'ex');
        C(id).sus = s.n;
        C(id).susBy = i;
        say(`${D(C(id)).n} foi exilado com ${s.n} marcadores de tempo (suspenso)`);
      };
      if (s.from === 'lib') {
        const p = P(i);
        while (p.lib.length) {
          const id = p.lib.at(-1);
          if (!is(C(id), 'Land')) return put(id);
          move(id, i, 'ex');
          say(`${D(C(id)).n} foi exilado`);
        }
        return;
      }
      const l = P(i).gy.filter((x) => !is(C(x), 'Land'));
      if (!l.length) return;
      if (P(i).bot) return put(l.sort((a, b) => (D(C(b)).v || 0) - (D(C(a)).v || 0))[0]);
      pedeP(i, c, { l, n: 1, min: 1, t: 'Qual card do cemitério suspender?', op: 'suspP', a: { n: s.n } });
      return;
    }
    return s0(i, c, s, ch);
  };
}
OPS.trisP = (i, c, l, a) => {
  const seen = new Set(),
    src = C(c.src) || c;
  for (const x of l || []) {
    const j = where(x)?.[0];
    if (j == null || seen.has(j)) continue;
    seen.add(j);
    hurt(x, a.n, src);
  }
};
OPS.suspP = (i, c, l, a) => {
  const id = l?.[0];
  if (!C(id)) return;
  move(id, i, 'ex');
  C(id).sus = a.n;
  C(id).susBy = i;
  say(`${D(C(id)).n} foi exilado com ${a.n} marcadores de tempo (suspenso)`);
};
/* suspender: na manutenção tira um marcador; no último, conjura de graça */
{
  const f0 = fire;
  fire = function (ev, x) {
    const r = f0.apply(this, arguments);
    if (ev === 'upkeep' && x && x.p != null) {
      const i = x.p;
      for (const id of [...(P(i)?.ex || [])]) {
        const cd = C(id);
        if (!cd || !(cd.sus > 0)) continue;
        cd.sus--;
        say(`${D(cd).n}: saiu um marcador de tempo (faltam ${cd.sus})`);
        if (cd.sus > 0) continue;
        delete cd.sus;
        const go = () => {
          if (where(id)?.[1] !== 'ex') return;
          if (is(cd, 'Land')) return;
          say(`${P(i).name} conjurou ${D(cd).n} de graça (suspender)`);
          cast(i, id, true);
          if (is(cd, 'Creature')) cd.susHaste = 1;
        };
        if (P(i).bot) go();
        else
          pedeO(i, { id, src: id, k: cd.k, o: i }, `${D(cd).n} perdeu o último marcador. Conjurar de graça?`, [
            { l: 'Conjurar de graça', L: [{ k: 'susCast', id }] },
            { l: 'Não conjurar', L: [] },
          ]);
      }
    }
    return r;
  };
  const s1 = doStep0;
  doStep0 = function (i, c, s, ch) {
    if (s.k === 'susCast') {
      const cd = C(s.id);
      if (cd && where(s.id)?.[1] === 'ex') {
        say(`${P(i).name} conjurou ${D(cd).n} de graça (suspender)`);
        cast(i, s.id, true);
        if (is(cd, 'Creature')) cd.susHaste = 1;
      }
      return;
    }
    return s1(i, c, s, ch);
  };
}
/* Archnemesis (aura num oponente) e Endless Ranks of HYDRA (volta do cemitério) */
RW.push([/\s*Whenever your commander enters or attacks, you may pay \{1\}\{B\}\. If you do, return this card from your graveyard to your hand\.?/g, '']);
F2.unshift([RX('(?:you may )?attach (?:~|this Aura) to that player'), () => ({ k: 'archAtt' })]);
{
  const isArch = (id) => C(id) && D(C(id)).n === 'Archnemesis';
  const setEp = (id, j) => {
    C(id).ep = j;
    say(`Archnemesis agora encanta ${P(j).name}`);
  };
  const s0 = doStep0;
  doStep0 = function (i, c, s, ch) {
    if (s.k === 'archAtt') {
      const id = c.src,
        j = S.act;
      if (!isArch(id) || j == null || j === i || P(j)?.team === P(i).team) return;
      if (C(id).ep === j) return;
      if (P(i).bot) return setEp(id, j);
      return pedeO(i, c, `Passar Archnemesis para ${P(j).name}?`, [
        { l: 'Passar', L: [{ k: 'archSet', id, j }] },
        { l: 'Deixar onde está', L: [] },
      ]);
    }
    if (s.k === 'archSet') return isArch(s.id) && setEp(s.id, s.j);
    if (s.k === 'toHand') {
      if (C(s.id) && where(s.id)?.[1] === 'gy') {
        move(s.id, i, 'hand');
        say(`${D(C(s.id)).n} voltou do cemitério para a mão`);
      }
      return;
    }
    return s0(i, c, s, ch);
  };
  OPS.archP = (i, c, l) => {
    const t = l?.[0];
    if (t && /^p\d/.test(t)) setEp(c.src, +t[1]);
  };
  const f0 = fire;
  fire = function (ev, x = {}) {
    const r = f0.apply(this, arguments);
    try {
      if (ev === 'enter' && x.c && isArch(x.c.id) && C(x.c.id).ep == null) {
        const i = where(x.c.id)?.[0],
          F = foes(i);
        if (i != null && F.length) {
          if (P(i).bot) setEp(x.c.id, F.sort((a, b) => P(a).life - P(b).life)[0]);
          else pedeP(i, { src: x.c.id, id: x.c.id, k: x.c.k, o: i }, { l: F.map((j) => 'p' + j), n: 1, min: 1, t: 'Archnemesis: qual oponente encantar?', op: 'archP' });
        }
      }
      if (ev === 'attackp' && x.ids?.length) {
        const i = x.p;
        for (const id of P(i).bf)
          if (isArch(id) && C(id).ep != null && x.ids.some((a) => S.att?.[a] === C(id).ep)) pushT(C(id), i, 'that player loses 2 life. You draw a card and gain 2 life.', { t: C(id).ep });
      }
      if ((ev === 'attack' || ev === 'enter') && x.c?.cmd) {
        const i = where(x.c.id)?.[0];
        for (const g of i == null ? [] : [...P(i).gy]) {
          if (!C(g) || D(C(g)).n !== 'Endless Ranks of HYDRA') continue;
          const o = { l: 'Pagar {1}{B} e voltar para a mão', pay: '{1}{B}', L: [{ k: 'toHand', id: g }] };
          const cc = { src: g, id: g, k: C(g).k, o: i };
          if (P(i).bot) {
            if (payM(i, costOf('{1}{B}'))) runO(i, cc, o);
          } else if (payM(i, costOf('{1}{B}'))) pedeO(i, cc, 'Endless Ranks of HYDRA: pagar {1}{B} para voltar para a mão?', [o, { l: 'Não', L: [] }]);
        }
      }
    } catch (e) {
      console.warn(e);
    }
    return r;
  };
}
/* proteção: efeito sem filtro de conjunto não quebra a pilha */
{
  const sL0 = setL;
  setL = function (i, c, q) {
    if (!q) {
      console.warn('setL sem filtro:', D(C(c?.src) || c)?.n);
      return [];
    }
    return sL0(i, c, q);
  };
}
/* a mesa não usa kicker nem convocar: essas partes nunca acontecem (Batroc sem kicker, Lethal Scheme sem convocar) */
F2.unshift(
  [RX("(?:~|it|he|she) deals damage equal to (?:its|his|her) power to each of up to X targets, where X is the number of times (?:~|it|he|she) was kicked"), () => ({ k: 'nada' })],
  [RX('each creature that convoked ~ connives'), () => ({ k: 'nada' })],
);
/* comandante: quando iria para cemitério, exílio, mão ou grimório, o dono escolhe se vai para a zona de comando.
   Bot: cemitério, exílio e grimório → zona de comando; mão → fica na mão (recoloca sem imposto). */
{
  const ZN = { gy: 'o cemitério', ex: 'o exílio', hand: 'a mão', lib: 'o grimório' };
  const m0 = move;
  move = function (id, i, z, ...r) {
    const c = C(id),
      w = where(id);
    if (!c?.cmd || !w || w[1] === 'cmd' || w[1] === z || !ZN[z] || !S?.pl?.length || S._cmdSkip) return m0(id, i, z, ...r);
    const o = c.o;
    if (P(o)?.bot) {
      if (z === 'hand') return m0(id, i, z, ...r);
      say(`${D(c).n} iria para ${ZN[z]} e volta para a zona de comando`);
      return m0(id, i, 'cmd', ...r);
    }
    S._cmdAsk = 1;
    let res;
    try {
      res = m0(id, i, z, ...r);
    } finally {
      delete S._cmdAsk;
    }
    if (where(id)?.[1] === z)
      pedeO(o, { id, src: id, k: c.k, o }, `${D(c).n} foi para ${ZN[z]}. Mandar para a zona de comando?`, [
        { l: 'Zona de comando', L: [{ k: 'toCmd', id, z }] },
        { l: `Deixar n${ZN[z].slice(0, 1) === 'o' ? 'o' : 'a'} ${ZN[z].slice(2)}`, L: [] },
      ]);
    return res;
  };
  const s0 = doStep0;
  doStep0 = function (i, c, s, ch) {
    if (s.k === 'toCmd') {
      const cd = C(s.id);
      if (cd && where(s.id)?.[1] === s.z) {
        S._cmdSkip = 1;
        try {
          m0(s.id, cd.o, 'cmd');
        } finally {
          delete S._cmdSkip;
        }
        say(`${D(cd).n} voltou para a zona de comando`);
      }
      return;
    }
    return s0(i, c, s, ch);
  };
}
