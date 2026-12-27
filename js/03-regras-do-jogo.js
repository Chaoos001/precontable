/* ---------- estado ---------- */
const MFD = { n: 'Carta virada para baixo', t: 'Creature', m: '', v: 0, p: '2/2', kw: [], pr: '', x: '' };
let S = null,
  undo = [],
  timer = 0,
  paused = false,
  speed = 1400,
  sel = null,
  tgt = -1,
  force7 = false;
const PH = ['Principal', 'Combate', 'Principal 2', 'Final'];
const ZN = { hand: 'mão', bf: 'campo', gy: 'cemitério', ex: 'exílio', lib: 'grimório', cmd: 'comando' };
const C = (id) => S.cards[id],
  P = (i) => S.pl[i];
const D = (c) => {
  let d = c.d || DB[c.k] || { n: c.k, t: '', m: '', v: 0, kw: [], pr: '', x: '' };
  if (c.mf) return MFD;
  if (c.f && d.b) d = d.b;
  else if (c.sd && d.sp) d = d.sp;
  if (c.cp) d = c.cp.d;
  return c.mut ? mutD(d, c.mut) : d;
};
const is = (c, t) => D(c).t.includes(t) || (t === 'Creature' && !!c.an);
const has = (c, k) => (D(c).kw || []).includes(k) || !!c.eot?.kw.includes(k) || !!c.kwc?.includes(k) || buff(c).kw.includes(k);
const pow = (c) => Math.max(0, (parseInt(c.np || D(c).p) || 0) + (c.pp || 0) + (c.eot?.p || 0) + buff(c).p),
  tou = (c) => (parseInt((c.np || D(c).p || '').split('/')[1]) || 0) + (c.pp || 0) + (c.eot?.t || 0) + buff(c).t;
const haste = (c) => !c.sick || has(c, 'Haste');
const alive = (i) => !P(i).out,
  foes = (i) => S.pl.map((_, j) => j).filter((j) => alive(j) && P(j).team !== P(i).team);
