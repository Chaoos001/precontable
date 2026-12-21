/* ---------- identidade: estante, tapetes e roda ---------- */
const BCO = {
  W: ['#f0e3b4', '#14213d'],
  U: ['#2b4acb', '#fff'],
  B: ['#2c2a3a', '#fff'],
  R: ['#d63e29', '#fff'],
  G: ['#0c7a55', '#fff'],
  N: ['#66738c', '#fff'],
};
const boxOf = (nm, c, yr, a, cmds) => {
  const id = [...(ART[key(c || '')]?.c || '')].filter((x) => BCO[x]),
    k1 = id[0] || 'N',
    k2 = id[1] || id[0] || 'N',
    m = img(artOf(c));
  return `<button class="bx" data-do="deck" data-a="${esc(a)}" aria-label="${esc(nm)}, ${esc(cmds)}" style="--b:${BCO[k1][0]};--f:${BCO[k1][1]};--b2:${k2 === k1 ? '#14213d' : BCO[k2][0]}"><span class="lid">${id.map((x) => `<i style="background:${BCO[x][0]}"></i>`).join('')}</span><span class="sp"><span class="im">${m}</span><b>${esc(nm)}</b></span><span class="fr"><span class="im">${m}</span><span><strong>${esc(nm)}</strong><small>${esc(cmds)}</small>${yr ? `<small>${yr}</small>` : ''}</span></span></button>`;
};
const boxP = (d) => boxOf(d[0], PC[d[2][0]][0], d[1], 'p:' + d[0], d[2].map((i) => PC[i][0]).join(' e '));
{
  const g0 = deckGrid;
  deckGrid = function () {
    g0();
    const ids = [...$('dgrid').querySelectorAll('[data-a]')].map((b) => b.dataset.a.slice(2)),
      by = {};
    for (const n of ids) {
      const d = PD.find((x) => x[0] === n);
      if (d) (by[d[1]] ??= []).push(d);
    }
    $('dgrid').innerHTML = Object.keys(by)
      .sort((a, b) => b - a)
      .map(
        (y) =>
          `<div class="yr">${y}<small>${by[y].length === 1 ? '1 caixa' : by[y].length + ' caixas'}</small></div><div class="shf">${by[y].map(boxP).join('')}</div>`,
      )
      .join('');
  };
}
{
  const p0 = PAGE.decks;
  PAGE.decks = function (...a) {
    const r = p0.apply(PAGE, a);
    const s = $('p-decks').querySelector('.sub');
    if (s) s.textContent = 'Escolha uma caixa da estante para ver as cartas, a curva de mana e jogar.';
    return r;
  };
}
PAGE.inicio = function () {
  const { h, n, w } = stats(),
    l = h[0],
    m = l?.p.find((p) => !p.b) || l?.p[0],
    sv = LS.get('save'),
    dk = m?.k || 'p:Federation Fleet',
    c = m?.c || precon(dk)?.cmd[0],
    lc = DB[key(c)]?.n || c;
  $('p-inicio').innerHTML =
    `<section class="in0"><h1>Escolha a caixa. Abra. Jogue.</h1><div><p>${PD.length} precons de Commander prontos para a mesa, contra bots ou com os amigos.</p><div class="bt"><button class="go" data-do="go" data-a="mesa">Jogar contra bots</button><button class="alt" data-do="go" data-a="online">Jogar com amigos</button>${sv ? '<button data-do="cont">Continuar partida</button>' : ''}</div></div></section>
 <div class="shf one" aria-label="Precons mais recentes">${PD.slice(0, 30).map(boxP).join('')}</div>
 <div class="in1"><section class="ul">${img(artOf(c)) || '<span></span>'}<div><span>${l ? (m.w ? 'Última partida: vitória' : 'Última partida: derrota') + ' no turno ' + l.t : 'Boa caixa para começar'}</span><strong>${esc(dname(dk))}</strong><p>${esc(lc)}</p><button class="go" data-do="again" data-a="${esc(dk)}">${l ? 'Jogar de novo' : 'Jogar com este deck'}</button> <button data-do="go" data-a="decks">Ver a estante toda</button></div></section>
 <section class="vt"><span class="hx">${w}</span><div><p>${n ? `${w === 1 ? 'vitória' : 'vitórias'} em ${n} ${n === 1 ? 'partida' : 'partidas'}` : 'Suas vitórias aparecem aqui depois da primeira partida.'}</p><button data-do="go" data-a="historico">Ver histórico</button></div></section></div>`;
};
/* preparar a mesa */
{
  const s = $('seats'),
    st = document.querySelector('#setup .start'),
    w = document.createElement('div');
  w.className = 'stw';
  s.before(w);
  w.append(s, st);
  w.prepend(...[]);
  const mid = () => {
    s.dataset.n = s.children.length;
    w.style.setProperty('--mid', s.offsetHeight / 2 + 'px');
  };
  new ResizeObserver(mid).observe(s);
  new MutationObserver(mid).observe(s, { childList: true });
  document.querySelector('#setup h1').textContent = 'Monte a mesa';
  document.querySelector('#setup>p').textContent =
    `Cada tapete é um jogador. Toque na arte para trocar o deck: são ${PD.length} precons, ou cole a sua lista.`;
}
/* cabeçalhos dos tapetes */
const exT = (i) => {
    const p = P(i),
      mx = Math.max(0, ...Object.values(p.cd));
    return [
      p.poison ? `Veneno ${p.poison}` : '',
      mx ? `Cmd. ${mx}/21` : '',
      p.rad ? `Rad ${p.rad}` : '',
      treN(i) ? `Tesouros ${treN(i)}` : '',
    ].filter(Boolean);
  },
  stT = (i) => {
    const p = P(i);
    return p.out
      ? '<small>Fora da partida</small>'
      : NET && !p.bot && !alive1(i)
        ? '<small>Caiu</small>'
        : p.team === P(S.view).team && i !== S.view
          ? '<small>Sua dupla</small>'
          : '';
  };
