/* Ver carta grande nas listas dos precons (menu principal, antes da partida) */
{
  let cur = null;
  const lista = () => [...document.querySelectorAll('#dlg [data-vn]')];
  const fecha = () => {
    document.getElementById('vcz')?.remove();
    cur = null;
  };
  const txt = (d) =>
    esc(d.x || '')
      .replace(/\n/g, '<br>');
  const abre = (el) => {
    const n = el.dataset.vn,
      d = DB[key(n)] || { n, t: '', x: '' };
    cur = el;
    const L = lista(),
      k = L.indexOf(el);
    document.getElementById('vcz')?.remove();
    const z = document.createElement('div');
    z.id = 'vcz';
    z.setAttribute('role', 'dialog');
    z.setAttribute('aria-label', d.n);
    z.innerHTML = `<div class="vcz-in"><div class="vcz-img">${d.i ? `<img src="${esc(d.i)}" alt="${esc(d.n)}">` : `<div class="vcz-sem">Sem imagem</div>`}</div><div class="vcz-tx"><h2>${esc(d.n)}</h2>${d.m ? `<p class="vcz-m">${esc(d.m)}</p>` : ''}<p class="vcz-t">${esc(d.t || '')}</p><p>${txt(d)}</p>${d.p ? `<p class="vcz-pt">${esc(d.p)}</p>` : ''}${d.leak || d.prov ? `<p class="vcz-av">${d.prov ? 'Carta provisória: o texto ainda não foi revelado.' : 'Carta vazada: texto transcrito da foto, pode mudar no lançamento.'}</p>` : ''}<p id="pto" class="pto"></p>${d.prov ? '' : `<button id="ptb" data-do="ptx" data-a="${esc(d.n)}">Ver em português</button>`}</div></div><div class="vcz-nav"><button data-vz="-1" ${k <= 0 ? 'disabled' : ''}>‹ Anterior</button><span>${k + 1} de ${L.length}</span><button data-vz="1" ${k >= L.length - 1 ? 'disabled' : ''}>Próxima ›</button><button data-vz="x" class="go">Voltar à lista</button></div>`;
    document.getElementById('dlg').append(z);
    z.querySelector('[data-vz="x"]').focus({ preventScroll: true });
  };
  const anda = (s) => {
    const L = lista(),
      k = L.indexOf(cur) + s;
    if (L[k]) abre(L[k]);
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#vcz [data-vz]');
    if (b) {
      e.stopPropagation();
      return b.dataset.vz === 'x' ? (cur?.focus({ preventScroll: true }), fecha()) : anda(+b.dataset.vz);
    }
    if (e.target.id === 'vcz') return fecha();
    const c = e.target.closest('#dlg [data-vn]');
    if (c && !e.target.closest('#vcz')) {
      e.stopPropagation();
      abre(c);
    }
  }, true);
  document.addEventListener('keydown', (e) => {
    if (document.getElementById('vcz')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        cur?.focus({ preventScroll: true });
        fecha();
      } else if (e.key === 'ArrowRight') anda(1);
      else if (e.key === 'ArrowLeft') anda(-1);
      return;
    }
    const c = e.target.closest?.('#dlg [data-vn]');
    if (c && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      abre(c);
    }
  }, true);
  {
    const g = document.getElementById('dlg');
    g?.addEventListener('cancel', (e) => {
      if (document.getElementById('vcz')) {
        e.preventDefault();
        fecha();
      }
    });
    g?.addEventListener('close', fecha);
  }
}
/* Atualização automática: se o site publicou versão nova, recarrega (ou avisa, se houver partida aberta) */
{
  const vNow = (document.querySelector('script[src*="22-ver-carta-lista"]')?.src.match(/v=([\w.-]+)/) || [])[1];
  const checa = async () => {
    try {
      const t = await (await fetch(location.pathname + '?nv=' + Date.now(), { cache: 'no-store' })).text();
      const v = (t.match(/22-ver-carta-lista\.js\?v=([\w.-]+)/) || [])[1];
      if (!v || !vNow || v === vNow) return;
      const jogando = !!document.getElementById('game') && !document.getElementById('game').hidden && document.getElementById('game').offsetParent !== null;
      if (!jogando && !document.getElementById('dlg')?.open) return location.reload();
      if (typeof toast === 'function') toast('Saiu uma versão nova do site. Recarregue a página quando puder (sua partida fica salva).');
    } catch {}
  };
  setTimeout(checa, 4000);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && checa());
}
/* Cartas provisórias já estão com o aviso em português: não mandar para o tradutor */
{
  const p0 = DO.ptx;
  DO.ptx = async (n) => {
    const d = DB[key(n)];
    if (d?.prov) {
      const o = document.getElementById('pto'),
        b = document.getElementById('ptb');
      if (o) o.textContent = 'Esta carta ainda não tem texto oficial revelado, então não há tradução. O aviso acima já está em português.';
      b?.remove();
      return;
    }
    return p0(n);
  };
}