const say = (m) => {
  S.log.push(m);
  if (S.log.length > 300) S.log.shift();
};
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const snap = () => {
  undo.push(JSON.stringify(S));
  if (undo.length > 60) undo.shift();
};
function add(k, o, extra) {
  const id = 'c' + ++S.n;
  S.cards[id] = { id, k, o, ...extra };
  return id;
}
function where(id) {
  for (let i = 0; i < S.pl.length; i++) for (const z in ZN) if (P(i)[z].includes(id)) return [i, z];
  return S.stack.includes(id) ? [-1, 'stack'] : null;
}
function pull(id) {
  const w = where(id);
  if (!w) return;
  const a = w[0] < 0 ? S.stack : P(w[0])[w[1]];
  a.splice(a.indexOf(id), 1);
  return w;
}
function move(id, i, z, bottom, mf) {
  const c = C(id),
    w0 = where(id);
  if (!w0) return;
  if (c.mf && !mf) delete c.mf;
  const off = w0[1] === 'bf' && z !== 'bf',
    host = off
      ? P(w0[0])
          .bf.concat(...S.pl.map((p) => p.bf))
          .filter((b) => C(b)?.at === id)
      : [],
    cre = off && is(c, 'Creature'),
    w = pull(id);
  if (cre && z === 'gy') {
    S.cdn = S.cd === S.turn ? (S.cdn || 1) + 1 : 1;
    S.cd = S.turn;
  }
  if (w[1] === 'gy' && P(w[0])) P(w[0]).gl = S.turn;
  if (off) {
    delete c.stun;
    delete c.kwc;
  }
  if (z !== 'bf') i = c.o;
  const z0 = z;
  if (c.cmd && !S._cmdAsk && (z === 'gy' || z === 'ex') && w[1] !== 'cmd') {
    z = 'cmd';
    say(D(c).n + ' volta para a zona de comando');
  }
  const snap = off ? { ...c } : null;
  if (w[1] !== 'bf' || z !== 'bf') {
    for (const k of [
      'cp',
      'exw',
      'mst',
      'it',
      'cnt',
      'cntk',
      'sum',
      'did',
      'cf',
      'pk',
      'rv',
      'sk',
      'on',
      'et',
      'mk',
      'all',
      'prep',
      'sd',
      'fh',
      'np',
      'npe',
      'mut',
      'pb',
      'fd',
      'ch',
      'pre',
      'cho',
      'ltid',
      'cnt',
      'eot',
      'holds',
      'lt',
      'seen',
      'at',
      'lu',
      'goad',
      'mn',
      'lki',
      'back',
      'tap',
      'pp',
      'ct',
      'dmg',
      'an',
      'dt',
    ])
      delete c[k];
  }
  if (z !== 'bf') {
    if (w[1] !== 'stack' && z !== 'stack') delete c.f;
    delete c.xy;
    delete c.zi;
  }
  if (z === 'bf' && w[1] !== 'bf') {
    c.sick = true;
    c.et = S.turn;
  }
  if (S.att) delete S.att[id];
  const after = () => {
    if (!off) return;
    for (const h of snap.holds || [])
      if (C(h) && where(h)?.[1] === 'ex') {
        say(D(C(h)).n + ' voltou ao campo');
        move(h, C(h).o, 'bf');
      }
    for (const b of new Set(host)) {
      const a = C(b);
      if (!a) continue;
      if (isAura(a)) move(b, a.o, 'gy');
      else delete a.at;
    }
    const x = { c: snap, p: w[0], host };
    fire('leave', x);
    if (z === 'gy' || (c.cmd && z === 'cmd' && z0 !== 'cmd')) {
      fire('gy', x);
      if (cre) fire('die', x);
    }
  };
  if (c.tok && z !== 'bf') {
    delete S.cards[id];
    return after();
  }
  if (bottom) P(i)[z].unshift(id);
  else P(i)[z].push(id);
  after();
  if (w[1] === 'hand' && z === 'gy') {
    P(w[0]).ds = (P(w[0]).ds || 0) + 1;
    fire('disc', { c, p: w[0] });
  }
  if (z === 'bf' && w[1] !== 'bf' && C(id)) {
    if (D(c).t.includes('Planeswalker')) c.ct = parseInt(D(c).ly) || 0;
    fire('enter', { c, p: i });
    lore(c, i);
    warnU(c, i);
  }
}
const warnU = (c, i) => {
  const u = unk(D(c));
  if (u.length && !P(i).bot && !S.mull)
    toast(
      `${D(c).n} tem um gatilho que a mesa não percebe sozinha. Ela ganhou um “!”: quando acontecer, abra o menu da carta e clique em Disparar.`,
    );
};
function draw(i, n = 1) {
  for (; n-- > 0;) {
    const id = P(i).lib.at(-1);
    if (!id) {
      lose(i, 'ficou sem cartas no grimório');
      return;
    }
    move(id, i, 'hand');
    if (!S.mull) {
      P(i).dw = (P(i).dw || 0) + 1;
      fire('draw', { p: i, n: P(i).dw });
    }
  }
}
function lose(i, why) {
  if (P(i).out || S.over) return;
  P(i).out = true;
  say(`${P(i).name} saiu da partida: ${why}`);
  if (S.att) for (const a in S.att) if (S.att[a] === i) delete S.att[a];
  const t = new Set(S.pl.filter((p) => !p.out).map((p) => p.team));
  if (t.size < 2) {
    S.over =
      S.pl
        .filter((p) => !p.out)
        .map((p) => p.name)
        .join(' e ') || 'Ninguém';
    say('Vitória de ' + S.over);
    S.pend = null;
  }
}
function record() {
  if (!S.over || S.rec) return;
  S.rec = true;
  const h = LS.get('hist', []);
  h.unshift({
    d: Date.now(),
    t: S.round || S.turn,
    p: S.pl.map((p, i) => ({
      n: p.name,
      k: S.dk?.[i] || '',
      b: NET ? i !== NET.seat : p.bot,
      w: !p.out,
      c: S.cards[Object.keys(S.cards).find((x) => S.cards[x].cmd && S.cards[x].o === i)]?.k || '',
    })),
  });
  LS.set('hist', h.slice(0, 200));
}
function check() {
  for (let i = 0; i < S.pl.length; i++) {
    const p = P(i);
    for (const id of [...p.bf]) {
      const c = C(id);
      if (
        is(c, 'Creature') &&
        (c.np || numP(D(c))) &&
        (tou(c) <= 0 || (!has(c, 'Indestructible') && ((c.dmg || 0) >= tou(c) || c.dt)))
      ) {
        say(D(c).n + ' morreu');
        move(id, i, 'gy');
      }
    }
    if (p.life <= 0) lose(i, 'vida zerada');
    else if (p.poison >= 10) lose(i, '10 marcadores de veneno');
    else if (Object.values(p.cd).some((v) => v >= 21)) lose(i, '21 de dano do mesmo comandante');
  }
}

