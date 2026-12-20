/* ---------- desenho ---------- */
const COL = { W: '#d9c98a', U: '#3f86c9', B: '#4b4152', R: '#cc4b34', G: '#3f8f52' };
const numP = (d) => /^\d+\/\d+$/.test(d.p || '') || (/\*/.test(d.p || '') && statics(d).some((s) => s.mul));
const kwB = (c) => {
  if (!c.eot && !c.kwc && !c.cho && !c.prep && !c.mk && !is(c, 'Creature')) return '';
  const own = D(c).kw || [],
    l = [...new Set([...(c.kwc || []), ...(c.eot?.kw || []), ...buff(c).kw])].filter((k) => !own.includes(k));
  if (c.cho) l.unshift(PTC[c.cho] ? 'Cor: ' + PTC[c.cho] : c.cho);
  if (c.mk) for (const n of new Set(c.mk.map((q) => q.n))) l.unshift('★' + n.split(',')[0]);
  if (c.prep) l.push('Preparada');
  if (c.stun) l.push('Atordoada ' + c.stun);
  if (c.goad != null) l.push('Incitada');
  return l.length
    ? `<span class="kws">${l
        .slice(0, 4)
        .map((k) => (k[0] === '★' ? `<i class="mkb">${esc(k.slice(1))}</i>` : `<i>${esc(kwPt(k))}</i>`))
        .join('')}</span>`
    : '';
};
function cardH(id, o = {}) {
  const c = C(id),
    d = D(c),
    col = [...new Set((d.m || '').match(/[WUBRG]/g) || [])];
  const cl = ['card'];
  if (c.tap) cl.push('tap');
  if (c.cmd) cl.push('cmd');
  const fr = o.bf && !o.still && c.xy;
  if (fr) cl.push('free');
  const fy = fr ? (o.flip ? 100 - c.xy[1] : c.xy[1]) : 0;
  if (o.same) cl.push('same');
  if (o.ld) cl.push('ld');
  if (o.bf && c.sick && is(c, 'Creature') && !haste(c)) cl.push('sick');
  if (S.att?.[id] != null) cl.push('sel');
  if (o.can) cl.push('can');
  if (o.px) cl.push('px');
  if (c.fd != null && c.fd !== S.view && where(id)?.[1] === 'ex')
    return `<div class="card back" data-id="${id}" tabindex="0" role="button" aria-label="Carta virada para baixo"></div>`;
  const art = c.tok ? tokImg(d) : d.i;
  if (o.bf && !o.still && where(id)?.[0] === S.view && S.ph !== 1 && ready(id).length) cl.push('rdy');
  const pt =
    is(c, 'Creature') || d.p
      ? (c.np || numP(d)) && (o.bf || !/\*/.test(d.p))
        ? pow(c) + '/' + (tou(c) - (c.dmg || 0))
        : d.p || ''
      : d.ly || '';
  return `<div class="${cl.join(' ')}" data-id="${id}" draggable="false" tabindex="0" role="button" aria-label="${esc(d.n)}${c.tap ? ', virada' : ''}" style="--c:${col.length > 1 ? '#c9a348' : COL[col[0]] || (d.t.includes('Land') ? COL[d.pr?.[0]] || '#9a8468' : '#9aa0a6')}${fr ? `;left:${c.xy[0]}%;top:${fy}%;z-index:${3 + ((c.zi || 0) % 900)}` : ''}"><div class="tx"><b>${esc(d.n)}</b>${esc(d.m.replace(/[{}]/g, ''))}<i>${esc(d.t)}</i><i>${esc(d.x)}</i></div>${art ? `<img src="${esc(art)}" alt="" decoding="sync" onerror="this.remove()">` : ''}${o.hd && d.m ? `<span class="mc">${sym(d.m)}</span>` : ''}${o.xn ? `<span class="xn">×${o.xn}</span>` : ''}${o.px ? `<span class="pxl">${where(id)?.[1] === 'gy' ? gyF(S.view, id)?.l || 'Cemitério' : 'Do exílio'}</span>` : ''}${pt && (o.bf || !d.i) && !(o.bf && d.t.includes('Planeswalker')) ? `<span class="pt">${esc(pt)}</span>` : ''}${c.ct ? `<span class="ct${d.t.includes('Planeswalker') ? ' loy' : ''}">${c.ct}</span>` : ''}${o.bf && c.pp ? `<span class="pp">${c.pp > 0 ? '+' : '−'}${Math.abs(c.pp)}</span>` : ''}${o.bf ? kwB(c) : ''}${o.bf && unk(d).length ? '<span class="un" title="Tem gatilho para disparar à mão">!</span>' : ''}${o.bf && c.at && C(c.at) ? `<span class="att">em ${esc(D(C(c.at)).n)}</span>` : c.cmd && c.tax && !o.bf ? `<span class="att">Taxa +${2 * c.tax}</span>` : ''}</div>`;
}
function field(i) {
  const p = P(i),
    cs = p.bf.map(C),
    free = cs.filter((c) => c.xy),
    cs0 = cs.filter((c) => !c.xy),
    cr = cs0.filter((c) => is(c, 'Creature')),
    ld = cs0.filter((c) => !is(c, 'Creature') && is(c, 'Land')).sort((a, b) => D(a).n.localeCompare(D(b).n) || !!a.tap - !!b.tap),
    ot = cs0.filter((c) => !cr.includes(c) && !ld.includes(c));
  const lands = ld
    .map((c, k) => cardH(c.id, { bf: 1, ld: 1, same: k && !c.ct && !c.tap === !ld[k - 1].tap && D(ld[k - 1]).n === D(c).n }))
    .join('');
  const atk = i === S.view && S.act === i && S.ph === 1;
  return `<div class="field" data-z="${i}:bf"><div class="row">${grpTok(cr)
    .map(([c, sm, xn]) => cardH(c.id, { bf: 1, same: sm, xn, can: atk && !c.tap && haste(c) && !has(c, 'Defender') }))
    .join(
      '',
    )}</div><div class="row">${ot.map((c) => cardH(c.id, { bf: 1 })).join('')}${lands}</div>${free.map((c) => cardH(c.id, { bf: 1, flip: i !== S.view && !GR(), can: atk && is(c, 'Creature') && !c.tap && haste(c) && !has(c, 'Defender') })).join('')}</div>`;
}
const badges = (i) => {
  const p = P(i);
  return `${(p.bd || []).map((t) => `<span class="bad">${esc(t)}</span>`).join('')}${p.ph?.length ? `<span class="bad">Fora de fase ${p.ph.length}</span>` : ''}${S.mon === i ? '<span class="bad">Monarca</span>' : ''}${p.en ? `<span class="bad">Energia ${p.en}</span>` : ''}${p.xp ? `<span class="bad">Exp. ${p.xp}</span>` : ''}${poolN(i) && i !== S.view ? `<span class="bad">Mana ${poolN(i)}</span>` : ''}`;
};
const zb = (i, z, t) =>
  `<button class="z" data-do="zone" data-a="${i}:${z}" data-z="${i}:${z}"><b>${P(i)[z].length}</b>${t}</button>`;
