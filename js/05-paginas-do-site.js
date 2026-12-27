/* ---------- site ---------- */
const PG = [
  ['inicio', 'Início'],
  ['mesa', 'Contra bots'],
  ['online', 'Jogar online'],
  ['decks', 'Decks'],
  ['torneio', 'Torneio'],
  ['contador', 'Contador de vida'],
  ['historico', 'Histórico'],
  ['conta', 'Conta'],
];
let ART = LS.get('art', {}),
  artP = null;
const dname = (k) => (k === 'own' ? 'Lista colada' : (k || '').replace(/^[pm]:/, ''));
const artOf = (n) => ART[key(n || '')]?.a || DB[key(n || '')]?.i?.replace('/normal/', '/art_crop/') || '';
const img = (u) => (u ? `<img src="${esc(u)}" alt="" loading="lazy">` : '');
/* arte e cores dos comandantes: três chamadas, guardadas no navegador */
function arts() {
  return (artP ??= (async () => {
    const need = [...new Set(PD.flatMap((d) => d[2]))].filter((i) => !ART[key(PC[i][0])] || ART[key(PC[i][0])].nau);
    for (let i = 0; i < need.length; i += 75) {
      try {
        const r = await fetch('https://api.scryfall.com/cards/collection', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identifiers: need.slice(i, i + 75).map((x) => (PC[x][1] ? { set: PC[x][1], collector_number: PC[x][2] } : { name: PC[x][0] })),
          }),
        });
        if (!r.ok) throw 0;
        for (const c of (await r.json()).data) {
          const u = (c.image_uris || c.card_faces?.[0].image_uris || {}).art_crop;
          ART[key(c.name.split(' // ')[0])] = { a: safeImg(u), c: (c.color_identity || []).join('') };
        }
      } catch {
        artP = null;
        $('warn').hidden = false;
        return;
      }
      if (i + 75 < need.length) await new Promise((r) => setTimeout(r, 600));
    }
    if (need.length) $('warn').hidden = true;
    LS.set('art', ART);
    if (cur === 'decks') deckGrid();
    else if (cur === 'inicio') PAGE.inicio();
    else if (cur === 'mesa') seats();
  })());
}
let cur = '',
  fcol = new Set(),
  ft = '',
  fy = '';
function topBar() {
  const p = cur;
  $('top').innerHTML =
    '<b>Precontable</b>' +
    PG.map(
      ([k, t]) =>
        `<button data-do="go" data-a="${k}" ${k === p ? 'aria-current="page"' : ''}>${k === 'conta' && NICK ? esc(NICK) : t}</button>`,
    ).join('');
}
function go(p) {
  if (p !== 'online' && p !== 'mesa' && !$('game').hidden) $('game').hidden = true;
  cur = p;
  $('toast').hidden = true;
  for (const [x] of PG) {
    const e = x === 'mesa' ? $('setup') : $('p-' + x);
    e.hidden = x !== p;
  }
  $('top').hidden = $('foot').hidden = false;
  topBar();
  if (p === 'mesa') {
    seats();
    $('resume').hidden = !LS.get('save');
  } else PAGE[p]();
  scrollTo(0, 0);
  arts();
}
const cardS = (x, y, a, c, w = 34) =>
  `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="${-w / 2}" y="${-w * 0.7}" width="${w}" height="${w * 1.4}" rx="4" fill="#f6ead9"/><rect x="${-w / 2 + 4}" y="${-w * 0.7 + 4}" width="${w - 8}" height="${w * 0.62}" rx="2" fill="${c}"/><path d="M${-w / 2 + 5} ${w * 0.12}h${w - 10}M${-w / 2 + 5} ${w * 0.3}h${w - 10}M${-w / 2 + 5} ${w * 0.48}h${w * 0.45}" stroke="#1d081255" stroke-width="2.5"/></g>`;
