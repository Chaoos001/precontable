/* ---------- reserva de mana ---------- */
const MC = ['W', 'U', 'B', 'R', 'G', 'C'],
  MN = { W: 'Branca', U: 'Azul', B: 'Preta', R: 'Vermelha', G: 'Verde', C: 'Incolor' },
  MCOL = { W: '#f3e7b3', U: '#7db7ea', B: '#9a8fa6', R: '#f08a6c', G: '#7cc28c', C: '#d5cfc8' };
const pool = (i) => P(i).mp || {},
  poolN = (i) => MC.reduce((a, k) => a + (pool(i)[k] || 0), 0);
const addMana = (i, k, n = 1) => {
  const m = (P(i).mp ??= {});
  m[k] = Math.max(0, (m[k] || 0) + n);
  if (!m[k]) delete m[k];
};
const cmdCols = (i) => {
  const s = new Set();
  Object.values(S.cards).forEach((c) => {
    if (c.cmd && c.o === i) {
      const d = DB[c.k];
      if (d) for (const x of (d.m + d.x).match(/[WUBRG](?=\})/g) || []) s.add(x);
    }
  });
  return s;
};
const isTre = (c) => /^(Treasure|Gold)$/.test(D(c).n) && c.tok;
function prod(c, i) {
  const d = D(c);
  let p = [...new Set(d.pr || '')];
  if (/commander's color identity/.test(d.x)) {
    const q = cmdCols(i);
    p = p.filter((x) => q.has(x));
    if (!p.length) p = ['C'];
  }
  if (c.cho && CL[c.cho] && /of the chosen color/.test(d.x)) p = p.filter((x) => x === CL[c.cho] || d.x.includes('{' + x + '}'));
  if (
    d.t.includes('Land') &&
    P(i).bf.some((z) => /(^|\n)Lands you control have "\{T\}: Add one mana of any color/.test(D(C(z)).x || ''))
  )
    p = ['W', 'U', 'B', 'R', 'G'];
  return p;
}
function sources(i) {
  return P(i)
    .bf.map(C)
    .filter((c) => {
      const d = D(c);
      if (c.tap || !d.pr) return false;
      if (isTre(c)) return true;
      if (d.t.includes('Land')) return /\{T\}: Add/.test(d.x) || /Basic/.test(d.t);
      if (is(c, 'Creature') && !haste(c)) return false;
      return /(^|\n|\()\{T\}: Add/.test(d.x);
    })
    .map((c) => {
      const m = D(c).x.match(/\{T\}: Add ((?:\{[WUBRGC]\})+)(?! or|,)/);
      const w = !isTre(c) && m && (D(c).x.match(/: Add /g) || []).length === 1 ? m[1].match(/[WUBRGC]/g) : null;
      return { c, pr: prod(c, i), q: w ? w.length : 1, w, tr: isTre(c) };
    });
}
const costOf = (m) => {
  const p = [];
  let g = 0;
  for (const [, s] of (m || '').matchAll(/\{([^}]+)\}/g)) {
    if (/^\d+$/.test(s)) g += +s;
    else if (s === 'X' || /P/.test(s) || s === 'T') continue;
    else p.push(s.replace(/[^WUBRGC]/g, ''));
  }
  return { p, g };
};
const CS = new WeakMap();
function cstat(d) {
  if (CS.has(d)) return CS.get(d);
  const o = [];
  if (/ cost \{\d\} /.test(d.x || ''))
    for (const l of clean(d).split('\n')) {
      const m = l.match(
        /^(.*?) ?[Ss]pells?( you cast| your opponents cast)?( of the chosen type)?( with (?:mana value|power) \d+ or (?:less|greater))? cost \{(\d+)\} (less|more) to cast\.?$/,
      );
      if (!m) continue;
      const f = m[1]
          .replace(/ spells/g, '')
          .replace(/^[A-Z][a-z]+/, (x) => (LOW.has(x.toLowerCase()) ? x.toLowerCase() : x))
          .trim(),
        g = (f || (m[3] || m[4] ? 'card' : '')) + (m[4] || '') + (m[3] || '');
      if (g && !okF(g)) continue;
      o.push({ f: g, n: (m[6] === 'less' ? -1 : 1) * +m[5], op: /opp/.test(m[2] || ''), all: !m[2] });
    }
  CS.set(d, o);
  return o;
}
function cost(id) {
  const c = C(id),
    r = costOf(D(c).m);
  if (c.pb) {
    if (c.pb.free) return { p: [], g: 0 };
    if (c.pb.any) {
      r.g += r.p.length;
      r.p = [];
    }
  }
  if (c.cmd && P(c.o).cmd.includes(id)) r.g += 2 * (c.tax || 0);
  if (/costs \{\d+\} less to cast for each/.test(D(c).x || '')) {
    const m = clean(D(c)).match(/~ costs \{(\d+)\} less to cast for each (.+?)\./),
      w = m && m[2];
    let z;
    const i = c.o,
      k = !w
        ? 0
        : /^opponent you attacked this turn/.test(w)
          ? P(i).oa || 0
          : (z = w.match(/^(.+?) (you control|your opponents control|on the battlefield)$/)) && okF(z[1])
            ? count(i, c, /you control/.test(z[2]) ? { f: z[1] } : /opp/.test(z[2]) ? { fo: z[1] } : { all: z[1] })
            : (z = w.match(/^(.+?) cards? in your graveyard$/)) && okF(z[1])
              ? count(i, c, { gy: z[1] })
              : /^card in your graveyard/.test(w)
                ? P(i).gy.length
                : 0;
    if (k) r.g = Math.max(0, r.g - k * m[1]);
  }
  {
    const z = (D(c).x || '').match(/^Affinity for (.+?)(?: \(|$)/m);
    if (z && okF(sing(z[1])))
      r.g = Math.max(
        0,
        r.g - count(c.o, c, { f: sing(z[1]).replace(/^[A-Z][a-z]+$/, (x) => (LOW.has(x.toLowerCase()) ? x.toLowerCase() : x)) }),
      );
    if (/^Undaunted/m.test(D(c).x || '')) r.g = Math.max(0, r.g - foes(c.o).length);
    let q = 0;
    S.pl.forEach((p, j) =>
      p.bf.forEach((id) => {
        for (const y of cstat(D(C(id)))) {
          if (y.op ? P(j).team === P(c.pb?.i ?? c.o).team : !y.all && j !== (c.pb?.i ?? c.o)) continue;
          CHO = C(id).cho;
          if (!y.f || filt(y.f, c)) q += y.n;
        }
      }),
    );
    r.g = Math.max(0, r.g + q);
  }
  if (c.xv) r.g += c.xv * ((D(c).m || '').match(/\{X\}/g) || []).length;
  return r;
}
const pay = (i, id) => payM(i, cost(id));
/* paga primeiro com a reserva, depois vira terrenos, e só usa Tesouros se faltar */
function payM(i, { p, g }, not) {
  const out = [],
    mp = { ...pool(i) };
  let left = g;
  const pips = [];
  for (const x of [...p].sort((a, b) => a.length - b.length)) {
    const k = [...x].find((k) => mp[k] > 0);
    if (k) {
      mp[k]--;
      out.push({ pool: k });
    } else pips.push(x);
  }
  for (const k of ['C', 'W', 'U', 'B', 'R', 'G'])
    while (left > 0 && mp[k] > 0) {
      mp[k]--;
      left--;
      out.push({ pool: k });
    }
  const src = sources(i)
      .filter((s) => s.c.id !== not)
      .sort((a, b) => a.tr - b.tr || a.pr.length - b.pr.length || a.q - b.q),
    use = new Map(),
    add = (s, k) => {
      if (!use.has(s)) use.set(s, []);
      use.get(s).push(k);
    };
  for (const x of pips) {
    const ok = (s) =>
      [...x].find(
        (k) => s.pr.includes(k) && (!s.w || s.w.filter((z) => z === k).length > (use.get(s) || []).filter((z) => z === k).length),
      );
    const s = src.find((s) => use.has(s) && use.get(s).length < s.q && ok(s)) || src.find((s) => !use.has(s) && ok(s));
    if (!s) return null;
    add(s, ok(s));
  }
  for (const [s, l] of use)
    while (l.length < s.q && left > 0) {
      l.push('*');
      left--;
    }
  for (const s of [...src].sort((a, b) => a.tr - b.tr || b.q - a.q || a.pr.length - b.pr.length)) {
    if (left <= 0) break;
    if (use.has(s) || (s.q > left && src.some((o) => !use.has(o) && !o.tr && o.q < s.q))) continue;
    for (let k = 0; k < s.q; k++) {
      add(s, '*');
    }
    left -= s.q;
  }
  for (const s of src) {
    if (left <= 0) break;
    if (!use.has(s)) {
      for (let k = 0; k < s.q; k++) add(s, '*');
      left -= s.q;
    }
  }
  if (left > 0) return null;
  for (const [s, l] of use) {
    const ex = s.q - l.length;
    out.push({
      id: s.c.id,
      col: l.filter((k) => k !== '*'),
      over: Math.max(0, ex) + (left < 0 ? Math.min(-left, l.filter((k) => k === '*').length) : 0),
    });
    if (left < 0) left = 0;
  }
  return out;
}
const pain = (c, k) =>
  k !== 'C' &&
  clean(D(c))
    .split('\n')
    .some((l) => /\{T\}: Add/.test(l) && l.includes('{' + k + '}') && /deals 1 damage to you/.test(l));
let curP = 0;
function useMana(e) {
  if (e.pool) {
    addMana(curP, e.pool, -1);
    return;
  }
  const c = C(e.id),
    i = where(e.id)[0];
  if (isTre(c)) return sacf(e.id);
  c.tap = true;
  fire('tap', { c, p: i });
  if (e.col.some((k) => pain(c, k))) {
    lossL(i, 1);
    say(`${D(c).n} causou 1 de dano`);
  }
  if (e.over > 0 && !P(i).bot) addMana(i, prod(c, i).includes('C') ? 'C' : prod(c, i)[0], e.over);
}
const spend = (i, l) => {
  curP = i;
  l.forEach(useMana);
};
/* virar à mão guarda a mana na reserva */
async function tapMana(id) {
  const c = C(id),
    i = where(id)[0],
    d = D(c);
  if (c.tap) {
    return act(() => {
      const x = C(id);
      if (x.mn) {
        for (const k of x.mn)
          if (!(pool(i)[k] > 0)) {
            say('A mana de ' + d.n + ' já foi usada');
            delete x.mn;
            break;
          }
        if (x.mn) for (const k of x.mn) addMana(i, k, -1);
      }
      delete x.mn;
      x.tap = false;
    });
  }
  const s = sources(i).find((z) => z.c.id === id);
  if (!s)
    return act(() => {
      C(id).tap = true;
      fire('tap', { c: C(id), p: i });
    });
  let k = s.w;
  if (!k) {
    const o = s.pr;
    k = [
      o.length === 1
        ? o[0]
        : await ask(
            d.n,
            'Que mana ela gera?',
            o.map((x) => ({ l: MN[x], v: x, mana: x })),
          ),
    ];
    if (!k[0] || !C(id) || C(id).tap) return;
  }
  act(() => {
    const x = C(id);
    k.forEach((z) => addMana(i, z));
    if (k.some((z) => pain(x, z))) lossL(i, 1);
    say(`${P(i).name} gerou ${k.map((z) => MN[z].toLowerCase()).join(' e ')}`);
    if (isTre(x)) return sacf(id);
    x.tap = true;
    x.mn = k;
    fire('tap', { c: x, p: i });
  });
}
/* fim de etapa: mana não gasta some, a não ser que uma carta diga o contrário */
function emptyPools() {
  S.pl.forEach((p, i) => {
    if (!p.mp) return;
    let col = false;
    const keep = new Set();
    for (const id of p.bf) {
      const x = clean(D(C(id)));
      if (
        /If you would lose unspent mana, that mana becomes colorless instead/.test(x) ||
        /unspent mana.{0,40}becomes colorless instead/.test(x)
      )
        col = true;
      const m = x.match(/You don't lose unspent (?:(\w+) )?mana as steps and phases end/i);
      if (m) (m[1] ? [CL[m[1]]] : MC).forEach((k) => keep.add(k));
    }
    for (const id of p.bf) delete C(id).mn;
    const n = {};
    for (const k in p.mp)
      if (keep.has(k)) n[k] = p.mp[k];
      else if (col) n.C = (n.C || 0) + p.mp[k];
    p.mp = n;
  });
}
DO.mana = () => {
  const v = S.view;
  dlg(
    `<h2>Sua reserva de mana</h2><p>Vire terrenos para encher. Aqui você corrige à mão, para efeitos que a mesa não automatiza.</p>${MC.map((k) => `<div class="line"><span><i class="mp" style="background:${MCOL[k]}">${k}</i> ${MN[k]}</span><span class="num"><button data-do="mana1" data-a="${k}:-1">−1</button><b>${pool(v)[k] || 0}</b><button data-do="mana1" data-a="${k}:1">+1</button></span></div>`).join('')}<div class="acts">${closeB}</div>`,
  );
};
DO.mana1 = (a) => {
  const [k, n] = a.split(':');
  act(() => addMana(S.view, k, +n));
  DO.mana();
};

/* entrada no campo: virada, revelar, pagar vida */
function entry(i, c) {
  const x = clean(D(c));
  let m;
  if (!/enters? tapped/.test(x)) return {};
  if ((m = x.match(/you may reveal an? (.+?) card from your hand/))) {
    const t = m[1].split(/ or (?:an? )?/);
    return { ask: 'reveal', what: m[1], opts: P(i).hand.filter((h) => h !== c.id && t.some((y) => D(C(h)).t.includes(y))) };
  }
  if ((m = x.match(/you may pay (\d+) life/))) return { ask: 'life', n: +m[1] };
  if ((m = x.match(/~ enters tapped unless (.+?)\./))) {
    const o = P(i)
        .bf.map(C)
        .filter((b) => b !== c),
      ld = o.filter((b) => is(b, 'Land')),
      q = m[1];
    let r, z;
    if (/two or more basic lands/.test(q)) r = ld.filter((b) => is(b, 'Basic')).length > 1;
    else if (/two or fewer other lands/.test(q)) r = ld.length < 3;
    else if (/two or more other lands/.test(q)) r = ld.length > 1;
    else if (/two or more opponents/.test(q)) r = foes(i).length > 1;
    else if ((z = q.match(/(\d+) or less life/))) r = S.pl.some((p) => !p.out && p.life <= +z[1]);
    else if ((z = q.match(/^you control an? (.+)$/))) r = z[1].split(/ or (?:an? )?/).some((y) => o.some((b) => filt(y, b)));
    else return { tap: true, warn: true };
    return { tap: !r };
  }
  return { tap: /~ enters tapped/.test(x) };
}

/* ---------- prioridade: quem ainda pode responder ---------- */
const quick = (id) => /Instant/.test(D(C(id)).t) || has(C(id), 'Flash');
const canResp = (v) => P(v).hand.some((id) => quick(id) && pay(v, id));
function waiting() {
  const id = S.stack.at(-1);
  if (!id || mn(C(id).by)) return [];
  const c = C(id),
    ps = S.pass || [];
  if (aiming(c)) return [];
  return S.pl
    .map((_, i) => i)
    .filter((i) => alive(i) && i !== c.by && !ps.includes(i) && (P(i).bot || (NET ? alive1(i) : i === S.view)));
}
let pt = 0;
function prio() {
  clearTimeout(pt);
  if (!S || S.over || S.mull || S.cover || !S.stack.length) return;
  const v = S.view;
  if (!waiting().includes(v) || LS.get('stop') || canResp(v)) return;
  const top = S.stack.at(-1);
  pt = setTimeout(
    () => {
      if (S && S.stack.at(-1) === top && waiting().includes(v)) {
        S.pass = [...(S.pass || []), v];
        draw_();
      }
    },
    NET ? 200 + Math.random() * 500 : 60,
  );
}
function botPass(i) {
  const c = C(S.stack.at(-1)),
    foe = P(c.by).team !== P(i).team;
  if (foe && !c.tr && !/can't be countered/.test(D(c).x) && D(c).v >= 3 && Math.random() < 0.8) {
    const a = P(i).hand.find((id) => {
      const x = D(C(id));
      return (
        /Instant/.test(x.t) &&
        /(^|\n)Counter target (spell|noncreature spell|creature spell)\b/.test(x.x) &&
        !(/noncreature/.test(x.x) && is(c, 'Creature')) &&
        !(/Counter target creature/.test(x.x) && !is(c, 'Creature')) &&
        pay(i, id)
      );
    });
    if (a) {
      const n = D(C(a)).n;
      cast(i, a);
      if (!P(c.by).bot) toast(`${P(i).name} respondeu com ${n}.`);
      return;
    }
  }
  S.pass = [...(S.pass || []), i];
}