function draw_() {
  if (!S) return;
  if (NET) {
    S.view = NET.seat;
    S.cover = false;
  }
  record();
  netCommit();
  const v = S.view,
    me = P(v),
    n = S.pl.length;
  gridCls();
  $('bar').innerHTML = barH();
  $('opps').innerHTML = [...Array(n - 1)]
    .map((_, k) => (v + k + 1) % n)
    .map((i) => {
      const p = P(i);
      return `<section class="opp ${foc === i ? 'foc' : ''} ${S.act === i ? 'act' : ''} ${p.out ? 'dead' : ''}" aria-label="${esc(p.name)}">${GR() ? qopp(i) : `<div class="head"><button class="life" data-do="life" data-a="${i}" aria-label="Vida de ${esc(p.name)}">${p.life}</button><button class="nm" data-do="focus" data-a="${i}" title="Ampliar esta mesa">${esc(p.name)}${badges(i)}<small>${p.out ? 'Fora da partida' : p.team === me.team ? 'Sua dupla' : 'Mão ' + p.hand.length + (force(i) ? ' · Força ' + force(i) : '')}${NET && !p.bot && !p.out && !alive1(i) ? ' · caiu' : ''}${p.poison ? ' · Veneno ' + p.poison : ''}</small></button>${zb(i, 'cmd', 'Com.')}${zb(i, 'gy', 'Cem.')}${zb(i, 'ex', 'Exíl.')}</div>${field(i)}`}</section>`;
    })
    .join('');
  $('opps').style.gridAutoColumns = foc >= 0 && foc !== v && !GR() && innerWidth > 820 ? 'unset' : '';
  $('opps').style.gridTemplateColumns =
    foc >= 0 && foc !== v && innerWidth > 820
      ? [...Array(n - 1)].map((_, k) => ((v + k + 1) % n === foc ? '2.4fr' : '1fr')).join(' ')
      : '';
  $('mine').className = S.act === v ? 'act' : '';
  $('mine').innerHTML = GR()
    ? qhead(v) + field(v)
    : `<div class="side"><div style="--cw:72px" data-z="${v}:cmd">${me.cmd.map((id) => cardH(id)).join('')}</div>${zb(v, 'cmd', 'Comando')}${zb(v, 'lib', 'Grimório')}${zb(v, 'gy', 'Cemitério')}${zb(v, 'ex', 'Exílio')}</div>${field(v)}`;
  const mx = Math.max(0, ...Object.values(me.cd));
  $('me').innerHTML = GR()
    ? piles(v) +
      `<button id="pool" class="${poolN(v) ? '' : 'no'}" data-do="mana" aria-label="Reserva de mana">${MC.filter(
        (k) => pool(v)[k],
      )
        .map((k) => `<span><i class="mp" style="background:${MCOL[k]}">${k}</i>${pool(v)[k]}</span>`)
        .join('')}</button>`
    : `<div class="nm">${esc(me.name)}${badges(v)}<small>Cmd. ${mx}/21${me.poison ? ' · Ven. ' + me.poison : ''}</small></div><button class="life" data-do="life" data-a="${v}" aria-label="Sua vida">${me.life}</button><button id="pool" data-do="mana" aria-label="Reserva de mana">${
        poolN(v)
          ? MC.filter((k) => pool(v)[k])
              .map((k) => `<span><i class="mp" style="background:${MCOL[k]}">${k}</i>${pool(v)[k]}</span>`)
              .join('')
          : '<small>Mana: 0</small>'
      }</button>`;
  let sd = $('side');
  if (LS.get('side') && innerWidth > 820) {
    if (!sd) {
      sd = document.createElement('aside');
      sd.id = 'side';
      $('game').append(sd);
    }
    sd.innerHTML = [...S.log]
      .reverse()
      .slice(0, 80)
      .map((x) => `<p class="${/^Turno/.test(x) ? 't' : ''}">${esc(x)}</p>`)
      .join('');
  } else sd?.remove();
  const hide = S.cover;
  $('hand').style.setProperty('--n', me.hand.length + pbL(v).length || 1);
  $('hand').dataset.z = v + ':hand';
  $('hand').innerHTML = hide
    ? ''
    : [...me.hand, ...pbL(v)]
        .map((id) =>
          cardH(id, {
            hd: 1,
            px: /ex|gy/.test(where(id)[1]),
            can:
              where(id)[1] === 'gy'
                ? true
                : !S.mull &&
                  (S.stack.length || S.act !== v
                    ? quick(id) && !!pay(v, id)
                    : is(C(id), 'Land')
                      ? !me.landed || !!me.xl
                      : !!pay(v, id)),
          }),
        )
        .join('');
  ctl();
  stack();
  $('zoom').hidden = true;
  if (!NET) LS.set('save', { S, db: used() });
  fan();
  fit();
  arrows();
  recapAuto();
  loop();
}
const used = () => {
  const o = {};
  for (const id in S.cards) {
    const k = S.cards[id].k;
    if (k && DB[k]) o[k] = DB[k];
  }
  return o;
};
function ctl() {
  const v = S.view,
    my = S.act === v;
  let h = '';
  const B = (d, t, g, a) => `<button data-do="${d}" class="${g ? 'go' : ''}" data-a="${a ?? ''}">${t}</button>`;
  const td = S.todo?.[0],
    nh =
      !S.over && !S.cover && !S.mull && td && NET && td.p !== v
        ? `<p>Esperando ${esc(P(td.p).name)} escolher.</p>`
        : !S.over && !S.cover && !S.mull && S.stack.length && !P(v).out
          ? stCtl(B)
          : NET
            ? netCtl(B)
            : null;
  if (nh != null) h = nh;
  else if (S.over)
    h = `<p><strong>Vitória de ${esc(S.over)}!</strong></p>${B('recap', 'Ver resumo')}<div class="two">${B('rematch', 'Revanche', 1)}${B('quit', 'Nova partida')}</div>`;
  else if (S.cover) h = `<p>Passe o aparelho para <strong>${esc(P(v).name)}</strong>.</p>${B('uncover', 'Ver minha mão', 1)}`;
  else if (S.mull)
    h = `<p>Mão inicial. ${P(v).mu ? 'Ao manter, ponha ' + Math.max(0, P(v).mu - 1) + ' carta(s) no fundo.' : 'O primeiro mulligan é grátis.'}</p><div class="two">${B('mull', 'Mulligan')}${B('keep', 'Manter', 1)}</div>`;
  else if (S.pend?.need.length) h = `<p>Você está sob ataque.</p>${B('block', 'Escolher bloqueios', 1)}`;
  else if (S.stack.length && !P(C(S.stack.at(-1)).by).bot)
    h = `<p>${esc(D(C(S.stack.at(-1))).n)} está na pilha.</p><div class="two">${B('counter', 'Anular')}${B('resolve', 'Resolver', 1)}</div>`;
  else if (!my)
    h = `<p>${(NET ? S.hold : paused) ? 'Bots pausados. Responda e retome.' : esc(P(S.act).name) + ' está jogando.'}</p>${B('pause', (NET ? S.hold : paused) ? 'Retomar bots' : 'Pausar e responder', NET ? S.hold : paused)}`;
  else if (S.ph === 1) {
    const f = foes(v);
    if (!f.includes(tgt)) tgt = f[0];
    const k = Object.keys(S.att).length;
    h = `<p>Escolha o alvo e clique nas criaturas.</p><div class="two">${f.map((i) => B('tgt', esc(P(i).name), 0, i).replace('class=""', i === tgt && !tgw ? 'class="on"' : 'class=""')).join('')}${f
      .flatMap(pwOf)
      .map((id) =>
        B('tgt', `${esc(D(C(id)).n.split(',')[0])} (${C(id).ct || 0})`, 0, 'w' + id).replace(
          'class=""',
          tgw === id ? 'class="on"' : 'class=""',
        ),
      )
      .join(
        '',
      )}</div>${atkL().length ? B('allatk', `Todas em ${esc(tgw && C(tgw) ? D(C(tgw)).n.split(',')[0] : P(tgt).name)}`) : ''}${k ? B('attack', 'Atacar com ' + k, 1) : B('next', 'Seguir sem atacar', 1)}`;
  } else
    h = `<p>${P(v).hand.length > 7 && !noMax(v) ? 'Mão com ' + P(v).hand.length + ' cartas: o limite é 7.' : ''}</p>${S.ph === 0 && !S.stack.length && newsL().length > 2 ? B('news', 'O que aconteceu') : ''}${S.ph === 0 ? B('next', 'Ir para o combate', 1) : ''}${B('end', 'Encerrar turno', S.ph !== 0)}`;
  $('ctl').innerHTML =
    `<div class="ph">${PH.map((p, i) => `<span class="${S.ph === i ? 'on' : ''}">${['Princ. 1', 'Combate', 'Princ. 2', 'Final'][i]}</span>`).join('')}</div>${h}`;
}
function stack() {
  const st = $('stack');
  st.hidden = !S.stack.length;
  if (!S.stack.length) return;
  const n = S.stack.length,
    id = S.stack.at(-1),
    c = C(id),
    lab = (x) => (x.ab ? 'Habilidade' : x.tr ? 'Gatilho' : 'Mágica'),
    w = waiting();
  st.innerHTML = `<div class="skc">${S.stack
    .slice(-5)
    .map((x, k, a) => `<div class="ski ${k === a.length - 1 ? 'top' : ''}">${cardH(x, { still: 1 })}</div>`)
    .join(
      '',
    )}</div><div class="skt"><strong>${lab(c)} de ${esc(P(c.by).name)}</strong><span>${esc(D(c).n)}${n > 1 ? `, resolve primeiro (${n} na pilha)` : ''}</span>${c.tr ? `<p class="why">${esc(pretty(c))}</p>` : ''}<span class="skw">${w.length ? 'Pode responder: ' + w.map((i) => esc(P(i).name)).join(', ') : 'Todos passaram, vai resolver'}</span><button class="skm" data-do="stmin">${stMin === id ? 'Mostrar carta' : 'Minimizar'}</button></div>`;
  st.classList.toggle('min', stMin === id);
  const m = $('mine')?.getBoundingClientRect().top || innerHeight / 2,
    h = st.offsetHeight;
  st.style.top = Math.max(innerHeight < 520 ? 6 : 56, m + 14 - h) + 'px';
}
let stMin = null;
let tt;
function toast(m, b) {
  const t = $('toast');
  t.textContent = m;
  if (b) {
    const e = document.createElement('button');
    e.textContent = b[0];
    e.onclick = () => {
      t.hidden = true;
      b[1]();
    };
    t.append(e);
  }
  t.hidden = false;
  clearTimeout(tt);
  tt = setTimeout(() => (t.hidden = true), 5000);
}
function act(f) {
  if (NET) NET.me = Date.now();
  const u = JSON.stringify(S);
  S.evn = (S.evn || 0) + 1;
  const r = f();
  if (r !== false && S) {
    undo.push(u);
    if (undo.length > 60) undo.shift();
  }
  if (!S) return;
  check();
  settle();
  draw_();
}

