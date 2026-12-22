/* ---------- lista e Scryfall ---------- */
function parse(txt) {
  const out = [];
  let cmd = [],
    sec = '';
  for (let l of txt.split(/\r?\n/)) {
    l = l.trim();
    if (!l) {
      if (sec === 'c' && cmd.length) sec = '';
      continue;
    }
    const h = l
      .replace(/[:\[\]#\/]/g, '')
      .replace(/\(\d+\)/, '')
      .trim()
      .toLowerCase();
    if (/^(commanders?|comandantes?)$/.test(h)) {
      sec = 'c';
      continue;
    }
    if (/^(sideboard|reserva|maybeboard|tokens|considering)$/.test(h)) {
      sec = 'x';
      continue;
    }
    if (
      /^(deck|mainboard|main|about|name .*|creatures?|lands?|instants?|sorceries|artifacts?|enchantments?|planeswalkers?)$/.test(
        h,
      )
    ) {
      sec = '';
      continue;
    }
    if (sec === 'x' || /^SB:/i.test(l)) continue;
    const m = l.match(/^(\d+)\s*x?\s+(.+)$/i);
    let q = m ? Math.min(+m[1], 99) : 1,
      n = m ? m[2] : l;
    const isC = /\*CMDR\*|\[commander/i.test(n);
    n = n
      .replace(/\*[A-Z]+\*/g, '')
      .replace(/\s*\[[^\]]*\]/g, '')
      .replace(/\s*\^[^^]*\^/g, '')
      .replace(/\s+\([A-Za-z0-9]{2,6}\).*$/, '')
      .replace(/\s+#.*$/, '')
      .split('//')[0]
      .trim();
    if (!n) continue;
    if (sec === 'c' || isC) cmd.push(n);
    else for (let i = 0; i < q; i++) out.push(n);
  }
  return { cmd, list: out };
}
const safeImg = (u) => (/^https:\/\/cards\.scryfall\.io\//.test(u || '') ? u.split('?')[0] : '');
function face(f, c) {
  return {
    n: f.name,
    t: f.type_line || c.type_line || '',
    m: f.mana_cost || '',
    v: cmc(f.mana_cost),
    p: f.power != null ? f.power + '/' + f.toughness : '',
    kw: (c.keywords || []).filter((k) => !c.card_faces || new RegExp(k, 'i').test(f.oracle_text || '')),
    pr: (c.produced_mana || []).join(''),
    x: (f.oracle_text || '').replace(/’/g, "'").replace(/(Whenever you cast (?:your first )?(?:an? )?)(\w+), (\w+),? or (\w+) spell/g, '$1$2 or $3 or $4 spell'),
    i: safeImg((f.image_uris || c.image_uris || {}).normal),
    ly: f.loyalty || '',
  };
}
async function load(names, say, byName) {
  const need = [...new Set(names.map(key))].filter((k) => !DB[k]?.i);
  const bad = [];
  for (let i = 0; i < need.length; i += 75) {
    say(`Buscando cartas no Scryfall: ${i} de ${need.length}`);
    const ch = need.slice(i, i + 75);
    let j;
    try {
      const r = await fetch('https://api.scryfall.com/cards/collection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifiers: ch.map((k) => (!byName && PRINT[k]) || { name: k }) }),
      });
      if (!r.ok) throw 0;
      j = await r.json();
    } catch {
      for (const k of need.slice(i)) if (!DB[k]) bad.push(k);
      $('warn').hidden = false;
      return { bad, off: true };
    }
    for (const c of j.data || []) {
      const fs = c.card_faces,
        o = fs ? face(fs[0], c) : face(c, c);
      if (fs?.[1] && fs[1].image_uris) o.b = face(fs[1], c);
      if (fs?.[1] && !fs[1].image_uris) {
        o.sp = face(fs[1], c);
        o.sp.i = o.i;
      }
      if (c.color_identity) o.ci = c.color_identity.join('');
      const tk = (c.all_parts || []).filter((z) => z.component === 'token').map((z) => [z.name, z.id]);
      if (tk.length) o.tk = tk;
      DB[key(o.n)] = o;
      DB[key(c.name)] = o;
    }
    for (const k of ch) if (!DB[k]) bad.push(k);
    if (i + 75 < need.length) await new Promise((r) => setTimeout(r, 600));
  }
  if (bad.length && !byName) return load(bad, say, true);
  return { bad, off: false };
}
