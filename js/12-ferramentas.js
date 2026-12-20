/* ---------- ferramentas: aplicar qualquer efeito à mão ---------- */
const QT = { cat: 'ef', n: 1, who: null, ok: {}, sid: null },
  EFC = () => ({ k: '', by: S.view, d: { n: 'Efeito à mão', t: '', x: '', m: '', v: 0 } });
const one = (id, s) => doStep(S.view, EFC(), { tg: {}, ...s }, id);
const PA = {
  Cartas: {
    draw: ['Comprar', (j, n) => draw(j, n)],
    disc: ['Descartar, ele escolhe', (j, n) => discardN(j, n, EFC())],
    discr: [
      'Descartar ao acaso',
      (j, n) => {
        for (let k = 0; k < n; k++) {
          const h = P(j).hand;
          if (h.length) move(h[(Math.random() * h.length) | 0], j, 'gy');
        }
      },
    ],
    dhand: ['Descartar a mão', (j) => [...P(j).hand].forEach((h) => move(h, j, 'gy'))],
    mill: [
      'Triturar',
      (j, n) => {
        for (let k = 0; k < n; k++) if (P(j).lib.length) move(P(j).lib.at(-1), j, 'gy');
      },
    ],
    scry: ['Vidência', (j, n) => P(j).bot || (S.todo ??= []).push({ p: j, k: 'look', n, w: 'scry', then: [], c: EFC() })],
    surv: ['Vigiar', (j, n) => P(j).bot || (S.todo ??= []).push({ p: j, k: 'look', n, w: 'surveil', then: [], c: EFC() })],
    imp: [
      'Exilar do topo, eu posso jogar',
      (j, n) => {
        for (let k = 0; k < n; k++) {
          const id = P(j).lib.at(-1);
          if (id) {
            move(id, j, 'ex');
            if (C(id)) C(id).pb = { i: S.view, u: 'x', t: S.turn, any: 1 };
          }
        }
      },
    ],
    impx: [
      'Exilar do topo',
      (j, n) => {
        for (let k = 0; k < n; k++) if (P(j).lib.length) move(P(j).lib.at(-1), j, 'ex');
      },
    ],
    shuf: ['Embaralhar o grimório', (j) => void shuffle(P(j).lib)],
    wheel: [
      'Descartar a mão e comprar',
      (j, n) => {
        [...P(j).hand].forEach((h) => move(h, j, 'gy'));
        draw(j, n);
      },
    ],
    hgl: [
      'Mão e cemitério no grimório',
      (j) => {
        [...P(j).hand, ...P(j).gy].forEach((h) => move(h, j, 'lib'));
        shuffle(P(j).lib);
      },
    ],
    gyl: [
      'Cemitério no grimório',
      (j) => {
        [...P(j).gy].forEach((h) => move(h, j, 'lib'));
        shuffle(P(j).lib);
      },
    ],
    gyx: ['Exilar o cemitério', (j) => [...P(j).gy].forEach((h) => move(h, j, 'ex'))],
  },
  'Vida e marcadores': {
    gain: ['Ganhar vida', (j, n) => gain(j, n)],
    lose: ['Perder vida ou sofrer dano', (j, n) => lossL(j, n)],
    setl: [
      'Vida passa a ser',
      (j, n) => {
        P(j).life = n;
      },
    ],
    psn: [
      'Veneno +',
      (j, n) => {
        P(j).poison = (P(j).poison || 0) + n;
      },
    ],
    psn0: [
      'Veneno −',
      (j, n) => {
        P(j).poison = Math.max(0, (P(j).poison || 0) - n);
      },
    ],
    en: [
      'Energia +',
      (j, n) => {
        P(j).en = (P(j).en || 0) + n;
      },
    ],
    en0: [
      'Energia −',
      (j, n) => {
        P(j).en = Math.max(0, (P(j).en || 0) - n);
      },
    ],
    xp: [
      'Experiência +',
      (j, n) => {
        P(j).xp = (P(j).xp || 0) + n;
      },
    ],
    swap: ['Trocar a vida entre dois', null],
  },
  Sacrificar: Object.fromEntries(
    [
      ['creature', 'criatura'],
      ['permanent', 'permanente'],
      ['land', 'terreno'],
      ['artifact', 'artefato'],
      ['enchantment', 'encantamento'],
      ['token', 'ficha'],
    ].map(([f, t]) => [
      's_' + f,
      [
        'Sacrificar ' + t,
        (j, n) => {
          for (let k = 0; k < n; k++) sacN(j, f, EFC());
        },
      ],
    ]),
  ),
  'Títulos e turno': {
    mon: [
      'Vira o monarca',
      (j) => {
        S.mon = j;
      },
    ],
    ini: ['Toma a iniciativa', (j) => mark(j, 'Iniciativa', 1)],
    city: ['Bênção da cidade', (j) => mark(j, 'Bênção da cidade')],
    ring: ['Anel o tenta', (j) => mark(j, 'Anel')],
    xt: [
      'Turno extra',
      (j) => {
        if (j === S.act) S.xt = (S.xt || 0) + 1;
        else {
          P(j).xtn = (P(j).xtn || 0) + 1;
        }
      },
    ],
    skip: [
      'Pula o próximo turno',
      (j) => {
        P(j).sk = (P(j).sk || 0) + 1;
      },
    ],
    xl: [
      'Baixar terreno extra',
      (j, n) => {
        P(j).xl = (P(j).xl || 0) + n;
      },
    ],
    ut: [
      'Desvirar tudo',
      (j) =>
        P(j).bf.forEach((b) => {
          C(b).tap = false;
        }),
    ],
    tpa: [
      'Virar tudo',
      (j) =>
        P(j).bf.forEach((b) => {
          C(b).tap = true;
        }),
    ],
  },
};
function mark(j, t, uniq) {
  if (uniq)
    S.pl.forEach((p) => {
      if (p.bd) p.bd = p.bd.filter((x) => x !== t);
    });
  const b = (P(j).bd ??= []);
  if (!b.includes(t)) b.push(t);
}
const ctrAll = (b, f) => {
  if (b.pp) b.pp = f(b.pp);
  if (b.ct) b.ct = f(b.ct);
};
const CA = {
  Remover: {
    destroy: ['Destruir', (id) => one(id, { k: 'destroy' })],
    exile: ['Exilar', (id) => one(id, { k: 'exile' })],
    sac: ['Sacrificar', (id) => sacf(id)],
    die: ['Pôr no cemitério, mesmo indestrutível', (id) => move(id, where(id)[0], 'gy')],
    bounce: ['Devolver para a mão', (id) => one(id, { k: 'bounce' })],
    top: ['Topo do grimório', (id) => one(id, { k: 'totop' })],
    bot: ['Fundo do grimório', (id) => one(id, { k: 'tobot' })],
    shfl: [
      'Embaralhar no grimório',
      (id) => {
        const o = C(id).o;
        move(id, o, 'lib');
        shuffle(P(o).lib);
      },
    ],
    hold: [
      'Exilar até a fonte sair',
      (id) => {
        const s = C(C(S.stack.at(-1))?.src);
        move(id, where(id)[0], 'ex');
        if (s && C(id)) (s.holds ??= []).push(id);
      },
    ],
    blink: ['Exilar e devolver agora', (id) => one(id, { k: 'blink' })],
    blinke: ['Exilar e devolver no fim do turno', (id) => one(id, { k: 'blink', end: 1 })],
    dmg: ['Causar dano', (id, n) => hurt(id, n, EFC())],
  },
  'Virar e mover': {
    tap: [
      'Virar',
      (id) => {
        C(id).tap = true;
      },
    ],
    untap: [
      'Desvirar',
      (id) => {
        C(id).tap = false;
      },
    ],
    stun: [
      'Atordoar',
      (id, n) => {
        C(id).stun = (C(id).stun || 0) + n;
      },
    ],
    phase: [
      'Sair de fase',
      (id) => {
        const w = where(id);
        pull(id);
        (P(w[0]).ph ??= []).push(id);
      },
    ],
    flip: [
      'Virar a face ou transformar',
      (id) => {
        C(id).f = C(id).f ? 0 : 1;
      },
    ],
    cmd: [
      'Para a zona de comando',
      (id) => {
        const c = C(id);
        if (c.cmd) move(id, c.o, 'cmd');
      },
    ],
  },
  Marcadores: {
    p1: [
      '+1/+1',
      (id, n) => {
        C(id).pp = (C(id).pp || 0) + n;
      },
    ],
    m1: [
      '−1/−1 (tira +1/+1)',
      (id, n) => {
        C(id).pp = (C(id).pp || 0) - n;
      },
    ],
    c1: [
      'Outro marcador +',
      (id, n) => {
        C(id).ct = (C(id).ct || 0) + n;
      },
    ],
    c0: [
      'Outro marcador −',
      (id, n) => {
        const b = C(id);
        b.ct = Math.max(0, (b.ct || 0) - n);
        b.lu ??= -1;
      },
    ],
    dbl: ['Dobrar os marcadores', (id) => ctrAll(C(id), (x) => x * 2)],
    ctz: [
      'Tirar todos os marcadores',
      (id) => {
        const b = C(id);
        delete b.pp;
        delete b.ct;
        delete b.kwc;
        delete b.stun;
      },
    ],
  },
  Modificar: {
    pu: [
      '+N/+N até o fim do turno',
      (id, n) => {
        C(id).eot = addE(C(id).eot, n, n, []);
      },
    ],
    pu0: [
      '+N/+0 até o fim do turno',
      (id, n) => {
        C(id).eot = addE(C(id).eot, n, 0, []);
      },
    ],
    pu1: [
      '+0/+N até o fim do turno',
      (id, n) => {
        C(id).eot = addE(C(id).eot, 0, n, []);
      },
    ],
    pd: [
      '−N/−N até o fim do turno',
      (id, n) => {
        C(id).eot = addE(C(id).eot, -n, -n, []);
      },
    ],
    pd0: [
      '−N/−0 até o fim do turno',
      (id, n) => {
        C(id).eot = addE(C(id).eot, -n, 0, []);
      },
    ],
    kw: ['Dar habilidade ou proteção', null],
    setpt: ['Definir poder e resistência', null],
    mute: [
      'Perder todas as habilidades',
      (id) => {
        C(id).mut = { ...C(id).mut, x: 1 };
      },
    ],
    ty: ['Ganhar um tipo', null],
    an: [
      'Vira criatura até o fim do turno',
      (id) => {
        C(id).an = true;
      },
    ],
    undo: [
      'Desfazer modificações',
      (id) => {
        const b = C(id);
        delete b.mut;
        delete b.np;
        delete b.eot;
        delete b.kwc;
        delete b.an;
      },
    ],
  },
  'Controle e cópia': {
    take: ['Eu tomo o controle', (id) => take(id, S.view)],
    taket: [
      'Controlar até o fim do turno',
      (id) => {
        const w = where(id);
        take(id, S.view);
        const b = C(id);
        b.back = w[0];
        b.tap = false;
        b.eot = addE(b.eot, 0, 0, ['Haste']);
      },
    ],
    give: ['Dar o controle a um jogador', null],
    own: ['Devolver aos donos', (id) => take(id, C(id).o)],
    copy: [
      'Criar ficha igual',
      (id, n) => {
        for (let k = 0; k < n; k++) tokenIn(S.view, { d: C(id).d, k: C(id).k });
      },
    ],
    att: ['Anexar em uma criatura', null],
    unatt: [
      'Desanexar',
      (id) => {
        delete C(id).at;
      },
    ],
  },
  Combate: {
    fight: ['Lutar com outra', null],
    goad: [
      'Incitar',
      (id) => {
        C(id).goad = S.view;
      },
    ],
    ain: ['Entra atacando um jogador', null],
    aout: [
      'Remover do combate',
      (id) => {
        delete S.att[id];
        if (S.pend?.bl) delete S.pend.bl[id];
      },
    ],
    nob: [
      'Não pode bloquear neste turno',
      (id) => {
        C(id).eot = addE(C(id).eot, 0, 0, ['NoBlock']);
      },
    ],
    noa: [
      'Não pode atacar neste turno',
      (id) => {
        C(id).eot = addE(C(id).eot, 0, 0, ['Defender']);
      },
    ],
    unb: [
      'Não pode ser bloqueada neste turno',
      (id) => {
        C(id).eot = addE(C(id).eot, 0, 0, ['Unblockable']);
      },
    ],
  },
};
/* sugestões lidas do texto */
const SG = [
  [/\bdraws?\b/i, 'p:draw'],
  [/discards?/i, 'p:disc'],
  [/\bmills?\b/i, 'p:mill'],
  [/\bscry/i, 'p:scry'],
  [/surveil/i, 'p:surv'],
  [/gains? .{0,12}life|life equal/i, 'p:gain'],
  [/loses? .{0,14}life|damage to (?:each|target|that|any) ?(?:opponent|player|target)?/i, 'p:lose'],
  [/sacrifices?/i, 'p:s_creature'],
  [/poison/i, 'p:psn'],
  [/\{E\}|energy/i, 'p:en'],
  [/experience/i, 'p:xp'],
  [/monarch/i, 'p:mon'],
  [/extra turn/i, 'p:xt'],
  [/exiles? the top|exile cards from the top/i, 'p:imp'],
  [/shuffle/i, 'p:shuf'],
  [/\bdestroy/i, 'c:destroy'],
  [/exile (?:target|up to|each|all|another|that|it)/i, 'c:exile'],
  [/return .{0,60}to (?:its|their) owner/i, 'c:bounce'],
  [/\buntap/i, 'c:untap'],
  [/\btap (?:target|up|all|that|each|it)/i, 'c:tap'],
  [/\+1\/\+1 counter/i, 'c:p1'],
  [/-1\/-1 counter/i, 'c:m1'],
  [/(?!.*1\/.1 counter)counters? on/i, 'c:c1'],
  [/gets? \+/i, 'c:pu'],
  [/gets? -/i, 'c:pd'],
  [
    /\b(?:gains?|have|has) (?:flying|trample|haste|indestructible|hexproof|protection|lifelink|vigilance|menace|deathtouch|first|double|reach)/i,
    'c:kw',
  ],
  [/gains? control|control of/i, 'c:take'],
  [/copy of|cop(?:y|ies)/i, 'c:copy'],
  [/fights?/i, 'c:fight'],
  [/goad/i, 'c:goad'],
  [/attach/i, 'c:att'],
  [/damage to .{0,30}creature|damage to any target/i, 'c:dmg'],
  [/phases? out/i, 'c:phase'],
  [/becomes? (?:a|an) |base power/i, 'c:setpt'],
  [/\btoken/i, 't:'],
  [/search (?:your|their) library/i, 'z:lib'],
  [/from (?:your|a|their|an opponent's|that player's) graveyard|in (?:your|a) graveyard/i, 'z:gy'],
  [/from exile|exiled with/i, 'z:ex'],
  [/from (?:your|their) hand/i, 'z:hand'],
  [/look at the top|reveal (?:cards from )?the top/i, 'z:top'],
  [/additional combat/i, 'x:xc'],
  [/counter (?:target|that|it)/i, 'x:pilha'],
  [/\badd \{|\badd (?:one|two|three|that)/i, 'x:mana'],
];
const paG = (k) =>
    Object.values(PA)
      .map((g) => g[k])
      .find(Boolean),
  caG = (k) =>
    Object.values(CA)
      .map((g) => g[k])
      .find(Boolean),
  ZT = {
    lib: 'Procurar no grimório',
    top: 'Ver cartas do topo',
    gy: 'Pegar do cemitério',
    ex: 'Pegar do exílio',
    hand: 'Pegar da mão',
    cmd: 'Pegar da zona de comando',
  };
const tb = (a, t, c = '') => `<button data-do="t" data-a="${a}" class="${c}">${t}</button>`,
  sgB = (a) => {
    const [g, k] = [a[0], a.slice(2)];
    return tb(
      a,
      g === 'p'
        ? paG(k)[0]
        : g === 'c'
          ? caG(k)[0]
          : g === 'z'
            ? ZT[k]
            : g === 't'
              ? 'Criar ficha'
              : k === 'xc'
                ? 'Fase de combate extra'
                : k === 'mana'
                  ? 'Adicionar mana'
                  : 'Anular ou copiar na pilha',
    );
  };
function tools() {
  if (!S || S.mull) return;
  const v = S.view,
    c = S.stack.length ? C(S.stack.at(-1)) : null,
    sid = S.stack.at(-1) || null;
  QT.who = (QT.who || [v]).filter((j) => !P(j).out);
  if (!QT.who.length) QT.who = [v];
  if (QT.sid !== sid) {
    QT.sid = sid;
    QT.ok = {};
    QT.cat = c ? 'ef' : QT.cat;
  }
  if (!c && QT.cat === 'ef') QT.cat = 'pl';
  const T = [
    ...(c ? [['ef', 'Este efeito']] : []),
    ['pl', 'Jogadores'],
    ['ca', 'Cartas na mesa'],
    ['mv', 'Buscar e mover'],
    ['tk', 'Fichas'],
    ['st', 'Pilha e turno'],
  ];
  let h = '';
  const who = `<div class="tw"><span>Quem:</span>${S.pl.map((p, j) => (p.out ? '' : tb('w:' + j, esc(p.name) + (j === v && p.name !== 'Você' ? ' (você)' : ''), QT.who.includes(j) ? 'on' : ''))).join('')}${tb('w:o', 'Cada oponente')}${tb('w:a', 'Todos')}</div>`;
  const qt = `<div class="tw"><span>Quantidade:</span>${tb('n:-5', '−5')}${tb('n:-1', '−1')}<b class="tq">${QT.n}</b>${tb('n:1', '+1')}${tb('n:5', '+5')}${tb('n:x', 'Digitar')}</div>`;
  const grp = (o, g) =>
    `<input id="tqs" class="tqs" placeholder="Procurar uma ação" aria-label="Procurar uma ação">` +
    Object.entries(o)
      .map(([t, l]) =>
        acc(
          t,
          t,
          `<div class="tg">${Object.entries(l)
            .map(([k, [n]]) => tb(g + ':' + k, n))
            .join('')}</div>`,
          Object.keys(l).length,
        ),
      )
      .join('');
  if (QT.cat === 'ef' && c) {
    const tx = fxText(c) || clean(D(c)),
      md = modal(tx),
      pr = md ? md.l : sents(tx);
    h = `${md ? `<p>Escolha ${md.n > 1 ? 'os modos' : 'um modo'} e aplique.</p>` : ''}${qt}${pr
      .map((x, k) => {
        const pl = plan(x),
          s = [...new Set(SG.filter(([r]) => r.test(x)).map((z) => z[1]))].slice(0, 8);
        return `<div class="tp ${QT.ok[k] ? 'ok' : ''}"><p>${esc(x.replace(/~/g, D(c).n))}</p><div class="tg">${pl ? tb('e:' + k, QT.ok[k] ? 'Aplicar de novo' : 'Aplicar esta parte', 'go') : ''}${!pl || QT.ok[k] ? s.map(sgB).join('') || '<small>Use as outras abas para aplicar.</small>' : ''}${QT.ok[k] ? '' : tb('k:' + k, 'Marcar como feita')}</div></div>`;
      })
      .join('')}`;
  } else if (QT.cat === 'pl') h = who + qt + grp(PA, 'p');
  else if (QT.cat === 'ca') h = qt + '<p>Escolha a ação e depois marque as cartas.</p>' + grp(CA, 'c');
  else if (QT.cat === 'mv')
    h =
      who +
      qt +
      `<p>Escolha de onde a carta sai. Depois marque as cartas e diga para onde vão: mão, campo, topo, cemitério, exílio ou conjurar.</p><div class="tg">${Object.entries(
        ZT,
      )
        .map(([k, t]) => tb('z:' + k, k === 'top' ? `Ver ${QT.n} do topo` : t))
        .join('')}</div>`;
  else if (QT.cat === 'tk')
    h =
      who +
      qt +
      `<div class="tw"><span>Entra:</span>${tb('f:tap', 'virada', QT.tap ? 'on' : '')}${tb('f:atk', 'atacando', QT.atk ? 'on' : '')}</div>${acc('td', 'Fichas do deck', `<div id="tkd">${tkDeck()}</div>`)}${acc('tr', 'Rápidas', `<div class="tg">${TP.map((t, k) => tb('u:' + k, t.l)).join('')}</div>`)}${acc('tq', 'Procurar qualquer ficha', `<div class="tw"><input id="tks" placeholder="Nome em inglês, ex.: Dragon" value="${esc(QT.q || '')}">${tb('q:', 'Procurar', 'go')}</div><div class="grid" id="tkr">${(QT.res || []).map((d, k) => tkCard(d, 'r:' + k)).join('')}</div>`)}${acc('tz', 'Criar do zero', `<div class="opts"><label>Nome<input id="xn" value="Ficha"></label><label>Poder/resistência (vazio se não for criatura)<input id="xp" value="1/1"></label><label>Tipo<select id="xt"><option>Creature</option><option>Artifact Creature</option><option>Enchantment Creature</option><option>Artifact</option><option>Enchantment</option><option>Land</option></select></label><label>Habilidades, em inglês<input id="xk" placeholder="Flying, Haste"></label></div><div class="tg">${tb('m:', 'Criar esta ficha', 'go')}</div>`)}`;
  else
    h = `${
      S.stack.length
        ? `<h3>Pilha</h3>${[...S.stack]
            .reverse()
            .map(
              (x) =>
                `<div class="tp"><p><strong>${esc(D(C(x)).n)}</strong>, de ${esc(P(C(x).by).name)}${C(x).tr ? ': ' + esc(pretty(C(x))) : ''}</p><div class="tg">${tb('s:a' + x, C(x).tr ? 'Anular ou retirar' : 'Anular')}${C(x).tr ? '' : tb('s:h' + x, 'Devolver para a mão') + tb('s:x' + x, 'Exilar')}${tb('s:c' + x, 'Copiar')}${tb('s:t' + x, 'Mudar o alvo')}</div></div>`,
            )
            .join('')}`
        : '<p>A pilha está vazia.</p>'
    }${qt}${acc('sm', 'Adicionar mana', `<div class="tg">${MC.map((k) => tb('g:' + k, `${MN[k]}${pool(v)[k] ? ' (' + pool(v)[k] + ')' : ''}`)).join('')}</div>`)}${acc('sf', 'Turno e fases', `<div class="tg">${tb('x:xc', 'Fase de combate extra')}${tb('x:fog', 'Prevenir o dano de combate')}${tb('x:ph0', 'Ir para a principal 1')}${tb('x:ph1', 'Ir para o combate')}${tb('x:ph2', 'Ir para a principal 2')}${tb('x:endt', 'Encerrar o turno agora')}${tb('x:day', S.dn === 'Dia' ? 'Vira noite' : 'Vira dia')}</div>`)}${acc('sd', 'Dados e sorteio', `<div class="tg">${[4, 6, 8, 10, 12, 20].map((n) => tb('x:d' + n, 'd' + n)).join('')}${tb('x:dn', `Dado de ${QT.n} lados`)}${tb('x:coin', 'Moeda')}${tb('x:rp', 'Jogador ao acaso')}${tb('x:ro', 'Oponente ao acaso')}</div>`)}`;
  const can = c && (c.by === v || (!NET && !P(c.by).bot)) && !waiting().length,
    y = $('dlg').open && $('dlg').querySelector('.tt') && QT.last === QT.cat ? $('dlg').scrollTop : 0;
  QT.last = QT.cat;
  dlg(
    `<div class="tt">${T.map(([k, t]) => tb('cat:' + k, t, QT.cat === k ? 'on' : '')).join('')}</div>${c ? `<p class="tn"><strong>${esc(D(c).n)}</strong>${QT.cat === 'ef' ? '' : ': ' + esc((pretty({ ...c, x: fxText(c) }) || '').slice(0, 180))}</p>` : ''}${QT.msg ? `<p class="tm" role="status">${esc(QT.msg)}</p>` : ''}${h}<div class="acts">${can ? tb('done', 'Pronto, tirar da pilha', 'go') : ''}<button data-do="undo2" ${undo.length ? '' : 'disabled'}>Desfazer</button>${closeB}</div>`,
  );
  $('dlg').scrollTop = y;
  QT.msg = '';
  accUI();
  const q = $('tks');
  if (q)
    q.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        DO.t('q:');
      }
    };
}
DO.undo2 = () => {
  if (!undo.length) return;
  S = JSON.parse(undo.pop());
  draw_();
  QT.msg = 'Última ação desfeita.';
  tools();
};
/* volta para a ferramenta quando as escolhas pendentes acabarem */
async function tback(msg) {
  if (msg) QT.msg = msg;
  if (S?.todo?.length) {
    if ($('dlg').open) $('dlg').close();
    for (let k = 0; k < 2400 && S?.todo?.length; k++) await new Promise((r) => setTimeout(r, 120));
    await new Promise((r) => setTimeout(r, 150));
  }
  if (S && !S.over && !$('game').hidden) tools();
}
const tact = (msg, f) => {
  act(() => {
    f();
    say(`${P(S.view).name}, à mão: ${msg}`);
  });
  return tback('Feito: ' + msg);
};
let pmS = new Set(),
  pmR = null;