/* ---------- menu e janelas ---------- */
let mid = null;
function menu(id, x, y) {
  const c = C(id),
    w = where(id);
  if (!c || !w || (c.fd != null && c.fd !== S.view && w[1] === 'ex')) return;
  mid = id;
  const d = D(c),
    bf = w[1] === 'bf',
    m = $('menu');
  const b = (a, t) => `<button data-m="${a}">${t}</button>`;
  const ab = acts(d)
    .map((a, k) => [a, k])
    .filter(([a]) => (a.hand ? w[1] === 'hand' : bf));
  m.innerHTML =
    `<h3>${esc(d.n)}</h3>` +
    b('see', 'Ver carta grande') +
    (playable(S.view, id) ? b('pex', 'Jogar do exílio') : '') +
    (w[0] !== S.view && w[0] >= 0
      ? b('take', bf ? 'Roubar: tomar o controle' : 'Pôr no meu campo') + (bf ? '' : b('lend', 'Exilar e poder jogar'))
      : '') +
    ab
      .map(([a, k]) =>
        b(
          'act' + k,
          esc(a.eq || a.hand || a.crew ? a.l : 'Ativar: ' + a.l + (a.e ? ' → ' + a.e.replace(/~/g, d.n).slice(0, 70) : '')),
        ),
      )
      .join('') +
    (bf
      ? trigs(d)
          .map((t, k) =>
            b(
              'trg' + k,
              'Disparar: ' + esc(t.c.startsWith('cap ') ? 'capítulo ' + t.c.slice(4) : t.c.replace(/~/g, d.n).slice(0, 60)),
            ),
          )
          .join('')
      : '') +
    (c.xy && bf ? b('noxy', 'Voltar ao lugar padrão') : '') +
    (bf
      ? b('tap', c.tap ? 'Desvirar' : 'Virar') +
        b('kwm', 'Dar habilidade ou proteção') +
        b('p1', 'Marcador +1/+1') +
        b('m1', 'Marcador −1/−1') +
        b('c1', 'Outro marcador +1') +
        b('c0', 'Outro marcador −1') +
        b('d1', 'Marcar 1 de dano') +
        (is(c, 'Creature') ? '' : b('an', 'Vira criatura até o fim do turno')) +
        b('sac', 'Sacrificar') +
        b('copy', 'Criar ficha igual') +
        b('ctrl', 'Passar controle ao próximo')
      : w[0] >= 0
        ? b('cast', is(c, 'Land') ? 'Baixar terreno' : 'Conjurar') + b('free', 'Jogar sem pagar')
        : '') +
    (d.b || c.f || c.mf ? b('flip', c.mf ? 'Virar para cima' : 'Virar a face') : '') +
    Object.entries({
      hand: 'Para a mão',
      bf: 'Para o campo',
      gy: 'Para o cemitério',
      ex: 'Para o exílio',
      cmd: c.cmd ? 'Para o comando' : '',
      lib: 'Topo do grimório',
    })
      .filter(([z, t]) => t && z !== w[1])
      .map(([z, t]) => b('z' + z, t))
      .join('') +
    b('bot', 'Fundo do grimório');
  ($('dlg').open ? $('dlg') : document.body).append(m);
  mxy = [x, y];
  sheet(m, id);
  m.hidden = false;
  m.scrollTop = 0;
  const r = m.getBoundingClientRect();
  m.style.left = Math.max(6, Math.min(x, innerWidth - r.width - 6)) + 'px';
  m.style.top = Math.max(6, Math.min(y, innerHeight - r.height - 6)) + 'px';
  clearTimeout(timer);
}
function closeMenu() {
  $('menu').hidden = true;
  if (S && !$('game').hidden) loop();
}
$('menu').onclick = (e) => {
  const a = e.target.closest('[data-m]')?.dataset.m;
  if (!a) return;
  if (a === 'prep') {
    const i = mid;
    closeMenu();
    return prepCast(S.view, i);
  }
  const id = mid,
    c = C(id),
    w = where(id);
  closeMenu();
  if (!c || !w) return;
  const own = w[1] === 'bf' ? w[0] : c.o;
  if (a === 'see')
    return dlg(
      `<div class="see">${cardH(id, { still: 1 }).replace(' tap', '')}<div><h2>${esc(D(c).n)}</h2><p>${esc(D(c).t)}</p>${esc(D(c).x)}<p id="pto" class="pto"></p>${c.tok ? '' : `<button id="ptb" data-do="ptx" data-a="${esc(D(c).n)}">Ver em português</button>`}</div></div><div class="acts">${closeB}</div>`,
    );
  if (a === 'pex') return void (is(c, 'Land') ? playLand(S.view, id) : castH(S.view, id));
  if (a === 'take')
    return act(() => {
      take(id, S.view);
      say(`${P(S.view).name} tomou o controle de ${D(C(id)).n}`);
    });
  if (a === 'lend')
    return act(() => {
      if (w[1] !== 'ex') move(id, c.o, 'ex');
      if (C(id)) C(id).pb = { i: S.view, u: 'x', t: S.turn, any: 1 };
      say(`${P(S.view).name} pode jogar ${D(C(id)).n} do exílio`);
    });
  if (a === 'kwm') return DO.kw();
  if (a.startsWith('act')) return void activate(id, +a.slice(3));
  if (a === 'cast') return void (is(c, 'Land') ? playLand(own, id) : castH(own, id));
  if (a === 'tap' && w[0] === S.view) return void tapMana(id);
  act(() => {
    if (a === 'tap') c.tap = !c.tap;
    else if (a === 'sac') sacf(id);
    else if (a === 'noxy') delete c.xy;
    else if (a.startsWith('trg')) {
      const t = trigs(D(c))[+a.slice(3)];
      pushT(c, own, t.e, { p: own });
    } else if (a === 'p1') c.pp = (c.pp || 0) + 1;
    else if (a === 'm1') c.pp = (c.pp || 0) - 1;
    else if (a === 'c1') c.ct = (c.ct || 0) + 1;
    else if (a === 'c0') c.ct = Math.max(0, (c.ct || 0) - 1);
    else if (a === 'd1') c.dmg = (c.dmg || 0) + 1;
    else if (a === 'an') c.an = true;
    else if (a === 'flip') {
      if (c.mf) {
        delete c.mf;
        say(`${D(c).n} foi virada para cima`);
      } else c.f = !c.f;
    } else if (a === 'copy') tokenIn(own, { d: c.d, k: c.k });
    else if (a === 'ctrl') {
      let j = own;
      do j = (j + 1) % S.pl.length;
      while (P(j).out);
      pull(id);
      P(j).bf.push(id);
      c.sick = true;
      say(`${P(j).name} controla ${D(c).n}`);
    } else if (a === 'cast' || a === 'free') return cast(own, id, a === 'free');
    else if (a === 'bot') move(id, own, 'lib', true);
    else if (a[0] === 'z') move(id, own, a.slice(1));
  });
  if ($('dlg').open && $('dlg').dataset.zone) zone(...$('dlg').dataset.zone.split(':'));
};
const dlg = (h, z = '') => {
  const d = $('dlg');
  d.classList.remove('drw', 'drm', 'ntd', 'dmn');
  if (!$('menu').hidden) $('menu').hidden = true;
  document.body.append($('menu'));
  d.innerHTML = h;
  d.dataset.zone = z;
  if (!d.open) d.showModal();
  clearTimeout(timer);
};
$('dlg').onclose = () => {
  document.body.append($('menu'));
  $('menu').hidden = true;
  if (S && !$('game').hidden) draw_();
};
const closeB = '<button data-do="close">Fechar</button>';
function zone(i, z, top) {
  i = +i;
  const p = P(i);
  if (z === 'lib' && top == null)
    return dlg(
      `<h2>Grimório de ${esc(p.name)}</h2><p>${p.lib.length} cartas.</p><div class="acts"><button class="go" data-do="draw" data-a="${i}">Comprar 1</button>${[1, 2, 3, 5].map((n) => `<button data-do="top" data-a="${i}:${n}">Ver ${n} do topo</button>`).join('')}<button data-do="top" data-a="${i}:999">Procurar carta</button><button data-do="mill" data-a="${i}">Triturar 1</button><button data-do="shuf" data-a="${i}">Embaralhar</button>${closeB}</div>`,
    );
  let ids = [...p[z]].reverse();
  if (top != null) ids = ids.slice(0, +top);
  if (+top === 999) ids.sort((a, b) => D(C(a)).n.localeCompare(D(C(b)).n));
  dlg(
    `<h2>${esc(ZN[z][0].toUpperCase() + ZN[z].slice(1))} de ${esc(p.name)}</h2><p>${ids.length ? 'Clique numa carta para movê-la.' + (+top === 999 ? ' Embaralhe ao terminar.' : '') : 'Nenhuma carta aqui.'}</p><div class="grid">${ids.map((id) => cardH(id, { still: 1 })).join('')}</div><div class="acts">${z === 'lib' ? `<button data-do="shuf" data-a="${i}">Embaralhar e fechar</button>` : ''}${closeB}</div>`,
    `${i}:${z}${top != null ? ':' + top : ''}`,
  );
}
function lifeD(i) {
  const p = P(i);
  const r = (t, v, k) =>
    `<div class="line"><span>${t}</span><span class="num"><button data-do="num" data-a="${i}:${k}:-5">−5</button><button data-do="num" data-a="${i}:${k}:-1">−1</button><b>${v}</b><button data-do="num" data-a="${i}:${k}:1">+1</button><button data-do="num" data-a="${i}:${k}:5">+5</button></span></div>`;
  const cm = Object.values(S.cards).filter((c) => c.cmd && c.o !== i);
  dlg(
    `<h2>${esc(p.name)}</h2><p>Dano de comandante também desconta da vida.</p>${r('Vida', p.life, 'life')}${r('Veneno', p.poison, 'poison')}${cm.map((c) => r('Dano de ' + esc(D(c).n), p.cd[c.id] || 0, c.id)).join('')}<div class="acts">${NET && i !== NET.seat && alive1(i) ? '' : `<button data-do="concede" data-a="${i}">${NET && i === NET.seat ? 'Desistir da partida' : 'Tirar da partida'}</button>`}${closeB}</div>`,
  );
}
function blockD() {
  const i = NET ? NET.seat : S.pend.need[0],
    inc = Object.keys(S.att)
      .filter((a) => S.att[a] === i)
      .map(C),
    mine = P(i)
      .bf.map(C)
      .filter((c) => is(c, 'Creature') && !c.tap);
  const tot = inc.reduce((s, a) => s + pow(a), 0);
  dlg(
    `<h2>${esc(P(i).name)}, escolha os bloqueios</h2><p>${tot} de dano a caminho. Sua vida: ${P(i).life}.</p><div class="grid">${inc.map((c) => cardH(c.id, { bf: 1, still: 1 })).join('')}</div>${
      mine
        .map(
          (b) =>
            `<div class="line"><span>${esc(D(b).n)} ${pow(b)}/${tou(b)}</span><select data-b="${b.id}" aria-label="Bloqueio de ${esc(D(b).n)}"><option value="">Não bloqueia</option>${inc
              .filter((a) => canBlock(b, a))
              .map((a) => `<option value="${a.id}">Bloqueia ${esc(D(a).n)} ${pow(a)}/${tou(a)}</option>`)
              .join('')}</select></div>`,
        )
        .join('') || '<p>Você não tem criaturas desviradas para bloquear.</p>'
    }<div class="acts"><button class="go" data-do="blocked">Confirmar</button><button data-do="close">Olhar a mesa</button></div>`,
  );
}
const sameNum = (e) => e.split(':');
const DO = {
  undo() {
    if (!undo.length) return;
    S = JSON.parse(undo.pop());
    $('toast').hidden = true;
    draw_();
  },
  pause() {
    if (NET)
      return act(() => {
        S.hold = S.hold ? null : P(S.view).name;
      });
    paused = !paused;
    draw_();
  },
  log() {
    dlg(`<h2>Registro</h2><div id="logbox">${esc([...S.log].reverse().join('\n'))}</div><div class="acts">${closeB}</div>`);
  },
  help() {
    dlg(
      `<h2>Como jogar</h2><p><strong>Jogar:</strong> clique numa carta da mão ou arraste para a mesa. Ela fica onde você soltar; para arrumar tudo, aperte O.<br><strong>Mana:</strong> clique num terreno para gerar mana na sua reserva, ou jogue direto que a mesa paga sozinha.<br><strong>Habilidades e gatilhos:</strong> botão direito na carta, ou segure no celular.<br><strong>Ampliar:</strong> clique no nome de um oponente.</p><p><strong>A mesa faz sozinha</strong> os gatilhos e efeitos que entende por inteiro. Quando o texto é complexo, ela para, mostra o texto e espera você aplicar. Cartas com “!” têm um gatilho que você dispara pelo menu.</p><p><strong>Responder:</strong> a mesa para quando você tem uma instantânea que pode pagar. Em Mais, dá para parar sempre.</p><p><strong>Bots</strong> usam criaturas, remoções, buscas, compras e anulações. Não usam auras nem habilidades ativadas.</p><h2>Atalhos</h2>${KEYS.map(([k, t]) => `<div class="line"><span>${t}</span><kbd>${k}</kbd></div>`).join('')}<div class="acts">${closeB}</div>`,
    );
  },
  dice() {
    const a = (1 + Math.random() * 6) | 0,
      b = (1 + Math.random() * 20) | 0,
      c = Math.random() < 0.5 ? 'cara' : 'coroa';
    say(`Dados: d6 ${a}, d20 ${b}, moeda ${c}`);
    toast(`d6: ${a}   d20: ${b}   moeda: ${c}`);
  },
  token() {
    dlg(
      `<h2>Criar ficha</h2><div class="opts"><label>Nome<input id="tn" value="Soldado"></label><label>Poder/resistência<input id="tp" value="1/1"></label><label>Quantidade<input id="tq" type="number" min="1" max="50" value="1"></label><label>Habilidade<select id="tk"><option value="">Nenhuma</option><option value="Flying">Voar</option><option value="Lifelink">Vínculo com a vida</option><option value="Deathtouch">Toque mortífero</option><option value="Trample">Atropelar</option><option value="Haste">Ímpeto</option></select></label></div><div class="acts"><button class="go" data-do="mktoken">Criar</button>${closeB}</div>`,
    );
  },
  mktoken() {
    const p = $('tp').value.trim(),
      n = $('tn').value.trim() || 'Ficha',
      q = Math.min(50, Math.max(1, +$('tq').value || 1)),
      k = $('tk').value,
      cre = /^\d+\/\d+$/.test(p);
    act(() => {
      for (let i = 0; i < q; i++) tokenIn(S.view, { n, p: cre ? p : '', kw: k ? [k] : [] });
      say(`${P(S.view).name} criou ${q} ficha(s) ${n}`);
    });
    $('dlg').close();
  },
  quit() {
    clearTimeout(timer);
    if (NET) {
      $('game').hidden = true;
      $('stack').hidden = true;
      $('toast').hidden = true;
      $('zoom').hidden = true;
      return go('online');
    }
    S && LS.set('save', S.over ? null : { S, db: used() });
    $('game').hidden = true;
    $('stack').hidden = true;
    $('toast').hidden = true;
    $('zoom').hidden = true;
    go(S?.over ? 'mesa' : 'inicio');
    $('resume').hidden = !LS.get('save');
  },
  zone(a) {
    zone(...a.split(':'));
  },
  top(a) {
    const [i, n] = a.split(':');
    zone(i, 'lib', n);
  },
  draw(a) {
    act(() => draw(+a));
    zone(a, 'lib');
  },
  mill(a) {
    act(() => {
      const id = P(a).lib.at(-1);
      if (id) move(id, +a, 'gy');
      else return false;
    });
    zone(a, 'lib');
  },
  shuf(a) {
    act(() => {
      shuffle(P(a).lib);
      say(P(a).name + ' embaralhou');
    });
    $('dlg').close();
  },
  life(a) {
    lifeD(+a);
  },
  num(a) {
    const [i, k, n] = a.split(':');
    act(() => {
      const p = P(i);
      if (k === 'life') p.life += +n;
      else if (k === 'poison') p.poison = Math.max(0, p.poison + +n);
      else {
        const o = p.cd[k] || 0,
          v = Math.max(0, o + +n);
        p.cd[k] = v;
        p.life -= v - o;
      }
    });
    lifeD(+i);
  },
  concede(a) {
    act(() => {
      lose(+a, 'concedeu');
      if (!S.over) {
        if (S.pend) {
          S.pend.need = S.pend.need.filter((i) => i !== +a);
          if (!S.pend.need.length) nextBlock();
        }
        if (S.act === +a) endTurn();
      }
    });
    $('dlg').close();
  },
  close() {
    $('dlg').close();
  },
  uncover() {
    S.cover = false;
    draw_();
    if (S.pend?.need.length) blockD();
  },
  mull() {
    act(() => {
      const p = P(S.view);
      p.mu = (p.mu || 0) + 1;
      for (const id of [...p.hand]) move(id, S.view, 'lib');
      shuffle(p.lib);
      draw(S.view, 7);
    });
  },
  keep() {
    const p = P(S.view),
      need = 7 - Math.max(0, (p.mu || 0) - 1);
    if (p.hand.length > need)
      return toast(`Ponha ${p.hand.length - need} carta(s) no fundo do grimório: botão direito na carta.`);
    if (NET)
      return act(() => {
        p.kept = true;
        if (S.pl.every((q) => q.bot || q.kept)) deal();
      });
    act(() => {
      const nx = S.pl.findIndex((q, i) => i > S.view && !q.bot);
      if (nx > 0) {
        S.view = nx;
        S.cover = true;
      } else {
        S.mull = false;
        S.act = S.first;
        S.turn = 0;
        begin(S.first);
      }
    });
  },
  resolve() {
    act(resolve);
  },
  counter() {
    act(() => {
      const id = S.stack.at(-1);
      if (!id) return false;
      say(D(C(id)).n + ' foi anulada');
      move(id, C(id).o, 'gy');
    });
  },
  next() {
    act(() => {
      emptyPools();
      S.ph++;
      if (S.ph === 1) fire('combat', { p: S.act });
      if (S.ph === 2) fire('main2', { p: S.act });
    });
  },
  end() {
    if (P(S.view).hand.length > 7 && !noMax(S.view) && !force7) {
      force7 = true;
      return toast('Descarte até ficar com 7 cartas. Sem limite de mão? Encerre de novo.');
    }
    act(endTurn);
  },
  tgt(a) {
    tgt = +a;
    draw_();
  },
  attack() {
    act(declare);
  },
  block() {
    blockD();
  },
  blocked() {
    const m = {};
    document.querySelectorAll('[data-b]').forEach((s) => {
      if (s.value) m[s.dataset.b] = s.value;
    });
    act(() => {
      Object.assign(S.pend.bl, m);
      if (!S.pend) return false;
      S.pend.need = NET ? S.pend.need.filter((x) => x !== NET.seat) : S.pend.need.slice(1);
      nextBlock();
    });
    $('dlg').close();
    if (S.pend?.need.length && !S.cover && !NET) blockD();
  },
};
function tapCard(id, e) {
  if (!S || S.over) return;
  const w = where(id),
    c = C(id);
  if (!w || S.mull) return menu(id, e.clientX || 200, e.clientY || 200);
  const v = S.view;
  if ($('dlg').open) return S.pend ? null : menu(id, e.clientX, e.clientY);
  if (w[0] < 0) return;
  if (w[1] === 'bf') {
    if (w[0] === v && S.act === v && S.ph === 1 && is(c, 'Creature') && !S.stack.length) {
      if (S.att[id] != null)
        return act(() => {
          delete S.att[id];
        });
      if (c.tap || !haste(c))
        return toast(c.tap ? 'Essa criatura está virada.' : 'Ela entrou neste turno e só ataca no próximo.');
      return act(() => setAtk(id));
    }
    return w[0] === v && is(C(id), 'Planeswalker')
      ? menu(id, e.clientX, e.clientY)
      : w[0] === v
        ? void smartTap(id, e)
        : menu(id, e.clientX, e.clientY);
  }
  if ((w[0] === v && (w[1] === 'hand' || w[1] === 'cmd')) || playable(v, id)) {
    if ((S.act !== v || S.stack.length) && !quick(id))
      return toast(
        S.stack.length
          ? 'Resolva a pilha antes. Agora só dá para jogar mágicas instantâneas ou com lampejo.'
          : 'Espere o seu turno para jogar essa carta.',
      );
    if (is(c, 'Land')) return void playLand(v, id);
    castH(v, id);
  }
}
let held = false,
  hold;
