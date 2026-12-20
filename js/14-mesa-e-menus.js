/* ---------- mesa em quadrantes, menus das pilhas, atalhos e mesa manual ---------- */
const GR = () => LS.get('lay') !== 'foco' && innerWidth > 820 && innerHeight > 520;
const ZL = { lib: 'Grimório', gy: 'Cemitério', ex: 'Exílio', cmd: 'Comando' };
const CHV = '<svg class="chv" viewBox="0 0 12 8" aria-hidden="true"><path d="M2 2l4 4 4-4"/></svg>';
function pile(i, z) {
  const p = P(i),
    n = p[z].length,
    top = p[z].at(-1),
    face =
      z === 'cmd'
        ? p.cmd.map((id) => cardH(id)).join('')
        : !n
          ? ''
          : z === 'lib' && !p.tr
            ? '<div class="card back"></div>'
            : cardH(top, { still: 1 });
  return `<div class="pz ${z}"><button class="pl" data-do="pmn" data-a="${i}:${z}" aria-label="${ZL[z]}, ${n} cartas. Abrir opções">${ZL[z]}${z === 'cmd' ? '' : ` <b>${n}</b>`}</button>${z === 'cmd' ? `<div class="ps" data-z="${i}:cmd">${face}</div>` : `<button class="ps" data-do="zone" data-a="${i}:${z}" data-z="${i}:${z}" aria-label="Ver ${ZL[z].toLowerCase()}">${face}</button>`}</div>`;
}
const piles = (i) => `<div class="qz">${['lib', 'gy', 'ex', 'cmd'].map((z) => pile(i, z)).join('')}</div>`;
const treN = (i) => P(i).bf.filter((id) => /^(Treasure|Gold)$/.test(D(C(id)).n)).length;
function qhead(i) {
  const p = P(i),
    mx = Math.max(0, ...Object.values(p.cd)),
    ex = [
      p.poison ? `Veneno ${p.poison}` : '',
      mx ? `Cmd. ${mx}` : '',
      p.rad ? `Rad ${p.rad}` : '',
      treN(i) ? `Tesouros ${treN(i)}` : '',
    ].filter(Boolean);
  return `<div class="lq"><div><button data-do="lq" data-a="${i}:-1" aria-label="Tirar 1 de vida de ${esc(p.name)}">−</button><button class="life" data-do="life" data-a="${i}" aria-label="Vida de ${esc(p.name)}: ${p.life}">${p.life}</button><button data-do="lq" data-a="${i}:1" aria-label="Dar 1 de vida a ${esc(p.name)}">+</button></div><button class="lx" data-do="life" data-a="${i}" aria-label="Veneno, energia e dano de comandante">${ex.length ? ex.join(', ') : CHV}</button></div><button class="nm" data-do="focus" data-a="${i}" title="Ampliar esta mesa">${esc(p.name)}${i === S.view && p.name !== 'Você' ? ' (você)' : ''}${badges(i)}${p.out ? '<small>Fora da partida</small>' : NET && !p.bot && !alive1(i) ? '<small>Caiu</small>' : p.team === P(S.view).team && i !== S.view ? '<small>Sua dupla</small>' : ''}</button>`;
}
let qopp = (i) => {
  const p = P(i),
    n = Math.min(p.hand.length, 10);
  return `${qhead(i)}${field(i)}<div class="qf"><div class="fan" style="--n:${n}" aria-label="Mão de ${esc(p.name)}: ${p.hand.length} cartas">${(p.rvh ? p.hand.map((id) => cardH(id, { still: 1 })) : Array(n).fill('<div class="card back"></div>')).join('')}</div><span class="hn">Mão ${p.hand.length}</span>${piles(i)}</div>`;
};
function fan() {
  if (!GR()) return;
  $('mine').style.setProperty('--ch', Math.max(42, $('ctl').offsetHeight + 10) + 'px');
  for (const f of document.querySelectorAll('#game .fan,#hand')) {
    const l = [...f.children],
      m = (l.length - 1) / 2;
    l.forEach((e, k) => {
      e.style.setProperty('--k', k - m);
      e.style.setProperty('--j', Math.abs(k - m));
    });
    f.style.setProperty('--n', l.length || 1);
    f.classList.add('nt');
    void f.offsetWidth;
    f.classList.remove('nt');
  }
}
function gridCls() {
  const g = $('game');
  g.classList.toggle('grd', GR());
  g.dataset.n = S.pl.length;
  g.dataset.foc = foc >= 0 && foc !== S.view ? 1 : foc === S.view ? 'me' : '';
  g.dataset.mat = LS.get('mat', 'vinho');
  g.style.setProperty('--cz', LS.get('csz', 100) / 100);
}
DO.lq = (a) => {
  const [i, n] = a.split(':').map(Number);
  act(() => {
    if (n < 0) lossL(i, -n);
    else gain(i, n);
  });
};
/* vida e contadores do jogador */
lifeD = function (i) {
  const p = P(i),
    r = (t, v, k) =>
      `<div class="line"><span>${t}</span><span class="num">${k === 'life' ? `<button data-do="num" data-a="${i}:${k}:-5">−5</button>` : ''}<button data-do="num" data-a="${i}:${k}:-1" aria-label="${t}: menos 1">−</button><b>${v}</b><button data-do="num" data-a="${i}:${k}:1" aria-label="${t}: mais 1">+</button>${k === 'life' ? `<button data-do="num" data-a="${i}:${k}:5">+5</button>` : ''}</span></div>`,
    cm = Object.values(S.cards).filter((c) => c.cmd && c.o !== i);
  dlg(
    `<h2>${esc(p.name)}</h2>${r('Vida', p.life, 'life')}<h3>Contadores</h3>${r('Veneno', p.poison || 0, 'poison')}${r('Energia', p.en || 0, 'en')}${r('Experiência', p.xp || 0, 'xp')}${r('Radiação', p.rad || 0, 'rad')}${cm.length ? `<h3>Dano de comandante</h3><p>Também desconta da vida. Com 21 do mesmo comandante, o jogador perde.</p>${cm.map((c) => r(esc(D(c).n), p.cd[c.id] || 0, c.id)).join('')}` : ''}<div class="acts"><button data-do="monk" data-a="${i}">${S.mon === i ? 'Tirar o monarca' : 'Virar monarca'}</button>${NET && i !== NET.seat && alive1(i) ? '' : `<button data-do="concede" data-a="${i}">${NET && i === NET.seat ? 'Desistir da partida' : 'Tirar da partida'}</button>`}${closeB}</div>`,
  );
};
{
  const f = DO.num;
  DO.num = (a) => {
    const [i, k, n] = a.split(':');
    if (!/^(en|xp|rad)$/.test(k)) return f.call(DO, a);
    act(() => {
      P(+i)[k] = Math.max(0, (P(+i)[k] || 0) + +n);
    });
    lifeD(+i);
  };
}
DO.monk = (a) => {
  act(() => {
    S.mon = S.mon === +a ? null : +a;
    if (S.mon == null) delete S.mon;
  });
  lifeD(+a);
};
/* menu pequeno: pilhas, mão e mesa */
let cxF = [];
function cx(x, y, t, items) {
  let m = $('cx');
  if (!m) {
    m = document.createElement('div');
    m.id = 'cx';
    m.setAttribute('role', 'menu');
    document.body.append(m);
  }
  cxF = items.filter(Boolean);
  m.innerHTML = `<strong>${esc(t)}</strong>${cxF.map(([l, , k], n) => (l === '-' ? '<hr>' : `<button role="menuitem" data-cx="${n}"><span>${esc(l)}</span>${k ? `<kbd>${k}</kbd>` : ''}</button>`)).join('')}`;
  m.hidden = false;
  const r = m.getBoundingClientRect();
  m.style.left = Math.max(6, Math.min(x, innerWidth - r.width - 6)) + 'px';
  m.style.top = Math.max(6, Math.min(y, innerHeight - r.height - 6)) + 'px';
  clearTimeout(timer);
}
const cxOff = () => {
  const m = $('cx');
  if (m && !m.hidden) {
    m.hidden = true;
    if (S && !$('game').hidden) loop();
    return true;
  }
};
document.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest?.('#cx [data-cx]');
    if (b) {
      e.stopPropagation();
      const f = cxF[+b.dataset.cx][1];
      cxOff();
      f();
      return;
    }
    if (!e.target.closest?.('#cx') && !e.target.closest?.('[data-do=pmn]') && cxOff()) {
      e.stopPropagation();
      return;
    }
    const k = e.target.closest?.('#game .pp,#game .ct'),
      id = k?.closest('.card')?.dataset.id;
    if (k && C(id) && where(id)?.[1] === 'bf' && !S.over && !held) {
      e.stopPropagation();
      act(() => {
        k.classList.contains('pp') ? (C(id).pp = (C(id).pp || 0) + 1) : (C(id).ct = (C(id).ct || 0) + 1);
      });
    }
  },
  true,
);
document.addEventListener(
  'keydown',
  (e) => {
    if (e.key === 'Escape') cxOff();
  },
  true,
);
const askN = async (t, d = 3) => {
  const x = await askText(t, 'Quantas cartas?');
  return /^\d+$/.test(x || '') ? +x : 0;
};
const topTo = (i, z, n, b) =>
  act(() => {
    let k = 0;
    for (; k < n && P(i).lib.length; k++) {
      const id = b ? P(i).lib[0] : P(i).lib.at(-1);
      move(id, i, z);
    }
    say(
      `${P(i).name} moveu ${k} carta(s) ${b ? 'do fundo' : 'do topo'} do grimório para ${{ gy: 'o cemitério', ex: 'o exílio', hand: 'a mão', bf: 'o campo' }[z]}`,
    );
  });