/* ---------- mana ---------- */

function cast(i, id, free, o = {}) {
  const c = C(id),
    w = where(id),
    land = is(c, 'Land');
  if (land) {
    if (P(i).landed && P(i).xl && !free) {
      P(i).xl--;
      P(i).landed = false;
    }
    if (P(i).landed && !free)
      return (toast('Você já baixou um terreno neste turno.', ['Baixar outro', () => act(() => cast(i, id, true))]), false);
    const e = entry(i, c);
    let tap = e.tap || o.tap;
    if (P(i).bot && e.ask) {
      if (e.ask === 'reveal') {
        if (e.opts.length) o = { rev: e.opts[0] };
        else tap = true;
      } else if (P(i).life > 12) o = { pay: e.n };
      else tap = true;
    }
    P(i).landed = true;
    say(
      `${P(i).name} baixou ${D(c).n}${tap ? ', virado' : ''}${o.rev ? ', revelando ' + D(C(o.rev)).n : ''}${o.pay ? ', pagando ' + o.pay + ' de vida' : ''}`,
    );
    if (o.pay) lossL(i, o.pay);
    if (tap) c.tp0 = 1;
    move(id, i, 'bf');
    c.sick = false;
    if (tap) c.tap = true;
    delete c.tp0;
    if (w[1] === 'ex') fire('pex', { c, p: i });
    if (w[1] !== 'hand') fire('pnh', { c, p: i });
    return true;
  }
  if (!free) {
    const s = pay(i, id);
    if (!s) {
      toast('Falta mana para ' + D(c).n + '.', ['Jogar sem pagar', () => act(() => cast(i, id, true))]);
      return false;
    }
    spend(i, s);
  }
  if (w[1] === 'cmd') c.tax = (c.tax || 0) + 1;
  pull(id);
  S.stack.push(id);
  if (P(i).bot) {
    const a = addCost(D(c));
    if (a?.k === 'disc') discardN(i, a.n, c);
  }
  c.by = i;
  S.pass = [];
  (P(i).cl ??= []).push(id);
  say(`${P(i).name} conjurou ${D(c).n}`);
  c.fh = w[1] === 'hand' ? 1 : 0;
  fire('cast', { c, p: i });
  if (w[1] === 'ex') fire('pex', { c, p: i });
  if (w[1] !== 'hand') fire('pnh', { c, p: i });
  return true;
}
const NUM = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5 };
function fx(c) {
  const x = D(c).x.replace(/\([^)]*\)/g, '');
  let m;
  if (/(?:^|\n)Counter target/.test(x)) return { k: 'counter' };
  if ((m = x.match(/(?:^|\n)(Destroy|Exile) all creatures/))) return { k: 'wipe', ex: m[1] === 'Exile' };
  if (
    (m = x.match(
      /(?:^|\n)(Destroy|Exile) target (creature|permanent|nonland permanent|creature or planeswalker|artifact or creature)\b/,
    ))
  )
    return { k: 'kill', ex: m[1] === 'Exile' };
  if ((m = x.match(/deals (\d+) damage to (?:any target|target creature)\b/))) return { k: 'burn', n: +m[1] };
  if ((m = x.match(/(?:^|\n)(?:You d|D)raw (a|two|three|four|five) cards?/))) return { k: 'draw', n: NUM[m[1]] };
  return null;
}
function aim(i, e) {
  const f = foes(i);
  const o = f
    .flatMap((j) => P(j).bf.map(C))
    .filter(
      (c) =>
        is(c, 'Creature') &&
        !has(c, 'Hexproof') &&
        !has(c, 'Shroud') &&
        !has(c, 'Indestructible') &&
        (e.k !== 'burn' || tou(c) - (c.dmg || 0) <= e.n),
    );
  return o.sort((a, b) => pow(b) + D(b).v - pow(a) - D(a).v)[0];
}
function wants(i, id) {
  const c = C(id),
    ad = addCost(D(c));
  if (ad && (ad.k !== 'disc' || P(i).hand.length < ad.n + 2)) return false;
  const e = fx(c);
  if (!e) {
    const x = clean(D(c))
        .split('\n')
        .filter((l) => !STR.test(l))
        .join(' '),
      q = plan(x);
    if (!q) return false;
    return (
      q.every((z) => /^(draw|gain|search|tok|raise|plus|look|shuf|nada|opp|prolif|mon)$/.test(z.k)) &&
      (!q.some((z) => z.k === 'raise') || P(i).gy.length > 2) &&
      (!q.some((z) => z.k === 'plus') || P(i).bf.some((b) => is(C(b), 'Creature'))) &&
      P(i).hand.length < 9
    );
  }
  if (e.k === 'counter') return false;
  if (e.k === 'draw') return P(i).hand.length < 7;
  if (e.k === 'wipe')
    return (
      foes(i).reduce((s, j) => s + P(j).bf.filter((x) => is(C(x), 'Creature')).length, 0) >
      2 * P(i).bf.filter((x) => is(C(x), 'Creature')).length + 3
    );
  const t = aim(i, e);
  return !!t && pow(t) >= 3;
}
function apply(c) {
  const i = c.by,
    e = fx(c);
  if (!e) return;
  const go = (t) => {
    say(`${D(c).n} ${e.ex ? 'exilou' : 'destruiu'} ${D(t).n}, de ${P(where(t.id)[0]).name}`);
    move(t.id, where(t.id)[0], e.ex ? 'ex' : 'gy');
  };
  if (e.k === 'draw') draw(i, e.n);
  else if (e.k === 'wipe') {
    for (let j = 0; j < S.pl.length; j++)
      for (const x of [...P(j).bf]) if (is(C(x), 'Creature') && (e.ex || !has(C(x), 'Indestructible'))) go(C(x));
  } else {
    const t = aim(i, e);
    if (t) {
      if (S.pl[where(t.id)[0]].bot === false) toast(`${P(i).name} usou ${D(c).n} em ${D(t).n}.`);
      go(t);
    }
  }
}