document.addEventListener('click', (e) => {
  if (held) {
    held = false;
    return;
  }
  const b = e.target.closest('[data-do]');
  if (b) {
    if (b.tagName === 'A') e.preventDefault();
    if (!$('menu').hidden) closeMenu();
    DO[b.dataset.do](b.dataset.a);
    return;
  }
  const c = e.target.closest('.card');
  if (!$('menu').hidden && !e.target.closest('#menu')) {
    closeMenu();
    return;
  }
  if (c && !e.target.closest('#menu')) tapCard(c.dataset.id, e);
});
document.addEventListener('contextmenu', (e) => {
  const c = e.target.closest('.card');
  if (c && S) {
    e.preventDefault();
    if (!S.pend || !$('dlg').open) menu(c.dataset.id, e.clientX, e.clientY);
  }
});
document.addEventListener('pointerdown', (e) => {
  const c = e.target.closest('.card');
  held = false;
  clearTimeout(hold);
  if (c && e.pointerType === 'touch')
    hold = setTimeout(() => {
      held = true;
      menu(c.dataset.id, e.clientX, e.clientY);
    }, 480);
});
for (const t of ['pointerup', 'pointermove', 'pointercancel'])
  document.addEventListener(t, (e) => {
    if (t !== 'pointermove' || dg?.g) clearTimeout(hold);
  });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('card')) {
    e.preventDefault();
    const r = e.target.getBoundingClientRect();
    tapCard(e.target.dataset.id, { clientX: r.x, clientY: r.y });
  }
});
document.addEventListener('mouseover', (e) => {
  const c = e.target.closest?.('.card'),
    z = $('zoom');
  if (!c || !S || c.closest('#stack') || !C(c.dataset.id) || $('dlg').open) {
    z.hidden = true;
    return;
  }
  const r = c.getBoundingClientRect();
  z.innerHTML = cardH(c.dataset.id, { still: 1 }).replace(' tap', '');
  z.style.left = r.left > innerWidth / 2 ? '14px' : 'auto';
  z.hidden = false;
});
document.addEventListener(
  'error',
  (e) => {
    if (e.target.matches?.('.card img,.cm img,.pg img')) e.target.remove();
  },
  true,
);
const drag = null;
const clr = () => document.querySelectorAll('.drop').forEach((x) => x.classList.remove('drop'));
