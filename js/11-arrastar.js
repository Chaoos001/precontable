/* ---------- arrastar com mouse ou dedo: a carta fica onde você soltar ---------- */
let dg = null;
const zoneAt = (x, y) => {
  const g = dg?.g;
  if (g) g.hidden = true;
  const e = document.elementFromPoint(x, y);
  if (g) g.hidden = false;
  return e?.closest('[data-z]');
};
document.addEventListener('pointerdown', (e) => {
  if (e.button || !S || $('dlg').open) return;
  const c = e.target.closest('#game .card');
  if (!c) return;
  const r = c.getBoundingClientRect();
  dg = {
    id: c.dataset.id,
    x: e.clientX,
    y: e.clientY,
    ox: e.clientX - r.left - r.width / 2,
    oy: e.clientY - r.top - r.height / 2,
    el: c,
    w: c.offsetWidth,
    pid: e.pointerId,
    t: e.pointerType,
  };
});
document.addEventListener(
  'pointermove',
  (e) => {
    if (!dg || e.pointerId !== dg.pid) return;
    const dx = e.clientX - dg.x,
      dy = e.clientY - dg.y;
    if (!dg.g) {
      if (Math.hypot(dx, dy) < 7) return;
      if (dg.t === 'touch' && dg.el.closest('#hand') && Math.abs(dx) > Math.abs(dy)) {
        dg = null;
        return;
      }
      clearTimeout(hold);
      $('zoom').hidden = true;
      const g = dg.el.cloneNode(true);
      g.removeAttribute('data-id');
      g.className = 'card ghost' + (dg.el.classList.contains('tap') ? ' tap' : '');
      g.style.cssText += `;--cw:${dg.w}px;left:0;top:0;right:auto;bottom:auto`;
      document.body.append(g);
      dg.g = g;
      dg.el.classList.add('from');
    }
    e.preventDefault();
    dg.g.style.translate = `${e.clientX - dg.ox - dg.w / 2}px ${e.clientY - dg.oy - dg.w * 0.7}px`;
    clr();
    zoneAt(e.clientX, e.clientY)?.classList.add('drop');
  },
  { passive: false },
);
const dgEnd = () => {
  dg?.g?.remove();
  dg?.el?.classList.remove('from');
  clr();
  dg = null;
};
document.addEventListener('pointercancel', dgEnd);
document.addEventListener('pointerup', (e) => {
  if (!dg || e.pointerId !== dg.pid) return;
  if (!dg.g) {
    dg = null;
    return;
  }
  const z = zoneAt(e.clientX, e.clientY),
    d = dg;
  dgEnd();
  held = true;
  setTimeout(() => (held = false), 60);
  if (!z || !S) return;
  const id = d.id,
    w = where(id);
  if (!w) return;
  const [i, k] = [+z.dataset.z.split(':')[0], z.dataset.z.split(':')[1]];
  let xy = null;
  if (k === 'bf') {
    const r = z.getBoundingClientRect(),
      h = (d.w * 88) / 63,
      px = ((e.clientX - d.ox - r.left) / r.width) * 100,
      py = ((e.clientY - d.oy - r.top) / r.height) * 100,
      mx = (d.w / 2 / r.width) * 100,
      my = (h / 2 / r.height) * 100;
    xy = [
      Math.round(Math.max(mx, Math.min(100 - mx, px)) * 10) / 10,
      Math.round(Math.max(Math.min(my, 50), Math.min(Math.max(100 - my, 50), py)) * 10) / 10,
    ];
    if (i !== S.view && !GR()) xy[1] = Math.round((100 - xy[1]) * 10) / 10;
  }
  if (w[1] === k && w[0] === i) {
    if (k !== 'bf') return;
    return act(() => {
      C(id).xy = xy;
      C(id).zi = S.zi = (S.zi || 0) + 1;
    });
  }
  if (k === 'bf' && (w[1] === 'hand' || w[1] === 'cmd' || playable(S.view, id)) && i === S.view && !S.mull) {
    C(id).xy = xy;
    C(id).zi = S.zi = (S.zi || 0) + 1;
    return tapCard(id, e);
  }
  act(() => {
    if (k === 'bf' && w[1] === 'bf') take(id, i);
    else move(id, i, k);
    if (k === 'bf' && C(id)) C(id).xy = xy;
  });
});
DO.tidy = () =>
  act(() => {
    P(S.view).bf.forEach((id) => {
      delete C(id).xy;
      delete C(id).zi;
    });
  });