/* ---------- turno e combate ---------- */
function begin(i) {
  botMull();
  for (const id in S.cards) {
    if (C(id).goad === i && !C(id).gp) delete C(id).goad;
    if (C(id).cp?.u === 'b' && C(id).cp.i === i) delete C(id).cp;
  }
  mkEnd((q) => q.u === 'b' && q.i === i);
  (S.lh ??= []).push(S.pl.map((p) => p.life));
  if (P(i).ph?.length) {
    const l = P(i).ph;
    P(i).ph = [];
    for (const id of l) if (C(id)) P(i).bf.push(id);
  }
  S.turn++;
  S.t0 = Date.now();
  S.g0 ??= S.t0;
  S.evn = (S.evn || 0) + 1;
  S.round = S.turn === 1 ? 1 : (S.round ?? Math.ceil((S.turn - 1) / S.pl.length)) + (S.wrap ? 1 : 0);
  S.wrap = false;
  for (const q of S.pl) {
    q.dw = 0;
    q.cl = [];
    q.oa = 0;
    q.gn = 0;
    q.ll = 0;
    q.ds = 0;
  }
  P(i).xl = xLand(i);
  S.xc = 0;
  S.atkd = [];
  for (const id of P(i).bf) {
    delete C(id).mn;
    if (C(id).tap) fire('untap', { c: C(id), p: i });
  }
  S.act = i;
  S.ph = 0;
  S.att = {};
  force7 = false;
  const p = P(i);
  p.landed = false;
  for (const id of p.bf) {
    if (C(id).stun > 0) C(id).stun--;
    else C(id).tap = false;
    C(id).sick = false;
  }
  say(`Turno ${S.round}: vez de ${p.name}`);
  S.pass = S.stack.length ? S.pass : [];
  S.pdraw = true;
  S.ending = false;
  delete S.ar;
  if (!p.bot && S.view !== i && !S.over) {
    S.cover = true;
    S.view = i;
  }
  reb(i);
  fire('upkeep', { p: i });
  if (!S.stack.length) settle();
}
function endTurn() {
  if (S.over) return;
  emptyPools();
  S.ph = 3;
  S.ending = true;
  if (!P(S.act).out) {
    if (S.mon === S.act) {
      draw(S.act);
      say(`${P(S.act).name} comprou por ser o monarca`);
    }
    fire('end', { p: S.act });
    if (S.dl) {
      const l = S.dl;
      delete S.dl;
      for (const id of l)
        if (C(id) && where(id)?.[1] === 'ex') {
          say(D(C(id)).n + ' voltou ao campo');
          move(id, C(id).o, 'bf');
        }
    }
  }
  if (!S.stack.length && !S.todo?.length) {
    S.ending = false;
    finishEnd();
  }
}
function finishEnd() {
  emptyPools();
  pbEnd();
  mkEnd((q) => q.u === 't' || (q.u === 'n' && q.i === S.act && S.turn > q.t));
  for (const id in S.cards) {
    const c = C(id);
    delete c.dmg;
    delete c.an;
    delete c.dt;
    delete c.eot;
    if (c.cp?.u === 't') delete c.cp;
    if (c.npe) {
      delete c.np;
      delete c.npe;
    }
  }
  const p = P(S.act);
  if (p.bot && !noMax(S.act)) while (p.hand.length > 7) move(botDisc(S.act), S.act, 'gy');
  if (S.over) return;
  for (const q of S.pl)
    for (const id of [...q.bf]) {
      const b = C(id);
      if (b.back != null) {
        const z = b.back;
        delete b.back;
        if (P(z) && !P(z).out) {
          pull(id);
          P(z).bf.push(id);
        }
      }
    }
  if (S.xt > 0 && !P(S.act).out) {
    S.xt--;
    return begin(S.act);
  }
  let i = S.act;
  do {
    i = (i + 1) % S.pl.length;
    if (i === (S.first ?? 0)) S.wrap = true;
  } while (P(i).out || skipT(i));
  if (P(i).xtn > 0) {
    P(i).xtn--;
    S.xt = (S.xt || 0) + 1;
  }
  begin(i);
}
const canBlock = (b, a) =>
  !b.tap &&
  !prot(a, b) &&
  !noBlk(b, a) &&
  is(b, 'Creature') &&
  !(has(a, 'Flying') && !has(b, 'Flying') && !has(b, 'Reach')) &&
  !/can't be blocked(\.|$)/m.test(D(a).x) &&
  !has(a, 'Unblockable');
