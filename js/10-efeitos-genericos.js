/* ---------- segunda camada de efeitos: verbos, conjuntos, contas e condições genéricas ---------- */
const NX = '(a|an|one|two|three|four|five|six|seven|eight|nine|ten|\\d+)',
  nx = (x) => (/^(a|an)$/i.test(x) ? 1 : num(x));
const RX = (s) => new RegExp('^(?:' + s + ')$', 'i');
/* conjuntos: "each creature you control with power 4 or greater" */
const CTL = [
  [/ (?:that )?you control\b/, 'you'],
  [
    / (?:your opponents control|an opponent controls|you don't control|your opponents controls|that your opponents control|opponents control)\b/,
    'opp',
  ],
  [/ (?:that|the chosen) (?:player|opponent) controls\b/, 'on'],
  [/ they control\b/, 'on'],
  [/ defending player controls\b/, 'def'],
  [/ under your control\b/, 'you'],
  [/ on the battlefield\b/, 'any'],
];
const QP = [
  [/ that entered(?: the battlefield)?(?: under your control)? this turn\b/, 'new'],
  [/ that (?:was|were) dealt damage this turn\b/, 'dmg'],
  [/ that (?:aren't|isn't) of the chosen type\b/, 'nch'],
  [/ that (?:aren't|isn't) enchanted\b/, 'nen'],
  [/ that (?:are|is) enchanted\b/, 'enc'],
  [/ without (flying|[+-]1\/[+-]1 counters? on (?:it|them)|a [+-]1\/[+-]1 counter on it)\b/, 'wo'],
  [/ with (?:a |one or more )?(-1\/-1) counters? on (?:it|them)\b/, 'neg'],
  [/ (?:that's|that are) attacking (?:you|one of your opponents|your opponents|that player)\b/, 'atk'],
  [/ attacking (you|that player)\b/, 'aty'],
  [/ named (~|[A-Z][\w' ,]+?)$/, 'nm'],
  [/ that (?:are|is) (?:an? |your )?(one or more colors)\b/, 'col'],
  [/ blocking it\b/, 'bki'],
  [/ attached to (?:~|it|that creature)\b/, 'att'],
  [/ with mana value (?:equal to )?(X|\d+)(?! or)\b/, 'mveq'],
  [/ but don't own\b/, 'own'],
];
const WQ =
  / with ((?:total )?(?:power|toughness|mana value)) (less than or equal to|greater than|less than|equal to|greater than or equal to) (.+)$/;
const SC = new Map();
function setP(s0) {
  if (SC.has(s0)) return SC.get(s0);
  let s = ' ' + s0.trim(),
    q = { who: 'any', p: [] },
    m;
  const bye = (r) => (SC.set(s0, r), r);
  s = s.replace(/ (?:the )?(battlefield)$/, ' $1');
  if ((m = s.match(WQ))) {
    if (!amtOk(m[3])) return bye(null);
    q.w = [m[1].replace('total ', ''), m[2], m[3]];
    s = s.replace(WQ, '');
  }
  for (const [r, w] of CTL)
    if (r.test(s)) {
      s = s.replace(r, '');
      q.who = w;
      break;
    }
  for (const [r, k] of QP)
    if ((m = s.match(r))) {
      s = s.replace(r, '');
      q.p.push([k, m[1] || '']);
    }
  for (const [r, w] of CTL)
    if (q.who === 'any' && r.test(s)) {
      s = s.replace(r, '');
      q.who = w;
      break;
    }
  s = s.trim().replace(/^of /, '');
  if ((m = s.match(/^(?:the )?(other|another) (.+)$/i))) {
    q.o = 1;
    s = m[2];
  }
  if (/^(creatures?|permanents?) tokens?$/.test(s)) s = 'creature token';
  let f = s.split(/( with .+$)/);
  let b = f[0]
    .replace(/ tokens$/, ' token')
    .replace(/\b(creature|artifact|land|enchantment|planeswalker|permanent|card|spell|battle|token|Aura|[A-Z][a-z]+)s\b/g, '$1')
    .replace(/\b([A-Z]\w+)ves\b/g, '$1f')
    .replace(/\bZombies\b/, 'Zombie')
    .trim();
  b = b.replace(
    /^(Creature|Artifact|Land|Permanent|Enchantment|Nonland|Attacking|Tapped|Untapped|Token|Legendary|Nontoken)\b/,
    (x) => x.toLowerCase(),
  );
  q.f = b + (f[1] || '').replace(/ with counters on them/, ' with a counter on it');
  if (!okF(q.f)) return bye(null);
  return bye(q);
}
const defOf = (c) => S.att?.[c.src] ?? (c.on != null ? c.on : null);
function setL(i, c, q) {
  const r = [],
    src = c.src || c.id;
  S.pl.forEach((p, j) => {
    if (p.out) return;
    if (q.who === 'you' && j !== i) return;
    if (q.who === 'opp' && p.team === P(i).team) return;
    if (q.who === 'on' && j !== c.on) return;
    if (q.who === 'def' && j !== defOf(c)) return;
    for (const id of p.bf) {
      const b = C(id);
      if (!b || (q.o && id === src) || !filt(q.f, b)) continue;
      let ok = true;
      for (const [k, a] of q.p) {
        if (k === 'new') ok = !!b.et && b.et === S.turn;
        else if (k === 'dmg') ok = b.dmg > 0;
        else if (k === 'nch') ok = !(CHO && (D(b).t.includes(CHO) || /Changeling/.test(D(b).x || '')));
        else if (k === 'nen' || k === 'enc')
          ok = (k === 'enc') === S.pl.some((z) => z.bf.some((x) => C(x)?.at === id && isAura(C(x))));
        else if (k === 'wo') ok = /flying/.test(a) ? !has(b, 'Flying') : /-1/.test(a) ? !(b.pp < 0) : !(b.pp > 0);
        else if (k === 'neg') ok = b.pp < 0;
        else if (k === 'atk') ok = S.att?.[id] != null;
        else if (k === 'aty') ok = S.att?.[id] === (/you/.test(a) ? i : c.on);
        else if (k === 'nm') ok = D(b).n === (a === '~' ? D(c).n : a);
        else if (k === 'col') ok = cols(D(b)).size > 0;
        else if (k === 'bki') ok = S.pend?.bl?.[id] === src;
        else if (k === 'att') ok = b.at === (refs(c)[0] || src) || b.at === src;
        else if (k === 'mveq') ok = D(b).v === (+a || c.xv || 0);
        else if (k === 'own') ok = b.o !== i;
        if (!ok) break;
      }
      if (ok && q.w) {
        const v = /power/.test(q.w[0]) ? pow(b) : /tough/.test(q.w[0]) ? tou(b) : D(b).v,
          n = amt(i, c, q.w[2]);
        ok =
          q.w[1] === 'less than or equal to'
            ? v <= n
            : q.w[1] === 'greater than'
              ? v > n
              : q.w[1] === 'less than'
                ? v < n
                : q.w[1] === 'equal to'
                  ? v === n
                  : v >= n;
      }
      if (ok) r.push(id);
    }
  });
  return r;
}
/* "it", "that creature", "those tokens": o que o próprio efeito acabou de mexer */
function refs(c) {
  if (c.nt && !c.it?.length) return [];
  for (const l of [c.it, c.last, c.all, c.ltid && [c.ltid], c.ev && [c.ev]])
    if (l?.length) return [...new Set(l)].filter((x) => C(x));
  return [];
}
const itOf = (c, i) => {
  if (c.it?.length || c.last?.length || c.ltid) return refs(c);
  const on = c.tr && C(c.src) && where(c.src)?.[1] === 'bf' ? c.src : null;
  return on ? [on] : refs(c);
};
/* contas */
const ST = (id) => C(id) || null,
  evS = (c) => {
    const id = c.it?.[0] || c.last?.[0] || c.ltid || c.ev;
    return C(id) || null;
  };
const spk = (i, re) => (P(i).cl || []).filter((x) => C(x) && (!re || re(C(x)))).length;
const A2 = [
  [/^(\d+)$/, (i, c, m) => +m[1]],
  [/^(one|two|three|four|five|six|seven|eight|nine|ten)$/i, (i, c, m) => num(m[1])],
  [/^(?:that much|that many|that (?:damage|life|number))$/, (i, c) => c.cnt ?? c.sum ?? c.amt ?? 0],
  [/^X$/, (i, c) => c.xv || 0],
  [/^(?:twice|two times) (.+)$/, (i, c, m) => 2 * amt(i, c, m[1]), (m) => amtOk(m[1])],
  [
    /^half (?:of )?(.+?),? rounded (up|down)$/,
    (i, c, m) => Math[m[2] === 'up' ? 'ceil' : 'floor'](amt(i, c, m[1]) / 2),
    (m) => amtOk(m[1]),
  ],
  [/^(one|two|three|four|\d+) plus (.+)$/, (i, c, m) => num(m[1]) + amt(i, c, m[2]), (m) => amtOk(m[2])],
  [
    /^(?:the )?number of card types among cards discarded this way$/,
    (i, c) =>
      new Set(
        (c.it || [])
          .filter((x) => C(x))
          .flatMap((x) =>
            D(C(x))
              .t.split(' — ')[0]
              .split(' ')
              .filter((z) => !/Legendary|Basic|Snow/.test(z)),
          ),
      ).size,
  ],
  [/^(?:the )?number of nontoken creatures you controlled that (?:was|were) destroyed this way$/, (i, c) => c.cntm || 0],
  [
    /^(?:the )?number of (?:permanents?|cards?|creatures?|lands?|[\w ,]+?)(?: cards?| creatures?| permanents?| lands?| tokens?)? (?:discarded|destroyed|exiled|sacrificed|returned|revealed|milled|removed|tapped|countered|put into [\w ']+ graveyard) (?:this way|with ~)$/,
    (i, c) => c.cnt || 0,
  ],
  [
    /^(?:the )?(?:amount of )?(?:life lost|damage dealt|damage prevented|life gained|excess damage dealt)(?: this way| to [\w ]+ this way)?$/,
    (i, c) => c.sum ?? c.amt ?? 0,
  ],
  [/^(?:the )?(?:number of )?(?:\+1\/\+1 )?counters? removed this way$/, (i, c) => c.cnt || 0],
  [
    /^(?:the )?number of cards in (your|that player's|target opponent's|their|its controller's|defending player's) hand$/,
    (i, c, m) => P(m[1] === 'your' ? i : m[1][0] === 'd' ? (defOf(c) ?? i) : (c.on ?? i)).hand.length,
  ],
  [/^(?:the )?number of cards in your library$/, (i) => P(i).lib.length],
  [
    /^(?:the )?number of (?:(.+?) )?cards in (your|all|that player's|their|your opponents') graveyards?$/,
    (i, c, m) =>
      S.pl
        .flatMap((p, j) =>
          (m[2] === 'your' ? j === i : /that|their/.test(m[2]) ? j === c.on : /opp/.test(m[2]) ? p.team !== P(i).team : true)
            ? p.gy
            : [],
        )
        .filter((x) => !m[1] || filt(m[1].replace(/ and\/or | and /, ' or '), C(x))).length,
    (m) => !m[1] || okF(m[1].replace(/ and\/or | and /, ' or ')),
  ],
  [
    /^(?:its|~'s|this creature's|his|her) (power|toughness|mana value)$/,
    (i, c, m) => {
      const on = itOf(c, i).map(C)[0],
        z = c.lt && c.ltid;
      if (c.lki && !on) return m[1] === 'power' ? c.lki.p : c.lki.t || 0;
      if (z && c.lt) return m[1] === 'power' ? c.lt.w : m[1] === 'toughness' ? c.lt.t : c.lt.v;
      const b = on || C(c.src) || c;
      return m[1] === 'power' ? (c.lki?.p ?? pow(b)) : m[1] === 'toughness' ? tou(b) : D(b).v;
    },
  ],
  [
    /^(?:that|the) (?:creature|card|spell|permanent|artifact|token|discarded card|exiled card|revealed card|chosen creature|[A-Z]\w+)'s (power|toughness|mana value)$/,
    (i, c, m) => {
      if (c.lt && c.ltid) return m[1] === 'power' ? c.lt.w : m[1] === 'toughness' ? c.lt.t : c.lt.v;
      const b = evS(c);
      return !b ? 0 : m[1] === 'power' ? pow(b) : m[1] === 'toughness' ? tou(b) : D(b).v;
    },
  ],
  [
    /^the sacrificed (?:creature|permanent|artifact|card)'s (power|toughness|mana value)$/,
    (i, c, m) => {
      const z = c.lki || c.sk || {};
      return (m[1] === 'power' ? z.sp : m[1] === 'toughness' ? z.st : z.sv) || 0;
    },
  ],
  [
    /^the (?:greatest|highest) (power|toughness|mana value) among (.+)$/,
    (i, c, m) =>
      Math.max(
        0,
        ...setL(i, c, setP(m[2])).map((x) => (m[1] === 'power' ? pow(C(x)) : m[1] === 'toughness' ? tou(C(x)) : D(C(x)).v)),
      ),
    (m) => !!setP(m[2]),
  ],
  [
    /^the total (power|toughness|mana value) of (.+)$/,
    (i, c, m) =>
      setL(i, c, setP(m[2])).reduce(
        (a, x) => a + (m[1] === 'power' ? pow(C(x)) : m[1] === 'toughness' ? tou(C(x)) : D(C(x)).v),
        0,
      ),
    (m) => !!setP(m[2]),
  ],
  [/^(?:the )?number of (?:your )?opponents(?: you have)?$/, (i) => foes(i).length],
  [/^(?:the )?number of players(?: in the game)?$/, () => S.pl.filter((p) => !p.out).length],
  [/^(?:the )?(?:number of )?opponents? you attacked this turn$/, (i) => P(i).oa || 0],
  [
    /^(?:the )?number of colors among (.+?)(?: and spells you've cast this turn)?$/,
    (i, c, m) => new Set(setL(i, c, setP(m[1])).flatMap((x) => [...cols(D(C(x)))])).size,
    (m) => !!setP(m[1]),
  ],
  [/^(?:the )?number of colors that spell is$/, (i, c) => (evS(c) ? cols(D(evS(c))).size : 0)],
  [/^(?:the )?number of colors of mana spent to cast ~$/, (i, c) => cols(D(c)).size],
  [
    /^(?:the )?number of (?:(\+1\/\+1|-1\/-1|[a-z]+) )?counters on (~|it|him|her|that creature|that permanent|them)$/,
    (i, c, m) => {
      const b = m[2] === '~' ? C(c.src) || c : itOf(c, i).map(C)[0] || C(c.src);
      if (!b) return 0;
      return m[1] === '+1/+1'
        ? Math.max(0, b.pp || 0)
        : m[1] === '-1/-1'
          ? Math.max(0, -(b.pp || 0))
          : Math.abs(b.pp || 0) * (m[1] ? 0 : 1) + (b.ct || 0);
    },
  ],
  [
    /^(?:the )?number of (?:(\+1\/\+1|-1\/-1) )?counters (?:on|among) (.+)$/,
    (i, c, m) => setL(i, c, setP(m[2])).reduce((a, x) => a + Math.abs(C(x).pp || 0) + (m[1] ? 0 : C(x).ct || 0), 0),
    (m) => !!setP(m[2]),
  ],
  [
    /^(?:the )?number of (?:(noncreature|creature|instant and sorcery|instant or sorcery|artifact|historic) )?spells you've cast(?: before it)? this turn$/,
    (i, c, m) => spk(i, m[1] && ((b) => filt(m[1].replace(' and ', ' or '), b))),
  ],
  [
    /^(?:the )?number of (?:other )?spells cast(?: before it)? this turn$/,
    () => S.pl.reduce((a, p) => a + (p.cl || []).length, 0) - 1,
  ],
  [
    /^(?:the )?(?:number of )?times? (?:you've cast your commander|it's been cast|they've cast a commander|you've cast a commander) from the command zone this game$/,
    (i) =>
      Object.values(S.cards)
        .filter((b) => b.cmd && b.o === i)
        .reduce((a, b) => a + (b.tax || 0), 0),
  ],
  [/^your life total$/, (i) => Math.max(0, P(i).life)],
  [/^(?:their|that player's) life total$/, (i, c) => Math.max(0, P(c.on ?? i).life)],
  [
    /^your devotion to (white|blue|black|red|green)$/,
    (i, c, m) =>
      P(i).bf.reduce((a, x) => a + ((D(C(x)).m || '').match(/\{[^}]+\}/g) || []).filter((z) => z.includes(CL[m[1]])).length, 0),
  ],
  [/^(?:the )?(?:amount of )?life you(?:'ve)? gained this turn$/, (i) => P(i).gn || 0],
  [/^(?:the )?(?:amount of )?life (?:that player|they) lost this turn$/, (i, c) => P(c.pj ?? c.on)?.ll || 0],
  [/^(?:the )?number of cards you've drawn this turn$/, (i) => P(i).dw || 0],
  [/^(?:the )?number of cards you've discarded this turn$/, (i) => P(i).ds || 0],
  [
    /^(?:the )?number of differently named (.+)$/,
    (i, c, m) => new Set(setL(i, c, setP(m[1])).map((x) => D(C(x)).n)).size,
    (m) => !!setP(m[1]),
  ],
  [
    /^(?:the )?(?:amount of )?mana spent to cast (?:it|that spell|~)$/,
    (i, c) => {
      const b = evS(c);
      return b ? D(b).v : 0;
    },
  ],
  [/^(?:the )?amount of damage (?:~|it) dealt to that player$/, (i, c) => c.amt || 0],
  [
    /^(?:the )?number of (?:foretold )?cards (?:you own )?(?:in exile|exiled) with ~$/,
    (i, c) => (C(c.src)?.exw || []).filter((x) => where(x)?.[1] === 'ex').length,
  ],
  [/^(?:the )?number of opponents who (?:lost life|were dealt damage) this turn$/, (i) => foes(i).filter((j) => P(j).ll).length],
  [/^(?:the )?number of creatures that died this turn$/, () => (S.cd === S.turn ? S.cdn || 1 : 0)],
  [/^(?:the )?number of (.+)$/, (i, c, m) => setL(i, c, setP(m[1])).length, (m) => !!setP(m[1])],
];
const AC = new Map();
function amtOk(w) {
  w = w.trim().replace(/\.$/, '');
  if (AC.has(w)) return AC.get(w);
  let r = false;
  for (const [re, , ck] of A2) {
    const m = w.match(re);
    if (m && (!ck || ck(m))) {
      r = true;
      break;
    }
  }
  AC.set(w, r);
  return r;
}
function amt(i, c, w) {
  w = String(w).trim();
  for (const [re, f, ck] of A2) {
    const m = w.match(re);
    if (m && (!ck || ck(m))) return Math.max(0, f(i, c, m) || 0);
  }
  return 0;
}
/* condições no meio do efeito */
const N2 = [
  [/^§did$/, (i, c) => c.did !== false],
  [/^§nd$/, (i, c) => c.did === false],
  [/^§else$/, (i, c) => c.cf === false],
  [
    /^you (?:don't )?control (no|an?|another|one or more|two or more|three or more|four or more|five or more|six or more|seven or more|eight or more|ten or more|\w+ or more other|fewer than \w+) (.+)$/,
    (i, c, m) => {
      let t = m[2];
      const n = setL(i, c, { ...setP(t), who: 'you', o: /other/.test(m[1]) ? 1 : 0 }).length,
        neg = /^you don't/.test(m.input);
      if (m[1] === 'no') return n === 0;
      if (/^fewer/.test(m[1])) return n < num(m[1].split(' ')[2]);
      const k = /^(an?|another)$/.test(m[1]) ? 1 : num(m[1].split(' ')[0]);
      return n >= k !== neg;
    },
    (m) => !!setP(m[2]),
  ],
  [
    /^(?:a creature you control has|creatures you control have) (?:(\w+)|total power (\d+) or greater)$/,
    (i, c, m) =>
      m[2]
        ? P(i)
            .bf.filter((x) => is(C(x), 'Creature'))
            .reduce((a, x) => a + pow(C(x)), 0) >= +m[2]
        : P(i).bf.some((x) => has(C(x), cap(m[1]))),
    (m) => !!m[2] || KWS.includes(m[1]),
  ],
  [
    /^you(?:'ve| have) cast (?:a|an|another) (?:(noncreature|creature|instant or sorcery|artifact|historic|\w+) )?spell this turn$/,
    (i, c, m) => spk(i, m[1] && ((b) => filt(m[1], b))) > (/another/.test(m.input) ? 1 : 0),
    (m) => !m[1] || okF(m[1]),
  ],
  [/^you(?:'ve| have)? cast (two|three|four) or more spells this turn$/, (i, c, m) => spk(i) >= num(m[1])],
  [/^you haven't cast a spell this turn$/, (i) => !spk(i)],
  [/^(?:it|that card|~|this card) (?:was|is|'s) in your graveyard$/, (i, c) => where(c.src)?.[1] === 'gy'],
  [
    /^(?:it's|it is|it was|that card is|that card was|the (?:exiled|revealed|discarded) card (?:is|was)|that (?:creature|permanent|spell) (?:is|was)) (?:not )?an? (.+?)(?: card| spell)?(?: of the chosen type)?$/,
    (i, c, m) => {
      const b = evS(c);
      if (!b) return false;
      const r = filt(m[1] + (/chosen type/.test(m.input) ? ' of the chosen type' : ''), b);
      return / not an? /.test(m.input) ? !r : r;
    },
    (m) => okF(m[1]),
  ],
  [
    /^(?:it|that (?:card|creature|permanent)) isn't an? (.+?)(?: card)?$/,
    (i, c, m) => {
      const b = evS(c);
      return !!b && !filt(m[1], b);
    },
    (m) => okF(m[1]),
  ],
  [
    /^(?:its|that (?:spell|card|creature|permanent)'s) (mana value|power|toughness) is (?:(\d+) or (greater|more|less)|(odd|even)|(?:equal to or less than|less than or equal to) (.+))$/,
    (i, c, m) => {
      const b = evS(c),
        v =
          c.lt && c.ltid
            ? m[1] === 'power'
              ? c.lt.w
              : m[1] === 'toughness'
                ? c.lt.t
                : c.lt.v
            : !b
              ? 0
              : m[1] === 'power'
                ? pow(b)
                : m[1] === 'toughness'
                  ? tou(b)
                  : D(b).v;
      if (m[4]) return (v % 2 === 1) === (m[4] === 'odd');
      if (m[5]) return v <= amt(i, c, m[5]);
      return m[3] === 'less' ? v <= +m[2] : v >= +m[2];
    },
    (m) => !m[5] || amtOk(m[5]),
  ],
  [
    /^(?:that creature|it|~) has (power|toughness) (\d+) or (greater|less)$/,
    (i, c, m) => {
      const b = /^~/.test(m.input) ? C(c.src) : evS(c) || C(c.src);
      if (!b) return false;
      const v = m[1] === 'power' ? pow(b) : tou(b);
      return m[3] === 'less' ? v <= +m[2] : v >= +m[2];
    },
  ],
  [
    /^(?:~|it|he|she) has (\w+) or more (\+1\/\+1 |[a-z]+ )?counters on (?:it|him|her)$/,
    (i, c, m) => {
      const b = C(c.src);
      return !!b && (m[2] === '+1/+1 ' ? b.pp || 0 : m[2] ? b.ct || 0 : (b.ct || 0) + Math.abs(b.pp || 0)) >= num(m[1]);
    },
  ],
  [
    /^(?:~|it) has no (\+1\/\+1 |[a-z]+ )?counters on it$/,
    (i, c, m) => {
      const b = C(c.src);
      return !b || !(m[1] === '+1/+1 ' ? b.pp > 0 : b.ct > 0 || (!m[1] && b.pp));
    },
  ],
  [
    /^(?:it|that creature|that permanent) had (?:a|one or more|no) (?:(-1\/-1|\+1\/\+1) )?counters? on it$/,
    (i, c, m) => {
      const b = C(c.ev) || c.evc0,
        p = c.evp ?? b?.pp ?? 0,
        h = m[1] === '-1/-1' ? p < 0 : m[1] ? p > 0 : p !== 0 || b?.ct > 0;
      return / no /.test(m.input) ? !h : h;
    },
  ],
  [/^it isn't a token$/, (i, c) => !evS(c)?.tok],
  [/^(?:there is no monarch|no player is the monarch)$/, () => S.mon == null],
  [/^(?:that player|they) (?:is|are|'re) the monarch$/, (i, c) => S.mon === c.on],
  [/^it's (?:not |isn't )?(?:that player's) turn$/, (i, c) => (S.act === c.on) !== /not|isn't/.test(c.zz || '')],
  [/^it isn't that player's turn$/, (i, c) => S.act !== c.on],
  [/^it's (?:a |your )?combat phase$/, () => S.ph === 1],
  [
    /^(?:an opponent|that player|that opponent|defending player) (?:controls|has) (more|fewer) (creatures|lands|cards in hand|life|permanents)(?: cards)? than you$/,
    (i, c, m) => {
      const q = (j) =>
        j == null
          ? 0
          : m[2] === 'life'
            ? P(j).life
            : /hand/.test(m[2])
              ? P(j).hand.length
              : P(j).bf.filter((b) => m[2] === 'permanents' || is(C(b), m[2] === 'lands' ? 'Land' : 'Creature')).length;
      return (/^an opp/.test(m.input) ? foes(i) : [/^def/.test(m.input) ? defOf(c) : c.on]).some((j) =>
        m[1] === 'more' ? q(j) > q(i) : q(j) < q(i),
      );
    },
  ],
  [
    /^(?:that player|that opponent|they) has more life than (?:another of your opponents|you|each other player)$/,
    (i, c, m) =>
      /another/.test(m.input) ? foes(i).some((j) => j !== c.on && P(c.on).life > P(j).life) : P(c.on).life > P(i).life,
  ],
  [
    /^(?:it's|~ is) attacking the player with the most life or tied for most life$/,
    (i, c) => {
      const t = S.att?.[c.src];
      return t != null && P(t).life >= Math.max(...S.pl.filter((p) => !p.out).map((p) => p.life));
    },
  ],
  [/^you(?:'ve)? gained (\d+) or more life this turn$/, (i, c, m) => (P(i).gn || 0) >= +m[1]],
  [/^you(?:'ve)? gained life this turn$/, (i) => P(i).gn > 0],
  [
    /^(?:an opponent|that player) lost life this turn$/,
    (i, c, m) => (/^an/.test(m.input) ? foes(i).some((j) => P(j).ll) : !!P(c.pj ?? c.on)?.ll),
  ],
  [/^a card left your graveyard this turn$/, (i) => P(i).gl === S.turn],
  [/^you(?:'ve)? discarded a card this turn$/, (i) => P(i).ds > 0],
  [
    /^(?:a land entered(?: the battlefield)? under your control this turn)$/,
    (i) => P(i).bf.some((x) => is(C(x), 'Land') && C(x).et === S.turn),
  ],
  [
    /^you have (\w+) or (more|fewer|less) (.+?) cards? in your graveyard$/,
    (i, c, m) => {
      const n = P(i).gy.filter((x) => filt(m[3].replace(/ and\/or | and /, ' or '), C(x))).length;
      return m[2] === 'more' ? n >= num(m[1]) : n <= num(m[1]);
    },
    (m) => okF(m[3].replace(/ and\/or | and /, ' or ')),
  ],
  [
    /^there are (\w+) or more (?:(.+?) )?cards in your graveyard$/,
    (i, c, m) => P(i).gy.filter((x) => !m[2] || filt(m[2].replace(/ and\/or | and /, ' or '), C(x))).length >= num(m[1]),
    (m) => !m[2] || okF(m[2].replace(/ and\/or | and /, ' or ')),
  ],
  [
    /^you control the (creature|artifact) with the (?:greatest|highest) (power|mana value) or tied for the (?:greatest|highest) (?:power|mana value)$/,
    (i, c, m) => {
      const v = (x) => (m[2] === 'power' ? pow(C(x)) : D(C(x)).v),
        all = S.pl.flatMap((p) => p.bf).filter((x) => filt(m[1], C(x))),
        g = Math.max(-1, ...all.map(v));
      return P(i).bf.some((x) => filt(m[1], C(x)) && v(x) === g);
    },
  ],
  [
    /^you control a creature with the greatest power among creatures on the battlefield$/,
    (i) => {
      const all = S.pl.flatMap((p) => p.bf).filter((x) => is(C(x), 'Creature')),
        g = Math.max(-1, ...all.map((x) => pow(C(x))));
      return P(i).bf.some((x) => is(C(x), 'Creature') && pow(C(x)) === g);
    },
  ],
  [/^you control (?:that creature|it)$/, (i, c) => where(refs(c)[0] || '')?.[0] === i],
  [/^you don't control (?:that creature|it)$/, (i, c) => where(refs(c)[0] || '')?.[0] !== i],
  [/^a player has (one|two|three) or fewer cards in hand$/, (i, c, m) => S.pl.some((p) => !p.out && p.hand.length <= num(m[1]))],
  [
    /^(?:an opponent|that player) has (\d+) or less life$/,
    (i, c, m) => (/^an/.test(m.input) ? foes(i) : [c.on]).some((j) => P(j)?.life <= +m[1]),
  ],
  [
    /^an opponent controls (\w+) or more (.+)$/,
    (i, c, m) => foes(i).some((j) => setL(j, c, { ...setP(m[2]), who: 'you' }).length >= num(m[1])),
    (m) => !!setP(m[2]),
  ],
  [/^~ is (?:on the battlefield|still on the battlefield)$/, (i, c) => where(c.src)?.[1] === 'bf'],
  [/^you put a counter on a creature this turn$/, (i) => false],
  [/^you (?:attacked|attacked with \w+ or more creatures) this turn$/, (i) => P(i).oa > 0],
  [/^X is (\d+) or more$/, (i, c, m) => (c.xv || 0) >= +m[1]],
  [
    /^the total mana value of (?:the )?cards exiled this way is (\d+) or less$/,
    (i, c, m) => (c.last || []).reduce((a, x) => a + D(C(x)).v, 0) <= +m[1],
  ],
  [/^(\d+) is (\d+) or more$/, (i, c, m) => +m[1] >= +m[2]],
  [/^you win$/, () => false],
];
const NC = new Map();
function n2ok(t) {
  if (NC.has(t)) return NC.get(t);
  let r = false;
  for (const [re, , ck] of N2) {
    const m = t.match(re);
    if (m && (!ck || ck(m))) {
      r = true;
      break;
    }
  }
  NC.set(t, r);
  return r;
}
function n2(t, i, c) {
  for (const [re, f, ck] of N2) {
    const m = t.match(re);
    if (m && (!ck || ck(m))) {
      try {
        return !!f(i, c, m);
      } catch (e) {
        return false;
      }
    }
  }
  return false;
}
const cOk = (t) => okCnd(t) || n2ok(t),
  cRun = (t, i, c, b) => (n2ok(t) && !okCnd(t) ? n2(t, i, c) : cnd(t, i, b || c));
/* acha a condição no começo da frase, mesmo com vírgulas dentro */
function cutIf(z) {
  const m = z.match(/^(?:then )?if /i);
  if (!m) return null;
  const r = z.slice(m[0].length);
  for (let k = r.indexOf(', '); k > 0; k = r.indexOf(', ', k + 1)) {
    const a = r.slice(0, k);
    if (cOk(a)) return [a, r.slice(k + 2)];
  }
  return null;
}
const QST =
  /^(?:it|~|this spell) was kicked$|^the gift was promised$|^~'s additional cost was paid$|^you cast ~ during your main phase$|^(?:it|~) was (?:foretold|cast from a graveyard|bargained|evoked)$|^evidence was collected$|^its? (?:kicker|bargain) was paid$/;
/* objetos: alvo, conjunto, "ela", escolha */
function OB(s) {
  s = s.trim();
  let m;
  if (/^(~|itself)$/.test(s)) return { h: 'self' };
  if (/^(it|him|her|he|she)$/i.test(s)) return { h: 'it' };
  if (
    /^(?:each of )?(?:that|those|the chosen|the) (?:creatures?|permanents?|tokens?|cards?|artifacts?|lands?|planeswalkers?|enchantments?|[A-Z]\w+)$/i.test(
      s,
    ) ||
    /^(?:each of )?(?:them|they|those tokens)$/i.test(s)
  )
    return { h: 'ref' };
  if (/^(?:equipped|enchanted) (?:creature|permanent|land|artifact)$/i.test(s)) return { h: 'host' };
  if ((m = s.match(/^each of (?:up to )?(one or two|one, two, or three|\w+) (other )?targets? (.+)$/i))) {
    s = `up to ${/one or two/.test(m[1]) ? 'two' : /three/.test(m[1]) ? 'three' : m[1]} ${m[2] || ''}target ${m[3]}`;
  }
  s = s
    .replace(/^any number of (other )?target/i, 'up to six $1target')
    .replace(/^one or two (other )?target/i, 'up to two $1target')
    .replace(/(target .+?)( you control| an opponent controls| you don't control| your opponents control)( with .+)$/i, '$1$3$2')
    .replace(/ (?:that player|defending player|they) controls?$/, (z) => (/def/.test(z) ? ' §def' : ' §on'));
  if ((m = s.match(new RegExp('^' + TG + '$', 'i')))) {
    const on = m[4].match(/ §(on|def)$/);
    let f = m[4]
      .replace(/ §(on|def)$/, '')
      .replace(/s$/, m[2] && num(m[2]) > 1 ? '' : 's')
      .replace(/\b(creature|artifact|land|enchantment|planeswalker|permanent|card)s\b/g, '$1');
    const g = mkTg([0, m[1], m[2], m[3], f, m[5]], 1);
    if (on) g.on = on[1];
    return FN(g.f) || f2ok(g.f) ? { h: 'tg', tg: g } : null;
  }
  if ((m = s.match(/^(?:each|all) (.+)$/i))) {
    const q = setP(m[1]);
    return q && { h: 'set', q };
  }
  if (
    (m = s.match(
      /^(up to )?(an?|another|one|two|three|four|five|six|any number of)(?: of)? (.+?)(?: of (?:your|their) choice)?(?: at random)?$/i,
    ))
  ) {
    const q = setP((/^another$/i.test(m[2]) ? 'other ' : '') + m[3]);
    return (
      q && {
        h: 'pick',
        q,
        n: /any/i.test(m[2]) ? 99 : /^another$/i.test(m[2]) ? 1 : nx(m[2]),
        min: m[1] || /any/i.test(m[2]) ? 0 : 1,
      }
    );
  }
  if (/^(?:other |nontoken |attacking |tapped |untapped |legendary )*[\w-]+(?: creature)?(?:s|ves)(?: tokens)?\b/i.test(s)) {
    const q = setP(s);
    return q && { h: 'set', q };
  }
  return null;
}
const f2ok = (f) => / with mana value (?:less than or equal to|X or less)/.test(f) && false;
function obL(i, c, o, ch, harm, n) {
  if (o.h === 'self') {
    const x = c.src || c.id;
    return C(x) && where(x) ? [x] : [];
  }
  if (o.h === 'it') return itOf(c, i);
  if (o.h === 'ref') return refs(c);
  if (o.h === 'host') {
    const a = C(c.src)?.at;
    return a && C(a) ? [a] : [];
  }
  if (o.h === 'tg') return typeof ch === 'string' && C(ch) ? [ch] : [];
  if (o.h === 'set') return setL(i, c, o.q);
  return [];
}
/* pede uma escolha ao jogador na hora de resolver; bots decidem sozinhos */
function pedeP(i, c, o, then) {
  const l = o.l.filter((x) => !String(x).startsWith('c') || C(x));
  if (!l.length) {
    c.did = false;
    c.cnt = 0;
    OPS[o.op](i, c, [], o.a || {});
    return;
  }
  if (l.length <= o.min && !o.ask) {
    return OPS[o.op](i, c, l, o.a || {});
  }
  if (P(i).bot) {
    const v = (x) => (/^p\d/.test(x) ? 100 - P(+x[1]).life : o.op === 'srch' && is(C(x), 'Land') ? landV(i, x) : val(x)),
      mine = (x) => (/^p\d/.test(x) ? +x[1] === i : where(x)?.[0] === i),
      s = [...l].sort((a, b) => v(b) - v(a));
    let r;
    if (o.bp === 'low') r = s.reverse().slice(0, o.min || 0);
    else if (o.bp === 'foe') r = s.filter((x) => !mine(x)).slice(0, o.n);
    else if (o.bp === 'own') r = s.filter(mine).slice(0, o.n);
    else r = s.slice(0, o.n);
    if (r.length < o.min) r = s.slice(0, o.min);
    return OPS[o.op](i, c, r, o.a || {});
  }
  (S.todo ??= []).push({
    p: i,
    k: 'p2',
    t: o.t,
    l,
    n: Math.min(o.n, l.length),
    min: o.min,
    op: o.op,
    a: o.a || {},
    then: [],
    c: { ...c },
  });
}
/* pergunta simples com opções; cada opção é uma lista de passos */
function pedeO(i, c, t, opts, bot = 0) {
  if (P(i).bot) {
    return runO(i, c, opts[bot]);
  }
  (S.todo ??= []).push({ p: i, k: 'o2', t, o: opts, then: [], c: { ...c } });
}
const runO = (i, c, o) => {
  if (o.did != null) c.did = o.did;
  if (o.pay) {
    const m = payM(i, costOf(o.pay));
    if (!m) {
      c.did = false;
      say('Faltou mana');
      return;
    }
    spend(i, m);
  }
  if (o.L)
    runL(
      i,
      c,
      o.L.map((s) => [s, null]),
    );
};
function runL(i, c, L) {
  L = [...L];
  while (L.length) {
    const [s, x] = L.shift(),
      n = S.todo?.length || 0;
    if (S.over) return;
    doStep(i, c, s, x);
    const t = S.todo;
    if ((t?.length || 0) > n && L.length) {
      t.at(-1).then = [...(t.at(-1).then || []), { k: '_L', i, L }];
      return;
    }
  }
}
/* aplica um verbo a uma lista */
const KC = { '+1/+1': 1, '-1/-1': 1 };
function ctrPut(b, kind, n, i) {
  const w = where(b.id);
  if (!w || n <= 0) return;
  if (kind === '+1/+1') b.pp = (b.pp || 0) + ctrN(w[0] < 0 ? i : w[0], n);
  else if (kind === '-1/-1') b.pp = (b.pp || 0) - n;
  else if (kind === 'stun') b.stun = (b.stun || 0) + n;
  else if (KWS.includes(kind) || /^(shield|finality)$/.test(kind)) {
    const k = cap(kind);
    for (let z = 0; z < n; z++) (b.kwc ??= []).push(k);
  } else b.ct = (b.ct || 0) + n;
}
const VB = {
  destroy(i, c, l) {
    S.evn = (S.evn || 0) + 1;
    let k = 0;
    for (const x of l) {
      const b = C(x),
        w = b && where(x);
      if (!w || w[1] !== 'bf') continue;
      if (has(b, 'Indestructible')) {
        say(D(b).n + ' é indestrutível');
        continue;
      }
      if (shieldOff(b)) continue;
      c.lt = { p: w[0], w: pow(b), t: tou(b), id: x, v: D(b).v };
      say(`${D(c).n} destruiu ${D(b).n}`);
      move(x, w[0], 'gy');
      k++;
    }
    c.cnt = k;
  },
  exile(i, c, l, a) {
    let k = 0;
    const s = C(c.src);
    for (const x of l) {
      const b = C(x),
        w = b && where(x);
      if (!w || w[1] === 'ex') continue;
      c.lt = { p: w[0], w: pow(b), t: tou(b), id: x, v: D(b).v };
      say(`${D(c).n} exilou ${D(b).n}`);
      move(x, Math.max(0, w[0]), 'ex');
      k++;
      if (a.hold && s && C(x) && where(s.id)?.[1] === 'bf') (s.holds ??= []).push(x);
      if (s && C(x)) (s.exw ??= []).push(x);
      if (a.ct && C(x)) C(x).ct = a.ct;
    }
    c.cnt = k;
    c.it = l.filter((x) => C(x));
  },
  sacrifice(i, c, l) {
    let k = 0;
    S.evn = (S.evn || 0) + 1;
    for (const x of l)
      if (where(x)?.[1] === 'bf') {
        const b = C(x);
        c.sk = { sp: pow(b), st: tou(b), sv: D(b).v };
        c.lt = { p: where(x)[0], w: pow(b), t: tou(b), id: x, v: D(b).v };
        sacf(x);
        k++;
      }
    c.cnt = k;
    c.did = k > 0;
  },
  tap(i, c, l) {
    for (const x of l)
      if (where(x)?.[1] === 'bf' && !C(x).tap) {
        C(x).tap = true;
        fire('tap', { c: C(x), p: where(x)[0] });
      }
  },
  untap(i, c, l) {
    for (const x of l) C(x).tap = false;
  },
  goad(i, c, l) {
    for (const x of l) C(x).goad = i;
  },
  hand(i, c, l) {
    for (const x of l) {
      const b = C(x),
        w = b && where(x);
      if (!w) continue;
      c.lt = { p: w[0], w: pow(b), t: tou(b), id: x, v: D(b).v };
      say(`${D(b).n} voltou para a mão de ${P(b.o).name}`);
      if (b.tr) continue;
      move(x, b.o, 'hand');
    }
    c.cnt = l.length;
  },
  top(i, c, l) {
    for (const x of l) if (C(x) && !C(x).tr) move(x, C(x).o, 'lib');
  },
  bot(i, c, l) {
    for (const x of l)
      if (C(x)) {
        c.lt = { p: Math.max(0, where(x)[0]), w: pow(C(x)), t: tou(C(x)), id: x, v: D(C(x)).v };
        move(x, C(x).o, 'lib', true);
      }
  },
  shuf(i, c, l) {
    const o = new Set();
    for (const x of l)
      if (C(x)) {
        o.add(C(x).o);
        c.lt = { p: Math.max(0, where(x)[0]), w: pow(C(x)), t: tou(C(x)), id: x, v: D(C(x)).v };
        move(x, C(x).o, 'lib');
      }
    o.forEach((j) => shuffle(P(j).lib));
  },
  nth(i, c, l, a) {
    for (const x of l)
      if (C(x)) {
        const o = C(x).o;
        move(x, o, 'lib');
        const L = P(o).lib,
          z = L.indexOf(x);
        if (z >= 0) {
          L.splice(z, 1);
          L.splice(Math.max(0, L.length - a.n + 1), 0, x);
        }
      }
  },
  ctr(i, c, l, a) {
    for (const x of l) ctrPut(C(x), a.w, a.n, i);
    if (l.length) say(`${D(c).n} pôs ${a.n} marcador(es) ${a.w} em ${l.length > 1 ? l.length + ' permanentes' : D(C(l[0])).n}`);
  },
  rem(i, c, l, a) {
    let k = 0;
    for (const x of l) {
      const b = C(x);
      let n = a.n;
      if (a.w === '+1/+1' || (!a.w && b.pp > 0)) {
        const z = Math.min(n, Math.max(0, b.pp || 0));
        b.pp -= z;
        k += z;
        n -= z;
      }
      if (a.w === '-1/-1' || (!a.w && b.pp < 0)) {
        const z = Math.min(n, -(b.pp || 0));
        b.pp += z;
        k += z;
        n -= z;
      }
      if (!KC[a.w] && b.ct > 0) {
        const z = Math.min(n, b.ct);
        b.ct -= z;
        k += z;
      }
    }
    c.cnt = k;
    c.did = k > 0;
  },
  dbl(i, c, l, a) {
    for (const x of l) {
      const b = C(x);
      if (b.pp && (!a.w || a.w === '+1/+1')) b.pp *= 2;
      if (!a.w && b.ct > 0) b.ct *= 2;
    }
  },
  dblp(i, c, l) {
    for (const x of l) C(x).eot = addE(C(x).eot, pow(C(x)), Math.max(0, tou(C(x))), []);
  },
  pump(i, c, l, a) {
    for (const x of l) C(x).eot = addE(C(x).eot, a.p, a.t, a.kw || []);
  },
  phase(i, c, l) {
    for (const x of l) {
      const w = where(x);
      if (w?.[1] !== 'bf') continue;
      pull(x);
      (P(w[0]).ph ??= []).push(x);
      say(`${D(C(x)).n} saiu de fase`);
    }
  },
  take(i, c, l, a) {
    for (const x of l) {
      const w = where(x);
      if (w?.[1] !== 'bf') continue;
      if (w[0] !== i) {
        pull(x);
        P(i).bf.push(x);
        if (a.e) C(x).back = w[0];
        C(x).sick = true;
        delete C(x).xy;
        say(`${P(i).name} controla ${D(C(x)).n}`);
      }
    }
    c.last = l;
  },
  att(i, c, l) {
    const s = C(c.src);
    if (s && l[0]) s.at = l[0];
  },
  conn(i, c, l) {
    for (const x of l) {
      draw(i, 1);
      if (P(i).bot) {
        discardN(i, 1, c);
        C(x).pp = (C(x).pp || 0) + 1;
      } else (S.todo ??= []).push({ p: i, k: 'disc', n: 1, then: [], c: { ...c }, conn: x });
    }
  },
  itself(i, c, l) {
    for (const x of l) hurt(x, pow(C(x)), C(x));
  },
  dmg(i, c, l, a) {
    for (const x of l) hurt(x, a.n, c);
  },
  reveal() {},
  base(i, c, l, a) {
    for (const x of l) {
      const b = C(x);
      b.np = a.pt;
      if (!a.perm) b.npe = 1;
      if (a.kw) b.eot = addE(b.eot, 0, 0, a.kw);
    }
  },
  be(i, c, l, a) {
    for (const x of l) {
      const b = C(x),
        d = D(b);
      let nd;
      if (a.cp) {
        const z = C(a.cp);
        if (!z) return;
        nd = { ...D(z) };
      } else nd = { ...d };
      if (a.ty) nd.t = a.keep || a.cp ? (/—/.test(nd.t) ? nd.t + ' ' + a.ty : nd.t + ' — ' + a.ty) : a.ty;
      if (a.art && !/Artifact/.test(nd.t)) nd.t = 'Artifact ' + nd.t;
      if (a.cre && !/Creature/.test(nd.t)) nd.t = nd.t.replace(/ — |$/, (z) => ' Creature' + (z || ' — '));
      if (a.nl) nd.t = nd.t.replace('Legendary ', '');
      if (a.p) nd.p = a.p;
      if (a.kw?.length) nd.kw = [...new Set([...(nd.kw || []), ...a.kw])];
      if (a.tx) nd.x = (nd.x ? nd.x + '\n' : '') + a.tx;
      if (a.lose) {
        nd.x = a.tx || '';
        nd.kw = a.kw || [];
      }
      if (a.nm) nd.n = a.nm;
      delete nd.b;
      b.cp = { d: nd, u: a.u || 't', i, t: S.turn };
      if (a.cre) delete b.an;
    }
  },
  copy(i, c, l, a) {
    c.last = [];
    const q = a.n || 1;
    for (const x of l) {
      const z = C(x);
      if (!z) continue;
      for (let k = 0; k < Math.min(q * tokX(i), 40); k++) {
        const d = { ...D(z) };
        if (a.nl) d.t = d.t.replace('Legendary ', '');
        if (a.ty) d.t += (/—/.test(d.t) ? ' ' : ' — ') + a.ty;
        if (a.art && !/Artifact/.test(d.t)) d.t = 'Artifact ' + d.t;
        if (a.p) d.p = a.p;
        if (a.kw?.length) d.kw = [...new Set([...(d.kw || []), ...a.kw])];
        if (a.tx) d.x = (d.x ? d.x + '\n' : '') + a.tx;
        const same = !a.nl && !a.ty && !a.art && !a.p && !a.kw?.length && !a.tx,
          id = tokenIn(i, same ? { d: z.d || D(z), k: z.k, tap: a.tap } : { d, k: z.k, tap: a.tap });
        if (a.atk) atkIn(i, c, id, a.on);
        c.last.push(id);
        c.it = c.last;
      }
    }
    if (c.last.length)
      say(`${P(i).name} criou ${c.last.length > 1 ? c.last.length + ' cópias' : 'cópia'} de ${D(C(c.last[0])).n}`);
  },
};
function atkIn(i, c, id, on) {
  const t = on ?? S.att?.[c.src] ?? c.on ?? foes(i)[0];
  if (S.ph === 1 && S.act === i && C(id) && t != null && t !== i) {
    C(id).tap = true;
    (S.att ??= {})[id] = t;
  }
}
const OPS = {
  vb(i, c, l, a) {
    if (a.ref) c.it = l;
    VB[a.v](i, c, l, a.a || {});
    if (a.v !== 'sacrifice') c.did = l.length > 0;
    if (!/copy|exile/.test(a.v)) c.it = l.filter((x) => C(x));
  },
  raise(i, c, l, a) {
    c.last = [];
    for (const x of l)
      if (where(x)?.[1] === 'gy') {
        move(x, i, a.to);
        if (a.to === 'bf' && C(x)) {
          if (a.tap) C(x).tap = true;
          if (a.ctr) for (const [w, n] of a.ctr) ctrPut(C(x), w, n, i);
        }
        say(`${P(i).name} recuperou ${D(C(x)).n}`);
        c.last.push(x);
      }
    c.it = c.last;
    c.did = l.length > 0;
    c.cnt = l.length;
  },
  hand(i, c, l, a) {
    c.last = [];
    for (const x of l) {
      move(x, i, 'bf');
      if (C(x)) {
        if (a.tap) C(x).tap = true;
        if (a.atk) atkIn(i, c, x);
        if (a.kw) C(x).eot = addE(C(x).eot, 0, 0, a.kw);
        say(`${P(i).name} pôs ${D(C(x)).n} no campo`);
        c.last.push(x);
      }
    }
    c.it = c.last;
    c.did = l.length > 0;
  },
  gyx(i, c, l) {
    const s = C(c.src);
    c.last = [];
    for (const x of l) {
      const w = where(x);
      if (w?.[1] !== 'gy') continue;
      say(`${D(C(x)).n} foi exilada do cemitério`);
      move(x, w[0], 'ex');
      c.last.push(x);
      if (s) (s.exw ??= []).push(x);
    }
    c.cnt = c.last.length;
    c.it = c.last;
    c.did = l.length > 0;
  },
  disc(i, c, l, a) {
    l.forEach((x) => {
      say(`${P(i).name} descartou ${D(C(x)).n}`);
      move(x, i, 'gy');
    });
    c.cnt = l.length;
    c.did = l.length > 0;
    c.it = l;
    if (a.draw) draw(i, l.length);
  },
  free(i, c, l) {
    for (const x of l)
      if (C(x) && where(x)) {
        c.did = true;
        cast(i, x, true);
        return;
      }
    c.did = false;
  },
  ply(i, c, l) {
    if (l[0]) c.on = +l[0][1];
  },
  exw(i, c, l, a) {
    const s = C(c.src);
    for (const x of l) {
      if (a.to === 'gy' || a.to === 'hand') move(x, C(x).o, a.to);
      else {
        move(x, a.own ? C(x).o : i, 'bf');
      }
      if (s?.exw) s.exw = s.exw.filter((z) => z !== x);
    }
    c.it = c.last = l;
    c.did = l.length > 0;
  },
  dig(i, c, l, a) {
    for (const x of l) {
      say(`${P(i).name} pegou ${a.sec ? 'uma carta' : D(C(x)).n}`);
      move(x, i, a.to);
      if (a.to === 'bf' && C(x)) {
        if (a.tap) C(x).tap = true;
        if (a.ctr) for (const [w, n] of a.ctr) ctrPut(C(x), w, n, i);
      }
    }
    const rest = a.top.filter((x) => !l.includes(x) && where(x)?.[1] === 'lib');
    if (a.rest !== 'top') for (const x of shuffle(rest)) move(x, i, a.rest, a.rest === 'lib');
    c.it = c.last = l;
    c.did = l.length > 0;
  },
  bite(i, c, l, a) {
    const b = C(a.x);
    if (!b) return;
    for (const x of l) {
      const p = pow(b),
        q = C(x),
        r = pow(q);
      hurt(x, p, c);
      if (has(b, 'Deathtouch') && p > 0) q.dt = true;
      if (has(b, 'Lifelink')) gain(where(a.x)[0], p);
      if (a.fight) {
        hurt(a.x, r, c);
        if (has(q, 'Deathtouch') && r > 0) b.dt = true;
      }
    }
  },
  mvto(i, c, l, a) {
    for (const x of a.l)
      if (C(l[0])) {
      }
  },
};
/* ---------- leitor: frase -> passo ---------- */
const PS = { p2: 1, o2: 1 };
const KWL = (s) => {
  const l = (s || '')
    .replace(/^the /, '')
    .split(/, and |, | and /)
    .map((x) => x.trim())
    .filter(Boolean);
  return l.length && l.every(okKw) ? l.map(cap) : null;
};
const DUR =
  '(?: until (?:end of turn|(?:the )?end of (?:your next )?turn|your next turn|end of combat)| this turn| for as long as (?:you control ~|~ remains on the battlefield|it has an? [\\w ]+ counter on it|that creature remains tapped)| this combat)?';
/* número fixo ou "X, onde X é" */
const NN = '(a|an|an additional|one|two|three|four|five|six|seven|eight|nine|ten|X|that many|\\d+)',
  nv = (x) =>
    /^(a|an|an additional)$/i.test(x)
      ? { n: 1 }
      : /^x$/i.test(x)
        ? { w: 'X' }
        : /^that many$/i.test(x)
          ? { w: 'that many' }
          : { n: num(x) };
const vb = (v, o, a = {}, x = {}) => o && { k: 'v2', v, ob: o, a, ...(o.h === 'tg' ? { tg: o.tg } : {}), ...x };
const CK = '(\\+1/\\+1|-1/-1|[a-z]+(?: strike)?)';
const V2 = [
  [
    RX('(destroy|exile|tap|untap|goad|sacrifice) (.+?)'),
    (m) => {
      let s = m[2],
        a = {};
      if (/ until ~ leaves the battlefield$/.test(s)) {
        a.hold = 1;
        s = s.replace(/ until ~ leaves the battlefield$/, '');
      }
      if (/\b(top|card|cards|graveyards?|library|hand|token that)\b/.test(s) && !/^(that|those) cards?$/.test(s)) return null;
      const z = s.match(/^(.+?) and (.+)$/),
        v = m[1].toLowerCase();
      return vb(v, OB(s), a);
    },
  ],
  [RX('you may have (.+)'), () => null],
  [
    RX("return (.+?) to (?:its|their) owner(?:'s|s'|s) hands?"),
    (m) =>
      /card|spell/.test(m[1])
        ? /spell or/.test(m[1])
          ? vb('hand', OB(m[1].replace(/spell or /, '')))
          : null
        : vb('hand', OB(m[1])),
  ],
  [RX("return (~|that card|it) to (?:your|its owner's) hand"), (m) => vb('hand', OB(m[1]))],
  [
    RX(
      "put (.+?) on (?:the )?(top|bottom) of (?:its|their|your) (?:owner's |owners' )?(?:library|libraries)(?: in (?:any|a random) order)?",
    ),
    (m) =>
      /cards? from|cards? in|^the rest/.test(m[1])
        ? null
        : vb(m[2] === 'top' ? 'top' : 'bot', OB(m[1].replace(/^(up to one )?target card$/, '$1target permanent'))),
  ],
  [
    RX("shuffle (.+?) into (?:its|their|your) (?:owner's |owners' )?librar(?:y|ies)"),
    (m) => (/graveyard|hand/.test(m[1]) ? null : vb('shuf', OB(m[1]))),
  ],
  [
    RX("put (it|~|that card) into (?:its owner's|your) library (second|third|fourth|fifth|seventh|tenth) from the top"),
    (m) => vb('nth', OB(m[1]), { n: { second: 2, third: 3, fourth: 4, fifth: 5, seventh: 7, tenth: 10 }[m[2]] }),
  ],
  [
    RX(`put (?:your choice of )?${NN} (?:additional )?${CK} counters? on (.+)`),
    (m) => {
      if (/^(loyalty)$/.test(m[2]) && 0) return null;
      const o = OB(m[3]);
      const q = nv(m[1]);
      return vb('ctr', o, { w: m[2], n: q.n ?? 1 }, q.w ? { amt: q.w } : {});
    },
  ],
  [
    RX(`put a number of ${CK} counters on (.+?) equal to (.+)`),
    (m) => (amtOk(m[3]) ? vb('ctr', OB(m[2]), { w: m[1], n: 1 }, { amt: m[3] }) : null),
  ],
  [
    RX(`put (.+?) ${CK} counters? on (.+?) for each (.+)`),
    (m) =>
      amtOk('the number of ' + plu(m[4])) && nx(m[1]) > 0
        ? vb('ctr', OB(m[3]), { w: m[2], n: nx(m[1]) }, { amt: 'the number of ' + plu(m[4]) })
        : null,
  ],
  [
    RX(
      `(?:distribute|put) (\\w+) ${CK} counters among (?:any number of |one or two |one, two, or three |up to \\w+ )?(other )?target (.+)`,
    ),
    (m) => {
      const s = OB((m[3] || '') + 'target ' + m[4].replace(/s\b/, ''));
      return s && num(m[1]) > 0 && num(m[1]) < 9
        ? {
            k: 'multi',
            L: Array.from({ length: num(m[1]) }, () => vb('ctr', { ...s, tg: { ...s.tg, o: true } }, { w: m[2], n: 1 })),
          }
        : null;
    },
  ],
  [
    RX(`remove (a|one|two|three|all|any number of|up to \\w+|\\d+) (?:${CK} )?counters? from (.+)`),
    (m) => vb('rem', OB(m[3]), { w: m[2], n: /all|any/.test(m[1]) ? 999 : nx(m[1].replace('up to ', '')) }),
  ],
  [
    RX('double the number of (?:(\\+1/\\+1) counters|each kind of counter|counters) on (.+)'),
    (m) => vb('dbl', OB(m[2]), { w: m[1] }),
  ],
  [RX("double (?:the power and toughness of (.+)|(.+?)'s power and toughness)" + DUR), (m) => vb('dblp', OB(m[1] || m[2]))],
  [
    RX('(.+?) (?:each )?(?:has|have|becomes?) (?:a )?base power and toughness (\\d+/\\d+)(?: and gains? ([\\w ,]+?))?' + DUR),
    (m) => {
      const k = m[3] ? KWL(m[3]) : null;
      return m[3] && !k ? null : vb('base', OB(m[1]), { pt: m[2], kw: k || undefined });
    },
  ],
  [
    RX(
      '(.+?) (?:each )?gets? (?:an additional )?([+-])(\\d+|X)/([+-])(\\d+|X)(?:,? and gains? ([\\w ,{}]+?))?' +
        DUR +
        '(?:, where X is (.+?)| for each (.+?))?',
    ),
    (m) => {
      const o = OB(m[1]),
        k = m[6] ? KWL(m[6]) : [];
      if (!o || !k) return null;
      const w = m[7] || (m[8] && 'the number of ' + plu(m[8]));
      if (w && !amtOk(w) && !amtOk(m[8] || '§')) return null;
      if (!w && /X/.test(m[3] + m[5])) return null;
      const z = (s, x) => (s === '-' ? -1 : 1) * (x === 'X' ? 1 : +x);
      return vb('pump', o, { p: z(m[2], m[3]), t: z(m[4], m[5]), kw: k }, w ? { amtp: amtOk(w) ? w : m[8] } : {});
    },
  ],
  [
    RX('(.+?) (?:each )?gains? ([\\w ,{}]+?)' + DUR),
    (m) => {
      const k = KWL(m[2]);
      if (!k || /^you$/i.test(m[1])) return null;
      return vb('pump', OB(m[1]), { p: 0, t: 0, kw: k });
    },
  ],
  [
    RX("(.+?) can't be blocked(?: this turn| this combat)(?: except by [\\w ]+)?"),
    (m) => vb('pump', OB(m[1]), { p: 0, t: 0, kw: ['Unblockable'] }),
  ],
  [RX("(.+?) can't block(?: this turn| this combat)"), (m) => vb('pump', OB(m[1]), { p: 0, t: 0, kw: ['NoBlock'] })],
  [
    RX('(.+?) (?:attacks?|must attack)(?: that player)? (?:this turn|this combat|each combat)(?: each combat)? if able'),
    (m) => vb('goad', OB(m[1])),
  ],
  [RX('(.+?) phases? out(?: until ~ leaves the battlefield)?'), (m) => vb('phase', OB(m[1]))],
  [
    RX('gain control of (.+?)( until (?:end of turn|the end of your next turn))?(?: for as long as .+)?'),
    (m) => vb('take', OB(m[1]), m[2] ? { e: 1 } : {}),
  ],
  [RX('attach (?:~|it|that Equipment|that Aura) to (.+)'), (m) => (/player/.test(m[1]) ? null : vb('att', OB(m[1])))],
  [RX('(?:have )?(.+?) connives?'), (m) => vb('conn', OB(m[1]))],
  [RX('(.+?) deals? damage to itself equal to its power'), (m) => vb('itself', OB(m[1]))],
  [
    RX('(?:~|it|he|she|that spell) deals? (\\d+|X|that much) damage to (.+?)(?: of their choice)?'),
    (m) => {
      const a = /^\d+$/.test(m[1]) ? { n: +m[1] } : { n: 1 },
        x = /^\d+$/.test(m[1]) ? {} : { amt: m[1] === 'X' ? 'X' : 'that much' };
      const t = m[2];
      let z;
      if (
        (z = t.match(
          /^(each opponent|each other opponent|each player|that player|you|defending player|its controller|that (?:creature|permanent|spell)'s controller)$/i,
        ))
      )
        return { k: 'pdmg', who: z[1], n: a.n, ...x };
      if (/^(any target|any other target|target (?:player|opponent)(?: or planeswalker)?)$/.test(t))
        return {
          k: 'dmg',
          n: a.n,
          t: /any/.test(t) ? 'any' : 'pl',
          opp: /opponent/.test(t),
          ...(x.amt ? { mul: { a2: x.amt } } : {}),
        };
      if ((z = t.match(/^(?:each of )?(up to )?(one|two|three|X|any number of|one or two) (?:other )?targets?$/)))
        return {
          k: 'dmg',
          n: a.n,
          t: 'any',
          q: /any|X/.test(z[2]) ? 3 : /or/.test(z[2]) ? 2 : num(z[2]),
          o: 1,
          ...(x.amt ? { mul: { a2: x.amt } } : {}),
        };
      const o = OB(t.replace(/ and\/or planeswalkers?/, '').replace(/^(target creature) or planeswalker/, '$1'));
      return vb('dmg', o, a, x);
    },
  ],
  [
    RX('(?:~|it|he|she) deals? damage to (.+?) equal to (.+)'),
    (m) => {
      const q = amtOk(m[2]) && V2P('~ deals X damage to ' + m[1]);
      return q ? (q.mul ? { ...q, mul: { a2: m[2] } } : { ...q, amt: m[2] }) : null;
    },
  ],
  [
    RX('(?:~|it|he|she) deals? damage equal to (.+?) to (.+)'),
    (m) => {
      const q = amtOk(m[1]) && V2P('~ deals X damage to ' + m[2]);
      return q ? (q.mul ? { ...q, mul: { a2: m[1] } } : { ...q, amt: m[1] }) : null;
    },
  ],
  [
    RX('(?:~|it) deals? X damage to (.+?), where X is (.+)'),
    (m) => {
      const q = amtOk(m[2]) && V2P('~ deals X damage to ' + m[1]);
      return q ? (q.mul ? { ...q, mul: { a2: m[2] } } : { ...q, amt: m[2] }) : null;
    },
  ],
  [
    RX(
      '~ deals? (\\d+) damage divided as you choose among (?:any number of|one or two|one, two, or three|up to \\w+) (?:target (creatures?)(?: and/or planeswalkers)?|targets)',
    ),
    (m) =>
      +m[1] > 0 && +m[1] < 8
        ? { k: 'multi', L: Array.from({ length: +m[1] }, () => ({ k: 'dmg', n: 1, t: m[2] ? 'cre' : 'any' })) }
        : null,
  ],
  [
    RX('(target .+? you control|it|that creature|~) fights? (.+)'),
    (m) => {
      const a = OB(m[1]),
        b = m[2];
      return a && /creature/.test(b)
        ? {
            k: 'bt2',
            a,
            f: 1,
            foe: /don't|opponent/.test(b) ? 1 : 0,
            o: /up to/.test(b) ? 1 : 0,
            ...(a.h === 'tg' ? { tg: a.tg } : {}),
          }
        : null;
    },
  ],
  [
    RX(
      '(target .+? you control|it|that creature|~) deals damage equal to its power to (?:another |up to one |any other )?(target .+|target)',
    ),
    (m) => {
      const a = OB(m[1]);
      return a ? { k: 'bt2', a, foe: /don't|opponent/.test(m[2]) ? 1 : 0, ...(a.h === 'tg' ? { tg: a.tg } : {}) } : null;
    },
  ],
  [
    RX('(target .+? you control|it|that creature|~) deals damage equal to its power to (each .+)'),
    (m) => {
      const a = OB(m[1]);
      return a
        ? {
            k: 'bta',
            a,
            q: m[2].split(/ and (?=each)/).map((z) => (/opponent$|player$/.test(z) ? z : setP(z.replace(/^each /, '')))),
            ...(a.h === 'tg' ? { tg: a.tg } : {}),
          }
        : null;
    },
  ],
  [
    RX(
      "create (a|an|one|two|three|four|five|\\d+|X|that many) (tapped |tapped and attacking )?(?:tapped )?tokens? (?:that's|that are|that is) (?:a )?cop(?:y|ies) of (.+?)(?:,? except (.+?))?( tapped and attacking(?: that player)?)?",
    ),
    (m) => {
      let o = OB(m[3].replace(/^~$/, '~'));
      if (!o) return null;
      const ex = exc(m[4]);
      if (!ex) return null;
      const q = nv(m[1]);
      return vb(
        'copy',
        o,
        {
          n: q.n ?? 1,
          tap: /tapped/.test(m[2] || '') ? 1 : 0,
          atk: /attacking/.test((m[2] || '') + (m[5] || '')) ? 1 : 0,
          ...ex,
        },
        q.w ? { amt: q.w } : {},
      );
    },
  ],
  [RX("(?:each player other than its controller|each other player) creates a token that's a copy of it"), () => ({ k: 'cpoth' })],
  [
    RX('(.+?) becomes? a copy of (.+?)(?: until end of turn)?(?:,? except (.+?))?( until end of turn)?'),
    (m) => {
      const a = OB(m[1]),
        b = OB(m[2]),
        ex = exc(m[3]);
      return a && b && ex && a.h !== 'tg'
        ? { k: 'becp', a, ob: b, x: ex, e: /until end of turn/.test(m.input) ? 1 : 0, ...(b.h === 'tg' ? { tg: b.tg } : {}) }
        : null;
    },
  ],
  [
    RX(
      `(?:until (?:end of turn|your next turn), )?(.+?) becomes? (?:an? )?(?:(legendary) )?(?:(X|\\d+)/(X|\\d+) )?((?:[\\w]+,? )*?)(?:artifact )?(creature|Dragon|Villain|[A-Z]\\w+)?(?: creature)?( with all creature types)?(?: named [\\w' ]+)?( in addition to its other types)?(?: with base power and toughness (\\d+/\\d+))?(?:,? (?:with|and gains?|and has) ([\\w ,]+?))?(?:,? (?:and|with|and has) "(.+?)")?(?: and loses all (?:other )?abilities)?( until end of turn)?`,
    ),
    (m) => {
      const o = OB(m[1]);
      if (!o || /prepared|monarch|tapped|blocked|a copy/.test(m.input) || /^(you|that player)/i.test(m[1])) return null;
      const kw = m[10] ? KWL(m[10]) : [];
      if (!kw) return null;
      const ty = ((m[5] || '') + ' ' + (m[6] || ''))
          .split(' ')
          .filter((x) => /^[A-Z]/.test(x))
          .join(' '),
        cre = /creature/.test(m.input.split(/until|with|\. /)[0] + (m[6] || '')) || !!m[3];
      if (!ty && !cre && !/artifact/.test(m.input) && !m[9]) return null;
      if (/\b(red|green|blue|black|white)\b/.test(m[5] || '') && !ty && !m[3]) return { k: 'nada' };
      return vb('be', o, {
        ty,
        keep: 1,
        cre: cre ? 1 : 0,
        art: /\bartifact\b/.test(m.input) ? 1 : 0,
        p: m[3] && m[3] !== 'X' ? m[3] + '/' + m[4] : m[9],
        kw,
        tx: m[11] ? m[11].replace(/~/g, 'This creature') : undefined,
        u: /until end of turn/i.test(m.input) ? 't' : /until your next turn/i.test(m.input) ? 'b' : 'x',
      });
    },
  ],
  [
    RX('move (a|all|any number of) (?:\\+1/\\+1 )?counters? from (.+?) onto (.+)'),
    (m) => {
      const a = OB(m[2]),
        b = OB(m[3]);
      return a && b && b.h === 'tg' ? { k: 'mvc', all: m[1] !== 'a', a: a, tg: b.tg } : null;
    },
  ],
  [
    RX(
      "(?:that|this) (?:creature|permanent|land|artifact) doesn't untap during its controller's next untap step|it doesn't untap during its controller's next untap step",
    ),
    () => vb('ctr', { h: 'ref' }, { w: 'stun', n: 1 }),
  ],
  [
    RX('remove (target .+?) from combat'),
    (m) => {
      const o = OB(m[1]);
      return o && { k: 'rmc', tg: o.tg };
    },
  ],
];
const plu = (s) =>
  s
    .replace(/^(other )?([\w-]+(?: [\w-]+)*?)(?= (?:you|your|that|on|in|with|attached|an?|named|among)\b|$)/, (z, a, b) =>
      /s$/.test(b) ? z : (a || '') + b + 's',
    )
    .replace(/ss$/, 's')
    .replace(/^(.*)ys\b/, '$1ies');
const exc = (s) => {
  if (!s) return {};
  const o = { kw: [] };
  s = s.replace(/\.$/, '');
  for (let z of s.split(/,? and (?=(?:it|they|the token|he|she|has|isn't|it's)\b)|, (?=(?:it|they|the token)\b)/)) {
    z = z.replace(/^(?:it|the token|they|he|she)(?:'s| is| are|'re)? /, '').trim();
    let m;
    if (/^(?:isn't|aren't|not) legendary$/.test(z) || /^the token isn't legendary$/.test(z) || /^it isn't legendary$/.test(z))
      o.nl = 1;
    else if ((m = z.match(/^(?:has|have) ([\w ,]+)$/))) {
      const k = KWL(m[1].replace(/^this ability$/, '§'));
      if (m[1] === 'this ability' || m[1] === 'myriad') {
        if (m[1] === 'myriad') o.tx = 'Myriad';
        continue;
      }
      if (!k) return null;
      o.kw.push(...k);
    } else if ((m = z.match(/^(?:has|have) "(.+)"$/))) o.tx = m[1].replace(/~/g, 'This creature');
    else if ((m = z.match(/^an? (?:(\d+\/\d+) )?((?:[\w]+ )*?)(?:in addition to its other (?:types|creature types)|)$/))) {
      if (m[1]) o.p = m[1];
      if (/artifact/.test(m[2])) o.art = 1;
      o.ty = m[2]
        .split(' ')
        .filter((x) => /^[A-Z]/.test(x))
        .join(' ');
    } else if ((m = z.match(/^an? (\d+\/\d+) (?:\w+ )?([A-Z]\w+)$/))) {
      o.p = m[1];
      o.ty = m[2];
    } else if (/^(her|his|its) name is/.test(z)) continue;
    else return null;
  }
  if (!o.ty) delete o.ty;
  return o;
};
const VC = new Map();
function V2P(t) {
  if (VC.has(t)) return VC.get(t);
  let r = null;
  for (const [re, f] of V2) {
    const m = t.match(re);
    if (m) {
      r = f(m);
      if (r && r.k === 'v2' && !r.ob) r = null;
      if (r) break;
    }
  }
  VC.set(t, r);
  return r;
}
/* ações de jogadores: "each opponent discards a card" vira "discard a card" para cada um */
const DC = {
  draws: 'draw',
  discards: 'discard',
  loses: 'lose',
  gains: 'gain',
  mills: 'mill',
  creates: 'create',
  sacrifices: 'sacrifice',
  exiles: 'exile',
  puts: 'put',
  returns: 'return',
  searches: 'search',
  reveals: 'reveal',
  shuffles: 'shuffle',
  investigates: 'investigate',
  scries: 'scry',
  surveils: 'surveil',
  proliferates: 'proliferate',
  gets: 'get',
  destroys: 'destroy',
  taps: 'tap',
  untaps: 'untap',
  adds: 'add',
  becomes: 'become',
  copies: 'copy',
  incubates: 'incubate',
  amasses: 'amass',
  manifests: 'manifest',
  connives: 'connive',
  chooses: 'choose',
  has: 'have',
  controls: 'control',
};
const WH =
  "(each opponent|each other opponent|each player|each other player|that player|that opponent|target player|target opponent|up to one target player|defending player|that attacking player|its controller|its owner|the owner|they|(?:that|the) (?:creature|permanent|spell|land|artifact|token|card)'s (?:controller|owner)|you and that player|you and target opponent each|an opponent|any number of target players(?: each)?|the player|a player of your choice|each of your opponents|each opponent who [\\w ]+?|you)";
const PR = new RegExp(
  '^' + WH + ' (may )?(?:each )?(' + Object.keys(DC).join('|') + '|' + Object.values(DC).join('|') + ') (.+)$',
  'i',
);
function pls(i, c, w, ch) {
  const al = S.pl.map((_, j) => j).filter(alive),
    foe = foes(i);
  w = w.toLowerCase();
  if (/^each opponent|^each of your/.test(w)) return foe;
  if (/^each other opponent/.test(w)) return foe.filter((j) => j !== c.on);
  if (/^each other player/.test(w)) return al.filter((j) => j !== i);
  if (/^each player/.test(w)) return al;
  if (/^you and/.test(w)) return [i, ...(ch ? [+ch[1]] : c.on != null ? [c.on] : [])];
  if (/target|^an opponent$|of your choice/.test(w)) return ch ? [+String(ch)[1]] : [];
  if (/^defending/.test(w)) {
    const d = defOf(c);
    return d == null ? [] : [d];
  }
  if (w === 'you') return [i];
  if (/controller|owner/.test(w)) {
    if (c.lt) return [c.lt.p];
    const b = evS(c),
      z = b && where(b.id);
    return z && z[0] >= 0 ? [/owner/.test(w) ? b.o : z[0]] : c.on != null ? [c.on] : [];
  }
  return c.on != null ? [c.on] : [];
}
/* efeitos de uma frase só que não são verbo + objeto */
const imp = /^§(\w+)(.*)$/;
const F2 = [
  [RX('storm'), () => ({ k: 'storm' })],
  [RX('gravestorm'), () => ({ k: 'storm', g: 1 })],
  [
    RX("reverse the game's turn order|end the turn|end the combat phase"),
    (m) => (/end the turn/i.test(m[0]) ? { k: 'eot' } : null),
  ],
  [
    RX(`draw ${NN} (?:additional )?cards?`),
    (m) => {
      const q = nv(m[1]);
      return { k: 'draw', n: q.n ?? 1, ...(q.w ? { mul: { a2: q.w } } : {}) };
    },
  ],
  [
    RX(`(gain|lose) ${NN} life`),
    (m) => {
      const q = nv(m[2]);
      return { k: m[1].toLowerCase(), n: q.n ?? 1, ...(q.w ? { mul: { a2: q.w } } : {}) };
    },
  ],
  [
    RX(`mill ${NN} cards?`),
    (m) => {
      const q = nv(m[1]);
      return { k: 'mill', n: q.n ?? 1, ...(q.w ? { mul: { a2: q.w } } : {}) };
    },
  ],
  [RX('lose half (?:your|their) life, rounded up'), () => ({ k: 'lose', n: 1, mul: { a2: 'half your life total, rounded up' } })],
  [
    RX('gain life and draw cards equal to (.+)'),
    (m) =>
      amtOk(m[1])
        ? {
            k: 'multi',
            L: [
              { k: 'gain', n: 1, mul: { a2: m[1] } },
              { k: 'draw', n: 1, mul: { a2: m[1] } },
            ],
          }
        : null,
  ],
  [RX('exile (that card|it|~)'), (m) => vb('exile', OB(m[1]))],
  [
    RX(
      "(?:the )?damage can't be prevented(?: this turn)?|they can't be regenerated|it can't be regenerated|(?:reveal|you may reveal) (?:it|that card|them|those cards)|it's still a land|activate only .+|the copy targets that token|you may choose (?:a )?new targets? for (?:the|that) cop(?:y|ies)|you may choose new targets for the copies|(?:until end of turn, )?you don't lose this mana as steps and phases end|this ability (?:costs|triggers) .+|spend this mana only .+|this effect doesn't .+|spend only .+|shuffle the rest .*|(?:each copy targets a different .+)",
    ),
    () => ({ k: 'nada' }),
  ],
  [
    RX('(?:discard|sacrifice) (?:any number of|one or more) (.+?)(?:, then draw that many cards)?'),
    (m) =>
      /^cards?$/.test(m[1])
        ? {
            k: 'ask',
            op: 'disc',
            src: 'hand',
            n: 99,
            min: 0,
            a: { draw: /then draw/.test(m.input) ? 1 : 0 },
            t: 'Descarte quantas quiser.',
          }
        : null,
  ],
  [
    RX(`discard up to ${NN} cards?, then draw that many cards`),
    (m) => ({ k: 'ask', op: 'disc', src: 'hand', n: nv(m[1]).n || 1, min: 0, a: { draw: 1 }, t: 'Escolha o que descartar.' }),
  ],
  [RX('discard (?:that|the) card'), () => ({ k: 'nada' })],
  [RX('discard your hand'), () => ({ k: 'dhand' })],
  [
    RX(
      `(?:put|return) (up to )?${NX}? ?(?:other |another )?(target )?(.*?) ?cards?( with (?:mana value|power|toughness) .+?)? (?:from|in) (your|a|an opponent's|that player's|their|each|all|any) graveyards?(?: that (?:was|were) put there from the battlefield this turn)? (?:to|onto) (your hand|their hand|the battlefield)( tapped)?(?: under your control)?(?: tapped)?(?: with (an?|two|three|\\w+) (?:additional )?([+-]1/[+-]1|\\w+) counters? on (?:it|them|each of them))?`,
    ),
    (m) => {
      const f = ((m[4] || 'card') + (m[5] || '')).trim(),
        q = m[5] && /less than or equal/.test(m[5]) ? m[5].match(/mana value less than or equal to (.+)$/) : null;
      if (q ? !amtOk(q[1]) : false) return null;
      const f0 = q ? m[4] || 'card' : f;
      if (!okF(f0)) return null;
      return {
        k: 'ask',
        src: 'gy',
        g: m[6] === 'your' || m[6] === 'their' ? 'you' : /opp/.test(m[6]) ? 'opp' : /that/.test(m[6]) ? 'on' : 'any',
        f: f0,
        mv: q?.[1],
        n: nx(m[2] || 'a') || 1,
        min: m[1] || !m[3] ? 0 : 1,
        op: 'raise',
        a: {
          to: /battlefield/.test(m[7]) ? 'bf' : 'hand',
          tap: / tapped/.test(m.input) ? 1 : 0,
          ...(m[9] ? { ctr: [[m[10], nx(m[9])]] } : {}),
        },
        t: /battlefield/.test(m[7]) ? 'Do cemitério para o campo.' : 'Do cemitério para a mão.',
      };
    },
  ],
  [
    RX(`return (?:all|each) (.*?) ?cards? (?:from|in) (your|all) graveyards? to (your hand|the battlefield)( tapped)?`),
    (m) =>
      !m[1] || okF(m[1])
        ? { k: 'gyall', f: m[1] || 'card', all: m[2] === 'all', to: /hand/.test(m[3]) ? 'hand' : 'bf', tap: m[4] ? 1 : 0 }
        : null,
  ],
  [
    RX(
      `exile (up to )?(any number of|${NX.slice(1, -1)})? ?(target )?(.*?) ?cards? (?:from|in) (a|any|your|an opponent's|that player's|target player's|graveyards|a single|their|target opponent's)(?: graveyard)?( at random)?`,
    ),
    (m) => {
      const f = m[4] || 'card';
      if (!okF(f) || /library|hand/.test(m.input)) return null;
      return {
        k: 'ask',
        src: 'gy',
        g: /your|their/.test(m[5]) ? 'you' : /opp/.test(m[5]) ? 'opp' : /that/.test(m[5]) ? 'on' : 'any',
        f,
        n: /any/.test(m[2] || '') ? 99 : nx(m[2] || 'a') || 1,
        min: 0,
        op: 'gyx',
        t: 'Exilar do cemitério.',
        rnd: m[6] ? 1 : 0,
      };
    },
  ],
  [
    RX(
      "exile (?:all|target player's|each opponent's|that player's|target opponent's|all opponents') graveyards?|exile all cards from (?:all opponents'|all|target player's) graveyards?",
    ),
    (m) =>
      /target/.test(m[0])
        ? { k: 'gyex', pl: 1, opp: 1 }
        : /that/.test(m[0])
          ? { k: 'gyon' }
          : { k: 'gyexall', opp: /opp/.test(m[0]) ? 1 : 0 },
  ],
  [
    RX(
      `put (?:up to )?(an?|one|two|three|any number of)? ?(.*?) ?cards?( with mana value .+?)? from your (hand|hand or graveyard|hand and\\/or graveyard) onto the battlefield( tapped and attacking| tapped)?`,
    ),
    (m) => {
      const q = m[3] && m[3].match(/(?:less than or equal to|equal to or less than) (.+)$/);
      if (q && !amtOk(q[1])) return null;
      const f = (m[2] || 'card') + (m[3] && !q ? m[3] : '');
      return okF(f)
        ? {
            k: 'ask',
            src: /graveyard/.test(m[4]) ? 'hg' : 'hand',
            f,
            mv: q?.[1],
            n: /any/.test(m[1] || '') ? 99 : nx(m[1] || 'a'),
            min: 0,
            op: 'hand',
            a: { tap: m[5] ? 1 : 0, atk: /attacking/.test(m[5] || '') ? 1 : 0 },
            t: 'Da mão para o campo.',
          }
        : null;
    },
  ],
  [
    RX(
      `cast (?:a|an|one|up to one) (.*?) ?(?:spell|card)( with mana value (.+?))? from your (hand|graveyard)(?: this turn)?( without paying its mana cost)?`,
    ),
    (m) => {
      const f = m[1] || 'nonland',
        q = m[3] && (m[3].match(/^(\d+) or less$/) || m[3].match(/^less than or equal to (.+)$/));
      if (!okF(f) || (m[3] && !(q && amtOk(q[1])))) return null;
      return {
        k: 'ask',
        src: m[4] === 'hand' ? 'hand' : 'gy',
        g: 'you',
        f,
        nl: 1,
        mv: q?.[1],
        n: 1,
        min: 0,
        op: m[5] ? 'free' : 'pbx',
        t: m[5] ? 'Conjurar sem pagar.' : 'Conjurar do cemitério.',
      };
    },
  ],
  [
    RX(
      '(?:cast|play) (it|that card|that spell|the exiled card|those cards|them|any number of (?:them|spells from among them|those cards)|(?:an?|one|up to one|up to two) (?:[\\w ]+ )?(?:spells? |cards? )?(?:from )?(?:among )?(?:them|those cards|cards exiled this way)|target .+? cards? from your graveyard|that creature card|it or that card)( this turn| until end of turn| until the end of your next turn| for as long as .+)?( without paying (?:its|their) mana costs?)?( this turn| until end of turn)?',
    ),
    (m) =>
      /^target/.test(m[1])
        ? null
        : { k: 'pb2', u: /next turn/.test(m[2] || '') ? 'n' : /as long/.test(m[2] || '') ? 'x' : 't', free: m[3] ? 1 : 0 },
  ],
  [
    RX(
      "cast target (.+?) cards?( with mana value (.+?))? from (your|a|that player's) graveyard( this turn)?( without paying its mana cost)?( this turn)?",
    ),
    (m) => {
      const q = m[3] && (m[3].match(/^(\d+) or less$/) || m[3].match(/^less than or equal to (.+)$/));
      return okF(m[1]) && !(m[3] && !(q && amtOk(q[1])))
        ? {
            k: 'ask',
            src: 'gy',
            g: m[4] === 'your' ? 'you' : 'any',
            f: m[1],
            mv: q?.[1],
            n: 1,
            min: 0,
            op: 'pbx',
            a: { free: m[6] ? 1 : 0 },
            t: 'Conjurar do cemitério.',
          }
        : null;
    },
  ],
  [
    RX(
      "if that spell would be put into (?:your|a) graveyard(?: this turn)?, (?:exile it|put it on the bottom of its owner's library) instead",
    ),
    () => ({ k: 'pbg' }),
  ],
  [
    RX(
      `exile the top ${NN}? ?cards? of (your|that player's|target opponent's|each player's|each opponent's|their) library(?: face down)?`,
    ),
    (m) => {
      const q = nv(m[1] || 'a');
      return {
        k: 'impulse',
        q: q.n ?? 1,
        ...(q.w ? { mul: { a2: q.w } } : {}),
        ...(/^(your|their)$/.test(m[2])
          ? {}
          : /target/.test(m[2])
            ? { pl: 1, opp: 1, of: 'tg' }
            : /each opp/.test(m[2])
              ? { of: 'opp' }
              : /each/.test(m[2])
                ? { of: 'all' }
                : { of: 'on' }),
      };
    },
  ],
  [
    RX('exile cards from the top of your library until you exile (?:an? )?(.*?) ?card'),
    (m) => (okF(m[1] || 'card') ? { k: 'until', f: m[1] || 'card' } : null),
  ],
  [
    RX(
      'put (?:them|the rest|those cards|the rest of those(?: exiled)? cards|that card|it|the other cards) into your (hand|graveyard)',
    ),
    (m) => ({ k: 'lastto', to: m[1] === 'hand' ? 'hand' : 'gy' }),
  ],
  [
    RX(
      "put (?:them|the rest|those cards|the other cards|the rest of those(?: exiled| revealed)? cards) on the bottom of (?:your|their|that player's) library(?: in (?:a random|any) order)?",
    ),
    () => ({ k: 'rbot' }),
  ],
  [
    RX(
      'put (?:it|that card|them|those cards|the exiled cards?) onto the battlefield( tapped)?(?: under your control)?( tapped)?',
    ),
    (m) => ({ k: 'lastto', to: 'bf', tap: m[1] || m[2] ? 1 : 0 }),
  ],
  [
    RX(
      "return (?:it|that card|them|those cards|the exiled cards?) to the battlefield(?: tapped)?(?: under (its owner's|their owners'|your) control)?( attached to .+)?(?: with (an?|two|three) ([+-]1/[+-]1|\\w+) counters? on (?:it|them))?",
    ),
    (m) =>
      m[2]
        ? null
        : {
            k: 'lastto',
            to: 'bf',
            own: /owner/.test(m[1] || '') ? 1 : 0,
            tap: / tapped/.test(m.input) ? 1 : 0,
            ...(m[3] ? { ctr: [m[4], nx(m[3])] } : {}),
          },
  ],
  [
    RX(
      "return ~ from your graveyard to (your hand|the battlefield)( tapped)?( and attacking)?(?: with (an?|two) (.+?) counters? on it)?|return (?:this card|it) from your graveyard to (your hand|the battlefield)( tapped)?( and attacking)?|return (?:~|this card) to the battlefield(?: tapped)?(?: under (?:your|its owner's) control)?|return (?:it|this card) to the battlefield( tapped and attacking)",
    ),
    (m) => ({
      k: 'srcto',
      to: /hand/.test(m[1] || m[6] || '') ? 'hand' : 'bf',
      tap: /tapped/.test(m[0]) ? 1 : 0,
      atk: /attacking/.test(m[0]) ? 1 : 0,
      ...(m[4] ? { ctr: [m[5], nx(m[4])] } : {}),
    }),
  ],
  [
    RX(
      "put a card exiled with ~ into (?:your|its owner's) (graveyard|hand)|return (an?|two|up to \\w+) (?:(\\w+) )?cards? exiled with ~ (?:at random )?to (?:the battlefield|its owner's hand|their owners' hands)(?: under (?:its owner's|their owners'|your) control)?",
    ),
    (m) => ({
      k: 'ask',
      src: 'exw',
      f: m[3] || 'card',
      n: nx((m[2] || 'a').replace('up to ', '')) || 1,
      min: 0,
      op: 'exw',
      a: { to: m[1] === 'graveyard' ? 'gy' : /hand/.test(m[0]) ? 'hand' : 'bf', own: /owner/.test(m[0]) ? 1 : 0 },
      t: 'Escolha entre as cartas exiladas.',
    }),
  ],
  [
    RX('(?:reveal|look at) the top (?:card|(\\w+) cards) of your library'),
    (m) => ({ k: 'peek', n: m[1] ? nx(m[1]) : 1, rv: /^reveal/i.test(m[0]) ? 1 : 0 }),
  ],
  [RX('look at the top X cards of your library, then put them back in any order'), () => ({ k: 'look', w: 'scry', n: 2 })],
  [
    RX('look at the top (\\w+) cards of your library, then put them back in any order'),
    (m) => ({ k: 'look', w: 'scry', n: nx(m[1]) }),
  ],
  [RX('shuffle(?: your library)?'), () => ({ k: 'shuf' })],
  [RX('draw cards equal to (.+)'), (m) => (amtOk(m[1]) ? { k: 'draw', n: 1, mul: { a2: m[1] } } : null)],
  [RX('(gain|lose) life equal to (.+)'), (m) => (amtOk(m[2]) ? { k: m[1].toLowerCase(), n: 1, mul: { a2: m[2] } } : null)],
  [RX('mill cards equal to (.+)'), (m) => (amtOk(m[1]) ? { k: 'mill', n: 1, mul: { a2: m[1] } } : null)],
  [RX('(pay|lose) that much life'), () => ({ k: 'lose', n: 1, mul: { a2: 'that much' } })],
  [
    RX(
      `create (a|an|one|two|three|four|five|six|seven|eight|nine|ten|X|that many|\\d+|a number of) (tapped |tapped and attacking )?(Treasure|Clue|Food|Blood|Map|Powerstone|Junk|Gold|Lander|Mutagen|Vibranium) tokens?( equal to (.+))?`,
    ),
    (m) => {
      const q = /number/.test(m[1]) ? { w: m[5] } : nv(m[1]);
      if (q.w && !amtOk(q.w)) return null;
      return { k: 'tok', q: q.n ?? 1, n: m[3], tap: !!m[2], ...(q.w ? { mul: { a2: q.w } } : {}) };
    },
  ],
  [
    RX(
      `create (a|an|one|two|three|four|five|six|seven|eight|nine|ten|X|that many|\\d+|a number of) (tapped |tapped and attacking )?(?:(legendary) )?(X|\\d+)/(X|\\d+) ([\\w ,-]+?) (?:creature )?tokens?(?: named ([\\w' ]+?))?(?:,? (?:with|that has|and has|and) ([\\w ,]+?(?: \\{\\d+\\})?))?(?:,? (?:with|and|that has) "(.+?)"(?: and "(.+?)")?)?( that(?:'s| are|'re) (?:tapped and )?attacking(?: that player| that opponent| defending player)?| tapped and attacking)?( equal to (.+?))?`,
    ),
    (m) => {
      const q = /number/.test(m[1]) ? { w: m[12] } : nv(m[1]);
      if (q.w && !amtOk(q.w)) return null;
      if (m[11] && !/number/.test(m[1])) return null;
      if (/\b(that|for|where|Aura)\b/.test(m[6])) return null;
      const kw = m[8] ? KWL(m[8].replace(/ that's$/, '')) : [];
      if (!kw && !/^(decayed|changeling|.+ walk)$/.test(m[8])) return null;
      const X = m[4] === 'X';
      return {
        k: 'tok',
        q: q.n ?? 1,
        tap: !!m[2] || /tapped/.test(m[10] || ''),
        atk: /attacking/.test((m[2] || '') + (m[10] || '')) ? 1 : 0,
        p: (X ? 1 : m[4]) + '/' + (m[5] === 'X' ? 1 : m[5]),
        n:
          m[7] ||
          m[6]
            .split(' ')
            .filter((x) => /^[A-Z]/.test(x))
            .join(' ') ||
          'Ficha',
        kw: kw || (m[8] === 'decayed' ? ['Decayed', 'NoBlock'] : []),
        art: /artifact/.test(m[6]),
        ench: /enchantment/.test(m[6]),
        ...(X ? { px: 'X' } : {}),
        ...(m[9]
          ? {
              tx: [m[9], m[10] && !/attacking/.test(m[10]) ? m[10] : '']
                .filter(Boolean)
                .map((z) => z.replace(/~/g, 'This creature').replace(/\.?$/, '.'))
                .join('\n'),
            }
          : {}),
        ...(q.w ? { mul: { a2: q.w } } : {}),
      };
    },
  ],
  [RX('incubate (\\d+|X)'), (m) => ({ k: 'tok', q: 1, n: 'Incubator', p: '0/0', art: true, kw: [], ctr: m[1] })],
  [
    RX(
      "copy (?:it|that spell|that ability|that spell or ability|~|target (?:instant or sorcery|triggered|activated|instant|sorcery|activated or triggered) (?:spell|ability)(?: you control| an opponent controls)?)( twice)?(?: for each time you've cast your commander from the command zone this game)?",
    ),
    (m) => ({
      k: 'cps2',
      q: m[1] ? 2 : 1,
      tgs: /target/.test(m[0]) ? 1 : 0,
      ...(/for each/.test(m[0]) ? { w: "times you've cast your commander from the command zone this game" } : {}),
    }),
  ],
  [
    RX('(?:that player|target opponent) becomes the monarch|you become the monarch'),
    (m) => (/^you/i.test(m[0]) ? { k: 'mon' } : /target/.test(m[0]) ? { k: 'monp', pl: 1, opp: 1 } : { k: 'monp' }),
  ],
  [RX('become the monarch'), () => ({ k: 'mon' })],
  [RX('flip a coin'), () => ({ k: 'coin' })],
  [RX('roll a d(\\d+)'), (m) => ({ k: 'roll', n: +m[1] })],
  [RX('choose (?:a|an) (creature type|color)'), (m) => ({ k: 'cho2', w: m[1] })],
  [RX('choose odd or even'), () => ({ k: 'oddev' })],
  [
    RX(
      "(?:until end of turn, )?creatures (?:your opponents control|you don't control) (?:attack|must attack) each combat if able",
    ),
    () => ({ k: 'goadall' }),
  ],
  [
    RX(
      'add (one|two|three|four|five|six|X|that much|an amount of|\\d+) mana (?:in any combination of colors|of any one color|of any color|of any type|of that color|in any combination of .+)(?: equal to (.+))?',
    ),
    (m) => {
      const w = m[2] || (/^(X|that much)$/.test(m[1]) ? m[1] : null);
      return w && !amtOk(w)
        ? null
        : { k: 'mana2', n: w ? 1 : num(m[1]), ...(w ? { w } : {}), mix: /combination/.test(m[0]) ? 1 : 0 };
    },
  ],
  [RX('add an additional one mana of any color'), () => ({ k: 'mana2', n: 1 })],
  [
    RX(
      'add ((?:\\{[WUBRGC]\\})+)(?:,? or ((?:\\{[WUBRGC]\\})+))?|add ((?:\\{[WUBRGC]\\})+), ((?:\\{[WUBRGC]\\})+), or ((?:\\{[WUBRGC]\\})+)',
    ),
    (m) => ({ k: 'mana3', o: (m[3] ? [m[3], m[4], m[5]] : [m[1], m[2]]).filter(Boolean) }),
  ],
  [
    RX('add (one|two|three|four|five|six|seven|eight) ((?:\\{[WUBRGC]\\}))'),
    (m) => ({ k: 'add', c: Array(num(m[1])).fill(m[2][1]) }),
  ],
  [RX('put your commander into your hand from the command zone'), () => ({ k: 'cmdh' })],
  [
    RX(
      "after (?:this|the second main) (?:main |combat )?phase(?: this turn)?, there(?: i|')s an additional combat phase(?: followed by an additional main phase)?|there is an additional combat phase after this phase",
    ),
    () => ({ k: 'xc' }),
  ],
  [RX('time travel'), () => ({ k: 'ttr' })],
  [
    RX('get (an?|one|two|three|four|five|six|X|\\d+) (rad|poison|energy|experience) counters?|get ((?:\\{E\\})+)'),
    (m) => ({ k: 'pct', w: m[3] ? 'energy' : m[2], n: m[3] ? m[3].length / 3 : nv(m[1]).n || 1 }),
  ],
  [
    RX('blight (\\d)'),
    (m) => ({ k: 'v2', v: 'ctr', ob: { h: 'pick', q: setP('creature you control'), n: 1, min: 1 }, a: { w: '-1/-1', n: +m[1] } }),
  ],
  [RX('monstrosity (\\d+)'), (m) => ({ k: 'mons', n: +m[1] })],
  [RX('discover X'), () => ({ k: 'disco', n: 1, w: 'X' })],
  [
    RX('learn'),
    () => ({
      k: 'ask',
      op: 'disc',
      src: 'hand',
      n: 1,
      min: 0,
      a: { draw: 1 },
      t: 'Aprender: descarte uma carta para comprar outra.',
    }),
  ],
  [RX('(?:clash with .+|empower \\w+ \\d+)'), () => null],
  [
    RX(
      'search your library (?:and\\/or graveyard )?for (?:(up to )?(an?|one|two|three|four|X) )?(.*?) ?(?:cards?)?( with mana value .+?)?( that share a land type)?,? (?:and )?(?:reveal (?:it|them|that card|those cards),? (?:and )?)?put (?:it|them|that card|those cards) (into your hand|onto the battlefield|into your graveyard|on top of your library)( tapped)?(?:,? then shuffle)?(?: and put that card on top)?',
    ),
    (m) => {
      const q = m[4] && m[4].match(/(?:less than or equal to) (.+)$/);
      if (q && !amtOk(q[1])) return null;
      const nm = m[3].match(/^card named (.+)$/),
        f = nm
          ? 'card'
          : (m[3] || 'card')
              .replace(/ and an? /, ' or ')
              .replace(/ card or (?:an? )?/g, ' or ')
              .replace(/^basic ([A-Z]\w+), ([A-Z]\w+),? or ([A-Z]\w+)$/, 'basic $1 or basic $2 or basic $3') +
            (m[4] && !q ? m[4] : '');
      return okF(f)
        ? {
            k: 'ask',
            src: 'lib',
            f,
            nm: nm?.[1],
            mv: q?.[1],
            n: / and an? /.test(m[3]) ? 2 : nx(m[2] || 'a') || 1,
            min: 0,
            op: 'srch',
            a: {
              to: /hand/.test(m[6]) ? 'hand' : /grave/.test(m[6]) ? 'gy' : /top/.test(m[6]) ? 'lib' : 'bf',
              tap: m[7] ? 1 : 0,
            },
            t: 'Procurar no grimório.',
          }
        : null;
    },
  ],
  [
    RX(
      'reveal cards from the top of (your|their) library until you reveal (an?|X|that many|\\w+) (.*?) ?cards?(?: of the chosen type)?(?:, where X is (.+?))?',
    ),
    (m) => {
      const q = nv(m[2]);
      if (m[4] && !amtOk(m[4])) return null;
      return okF(m[3] || 'card')
        ? {
            k: 'rvu',
            f: (m[3] || 'card') + (/chosen type/.test(m[0]) ? ' of the chosen type' : ''),
            n: q.n ?? 1,
            ...(q.w ? { w: m[4] || q.w } : {}),
          }
        : null;
    },
  ],
  [
    RX(
      'put (?:that card|those cards|all .+? cards revealed this way|those .+? cards) (onto the battlefield|into (?:your|their) hand)( tapped)?(?:,? and (?:put )?(?:the rest|all other cards revealed this way) (on the bottom of (?:your|their) library|into (?:your|their) graveyard)(?: in (?:a random|any) order)?|,? then shuffle(?: the rest.*)?)?',
    ),
    (m) => ({
      k: 'rvto',
      to: /hand/.test(m[1]) ? 'hand' : 'bf',
      tap: m[2] ? 1 : 0,
      rest: /grave/.test(m[3] || '') ? 'gy' : /bottom/.test(m[3] || '') ? 'lib' : 'shuf',
    }),
  ],
  [RX('you and target opponent each .+'), () => null],
  [
    RX("creatures (?:can't|your opponents control can't) (?:attack you|block)(?: until .+| this turn)?"),
    (m) =>
      /attack you/.test(m[0])
        ? null
        : {
            k: 'v2',
            v: 'pump',
            ob: { h: 'set', q: setP('creatures your opponents control') },
            a: { p: 0, t: 0, kw: ['NoBlock'] },
          },
  ],
  [RX('(?:regenerate|adapt) .+'), () => null],
  [RX('untap (?:all|up to \\w+) (.+)'), () => null],
  [RX('turn (?:it|~|that creature|target face-down creature) face up'), () => null],
  [RX('attach it to ~'), () => null],
  [
    RX("exile ~, then return it to the battlefield(?: under (?:its owner's|your) control)?( transformed)?"),
    () => ({ k: 'blself' }),
  ],
];
const FC = new Map();
function C2(t) {
  t = t.trim().replace(/\.$/, '');
  if (FC.has(t)) return FC.get(t);
  FC.set(t, null);
  let r = null;
  try {
    r = c2x(t);
  } catch (e) {
    console.error(t, e);
  }
  FC.set(t, r);
  return r;
}
const okS = (s) => (s && !(s.tg && !FN(s.tg.f)) ? s : null);
const YOU = (t) =>
  t
    .replace(/\btheir\b/g, 'your')
    .replace(/\bthey control\b/g, 'you control')
    .replace(/\bthemselves\b/g, 'yourself')
    .replace(/ of (?:their|your) choice\b/g, '')
    .replace(/\bthem\b(?= (?:gains?|draws?))/, 'you');
function c2x(t) {
  let m, q;
  const b = t.match(/^§(\w+) ?(.*)$/);
  if (b && b[1] === 'j') return JSON.parse(b[2]);
  t = t
    .replace(/^then /i, '')
    .replace(/ of (?:their|your) choice$/, '')
    .replace(/^(?:he|she) (?=gets|gains|deals|connives|fights)/i, 'it ')
    .replace(/ (?:on|to|of) (?:him|her)\b/g, (z) => z.replace(/him|her/, 'it'));
  const old = okS(clause(t));
  if (old) return old;
  for (const [re, f] of F2)
    if ((m = t.match(re))) {
      const r = f(m);
      if (r && (r.k !== 'v2' || r.ob)) return r;
    }
  if ((q = okS(V2P(t)))) return q;
  const u = t.replace(/^you (?=\w)/i, '');
  if (u !== t && (q = C2(u))) return q;
  if ((m = t.match(/^(.+), where X is (.+)$/)) && /\bX\b/.test(m[1]) && amtOk(m[2])) {
    const w = m[2];
    if ((q = C2(m[1]))) return withX(q, w);
  }
  if ((m = t.match(/^(.+?) for each (.+)$/)) || ((m = t.match(/^for each ([^,]+), (.+)$/i)) && (m = [0, m[2], m[1]]))) {
    let w = 'the number of ' + plu(m[2]);
    if (!amtOk(w) && amtOk(m[2])) w = m[2];
    if (!amtOk(w) && /^(?:of those |of them|creature destroyed|.+ this way$)/.test(m[2])) w = 'number of cards exiled this way';
    if (amtOk(w) && (q = C2(m[1])) && !q.mul && !q.amt && !q.tg)
      return q.k === 'v2' ? { ...q, amt: w, amx: 1 } : { ...q, mul: { a2: w } };
  }
  if ((m = t.match(/^for each (opponent|player|other player|other opponent), (.+)$/i))) {
    const w = /opponent/.test(m[1]) ? 'each opponent' : m[1] === 'player' ? 'each player' : 'each other player';
    if (/target/.test(m[2])) {
      q = C2(
        m[2]
          .replace(/(?:that|the) (?:player|opponent) controls/g, /opp/.test(m[1]) ? 'an opponent controls' : '§')
          .replace(/ §/, ''),
      );
      if (q?.tg) return { ...q, tg: { ...q.tg, o: true }, fe: 1, ...(/opp/.test(m[1]) ? {} : { fa: 1 }) };
    } else {
      q = plan2L(m[2].replace(/^you /, ''));
      if (q && !q.some(needs)) return { k: 'pl', w, L: q, me: 1 };
    }
  }
  if ((m = t.match(PR))) {
    const w = m[1].toLowerCase(),
      v = DC[m[3].toLowerCase()] || m[3],
      x = v + ' ' + YOU(m[4]);
    if (
      w !== 'you' &&
      !/(?:,| and| then) (?:then )?(?:you|~|that player|each) /.test(m[4]) &&
      (q = plan2L(x)) &&
      !q.some(needs)
    ) {
      if (/any number of target/.test(w)) return { k: 'plp', L: q };
      const tg = /target|^an opponent$|of your choice/.test(w);
      return { k: 'pl', w, L: m[2] ? [{ k: 'may', t: x, L: q }] : q, ...(tg ? { pl: 1, opp: /opponent/.test(w) ? 1 : 0 } : {}) };
    }
  }
  if ((m = t.match(/^(that player|that opponent|target opponent|each opponent|each player) investigates$/i)))
    return { k: 'pl', w: m[1].toLowerCase(), L: [C2('create a Clue token')], ...(/target/.test(m[1]) ? { pl: 1, opp: 1 } : {}) };
  if (
    (m =
      t.match(/^at the beginning of (the|your) next (end step|upkeep|turn's upkeep), (.+)$/i) ||
      ((m = t.match(/^(.+) at the beginning of (the|your) next (end step|upkeep|turn's upkeep)$/i)) &&
        (m = [0, m[2], m[3], m[1]])))
  )
    return plan2L(m[3], 1)
      ? { k: 'dq', ev: /end/.test(m[2]) ? 'end' : 'upkeep', me: m[1] === 'your' ? 1 : 0, e: m[3].replace(/\.?$/, '.') }
      : null;
  if (
    (m = t.match(
      /^when (?:that creature|it|~|the chosen creature|that permanent) (dies|leaves the battlefield) this turn, (.+)$/i,
    )) &&
    plan2L(m[2], 1)
  )
    return { k: 'mark', c: '~ ' + m[1], e: m[2].replace(/\.?$/, '.'), u: 't', rf: 1 };
  if (
    (m =
      t.match(/^when you (?:next cast|cast your next) an? (.+?) spell this turn, (.+)$/i) ||
      (m = t.match(/^when you cast your next (.+?) spell this turn, (.+)$/i))) &&
    plan2L(m[2], 1) &&
    cond('you cast an ' + m[1] + ' spell')
  )
    return { k: 'pmark', c: 'you cast an ' + m[1] + ' spell', e: m[2].replace(/\.?$/, '.'), one: 1 };
  if ((m = t.match(/^until end of turn, (whenever .+?, .+)$/i)) && (q = clause(m[1] + ' '))) return q;
  if ((m = t.match(/^(?:until end of turn, )?(.+)$/i)) && m[1] !== t && (q = C2(m[1] + ' until end of turn'))) return q;
  return null;
}
const hasX = (q) =>
  q.k === 'multi' ? q.L.some(hasX) : q.px === 'X' || q.mul?.a2 === 'X' || q.amt === 'X' || q.w === 'X' || q.ctr === 'X';
const withX = (q, w) =>
  q.k === 'multi'
    ? { ...q, L: q.L.map((z) => withX(z, w)) }
    : q.k === 'pl'
      ? { ...q, xw: w }
      : q.ctr === 'X'
        ? { ...q, ctr: w }
        : q.px === 'X'
          ? { ...q, px: w }
          : q.mul?.a2 === 'X'
            ? { ...q, mul: { a2: w } }
            : q.amt === 'X'
              ? { ...q, amt: w }
              : q.w === 'X'
                ? { ...q, w }
                : { ...q, xw: w };
/* quebra uma frase em partes até todas serem entendidas */
const SUBJ =
  /^(each opponent|each player|each other player|that player|target player|target opponent|defending player|its controller|that (?:creature|permanent|spell)'s controller|~|it|he|she|that creature|those creatures|they|creatures you control|other creatures you control|target [\w ]+?(?: you control| an opponent controls)?|you) /i;
const CT = /(,? then |,? and then |,? and |, |; )/;
function C2L(z, d = 0) {
  z = z.trim().replace(/^(?:and |then |, )+/i, '');
  const w = C2(z);
  if (w) return [w];
  if (d > 5) return null;
  const sb = z.match(SUBJ)?.[1],
    p = z.split(/(, then |,? and then | then |, and |, | and )/);
  for (let k = p.length - 2; k > 0; k -= 2) {
    const a = p.slice(0, k).join(''),
      b = p.slice(k + 1).join('');
    const L = C2(a);
    if (!L) continue;
    const b2 = conv(b, [L]);
    let R = C2L(b2, d + 1);
    if (!R && sb && !/^you$/i.test(sb)) {
      const s2 = /^target|^each|^creatures|^other/i.test(sb) ? sb : sb;
      R = /^target (player|opp)/i.test(sb)
        ? C2L('that player ' + b, d + 1)
        : /^target/i.test(sb)
          ? C2L('that creature ' + b, d + 1)
          : C2L(s2 + ' ' + b, d + 1);
    }
    if (!R && / until end of turn$/.test(b) && 0) R = null;
    if (R) {
      const wx = z.match(/, where X is (.+)$/);
      return [wx && amtOk(wx[1]) && hasX(L) ? withX(L, wx[1]) : L, ...R];
    }
  }
  return null;
}
const n2t = (t) => t.replace(/’/g, "'").replace(/\bher name is ~ and she has this ability\b/, 'it has this ability');
/* arruma o texto antes de ler */
const RW = [
  [
    /^[Ff]or each (.+? you control(?: that entered this turn)?), create a( tapped and attacking)? token that's a copy of (?:that \w+|it)\b/,
    "create a$2 token that's a copy of each $1",
  ],
  [
    /\bcreate (a|X|\w+) (tokens?) ([^.]+)\. The tokens? enters? tapped and attacking\./gi,
    'create $1 tapped and attacking $2 $3.',
  ],
  [/\bif ~ has ([^,]+), return it to its owner's hand/, "if ~ has $1, return ~ to its owner's hand"],
  [
    /\b[Yy]ou draw X cards and you lose X life, where X is ([^.]+)\./g,
    'Draw X cards, where X is $1. Lose X life, where X is $1.',
  ],
  [
    /\b(?:[Yy]ou )?draw X cards and gain X life, where X is ([^.]+)\./gi,
    'Draw X cards, where X is $1. Gain X life, where X is $1.',
  ],
  [
    /\beach opponent loses X life and you gain X life, where X is ([^.]+)\./gi,
    'Each opponent loses X life, where X is $1. Gain X life, where X is $1.',
  ],
  [/ Spend this mana only [^.]+\./g, ''],
  [/ When you spend this mana [^.]+\./g, ''],
  [/ If (?:you spend this mana|any of that mana is spent) [^.]+\./g, ''],
  [/ This ability costs [^.]+\./g, ''],
  [/ (?:Until end of turn, )?[Yy]ou don't lose this mana as steps and phases end\./g, ''],
  [/,? where X is that (creature's|card's|spell's)/g, ', where X is the $1'],
  [/\bExile ~\.$/, 'Exile ~.'],
  [/ It's still a land\./g, ''],
  [/ They can't be regenerated\./g, ''],
  [/ You may choose (?:a )?new targets? for (?:the|that) cop(?:y|ies)\./g, ''],
  [/\bMetalcraft — If/g, 'If'],
  [
    /\b(?:Vivid|Spell mastery|Delirium|Ferocious|Coven|Formidable|Council's dilemma|Will of the council|Metalcraft|Raid|Revolt|Hellbent|Threshold|Strive|Parley|Tempting offer|Join forces|Corrupted|Celebration|Fathomless descent|Descend \d) — /g,
    '',
  ],
  [
    /^(?:Demonstrate|Escalate(?:—| )[^•.]*?|Gift an? [\w ]+?|Buyback \{[^}]+\}|Replicate (?:\{[^}]+\})+|Multikicker (?:\{[^}]+\})+) (?=[A-Z~])/,
    '',
  ],
  [/\bcreate a (\d+\/\d+) ([^.]+?) creature token with "(.+?)\."/g, 'create a $1 $2 creature token with "$3"'],
  [/, rounded (up|down)\b/g, ', rounded $1'],
  [/ Round (up|down) each time\./g, ''],
  [/\bit deals damage to ([^.]+?) equal to /gi, '~ deals damage to $1 equal to '],
  [/\bthe exiled card's owner\b/g, "that card's owner"],
  [/\bthat attacking player\b/g, 'that player'],
  [
    /\b(Create|create) (a|two|three|an) (.+? tokens?)(, where X is [^.]+?|) and (a|an|two|three|one) ([^.]+? tokens?\b[^.]*)\./g,
    '$1 $2 $3$4. Create $5 $6.',
  ],
  [/\bcreate X tapped and attacking tokens that are copies of/gi, 'create X tapped and attacking tokens that are copies of'],
  [/\bcreate (a|two|X) tokens? that(?:'s| are) (?:a )?(tapped and attacking )?/gi, (z) => z],
  [/\b(?:(?:That|The) token|Those tokens|The tokens|They) gains? haste\b/g, (z) => z.replace(/^.*gain(s?)/, 'it gain$1')],
  [/ The tokens? enters? tapped and attacking\./g, ''],
  [
    /\bcreate an? (\d+\/\d+|0\/0) ([^.]+? creature token)\. Put (a number of|X|\w+) (\+1\/\+1) counters? on (?:it|that creature|that token)\b/gi,
    'create a $1 $2. Put $3 $4 counters on that token',
  ],
  [/\bput that many \+1\/\+1 counters on it/g, 'put that many +1/+1 counters on that token'],
  [/\bexcess damage dealt [\w ]+ this way/g, 'excess damage dealt this way'],
  [/\bequal to the amount of damage dealt\b/g, 'equal to that much'],
  [/\bequal to the damage dealt\b/g, 'equal to that much'],
  [/^(.+?) faces a villainous choice — (.+?), or (they .+?|.+?)\.$/, '§vil $1 | $2 § $3.'],
  [
    /^(.*?)[Ll]ook at the top (\w+) cards of your library\. (?:You may )?(?:reveal|put) (an?|up to \w+|any number of) (.+?) cards?( with (?:total )?mana value .+?)? from among them (?:and put (?:it|them) )?(onto the battlefield|into your hand)( tapped| with an? \w+ counter on it)?(?:\.| and) (?:Put )?the rest(?: of those cards)? (on the bottom of your library|into your graveyard|into your hand|on the bottom)(?: of your library)?(?: in (?:a random|any) order)?\.?/,
    (z, a, n, q, f, mv, to, tp, re) =>
      `${a}§dig ${JSON.stringify({ n: /^\d|^\w+$/.test(n) ? num(n) : 0, q, f, mv, to, tp, re })}.`,
  ],
  [
    /\bIf you don't (?:cast it|put (?:it|the card|that card) onto the battlefield|cast that card), put (?:it|that card) into your hand\./g,
    '§lh.',
  ],
  [/\bIf you don't cast it, draw a card\./g, "If you don't, draw a card."],
  [/\bIf you search your library this way, shuffle\./g, ''],
  [/\bthen shuffle and (?=you gain)/g, 'then shuffle. '],
  [/(, where X is [^.]+?) and (gains?|gets?) /g, '$1. It $2 '],
  [/\bThey each gain\b/g, 'those creatures gain'],
  [
    /\bUntil end of turn, (creatures you control|target creature|~|other creatures you control|[\w ]+ you control) (gains?|get|have) ([^."]+)\./g,
    '$1 $2 $3 until end of turn.',
  ],
  [
    /\bgains? ([\w ,]+?) and gets? (\+[\dX]+\/\+[\dX]+)( until end of turn)?(, where X is [^.]+)?\./g,
    'gets $2 until end of turn$4. It gains $1 until end of turn.',
  ],
  [/\bgets? (\+X\/\+[X0]) until end of turn(, where X is [^.]+)\./g, 'gets $1 until end of turn$2.'],
  [/\bIf (.+?), instead (.+?)\./g, 'If $1, $2 instead.'],
  [
    /\b(?:Choose|choose) (target [^.]+?|up to one target [^.]+?)\. /g,
    (z, a) => (/opponent|player/.test(a) && !/control/.test(a) ? `§tp ${a}. ` : `§tg ${a}. `),
  ],
  [/\bthe chosen (creature|permanent|card|opponent|player)\b/g, 'that $1'],
  [/\bthat opponent controls\b/g, 'that player controls'],
  [/\bDraw a card if ([^.]+)\./g, 'If $1, draw a card.'],
  [/\b(draw two cards|draw a card) if (you [^.]+)\./g, 'if $2, $1.'],
  [/\bsacrifice it\. When you do, /g, 'sacrifice it. '],
  [/\bthose creature cards\b/g, 'those cards'],
  [/\btheir owners' control\b/g, "its owner's control"],
  [/ \{[^}]+\}\{[^}]+\}, Discard ~: .+$/, ''],
];
function sents2(t) {
  const o = [];
  let b = '',
    q = 0;
  for (const x of t.split(/(?<=[.”"]) (?=[A-Z§~•])/)) {
    b += (b ? ' ' : '') + x;
    q = (b.match(/"/g) || []).length;
    if (q % 2) continue;
    o.push(b.replace(/\.$/, ''));
    b = '';
  }
  if (b) o.push(b.replace(/\.$/, ''));
  return o;
}
/* uma frase: devolve passos ou nulo */
function sent(z, first, hasPrev) {
  let cd = null,
    m;
  z = z.trim();
  if (!z) return [];
  z = z.replace(/^Then /, '');
  if ((m = z.match(/^§vil (.+?) \| (.+) § (.+)$/))) {
    const me = (x) => {
        if (/^(you|each of your opp)/i.test(x)) return { L: plan2L(x), me: 1 };
        const k = x.match(/^(.+?),? and you (.+)$/i);
        if (k) {
          const L1 = plan2L(YOU(deC(k[1]))),
            L2 = plan2L('you ' + k[2]);
          return { L: L1 && L2 ? L1 : null, L2 };
        }
        return { L: plan2L(YOU(deC(x))) };
      },
      a = me(m[2]),
      b = me(m[3]),
      w = m[1].toLowerCase();
    return a.L && b.L
      ? [
          {
            k: 'vil',
            w,
            o: [
              { l: m[2], ...a },
              { l: m[3], ...b },
            ],
            ...(/target/.test(w) ? { pl: 1, opp: /opp/.test(w) ? 1 : 0 } : {}),
          },
        ]
      : null;
  }
  if ((m = z.match(/^§(tp|tg) (.+)$/))) {
    if (m[1] === 'tp') return [{ k: 'setp', pl: 1, opp: /opponent/.test(m[2]) ? 1 : 0 }];
    const o = OB(m[2]);
    return o?.h === 'tg' ? [vb('reveal', o)] : null;
  }
  if ((m = z.match(/^§dig (.+)$/))) {
    const j = JSON.parse(m[1].replace(/\.$/, '')),
      q = j.mv && j.mv.match(/(?:less than or equal to|equal to or less than) (.+)$/);
    const f = j.f.replace(/^(?:a|an) /, '') + (j.mv && !q && !/total/.test(j.mv) ? j.mv : '');
    if (!okF(f) || (q && !amtOk(q[1])) || !(j.n > 0)) return null;
    return [
      {
        k: 'ask',
        src: 'top',
        tn: j.n,
        f,
        mv: q?.[1],
        n: /any/.test(j.q) ? 99 : nx(j.q.replace('up to ', '')) || 1,
        min: 0,
        op: 'dig',
        a: {
          to: /hand/.test(j.to) ? 'hand' : 'bf',
          tap: /tapped/.test(j.tp || '') ? 1 : 0,
          rest: /hand/.test(j.re) ? 'hand' : /grave/.test(j.re) ? 'gy' : 'lib',
          ...(/counter/.test(j.tp || '') ? { ctr: [[j.tp.match(/(\w+) counter/)[1], 1]] } : {}),
        },
        t: 'Escolha entre as cartas do topo.',
      },
    ];
  }
  if (z === '§lh') return [{ k: 'lh' }];
  if (/^if you do, |^when you do, /i.test(z)) {
    cd = '§did';
    z = z.replace(/^(?:if|when) you do, /i, '');
  } else if (/^otherwise, /i.test(z)) {
    cd = '§else';
    z = z.replace(/^otherwise, /i, '');
  } else if ((m = z.match(/^if (?:you|they|that player) (?:do not|don't), (.+)$/i))) {
    cd = '§nd';
    z = m[1];
  } else if ((m = z.match(/^if (?:they|that player|the player) (?:do|does), (.+)$/i))) {
    cd = '§did';
    z = m[1];
  } else {
    const q = z.match(/^(?:then )?if (.+?), (.+)$/i);
    if (q && QST.test(q[1])) {
      const L = sent(q[2], first, hasPrev);
      return L && [{ k: 'qst', t: q[1] }, ...L.map((s) => ({ ...s, if: '§did' }))];
    }
    const c = cutIf(z);
    if (c) {
      cd = c[0];
      z = c[1];
    } else if ((m = z.match(/^(.+?) if (.+)$/)) && cOk(m[2]) && !/^(?:if|whenever|when)/i.test(z)) {
      cd = m[2];
      z = m[1];
    }
  }
  z = z.replace(/ instead$/, '');
  const wrap = (L) => L && (cd ? L.map((s) => (s.if ? { k: 'sub', L: [s], if: cd } : { ...s, if: cd })) : L);
  if ((m = z.match(/^(?:you|they|that player) may pay ((?:\{[^}]+\})+|\d+ life|that much life)$/i)))
    return wrap([
      /life/.test(m[1])
        ? { k: 'payl', n: m[1].startsWith('that') ? 'that much' : m[1].split(' ')[0] }
        : { k: 'pay', m: m[1], ...(/^(they|that)/i.test(z) ? { on: 1 } : {}) },
    ]);
  if ((m = z.match(/^you may pay ((?:\{[^}]+\})+) and (.+)$/i))) {
    const L = plan2L(m[2]);
    return L && wrap([{ k: 'pay', m: m[1] }, ...L.map((s) => ({ ...s, if: '§did' }))]);
  }
  if ((m = z.match(/^you may (?:have )?(.+)$/i))) {
    let x = m[1].replace(
      /^(~|it|that player|that creature|target [\w ]+?) (deal|gain|become|lose|get|connive|draw|discard|copy)\b/i,
      (y, a, b) => a + ' ' + (b === 'copy' ? 'copies' : b + 's'),
    );
    const L = C2L(x) || C2L(m[1]);
    if (!L) return null;
    if (L.some(needs))
      return wrap(L.map((s) => (s.tg ? { ...s, tg: { ...s.tg, o: true } } : s.pl || s.k === 'dmg' ? { ...s, o: 1 } : s)));
    if (
      (L.length === 1 && /^(ask|pb2|nada|may)$/.test(L[0].k)) ||
      (L[0].k === 'v2' && L[0].ob.h === 'pick' && (L[0].ob = { ...L[0].ob, min: 0 }))
    )
      return wrap(L);
    return wrap([{ k: 'may', t: x, L }]);
  }
  const L = C2L(z);
  return wrap(L);
}
const deC = (t) =>
  t
    .replace(/^(?:they|that player) /i, '')
    .replace(/, and they | and they /g, ' and ')
    .replace(/^(\w+)\b/, (z, a) => DC[a] || a);
const P2 = new Map();
function plan2L(t, nd) {
  const r = plan2(t, false);
  return r && !r.miss ? [...r] : null;
}
const OBJ = (s) => s.tg || s.ob || /^(tok|copy|hland|raise|ask|steal|until|impulse|search|rvu|rvto|becp)$/.test(s.k),
  conv = (z, o) => {
    const l = o.filter(OBJ).at(-1);
    if (!l || l.ob?.h === 'self') return z;
    return z
      .replace(/\b([Uu]ntap|[Tt]ap|[Ss]acrifice|[Ee]xile|[Dd]estroy|[Gg]oad) it\b(?! and)/g, '$1 that permanent')
      .replace(/(counters? on) it\b/g, '$1 that creature')
      .replace(/^([Tt]hen )?[Ii]t (gains?|gets?|can't|fights|deals)\b/, '$1that creature $2');
  };
function plan2(tx, part) {
  const k = (part ? 1 : 0) + tx;
  if (P2.has(k)) return P2.get(k);
  P2.set(k, null);
  let t = n2t(tx.trim().replace(/\s+/g, ' '));
  t = t.replace(/([^."])$/, '$1.');
  if (/^choose (one|two|three|any number|up to one|up to two)\b.*[—•]/i.test(t)) return null;
  for (const [a, b] of RW) t = t.replace(a, b);
  let o = [],
    ms = [];
  for (const z of sents2(t)) {
    const m =
      ms.length &&
      /^(?:if (?:you|they) do|when you do|otherwise|if you don't|that |those |it |they |then |for each .* this way)/i.test(z);
    let L = m ? null : sent(conv(z, o), !o.length, o.length > 0);
    if (
      L &&
      ms.length &&
      L.some((s) => /ref|it/.test(s.ob?.h || '') || s.k === 'pb2' || s.k === 'lastto' || /^§/.test(s.if || ''))
    )
      L = null;
    if (L) o.push(...L);
    else ms.push(z);
  }
  {
    const w = t.match(/where X is ([^.]+)\./);
    if (w && amtOk(w[1])) o = o.map((s) => (hasX(s) ? withX(s, w[1]) : s));
  }
  for (let k = 0; k < o.length; k++)
    if (o[k].k === 'pb2' && o.slice(k + 1).some((s) => s.if === '§nd')) o[k] = { ...o[k], now: 1 };
  o = o
    .flatMap((s) => (s.k === 'multi' ? s.L.map((z) => (s.if ? { ...z, if: s.if } : z)) : [s]))
    .flatMap((s) =>
      s.fe
        ? (s.fa ? [-1, 0, 1, 2] : [0, 1, 2]).map((k) => ({ ...s, fk: k }))
        : s.k === 'dmg' && s.q > 1
          ? Array(s.q).fill({ ...s, q: 0 })
          : s.tg?.q > 1
            ? Array(s.tg.q).fill({ ...s, tg: { ...s.tg, q: 1 } })
            : [s],
    );
  let r = o;
  if ((!o.filter((s) => s.k !== 'nada').length && ms.length) || (ms.length && !part)) r = null;
  else {
    r.miss = ms.length > 0;
    if (ms.length) r.ms = ms.map((x) => x.replace(/§\w+ ?/g, ''));
    r.v2 = 1;
  }
  P2.set(k, r);
  return r;
}
/* ---------- execução ---------- */
const askL = (i, c, s) => {
  const n2 = s.mv ? amt(i, c, s.mv) : null,
    fl = (x) =>
      filt(s.f || 'card', C(x)) &&
      (n2 == null || D(C(x)).v <= n2) &&
      !(s.nl && is(C(x), 'Land')) &&
      (!s.nm || D(C(x)).n === s.nm);
  if (s.src === 'hand') return P(i).hand.filter(fl);
  if (s.src === 'hg') return [...P(i).hand, ...P(i).gy].filter(fl);
  if (s.src === 'lib') {
    const u = new Set();
    return P(i)
      .lib.filter((x) => fl(x) && !u.has(D(C(x)).n) && u.add(D(C(x)).n))
      .sort((a, b) => D(C(a)).n.localeCompare(D(C(b)).n));
  }
  if (s.src === 'top') return P(i).lib.slice(-s.tn).reverse().filter(fl);
  if (s.src === 'exw') return (C(c.src)?.exw || []).filter((x) => C(x) && where(x)?.[1] === 'ex' && fl(x));
  if (s.src === 'gy')
    return S.pl
      .flatMap((p, j) =>
        (s.g === 'you' ? j === i : s.g === 'on' ? j === c.on : s.g === 'opp' ? p.team !== P(i).team : true) ? p.gy : [],
      )
      .filter(fl);
  return [];
};
OPS.srch = (i, c, l, a) => {
  for (const x of l) {
    say(`${P(i).name} buscou ${a.to === 'hand' || a.to === 'bf' || a.to === 'gy' ? D(C(x)).n : 'uma carta'}`);
    if (a.to !== 'lib') {
      move(x, i, a.to);
      if (a.to === 'bf' && C(x) && a.tap) C(x).tap = true;
    }
  }
  shuffle(P(i).lib);
  if (a.to === 'lib') for (const x of l) move(x, i, 'lib');
  c.it = c.last = l;
  c.did = l.length > 0;
};
OPS.pbx = (i, c, l, a) => {
  for (const x of l)
    C(x) &&
      (where(x)[1] === 'gy' && move(x, where(x)[0], 'ex'), (C(x).pb = { i, u: 't', t: S.turn, ...(a.free ? { free: 1 } : {}) }));
  c.did = l.length > 0;
  c.it = l;
  if (l.length && !P(i).bot) toast(`${D(C(l[0])).n} aparece ao lado da sua mão para você conjurar.`);
};
OPS.own = (i, c, l, a) => {};
const NEG = /^(destroy|exile|tap|goad|hand|top|bot|shuf|nth|dmg|itself|take|phase)$/;
const VT = {
  destroy: 'Destruir',
  exile: 'Exilar',
  sacrifice: 'Sacrificar',
  tap: 'Virar',
  untap: 'Desvirar',
  goad: 'Incitar',
  hand: 'Devolver para a mão',
  top: 'Pôr no topo do grimório',
  bot: 'Pôr no fundo do grimório',
  shuf: 'Embaralhar no grimório',
  ctr: 'Pôr marcadores em',
  rem: 'Tirar marcadores de',
  dbl: 'Dobrar os marcadores de',
  pump: 'Afetar até o fim do turno',
  phase: 'Sair de fase',
  take: 'Controlar',
  att: 'Anexar a',
  dmg: 'Causar dano a',
  copy: 'Copiar',
  base: 'Mudar poder e resistência de',
  be: 'Transformar',
  conn: 'Conivência',
  reveal: 'Escolher',
};
function step2(i, c, s, ch) {
  const kw = s.kw;
  let L;
  switch (s.k) {
    case '_L':
      runL(s.i ?? i, c, s.L);
      return 1;
    case 'sub':
      runL(
        i,
        c,
        s.L.map((z) => [z, ch]),
      );
      return 1;
    case 'pl': {
      const xv0 = c.xv;
      if (s.xw) c.xv = amt(i, c, s.xw);
      const js = pls(i, c, s.w, ch),
        l0 = S.pl.map((p) => p.life);
      for (const j of js) {
        const o0 = c.on,
          pj0 = c.pj;
        c.pj = j;
        if (!/^each/.test(s.w)) c.on = j;
        const c2 = c;
        runL(
          s.me ? i : j,
          c2,
          s.L.map((z) => [z, null]),
        );
        if (!/target|^that|^you and/.test(s.w)) c.on = o0;
        if (pj0 == null) delete c.pj;
        else c.pj = pj0;
      }
      {
        const d = S.pl.reduce((a, p, j) => a + Math.max(0, l0[j] - p.life), 0);
        if (d) {
          c.sum = d;
          delete c.cnt;
        }
      }
      if (s.xw) {
        if (xv0 == null) delete c.xv;
        else c.xv = xv0;
      }
      return 1;
    }
    case 'plp':
      pedeP(i, c, {
        l: S.pl
          .map((_, j) => j)
          .filter(alive)
          .map((j) => 'p' + j),
        n: 9,
        min: 0,
        t: 'Quais jogadores?',
        op: 'plr',
        a: { L: s.L },
        bp: 'foe',
      });
      return 1;
    case 'may':
      pedeO(
        i,
        c,
        s.t,
        [
          { l: 'Usar', go: 1, did: true, L: s.L },
          { l: 'Não usar', did: false },
        ],
        s.L.some((z) => /^(sacself|dhand)$/.test(z.k) || z.v === 'sacrifice' || z.k === 'payl') ? 1 : 0,
      );
      return 1;
    case 'pay': {
      const j = s.on && c.on != null ? c.on : i;
      if (!payM(j, costOf(s.m))) {
        c.did = false;
        if (!P(j).bot) toast(`Você não tem mana para pagar ${s.m}.`);
        return 1;
      }
      pedeO(
        j,
        c,
        `Pagar ${s.m}?`,
        [
          { l: 'Pagar ' + s.m, go: 1, did: true, pay: s.m },
          { l: 'Não pagar', did: false },
        ],
        payBot(j, i, c, s.m),
      );
      return 1;
    }
    case 'payl': {
      const n = amt(i, c, s.n);
      pedeO(
        i,
        c,
        `Pagar ${n} de vida?`,
        [
          { l: `Pagar ${n} de vida`, did: true, L: [{ k: 'lose', n }] },
          { l: 'Não pagar', did: false },
        ],
        P(i).life > n + 15 && n < 5 ? 0 : 1,
      );
      return 1;
    }
    case 'qst':
      pedeO(
        i,
        c,
        { kick: 'O custo de reforço (kicker) foi pago?', gift: 'O presente foi prometido?' }[
          /kick/.test(s.t) ? 'kick' : /gift/.test(s.t) ? 'gift' : ''
        ] || `Confirme: ${s.t.replace(/~/g, D(c).n)}?`,
        [
          { l: 'Sim', did: true },
          { l: 'Não', did: false, go: 1 },
        ],
        1,
      );
      return 1;
    case 'vil': {
      for (const j of pls(i, c, s.w, ch)) {
        pedeO(
          j,
          c,
          'Escolha difícil: qual acontece?',
          s.o.map((z) => ({ l: z.l, L: z.me ? [{ k: 'as', i, L: z.L }] : [...z.L, ...(z.L2 ? [{ k: 'as', i, L: z.L2 }] : [])] })),
          Math.random() < 0.5 ? 0 : 1,
        );
      }
      return 1;
    }
    case 'as':
      runL(
        s.i,
        c,
        s.L.map((z) => [z, null]),
      );
      return 1;
    case 'setp':
      if (ch) c.on = +ch[1];
      return 1;
    case 'man':
      if (P(i).bot) {
        say(`${D(c).n}: falta aplicar à mão: ${s.t.replace(/~/g, D(c).n)}`);
        return 1;
      }
      (S.todo ??= []).push({ p: i, k: 'man', t: s.t, then: [], c: { ...c } });
      return 1;
    case 'v2': {
      const a = { ...s.a };
      let n = s.amt ? amt(i, c, s.amt) : s.xw ? amt(i, c, s.xw) : null;
      if (s.amt || s.xw) {
        if (a.n != null) a.n = s.amx ? a.n * n : n;
      }
      if (s.amtp) {
        const z = amt(i, c, s.amtp);
        a.p = Math.sign(a.p || 0) * Math.abs(a.p) * z;
        a.t = a.t * z;
      } else if (s.amx && a.p != null) {
        a.p *= n;
        a.t *= n;
      }
      if (a.kw) a.kw = kwX(a.kw, c);
      if (a.n === 0 && /ctr|copy|dmg/.test(s.v)) {
        c.cnt = 0;
        return 1;
      }
      if (s.ob.h === 'pick') {
        const l = setL(i, c, { ...s.ob.q, who: s.ob.q.who === 'any' && s.v === 'sacrifice' ? 'you' : s.ob.q.who });
        pedeP(i, c, {
          l,
          n: s.ob.n,
          min: s.ob.min,
          t: `${VT[s.v] || 'Escolher'}: escolha ${s.ob.n > 1 ? (s.ob.n > 20 ? 'quantas quiser' : 'até ' + s.ob.n) : 'uma'}.`,
          op: 'vb',
          a: { v: s.v, a },
          bp:
            s.v === 'sacrifice' || (a.w === '-1/-1' && s.ob.q.who === 'you')
              ? 'low'
              : NEG.test(s.v) || a.w === '-1/-1' || a.p < 0
                ? 'foe'
                : 'own',
        });
        return 1;
      }
      if (s.ob.h === 'set' && /^that|^those/.test('')) return 1;
      L = obL(i, c, s.ob, ch).filter((x) => C(x));
      if (!L.length) {
        c.cnt = 0;
        if (/destroy|exile|sacrifice|copy/.test(s.v)) c.did = false;
        return 1;
      }
      if (s.ob.h === 'tg') c.ltid = L[0];
      if (s.ob.h === 'tg') {
        const b = C(L[0]),
          w = where(L[0]);
        if (w) c.lt = { p: Math.max(0, w[0]), w: pow(b), t: tou(b), id: L[0], v: D(b).v };
      }
      VB[s.v](i, c, L, a);
      if (s.ob.h === 'tg' || s.ob.h === 'pick') (c.all ??= []).push(...L);
      if (!/copy/.test(s.v) && s.ob.h !== 'self' && s.ob.h !== 'set') c.it = L.filter((x) => C(x));
      else if (s.ob.h === 'set' && !/copy/.test(s.v)) c.it = L.filter((x) => C(x));
      if (s.v !== 'sacrifice' && s.v !== 'rem') c.did = true;
      return 1;
    }
    case 'pdmg': {
      const n = s.amt ? amt(i, c, s.amt) : s.n;
      for (const j of pls(i, c, s.who)) {
        lossL(j, n);
      }
      say(`${D(c).n}: ${n} de dano`);
      return 1;
    }
    case 'bt2':
    case 'bta': {
      const l = obL(i, c, s.a, ch);
      const a = l[0] || (s.a.h === 'tg' ? null : itOf(c, i)[0]);
      if (!a || !C(a)) return 1;
      c.ltid = a;
      if (s.k === 'bta') {
        const p = pow(C(a));
        for (const q of s.q) {
          if (typeof q === 'string') foes(i).forEach((j) => lossL(j, p));
          else for (const x of setL(i, c, q)) if (x !== a) hurt(x, p, C(a));
        }
        return 1;
      }
      const o = S.pl.flatMap((p, j) =>
        p.out
          ? []
          : p.bf.filter(
              (x) => x !== a && is(C(x), 'Creature') && (!s.foe || p.team !== P(i).team) && !(j !== i && has(C(x), 'Hexproof')),
            ),
      );
      pedeP(i, c, {
        l: o,
        n: 1,
        min: s.o ? 0 : 1,
        ask: 1,
        t: s.f ? `${D(C(a)).n} luta com quem?` : `${D(C(a)).n} causa dano em quem?`,
        op: 'bite',
        a: { x: a, fight: s.f },
        bp: 'foe',
      });
      return 1;
    }
    case 'cpoth': {
      const b = C(c.ltid) || evS(c);
      if (!b) return 1;
      for (const j of S.pl.map((_, j) => j).filter((j) => alive(j) && j !== c.lt?.p)) tokenIn(j, { d: b.d || D(b), k: b.k });
      return 1;
    }
    case 'becp': {
      const a = obL(i, c, s.a)[0],
        b = s.ob.h === 'pick' ? setL(i, c, s.ob.q)[0] : obL(i, c, s.ob, ch)[0];
      if (a && b && a !== b) VB.be(i, c, [a], { cp: b, ...s.x, u: s.e ? 't' : 'x' });
      return 1;
    }
    case 'mvc': {
      const a = obL(i, c, s.a)[0],
        b = ch;
      if (!a || !b || a === b) return 1;
      const x = C(a),
        y = C(b);
      if (s.all) {
        y.pp = (y.pp || 0) + (x.pp || 0);
        y.ct = (y.ct || 0) + (x.ct || 0);
        x.pp = 0;
        x.ct = 0;
      } else if (x.pp > 0) {
        x.pp--;
        y.pp = (y.pp || 0) + 1;
      } else if (x.ct > 0) {
        x.ct--;
        y.ct = (y.ct || 0) + 1;
      }
      return 1;
    }
    case 'rmc':
      if (ch && S.att) {
        delete S.att[ch];
        C(ch).tap = false;
      }
      return 1;
    case 'storm': {
      const b = C(c.ev);
      if (!b || !S.stack.includes(c.ev)) return 1;
      const n = Math.min(20, S.pl.reduce((a, p) => a + (p.cl || []).length, 0) - 1),
        tx = fxText(b);
      for (let k = 0; k < n; k++) if (tx) pushT(b, i, tx, {}, 1);
      say(`Storm: ${n} cópia(s) de ${D(b).n}`);
      return 1;
    }
    case 'eot':
      S.stack
        .filter((x) => x !== c.id)
        .forEach((x) => {
          if (C(x).tr) {
            S.stack.splice(S.stack.indexOf(x), 1);
            delete S.cards[x];
          } else move(x, C(x).o, 'ex');
        });
      S.ph = 3;
      say('O turno terminou');
      S.eotx = 1;
      return 1;
    case 'ask': {
      let l = askL(i, c, s);
      if (s.rnd) l = shuffle([...l]).slice(0, 1);
      const a = { ...(s.a || {}) };
      if (s.src === 'top') a.top = P(i).lib.slice(-s.tn);
      if (s.src === 'lib' && P(i).bot && !l.length) {
        shuffle(P(i).lib);
        c.did = false;
        return 1;
      }
      if (!l.length && s.op !== 'dig' && s.op !== 'srch') {
        c.did = false;
        c.cnt = 0;
        c.it = [];
        return 1;
      }
      if (s.src === 'top' && !P(i).bot && !l.length) {
        toast('Nenhuma carta do topo serve.');
      }
      pedeP(i, c, {
        l,
        n: s.n,
        min: s.rnd ? 1 : s.min,
        t: (s.t || 'Escolha.') + (s.n > 1 && s.n < 50 ? ` Até ${s.n}.` : ''),
        op: s.op,
        a,
        bp: s.op === 'disc' ? 'low' : undefined,
      });
      return 1;
    }
    case 'gyall': {
      const l = S.pl.flatMap((p, j) => (s.all || j === i ? p.gy : [])).filter((x) => filt(s.f, C(x)));
      OPS.raise(i, c, l, { to: s.to, tap: s.tap });
      return 1;
    }
    case 'gyon':
      if (c.on != null) [...P(c.on).gy].forEach((x) => move(x, c.on, 'ex'));
      return 1;
    case 'pb2': {
      const l = (c.it?.length ? c.it : c.last || [c.ev]).filter((x) => C(x) && /^(ex|gy)$/.test(where(x)?.[1]));
      if (s.now && l.length) {
        const b = C(l[0]);
        pedeO(i, c, `${is(b, 'Land') ? 'Jogar' : 'Conjurar'} ${D(b).n}${s.free ? ' sem pagar' : ''}?`, [
          { l: 'Sim', go: 1, did: true, L: [{ k: 'cast1', x: l[0], free: s.free }] },
          { l: 'Não', did: false },
        ]);
        return 1;
      }
      for (const x of l) {
        if (where(x)[1] === 'gy') move(x, C(x).o, 'ex');
        if (C(x)) C(x).pb = { i, u: s.u, t: S.turn, ...(s.free ? { free: 1 } : {}) };
      }
      c.did = l.length > 0;
      if (l.length && !P(i).bot)
        toast(
          l.length > 1
            ? 'As cartas aparecem ao lado da sua mão para você jogar.'
            : `${D(C(l[0])).n} aparece ao lado da sua mão para você jogar.`,
        );
      if (!l.length) {
        const top = c.pk?.[0];
        if (top && where(top)?.[1] === 'lib') {
          const b = C(top);
          pedeO(i, c, `Conjurar ${D(b).n}${s.free ? ' sem pagar' : ''}?`, [
            { l: 'Sim', go: 1, did: true, L: [{ k: 'cast1', x: top, free: s.free }] },
            { l: 'Não', did: false },
          ]);
        } else c.did = false;
      }
      return 1;
    }
    case 'cast1':
      if (C(s.x) && where(s.x)) {
        if (is(C(s.x), 'Land')) move(s.x, i, 'bf');
        else cast(i, s.x, !!s.free || P(i).bot);
      }
      return 1;
    case 'pbg':
      return 1;
    case 'lastto': {
      const l = (c.it?.length ? c.it : c.last?.length ? c.last : c.pk || refs(c)).filter(
        (x) => C(x) && where(x)?.[1] !== 'bf' && !C(x).tr,
      );
      for (const x of l) {
        move(x, s.own || s.to === 'gy' ? C(x).o : i, s.to);
        if (s.to === 'bf' && C(x)) {
          if (s.tap) C(x).tap = true;
          if (s.ctr) ctrPut(C(x), s.ctr[0], s.ctr[1], i);
        }
      }
      c.it = c.last = l;
      c.did = l.length > 0;
      return 1;
    }
    case 'lh': {
      const l = (c.pk || c.it || c.last || []).filter((x) => C(x) && /^(lib|ex)$/.test(where(x)?.[1]));
      for (const x of l) move(x, C(x).o, 'hand');
      return 1;
    }
    case 'srcto': {
      const x = C(c.src) && where(c.src)?.[1] === 'gy' ? c.src : c.ev;
      if (!C(x) || where(x)?.[1] !== 'gy') {
        c.did = false;
        return 1;
      }
      move(x, C(x).o, s.to);
      if (s.to === 'bf' && C(x)) {
        if (s.tap) C(x).tap = true;
        if (s.ctr) ctrPut(C(x), s.ctr[0], s.ctr[1], i);
        if (s.atk) atkIn(i, c, x);
      }
      say(`${D(C(x) || c).n} voltou do cemitério`);
      c.it = [x];
      return 1;
    }
    case 'peek': {
      const l = P(i).lib.slice(-s.n).reverse();
      c.pk = l;
      c.it = l;
      if (s.rv) say(`${P(i).name} revelou ${l.map((x) => D(C(x)).n).join(', ')}`);
      else if (!P(i).bot && l.length && (!NET || i === S.view)) toast(`No topo: ${l.map((x) => D(C(x)).n).join(', ')}`);
      return 1;
    }
    case 'cps2': {
      const n = (s.w ? amt(i, c, s.w) : 1) * s.q;
      const t = s.tgs
        ? S.stack.filter((x) => x !== c.id && !(C(x).src === c.src && C(x).tr)).at(-1)
        : c.ev && S.stack.includes(c.ev)
          ? c.ev
          : S.stack.filter((x) => x !== c.id).at(-1);
      const b = C(t);
      if (!b) return 1;
      const tx = fxText(b);
      for (let k = 0; k < Math.min(n, 20); k++) {
        if (b.tr || tx) pushT(b.tr ? C(b.src) || b : b, i, tx, { t: b.on, n: b.amt }, 1);
        else tokenIn(i, { d: b.d, k: b.k });
      }
      say(`${P(i).name} copiou ${D(b).n}`);
      return 1;
    }
    case 'monp': {
      const j = ch ? +ch[1] : c.on;
      if (j != null) {
        S.mon = j;
        say(`${P(j).name} é o monarca`);
      }
      return 1;
    }
    case 'coin': {
      const r = Math.random() < 0.5;
      c.did = r;
      c.cf = r;
      say(`${P(i).name} jogou a moeda: ${r ? 'ganhou' : 'perdeu'}`);
      return 1;
    }
    case 'roll':
      c.sum = 1 + ((Math.random() * s.n) | 0);
      say(`${P(i).name} rolou ${c.sum} no d${s.n}`);
      return 1;
    case 'cho2':
      if (P(i).bot) {
        c.cho =
          s.w === 'color'
            ? [...cmdCols(i)].map((x) => Object.keys(CL).find((k) => CL[k] === x)).find(Boolean) || 'white'
            : topT(i)[0] || 'Human';
        return 1;
      }
      (S.todo ??= []).push({ p: i, k: 'cho', w: s.w, id: c.src || c.id, then: [], c: { ...c }, cs: 1 });
      return 1;
    case 'oddev':
      pedeO(i, c, 'Ímpar ou par?', [
        { l: 'Ímpar', did: true },
        { l: 'Par', did: false },
      ]);
      return 1;
    case 'mana2': {
      const n = Math.min(30, s.w ? amt(i, c, s.w) : s.n * (s.mul ? count(i, c, s.mul) : 1));
      if (n < 1) return 1;
      if (P(i).bot) {
        addMana(i, [...cmdCols(i)][0] || 'C', n);
        return 1;
      }
      pedeO(
        i,
        c,
        `Gerar ${n} mana de que cor?`,
        MC.slice(0, 5).map((x) => ({
          l: MN[x],
          mana: x,
          L: [{ k: 'mn', c: x, n: s.mix ? 1 : n }, ...(s.mix && n > 1 ? [{ k: 'mana2', n: n - 1, mix: 1 }] : [])],
        })),
      );
      return 1;
    }
    case 'mn': {
      const x = s.c;
      addMana(i, x, s.n);
      return 1;
    }
    case 'mana3': {
      const kk = s.mul ? count(i, c, s.mul) : 1;
      if (s.mul) {
        runL(
          i,
          c,
          Array.from({ length: Math.min(kk, 20) }, () => [{ k: 'mana3', o: s.o }, null]),
        );
        return 1;
      }
      if (P(i).bot || s.o.length === 1) {
        (s.o[0].match(/[WUBRGC]/g) || []).forEach((x) => addMana(i, x));
        return 1;
      }
      pedeO(
        i,
        c,
        'Qual mana gerar?',
        s.o.map((o) => ({ l: o.replace(/[{}]/g, ''), L: (o.match(/[WUBRGC]/g) || []).map((x) => ({ k: 'mn', c: x, n: 1 })) })),
      );
      return 1;
    }
    case 'cmdh':
      for (const x of [...P(i).cmd]) (pull(x), P(i).hand.push(x));
      return 1;
    case 'ttr':
      for (const x of P(i).bf) if (/time counter/.test(D(C(x)).x || '') && C(x).ct > 0) C(x).ct++;
      return 1;
    case 'pct': {
      const p = P(i),
        f = { energy: 'en', poison: 'poison', experience: 'xp', rad: 'rad' }[s.w];
      p[f] = (p[f] || 0) + s.n;
      return 1;
    }
    case 'mons': {
      const b = C(c.src);
      if (b && !b.mst) {
        b.mst = 1;
        b.pp = (b.pp || 0) + ctrN(i, s.n);
      }
      return 1;
    }
    case 'dq':
      (S.dq ??= []).push({
        ev: s.ev,
        me: s.me,
        i,
        e: s.e,
        src: c.src || c.id,
        k: c.k,
        t: S.turn,
        ph: S.ph,
        it: refs(c),
        lt: c.lt,
        ...(c.d ? { d: c.d } : {}),
      });
      return 1;
    case 'rvu': {
      const n = s.w ? amt(i, c, s.w) : s.n;
      CHO = c.cho || C(c.src)?.cho;
      const got = [],
        rest = [],
        L0 = P(i).lib;
      for (let k = L0.length - 1; k >= 0 && got.length < n; k--) {
        const x = L0[k];
        filt(s.f, C(x)) ? got.push(x) : rest.push(x);
      }
      c.it = c.last = got;
      c.rv = rest;
      c.did = got.length > 0;
      if (got.length) say(`${P(i).name} revelou até achar ${got.map((x) => D(C(x)).n).join(', ')}`);
      return 1;
    }
    case 'rvto': {
      const g = (c.it || []).filter((x) => C(x)),
        r = (c.rv || []).filter((x) => C(x) && where(x)?.[1] === 'lib');
      for (const x of g) {
        move(x, i, s.to);
        if (s.to === 'bf' && s.tap && C(x)) C(x).tap = true;
      }
      if (s.rest === 'shuf') shuffle(P(i).lib);
      else for (const x of shuffle(r)) move(x, C(x).o, s.rest, s.rest === 'lib');
      c.it = c.last = g;
      return 1;
    }
    case 'blself': {
      const x = c.src;
      if (C(x) && where(x)?.[1] === 'bf') {
        const o = C(x).o;
        move(x, o, 'ex');
        if (C(x)) move(x, o, 'bf');
      }
      return 1;
    }
  }
  return 0;
}
/* marcas de tempo: efeitos que voltam no próximo passo final ou manutenção */
function dqFire(ev, x) {
  if (!S.dq?.length || !/^(end|upkeep)$/.test(ev)) return;
  const l = S.dq.filter(
    (q) => q.ev === ev && (!q.me || q.i === x.p) && !(q.t === S.turn && q.ph === 3 && ev === 'end' && S.ph === 3 && q.seen),
  );
  if (!l.length) return;
  S.dq = S.dq.filter((q) => !l.includes(q));
  if (!S.dq.length) delete S.dq;
  for (const q of l)
    if (!P(q.i).out) {
      const id = pushT({ id: q.src, k: q.k, d: q.d }, q.i, q.e, {});
      const b = C(id);
      b.it = q.it;
      if (q.lt) b.lt = q.lt;
    }
}
/* passo completo: condição, camada nova, camada antiga e a memória de "isso" e "essas" */
function doStep(i, c, s, ch) {
  const src = c.tr ? C(c.src) : null;
  if (s.if) {
    const q = cRun(s.if, i, c, src || c);
    if (!/^§/.test(s.if)) c.cf = q;
    if (!q) {
      if (!/^§/.test(s.if)) c.did = false;
      return;
    }
  }
  if (s.k !== 'v2') CHO = src?.cho ?? c.cho;
  const opt = s.tg?.o || s.k === 'raise' || s.k === 'hland' || s.must,
    one = typeof ch === 'string' && C(ch) ? ch : null;
  if (s.pl && /^p\d$/.test(ch || '')) c.on = +ch[1];
  if (step2(i, c, s, ch)) return;
  const L0 = S.pl.map((p) => p.life),
    g0 =
      s.k === 'gyex' && ch
        ? P(+String(ch)[1])?.gy.slice()
        : s.k === 'gyexall'
          ? S.pl.flatMap((p, j) => (j === i && s.opp ? [] : p.gy))
          : null,
    h0 = /^(disc|dhand|ondisc|tdisc)$/.test(s.k) ? 1 : 0;
  const b0 = /edict|sacme|onsac/.test(s.k) ? S.pl.reduce((a, p) => a + p.bf.length, 0) : 0;
  doStep0(i, c, s.if ? { ...s, if: null } : s, ch);
  if (/^(destroy|exile|bounce|tap|untap|goad|totop|tobot|plus|pump|steal|blink|dmg|phase|assim)$/.test(s.k) && (s.tg || one)) {
    if (opt || s.tg) c.did = !!one || (s.k === 'dmg' && !!ch);
    if (one) {
      c.it = [one];
      if (/destroy|exile|bounce|tobot|totop/.test(s.k)) c.cnt = (c.cntk === s.k ? c.cnt || 0 : 0) + 1;
      c.cntk = s.k;
    }
  } else if (s.k === 'raise') {
    c.it = [...(ch || [])];
    c.nt = !c.it.length;
    c.cnt = c.it.length;
    c.did = c.cnt > 0;
  } else if (s.k === 'hland') {
    c.did = !!ch;
    c.it = ch ? [ch] : [];
  } else if (/^(impulse|until|copy|tok|exev|mani)$/.test(s.k)) c.it = c.last;
  else if (s.k === 'search') {
    c.it = [...(ch || [])];
    c.did = c.it.length > 0;
  } else if (g0) {
    c.it = g0.filter((x) => C(x));
    c.cnt = g0.filter((x) => !C(x) || is(C(x), 'Creature') || s.k !== 'gyex').length;
  } else if (b0) c.cnt = Math.max(0, b0 - S.pl.reduce((a, p) => a + p.bf.length, 0));
  else if (s.k === 'mass') c.did = c.cnt > 0;
  else if (s.k === 'sacself' || s.k === 'exself') c.did = true;
  if (/^(opp|onl|dmg|lose|closs)$/.test(s.k)) {
    const d = S.pl.reduce((a, p, j) => a + Math.max(0, L0[j] - p.life), 0);
    if (d) c.sum = d;
  }
}
OPS.plr = (i, c, l, a) => {
  for (const x of l) {
    c.on = +x[1];
    runL(
      +x[1],
      c,
      a.L.map((z) => [z, null]),
    );
  }
  c.did = l.length > 0;
};