/* atalhos de teclado */
let hov = null;
document.addEventListener('mouseover', (e) => {
  hov = e.target.closest?.('#game .card')?.dataset.id || null;
});
const KEYS = [
  ['Espaço', 'botão principal (resolver, seguir, encerrar)'],
  ['D', 'comprar uma carta'],
  ['T', 'virar ou desvirar a carta sob o mouse'],
  ['A', 'abrir as habilidades da carta sob o mouse'],
  ['G', 'mandar para o cemitério'],
  ['E', 'exilar'],
  ['H', 'devolver para a mão'],
  ['B', 'mandar para o fundo do grimório'],
  ['C', 'pôr marcador +1/+1'],
  ['X', 'tirar marcador +1/+1'],
  ['K', 'criar cópia'],
  ['F', 'criar ficha'],
  ['P', 'abrir as ferramentas'],
  ['S', 'embaralhar o grimório'],
  ['O', 'organizar a sua mesa'],
  ['M', 'sua reserva de mana'],
  ['L', 'abrir ou fechar o registro'],
  ['Ctrl+Z', 'desfazer'],
];
document.addEventListener('keydown', (e) => {
  if ($('game').hidden || !S || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || S.cover) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    return DO.undo();
  }
  if (e.ctrlKey || e.metaKey || e.altKey || $('dlg').open || S.mull || S.over) return;
  const k = kbd(e.key.toLowerCase()),
    v = S.view,
    w = hov && C(hov) ? where(hov) : null,
    mine = w && (w[0] === v || C(hov)?.o === v);
  if (k === ' ') {
    if (e.target.closest('button,.card')) e.target.blur();
    e.preventDefault();
    return document.querySelector('#ctl .go')?.click();
  }
  const go = (z, b) => mine && w[0] >= 0 && act(() => move(hov, w[0], z, b));
  const m = {
    d: () => act(() => draw(v)),
    t: () => mine && w[1] === 'bf' && tapMana(hov),
    a: () => {
      if (w) {
        const r = document.querySelector(`#game .card[data-id="${hov}"]`).getBoundingClientRect();
        menu(hov, r.right, r.top);
      }
    },
    g: () => go('gy'),
    e: () => go('ex'),
    h: () => go('hand'),
    b: () => go('lib', true),
    c: () =>
      w &&
      act(() => {
        C(hov).pp = (C(hov).pp || 0) + 1;
      }),
    x: () =>
      w &&
      act(() => {
        C(hov).pp = (C(hov).pp || 0) - 1;
      }),
    k: () =>
      mine &&
      w[1] === 'bf' &&
      act(() => {
        tokenIn(v, { d: C(hov).d, k: C(hov).k });
      }),
    f: () => DO.token(),
    p: () => DO.tools(),
    s: () =>
      act(() => {
        shuffle(P(v).lib);
        say(P(v).name + ' embaralhou');
      }),
    o: () => DO.tidy(),
    m: () => DO.mana(),
    l: () => DO.side(),
  }[k];
  if (m) {
    e.preventDefault();
    m();
  }
});
DO.side = () => {
  LS.set('side', !LS.get('side'));
  draw_();
};
DO.focus = (a) => {
  foc = foc === +a ? -1 : +a;
  draw_();
};
let foc = -1;
DO.more = () =>
  dlg(
    `<h2>Mais opções</h2><div class="mo">${[
      ['tools', 'Ferramentas: aplicar qualquer efeito', 'P'],
      ['token', 'Criar ficha', 'F'],
      ['dice', 'Rolar dados e moeda', ''],
      ['tidy', 'Organizar minha mesa', 'O'],
      ['mana', 'Reserva de mana', 'M'],
      ['log', 'Registro da partida', ''],
      ['side', 'Registro ao lado', 'L'],
      ['stop', LS.get('stop') ? 'Respostas: parar sempre' : 'Respostas: só quando posso', ''],
      ['manual', LS.get('manual') ? 'Resolver: sempre no clique' : 'Resolver: sozinho quando não há escolha', ''],
      ['recap', 'Resumo da partida', ''],
      ['spd', 'Ritmo dos bots: ' + (SPD.find((x) => x[0] === speed) || SPD[1])[1], ''],
      ['reveal', 'Revelar minha mão', ''],
      ['help', 'Como jogar e atalhos', ''],
    ]
      .map(([d, t, k]) => `<button data-do="${d}" data-a="m">${t}${k ? `<kbd>${k}</kbd>` : ''}</button>`)
      .join('')}</div><div class="acts">${closeB}</div>`,
  );
DO.reveal = () => {
  const v = S.view;
  $('dlg').close();
  act(() =>
    say(
      `${P(v).name} revelou a mão: ${
        P(v)
          .hand.map((h) => D(C(h)).n)
          .join(', ') || 'vazia'
      }`,
    ),
  );
  toast('Sua mão foi revelada no registro.');
};
/* relógio do turno */
const mmss = (s) => {
  s = Math.max(0, Math.floor(s));
  return (
    (s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') : Math.floor(s / 60)) +
    ':' +
    String(s % 60).padStart(2, '0')
  );
};
setInterval(() => {
  if ($('game').hidden && document.getElementById('arw')?.innerHTML) arrows();
  const c = document.getElementById('clk');
  if (c && S?.t0 && !S.over)
    c.textContent = `${mmss((Date.now() - S.t0) / 1000)} de ${mmss((Date.now() - (S.g0 || S.t0)) / 1000)}`;
}, 1000);

DO.stmin = () => {
  const i = S.stack.at(-1);
  stMin = stMin === i ? null : i;
  stack();
};
