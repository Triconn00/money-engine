/* Community fixes + chat files, voice notes and calls. Server requires it; browser loads it after dm.js. */
if (typeof window === 'undefined') module.exports = ({ app, db, limit, ipOf, me }) => {
  db.exec('CREATE TABLE IF NOT EXISTS dmx_file(id INTEGER PRIMARY KEY,a TEXT,b TEXT,name TEXT,mime TEXT,data BLOB,at INTEGER)');
  const sig = new Map(), E = process.env;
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
    db.prepare('INSERT INTO dm(a,b,t,at) VALUES(?,?,?,?)').run(k, to, `📎 ${name} [f:${id}]`, Date.now());
    s.json({ ok: true });
  });
  route('get', '/dmx/file/:id', (q, s, k) => {
    const f = get('SELECT * FROM dmx_file WHERE id=?', +q.params.id);
    if (!f || (f.a !== k && f.b !== k) || !get('SELECT 1 FROM dm WHERE a=? AND b=? AND del=0 AND t LIKE ?', f.a, f.b, `%[f:${f.id}]`)) return s.status(404).end();
    s.set('X-Content-Type-Options', 'nosniff').attachment(f.name).type('application/octet-stream').send(f.data);
  });
  route('post', '/dmx/call', (q, s, k) => {
    const b = q.body || {}, to = peer(k, b.h); if (!to) return s.status(403).json({ ok: false, msg: 'You cannot call this member.' });
    const u = get('SELECT handle,name FROM su WHERE ckey=?', k);
    const list = (sig.get(to) || []).filter(x => Date.now() - x.at < 45000);
    list.push({ h: u.handle, name: u.name, type: b.type, sdp: b.sdp, video: !!b.video, at: Date.now() }); sig.set(to, list.slice(-5));
    s.json({ ok: true });
  });
  route('get', '/dmx/sig', (q, s, k) => {
    const list = (sig.get(k) || []).filter(x => Date.now() - x.at < 45000); sig.delete(k);
    const ice = [{ urls: 'stun:stun.l.google.com:19302' }];
    if (E.TURN_URL) ice.push({ urls: E.TURN_URL.split(',').map(x => x.trim()), username: E.TURN_USER, credential: E.TURN_PASS });
    s.set('Cache-Control', 'no-store').json({ ok: true, list, ice });
  });
};
else (function start() {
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
#dmx-call{position:fixed;inset:0;width:100%;height:100%;max-width:100%;max-height:100%;border:0;margin:0;padding:20px;background:#071426;color:#fff;text-align:center}
#dmx-call[open]{display:flex;flex-direction:column;justify-content:center;gap:16px}
#dmx-call video{width:100%;max-height:55vh;border-radius:16px;background:#000}#dmx-call .me{width:110px;align-self:flex-end}
#dmx-call button{min-height:52px;padding:0 22px;border:0;border-radius:99px;margin:4px;font-weight:700}
.dmx-file{display:block;padding:8px 12px!important;border:1px solid #D4A537!important;border-radius:12px}
</style>`);
  /* Community "More" menu: wrap its items in a popup */
  const wrap = () => document.querySelectorAll('.cm .acts details[open]').forEach(x => {
    if (x.querySelector('.dmxmenu')) return; const m = document.createElement('div'); m.className = 'dmxmenu';
    m.append(...[...x.children].filter(c => c.tagName !== 'SUMMARY')); x.append(m); });
  document.addEventListener('toggle', wrap, true);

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
  let rec;
  const mic = btn('mic', 'Record voice note', async b => {
    if (rec) return rec.stop();
    try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = []; rec = new MediaRecorder(s); b.innerHTML = svg('stop');
      rec.ondataavailable = e => parts.push(e.data);
      rec.onstop = () => { s.getTracks().forEach(t => t.stop()); b.innerHTML = svg('mic'); const type = rec.mimeType; rec = null; upload(new Blob(parts, { type }), 'Voice note.' + (type.includes('mp4') ? 'm4a' : 'webm')); };
      rec.start(); setTimeout(() => rec && rec.stop(), 120000);
    } catch (e) { alert('Allow microphone access to record.'); }
  });
  $('#dmform').prepend(btn('clip', 'Attach file', () => pick.click()), mic, pick);
  const decorate = () => {
    const on = $('#dmsub').textContent === 'online'; $('#dmsub').classList.toggle('live', on);
    voiceCall.hidden = videoCall.hidden = !peer() || $('#dmback').hidden;
    dm.querySelectorAll('.dmm').forEach(m => [...m.childNodes].forEach(n => {
      const x = n.nodeType === 3 && n.textContent.match(/^📎 (.*) \[f:(\d+)\]$/); if (!x) return;
      const voice = x[1].startsWith('Voice note.');
      const b = btn(x[1], 'Open file', async () => {
        const r = await fetch(api() + '/dmx/file/' + x[2], { headers: auth() }); if (!r.ok) return alert('File not available.');
        let blob = await r.blob(); if (voice) blob = new Blob([blob], { type: x[1].endsWith('m4a') ? 'audio/mp4' : 'audio/webm' });
        const url = URL.createObjectURL(blob);
        if (voice) return new Audio(url).play();
        const a = document.createElement('a'); a.href = url; a.download = x[1]; a.click();
      }); b.innerHTML = svg(voice ? 'play' : 'file') + ' '; b.append(x[1]); b.className = 'dmx-file'; n.replaceWith(b);
    }));
  };
  new MutationObserver(decorate).observe(dm, { childList: true, subtree: true, characterData: true });

  /* Calls (WebRTC) */
  const ui = document.createElement('dialog'); ui.id = 'dmx-call'; document.body.append(ui);
  let pc, stream, other, ice = [], timer;
  const send = (type, extra) => mkApi('/dmx/call', { h: other, type, ...extra });
  const end = tell => { if (tell && other) send('end').catch(() => {}); clearTimeout(timer); pc?.close(); stream?.getTracks().forEach(t => t.stop()); pc = stream = other = null; ui.close(); };
  ui.oncancel = e => { e.preventDefault(); end(true); };
  const screen = (title, video) => { ui.innerHTML = `<h2></h2><video class="far" autoplay playsinline></video><video class="me" autoplay playsinline muted></video><div></div>`;
    ui.querySelector('h2').textContent = title; if (!video) { ui.querySelector('.far').style.height = '1px'; ui.querySelector('.me').hidden = true; }
    ui.lastChild.append(btn('End call', 'End call', () => end(true))); if (!ui.open) ui.showModal(); };
  async function connect(video) {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true, video });
    pc = new RTCPeerConnection({ iceServers: ice }); stream.getTracks().forEach(t => pc.addTrack(t, stream));
    ui.querySelector('.me').srcObject = stream; pc.ontrack = e => ui.querySelector('.far').srcObject = e.streams[0];
    pc.onconnectionstatechange = () => { if (pc?.connectionState === 'connected') { clearTimeout(timer); ui.querySelector('h2').textContent = 'Connected'; } if (pc?.connectionState === 'failed') { alert('The call could not connect.'); end(true); } };
  }
  async function describe(desc) { await pc.setLocalDescription(desc);
    await new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); pc.onicegatheringstatechange = () => pc.iceGatheringState === 'complete' && r(); setTimeout(r, 2500); });
    return pc.localDescription.sdp; }
  async function call(video) {
    if (pc || other) return; other = peer(); screen('Calling…', video);
    try { await poll(); await connect(video); await send('offer', { sdp: await describe(await pc.createOffer()), video });
      timer = setTimeout(() => { alert('No answer.'); end(true); }, 40000);
    } catch (e) { alert('Could not start the call. Check camera and microphone access.'); end(false); }
  }
  async function poll() {
    if (!LS('w17tok', '')) return;
    const j = await mkApi('/dmx/sig'); ice = j.ice;
    for (const s of j.list) {
      if (s.type === 'offer' && !other) { other = s.h; screen(`${s.name} is calling`, s.video); navigator.vibrate?.([400, 200, 400]);
        ui.lastChild.prepend(btn('Answer', 'Answer', async b => { b.remove(); clearTimeout(timer);
          try { await connect(s.video); await pc.setRemoteDescription({ type: 'offer', sdp: s.sdp }); await send('answer', { sdp: await describe(await pc.createAnswer()) }); }
          catch (e) { alert('Could not answer the call.'); end(true); } }));
        timer = setTimeout(() => end(false), 40000); }
      else if (s.h === other && s.type === 'answer' && pc) await pc.setRemoteDescription({ type: 'answer', sdp: s.sdp });
      else if (s.h === other && s.type === 'end') end(false);
    }
  }
  setInterval(() => { if (!document.hidden || other) poll().catch(() => {}); }, 3000);
  decorate();
})();
