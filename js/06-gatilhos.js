const KW_ = /^(decayed|flying|haste|deathtouch|lifelink|trample|vigilance|menace|reach|first strike|double strike|defender|indestructible|hexproof|ward|undying|persist|flash|prowess)$/i;
/* ---------- gatilhos, prioridade, habilidades e efeitos ---------- */
const WN = {
    a: 1,
    an: 1,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    thirteen: 13,
  },
  num = (x) => WN[String(x).toLowerCase()] ?? (+x || 0);
const CLM = new WeakMap(),
  clean = (d) => {
    const k = d;
    if (CLM.has(k)) return CLM.get(k);
    const sh = d.n.split(/,| \/\/ /)[0];
    let x = (d.x || '').replace(/\s*\([^)]*\)/g, '');
    const ws = sh.split(' ');
    const L = /Legendary/.test(d.t);
    for (const n of [d.n, sh, ...(L && ws.length > 2 ? [ws[0] + ' ' + ws.at(-1)] : [])]) x = x.split(n).join('~');
    if (L && ws.length > 1 && ws[0].length > 3 && !/^(The|Captain|Doctor|Lord|King|Queen)$/.test(ws[0]))
      x = x.replace(new RegExp('\\b' + ws[0].replace(/[^\w]/g, '.') + "\\b(?!')", 'g'), '~');
    x = x.replace(
      /\bthis (creature|land|artifact|enchantment|permanent|Vehicle|Spacecraft|Saga|Aura|Equipment|token|planeswalker|Class|spell)\b/gi,
      '~',
    );
    CLM.set(k, x);
    return x;
  };