function declare() {
  const ids = Object.keys(S.att);
  P(S.act).oa = Math.max(P(S.act).oa || 0, new Set(Object.values(S.att)).size);
  S.atkd = [...new Set([...(S.atkd || []), ...ids])];
  for (const id of ids) {
    if (!has(C(id), 'Vigilance')) {
      C(id).tap = true;
      fire('tap', { c: C(id), p: S.act });
    }
    say(`${D(C(id)).n} ataca ${P(S.att[id]).name}`);
  }
  S.evn = (S.evn || 0) + 1;
  for (const id of ids) fire('attack', { c: C(id), p: S.act, t: S.att[id] });
  if (ids.length) fire('attackp', { p: S.act, ids });
  const def = [...new Set(Object.values(S.att))];
  S.pend = { bl: {}, need: def.filter((i) => !P(i).bot) };
  def.filter((i) => P(i).bot).forEach(botBlock);
  nextBlock();
}
function nextBlock() {
  if (S.pend.need.length) {
    const i = S.pend.need[0];
    if (S.view !== i) {
      S.view = i;
      S.cover = S.pl.filter((p) => !p.bot).length > 1;
    }
    return;
  }
  if (S.stack.length || S.todo?.length) return;
  if (!S.pend.bf) {
    S.pend.bf = 1;
    const bl = S.pend.bl;
    for (const b in bl) if (C(b) && where(b)?.[1] === 'bf') fire('block', { c: C(b), p: where(b)[0] });
    for (const a of new Set(Object.values(bl))) if (C(a) && where(a)?.[1] === 'bf') fire('blocked', { c: C(a), p: S.act });
    if (S.stack.length) return;
  }
  S.evn = (S.evn || 0) + 1;
  damage();
  S.atw = {};
  S.pend = null;
  emptyPools();
  S.att = {};
  if (!S.over) {
    if (S.xc > 0) {
      S.xc--;
      S.ph = 1;
      say('Fase de combate adicional');
      fire('combat', { p: S.act });
    } else {
      S.ph = 2;
      fire('main2', { p: S.act });
    }
  }
  const h = S.pl.findIndex((p, i) => i === S.act && !p.bot);
  if (h >= 0 && S.view !== h) {
    S.view = h;
    S.cover = true;
  }
}
function damage() {
  if (S.fog === S.turn) return;
  const bl = S.pend.bl,
    att = Object.keys(S.att).filter((a) => C(a)),
    def = { ...S.att },
    byA = {};
  for (const b in bl) if (C(b) && C(bl[b])) (byA[bl[b]] ??= []).push(b);
  for (const a in byA)
    if (has(C(a), 'Menace') && byA[a].length < 2) {
      say(D(C(a)).n + ' tem ameaçar: um bloqueador só não basta');
      delete byA[a];
    }
  const on = (id) => C(id) && where(id)?.[1] === 'bf';
  const fs = (id) => has(C(id), 'First strike') || has(C(id), 'Double strike');
  const blocked = new Set(Object.keys(byA));
  const any = [...att, ...Object.values(byA).flat()].some(fs);
  for (const step of any ? [1, 2] : [2]) {
    const ev = [];
    const deals = (id) => (step === 1 ? fs(id) : !any || !fs(id) || has(C(id), 'Double strike'));
    for (const a of att) {
      if (!on(a) || !alive(def[a])) continue;
      const A = C(a),
        bs = (byA[a] || []).filter(on);
      if (deals(a)) {
        let n = pow(A);
        if (!blocked.has(a)) ev.push([a, 'p', def[a], n]);
        else {
          bs.forEach((b, k) => {
            const B = C(b),
              le = has(A, 'Deathtouch') ? 1 : Math.max(0, tou(B) - (B.dmg || 0));
            const x = k === bs.length - 1 && !has(A, 'Trample') ? n : Math.min(n, le);
            n -= x;
            ev.push([a, 'c', b, x]);
          });
          if (n > 0 && has(A, 'Trample')) ev.push([a, 'p', def[a], n]);
        }
      }
      for (const b of bs) if (deals(b)) ev.push([b, 'c', a, pow(C(b))]);
    }
    for (const [s, k, t, n] of ev) {
      if (n <= 0) continue;
      const X = C(s),
        own = where(s)[0];
      if (k === 'p' && pwHit(s, n)) {
      } else if (k === 'p') {
        P(t).life -= n;
        P(t).ll = (P(t).ll || 0) + n;
        if (X.cmd) P(t).cd[s] = (P(t).cd[s] || 0) + n;
        if (/Infect/.test(D(X).kw)) {
          P(t).life += n;
          P(t).poison += n;
        }
        say(`${D(X).n} causou ${n} em ${P(t).name}`);
        if (S.mon === t) {
          S.mon = own;
          say(`${P(own).name} é o monarca`);
        }
        fire('dmg', { c: X, p: own, t, n, cb: 1 });
        fire('loss', { p: t, n });
      } else {
        C(t).dmg = (C(t).dmg || 0) + n;
        if (has(X, 'Deathtouch')) C(t).dt = true;
        fire('hurt', { c: C(t), p: where(t)[0], n });
        fire('dmgc', { c: X, p: own, n });
      }
      if (has(X, 'Lifelink')) gain(own, n);
    }
    check();
    if (S.over) return;
  }
}
function botBlock(i) {
  const bl = S.pend.bl,
    mine = P(i)
      .bf.map(C)
      .filter((c) => is(c, 'Creature') && !c.tap);
  const inc = Object.keys(S.att)
    .filter((a) => S.att[a] === i)
    .map(C)
    .sort((a, b) => pow(b) - pow(a));
  let total = inc.reduce((s, a) => s + pow(a), 0);
  for (const a of inc) {
    if (has(a, 'Menace')) continue;
    const o = mine.filter((b) => !bl[b.id] && canBlock(b, a));
    const safe = o.filter((b) => tou(b) > pow(a) && !has(a, 'Deathtouch')),
      kill = o.filter(
        (b) => (pow(b) >= tou(a) || has(b, 'Deathtouch')) && D(b).v <= D(a).v && !(has(a, 'First strike') && pow(a) >= tou(b)),
      );
    const b =
      safe.sort((x, y) => pow(y) - pow(x))[0] ||
      kill.sort((x, y) => D(x).v - D(y).v)[0] ||
      (total >= P(i).life ? o.sort((x, y) => D(x).v - D(y).v)[0] : null);
    if (b) {
      bl[b.id] = a.id;
      total -= pow(a);
      say(`${D(b).n} bloqueia ${D(a).n}`);
    }
  }
}
function botAttack(i) {
  const f = foes(i);
  if (!f.length) return;
  const t = f.sort((a, b) => P(a).life - P(b).life + (Math.random() - 0.5) * 16)[0];
  const bs = P(t)
    .bf.map(C)
    .filter((c) => is(c, 'Creature') && !c.tap);
  for (const c of P(i).bf.map(C)) {
    if (!is(c, 'Creature') || c.tap || !haste(c) || has(c, 'Defender') || pow(c) < 1) continue;
    const o = bs.filter((b) => canBlock(b, c));
    const mp = Math.max(0, ...o.map((b) => (has(b, 'Deathtouch') ? 99 : pow(b))));
    const mt = Math.max(0, ...o.map(tou));
    if (!o.length || tou(c) > mp || (pow(c) >= mt && Math.random() < 0.45) || pow(c) >= P(t).life) S.att[c.id] = t;
  }
}
function botStep() {
  const i = S.act,
    p = P(i);
  if (S.stack.length) return resolve();
  if ((S.ph === 0 || S.ph === 2) && botLoy(i)) return;
  if (S.ph === 0 || S.ph === 2) {
    const land = [...p.hand, ...pbL(i)].find((id) => is(C(id), 'Land'));
    if (land && !p.landed) return void cast(i, land);
    const o = [...p.cmd, ...p.hand, ...pbL(i)]
      .filter(
        (id) =>
          !is(C(id), 'Land') &&
          !/Aura/.test(D(C(id)).t) &&
          addCost(D(C(id)))?.k !== '?' &&
          (!/Instant|Sorcery/.test(D(C(id)).t) || wants(i, id)) &&
          DB[C(id).k] &&
          pay(i, id),
      )
      .sort((a, b) => D(C(b)).v - D(C(a)).v)[0];
    if (o) return void cast(i, o);
    if (S.ph === 2) return endTurn();
    S.ph = 1;
    fire('combat', { p: i });
    return;
  }
  if (S.ph === 1) {
    botAttack(i);
    botGoad(i);
    botTax(i);
    botPw(i);
    if (Object.keys(S.att).length) declare();
    else {
      S.ph = 2;
      fire('main2', { p: i });
    }
    return;
  }
  endTurn();
}
function loop() {
  clearTimeout(timer);
  prio();
  auto();
  if (S?.todo?.length) {
    setTimeout(todo);
    return;
  }
  if (!S || S.over || (NET ? S.hold || !driver() : paused) || S.mull || S.cover || $('dlg').open || !$('menu').hidden || dg?.g)
    return;
  const go = (f, t) =>
    (timer = setTimeout(() => {
      if (dg?.g) return loop();
      S.evn = (S.evn || 0) + 1;
      f();
      check();
      settle();
      draw_();
    }, t));
  if (S.stack.length) {
    const w = waiting(),
      b = w.find((i) => P(i).bot);
    if (b != null) return go(() => botPass(b), Math.min(350, speed / 3));
    if (!w.length && P(C(S.stack.at(-1)).by).bot) go(() => resolve(), speed);
    return;
  }
  if (S.pend?.need.length || !P(S.act).bot) return;
  go(botStep, speed);
}