const SEAT = ['#4a1830', '#ff8a5c', '#f0c34e', '#3f6fb5'];
const HERO = `<svg viewBox="0 0 620 430" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mesa vista de cima com quatro jogadores">
<rect width="620" height="430" fill="#4fe0cf"/><circle cx="320" cy="225" r="262" fill="#2fb8a8"/>
<rect x="72" y="32" width="490" height="366" rx="56" fill="#2b0d1c"/><rect x="84" y="40" width="466" height="346" rx="48" fill="#6a2748"/>
${[
  [317, 318, 0],
  [168, 213, 90],
  [317, 108, 180],
  [466, 213, 270],
]
  .map(
    ([x, y, a], i) =>
      `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-98" y="-46" width="196" height="100" rx="14" fill="${SEAT[i]}"/><rect x="-98" y="-46" width="196" height="100" rx="14" fill="none" stroke="#f6ead955" stroke-width="3"/>${cardS(-66, -8, 0, '#3f8f52', 30)}${cardS(-54, -8, 0, '#3f8f52', 30)}${cardS(-42, -8, 0, '#cc4b34', 30)}${cardS(4, -4, i % 2 ? 90 : 0, ['#3f86c9', '#cc4b34', '#4b4152', '#d9c98a'][i], 38)}${cardS(50, -4, i % 2 ? 0 : 90, ['#d9c98a', '#3f8f52', '#cc4b34', '#3f86c9'][i], 38)}</g>`,
  )
  .join('')}
${[-2, -1, 0, 1, 2].map((k) => cardS(317 + k * 36, 402 + k * k * 4, k * 8, ['#d9c98a', '#3f86c9', '#4b4152', '#cc4b34', '#3f8f52'][k + 2], 62)).join('')}
${[
  [226, 158, 40],
  [408, 158, 34],
  [226, 268, 38],
  [408, 268, 40],
]
  .map(
    ([x, y, n]) =>
      `<circle cx="${x}" cy="${y}" r="23" fill="#f6ead9"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="23" fill="#1d0812">${n}</text>`,
  )
  .join('')}