qhead = function (i) {
  const p = P(i),
    ex = exT(i);
  return `<div class="lq"><button class="life hx" data-do="life" data-a="${i}" aria-label="Sua vida: ${p.life}">${p.life}</button><div><button data-do="lq" data-a="${i}:-1" aria-label="Tirar 1 de vida">−</button><button data-do="lq" data-a="${i}:1" aria-label="Dar 1 de vida">+</button></div><button class="lx ${ex.length ? 'has' : ''}" data-do="life" data-a="${i}">${ex.length ? ex.join(', ') : 'Contadores'}</button>${badges(i)}</div>`;
};
qopp = (i) => {
  const p = P(i),
    ex = exT(i),
    z = (k, t) =>
      `<button class="zc" data-do="${k === 'hand' ? 'life' : 'zone'}" data-a="${k === 'hand' ? i : i + ':' + k}" ${k === 'hand' ? '' : `data-z="${i}:${k}"`} aria-label="${t}: ${p[k].length}"><b>${p[k].length}</b>${t}</button>`;
  return `<div class="oh"><button class="life hx" data-do="life" data-a="${i}" aria-label="Vida de ${esc(p.name)}: ${p.life}">${p.life}</button><span class="pm"><button data-do="lq" data-a="${i}:1" aria-label="Dar 1 de vida a ${esc(p.name)}">+</button><button data-do="lq" data-a="${i}:-1" aria-label="Tirar 1 de vida de ${esc(p.name)}">−</button></span><button class="nm" data-do="focus" data-a="${i}" title="Ampliar este tapete">${esc(p.name)}${badges(i)}${stT(i)}</button>${ex.length ? `<span class="ex">${ex.join(', ')}</span>` : ''}${z('hand', 'Mão').replace('data-do="life"', 'data-do="hnd"')}${z('lib', 'Grim.')}${z('gy', 'Cem.')}${z('ex', 'Exílio')}<span class="cs" data-z="${i}:cmd">${p.cmd.map((id) => cardH(id)).join('')}</span></div>${field(i)}`;
};
DO.hnd = (a) => {
  const p = P(+a);
  if (p.rvh)
    return dlg(
      `<h2>Mão de ${esc(p.name)}</h2><div class="grid">${p.hand.map((id) => cardH(id, { still: 1 })).join('')}</div><div class="acts">${closeB}</div>`,
    );
  toast(`${p.name} tem ${p.hand.length} ${p.hand.length === 1 ? 'carta' : 'cartas'} na mão.`);
};
/* a roda: fases em volta, ação principal no centro, vez de cada jogador na borda */
const ptA = (r, a) => [123 + r * Math.sin(a), 123 - r * Math.cos(a)].map((x) => x.toFixed(2)).join(' '),
  arcP = (r0, r1, a, b) => `M${ptA(r1, a)}A${r1} ${r1} 0 0 1 ${ptA(r1, b)}L${ptA(r0, b)}A${r0} ${r0} 0 0 0 ${ptA(r0, a)}Z`;