const TC = new WeakMap();
const KT = {
  prowess: [['you cast a noncreature spell', '~ gets +1/+1 until end of turn.']],
  exalted: [['a creature you control attacks alone', 'that creature gets +1/+1 until end of turn.']],
  evolve: [['another creature you control enters', 'if it has greater power than ~, put a +1/+1 counter on ~.']],
  undying: [
    [
      '~ dies',
      "if it had no +1/+1 counters on it, return ~ to the battlefield under its owner's control with a +1/+1 counter on it.",
    ],
  ],
  persist: [
    [
      '~ dies',
      "if it had no -1/-1 counters on it, return ~ to the battlefield under its owner's control with a -1/-1 counter on it.",
    ],
  ],
  cascade: [['you cast ~', 'cascade.']],
  extort: [['you cast a spell', 'you may pay {W/B}. If you do, each opponent loses 1 life and you gain 1 life.']],
  storm: [['you cast ~', 'storm.']],
  gravestorm: [['you cast ~', 'gravestorm.']],
  demonstrate: [['you cast ~', 'you may copy ~.']],
  'battle cry': [['~ attacks', 'other attacking creatures you control get +1/+0 until end of turn.']],
  melee: [['~ attacks', '~ gets +1/+1 until end of turn for each opponent you attacked this turn.']],
  'living weapon': [['~ enters', 'germ.']],
};
const kwT = (l) => {
  const k = l.toLowerCase().replace(/\.$/, '');
  if (KT[k]) return KT[k].map(([c, e]) => ({ c, e }));
  let m;
  if ((m = k.match(/^afterlife (\d)$/)))
    return [{ c: '~ dies', e: `create ${m[1]} 1/1 white and black Spirit creature tokens with flying.` }];
  if ((m = k.match(/^fabricate (\d)$/)))
    return [
      {
        c: '~ enters',
        e: `Choose one — • put ${m[1]} +1/+1 counters on ~. • create ${m[1]} 1/1 colorless Servo artifact creature tokens.`,
      },
    ];
  if ((m = k.match(/^annihilator (\d)$/))) return [{ c: '~ attacks', e: `defending player sacrifices ${m[1]} permanents.` }];
  if ((m = k.match(/^bushido (\d)$/)))
    return [{ c: '~ blocks or becomes blocked', e: `~ gets +${m[1]}/+${m[1]} until end of turn.` }];
  return null;
};
function trigs(d) {
  const k = d;
  if (TC.has(k)) return TC.get(k);
  const o = [],
    ls = clean(d)
      .split('\n')
      .map((x) => x.trim());
  for (const l of ls)
    if (!/[.:]/.test(l) || /^(Extort|Cascade|Prowess|Exalted|Storm|Gravestorm|Demonstrate)/.test(l))
      for (const y of l.split(/, /)) {
        const z = kwT(y.trim());
        if (z) z.forEach((q) => o.push(q));
      }
  ls.forEach((l, ix) => {
    const ch = l.match(/^((?:[IVX]+(?:, )?)+) — (.+)$/);
    if (ch && d.t.includes('Saga')) {
      for (const r of ch[1].split(', '))
        o.push({
          c: 'cap ' + ['', 'I', 'II', 'III', 'IV', 'V', 'VI'].indexOf(r),
          e: (/—$/.test(ch[2])
            ? ch[2] +
              ls
                .slice(ix + 1)
                .reduce((a, x) => (x.startsWith('•') && !a.f ? { ...a, t: a.t + ' ' + x } : { ...a, f: 1 }), { t: '' }).t
            : ch[2]
          ).replace(/^(?!Choose)[A-Z][\w' ]{2,24} — (?=[A-Z~])/, ''),
        });
      return;
    }
    const m = l.replace(/^[^—"|:{•]{1,40} — (?=When|At the)/, '').match(/^(When|Whenever|At) (.+?), (.+)$/);
    if (!m) return;
    let c = m[2],
      e = m[3],
      z;
    while ((z = e.match(/^((?:or|and|and\/or) [^,.]+), (.+)$/)) && !cond(c) && cond(c + ', ' + z[1])) {
      c += ', ' + z[1];
      e = z[2];
    }
    if (/—$/.test(e)) for (let j = ix + 1; ls[j]?.startsWith('•'); j++) e += ' ' + ls[j];
    let once = false;
    e = e.replace(/\s*(?:This ability triggers only (once|twice) each turn|Do this only once each turn)\./, () => {
      once = true;
      return '';
    });
    if (!/^~|^you\b|^the beginning|^(an opponent|a player)/.test(c))
      e = e
        .replace(/^(you may (?:have )?)?it (gets?|gains?)\b/, (z, a, b) => (a || '') + 'that creature ' + b)
        .replace(/(counters? on|^tap|^untap|^sacrifice|^exile|^destroy) it\b/, '$1 that creature');
    o.push({ c, e, once });
  });
  TC.set(k, o);
  return o;
}
const NOEV = /^(mana|targ)$/,
  unk = (d) => trigs(d).filter((t) => !t.c.startsWith('cap ') && (!cond(t.c) || cond(t.c).every((q) => NOEV.test(q.ev))));
/* ---------- leitor de condições de gatilho ---------- */
const KWS =
  'flying|first strike|double strike|deathtouch|haste|hexproof|indestructible|lifelink|menace|reach|trample|vigilance|defender|ward|prowess|infect|toxic|shroud|protection|flash|skulk|fear|intimidate|horsemanship|shadow'.split(
    '|',
  );
const LOW = new Set(
  'permanent card spell nontoken token historic legendary nonlegendary basic nonbasic creature artifact enchantment land planeswalker instant sorcery battle noncreature nonland nonartifact nonenchantment tapped untapped attacking blocking white blue black red green colorless multicolored commander vehicle snow other outlaw modified'.split(
    ' ',
  ),
);
const sing = (x) =>
  x
    .replace(/^(.*)ies$/, '$1y')
    .replace(/ves$/, 'f')
    .replace(/([^s])s$/, '$1');
const wordsF = (t) => t.replace(/, (?=non)/g, ' ').split(/, (?:and\/or |or |and )?| and\/or | or | and /);
let CHO = null;
const CHR = / of the chosen (type|color)$/;
function okF(t) {
  t = t.trim().replace(CHR, '');
  const w = t.match(/ with (.+)$/);
  if (w) {
    t = t.slice(0, w.index);
    if (
      !/^(mana value|power|toughness|base power) (\d+) or (greater|less)$/.test(w[1]) &&
      !KWS.includes(w[1]) &&
      !/^(a|one or more) \+1\/\+1 counters? on (it|them)$/.test(w[1]) &&
      w[1] !== 'a counter on it' &&
      w[1] !== 'counters on them' &&
      !/^-1\/-1 counters? on (it|them)$/.test(w[1])
    )
      return false;
  }
  return wordsF(t).every(
    (a) => a && a.split(' ').every((x) => LOW.has(x) || LOW.has(sing(x)) || x === 'sorceries' || /^(non-)?[A-Z][\w'-]+$/.test(x)),
  );
}
const CL = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' };
const cols = (d) => new Set((d.m || '').match(/[WUBRG]/g) || []);
function filt(t, c) {
  const d = D(c);
  t = t.trim();
  let m;
  if ((m = t.match(CHR))) {
    if (!CHO) return false;
    t = t.slice(0, m.index);
    if (m[1] === 'color' ? !cols(d).has(CL[CHO]) : !(d.t.includes(CHO) || /Changeling/.test(d.x || ''))) return false;
  }
  const w = t.match(/ with (.+)$/);
  if (w) {
    t = t.slice(0, w.index);
    const q = w[1];
    if ((m = q.match(/^mana value (\d+) or (greater|less)$/))) {
      if (m[2] === 'greater' ? d.v < +m[1] : d.v > +m[1]) return false;
    } else if ((m = q.match(/^(?:base )?(power|toughness) (\d+) or (greater|less)$/))) {
      const v = m[1] === 'power' ? pow(c) : tou(c);
      if (m[3] === 'greater' ? v < +m[2] : v > +m[2]) return false;
    } else if (/counter/.test(q)) {
      if (!(c.pp > 0) && !(c.ct > 0 && !/\+1/.test(q))) return false;
    } else if (!has(c, q[0].toUpperCase() + q.slice(1))) return false;
  }
  return wordsF(t).some((a) =>
    a.split(' ').every((x) => {
      const s = sing(x).toLowerCase();
      if (/^(permanent|card|spell|other)$/.test(s)) return true;
      switch (s) {
        case 'equipped':
          return S.pl.some((p) => p.bf.some((e) => C(e)?.at === c.id && /Equipment/.test(D(C(e)).t)));
        case 'enchanted':
          return S.pl.some((p) => p.bf.some((e) => (C(e)?.at === c.id || C(e)?.ch === c.id) && /Aura/.test(D(C(e)).t)));
        case 'nontoken':
          return !c.tok;
        case 'token':
          return !!c.tok;
        case 'historic':
          return /Legendary|Artifact|Saga/.test(d.t);
        case 'nonlegendary':
          return !d.t.includes('Legendary');
        case 'nonbasic':
          return !d.t.includes('Basic');
        case 'legendary':
        case 'basic':
        case 'snow':
          return d.t.includes(s[0].toUpperCase() + s.slice(1));
        case 'tapped':
          return !!c.tap;
        case 'untapped':
          return !c.tap;
        case 'attacking':
          return S.att?.[c.id] != null;
        case 'blocking':
          return !!S.pend?.bl?.[c.id];
        case 'colorless':
          return !cols(d).size;
        case 'multicolored':
          return cols(d).size > 1;
        case 'commander':
          return !!c.cmd;
        case 'outlaw':
          return /Assassin|Mercenary|Pirate|Rogue|Warlock/.test(d.t);
        case 'modified':
          return c.pp > 0 || c.ct > 0 || S.pl.some((p) => p.bf.some((b) => C(b).at === c.id));
        case 'vehicle':
          return d.t.includes('Vehicle');
      }
      if (CL[s]) return cols(d).has(CL[s]);
      if (x === 'sorceries') return d.t.includes('Sorcery');
      if (/^non[a-z]+$/.test(s)) return !is(c, s[3].toUpperCase() + s.slice(4));
      if (/^non-/.test(x)) return !d.t.includes(x.slice(4));
      if (LOW.has(s)) return is(c, s[0].toUpperCase() + s.slice(1));
      return d.t.includes(x) || d.t.includes(sing(x)) || (/Changeling/.test(d.x) && is(c, 'Creature'));
    }),
  );
}
function ctlOf(b) {
  let who = 'any';
  const f = b
    .replace(/ (you control|under your control|you own)\b/, () => ((who = 'you'), ''))
    .replace(
      / (an opponent controls|your opponents control|you don't control|that an opponent controls|under an opponent's control|an opponent owns)\b/,
      () => ((who = 'opp'), ''),
    );
  return { f: f.trim(), who };
}
function subj(s) {
  let m;
  if (s === '~') return { self: 1 };
  if (/^(equipped|enchanted) (creature|permanent|land|artifact|planeswalker|Vehicle)$/.test(s)) return { host: 1 };
  if (/^(your commander|a commander you control)$/.test(s)) return { cmd: 1, who: 'you' };
  if ((m = s.match(/^~ (?:or|and\/or) (?:another|one or more other) (.+)$/))) {
    const q = ctlOf(m[1]);
    return okF(q.f) ? { self: 1, f: q.f, who: q.who, other: 1 } : null;
  }
  if ((m = s.match(/^(another|an?|one or more other|one or more|each|two or more) (.+)$/))) {
    const q = ctlOf(m[2]);
    if (!okF(q.f)) return null;
    return {
      f: q.f,
      who: q.who,
      other: /other/.test(m[1]) ? 1 : 0,
      grp: /more/.test(m[1]) ? 1 : 0,
      min: m[1] === 'two or more' ? 2 : 1,
    };
  }
  return null;
}
const VERB = [
  [/^(enters?|enter)( the battlefield)?$/, () => ({ ev: 'enter' })],
  [/^enters? (tapped|untapped)$/, (m) => ({ ev: 'enter', tp: m[1] === 'tapped' })],
  [/^enters?(?: the battlefield)? under your control$/, () => ({ ev: 'enter', who: 'you' })],
  [/^enters?(?: the battlefield)? under an opponent's control$/, () => ({ ev: 'enter', who: 'opp' })],
  [/^attacks?$/, () => ({ ev: 'attack' })],
  [/^attacks? alone$/, () => ({ ev: 'attack', alone: 1 })],
  [
    /^attacks? (?:a player|an opponent|one of your opponents)(?: or a planeswalker they control)?$/,
    () => ({ ev: 'attack', at: 'opp' }),
  ],
  [/^attacks? you(?:,? (?:or|and\/or) (?:a|one or more) planeswalkers? you control)?$/, () => ({ ev: 'attack', at: 'you' })],
  [/^attacks? enchanted player$/, () => null],
  [
    /^(dies|die|is put into (?:a|your|its owner's) graveyard from the battlefield|are put into (?:a|your) graveyard from the battlefield)$/,
    (m) => ({ ev: /^die/.test(m[1]) ? 'die' : 'gy' }),
  ],
  [/^leaves? the battlefield$/, () => ({ ev: 'leave' })],
  [
    /^deals? (combat )?damage to (?:a player|an opponent|a player or planeswalker|one of your opponents|one or more players|one or more of your opponents|a player or battle|an opponent or planeswalker)$/,
    (m) => ({ ev: 'dmg', cb: !!m[1] }),
  ],
  [/^deals? combat damage$/, () => ({ ev: 'dmg', cb: true, any: 1 })],
  [/^deals? combat damage to a creature$/, () => ({ ev: 'dmgc' })],
  [/^blocks?(?: a creature)?$/, () => ({ ev: 'block' })],
  [/^becomes? blocked$/, () => ({ ev: 'blocked' })],
  [/^becomes? tapped$/, () => ({ ev: 'tap' })],
  [/^becomes? untapped$/, () => ({ ev: 'untap' })],
  [/^(?:is|are) dealt (?:combat )?damage$/, () => ({ ev: 'hurt' })],
  [/^(?:is|are) tapped for mana$/, () => ({ ev: 'mana' })],
  [/^becomes? the target of a spell(?: or ability)?(?: an opponent controls| you control)?$/, () => ({ ev: 'targ' })],
];
const verb = (v) => {
  for (const [r, f] of VERB) {
    const m = v.match(r);
    if (m) return f(m);
  }
  return null;
};
const ORD = { first: 1, second: 2, third: 3, fourth: 4 };
const CM = new Map();
function cond(k0) {
  if (CM.has(k0)) return CM.get(k0);
  const r = condX(k0);
  CM.set(k0, r);
  return r;
}
function condX(k) {
  let m,
    L = [];
  const un = null;
  k = k
    .replace(/ for the first time each turn$/, () => ((L.once = 1), ''))
    .replace(/ during (your turn|an opponent's turn|each opponent's turn|combat)$/, (z, a) => ((L.dur = a), ''));
  const fin = (o) => {
    const a = (Array.isArray(o) ? o : [o]).map((x) => ({
      ...x,
      ...(L.once ? { once: 1 } : {}),
      ...(L.dur ? { dur: L.dur } : {}),
    }));
    return a;
  };
  if ((m = k.match(/^(.+?) (?:and|or|and whenever|or whenever) (?:whenever |when )?at (the beginning of .+)$/i))) {
    const a = cond(m[1]),
      b = cond(m[2]);
    return a && b ? [...a, ...b] : un;
  }
  if ((m = k.match(/^(.+?),? (?:or|and) (?:whenever|when) (.+)$/i))) {
    const a = cond(m[1]),
      b = cond(m[2]);
    return a && b ? [...a, ...b] : un;
  }
  if ((m = k.match(/^the beginning of (.+)$/))) {
    const t = m[1];
    let z;
    if (
      (z = t.match(
        /^(your|each|each player's|each opponent's|the) (next )?(upkeep|end step|draw step|combat|precombat main phase|first main phase|second main phase|postcombat main phase)$/,
      ))
    ) {
      return fin({
        ev:
          { upkeep: 'upkeep', 'end step': 'end', 'draw step': 'dstep', combat: 'combat' }[z[3]] ||
          (/first|precombat/.test(z[3]) ? 'main' : 'main2'),
        who: z[1] === 'your' ? 'you' : /opponent/.test(z[1]) ? 'opp' : 'any',
        phase: 1,
      });
    }
    if (t === 'combat on your turn') return fin({ ev: 'combat', who: 'you', phase: 1 });
    if (/^combat on each opponent's turn$/.test(t)) return fin({ ev: 'combat', who: 'opp', phase: 1 });
    if (/^each of your (main|postcombat main|precombat main) phases$/.test(t))
      return fin(
        /post/.test(t)
          ? [{ ev: 'main2', who: 'you', phase: 1 }]
          : [
              { ev: 'main', who: 'you', phase: 1 },
              { ev: 'main2', who: 'you', phase: 1 },
            ],
      );
    return un;
  }
  if ((m = k.match(/^(you|an opponent|a player|another player|one or more opponents|one or more players|each player) (.+)$/))) {
    const who = m[1] === 'you' ? 'you' : /opponent|another/.test(m[1]) ? 'opp' : 'any',
      v = m[2];
    let z;
    if ((z = v.match(/^(?:plays?|casts?) an? (?:card|spell) from (exile|anywhere other than (?:your|their) hand)$/)))
      return fin({ ev: z[1] === 'exile' ? 'pex' : 'pnh', who });
    if (/^casts? ~$/.test(v)) return fin({ ev: 'cast', selfc: 1 });
    if (
      (z = v.match(
        /^casts?(?: or cop(?:y|ies))? (?:(your|their) (first|second|third|fourth) |an? |one or more )?(.*?) ?spells?( of the chosen type)?( each turn| from (?:your|their) hand)?$/,
      ))
    ) {
      let f = (z[3].replace(/ or$/, '') || (z[4] ? 'card' : '')) + (z[4] || '');
      if (f && !okF(f)) return un;
      return fin({ ev: 'cast', who, f, ord: ORD[z[2]] || 0 });
    }
    if ((z = v.match(/^casts? (?:an? )(Aura|Equipment|Vehicle|Saga|creature|artifact|enchantment|planeswalker)$/)))
      return fin({ ev: 'cast', who, f: z[1], ord: 0 });
    if ((z = v.match(/^draws? (?:a card|(?:your|their) (first|second|third|fourth) card each turn|one or more cards)$/)))
      return fin({ ev: 'draw', who, ord: ORD[z[1]] || 0 });
    if (/^gains? life$/.test(v)) return fin({ ev: 'gain', who });
    if (/^loses? life$/.test(v)) return fin({ ev: 'loss', who });
    if (/^(?:scry|scries)$/.test(v)) return fin({ ev: 'scry', who });
    if (/^surveils?$/.test(v)) return fin({ ev: 'surveil', who });
    if ((z = v.match(/^attacks?(?: with (one|two|three|four|five) or more (creatures?|.+?))?( a player)?$/)))
      return z[2] && !okF(z[2]) ? un : fin({ ev: 'attackp', who, min: z[1] ? num(z[1]) : 1, f: z[2] || '' });
    if (/^attacks? you(?:,? (?:and\/or|or) .*)?$/.test(v) || v === 'attacks with creatures')
      return fin({ ev: 'attackp', who, min: 1, f: '', at: /you/.test(v) ? 'you' : '' });
    if ((z = v.match(/^discards? (?:a|one or more) (?:(.+?) )?cards?$/)))
      return z[1] && !okF(z[1]) ? un : fin({ ev: 'disc', who, f: z[1] || '' });
    if ((z = v.match(/^sacrifices? (another|an?|one or more(?: other)?) (.+)$/))) {
      return okF(z[2]) ? fin({ ev: 'sac', who, f: z[2], other: /other/.test(z[1]) ? 1 : 0 }) : un;
    }
    if (v === 'sacrifice ~') return fin({ ev: 'sac', self: 1 });
    if (/^cycle ~$/.test(v)) return fin({ ev: 'cycle', selfc: 1 });
    if (/^(cycle|cycle or discard) (a|another) card$/.test(v))
      return fin(/discard/.test(v) ? [{ ev: 'disc', who, f: '' }] : [{ ev: 'cycle', who }]);
    if ((z = v.match(/^plays? a (land)$/))) return fin({ ev: 'enter', who, f: 'land' });
    if (/^creates? (?:one or more|an?) (?:creature )?tokens?$/.test(v))
      return fin({ ev: 'enter', who, f: /creature/.test(v) ? 'creature token' : 'token', grp: 1 });
    return un;
  }
  const vs = / (enters?|attacks?|dies|die|leaves?|deals?|is|are|becomes?|blocks?)\b/g;
  while ((m = vs.exec(k))) {
    const sb = subj(k.slice(0, m.index));
    if (!sb) continue;
    const vp = k.slice(m.index + 1);
    let o = verb(vp) && [verb(vp)];
    if (!o) {
      const ps = vp.split(/ or /);
      for (let i = 1; i < ps.length && !o; i++) {
        const a = verb(ps.slice(0, i).join(' or ')),
          b = verb(ps.slice(i).join(' or '));
        if (a && b) o = [a, b];
      }
    }
    if (o) return fin(o.map((x) => ({ ...sb, ...x, who: x.who || sb.who })));
  }
  return un;
}
const rel = (who, p, own) => (who === 'you' ? p === own : who === 'opp' ? P(p).team !== P(own).team : true);
function hit(t, ev, c, own, x) {
  CHO = c.cho;
  if (ev === 'cap') return x.c === c && t.c === 'cap ' + x.n;
  const L = cond(t.c);
  if (!L) return false;
  return L.some((q, ix) => {
    if (q.ev !== ev && !(q.ev === 'gy' && ev === 'gy')) return false;
    if (q.dur) {
      const mt = S.act === own;
      if (q.dur === 'your turn' ? !mt : /opponent/.test(q.dur) ? mt : S.ph !== 1) return false;
    }
    let ok = false;
    if (q.selfc) ok = x.c === c;
    else if (q.phase) ok = rel(q.who, x.p, own);
    else if (ev === 'cast') {
      if (x.c === c || !rel(q.who, x.p, own) || (q.f && !filt(q.f, x.c))) ok = false;
      else ok = !q.ord || (P(x.p).cl || []).filter((i) => C(i) && (!q.f || filt(q.f, C(i)))).length === q.ord;
    } else if (ev === 'draw') ok = rel(q.who, x.p, own) && (!q.ord || x.n === q.ord);
    else if (/^(gain|loss|scry|surveil|cycle|pex|pnh)$/.test(ev)) ok = rel(q.who, x.p, own);
    else if (ev === 'attackp')
      ok =
        rel(q.who, x.p, own) &&
        (q.at !== 'you' || x.ids.some((i) => S.att[i] === own)) &&
        x.ids.filter((i) => !q.f || filt(q.f, C(i))).length >= q.min;
    else if (ev === 'disc' || (ev === 'sac' && !q.self))
      ok = rel(q.who, x.p, own) && !(q.other && x.c === c) && (!q.f || filt(q.f, x.c));
    else {
      const self = x.c === c || x.c.id === c.id;
      if (q.self && self) ok = true;
      else if (q.host) ok = c.at === x.c.id || (x.host && x.host.includes(c.id));
      else if (q.cmd) ok = !!x.c.cmd && x.p === own;
      else if (q.f != null) ok = !(q.other && self) && rel(q.who, x.p, own) && filt(q.f, x.c);
      if (ok && q.at) ok = q.at === 'you' ? x.t === own : x.t != null && P(x.t).team !== P(own).team;
      if (ok && q.alone) ok = Object.keys(S.att).length === 1;
      if (ok && q.tp != null) ok = !!x.c.tap === q.tp;
      if (ok && ev === 'dmg' && q.cb && !x.cb) ok = false;
      if (ok && ev === 'dmg' && x.cre && !q.any) ok = false;
    }
    if (ok && (q.grp || q.once)) {
      const key =
        (q.once ? 't' + S.turn : 'e' + (S.evn || 0)) +
        '|' +
        t.c +
        '|' +
        ix +
        (q.grp && ev === 'dmg' ? '|' + x.t : '') +
        (q.grp ? '|' + ev : '');
      c.seen ??= {};
      if (c.seen[t.c] === key) return false;
      c.seen[t.c] = key;
    }
    return ok;
  });
}

/* "se você controla..." logo depois da vírgula: só dispara se for verdade */
function iff(e, i, c, x) {
  let m;
  for (let g = 0; g < 2; g++) {
    if ((m = e.match(/^if it has greater power than ~, (.+)$/))) {
      if (!x.c || pow(x.c) <= pow(c)) return null;
      e = m[1];
    } else if ((m = e.match(/^if ~ is (un)?tapped, (.+)$/))) {
      if (!!c.tap === !!m[1]) return null;
      e = m[2];
    } else if ((m = e.match(/^if you control your commander, (.+)$/))) {
      if (!P(i).bf.some((b) => C(b).cmd)) return null;
      e = m[1];
    } else if (
      (m = e.match(
        /^if you control (an?|another|two or more|three or more|four or more|five or more|six or more|seven or more|eight or more|\w+ or more other) (.+?), (.+)$/,
      )) &&
      okF(m[2])
    ) {
      const q = m[1].split(' ')[0],
        k = /^(an?|another)$/.test(m[1]) ? 1 : num(q);
      if (P(i).bf.filter((b) => (!/other/.test(m[1]) || b !== c.id) && filt(m[2], C(b))).length < k) return null;
      e = m[3];
    } else if ((m = e.match(/^if it's (not )?your turn, (.+)$/))) {
      if ((S.act === i) === !!m[1]) return null;
      e = m[2];
    } else if ((m = e.match(/^if you have (\d+) or more life, (.+)$/))) {
      if (P(i).life < +m[1]) return null;
      e = m[2];
    } else if ((m = e.match(/^if you're the monarch, (.+)$/))) {
      if (S.mon !== i) return null;
      e = m[1];
    } else if (
      (m = e.match(
        /^if an opponent (?:has more life than you|controls more (creatures|lands) than you|has more cards in hand than you), (.+)$/,
      ))
    ) {
      const q = (j) =>
        /life/.test(e.slice(0, 40))
          ? P(j).life
          : /cards in hand/.test(e.slice(0, 50))
            ? P(j).hand.length
            : P(j).bf.filter((b) => is(C(b), m[1] === 'lands' ? 'Land' : 'Creature')).length;
      if (!foes(i).some((j) => q(j) > q(i))) return null;
      e = m[2];
    } else if ((m = e.match(/^if you gained life this turn, (.+)$/))) {
      if (!P(i).gn) return null;
      e = m[1];
    } else if ((m = e.match(/^if a creature died this turn, (.+)$/))) {
      if (S.cd !== S.turn) return null;
      e = m[1];
    } else if ((m = e.match(/^if you (?:attacked|attacked with a creature) this turn, (.+)$/))) {
      if (!P(i).oa) return null;
      e = m[1];
    } else if ((m = e.match(/^if you cast (?:it|~), (.+)$/))) {
      if (c.ncast) return null;
      e = m[1];
    } else if ((m = e.match(/^if you have (\d+) or less life, (.+)$/))) {
      if (P(i).life > +m[1]) return null;
      e = m[2];
    } else if ((m = e.match(/^if you have (one|two|three|four|five|six|seven) or more cards in hand, (.+)$/))) {
      if (P(i).hand.length < num(m[1])) return null;
      e = m[2];
    } else if ((m = e.match(/^if (?:it|that creature) (?:had|has) (?:one or more|a|any) (?:\+1\/\+1 )?counters? on it, (.+)$/))) {
      if (!(x.c?.pp > 0 || x.c?.ct > 0)) return null;
      e = m[1];
    } else if (
      (m = e.match(
        /^if (?:it|that creature|that permanent) (?:was|is|was a|is a|'s a|isn't a)n? (nontoken creature|creature|token|\w+)(?: creature)?, (.+)$/,
      )) &&
      okF(m[1])
    ) {
      if (!x.c || !filt(m[1], x.c)) return null;
      e = m[2];
    } else if ((m = e.match(/^if (?:it|that creature) has greater power(?: or toughness)? than (?:~|this creature), (.+)$/i))) {
      const me = C(c.id) || c;
      if (!x.c || !(pow(x.c) > pow(me) || tou(x.c) > tou(me))) return null;
      e = m[1];
    } else if ((m = e.match(/^if (?:it|that creature) (didn't have|did not have|had) (\w[\w ]*?), (.+)$/i)) && KW_.test(m[2])) {
      const k = m[2][0].toUpperCase() + m[2].slice(1).toLowerCase(),
        h = !!x.c && (has(x.c, k) || new RegExp('\\b' + k + '\\b', 'i').test(D(x.c).x || '') || (x.c.kwc || []).includes(k));
      if (/^had$/i.test(m[1]) ? !h : h) return null;
      e = m[3];
    } else if ((m = e.match(/^if it had no ([+-]1\/[+-]1) counters on it, (.+)$/))) {
      const q = x.c?.pp || 0;
      if (m[1][0] === '+' ? q > 0 : q < 0) return null;
      e = m[2];
    } else if ((m = e.match(/^if you have at least (\d+) (?:or more )?life more than your starting life total, (.+)$/))) {
      if (P(i).life < 40 + +m[1]) return null;
      e = m[2];
    } else if ((m = e.match(/^if ~ is attacking, (.+)$/))) {
      if (S.att?.[c.id] == null) return null;
      e = m[1];
    } else if ((m = e.match(/^if you control your commander, (.+)$/))) {
      if (!P(i).bf.some((b) => C(b).cmd)) return null;
      e = m[1];
    } else if ((m = e.match(/^if you have no cards in hand, (.+)$/))) {
      if (P(i).hand.length) return null;
      e = m[1];
    } else {
      const z = cutIf(e);
      if (z && n2ok(z[0]) && !okCnd(z[0])) {
        const on = x.t ?? x.p ?? i;
        if (!n2(z[0], i, { src: c.id, ev: x.c?.id, on, amt: x.n || 0, evp: x.c?.pp, evc0: x.c })) return null;
        e = z[1];
        continue;
      }
      break;
    }
  }
  return e;
}
const GD = new Map(),
  gd = (x) => {
    let d = GD.get(x);
    if (!d) GD.set(x, (d = { n: '~', t: '', x, m: '', v: 0 }));
    return d;
  };
function gsrc() {
  const o = [];
  S.pl.forEach((p, j) =>
    p.bf.forEach((id) => {
      const b = C(id);
      for (const s of statics(D(b))) if (s.gx) o.push([b, j, s]);
    }),
  );
  return o;
}
const gtr = (G, c, i) =>
  G.filter(([b, j, s]) => stHit(b, j, s, c, i) && (!s.c || cnd(s.c, j, b))).flatMap((g) => trigs(gd(g[2].gx)));
const cnd = (t, i, c) => iff(`if ${t.replace(/^it's (un)?tapped$/, '~ is $1tapped')}, §`, i, c, {}) === '§';
function stHit(b, j, s, c, ci) {
  if (s.h) return b.at === c.id;
  if (s.s) return b === c;
  if (s.sc === 'opp' ? P(j).team === P(ci).team : s.sc !== 'all' && j !== ci) return false;
  if ((s.o && b === c) || !is(c, 'Creature')) return false;
  CHO = b.cho;
  return filt(s.f, c);
}
const pickT = (w) => clause(`gain X life, where X is ${w}`)?.mul;
function enterCho(c, i) {
  const m = clean(D(c)).match(/^As ~ enters, choose (?:a|an) (creature type|color)(?: other than (\w+))?/m);
  if (!m || c.cho) return;
  if (!P(i).bot) return void (S.todo ??= []).push({ p: i, k: 'cho', w: m[1], not: m[2], id: c.id, then: [], c: { ...c } });
  c.cho = m[1] === 'color' ? Object.keys(CL).find((k) => k !== m[2] && cmdCols(i).has(CL[k])) || 'white' : topT(i)[0] || 'Human';
}
function topT(i) {
  const n = {};
  for (const id in S.cards) {
    const c = C(id);
    if (c.o !== i || c.tok || c.tr) continue;
    const t = D(c).t;
    if (/Creature/.test(t))
      for (const z of (t.split('—')[1] || '').trim().split(/\s+/)) if (/^[A-Z]/.test(z)) n[z] = (n[z] || 0) + 1;
  }
  return Object.entries(n)
    .sort((a, b) => b[1] - a[1])
    .map((z) => z[0]);
}
function fire(ev, x = {}) {
  if (!S || S.mull || S.over) return;
  stat(ev, x);
  if (S.man && !S.pl.some((p) => p.bot)) return;
  mkFire(ev, x);
  if (ev === 'enter' && x.c && /As .{1,60} enters, choose/.test(D(x.c).x || '')) enterCho(x.c, x.p);
  const n = S.pl.length;
  for (let k = 0; k < n; k++) {
    const i = (S.act + k) % n;
    if (P(i).out) continue;
    const l = P(i).bf.map(C);
    if (x.c && x.p === i && !l.includes(x.c) && /^(die|gy|leave|cast|cycle|disc|sac)$/.test(ev)) l.push(x.c);
    if (x.host)
      for (const h of x.host) {
        const b = C(h);
        if (b && b.o === i && !l.includes(b)) l.push(b);
      }
    const G = gsrc();
    for (const c of l)
      for (const t of G.length ? [...trigs(D(c)), ...gtr(G, c, i)] : trigs(D(c))) {
        if (!hit(t, ev, c, i, x)) continue;
        const e = iff(t.e, i, c, x);
        if (e == null) continue;
        if (t.once) {
          c.seen ??= {};
          if (c.seen['1' + t.c] === S.turn) continue;
          c.seen['1' + t.c] = S.turn;
        }
        pushT(c, i, e, x);
      }
  }
}
const mkEnd = (f) => {
  for (const id in S.cards) {
    const b = C(id);
    if (b.mk) {
      b.mk = b.mk.filter((q) => !f(q));
      if (!b.mk.length) delete b.mk;
    }
  }
};
const mkFire = (ev, x) => {
  dqFire(ev, x);
  if (S.pm)
    for (const q of [...S.pm])
      if (q.t === S.turn && !P(q.i).out && hit({ c: q.c }, ev, { id: q.src + 'm' }, q.i, x)) {
        if (q.one) S.pm = S.pm.filter((z) => z !== q);
        pushT({ id: q.src, k: q.k, d: q.d }, q.i, q.e, x);
      }
  if (x.c?.mk && ev !== 'enter')
    for (const q of x.c.mk)
      if (!P(q.i).out && hit({ c: q.c }, ev, x.c, x.p, x)) pushT({ id: q.src, k: q.k, d: q.d }, q.i, q.e, x);
};
function pushT(c, i, e, x = {}, ab) {
  const id = add(c.k, i, {
    tr: true,
    by: i,
    src: c.id,
    x: e,
    on: x.t ?? x.p ?? i,
    amt: x.n || 0,
    ev: x.c?.id,
    ...(ab ? { ab: 1 } : {}),
    ...(c.d ? { d: c.d } : {}),
    ...(c.f ? { f: c.f } : {}),
  });
  S.stack.push(id);
  S.pass = [];
  say(`${ab ? 'Habilidade' : 'Gatilho'} de ${D(c).n}: ${e.replace(/~/g, D(c).n)}`);
  return id;
}
const sagaEnd = (d) =>
  Math.max(
    0,
    ...trigs(d)
      .filter((t) => t.c.startsWith('cap '))
      .map((t) => +t.c.slice(4)),
  );
function lore(c, i) {
  if (!is(c, 'Saga')) return;
  c.ct = (c.ct || 0) + 1;
  fire('cap', { c, p: i, n: c.ct });
}
const tx1 = (i, re) => P(i).bf.filter((id) => re.test(D(C(id)).x || '')).length,
  ctrN = (i, n) =>
    (n + tx1(i, /that many plus one \+1\/\+1 counters are put/)) *
    2 ** tx1(i, /twice that many (?:\+1\/\+1 counters|of those counters|of each of those)/),
  tokX = (i) => 2 ** tx1(i, /twice that many (?:of those )?tokens/);
function gain(i, n) {
  if (n > 0) {
    n = (n + tx1(i, /you gain that much life plus 1 instead/)) * 2 ** tx1(i, /you gain twice that much life instead/);
    P(i).gn = (P(i).gn || 0) + n;
    P(i).life += n;
    fire('gain', { p: i, n });
  }
}
function lossL(i, n) {
  if (n > 0) {
    P(i).life -= n;
    P(i).ll = (P(i).ll || 0) + n;
    fire('loss', { p: i, n });
  }
}
function sacf(id) {
  const w = where(id);
  if (!w) return;
  const c = C(id);
  say(`${P(w[0]).name} sacrificou ${D(c).n}`);
  fire('sac', { c, p: w[0] });
  move(id, w[0], 'gy');
}

/* bônus contínuos: equipamentos, auras e "criaturas que você controla" */
const SM = new WeakMap();
function statics(d) {
  const k = d;
  if (SM.has(k)) return SM.get(k);
  const o = [],
    kw = (s) =>
      (s || '')
        .split(/, and |, | and /)
        .map((x) => x.trim().replace(/\.$/, ''))
        .filter(okKw)
        .map((x) => x[0].toUpperCase() + x.slice(1));
  for (let l of d.x1 ? [d.x1] : clean(d).split('\n')) {
    let m;
    l = l.replace(/^[A-Z][^—.":{]{2,28} — (?=[A-Z~])/, '');
    const cc =
      l.match(/^As long as ([^,]+(?:, [^,]+)??), (.+)$/) ||
      ((m = l.match(/^(.+?) as long as ([^,]+?)\.?$/)) && [0, m[2], m[1]]) ||
      ((m = l.match(/^During your turn, (.+)$/)) && [0, "it's your turn", m[1]]);
    if (cc && !/^When|^\{/.test(l)) {
      for (const z of cc[2].split(/ and (?=creatures|other|~|each)/)) {
        const q = statics({ x1: z[0].toUpperCase() + z.slice(1).replace(/\.?$/, '.'), cd: 1 });
        for (const y of q) o.push({ ...y, c: cc[1] });
      }
      continue;
    }
    if (
      (m = l.match(
        /^(?:Equipped|Enchanted) (?:creature|permanent|Vehicle) (?:gets ([+-]\d+)\/([+-]\d+))?(?:,? and )?(?:has ([^."]+))?/,
      ))
    ) {
      const g = l.match(/ (?:has|and) (?:[\w ,]+ and )?"(.+)"\.?$/);
      if (m[1] || m[3] || g) o.push({ h: 1, p: +(m[1] || 0), t: +(m[2] || 0), kw: kw(m[3]), ...(g ? { gx: g[1] } : {}) });
    } else if (
      (m = l.match(
        /^(Other )?([\w' -]+?)( tokens)? you control (?:get ([+-]\d+)\/([+-]\d+))?(?:,? and )?(?:have ([^."]+))?\.?$/,
      )) &&
      (m[4] || m[6])
    ) {
      const f =
        sing(m[2].trim())
          .replace(/^Creature$/, 'creature')
          .replace(/^(Artifact|Legendary|Nontoken|Attacking) /, (x) => x.toLowerCase()) + (m[3] ? ' token' : '');
      if (okF(f)) o.push({ f, o: !!m[1], p: +(m[4] || 0), t: +(m[5] || 0), kw: kw(m[6]) });
    } else if ((m = l.match(/^~'s power(?: and toughness are each| is) equal to (.+?)\.?$/)) && pickT(m[1]))
      o.push({ s: 1, mul: pickT(m[1]), p: 1, t: /and toughness/.test(l) ? 1 : 0, kw: [] });
    else if ((m = l.match(/^~ gets \+X\/\+(X|0), where X is (.+?)\.?$/)) && pickT(m[2]))
      o.push({ s: 1, mul: pickT(m[2]), p: 1, t: m[1] === 'X' ? 1 : 0, kw: [] });
    else if (d.cd && (m = l.match(/^~ (?:gets ([+-]\d+)\/([+-]\d+))?(?:,? and )?(?:has ([^."]+))?\.?$/)) && (m[1] || m[3]))
      o.push({ s: 1, p: +(m[1] || 0), t: +(m[2] || 0), kw: kw(m[3]) });
    else if (
      (m = l.match(
        /^(Other |All other |All |Each other |Each )?([\w' ,-]+?)( you control| your opponents control)?( of the chosen type| of the chosen color)?( with [^."]+?)? (?:(?:get|gets) ([+-]\d+)\/([+-]\d+))?(?:,? and )?(?:(?:have|has) ([^."]+?)?(?:,? ?(?:and )?"(.+)")?)?\.?$/,
      )) &&
      (m[3] || /^All/.test(m[1] || '')) &&
      (m[6] || m[8] || m[9]) &&
      !/^(~|You|Your|Equipped|Enchanted)/.test(m[2])
    ) {
      let f = m[2].trim();
      f =
        (/tokens$/.test(f) ? f.replace(/ tokens$/, '') + ' token' : sing(f)).replace(/^[A-Z][a-z]+/, (x) =>
          LOW.has(x.toLowerCase()) ? x.toLowerCase() : x,
        ) +
        (m[5] || '').replace(/ with counters on them/, ' with counters on them') +
        (m[4] || '');
      if (/(^| )(land|Forest|Plains)/.test(f) || !okF(f)) continue;
      o.push({
        f,
        o: /other/i.test(m[1] || ''),
        sc: m[3] ? (/opp/.test(m[3]) ? 'opp' : '') : 'all',
        p: +(m[6] || 0),
        t: +(m[7] || 0),
        kw: kw(m[8]),
        ...(m[9] ? { gx: m[9] } : {}),
      });
    } else if ((m = l.match(/^~ gets ([+-]\d+)\/([+-]\d+) for each unspent (?:(\w+) )?mana you have/)))
      o.push({ s: 1, up: m[3] ? CL[m[3]] : '*', p: +m[1], t: +m[2], kw: [] });
    else if ((m = l.match(/^~ gets ([+-]\d+)\/([+-]\d+) for each (other )?(.+?) you control\.?$/)) && okF(m[4]))
      o.push({ s: 1, f: m[4], o: !!m[3], p: +m[1], t: +m[2], kw: [] });
  }
  SM.set(k, o);
  return o;
}
let inB = false;
function buff(c) {
  const r = { p: 0, t: 0, kw: [] };
  if (inB || !S) return r;
  const ci = S.pl.findIndex((p) => p.bf.includes(c.id));
  if (ci < 0) return r;
  inB = true;
  try {
    S.pl.forEach((p, j) => {
      for (const id of p.bf) {
        const b = C(id),
          l = statics(D(b));
        if (!l.length) continue;
        for (const s of l) {
          if (!stHit(b, j, s, c, ci) || (s.c && !cnd(s.c, j, b))) continue;
          const k = s.up
            ? s.up === '*'
              ? MC.reduce((a, z) => a + (p.mp?.[z] || 0), 0)
              : p.mp?.[s.up] || 0
            : s.mul
              ? count(j, { ...c, src: c.id, tr: false }, s.mul)
              : s.s && s.f
                ? p.bf.filter((z) => (!s.o || z !== c.id) && filt(s.f, C(z))).length
                : 1;
          r.p += s.p * k;
          r.t += s.t * k;
          r.kw.push(...s.kw);
        }
      }
    });
  } finally {
    inB = false;
  }
  return r;
}