function pickMany(t, sub, groups, srch) {
  pmS = new Set();
  return new Promise((ok) => {
    pmR = ok;
    dlg(
      `<h2>${esc(t)}</h2><p>${esc(sub)}</p>${srch ? '<input id="pmq" placeholder="Filtrar pelo nome ou tipo">' : ''}${groups.map(([n, l], g) => (l.length ? `<div class="pmh"><strong>${esc(n)}</strong><button data-do="pmall" data-a="${g}:">Marcar todas</button>${l.some((id) => is(C(id), 'Creature')) && l.some((id) => !is(C(id), 'Creature')) ? `<button data-do="pmall" data-a="${g}:c">Só criaturas</button>` : ''}</div><div class="grid" data-g="${g}">${l.map((id) => `<button class="pk" data-do="pm" data-a="${id}" data-f="${esc((D(C(id)).n + ' ' + D(C(id)).t).toLowerCase())}" data-cr="${is(C(id), 'Creature') ? 1 : ''}" aria-pressed="false" aria-label="${esc(D(C(id)).n)}">${cardH(id, { still: 1, bf: where(id)?.[1] === 'bf' })}<span>${esc(D(C(id)).n)}</span></button>`).join('')}</div>` : '')).join('') || '<p>Nenhuma carta aqui.</p>'}<div class="acts"><button class="go" data-do="pmok" id="pmok" disabled>Confirmar</button>${closeB}</div>`,
    );
    const q = $('pmq');
    if (q)
      q.oninput = () => {
        const x = q.value.trim().toLowerCase();
        $('dlg')
          .querySelectorAll('.pk')
          .forEach((b) => (b.hidden = !!x && !b.dataset.f.includes(x)));
      };
    const h = () => {
      if ($('dlg').open) return;
      $('dlg').removeEventListener('close', h);
      if (pmR === ok) {
        pmR = null;
        ok(null);
      }
    };
    $('dlg').addEventListener('close', h);
  });
}
const pmU = () => {
  $('dlg')
    .querySelectorAll('.pk')
    .forEach((b) => {
      const o = pmS.has(b.dataset.a);
      b.classList.toggle('on', o);
      b.setAttribute('aria-pressed', o);
    });
  const k = $('pmok');
  k.disabled = !pmS.size;
  k.textContent = pmS.size ? `Confirmar (${pmS.size})` : 'Confirmar';
};
DO.pm = (a) => {
  pmS.has(a) ? pmS.delete(a) : pmS.add(a);
  pmU();
};
DO.pmall = (a) => {
  const [g, t] = a.split(':'),
    l = [...$('dlg').querySelectorAll(`[data-g="${g}"] .pk`)]
      .filter((b) => !b.hidden && (!t || b.dataset.cr))
      .map((b) => b.dataset.a),
    all = l.every((x) => pmS.has(x));
  l.forEach((x) => (all ? pmS.delete(x) : pmS.add(x)));
  pmU();
};
DO.pmok = () => {
  const r = pmR;
  pmR = null;
  const l = [...pmS];
  $('dlg').close();
  r?.(l);
};
const bfG = (f) => {
  const v = S.view;
  return S.pl
    .map((_, k) => (v + k) % S.pl.length)
    .filter((j) => !P(j).out)
    .map((j) => [j === v ? 'Suas cartas' : 'De ' + P(j).name, P(j).bf.filter((id) => !f || f(C(id)))]);
};
const askP = (t, inc) =>
  ask(
    t,
    'Escolha o jogador.',
    S.pl.map((p, j) => ({ l: p.name, v: 'p' + j, j })).filter((x) => !P(x.j).out && (inc || x.j !== S.view)),
  ).then((x) => (x == null ? null : +x[1]));
