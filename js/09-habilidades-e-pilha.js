/* ---------- habilidades ativadas ---------- */
const AM = new WeakMap();
function acts(d) {
  const k = d;
  if (AM.has(k)) return AM.get(k);
  const o = [];
  const LS2 = clean(d)
    .split('\n')
    .map((x) => x.trim());
  LS2.forEach((l, ix) => {
    let m;
    if ((m = l.match(/^([+−–-]?(?:\d+|X)): (.+)$/))) {
      let e = m[2];
      if (/—$/.test(e)) for (let j = ix + 1; LS2[j]?.startsWith('•'); j++) e += ' ' + LS2[j];
      o.push({ loy: m[1].replace(/[−–]/, '-'), e, l: m[1] });
      return;
    }
    if ((m = l.match(/^Equip(?: ([\w ]+?))? ?((?:\{[^}]+\})+)/))) {
      o.push({ eq: m[1] || 'creature', m: m[2], l: 'Equipar ' + m[2] });
      return;
    }
    if ((m = l.match(/^Reconfigure ((?:\{[^}]+\})+)/))) {
      o.push({ eq: 'creature', m: m[1], l: 'Reconfigurar ' + m[1] });
      return;
    }
    if ((m = l.match(/^(Basic land|Plains|Island|Swamp|Mountain|Forest|Wizard|Sliver)?[cC]ycling ((?:\{[^}]+\})+)/))) {
      o.push({ hand: 1, m: m[2], cy: m[1] || '', l: 'Reciclar ' + m[2] });
      return;
    }
    if (/^Crew (\d+)/.test(l)) {
      o.push({ crew: +l.match(/^Crew (\d+)/)[1], l: 'Tripular ' + l.match(/^Crew (\d+)/)[1] });
      return;
    }
    m = l.match(/^(?:[^—"{:•|]{1,40} — )?([^":•|]*(?:\{[^}]+\}|Sacrifice|Tap an|Discard|Pay|Remove|Exile)[^":•|]*): (.+)$/);
    if (!m) return;
    let e = m[2];
    if (/^Add /.test(e) && /^\{T\}$/.test(m[1].trim())) return;
    if (/—$/.test(e)) for (let j = ix + 1; LS2[j]?.startsWith('•'); j++) e += ' ' + LS2[j];
    const so = /Activate only as a sorcery/.test(e);
    e = e.replace(/\s*Activate (?:this ability )?only [^.]+\./g, '').trim();
    const a = { e, so, l: m[1].trim(), m: '', note: '' };
    for (const q of m[1].split(/, /)) {
      let z;
      if (/^(\{[^}]+\})+$/.test(q)) {
        if (/\{T\}/.test(q)) a.tap = 1;
        a.m += q.replace(/\{[TQ]\}/g, '');
      } else if (/^Sacrifice ~$/.test(q)) a.sself = 1;
      else if ((z = q.match(/^Sacrifice (an?|another) (.+)$/)) && okF(z[2])) {
        a.sac = z[2];
        a.so2 = z[1] === 'another';
      } else if ((z = q.match(/^Discard (a|two) cards?$/))) a.disc = num(z[1]);
      else if ((z = q.match(/^Pay (\d+) life$/))) a.life = +z[1];
      else if ((z = q.match(/^Remove (\w+) [\w+/-]+ counters? from ~$/))) a.rem = num(z[1]);
      else if (/^Exile ~$/.test(q)) a.eself = 1;
      else a.note = q;
    }
    o.push(a);
  });
  AM.set(k, o);
  return o;
}
async function activate(id, ix) {
  const c = C(id),
    w = where(id);
  if (!c || !w) return;
  const i = w[1] === 'bf' ? w[0] : c.o;
  let a = acts(D(c))[ix];
  if (!a) return;
  if (/\{X\}/.test(a.m || '') && /\bX\b/.test(a.e || '') && !/where X is/.test(a.e)) {
    const q = await askText(D(c).n, 'Qual o valor de X? Digite um número.');
    if (!/^\d+$/.test(q || '')) return;
    a = { ...a, m: a.m.replace(/\{X\}/g, '{' + q + '}'), e: a.e.replace(/\bX\b/g, q) };
  }
  if ((a.so || a.loy || a.eq) && (S.act !== i || S.stack.length || S.ph === 1 || S.ph === 3))
    return toast('Essa habilidade só pode ser usada na sua fase principal, com a pilha vazia.');
  if (a.tap && (c.tap || (is(c, 'Creature') && !haste(c))))
    return toast(c.tap ? 'Ela já está virada.' : 'A criatura entrou neste turno e não pode usar {T} ainda.');
  if (a.crew) {
    const l = P(i).bf.filter((b) => b !== id && is(C(b), 'Creature') && !C(b).tap);
    const s = [];
    let p = 0;
    while (p < a.crew) {
      const o = l.filter((x) => !s.includes(x)).map((x) => ({ l: D(C(x)).n + ' (' + pow(C(x)) + ')', v: x, card: x }));
      if (!o.length) return toast(`Falta poder para tripular ${a.crew}.`);
      const z = await ask(D(c).n, `Tripular ${a.crew}: escolha criaturas para virar. Poder somado: ${p}.`, o);
      if (z == null) return;
      s.push(z);
      p += pow(C(z));
    }
    return act(() => {
      s.forEach((x) => {
        C(x).tap = true;
      });
      C(id).an = true;
      say(D(c).n + ' foi tripulada');
    });
  }
  if (a.loy) {
    const n = a.loy === 'X' || /X/.test(a.loy) ? 0 : +a.loy;
    if (c.lu === S.turn) return toast('Esse planeswalker já usou uma habilidade neste turno.');
    if ((c.ct || 0) + n < 0) return toast('Faltam marcadores de lealdade.');
    return act(() => {
      const x = C(id);
      x.ct = (x.ct || 0) + n;
      x.lu = S.turn;
      pushT(x, i, a.e, {}, 1);
      if (x.ct <= 0) move(id, i, 'gy');
    });
  }
  const mana = payM(i, costOf(a.m), id);
  if (!mana) return toast('Falta mana para essa habilidade.');
  if (a.rem && (c.ct || 0) + (c.pp || 0) < a.rem) return toast('Faltam marcadores.');
  if (a.eq) {
    const o = P(i)
      .bf.filter(
        (b) =>
          b !== id &&
          is(C(b), 'Creature') &&
          (a.eq === 'creature' || filt(a.eq.includes('creature') ? a.eq : a.eq + ' creature', C(b))),
      )
      .map((b) => ({ l: D(C(b)).n, v: b, card: b }));
    if (!o.length) return toast('Você não tem criatura para equipar.');
    const t = await ask(D(c).n, 'Equipar em qual criatura?', o);
    if (!t || !C(id)) return;
    return act(() => {
      spend(i, mana);
      C(id).at = t;
      say(`${D(c).n} equipada em ${D(C(t)).n}`);
    });
  }
  const ex = [];
  for (let k = 0; k < (a.disc || 0); k++) {
    const o = P(i)
      .hand.filter((h) => h !== id && !ex.includes(h))
      .map((h) => ({ l: 'Descartar ' + D(C(h)).n, v: h, card: h }));
    if (!o.length) return toast('Você não tem carta para descartar.');
    const z = await ask(D(c).n, 'Custo: escolha a carta para descartar.', o);
    if (!z) return;
    ex.push(z);
  }
  let sc = null;
  if (a.sac) {
    const o = P(i)
      .bf.filter((b) => (!a.so2 || b !== id) && filt(a.sac, C(b)))
      .map((b) => ({ l: 'Sacrificar ' + D(C(b)).n, v: b, card: b }));
    if (!o.length) return toast('Você não tem o que sacrificar.');
    sc = await ask(D(c).n, 'Custo: escolha o que sacrificar.', o);
    if (!sc) return;
  }
  if (!C(id) || where(id)?.[1] !== w[1]) return;
  act(() => {
    const x = C(id);
    spend(i, mana);
    if (a.tap) {
      x.tap = true;
      fire('tap', { c: x, p: i });
    }
    if (a.life) lossL(i, a.life);
    if (a.rem) {
      if (x.ct >= a.rem) x.ct -= a.rem;
      else x.pp -= a.rem;
    }
    const snap = { ...x },
      sk = sc ? { sp: pow(C(sc)), st: tou(C(sc)), sv: D(C(sc)).v } : {};
    ex.forEach((h) => move(h, i, 'gy'));
    if (sc) sacf(sc);
    if (a.hand) {
      say(`${P(i).name} reciclou ${D(x).n}`);
      move(id, i, 'gy');
      fire('cycle', { c: x, p: i });
      pushT(
        snap,
        i,
        a.cy
          ? `search your library for a ${a.cy === 'Basic land' ? 'basic land' : a.cy} card, reveal it, put it into your hand, then shuffle.`
          : 'draw a card.',
        {},
        1,
      );
      return;
    }
    const lk = { p: pow(x), t: tou(x), ...sk };
    if (a.sself) sacf(id);
    if (a.eself) move(id, i, 'ex');
    const t = pushT(snap, i, a.e, {}, 1);
    C(t).lki = lk;
    if (a.note) toast('Pague à mão também: ' + a.note + '.');
  });
}
/* ---------- resolver a pilha ---------- */
function resolve(ch, pre) {
  const id = S.stack.at(-1);
  if (!id) return;
  const c = C(id);
  if (ch === undefined && c.ch !== undefined) {
    ch = c.ch;
    pre = pre || c.pre;
  }
  const i = c.by,
    tx = fxText(c),
    bot = P(i).bot;
  S.pass = [];
  let pl = mn(i) ? null : pre || (tx ? plan(tx, true) : null);
  if (bot && tx && modal(tx)) {
    const md = modal(tx),
      o = md.l
        .map((y) => plan(y, true))
        .filter(Boolean)
        .sort((a, b) => planVal(i, b, c) - planVal(i, a, c));
    pl = o.length ? o.slice(0, md.min).flat() : null;
  }
  const run = () => {
    if (!pl || ch === 'no') return;
    if (pl.pc && !bot) {
      const q = payM(i, costOf(pl.pc));
      if (!q) return say('Faltou mana para o efeito opcional');
      spend(i, q);
    }
    if (pl.pc && bot) {
      const q = payM(i, costOf(pl.pc));
      if (!q) return;
      spend(i, q);
    }
    const used = [],
      Q = [];
    pl.forEach((s, k) => {
      let x = ch?.[k];
      if (bot && needs(s) && (x == null || (typeof x === 'string' && x[0] === 'c' && where(x)?.[1] !== 'bf' && s.k !== 'gy1'))) {
        x = autoPick(i, s, c, used);
        if (typeof x === 'string') used.push(x);
      }
      if (s.must && !x) return;
      Q.push([s, x]);
    });
    if (pl.ms) Q.push([{ k: 'man', t: pl.ms.join('. ') + '.' }, null]);
    runL(i, c, Q);
  };
  const run0 = run,
    runS = () => {
      try {
        run0();
      } catch (e) {
        console.error(e);
        say(`O efeito de ${D(c).n} não pôde ser aplicado sozinho. Ajuste à mão.`);
      }
    };
  if (c.tr) {
    runS();
    const z = S.stack.indexOf(id);
    if (z >= 0) S.stack.splice(z, 1);
    delete S.cards[id];
  } else if (/Instant|Sorcery/.test(D(c).t)) {
    runS();
    if (C(id) && where(id)) {
      const ad = c.sd && /Adventure/.test(D(c).t),
        om = c.sd && /Omen/.test(D(c).t),
        rb = c.fh && !c.sd && /^Rebound/m.test(D(c).x || ''),
        g = c.gone || (ad || rb ? 'ex' : om ? 'lib' : 'gy');
      delete c.gone;
      move(id, c.o, g);
      if (C(id)) {
        if (ad && where(id)?.[1] === 'ex') C(id).pb = { i, u: 'x', t: S.turn };
        if (rb && where(id)?.[1] === 'ex') (S.rb ??= []).push({ id, i });
        if (om) shuffle(P(c.o).lib);
      }
    }
    say(D(c).n + ' resolveu');
  } else {
    const e = entry(i, c);
    if (isAura(c) && !/^(player|opponent)/.test(enchF(D(c)))) {
      if (!ch || !C(ch) || where(ch)?.[1] !== 'bf') {
        move(id, c.o, 'gy');
        say(D(c).n + ' ficou sem alvo');
        return;
      }
      c.at = ch;
    }
    move(id, i, 'bf');
    if (isAura(c) && ch && ch !== 'no') c.at = ch;
    if (c.xv != null) {
      const z = clean(D(c)).match(/~ enters with (?:X|twice X) (\+1\/\+1|[\w-]+) counters? on it/);
      if (z) {
        const q = c.xv * (/twice X/.test(z[0]) ? 2 : 1);
        if (z[1] === '+1/+1') c.pp = (c.pp || 0) + q;
        else c.ct = (c.ct || 0) + q;
      }
    }
    {
      const z = clean(D(c)).match(/~ enters with (\w+) (\+1\/\+1|[\w-]+) counters? on it\./);
      if (z && num(z[1]) > 0) {
        if (z[2] === '+1/+1') c.pp = (c.pp || 0) + num(z[1]);
        else c.ct = (c.ct || 0) + num(z[1]);
      }
    }
    if (e.tap || (e.ask && !bot)) C(id).tap = true;
    say(D(c).n + ' resolveu');
  }
}
function settle() {
  botAim();
  for (let g = 0; g < 8 && S && !S.over && !S.stack.length && !S.todo?.length; g++) {
    S.pl.forEach((p, i) => {
      for (const id of [...p.bf]) {
        const c = C(id);
        if (!c) continue;
        if (is(c, 'Saga')) {
          const e = sagaEnd(D(c));
          if (e && (c.ct || 0) >= e) {
            say(D(c).n + ' terminou e foi sacrificada');
            move(id, i, 'gy');
          }
        } else if (D(c).t.includes('Planeswalker') && c.ct === 0 && c.lu) {
          say(D(c).n + ' ficou sem lealdade');
          move(id, i, 'gy');
        }
      }
    });
    if (S.stack.length) return;
    if (S.pdraw) {
      S.pdraw = false;
      drawStep();
      continue;
    }
    if (S.pend && !S.pend.need.length) {
      nextBlock();
      check();
      continue;
    }
    if (S.ending) {
      S.ending = false;
      finishEnd();
      continue;
    }
    return;
  }
}
function drawStep() {
  const i = S.act;
  draw(i);
  if (S.over) return;
  if (!alive(i)) return finishEnd();
  fire('dstep', { p: i });
  for (const id of [...P(i).bf]) if (C(id)) lore(C(id), i);
  fire('main', { p: i });
}

