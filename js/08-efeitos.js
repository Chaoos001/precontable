/* ---------- efeitos: aplica sozinho só quando entende o texto inteiro ---------- */
const okKw = (x) =>
  /^(islandwalk|swampwalk|forestwalk|mountainwalk|plainswalk|changeling|banding|flanking|wither|exalted)$/.test(x) ||
  KWS.includes(x) ||
  /^protection from [\w ,]+$/.test(x) ||
  /^(ward|toxic|annihilator|afflict) (\{?\w+\}?)$/.test(x);
const NU = '(a|an|one|two|three|four|five|six|seven|eight|nine|ten|thirteen|\\d+)';
const TG =
  "(?:(?:(up to) )?(one|two|three|four|five|six|seven|\\d) )?(?:(another|other) )?targets? (.+?)( an opponent controls| you control| you don't control| your opponents control)?";
const mkTg = (m, a) => ({
  o: !!m[a],
  q: m[a + 1] ? num(m[a + 1]) : 1,
  x: !!m[a + 2],
  f: m[a + 3].replace(/artifacts and\/or enchantments/, 'artifact or enchantment').replace(/, (?=non)/g, ' '),
  w: m[a + 4],
});
const kwl = (s) =>
  (s || '')
    .split(/, and |, | and /)
    .map((x) => x.trim())
    .filter(Boolean);
const FN = (f) => okF(f.replace(/^nonland permanent card$/, 'nonland permanent'));
const cap = (x) => x[0].toUpperCase() + x.slice(1);
const MKR =
  /^(until your next turn|until end of turn|this turn|until the end of your next turn),? (?:when|whenever) (any of those creatures|one or more of those creatures|one of those creatures|a creature chosen this way|that creature|it|any of them) (.+?), (.+?)\.?$/i;
function clause(t0) {
  {
    const z =
      t0.trim().match(/^whenever (.+?) this turn, (.+?)\.?$/i) ||
      t0
        .trim()
        .match(/^until end of turn, whenever (you|a creature you control|an opponent|an? [\w ]+ you control)( .+?), (.+?)\.?$/i)
        ?.reduce?.((a, x, k) => (k === 0 ? [x] : k === 1 ? [a[0], x] : k === 2 ? [a[0], a[1] + x] : [...a, x]), []);
    if (z && cond(z[1]) && plan(z[2] + '.')) return { k: 'pmark', c: z[1], e: z[2] + '.' };
  }
  {
    const m = t0.trim().match(MKR);
    if (m) {
      const cd =
        '~ ' +
        m[3]
          .replace(/^deal /, 'deals ')
          .replace(/^attack\b/, 'attacks')
          .replace(/^die\b/, 'dies');
      return cond(cd) && plan(m[4] + '.')
        ? { k: 'mark', c: cd, e: m[4] + '.', u: /next turn/i.test(m[1]) ? (/end of/i.test(m[1]) ? 'n' : 'b') : 't' }
        : null;
    }
  }
  t0 = t0
    .replace(/^until end of turn, (.+?)\.?$/i, '$1 until end of turn')
    .replace(/\b(gains? (?:[\w ,]+?)) and (gets? [+-][\w]+\/[+-][\w]+)/i, '$2 and $1');
  let q = clause0(t0);
  if (q) return q;
  const h = t0.replace(/\b(equipped|enchanted) (creature|permanent|land|artifact)\b/i, 'target $2');
  if (h !== t0) {
    q = clause0(h);
    if (q?.tg && FN(q.tg.f)) {
      q = { ...q, host: 1 };
      delete q.tg;
      return q;
    }
  }
  if (/\bthat (much|many)\b/.test(t0)) {
    q = clause0(
      t0
        .replace(/that much damage/, '1 damage')
        .replace(/that much life/, '1 life')
        .replace(/that many (\+1\/\+1 counters)/, 'one $1')
        .replace(/that many/, 'one'),
    );
    if (q && !q.mul && q.n === 1) return { ...q, mul: { amt: 1 } };
    if (q?.k === 'tok' && !q.mul) return { ...q, q: 1, mul: { amt: 1 } };
  }
  {
    const g = t0.replace(/\b(?:each of )?(?:those creatures|those permanents|them)\b/i, (z) =>
      /perm/.test(z) ? 'target permanent' : 'target creature',
    );
    if (g !== t0) {
      q = clause0(g);
      if (q?.tg && FN(q.tg.f)) {
        q = { ...q, those: 1 };
        delete q.tg;
        return q;
      }
    }
  }
  const f = t0.replace(/\bthat (creature|permanent|token)\b/i, (z, a) => 'target ' + (a === 'token' ? 'permanent' : a));
  if (f !== t0) {
    q = clause0(f);
    if (q?.tg && FN(q.tg.f)) {
      q = { ...q, ref: 1 };
      delete q.tg;
      return q;
    }
  }
  return null;
}
const UT = (w) => (!w ? 't' : /next turn/.test(w) ? 'n' : /next end step/.test(w) ? 'e' : /remain/.test(w) ? 'x' : 't');
const PBR =
  /^(?:(until end of turn|this turn|until (?:the )?end of your next turn|until your next end step|for as long as [\w ]+ remains? exiled), )?you may (?:play|cast|look at and cast|look at and play) (?:it|that card|that spell|them|those cards|one of (?:them|those cards)|cards exiled this way|any number of (?:them|those cards)|(?:an? |any number of )?(?:[\w ]+ )?spells? from among (?:them|those(?: exiled)? cards))( without paying (?:its|their) mana costs?)?(?:,? (this turn|until end of turn|until (?:the )?end of your next turn|until your next end step|for as long as [\w ]+ remains? exiled))?(,? and (?:you may spend mana as though it were mana|mana) of any (?:color|type)(?: can be spent)? to cast [\w ]+)?$/i;