async function caRun(k) {
  const [lab, fn] = caG(k),
    n = QT.n,
    v = S.view,
    names = (l) => l.map((id) => D(C(id)).n).join(', ');
  const l = await pickMany(
    lab,
    k === 'fight'
      ? 'Marque as duas criaturas que lutam.'
      : k === 'att'
        ? 'Marque o equipamento ou a aura.'
        : 'Marque uma ou mais cartas.',
    bfG(),
  );
  if (!l) return tback();
  const nm = names(l);
  if (k === 'kw') {
    const K = [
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
        'Defender',
        'Unblockable',
        'NoBlock',
        'Shield',
        'Protection from white',
        'Protection from blue',
        'Protection from black',
        'Protection from red',
        'Protection from green',
        'Protection from everything',
      ],
      w = await ask(
        lab,
        nm,
        K.map((x) => ({ l: kwPt(x), v: x })),
      );
    if (w == null) return tback();
    const d = await ask(kwPt(w), 'Por quanto tempo?', [
      { l: 'Até o fim do turno', v: 1, go: 1 },
      { l: 'Fica na carta', v: 2 },
    ]);
    if (d == null) return tback();
    return tact(`${kwPt(w)} em ${nm}`, () =>
      l.forEach((id) => {
        const c = C(id);
        if (d === 1) c.eot = addE(c.eot, 0, 0, [w]);
        else if (!(c.kwc || []).includes(w)) (c.kwc ??= []).push(w);
      }),
    );
  }
  if (k === 'setpt') {
    const x = await askText(lab, 'Digite como 4/4.');
    if (!/^\d+\/\d+$/.test(x || '')) return tback(x ? 'Digite no formato 4/4.' : '');
    const d = await ask(x, 'Por quanto tempo?', [
      { l: 'Até o fim do turno', v: 1, go: 1 },
      { l: 'Fica na carta', v: 2 },
    ]);
    if (d == null) return tback();
    return tact(`${nm} passa a ser ${x}`, () =>
      l.forEach((id) => {
        const c = C(id);
        c.np = x;
        if (d === 1) c.npe = 1;
        if (!is(c, 'Creature')) c.an = true;
      }),
    );
  }
  if (k === 'ty') {
    const x = await askText(lab, 'Tipo em inglês, ex.: Zombie, Artifact.');
    if (!x) return tback();
    return tact(`${nm} agora também é ${x}`, () =>
      l.forEach((id) => {
        const m = C(id).mut || {};
        C(id).mut = { ...m, ty: ((m.ty || '') + ' ' + x).trim() };
      }),
    );
  }
  if (k === 'give' || k === 'ain') {
    const j = await askP(k === 'give' ? 'Quem fica com ela?' : 'Ataca quem?', k === 'give');
    if (j == null) return tback();
    return tact(k === 'give' ? `${P(j).name} controla ${nm}` : `${nm} ataca ${P(j).name}`, () =>
      l.forEach((id) => {
        if (k === 'give') take(id, j);
        else {
          S.att ??= {};
          S.att[id] = j;
          C(id).tap = true;
        }
      }),
    );
  }
  if (k === 'fight') {
    if (l.length !== 2) return tback('Marque exatamente duas criaturas.');
    return tact(`${nm} lutam`, () => doStep(v, EFC(), { k: 'bite', fight: 1 }, l));
  }
  if (k === 'att') {
    const t = await pickMany(
      'Anexar em quê?',
      'Marque a criatura.',
      bfG((c) => is(c, 'Creature')),
    );
    if (!t) return tback();
    return tact(`${nm} em ${D(C(t[0])).n}`, () =>
      l.forEach((id) => {
        C(id).at = t[0];
      }),
    );
  }
  const hasN = /^(dmg|stun|p1|m1|c1|c0|pu|pu0|pu1|pd|pd0|copy)$/.test(k);
  return tact(`${lab}${hasN ? ` (${n})` : ''}: ${nm}`, () => {
    S.evn = (S.evn || 0) + 1;
    for (const id of l) if (C(id) && where(id)?.[1] === 'bf') fn(id, n);
  });
}
async function mvRun(z) {
  const n = QT.n,
    v = S.view,
    W = [...QT.who],
    top = z === 'top',
    zz = top ? 'lib' : z;
  const g = W.map((j) => [
    (j === v ? 'Seu ' : '') + ZN[zz] + (j === v ? '' : ' de ' + P(j).name),
    (() => {
      const l = [...P(j)[zz]].reverse();
      return top ? l.slice(0, n) : zz === 'lib' ? l.sort((a, b) => D(C(a)).n.localeCompare(D(C(b)).n)) : l;
    })(),
  ]);
  if (NET && (zz === 'lib' || zz === 'hand') && W.some((j) => j !== v))
    act(() =>
      say(
        `${P(v).name} olhou ${zz === 'hand' ? 'a mão' : 'o grimório'} de ${W.filter((j) => j !== v)
          .map((j) => P(j).name)
          .join(', ')}`,
      ),
    );
  const l = await pickMany(top ? `As ${n} do topo` : ZT[z], 'Marque as cartas que vão sair daqui.', g, zz === 'lib' && !top);
  if (!l) {
    if (zz === 'lib' && !top) act(() => W.forEach((j) => shuffle(P(j).lib)));
    return tback(zz === 'lib' && !top ? 'Grimório embaralhado.' : '');
  }
  const d = await ask(
    'Para onde?',
    l.map((id) => D(C(id)).n).join(', '),
    [
      ['hand', 'Mão do dono'],
      ['bf', 'Meu campo'],
      ['bft', 'Meu campo, virada'],
      ['bfo', 'Campo do dono'],
      ['gy', 'Cemitério'],
      ['ex', 'Exílio'],
      ['pb', 'Exílio, e eu posso jogar'],
      ['free', 'Conjurar sem pagar'],
      ['top', 'Topo do grimório'],
      ['bot', 'Fundo do grimório'],
      ['shf', 'Embaralhar no grimório'],
      ['cmd', 'Zona de comando'],
    ].map(([k, t]) => ({ l: t, v: k })),
  );
  if (d == null) return tback();
  const nm = zz === 'lib' && /^(hand|top|bot|shf)$/.test(d) ? l.length + ' carta(s)' : l.map((id) => D(C(id)).n).join(', '),
    DT = {
      hand: 'para a mão',
      bf: 'para o campo',
      bft: 'para o campo, virada',
      bfo: 'para o campo do dono',
      gy: 'para o cemitério',
      ex: 'para o exílio',
      pb: 'para o exílio, podendo jogar',
      free: 'conjurada sem pagar',
      top: 'para o topo',
      bot: 'para o fundo',
      shf: 'embaralhada no grimório',
      cmd: 'para o comando',
    }[d];
  return tact(`${nm} ${DT}`, () => {
    if (zz === 'lib' && !top) W.forEach((j) => shuffle(P(j).lib));
    S.evn = (S.evn || 0) + 1;
    for (const id of l) {
      const c = C(id);
      if (!c) continue;
      if (d === 'free') is(c, 'Land') ? move(id, v, 'bf') : cast(v, id, true);
      else if (d[0] === 'b' && d !== 'bot') {
        move(id, d === 'bfo' ? c.o : v, 'bf');
        if (d === 'bft' && C(id)) C(id).tap = true;
      } else if (d === 'pb') {
        if (where(id)?.[1] !== 'ex') move(id, c.o, 'ex');
        if (C(id)) C(id).pb = { i: v, u: 'x', t: S.turn, any: 1 };
      } else if (d === 'cmd') {
        if (c.cmd) move(id, c.o, 'cmd');
      } else {
        move(id, c.o, d === 'top' || d === 'bot' || d === 'shf' ? 'lib' : d, d === 'bot');
        if (d === 'shf') shuffle(P(c.o).lib);
      }
    }
  });
}
/* fichas: as do seu deck, qualquer uma do Scryfall, rápidas e do zero */
const TP = [
  ['Treasure', 'Tesouro'],
  ['Food', 'Comida'],
  ['Clue', 'Pista'],
  ['Blood', 'Sangue'],
  ['Map', 'Mapa'],
  ['Powerstone', 'Pedra de poder'],
  ['Junk', 'Sucata'],
  ['Mutagen', 'Mutagênico'],
  ['Soldier', 'Soldado 1/1', '1/1'],
  ['Human', 'Humano 1/1', '1/1'],
  ['Spirit', 'Espírito 1/1 voar', '1/1', 'Flying'],
  ['Bird', 'Pássaro 1/1 voar', '1/1', 'Flying'],
  ['Goblin', 'Goblin 1/1', '1/1'],
  ['Elf Warrior', 'Elfo 1/1', '1/1'],
  ['Saproling', 'Saprófita 1/1', '1/1'],
  ['Insect', 'Inseto 1/1', '1/1'],
  ['Rat', 'Rato 1/1', '1/1'],
  ['Thopter', 'Tóptero 1/1 voar', '1/1', 'Flying', 1],
  ['Servo', 'Servo 1/1', '1/1', '', 1],
  ['Zombie', 'Zumbi 2/2', '2/2'],
  ['Cat', 'Gato 2/2', '2/2'],
  ['Wolf', 'Lobo 2/2', '2/2'],
  ['Bear', 'Urso 2/2', '2/2'],
  ['Knight', 'Cavaleiro 2/2 vigilância', '2/2', 'Vigilance'],
  ['Beast', 'Besta 3/3', '3/3'],
  ['Elephant', 'Elefante 3/3', '3/3'],
  ['Angel', 'Anjo 4/4 voar', '4/4', 'Flying'],
  ['Demon', 'Demônio 5/5 voar', '5/5', 'Flying'],
  ['Dragon', 'Dragão 5/5 voar', '5/5', 'Flying'],
].map(([n, l, p, k, art]) => ({ n, l, p: p || '', kw: k ? [k] : [], art }));
const TF = new Map(),
  tkCard = (d, a) =>
    `<button class="pk" data-do="t" data-a="${a}" aria-label="${esc(d.n)}"><div class="card" style="--c:#9aa0a6"><div class="tx"><b>${esc(d.n)}</b><i>${esc(d.p || '')}</i></div>${d.i ? `<img src="${esc(d.i)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</div><span>${esc(d.n)}${d.p ? ' ' + esc(d.p) : ''}</span></button>`;