/* escolhas na tela */
let askR = null;
function ask(t, sub, opts) {
  return new Promise((ok) => {
    askR = ok;
    dlg(
      `<h2>${esc(t)}</h2>${askS(sub)}<div class="grid">${opts.map((o, k) => (o.mana ? `<button class="mb" style="background:${MCOL[o.mana]}" data-do="pick" data-a="${k}" aria-label="${esc(o.l)}">${o.mana}</button>` : o.card ? `<button class="pk" data-do="pick" data-a="${k}" aria-label="${esc(o.l)}">${cardH(o.card, { still: 1, bf: 1 })}<span>${esc(o.l)}</span></button>` : '')).join('')}</div><div class="acts">${opts.map((o, k) => (o.card || o.mana ? '' : `<button class="${o.go ? 'go' : ''}" data-do="pick" data-a="${k}">${esc(o.l)}</button>`)).join('')}</div>`,
    );
    askR.o = opts;
    const h = () => {
      if ($('dlg').open) return;
      $('dlg').removeEventListener('close', h);
      if (askR === ok) {
        askR = null;
        ok(null);
      }
    };
    $('dlg').addEventListener('close', h);
  });
}
DO.pick = (a) => {
  const r = askR;
  if (!r) return;
  const v = r.o[+a].v;
  askR = null;
  r(v);
  $('dlg').close();
};
const own = (id) => {
  const w = where(id);
  return w && w[0] >= 0 ? P(w[0]).name : '';
};
async function choices(i, c, pl) {
  const T = pretty({ ...c, x: fxText(c) });
  if (pl.may) {
    if (pl.pc && !payM(i, costOf(pl.pc))) {
      toast(`Você não tem mana para pagar ${pl.pc}.`);
      return 'no';
    }
    const y = await ask(D(c).n, (pl.pc ? `Pagar ${pl.pc}? ` : 'Efeito opcional: ') + T, [
      { l: pl.pc ? 'Pagar' : 'Usar', v: 1, go: 1 },
      { l: 'Não usar', v: 0 },
    ]);
    if (y == null) return null;
    if (!y) return 'no';
  }
  const r = [],
    used = [];
  for (const s of pl) {
    let v = null;
    if (!needs(s)) {
      r.push(null);
      continue;
    }
    if (pickC(s)) {
      const q = await ask(
        D(c).n,
        'Proteção contra qual cor?',
        MC.slice(0, 5).map((x) => ({ l: MN[x], v: Object.keys(CL).find((k) => CL[k] === x), mana: x })),
      );
      if (q == null) return null;
      C(c.id).pcol = q;
      if (!s.tg) {
        r.push(null);
        continue;
      }
    }
    if (s.k === 'addany') {
      v = await ask(
        D(c).n,
        `Adicione ${s.n} mana. Que cor?`,
        MC.slice(0, 5).map((x) => ({ l: MN[x], v: x, mana: x })),
      );
      if (v == null) return null;
    } else if (s.k === 'unless') {
      const can = payM(i, costOf(s.m));
      v = can
        ? await ask(D(c).n, T, [
            { l: 'Pagar ' + s.m, v: 1, go: 1 },
            { l: 'Não pagar', v: 0 },
          ])
        : 0;
      if (v == null) return null;
    } else if (s.pl) {
      const o = S.pl
        .map((p, j) => ({ l: p.name + ' (' + p.life + ')', v: 'p' + j, j }))
        .filter((x) => !P(x.j).out && !(s.opp && P(x.j).team === P(i).team));
      v = o.length === 1 ? o[0].v : await ask(D(c).n, T + ' Escolha o jogador.', o);
      if (v == null) return null;
    } else if (s.k === 'dmg') {
      const n = s.n * (s.mul ? count(i, c, s.mul) : 1),
        o = [];
      S.pl.forEach((p, j) => {
        if (!p.out && s.t !== 'cre' && !(s.opp && p.team === P(i).team)) o.push({ l: p.name + ' (' + p.life + ')', v: 'p' + j });
        if (s.t !== 'pl')
          for (const id of p.bf)
            if (
              (!s.foe || p.team !== P(i).team) &&
              (is(C(id), 'Creature') || (/any|pw/.test(s.t) && is(C(id), 'Planeswalker'))) &&
              !(j !== i && has(C(id), 'Hexproof')) &&
              !prot(C(id), c)
            )
              o.push({ l: D(C(id)).n + ', de ' + p.name, v: id, card: id });
      });
      if (!o.length) {
        r.push(null);
        continue;
      }
      if (s.o) o.push({ l: 'Nenhum alvo', v: '' });
      v = await ask(D(c).n, `Escolha onde causar ${n} de dano.`, o);
      if (v == null) return null;
    } else if (s.k === 'search') {
      v = [];
      const names = new Set();
      while (v.length < s.n) {
        const seen = new Set(),
          l = [...P(i).lib]
            .filter((id) => !v.includes(id) && (!s.f || filt(s.f, C(id))))
            .sort((a, b) => D(C(a)).n.localeCompare(D(C(b)).n))
            .filter((id) => {
              const n = D(C(id)).n;
              return seen.has(n) ? false : seen.add(n);
            })
            .map((id) => ({ l: D(C(id)).n, v: id, card: id }));
        const z = await ask(
          D(c).n,
          `Procurar no grimório (${v.length + 1} de ${s.n})${s.cult ? (v.length ? ': vai para a mão' : ': entra virada em campo') : ''}.${l.length ? '' : ' Não há carta que sirva.'}`,
          [...l, { l: v.length ? 'Parar aqui' : 'Não achar nada', v: 0 }],
        );
        if (z == null) return null;
        if (!z) break;
        v.push(z);
      }
    } else if (s.k === 'bite') {
      const mine = s.self ? [c.src] : legal(i, s, c);
      const a = s.self
        ? c.src
        : mine.length
          ? await ask(
              D(c).n,
              'Sua criatura que causa o dano.',
              mine.map((x) => ({ l: D(C(x)).n + ' (' + pow(C(x)) + ')', v: x, card: x })),
            )
          : null;
      if (a == null) {
        if (!s.self && mine.length) return null;
        r.push(null);
        continue;
      }
      const foe = legal(i, { tg: { q: 1, f: 'creature', w: ' an opponent controls' } }, c);
      if (!foe.length) {
        r.push(null);
        continue;
      }
      const b = await ask(
        D(c).n,
        s.fight ? 'Luta com quem?' : 'Causa dano em quem?',
        foe.map((x) => ({ l: D(C(x)).n + ', de ' + own(x), v: x, card: x })),
      );
      if (b == null) return null;
      v = [a, b];
    } else if (s.k === 'raise') {
      v = [];
      while (v.length < s.n) {
        const l = gyL(i, s)
          .filter((id) => !v.includes(id) && filt(s.f, C(id)))
          .map((id) => ({ l: D(C(id)).n + (s.g ? ', de ' + P(C(id).o).name : ''), v: id, card: id }));
        if (!l.length) break;
        if (s.o || v.length) l.push({ l: 'Nenhuma a mais', v: 0 });
        const z = await ask(D(c).n, s.g ? 'Escolha no cemitério.' : 'Escolha no seu cemitério.', l);
        if (z == null) return null;
        if (!z) break;
        v.push(z);
      }
    } else if (s.k === 'dig') {
      const top = P(i).lib.slice(-s.n).reverse();
      v = [];
      while (v.length < s.q) {
        const l = top.filter((x) => !v.includes(x)),
          okk = l.filter((x) => !s.f || filt(s.f, C(x)));
        if (!okk.length && v.length) break;
        const z = await ask(
          D(c).n,
          `As ${top.length} cartas do topo${s.f ? '. Servem: ' + okk.length : ''}. Escolha ${s.q > 1 ? `(${v.length + 1} de ${s.q})` : 'uma'}.`,
          [
            ...l.map((x) => ({ l: D(C(x)).n + (okk.includes(x) ? '' : ' (não serve)'), v: okk.includes(x) ? x : -1, card: x })),
            ...(s.o || !okk.length || v.length ? [{ l: v.length ? 'Só isso' : 'Nenhuma', v: 0 }] : []),
          ],
        );
        if (z == null) return null;
        if (z === -1) {
          toast('Essa carta não serve para este efeito.');
          continue;
        }
        if (!z) break;
        v.push(z);
      }
    } else if (s.k === 'hlandn') {
      v = [];
      while (v.length < s.q) {
        const l = P(i)
          .hand.filter((h) => is(C(h), 'Land') && !v.includes(h))
          .map((h) => ({ l: D(C(h)).n, v: h, card: h }));
        if (!l.length) break;
        const z = await ask(D(c).n, `Terreno da mão para o campo (${v.length + 1} de ${s.q}).`, [
          ...l,
          { l: v.length ? 'Só isso' : 'Nenhum', v: 0 },
        ]);
        if (z == null) return null;
        if (!z) break;
        v.push(z);
      }
    } else if (s.k === 'digo') {
      const l = P(c.on)
        .lib.slice(-s.n)
        .reverse()
        .map((x) => ({ l: D(C(x)).n, v: x, card: x }));
      if (!l.length) {
        r.push(null);
        continue;
      }
      v = await ask(D(c).n, `Grimório de ${P(c.on).name}: qual carta exilar?`, l);
      if (v == null) return null;
      v = [v];
    } else if (s.k === 'gy1') {
      const l = S.pl.flatMap((p, j) => (p.out ? [] : p.gy.map((x) => ({ l: D(C(x)).n + ', de ' + p.name, v: x, card: x }))));
      v = l.length ? await ask(D(c).n, 'Exilar qual carta do cemitério?', [...l, { l: 'Nenhuma', v: 0 }]) : 0;
      if (v == null) return null;
    } else if (s.k === 'hland') {
      const l = P(i)
        .hand.filter((h) => filt(s.f || 'land', C(h)))
        .map((h) => ({ l: D(C(h)).n, v: h, card: h }));
      v = l.length ? await ask(D(c).n, 'Carta da mão para o campo.', [...l, { l: 'Nenhum', v: 0 }]) : 0;
      if (v == null) return null;
    } else if (s.must) {
      const l = P(i)
        .bf.filter((id) => (!s.o || id !== c.src) && filt(s.f, C(id)))
        .map((id) => ({ l: 'Sacrificar ' + D(C(id)).n, v: id, card: id }));
      if (!l.length) {
        toast('Você não tem o que sacrificar.');
        return 'no';
      }
      v = await ask(D(c).n, T, l);
      if (v == null) return 'no';
    } else {
      const o = legal(i, s, c)
        .filter((id) => !used.includes(id))
        .map((id) => ({ l: D(C(id)).n + ', de ' + own(id), v: id, card: id }));
      if (!o.length) {
        r.push(null);
        continue;
      }
      if (s.tg.o) o.push({ l: 'Nenhum alvo', v: '' });
      v = await ask(
        D(c).n,
        {
          destroy: 'Destruir',
          exile: 'Exilar',
          bounce: 'Devolver para a mão',
          tap: 'Virar',
          untap: 'Desvirar',
          plus: `${s.n} marcador(es) +1/+1 em`,
          pump: 'Até o fim do turno, afeta',
          kwc: 'Pôr marcador em',
          assim: 'Assimilar',
          warp: 'Embaralhar no grimório do dono',
          phase: 'Sair de fase',
          prep: 'Preparar',
          copy: 'Copiar',
          goad: 'Incitar',
          steal: 'Controlar até o fim do turno',
          blink: 'Exilar e devolver',
          v2: VT[s.v] || 'Afetar',
          bt2: 'Sua criatura',
          bta: 'Sua criatura',
          totop: 'Pôr no topo do grimório',
          tobot: 'Pôr no fundo do grimório',
        }[s.k] +
          (s.fk != null ? `, de ${s.fk < 0 ? P(i).name : P(foes(i)[s.fk])?.name || ''}` : '') +
          ': escolha o alvo.',
        o,
      );
      if (v == null) return null;
      used.push(v);
    }
    r.push(v);
  }
  return r;
}
DO.resolve = async () => {
  const id = S.stack.at(-1),
    c = id && C(id);
  if (!c) return;
  if (c.ch !== undefined && !P(c.by).bot) return act(() => resolve(c.ch, c.pre));
  const aim = aiming(c);
  const hum = !P(c.by).bot,
    tx = fxText(c);
  if (mn(c.by)) return act(() => resolve());
  let pl = tx && hum ? plan(tx, true) : null,
    pre = null;
  const md = tx && hum ? modal(tx) : null;
  if (md) {
    const sel = [];
    while (sel.length < Math.min(md.n, md.l.length)) {
      const o = md.l
        .map((x, k) => ({ l: x.replace(/~/g, D(c).n), v: k }))
        .filter((x) => !sel.includes(x.v) && modeOk(c, md, x.v));
      if (sel.length >= md.min) o.push({ l: 'Só isso', v: -1, go: 1 });
      const z =
        o.length === 1 && !sel.length && md.n === 1
          ? o[0].v
          : await ask(D(c).n, md.n > 1 ? `Escolha o modo ${sel.length + 1}.` : 'Escolha um modo.', o);
      if (z == null) return;
      if (z < 0) break;
      sel.push(z);
    }
    const ps = sel.sort().map((k) => {
      const q = plan(md.l[k].replace(/^[A-Z][\w' !]{2,24} — (?=[A-Z~])/, ''), true);
      return q ? (q.ms ? [...q, { k: 'man', t: q.ms.join('. ') + '.' }] : q) : [{ k: 'man', t: md.l[k] }];
    });
    pre = ps.flat();
    pl = pre;
  }
  let ch = null;
  if (pl) {
    ch = await choices(c.by, c, pl);
    if (ch === null) return;
  } else if (hum && !c.tr && isAura(c) && !/^(player|opponent)/.test(enchF(D(c)))) {
    const f = enchF(D(c)),
      o = S.pl
        .flatMap((p) => (p.out ? [] : p.bf))
        .filter((x) => (okF(f) ? filt(f, C(x)) : true))
        .map((x) => ({ l: D(C(x)).n + ', de ' + own(x), v: x, card: x }));
    if (o.length) {
      ch = await ask(D(c).n, 'Encantar o quê?', o);
      if (ch == null) return;
    }
  }
  if (!S || S.stack.at(-1) !== id || !C(id)) return;
  if (aim)
    return act(() => {
      const x = C(id);
      x.ch = ch ?? 0;
      if (pre) x.pre = pre;
      S.pass = [];
    });
  act(() => resolve(ch, pre));
};
DO.counter = () =>
  act(() => {
    const id = S.stack.at(-1);
    if (!id) return false;
    const c = C(id);
    say(D(c).n + (c.tr ? ': retirado da pilha' : ' foi anulada'));
    S.pass = [];
    if (c.tr) {
      S.stack.pop();
      delete S.cards[id];
    } else move(id, c.o, 'gy');
  });
DO.pass = () =>
  act(() => {
    if (!waiting().includes(S.view)) return false;
    S.pass = [...(S.pass || []), S.view];
  });
DO.stop = () => {
  LS.set('stop', !LS.get('stop'));
  toast(
    LS.get('stop')
      ? 'Vou parar em toda mágica, habilidade e gatilho dos outros.'
      : 'Só paro quando você tem uma resposta que pode pagar, ou quando o efeito precisa de você.',
  );
  draw_();
};
async function playLand(v, id) {
  const c = C(id),
    e = entry(v, c);
  if (P(v).landed && !P(v).xl) return act(() => cast(v, id));
  let o = {};
  if (e.ask === 'reveal') {
    if (e.opts.length) {
      const r = await ask(D(c).n, 'Revele uma carta da mão para ela entrar desvirada.', [
        ...e.opts.map((h) => ({ l: 'Revelar ' + D(C(h)).n, v: h, card: h })),
        { l: 'Não revelar, entra virada', v: 'no' },
      ]);
      if (r == null) return;
      o = r === 'no' ? { tap: true } : { rev: r };
    } else {
      o = { tap: true };
      toast(`${D(c).n} entrou virada: você não tem ${e.what.replace(/ or (an? )?/, ' nem ')} para revelar.`);
    }
  } else if (e.ask === 'life') {
    const r = await ask(D(c).n, `Pagar ${e.n} de vida para entrar desvirada?`, [
      { l: `Pagar ${e.n} de vida`, v: 1, go: 1 },
      { l: 'Não pagar, entra virada', v: 0 },
    ]);
    if (r == null) return;
    o = r ? { pay: e.n } : { tap: true };
  }
  if (!S || !C(id) || !mineC(v, id) || where(id)[1] === 'bf') return;
  act(() => cast(v, id, false, o));
  if (e.warn) toast('Confira o texto do terreno: ele entrou virado.');
}
function stCtl(B) {
  const id = S.stack.at(-1),
    c = C(id),
    v = S.view,
    w = waiting(),
    nm = (i) => esc(P(i).name),
    fl = full(c),
    k = c.ab ? 'Habilidade' : c.tr ? 'Gatilho' : '',
    what = k ? `${k} de ${esc(D(c).n)}` : esc(D(c).n);
  if (c.by === v || (!NET && !P(c.by).bot)) {
    if (w.length)
      return `<p>${what}: vendo se ${w.map(nm).join(', ')} ${w.length > 1 ? 'respondem' : 'responde'}.</p>${B('counter', c.tr ? 'Retirar da pilha' : 'Cancelar')}`;
    return `<p>${what}. ${aiming(c) ? '<strong>Escolha o alvo.</strong> Depois os oponentes podem responder.' : 'Ninguém respondeu.'}${fl ? '' : ' <strong>Aplique o efeito à mão</strong> e depois confirme.'}</p>${B('quick', 'Ferramentas para aplicar')}<div class="two">${B('counter', c.tr ? 'Retirar' : 'Anular')}${B('resolve', fl ? (noAsk(c) ? 'Resolver' : aiming(c) ? 'Escolher alvo' : 'Escolher') : 'Já apliquei', 1)}</div>`;
  }
  if (w.includes(v))
    return `<p>${k || 'Mágica'} de ${nm(c.by)}: ${esc(D(c).n)}. ${P(c.by).bot && !fl ? '<strong>Leia o texto na pilha:</strong> a mesa aplica só a parte que entende, ajuste o resto à mão.' : 'Quer responder?'}</p>${canResp(v) ? '<p>Clique numa carta destacada da mão.</p>' : ''}${B('pass', P(c.by).bot && !fl ? 'Entendi, seguir' : 'Não responder', 1)}`;
  return `<p>${what}, de ${nm(c.by)}. ${w.length ? 'Esperando ' + w.map(nm).join(', ') + '.' : aiming(c) ? 'Escolhendo o alvo.' : 'Resolvendo.'}</p>${NET && !P(c.by).bot && !alive1(c.by) ? B('resolve', 'Resolver por quem caiu') : ''}${P(c.by).bot ? B('counter', 'Anular à mão') : ''}`;
}
/* custos adicionais, descartes, vidência e sacrifícios pendentes */
function addCost(d) {
  const m = (d.x || '').match(/As an additional cost to cast this spell, (.+?)\./);
  if (!m) return null;
  let z;
  if ((z = m[1].match(/^discard (a|an|two) cards?$/))) return { k: 'disc', n: num(z[1]) };
  if ((z = m[1].match(/^sacrifice an? (.+)$/)))
    return / or (pay|discard)/.test(z[1]) || !okF(z[1]) ? { k: '?', x: m[1] } : { k: 'sac', f: z[1] };
  if ((z = m[1].match(/^pay (\d+) life$/))) return { k: 'life', n: +z[1] };
  return { k: '?', x: m[1] };
}
async function castH(v, id) {
  {
    const z = C(id),
      q = z.d || DB[z.k];
    if (q?.sp && !z.sd && where(id)?.[1] !== 'ex') {
      const r = await ask(q.n, 'Qual parte conjurar?', [
        { l: `${q.n} ${q.m}`, v: 1 },
        { l: `${q.sp.n} ${q.sp.m}`, v: 2 },
      ]);
      if (r == null || !C(id)) return;
      if (r === 2)
        act(() => {
          C(id).sd = 1;
        });
    }
    if (gyF(v, id) && where(id)?.[1] === 'gy') return gyCast(v, id);
  }
  const c = C(id),
    a = addCost(D(c)),
    nx = ((D(c).m || '').match(/\{X\}/g) || []).length;
  delete c.xv;
  if (nx && pay(v, id)) {
    let mx = 0;
    while (mx < 40) {
      c.xv = mx + 1;
      if (!pay(v, id)) break;
      mx++;
    }
    delete c.xv;
    const x = await ask(
      D(c).n,
      `Qual o valor de X? Você consegue pagar até ${mx}.`,
      [...Array(mx + 1).keys()].map((k) => ({ l: String(k), v: k, go: k === mx })),
    );
    if (x == null) return;
    if (!C(id)) return;
    C(id).xv = x;
    if (is(c, 'Creature')) setTimeout(() => {});
  }
  if (!a) return act(() => cast(v, id));
  if (!pay(v, id)) return act(() => cast(v, id));
  const sel = [];
  if (a.k === 'disc' || a.k === 'sac')
    for (let k = 0; k < (a.n || 1); k++) {
      const l = (a.k === 'disc' ? P(v).hand.filter((h) => h !== id) : P(v).bf.filter((b) => filt(a.f, C(b)))).filter(
        (x) => !sel.includes(x),
      );
      if (!l.length)
        return toast(
          a.k === 'disc'
            ? `Você não tem carta para descartar, que é o custo de ${D(c).n}.`
            : `Você não tem o que sacrificar, que é o custo de ${D(c).n}.`,
        );
      const r = await ask(
        D(c).n,
        a.k === 'disc' ? 'Custo: escolha a carta para descartar.' : 'Custo: escolha o que sacrificar.',
        l.map((h) => ({ l: (a.k === 'disc' ? 'Descartar ' : 'Sacrificar ') + D(C(h)).n, v: h, card: h })),
      );
      if (r == null) return;
      sel.push(r);
    }
  if (!S || !C(id) || !mineC(v, id)) return;
  act(() => {
    if (!cast(v, id)) return false;
    for (const x of sel) {
      if (a.k === 'disc') {
        say(`${P(v).name} descartou ${D(C(x)).n}`);
        move(x, v, 'gy');
      } else sacf(x);
    }
    if (a.k === 'life') lossL(v, a.n);
  });
  if (a.k === '?') toast('Custo adicional, pague à mão: ' + a.x + '.');
}
let busy = false;
async function todo() {
  if (busy || !S?.todo?.length || S.over) return;
  const q = S.todo[0];
  if (NET ? q.p !== S.view : false) return;
  if ($('dlg').open) return;
  busy = true;
  try {
    const me = P(q.p),
      end = (f) =>
        act(() => {
          S.todo = S.todo.slice(1);
          if (!S.todo.length) delete S.todo;
          f();
          for (const s of q.then || []) doStep(q.p, q.c, s);
        });
    if (q.k === 'disc') {
      const sel = [],
        n = Math.min(q.n, me.hand.length);
      while (sel.length < n) {
        const r = await ask(
          q.top ? `${me.name}: ponha ${n - sel.length} no topo do grimório` : `${me.name}: descarte ${n - sel.length}`,
          D(q.c).n + ': escolha na mão.',
          P(q.p)
            .hand.filter((h) => !sel.includes(h))
            .map((h) => ({ l: D(C(h)).n, v: h, card: h })),
        );
        if (!S) return;
        if (r) sel.push(r);
      }
      end(() =>
        ((q.c.cnt = sel.length), (q.c.it = sel), sel).forEach((x) => {
          if (q.top) return move(x, q.p, 'lib');
          say(`${P(q.p).name} descartou ${D(C(x)).n}`);
          if (q.conn && C(q.conn) && !is(C(x), 'Land')) C(q.conn).pp = (C(q.conn).pp || 0) + 1;
          move(x, q.p, 'gy');
        }),
      );
    } else if (q.k === 'loot') {
      const s = [];
      for (;;) {
        const l = P(q.p).hand.filter((h) => !s.includes(h));
        if (!l.length) break;
        const r = await ask(D(q.c).n, `Descarte quantas quiser e compre a mesma quantidade. Escolhidas: ${s.length}.`, [
          ...l.map((h) => ({ l: D(C(h)).n, v: h, card: h })),
          { l: 'Pronto', v: 0, go: 1 },
        ]);
        if (!S) return;
        if (!r) break;
        s.push(r);
      }
      end(() => {
        s.forEach((x) => move(x, q.p, 'gy'));
        draw(q.p, s.length);
      });
    } else if (q.k === 'keep') {
      let r = null;
      while (!r) {
        const l = P(q.p).bf.filter((id) => is(C(id), 'Creature'));
        if (l.length < 2) break;
        r = await ask(
          'Escolha a criatura que fica',
          D(q.c).n + ': as outras são sacrificadas.',
          l.map((h) => ({ l: D(C(h)).n, v: h, card: h })),
        );
        if (!S) return;
      }
      end(() => {
        if (r)
          P(q.p)
            .bf.filter((id) => is(C(id), 'Creature') && id !== r)
            .forEach(sacf);
      });
    } else if (q.k === 'cho') {
      let r = null;
      const nm = D(q.c).n;
      while (!r) {
        if (q.w === 'color')
          r = await ask(
            nm,
            'Escolha uma cor.',
            Object.keys(CL)
              .filter((k) => k !== q.not)
              .map((k) => ({ l: MN[CL[k]], v: k, mana: CL[k] })),
          );
        else {
          const t = topT(q.p).slice(0, 24);
          r = await ask(nm, 'Escolha um tipo de criatura.', [
            ...(t.length ? t : ['Human']).map((z) => ({ l: z, v: z })),
            { l: 'Outro tipo', v: '?' },
          ]);
          if (r === '?') {
            r = await askText(nm, 'Tipo de criatura, em inglês (como está na carta)');
          }
        }
        if (!S) return;
      }
      end(() => {
        q.c.cho = r;
        if (C(q.id)) {
          C(q.id).cho = r;
          say(`${nm}: escolheu ${r}`);
        }
      });
    } else if (q.k === 'p2') {
      const s = [];
      while (s.length < q.n) {
        const l = q.l.filter((x) => !s.includes(x) && (C(x) || /^p\d/.test(x)));
        if (!l.length) break;
        const r = await ask(D(q.c).n, q.t + (q.n > 1 ? ` Escolhidas: ${s.length}.` : ''), [
          ...l.map((x) =>
            /^p\d/.test(x)
              ? { l: P(+x[1]).name, v: x }
              : { l: D(C(x)).n + (where(x)?.[1] === 'bf' || where(x)?.[1] === 'gy' ? ', de ' + own(x) : ''), v: x, card: x },
          ),
          ...(s.length >= q.min ? [{ l: s.length ? 'Pronto' : 'Nenhuma', v: 0, go: s.length ? 1 : 0 }] : []),
        ]);
        if (!S) return;
        if (r == null) {
          if (s.length >= q.min && s.length) continue;
          continue;
        }
        if (!r) break;
        s.push(r);
      }
      end(() => OPS[q.op](q.p, q.c, s, q.a));
    } else if (q.k === 'o2') {
      let r = null;
      while (r == null) {
        r = await ask(
          D(q.c).n,
          pretty({ ...q.c, x: q.t }),
          (q.c.pk || [])
            .filter((x) => C(x))
            .map((x) => ({ l: D(C(x)).n, v: null, card: x }))
            .concat(q.o.map((o, k) => ({ l: (o.l || '').replace(/~/g, D(q.c).n), v: k, go: o.go, mana: o.mana }))),
        );
        if (!S) return;
      }
      end(() => runO(q.p, q.c, q.o[r]));
    } else if (q.k === 'man') {
      end(() => {});
      guide(q);
    } else if (q.k === 'disco') {
      let r = null;
      while (r == null) {
        r = await ask(D(C(q.id)).n, q.casc ? 'Cascata: conjurar sem pagar?' : 'Descobrir: o que fazer com ela?', [
          { l: D(C(q.id)).n, v: 1, card: q.id },
          { l: 'Conjurar sem pagar', v: 1, go: 1 },
          { l: q.casc ? 'Não conjurar, vai para o fundo' : 'Pôr na mão', v: 2 },
        ]);
        if (!S) return;
      }
      end(() => {
        if (r === 1) cast(q.p, q.id, true);
        else move(q.id, q.p, q.casc ? 'lib' : 'hand', true);
      });
    } else if (q.k === 'sac') {
      let r = null;
      while (!r) {
        const l = P(q.p).bf.filter((id) => filt(q.f, C(id)) && (!q.o || id !== q.c.src));
        if (!l.length) break;
        r = await ask(
          `${me.name}: sacrifique`,
          D(q.c).n + ': escolha.',
          l.map((h) => ({ l: D(C(h)).n, v: h, card: h })),
        );
        if (!S) return;
      }
      end(() => {
        if (r) sacf(r);
      });
    } else {
      const ids = me.lib.slice(-q.n).reverse(),
        dn = [];
      for (const id of ids) {
        if (!C(id)) continue;
        let r = null;
        while (r == null) {
          r = await ask(D(q.c).n, `${q.w === 'scry' ? 'Vidência' : 'Vigiar'}: ${D(C(id)).n}`, [
            { l: D(C(id)).n, v: 1, card: id },
            { l: 'Deixar no topo', v: 1, go: 1 },
            { l: q.w === 'scry' ? 'Mandar para o fundo' : 'Mandar para o cemitério', v: 2 },
          ]);
          if (!S) return;
        }
        if (r === 2) dn.push(id);
      }
      end(() => {
        dn.forEach((id) => (q.w === 'scry' ? move(id, q.p, 'lib', true) : move(id, q.p, 'gy')));
        say(`${me.name} usou ${q.w === 'scry' ? 'vidência' : 'vigiar'} ${q.n}`);
        fire(q.w, { p: q.p });
      });
    }
  } finally {
    busy = false;
    if (S?.todo?.length) setTimeout(todo);
  }
}

DO.kw = () => {
  const id = mid,
    c = C(id);
  if (!c) return;
  const L = [
    'Flying',
    'Indestructible',
    'Hexproof',
    'Lifelink',
    'Trample',
    'Vigilance',
    'Haste',
    'Deathtouch',
    'First strike',
    'Double strike',
    'Menace',
    'Reach',
    'Unblockable',
    'Shield',
    'Protection from white',
    'Protection from blue',
    'Protection from black',
    'Protection from red',
    'Protection from green',
    'Protection from everything',
  ];
  dlg(
    `<h2>Marcar habilidade em ${esc(D(c).n)}</h2><p>A carta mostra a etiqueta e a mesa passa a considerar a habilidade.</p><label class="chk"><input type="checkbox" id="kwe" checked> Só até o fim do turno</label><div class="mo">${L.map((k) => `<button data-do="kwset" data-a="${id}:${k}" class="${(c.kwc || []).includes(k) ? 'on' : ''}">${kwPt(k)}</button>`).join('')}</div><div class="acts">${closeB}</div>`,
  );
};
DO.kwset = (a) => {
  const [id, k] = a.split(':'),
    e = $('kwe').checked;
  act(() => {
    const c = C(id);
    if (!c) return false;
    if ((c.kwc || []).includes(k)) {
      c.kwc = c.kwc.filter((x) => x !== k);
      say(`${D(c).n} perdeu ${kwPt(k)}`);
    } else if (e) c.eot = addE(c.eot, 0, 0, [k]);
    else (c.kwc ??= []).push(k);
    say(`${D(c).n}: ${kwPt(k)}${e ? ' até o fim do turno' : ''}`);
  });
  $('dlg').close();
};
DO.manual = () => {
  LS.set('manual', !LS.get('manual'));
  toast(
    LS.get('manual')
      ? 'Você clica em Resolver em tudo.'
      : 'O que não tem escolha resolve sozinho; o que tem alvo ou opção pergunta.',
  );
  draw_();
};

/* habilidades prontas para ativar: brilho e toque */
function canAct(id, a) {
  const c = C(id),
    w = where(id);
  if (!c || !w || w[1] !== 'bf' || a.hand || S.mull || S.over) return false;
  const i = w[0];
  if ((a.so || a.loy || a.eq) && (S.act !== i || S.stack.length || S.ph === 1 || S.ph === 3)) return false;
  if (a.tap && (c.tap || (is(c, 'Creature') && !haste(c)))) return false;
  if (a.crew)
    return (
      !c.an &&
      P(i)
        .bf.filter((b) => b !== id && is(C(b), 'Creature') && !C(b).tap)
        .reduce((s, b) => s + pow(C(b)), 0) >= a.crew
    );
  if (a.loy) return c.lu !== S.turn && (c.ct || 0) + (/X/.test(a.loy) ? 0 : +a.loy) >= 0;
  if (!payM(i, costOf(a.m), id)) return false;
  if (a.rem && (c.ct || 0) + (c.pp || 0) < a.rem) return false;
  if (a.eq) return !P(i).bf.some((b) => b === c.at) && P(i).bf.some((b) => b !== id && is(C(b), 'Creature'));
  if (a.disc && P(i).hand.length < a.disc) return false;
  if (a.sac && !P(i).bf.some((b) => (!a.so2 || b !== id) && filt(a.sac, C(b)))) return false;
  return true;
}
const ready = (id) =>
  C(id).prep && (C(id).d || DB[C(id).k])?.sp
    ? [[{}, 0]]
    : acts(D(C(id)))
        .map((a, k) => [a, k])
        .filter(([a]) => canAct(id, a));
const makesMana = (d) =>
  /(^|\n|: )[^\n:]*\{T\}[^\n:]*: Add /.test(d.x || '') || /^\(?\{T\}: Add/m.test(d.x || '') || (!d.x && d.pr?.length);
async function smartTap(id, e) {
  if (C(id).prep && (C(id).d || DB[C(id).k])?.sp) {
    const r = await ask(D(C(id)).n, 'Esta criatura está preparada.', [
      { l: 'Conjurar a cópia da mágica', v: 1, go: 1 },
      { l: 'Outra ação', v: 2 },
    ]);
    if (r == null) return;
    if (r === 1) return prepCast(S.view, id);
  }
  const c = C(id),
    d = D(c),
    all = acts(d).filter((a) => !a.hand),
    l = c.tap ? [] : ready(id),
    mn = makesMana(d) || /Basic/.test(d.t);
  if (!all.length || c.tap) return void tapMana(id);
  if (!l.length) {
    if (mn || is(c, 'Creature')) return void tapMana(id);
    return void activate(
      id,
      acts(d).findIndex((a) => !a.hand),
    );
  }
  if (l.length === 1 && !mn && (l[0][0].tap || l[0][0].sself || l[0][0].eq || l[0][0].crew)) return void activate(id, l[0][1]);
  const r = await ask(d.n, 'O que você quer fazer?', [
    ...(mn ? [{ l: 'Gerar mana', v: 'm', go: 1 }] : []),
    ...l.map(([a, k]) => ({ l: a.eq || a.crew ? a.l : a.l + (a.e ? ': ' + a.e.replace(/~/g, d.n) : ''), v: 'a' + k })),
    ...(mn ? [] : [{ l: 'Só virar a carta', v: 'm' }]),
  ]);
  if (r == null) return;
  if (r === 'm') tapMana(id);
  else activate(id, +r.slice(1));
}

async function askText(t, sub) {
  return new Promise((ok) => {
    dlg(
      `<h2>${esc(t)}</h2><p>${esc(sub)}</p><input id="atx" maxlength="30"><div class="acts"><button class="go" id="atb">Confirmar</button></div>`,
    );
    $('atb').onclick = () => {
      const v = $('atx').value.trim();
      ok(v ? v[0].toUpperCase() + v.slice(1).toLowerCase() : null);
      $('dlg').close();
    };
  });
}
/* imposto de ataque, restrições de bloqueio */
const taxOf = (j) =>
    P(j).bf.reduce((a, id) => {
      const m = (D(C(id)).x || '').match(
        /[Cc]reatures can't attack you(?: or planeswalkers you control)? unless their controller pays \{(\d+)\} for each/,
      );
      return m && !(/As long as .{1,40} is untapped/.test(D(C(id)).x) && C(id).tap) ? a + +m[1] : a;
    }, 0),
  taxT = () => Object.values(S.att || {}).reduce((a, j) => a + taxOf(j), 0);
DO.attack = async () => {
  const t = taxT(),
    v = S.view;
  if (t) {
    const m = payM(v, { p: [], g: t });
    if (!m)
      return toast(`Para atacar assim você precisa pagar ${t} de mana, por causa de uma carta do defensor. Tire algum atacante.`);
    const y = await ask('Custo para atacar', `Uma carta do defensor cobra ${t} de mana por este ataque.`, [
      { l: `Pagar ${t} e atacar`, v: 1, go: 1 },
      { l: 'Voltar', v: 0 },
    ]);
    if (!y) return;
    return act(() => {
      spend(v, payM(v, { p: [], g: t }) || []);
      declare();
    });
  }
  act(declare);
};
function botTax(i) {
  for (let g = 0; g < 40; g++) {
    const t = taxT();
    if (!t) return;
    const m = payM(i, { p: [], g: t });
    if (m) {
      spend(i, m);
      return say(`${P(i).name} pagou ${t} para atacar`);
    }
    const k = Object.keys(S.att)
      .filter((a) => taxOf(S.att[a]) > 0)
      .sort((a, b) => pow(C(a)) - pow(C(b)))[0];
    delete S.att[k];
  }
}
const noBlk = (b, a) => {
  if (has(b, 'NoBlock')) return true;
  const x = clean(D(b)),
    y = clean(D(a));
  if (/(^|\n)~ can't block\.?($|\n)/.test(x)) return true;
  const m = y.match(/(^|\n)~ can't be blocked by creatures with power (\d+) or (less|greater)/);
  return !!m && (m[3] === 'less' ? pow(b) <= +m[2] : pow(b) >= +m[2]);
};
const noMax = (i) => P(i).bf.some((id) => /You have no maximum hand size/.test(D(C(id)).x || '')),
  xLand = (i) =>
    P(i).bf.reduce((a, id) => {
      const m = (D(C(id)).x || '').match(/You may play (an|two) additional lands? on each of your turns/);
      return m ? a + num(m[1]) : a;
    }, 0);

/* setas: de quem mira para o alvo */
const aims = (c) => {
  const o = [];
  if (c.ch && c.ch !== 'no')
    for (const x of [].concat(c.ch).flat())
      if (typeof x === 'string' && (/^p\d$/.test(x) || (C(x) && where(x) && where(x)[1] !== 'lib' && where(x)[1] !== 'hand')))
        o.push(x);
  const tx = fxText(c),
    p = tx && !o.length ? plan(tx, true) : null;
  if (p?.some((s) => s.k === 'counter') && S.stack.length > 1) o.push('st');
  return [...new Set(o)];
};
const aimEl = (x) => {
  const q = (z) => document.querySelector(z);
  if (x === 'st') return [...document.querySelectorAll('#stack .ski')].at(-2);
  if (/^p\d$/.test(x)) return q(`#game [data-do=life][data-a="${x[1]}"]`);
  const w = where(x);
  return q(`#game .field .card[data-id="${x}"]`) || (w && q(`#game [data-do=zone][data-a="${w[0]}:${w[1]}"]`));
};
let arR = 0,
  arS = '';
function arrows() {
  cancelAnimationFrame(arR);
  arR = requestAnimationFrame(() => {
    let v = $('arw');
    if (!v) {
      v = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      v.id = 'arw';
      v.setAttribute('aria-hidden', 'true');
      document.body.append(v);
    }
    if (!S || $('game').hidden || S.over || S.mull) {
      v.innerHTML = '';
      return;
    }
    const W = innerWidth,
      H = innerHeight;
    let h = '';
    const ctr = (e) => {
        const r = e.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, r };
      },
      cl = (a, b, c) => Math.max(b, Math.min(c, a));
    const ar = (a, b, col, w, ring) => {
      const x2 = cl(b.x, 10, W - 10),
        y2 = cl(b.y, 10, H - 10),
        dx = x2 - a.x,
        dy = y2 - a.y,
        d = Math.hypot(dx, dy) || 1;
      if (d < 14) return;
      const k = Math.min(60, d * 0.2),
        cx = (a.x + x2) / 2 - (dy / d) * k,
        cy = (a.y + y2) / 2 + (dx / d) * k,
        t = Math.atan2(y2 - cy, x2 - cx),
        s = w * 2.6,
        bx = x2 - Math.cos(t) * s,
        by = y2 - Math.sin(t) * s;
      h += `<path d="M${a.x} ${a.y}Q${cx} ${cy} ${bx} ${by}" fill="none" stroke="#1a0710" stroke-opacity=".6" stroke-width="${w + 4}" stroke-linecap="round"/><path class="fl" d="M${a.x} ${a.y}Q${cx} ${cy} ${bx} ${by}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2} ${y2}L${bx - Math.sin(t) * s * 0.8} ${by + Math.cos(t) * s * 0.8}L${bx + Math.sin(t) * s * 0.8} ${by - Math.cos(t) * s * 0.8}Z" fill="${col}" stroke="#1a0710" stroke-width="1.5"/>`;
      if (ring)
        h += `<rect class="rg" x="${b.r.left - 4}" y="${b.r.top - 4}" width="${b.r.width + 8}" height="${b.r.height + 8}" rx="10" fill="none" stroke="${col}" stroke-width="3"/>`;
    };
    if (S.ph === 1)
      for (const a in S.att) {
        const A = C(a) && aimEl(a),
          B = S.atw?.[a] && C(S.atw[a]) ? aimEl(S.atw[a]) : aimEl('p' + S.att[a]);
        if (A && B) ar(ctr(A), ctr(B), '#ff6b5e', 3);
      }
    if (S.pend)
      for (const b in S.pend.bl) {
        const A = C(b) && aimEl(b),
          B = C(S.pend.bl[b]) && aimEl(S.pend.bl[b]);
        if (A && B) ar(ctr(A), ctr(B), '#8fd0ff', 3);
      }
    for (const [a, b] of S.ar || []) {
      const A = (/^p/.test(a) || C(a)) && aimEl(a),
        B = (/^p/.test(b) || C(b)) && aimEl(b);
      if (A && B) ar(ctr(A), ctr(B), '#ffffff', 3, 1);
    }
    const id = S.stack.at(-1),
      c = id && C(id),
      st = $('stack');
    st.style.left = '';
    st.classList.remove('aim');
    if (c && !st.hidden) {
      const l = aims(c),
        el = l.map(aimEl).filter(Boolean);
      if (el.length) {
        if (arS !== id) {
          arS = id;
          if (W <= 820 && W < H) {
            const z = el[0].closest('.opp');
            if (z) z.parentElement.scrollLeft = z.offsetLeft - z.parentElement.offsetLeft;
          }
        }
        const hit = () => {
          const a = st.getBoundingClientRect();
          return el.some((e) => {
            if (st.contains(e)) return false;
            const b = e.getBoundingClientRect();
            return !(b.right < a.left || b.left > a.right || b.bottom < a.top || b.top > a.bottom);
          });
        };
        const sm = W <= 820 || H <= 520,
          t0 = st.style.top;
        st.classList.toggle('aim', sm);
        if (hit()) {
          const hw = st.offsetWidth / 2,
            R = W - (H <= 520 && W > H ? 172 : 0),
            mt = $('mine').getBoundingClientRect().top;
          out: for (const y of [t0, mt + 8 + 'px', '6px'])
            for (const x of [R / 2, hw + 6, R - hw - 6]) {
              st.style.top = y;
              st.style.left = x + 'px';
              if (!hit()) break out;
            }
          if (hit()) {
            st.style.left = '';
            st.style.top = t0;
          }
        }
        const f = st.querySelector('.ski.top .card'),
          fr = f && f.offsetWidth ? f : st;
        for (const e of el) ar(ctr(fr), ctr(e), c.by === S.view ? '#4fe3d2' : '#ffb03a', 6, 1);
      }
    }
    v.innerHTML = h;
  });
}
globalThis.addEventListener?.('resize', arrows);
globalThis.addEventListener?.('scroll', () => S && !$('game').hidden && arrows(), true);

/* jogar do exílio (compra impulsiva, cartas roubadas) e tomar o controle */
const playable = (v, id) =>
    (C(id)?.pb?.i === v && where(id)?.[1] === 'ex') || (where(id)?.[1] === 'gy' && where(id)[0] === v && !!gyF(v, id)),
  pbL = (v) => [
    ...S.pl.flatMap((p) => p.ex).filter((id) => C(id).pb?.i === v),
    ...P(v).gy.filter((id) => {
      const f = gyF(v, id);
      return f && f.k !== 'esc' && !!payM(v, costOf(f.m));
    }),
  ],
  mineC = (v, id) => where(id)?.[0] === v || playable(v, id);
function take(id, i) {
  const w = where(id);
  if (!w) return;
  if (w[1] !== 'bf') return move(id, i, 'bf');
  pull(id);
  P(i).bf.push(id);
  const b = C(id);
  b.sick = true;
  delete b.xy;
  delete b.back;
  if (S.att) delete S.att[id];
}
function pbEnd() {
  for (const id in S.cards) {
    const b = C(id).pb;
    if (b && ((b.u === 't' && b.t <= S.turn) || (b.u === 'e' && b.i === S.act) || (b.u === 'n' && b.i === S.act && S.turn > b.t)))
      delete C(id).pb;
  }
  if (S.dly) {
    const l = S.dly;
    delete S.dly;
    for (const q of l)
      for (const id of q.l)
        if (C(id) && where(id)?.[1] === 'bf') q.a === 'sacrifice' ? sacf(id) : move(id, C(id).o, q.a === 'exile' ? 'ex' : 'hand');
  }
}
/* arte das fichas */
const TI = LS.get('fichas', {}),
  TQ = [];
let tkB = false;
const tkU = (id) => `https://cards.scryfall.io/normal/front/${id[0]}/${id[1]}/${id}.jpg`;
function tokImg(d) {
  if (d.i) return d.i;
  if (!d.n || d.n === 'Ficha') return '';
  const k = d.n + '|' + (d.p || '');
  if (k in TI) return TI[k] || '';
  if (!TQ.some((q) => q.k === k)) {
    TQ.push({ k, n: d.n, p: d.p });
    tokGo();
  }
  const s = new Set();
  for (const id in S.cards) {
    const b = DB[S.cards[id].k];
    for (const t of [...(b?.tk || []), ...(b?.b?.tk || [])]) if (t[0] === d.n) s.add(t[1]);
  }
  return s.size ? tkU([...s][0]) : '';
}
async function tokGo() {
  if (tkB) return;
  tkB = true;
  while (TQ.length) {
    const q = TQ[0],
      [a, b] = (q.p || '').split('/');
    let u = '',
      net = false;
    for (const f of q.p && /^\d+\/\d+$/.test(q.p) ? [` pow=${a} tou=${b}`, ''] : ['']) {
      try {
        const j = await fetch(
          'https://api.scryfall.com/cards/search?order=released&q=' + encodeURIComponent(`t:token !"${q.n}"${f}`),
        );
        if (j.status === 404) continue;
        if (!j.ok) {
          net = true;
          break;
        }
        const c = (await j.json()).data[0];
        u =
          safeImg(
            (c.image_uris || c.card_faces?.find((z) => z.name === q.n)?.image_uris || c.card_faces?.[0]?.image_uris || {}).normal,
          ) || '';
      } catch {
        net = true;
      }
      if (u || net) break;
    }
    TQ.shift();
    if (!net) {
      TI[q.k] = u;
      LS.set('fichas', TI);
      if (u && S && !$('game').hidden && !$('dlg').open) draw_();
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  tkB = false;
}

/* conjurar do cemitério: flashback, unearth e parecidos */
function gyF(v, id) {
  const x = D(C(id)).x || '';
  let m;
  if ((m = x.match(/^Flashback(?: |—)((?:\{[^}]+\})+)/m))) return { k: 'fb', m: m[1], l: 'Flashback' };
  if ((m = x.match(/^Unearth ((?:\{[^}]+\})+)/m))) return { k: 'un', m: m[1], l: 'Desenterrar' };
  if ((m = x.match(/^(?:Embalm|Eternalize) ((?:\{[^}]+\})+)/m)))
    return { k: 'em', m: m[1], l: /^Eternalize/m.test(x) ? 'Eternizar' : 'Embalsamar' };
  return null;
}
function gyCast(v, id) {
  const f = gyF(v, id),
    c = C(id),
    sl = S.act !== v || S.stack.length || S.ph === 1 || S.ph === 3;
  if (sl && !(f.k === 'fb' && /Instant/.test(D(c).t))) return toast('Só na sua fase principal, com a pilha vazia.');
  const m = payM(v, costOf(f.m));
  if (!m) return toast(`Falta mana: ${f.l} custa ${f.m}.`);
  act(() => {
    spend(v, m);
    if (f.k === 'fb') {
      pull(id);
      S.stack.push(id);
      c.by = v;
      c.gone = 'ex';
      S.pass = [];
      (P(v).cl ??= []).push(id);
      say(`${P(v).name} conjurou ${D(c).n} do cemitério`);
      fire('cast', { c, p: v });
      fire('pnh', { c, p: v });
      return;
    }
    if (f.k === 'un') {
      move(id, v, 'bf');
      if (C(id)) {
        C(id).sick = false;
        C(id).kwc = ['Haste'];
        (S.dly ??= []).push({ a: 'exile', l: [id] });
      }
      return say(`${P(v).name} desenterrou ${D(c).n}`);
    }
    const d = D(c),
      et = f.l === 'Eternizar';
    move(id, v, 'ex');
    tokenIn(v, {
      d: { ...d, n: d.n, t: 'Token ' + d.t.replace('Creature — ', 'Creature — Zombie '), m: '', p: et ? '4/4' : d.p },
    });
    say(`${P(v).name} criou a ficha de ${d.n}`);
  });
}
/* cópia da mágica preparada */
function prepCast(v, id) {
  const c = C(id),
    sp = (c.d || DB[c.k])?.sp;
  if (!c.prep || !sp) return toast('Esta criatura não está preparada.');
  const m = payM(v, costOf(sp.m));
  if (!m) return toast(`Falta mana: ${sp.n} custa ${sp.m}.`);
  act(() => {
    spend(v, m);
    delete C(id).prep;
    const n = add('', v, { tok: true, d: { ...sp }, by: v });
    S.stack.push(n);
    S.pass = [];
    say(`${P(v).name} conjurou uma cópia de ${sp.n}`);
    fire('cast', { c: C(n), p: v });
  });
}
const reb = (i) => {
  if (!S.rb) return;
  const l = S.rb.filter((q) => q.i === i);
  S.rb = S.rb.filter((q) => q.i !== i);
  for (const q of l)
    if (C(q.id) && where(q.id)?.[1] === 'ex') {
      C(q.id).pb = { i, u: 't', t: S.turn, free: 1 };
      if (!P(i).bot) toast(`${D(C(q.id)).n}: ricochete, conjure de graça neste turno.`);
    }
};
/* atacar planeswalkers */
let tgw = null;
const pwOf = (j) => P(j).bf.filter((id) => D(C(id)).t.includes('Planeswalker'));
DO.tgt = (a) => {
  if (/^w/.test(a)) {
    const id = a.slice(1),
      w = where(id);
    if (!w) return;
    tgt = w[0];
    tgw = id;
  } else {
    tgt = +a;
    tgw = null;
  }
  draw_();
};
const setAtk = (id) => {
  S.att[id] = tgt;
  S.atw ??= {};
  if (tgw && where(tgw)?.[0] === tgt) S.atw[id] = tgw;
  else delete S.atw[id];
};
function pwHit(a, n) {
  const w = S.atw?.[a];
  if (!w) return false;
  if (C(w) && where(w)?.[1] === 'bf') {
    const b = C(w);
    b.ct = Math.max(0, (b.ct || 0) - n);
    b.lu ??= -1;
    say(`${D(C(a)).n} causou ${n} em ${D(b).n}`);
    if (S.pl && b.ct === 0) {
      say(D(b).n + ' ficou sem lealdade');
      move(w, where(w)[0], 'gy');
    }
  }
  return true;
}
function botPw(i) {
  S.atw ??= {};
  for (const j of new Set(Object.values(S.att)))
    for (const w of pwOf(j)) {
      const l = Object.keys(S.att).filter((a) => S.att[a] === j && !S.atw[a]),
        tot = l.reduce((s, a) => s + pow(C(a)), 0);
      if (tot >= P(j).life || l.length < 2) continue;
      const a = l.filter((a) => pow(C(a)) >= (C(w).ct || 0)).sort((x, y) => pow(C(x)) - pow(C(y)))[0];
      if (a) S.atw[a] = w;
    }
}
function botLoy(i) {
  for (const id of pwOf(i)) {
    const c = C(id);
    if (c.lu === S.turn) continue;
    const l = acts(D(c))
        .map((a, k) => [a, k])
        .filter(([a]) => a.loy && !/X/.test(a.loy) && (c.ct || 0) + +a.loy >= 0 && plan(a.e))
        .sort((x, y) => +x[0].loy - +y[0].loy),
      g =
        l.find(
          ([a]) =>
            +a.loy < 0 &&
            (c.ct || 0) + +a.loy >= 1 &&
            (!plan(a.e).some(needs) ||
              plan(a.e)
                .filter(needs)
                .every((s) => autoPick(i, s, c) != null)),
        ) || l.at(-1);
    if (g) {
      c.ct = (c.ct || 0) + +g[0].loy;
      c.lu = S.turn;
      say(`${P(i).name} usou ${D(c).n} (${g[0].loy})`);
      pushT(c, i, g[0].e, {}, 1);
      return true;
    }
  }
  return false;
}

/* criaturas incitadas pelos bots: atacam, e não quem incitou */
function botGoad(i) {
  for (const c of P(i).bf.map(C)) {
    if (c.goad == null || !is(c, 'Creature') || c.tap || !haste(c) || has(c, 'Defender')) continue;
    const f = foes(i),
      o = f.filter((j) => j !== c.goad);
    if (S.att[c.id] == null || (S.att[c.id] === c.goad && o.length))
      S.att[c.id] = (o.length ? o : f).sort((a, b) => P(a).life - P(b).life)[0];
  }
}