function clause0(t0) {
  {
    const b = t0.trim().replace(/\.$/, '').match(PBR);
    if (b) return { k: 'pb', u: UT(b[1] || b[3]), free: b[2] ? 1 : 0, any: b[4] ? 1 : 0 };
  }
  let t = t0
    .trim()
    .replace(/\.$/, '')
    .replace(
      /^(?:then |you )(?=create|draw|gain|lose|mill|discard|scry|surveil|put|search|return|exile|destroy|sacrifice|shuffle|get |untap|tap )/i,
      '',
    );
  let m;
  const r = (s) => (m = t.match(new RegExp('^' + s + '$', 'i')));
  /* multiplicadores */
  if (
    (m = t.match(
      /^(.+?) for each (opponent you attacked this turn|opponent you have|creature card in your graveyard|[\w+\/-]+ counter on ~|card in your hand|card discarded this way|[\w ]+ your opponents control|[\w ]+ on the battlefield)$/i,
    )) ||
    (m =
      t.match(/^for each (opponent you attacked this turn|opponent(?: you have)?), ((?:you )?create .+)$/i) &&
      t.match(/^for each (?<b>[^,]+), (?:you )?(?<a>.+)$/i))
  ) {
    const a = m.groups?.a || m[1],
      b = m.groups?.b || m[2],
      q = clause(a);
    const mul = /counter on ~/.test(b)
      ? { ct: 1 }
      : /attacked/.test(b)
        ? { oa: 1 }
        : /^opponent/.test(b)
          ? { op: 1 }
          : /graveyard/.test(b)
            ? { gy: 'creature' }
            : /hand/.test(b)
              ? { hand: 1 }
              : /discarded/.test(b)
                ? { cnt: 1 }
                : /opponents control/.test(b)
                  ? { fo: b.replace(/ your opponents control.*/, '') }
                  : { all: b.replace(/ on the battlefield.*/, '') };
    if ((mul.fo && !okF(mul.fo)) || (mul.all && !okF(mul.all))) return null;
    return q && !q.mul ? { ...q, mul } : null;
  }
  if (r('create a number of (.+ creature) tokens?( with .+?)? equal to (the number of .+)')) {
    const a = m[1],
      b = m[2] || '',
      w = m[3];
    return clause(`create X ${a} tokens${b}, where X is ${w}`);
  }
  if (r('(draw|gain|lose|mill) (cards|life) equal to (the (?:number of|amount of) .+)')) {
    const a = m[1],
      w = m[3];
    return clause(`${a} X ${m[2]}, where X is ${w}`);
  }
  if ((m = t.match(/^(.+?) for each (other )?(.+?) you control$/i)) && okF(m[3])) {
    const q = clause(m[1]);
    return q && !q.mul ? { ...q, mul: { f: m[3], o: !!m[2] } } : null;
  }
  if ((m = t.match(/^(.*\bX\b.*), where X is (.+)$/))) {
    const w = m[2];
    let mul = null,
      z;
    if (/^(its|~'s) power$/.test(w)) mul = { pow: 1 };
    else if (/^that creature's power$/.test(w)) mul = { evp: 1 };
    else if (/^the greatest power among creatures you control$/.test(w)) mul = { gp: 1 };
    else if ((z = w.match(/^the number of (other )?(.+?) you control$/)) && okF(z[2])) mul = { f: z[2], o: !!z[1] };
    else if (/^the number of creatures on the battlefield$/.test(w)) mul = { all: 'creature' };
    else if (/^the number of opponents you attacked this turn$/.test(w)) mul = { oa: 1 };
    else if (/^the number of opponents you have$/.test(w)) mul = { op: 1 };
    else if (/^the number of creatures attacking you$/.test(w)) mul = { aty: 1 };
    else if (/^the amount of life you gained this turn$/.test(w)) mul = { gn: 1 };
    else if (/^the number of (creature |instant and sorcery |land |artifact )?cards in your graveyard$/.test(w))
      mul = { gy: (w.match(/number of (.*?)cards/)[1].trim() || 'card').replace(' and ', ' or ') };
    else if (/^(?:its|~'s) toughness$/.test(w)) mul = { tou: 1 };
    else if (/^(?:the number of .*(?:destroyed|exiled|sacrificed) this way)$/.test(w)) mul = { cnt: 1 };
    else if (/^(?:that (?:permanent|creature|spell|card)'s|its|the exiled card's) mana value$/.test(w)) mul = { ltv: 1 };
    else if (/^the number of cards in your library$/.test(w)) mul = { lib: 1 };
    else if (/^your life total$/.test(w)) mul = { lf: 1 };
    else if ((z = w.match(/^the number of (.+?) (?:your opponents control|on the battlefield)$/)) && okF(z[1]))
      mul = /battlefield/.test(w) ? { all: z[1] } : { fo: z[1] };
    else if (/^the number of cards in your hand$/.test(w)) mul = { hand: 1 };
    else if (/^the number of [\w+/]+ counters on ~$/.test(w)) mul = { ct: 1 };
    if (!mul) return null;
    const q = clause(
      m[1]
        .replace(/\+X\/\+X/g, '+1/+1')
        .replace(/\+X\/\+0/g, '+1/+0')
        .replace(/-X\/-X/g, '-1/-1')
        .replace(/-X\/-0/g, '-1/-0')
        .replace(/\bX\b/g, '1'),
    );
    return q && !q.mul ? { ...q, mul } : null;
  }
  if ((m = t.match(/^(draw|gain|lose) (?:cards? equal to|life equal to) (.+)$/i))) {
    const w = m[2],
      k = m[1].toLowerCase();
    const mul = /^(its|~'s) power$/.test(w)
      ? { pow: 1 }
      : /^(that creature's|its) toughness$/.test(w)
        ? { evt: 1 }
        : /^that creature's power$/.test(w)
          ? { evp: 1 }
          : /^the greatest power among creatures you control$/.test(w)
            ? { gp: 1 }
            : null;
    return mul ? { k, n: 1, mul } : null;
  }
  if (r('(?:~|it) deals damage equal to its power to (.+)')) {
    const q = clause('~ deals 1 damage to ' + m[1]);
    return q ? { ...q, mul: { pow: 1 } } : null;
  }
  if (r('draw that many cards')) return { k: 'draw', n: 1, mul: { amt: 1 } };
  if (r('gain that much life')) return { k: 'gain', n: 1, mul: { amt: 1 } };
  if (r('lose that much life')) return { k: 'lose', n: 1, mul: { amt: 1 } };
  if (r('put that many \\+1/\\+1 counters on ~')) return { k: 'plus', n: 1, self: 1, mul: { amt: 1 } };
  /* compra, vida, dano */
  if (r(`draws? ${NU} cards?`)) return { k: 'draw', n: num(m[1]) };
  if (r(`draw an additional card`)) return { k: 'draw', n: 1 };
  if (r(`each player draws ${NU} cards?`)) return { k: 'alldraw', n: num(m[1]) };
  if (r(`each opponent draws ${NU} cards?`)) return { k: 'oppdraw', n: num(m[1]) };
  if (r(`you and target opponent each draw ${NU} cards?`)) return { k: 'tdraw', n: num(m[1]), opp: 1, me: 1, pl: 1 };
  if (r(`target player draws ${NU} cards?(?: and loses (\\d+) life)?`))
    return { k: 'tdraw', n: num(m[1]), l: +(m[2] || 0), pl: 1 };
  if (r('gains? (\\d+) life')) return { k: 'gain', n: +m[1] };
  if (r('loses? (\\d+) life')) return { k: 'lose', n: +m[1] };
  if (r('each opponent loses (\\d+) life')) return { k: 'opp', n: +m[1] };
  if (r('each player loses (\\d+) life')) return { k: 'opp', n: +m[1], me: 1 };
  if (r('(?:~|it) deals (\\d+) damage to (each opponent|each player|each other player|you)'))
    return /you$/.test(m[2]) ? { k: 'lose', n: +m[1] } : { k: 'opp', n: +m[1], me: m[2] === 'each player' };
  if (
    r(
      '(?:~|it) deals (\\d+) damage to (target opponent|target player|target player or planeswalker|target opponent or planeswalker|any target|any other target|target creature|target creature or planeswalker|up to one target creature)',
    )
  )
    return { k: 'dmg', n: +m[1], t: /any/.test(m[2]) ? 'any' : /creature/.test(m[2]) ? 'cre' : 'pl', opp: /opponent/.test(m[2]) };
  if (r('(?:~|it) deals (\\d+) damage to each (other )?creature(?: without flying)?(?: and each player)?'))
    return { k: 'dmgall', n: +m[1], o: !!m[2], nf: /without/.test(t), pl: 0, plr: /each player/.test(t) };
  if (r('target (opponent|player) loses (\\d+) life')) return { k: 'dmg', n: +m[2], t: 'pl', opp: m[1] === 'opponent' };
  if (r('(?:~|it) deals (\\d+) damage to that player')) return { k: 'onl', n: +m[1] };
  if (r('that player loses (\\d+) life')) return { k: 'onl', n: +m[1] };
  if (r('that player draws (?:a|an additional) card')) return { k: 'pdraw' };
  if (r('that player discards a card')) return { k: 'ondisc' };
  if (r('if the player is your opponent and has (\\w+) or more cards in hand, ~ deals (\\d+) damage to that player'))
    return { k: 'fev', h: num(m[1]), n: +m[2] };
  if (r("(?:its|that creature's|that permanent's) controller gains life equal to its (power|toughness)"))
    return { k: 'cgain', w: m[1] };
  if (r("(?:its|that creature's) controller loses (\\d+) life")) return { k: 'closs', n: +m[1] };
  if (r('add ((?:\\{[WUBRGC]\\})+)')) return { k: 'add', c: m[1].match(/[WUBRGC]/g) };
  if (r('add (one|two|three) mana of any (?:one )?color')) return { k: 'addany', n: num(m[1]) };
  if (r(`gain control of ${TG} until end of turn`)) return { k: 'steal', tg: mkTg(m, 1) };
  if (r('untap (?:that creature|that permanent)')) return { k: 'utlast' };
  if (r('prevent all combat damage that would be dealt this turn')) return { k: 'fog' };
  if (r('take an extra turn after this one')) return { k: 'xturn' };
  if (r(`(?:${TG}|(~|it)) can't be blocked this turn`))
    return m[6]
      ? { k: 'pump', p: 0, t: 0, kw: ['Unblockable'], self: 1 }
      : { k: 'pump', p: 0, t: 0, kw: ['Unblockable'], tg: mkTg(m, 1) };
  if (r('double the number of \\+1/\\+1 counters on (~|it)')) return { k: 'dbl' };
  if (r(`put ${NU} -1/-1 counters? on (?:${TG}|(~|it))`))
    return m[7] ? { k: 'plus', n: -num(m[1]), self: 1 } : { k: 'plus', n: -num(m[1]), neg: 1, tg: mkTg(m, 2) };
  if (r('(?:~|it|he|she) connives?')) return { k: 'conn' };
  if (r(`put ${NU} cards? from your hand on top of your library(?: in any order)?`)) return { k: 'htop', n: num(m[1]) };
  if (
    r(
      "(?:its|that permanent's|that creature's) controller may search their library for a basic land card, put (?:that card|it) onto the battlefield( tapped)?",
    )
  )
    return { k: 'cland', tap: !!m[1] };
  if (r('look at the top (\\w+) cards of your library') && num(m[1]) > 0) return { k: 'dig0', n: num(m[1]) };
  const LN = '(card|(?:two|three|four|five|six|seven|\\d+) cards)',
    ln = (x) => (/^card/.test(x) ? 1 : num(x.split(' ')[0])),
    OF = (x) =>
      /target/.test(x)
        ? { pl: 1, opp: /opponent/.test(x) ? 1 : 0, of: 'tg' }
        : /each opponent/.test(x)
          ? { of: 'opp' }
          : /each player/.test(x)
            ? { of: 'all' }
            : /^your/.test(x)
              ? {}
              : { of: 'on' };
  if (
    r('mana of any type can be spent to cast [\\w ]+') ||
    r('you may spend mana as though it were mana of any (?:color|type) to cast [\\w ]+') ||
    r('spend mana as though it were mana of any (?:color|type) to cast [\\w ]+')
  )
    return { k: 'pb', add: 1, any: 1 };
  if (
    r(
      `look at the top ${LN} of (that player's|each player's|defending player's|target opponent's|your) library, then exile (?:it|them|those cards) face down`,
    )
  )
    return { k: 'impulse', q: ln(m[1]), fd: 1, ...OF(m[2]) };
  if (
    r(
      `exile the top ${LN} of (that player's|each player's|each opponent's|defending player's|target opponent's|target player's) library( face down)?`,
    )
  )
    return { k: 'impulse', q: ln(m[1]), fd: m[3] ? 1 : 0, ...OF(m[2]) };
  if (
    r(
      `(that player|each opponent|each player|target opponent|target player|defending player) exiles the top ${LN} of their library( face down)?`,
    )
  )
    return { k: 'impulse', q: ln(m[2]), fd: m[3] ? 1 : 0, ...OF(m[1]) };
  if (
    r(
      `look at the top ${LN} of (that player's|target opponent's) library, exile one of them face down, then put the rest (into their graveyard|on the bottom of that library in a random order)`,
    ) &&
    /that/.test(m[2])
  )
    return { k: 'digo', n: ln(m[1]), rest: /grave/.test(m[3]) ? 'gy' : 'lib' };
  if (r('exile that many cards from the top of your library')) return { k: 'impulse', q: 1, mul: { amt: 1 } };
  if (r('(that player|target opponent) exiles cards from the top of their library until they exile an? (.+?) card') && okF(m[2]))
    return { k: 'until', f: m[2], ...OF(m[1]) };
  if (r('exile cards from the top of your library until you exile an? (.+?) card') && okF(m[1])) return { k: 'until', f: m[1] };
  if (
    r(
      "(?:then )?(?:that player puts|put) the (?:exiled )?cards (?:exiled this way )?that weren't cast this way on the bottom of (?:that|their|your) library in a(?:ny| random) order",
    ) ||
    r(
      '(?:then )?(?:that player puts|put) the rest (?:of the exiled cards )?on the bottom of (?:that|their|your) library in a(?:ny| random) order',
    )
  )
    return { k: 'rbot' };
  if (r('exile that card from your graveyard')) return { k: 'exev' };
  if (
    r(
      "(?:put|return) (up to one )?(?:other )?target (.*?) ?card from (a|an opponent's|that player's) graveyard onto the battlefield( tapped)? under your control",
    ) &&
    (!m[2] || okF(m[2]))
  )
    return { k: 'raise', o: !!m[1], n: 1, f: m[2] || 'card', g: /^a$/.test(m[3]) ? 'a' : 'o', to: 'bf', tap: !!m[4] };
  if (r("exile (up to one )?target (.*?) ?card from (a|an opponent's|your) graveyard") && (!m[2] || okF(m[2])))
    return { k: 'raise', o: !!m[1], n: 1, f: m[2] || 'card', g: /^a$/.test(m[3]) ? 'a' : /your/.test(m[3]) ? '' : 'o', to: 'ex' };
  if (
    r('gain control of all (.+?) (?:that player|target opponent|your opponents) controls?') &&
    okF(sing(m[1])) &&
    !/target/.test(t)
  )
    return { k: 'stealall', f: sing(m[1]), of: /that player/.test(t) ? 'on' : 'opp' };
  if (r("exile (?:each opponent's graveyard|target opponent's graveyard)"))
    return /each/.test(t) ? { k: 'gyexall', opp: 1 } : { k: 'gyex', pl: 1, opp: 1 };
  if (
    r(
      "(exile|sacrifice|return) (it|that creature|that permanent|that token|those tokens|them|those creatures|~)(?: to (?:its|their) owner's hand)? at the beginning of (?:the|your) next end step",
    ) ||
    r(
      "at the beginning of (?:the|your) next end step, (exile|sacrifice|return) (it|that creature|that permanent|that token|those tokens|them|those creatures|~)(?: to (?:its|their) owner's hand)?",
    )
  )
    return { k: 'dly', a: m[1].toLowerCase(), me: m[2] === '~' };
  if (
    r(
      '(?:you may )?return (an?|up to one|up to two|two) (.*?) ?cards? from your graveyard to (your hand|the battlefield)( tapped)?',
    ) &&
    (!m[2] || okF(m[2]))
  )
    return {
      k: 'raise',
      o: /up|may/.test(t) ? true : false,
      n: /two/.test(m[1]) ? 2 : 1,
      f: m[2] || 'card',
      to: /hand/.test(m[3]) ? 'hand' : 'bf',
      tap: !!m[4],
    };
  if (r('return all (.*?) ?cards from your graveyard to (your hand|the battlefield)( tapped)?') && (!m[1] || okF(m[1])))
    return { k: 'raiseall', f: m[1] || 'card', to: /hand/.test(m[2]) ? 'hand' : 'bf', tap: !!m[3] };
  if (r('(?:~|it) deals (\\d+) damage to each of up to (two|three|four) (?:other )?target creatures(?: and\\/or planeswalkers)?'))
    return { k: 'dmg', n: +m[1], t: 'cre', q: num(m[2]), o: 1 };
  if (r(`${TG} can't block this turn`)) return { k: 'pump', p: 0, t: 0, kw: ['NoBlock'], tg: mkTg(m, 1) };
  if (r('the ring tempts you')) return { k: 'ring' };
  if (r('put (a|an|two|three|\\d+) \\+1/\\+1 counters? on each (other )?([\\w ]+?)(?: on the battlefield)?') && okF(sing(m[3])))
    return { k: 'plusall', n: num(m[1]), f: sing(m[3]), o: !!m[2] };
  if (r('discard any number of cards, then draw that many cards')) return { k: 'loot' };
  if (r('(?:~|it|that creature|target creature you control) becomes? prepared'))
    return /target/.test(t)
      ? { k: 'prep', tg: { q: 1, f: 'creature', w: ' you control' } }
      : { k: 'prep', ...(/that/.test(t) ? { evc: 1 } : {}) };
  if (r(`assimilate ${TG}`)) return { k: 'assim', tg: mkTg(m, 1) };
  if (r('assimilate that card')) return { k: 'assim', last: 1 };
  if (
    r('(?:you may )?copy (?:it|that spell)(?:, then you may choose new targets for the copy)?') ||
    r('you may choose new targets for (?:the copy|that copy)')
  )
    return /^(you may )?copy/i.test(t) ? { k: 'cpsp' } : { k: 'nada' };
  if (
    r(
      'the owner of target (permanent|nonland permanent|creature|artifact|enchantment) shuffles it into their library, then (reveals the top card of their library|draws two cards)',
    )
  )
    return { k: 'warp', d: /draws/.test(m[2]) ? 2 : 0, tg: { q: 1, f: m[1] } };
  if (r("if it's a permanent card, they put it onto the battlefield")) return { k: 'nada' };
  if (r("(?:its|that creature's) controller manifests the top card of their library")) return { k: 'mani', ctl: 1, n: 1 };
  if (r('manifest dread')) return { k: 'mani', n: 1, dr: 1 };
  if (r('manifest the top (card|two cards|three cards) of your library'))
    return { k: 'mani', n: /^card/.test(m[1]) ? 1 : num(m[1].split(' ')[0]) };
  if (r('each player (?:puts a vow counter on|chooses) a creature they control and sacrifices the rest')) return { k: 'keep1' };
  if (/^each of those creatures can't attack you/i.test(t)) return { k: 'nada' };
  if (r(`${TG} phases out`)) return { k: 'phase', tg: mkTg(m, 1) };
  if (r('(?:~|it) phases out')) return { k: 'phase', self: 1 };
  if (r('(.+?) you control phase out') && okF(sing(m[1]).toLowerCase())) return { k: 'phase', all: sing(m[1]).toLowerCase() };
  if (r('create twice (\\d+) (.+)')) {
    const q = clause0(`create ${2 * m[1]} ${m[2]}`);
    return q;
  }
  if (r('create (a|an|two|three|\\d+) ([\\w ,-]+?) creature tokens? with "(~\'s power and toughness are each equal to .+?)"'))
    return {
      k: 'tok',
      q: num(m[1]) || 1,
      p: '*/*',
      n:
        m[2]
          .split(' ')
          .filter((x) => /^[A-Z]/.test(x))
          .join(' ') || 'Ficha',
      kw: [],
      art: /artifact/.test(m[2]),
      tx: m[3].replace(/~/g, 'This creature').replace(/\.?$/, '.'),
    };
  if (r('put up to (two|three|\\d+) land cards from your hand onto the battlefield( tapped)?'))
    return { k: 'hlandn', q: num(m[1]), tap: !!m[2] };
  if (
    r("return (it|that card|that creature) to the battlefield(?: tapped)? under (?:your|its owner's) control") ||
    r("return (it|that card) to its owner's hand")
  )
    return { k: 'retev', h: /hand/.test(t) ? 1 : 0, me: /your control/.test(t) ? 1 : 0, tap: / tapped/.test(t) ? 1 : 0 };
  if (r('discover that many')) return null;
  if (r('you lose the game')) return { k: 'losegame' };
  if (r('you win the game')) return { k: 'wingame' };
  if (
    r(
      '(?:target (opponent|player)) (?:reveals their hand|reveals their hand and you choose a nonland card from it)(?:\\. that player discards that card)?',
    )
  )
    return null;
  if (r('cascade')) return { k: 'disco', casc: 1 };
  if (r('discover (\\d+)')) return { k: 'disco', n: +m[1] };
  if (r('germ')) return { k: 'germ' };
  if (r('amass (?:(\\w+) )?(\\d+)')) return { k: 'amass', y: m[1] ? sing(m[1]) : 'Zombie', n: +m[2] };
  if (r('bolster (\\d+)')) return { k: 'bolster', n: +m[1] };
  if (
    r(
      "return ~ to the battlefield( tapped)?(?: under (its owner's|your) control)?(?: with (?:a|an) ([+-])1/[+-]1 counter on it)?",
    )
  )
    return { k: 'ret', tap: !!m[1], me: m[2] === 'your', pp: m[3] ? (m[3] === '+' ? 1 : -1) : 0 };
  if (r('defending player sacrifices (an?|one|two|three|\\d) (.+?)(?: of their choice)?') && okF(sing(m[2])))
    return { k: 'onsac', n: num(m[1]), f: sing(m[2]) };
  if (r('after this (?:main |combat )?phase, there is an additional combat phase(?: followed by an additional main phase)?'))
    return { k: 'xc' };
  if (r('untap (?:all attacking creatures|all creatures that attacked this turn|all other attacking creatures)'))
    return { k: 'utatt', o: /other/.test(t) };
  if (r(`exile the top ${NU} cards of your library(?: face down)?`) && num(m[1]) > 1) return { k: 'impulse', q: num(m[1]) };
  if (
    r(
      '(?:until end of turn, |until the end of your next turn, |until your next end step, )?you may play (?:those cards|them|cards exiled this way|one of those cards)(?: this turn| until end of turn| until the end of your next turn| until your next end step)?',
    )
  )
    return { k: 'nada' };
  if (r('add an additional ((?:\\{[WUBRGC]\\})+)')) return { k: 'add', c: m[1].match(/[WUBRGC]/g) };
  if (r('add (?:one mana|an additional one mana) of any (?:type|color) that land produced')) return { k: 'addany', n: 1 };
  if (r(`gain control of ${TG}(?: for as long as you control ~)?`)) return { k: 'steal', perm: 1, tg: mkTg(m, 1) };
  if (
    r('for each opponent, (exile|destroy|goad|tap|gain control of) up to one (?:other )?target (.+?) that player controls(.*)')
  ) {
    const q = clause0(`${m[1]} up to one target ${m[2]} an opponent controls${m[3]}`);
    return q?.tg ? { ...q, fe: 1 } : null;
  }
  if (r("(?:its|that creature's|that permanent's) controller investigates")) return { k: 'tok', q: 1, n: 'Clue', ctl: true };
  if ((m = t.match(/^each player creates (.+)$/i))) {
    const q = clause0('create ' + m[1]);
    return q?.k === 'tok' ? { ...q, evr: 1 } : null;
  }
  if (r('each (opponent|player|other player) sacrifices (two|three|four|five|six) (.+?)(?: of their choice)?') && okF(sing(m[3])))
    return { k: 'edict', all: m[1] === 'player', f: sing(m[3]), n: num(m[2]) };
  if (r('all (.*?)creatures get ([+-]\\d+)/([+-]\\d+) until end of turn') && m[1] && okF(m[1] + 'creature'))
    return { k: 'pump', p: +m[2], t: +m[3], kw: [], every: 1, ef: m[1] + 'creature' };
  if (r("goad all creatures (?:you don't control|your opponents control)")) return { k: 'goadall' };
  if (r('populate')) return { k: 'popu' };
  if (r("(?:it|he|she|~) (?:can't be blocked|gains? (?:menace|haste|trample)) this turn"))
    return { k: 'pump', p: 0, t: 0, kw: ['Unblockable'], self: 1 };
  if (r('exile an? card from (?:a|any) graveyard')) return { k: 'gy1', pl: 0 };
  if (
    r(
      '(?:~|it) deals (\\d+) damage to each (non[\\w-]+ )?creature(?: without flying)?(?: and each (?:opponent|planeswalker|player))?',
    )
  )
    return {
      k: 'dmgall',
      n: +m[1],
      nf: /without/.test(t),
      nt: m[2]?.trim(),
      plr: /each player/.test(t),
      opx: /each opponent/.test(t),
    };
  if (
    r(
      "(?:~|it) deals (\\d+) damage to (?:target|up to one target) (?:creature|creature or planeswalker) (?:an opponent controls|you don't control)",
    )
  )
    return { k: 'dmg', n: +m[1], t: 'cre', foe: 1 };
  if (
    r('put (?:a|an|up to one) (.+?) card( with mana value \\d+ or less)? from your hand onto the battlefield( tapped)?') &&
    okF(m[1])
  )
    return { k: 'hland', f: m[1] + (m[2] || ''), tap: !!m[3] };
  if (r('each other player sacrifices an? (.+?)(?: of their choice)?') && okF(m[1])) return { k: 'edict', all: false, f: m[1] };
  if (r('(?:target player|target opponent) sacrifices an? (.+?)(?: of their choice)?') && okF(m[1]))
    return { k: 'tedict', pl: 1, opp: 1, f: m[1] };
  if (r('(?:target player|target opponent) discards (a|two|three) cards?')) return { k: 'tdisc', pl: 1, opp: 1, n: num(m[1]) };
  if (r('target player mills (\\w+) cards?') && num(m[1]) > 0) return { k: 'tmill', pl: 1, opp: 1, n: num(m[1]) };
  if (r('each player loses (\\d+) life') || r('each player gains (\\d+) life'))
    return { k: /gains/.test(t) ? 'allg' : 'opp', n: +m[1], me: 1 };
  if (r('target player gains (\\d+) life')) return { k: 'tgain', pl: 1, me: 1, n: +m[1] };
  if (r("until your next turn, creatures can't attack you")) return null;
  if (r('put (a|one|two|three|X) loyalty counters? on ~')) return { k: 'ctr', n: num(m[1]) || 1 };
  if (r('exile that card from your graveyard')) return null;
  if (r('(?:he|she|it|~) explores')) return { k: 'expl' };
  if (r('transform ~')) return { k: 'flipme' };
  if (r('tap (?:that creature|it) and put (?:a|two|three) stun counters? on it')) return null;
  if (r('put (a|two|three) stun counters? on (?:it|that creature|that permanent)')) return { k: 'stun', n: num(m[1]) };
  if (r("(?:it|that creature|that permanent) doesn't untap during its controller's next untap step")) return { k: 'stun', n: 1 };
  if (
    r(
      `create (a|an|one|two|three|four|five|six|X|\\d+) (tapped )?(\\d+)/(\\d+) ([\\w ,-]+?) creature tokens?(?: with ([\\w ,]+?))?(?: and| with|\\.? (?:it has|they have))? "(.+?)"(?: and "(.+?)")?`,
    )
  ) {
    const kw = kwl(m[6]).filter((x) => KWS.includes(x));
    if (num(m[1]) > 0 || /^(a|an|one)$/.test(m[1]))
      return {
        k: 'tok',
        q: num(m[1]) || 1,
        tap: !!m[2],
        p: m[3] + '/' + m[4],
        n:
          m[5]
            .split(' ')
            .filter((x) => /^[A-Z]/.test(x))
            .join(' ') || 'Ficha',
        kw: kw.map(cap),
        art: /artifact/.test(m[5]),
        ench: /enchantment/.test(m[5]),
        tx: [m[7], m[8]]
          .filter(Boolean)
          .map((z) => z.replace(/~/g, 'This creature').replace(/\.?$/, '.'))
          .join('\n'),
      };
  }
  if (r('each player (?:shuffles their hand and graveyard into their library|discards their hand), then draws seven cards'))
    return { k: 'wheel', sh: /shuffles/.test(t) };
  if (
    r(
      "target creature you control deals damage equal to its power to target (creature|creature or planeswalker) (?:you don't control|an opponent controls)",
    )
  )
    return { k: 'bite', tg: { q: 1, f: 'creature', w: ' you control' } };
  if (r("(?:(target creature you control)|~|it) fights (up to one )?target creature (?:you don't control|an opponent controls)"))
    return { k: 'bite', fight: 1, self: !m[1], o: !!m[2], tg: { q: 1, f: 'creature', w: ' you control' } };
  /* cartas e zonas */
  if (r('(scry|surveil) (\\d+|X)') && m[2] !== 'X') return { k: 'look', w: m[1].toLowerCase(), n: +m[2] };
  if (r(`mill ${NU} cards?`)) return { k: 'mill', n: num(m[1]) };
  if (r(`each player mills ${NU} cards?`)) return { k: 'millall', n: num(m[1]) };
  if (r(`discard ${NU} cards?`)) return { k: 'disc', n: num(m[1]) };
  if (r(`discard your hand`)) return { k: 'dhand' };
  if (r('each (opponent|player|other player) discards a card')) return { k: 'edisc', all: m[1] === 'player' };
  if (r('each (opponent|player|other player) sacrifices an? (.+?)(?: of their choice)?') && okF(m[2]))
    return { k: 'edict', all: m[1] === 'player', f: m[2] };
  if (r('sacrifice an? (.+)') && okF(m[1])) return { k: 'sacme', f: m[1] };
  if (r('sacrifice another (.+)') && okF(m[1])) return { k: 'sacme', f: m[1], o: 1 };
  if (r('(sacrifice|exile) ~')) return { k: m[1].toLowerCase() === 'exile' ? 'exself' : 'sacself' };
  if (r('put (?:a|an|one) land card from your hand onto the battlefield( tapped)?')) return { k: 'hland', tap: !!m[1] };
  if (r('(?:you may )?play an additional land this turn') || r('you may play an additional land this turn'))
    return { k: 'xland' };
  if (r('exile the top card of your library')) return { k: 'impulse' };
  if (
    r(
      '(?:until end of turn, |until the end of your next turn, )?you may play (?:that card|it)(?: this turn| until end of turn| until the end of your next turn)?',
    )
  )
    return { k: 'nada' };
  if (
    r(
      'search your library for up to two basic land cards, reveal those cards, put one onto the battlefield tapped and the other into your hand',
    )
  )
    return { k: 'search', n: 2, f: 'basic land', cult: 1 };
  if (
    r(
      'search your library for (a|an|one|up to (one|two|three|four)|two|three) (.*?) ?cards?(?: with different names)?(?:,| and)(?: reveal (?:it|them|that card|those cards),?)?(?: and)? put (?:it|them|that card|those cards) (onto the battlefield( tapped)?|into your hand|into your graveyard)',
    )
  ) {
    const f = m[3].replace(/, (?=\w)/g, ' or ').replace(/ or or /g, ' or ');
    if (f && !okF(f)) return null;
    return {
      k: 'search',
      n: m[2] ? num(m[2]) : num(m[1]),
      f,
      to: /hand/.test(m[4]) ? 'hand' : /grave/.test(m[4]) ? 'gy' : 'bf',
      tap: !!m[5],
    };
  }
  if (r('shuffle(?: your library)?')) return { k: 'shuf' };
  if (
    r(
      '(return|put) (?:(up to) )?(?:(one|two|three) )?(?:another |other )?target (.*?) ?cards?( with mana value \\d+ or less)? from your graveyard (to your hand|to the battlefield|onto the battlefield|on top of your library)( tapped)?(?: under your control)?',
    ) &&
    (!m[4] || okF(m[4]))
  )
    return {
      k: 'raise',
      o: !!m[2],
      n: m[3] ? num(m[3]) : 1,
      f: (m[4] || 'card') + (m[5] || ''),
      to: /hand/.test(m[6]) ? 'hand' : /library/.test(m[6]) ? 'lib' : 'bf',
      tap: !!m[7],
    };
  if (r("exile (?:all cards from )?target (?:player|opponent)'s graveyard")) return { k: 'gyex', pl: 1 };
  if (r('exile all graveyards')) return { k: 'gyexall' };
  /* fichas */
  if (r('investigate')) return { k: 'tok', q: 1, n: 'Clue' };
  if (r(`create ${NU} (tapped )?(Treasure|Food|Clue|Blood|Map|Gold|Powerstone|Junk|Mutagen|Vibranium|Lander|Incubator) tokens?`))
    return { k: 'tok', q: num(m[1]), tap: !!m[2], n: m[3] };
  if (
    r(
      `create ${NU} (tapped )?(?:and attacking )?(\\d+)/(\\d+) ([\\w ,-]+?) creature tokens?(?: named [\\w ]+)?(?: with ([\\w ,]+?))?`,
    )
  ) {
    const kw = kwl(m[6]).filter(okKw);
    if (kw.length !== kwl(m[6]).length) return null;
    return {
      k: 'tok',
      q: num(m[1]),
      tap: !!m[2],
      p: m[3] + '/' + m[4],
      n:
        m[5]
          .split(' ')
          .filter((x) => /^[A-Z]/.test(x))
          .join(' ') || 'Ficha',
      kw: kw.map(cap),
      art: /artifact/.test(m[5]),
      ench: /enchantment/.test(m[5]),
    };
  }
  if (r(`create ${NU} (tapped )?tokens? that(?:'s a copy|'re copies|s a copy) of (~|${TG})`))
    return m[3] === '~'
      ? { k: 'copy', q: num(m[1]), tap: !!m[2], self: 1 }
      : { k: 'copy', cq: num(m[1]), tap: !!m[2], tg: mkTg(m, 4) };
  if (
    r('(?:it|they|that token|those tokens|that creature) (?:gains?|has|have) ([\\w ,]+?)(?: until end of turn)?') &&
    kwl(m[1]).every(okKw)
  )
    return { k: 'lastkw', kw: kwl(m[1]).map(cap) };
  if ((m = t.match(/^(?:its|that creature's|that permanent's) controller (creates .+)$/i))) {
    const q = clause(m[1].replace(/^creates/i, 'create'));
    return q?.k === 'tok' ? { ...q, ctl: true } : null;
  }
  /* marcadores */
  if (r(`put (?:a|an) (${KWS.join('|')}|shield) counter on (?:${TG}|(~|it|that creature))`))
    return m[7]
      ? { k: 'kwc', w: cap(m[1]), ...(m[7] === 'that creature' ? { evc: 1 } : { self: 1 }) }
      : { k: 'kwc', w: cap(m[1]), tg: mkTg(m, 2) };
  if (r(`put (?:a|an) (${KWS.join('|')}) counter on each (.+?) you control`) && okF(m[2]))
    return { k: 'kwc', w: cap(m[1]), all: m[2] };
  if (r(`put ${NU} \\+1/\\+1 counters? on (~|it|that creature|each (?!of )(?:other )?(.+?) you control)`)) {
    if (/^each/i.test(m[2]) && !okF(m[3])) return null;
    return {
      k: 'plus',
      n: num(m[1]),
      ...(/^each/i.test(m[2]) ? { all: m[3], o: /other/.test(m[2]) } : /that/.test(m[2]) ? { evc: 1 } : { self: 1 }),
    };
  }
  if (r(`put ${NU} \\+1/\\+1 counters? on (?:each of )?${TG}(?: each)?`)) return { k: 'plus', n: num(m[1]), tg: mkTg(m, 2) };
  if (r(`support ${NU}`)) return { k: 'plus', n: 1, tg: { o: true, q: num(m[1]), x: true, f: 'creature' } };
  if (r(`put ${NU} ([a-z-]+) counters? on (~|it)`)) return { k: 'ctr', n: num(m[1]) };
  if (r(`remove ${NU} ([a-z-]+) counters? from ~`)) return { k: 'ctr', n: -num(m[1]) };
  if (r('proliferate')) return { k: 'prolif' };
  if (r('you become the monarch') || r('become the monarch')) return { k: 'mon' };
  if (r('get ((?:\\{E\\})+)\\s*')) return { k: 'energy', n: m[1].length / 3 };
  if (r('you get an experience counter') || r('get an experience counter')) return { k: 'xp' };
  /* remoção e combate */
  if (r(`exile ${TG} until ~ leaves the battlefield`)) return { k: 'exile', hold: true, tg: mkTg(m, 1) };
  if (
    r(
      "(destroy|exile|tap|untap|return) all (.*?)(tapped |attacking |nontoken |other )?(creatures?|artifacts|enchantments|permanents|nonland permanents|artifacts and enchantments|creatures and planeswalkers|planeswalkers|lands|[A-Z]\\w+s)( with (?:mana value|power|toughness) \\d+ or (?:less|greater)| without flying)?( you control| your opponents control| you don't control)?( to (?:their|its) owners?'?s? hands?)?",
    )
  ) {
    let f =
      ((m[2] || '') + (m[3] || '').replace('other ', '') + m[4]).replace(/(\w+)s and (\w+)s$/, '$1 or $2').replace(/s$/, '') +
      (/ with/.test(m[5] || '') ? m[5] : '');
    if (!okF(f) || (m[1].toLowerCase() === 'return' && !m[7])) return null;
    return { k: 'mass', a: m[1].toLowerCase(), f, o: /other/.test(m[3] || ''), w: m[6] || '', nf: /without/.test(m[5] || '') };
  }
  if (r('each player sacrifices all (.+?) they control') && okF(sing(m[1])))
    return { k: 'mass', a: 'sacrifice', f: sing(m[1]), w: '', o: false };
  if (r(`(destroy|exile|tap|untap|goad) ${TG}`)) {
    const g = mkTg(m, 2);
    return { k: m[1].toLowerCase(), tg: g };
  }
  if (r(`return ${TG} to (?:its owner\'s hand|their owners\' hands?)`)) return { k: 'bounce', tg: mkTg(m, 1) };
  if (r("return (an?|another) (.+?) you control to its owner's hand") && okF(m[2]))
    return { k: 'bounce', tg: { o: false, q: 1, x: m[1] === 'another', f: m[2], w: ' you control', nt: 1 } };
  if (r("return ~ to its owner's hand")) return { k: 'bself' };
  if (r(`put ${TG} on (?:top|the bottom) of its owner\'s library`))
    return { k: /top/.test(t) ? 'totop' : 'tobot', tg: mkTg(m, 1) };
  if (r('untap (?:~|it)')) return { k: 'utself' };
  if (r('tap (?:~|it)')) return { k: 'tself' };
  if (r(`untap up to ${NU} lands`)) return { k: 'utl', n: num(m[1]) };
  if (r("(?:it|they) (?:can't be regenerated|doesn't untap during its controller's next untap step)")) return { k: 'nada' };
  if (
    r(
      'counter target (|noncreature |creature |instant or sorcery |activated or triggered |artifact or enchantment |creature or planeswalker |spell, activated ability, or triggered )(?:spell|ability)(?: an opponent controls)?',
    )
  )
    return { k: 'counter' };
  if (
    r(
      `(?:${TG}|(.+?) you control|(~|it)) (?:each )?(?:gets? ([+-]\\d+)/([+-]\\d+))?(?:,? and )?(?:gains? ([\\w ,]+?))? until end of turn`,
    ) &&
    (m[8] || m[10])
  ) {
    const kw = kwl(m[10]);
    if (kw.some((x) => !okKw(x))) return null;
    const b = { k: 'pump', p: +(m[8] || 0), t: +(m[9] || 0), kw: kw.map(cap) };
    if (m[7]) return { ...b, self: 1 };
    if (m[6]) {
      const z = m[6].match(/^(other |each other |each )?(.+)$/i),
        f = sing(z[2])
          .replace(/^Creature$/, 'creature')
          .replace(/^Permanent$/, 'permanent');
      return okF(f) ? { ...b, all: f, o: /other/i.test(z[1] || '') } : null;
    }
    return { ...b, tg: mkTg(m, 1) };
  }
  if (r('all creatures get (-\\d+)/(-\\d+) until end of turn')) return { k: 'pump', p: +m[1], t: +m[2], kw: [], every: 1 };
  if (r('creatures your opponents control get (-\\d+)/(-\\d+) until end of turn'))
    return { k: 'pump', p: +m[1], t: +m[2], kw: [], every: 1, op: 1 };
  return null;
}
function sents(t) {
  const o = [];
  let b = '';
  for (const x of t.split(/(?<=\.) /)) {
    b += (b ? ' ' : '') + x;
    o.push(b.replace(/\.$/, ''));
    b = '';
  }
  return o;
}
const okCnd = (t) => {
  let m;
  if (
    (m = t.match(
      /^you control (?:an?|another|two or more|three or more|four or more|five or more|six or more|seven or more|eight or more|\w+ or more other) (.+)$/,
    )) &&
    okF(m[1])
  )
    return true;
  return /^(you control your commander|you control a commander|you're the monarch|an opponent (?:has more life than you|controls more (?:creatures|lands) than you|has more cards in hand than you)|you gained life this turn|a creature died this turn|you attacked(?: with a creature)? this turn|you have (?:\d+ or (?:more|less) life|no cards in hand|\w+ or more cards in hand)|it's (?:not )?your turn|~ is (?:un)?tapped)$/.test(
    t,
  );
};
const PM = new Map();
function plan(tx, part) {
  const k = (part ? 1 : 0) + tx;
  if (PM.has(k)) return PM.get(k);
  let r = okP(tx) ? planX(tx, false) : null;
  if (r?.gen && /\. \S| and |, then /.test(tx) && !(r.may && !/\. (?!If you do|When you do)\S/.test(tx)))
    r = plan2(tx, false) || r;
  r = r || plan2(tx, false) || (part ? plan2(tx, true) || planX(tx, true) : null);
  PM.set(k, r);
  return r;
}
/* textos que o leitor antigo simplificava demais */
function okP(t) {
  const z = t.trim();
  if (/^(?:then )?if .+?, .+ and .+\./i.test(z) && !/\bIf you do\b/.test(z) && plan2(t, false)) return false;
  if (/\bX\b.*\bX\b.*where X is/.test(z) && plan2(t, false)) return false;
  if (/\. (?:Then )?(?:if|otherwise|you may)\b/i.test(z) && !/\. If you do, /.test(z) && plan2(t, false)) return false;
  if (/^you may /i.test(z) && /\. (?!If you do|When you do|Put the rest)/.test(z) && plan2(t, false)) return false;
  return true;
}
function planX(tx, part) {
  let t = tx
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/\bone or two target/gi, 'up to two target')
      .replace(/\bany number of target/gi, 'up to six target')
      .replace(/ creature tokens?\. (?:It has|They have) "/g, ' creature token with "')
      .replace(/\bIf (\d+) is (\d+) or more, ([^.]+)\./g, (z, a, b, c) => (+a >= +b ? c[0].toUpperCase() + c.slice(1) + '.' : ''))
      .trim()
      .replace(/^(.+?) instead\.$/, '$1.'),
    may = false,
    pc = null,
    m;
  if (/^choose (one|two|any|up)/i.test(t)) return null;
  if ((m = t.match(/^you may pay ((?:\{[^}]+\})+)\. If you do, (.+)$/i))) {
    pc = m[1];
    may = true;
    t = m[2];
  } else if ((m = t.match(/^you may discard a card\. If you do, (.+)$/i))) {
    const q = plan(m[1], part);
    if (!q || q.some(needs)) return null;
    const o = [{ k: 'disc', n: 1, then: [...q] }];
    o.may = true;
    return o;
  } else if (
    (m = t.match(
      new RegExp(
        `^(?:you may )?exile ${TG}\\. (?:Then )?return (?:that card|it|those cards|them) to the battlefield under (?:its|their) owners?'s? control( at the beginning of the next end step)?\\.?$`,
        'i',
      ),
    ))
  ) {
    const g = mkTg(m, 1);
    if (!FN(g.f)) return null;
    const o = [{ k: 'blink', tg: g, end: !!m[6] }];
    o.may = /^you may/i.test(t);
    return o;
  } else if (
    (m = t.match(
      /^(you may )?(?:look at|reveal) the top card of your library\. If (?:it's|that card is) an? (.+?) card, (you may )?(?:reveal (?:it|that card) and )?put (?:it|that card) (into your hand|onto the battlefield)( tapped)?\.?$/i,
    )) &&
    okF(m[2])
  )
    return Object.assign(
      [{ k: 'dig', n: 1, q: 1, f: m[2], o: 1, to: /hand/.test(m[4]) ? 'hand' : 'bf', tap: !!m[5], rest: 'top' }],
      { may: !!m[1] },
    );
  else if (
    (m = t
      .replace(
        /^mill (\w+) cards\. (You may put .+?)( into your hand| onto the battlefield)( tapped)?\.?$/i,
        'look at the top $1 cards of your library. $2$3$4. Put the rest into your graveyard.',
      )
      .replace(/^reveal the top/i, 'look at the top')
      .match(
        /^(?:you may )?look at the top (\w+) cards of your library(?:\.|, then) (?:(You may) )?(?:reveal |put )(a|an|one|two|up to one|up to two|any number of)(?: of (?:them|those cards))? ?(.*?) ?(?:cards? )?(?:from among them )?(?:and put (?:it|them|that card) |cards? )?(into your hand|onto the battlefield)( tapped)?(?:\.| and) (?:Put )?(?:the rest|the other|the other cards?)(?: of the revealed cards| back)? (on the bottom of your library|into your graveyard|on the bottom)(?: of your library)?(?: in (?:a random|any) order)?\.?(.*)$/i,
      ))
  ) {
    const f = m[4].replace(/ ?cards?$/, '').trim(),
      n = num(m[1]);
    if (!(n > 0) || (f && !okF(f))) return null;
    const rest = m[8].trim();
    let af = [];
    if (rest) {
      af = plan(rest, part);
      if (!af || af.may) return null;
    }
    const q = /any/.test(m[3]) ? n : /two/.test(m[3]) ? 2 : 1;
    return Object.assign(
      [
        {
          k: 'dig',
          n,
          f,
          q,
          o: !!m[2] || /up to|any/.test(m[3]),
          to: /hand/.test(m[5]) ? 'hand' : 'bf',
          tap: !!m[6],
          rest: /grave/.test(m[7]) ? 'gy' : 'lib',
          sec: !f,
        },
        ...af,
      ],
      { may: /^you may look/i.test(t) },
    );
  } else if ((m = t.match(/^you may draw a card\. If you do, discard a card\.?$/i))) {
    const o = [
      { k: 'draw', n: 1 },
      { k: 'disc', n: 1, then: [] },
    ];
    o.may = true;
    return o;
  } else if ((m = t.match(/^you may sacrifice (an?|another) (.+?)\. If you do, (.+)$/i)) && okF(m[2])) {
    const q = plan(m[3], part);
    if (!q) return null;
    const o = [{ k: 'sacme', f: m[2], o: m[1] === 'another', must: 1 }, ...q];
    o.may = true;
    return o;
  } else if ((m = t.match(/^(?:sacrifice|return) (?:~|it)(?: to its owner's hand)? unless you pay ((?:\{[^}]+\})+)\.?$/i))) {
    return Object.assign([{ k: 'unless', m: m[1], b: /return/i.test(t) }], {});
  } else if (
    (m = t.match(/^you may (?!pay|sacrifice|discard|cast|play|look|reveal)(.+?)\. If you do, (.+)$/i)) &&
    (() => {
      const a = plan(m[1] + '.', part),
        b = a && !a.some(needs) && plan(m[2], part);
      if (!b) return false;
      m.o = [...a, ...b];
      return true;
    })()
  ) {
    m.o.may = true;
    return m.o;
  } else if ((m = t.match(/^you may (?!cast|play|reveal|have|look|reselect|move)/i))) {
    may = true;
    t = t.slice(m[0].length);
  }
  const ok = (c) => {
    if (/^can't be blocked/.test(c) && o.some((s) => s.tg || s.ref)) c = 'that creature ' + c;
    let cd = null,
      z;
    c = c.trim().replace(/\.$/, '');
    if ((z = c.match(/^(?:then )?if ([^,]+), (.+)$/i)) && okCnd(z[1])) {
      cd = z[1];
      c = z[2].replace(/ instead$/, '');
    } else if ((z = c.match(/^(.+?) if ((?:you|it's|an opponent|a creature) .+)$/)) && okCnd(z[2])) {
      cd = z[2];
      c = z[1];
    }
    let s = clause(c);
    if (s && cd) s = { ...s, if: cd };
    return s && !(s.tg && !FN(s.tg.f)) ? s : null;
  };
  let o = [],
    miss = false;
  for (let z of sents(t).flatMap((z) => {
    const q = z.match(/^(.*\bX\b.*?),? and (.*\bX\b.*), where X is (.+)$/);
    return q && !/^(creatures|target|~|it)\b.* (gets?|gains?)/i.test(z)
      ? [`${q[1]}, where X is ${q[3]}`, `${q[2].replace(/^you /, '')}, where X is ${q[3]}`]
      : [z];
  })) {
    if (o.some((s) => s.tg || s.ref))
      z = z
        .replace(/^it (gets?|gains?|doesn't|can't be blocked)\b/i, 'that creature $1')
        .replace(/(counters? on|^then untap|^untap|^tap) it\b/i, '$1 that creature');
    z = z.replace(/,? then shuffle(?: your library)?$/i, (x) => (/search/i.test(z) ? '' : x));
    let z2 = z.match(/^you may (?!play|cast)(.+)$/i);
    const w = ok(z) || (z2 && o.length ? ok(z2[1]) : null);
    if (w) {
      o.push(w);
      continue;
    }
    for (const c of z.split(
      /,? then |,? and (?=it can't|that creature|~ )| and (?=can't be blocked)|, (?=you gain |you draw |draw |gain |create |discard |lose |mill |scry )|,? and (?=(?:you |each |put |create |draws? |gains? |loses? |scry |surveil |investigate|discards? |it deals |~ deals |tap |untap |sacrifice |proliferate|mill ))/i,
    )) {
      const s = ok(c);
      if (s) o.push(s);
      else miss = true;
    }
  }
  if (!o.length || (miss && !part)) return null;
  o = o.flatMap((s) =>
    s.fe
      ? [0, 1, 2].map((k) => ({ ...s, fk: k }))
      : s.k === 'dmg' && s.q > 1
        ? Array(s.q).fill({ ...s, q: 0 })
        : s.tg?.q > 1
          ? Array(s.tg.q).fill({ ...s, tg: { ...s.tg, q: 1 } })
          : [s],
  );
  const k = o.findIndex((s) => /^(disc|look|sacme)$/.test(s.k) && !s.must);
  if (k >= 0 && k < o.length - 1 && !o.slice(k + 1).some(needs)) o = [...o.slice(0, k), { ...o[k], then: o.slice(k + 1) }];
  o.may = may;
  o.pc = pc;
  o.miss = miss;
  o.gen = 1;
  return o;
}
const needs = (s) =>
  !!(
    s.tg ||
    s.k === 'digo' ||
    s.k === 'hlandn' ||
    pickC(s) ||
    s.k === 'dig' ||
    s.k === 'gy1' ||
    s.pl ||
    s.k === 'dmg' ||
    s.k === 'search' ||
    s.k === 'raise' ||
    s.k === 'hland' ||
    s.must ||
    s.k === 'unless' ||
    s.k === 'addany'
  );
const modal = (tx) => {
  const m = tx
    .trim()
    .replace(/^Escalate[^•]*?(?=Choose)/, '')
    .match(
      /^Choose (one|two|three|one or both|one or more|any number|up to one|up to two)(?= at random —|)(?: at random)?(?:\. If you control a commander as you cast ~, you may choose both instead\.| that hasn't been chosen(?: this turn)?)? (?:— )?(•.+)$/i,
    );
  if (m && /choose both instead/.test(tx))
    return {
      n: S?.pl?.[S.view]?.bf.some((b) => C(b)?.cmd) ? 2 : 1,
      min: 1,
      l: m[2]
        .split('•')
        .map((x) => x.trim())
        .filter(Boolean),
    };
  return m
    ? {
        n: { one: 1, two: 2, three: 3, 'up to one': 1, 'up to two': 2, 'one or both': 2 }[m[1].toLowerCase()] || 9,
        min: { two: 2, three: 3 }[m[1].toLowerCase()] || 1,
        l: m[2]
          .split('•')
          .map((x) => x.trim())
          .filter(Boolean),
      }
    : null;
};
function count(i, c, u) {
  const s = c.tr ? C(c.src) || c : c;
  if (u.a2) return amt(i, c, u.a2);
  if (u.f) return P(i).bf.filter((id) => (!u.o || id !== c.src) && filt(u.f, C(id))).length;
  if (u.all) return S.pl.reduce((a, p) => a + p.bf.filter((id) => filt(u.all, C(id))).length, 0);
  if (u.pow) return c.lki?.p ?? pow(s);
  if (u.evp) return C(c.ev) ? pow(C(c.ev)) : 0;
  if (u.evt) return C(c.ev) ? tou(C(c.ev)) : 0;
  if (u.gp)
    return Math.max(
      0,
      ...P(i)
        .bf.map(C)
        .filter((b) => is(b, 'Creature'))
        .map(pow),
    );
  if (u.amt) return c.cnt ?? c.sum ?? c.amt ?? 0;
  if (u.hand) return P(i).hand.length;
  if (u.cnt) return c.cnt || 0;
  if (u.ltv) return c.lt?.v || 0;
  if (u.lib) return P(i).lib.length;
  if (u.lf) return Math.max(0, P(i).life);
  if (u.oa) return P(i).oa || 0;
  if (u.op) return foes(i).length;
  if (u.aty) return Object.values(S.att || {}).filter((z) => z === i).length;
  if (u.gn) return P(i).gn || 0;
  if (u.gy) return P(i).gy.filter((z) => filt(u.gy, C(z))).length;
  if (u.tou) return c.lki?.t ?? tou(s);
  if (u.fo) return foes(i).reduce((a, j) => a + P(j).bf.filter((z) => filt(u.fo, C(z))).length, 0);
  if (u.ct) return (s.ct || 0) + (s.pp || 0);
  return 1;
}
function legal(i, s, c) {
  const g = s.tg,
    o = [],
    ft = s.fk != null ? (s.fk === -1 ? i : (foes(i)[s.fk] ?? -1)) : g.on === 'on' ? c.on : g.on === 'def' ? defOf(c) : null;
  CHO = C(c.src)?.cho || c.cho;
  S.pl.forEach((p, j) => {
    if (p.out || (ft != null && j !== ft)) return;
    for (const id of p.bf) {
      const b = C(id),
        ally = j === i;
      if (g.w === ' you control' && !ally) continue;
      if (/opponent|don't/.test(g.w || '') && P(j).team === P(i).team) continue;
      if (g.x && id === c.src) continue;
      if (!g.nt && prot(b, c)) continue;
      if (!g.nt && ((!ally && has(b, 'Hexproof')) || has(b, 'Shroud'))) continue;
      if (filt(g.f, b)) o.push(id);
    }
  });
  return o;
}
const bad = (s) =>
  (s.k === 'v2' && (NEG.test(s.v) || s.a?.w === '-1/-1' || s.a?.p < 0 || s.a?.t < 0)) ||
  /^(destroy|exile|bounce|tap|dmg|totop|tobot|goad|steal|assim|warp)$/.test(s.k) ||
  s.neg ||
  (s.k === 'pump' && (s.p < 0 || s.t < 0));
const val = (id) => {
  const b = C(id);
  return pow(b) + D(b).v + (b.cmd ? 2 : 0);
};
const gyL = (i, s) => (s.g ? S.pl.flatMap((p, j) => (p.out || (s.g === 'o' && P(j).team === P(i).team) ? [] : p.gy)) : P(i).gy);
function autoPick(i, s, c, used = []) {
  if (s.pl)
    return (
      'p' +
      (s.opp || s.k === 'gyex'
        ? foes(i).sort((a, b) => (s.k === 'gyex' ? P(b).gy.length - P(a).gy.length : P(a).life - P(b).life))[0]
        : i)
    );
  if (s.k === 'dmg') {
    const f = foes(i).sort((a, b) => P(a).life - P(b).life),
      n = s.n * (s.mul ? count(i, c, s.mul) : 1);
    if (s.t !== 'pl') {
      const z = foes(i)
        .flatMap((j) => P(j).bf)
        .filter((id) => is(C(id), 'Creature') && !has(C(id), 'Hexproof') && tou(C(id)) - (C(id).dmg || 0) <= n)
        .sort((a, b) => D(C(b)).v - D(C(a)).v)[0];
      if (z || s.t === 'cre') return z;
    }
    return f.length ? 'p' + f[0] : null;
  }
  if (s.k === 'search') {
    const l = P(i).lib.filter((id) => !s.f || filt(s.f, C(id)));
    const o = [];
    for (const id of l.sort((a, b) => D(C(b)).v - D(C(a)).v)) {
      if (o.length >= s.n) break;
      if (!o.some((z) => D(C(z)).n === D(C(id)).n) || l.length <= s.n) o.push(id);
    }
    return o;
  }
  if (s.k === 'bite') {
    const a = s.self ? c.src : legal(i, s, c).sort((x, y) => pow(C(y)) - pow(C(x)))[0],
      b = legal(i, { tg: { q: 1, f: 'creature', w: ' an opponent controls' } }, c)
        .filter((x) => a && tou(C(x)) <= pow(C(a)))
        .sort((x, y) => val(y) - val(x))[0];
    return a && b ? [a, b] : null;
  }
  if (!s.tg && pickC(s)) return null;
  if (s.k === 'hlandn')
    return P(i)
      .hand.filter((x) => is(C(x), 'Land'))
      .slice(0, s.q);
  if (s.k === 'digo')
    return P(c.on)
      .lib.slice(-s.n)
      .sort((a, b) => D(C(b)).v - D(C(a)).v)
      .slice(0, 1);
  if (s.k === 'raise')
    return gyL(i, s)
      .filter((id) => filt(s.f, C(id)))
      .sort((a, b) => D(C(b)).v - D(C(a)).v)
      .slice(0, s.n);
  if (s.k === 'hland')
    return P(i)
      .hand.filter((id) => filt(s.f || 'land', C(id)))
      .sort((a, b) => D(C(b)).v - D(C(a)).v)[0];
  if (s.k === 'dig')
    return P(i)
      .lib.slice(-s.n)
      .filter((id) => !s.f || filt(s.f, C(id)))
      .sort((a, b) => D(C(b)).v - D(C(a)).v)
      .slice(0, s.q);
  if (s.k === 'gy1')
    return foes(i)
      .flatMap((j) => P(j).gy)
      .sort((a, b) => D(C(b)).v - D(C(a)).v)[0];
  if (s.must)
    return P(i)
      .bf.filter((id) => (!s.o || id !== c.src) && filt(s.f, C(id)) && !C(id).cmd)
      .sort((a, b) => val(a) - val(b))[0];
  if (s.k === 'addany') return [...cmdCols(i)][0] || 'C';
  if (s.k === 'unless') return !!payM(i, costOf(s.m));
  const l = legal(i, s, c)
    .filter((x) => !used.includes(x))
    .sort((a, b) => val(b) - val(a));
  if (s.tg.nt) return l.reverse().find((id) => C(id).tap) || l[0];
  return bad(s)
    ? l.find((id) => P(where(id)[0]).team !== P(i).team)
    : l.find((id) => where(id)[0] === i && (s.k !== 'untap' || C(id).tap));
}
const TT = {
  Treasure: '{T}, Sacrifice this token: Add one mana of any color.',
  Gold: 'Sacrifice this token: Add one mana of any color.',
  Clue: '{2}, Sacrifice this token: Draw a card.',
  Food: '{2}, {T}, Sacrifice this token: You gain 3 life.',
  Blood: '{1}, {T}, Discard a card, Sacrifice this token: Draw a card.',
  Map: '{1}, {T}, Sacrifice this token: Target creature you control explores.',
  Powerstone: '{T}: Add {C}.',
  Junk: '{T}, Sacrifice this token: Exile the top card of your library. You may play that card this turn. Activate only as a sorcery.',
  Vibranium: 'Indestructible\n{T}: Add {C}.',
  Lander:
    '{2}, {T}, Sacrifice this token: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.',
  Mutagen: '{1}, {T}, Sacrifice this token: Put a +1/+1 counter on target creature. Activate only as a sorcery.',
};
function tokenIn(i, o) {
  const id = add('', i, {
    tok: true,
    sick: true,
    ...(o.tap ? { tap: true } : {}),
    ...(o.k && !o.d && !o.n
      ? {}
      : {
          d: o.d || {
            n: o.n,
            t:
              'Token ' +
              (o.p ? (o.art ? 'Artifact ' : '') + (o.ench ? 'Enchantment ' : '') + 'Creature — ' + o.n : 'Artifact — ' + o.n),
            m: '',
            v: 0,
            p: o.p || '',
            kw: o.kw || [],
            pr: /Treasure|Gold/.test(o.n) && !o.p ? 'WUBRG' : '',
            x: o.p ? [(o.kw || []).join(', '), o.tx].filter(Boolean).join('\n') : TT[o.n] || '',
          },
        }),
    ...(o.k && !o.n ? { k: o.k } : {}),
  });
  P(i).bf.push(id);
  if (D(C(id)).t.includes('Planeswalker')) C(id).ct = parseInt(D(C(id)).ly) || 0;
  fire('enter', { c: C(id), p: i });
  return id;
}
function discardN(p, n, c, then = []) {
  if (P(p).bot) {
    c.cnt = Math.min(n, P(p).hand.length);
    for (let k = 0; k < n; k++) {
      const h = botDisc(p);
      if (h) move(h, p, 'gy');
    }
    then.forEach((q) => doStep(p, c, q, needs(q) ? autoPick(p, q, c) : null));
  } else (S.todo ??= []).push({ p, k: 'disc', n, then, c: { ...c } });
}
function sacN(p, f, c, o, then = []) {
  const l = P(p).bf.filter((id) => filt(f, C(id)) && (!o || id !== c.src));
  if (!l.length) {
    then.forEach((q) => doStep(p, c, q));
    return;
  }
  if (P(p).bot || l.length === 1) {
    sacf(l.sort((a, b) => val(a) - val(b))[0]);
    then.forEach((q) => doStep(p, c, q));
  } else (S.todo ??= []).push({ p, k: 'sac', f, o, then, c: { ...c } });
}
function shieldOff(b) {
  const k = (b.kwc || []).indexOf('Shield');
  if (k < 0) return false;
  b.kwc = b.kwc.filter((_, j) => j !== k);
  say(`${D(b).n} perdeu o escudo em vez de ser destruída`);
  return true;
}
function hurt(id, n, c) {
  const b = C(id);
  if (!b || n <= 0 || prot(b, c)) return;
  if (D(b).t.includes('Planeswalker')) {
    b.ct = Math.max(0, (b.ct || 0) - n);
    b.lu ??= -1;
    return say(`${D(c).n}: ${n} de dano em ${D(b).n}`);
  }
  b.dmg = (b.dmg || 0) + n;
  say(`${D(c).n}: ${n} de dano em ${D(b).n}`);
  fire('hurt', { c: b, p: where(id)[0], n });
}
function doStep0(i, c, s, ch) {
  const src = c.tr ? C(c.src) : null,
    on = src && where(src.id)?.[1] === 'bf' ? src : null;
  if (s.those) {
    const l = [...new Set([...(c.all || []), ...(c.all?.length ? [] : c.last?.length ? c.last : c.it || [])])];
    s = { ...s, tg: {} };
    delete s.those;
    for (const x of l) if (C(x) && where(x)?.[1] === 'bf') doStep(i, c, s, x);
    c.all = l;
    return;
  }
  if (s.tg && typeof ch === 'string' && C(ch)) (c.all ??= []).push(ch);
  CHO = src?.cho ?? c.cho;
  if (s.host) {
    ch = on && C(on.at) ? on.at : null;
    if (!ch) return;
    s = { ...s, tg: {} };
  } else if (s.ref) {
    ch = c.it?.find((x) => C(x) && where(x)?.[1] === 'bf') || (C(c.ltid) && where(c.ltid)?.[1] === 'bf' ? c.ltid : c.ev);
    if (!C(ch) || where(ch)?.[1] !== 'bf') return;
    s = { ...s, tg: {} };
  } else if (s.tg && typeof ch === 'string' && C(ch)) c.ltid = ch;
  const mul = s.mul ? count(i, c, s.mul) : 1;
  const n = (s.n ?? 1) * mul;
  const each = (f) =>
    S.pl.forEach((p, j) => {
      if (!p.out) for (const id of [...p.bf]) if (C(id) && where(id)?.[1] === 'bf') f(id, j);
    });
  switch (s.k) {
    case 'nada':
      return;
    case 'add':
      for (let k = 0; k < mul; k++) s.c.forEach((z) => addMana(i, z));
      return say(`${P(i).name} gerou ${s.c.length * mul} mana`);
    case 'addany':
      addMana(i, ch || [...cmdCols(i)][0] || 'C', n);
      return;
    case 'draw':
      return draw(i, n);
    case 'alldraw':
      return S.pl.forEach((p, j) => {
        if (!p.out) draw(j, n);
      });
    case 'oppdraw':
      return foes(i).forEach((j) => draw(j, n));
    case 'pdraw':
      return draw(c.on, 1);
    case 'tdraw': {
      const p = +String(ch)[1];
      if (!(p >= 0)) return;
      if (s.me) draw(i, n);
      draw(p, n);
      if (s.l) lossL(p, s.l);
      return say(`${P(p).name} comprou ${n}`);
    }
    case 'gain':
      return gain(i, n);
    case 'lose':
      return lossL(i, n);
    case 'opp':
      foes(i).forEach((j) => lossL(j, n));
      if (s.me) lossL(i, n);
      return;
    case 'onl':
      return c.on != null && lossL(c.on, n);
    case 'closs':
      return c.lt && lossL(c.lt.p, n);
    case 'cgain':
      return c.lt && gain(c.lt.p, s.w === 'toughness' ? c.lt.t : c.lt.w);
    case 'fev':
      if (P(c.on).team !== P(i).team && P(c.on).hand.length >= s.h) {
        lossL(c.on, s.n);
        say(`${D(c).n}: ${s.n} em ${P(c.on).name}`);
      }
      return;
    case 'dmg':
      if (ch == null || ch === '') return;
      if (/^p\d$/.test(ch)) {
        lossL(+ch[1], n);
        say(`${D(c).n}: ${n} em ${P(+ch[1]).name}`);
      } else hurt(ch, n, c);
      return;
    case 'dmgall':
      each((id) => {
        const b = C(id);
        if (is(b, 'Creature') && !(s.nf && has(b, 'Flying')) && !(s.o && id === c.src) && (!s.nt || filt(s.nt, b)))
          hurt(id, n, c);
      });
      if (s.opx) foes(i).forEach((j) => lossL(j, n));
      if (s.plr) S.pl.forEach((p, j) => !p.out && lossL(j, n));
      return;
    case 'look':
      if (P(i).bot) {
        s.then?.forEach((q) => doStep(i, c, q));
        return;
      }
      (S.todo ??= []).push({ p: i, k: 'look', n: s.n, w: s.w, then: s.then || [], c: { ...c } });
      return;
    case 'mill':
      for (let k = 0; k < n; k++) {
        const id = P(i).lib.at(-1);
        if (id) move(id, i, 'gy');
      }
      return;
    case 'millall':
      return S.pl.forEach((p, j) => {
        for (let k = 0; k < n; k++) if (p.lib.length) move(p.lib.at(-1), j, 'gy');
      });
    case 'disc':
      return discardN(i, n, c, s.then);
    case 'dhand':
      c.cnt = P(i).hand.length;
      return [...P(i).hand].forEach((h) => move(h, i, 'gy'));
    case 'ondisc':
      return discardN(c.on, 1, c);
    case 'edisc':
      return S.pl.forEach((p, j) => {
        if (!p.out && (s.all || P(j).team !== P(i).team) && p.hand.length) discardN(j, 1, c);
      });
    case 'edict':
      return S.pl.forEach((p, j) => {
        if (!p.out && (s.all || P(j).team !== P(i).team)) for (let k = 0; k < (s.n || 1); k++) sacN(j, s.f, c);
      });
    case 'sacme':
      if (s.must) {
        if (ch) sacf(ch);
        return;
      }
      return sacN(i, s.f, c, s.o, s.then);
    case 'sacself':
      return on && sacf(on.id);
    case 'exself':
      return on ? move(on.id, i, 'ex') : c.tr ? null : (c.gone = 'ex');
    case 'bself':
      return on && move(on.id, i, 'hand');
    case 'hland':
      if (ch && C(ch)) {
        move(ch, i, 'bf');
        C(ch).sick = false;
        if (s.tap) C(ch).tap = true;
        say(`${P(i).name} pôs ${D(C(ch)).n} no campo`);
      }
      return;
    case 'xland':
      P(i).xl = (P(i).xl || 0) + 1;
      return;
    case 'impulse': {
      const L = (c.last = []),
        J = !s.of
          ? [i]
          : s.of === 'on'
            ? [c.on]
            : s.of === 'tg'
              ? [+String(ch)[1]]
              : S.pl.map((_, j) => j).filter((j) => alive(j) && (s.of === 'all' || P(j).team !== P(i).team));
      for (const j of J)
        for (let k = 0; k < (s.q || 1) * mul; k++) {
          const id = P(j)?.lib.at(-1);
          if (id) {
            move(id, j, 'ex');
            if (s.fd) {
              if (C(id)) C(id).fd = i;
              L.push(id);
              say(`${P(i).name} exilou uma carta do topo de ${P(j).name}, virada para baixo`);
              continue;
            }
            say(`${P(i).name} exilou ${D(C(id)).n} do topo${j !== i ? ' de ' + P(j).name : ''}`);
            L.push(id);
          }
        }
      return;
    }
    case 'search': {
      const l = (ch || []).filter((id) => where(id)?.[1] === 'lib');
      l.forEach((id, k) => {
        const z = s.cult ? (k ? 'hand' : 'bf') : s.to;
        move(id, i, z);
        if (z === 'bf') {
          C(id).sick = is(C(id), 'Creature');
          if (s.tap || s.cult) C(id).tap = true;
        }
        say(`${P(i).name} buscou ${D(C(id)).n}`);
      });
      shuffle(P(i).lib);
      return;
    }
    case 'shuf':
      return void shuffle(P(i).lib);
    case 'raise':
      c.last = [...(ch || [])];
      return (ch || []).forEach((id) => {
        if (where(id)?.[1] !== 'gy') return;
        say(`${P(i).name} recuperou ${D(C(id)).n}`);
        move(id, i, s.to);
        if (s.to === 'bf' && s.tap) C(id).tap = true;
      });
    case 'gyex': {
      const p = +String(ch)[1];
      if (p >= 0) [...P(p).gy].forEach((id) => move(id, p, 'ex'));
      return;
    }
    case 'gyexall':
      return S.pl.forEach((p, j) => (!s.opp || P(j).team !== P(i).team) && [...p.gy].forEach((id) => move(id, j, 'ex')));
    case 'tok': {
      if (s.evr) return S.pl.forEach((p, j) => !p.out && doStep(j, c, { ...s, evr: 0 }));
      const z = s.ctl ? c.lt?.p : i;
      if (z == null) return;
      const q = s.q * mul * tokX(z),
        sz = s.px ? amt(i, c, s.px) : 0,
        sp = s.px ? { ...s, p: sz + '/' + sz } : s;
      c.last = [];
      for (let k = 0; k < Math.min(q, 60); k++) c.last.push(tokenIn(z, sp));
      if (s.ctr) for (const x of c.last) ctrPut(C(x), '+1/+1', /^\d+$/.test(s.ctr) ? +s.ctr : amt(i, c, s.ctr), i);
      if (s.atk) for (const x of c.last) atkIn(i, c, x);
      c.it = c.last;
      if (q) say(`${P(z).name} criou ${q} ficha(s) ${s.n}`);
      return;
    }
    case 'copy': {
      const b = s.self ? src : C(ch);
      if (!b) return;
      c.last = [];
      for (let k = 0; k < (s.cq || s.q || 1); k++) c.last.push(tokenIn(i, { d: b.d, k: b.k, tap: s.tap }));
      say(`${P(i).name} criou cópia de ${D(b).n}`);
      return;
    }
    case 'lastkw':
      return (c.last?.length ? c.last : itOf(c, i))
        .map(C)
        .filter(Boolean)
        .forEach((b) => {
          b.eot = addE(b.eot, 0, 0, kwX(s.kw, c));
        });
    case 'plus': {
      const l = s.all
        ? P(i)
            .bf.filter((id) => filt(s.all, C(id)) && (!s.o || id !== c.src))
            .map(C)
        : s.evc
          ? [C(c.ev)]
          : s.tg
            ? [C(ch)]
            : [on];
      l.filter(Boolean).forEach((b) => {
        b.pp = (b.pp || 0) + (n > 0 ? ctrN(where(b.id)?.[0] ?? i, n) : n);
      });
      return;
    }
    case 'ctr':
      if (on) on.ct = Math.max(0, (on.ct || 0) + n);
      return;
    case 'dbl':
      if (on && on.pp > 0) on.pp *= 2;
      return;
    case 'utlast':
      (c.last || [])
        .map(C)
        .filter(Boolean)
        .forEach((b) => (b.tap = false));
      return;
    case 'fog':
      S.fog = S.turn;
      return say('Dano de combate prevenido neste turno');
    case 'xturn':
      S.xt = (S.xt || 0) + 1;
      return say(`${P(i).name} terá um turno extra`);
    case 'conn':
      draw(i, 1);
      S.todo ??= [];
      if (P(i).bot) {
        discardN(i, 1, c);
        if (on) on.pp = (on.pp || 0) + 1;
      } else S.todo.push({ p: i, k: 'disc', n: 1, then: [], c: { ...c }, conn: on?.id });
      if (!S.todo.length) delete S.todo;
      return;
    case 'htop':
      if (P(i).bot) {
        for (let k = 0; k < n; k++) if (P(i).hand.length) move(P(i).hand[0], i, 'lib');
      } else (S.todo ??= []).push({ p: i, k: 'disc', top: 1, n, then: [], c: { ...c } });
      return;
    case 'cland': {
      const z = c.lt?.p;
      if (z == null) return;
      const id = P(z).lib.find((x) => is(C(x), 'Basic') && is(C(x), 'Land'));
      if (id) {
        move(id, z, 'bf');
        C(id).sick = false;
        C(id).tap = !!s.tap;
        say(`${P(z).name} buscou ${D(C(id)).n}`);
      }
      shuffle(P(z).lib);
      return;
    }
    case 'wheel':
      S.pl.forEach((p, j) => {
        if (p.out) return;
        for (const h of [...p.hand]) move(h, j, s.sh ? 'lib' : 'gy');
        if (s.sh) {
          for (const g of [...p.gy]) move(g, j, 'lib');
          shuffle(p.lib);
        }
      });
      S.pl.forEach((p, j) => !p.out && draw(j, 7));
      return;
    case 'kwc': {
      const l = s.all
        ? P(i)
            .bf.map(C)
            .filter((b) => filt(s.all, b))
        : s.tg
          ? [C(ch)]
          : s.evc
            ? [C(c.ev)]
            : [on];
      l.filter(Boolean).forEach((b) => {
        if (!(b.kwc || []).includes(s.w)) (b.kwc ??= []).push(s.w);
        say(`${D(b).n} recebeu marcador de ${kwPt(s.w)}`);
      });
      return;
    }
    case 'pmark':
      (S.pm ??= []).push({
        i,
        c: s.c,
        e: s.e,
        src: c.src || c.id,
        k: c.k,
        ...(s.one ? { one: 1 } : {}),
        ...(c.d ? { d: c.d } : {}),
        t: S.turn,
      });
      return say(`${D(c).n}: efeito ativo até o fim do turno`);
    case 'raiseall': {
      const l = P(i).gy.filter((x) => filt(s.f, C(x)));
      for (const x of l) {
        move(x, i, s.to);
        if (s.to === 'bf' && C(x)) {
          C(x).sick = is(C(x), 'Creature');
          if (s.tap) C(x).tap = true;
        }
      }
      return say(`${P(i).name} recuperou ${l.length} carta(s)`);
    }
    case 'plusall': {
      const l = S.pl.flatMap((p) => p.bf).filter((x) => filt(s.f, C(x)) && (!s.o || x !== c.src));
      l.forEach((x) => {
        C(x).pp = (C(x).pp || 0) + ctrN(where(x)[0], n);
      });
      return;
    }
    case 'ring': {
      const b = (P(i).bd ??= []),
        k = b.findIndex((x) => /^Anel/.test(x)),
        q = k < 0 ? 1 : Math.min(4, +(b[k].match(/\d/) || [1])[0] + 1);
      if (k < 0) b.push('Anel 1');
      else b[k] = 'Anel ' + q;
      return say(`O Anel tenta ${P(i).name} (${q})`);
    }
    case 'loot': {
      if (P(i).bot) return;
      (S.todo ??= []).push({ p: i, k: 'loot', then: [], c: { ...c } });
      return;
    }
    case 'mark': {
      const l = [...new Set(s.rf ? refs(c) : c.all?.length ? c.all : c.last?.length ? c.last : c.ev ? [c.ev] : [])];
      for (const x of l)
        if (C(x) && where(x)?.[1] === 'bf')
          (C(x).mk ??= []).push({
            n: D(c).n,
            i,
            c: s.c,
            e: s.e,
            u: s.u,
            t: S.turn,
            src: c.src || c.id,
            k: c.k,
            ...(c.d ? { d: c.d } : {}),
          });
      return say(`${D(c).n} marcou ${l.length} criatura(s)`);
    }
    case 'prep': {
      const b = s.tg ? C(ch) : s.evc ? C(c.ev) : on;
      if (b) b.prep = 1;
      return;
    }
    case 'assim': {
      const id = s.last ? c.last?.[0] : ch;
      if (!id || !C(id)) return;
      take(id, i);
      const b = C(id);
      b.pp = (b.pp || 0) + ctrN(i, 1);
      b.mut = { ...b.mut, ty: 'Borg Artifact' };
      return say(`${P(i).name} assimilou ${D(b).n}`);
    }
    case 'cpsp': {
      const b = C(c.ev);
      if (!b || !S.stack.includes(c.ev)) return;
      const tx = fxText(b);
      if (tx) pushT(b, i, tx, { t: b.on, n: b.amt }, 1);
      else tokenIn(i, { d: b.d, k: b.k });
      return say(`${P(i).name} copiou ${D(b).n}`);
    }
    case 'warp': {
      const w = ch && where(ch);
      if (!w || w[1] !== 'bf') return;
      const o = C(ch).o,
        n = D(C(ch)).n;
      move(ch, o, 'lib');
      shuffle(P(o).lib);
      if (where(ch)?.[1] === 'lib') say(`${n} foi embaralhada no grimório de ${P(o).name}`);
      else say(`${P(o).name} embaralhou o grimório`);
      if (s.d) return draw(o, s.d);
      const t = P(o).lib.at(-1);
      if (t) {
        say(`${P(o).name} revelou ${D(C(t)).n}`);
        if (!/Instant|Sorcery/.test(D(C(t)).t)) move(t, o, 'bf');
      }
      return;
    }
    case 'mani': {
      const j = s.ctl ? c.lt?.p : i;
      if (j == null) return;
      for (let k = 0; k < s.n; k++) {
        const id = P(j).lib.at(-1);
        if (!id) return;
        if (s.dr) {
          const b = P(j).lib.at(-2);
          if (b) {
            const g = D(C(id)).t.includes('Land') && !D(C(b)).t.includes('Land') ? id : b;
            move(g, j, 'gy');
          }
        }
        const u = P(j).lib.at(-1);
        C(u).mf = 1;
        move(u, j, 'bf', false, 1);
        say(`${P(j).name} manifestou uma carta`);
      }
      return;
    }
    case 'keep1':
      return S.pl.forEach((p, j) => {
        if (p.out) return;
        const l = p.bf.filter((id) => is(C(id), 'Creature'));
        if (l.length < 2) return;
        if (p.bot) {
          const k = l.sort((a, b) => val(b) - val(a))[0];
          l.filter((x) => x !== k).forEach(sacf);
        } else (S.todo ??= []).push({ p: j, k: 'keep', then: [], c: { ...c } });
      });
    case 'phase': {
      const l = s.all ? P(i).bf.filter((id) => filt(s.all, C(id))) : s.tg ? [ch] : [on?.id];
      l.filter((x) => x && C(x) && where(x)?.[1] === 'bf').forEach((x) => {
        const w = where(x);
        pull(x);
        (P(w[0]).ph ??= []).push(x);
        say(`${D(C(x)).n} saiu de fase`);
      });
      return;
    }
    case 'hlandn':
      for (const x of (ch || []).slice(0, s.q))
        if (where(x)?.[1] === 'hand') {
          move(x, i, 'bf');
          C(x).sick = false;
          if (s.tap) C(x).tap = true;
        }
      return;
    case 'retev': {
      const b = C(c.ev);
      if (!b || where(b.id)?.[1] !== 'gy') return;
      if (s.h) return move(b.id, b.o, 'hand');
      move(b.id, s.me ? i : b.o, 'bf');
      if (C(b.id)) {
        C(b.id).sick = true;
        if (s.tap) C(b.id).tap = true;
        c.last = [b.id];
      }
      return;
    }
    case 'losegame':
      P(i).life = 0;
      return;
    case 'wingame':
      foes(i).forEach((j) => {
        P(j).life = 0;
      });
      return say(`${P(i).name} vence pelo efeito de ${D(c).n}`);
    case 'pb': {
      const L = (c.last || []).filter((id) => C(id) && where(id)?.[1] === 'ex');
      for (const id of L) {
        const b = C(id);
        b.pb = s.add
          ? { ...(b.pb || { i, u: 't', t: S.turn }), any: 1 }
          : { i, u: s.u, t: S.turn, ...(s.free ? { free: 1 } : {}), ...(s.any ? { any: 1 } : {}) };
      }
      if (L.length && !P(i).bot && !s.add)
        toast(
          L.length > 1
            ? 'As cartas exiladas aparecem ao lado da sua mão para você jogar.'
            : `${D(C(L[0])).n} aparece ao lado da sua mão para você jogar.`,
        );
      return;
    }
    case 'exev': {
      const id = c.ev;
      c.last = [];
      if (C(id) && where(id)?.[1] === 'gy') {
        move(id, i, 'ex');
        c.last = [id];
        say(`${P(i).name} exilou ${D(C(id)).n}`);
      }
      return;
    }
    case 'digo': {
      const top = P(c.on).lib.slice(-s.n),
        g = (ch || []).find((x) => top.includes(x));
      c.last = [];
      if (g) {
        move(g, c.on, 'ex');
        C(g).fd = i;
        c.last = [g];
        say(`${P(i).name} exilou uma carta de ${P(c.on).name}`);
      }
      for (const x of shuffle(top.filter((x) => x !== g))) move(x, c.on, s.rest, s.rest === 'lib');
      return;
    }
    case 'until': {
      const j = !s.of ? i : s.of === 'on' ? c.on : +String(ch)[1];
      c.last = [];
      c.rest = [];
      while (P(j)?.lib.length) {
        const id = P(j).lib.at(-1);
        move(id, j, 'ex');
        if (filt(s.f, C(id))) {
          c.last = [id];
          say(`${D(C(id)).n} foi exilada de ${P(j).name}`);
          break;
        }
        c.rest.push(id);
      }
      return;
    }
    case 'rbot':
      for (const id of shuffle(c.rest || [])) if (where(id)?.[1] === 'ex') move(id, C(id).o, 'lib', true);
      return;
    case 'stealall': {
      const L = S.pl
        .flatMap((p, j) => (j === i || p.out || (s.of === 'on' ? j !== c.on : P(j).team === P(i).team) ? [] : p.bf))
        .filter((id) => filt(s.f, C(id)));
      for (const id of L) take(id, i);
      return say(`${P(i).name} controla ${L.length} permanente(s)`);
    }
    case 'dly': {
      const L = s.me ? [c.src] : c.last?.length ? c.last : c.ltid ? [c.ltid] : c.ev ? [c.ev] : [];
      (S.dly ??= []).push({ a: s.a, l: [...L] });
      return;
    }
    case 'disco': {
      const l = [];
      let f = null,
        lim = s.casc ? D(src || c).v - 1 : s.n;
      while (P(i).lib.length) {
        const id = P(i).lib.at(-1);
        move(id, i, 'ex');
        if (!is(C(id), 'Land') && D(C(id)).v <= lim) {
          f = id;
          break;
        }
        l.push(id);
      }
      shuffle(l);
      for (const id of l) if (where(id)?.[1] === 'ex') move(id, i, 'lib', true);
      if (!f) return;
      say(`${P(i).name} ${s.casc ? 'revelou em cascata' : 'descobriu'} ${D(C(f)).n}`);
      if (P(i).bot) {
        if (/Aura/.test(D(C(f)).t) || addCost(D(C(f)))) return move(f, i, s.casc ? 'lib' : 'hand', true);
        return void cast(i, f, true);
      }
      (S.todo ??= []).push({ p: i, k: 'disco', id: f, casc: s.casc, then: [], c: { ...c } });
      return;
    }
    case 'germ': {
      const id = tokenIn(i, { n: 'Phyrexian Germ', p: '0/0' });
      if (on && C(id)) on.at = id;
      return;
    }
    case 'amass': {
      let a = P(i)
        .bf.map(C)
        .find((b) => /Army/.test(D(b).t));
      if (!a) a = C(tokenIn(i, { n: s.y + ' Army', p: '0/0' }));
      if (a) a.pp = (a.pp || 0) + ctrN(i, s.n);
      return say(`${P(i).name} reuniu ${s.n}`);
    }
    case 'bolster': {
      const b = P(i)
        .bf.map(C)
        .filter((b) => is(b, 'Creature'))
        .sort((a, b) => tou(a) - tou(b))[0];
      if (b) b.pp = (b.pp || 0) + ctrN(i, s.n);
      return;
    }
    case 'ret': {
      const w = src && where(src.id);
      if (!w || w[1] !== 'gy') return;
      const j = s.me ? i : src.o;
      move(src.id, j, 'bf');
      const b = C(src.id);
      if (b) {
        b.sick = true;
        if (s.tap) b.tap = true;
        if (s.pp) b.pp = (b.pp || 0) + s.pp;
        say(`${D(b).n} voltou ao campo`);
      }
      return;
    }
    case 'onsac':
      for (let k = 0; k < s.n; k++) if (c.on != null) sacN(c.on, s.f, c);
      return;
    case 'xc':
      if (S.ph === 2) S.ph = 1;
      else S.xc = (S.xc || 0) + 1;
      return say('Haverá mais uma fase de combate');
    case 'utatt':
      return (S.atkd || [])
        .map(C)
        .filter((b) => b && where(b.id)?.[1] === 'bf' && (!s.o || b.id !== c.src))
        .forEach((b) => (b.tap = false));
    case 'goadall':
      return foes(i).forEach((j) =>
        P(j)
          .bf.map(C)
          .filter((b) => is(b, 'Creature'))
          .forEach((b) => (b.goad = i)),
      );
    case 'popu': {
      const b = P(i)
        .bf.map(C)
        .filter((b) => b.tok && is(b, 'Creature'))
        .sort((a, b) => pow(b) - pow(a))[0];
      if (b) {
        tokenIn(i, { d: b.d, k: b.k });
        say(`${P(i).name} copiou a ficha ${D(b).n}`);
      }
      return;
    }
    case 'gy1':
      if (ch && C(ch)) {
        const w = where(ch);
        say(`${D(c).n} exilou ${D(C(ch)).n} do cemitério`);
        move(ch, w[0], 'ex');
      }
      return;
    case 'tedict': {
      const p = +String(ch)[1];
      if (p >= 0) sacN(p, s.f, c);
      return;
    }
    case 'tdisc': {
      const p = +String(ch)[1];
      if (p >= 0) discardN(p, n, c);
      return;
    }
    case 'tmill': {
      const p = +String(ch)[1];
      if (p >= 0) for (let k = 0; k < n; k++) if (P(p).lib.length) move(P(p).lib.at(-1), p, 'gy');
      return;
    }
    case 'allg':
      return S.pl.forEach((p, j) => !p.out && gain(j, n));
    case 'tgain': {
      const p = +String(ch)[1];
      if (p >= 0) gain(p, n);
      return;
    }
    case 'flipme':
      if (on && on.d === undefined && DB[on.k]?.b) on.f = on.f ? 0 : 1;
      return;
    case 'stun': {
      const b = C(c.lt?.id);
      if (b) b.stun = (b.stun || 0) + n;
      return;
    }
    case 'expl': {
      const id = P(i).lib.at(-1);
      if (!id) return;
      say(`${P(i).name} revelou ${D(C(id)).n} ao explorar`);
      if (is(C(id), 'Land')) move(id, i, 'hand');
      else {
        if (on) on.pp = (on.pp || 0) + 1;
        if (!P(i).bot) (S.todo ??= []).push({ p: i, k: 'look', n: 1, w: 'surveil', then: [], c: { ...c } });
      }
      return;
    }
    case 'dig': {
      const top = P(i).lib.slice(-s.n),
        got = (ch || []).filter((x) => top.includes(x));
      for (const id of got) {
        say(`${P(i).name} pegou ${s.sec ? 'uma carta' : D(C(id)).n}`);
        move(id, i, s.to);
        if (s.to === 'bf') {
          if (s.tap) C(id).tap = true;
          C(id).sick = is(C(id), 'Creature');
        }
      }
      if (s.rest === 'top') return;
      const rest = top.filter((x) => !got.includes(x));
      shuffle(rest);
      for (const id of rest) if (where(id)?.[1] === 'lib') move(id, i, s.rest, s.rest === 'lib');
      return;
    }
    case 'prolif':
      P(i)
        .bf.map(C)
        .forEach((b) => {
          if (b.pp > 0) b.pp++;
          if (b.ct > 0 && !is(b, 'Saga')) b.ct++;
        });
      foes(i).forEach((j) => {
        if (P(j).poison > 0) P(j).poison++;
      });
      if (P(i).en) P(i).en++;
      if (P(i).xp) P(i).xp++;
      return;
    case 'mon':
      S.mon = i;
      return say(`${P(i).name} é o monarca`);
    case 'energy':
      P(i).en = (P(i).en || 0) + n;
      return;
    case 'xp':
      P(i).xp = (P(i).xp || 0) + 1;
      return;
    case 'utself':
      if (on) on.tap = false;
      return;
    case 'tself':
      if (on) on.tap = true;
      return;
    case 'utl':
      return P(i)
        .bf.map(C)
        .filter((b) => b.tap && is(b, 'Land'))
        .slice(0, s.n)
        .forEach((b) => (b.tap = false));
    case 'pump': {
      const l = s.every
        ? S.pl
            .flatMap((p, j) => (s.op && P(j).team === P(i).team ? [] : p.bf))
            .map(C)
            .filter((b) => is(b, 'Creature') && (!s.ef || filt(s.ef, b)))
        : s.all
          ? P(i)
              .bf.map(C)
              .filter((b) => filt(s.all, b) && (!s.o || b.id !== c.src))
          : s.self
            ? [on]
            : [C(ch)];
      l.filter(Boolean).forEach((b) => {
        b.eot = addE(b.eot, s.p * mul, s.t * mul, kwX(s.kw, c));
      });
      return;
    }
    case 'mass': {
      S.evn = (S.evn || 0) + 1;
      const L = [];
      each((id, j) => {
        const b = C(id);
        if (s.o && id === c.src) return;
        if (/you control/.test(s.w) && j !== i) return;
        if (/opponents|don't/.test(s.w) && P(j).team === P(i).team) return;
        if (s.nf && has(b, 'Flying')) return;
        if (filt(s.f, b)) L.push([id, j]);
      });
      c.cnt = L.length;
      for (const [id, j] of L) {
        const b = C(id);
        if (!b || where(id)?.[1] !== 'bf') continue;
        if (s.a === 'tap') b.tap = true;
        else if (s.a === 'untap') b.tap = false;
        else if (s.a === 'sacrifice') sacf(id);
        else if (s.a === 'destroy' && (has(b, 'Indestructible') || shieldOff(b)));
        else move(id, j, s.a === 'destroy' ? 'gy' : s.a === 'exile' ? 'ex' : 'hand');
      }
      say(`${D(c).n} afetou ${L.length} permanente(s)`);
      return;
    }
    case 'unless':
      if (ch) {
        spend(i, payM(i, costOf(s.m)) || []);
        say(`${P(i).name} pagou ${s.m}`);
      } else if (on) s.b ? move(on.id, i, 'hand') : sacf(on.id);
      return;
    case 'counter': {
      const t = S.stack.filter((x) => x !== c.id).at(-1);
      if (t) {
        const b = C(t);
        if (/can't be countered/.test(D(b).x) && !b.tr) return say(D(b).n + ' não pode ser anulada');
        say(D(b).n + ' foi anulada');
        if (b.tr) {
          S.stack.splice(S.stack.indexOf(t), 1);
          delete S.cards[t];
        } else move(t, b.o, 'gy');
      }
      return;
    }
  }
  if (s.k === 'bite') {
    if (!ch) return;
    const [a, b] = [C(ch[0]), C(ch[1])];
    if (!a || !b) return;
    const x = pow(a),
      y = pow(b);
    hurt(b.id, x, c);
    if (has(a, 'Deathtouch') && x > 0) b.dt = true;
    if (has(a, 'Lifelink')) gain(where(a.id)[0], x);
    if (s.fight) {
      hurt(a.id, y, c);
      if (has(b, 'Deathtouch') && y > 0) a.dt = true;
    }
    return;
  }
  if (s.k === 'blink') {
    for (const id of [].concat(ch || [])) {
      if (!C(id)) continue;
      const j = where(id)[0];
      say(`${D(c).n} exilou ${D(C(id)).n} por um instante`);
      move(id, j, 'ex');
      if (C(id)) {
        if (s.end) (S.dl ??= []).push(id);
        else move(id, C(id).o, 'bf');
      }
    }
    return;
  }
  if (s.k === 'steal') {
    const w = ch && where(ch);
    if (!w) return;
    pull(ch);
    P(i).bf.push(ch);
    const b = C(ch);
    if (!s.perm) b.back = w[0];
    b.sick = true;
    delete b.xy;
    c.last = [ch];
    return say(`${P(i).name} controla ${D(b).n}${s.perm ? '' : ' até o fim do turno'}`);
  }
  if (ch && C(ch)) {
    const w = where(ch);
    if (!w || w[1] !== 'bf') return;
    const b = C(ch);
    c.lt = { p: w[0], w: pow(b), t: tou(b), id: ch, v: D(b).v };
    if (s.k === 'goad') {
      b.goad = i;
      return say(D(b).n + ' foi incitada a atacar');
    }
    if (s.k === 'tap') {
      b.tap = true;
      return fire('tap', { c: b, p: w[0] });
    }
    if (s.k === 'untap') {
      b.tap = false;
      return;
    }
    if (s.k === 'destroy' && has(b, 'Indestructible')) return say(D(b).n + ' é indestrutível');
    if (s.k === 'destroy' && shieldOff(b)) return;
    say(
      `${D(c).n} ${{ destroy: 'destruiu', exile: 'exilou', bounce: 'devolveu para a mão', totop: 'pôs no topo do grimório', tobot: 'pôs no fundo do grimório' }[s.k]} ${D(b).n}`,
    );
    move(ch, w[0], { destroy: 'gy', exile: 'ex', bounce: 'hand', totop: 'lib', tobot: 'lib' }[s.k], s.k === 'tobot');
    if (s.hold && on && C(ch)) (on.holds ??= []).push(ch);
  }
}
const PTK = {
    Flying: 'Voar',
    'First strike': 'Iniciativa',
    'Double strike': 'Golpe duplo',
    Deathtouch: 'Toque mortífero',
    Haste: 'Ímpeto',
    Hexproof: 'Resistência a magia',
    Indestructible: 'Indestrutível',
    Lifelink: 'Vínculo com a vida',
    Menace: 'Ameaçar',
    Reach: 'Alcance',
    Trample: 'Atropelar',
    Vigilance: 'Vigilância',
    Defender: 'Defensor',
    Ward: 'Salvaguarda',
    Shroud: 'Manto',
    Protection: 'Proteção',
    Flash: 'Lampejo',
    Unblockable: 'Não bloqueável',
    NoBlock: 'Não bloqueia',
    Shield: 'Escudo',
    Prowess: 'Destreza',
    Infect: 'Infectar',
    Fear: 'Medo',
    Intimidate: 'Intimidar',
  },
  PTC = { white: 'branco', blue: 'azul', black: 'preto', red: 'vermelho', green: 'verde', everything: 'tudo' };
const kwPt = (k) => {
  const m = k.match(/^Protection from (.+)$/i);
  return PTK[k] || (m ? 'Proteção: ' + (PTC[m[1]] || m[1]) : k.replace(/^Ward/, 'Salvaguarda'));
};
const pickC = (s) => (s.kw || []).some((k) => /color of your choice/.test(k)),
  kwX = (l, c) => (l || []).map((k) => (/color of your choice/.test(k) ? 'Protection from ' + (c.pcol || 'red') : k));
const protL = (c) =>
  [...(D(c).x || '').matchAll(/^(?:[\w ,]+, )?protection from ([^.(\n]+)/gim)]
    .map((m) => m[1])
    .concat(
      [...(c.eot?.kw || []), ...buff(c).kw, ...(c.kwc || [])].filter((k) => /^Protection from/i.test(k)).map((k) => k.slice(16)),
    );
function prot(c, src) {
  if (!src) return false;
  return protL(c).some((t) =>
    t
      .trim()
      .split(/,? and from |, from |,? and /)
      .some((z) => {
        z = z.trim();
        if (/^everything/.test(z)) return true;
        if (/^(each color|all colors)/.test(z)) return cols(D(src)).size > 0;
        return okF(z) && filt(z, src);
      }),
  );
}
const addE = (e, p, t, kw) => ({ p: (e?.p || 0) + p, t: (e?.t || 0) + t, kw: [...(e?.kw || []), ...kw] });
const STR =
  /^(Rebound\b|Storm\b|Gravestorm\b|Demonstrate\b|Fuse\b|Buyback|Gift an?\b|Replicate|Escalate|Spree\b|Myriad\b|Kicker|Multikicker|Cascade\b|Flashback|Suspend|\w*cycling|Cycling|Convoke|Delve|Improvise|Foretell|Madness|Devoid|Basic landcycling|~ can't be countered|As an additional cost to cast ~|Affinity|Changeling|Retrace|Jump-start|Escape|Overload|Aftermath|Undaunted|Assist|Miracle|Embalm|Disturb|Harmonize|Plot)/;
const xv = (t, c) => (c.xv == null || /where X is/.test(t) ? t : t.replace(/\bX\b/g, c.xv).replace(/-X/g, '-' + c.xv));
const fxText = (c) => xv(fxT0(c), c);
const fxT0 = (c) =>
  c.tr
    ? c.x
    : /Instant|Sorcery/.test(D(c).t)
      ? clean(D(c))
          .split('\n')
          .map((l) =>
            l
              .replace(/^(?:[A-Z][\w' ]+ — )?~ costs [^.]*less to cast[^.]*\. ?/, '')
              .replace(
                /^(?:Converge|Battlefront|Ferocious|Addendum|Parley|Raid|Landfall|Delirium|Threshold|Coven|Domain) — /,
                '',
              ),
          )
          .filter((l) => l && !STR.test(l))
          .join(' ')
          .trim()
      : '';
const pretty = (c) => (c.x || '').replace(/~/g, D(c).n);
const LATE = /^(hlandn|digo|search|dig|hland|addany|unless|disco)$/;
const mn = (i) => !!S.man && !P(i)?.bot;
const preT = (c) => {
  if (mn(c.by) || LS.get('semalvo') || !full(c)) return false;
  if (!c.tr && isAura(c) && !/^(player|opponent)/.test(enchF(D(c)))) return true;
  const x = fxText(c);
  if (!x) return false;
  if (modal(x)) return true;
  const p = plan(x, true);
  return !!p && !p.pc && p.some(needs) && !p.some((s) => LATE.test(s.k) || s.must);
};
const aiming = (c) => !!c && c.ch === undefined && !P(c.by).bot && preT(c);
function botAim() {
  const c = S.stack.length && C(S.stack.at(-1));
  if (!c || !P(c.by).bot || c.ch !== undefined || LS.get('semalvo')) return;
  const tx = fxText(c);
  if (!tx || modal(tx)) return;
  const pl = plan(tx, true);
  if (!pl || !pl.some((s) => needs(s) && !LATE.test(s.k))) return;
  const used = [];
  c.ch = pl.map((s) => {
    if (!needs(s) || LATE.test(s.k) || s.must) return null;
    const x = autoPick(c.by, s, c, used);
    if (typeof x === 'string') used.push(x);
    return x ?? null;
  });
}
const noAsk = (c) => {
  if (mn(c.by)) return true;
  if (c.ch !== undefined) return true;
  const x = fxText(c);
  if (!c.tr && isAura(c)) return false;
  if (!x) return true;
  if (modal(x)) return false;
  const p = plan(x, true);
  return !!p && !p.may && !p.some(needs);
};
let at_ = 0,
  asked = null;
function auto() {
  clearTimeout(at_);
  if (!S || S.over || S.mull || S.cover || !S.stack.length || LS.get('manual')) return;
  const id = S.stack.at(-1),
    c = C(id);
  if (P(c.by).bot || (c.by !== S.view && NET) || waiting().length || !full(c)) return;
  const no = noAsk(c);
  if (!no && asked === id) return;
  at_ = setTimeout(
    () => {
      if (!S || S.stack.at(-1) !== id || waiting().length) return;
      if ($('dlg').open || !$('menu').hidden || dg?.g || busy) return auto();
      if (!no) asked = id;
      DO.resolve();
    },
    mn(c.by) ? 2200 : no ? (c.ch !== undefined && c.ch ? 1700 : 1000) : 400,
  );
}
const full = (c) => {
  if (mn(c.by)) return true;
  const x = fxText(c);
  return !x || !!(modal(x) ? modal(x).l.some((y) => plan(y, true)) : plan(x, true));
};
const isAura = (c) => /Aura/.test(D(c).t),
  enchF = (d) => {
    const m = (d.x || '').match(/^Enchant (.+?)(?: you control)?$/m);
    return m ? m[1] : 'permanent';
  };