function tkDeck() {
  const m = new Map();
  for (const j of QT.who)
    for (const id in S.cards) {
      const c = C(id);
      if (c.o !== j || c.tok || c.tr) continue;
      const b = DB[c.k];
      for (const t of [...(b?.tk || []), ...(b?.b?.tk || [])]) m.set(t[1], t[0]);
    }
  const l = [...m].sort((a, b) => a[1].localeCompare(b[1]));
  return l.length
    ? `<div class="grid">${l.map(([id, n]) => tkCard({ n, i: tkU(id) }, 'i:' + id)).join('')}</div>`
    : '<p>As fichas do deck aparecem aqui nas partidas começadas a partir de agora.</p>';
}
const tkFace = (c) => {
  const f = c.card_faces?.[0],
    d = f ? face(f, c) : face(c, c);
  d.kw = c.keywords || [];
  if (!/Token/.test(d.t)) d.t = 'Token ' + d.t;
  if (/^(Treasure|Gold)$/.test(d.n)) d.pr = 'WUBRG';
  return d;
};
const tkPut = (d, o) => {
  const W = [...QT.who],
    n = QT.n,
    z = foes(S.view)[0];
  return tact(`${n}× ficha ${d?.n || o.n} para ${W.map((j) => P(j).name).join(', ')}`, () => {
    for (const j of W)
      for (let k = 0; k < Math.min(n, 100); k++) {
        const id = tokenIn(j, d ? { d: { ...d } } : o);
        if (!C(id)) continue;
        if (QT.tap || QT.atk) C(id).tap = true;
        if (QT.atk && S.ph === 1 && j === S.act) {
          S.att ??= {};
          S.att[id] = tgt >= 0 ? tgt : z;
        }
      }
  });
};
async function tkGet(id) {
  if (TF.has(id)) return TF.get(id);
  const r = await fetch('https://api.scryfall.com/cards/' + encodeURIComponent(id));
  if (!r.ok) throw 0;
  const d = tkFace(await r.json());
  TF.set(id, d);
  return d;
}
DO.quick = DO.tools = () => tools();
DO.t = async (a) => {
  if (!S) return;
  const i = a.indexOf(':'),
    g = i < 0 ? a : a.slice(0, i),
    k = i < 0 ? '' : a.slice(i + 1),
    v = S.view,
    n = QT.n;
  if (g === 'cat') {
    QT.cat = k;
    return tools();
  }
  if (g === 'n') {
    if (k === 'x') {
      const x = await ask(
        'Quantidade',
        'Escolha ou use +5.',
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 15, 20, 25, 30, 40, 50, 99].map((z) => ({ l: String(z), v: z })),
      );
      if (x != null) QT.n = x;
    } else QT.n = Math.max(0, Math.min(999, n + +k));
    return tools();
  }
  if (g === 'w') {
    if (k === 'o') QT.who = foes(v);
    else if (k === 'a') QT.who = S.pl.map((_, j) => j).filter((j) => !P(j).out);
    else {
      const j = +k;
      QT.who = QT.who.includes(j) ? QT.who.filter((x) => x !== j) : [...QT.who, j];
    }
    return tools();
  }
  if (g === 'f') {
    QT[k] = !QT[k];
    return tools();
  }
  if (g === 'k') {
    QT.ok[k] = 1;
    return tools();
  }
  if (g === 'p') {
    const [lab, fn] = paG(k),
      W = [...QT.who];
    if (k === 'swap') {
      if (W.length !== 2) return tback('Marque exatamente dois jogadores.');
      return tact(`${P(W[0]).name} e ${P(W[1]).name} trocaram de vida`, () => {
        [P(W[0]).life, P(W[1]).life] = [P(W[1]).life, P(W[0]).life];
      });
    }
    if (QT.cat !== 'pl') {
      const r = await ask(lab, `Quem? Quantidade: ${n}.`, [
        ...S.pl.map((p, j) => ({ l: p.name, v: [j], j })).filter((x) => !P(x.j).out),
        { l: 'Cada oponente', v: foes(v) },
        { l: 'Todos', v: S.pl.map((_, j) => j).filter((j) => !P(j).out) },
      ]);
      if (r == null) return tback();
      return tact(`${lab} ${n}: ${r.map((j) => P(j).name).join(', ')}`, () => r.forEach((j) => fn(j, n)));
    }
    return tact(
      `${lab}${/^(draw|disc|discr|mill|scry|surv|imp|impx|wheel|gain|lose|setl|psn|psn0|en|en0|xp|xl|s_.*)$/.test(k) ? ' ' + n : ''}: ${W.map((j) => P(j).name).join(', ')}`,
      () => W.forEach((j) => fn(j, n)),
    );
  }
  if (g === 'c') return caRun(k);
  if (g === 'z') return mvRun(k);
  if (g === 'e') {
    const id = S.stack.at(-1),
      c = id && C(id);
    if (!c) return tools();
    const tx = fxText(c) || clean(D(c)),
      md = modal(tx),
      x = (md ? md.l : sents(tx))[+k],
      pl = plan(x),
      ch = await choices(v, c, pl);
    if (ch === null || !C(id)) return tback();
    act(() => {
      if (ch === 'no') return;
      if (pl.pc) spend(v, payM(v, costOf(pl.pc)) || []);
      pl.forEach((s, j) => {
        if (s.must && !ch[j]) return;
        doStep(c.by, C(id), s, ch[j]);
      });
    });
    QT.ok[k] = 1;
    return tback(ch === 'no' ? 'Você não usou esta parte.' : 'Parte aplicada.');
  }
  if (g === 'done') {
    $('dlg').close();
    return act(() => {
      const id = S.stack.at(-1),
        c = C(id);
      if (!c) return false;
      if (c.tr) {
        S.stack.pop();
        delete S.cards[id];
      } else if (/Instant|Sorcery/.test(D(c).t)) {
        const z = c.gone || 'gy';
        delete c.gone;
        move(id, c.o, z);
      } else return resolve();
      S.pass = [];
      say(D(c).n + ' foi aplicada à mão');
    });
  }
  if (g === 'g') return tact(`${n}× mana ${MN[k].toLowerCase()}`, () => addMana(v, k, n));
  if (g === 'i' || g === 'r') {
    try {
      return tkPut(g === 'r' ? QT.res[+k] : await tkGet(k));
    } catch {
      return tback('Não consegui buscar essa ficha. Confira a internet e tente de novo.');
    }
  }
  if (g === 'u') {
    const t = TP[+k];
    return tkPut(null, { n: t.n, p: t.p, kw: t.kw, art: t.art });
  }
  if (g === 'm') {
    const nm = $('xn').value.trim() || 'Ficha',
      p = $('xp').value.trim(),
      ty = $('xt').value,
      kw = $('xk')
        .value.split(',')
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase()),
      cre = /Creature/.test(ty);
    if (cre && !/^\d+\/\d+$/.test(p)) return tback('Digite poder e resistência como 1/1.');
    return tkPut({ n: nm, t: `Token ${ty} — ${nm}`, m: '', v: 0, p: cre ? p : '', kw, pr: '', x: kw.join(', ') });
  }
  if (g === 'q') {
    QT.op = 'tq';
    const q = $('tks').value.trim();
    QT.q = q;
    if (!q) return tools();
    try {
      const r = await fetch(
        'https://api.scryfall.com/cards/search?unique=cards&q=' + encodeURIComponent('t:token ' + q.replace(/["\\]/g, '')),
      );
      QT.res = r.ok ? (await r.json()).data.slice(0, 40).map(tkFace) : [];
      QT.msg = QT.res.length ? '' : 'Nenhuma ficha com esse nome. Use o nome em inglês.';
    } catch {
      QT.msg = 'Sem resposta do Scryfall. Tente de novo.';
    }
    return tools();
  }
  if (g === 's') {
    const o = k[0],
      id = k.slice(1),
      c = C(id);
    if (!c || !S.stack.includes(id)) return tools();
    const nm = D(c).n;
    if (o === 't') {
      const pl = c.pre || plan(fxText(c), true);
      if (!pl?.some(needs)) return tback('A mesa não reconhece alvos nessa carta.');
      const ch = await choices(v, c, pl);
      if (ch == null || ch === 'no') return tback();
      return tact(`novo alvo para ${nm}`, () => {
        C(id).ch = ch;
      });
    }
    return tact({ a: 'anulou ', h: 'devolveu ', x: 'exilou ', c: 'copiou ' }[o] + nm, () => {
      if (o === 'c') {
        const tx = fxText(c);
        if (tx) pushT(C(c.src) || c, v, tx, { t: c.on, n: c.amt }, 1);
        else tokenIn(v, { d: c.d, k: c.k });
        return;
      }
      if (c.tr) {
        S.stack.splice(S.stack.indexOf(id), 1);
        delete S.cards[id];
      } else move(id, c.o, { a: 'gy', h: 'hand', x: 'ex' }[o]);
      S.pass = [];
    });
  }
  if (g === 'x') {
    if (k === 'pilha' || k === 'mana') {
      QT.cat = 'st';
      return tools();
    }
    if (k === 'xc') return tact('fase de combate extra', () => doStep(v, EFC(), { k: 'xc' }));
    if (k === 'fog')
      return tact('dano de combate prevenido', () => {
        S.fog = S.turn;
      });
    if (k === 'day')
      return tact(S.dn === 'Dia' ? 'virou noite' : 'virou dia', () => {
        S.dn = S.dn === 'Dia' ? 'Noite' : 'Dia';
      });
    if (k === 'endt') {
      $('dlg').close();
      return act(() => {
        for (const id of [...S.stack])
          C(id).tr ? (S.stack.splice(S.stack.indexOf(id), 1), delete S.cards[id]) : move(id, C(id).o, 'ex');
        S.att = {};
        S.pend = null;
        endTurn();
      });
    }
    if (/^ph\d$/.test(k))
      return tact('fase ' + PH[+k[2]], () => {
        S.ph = +k[2];
        S.pend = null;
        S.att = {};
        if (S.ph === 1) fire('combat', { p: S.act });
      });
    const R = (m) => (1 + Math.random() * m) | 0,
      res =
        k === 'coin'
          ? 'moeda: ' + (R(2) === 1 ? 'cara' : 'coroa')
          : k === 'rp' || k === 'ro'
            ? (() => {
                const l = k === 'ro' ? foes(v) : S.pl.map((_, j) => j).filter((j) => !P(j).out);
                return 'sorteado: ' + P(l[R(l.length) - 1]).name;
              })()
            : (() => {
                const m = k === 'dn' ? Math.max(2, n) : +k.slice(1);
                return `d${m}: ${R(m)}`;
              })();
    return tact(res, () => {});
  }
};
const MDC = new WeakMap();
function mutD(d, m) {
  let h = MDC.get(d);
  if (!h) MDC.set(d, (h = new Map()));
  const k = (m.x ? 1 : 0) + (m.ty || '');
  let o = h.get(k);
  if (!o)
    h.set(k, (o = { ...d, ...(m.x ? { x: '', kw: [] } : {}), t: d.t + (m.ty ? (/—/.test(d.t) ? ' ' : ' — ') + m.ty : '') }));
  return o;
}
function skipT(i) {
  if (!(P(i).sk > 0)) return false;
  P(i).sk--;
  say(`${P(i).name} pulou o turno`);
  return true;
}