const allTo = (i, z, to, sh) =>
  act(() => {
    const l = [...P(i)[z]];
    for (const id of l) move(id, i, to);
    if (to === 'lib') shuffle(P(i).lib);
    say(`${P(i).name} moveu ${l.length} carta(s): ${ZN[z]} → ${ZN[to]}`);
  });
function pileMenu(i, z, x, y) {
  const me = i === S.view,
    nm = me ? '' : ` de ${P(i).name}`;
  if (z === 'lib')
    return cx(x, y, 'Grimório' + nm, [
      ['Comprar uma carta', () => act(() => draw(i)), me ? 'D' : ''],
      [
        'Comprar várias…',
        async () => {
          const n = await askN('Comprar');
          if (n) act(() => draw(i, Math.min(n, 60)));
        },
      ],
      ['-'],
      [
        'Olhar cartas do topo…',
        async () => {
          const n = await askN('Olhar o topo');
          if (n) zone(i, 'lib', n);
        },
      ],
      ['Procurar no grimório', () => zone(i, 'lib', 999), me ? 'V' : ''],
      [
        'Embaralhar',
        () =>
          act(() => {
            shuffle(P(i).lib);
            say(P(i).name + ' embaralhou');
          }),
        me ? 'S' : '',
      ],
      ['-'],
      [
        'Revelar a carta do topo',
        () => {
          const t = P(i).lib.at(-1);
          if (t) {
            act(() => say(`${P(i).name} revelou ${D(C(t)).n}`));
            dlg(
              `<h2>No topo: ${esc(D(C(t)).n)}</h2><div class="grid">${cardH(t, { still: 1 })}</div><div class="acts">${closeB}</div>`,
            );
          }
        },
      ],
      [
        P(i).tr ? 'Parar de jogar com o topo revelado' : 'Jogar com o topo revelado',
        () =>
          act(() => {
            P(i).tr = P(i).tr ? 0 : 1;
            say(`${P(i).name} ${P(i).tr ? 'joga com o topo revelado' : 'cobriu o topo do grimório'}`);
          }),
      ],
      ['-'],
      [
        'Triturar…',
        async () => {
          const n = await askN('Triturar');
          if (n) topTo(i, 'gy', n);
        },
      ],
      [
        'Exilar do topo…',
        async () => {
          const n = await askN('Exilar do topo');
          if (n) topTo(i, 'ex', n);
        },
      ],
      ['Uma carta do fundo para a mão', () => topTo(i, 'hand', 1, 1)],
    ]);
  if (z === 'cmd')
    return cx(x, y, 'Comando' + nm, [
      ['Ver cartas', () => zone(i, 'cmd')],
      me && P(i).cmd.length && ['Conjurar o comandante', () => castH(i, P(i).cmd[0])],
      P(i).cmd.length && [
        'Para a mão',
        () =>
          act(() => {
            for (const id of [...P(i).cmd]) {
              pull(id);
              P(i).hand.push(id);
            }
          }),
      ],
      [
        'Taxa +2',
        () =>
          act(() => {
            for (const b of Object.values(S.cards)) if (b.cmd && b.o === i) b.tax = (b.tax || 0) + 1;
          }),
      ],
      [
        'Taxa −2',
        () =>
          act(() => {
            for (const b of Object.values(S.cards)) if (b.cmd && b.o === i) b.tax = Math.max(0, (b.tax || 0) - 1);
          }),
      ],
    ]);
  const o = z === 'gy' ? 'ex' : 'gy';
  return cx(x, y, ZL[z] + nm, [
    ['Ver cartas', () => zone(i, z), me ? (z === 'gy' ? 'Shift G' : 'Shift E') : ''],
    [
      'Escolher uma ao acaso',
      () => {
        const l = P(i)[z];
        if (!l.length) return;
        const t = l[(Math.random() * l.length) | 0];
        act(() => say(`Ao acaso, do ${ZN[z]} de ${P(i).name}: ${D(C(t)).n}`));
        toast('Saiu: ' + D(C(t)).n);
      },
    ],
    ['-'],
    ['Tudo para a mão', () => allTo(i, z, 'hand')],
    ['Tudo para o ' + ZN[o], () => allTo(i, z, o)],
    ['Embaralhar tudo no grimório', () => allTo(i, z, 'lib')],
  ]);
}
DO.pmn = (a) => {
  const [i, z] = a.split(':'),
    b = document.querySelector(`[data-do=pmn][data-a="${a}"]`)?.getBoundingClientRect();
  pileMenu(+i, z, b?.left || 20, b?.top || 20);
};
function handMenu(x, y) {
  const v = S.view;
  cx(x, y, 'Sua mão', [
    [
      'Ordenar por custo',
      () =>
        act(() => {
          P(v).hand.sort(
            (a, b) =>
              (is(C(a), 'Land') ? -1 : D(C(a)).v) - (is(C(b), 'Land') ? -1 : D(C(b)).v) || D(C(a)).n.localeCompare(D(C(b)).n),
          );
        }),
    ],
    ['Revelar a mão uma vez', () => DO.reveal()],
    [
      P(v).rvh ? 'Esconder a mão' : 'Jogar com a mão revelada',
      () =>
        act(() => {
          P(v).rvh = P(v).rvh ? 0 : 1;
          say(`${P(v).name} ${P(v).rvh ? 'joga com a mão revelada' : 'escondeu a mão'}`);
        }),
    ],
    ['-'],
    [
      'Descartar uma ao acaso',
      () =>
        act(() => {
          const l = P(v).hand;
          if (!l.length) return false;
          const t = l[(Math.random() * l.length) | 0];
          say(`${P(v).name} descartou ${D(C(t)).n} ao acaso`);
          move(t, v, 'gy');
        }),
    ],
    ['Descartar tudo', () => allTo(v, 'hand', 'gy')],
    ['Embaralhar tudo no grimório', () => allTo(v, 'hand', 'lib')],
  ]);
}
function tblMenu(x, y) {
  const v = S.view,
    my = S.act === v;
  cx(x, y, 'Sua mesa', [
    my && !S.stack.length && !S.mull && ['Encerrar o turno', () => DO.end()],
    ['Desvirar tudo', () => DO.unta(), 'U'],
    ['Criar ficha', () => DO.token(), 'N'],
    ['Rolar dados e moeda', () => DO.dice(), 'R'],
    ['Organizar minhas cartas', () => DO.tidy(), 'O'],
    S.ar?.length && [
      'Apagar as setas',
      () =>
        act(() => {
          delete S.ar;
        }),
    ],
    ['-'],
    ['Ferramentas', () => DO.tools(), 'P'],
    ['Aparência da mesa', () => DO.look()],
  ]);
}
document.addEventListener(
  'contextmenu',
  (e) => {
    if (!S || $('game').hidden || S.mull || S.cover || $('dlg').open) return;
    const t = e.target,
      k = t.closest('#game .pp,#game .ct'),
      id = k?.closest('.card')?.dataset.id;
    if (k && C(id) && where(id)?.[1] === 'bf') {
      e.preventDefault();
      e.stopImmediatePropagation();
      return act(() => {
        k.classList.contains('pp') ? (C(id).pp = (C(id).pp || 0) - 1) : (C(id).ct = Math.max(0, (C(id).ct || 0) - 1));
      });
    }
    const z = t.closest('.pz');
    if (z) {
      const a = z.querySelector('[data-z]').dataset.z;
      if (t.closest('.pz.cmd .card')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const [i, q] = a.split(':');
      return pileMenu(+i, q, e.clientX, e.clientY);
    }
    if (t.closest('.card')) return;
    if (t.closest('#hand')) {
      e.preventDefault();
      return handMenu(e.clientX, e.clientY);
    }
    if (t.closest('#mine')) {
      e.preventDefault();
      tblMenu(e.clientX, e.clientY);
    }
  },
  true,
);
DO.hmn = () => {
  const r = $('hand').getBoundingClientRect();
  handMenu(r.left + r.width / 2, r.top - 40);
};
DO.unta = () =>
  act(() => {
    P(S.view).bf.forEach((id) => {
      C(id).tap = false;
    });
    say(`${P(S.view).name} desvirou tudo`);
  });
/* setas feitas à mão */
let arF = null;
const arGo = (t) => {
  const f = arF;
  arF = null;
  document.body.classList.remove('aimg');
  if (!t || t === f) return;
  act(() => {
    (S.ar ??= []).push([f, t]);
  });
};
document.addEventListener(
  'click',
  (e) => {
    if (!arF) return;
    const c = e.target.closest('#game .card')?.dataset.id,
      p = e.target.closest('#game [data-do=life],#game [data-do=focus]')?.dataset.a;
    e.stopPropagation();
    e.preventDefault();
    arGo(c || (p != null ? 'p' + p : null));
  },
  true,
);
/* busca dentro das pilhas */
{
  const z0 = zone;
  zone = function (i, z, top) {
    z0(i, z, top);
    const g = $('dlg').querySelector('.grid');
    if (!g || g.children.length < 9) return;
    const T = [
        ['', 'Todas'],
        ['Creature', 'Criaturas'],
        ['Land', 'Terrenos'],
        ['Instant|Sorcery', 'Mágicas'],
        ['Artifact', 'Artefatos'],
        ['Enchantment', 'Encantamentos'],
        ['Planeswalker', 'Planeswalkers'],
      ],
      b = document.createElement('div');
    b.className = 'zf';
    b.innerHTML = `<input placeholder="Filtrar por nome ou texto" aria-label="Filtrar"><div class="chs">${T.map(([k, t], n) => `<button type="button" data-zt="${k}" class="${n ? '' : 'on'}">${t}</button>`).join('')}</div>`;
    g.before(b);
    let ty = '';
    const q = b.querySelector('input'),
      go = () => {
        const x = q.value.trim().toLowerCase();
        for (const c of g.children) {
          const d = D(C(c.dataset.id) || {});
          c.hidden = !((!ty || new RegExp(ty).test(d.t)) && (!x || (d.n + ' ' + d.x + ' ' + d.t).toLowerCase().includes(x)));
        }
      };
    q.oninput = go;
    b.onclick = (e) => {
      const t = e.target.closest('[data-zt]');
      if (!t) return;
      ty = t.dataset.zt;
      b.querySelectorAll('[data-zt]').forEach((y) => y.classList.toggle('on', y === t));
      go();
    };
  };
}
/* aparência */
const MATS = [
  ['vinho', 'Cores dos jogadores'],
  ['grafite', 'Grafite'],
  ['mata', 'Mata'],
  ['mar', 'Mar fundo'],
  ['areia', 'Areia'],
];
DO.look = () => {
  const c = LS.get('csz', 100);
  dlg(
    `<h2>Aparência da mesa</h2><h3>Posição dos jogadores</h3><div class="seg"><button data-do="layv" data-a="grade" aria-pressed="${LS.get('lay') !== 'foco'}">Quadrantes iguais</button><button data-do="layv" data-a="foco" aria-pressed="${LS.get('lay') === 'foco'}">Meu campo maior</button></div><h3>Fundo</h3><div class="mts">${MATS.map(([k, t]) => `<button data-do="matv" data-a="${k}" data-mat="${k}" aria-pressed="${LS.get('mat', 'vinho') === k}"><i></i>${t}</button>`).join('')}</div><h3>Tamanho das cartas</h3><div class="line"><span>${c}%</span><span class="num"><button data-do="cszv" data-a="-10" aria-label="Diminuir">−</button><button data-do="cszv" data-a="10" aria-label="Aumentar">+</button></span></div>${innerWidth <= 820 ? '<p>No celular a mesa sempre usa o formato compacto.</p>' : ''}<div class="acts">${closeB}</div>`,
  );
};
DO.layv = (a) => {
  LS.set('lay', a);
  draw_();
  DO.look();
};
DO.matv = (a) => {
  LS.set('mat', a);
  draw_();
  DO.look();
};
DO.cszv = (a) => {
  LS.set('csz', Math.max(60, Math.min(160, LS.get('csz', 100) + +a)));
  draw_();
  if ($('dlg').open) DO.look();
};
/* atalhos novos e teclas trocáveis */
KEYS.push(
  ['W', 'desenhar uma seta da carta sob o mouse'],
  ['Z', 'virar a carta para baixo ou para cima'],
  ['J', 'abrir a ficha da carta, com os contadores'],
  ['L sobre carta', 'mandar para o topo do grimório'],
  ['U', 'desvirar tudo'],
  ['N', 'criar ficha'],
  ['R', 'rolar dados e moeda'],
  ['Q', 'ir para a próxima fase'],
  ['V', 'procurar no grimório'],
  ['Shift G', 'ver o seu cemitério'],
  ['Shift E', 'ver o seu exílio'],
  ['+', 'pôr marcador +1/+1'],
  ['_', 'tirar marcador +1/+1'],
  ['=', 'aumentar as cartas'],
  ['-', 'diminuir as cartas'],
  ['↑', 'ganhar 1 de vida'],
  ['↓', 'perder 1 de vida'],
  ['1 a 4', 'ampliar a mesa de um jogador'],
  ['7 a 0', 'reações na partida online'],
);
const kmap = () => LS.get('keys', {}),
  kbd = (k) => {
    const m = kmap();
    for (const a in m) if (m[a] === k) return a;
    return Object.hasOwn(m, k) ? '§' : k;
  };
document.addEventListener(
  'keydown',
  (e) => {
    if (
      $('game').hidden ||
      !S ||
      /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) ||
      S.cover ||
      S.mull ||
      S.over ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      $('dlg').open
    )
      return;
    const v = S.view,
      w = hov && C(hov) ? where(hov) : null,
      mine = w && (w[0] === v || C(hov)?.o === v),
      k =
        e.shiftKey && /^[a-z]$/i.test(e.key) ? 'S' + e.key.toLowerCase() : e.key.length === 1 ? kbd(e.key.toLowerCase()) : e.key;
    const m =
      {
        w: () => {
          if (w) {
            arF = hov;
            document.body.classList.add('aimg');
            toast('Clique no alvo da seta: uma carta ou a vida de um jogador.');
          }
        },
        z: () =>
          mine &&
          act(() => {
            const b = C(hov);
            if (b.mf) delete b.mf;
            else b.mf = 1;
            say(`${P(v).name} virou uma carta ${b.mf ? 'para baixo' : 'para cima'}`);
          }),
        j: () => {
          if (w) {
            const r = document.querySelector(`#game .card[data-id="${hov}"]`)?.getBoundingClientRect();
            if (r) menu(hov, r.right, r.top);
          }
        },
        l: () => ((mine && w[1] !== 'hand') || mine ? act(() => move(hov, w[0], 'lib')) : DO.side()),
        u: () => DO.unta(),
        n: () => DO.token(),
        r: () => DO.dice(),
        q: () => S.act === v && !S.stack.length && (S.ph < 2 ? DO.next() : DO.end()),
        v: () => zone(v, 'lib', 999),
        Sg: () => zone(v, 'gy'),
        Se: () => zone(v, 'ex'),
        '+': () =>
          w &&
          act(() => {
            C(hov).pp = (C(hov).pp || 0) + 1;
          }),
        _: () =>
          w &&
          act(() => {
            C(hov).pp = (C(hov).pp || 0) - 1;
          }),
        '=': () => DO.cszv(10),
        '-': () => DO.cszv(-10),
        ArrowUp: () => DO.lq(v + ':1'),
        ArrowDown: () => DO.lq(v + ':-1'),
      }[k] ||
      (/^[1-4]$/.test(k) && +k <= S.pl.length ? () => DO.focus(+k - 1) : /^[7890]$/.test(k) && NET ? () => DO.rx(k) : null);
    if (m) {
      e.preventDefault();
      e.stopImmediatePropagation();
      m();
    }
  },
  true,
);
const RXS = { 7: '👍', 8: '🤔', 9: '😮', 0: '😢' };
DO.rx = async (k) => {
  if (!ROOM) return;
  try {
    await FB.push(R(`rooms/${ROOM.code}/chat`), { u: USER.uid, n: NICK, t: RXS[k], at: FB.serverTimestamp() });
  } catch (x) {
    toast(netErr(x));
  }
};
DO.keys = () => {
  const m = kmap(),
    R1 = KEYS.filter(([k]) => /^[A-Z]$/.test(k));
  dlg(
    `<h2>Trocar atalhos</h2><p>Clique numa tecla e aperte a nova. Esc cancela.</p>${R1.map(([k, t]) => `<div class="line"><span>${t}</span><button data-do="keyv" data-a="${k.toLowerCase()}"><kbd>${esc((m[k.toLowerCase()] || k).toUpperCase())}</kbd></button></div>`).join('')}<div class="acts"><button data-do="keyr">Voltar ao padrão</button>${closeB}</div>`,
  );
};
DO.keyv = (a) => {
  const b = document.querySelector(`[data-do=keyv][data-a="${a}"] kbd`);
  if (!b) return;
  b.textContent = '…';
  const f = (e) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    document.removeEventListener('keydown', f, true);
    const k = e.key.toLowerCase();
    if (/^[a-z]$/.test(k)) {
      const m = kmap();
      for (const z in m) if (m[z] === k) delete m[z];
      if (k === a) delete m[a];
      else m[a] = k;
      LS.set('keys', m);
    }
    DO.keys();
  };
  document.addEventListener('keydown', f, true);
};
DO.keyr = () => {
  LS.set('keys', {});
  DO.keys();
};
/* mesa manual: sem bots, a mesa não resolve efeitos por ninguém */
DO.man1 = () => {
  act(() => {
    S.man = S.man ? 0 : 1;
    say(`${P(S.view).name} ${S.man ? 'desligou' : 'ligou'} os efeitos automáticos`);
  });
  DO.more();
};
/* ---------- menu da carta no computador: lista curta com submenus ---------- */
const MX = {
  arrow(id) {
    arF = id;
    document.body.classList.add('aimg');
    toast('Clique no alvo da seta: uma carta ou a vida de um jogador.');
  },
  async nth(id) {
    const n = await askText('Pôr no grimório', 'Em que posição, contando do topo? 1 é a primeira carta.');
    if (!/^\d+$/.test(n || '') || !+n || !C(id) || !where(id)) return;
    act(() => {
      const o = C(id).o,
        nm = D(C(id)).n;
      move(id, o, 'lib');
      const L = P(o).lib,
        k = L.indexOf(id);
      if (k >= 0) {
        L.splice(k, 1);
        L.splice(Math.max(0, L.length - n + 1), 0, id);
      }
      say(`${nm} foi para a posição ${n} do grimório`);
    });
  },
  cnts(id, f) {
    act(() => {
      const c = C(id);
      f(c);
      say(`${P(S.view).name} mudou os contadores de ${D(c).n}`);
    });
  },
  inc(id) {
    MX.cnts(id, (c) => {
      if (c.pp) c.pp += Math.sign(c.pp);
      if (c.ct > 0) c.ct++;
    });
  },
  dec(id) {
    MX.cnts(id, (c) => {
      if (c.pp) c.pp -= Math.sign(c.pp);
      if (c.ct > 0) c.ct--;
    });
  },
  dob(id) {
    MX.cnts(id, (c) => {
      if (c.pp) c.pp *= 2;
      if (c.ct > 0) c.ct *= 2;
    });
  },
  zer(id) {
    MX.cnts(id, (c) => {
      c.pp = 0;
      c.ct = 0;
    });
  },
  pt(id, p, t) {
    act(() => {
      const c = C(id);
      c.eot = addE(c.eot, p, t, []);
      say(`${D(c).n}: ${p < 0 || t < 0 ? '' : '+'}${p}/${t < 0 ? '' : '+'}${t} até o fim do turno`);
    });
  },
  px(id) {
    MX.pt(id, 1, 0);
  },
  py(id) {
    MX.pt(id, 0, 1);
  },
  pxm(id) {
    MX.pt(id, -1, 0);
  },
  pym(id) {
    MX.pt(id, 0, -1);
  },
  p11(id) {
    MX.pt(id, 1, 1);
  },
  async set(id) {
    const x = await askText('Definir poder e resistência', 'Escreva no formato 3/3. Deixe vazio para voltar ao normal.');
    if (x == null || !C(id)) return;
    if (x.trim() && !/^\d+\/\d+$/.test(x.trim())) return toast('Use o formato 3/3.');
    act(() => {
      const c = C(id);
      if (x.trim()) c.np = x.trim();
      else delete c.np;
      delete c.npe;
    });
  },
  d0(id) {
    act(() => {
      const c = C(id);
      c.dmg = Math.max(0, (c.dmg || 0) - 1);
    });
  },
};
{
  const s0 = sheet;
  sheet = function (m, id) {
    if (innerWidth <= 820 || innerHeight <= 520) return s0(m, id);
    const c = C(id),
      d = D(c),
      w = where(id),
      bf = w[1] === 'bf',
      q = new Map([...m.querySelectorAll('button')].map((b) => [b.dataset.m, b.textContent])),
      cre = is(c, 'Creature'),
      km = kmap(),
      kk = (k) => (k ? `<kbd>${esc((km[k.toLowerCase()] || k).toUpperCase())}</kbd>` : '');
    const b = (k, t, key = '', cl = '') =>
        q.has(k)
          ? `<button role="menuitem" data-m="${k}" class="${cl}"><span>${t || esc(q.get(k))}</span>${kk(key)}</button>`
          : '',
      x = (k, t, key = '') => `<button role="menuitem" data-x="${k}"><span>${t}</span>${kk(key)}</button>`,
      sub = (t, h) =>
        h
          ? `<div class="mi"><button class="mh" role="menuitem" aria-haspopup="true" aria-expanded="false"><span>${t}</span><svg viewBox="0 0 8 12" aria-hidden="true"><path d="M2 2l4 4-4 4"/></svg></button><div class="msub" role="menu">${h}</div></div>`
          : '',
      hr = '<hr>';
    const A = acts(d),
      ab =
        [...q.keys()]
          .filter((k) => /^act\d+$/.test(k))
          .map((k) => {
            const a = A[+k.slice(3)],
              ok = a.hand || canAct(id, a),
              t = a.l + (a.e && !a.eq && !a.crew && !a.hand ? ': ' + a.e.replace(/~/g, d.n) : '');
            return `<button role="menuitem" data-m="${k}" class="mab ${ok ? 'ok' : ''}" title="${esc(t)}"><span>${sym(esc(t))}</span></button>`;
          })
          .join('') +
        (c.prep && (c.d || DB[c.k])?.sp
          ? '<button data-m="prep" class="mab ok"><span>Conjurar a mágica preparada</span></button>'
          : '');
    const G = [
      (c.mk || [])
        .map(
          (z) =>
            `<p class="mkt"><strong>${esc(z.n)}, de ${esc(P(z.i).name)}:</strong> when ${esc(z.c.replace('~', 'this creature'))}, ${esc(z.e)}</p>`,
        )
        .join('') + (ab ? `<div class="mabs">${ab}</div>` : ''),
      (c.mf ? b('flip', 'Virar para cima', 'Z') : '') +
        b('pex', 'Jogar do exílio') +
        b('cast', is(c, 'Land') ? 'Baixar terreno' : 'Conjurar') +
        b('free') +
        b('tap', '', 'T') +
        b('take') +
        b('lend') +
        b('noxy'),
      bf
        ? sub(
            'Contadores',
            b('p1', 'Pôr +1/+1', 'C') +
              b('m1', 'Pôr −1/−1', 'X') +
              b('c1', d.t.includes('Planeswalker') ? 'Lealdade +1' : 'Outro contador +1') +
              b('c0', d.t.includes('Planeswalker') ? 'Lealdade −1' : 'Outro contador −1') +
              hr +
              x('inc', 'Aumentar todos') +
              x('dec', 'Diminuir todos') +
              x('dob', 'Dobrar') +
              x('zer', 'Zerar') +
              (cre ? hr + b('d1', 'Marcar 1 de dano') + (c.dmg ? x('d0', 'Tirar 1 de dano') : '') : ''),
          ) +
          (cre
            ? sub(
                'Poder e resistência',
                '<em>Até o fim do turno</em>' +
                  x('p11', '+1/+1') +
                  x('px', '+1/+0') +
                  x('py', '+0/+1') +
                  x('pxm', '−1/−0') +
                  x('pym', '−0/−1') +
                  hr +
                  x('set', 'Definir…'),
              )
            : '')
        : '',
      sub(
        'Mover para',
        b('zhand', 'Mão', 'H') +
          b('zbf', 'Campo') +
          b('zgy', 'Cemitério', 'G') +
          b('zex', 'Exílio', 'E') +
          b('zcmd', 'Comando') +
          b('zlib', 'Topo do grimório', 'L') +
          b('bot', 'Fundo do grimório', 'B') +
          (c.tok || c.tr ? '' : x('nth', 'Posição no grimório…')),
      ) + b('sac', 'Sacrificar'),
      (bf ? x('arrow', 'Desenhar seta', 'W') : '') + b('copy', 'Criar ficha igual', 'K') + (c.mf ? '' : b('flip', '', 'Z')),
      sub(
        'Disparar gatilho',
        [...q.keys()]
          .filter((k) => /^trg/.test(k))
          .map((k) => b(k, esc(q.get(k).replace(/^Disparar: /, ''))))
          .join(''),
      ) +
        sub('Mais', b('kwm') + b('an') + b('ctrl')) +
        b('see', 'Ver carta e texto'),
    ];
    m.innerHTML = `<h3>${esc(d.n)}</h3>` + G.filter(Boolean).join(hr);
    m.className = 'dk' + (unk(d).length && bf ? ' un' : '');
  };
}
function subAt(i) {
  const m = $('menu');
  m.querySelectorAll('.mi.op').forEach((o) => {
    if (o !== i) {
      o.classList.remove('op');
      o.firstChild.setAttribute('aria-expanded', 'false');
    }
  });
  if (!i) return;
  i.classList.add('op');
  i.firstChild.setAttribute('aria-expanded', 'true');
  const s = i.lastChild,
    r = i.getBoundingClientRect();
  s.style.top = '';
  s.classList.toggle('lf', r.right + s.offsetWidth + 6 > innerWidth);
  const z = s.getBoundingClientRect();
  if (z.bottom > innerHeight - 6) s.style.top = -(z.bottom - innerHeight + 6) - 5 + 'px';
}
$('menu').addEventListener('mouseover', (e) => {
  const m = $('menu');
  if (!m.classList.contains('dk')) return;
  const i = e.target.closest('.mi');
  if (i) {
    if (!i.classList.contains('op')) subAt(i);
  } else if (e.target.closest('button')) subAt(null);
});
$('menu').addEventListener('click', (e) => {
  const h = e.target.closest('.mh');
  if (h) {
    subAt(h.parentNode);
    h.nextSibling.querySelector('button')?.focus({ preventScroll: true });
    return;
  }
  const x = e.target.closest('[data-x]');
  if (x) {
    const id = mid;
    closeMenu();
    if (C(id) && where(id)) MX[x.dataset.x](id);
  }
});
$('menu').addEventListener('keydown', (e) => {
  const m = $('menu');
  if (!m.classList.contains('dk') || !/^Arrow/.test(e.key)) return;
  e.preventDefault();
  e.stopPropagation();
  const s = e.target.closest('.msub');
  if (e.key === 'ArrowRight') {
    const i = e.target.closest('.mi');
    if (i && !s) {
      subAt(i);
      i.querySelector('.msub button')?.focus();
    }
    return;
  }
  if (e.key === 'ArrowLeft') {
    if (s) {
      const i = s.parentNode;
      subAt(null);
      i.firstChild.focus();
    }
    return;
  }
  const l = [...(s || m).querySelectorAll('button')].filter((b) => b.closest('.msub') === (s || null)),
    k = l.indexOf(e.target);
  l[(k + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length]?.focus();
});
/* ---------- pilhas em painel lateral, com carta grande e filtros ---------- */
const ZF = { k: '', q: '', t: '', v: '', id: null, sc: 0 },
  ZTP = [
    ['', 'Todos os tipos'],
    ['Creature', 'Criaturas'],
    ['Land', 'Terrenos'],
    ['Instant', 'Instantâneas'],
    ['Sorcery', 'Feitiços'],
    ['Artifact', 'Artefatos'],
    ['Enchantment', 'Encantamentos'],
    ['Planeswalker', 'Planeswalkers'],
  ];
const drwOk = () => innerWidth > 820 && innerHeight > 520;
{
  const z1 = zone;
  zone = function (i, z, top) {
    i = +i;
    if (!drwOk() || (z === 'lib' && top == null) || !P(i)) return z1(i, z, top);
    const key = `${i}:${z}:${top ?? ''}`;
    if (ZF.k !== key) Object.assign(ZF, { k: key, q: '', t: '', v: '', id: null, sc: 0 });
    let ids = [...P(i)[z]].reverse();
    if (top != null) ids = ids.slice(0, +top);
    const all = +top === 999;
    if (all) ids.sort((a, b) => D(C(a)).n.localeCompare(D(C(b)).n));
    const hid = (id) => C(id).fd != null && C(id).fd !== S.view && z === 'ex',
      nm = (id) => (hid(id) ? 'Carta virada para baixo' : D(C(id)).n);
    dlg(
      `<header><h2>${esc(ZL[z] || 'Mão')}${i === S.view ? '' : ' de ' + esc(P(i).name)} <small>${z === 'lib' && !all ? `${ids.length} do topo` : ids.length}</small></h2><button data-do="close" class="xx" aria-label="Fechar">×</button></header><div class="dbig" id="dbig"></div><div class="dfl"><input id="zq" autofocus placeholder="Filtrar por nome ou texto" aria-label="Filtrar por nome ou texto" value="${esc(ZF.q)}"><select id="zt" aria-label="Tipo">${ZTP.map(([k, t]) => `<option value="${k}" ${ZF.t === k ? 'selected' : ''}>${t}</option>`).join('')}</select><select id="zv" aria-label="Custo de mana"><option value="">Custo</option>${[0, 1, 2, 3, 4, 5, 6, 7].map((n) => `<option value="${n}" ${ZF.v === String(n) ? 'selected' : ''}>${n}${n === 7 ? ' ou mais' : ''}</option>`).join('')}</select></div><div class="dls" id="dls" role="list"></div><div class="acts">${closeB}${z === 'lib' ? `<button class="go" data-do="shuf" data-a="${i}">Fechar e embaralhar</button>` : ''}</div>`,
      `${i}:${z}${top != null ? ':' + top : ''}`,
    );
    const d = $('dlg');
    d.classList.add('drw');
    const big = (id) => {
      ZF.id = id;
      $('dbig').innerHTML = id && C(id) ? cardH(id, { still: 1 }).replace(' tap', '') : '<div class="slot"></div>';
    };
    const go = () => {
      const x = ZF.q.trim().toLowerCase(),
        l = ids.filter((id) => {
          if (!C(id)) return false;
          if (hid(id)) return !x && !ZF.t && !ZF.v;
          const b = D(C(id));
          return (
            (!ZF.t || b.t.includes(ZF.t)) &&
            (!ZF.v || (!b.t.includes('Land') && (ZF.v === '7' ? b.v >= 7 : b.v === +ZF.v))) &&
            (!x || (b.n + ' ' + b.x + ' ' + b.t).toLowerCase().includes(x))
          );
        });
      $('dls').innerHTML =
        l
          .map(
            (id) =>
              `<button role="listitem" data-zi="${id}"><span>${esc(nm(id))}</span>${hid(id) ? '' : `<i>${sym(D(C(id)).m || '')}</i>`}<svg viewBox="0 0 4 16" aria-hidden="true"><circle cx="2" cy="3" r="1.5"/><circle cx="2" cy="8" r="1.5"/><circle cx="2" cy="13" r="1.5"/></svg></button>`,
          )
          .join('') || `<p>${ids.length ? 'Nenhuma carta com esse filtro.' : 'Nenhuma carta aqui.'}</p>`;
      big(l.includes(ZF.id) ? ZF.id : l[0]);
    };
    go();
    $('dls').scrollTop = ZF.sc;
    $('dls').onscroll = (e) => {
      ZF.sc = e.target.scrollTop;
    };
    $('zq').oninput = (e) => {
      ZF.q = e.target.value;
      go();
    };
    $('zt').onchange = (e) => {
      ZF.t = e.target.value;
      go();
    };
    $('zv').onchange = (e) => {
      ZF.v = e.target.value;
      go();
    };
    const at = (e) => e.target.closest('[data-zi]')?.dataset.zi;
    $('dls').onmouseover = $('dls').onfocusin = (e) => {
      const id = at(e);
      if (id && id !== ZF.id) big(id);
    };
    $('dls').onclick = $('dls').oncontextmenu = (e) => {
      const b = e.target.closest('[data-zi]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      const r = b.getBoundingClientRect();
      menu(b.dataset.zi, e.clientX || r.left + 40, e.clientY || r.top + 20);
    };
  };
}
/* clicar fora do painel fecha */
$('dlg').addEventListener('mousedown', (e) => {
  const d = $('dlg');
  if (d.classList.contains('drw') && e.target === d && $('menu').hidden && e.clientX < d.getBoundingClientRect().left) d.close();
});
/* ---------- criar ficha: primeiro as do deck, com imagem ---------- */
const NT = { n: 1, tap: 0, q: '', res: null, msg: '', i: 0 };
let ntT = 0,
  ntR = 0;
const ntDeck = (i) => {
  const m = new Map();
  for (const id in S.cards) {
    const c = C(id);
    if (c.o !== i || c.tok || c.tr) continue;
    const b = DB[c.k];
    for (const t of [...(b?.tk || []), ...(b?.b?.tk || [])]) m.set(t[1], t[0]);
  }
  return [...m].sort((a, b) => a[1].localeCompare(b[1]));
};
const ntCard = (d, a) => tkCard(d, a).replace('data-do="t"', 'data-do="nt"');
function ntGrid() {
  const e = $('ntg');
  if (!e) return;
  const x = NT.q.trim().toLowerCase(),
    dk = ntDeck(NT.i).filter(([, n]) => !x || n.toLowerCase().includes(x)),
    qk = TP.map((t, k) => [t, k]).filter(([t]) => !x || (t.n + ' ' + t.l).toLowerCase().includes(x));
  e.innerHTML =
    (dk.length
      ? `<h3>Fichas do deck</h3><div class="grid">${dk.map(([id, n]) => ntCard({ n, i: tkU(id) }, 'i:' + id)).join('')}</div>`
      : x
        ? ''
        : `<h3>Fichas do deck</h3><p>${DB && Object.values(S.cards).some((c) => DB[c.k]?.tk) ? 'Este deck não cria fichas.' : 'As fichas do deck aparecem nas próximas partidas que você começar.'}</p>`) +
    (x
      ? `<h3>Todas as fichas</h3>${NT.msg ? `<p>${NT.msg}</p>` : ''}<div class="grid">${(NT.res || []).map((d, k) => ntCard(d, 'r:' + k)).join('')}</div>`
      : '') +
    (qk.length
      ? `<h3>Mais usadas</h3><div class="chs">${qk.map(([t, k]) => `<button data-do="nt" data-a="u:${k}">${t.l}</button>`).join('')}</div>`
      : '');
}
function ntFind() {
  clearTimeout(ntT);
  const q = NT.q.trim();
  NT.res = null;
  NT.msg = q.length > 1 ? 'Procurando…' : 'Digite pelo menos duas letras.';
  if (q.length < 2) return;
  const me = ++ntR;
  ntT = setTimeout(async () => {
    let res = [],
      msg = '';
    try {
      const r = await fetch(
        'https://api.scryfall.com/cards/search?unique=cards&q=' + encodeURIComponent('t:token ' + q.replace(/["\\]/g, '')),
      );
      res = r.ok ? (await r.json()).data.slice(0, 40).map(tkFace) : [];
      if (!res.length) msg = 'Nenhuma ficha com esse nome. Use o nome em inglês.';
    } catch {
      msg = 'Sem resposta do Scryfall. Confira a internet e tente de novo.';
    }
    if (me !== ntR) return;
    NT.res = res;
    NT.msg = msg;
    ntGrid();
  }, 450);
}
DO.token = (i) => {
  Object.assign(NT, { n: 1, tap: 0, q: '', res: null, msg: '', i: S.view });
  dlg(
    `<header class="nth"><h2>Criar ficha</h2><button data-do="close" class="xx" aria-label="Fechar">×</button></header><div class="ntf"><input id="ntq" autofocus placeholder="Buscar por nome, em inglês" aria-label="Buscar ficha por nome"><span class="num"><button data-do="ntn" data-a="-1" aria-label="Uma a menos">−</button><b id="ntn">1</b><button data-do="ntn" data-a="1" aria-label="Uma a mais">+</button></span><button data-do="ntt" id="ntt" aria-pressed="false">Entra virada</button></div><div id="ntg" class="ntg"></div><details><summary>Criar do zero</summary><div class="opts"><label>Nome<input id="tn" value="Ficha"></label><label>Poder/resistência<input id="tp" value="1/1"></label><label>Habilidades, em inglês<input id="tka" placeholder="Flying, Haste"></label></div><div class="acts"><button class="go" data-do="nt" data-a="m:">Criar esta ficha</button></div></details>`,
  );
  $('dlg').classList.add('ntd');
  ntGrid();
  $('ntq').oninput = (e) => {
    NT.q = e.target.value;
    ntFind();
    ntGrid();
  };
};
DO.ntn = (a) => {
  NT.n = Math.max(1, Math.min(50, NT.n + +a));
  $('ntn').textContent = NT.n;
};
DO.ntt = () => {
  NT.tap = !NT.tap;
  $('ntt').setAttribute('aria-pressed', !!NT.tap);
};
const ntE = (t) => {
  const g = $('ntg');
  if (!g) return;
  g.querySelector('.nte')?.remove();
  g.insertAdjacentHTML('afterbegin', `<p class="nte" role="alert">${t}</p>`);
  g.scrollIntoView({ block: 'nearest' });
};
DO.nt = async (a) => {
  const g = a[0],
    k = a.slice(2),
    v = NT.i,
    n = NT.n,
    tap = NT.tap;
  let d = null,
    o = null;
  if (g === 'i') {
    try {
      d = await tkGet(k);
    } catch {
      return ntE('Não consegui buscar essa ficha. Confira a internet e tente de novo.');
    }
  } else if (g === 'r') d = NT.res?.[+k];
  else if (g === 'u') {
    const t = TP[+k];
    o = { n: t.n, p: t.p, kw: [...t.kw], art: t.art };
  } else {
    const p = $('tp').value.trim();
    if (p && !/^\d+\/\d+$/.test(p)) return ntE('Digite poder e resistência como 1/1.');
    o = {
      n: $('tn').value.trim() || 'Ficha',
      p,
      kw: $('tka')
        .value.split(',')
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase()),
    };
  }
  if (!S || !(d || o)) return;
  $('dlg').close();
  act(() => {
    for (let q = 0; q < n; q++) {
      const id = tokenIn(v, d ? { d: { ...d } } : { ...o });
      if (tap && C(id)) C(id).tap = true;
    }
    say(`${P(v).name} criou ${n > 1 ? n + ' fichas' : 'a ficha'} ${d?.n || o.n}`);
  });
};
/* ---------- menu do jogo em painel lateral ---------- */
{
  const m1 = DO.more;
  DO.more = () => {
    m1();
    if (!drwOk() || !S) return;
    const d = $('dlg'),
      sc = DO.more.sc || 0;
    d.classList.add('drw', 'dmn');
    const h = d.querySelector('h2'),
      a = d.querySelector(':scope>.acts'),
      b = document.createElement('div');
    b.className = 'dmb';
    for (const e of [...d.children]) if (e !== h && e !== a && e.id !== 'menu') b.append(e);
    const H = document.createElement('header');
    H.innerHTML = '<h2>Menu do jogo</h2><button data-do="close" class="xx" aria-label="Fechar">×</button>';
    h.replaceWith(H);
    b.querySelector('.tg').insertAdjacentHTML(
      'afterbegin',
      document.fullscreenEnabled
        ? `<button data-do="full">${document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'}</button>`
        : '',
    );
    const v = S.view,
      out = P(v).out || S.over;
    a.innerHTML = `${NET ? '' : '<button data-do="again" class="dg0">Recomeçar a partida</button>'}${out ? '' : `<button data-do="giveup" class="dg1">Desistir</button>`}<button data-do="quit1" class="dg1">Sair da mesa</button>`;
    H.after(b);
    b.scrollTop = sc;
    b.onscroll = () => {
      DO.more.sc = b.scrollTop;
    };
  };
}
DO.full = async () => {
  try {
    document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen();
  } catch {
    toast('O navegador não deixou usar a tela cheia.');
  }
  $('dlg').close();
};
/* ações que encerram a partida pedem um segundo clique */
const two = (k, t, f) => {
  const b = document.querySelector(`#dlg [data-do=${k}]`);
  if (!b) return;
  if (b.dataset.ok) return f();
  b.dataset.ok = 1;
  b.textContent = t;
  setTimeout(() => {
    if (b.isConnected) {
      delete b.dataset.ok;
      DO.more();
    }
  }, 5000);
};
DO.again = () => two('again', 'Clique de novo para recomeçar', () => DO.rematch());
DO.giveup = () =>
  two('giveup', 'Clique de novo para desistir', () => {
    const v = S.view;
    $('dlg').close();
    DO.concede(String(v));
  });