function wheel() {
  const T = ['Principal', 'Combate', 'Principal 2', 'Final'],
    q = Math.PI / 2,
    g = 0.025,
    n = S.pl.length,
    C4 = ['#6f8bff', '#ff7a66', '#39c795', '#ffd766'];
  return `<svg viewBox="0 0 246 246" aria-hidden="true">${T.map((t, k) => {
    const a = k * q - q / 2,
      on = S.ph === k && !S.over && !S.mull,
      dn = k === 2;
    return `<path class="fz ${on ? 'on' : ''}" d="${arcP(66, 107, a + g, a + q - g)}"/><path id="wa${k}" fill="none" d="${dn ? `M${ptA(91, a + q)}A91 91 0 0 0 ${ptA(91, a)}` : `M${ptA(82, a)}A82 82 0 0 1 ${ptA(82, a + q)}`}"/><text class="${on ? 'on' : ''}" text-anchor="middle"><textPath href="#wa${k}" startOffset="50%">${t}</textPath></text>`;
  }).join('')}${S.pl
    .map((p, i) => {
      const s = (2 * Math.PI) / n,
        k = (i - S.view + n) % n,
        a = Math.PI - s / 2 + k * s;
      return p.out
        ? ''
        : `<path class="tr ${S.act === i ? 'on' : ''}" stroke="${C4[i]}" d="M${ptA(116, a + 0.05)}A116 116 0 0 1 ${ptA(116, a + s - 0.05)}"/>`;
    })
    .join('')}</svg>`;
}
{
  const c0 = ctl;
  ctl = function () {
    c0();
    const e = $('ctl');
    if (!GR()) return;
    e.querySelector('.ph')?.remove();
    const go = e.querySelector('button.go') || e.querySelector('[data-do=pause]'),
      sd = document.createElement('div'),
      w = document.createElement('div');
    sd.className = 'sd';
    w.className = 'whl';
    go?.remove();
    sd.append(...e.childNodes);
    w.innerHTML = wheel();
    if (go) {
      go.classList.add('hub');
      w.append(go);
    } else
      w.insertAdjacentHTML(
        'beforeend',
        `<div class="hub non">${S.act === S.view ? 'Sua vez' : 'Vez de ' + esc(P(S.act).name)}</div>`,
      );
    const t = document.createElement('p');
    t.innerHTML = `<strong>Turno ${S.round ?? 1}</strong>, ${S.act === S.view && !P(S.act).bot ? 'sua vez' : 'vez de ' + esc(P(S.act).name)} <span id="clk"></span>`;
    sd.prepend(t);
    e.append(document.createElement('span'), sd, w);
  };
}
/* a cor do lugar acompanha o jogador */
{
  const d0 = draw_;
  draw_ = function () {
    d0();
    if (!S) return;
    const v = S.view,
      n = S.pl.length;
    $('game').style.setProperty('--no', Math.max(1, n - 1));
    [...$('opps').children].forEach((e, k) => (e.dataset.s = (v + k + 1) % n));
    $('mine').dataset.s = v;
    $('low').dataset.s = v;
    if (GR()) $('game').style.setProperty('--mc', `var(--m${v})`);
  };
}
/* ---------- celular em pé: mesas grandes uma embaixo da outra, e tela cheia ---------- */
const MV = matchMedia('(max-width: 820px) and (orientation: portrait)');
const isMV = () => MV.matches && !!S && !$('game').hidden;
MV.addEventListener?.('change', () => S && draw_());
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) document.documentElement.classList.add('standalone');
const FSI =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
DO.fs = async () => {
  const d = document;
  if (d.fullscreenElement || d.webkitFullscreenElement) return (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  const el = d.documentElement,
    rq = el.requestFullscreen || el.webkitRequestFullscreen;
  if (rq && d.fullscreenEnabled !== false) {
    try {
      await rq.call(el, { navigationUI: 'hide' });
      return;
    } catch {}
  }
  if (d.documentElement.classList.contains('standalone')) return toast('O site já está em tela cheia.');
  dlg(
    `<h2>Tela cheia no iPhone</h2><p>O iPhone só abre um site em tela cheia pelo ícone na tela de início:</p><ol class="fsl"><li>No Safari, toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Escolha <b>Adicionar à Tela de Início</b> e toque em <b>Adicionar</b>.</li><li>Abra o Precontable pelo ícone novo: a mesa ocupa a tela toda, sem a barra do navegador.</li></ol><div class="acts">${closeB}</div>`,
  );
};
/* cartas no maior tamanho que ainda cabe na área */
/* em cima criaturas (e planeswalkers); embaixo terrenos, com artefatos e encantamentos ao lado */
const tyOf = (c) => (is(c, 'Creature') ? 'cr' : is(c, 'Land') ? 'ld' : is(c, 'Artifact') ? 'ar' : is(c, 'Enchantment') ? 'en' : 'cr');
function fitF(f, mx = 96, minCols = 2) {
  const cs = [...f.querySelectorAll('.card')];
  if (!cs.length) return;
  const wt = (c) => (c.classList.contains('same') ? 0.28 : c.classList.contains('tap') ? 1.1 : 1),
    up = cs.filter((c) => c.dataset.ty === 'cr').reduce((a, c) => a + wt(c), 0),
    dn = cs.filter((c) => c.dataset.ty !== 'cr').reduce((a, c) => a + wt(c), 0),
    W = f.clientWidth - 8,
    H = f.clientHeight - 8;
  let w = Math.min(mx, Math.floor((W - 4 * (minCols - 1)) / minCols));
  for (; w > 18; w -= 2) {
    const cols = Math.max(1, Math.floor((W + 4) / (w * 1.08 + 4))),
      rows = Math.ceil(up / cols) + Math.ceil(dn / cols);
    if (rows * (w * 1.4 + 4) + (up && dn ? 6 : 0) <= H) break;
  }
  f.style.setProperty('--fw', w + 'px');
}
let mvx = -1;
{
  const f0 = DO.focus;
  DO.focus = (a) => {
    if (!isMV()) return f0(a);
    mvx = mvx === +a ? -1 : +a;
    draw_();
  };
  const d0 = draw_;
  draw_ = function () {
    d0();
    if (!S) return;
    const g = $('game'),
      on = isMV();
    g.classList.toggle('mv', on);
    document.body.classList.toggle('mvb', on);
    const bar = $('bar');
    if (bar && !bar.querySelector('[data-do=fs]'))
      bar
        .querySelector('[data-do=more]')
        ?.insertAdjacentHTML('beforebegin', `<button data-do="fs" aria-label="Tela cheia" title="Tela cheia">${FSI}</button>`);
    if (!on) return;
    if (mvx >= 0 && (mvx >= S.pl.length || P(mvx).out || mvx === S.view)) mvx = -1;
    for (const e of $('opps').children) {
      e.classList.remove('foc');
      e.classList.toggle('mx', +e.dataset.s === mvx);
    }
    g.classList.toggle('mxo', mvx >= 0);
    for (const c of g.querySelectorAll('#opps .field .card[data-id], #mine .field .card[data-id]')) {
      const x = C(c.dataset.id);
      if (x) c.dataset.ty = tyOf(x);
    }
    for (const f of g.querySelectorAll('#opps .field, #mine .field')) f.closest('#mine') ? fitF(f, 74, 5) : fitF(f, mvx >= 0 ? 74 : 56, mvx >= 0 ? 5 : 2);
    const h = $('hand'),
      k = h.querySelectorAll('.card').length,
      av = h.clientWidth - 6;
    h.style.setProperty('--ho', k > 1 ? Math.min(-4, Math.round((av - 68 * k) / (k - 1))) + 'px' : '0px');
  };
  addEventListener('resize', () => isMV() && draw_());
}
