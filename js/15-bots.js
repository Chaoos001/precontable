/* ---------- cabeça dos bots ---------- */
const landsN = (i) => P(i).bf.filter((x) => is(C(x), 'Land')).length,
  crs = (i) =>
    P(i)
      .bf.map(C)
      .filter((c) => is(c, 'Creature')),
  sum = (l, f) => l.reduce((a, x) => a + f(x), 0);
const safeN = (f, d = 0) => {
  try {
    const r = f();
    return Number.isFinite(r) ? r : d;
  } catch {
    return d;
  }
};
const availM = (i) =>
    sum(
      sources(i).filter((s) => !s.tr),
      (s) => s.q || 1,
    ) + poolN(i),
  costT = (r) => r.p.length + r.g;
/* quanto vale cada passo de um efeito, em pontos parecidos com o custo de mana */
function stepVal(i, s, c) {
  const mul = s.mul
      ? safeN(() => count(i, c, s.mul), 1)
      : s.w && typeof s.w === 'string' && !/scry|surveil/.test(s.w) && amtOk(s.w)
        ? safeN(() => amt(i, c, s.w), 1)
        : 1,
    n = (s.n || 1) * mul,
    team = (x) => P(where(x)?.[0])?.team === P(i).team,
    pk = () => {
      try {
        return autoPick(i, s, c);
      } catch {
        return null;
      }
    },
    hit = (f) => {
      const t = pk();
      return typeof t === 'string' && t[0] === 'c' && C(t) ? (team(t) ? -1 : 1) * val(t) * f : 0;
    };
  switch (s.k) {
    case 'nada':
    case 'shuf':
    case 'man':
      return 0;
    case 'draw':
      return 2.4 * Math.min(n, 7);
    case 'impulse':
    case 'until':
      return 1.8 * Math.min(s.q || 1, 4);
    case 'look':
      return 0.35 * (s.n || 1);
    case 'dig':
    case 'digo':
      return 2.5;
    case 'search': {
      const l = pk() || [];
      if (!l.length) return 0;
      return s.to === 'bf' || s.cult
        ? sum(l, (x) => (is(C(x), 'Land') ? (landsN(i) < 8 ? 4.5 : 1.5) : 1 + D(C(x)).v))
        : sum(l, (x) => (is(C(x), 'Land') ? (landsN(i) < 6 ? 2.2 : 0.8) : 3.2));
    }
    case 'tok': {
      const q = (s.q || 1) * mul,
        [a, b] = (s.p || '').split('/').map(Number);
      return (
        Math.min(q, 12) *
        (s.p
          ? 0.5 + (s.px ? 3 : (a || 0) * 0.7 + (b || 0) * 0.45) + (s.kw?.length || 0) * 0.4
          : /Treasure|Gold/.test(s.n)
            ? 1.6
            : 1.2)
      );
    }
    case 'gain':
      return n * (P(i).life < 15 ? 0.45 : 0.2);
    case 'lose':
      return P(i).life - n < 6 ? -30 : -0.3 * n;
    case 'opp':
      return foes(i).some((j) => P(j).life <= n) ? 40 : 0.45 * n * foes(i).length;
    case 'onl':
    case 'closs':
      return 0.5 * n;
    case 'dmg': {
      const t = pk();
      if (!t) return 0;
      if (t[0] === 'p') return P(+t[1]).life <= n ? 40 : 0.45 * n;
      return val(t) * 0.85;
    }
    case 'destroy':
      return hit(0.95);
    case 'exile':
      return hit(1);
    case 'bounce':
      return hit(0.45);
    case 'tobot':
    case 'totop':
    case 'assim':
      return hit(0.85);
    case 'steal':
      return hit(1.4);
    case 'tap':
      return hit(0.15);
    case 'goad':
      return hit(0.25);
    case 'blink':
      return 1;
    case 'mass': {
      const f = s.f || 'creature';
      let z = 0;
      S.pl.forEach(
        (p, j) =>
          p.out ||
          p.bf.forEach((x) => {
            const b = C(x);
            if (safeN(() => (filt(f, b) ? 1 : 0)) && !(has(b, 'Indestructible') && !s.ex))
              z += (p.team === P(i).team ? -1.25 : 0.8) * (val(x) + 1);
          }),
      );
      return z;
    }
    case 'plus':
      return 1.1 * Math.min(n, 8) * (s.all || s.each ? Math.max(1, crs(i).length) : crs(i).length ? 1 : 0);
    case 'pump':
      return 0.3;
    case 'raise':
      return sum(
        (pk() || []).filter((x) => C(x)),
        (x) => (s.to === 'hand' ? 0.6 : 1.1) * (D(C(x)).v + 1),
      );
    case 'prolif':
      return 1;
    case 'mon':
      return S.mon === i ? 0 : 3;
    case 'copy':
      return 4;
    case 'edict':
    case 'tedict':
      return 2.6;
    case 'edisc':
    case 'tdisc':
      return 1.6;
    case 'disc':
      return -1.2 * (s.n || 1);
    case 'dhand':
      return -1.2 * P(i).hand.length;
    case 'mill':
      return 0.1;
    case 'gyex':
    case 'gyexall':
    case 'gy1':
      return 0.4;
    case 'sacself':
    case 'exself':
      return -0.5 * (C(c.src) ? val(c.src) : 0);
    case 'sacme':
    case 'onsac':
      return -1.5;
    case 'add':
    case 'addany':
    case 'mana2':
    case 'mana3':
      return 0.4;
    case 'untap':
      return 0.4;
    case 'xc':
      return crs(i).length > 2 ? 4 : 0;
    case 'v2': {
      const bad1 = NEG.test(s.v) || s.a?.w === '-1/-1' || s.a?.p < 0;
      let l =
        s.ob.h === 'tg'
          ? [pk()]
          : s.ob.h === 'set' || s.ob.h === 'pick'
            ? safeL(() => setL(i, c, s.ob.q))
            : s.ob.h === 'self'
              ? [c.src]
              : [];
      l = l.filter((x) => typeof x === 'string' && C(x) && where(x));
      if (s.ob.h === 'pick')
        l = l.sort((a, b) => (bad1 ? team(a) - team(b) || val(b) - val(a) : val(b) - val(a))).slice(0, s.ob.n);
      const w = {
        destroy: 0.95,
        exile: 1,
        sacrifice: 1,
        hand: 0.45,
        top: 0.8,
        bot: 0.9,
        shuf: 0.9,
        tap: 0.12,
        goad: 0.2,
        dmg: 0.5,
        take: 1.4,
        copy: 0.9,
        phase: 0.2,
      }[s.v];
      if (s.v === 'sacrifice') return -0.6 * sum(l.slice(0, 1), val);
      if (s.v === 'copy') return sum(l, val) * 0.9;
      if (s.v === 'take')
        return (
          sum(
            l.filter((x) => !team(x)),
            val,
          ) * 1.4
        );
      if (w) return sum(l, (x) => (team(x) ? -1.1 : 1) * (val(x) + 0.5) * w);
      if (s.v === 'ctr') {
        const k = s.a?.n || 1;
        return sum(l, (x) => (team(x) === !bad1 ? 1 : -1) * k);
      }
      return 0.4 * Math.min(l.length, 4);
    }
    case 'ask': {
      const l = safeL(() => askL(i, c, s));
      if (!l.length && s.src !== 'top') return 0;
      const t = l.sort((a, b) => D(C(b)).v - D(C(a)).v).slice(0, s.n);
      return s.op === 'raise'
        ? sum(t, (x) => (s.a?.to === 'bf' ? 1.1 : 0.6) * (D(C(x)).v + 1))
        : s.op === 'hand' || s.op === 'free'
          ? sum(t, (x) => 0.9 * D(C(x)).v + 0.5)
          : s.op === 'srch'
            ? s.a?.to === 'bf'
              ? 4.5
              : 3
            : s.op === 'dig'
              ? 2.5
              : s.op === 'disc'
                ? 0.6
                : 0.4;
    }
    case 'pl': {
      const v = sum(s.L, (z) => stepVal(i, z.k === 'v2' && z.v === 'sacrifice' ? { k: 'edict' } : z, c));
      if (s.w === 'you') return v;
      if (/^each player/.test(s.w)) return 0.1 * v;
      return /draw|gain|tok|search/.test(s.L.map((z) => z.k).join())
        ? -0.7 * v
        : Math.abs(v) * (/^each/.test(s.w) ? foes(i).length * 0.8 : 1);
    }
    case 'may':
      return Math.max(
        0,
        sum(s.L, (z) => stepVal(i, z, c)),
      );
    case 'multi':
      return sum(s.L, (z) => stepVal(i, z, c));
  }
  return 0.7;
}
const safeL = (f) => {
  try {
    return f() || [];
  } catch {
    return [];
  }
};
const planVal = (i, pl, c) => (pl ? sum([...pl], (s) => safeN(() => stepVal(i, s, c), 0)) : -1);
const fxVal = (i, tx, c, full) => {
  const md = modal(tx);
  if (md) {
    const l = md.l.map((y) => planVal(i, plan(y, !full), c)).sort((a, b) => b - a);
    return l.length ? sum(l.slice(0, md.min || 1), (x) => x) : -1;
  }
  const p = plan(tx, !full);
  return p ? planVal(i, p, c) - (p.pc ? costT(costOf(p.pc)) * 0.3 : 0) : -1;
};
/* terrenos: cor que falta primeiro, virado quando não faz diferença */
const PIP = 'WUBRG';
function needC(i) {
  const w = {},
    h = {};
  for (const k of PIP) {
    w[k] = 0;
    h[k] = 0;
  }
  for (const x of [...P(i).hand, ...P(i).cmd])
    for (const z of costOf(D(C(x)).m).p) for (const k of z) if (k in w) w[k] += 1 / z.length;
  for (const x of P(i).bf) {
    const d = D(C(x));
    for (const k of new Set(d.pr || '')) if (k in h) h[k]++;
  }
  for (const k of PIP) w[k] = w[k] ? w[k] / (1 + 2.2 * h[k]) + (h[k] ? 0 : 2) : 0;
  return w;
}
const isFetch = (d) =>
  /Sacrifice ~: Search your library for/i.test(clean(d)) || /Sacrifice ~[^:\n]*: Search your library/i.test(clean(d));
