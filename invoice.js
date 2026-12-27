/* Invoice cards, invoice requests and sharing. One file: the server requires it, the browser loads it. */
if (typeof window === 'undefined') module.exports = ({ app, db, me }) => {
  app.get('/inv/orders', (q, s) => { try {
    const u = me(q); if (!u || u.blocked) return s.status(401).json({ ok: false, msg: 'Please log in.' });
    const who = k => db.prepare('SELECT handle h,name FROM su WHERE ckey=?').get(k) || { h: '', name: 'Member' };
    const orders = db.prepare('SELECT * FROM biz_orders WHERE buyer=? OR seller=? ORDER BY at DESC LIMIT 100').all(u.ckey, u.ckey)
      .map(o => ({ id: String(o.id), title: o.title, qty: o.qty || 1, naira: o.kobo / 100, at: o.at, status: o.status, addr: o.seller === u.ckey ? o.addr || '' : '',
        role: o.buyer === u.ckey ? 'buyer' : 'seller', buyer: who(o.buyer), seller: who(o.seller) }));
    s.set('Cache-Control', 'no-store').json({ ok: true, orders });
  } catch (e) { console.error('inv', e); s.status(500).json({ ok: false, msg: 'Server error.' }); } });
};
else (() => {
  const LS = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const api = async (p, body) => {
    const r = await fetch(((window.W17_AUTH || {}).api || '').replace(/\/$/, '') + p, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + (LS('w17tok') || ''), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
    const j = await r.json(); if (!j.ok) throw new Error(j.msg || 'Request failed.'); return j;
  };
  const E = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const money = n => '₦' + (+n || 0).toLocaleString('en-NG', { maximumFractionDigits: 2 });
  const css = document.createElement('style');
  css.textContent = `.ivd{border:0;border-radius:18px;padding:16px;width:min(94vw,480px);max-height:90vh;background:#fff;color:#14213d}.ivd::backdrop{background:#0008}.ivf{margin:auto auto 12px}
.iv input,.iv textarea,.iv select{width:100%;box-sizing:border-box;margin:4px 0;padding:10px;border:1px solid #ccd3e0;border-radius:10px;font:inherit;background:#fff;color:#14213d}
.iv{color:inherit}.iv .r{display:grid;grid-template-columns:3fr 1fr 2fr;gap:6px}.iv canvas{width:100%;border-radius:14px;box-shadow:0 4px 18px #0003;margin:10px 0}
.ivb{display:inline-block;margin:4px 4px 0 0;padding:10px 14px;border:0;border-radius:10px;background:#0f766e;color:#fff;font:600 14px system-ui;cursor:pointer}.ivx{float:right;background:#64748b}`;
  document.head.append(css);
  function dialog(cls) {
    const d = document.createElement('dialog'); d.className = 'ivd ' + (cls || '');
    d.innerHTML = '<button class="ivb ivx">Close</button><div></div>';
    d.querySelector('.ivx').onclick = () => d.close(); d.onclose = () => d.remove();
    document.body.append(d); d.showModal(); return d.lastChild;
  }
  function card(v) {
    const rows = v.rows.filter(r => r[0] || +r[2]), c = document.createElement('canvas'), W = 1000, x0 = c.getContext('2d');
    const font = (size, weight) => `${weight || 400} ${size}px Inter,"Segoe UI",system-ui,sans-serif`;
    const wrap = (t, max, size, lines) => { x0.font = font(size); const out = ['']; for (const w of String(t).split(/\s+/)) { const n = (out[out.length - 1] + ' ' + w).trim(); if (x0.measureText(n).width > max && out[out.length - 1]) out.push(w); else out[out.length - 1] = n; } return out.slice(0, lines); };
    const note = v.note ? wrap(v.note, 800, 22, 4) : [], H = 850 + rows.length * 80 + (note.length ? 70 + note.length * 32 : 0);
    c.width = W; c.height = H; const x = c.getContext('2d');
    const box = (a, b, w, h, fill, r = 0, shadow) => { x.save(); if (shadow) { x.shadowColor = 'rgba(15,23,42,.12)'; x.shadowBlur = 34; x.shadowOffsetY = 12; } x.fillStyle = fill; x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); x.fill(); x.restore(); };
    const text = (t, a, b, size, col = '#0f172a', weight, align = 'left', max) => { x.font = font(size, weight); x.fillStyle = col; x.textAlign = align; x.fillText(String(t), a, b, max); };
    const grad = (a, b, w, h, ...cols) => { const g = x.createLinearGradient(a, b, a + w, b + h); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; };
    const dot = (a, b, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };

    box(0, 0, W, H, '#eef2f7');
    box(0, 0, W, 380, grad(0, 0, W, 380, '#06121f', '#0b3b5a', '#0f766e'));
    dot(940, 30, 210, 'rgba(255,255,255,.05)'); dot(820, 330, 110, 'rgba(45,212,191,.12)'); dot(80, 390, 150, 'rgba(255,255,255,.04)');

    const name = v.from || 'Your business';
    box(64, 56, 88, 88, grad(64, 56, 88, 88, '#fcd34d', '#f59e0b'), 24);
    text((name.trim()[0] || 'M').toUpperCase(), 108, 117, 48, '#06121f', 800, 'center');
    wrap(name, 360, 28, 2).forEach((l, i) => text(l, 174, 94 + i * 34, 28, '#fff', 700, 'left', 370));
    text(v.type.toUpperCase(), 936, 108, 60, '#fff', 800, 'right');
    text(v.no, 936, 146, 22, '#99f6e4', 600, 'right');

    const total = rows.reduce((s, r) => s + (+r[1] || 0) * (+r[2] || 0), 0);
    text(v.paid === 'PAID' ? 'AMOUNT PAID' : v.paid ? 'AMOUNT REFUNDED' : v.type === 'Quote' ? 'QUOTED AMOUNT' : 'AMOUNT DUE', 64, 224, 19, '#99f6e4', 700);
    text(money(total), 64, 296, 68, '#fff', 800, 'left', 620);
    if (v.paid) { const ok = v.paid === 'PAID'; box(736, 244, 200, 58, ok ? '#22c55e' : '#f97316', 29); text((ok ? '✓ ' : '↺ ') + v.paid, 836, 282, 24, '#fff', 800, 'center', 170); }

    // Details card overlapping the header
    box(40, 336, 920, 158, '#fff', 26, true);
    text('BILLED TO', 76, 388, 17, '#94a3b8', 700);
    wrap(v.to || '-', 540, 32, 2).forEach((l, i) => text(l, 76, 432 + i * 36, 30, '#0f172a', 700, 'left', 560));
    box(658, 370, 2, 90, '#e2e8f0');
    text('DATE ISSUED', 696, 388, 17, '#94a3b8', 700); text(v.date, 696, 432, 30, '#0f172a', 700, 'left', 230);

    // Items
    let y = 528; const tableH = 90 + rows.length * 80;
    box(40, y, 920, tableH, '#fff', 26, true);
    text('DESCRIPTION', 76, y + 52, 17, '#0f766e', 800); text('QTY', 590, y + 52, 17, '#0f766e', 800, 'center'); text('PRICE', 764, y + 52, 17, '#0f766e', 800, 'right'); text('AMOUNT', 924, y + 52, 17, '#0f766e', 800, 'right');
    box(76, y + 72, 848, 3, '#0f766e'); y += 75;
    rows.forEach((r, i) => {
      if (i % 2) box(56, y + 6, 888, 68, '#f1f5f9', 14);
      text(r[0] || 'Item', 76, y + 49, 24, '#0f172a', 600, 'left', 470); text(r[1] || 0, 590, y + 49, 23, '#475569', 400, 'center', 70);
      text(money(r[2]), 764, y + 49, 23, '#475569', 400, 'right', 140); text(money((+r[1] || 0) * (+r[2] || 0)), 924, y + 49, 23, '#0f172a', 700, 'right', 145); y += 80;
    });
    y += 45;
    box(440, y, 520, 112, grad(440, y, 520, 112, '#0b3b5a', '#0f766e'), 24, true);
    text('TOTAL', 478, y + 68, 22, '#99f6e4', 800); text(money(total), 924, y + 73, 42, '#fff', 800, 'right', 320);
    y += 142;
    if (note.length) { const h = 50 + note.length * 32; box(40, y, 920, h, '#fff', 20); box(40, y + 20, 7, h - 40, '#f59e0b', 3); text('NOTES', 76, y + 36, 16, '#94a3b8', 800); note.forEach((l, i) => text(l, 76, y + 70 + i * 32, 22, '#334155', 400, 'left', 848)); }
    text('Thank you for your business!', 500, H - 66, 30, '#0b3b5a', 800, 'center');
    text('Generated with Money Engines', 500, H - 32, 17, '#94a3b8', 400, 'center');
    box(0, H - 10, W, 10, grad(0, H - 10, W, 0, '#0f766e', '#2dd4bf', '#f59e0b'));
    c.total = total; return c;
  }
  const blob = (c, type) => new Promise(r => c.toBlob(r, type || 'image/png', 0.92));
  function save(name, b) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }
  async function pdf(c) {
    const img = new Uint8Array(await (await blob(c, 'image/jpeg')).arrayBuffer()), h = Math.round(595 * c.height / c.width), draw = `q 595 0 0 ${h} 0 0 cm /I Do Q`;
    const parts = [], off = []; let n = 0; const add = p => { parts.push(p); n += p.length; }, obj = (i, s) => { off[i] = n; add(`${i} 0 obj\n${s}\nendobj\n`); };
    add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
    obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 ${h}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);
    off[4] = n; add(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n`); add(img); add('\nendstream\nendobj\n');
    obj(5, `<</Length ${draw.length}>>\nstream\n${draw}\nendstream`);
    const at = n; add('xref\n0 6\n0000000000 65535 f \n' + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  const small = c => { let k = 1, q = 0.85, u; do { const s = document.createElement('canvas'); s.width = c.width * k; s.height = c.height * k; s.getContext('2d').drawImage(c, 0, 0, s.width, s.height); u = s.toDataURL('image/jpeg', q); k *= 0.9; q = Math.max(0.55, q - 0.07); } while (u.length >= 95000); return u; };

  // req is set only when answering a buyer: {to, handle, rows, note, paid, no}
  function ui(P, req) {
    const v = { type: 'Invoice', from: localStorage.getItem('ivfrom') || '', to: '', note: '', rows: [['', 1, '']], no: 'INV-' + Date.now().toString(36).toUpperCase(), date: new Date().toLocaleDateString('en-NG'), ...req };
    const f = (k, ph) => `<input data-f="${k}" placeholder="${ph}" value="${E(v[k])}">`;
    function draw() {
      P.innerHTML = `<div class="iv">${req ? `<b>Invoice for ${E(v.to)}</b>` : '<select data-f="type"><option>Invoice</option><option>Quote</option></select>'}
${f('from', 'Your business and phone')}${f('to', 'Customer name')}
${v.rows.map((r, i) => `<div class="r">${['Item', 'Qty', 'Price ₦'].map((p, k) => `<input data-i="${i}" data-k="${k}" ${k ? 'type="number" inputmode="decimal"' : ''} placeholder="${p}" value="${E(r[k])}">`).join('')}</div>`).join('')}
<button class="ivb" data-a="add">+ Add item</button>${f('note', 'Notes or payment details')}<div data-card></div>
<button class="ivb" data-a="png">⬇ Image</button><button class="ivb" data-a="pdf">⬇ PDF</button>
${req ? '<button class="ivb" data-a="chat">📨 Share to buyer’s private chat</button>' : `<button class="ivb" data-a="share">🖼 Share card</button><input data-to placeholder="Customer phone or email"><button class="ivb" data-a="wa">WhatsApp</button><button class="ivb" data-a="sms">SMS</button><button class="ivb" data-a="mail">Email</button>`}<p data-msg role="status"></p></div>`;
      const s = P.querySelector('select'); if (s) s.value = v.type; show();
    }
    const show = () => P.querySelector('[data-card]').replaceChildren(card(v));
    const say = t => { P.querySelector('[data-msg]').textContent = t; };
    P.oninput = e => { const d = e.target.dataset; if (d.f) v[d.f] = e.target.value; else if (d.k) v.rows[d.i][d.k] = e.target.value; else return; if (d.f === 'from') localStorage.setItem('ivfrom', v.from); show(); };
    P.onclick = async e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'add') { if (v.rows.length < 15) v.rows.push(['', 1, '']); return draw(); }
      const c = card(v); if (!c.total) return say('Add at least one item with a price.');
      const msg = `${v.type} ${v.no} from ${v.from || 'us'}\n${v.rows.filter(r => r[0]).map(r => `${r[0]} x${r[1]}: ${money(r[1] * r[2])}`).join('\n')}\nTotal: ${money(c.total)}${v.note ? '\n' + v.note : ''}`;
      try {
        if (a === 'png') save(v.no + '.png', await blob(c));
        else if (a === 'pdf') save(v.no + '.pdf', await pdf(c));
        else if (a === 'chat') { b.disabled = true; await api('/dm/do', { h: req.handle, t: `🧾 Invoice ${v.no} · ${money(c.total)}`, img: small(c) }); say('Sent to the buyer’s private chat.'); }
        else if (a === 'share') { const file = new File([await blob(c)], v.no + '.png', { type: 'image/png' }); if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: msg }); else { save(file.name, file); say('Image saved. Attach it in your app.'); } }
        else {
          const to = P.querySelector('[data-to]').value.trim(), t = encodeURIComponent(msg);
          const num = to.replace(/\D/g, '').replace(/^0/, '234');
          window.open(a === 'wa' ? `https://wa.me/${num}?text=${t}` : a === 'sms' ? `sms:${num ? '+' + num : ''}?body=${t}` : `mailto:${to.includes('@') ? to : ''}?subject=${encodeURIComponent(v.type + ' ' + v.no)}&body=${t}`, a === 'wa' ? '_blank' : '_self');
        }
      } catch (err) { b.disabled = false; if (err.name !== 'AbortError') say(err.message); }
    };
    draw();
  }

  // Seller: open the panel already filled from the buyer's order.
  async function open(oid) {
    const P = dialog(); P.textContent = 'Loading order…';
    try {
      const all = (await api('/inv/orders')).orders, o = all.find(x => x.id === oid && x.role === 'seller'); if (!o) throw new Error('Order not found.');
      const set = all.filter(x => x.role === 'seller' && x.at === o.at && x.buyer.h === o.buyer.h);
      ui(P, { to: o.buyer.name || o.buyer.h, handle: o.buyer.h, no: 'INV-' + o.id.slice(-8).toUpperCase(), rows: set.map(x => [x.title, x.qty, x.naira / x.qty]),
        note: o.addr ? 'Deliver to: ' + o.addr : '', paid: o.status === 'refunded' ? 'REFUNDED' : 'PAID' });
    } catch (e) { P.textContent = e.message; }
  }
  // Buyer: floating panel after a successful payment.
  async function paid() {
    try {
      const mine = (await api('/inv/orders')).orders.filter(o => o.role === 'buyer'); if (!mine.length) return;
      const set = mine.filter(o => o.at === mine[0].at), by = new Map();
      set.forEach(o => by.set(o.seller.h, [...(by.get(o.seller.h) || []), o]));
      const P = dialog('ivf'); P.innerHTML = '<h3>✅ Payment successful</h3><p>Would you like an invoice from the seller?</p>';
      for (const [h, list] of by) {
        const b = document.createElement('button'); b.className = 'ivb'; b.textContent = '🧾 Request invoice from ' + (list[0].seller.name || h);
        b.onclick = async () => { b.disabled = true; try { await api('/dm/do', { h, t: `🧾 Please send my invoice for ${list.map(o => o.title).join(', ').slice(0, 800)}. #INV:${list[0].id}` }); b.textContent = 'Request sent ✓'; } catch (e) { b.disabled = false; alert(e.message); } };
        P.append(b);
      }
    } catch (e) { console.error('invoice', e); }
  }
  // Add the buttons to chat messages.
  new MutationObserver(() => document.querySelectorAll('#dmlist .dmm:not([data-iv])').forEach(m => {
    m.dataset.iv = 1; const t = m.textContent, req = t.match(/#INV:([\w-]+)/), add = (label, run) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ivb'; b.textContent = label; b.onclick = e => { e.stopPropagation(); run(); }; m.append(b); };
    if (req && !m.classList.contains('me')) add('🧾 Create invoice', () => { m.closest('dialog')?.close(); open(req[1]); });
    else if (/🧾 Invoice INV-/.test(t) && m.dataset.id) add('⬇ Download invoice', async () => {
      try { const r = await fetch(((window.W17_AUTH || {}).api || '').replace(/\/$/, '') + '/dm/img/' + m.dataset.id, { headers: { Authorization: 'Bearer ' + (LS('w17tok') || '') } }); if (!r.ok) throw 0; save('invoice-' + m.dataset.id + '.jpg', await r.blob()); } catch (e) { alert('Could not download the invoice.'); }
    });
  })).observe(document.body, { childList: true, subtree: true });
  window.W17INV = { ui: P => ui(P), open, paid };
})();
