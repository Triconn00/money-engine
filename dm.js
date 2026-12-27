/* Direct chat + red badge counts. One file: the server requires it, the browser loads it. */
if (typeof window === 'undefined') module.exports = ({ app, db, limit, ipOf, me }) => {
  db.exec(`CREATE TABLE IF NOT EXISTS dm(id INTEGER PRIMARY KEY,a TEXT,b TEXT,t TEXT,at INTEGER,seen INTEGER DEFAULT 0,del INTEGER DEFAULT 0,re INTEGER,rx TEXT DEFAULT '');
  CREATE INDEX IF NOT EXISTS dm_b ON dm(b,seen);CREATE TABLE IF NOT EXISTS dm_on(ckey TEXT PRIMARY KEY,at INTEGER);
  CREATE TABLE IF NOT EXISTS dm_seen(ckey TEXT PRIMARY KEY,posts INTEGER);
  CREATE TABLE IF NOT EXISTS dm_block(a TEXT,b TEXT,PRIMARY KEY(a,b))`);
  for (const c of ['img TEXT', 'ed INTEGER']) try { db.exec('ALTER TABLE dm ADD COLUMN ' + c); } catch (e) {}
  const get = (s, ...a) => db.prepare(s).get(...a), all = (s, ...a) => db.prepare(s).all(...a), run = (s, ...a) => db.prepare(s).run(...a);
  const safe = (f, d) => { try { return f(); } catch (e) { return d; } };
  const typing = new Map(), no = (s, c, msg) => s.status(c).json({ ok: false, msg });
  const who = h => safe(() => get('SELECT * FROM su WHERE handle=?', String(h || '')));
  const pic = k => safe(() => get('SELECT at FROM media WHERE k=?', 'a:' + k).at, 0);
  const blocked = (a, b) => get('SELECT 1 FROM dm_block WHERE (a=? AND b=?) OR (a=? AND b=?)', a, b, b, a);
  function counts(k) {
    const day = new Date(Date.now() + Number(process.env.ENG_TZ_MIN || 60) * 6e4).toISOString().slice(0, 10);
    const since = safe(() => get('SELECT posts FROM dm_seen WHERE ckey=?', k).posts, Date.now());
    return { dm: get('SELECT COUNT(*) n FROM dm WHERE b=? AND seen=0 AND del=0', k).n,
      notes: safe(() => get('SELECT COUNT(*) n FROM notes WHERE ckey=? AND seen=0', k).n, 0),
      task: safe(() => get('SELECT 1 FROM eng_days WHERE ckey=? AND day=?', k, day) ? 0 : 1, 0),
      posts: safe(() => get('SELECT COUNT(*) n FROM tips WHERE hidden=0 AND at>? AND ckey!=?', since, k).n, 0) };
  }
  const total = k => safe(() => { const c = counts(k); return c.dm + c.notes + c.task + c.posts; }, 0);
  app.locals.badge = total; // engage.js and social.js put this number in their alerts

  function push(k, row, data) {
    try { const E = process.env, wp = require('web-push'); if (!row || !E.VAPID_PUBLIC || !E.VAPID_PRIVATE) return;
      wp.setVapidDetails(E.VAPID_SUBJECT || 'mailto:support@example.com', E.VAPID_PUBLIC, E.VAPID_PRIVATE);
      wp.sendNotification(JSON.parse(row.sub), JSON.stringify({ ...data, count: total(k) }), { TTL: 21600 })
        .catch(e => { if (e.statusCode === 404 || e.statusCode === 410) safe(() => run('DELETE FROM eng_push WHERE ckey=?', k)); });
    } catch (e) {}
  }
  // New community posts: at most one alert per member every 30 minutes.
  let newest = Date.now(); const told = new Map();
  setInterval(() => safe(() => {
    const posts = all('SELECT ckey,at FROM tips WHERE hidden=0 AND at>?', newest); if (!posts.length) return;
    newest = Math.max(...posts.map(p => p.at));
    for (const r of all('SELECT ckey,sub FROM eng_push WHERE act=1')) {
      if (Date.now() - (told.get(r.ckey) || 0) < 18e5 || !posts.some(p => p.ckey !== r.ckey)) continue;
      told.set(r.ckey, Date.now()); push(r.ckey, r, { title: 'Money Engines Community', body: 'There are new posts to read.', tag: 'posts', url: './' });
    }
  }), 6e4).unref();

  const route = (m, p, f) => app[m](p, (q, s) => { try {
    const u = me(q); if (!u || u.blocked) return no(s, u ? 403 : 401, 'Please log in to chat.');
    if (!limit('dm' + ipOf(q), 180, 6e4)) return no(s, 429, 'Slow down a little and try again.');
    run('INSERT OR REPLACE INTO dm_on VALUES(?,?)', u.ckey, Date.now()); s.set('Cache-Control', 'no-store'); f(q, s, u.ckey);
  } catch (e) { console.error('dm', e); no(s, 500, 'Server error. Try again.'); } });

  route('get', '/dm/badge', (q, s, k) => {
    const since = +q.query.since; if (since > 0) run('INSERT OR REPLACE INTO dm_seen VALUES(?,?)', k, Math.min(since, Date.now()));
    s.json({ ok: true, me: safe(() => get('SELECT handle FROM su WHERE ckey=?', k).handle, ''), ...counts(k) });
  });
  route('get', '/dm/inbox', (q, s, k) => {
    const seen = new Set(), chats = [];
    for (const m of all('SELECT id,a,b,t,at,seen,del,img IS NOT NULL img FROM dm WHERE a=? OR b=? ORDER BY id DESC LIMIT 2000', k, k)) {
      const o = m.a === k ? m.b : m.a; if (seen.has(o)) continue; seen.add(o);
      const u = safe(() => get('SELECT handle,name FROM su WHERE ckey=?', o)); if (!u) continue;
      chats.push({ h: u.handle, name: u.name, pic: pic(o), t: m.del ? 'Message deleted' : (m.img ? '📷 ' : '') + (m.t || 'Photo'), at: m.at, mine: m.a === k, seen: m.seen,
        on: !blocked(k, o) && Date.now() - safe(() => get('SELECT at FROM dm_on WHERE ckey=?', o).at, 0) < 6e4,
        n: get('SELECT COUNT(*) n FROM dm WHERE a=? AND b=? AND seen=0 AND del=0', o, k).n });
    }
    s.json({ ok: true, chats });
  });
  route('get', '/dm/thread/:h', (q, s, k) => {
    const p = who(q.params.h); if (!p || p.ckey === k) return no(s, 404, 'Member not found.');
    run('UPDATE dm SET seen=1 WHERE a=? AND b=?', p.ckey, k);
    const msgs = all('SELECT id,a,t,at,seen,del,re,rx,ed,img IS NOT NULL img FROM dm WHERE (a=? AND b=?) OR (a=? AND b=?) ORDER BY id DESC LIMIT 200', k, p.ckey, p.ckey, k).reverse()
      .map(({ a, ...m }) => ({ ...m, mine: a === k, t: m.del ? '' : m.t, rx: m.del ? '' : m.rx, img: m.del ? 0 : m.img }));
    const hide = blocked(k, p.ckey), on = hide ? 0 : safe(() => get('SELECT at FROM dm_on WHERE ckey=?', p.ckey).at, 0);
    s.json({ ok: true, name: p.name, pic: pic(p.ckey), msgs, last: on, online: Date.now() - on < 6e4, typing: !hide && Date.now() - (typing.get(p.ckey + '>' + k) || 0) < 5000,
      iBlocked: !!get('SELECT 1 FROM dm_block WHERE a=? AND b=?', k, p.ckey) });
  });
  route('get', '/dm/img/:id', (q, s, k) => {
    const m = get('SELECT img FROM dm WHERE id=? AND del=0 AND (a=? OR b=?)', +q.params.id, k, k);
    if (!m || !m.img) return no(s, 404, 'Photo not found.');
    s.type('image/jpeg').send(Buffer.from(m.img.split(',')[1], 'base64'));
  });
  route('post', '/dm/do', (q, s, k) => {
    const b = q.body || {}, t = String(b.t || '').trim().slice(0, 1000);
    if (['react', 'del', 'edit'].includes(b.act)) {
      const m = get('SELECT * FROM dm WHERE id=? AND (a=? OR b=?) AND del=0', +b.id, k, k); if (!m) return no(s, 404, 'Message not found.');
      if (b.act !== 'react' && m.a !== k) return no(s, 403, 'You can only change your own messages.');
      if (b.act === 'del') run("UPDATE dm SET del=1,t='',img=NULL WHERE id=?", m.id);
      else if (blocked(m.a, m.b)) return no(s, 403, 'Messages are blocked in this chat.');
      else if (b.act === 'edit') { if (!t || Date.now() - m.at > 9e5) return no(s, 400, 'Messages can be edited for 15 minutes.'); run('UPDATE dm SET t=?,ed=1 WHERE id=?', t, m.id); }
      else run('UPDATE dm SET rx=? WHERE id=?', ['👍', '❤️', '😂', '🙏', '🔥', '🎉'].includes(b.e) && b.e !== m.rx ? b.e : '', m.id);
      return s.json({ ok: true });
    }
    const p = who(b.h); if (!p || p.ckey === k) return no(s, 404, 'Member not found.');
    if (b.act === 'block') { if (!run('DELETE FROM dm_block WHERE a=? AND b=?', k, p.ckey).changes) run('INSERT INTO dm_block VALUES(?,?)', k, p.ckey); return s.json({ ok: true }); }
    if (blocked(k, p.ckey)) return no(s, 403, 'Messages are blocked in this chat.');
    if (b.act === 'typing') { typing.set(k + '>' + p.ckey, Date.now()); return s.json({ ok: true }); }
    const img = typeof b.img === 'string' && b.img.length < 95000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.img) ? b.img : null;
    if (!t && !img) return no(s, 400, 'Type a message first.');
    if (!limit('dms' + k, 30, 6e4) || (img && !limit('dmi' + k, 40, 864e5))) return no(s, 429, 'You are sending too fast.');
    const id = run('INSERT INTO dm(a,b,t,at,re,img) VALUES(?,?,?,?,?,?)', k, p.ckey, t, Date.now(), +b.re || null, img).lastInsertRowid; typing.delete(k + '>' + p.ckey);
    const from = safe(() => get('SELECT name FROM su WHERE ckey=?', k).name, 'a member');
    push(p.ckey, safe(() => get('SELECT sub FROM eng_push WHERE ckey=?', p.ckey)), { title: 'New message from ' + from, body: 'Open Money Engines to read it.', tag: 'dm-' + id, url: './#chat' });
    s.json({ ok: true });
  });
};
else (function start() {
  if (typeof mkApi !== 'function' || !document.body) return setTimeout(start, 300);
  const E = x => String(x ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const clock = t => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const day = t => { const d = new Date(t).toDateString(); return d === new Date().toDateString() ? 'Today' : d === new Date(Date.now() - 864e5).toDateString() ? 'Yesterday' : new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }); };
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} };
  const api = () => ((window.W17_AUTH || {}).api || '').replace(/\/$/, '');
  const icon = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const CHAT = 'M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z', SEND = 'M22 2 11 13M22 2l-7 20-4-9-9-4z';
  const av = (h, name, pic, on) => `<span class="dmav${on ? ' on' : ''}">${E((name || '?')[0])}${pic ? `<img alt="" src="${api()}/social/avatar/${E(h)}?v=${+pic}">` : ''}</span>`;
  const rich = t => E(t).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
  let peer = '', reply = 0, edit = 0, data = null, chats = [], people = [], pend = [], mine = '', sig = '', typed = 0, q = '', only = false, finding = false, wait, sx = 0, sy = 0;
  const imgs = new Map(), css = document.createElement('style');
  css.textContent = `#dmfab{position:fixed;right:14px;bottom:calc(142px + env(safe-area-inset-bottom));width:58px;height:58px;border-radius:20px;border:2px solid #D4A537;background:#0B1F3A;color:#D4A537;display:grid;place-items:center;z-index:900;box-shadow:0 10px 24px #0b1f3a55;cursor:pointer}#dmfab[hidden],body:has(.au) #dmfab,body:has(.ob) #dmfab,body:has(.ov) #dmfab,body:has(#cpn.open) #dmfab,body:has(#dmfab:not([hidden])) .chint{display:none!important}
.dmn,#dmfab b,.appn{background:#E5263A;color:#fff;border-radius:99px;font:700 11px/19px system-ui;min-width:19px;padding:0 5px;text-align:center;display:inline-block}#dmfab b{position:absolute;top:-7px;right:-7px}#dmfab b:empty,.appn:empty{display:none}.brand{position:relative}.appn{margin-left:5px;vertical-align:super}
#dm{padding:0;border:0;width:min(460px,100%);height:100%;max-width:100%;max-height:100%;margin:0 0 0 auto;background:#F4F6FB;color:#172033;font:15px/1.45 Inter,system-ui,sans-serif;overflow:hidden}#dm[open]{display:flex;flex-direction:column}#dm::backdrop{background:#0b1f3a99}#dm *{box-sizing:border-box}#dm [hidden]{display:none!important}
#dm button{font:inherit;border:0;background:none;color:inherit;cursor:pointer;min-width:40px;min-height:40px}#dm :focus-visible{outline:3px solid #D4A537;outline-offset:1px}
#dm header{background:#0B1F3A;color:#fff;padding:calc(10px + env(safe-area-inset-top)) 10px 12px;border-radius:0 0 22px 22px}#dmtop{display:flex;align-items:center;gap:8px}#dmwho{flex:1;min-width:0}#dmname{display:block;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#dmsub{color:#F4D58A;font-size:12px}
#dmq{width:100%;margin-top:10px;border:0;border-radius:14px;padding:11px 14px;font:16px system-ui;background:#ffffff1a;color:#fff}#dmq::placeholder{color:#C9D6EA}#dmtabs{display:flex;gap:6px;margin-top:8px}#dm #dmtabs button{border-radius:99px;padding:0 16px;min-height:34px;font-size:13px;font-weight:600}#dm #dmtabs .on{background:#D4A537;color:#0B1F3A}
.dmav{position:relative;width:46px;height:46px;border-radius:50%;background:#D4A537;color:#0B1F3A;display:grid;place-items:center;font-weight:800;flex:none}.dmav img{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover}.dmav.on:after{content:'';position:absolute;right:0;bottom:0;width:13px;height:13px;border-radius:50%;background:#1FB567;border:2px solid #fff}
#dmlist{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:10px;display:flex;flex-direction:column;gap:3px}#dmlist>*{flex:none}
#dm .dmrow{display:flex;gap:12px;align-items:center;text-align:left;background:#fff;border-radius:18px;padding:12px;margin-bottom:4px}.dmrow .mid{flex:1;min-width:0}.dmrow .mid *{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dmrow small{color:#667085;font-size:12.5px}.dmrow .end{text-align:right}
.dmm{max-width:80%;align-self:flex-start;background:#fff;border-radius:20px;padding:8px 13px;white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:0 1px 2px #0b1f3a1a;margin-top:8px}.dmm.me{align-self:flex-end;background:#163A66;color:#fff}.dmm.same{margin-top:0}.dmm:not(.me){border-bottom-left-radius:6px}.dmm.me{border-bottom-right-radius:6px}.dmm a{color:inherit;text-decoration:underline}
.dmm small{display:block;text-align:right;opacity:.65;font-size:11px}.dmm .read{color:#7FD4FF}.dmm .rx{float:left;margin-right:10px;font-size:15px}.dmm q{display:block;border-left:3px solid #D4A537;background:#8882;border-radius:8px;padding:4px 8px;margin-bottom:4px;font-size:13px;quotes:none}.dmm img{display:block;width:220px;max-width:100%;min-height:120px;object-fit:cover;border-radius:14px;margin:2px 0;background:#8883}
.dmday{align-self:center;text-align:center;font-size:12px;color:#667085;margin:12px 20px 4px}
.dmdots i{display:inline-block;width:7px;height:7px;margin:0 2px;border-radius:50%;background:#98A2B3;animation:dmd 1s infinite}.dmdots i:nth-child(2){animation-delay:.15s}.dmdots i:nth-child(3){animation-delay:.3s}@keyframes dmd{40%{transform:translateY(-5px)}}
#dm footer{padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:#fff;border-radius:22px 22px 0 0;box-shadow:0 -6px 20px -14px #0b1f3a66}#dmnote{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;color:#8A6412;padding:0 4px}
#dmemo{display:grid;grid-template-columns:repeat(8,1fr);font-size:22px}#dm #dmemo button{min-width:0}#dmform{display:flex;gap:6px;align-items:flex-end}#dmin{flex:1;min-width:0;resize:none;height:44px;max-height:120px;border:1px solid #DDE2EC;border-radius:22px;padding:10px 15px;font:16px/1.4 system-ui;background:#F6F8FB;color:#172033}#dm #dmsend{background:#D4A537;color:#0B1F3A;border-radius:50%;width:44px;height:44px;display:grid;place-items:center}
#dmsheet{position:absolute;left:0;right:0;bottom:0;background:#fff;border-radius:22px 22px 0 0;box-shadow:0 -10px 40px #0b1f3a55;padding:12px 12px calc(12px + env(safe-area-inset-bottom));display:grid;gap:4px}#dmsheet div{display:flex;justify-content:space-around;font-size:24px}#dm #dmsheet>button{text-align:left;padding:0 12px;border-radius:12px;background:#F4F6FB}
#dmview{position:absolute;inset:0;background:#000e;display:grid;place-items:center}#dmview img{max-width:100%;max-height:100%}
.dmchat{margin-left:auto;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;flex:none;border:1px solid #D4A537;border-radius:50%;background:#FFF6DC;color:#0B1F3A;cursor:pointer}.cm .hd .dmchat~.fb,.cm .hd .dmchat~.fm{margin-left:0}
@media(prefers-reduced-motion:reduce){.dmdots i{animation:none}}`;
  document.head.append(css);
  const fab = document.createElement('button'); fab.id = 'dmfab'; fab.hidden = true; fab.setAttribute('aria-label', 'Messages'); fab.innerHTML = icon(CHAT) + '<b></b>';
  const box = document.createElement('dialog'); box.id = 'dm';
  box.innerHTML = `<header><div id="dmtop"><button id="dmback" aria-label="Back">${icon('M15 5l-7 7 7 7')}</button><span id="dmface"></span><div id="dmwho"><b id="dmname"></b><small id="dmsub"></small></div><button id="dmfind" aria-label="Search this chat">${icon('M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4-4')}</button><button id="dmblock"></button><button id="dmx" aria-label="Close">✕</button></div><input id="dmq" type="search" aria-label="Search"><div id="dmtabs"><button data-tab="">All</button><button data-tab="1">Unread</button></div></header>
<div id="dmlist" aria-live="polite"></div><footer><div id="dmnote"></div><div id="dmemo" hidden>${['😊','😂','😍','🤔','👍','👏','🙏','💪','🔥','🎉','💰','📈','✅','❤️','😢','👀'].map(e => `<button type="button" data-emo="${e}">${e}</button>`).join('')}</div><form id="dmform"><button type="button" id="dmmoji" aria-label="Emoji">${icon('M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01')}</button><button type="button" id="dmcam" aria-label="Send a photo">${icon('M4 7h3l2-3h6l2 3h3v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z')}</button><input id="dmfile" type="file" accept="image/*" hidden><textarea id="dmin" rows="1" maxlength="1000" placeholder="Message" aria-label="Message"></textarea><button id="dmsend" aria-label="Send">${icon(SEND)}</button></form></footer><div id="dmsheet" hidden></div><div id="dmview" hidden></div>`;
  document.body.append(fab, box);
  const $ = s => box.querySelector(s);
  const note = (t, cancel) => { $('#dmnote').innerHTML = t ? `<span>${E(t)}</span>${cancel ? '<button type="button" id="dmcancel" aria-label="Cancel">✕</button>' : ''}` : ''; };
  const fail = e => note(e.status === 404 && !/found/i.test(e.message) ? 'Chat is not switched on at the server yet.' : mkErr(e));

  function draw(bottom) {
    const list = $('#dmlist'), end = bottom || list.scrollHeight - list.scrollTop - list.clientHeight < 90;
    $('footer').hidden = !peer || !!data?.iBlocked; $('#dmblock').hidden = $('#dmback').hidden = $('#dmfind').hidden = !peer;
    $('#dmtabs').hidden = !!peer; $('#dmq').hidden = !!peer && !finding; $('#dmq').placeholder = peer ? 'Search this chat' : 'Search chats or find a member';
    box.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', !!b.dataset.tab === only));
    const find = q.toLowerCase();
    if (!peer) {
      $('#dmname').textContent = 'Messages'; $('#dmsub').textContent = ''; $('#dmface').innerHTML = '';
      const rows = chats.filter(c => (!only || c.n) && (c.name + ' ' + c.h + ' ' + c.t).toLowerCase().includes(find));
      list.innerHTML = rows.map(c => `<button class="dmrow" data-open="${E(c.h)}">${av(c.h, c.name, c.pic, c.on)}<span class="mid"><b>${E(c.name)}</b><small>${c.mine ? (c.seen ? '✓✓ ' : '✓ ') : ''}${E(c.t)}</small></span><span class="end"><small>${day(c.at) === 'Today' ? clock(c.at) : day(c.at)}</small><br>${c.n ? `<span class="dmn">${c.n}</span>` : ''}</span></button>`).join('')
        + people.filter(p => !p.me && !rows.some(c => c.h === p.h)).map(p => `<button class="dmrow" data-open="${E(p.h)}">${av(p.h, p.name, p.pic)}<span class="mid"><b>${E(p.name)}</b><small>@${E(p.h)}</small></span></button>`).join('')
        || `<p class="dmday">${q || only ? 'Nothing found.' : 'No chats yet. Tap the chat icon beside a member in the community, or search for one above.'}</p>`;
      return;
    }
    if (!data) { list.innerHTML = '<p class="dmday">Loading…</p>'; return; }
    $('#dmname').textContent = data.name; $('#dmface').innerHTML = av(peer, data.name, data.pic, data.online);
    $('#dmsub').textContent = data.typing ? 'typing…' : data.online ? 'online' : data.last ? 'last seen ' + day(data.last) + ' ' + clock(data.last) : '@' + peer;
    $('#dmblock').textContent = data.iBlocked ? 'Unblock' : '🚫'; $('#dmblock').setAttribute('aria-label', data.iBlocked ? 'Unblock member' : 'Block member');
    const by = new Map(data.msgs.map(m => [m.id, m])); let prev = null;
    const all = data.msgs.concat(pend.filter(p => p.h === peer)).filter(m => !find || (m.t || '').toLowerCase().includes(find));
    list.innerHTML = all.map(m => {
      const sep = !prev || day(prev.at) !== day(m.at), same = !sep && prev.mine === m.mine && m.at - prev.at < 3e5, r = by.get(m.re); prev = m;
      const tick = !m.mine ? '' : m.key ? (m.err ? ' ⚠️ Not sent. Tap to retry' : ' 🕓') : m.seen ? ' <span class="read">✓✓</span>' : ' ✓';
      return `${sep ? `<span class="dmday">${day(m.at)}</span>` : ''}<div class="dmm${m.mine ? ' me' : ''}${same ? ' same' : ''}" ${m.key ? `data-key="${m.key}"` : `data-id="${m.id}"`} tabindex="0">${r ? `<q data-jump="${r.id}">${E(r.del ? 'Deleted message' : (r.t || 'Photo').slice(0, 80))}</q>` : ''}${m.img ? `<img alt="Photo" ${m.key ? `src="${m.img}"` : `data-img="${m.id}"`}>` : ''}${m.del ? '<i>Message deleted</i>' : rich(m.t)}<small>${m.rx ? `<span class="rx">${m.rx}</span>` : ''}${m.ed && !m.del ? 'edited ' : ''}${clock(m.at)}${tick}</small></div>`;
    }).join('') + (data.typing ? '<div class="dmm dmdots" aria-label="Typing"><i></i><i></i><i></i></div>' : '') || `<p class="dmday">${find ? 'Nothing found.' : 'Say hello. Never share your PIN or login code.'}</p>`;
    list.querySelectorAll('[data-img]').forEach(photo);
    if (end && !find) list.scrollTop = list.scrollHeight;
  }
  async function photo(el) {
    const id = el.dataset.img;
    if (!imgs.has(id)) imgs.set(id, fetch(api() + '/dm/img/' + id, { headers: { Authorization: 'Bearer ' + LS('w17tok', '') } }).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => URL.createObjectURL(b)));
    try { const u = await imgs.get(id), now = $(`[data-img="${id}"]`), list = $('#dmlist'), end = list.scrollHeight - list.scrollTop - list.clientHeight < 150; if (now) { now.onload = () => { if (end) list.scrollTop = list.scrollHeight; }; now.src = u; } } catch (e) { imgs.delete(id); }
  }
  async function load() {
    const p = peer;
    try { const j = await mkApi(p ? '/dm/thread/' + encodeURIComponent(p) : '/dm/inbox'); if (p !== peer) return;
      const next = JSON.stringify(j); if (next === sig) return; const first = !sig; sig = next; if (p) data = j; else chats = j.chats; draw(first);
    } catch (e) { fail(e); }
  }
  function go(h) { window.W17_peer = h;
    peer = h; data = null; sig = ''; reply = edit = 0; q = ''; finding = false; people = []; note(''); $('#dmq').value = ''; $('#dmsheet').hidden = $('#dmemo').hidden = true;
    $('#dmin').value = store('dmd_' + h) || ''; $('#dmin').style.height = ''; if (!box.open) box.showModal(); draw(); load();
  }
  async function send(body) { try { await mkApi('/dm/do', body); sig = ''; await load(); return true; } catch (e) { fail(e); } }
  async function deliver(p) {
    p.err = false; draw(true);
    try { await mkApi('/dm/do', { h: p.h, t: p.t, img: p.img, re: p.re }); pend = pend.filter(x => x !== p); sig = ''; await load(); draw(true); }
    catch (e) { p.err = true; fail(e); draw(); }
  }
  const queue = (t, img) => { const p = { key: String(Date.now() + Math.random()), h: peer, t, img, re: reply, at: Date.now(), mine: true }; pend.push(p); reply = 0; note(''); deliver(p); };
  const startReply = m => { reply = m.id; edit = 0; note('Replying to: ' + (m.t || 'Photo').slice(0, 60), true); $('#dmin').focus(); };
  const sheet = m => { const s = $('#dmsheet'); s.dataset.id = m.id; s.hidden = false;
    s.innerHTML = `<div>${['👍','❤️','😂','🙏','🔥','🎉'].map(x => `<button data-act="${x}">${x}</button>`).join('')}</div><button data-act="reply">Reply</button>${m.t ? '<button data-act="copy">Copy text</button>' : ''}${m.mine && m.t && Date.now() - m.at < 9e5 ? '<button data-act="edit">Edit</button>' : ''}${m.mine ? '<button data-act="del">Delete for everyone</button>' : ''}<button data-act="close">Cancel</button>`; };

  fab.onclick = () => go('');
  window.W17_dm = h => go(h || '');
  box.onclick = e => {
    const t = e.target, b = t.closest('button'), m = t.closest('.dmm');
    if (t.closest('#dmview')) return void ($('#dmview').hidden = true);
    if (t.closest('a')) return;
    if (b) {
      const d = b.dataset;
      if (b.id === 'dmx') box.close(); else if (b.id === 'dmback') go('');
      else if (b.id === 'dmblock') { if (data?.iBlocked || confirm('Block this member? Neither of you will be able to send messages.')) send({ act: 'block', h: peer }); }
      else if (b.id === 'dmfind') { finding = !finding; q = ''; $('#dmq').value = ''; draw(); if (finding) $('#dmq').focus(); }
      else if (b.id === 'dmmoji') $('#dmemo').hidden = !$('#dmemo').hidden;
      else if (b.id === 'dmcam') $('#dmfile').click();
      else if (b.id === 'dmcancel') { if (edit) $('#dmin').value = ''; reply = edit = 0; note(''); }
      else if ('tab' in d) { only = !!d.tab; draw(); }
      else if (d.open) go(d.open);
      else if (d.emo) { $('#dmin').value += d.emo; store('dmd_' + peer, $('#dmin').value); }
      else if (d.act) { const id = +$('#dmsheet').dataset.id, x = data.msgs.find(y => y.id === id); $('#dmsheet').hidden = true; if (!x || d.act === 'close') return;
        if (d.act === 'reply') startReply(x);
        else if (d.act === 'copy') navigator.clipboard?.writeText(x.t);
        else if (d.act === 'edit') { edit = id; reply = 0; $('#dmin').value = x.t; note('Editing message', true); $('#dmin').focus(); }
        else if (d.act === 'del') { if (confirm('Delete this message for everyone?')) send({ act: 'del', id }); }
        else send({ act: 'react', id, e: d.act }); }
    } else if (t.dataset.jump) $(`[data-id="${t.dataset.jump}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    else if (t.tagName === 'IMG' && m) { $('#dmview').innerHTML = `<img alt="Photo" src="${t.src}">`; $('#dmview').hidden = false; }
    else if (m?.dataset.key) { const p = pend.find(x => x.key === m.dataset.key); if (p?.err) deliver(p); }
    else if (m?.dataset.id) { const x = data.msgs.find(y => y.id === +m.dataset.id); if (x && !x.del) sheet(x); }
    else $('#dmsheet').hidden = true;
  };
  $('#dmlist').addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  $('#dmlist').addEventListener('touchend', e => { const c = e.changedTouches[0], m = e.target.closest('.dmm'); if (m?.dataset.id && Math.abs(c.clientX - sx) > 70 && Math.abs(c.clientY - sy) < 40) { const x = data.msgs.find(y => y.id === +m.dataset.id); if (x && !x.del) startReply(x); } }, { passive: true });
  $('#dmform').onsubmit = async e => {
    e.preventDefault(); const i = $('#dmin'), t = i.value.trim(); if (!t || !data) return;
    if (edit) { if (await send({ act: 'edit', id: edit, t })) { edit = 0; i.value = ''; i.style.height = ''; note(''); } return; }
    i.value = ''; i.style.height = ''; store('dmd_' + peer, ''); $('#dmemo').hidden = true; queue(t);
  };
  $('#dmfile').onchange = async e => {
    const f = e.target.files[0], h = peer; e.target.value = ''; if (!f) return;
    try { const im = await createImageBitmap(f), c = document.createElement('canvas'); let size = 960, url;
      do { const k = Math.min(1, size / Math.max(im.width, im.height)); c.width = im.width * k; c.height = im.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); url = c.toDataURL('image/jpeg', .7); size *= .8; } while (url.length > 90000);
      if (h === peer) queue('', url);
    } catch (x) { note('Could not read that photo. Try another.'); }
  };
  $('#dmin').oninput = e => { const i = e.target; if (!edit) store('dmd_' + peer, i.value); i.style.height = 'auto'; i.style.height = i.scrollHeight + 2 + 'px'; if (Date.now() - typed > 3000) { typed = Date.now(); mkApi('/dm/do', { act: 'typing', h: peer }).catch(() => {}); } };
  $('#dmin').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(pointer:fine)').matches) { e.preventDefault(); $('#dmform').requestSubmit(); } };
  $('#dmq').oninput = e => { q = e.target.value.trim(); draw(); clearTimeout(wait); people = [];
    if (!peer && q.length > 1) wait = setTimeout(async () => { const s = q; try { const j = await mkApi('/social/feed?' + new URLSearchParams({ q: s, limit: 1 })); if (s === q && !peer) { people = j.people; draw(); } } catch (x) {} }, 350); };
  const fit = () => { const v = window.visualViewport; if (!v) return; const small = innerWidth < 600 && box.open; box.style.height = small ? v.height + 'px' : ''; box.style.marginTop = small ? v.offsetTop + 'px' : ''; box.style.marginBottom = small ? 'auto' : ''; };
  window.visualViewport?.addEventListener('resize', fit);

  function show(total, dm) {
    const f = n => n > 99 ? '99+' : n ? String(n) : '';
    fab.querySelector('b').textContent = f(dm);
    window.W17_unread = f(dm); document.querySelectorAll('.cmmsg').forEach(b => b.dataset.n = f(dm));
    const brand = document.querySelector('.brand'); if (brand) { let b = brand.querySelector('.appn'); if (!b) { b = document.createElement('b'); b.className = 'appn'; brand.append(b); } b.textContent = f(total); }
    document.title = (total ? `(${f(total)}) ` : '') + document.title.replace(/^\(\d+\+?\) /, '');
    try { total ? navigator.setAppBadge?.(total)?.catch(() => {}) : navigator.clearAppBadge?.()?.catch(() => {}); } catch (e) {}
  }
  const tidy = j => navigator.serviceWorker?.ready.then(r => r.getNotifications()).then(l => l.forEach(n => { if ((!j.dm && n.tag.startsWith('dm')) || (!j.posts && n.tag === 'posts')) n.close(); })).catch(() => {});
  async function badge() {
    const logged = !!LS('w17tok', ''); fab.hidden = !logged; if (!logged) return show(0, 0);
    if (!store('dm_since') || document.querySelector('.cm')?.offsetParent) store('dm_since', Date.now());
    try { const j = await mkApi('/dm/badge?since=' + store('dm_since')); mine = j.me; show(j.dm + j.notes + j.task + j.posts, j.dm); tidy(j); tag(); } catch (e) {}
  }
  function tag() {
    document.querySelectorAll('.cm .hd button[data-u]').forEach(b => {
      const h = b.dataset.u, hd = b.closest('.hd'); const other = hd.querySelector(':scope>.fb,:scope>.fm'); // your own posts have no Follow button
      if (!other || h === mine || !LS('w17tok', '') || hd.querySelector('.dmchat')) return;
      const c = document.createElement('button'); c.type = 'button'; c.className = 'dmchat'; c.innerHTML = icon(CHAT); c.title = 'Message'; c.setAttribute('aria-label', 'Message @' + h);
      c.onclick = e => { e.stopPropagation(); go(h); }; hd.insertBefore(c, hd.querySelector(':scope>.fb,:scope>.fm'));
    });
  }
  const link = () => { if (location.hash === '#chat' && LS('w17tok', '')) { history.replaceState(null, '', location.pathname + location.search); go(''); } fit(); };
  let later; new MutationObserver(() => { clearTimeout(later); later = setTimeout(tag, 200); }).observe(document.body, { childList: true, subtree: true });
  setInterval(() => { if (!document.hidden && box.open) load(); }, 4000);
  setInterval(() => { if (!document.hidden) badge(); }, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) badge(); });
  navigator.serviceWorker?.addEventListener('message', badge);
  box.addEventListener('close', badge); addEventListener('hashchange', link); badge(); link();
})();