<g transform="translate(317 213) rotate(14)"><path d="M0-30 26-15V15L0 30-26 15V-15Z" fill="#4fe0cf"/><path d="M0-17 16 11H-16Z" fill="#a5f4ea"/><text y="8" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="15" fill="#1d0812">20</text></g></svg>`;
const deckCard = (d) => {
  const c = PC[d[2][0]][0];
  return `<button class="dk" data-do="deck" data-a="${esc('p:' + d[0])}"><span class="im">${img(artOf(c))}</span><span class="in"><strong>${esc(d[0])}</strong><small>${d[2].map((i) => esc(PC[i][0])).join(' e ')}</small><small>${d[1]}</small>${[...(ART[key(c)]?.c || '')].map((x) => `<i class="pip" style="background:${COL[x]}"></i>`).join('')}</span></button>`;
};
function deckGrid() {
  const q = ft.toLowerCase();
  const l = PD.filter(
    (d) =>
      (!fy || d[1] === fy) &&
      (!q || (d.q ??= [d[0], ...precon('p:' + d[0]).cmd, ...precon('p:' + d[0]).list].join('|').toLowerCase()).includes(q)) &&
      [...fcol].every((x) => (ART[key(PC[d[2][0]][0])]?.c || '').includes(x)),
  );
  $('dgrid').innerHTML = l.map(deckCard).join('');
  $('dn').textContent = l.length === 1 ? '1 precon' : l.length + ' precons';
}
const stats = () => {
  const h = LS.get('hist', []);
  const me = h.filter((g) => g.p.some((p) => !p.b));
  return { h, n: me.length, w: me.filter((g) => g.p.some((p) => !p.b && p.w)).length };
};
const PAGE = {
  inicio() {
    const { h, n, w } = stats(),
      l = h[0],
      m = l?.p.find((p) => !p.b) || l?.p[0],
      sv = LS.get('save');
    const dk = m?.k || 'p:Federation Fleet',
      c = m?.c || precon(dk).cmd[0];
    const lc = DB[key(c)]?.n || precon(dk)?.cmd[0] || c;
    $('p-inicio').innerHTML =
      `<section class="hero"><div><h1>Commander para quatro, na sua tela</h1><p>Chame os amigos para uma sala online ou treine contra bots. São ${PD.length} precons oficiais.</p><button data-do="go" data-a="mesa">Jogar contra bots</button><button data-do="go" data-a="online">Jogar com amigos</button>${sv ? '<button class="alt" data-do="cont">Continuar partida</button>' : '<button class="alt" data-do="go" data-a="decks">Ver decks</button>'}</div>${HERO}</section>
 <div class="duo2"><section class="last">${img(artOf(c))}<div><span>${l ? (m.w ? 'Última partida: vitória' : 'Última partida: derrota') + ' no turno ' + l.t : 'Sugestão para começar'}</span><strong>${esc(dname(dk))}</strong><p style="margin:2px 0 12px">${esc(lc)}</p><button class="go" data-do="again" data-a="${esc(dk)}">${l ? 'Jogar de novo' : 'Jogar com este deck'}</button></div></section>
 <section class="stat"><span>${n ? 'Vitórias na sua mesa' : 'Suas vitórias aparecem aqui'}</span><span class="big">${w}<span style="font-size:24px"> de ${n}</span></span><button data-do="go" data-a="historico">Ver histórico</button></section></div>
 <h2>Precons mais recentes</h2><div class="decks">${PD.slice(0, 8).map(deckCard).join('')}</div>`;
  },
  decks() {
    const mine = LS.get('mine', []);
    $('p-decks').innerHTML =
      `<h1>Decks</h1><p class="sub">Clique num deck para ver as cartas, a curva de mana e jogar com ele.</p>
 <h2>Meus decks</h2>${
   mine.length
     ? `<div class="decks">${mine
         .map((m) => {
           const c = parse(m.txt).cmd[0];
           return `<button class="dk" data-do="deck" data-a="${esc('m:' + m.name)}"><span class="im">${img(artOf(c))}</span><span class="in"><strong>${esc(m.name)}</strong><small>${esc(c || 'Comandante não indicado')}</small></span></button>`;
         })
         .join('')}</div>`
     : '<p class="sub">Nenhum deck salvo ainda. Importe uma lista em texto da LigaMagic, Moxfield ou Archidekt.</p>'
 }<div class="acts"><button class="go" data-do="newdeck">Importar lista</button></div>
 <h2>Precons oficiais</h2><div class="flt"><label>Buscar deck, comandante ou carta<input id="dq" value="${esc(ft)}"></label><label>Ano<select id="dy"><option value="">Todos</option>${[...new Set(PD.map((d) => d[1]))].map((y) => `<option ${y === fy ? 'selected' : ''}>${y}</option>`).join('')}</select></label><div class="cols" role="group" aria-label="Cores do comandante">${[
   ['W', 'Branco'],
   ['U', 'Azul'],
   ['B', 'Preto'],
   ['R', 'Vermelho'],
   ['G', 'Verde'],
 ]
   .map(
     ([x, t]) =>
       `<button data-do="fcol" data-a="${x}" aria-label="${t}" aria-pressed="${fcol.has(x)}" style="background:${COL[x]};${x === 'B' ? 'color:#fff' : ''}">${x}</button>`,
   )
   .join('')}</div></div><p class="sub" id="dn" role="status"></p><div class="decks" id="dgrid"></div>`;
    deckGrid();
  },
  historico() {
    const { h } = stats(),
      by = {};
    for (const g of h)
      for (const p of g.p) {
        const k = dname(p.k);
        (by[k] ??= { g: 0, w: 0 }).g++;
        if (p.w) by[k].w++;
      }
    const L = Object.entries(by).sort((a, b) => b[1].w - a[1].w || b[1].w / b[1].g - a[1].w / a[1].g);
    $('p-historico').innerHTML = `<h1>Histórico</h1><p class="sub">Partidas terminadas neste navegador, suas e dos bots.</p>${
      h.length
        ? `<h2>Decks que mais vencem</h2><table><tr><th>Deck</th><th class="n">Vitórias</th><th class="n">Partidas</th><th class="n">%</th></tr>${L.slice(
            0,
            20,
          )
            .map(
              ([k, v]) =>
                `<tr><td>${esc(k)}</td><td class="n">${v.w}</td><td class="n">${v.g}</td><td class="n">${Math.round((v.w / v.g) * 100)}</td></tr>`,
            )
            .join(
              '',
            )}</table><h2>Últimas partidas</h2><table><tr><th>Quando</th><th>Vencedor</th><th class="n">Turnos</th></tr>${h
            .slice(0, 30)
            .map(
              (g) =>
                `<tr><td>${new Date(g.d).toLocaleDateString('pt-BR')}</td><td>${
                  g.p
                    .filter((p) => p.w)
                    .map((p) => esc(p.n + ' (' + dname(p.k) + ')'))
                    .join(' e ') || 'Ninguém'
                }</td><td class="n">${g.t}</td></tr>`,
            )
            .join('')}</table>`
        : '<div class="box"><p>Termine uma partida e ela aparece aqui, com o ranking dos decks.</p><button class="go" data-do="go" data-a="mesa">Nova partida</button></div>'
    }`;
  },
  contador() {
    $('p-contador').innerHTML =
      `<h1>Contador de vida</h1><p class="sub">Para jogar com cartas de papel: deixe o celular no meio da mesa. Toque para mudar 1, segure para mudar 10.</p><div class="box"><div class="opts"><label>Jogadores<select id="cn"><option>4</option><option>2</option><option>3</option><option>5</option><option>6</option></select></label><label>Vida inicial<input id="cl" type="number" min="1" value="40"></label></div><label>Nomes, separados por vírgula<input id="cnm" value="Jogador 1, Jogador 2, Jogador 3, Jogador 4"></label><div class="acts"><button class="go" data-do="cstart">Abrir contador</button>${LS.get('cnt') ? '<button data-do="cback">Continuar o anterior</button>' : ''}</div></div>`;
  },
  torneio() {
    const T = LS.get('tor');
    if (!T)
      return void ($('p-torneio').innerHTML =
        `<h1>Torneio suíço</h1><p class="sub">Inscreva jogadores ou duplas, sorteie as rodadas e marque os resultados. Ninguém repete adversário enquanto der.</p><div class="box"><label>Nome do torneio<input id="tnm" value="Torneio da galera" maxlength="60"></label><br><label>Participantes, um por linha. Em duplas, ponha os dois nomes na mesma linha<textarea id="tpl" rows="8" placeholder="Daniel e parceiro&#10;Ana e Bruno&#10;Caio e Duda&#10;Edu e Fábio"></textarea></label><div class="acts"><button class="go" data-do="tnew">Criar e sortear a 1ª rodada</button></div></div>`);
    const st = standings(T),
      R = T.rd.at(-1),
      done = R.every((m) => m.r);
    $('p-torneio').innerHTML =
      `<h1>${esc(T.n)}</h1><p class="sub">${T.pl.length} participantes. Sugestão: ${Math.max(1, Math.ceil(Math.log2(T.pl.length)))} rodadas.</p><h2>Rodada ${T.rd.length}</h2>${R.map(
        (m, i) =>
          m.b == null
            ? `<div class="mt"><strong>${esc(T.pl[m.a])}</strong><span>Folga, vale vitória</span><span></span></div>`
            : `<div class="mt"><strong>${esc(T.pl[m.a])}</strong><span class="res">${[
                ['a', 'Vence'],
                ['d', 'Empate'],
                ['b', 'Vence'],
              ]
                .map(
                  ([k, t]) =>
                    `<button data-do="tres" data-a="${i}:${k}" class="${m.r === k ? 'on' : ''}" aria-label="${k === 'd' ? 'Empate' : 'Vitória de ' + esc(T.pl[m[k]])}">${t}</button>`,
                )
                .join('')}</span><strong>${esc(T.pl[m.b])}</strong></div>`,
      ).join('')}
 <div class="acts"><button class="go" data-do="tnext" ${done ? '' : 'disabled'}>Sortear próxima rodada</button>${T.rd.length > 1 ? '<button data-do="tback">Voltar uma rodada</button>' : ''}<button data-do="tend">Encerrar torneio</button></div>
 <h2>Classificação</h2><table><tr><th>#</th><th>Participante</th><th class="n">Pontos</th><th class="n">V-E-D</th><th class="n">Força dos adversários</th></tr>${st.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(T.pl[x.i])}</td><td class="n"><strong>${x.p}</strong></td><td class="n">${x.v}-${x.e}-${x.d}</td><td class="n">${Math.round(x.o * 100)}%</td></tr>`).join('')}</table>`;
  },
};
function standings(T) {
  const s = T.pl.map((_, i) => ({ i, p: 0, v: 0, e: 0, d: 0, j: 0, f: [] }));
  for (const R of T.rd)
    for (const m of R) {
      if (!m.r) continue;
      const A = s[m.a],
        B = s[m.b];
      if (!B) {
        A.p += 3;
        A.v++;
        continue;
      }
      A.j++;
      B.j++;
      A.f.push(m.b);
      B.f.push(m.a);
      if (m.r === 'd') {
        A.p++;
        B.p++;
        A.e++;
        B.e++;
      } else {
        const [W, L] = m.r === 'a' ? [A, B] : [B, A];
        W.p += 3;
        W.v++;
        L.d++;
      }
    }
  const wr = (x) => {
    const w = x.p - 3 * (x.v + x.e + x.d - x.j);
    return x.j ? Math.max(1 / 3, w / (3 * x.j)) : 1 / 3;
  };
  for (const x of s) x.o = x.f.length ? x.f.reduce((t, f) => t + wr(s[f]), 0) / x.f.length : 0;
  return s.sort((a, b) => b.p - a.p || b.o - a.o || a.i - b.i);
}
function pairUp(T) {
  const met = new Set(T.rd.flat().flatMap((m) => [m.a + '-' + m.b, m.b + '-' + m.a])),
    by = new Set(
      T.rd
        .flat()
        .filter((m) => m.b == null)
        .map((m) => m.a),
    );
  const rnd = T.pl.map(Math.random);
  let o = standings(T)
      .sort((a, b) => b.p - a.p || rnd[a.i] - rnd[b.i])
      .map((x) => x.i),
    bye = null;
  if (o.length % 2) {
    bye = [...o].reverse().find((i) => !by.has(i)) ?? o.at(-1);
    o = o.filter((i) => i !== bye);
  }
  let steps = 0;
  const f = (l) => {
    if (!l.length) return [];
    if (++steps > 2e4) return null;
    for (let k = 1; k < l.length; k++) {
      if (met.has(l[0] + '-' + l[k])) continue;
      const r = f(l.filter((_, i) => i && i !== k));
      if (r) return [[l[0], l[k]], ...r];
    }
    return null;
  };
  const p = f(o) || o.reduce((r, x, i) => (i % 2 ? r.at(-1).push(x) : r.push([x]), r), []);
  T.rd.push([...p.map(([a, b]) => ({ a, b, r: null })), ...(bye != null ? [{ a: bye, b: null, r: 'a' }] : [])]);
}
const CC = ['#ffffff', '#ff8a5c', '#f0c34e', '#b9a5f5', '#f6ead9', '#8fc97b'];
function cnt() {
  const K = LS.get('cnt');
  let e = $('cnt');
  if (!e) {
    e = document.createElement('div');
    e.id = 'cnt';
    document.body.append(e);
  }
  const n = K.p.length,
    up = Math.ceil(n / 2) - (n === 3 ? 1 : 0);
  e.style.gridTemplateColumns = n === 2 ? '1fr' : '1fr 1fr';
  e.innerHTML =
    K.p
      .map((p, i) => {
        const dead = p.l <= 0 || p.c.some((x) => x >= 21);
        const row = n === 2 ? i === 0 : i < (n > 4 ? 4 : n === 3 ? 1 : 2);
        return `<section class="cp ${row && !(n > 4 && i > 1 && i < 4) ? 'up' : ''} ${dead ? 'out' : ''}" style="background:${CC[i]};${(n === 3 && i === 0) || (n === 5 && i === 4) ? 'grid-column:1/-1' : ''}" aria-label="${esc(p.n)}"><span>${esc(p.n)}</span><div class="n">${p.l}</div><button data-c="${i}:-1" aria-label="Menos 1">−</button><button data-c="${i}:1" aria-label="Mais 1">+</button><div class="cd">${K.p.map((q, j) => (j === i ? '' : `<button data-c="${i}:c${j}" style="border-bottom:4px solid ${CC[j]}" aria-label="Dano do comandante de ${esc(q.n)}">${p.c[j]}</button>`)).join('')}</div></section>`;
      })
      .join('') + `<div class="mid"><button data-do="cclose">Fechar</button><button data-do="creset">Zerar</button></div>`;
}
let ch, cheld;
const cbump = (a, big) => {
  const K = LS.get('cnt'),
    [i, k] = a.split(':'),
    p = K.p[i];
  if (k[0] === 'c') {
    const j = +k.slice(1),
      v = big ? Math.max(0, p.c[j] - 1) : p.c[j] + 1;
    p.l -= v - p.c[j];
    p.c[j] = v;
  } else p.l += +k * (big ? 10 : 1);
  LS.set('cnt', K);
  cnt();
};
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('[data-c]');
  cheld = false;
  clearTimeout(ch);
  if (b)
    ch = setTimeout(() => {
      cheld = true;
      cbump(b.dataset.c, true);
    }, 500);
});
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => clearTimeout(ch));
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-c]');
  if (b && !cheld) cbump(b.dataset.c, false);
});
document.addEventListener('contextmenu', (e) => {
  if (e.target.closest('#cnt')) e.preventDefault();
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'dq') {
    ft = e.target.value;
    deckGrid();
  }
  if (e.target.id === 'dy') {
    fy = e.target.value;
    deckGrid();
  }
});
const setSeat = (k) => {
  const o = LS.get('seats', []);
  const d = ['Federation Fleet', 'Klingon Fury', 'We Are the Borg', 'Landing Party'];
  for (let i = 0; i < 4; i++) o[i] ??= { name: i ? 'Bot ' + (i + 1) : 'Você', bot: i ? '1' : '', deck: 'p:' + d[i], txt: '' };
  o[0].deck = k;
  LS.set('seats', o);
  go('mesa');
};
Object.assign(DO, {
  go(p) {
    go(p);
  },
  async retry() {
    $('warn').hidden = true;
    await arts();
    if (S && !$('game').hidden) {
      await load(
        Object.values(S.cards)
          .filter((c) => c.k)
          .map((c) => c.k),
        (t) => toast(t),
      );
      draw_();
    }
  },
  cont() {
    $('resume').click();
  },
  again(k) {
    setSeat(k);
    $('start').click();
  },
  usedeck(k) {
    $('dlg').close();
    setSeat(k);
  },
  fcol(x) {
    fcol.has(x) ? fcol.delete(x) : fcol.add(x);
    PAGE.decks();
  },
  async deck(k) {
    const l = precon(k);
    if (!l) return;
    const all = [...l.cmd, ...l.list];
    dlg(`<h2>${esc(dname(k))}</h2><p id="dload">Carregando as cartas.</p><div class="acts">${closeB}</div>`, '');
    const r = await load(all, (t) => {
      if ($('dload')) $('dload').textContent = t;
    });
    if (!$('dload') || !$('dlg').open) return;
    const ds = all.map((n) => DB[key(n)] || { n, t: 'Sem dados', m: '', v: 0 }),
      sp = ds.filter((d) => !d.t.includes('Land')),
      cv = [0, 0, 0, 0, 0, 0, 0, 0];
    sp.forEach((d) => cv[Math.min(7, d.v)]++);
    const mx = Math.max(1, ...cv);
    const G = [
        ['Criaturas', /Creature/],
        ['Terrenos', /Land/],
        ['Planeswalkers', /Planeswalker/],
        ['Artefatos', /Artifact/],
        ['Encantamentos', /Enchantment/],
        ['Instantâneas e feitiços', /Instant|Sorcery/],
        ['Outras', /./],
      ],
      seen = new Set();
    const grp = G.map(([t, x]) => {
      const a = ds.filter((d) => !seen.has(d) && x.test(d.t));
      const c = new Map();
      for (const d of ds) if (a.includes(d)) c.set(d, (c.get(d) || 0) + 1);
      a.forEach((d) => seen.add(d));
      return [t, c];
    }).filter((g) => g[1].size);
    dlg(
      `<h2>${esc(dname(k))}</h2><p>${l.cmd.map(esc).join(' e ') || 'Sem comandante indicado'}. ${all.length} cartas, ${ds.length - sp.length} terrenos, custo médio ${(sp.reduce((s, d) => s + d.v, 0) / Math.max(1, sp.length)).toFixed(2).replace('.', ',')}.${r.bad.length ? ' Não encontrei: ' + esc(r.bad.slice(0, 8).join(', ')) + '.' : ''}</p><div class="acts"><button class="go" data-do="usedeck" data-a="${esc(k)}">Jogar com este deck</button>${k[0] === 'm' ? `<button data-do="editdeck" data-a="${esc(k)}">Editar lista</button><button data-do="deldeck" data-a="${esc(k)}">Excluir</button>` : `<button data-do="editdeck" data-a="${esc(k)}">Fazer minha versão</button>`}<button data-do="cmdr" data-a="${esc(k)}">Trocar comandante</button><button data-do="sample" data-a="${esc(k)}">Mão de teste</button><button data-do="copylist" data-a="${esc(k)}">Copiar lista</button>${closeB}</div><p class="vdica">Toque ou clique numa carta para ver grande, com o texto e a tradução.</p><div id="smp"></div>${colorS(ds)}<div class="curve" role="img" aria-label="Curva de mana: ${cv.map((v, i) => v + ' de custo ' + i).join(', ')}">${cv.map((v, i) => `<div>${v}<i style="height:${(v / mx) * 80}px"></i>${i === 7 ? '7+' : i}</div>`).join('')}</div>${grp.map(([t, c]) => `<h2>${t} (${[...c.values()].reduce((a, b) => a + b, 0)})</h2><div class="grid dk">${[...c].map(([d, q]) => `<div class="card" style="--c:#999" data-vn="${esc(d.n)}" tabindex="0" role="button" aria-label="Ver ${esc(d.n)}"><div class="tx"><b>${esc(d.n)}</b></div>${d.i ? `<img src="${esc(d.i)}" alt="" loading="lazy">` : ''}${q > 1 ? `<span class="pt">×${q}</span>` : ''}</div>`).join('')}</div>`).join('')}`,
    );
  },
  newdeck() {
    deckForm('', '');
  },
  editdeck(k) {
    const l = precon(k),
      m = LS.get('mine', []).find((x) => 'm:' + x.name === k);
    const c = new Map();
    l.list.forEach((n) => c.set(n, (c.get(n) || 0) + 1));
    deckForm(
      m ? m.name : dname(k) + ' (minha versão)',
      m
        ? m.txt
        : `Commander\n${l.cmd.map((n) => '1 ' + n).join('\n')}\n\nDeck\n${[...c].map(([n, q]) => q + ' ' + n).join('\n')}`,
    );
  },
  savedeck() {
    const n = $('mdn').value.trim(),
      t = $('mdt').value;
    const p = parse(t);
    if (!n) return void ($('mde').textContent = 'Dê um nome ao deck.');
    if (p.list.length + p.cmd.length < 8)
      return void ($('mde').textContent = 'A lista está curta demais. Ponha uma carta por linha, como "1 Sol Ring".');
    const a = LS.get('mine', []).filter((x) => x.name !== n);
    a.unshift({ name: n, txt: t });
    LS.set('mine', a);
    $('dlg').close();
    PAGE.decks();
    toast('Deck salvo.');
  },
  deldeck(k) {
    const a = LS.get('mine', []),
      old = JSON.stringify(a);
    LS.set(
      'mine',
      a.filter((x) => 'm:' + x.name !== k),
    );
    $('dlg').close();
    PAGE.decks();
    toast('Deck excluído.', [
      'Desfazer',
      () => {
        LS.set('mine', JSON.parse(old));
        PAGE.decks();
      },
    ]);
  },
  cstart() {
    const n = +$('cn').value,
      l = Math.max(1, +$('cl').value || 40),
      nm = $('cnm')
        .value.split(',')
        .map((x) => x.trim());
    LS.set('cnt', { l, p: Array.from({ length: n }, (_, i) => ({ n: nm[i] || 'Jogador ' + (i + 1), l, c: Array(n).fill(0) })) });
    cnt();
  },
  cback() {
    cnt();
  },
  cclose() {
    $('cnt').remove();
    PAGE.contador();
  },
  creset() {
    const K = LS.get('cnt'),
      old = JSON.stringify(K);
    K.p.forEach((p) => {
      p.l = K.l;
      p.c.fill(0);
    });
    LS.set('cnt', K);
    cnt();
    toast('Contador zerado.', [
      'Desfazer',
      () => {
        LS.set('cnt', JSON.parse(old));
        if ($('cnt')) cnt();
      },
    ]);
  },
  tnew() {
    const pl = [
      ...new Set(
        $('tpl')
          .value.split('\n')
          .map((x) => x.trim())
          .filter(Boolean),
      ),
    ];
    if (pl.length < 3) return toast('Inscreva pelo menos 3 participantes, um por linha.');
    const T = { n: $('tnm').value.trim() || 'Torneio', pl, rd: [] };
    pairUp(T);
    LS.set('tor', T);
    PAGE.torneio();
  },
  tres(a) {
    const [i, k] = a.split(':'),
      T = LS.get('tor'),
      m = T.rd.at(-1)[i];
    m.r = m.r === k ? null : k;
    LS.set('tor', T);
    PAGE.torneio();
  },
  tnext() {
    const T = LS.get('tor');
    pairUp(T);
    LS.set('tor', T);
    PAGE.torneio();
  },
  tback() {
    const T = LS.get('tor'),
      old = JSON.stringify(T);
    T.rd.pop();
    LS.set('tor', T);
    PAGE.torneio();
    toast('Rodada removida.', [
      'Desfazer',
      () => {
        LS.set('tor', JSON.parse(old));
        PAGE.torneio();
      },
    ]);
  },
  tend() {
    const old = LS.get('tor');
    LS.set('tor', null);
    PAGE.torneio();
    toast('Torneio encerrado.', [
      'Desfazer',
      () => {
        LS.set('tor', old);
        PAGE.torneio();
      },
    ]);
  },
});
const colorS = (ds) => {
  const nd = {},
    sr = {};
  for (const d of ds) {
    for (const x of (d.m || '').match(/[WUBRG]/g) || []) nd[x] = (nd[x] || 0) + 1;
    if (/Land/.test(d.t)) for (const x of new Set(d.pr || '')) if ('WUBRG'.includes(x)) sr[x] = (sr[x] || 0) + 1;
  }
  const l = MC.slice(0, 5).filter((x) => nd[x]);
  const tot = l.reduce((a, x) => a + nd[x], 0) || 1;
  return l.length
    ? `<h2>Cores</h2>${l.map((x) => `<div class="line"><span><i class="mp" style="background:${MCOL[x]}">${x}</i> ${MN[x]}</span><span>${Math.round((nd[x] / tot) * 100)}% dos símbolos, ${sr[x] || 0} terrenos geram</span></div>`).join('')}<h2>Curva de mana</h2>`
    : '';
};
DO.sample = (k) => {
  const l = precon(k),
    a = shuffle([...l.list]).slice(0, 7);
  $('smp').innerHTML = `<h2>Mão de teste</h2><div class="grid">${a
    .map((n) => {
      const d = DB[key(n)] || { n };
      return `<div class="card" data-vn="${esc(d.n)}" tabindex="0" role="button" aria-label="Ver ${esc(d.n)}"><div class="tx"><b>${esc(d.n)}</b></div>${d.i ? `<img src="${esc(d.i)}" alt="">` : ''}</div>`;
    })
    .join(
      '',
    )}</div><p>${a.filter((n) => /Land/.test(DB[key(n)]?.t || '')).length} terrenos em 7 cartas. Clique em Mão de teste para outra.</p>`;
};
DO.copylist = async (k) => {
  const l = precon(k),
    c = new Map();
  l.list.forEach((n) => c.set(n, (c.get(n) || 0) + 1));
  const t = `Commander\n${l.cmd.map((n) => '1 ' + n).join('\n')}\n\nDeck\n${[...c].map(([n, q]) => q + ' ' + n).join('\n')}`;
  try {
    await navigator.clipboard.writeText(t);
    toast('Lista copiada. Dá para colar no Moxfield, Archidekt ou LigaMagic.');
  } catch {
    toast('O navegador não deixou copiar.');
  }
};
function deckForm(n, t) {
  dlg(
    `<h2>${n ? 'Editar deck' : 'Importar lista'}</h2><p>Uma carta por linha, com o nome em inglês. Ponha o comandante embaixo da linha "Commander".</p><label>Nome do deck<input id="mdn" maxlength="60" value="${esc(n)}"></label><br><label>Lista<textarea id="mdt" rows="14" placeholder="Commander&#10;1 Shorikai, Genesis Engine&#10;&#10;Deck&#10;1 Sol Ring">${esc(t)}</textarea></label><p id="mde" role="alert"></p><div class="acts"><button class="go" data-do="savedeck">Salvar deck</button>${closeB}</div>`,
  );
}