function landV(i, x, w = needC(i)) {
  const d = D(C(x));
  let v =
    sum(
      [...new Set(d.pr || '')].filter((k) => k in w),
      (k) => w[k],
    ) + (d.pr?.length ? 1 : 0);
  if (isFetch(d)) v += 1.6 + 0.8 * Math.max(0, ...Object.values(w));
  return v + (/Basic/.test(d.t) ? 0 : 0.15);
}
function landPlay(i, ids) {
  const w = needC(i),
    m = availM(i),
    tight = [...P(i).hand, ...P(i).cmd].some((x) => !is(C(x), 'Land') && costT(cost(x)) === m + 1);
  return ids
    .map((x) => {
      const d = D(C(x)),
        t = safeN(() => (entry(i, C(x)).tap ? 1 : 0)) || isFetch(d);
      return [x, landV(i, x, w) + (t ? (tight ? -2.5 : 0.8) : 0)];
    })
    .sort((a, b) => b[1] - a[1])[0][0];
}
function landFind(i, l, n) {
  const o = [],
    w = needC(i),
    pool = [...l];
  while (o.length < n && pool.length) {
    pool.sort((a, b) => landV(i, b, w) - landV(i, a, w));
    const x = pool.shift();
    o.push(x);
    for (const k of new Set(D(C(x)).pr || '')) if (k in w) w[k] *= 0.3;
  }
  return o;
}
{
  const a0 = autoPick;
  autoPick = function (i, s, c, used) {
    if (s.k === 'search' && P(i).lib.length) {
      const l = P(i).lib.filter((x) => !s.f || filt(s.f, C(x)));
      if (l.length && l.every((x) => is(C(x), 'Land'))) return landFind(i, l, s.n || 1);
    }
    return a0(i, s, c, used);
  };
}
/* valor de conjurar uma carta agora */
function auraT(i, id) {
  const d = D(C(id)),
    x = clean(d),
    f = enchF(d);
  if (/^(player|opponent)/.test(f) || !okF(f)) return null;
  const hurtful =
      /[Ee]nchanted \w+(?: \w+)* (?:can't|loses|gets -|doesn't|is a Treasure|phases)|You control enchanted|has base power and toughness [01]\/|gain control of enchanted/.test(
        x,
      ),
    own = /Enchant .+ you control/.test(d.x || '') || !hurtful;
  const l = S.pl
    .flatMap((p, j) => (p.out || (own ? j !== i : p.team === P(i).team) ? [] : p.bf))
    .filter((x) => filt(f, C(x)) && (own || (!has(C(x), 'Hexproof') && !has(C(x), 'Shroud'))));
  return l.sort((a, b) => val(b) + (own && !C(b).sick ? 1 : 0) - val(a) - (own && !C(a).sick ? 1 : 0))[0] || null;
}
function spellVal(i, id) {
  const c = C(id),
    d = D(c),
    ad = addCost(d);
  if (ad && (ad.k !== 'disc' || P(i).hand.length < ad.n + 2)) return -1;
  if (/Legendary/.test(d.t) && P(i).bf.some((x) => D(C(x)).n === d.n)) return -1;
  const x = fxText(c);
  if (/Instant|Sorcery/.test(d.t)) {
    if (/(^|\n)Counter target/.test(d.x || '')) return -1;
    let v = x ? fxVal(i, x, { ...c, src: id }) : -1;
    if (/\{X\}/.test(d.m || '')) v = v > 0 ? v : 1.5;
    return v - (ad ? 1.2 : 0);
  }
  if (/Aura/.test(d.t)) return auraT(i, id) ? d.v * 1.1 + 1 : -1;
  let v = d.v * 1.2 + 1 + (c.cmd ? 2 : 0);
  if (makesMana(d)) v += landsN(i) < 6 ? 3.2 : 0.2;
  if (/Equipment/.test(d.t) && !crs(i).length) v -= 1.5;
  if (/Planeswalker/.test(d.t)) v += 1.5;
  for (const t of trigs(d)) if (/^~ enters/.test(t.c)) v += Math.max(-3, Math.min(6, fxVal(i, t.e, { ...c, src: id }) * 0.6));
  return v;
}
/* melhor combinação de cartas para a mana disponível */
function hand2(i) {
  const p = P(i),
    m = availM(i),
    tr = sources(i).filter((s) => s.tr).length;
  let l = [...new Set([...p.cmd, ...p.hand, ...pbL(i)])]
    .filter((x) => C(x) && !is(C(x), 'Land') && DB[C(x).k])
    .map((x) => {
      const c = C(x),
        xn = ((D(c).m || '').match(/\{X\}/g) || []).length;
      delete c.xv;
      let k = costT(cost(x));
      if (xn) {
        const q = Math.floor((m + tr - k) / xn);
        if (q < 2) return null;
        c.xv = q;
        k = costT(cost(x));
      }
      if (k > m + tr || !pay(i, x)) return null;
      const v = spellVal(i, x);
      return v > 0.9 ? { x, k, v } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.v - a.v)
    .slice(0, 10);
  let best = [0, []];
  for (let b = 1; b < 1 << l.length; b++) {
    let k = 0,
      v = 0;
    const o = [];
    for (let j = 0; j < l.length; j++)
      if ((b >> j) & 1) {
        k += l[j].k;
        v += l[j].v;
        o.push(l[j]);
      }
    if (k > m + tr) continue;
    v -= Math.max(0, k - m) * 0.8;
    if (v > best[0]) best = [v, o];
  }
  return { l: best[1], m, used: sum(best[1], (o) => o.k) };
}
const early = (c) => {
  const d = D(c);
  return (
    (makesMana(d) && !is(c, 'Creature')) ||
    /Instant|Sorcery|Equipment|Aura|Planeswalker/.test(d.t) ||
    has(c, 'Haste') ||
    /(?:[Oo]ther )?[Cc]reatures you control (?:get|have)/.test(d.x || '')
  );
};
/* ativar uma habilidade pagando todos os custos */
const worst = (i, f, no) =>
  P(i)
    .bf.filter((x) => x !== no && !C(x).cmd && filt(f, C(x)))
    .sort(
      (a, b) => val(a) + (C(a).tok ? -2 : 0) + (isTre(C(a)) ? 1.5 : 0) - val(b) - (C(b).tok ? -2 : 0) - (isTre(C(b)) ? 1.5 : 0),
    )[0];
function botDisc(i, no) {
  const l = P(i).hand.filter((x) => x !== no),
    bl = landsN(i),
    hl = l.filter((x) => is(C(x), 'Land')).length;
  return l.sort((a, b) => {
    const k = (x) => {
      const c = C(x);
      if (is(c, 'Land')) return bl + hl > 7 ? -5 : hl > 2 ? 1 : bl < 5 ? 9 : 3;
      const v = D(c).v;
      return v > bl + 4 ? 0.5 : Math.max(1.5, v * 1.1 + (makesMana(D(c)) && bl < 5 ? 3 : 0));
    };
    return k(a) - k(b);
  })[0];
}
function abVal(i, id, a) {
  const c = C(id);
  if (a.note || a.loy || a.crew || a.eq || !a.e) return -1;
  if (/\bX\b/.test(a.e) && !/where X is/.test(a.e)) return -1;
  if (/^Add /.test(a.e)) return -1;
  const pl = modal(a.e) ? null : plan(a.e);
  if (!pl && !modal(a.e)) return -1;
  if (pl && pl.every((s) => /^(pump|untap|add|addany|nada|mana2|mana3)$/.test(s.k) || s.v === 'pump' || s.v === 'untap'))
    return -1;
  const cx = { ...c, src: id, tr: 1, lki: { p: pow(c), t: tou(c) } };
  if (pl && pl.some((s) => s.tg && !s.tg.o && needs(s) && autoPick(i, s, cx) == null)) return -1;
  let v = fxVal(i, a.e, cx, true);
  if (a.sself || a.eself) v -= is(c, 'Land') ? 3 : c.tok ? 0.5 : 0.75 * val(id);
  if (a.sac) {
    const z = worst(i, a.sac, a.so2 ? id : null);
    if (!z) return -1;
    v -= Math.max(0.5, val(z)) + (C(z).tok ? 0 : 0.8);
  }
  if (a.disc) v -= 1.4 * a.disc;
  if (a.life) v -= P(i).life - a.life < 10 ? 9 : 0.3 * a.life;
  if (a.rem) v -= 0.8 * a.rem;
  if (a.tap && is(c, 'Creature') && S.ph === 0) v -= 0.45 * pow(c);
  return v - 0.22 * costT(costOf(a.m));
}
function botAct(i, id, ix) {
  const c = C(id),
    a = acts(D(c))[ix],
    mana = payM(i, costOf(a.m), id);
  if (!mana) return false;
  const sc = a.sac ? worst(i, a.sac, a.so2 ? id : null) : null;
  if (a.sac && !sc) return false;
  if (c.bu?.t !== S.turn) c.bu = { t: S.turn, n: 0 };
  c.bu.n++;
  spend(i, mana);
  if (a.tap) {
    c.tap = true;
    fire('tap', { c, p: i });
  }
  if (a.life) lossL(i, a.life);
  if (a.rem) {
    if (c.ct >= a.rem) c.ct -= a.rem;
    else c.pp -= a.rem;
  }
  const snap = { ...c },
    sk = sc ? { sp: pow(C(sc)), st: tou(C(sc)), sv: D(C(sc)).v } : {};
  for (let k = 0; k < (a.disc || 0); k++) {
    const h = botDisc(i, id);
    if (h) move(h, i, 'gy');
  }
  if (sc) sacf(sc);
  const lk = { p: pow(c), t: tou(c), ...sk };
  if (a.sself) sacf(id);
  if (a.eself) move(id, i, 'ex');
  const t = pushT(snap, i, a.e, {}, 1);
  C(t).lki = lk;
  say(`${P(i).name} ativou ${D(snap).n}`);
  return true;
}
function botUse(i, free) {
  const l = [];
  for (const id of P(i).bf) {
    const c = C(id);
    if ((c.bu?.t === S.turn ? c.bu.n : 0) >= 2) continue;
    acts(D(c)).forEach((a, k) => {
      if (free !== !costT(costOf(a.m)) || !canAct(id, a)) return;
      if (free && a.tap && is(c, 'Creature') && S.ph === 0 && !a.sself) return;
      const v = safeN(() => abVal(i, id, a), -1);
      if (v >= 0.35) l.push([v, id, k]);
    });
  }
  l.sort((a, b) => b[0] - a[0]);
  return l.length ? botAct(i, l[0][1], l[0][2]) : false;
}
/* equipar, tripular, reciclar */
const evade = (i, c) => !foes(i).some((j) => crs(j).some((b) => canBlock(b, c)));
function botEquip(i, left) {
  for (const id of P(i).bf) {
    const c = C(id);
    if (c.bu?.t === S.turn && c.bu.n) continue;
    const a = acts(D(c)).find((a) => a.eq);
    if (!a || costT(costOf(a.m)) > left) continue;
    const ok = P(i).bf.filter(
        (b) =>
          b !== id &&
          is(C(b), 'Creature') &&
          !C(b).tap &&
          haste(C(b)) &&
          !has(C(b), 'Defender') &&
          (a.eq === 'creature' || filt(a.eq.includes('creature') ? a.eq : a.eq + ' creature', C(b))),
      ),
      sc = (b) => {
        const x = C(b);
        return pow(x) + (evade(i, x) ? 3 : 0) + (x.cmd ? 2 : 0) + (has(x, 'Double strike') ? 2 : 0);
      },
      t = ok.sort((x, y) => sc(y) - sc(x))[0];
    if (!t || c.at === t || (C(c.at) && where(c.at)?.[0] === i && ok.includes(c.at) && sc(t) < sc(c.at) + 3)) continue;
    const m = payM(i, costOf(a.m), id);
    if (!m) continue;
    spend(i, m);
    c.at = t;
    c.bu = { t: S.turn, n: 1 };
    say(`${P(i).name} equipou ${D(c).n} em ${D(C(t)).n}`);
    return true;
  }
  return false;
}
function botCrew(i) {
  for (const id of P(i).bf) {
    const c = C(id);
    if (c.an || c.tap || !haste(c)) continue;
    const a = acts(D(c)).find((a) => a.crew);
    if (!a) continue;
    const p = parseInt(D(c).p) || 0,
      l = crs(i)
        .filter((b) => b.id !== id && !b.tap)
        .sort((x, y) => (haste(x) ? 1 : 0) - (haste(y) ? 1 : 0) || pow(x) - pow(y)),
      s = [];
    let q = 0;
    for (const b of l) {
      if (q >= a.crew) break;
      s.push(b);
      q += pow(b);
    }
    if (q < a.crew || sum(s.filter(haste), pow) >= p) continue;
    s.forEach((b) => {
      b.tap = true;
    });
    c.an = true;
    say(`${P(i).name} tripulou ${D(c).n}`);
    return true;
  }
  return false;
}
function botCycle(i) {
  const bl = landsN(i);
  for (const id of P(i).hand) {
    const c = C(id),
      a = acts(D(c)).find((a) => a.hand && a.cy != null);
    if (!a || !(is(c, 'Land') ? bl > 6 : D(c).v > bl + 2 || (a.cy && bl < 4 && D(c).v > bl))) continue;
    const m = payM(i, costOf(a.m));
    if (!m) continue;
    spend(i, m);
    const s = { ...c };
    say(`${P(i).name} reciclou ${D(c).n}`);
    move(id, i, 'gy');
    fire('cycle', { c: C(id), p: i });
    pushT(
      s,
      i,
      a.cy
        ? `search your library for a ${a.cy === 'Basic land' ? 'basic land' : a.cy} card, reveal it, put it into your hand, then shuffle.`
        : 'draw a card.',
      {},
      1,
    );
    return true;
  }
  return false;
}
function botCast(i, x) {
  const c = C(x),
    t = /Aura/.test(D(c).t) ? auraT(i, x) : null;
  cast(i, x);
  if (t && S.stack.includes(x)) C(x).ch = t;
}
botStep = function () {
  const i = S.act,
    p = P(i);
  if (S.stack.length) return resolve();
  if (S.ph === 0 || S.ph === 2) {
    if (botLoy(i)) return;
    const ls = [...p.hand, ...pbL(i)].filter((x) => is(C(x), 'Land'));
    if (ls.length && (!p.landed || p.xl)) return void cast(i, landPlay(i, ls));
    if (botUse(i, true)) return;
    const h = hand2(i),
      now = h.l
        .filter((o) => S.ph === 2 || early(C(o.x)))
        .sort((a, b) => (makesMana(D(C(b.x))) ? 9 : 0) + b.v - (makesMana(D(C(a.x))) ? 9 : 0) - a.v)[0];
    if (now) return botCast(i, now.x);
    const left = h.m - h.used;
    if (S.ph === 0 && (botEquip(i, left) || botCrew(i))) return;
    if (S.ph === 2) {
      const fb = p.gy.find((x) => gyF(i, x) && payM(i, costOf(gyF(i, x).m)) && (gyF(i, x).k !== 'fb' || spellVal(i, x) > 1));
      if (fb) {
        gyCast(i, fb);
        if (where(fb)?.[1] !== 'gy') return;
      }
      if (botUse(i, false) || botEquip(i, left) || botCycle(i)) return;
      return endTurn();
    }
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
};
/* ataque: procura dano letal, troca boa ou caminho livre, e guarda defesa quando está em perigo */
const kills = (b, a) =>
  !has(a, 'Indestructible') &&
  ((has(b, 'Deathtouch') && pow(b) > 0) || pow(b) >= tou(a) - (a.dmg || 0)) &&
  !(
    (has(a, 'First strike') || has(a, 'Double strike')) &&
    !has(b, 'First strike') &&
    !has(b, 'Double strike') &&
    pow(a) >= tou(b) - (b.dmg || 0)
  );
botAttack = function (i) {
  const f = foes(i);
  if (!f.length) return;
  let A = crs(i).filter((c) => !c.tap && haste(c) && !has(c, 'Defender') && !has(c, 'NoAttack') && pow(c) > 0);
  if (!A.length) return;
  const me = P(i),
    hitP = (c) => pow(c) * (has(c, 'Double strike') ? 2 : 1),
    bl = (j) => crs(j).filter((b) => !b.tap && !has(b, 'NoBlock'));
  for (const j of [...f].sort((a, b) => P(a).life - P(b).life)) {
    const B = bl(j),
      l = [...A].sort((a, b) => hitP(b) - hitP(a)),
      open = l.filter((a) => !B.some((b) => canBlock(b, a))),
      blk = l.filter((a) => !open.includes(a)).slice(B.length);
    if (sum([...open, ...blk], hitP) >= P(j).life || open.some((a) => a.cmd && (P(j).cd[a.id] || 0) + hitP(a) >= 21)) {
      for (const a of A) S.att[a.id] = j;
      return;
    }
  }
  const army = f.map((j) =>
      sum(
        crs(j).filter((b) => !has(b, 'Defender')),
        pow,
      ),
    ),
    risk = Math.max(0, ...army);
  if (me.life <= risk + 3) {
    const need2 = Math.min(A.length, Math.ceil(Math.max(...f.map((j) => crs(j).length)) * 0.6));
    const keep = A.filter((a) => !has(a, 'Vigilance'))
      .sort((a, b) => tou(b) - tou(a))
      .slice(0, Math.max(0, need2 - crs(i).filter((c) => !A.includes(c) && !c.tap).length));
    A = A.filter(
      (a) => !keep.includes(a) || (f.some((j) => !bl(j).some((b) => canBlock(b, a))) && pow(a) >= 4 && me.life > risk),
    );
  }
  const top = Math.max(...f.map((j) => sum(crs(j), (c) => val(c.id))), 1);
  for (const a of A) {
    let best = [0.3, null];
    for (const j of f) {
      const B = bl(j).filter((b) => canBlock(b, a)),
        K = B.filter((b) => kills(b, a));
      let v;
      if (!B.length || (has(a, 'Menace') && B.length < 2)) v = hitP(a) * 1.1;
      else if (!K.length) v = hitP(a) * 0.55 + 0.5;
      else {
        const t = K.filter((b) => pow(a) >= tou(b) - (b.dmg || 0) || has(a, 'Deathtouch')),
          worse = K.sort((x, y) => val(x.id) - val(y.id))[0];
        v =
          t.length === K.length && val(worse.id) >= val(a.id) + (a.cmd ? 4 : 0)
            ? 0.9
            : A.length > bl(j).length + 2 && !a.cmd
              ? hitP(a) * 0.35 - 0.3 * val(a.id)
              : -2;
      }
      if (v > 0) {
        v *= 1 + Math.max(0, (22 - P(j).life) / 30);
        v +=
          (0.8 * sum(crs(j), (c) => val(c.id))) / top +
          (S.mon === j ? 1.5 : 0) +
          (/[Ww]henever ~ (?:attacks|deals combat damage to a player)/.test(clean(D(a))) ? 1 : 0) +
          (a.cmd ? (P(j).cd[a.id] || 0) * 0.12 : 0) +
          Math.random() * 0.4;
      }
      if (v > best[0]) best = [v, j];
    }
    if (best[1] != null) S.att[a.id] = best[1];
  }
};
/* bloqueio: evita a morte, bloqueia de graça, troca quando compensa */
botBlock = function (i) {
  const bl = S.pend.bl,
    me = P(i),
    inc = Object.keys(S.att)
      .filter((a) => S.att[a] === i)
      .map(C)
      .sort((a, b) => pow(b) - pow(a)),
    hitP = (c) => pow(c) * (has(c, 'Double strike') ? 2 : 1);
  let tot = sum(inc, hitP);
  const free = () => crs(i).filter((c) => !c.tap && !bl[c.id]),
    put = (b, a) => {
      bl[b.id] = a.id;
      say(`${D(b).n} bloqueia ${D(a).n}`);
    },
    low = (x, y) => val(x.id) - val(y.id);
  for (const a of inc) {
    const men = has(a, 'Menace'),
      o = free().filter((b) => canBlock(b, a));
    if (!o.length || (men && o.length < 2)) continue;
    const dead = tot >= me.life || (a.cmd && (me.cd[a.id] || 0) + hitP(a) >= 21),
      kl = (b) => (pow(b) >= tou(a) - (a.dmg || 0) || has(b, 'Deathtouch')) && !has(a, 'Indestructible'),
      safe = o.filter((b) => !kills(a, b)),
      cut = (b) => {
        tot -= has(a, 'Trample') ? Math.min(hitP(a), tou(b)) : hitP(a);
      };
    if (men) {
      if (dead) {
        const z = [...o].sort(low).slice(0, 2);
        z.forEach((b) => put(b, a));
        cut(z[0]);
      }
      continue;
    }
    const b =
      safe.filter(kl).sort(low)[0] ||
      safe.sort((x, y) => tou(y) - tou(x))[0] ||
      o.filter((b) => kl(b) && val(b.id) <= val(a.id) && !b.cmd).sort(low)[0] ||
      (dead ? o.filter(kl).sort(low)[0] || [...o].sort(low)[0] : null);
    if (b) {
      put(b, a);
      cut(b);
      continue;
    }
    if (me.life > 0 && pow(a) >= 5) {
      const g = o
        .filter((x) => !x.cmd)
        .sort((x, y) => pow(y) - pow(x))
        .slice(0, 2);
      if (
        g.length === 2 &&
        !has(a, 'Indestructible') &&
        !has(a, 'Deathtouch') &&
        !has(a, 'First strike') &&
        pow(g[0]) + pow(g[1]) >= tou(a) - (a.dmg || 0) &&
        val(a.id) > Math.max(val(g[0].id), val(g[1].id)) + 1 &&
        pow(a) < tou(g[0]) + tou(g[1])
      ) {
        g.forEach((x) => put(x, a));
        cut(g[0]);
      }
    }
  }
};
/* mão inicial: bots não ficam com mão sem terreno */
function botMull() {
  if (S.bm) return;
  S.bm = 1;
  const q = S.mull;
  S.mull = true;
  S.pl.forEach((p, i) => {
    if (!p.bot) return;
    for (let k = 0; k < 3; k++) {
      const n = p.hand.filter((x) => is(C(x), 'Land')).length;
      if (n >= 2 && n <= 5) break;
      for (const x of [...p.hand]) move(x, i, 'lib');
      shuffle(p.lib);
      draw(i, 7);
      p.mu = k + 1;
      if (k) say(`${p.name} fez mulligan`);
    }
    for (let k = 1; k < (p.mu || 0); k++) {
      const x = botDisc(i);
      if (x) move(x, i, 'lib', true);
    }
  });
  S.mull = q;
}
