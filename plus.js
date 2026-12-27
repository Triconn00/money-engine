/* Community fixes + chat files, voice notes and calls. Server requires it; browser loads it after dm.js. */
if (typeof window === 'undefined') module.exports = ({ app, db, limit, ipOf, me, adm, key }) => {
  db.exec('CREATE TABLE IF NOT EXISTS auth2(ckey TEXT PRIMARY KEY,rec TEXT,proof TEXT)');
  const crypto = require('crypto'), h256 = x => crypto.createHash('sha256').update(x).digest('hex');
  const bad = (s, msg, code = 400) => s.status(code).json({ ok: false, msg });
  app.post('/auth2/save', (q, s) => { try {
    const u = me(q), r = (q.body || {}).user; if (!u || u.blocked) return bad(s, 'Please log in.', 401);
    if (!r || !r.pw || r.type !== 'phone' || key(r.contact, 'phone') !== u.ckey) return bad(s, 'Nothing to save.');
    const rec = JSON.stringify({ ...r, pw: undefined }); if (rec.length > 60000) return bad(s, 'Account record too large.');
    db.prepare('INSERT OR REPLACE INTO auth2 VALUES(?,?,?)').run(u.ckey, rec, h256(r.pw)); s.json({ ok: true });
  } catch (e) { console.error('auth2', e); bad(s, 'Server error.', 500); } });
  app.post('/auth2/restore', (q, s) => { try {
    const b = q.body || {}, k = key(b.contact, 'phone'), pw = String(b.password || '');
    if (!k || !pw || !limit('a2' + k, 5, 36e5) || !limit('a2ip' + ipOf(q), 15, 36e5)) return bad(s, 'Too many attempts or missing details. Try again later.', 429);
    const v = db.prepare('SELECT * FROM verified WHERE ckey=?').get(k);
    if (!v || Date.now() - Object.values(v)[1] > 6e5) return bad(s, 'Verify the SMS code first.');
    const row = db.prepare('SELECT * FROM auth2 WHERE ckey=?').get(k), acc = db.prepare('SELECT * FROM accounts WHERE ckey=?').get(k);
    if (!row || !acc) return bad(s, 'This account has not been moved yet. Open the app once on your original browser while logged in.', 404);
    const rec = JSON.parse(row.rec);
    const hash = rec.v === 2 ? crypto.pbkdf2Sync(pw, String(rec.salt), 210000, 32, 'sha256').toString('hex') : h256(rec.salt + pw);
    if (h256(hash) !== row.proof) return bad(s, 'Wrong password.', 401);
    if (acc.blocked || db.prepare('SELECT 1 FROM mod_state WHERE ckey=? AND removed=1').get(k)) return bad(s, 'This account is blocked. Contact support.', 403);
    db.prepare('DELETE FROM verified WHERE ckey=?').run(k);
    s.json({ ok: true, user: { ...rec, pw: hash }, token: acc.tok });
  } catch (e) { console.error('auth2', e); bad(s, 'Server error.', 500); } });
  db.exec(`CREATE TABLE IF NOT EXISTS mod_state(ckey TEXT PRIMARY KEY,muted INTEGER DEFAULT 0,suspended INTEGER DEFAULT 0,removed INTEGER DEFAULT 0,warn TEXT);
CREATE TABLE IF NOT EXISTS mod_report(id INTEGER PRIMARY KEY,by_key TEXT,target TEXT,reason TEXT,copy TEXT,at INTEGER,done INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS mod_start(k TEXT,p TEXT,at INTEGER,PRIMARY KEY(k,p))`);
  const one = (s, ...a) => db.prepare(s).get(...a), run = (s, ...a) => db.prepare(s).run(...a);
  const who = h => one('SELECT ckey FROM su WHERE handle=?', String(h || ''))?.ckey;
  const no = (s, msg, code = 403) => s.status(code).json({ ok: false, msg });
  app.use((q, s, next) => { try {
    const u = q.headers.authorization && me(q); if (!u) return next();
    const k = u.ckey, m = one('SELECT * FROM mod_state WHERE ckey=?', k), b = q.body || {}, now = Date.now();
    if (m && (m.removed || m.suspended > now) && !q.path.startsWith('/mod/')) return no(s, m.removed ? 'This account has been removed.' : 'This account is suspended.');
    const sending = q.method === 'POST' && ((q.path === '/dm/do' && (b.t || b.img || b.act === 'send')) || q.path === '/dmx/up' || q.path === '/dmx/forward' || (q.path === '/dmx/timer' && b.secs !== undefined) || (q.path === '/dmx/call' && b.type === 'offer'));
    if (!sending) return next();
    if (m && m.muted > now) return no(s, 'You are muted for now and cannot send messages or call.');
    const to = who(b.h);
    if (to && !one('SELECT 1 FROM dm WHERE (a=? AND b=?) OR (a=? AND b=?)', k, to, to, k) && !one('SELECT 1 FROM mod_start WHERE k=? AND p=?', k, to)) {
      const fresh = now - (one('SELECT at FROM accounts WHERE ckey=?', k)?.at || 0) < 6048e5, max = fresh ? 5 : 20;
      if (one('SELECT COUNT(*) n FROM mod_start WHERE k=? AND at>?', k, now - 864e5).n >= max) return no(s, `You can start ${max} new chats a day. Try again tomorrow.`, 429);
      run('INSERT INTO mod_start VALUES(?,?,?)', k, to, now);
    }
    next();
  } catch (e) { console.error('mod', e); next(); } });
  app.post('/mod/report', (q, s) => {
    const u = me(q), b = q.body || {}; if (!u) return no(s, 'Please log in.', 401);
    const k = u.ckey, t = who(b.h); if (!t || t === k || !limit('rep' + k, 10, 864e5)) return no(s, 'Could not send the report.', 400);
    const copy = db.prepare('SELECT a,t,at FROM dm WHERE ((a=? AND b=?) OR (a=? AND b=?)) AND del=0 ORDER BY id DESC LIMIT 20').all(k, t, t, k)
      .reverse().map(x => ({ from: x.a === k ? 'reporter' : 'reported', t: x.t, at: x.at }));
    run('INSERT INTO mod_report(by_key,target,reason,copy,at) VALUES(?,?,?,?,?)', k, t, String(b.reason || '').slice(0, 300), JSON.stringify(copy), Date.now());
    s.json({ ok: true });
  });
  app.get('/mod/me', (q, s) => { const u = me(q); if (!u) return no(s, 'Please log in.', 401);
    const w = one('SELECT warn FROM mod_state WHERE ckey=?', u.ckey)?.warn; if (w) run('UPDATE mod_state SET warn=NULL WHERE ckey=?', u.ckey); s.json({ ok: true, warn: w || '', handle: one('SELECT handle FROM su WHERE ckey=?', u.ckey)?.handle || '' }); });
  app.get('/admin/mod', (q, s) => adm(q, s) && s.json({ ok: true, list: db.prepare('SELECT r.id,r.reason,r.copy,r.at,a.handle target,b.handle reporter FROM mod_report r LEFT JOIN su a ON a.ckey=r.target LEFT JOIN su b ON b.ckey=r.by_key WHERE r.done=0 ORDER BY r.id DESC LIMIT 50').all(),
    flags: db.prepare('SELECT s.handle, COUNT(*) n FROM mod_start m JOIN su s ON s.ckey=m.k WHERE m.at>? GROUP BY m.k HAVING n>=5 ORDER BY n DESC LIMIT 30').all(Date.now() - 864e5) }));
  app.post('/admin/mod', (q, s) => { if (!adm(q, s)) return; const { id, h, act, note } = q.body || {};
    if (act === 'dismiss') { run('UPDATE mod_report SET done=1 WHERE id=?', +id); return s.json({ ok: true }); }
    const k = who(h); if (!k) return no(s, 'Member not found.', 404);
    run('INSERT OR IGNORE INTO mod_state(ckey) VALUES(?)', k);
    const set = { warn: ['warn=?', String(note || 'Please follow the community rules.').slice(0, 300)], mute: ['muted=?', Date.now() + 864e5], suspend: ['suspended=?', Date.now() + 6048e5], remove: ['removed=?', 1] }[act];
    if (set) run(`UPDATE mod_state SET ${set[0]} WHERE ckey=?`, set[1], k);
    else if (act === 'restore') run('UPDATE mod_state SET muted=0,suspended=0,removed=0 WHERE ckey=?', k);
    else return no(s, 'Unknown action.', 400);
    s.json({ ok: true });
  });
  db.exec('CREATE TABLE IF NOT EXISTS dmx_file(id INTEGER PRIMARY KEY,a TEXT,b TEXT,name TEXT,mime TEXT,data BLOB,at INTEGER)');
  db.exec('CREATE TABLE IF NOT EXISTS dmx_once(id INTEGER PRIMARY KEY)');
  const sig = new Map(), E = process.env;
  let wp = null;
  try { if (E.VAPID_PUBLIC && E.VAPID_PRIVATE) { wp = require('web-push'); wp.setVapidDetails(E.VAPID_SUBJECT || 'mailto:support@example.com', E.VAPID_PUBLIC, E.VAPID_PRIVATE); } } catch (e) { console.log('calls: push off'); wp = null; }
  const notify = (to, body) => { try { const r = wp && get('SELECT sub FROM eng_push WHERE ckey=?', to);
    if (r) wp.sendNotification(JSON.parse(r.sub), JSON.stringify({ title: 'Money Engines call', body, tag: 'call', url: './' }), { TTL: 40, urgency: 'high' }).catch(() => {}); } catch (e) {} };
  const get = (s, ...a) => db.prepare(s).get(...a);
  const route = (m, p, f) => app[m](p, (q, s) => { try {
    const u = me(q); if (!u || u.blocked) return s.status(401).json({ ok: false, msg: 'Please log in.' });
    if (!limit('dmx' + ipOf(q), 120, 6e4)) return s.status(429).json({ ok: false, msg: 'Slow down a little.' });
    f(q, s, u.ckey);
  } catch (e) { console.error('dmx', e); s.status(500).json({ ok: false, msg: 'Server error.' }); } });
  const peer = (k, h) => { const p = get('SELECT ckey FROM su WHERE handle=?', String(h || ''));
    return p && p.ckey !== k && !get('SELECT 1 FROM dm_block WHERE (a=? AND b=?) OR (a=? AND b=?)', k, p.ckey, p.ckey, k) ? p.ckey : null; };
  route('post', '/dmx/up', (q, s, k) => {
    const b = q.body || {}, to = peer(k, b.h), data = Buffer.from(String(b.data || ''), 'base64');
    if (!to || !data.length || data.length > 2e6 || !limit('dmxf' + k, 20, 864e5)) return s.status(400).json({ ok: false, msg: 'Could not send. Files can be up to 2 MB, 20 a day.' });
    const name = String(b.name || 'file').replace(/[\[\]<>\r\n]/g, '').slice(0, 80), mime = String(b.mime || '').slice(0, 80);
    const id = db.prepare('INSERT INTO dmx_file(a,b,name,mime,data,at) VALUES(?,?,?,?,?,?)').run(k, to, name, mime, data, Date.now()).lastInsertRowid;
    if (b.once) db.prepare('INSERT INTO dmx_once VALUES(?)').run(id);
    db.prepare('INSERT INTO dm(a,b,t,at) VALUES(?,?,?,?)').run(k, to, `📎 ${b.once ? 'View once photo' : name} [f:${id}]`, Date.now());
    s.json({ ok: true });
  });
  route('get', '/dmx/file/:id', (q, s, k) => {
    const f = get('SELECT * FROM dmx_file WHERE id=?', +q.params.id);
    if (!f || (f.a !== k && f.b !== k) || !get('SELECT 1 FROM dm WHERE a=? AND b=? AND del=0 AND t LIKE ?', f.a, f.b, `%[f:${f.id}]`)) return s.status(404).end();
    const once = get('SELECT 1 FROM dmx_once WHERE id=?', f.id);
    if (once) { if (k !== f.b) return s.status(403).end();
      db.prepare('UPDATE dm SET t=? WHERE a=? AND b=? AND t LIKE ?').run('👁 View once photo opened', f.a, f.b, `%[f:${f.id}]`);
      db.prepare('DELETE FROM dmx_file WHERE id=?').run(f.id); s.set('Cache-Control', 'no-store'); }
    s.set('X-Content-Type-Options', 'nosniff').attachment(f.name).type('application/octet-stream').send(f.data);
  });
  db.exec('CREATE TABLE IF NOT EXISTS dmx_star(k TEXT,id INTEGER,PRIMARY KEY(k,id))');
  const mine = (id, k) => get('SELECT * FROM dm WHERE id=? AND (a=? OR b=?) AND del=0', +id, k, k);
  route('post', '/dmx/forward', (q, s, k) => {
    const b = q.body || {}, to = peer(k, b.h), m = mine(b.id, k);
    if (!to || !m || !limit('dmxw' + k, 30, 36e5)) return s.status(400).json({ ok: false, msg: 'Could not forward that message.' });
    let t = m.t; const x = String(t || '').match(/^📎 .* \[f:(\d+)\]$/);
    if (x) { const f = get('SELECT * FROM dmx_file WHERE id=? AND a=? AND b=?', +x[1], m.a, m.b);
      if (!f || get('SELECT 1 FROM dmx_once WHERE id=?', f.id)) return s.status(404).json({ ok: false, msg: 'This cannot be forwarded.' });
      const id = db.prepare('INSERT INTO dmx_file(a,b,name,mime,data,at) VALUES(?,?,?,?,?,?)').run(k, to, f.name, f.mime, f.data, Date.now()).lastInsertRowid;
      t = t.replace(/\[f:\d+\]$/, `[f:${id}]`); }
    db.prepare('INSERT INTO dm(a,b,t,at,img) VALUES(?,?,?,?,?)').run(k, to, t, Date.now(), m.img);
    s.json({ ok: true });
  });
  route('post', '/dmx/star', (q, s, k) => {
    const id = +(q.body || {}).id; if (!mine(id, k)) return s.status(404).json({ ok: false, msg: 'Message not found.' });
    const on = !db.prepare('DELETE FROM dmx_star WHERE k=? AND id=?').run(k, id).changes;
    if (on) db.prepare('INSERT INTO dmx_star VALUES(?,?)').run(k, id);
    s.json({ ok: true, on });
  });
  route('get', '/dmx/stars', (q, s, k) => s.json({ ok: true, list: db.prepare('SELECT m.id,m.t,m.at FROM dmx_star x JOIN dm m ON m.id=x.id WHERE x.k=? AND m.del=0 ORDER BY m.at DESC LIMIT 100').all(k) }));
  db.exec('CREATE TABLE IF NOT EXISTS dmx_timer(x TEXT,y TEXT,secs INTEGER,since INTEGER,PRIMARY KEY(x,y))');
  const sweep = () => { try { for (const r of db.prepare('SELECT * FROM dmx_timer').all()) {
    const a = [r.x, r.y, r.y, r.x, r.since, Date.now() - r.secs * 1000], w = '((a=? AND b=?) OR (a=? AND b=?)) AND at>? AND at<?';
    db.prepare(`DELETE FROM dmx_file WHERE ${w}`).run(...a); db.prepare(`DELETE FROM dm WHERE ${w}`).run(...a); } } catch (e) { console.error('sweep', e.message); } };
  setInterval(sweep, 5000).unref();
  route('post', '/dmx/timer', (q, s, k) => {
    const b = q.body || {}, to = peer(k, b.h); if (!to) return s.status(403).json({ ok: false, msg: 'Not available for this chat.' });
    const [x, y] = [k, to].sort(), now = Date.now();
    if (b.secs === undefined) return s.json({ ok: true, secs: get('SELECT secs FROM dmx_timer WHERE x=? AND y=?', x, y)?.secs || 0 });
    const secs = [30, 60, 300, 3600, 86400, 604800].includes(+b.secs) ? +b.secs : 0; sweep();
    db.prepare('DELETE FROM dmx_timer WHERE x=? AND y=?').run(x, y);
    if (secs) db.prepare('INSERT INTO dmx_timer VALUES(?,?,?,?)').run(x, y, secs, now);
    db.prepare('INSERT INTO dm(a,b,t,at) VALUES(?,?,?,?)').run(k, to, secs ? `⏱ Disappearing messages on: ${({ 30: '30 seconds', 60: '1 minute', 300: '5 minutes', 3600: '1 hour', 86400: '24 hours', 604800: '7 days' })[secs]}` : '⏱ Disappearing messages off', now);
    s.json({ ok: true, secs });
  });
  route('post', '/dmx/call', (q, s, k) => {
    const b = q.body || {}, to = peer(k, b.h); if (!to) return s.status(403).json({ ok: false, msg: 'You cannot call this member.' });
    const u = get('SELECT handle,name FROM su WHERE ckey=?', k);
    const list = (sig.get(to) || []).filter(x => Date.now() - x.at < 45000);
    list.push({ h: u.handle, name: u.name, type: b.type, sdp: b.sdp, video: !!b.video, at: Date.now() }); sig.set(to, list.slice(-5));
    if (b.type === 'offer') notify(to, `${u.name || u.handle} is calling you. Open the app now to answer.`);
    s.json({ ok: true });
  });
  route('get', '/dmx/sig', (q, s, k) => {
    const list = (sig.get(k) || []).filter(x => Date.now() - x.at < 45000); sig.delete(k);
    const ice = [{ urls: 'stun:stun.l.google.com:19302' }];
    if (E.TURN_URL) ice.push({ urls: E.TURN_URL.split(',').map(x => x.trim()), username: E.TURN_USER, credential: E.TURN_PASS });
    s.set('Cache-Control', 'no-store').json({ ok: true, list, ice });
  });
};
else (function auth2() {
  const base = () => ((window.W17_AUTH || {}).api || '').replace(/\/$/, '');
  const post = async (path, body, tok) => { const j = await (await fetch(base() + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body) })).json(); if (!j.ok) throw new Error(j.msg || 'Request failed. Try again.'); return j; };
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const save = async () => { const u = read('w17users', {})[read('w17u', '')], tok = read('w17tok', ''); if (!u || !u.pw || !tok) return;
    const mark = u.id + u.pw; if (read('w17synced', '') === mark) return;
    try { await post('/auth2/save', { user: u }, tok); localStorage.setItem('w17synced', JSON.stringify(mark)); } catch (e) {} };
  setInterval(save, 15000); save();
  const d = document.createElement('dialog'); d.id = 'auth2';
  d.innerHTML = `<style>#auth2{width:min(360px,92%);border:0;border-radius:20px;padding:20px;background:#fff;color:#111b21}#auth2 input,#auth2 button{display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:13px;border-radius:12px;font-size:16px;border:1px solid #c9d1df;background:#fff;color:#111b21}#auth2 .go{background:#0B1F3A;color:#fff;border:0}</style>
<h3>Restore your account</h3><input name="phone" type="tel" placeholder="Phone number" aria-label="Phone number"><button data-a="send">Send SMS code</button><input name="code" inputmode="numeric" placeholder="SMS code" aria-label="SMS code"><input name="pw" type="password" placeholder="Password" aria-label="Password"><button class="go" data-a="go">Restore and log in</button><button data-a="close">Cancel</button><p aria-live="polite"></p>`;
  document.body.append(d);
  d.onclick = async e => { const a = e.target.dataset?.a; if (!a) return; if (a === 'close') return d.close();
    const val = n => d.querySelector(`[name=${n}]`).value.trim(), say = t => d.querySelector('p').textContent = t;
    let c = val('phone').replace(/[\s-]/g, ''); if (/^0\d{10}$/.test(c)) c = '+234' + c.slice(1);
    e.target.disabled = true; say('Please wait…');
    try {
      if (a === 'send') { await post('/send-code', { contact: c }); say('Code sent. Enter it with your password.'); }
      else { if (!d.dataset.ok || d.dataset.ok !== c) { await post('/verify-code', { contact: c, code: val('code') }).catch(() => { throw new Error('That code is wrong or has expired.'); }); d.dataset.ok = c; }
        const j = await post('/auth2/restore', { contact: c, password: d.querySelector('[name=pw]').value }), all = read('w17users', {});
        all[j.user.id] = j.user; localStorage.setItem('w17users', JSON.stringify(all)); localStorage.setItem('w17u', JSON.stringify(j.user.id)); localStorage.setItem('w17tok', JSON.stringify(j.token)); location.reload(); }
    } catch (x) { say(x.message); }
    e.target.disabled = false; };
  setInterval(() => { const f = document.getElementById('fg'); if (!f || document.getElementById('a2open')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'a2open'; b.className = f.className; b.textContent = 'New browser? Restore your account'; b.onclick = () => d.showModal(); f.after(b); }, 700);
})();
if (typeof window !== 'undefined') (function start() {
  const dm = document.getElementById('dm');
  if (!dm || typeof mkApi !== 'function') return setTimeout(start, 300);
  const d = '#mkbd.dk .cm dialog.set';
  document.head.insertAdjacentHTML('beforeend', `<style>
#mkbd .cm article:has(details[open]){overflow:visible!important;position:relative;z-index:30;content-visibility:visible!important;contain:none!important}
#mkbd .cm .acts details{position:relative}
#mkbd .cm .acts details[open]>:not(summary){display:block}
#mkbd .cm .acts .dmxmenu{position:absolute;right:0;bottom:100%;z-index:40;width:210px;background:#fff;color:#172033;border:1px solid #c9d1df;border-radius:14px;padding:6px;box-shadow:0 12px 30px #0005}
#mkbd .cm .acts .dmxmenu button{display:block!important;width:100%!important;font-size:15px!important;text-align:left;padding:11px!important;color:inherit!important}
#mkbd.dk .cm .acts .dmxmenu{background:#12213a;color:#e8edf6;border-color:#3b4d70}
${d},${d} :is(b,p,h4,label,summary,.lk,.up,span,small,div){color:#e8edf6!important}
${d},${d} .sh{background:#12213a!important}${d} :is(input,textarea,select){background:#0b1426!important;color:#fff!important;border:1px solid #5a6c90!important}
#mkbd .cm dialog.set .out{color:#d92d20!important}
#mkbd .cm dialog.set :is(details>summary,.up,button.lk:not([data-x])){border:1px solid #8894ab88!important;border-radius:12px!important;padding:10px 12px!important;margin:6px 0;min-height:46px;display:flex;justify-content:space-between!important;cursor:pointer}
#mkbd .cm dialog.set :is(details>summary,.up,button.lk:not([data-x]))::after{content:'›';font-size:22px;color:#D4A537}
#mkbd .cm dialog.set details[open]>summary::after{transform:rotate(90deg)}
#dm .dmav:not(.on)::after{content:'';position:absolute;right:0;bottom:0;width:11px;height:11px;border-radius:50%;background:#98a2b3;border:2px solid #fff}
#dm #dmsub.live{color:#4ade80;font-weight:700}
#dmx-call{position:fixed;inset:0;width:100%;height:100%;max-width:100%;max-height:100%;border:0;margin:0;padding:0;background:radial-gradient(circle at top,#1c4a7e,#06101f 70%);color:#fff;text-align:center;overflow:hidden}
#dmx-call header{position:absolute;top:calc(48px + env(safe-area-inset-top));width:100%;text-shadow:0 1px 4px #000a}
#dmx-call .face{width:120px;height:120px;margin:0 auto;border-radius:50%;background:#D4A537;color:#0B1F3A;font:700 48px/120px system-ui;box-shadow:0 0 0 12px #D4A53733}
#dmx-call h2{margin:22px 0 4px}#dmx-call p{margin:0;opacity:.85}
#dmx-call video{position:absolute;object-fit:cover}#dmx-call .far{inset:0;width:100%;height:100%;opacity:0}#dmx-call .me{display:none}
#dmx-call.vid .far{opacity:1;object-fit:contain}#dmx-call.vid .me{display:block;right:14px;bottom:150px;width:105px;height:150px;border-radius:16px;z-index:1}#dmx-call.vid .face{display:none}
#dmx-call nav{position:absolute;bottom:calc(28px + env(safe-area-inset-bottom));width:100%;display:flex;justify-content:space-evenly;z-index:2}
#dmx-call label{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px}
#dmx-call button{width:62px;height:62px;border-radius:50%;border:0;background:#ffffff2e;color:#fff;cursor:pointer}
#dmx-call .lit{background:#fff;color:#06101f}#dmx-call .red{background:#e5263a}#dmx-call .green{background:#1faa59}#dmx-call .red svg{transform:rotate(135deg)}
#dm{background:#eef1f6!important}#dm header{box-shadow:0 2px 10px #0003}
#dmlist{background:radial-gradient(#0b1f3a12 1px,transparent 1px) 0 0/18px 18px}
#dm .dmrow{border-radius:14px!important;box-shadow:0 1px 3px #0b1f3a1f}
#dm .dmm{border-radius:14px!important;box-shadow:0 1px 2px #0003;font-size:15px;line-height:1.4}
#dm .dmm.me{background:linear-gradient(135deg,#1b4578,#12325a)!important;border-bottom-right-radius:4px!important}#dm .dmm:not(.me){border-bottom-left-radius:4px!important}
#dm footer{border-radius:0!important;box-shadow:0 -2px 10px #0b1f3a14}
#dmform,#dmx-rec{display:flex;align-items:center;gap:2px!important}
#dmform :is(textarea,input:not([type=file])){flex:1;min-width:0;border-radius:22px!important;background:#f0f2f7!important;color:#172033!important;border:1px solid #d5dbe6!important}
#dm #dmform button{min-width:36px;padding:0;color:#4a5a75}#dm #dmform #dmsend{min-width:44px;height:44px;border-radius:50%;background:#D4A537;color:#0B1F3A}
#dmx-rec{gap:10px!important;color:#172033}#dmx-rec span{flex:1;opacity:.6}#dmx-rec i{width:10px;height:10px;border-radius:50%;background:#e5263a;animation:dmxp 1s infinite alternate}@keyframes dmxp{to{opacity:.2}}
#dm #dmx-rec button:last-child{width:44px;height:44px;border-radius:50%;background:#D4A537;color:#0B1F3A}
.dmx-voice{display:flex;align-items:center;gap:8px;min-width:210px}#dm .dmx-voice button{width:40px;height:40px;border-radius:50%;background:#D4A537;color:#0B1F3A}
.dmx-voice input{flex:1;min-width:0;accent-color:#D4A537}.dmx-voice em{font:normal 12px system-ui}
.dmx-file{display:block;padding:8px 12px!important;border:1px solid #D4A537!important;border-radius:12px}
</style>`);
  /* Keep all six community tabs visible on a phone */
  document.head.insertAdjacentHTML('beforeend', '<style>@media(max-width:600px){#mkbd#mkbd .cm nav{display:flex;gap:2px;overflow:visible}#mkbd#mkbd .cm nav button{flex:1 1 0;min-width:0;flex-direction:column;justify-content:center;gap:3px;padding:7px 1px;font-size:10px;border-radius:12px;white-space:nowrap}}</style>');
  /* Community "More": open the choices in a top-layer sheet so nothing can clip or hide them */
  const ms = document.createElement('dialog'); ms.id = 'dmx-more-sheet'; document.body.append(ms);
  ms.onclick = e => { if (e.target === ms) ms.close(); };
  document.addEventListener('click', e => {
    const s = e.target.closest?.('.cm summary'); if (!s || !/⋯|More/.test(s.textContent) || s.parentElement.classList.contains('cmmenu')) return;
    const items = [...s.parentElement.querySelectorAll('button')]; if (!items.length) return;
    e.preventDefault(); e.stopPropagation(); ms.textContent = ''; ms.className = document.querySelector('#mkbd.dk') ? 'dark' : '';
    [...items, null].forEach(o => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o ? (o.textContent.trim() || o.getAttribute('aria-label') || o.title || 'Option') : 'Cancel';
      b.onclick = () => { ms.close(); o?.click(); }; ms.append(b); });
    ms.showModal();
  }, true);

  const $ = s => dm.querySelector(s), peer = () => window.W17_peer;
  const api = () => ((window.W17_AUTH || {}).api || '').replace(/\/$/, ''), auth = () => ({ Authorization: 'Bearer ' + LS('w17tok', '') });
  const P = { phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.200A2 2 0 0 1 4.100 2h3a2 2 0 0 1 2 1.700c.1 1 .4 1.900.7 2.800a2 2 0 0 1-.5 2.100L8.100 9.900a16 16 0 0 0 6 6l1.300-1.300a2 2 0 0 1 2.100-.4c.9.300 1.800.6 2.800.7a2 2 0 0 1 1.700 2z', video: 'M3 6h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM16 10.500 23 7v10l-7-3.500', clip: 'm21.400 11.100-9.200 9.200a6 6 0 0 1-8.500-8.500l9.200-9.200a4 4 0 0 1 5.700 5.700l-9.200 9.200a2 2 0 0 1-2.800-2.800l8.500-8.500', mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3', stop: 'M6 6h12v12H6z', file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6', play: 'M6 4v16l14-8z' };
  const svg = n => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:middle"><path d="${P[n]}"/></svg>`;
  const btn = (text, label, fn) => { const b = document.createElement('button'); b.type = 'button'; if (P[text]) b.innerHTML = svg(text); else b.textContent = text; b.title = label; b.setAttribute('aria-label', label); b.onclick = e => { e.stopPropagation(); fn(b); }; return b; };
  const voiceCall = btn('phone', 'Voice call', () => call(false)), videoCall = btn('video', 'Video call', () => call(true));
  $('#dmfind').before(voiceCall, videoCall);
  const pick = document.createElement('input'); pick.type = 'file'; pick.hidden = true;
  const upload = async (blob, name) => {
    if (blob.size > 2e6) return alert('Files can be up to 2 MB.');
    const h = peer(), data = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(blob); });
    try { await mkApi('/dmx/up', { h, name, mime: blob.type, data }); } catch (e) { alert(mkErr(e)); }
  };
  pick.onchange = () => { const f = pick.files[0]; pick.value = ''; if (f) upload(f, f.name); };
  Object.assign(P, { flag: 'M4 22V4h12l-2 4 2 4H4', screen: 'M3 4h18v12H3zM8 20h8M12 16v4M9 10l3-3 3 3M12 7v6', trash: 'M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6', send: 'M22 2 11 13M22 2l-7 20-4-9-9-4z', pause: 'M8 5v14M16 5v14', flip: 'M20 7h-9a6 6 0 0 0-6 6M17 3l4 4-4 4M4 17h9a6 6 0 0 0 6-6M7 21l-4-4 4-4', micoff: 'M2 2l20 20M9 9v3a3 3 0 0 0 5 2M15 9V5a3 3 0 0 0-6-1M19 10v2a7 7 0 0 1-1 3M5 10v2a7 7 0 0 0 12 5M12 19v3', vidoff: 'M2 2l20 20M10 6h3a2 2 0 0 1 2 2v3l8-4v10M15 15v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2' });
  const clock = n => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
  let rec, secs, tick, keep;
  const bar = document.createElement('div'); bar.id = 'dmx-rec'; bar.hidden = true;
  const time = document.createElement('b'), stop = ok => { keep = ok; rec?.stop(); };
  bar.append(btn('trash', 'Cancel recording', () => stop(false)), document.createElement('i'), time, Object.assign(document.createElement('span'), { textContent: 'Recording…' }), btn('send', 'Send voice note', () => stop(true)));
  $('#dmform').before(bar);
  const mic = btn('mic', 'Record voice note', async () => {
    if (rec) return;
    try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = []; rec = new MediaRecorder(s);
      rec.ondataavailable = e => parts.push(e.data);
      rec.onstop = () => { s.getTracks().forEach(t => t.stop()); clearInterval(tick); bar.hidden = true; $('#dmform').hidden = false; const type = rec.mimeType; rec = null;
        if (keep) upload(new Blob(parts, { type }), `Voice note ${secs}s.${type.includes('mp4') ? 'm4a' : 'webm'}`); };
      secs = 0; time.textContent = '0:00'; bar.hidden = false; $('#dmform').hidden = true; rec.start();
      tick = setInterval(() => { time.textContent = clock(++secs); if (secs >= 120) stop(true); }, 1000);
    } catch (e) { alert('Allow microphone access to record.'); }
  });
  $('#dmform').prepend(btn('clip', 'Attach file', () => pick.click()), mic, pick);
  const players = new Map();
  const player = (id, name) => {
    if (players.has(id)) return players.get(id);
    const box = document.createElement('span'), line = document.createElement('input'), t = document.createElement('em'), len = +(name.match(/ (\d+)s\./) || [])[1] || 0;
    box.className = 'dmx-voice'; line.type = 'range'; line.max = 100; line.value = 0; line.setAttribute('aria-label', 'Seek'); t.textContent = clock(len);
    let au;
    const b = btn('play', 'Play voice note', async () => {
      if (!au) { const r = await fetch(api() + '/dmx/file/' + id, { headers: auth() }); if (!r.ok) return alert('Voice note not available.');
        au = new Audio(URL.createObjectURL(new Blob([await r.blob()], { type: name.endsWith('m4a') ? 'audio/mp4' : 'audio/webm' })));
        au.ontimeupdate = () => { if (len) line.value = au.currentTime / len * 100; t.textContent = clock(au.currentTime); };
        au.onplay = () => b.innerHTML = svg('pause'); au.onpause = () => b.innerHTML = svg('play'); au.onended = () => { line.value = 0; t.textContent = clock(len); }; }
      au.paused ? au.play() : au.pause();
    });
    line.oninput = () => { if (au && len) au.currentTime = line.value / 100 * len; };
    box.append(b, line, t); players.set(id, box); return box;
  };
  const decorate = () => {
    const on = $('#dmsub').textContent === 'online'; $('#dmsub').classList.toggle('live', on);
    voiceCall.hidden = videoCall.hidden = !peer() || $('#dmback').hidden;
    dm.querySelectorAll('.dmm').forEach(m => [...m.childNodes].forEach(n => {
      const x = n.nodeType === 3 && n.textContent.match(/^📎 (.*) \[f:(\d+)\]$/); if (!x) return;
      if (x[1] === 'View once photo') { const mine = m.classList.contains('me');
        const v = btn(mine ? '① View once photo sent' : '① Tap to view once', 'View once photo', () => mine ? alert('Only the recipient can open it, one time.') : viewOnce(x[2])); v.className = 'dmx-file'; return n.replaceWith(v); }
      if (x[1].startsWith('Voice note')) return n.replaceWith(player(x[2], x[1]));
      const b = btn('file', 'Download file', async () => {
        const r = await fetch(api() + '/dmx/file/' + x[2], { headers: auth() }); if (!r.ok) return alert('File not available.');
        const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = x[1]; a.click();
      }); b.append(' ' + x[1]); b.className = 'dmx-file'; n.replaceWith(b);
    }));
  };
  new MutationObserver(decorate).observe(dm, { childList: true, subtree: true, characterData: true });

  /* Calls (WebRTC) */
  const ui = document.createElement('dialog'); ui.id = 'dmx-call'; document.body.append(ui);
  let pc, stream, other, ice = [], timer, ringer, talk, facing = 'user', shared;
  const send = (type, extra) => mkApi('/dmx/call', { h: other, type, ...extra });
  const q = s => ui.querySelector(s), quiet = () => { clearInterval(ringer); navigator.vibrate?.(0); };
  const end = tell => { shared?.stop(); shared = null; if (tell && other) send('end').catch(() => {}); clearTimeout(timer); clearInterval(talk); quiet(); pc?.close(); stream?.getTracks().forEach(t => t.stop()); pc = stream = other = null; ui.close(); };
  ui.oncancel = e => { e.preventDefault(); end(true); };
  const ring = () => { let a; try { a = new AudioContext(); } catch (e) { return; }
    const beep = () => { const o = a.createOscillator(), g = a.createGain(); g.gain.value = .08; o.frequency.value = 440; o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + .8); navigator.vibrate?.([400, 200, 400]); };
    beep(); ringer = setInterval(beep, 2500); };
  const round = (icon, label, fn, cls = '') => { const w = document.createElement('label'), b = btn(icon, label, fn); b.className = cls; w.append(b, label); return w; };
  const controls = video => { const c = q('nav'); c.textContent = '';
    const toggle = (kind, on, off, label) => round(on, label, b => { const t = stream?.getTracks().find(t => t.kind === kind); if (!t) return; t.enabled = !t.enabled; b.innerHTML = svg(t.enabled ? on : off); b.classList.toggle('lit', !t.enabled); });
    c.append(toggle('audio', 'mic', 'micoff', 'Mute'));
    if (video) c.append(toggle('video', 'video', 'vidoff', 'Camera'), round('flip', 'Flip', async b => { if (shared) return alert('Stop sharing first.');
      const old = stream?.getVideoTracks()[0], sender = pc?.getSenders().find(x => x.track?.kind === 'video');
      if (!old || !sender || b.disabled) return; b.disabled = true;
      const next = facing === 'user' ? 'environment' : 'user', on = old.enabled;
      const get = async v => (await navigator.mediaDevices.getUserMedia({ video: v })).getVideoTracks()[0];
      old.stop(); stream.removeTrack(old);
      let nt;
      try { nt = await get({ facingMode: { exact: next } }); facing = next; }
      catch (e) { try { nt = await get({ facingMode: facing }); } catch (x) {} alert('Could not switch camera.'); }
      if (nt) { if (!pc) nt.stop(); else { nt.enabled = on; await sender.replaceTrack(nt); stream.addTrack(nt); q('.me').srcObject = stream; q('.me').style.transform = facing === 'user' ? 'scaleX(-1)' : ''; } }
      b.disabled = false; }));
    const camera = () => pc?.getSenders().find(x => x.track?.kind === 'video');
    const unshare = async b => { if (!shared) return; shared.stop(); shared = null; b.classList.remove('lit'); const cam = stream?.getVideoTracks()[0]; if (cam) await camera()?.replaceTrack(cam); };
    if (video) c.append(round('screen', 'Share', async b => {
      if (shared) return unshare(b);
      if (!navigator.mediaDevices.getDisplayMedia) return alert('This browser cannot share the screen. Try Chrome or Edge on a computer.');
      if (!camera()) return alert('Wait for the call to connect.');
      try { const t = (await navigator.mediaDevices.getDisplayMedia({ video: true })).getVideoTracks()[0];
        if (!pc) return t.stop();
        await camera().replaceTrack(t); shared = t; b.classList.add('lit'); t.onended = () => unshare(b);
      } catch (e) {}
    }));
    c.append(round('phone', 'End', () => end(true), 'red')); };
  const screen = (name, status, video) => { ui.className = video ? 'vid' : '';
    ui.innerHTML = `<video class="far" autoplay playsinline></video><video class="me" autoplay playsinline muted></video><header><div class="face"></div><h2></h2><p aria-live="polite"></p></header><nav></nav>`;
    q('.face').textContent = name.replace('@', '').charAt(0).toUpperCase(); q('h2').textContent = name; q('p').textContent = status; if (!ui.open) ui.showModal(); };
  async function connect(video) {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: video && { facingMode: facing } });
    pc = new RTCPeerConnection({ iceServers: ice }); stream.getTracks().forEach(t => pc.addTrack(t, stream));
    q('.me').srcObject = stream; q('.me').style.transform = facing === 'user' ? 'scaleX(-1)' : ''; pc.ontrack = e => q('.far').srcObject = e.streams[0]; controls(video);
    pc.onconnectionstatechange = () => { if (pc?.connectionState === 'connected') { clearTimeout(timer); quiet(); clearInterval(talk); let n = 0; q('p').textContent = '0:00'; talk = setInterval(() => q('p').textContent = clock(++n), 1000); } if (pc?.connectionState === 'failed') { alert('The call could not connect.'); end(true); } };
  }
  async function describe(desc) { await pc.setLocalDescription(desc);
    await new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); pc.onicegatheringstatechange = () => pc.iceGatheringState === 'complete' && r(); setTimeout(r, 2500); });
    return pc.localDescription.sdp; }
  async function call(video) {
    if (pc || other) return; other = peer(); screen($('#dmname').textContent, 'Calling…', video); controls(video);
    try { await poll(); await connect(video); await send('offer', { sdp: await describe(await pc.createOffer()), video });
      timer = setTimeout(() => { alert('No answer.'); end(true); }, 40000);
    } catch (e) { alert('Could not start the call. Check camera and microphone access.'); end(true); }
  }
  async function poll() {
    if (!LS('w17tok', '')) return;
    const j = await mkApi('/dmx/sig'); ice = j.ice;
    for (const s of j.list) {
      if (s.type === 'offer' && !other) { other = s.h; screen(s.name, s.video ? 'Incoming video call' : 'Incoming voice call', s.video); if (!(localStorage.dmx_mute || '').includes(`"${s.h}"`)) ring();
        q('nav').append(round('phone', 'Decline', () => end(true), 'red'), round(s.video ? 'video' : 'phone', 'Accept', async () => { quiet(); clearTimeout(timer); q('p').textContent = 'Connecting…'; q('nav').textContent = '';
          try { await connect(s.video); await pc.setRemoteDescription({ type: 'offer', sdp: s.sdp }); await send('answer', { sdp: await describe(await pc.createAnswer()) }); }
          catch (e) { alert('Could not answer the call.'); end(true); } }, 'green'));
        timer = setTimeout(() => end(false), 40000); }
      else if (s.h === other && s.type === 'answer' && pc) await pc.setRemoteDescription({ type: 'answer', sdp: s.sdp });
      else if (s.h === other && s.type === 'end') end(false);
    }
  }
  setInterval(() => { if (!document.hidden || other) poll().catch(() => {}); }, 3000);
  /* WhatsApp-style composer and chat look */
  const form = $('#dmform'), box = $('#dmin'), sendBtn = $('#dmsend'), pill = document.createElement('div'); pill.className = 'dmx-pill';
  pill.append($('#dmmoji'), box, form.querySelector('[title="Attach file"]'), $('#dmcam'));
  form.prepend(pill); form.append(mic);
  const swap = () => { const typed = !!box.value.trim(); sendBtn.hidden = !typed; mic.hidden = typed; };
  box.addEventListener('input', swap); setInterval(swap, 400); swap();
  const doodle = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='90' fill='none' stroke='%23786c5a' stroke-opacity='.13' stroke-width='1.5'%3E%3Cpath d='M10 12h18v12H18l-5 5v-5h-3zM62 10a9 9 0 1 0 .1 0M20 62l6-12 6 12zM58 56q8-10 16 0t-16 16zM45 36h10M50 31v10'/%3E%3C/svg%3E")`;
  document.head.insertAdjacentHTML('beforeend', `<style>
#dm,#dm footer{background:#efeae2!important}#dm footer{box-shadow:none!important;border:0!important}
#dmlist{background:#efeae2 ${doodle}!important;padding-inline:14px!important}
#dmlist:has(.dmrow){background:#fff!important;padding:0!important;gap:0!important}
#dm .dmrow{border:0!important;border-radius:0!important;box-shadow:none!important;width:100%;margin:0!important;padding:11px 14px!important;min-height:74px}
#dm .dmrow .mid{flex:1;min-width:0;border-bottom:1px solid #e9edef;padding-bottom:10px}
#dm .dmrow .mid :is(b,small){display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#dm .dmrow .mid b{font-size:16px;color:#111b21}#dm .dmrow .mid small{color:#667781;font-size:13.5px}
#dm .dmrow .dmav{width:52px;height:52px;flex:none}#dm .dmn{background:#1faa59!important;color:#fff!important}
#dm .dmm{border-radius:8px!important;color:#111b21!important;background:#fff;position:relative;box-shadow:0 1px 1px #0b141a22!important;padding:6px 9px}
#dm .dmm.me{background:#d9fdd3!important}
#dm .dmm:not(.same):not(.dmdots)::before{content:'';position:absolute;top:0;left:-7px;border:8px solid transparent;border-top-color:#fff;border-right:0;border-left-width:7px}
#dm .dmm.me:not(.same)::before{left:auto;right:-7px;border-top-color:#d9fdd3;border-right:7px solid transparent;border-left:0}
#dm .dmm:not(.same):not(.me){border-top-left-radius:0!important}#dm .dmm.me:not(.same){border-top-right-radius:0!important}
#dm .dmm small{color:#667781;opacity:1}#dm .dmm .read{color:#1d9bd7}
#dmlist span.dmday{align-self:center;background:#fff;color:#54656f;border-radius:8px;padding:5px 12px;font-size:12px;box-shadow:0 1px 1px #0002}
#dmform{align-items:flex-end!important;gap:6px!important}
#dmform .dmx-pill{flex:1;min-width:0;display:flex;align-items:flex-end;background:#fff;border-radius:24px;padding:2px 6px;box-shadow:0 1px 2px #0002}
#dm #dmform .dmx-pill textarea{background:transparent!important;border:0!important;outline:0;box-shadow:none;padding:12px 4px!important;font-size:16px}
#dm #dmform .dmx-pill button{background:none;border:0;min-width:38px;height:46px;color:#54656f}
#dm #dmform>button{flex:none;width:48px;height:48px;min-width:48px;border:0;border-radius:50%;background:#1faa59!important;color:#fff!important;display:grid;place-items:center}
#dm #dmform>button[hidden]{display:none}#dm #dmform #dmsend{width:48px;height:48px;min-width:48px;background:#1faa59!important;color:#fff!important}#dm #dmform #dmsend[hidden]{display:none}
#dmx-rec{background:#fff;border-radius:28px;padding:4px 6px}#dm #dmx-rec button:last-child{background:#1faa59;color:#fff}
#dm .dmx-voice button,#dm .dmx-voice input{accent-color:#1faa59}#dm .dmx-voice button{background:#1faa59;color:#fff}
</style>`);
  const rep = document.createElement('dialog'); rep.id = 'dmx-rep'; document.body.append(rep);
  rep.innerHTML = `<h3>Report this member</h3><p>The last 20 messages in this chat will be sent to the admin.</p><select aria-label="Reason"><option>Scam or fraud</option><option>Harassment or threats</option><option>Spam</option><option>Sexual content</option><option>Other</option></select><div></div>`;
  rep.lastChild.append(btn('Cancel', 'Cancel', () => rep.close()), btn('Send report', 'Send report', async () => {
    try { await mkApi('/mod/report', { h: peer(), reason: rep.querySelector('select').value }); rep.close(); alert('Report sent.'); } catch (e) { alert(mkErr(e)); } }));
  const flag = btn('flag', 'Report member', () => rep.showModal()); voiceCall.before(flag);
  new MutationObserver(() => flag.hidden = voiceCall.hidden).observe(voiceCall, { attributes: true }); flag.hidden = voiceCall.hidden;
  document.head.insertAdjacentHTML('beforeend', '<style>#dmx-rep{width:min(340px,92%);border:0;border-radius:18px;padding:18px;background:#fff;color:#172033}#dmx-rep select{width:100%;padding:11px;font-size:16px}#dmx-rep div{display:flex;justify-content:flex-end;gap:8px;margin-top:14px}#dmx-rep button{padding:10px 16px;border-radius:99px;border:1px solid #c9d1df;background:#fff;color:#172033}#dmx-rep button:last-child{background:#b42318;color:#fff;border:0}</style>');
  /* Clean chat header: secondary actions live in one menu */
  const menu = document.createElement('div'); menu.id = 'dmx-menu'; menu.hidden = true;
  const item = (label, fn) => menu.append(btn(label, label, () => { menu.hidden = true; fn(); }));
  item('Search', () => $('#dmfind').click());
  item('Report', () => rep.showModal());
  item('Block / Unblock', () => $('#dmblock').click());
  item('Close chat', () => $('#dmx').click());
  const more = btn('⋮', 'More options', () => menu.hidden = !menu.hidden); more.id = 'dmx-more';
  $('#dmtop').append(more, menu); dm.addEventListener('click', () => menu.hidden = true);
  const mode = () => dm.classList.toggle('dmx-chat', !$('#dmback').hidden);
  new MutationObserver(mode).observe($('#dmback'), { attributes: true }); mode();
  document.head.insertAdjacentHTML('beforeend', `<style>
#dm header{border-radius:0!important;padding:calc(8px + env(safe-area-inset-top)) 6px 8px!important}
#dm #dmtop{display:flex!important;align-items:center;gap:2px!important;position:relative;flex-wrap:nowrap!important}
#dm #dmwho{flex:1 1 0!important;min-width:0!important;margin-left:8px;text-align:left}
#dm #dmwho :is(b,small){display:block;white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis;writing-mode:horizontal-tb}
#dm #dmname{font-size:17px}#dm #dmsub{font-size:12.5px;opacity:.85}#dm.dmx-chat #dmsub:empty::after{content:'offline'}
#dm #dmtop button{flex:0 0 auto!important;width:40px!important;min-width:0!important;height:42px;padding:0!important;background:none!important;border:0!important;color:#fff!important}
#dm #dmtop #dmback{width:28px!important}#dm #dmface .dmav{width:40px;height:40px}
#dm.dmx-chat #dmtop :is(#dmfind,#dmblock,#dmx,[title="Report member"]){display:none!important}
#dm:not(.dmx-chat) #dmx-more{display:none}
#dm #dmx-menu{position:absolute;top:100%;right:4px;z-index:50;background:#fff;border-radius:10px;box-shadow:0 8px 28px #0005;padding:6px 0;min-width:190px}
#dm #dmx-menu[hidden]{display:none}#dm #dmtop #dmx-menu button{display:block;width:100%!important;text-align:left;padding:0 18px!important;color:#111b21!important;font-size:15px}
#dm #dmtop #dmx-more{font-size:24px}
#dm #dmform textarea{scrollbar-width:none;resize:none}#dm #dmform textarea::-webkit-scrollbar{display:none}
#dm .dmm{font-size:15px!important;padding:5px 9px 4px!important}#dm .dmm small{font-size:10.5px!important;line-height:1.2}
#dm .dmm:has(>i){color:#667781!important;font-size:13.5px!important}
</style>`);
  /* Full emoji picker, built from Unicode ranges */
  const range = (...r) => { const out = []; for (let i = 0; i < r.length; i += 2) for (let c = r[i]; c <= r[i + 1]; c++) { const e = String.fromCodePoint(c); if (/\p{Emoji_Presentation}/u.test(e)) out.push(e); } return out; };
  const flags = 'NG GH KE ZA EG CM CI SN TZ UG RW ET MA DZ US GB CA IE FR DE IT ES PT NL BE CH SE NO DK PL RU UA TR SA AE QA IL IN PK BD CN JP KR ID MY SG PH TH VN AU NZ BR AR MX CO CL PE JM'.split(' ').map(c => String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt())));
  const groups = {
    '😀': [...range(0x1F600, 0x1F64F, 0x1F910, 0x1F92F, 0x1F970, 0x1F97A, 0x1FAE0, 0x1FAE8), '☺️'],
    '👍': [...range(0x1F440, 0x1F487, 0x1F48B, 0x1F48F, 0x1F4AA, 0x1F4AA, 0x1F90C, 0x1F90F, 0x1F918, 0x1F91F, 0x1F930, 0x1F93E, 0x1F9B5, 0x1F9DF, 0x1FAF0, 0x1FAF8), '✌️', '☝️', '✍️'],
    '❤️': ['❤️', ...range(0x1F48C, 0x1F48E, 0x1F490, 0x1F49F, 0x1F9E1, 0x1F9E1, 0x1F90D, 0x1F90E, 0x2728, 0x2728)],
    '🐶': range(0x1F400, 0x1F43F, 0x1F330, 0x1F344, 0x1F980, 0x1F9AE, 0x1F300, 0x1F320),
    '🍔': range(0x1F345, 0x1F37F, 0x1F950, 0x1F96F, 0x1F9C0, 0x1F9CB, 0x1FAD0, 0x1FAD9),
    '⚽': range(0x26BD, 0x26BE, 0x1F380, 0x1F3CF, 0x1F3D0, 0x1F3F0, 0x1F680, 0x1F6C5),
    '💡': range(0x1F4A0, 0x1F4FF, 0x1F500, 0x1F53D, 0x2705, 0x2757, 0x1F9E2, 0x1F9FF),
    '🏳️': flags
  };
  const emo = $('#dmemo'), tabs = document.createElement('div'), grid = document.createElement('div');
  tabs.className = 'dmx-tabs'; grid.className = 'dmx-grid';
  const cell = e => { const b = document.createElement('button'); b.type = 'button'; b.dataset.emo = b.textContent = e; return b; };
  const recent = () => { try { return JSON.parse(localStorage.dmxr || '[]'); } catch (x) { return []; } };
  const show = k => { grid.replaceChildren(...(k === '🕘' ? recent() : groups[k]).map(cell)); grid.scrollTop = 0; [...tabs.children].forEach(t => t.classList.toggle('on', t.title === k)); };
  ['🕘', ...Object.keys(groups)].forEach(k => { const t = btn(k, k, () => show(k)); tabs.append(t); });
  grid.addEventListener('click', e => { const v = e.target.dataset.emo; if (v) try { localStorage.dmxr = JSON.stringify([v, ...recent().filter(x => x !== v)].slice(0, 32)); } catch (x) {} });
  emo.replaceChildren(tabs, grid); show('😀');

  const down = btn('⌄', 'Go to latest message', () => list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' })), list = $('#dmlist');
  down.id = 'dmx-down'; down.hidden = true; $('footer').append(down);
  list.addEventListener('scroll', () => down.hidden = !$('#dmback') || $('#dmback').hidden || list.scrollHeight - list.scrollTop - list.clientHeight < 250);
  document.head.insertAdjacentHTML('beforeend', `<style>
#dm footer{position:relative}
#dm #dmemo:not([hidden]){display:flex!important;flex-direction:column;background:#fff;border-radius:16px;margin:0 0 8px;padding:0;overflow:hidden;max-height:none}
#dm .dmx-tabs{display:flex;border-bottom:1px solid #e9edef}#dm #dmemo .dmx-tabs button{flex:1;padding:8px 0;font-size:20px;background:none;border:0;border-bottom:3px solid transparent}#dm #dmemo .dmx-tabs button.on{border-bottom-color:#1faa59}
#dm .dmx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(42px,1fr));align-content:start;height:min(240px,34vh);overflow-y:auto}
#dm #dmemo .dmx-grid button{height:44px;font-size:27px;background:none;border:0;padding:0}
#dm #dmx-down{position:absolute;right:14px;bottom:calc(100% + 8px);width:40px;height:40px;border-radius:50%;border:0;background:#fff;color:#54656f;font-size:22px;box-shadow:0 2px 8px #0004}#dm #dmx-down[hidden]{display:none}
#dm .dmx-voice input{appearance:none;height:4px;border-radius:2px;background:#b7c9b2}#dm .dmx-voice input::-webkit-slider-thumb{appearance:none;width:13px;height:13px;border-radius:50%;background:#1faa59}
</style>`);
  /* Forward and starred messages */
  const sheet = document.createElement('dialog'); sheet.id = 'dmx-list'; document.body.append(sheet);
  const open = (title, items) => { sheet.textContent = ''; const h = document.createElement('h3'); h.textContent = title;
    sheet.append(h, ...items, btn('Close', 'Close', () => sheet.close())); if (!sheet.open) sheet.showModal(); };
  const stars = async () => { try { const j = await mkApi('/dmx/stars');
    open(j.list.length ? 'Starred messages' : 'No starred messages yet', j.list.map(m => {
      const text = (m.t || 'Photo').replace(/ \[f:\d+\]$/, '');
      return btn(`★ ${text.slice(0, 140)} · ${new Date(m.at).toLocaleDateString()}`, 'Remove star', async () => { await mkApi('/dmx/star', { id: m.id }); stars(); });
    })); } catch (e) { alert(mkErr(e)); } };
  const forward = async id => { try { const j = await mkApi('/dm/inbox');
    open('Forward to', j.chats.map(c => btn(c.name, c.name, async () => { try { await mkApi('/dmx/forward', { id, h: c.h }); sheet.close(); alert('Forwarded to ' + c.name); } catch (e) { alert(mkErr(e)); } })));
  } catch (e) { alert(mkErr(e)); } };
  let picked;
  dm.addEventListener('click', e => { const m = e.target.closest('.dmm'); if (m) picked = m.dataset.id; }, true);
  dm.addEventListener('contextmenu', e => { const m = e.target.closest('.dmm'); if (m) picked = m.dataset.id; }, true);
  dm.addEventListener('keydown', e => { const m = e.target.closest('.dmm'); if (m) picked = m.dataset.id; }, true);
  dm.addEventListener('touchstart', e => { const m = e.target.closest('.dmm'); if (m) picked = m.dataset.id; }, { capture: true, passive: true });
  new MutationObserver(() => {
    const r = dm.querySelector('[data-act="reply"]'); if (!r || r.parentElement.querySelector('.dmx-act')) return;
    const id = picked, close = () => r.parentElement.querySelector('[data-act="close"]')?.click(); if (!id) return;
    const f = btn('Forward', 'Forward', () => { close(); forward(id); });
    const s = btn('Star / Unstar', 'Star or unstar', async () => { close(); try { const j = await mkApi('/dmx/star', { id }); alert(j.on ? 'Message starred.' : 'Star removed.'); } catch (e) { alert(mkErr(e)); } });
    f.className = s.className = 'dmx-act'; r.after(f, s);
  }).observe(dm, { childList: true, subtree: true });
  item('Starred messages', stars);
  document.head.insertAdjacentHTML('beforeend', '<style>#dmx-list{width:min(360px,92%);max-height:75vh;border:0;border-radius:18px;padding:16px;background:#fff;color:#111b21}#dmx-list h3{margin:0 0 8px}#dmx-list button{display:block;width:100%;text-align:left;padding:13px 4px;border:0;border-bottom:1px solid #e9edef;background:none;color:#111b21;font-size:15px}#dmx-list button:last-child{text-align:center;color:#1faa59;font-weight:700;border:0}</style>');
  /* Fine, subtle chat wallpaper */
  const art = ['M2 3h16v10H9l-4 4v-4H2z', 'M10 2a8 8 0 1 0 .1 0M10 6v8M12.500 7.500h-4v2.500h3v2.500h-4', 'M2 16l5-6 4 3 7-9M13 4h5v5', 'M10 2l2.400 5 5.600.7-4 3.800 1 5.500-5-2.800-5 2.800 1-5.500-4-3.800 5.600-.7z', 'M3 6h14v11H3zM3 6l10-3v3M13 11h4', 'M10 17S2 12 2 7a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10z', 'M7 14h6M8 17h4M10 2a5 5 0 0 1 3 9v3H7v-3a5 5 0 0 1 3-9z', 'M2 9l16-7-5 16-3-6z', 'M3 4h6l1 2 1-2h6v13h-6l-1 1-1-1H3zM10 6v11'];
  const spots = [[8,10,-12],[58,4,10],[108,16,-6],[160,6,14],[30,52,8],[84,58,-15],[136,50,6],[180,62,-10],[6,104,14],[56,98,-8],[108,108,12],[158,100,-14],[30,148,-6],[82,152,10],[134,146,-12],[178,158,8],[58,182,6],[152,184,-8]];
  const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="208" height="208" fill="none" stroke="#8a7d6a" stroke-opacity=".17" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${spots.map(([x, y, r], i) => `<path transform="translate(${x} ${y}) rotate(${r} 10 10)" d="${art[i % art.length]}"/>`).join('')}</svg>`;
  document.head.insertAdjacentHTML('beforeend', `<style>
#dm,#dm footer{background:#efeae2!important}
#dmlist:not(:has(.dmrow)){background:url("data:image/svg+xml,${encodeURIComponent(tile)}") 0 0/208px 208px,linear-gradient(#efeae2,#efeae2)!important}
</style>`);
  /* Pin, mute, archive, location, disappearing messages */
  const saved = key => { try { return JSON.parse(localStorage['dmx_' + key] || '[]'); } catch (x) { return []; } };
  let showArchived = false;
  const arrange = () => { const l = $('#dmlist'), pins = saved('pin'), mutes = saved('mute'), arch = saved('arch'); let hidden = 0;
    l.querySelectorAll('.dmrow').forEach(r => { const h = r.dataset.open, away = arch.includes(h); if (away) hidden++;
      r.style.order = pins.includes(h) ? -1 : 0; r.style.display = away !== showArchived ? 'none' : ''; r.classList.toggle('pinned', pins.includes(h)); r.classList.toggle('muted', mutes.includes(h)); });
    let a = l.querySelector('.dmx-arch'); if ((!hidden && !showArchived) || !l.querySelector('.dmrow')) return a?.remove();
    const text = showArchived ? 'Back to chats' : `Archived (${hidden})`;
    if (!a) { a = btn('', 'Archived chats', () => { showArchived = !showArchived; arrange(); }); a.className = 'dmx-arch'; l.append(a); }
    if (a.textContent !== text) a.textContent = text; };
  new MutationObserver(arrange).observe($('#dmlist'), { childList: true });
  const flip = (key, on, off) => () => { const h = peer(), v = saved(key), had = v.includes(h);
    localStorage['dmx_' + key] = JSON.stringify(had ? v.filter(x => x !== h) : [...v, h]); arrange(); alert(had ? off : on); };
  item('Pin / Unpin', flip('pin', 'Chat pinned.', 'Chat unpinned.'));
  item('Mute / Unmute', flip('mute', 'Chat muted.', 'Chat unmuted.'));
  item('Archive / Unarchive', flip('arch', 'Chat archived.', 'Chat restored.'));
  item('Send my location', () => { const h = peer();
    if (!navigator.geolocation) return alert('Location is not available on this device.');
    navigator.geolocation.getCurrentPosition(async p => { if (!confirm('Send your current location to this member?')) return;
      try { await mkApi('/dm/do', { h, t: `📍 My location: https://maps.google.com/?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}` }); } catch (e) { alert(mkErr(e)); } },
      () => alert('Allow location access to share it.'), { enableHighAccuracy: true, timeout: 15000 }); });
  item('Disappearing messages', async () => { const h = peer(); try { const now = (await mkApi('/dmx/timer', { h })).secs;
    open('Disappearing messages', [[0, 'Off'], [30, '30 seconds'], [60, '1 minute'], [300, '5 minutes'], [3600, '1 hour'], [86400, '24 hours'], [604800, '7 days']].map(([secs, label]) => btn((secs === now ? '● ' : '○ ') + label, label, async () => {
      try { await mkApi('/dmx/timer', { h, secs }); sheet.close(); } catch (e) { alert(mkErr(e)); } })));
  } catch (e) { alert(mkErr(e)); } });
  arrange();
  document.head.insertAdjacentHTML('beforeend', '<style>#dmlist:has(.dmrow){display:flex;flex-direction:column}#dm .dmrow{flex:none}#dm .dmrow.pinned .end::after{content:"📌";font-size:12px}#dm .dmrow.muted .end::before{content:"🔕";font-size:12px}#dm .dmrow.muted .dmn{background:#98a2b3!important}#dm .dmx-arch{order:2;padding:14px;border:0;background:none;color:#1faa59;font-weight:700}#dmx-menu{max-height:65vh;overflow-y:auto}</style>');
  /* Chat theme, independent of the app theme */
  const dark = () => { const v = localStorage.dmx_theme || 'light'; return v === 'dark' || (v === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); };
  const paint = () => [dm, sheet, rep].forEach(x => { x.classList.toggle('dmx-d', dark()); x.classList.toggle('dmx-l', !dark()); });
  const themes = () => open('Chat theme', [['light', 'Light'], ['dark', 'Dark'], ['auto', 'Same as phone']].map(([v, label]) => btn(((localStorage.dmx_theme || 'light') === v ? '● ' : '○ ') + label, label, () => { localStorage.dmx_theme = v; paint(); sheet.close(); })));
  item('Chat theme', themes);
  const tb = btn('◐', 'Chat theme', themes); tb.id = 'dmx-theme'; $('#dmfind').before(tb);
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', paint); paint();
  const R = ':is(#dm#dm#dm,#dmx-list#dmx-list#dmx-list,#dmx-rep#dmx-rep#dmx-rep)', S = ':is(#_#_#_,dialog.set)';
  const css = `
${R}.dmx-l{--bg:#efeae2;--card:#fff;--ink:#111b21;--mut:#5b6b75;--mine:#d9fdd3;--line:#dfe3e6;color-scheme:light}
${R}.dmx-d{--bg:#0b141a;--card:#202c33;--ink:#e9edef;--mut:#9fb0ba;--mine:#005c4b;--line:#33444e;color-scheme:dark}
${R} *{-webkit-text-fill-color:currentColor!important}
:is(#dmx-list,#dmx-rep):is(.dmx-l,.dmx-d),${R} :is(h3,p,select,option,button):not(header *){color:var(--ink)!important}
:is(#dmx-list,#dmx-rep):is(.dmx-l,.dmx-d),${R} :is(select,option,#dmx-menu,#dmemo,.dmrow,.dmx-pill,#dmx-rec,#dmx-down,span.dmday,div:has(>[data-act=reply])){background-color:var(--card)!important}
${R} :is(#dmlist,footer,.dmx-pill,#dmemo,#dmx-rec,#dmx-menu,div:has(>[data-act=reply])) :is(*):not(.dmx-voice button,.dmn){color:var(--ink)!important}
${R} :is(textarea,input[type=search]){color:var(--ink)!important;background-color:var(--card)!important}${R} textarea::placeholder{color:var(--mut)!important}
${R} :is(#dmlist small,.dmm small,.dmm small *,.dmrow small,span.dmday,#dmnote){color:var(--mut)!important}${R} .dmm small .read{color:#35b7f0!important}
${R} .dmm{background:var(--card)!important;color:var(--ink)!important}${R} .dmm.me{background:var(--mine)!important}
${R} .dmm.me:not(.same)::before{border-top-color:var(--mine)!important}${R} .dmm:not(.me):not(.same)::before{border-top-color:var(--card)!important}
${R} .dmrow .mid{border-color:var(--line)!important}
#dm.dmx-d,#dm.dmx-d footer{background:var(--bg)!important}#dm.dmx-d #dmlist:not(:has(.dmrow)){background:var(--bg)!important}#dm.dmx-d #dmlist:has(.dmrow){background:var(--card)!important}
${S}{--i:#111b21;--c:#fff;background:var(--c)!important;color-scheme:light}
:is(#mkbd#mkbd#mkbd.dk dialog.set){--i:#e9eef8;--c:#12213a;color-scheme:dark}
${S},${S} *:not(.out,.fb){color:var(--i)!important;-webkit-text-fill-color:currentColor!important}
${S} :is(details,summary,.sh,.up,.lk,input,textarea,select,option){background-color:var(--c)!important}
${S} .out{color:#d92d20!important;-webkit-text-fill-color:#d92d20!important}
#dmx-more-sheet{width:100%;max-width:520px;margin:auto auto 0;border:0;border-radius:18px 18px 0 0;padding:8px 0 calc(8px + env(safe-area-inset-bottom));background:#fff;color:#111b21}
#dmx-more-sheet::backdrop{background:#0008}#dmx-more-sheet button{display:block!important;width:100%;padding:15px 20px;border:0;background:none;text-align:left;font-size:16px;color:#111b21!important;-webkit-text-fill-color:#111b21!important}
#dmx-more-sheet.dark{background:#12213a}#dmx-more-sheet.dark button{color:#e9eef8!important;-webkit-text-fill-color:#e9eef8!important}`;
  setTimeout(() => document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`), 0);
  /* View once photos */
  const viewOnce = async id => {
    const r = await fetch(api() + '/dmx/file/' + id, { headers: auth(), cache: 'no-store' }); if (!r.ok) return alert('This photo is no longer available.');
    const url = URL.createObjectURL(new Blob([await r.blob()], { type: 'image/jpeg' })), v = document.createElement('dialog'), img = document.createElement('img');
    v.style.cssText = 'width:100%;height:100%;max-width:100%;max-height:100%;border:0;padding:12px;background:#000;text-align:center';
    img.src = url; img.alt = 'View once photo'; if (wm.style.backgroundImage) v.append(wm.cloneNode()); img.style.cssText = 'max-width:100%;max-height:85%;-webkit-touch-callout:none;pointer-events:none';
    const c = btn('Close', 'Close', () => v.close()); c.style.cssText = 'display:block;margin:14px auto;padding:12px 28px;border-radius:99px;border:0';
    v.append(img, c); v.onclose = () => { URL.revokeObjectURL(url); v.remove(); }; document.body.append(v); v.showModal();
  };
  const onceIn = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true }); $('footer').append(onceIn);
  onceIn.onchange = async () => { const f = onceIn.files[0], h = peer(); onceIn.value = ''; if (!f) return;
    try { const im = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      if (!confirm('Send this as a view-once photo?')) return;
      await mkApi('/dmx/up', { h, once: true, name: 'once.jpg', mime: 'image/jpeg', data: c.toDataURL('image/jpeg', .8).split(',')[1] });
    } catch (e) { alert(mkErr(e)); } };
  item('View-once photo', () => onceIn.click());
  const onceBtn = btn('①', 'Send view-once photo', () => onceIn.click()); $('.dmx-pill').append(onceBtn);
  /* Traceable watermark, and blur when the app is left */
  const wm = document.createElement('div'); wm.className = 'dmx-wm'; wm.setAttribute('aria-hidden', 'true'); dm.append(wm);
  const stamp = async () => { if (!LS('w17tok', '')) { wm.style.backgroundImage = ''; return; }
    try { const j = await mkApi('/mod/me'); if (j.warn) alert('Warning from admin: ' + j.warn); if (!j.handle) return;
      const t = ('@' + j.handle).replace(/[<>&"']/g, '');
      wm.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="190" height="130"><text x="20" y="80" transform="rotate(-28 95 65)" font-family="sans-serif" font-size="15" fill="#808080" fill-opacity=".2">${t}</text></svg>`)}")`;
    } catch (e) {} };
  stamp();
  const hide = on => dm.classList.toggle('dmx-hide', on);
  document.addEventListener('visibilitychange', () => { hide(document.hidden); if (!document.hidden) stamp(); });
  addEventListener('blur', () => hide(true)); addEventListener('focus', () => hide(false)); dm.addEventListener('pointerdown', () => hide(false), true);
  document.head.insertAdjacentHTML('beforeend', '<style>.dmx-wm{position:fixed;inset:0;pointer-events:none;z-index:40}#dm.dmx-hide :is(#dmlist,#dmtop){filter:blur(14px)}</style>');
  /* Swipe feedback, visible theme button, readable message menu, rounder bubbles */
  Object.assign(P, { theme: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18M12 7h5M12 11h8M12 15h7' });
  tb.innerHTML = svg('theme');
  let drag, x0, y0;
  const lst = $('#dmlist'), rest = () => { if (drag) { drag.style.transform = ''; drag.classList.remove('swiping'); } drag = null; };
  lst.addEventListener('touchstart', e => { drag = e.target.closest('.dmm[data-id]'); x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  lst.addEventListener('touchmove', e => { if (!drag) return; const dx = e.touches[0].clientX - x0, dy = Math.abs(e.touches[0].clientY - y0);
    if (dy > 40) return rest();
    if (Math.abs(dx) > 8) { drag.classList.add('swiping'); drag.classList.toggle('left', dx < 0); drag.style.transform = `translateX(${Math.max(-90, Math.min(dx, 90))}px)`; } }, { passive: true });
  ['touchend', 'touchcancel'].forEach(n => lst.addEventListener(n, rest, { passive: true }));
  setTimeout(() => document.head.insertAdjacentHTML('beforeend', `<style>
#dm#dm#dm #dmtop #dmx-theme#dmx-theme{width:36px!important;height:36px!important;border:0!important;box-shadow:none!important;outline-offset:2px;background:none!important;color:#fff!important;margin:0 2px}
#dm .dmm{touch-action:pan-y;transition:transform .15s}#dm .dmm.swiping{transition:none}
#dm .dmm.swiping::after{content:'↩';position:absolute;left:-34px;top:50%;margin-top:-14px;width:28px;height:28px;line-height:28px;text-align:center;border-radius:50%;background:#1faa59;color:#fff}
#dm .dmm.swiping.left::after{left:auto;right:-34px}
#dm#dm#dm .dmm{border-radius:20px!important;padding:8px 13px 6px!important;box-shadow:0 1px 3px #0000001f!important}
#dm#dm#dm .dmm.me{border-bottom-right-radius:6px!important}#dm#dm#dm .dmm:not(.me){border-bottom-left-radius:6px!important}
#dm#dm#dm .dmm::before{display:none}
#dm#dm#dm #dmsheet{background:var(--card)!important;border-radius:26px 26px 0 0}
#dm#dm#dm #dmsheet button{background:var(--bg)!important;color:var(--ink)!important;-webkit-text-fill-color:var(--ink)!important;border:1px solid var(--line)!important;border-radius:999px!important;min-height:46px;margin-top:6px}
#dm#dm#dm #dmsheet>button{text-align:center}
</style>`), 0);
  /* Shortcut from messages to the community */
  Object.assign(P, { people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.900M16 3.100a4 4 0 0 1 0 7.800' });
  const commBtn = btn('people', 'Community', () => { $('#dmx').click(); if (location.hash === '#community') dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = 'community'; });
  commBtn.id = 'dmx-comm'; tb.after(commBtn);
  setTimeout(() => document.head.insertAdjacentHTML('beforeend', '<style>#dm#dm#dm #dmtop #dmx-comm#dmx-comm{width:36px!important;color:#fff!important;background:none!important;border:0!important}</style>'), 0);
  /* Invite phone contacts with the member's referral link; contacts stay on this device */
  const myLink = () => { try { const u = JSON.parse(localStorage.w17users)[JSON.parse(localStorage.w17u)]; if (!u?.code) return '';
    return (typeof refLink === 'function' && refLink(u.code)) || location.origin + location.pathname + '?ref=' + u.code; } catch (e) { return ''; } };
  const invite = () => { const link = myLink(); if (!link) return alert('Log in to get your referral link.');
    const text = `Join me on Money Engines: ${link}`;
    const copy = btn('Copy my invite link', 'Copy my invite link', async () => { try { await navigator.clipboard.writeText(link); alert('Link copied.'); } catch (e) { prompt('Copy your link:', link); } });
    const share = btn('Share invite link', 'Share invite link', () => navigator.share ? navigator.share({ text }).catch(() => {}) : copy.click());
    const pickBtn = btn('Choose from my contacts', 'Choose from my contacts', async () => {
      if (!navigator.contacts?.select) return alert('This browser cannot open your contacts. Use "Share invite link" instead.');
      let list; try { list = await navigator.contacts.select(['name', 'tel'], { multiple: true }); } catch (e) { return alert('Contacts could not be opened.'); }
      const rows = list.filter(c => c.tel?.[0]).map(c => { let n = c.tel[0].replace(/[^\d+]/g, ''); if (/^0\d{10}$/.test(n)) n = '+234' + n.slice(1);
        const name = c.name?.[0] || n, wa = () => window.open(`https://wa.me/${n.replace('+', '')}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
        const row = document.createElement('div'), b = document.createElement('b'); b.textContent = name;
        row.append(b, btn('WhatsApp', 'Invite ' + name + ' on WhatsApp', wa), btn('SMS', 'Invite ' + name + ' by SMS', () => { location.href = `sms:${n}?body=${encodeURIComponent(text)}`; })); return row; });
      if (rows.length) open('Send invites', rows); });
    open('Invite friends', [pickBtn, share, copy]); };
  const invBtn = btn('invite', 'Invite contacts', invite); invBtn.id = 'dmx-invite';
  Object.assign(P, { invite: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M22 11h-6' }); invBtn.innerHTML = svg('invite');
  tb.before(invBtn); item('Invite contacts', invite);
  setTimeout(() => document.head.insertAdjacentHTML('beforeend', '<style>#dm#dm#dm #dmtop #dmx-invite#dmx-invite{width:36px!important;color:#fff!important;background:none!important;border:0!important}#dm#dm#dm.dmx-chat #dmtop #dmx-invite#dmx-invite{display:none!important}#dmx-list#dmx-list div{display:flex;align-items:center;gap:6px;border-bottom:1px solid #8884}#dmx-list#dmx-list div b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#dmx-list#dmx-list div button{width:auto;border:1px solid #1faa59;border-radius:99px;padding:7px 12px;margin:6px 0}</style>'), 0);
  /* AI assistant: a pinned row on the chat list, plus a menu entry inside chats */
  const askAI = () => { if (typeof openChat !== 'function') return alert('The assistant is not available right now.'); $('#dmx').click(); openChat('bot'); };
  const aiRow = () => { const l = $('#dmlist'), had = l.querySelector('.dmx-ai');
    if (!$('#dmback').hidden) return had?.remove(); if (had) return;
    const b = btn('', 'Ask the AI assistant', askAI); b.className = 'dmx-ai';
    b.innerHTML = '<span aria-hidden="true">✦</span><span><b>AI Assistant</b><small>Ask anything about Money Engines</small></span>'; l.prepend(b); };
  new MutationObserver(aiRow).observe($('#dmlist'), { childList: true }); new MutationObserver(aiRow).observe($('#dmback'), { attributes: true }); aiRow();
  item('Ask AI Assistant', askAI);
  setTimeout(() => document.head.insertAdjacentHTML('beforeend', `<style>
#dm#dm#dm #dmlist .dmx-ai{order:-2;flex:none;display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:11px 14px;border:0;border-bottom:1px solid var(--line)!important;background:var(--card)!important;color:var(--ink)!important}
#dm .dmx-ai>span:first-child{flex:none;width:52px;height:52px;border-radius:50%;background:#0B1F3A;color:#D4A537!important;display:grid;place-items:center;font-size:24px}
#dm .dmx-ai b,#dm .dmx-ai small{display:block}#dm .dmx-ai small{color:var(--mut)!important;font-size:13px}
</style>`), 0);
  /* Make the assistant obvious in both views */
  const aiBar = btn('✦ Ask AI Assistant', 'Ask the AI assistant', askAI); aiBar.id = 'dmx-aibar';
  dm.querySelector('header').after(aiBar);
  setTimeout(() => document.head.insertAdjacentHTML('beforeend', `<style>
#dm#dm#dm #dmx-aibar{display:none;flex:none;width:100%;min-height:42px;border:0;background:#D4A537!important;color:#0B1F3A!important;-webkit-text-fill-color:#0B1F3A!important;font-weight:700;font-size:14.5px;cursor:pointer}
#dm#dm#dm.dmx-chat #dmx-aibar{display:block}
#dm#dm#dm #dmlist .dmx-ai{background:linear-gradient(90deg,#D4A53740,#D4A53714),var(--card)!important;border-left:5px solid #D4A537!important;min-height:76px}
#dm#dm#dm #dmlist .dmx-ai b{font-size:16.5px}
#dm#dm#dm #dmlist .dmx-ai::after{content:'Ask now';margin-left:auto;flex:none;background:#0B1F3A;color:#fff;-webkit-text-fill-color:#fff;border-radius:99px;padding:8px 13px;font-size:13px;font-weight:700}
#dm .dmx-ai>span:nth-child(2){min-width:0}
</style>`), 0);
  /* Branded sparkle for the assistant */
  let sparks = 0; const spark = (n, id = ++sparks) => `<svg viewBox="0 0 32 32" width="${n}" height="${n}" aria-hidden="true"><defs><linearGradient id="dmxg${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E3A1"/><stop offset="1" stop-color="#D4A537"/></linearGradient></defs><path fill="url(#dmxg${id})" d="M13 4c1.400 7.600 3.400 9.600 11 11-7.600 1.400-9.600 3.400-11 11-1.400-7.600-3.400-9.600-11-11 7.600-1.400 9.600-3.400 11-11z"/><path fill="#1faa59" d="M25 2c.6 3.200 1.800 4.400 5 5-3.200.6-4.400 1.800-5 5-.6-3.200-1.800-4.400-5-5 3.200-.6 4.400-1.800 5-5z"/></svg>`;
  aiBar.innerHTML = spark(22) + ' Ask AI Assistant';
  const brand = () => { const i = dm.querySelector('.dmx-ai>span:first-child'); if (i && !i.querySelector('svg')) i.innerHTML = spark(32); };
  new MutationObserver(brand).observe($('#dmlist'), { childList: true }); brand();
  setTimeout(() => document.head.insertAdjacentHTML('beforeend', '<style>#dm#dm#dm #dmx-aibar{background:#0B1F3A!important;color:#F6E3A1!important;-webkit-text-fill-color:#F6E3A1!important;border-bottom:2px solid #D4A537!important}#dm#dm#dm.dmx-chat #dmx-aibar{display:flex;align-items:center;justify-content:center;gap:8px}#dm#dm#dm .dmx-ai>span:first-child{box-shadow:inset 0 0 0 2px #D4A537}</style>'), 0);
  /* The same symbol on the assistant's own button and window */
  const mark = () => {
    const f = document.querySelector('#cfab>span'); if (f && !f.querySelector('.dmx-mark')) f.innerHTML = `<i class="dmx-mark">${spark(32)}</i>`;
    const h = document.querySelector('#cpn')?.firstElementChild; if (h && !h.querySelector('.dmx-mark')) h.insertAdjacentHTML('afterbegin', `<i class="dmx-mark">${spark(26)}</i>`); };
  mark(); setInterval(mark, 1500);
  setTimeout(() => document.head.insertAdjacentHTML('beforeend', '<style>#cfab#cfab{background:#0B1F3A!important;border:2px solid #D4A537!important}.dmx-mark{display:inline-flex;align-items:center;justify-content:center;font-style:normal;margin-right:6px;vertical-align:middle}#cfab .dmx-mark{margin:0}</style>'), 0);
  setInterval(() => { if (!document.hidden) stamp(); }, 60000);
  decorate();
})();
