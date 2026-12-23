(function start(){
if(typeof mkBoardUI!=='function'||typeof mkApi!=='function')return setTimeout(start,300);
const classic=mkBoardUI,S={view:'foryou',limit:30},E=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const css=document.createElement('style');css.textContent=`.cm nav{display:flex;overflow-x:auto;border-bottom:2px solid #0B1F3A;margin-bottom:10px}.cm nav button{flex:none;background:none;border:0;color:inherit;padding:12px;font:inherit}.cm nav .on{font-weight:700;box-shadow:inset 0 -3px #D4A537}
.cm article,.cm .box{border-bottom:1px solid var(--line);padding:12px 2px;overflow-wrap:anywhere}.cm .hd{display:flex;gap:8px;align-items:center}.cm .av{width:40px;height:40px;border-radius:50%;background:#0B1F3A;color:#D4A537;display:grid;place-items:center;font-weight:700;flex:none}
.cm button{cursor:pointer}.cm .lk{background:none;border:0;color:inherit;padding:6px;font:inherit}.cm .on{color:#B8860B}.cm .fb{margin-left:auto;border:1px solid #D4A537;border-radius:99px;background:#0B1F3A;color:#fff;padding:6px 14px}.cm .acts{display:flex;flex-wrap:wrap;justify-content:space-between}.cm blockquote{border:1px solid var(--line);border-radius:12px;padding:10px;margin:8px 0}.cm textarea,.cm input{width:100%;box-sizing:border-box;margin:4px 0;font:inherit;padding:10px}.cm small{opacity:.7}.cm .fm{margin-left:auto;text-align:right}.cm .fm summary{border:1px solid #D4A537;border-radius:99px;padding:6px 14px;cursor:pointer}.cm img.av{object-fit:cover}.cm .ph{display:block;width:100%;max-height:420px;object-fit:cover;border-radius:14px}`;css.textContent+=`
.cm{--navy:#0B1F3A;--gold:#D4A537;--line:#E3E7EE;--card:#fff;container-type:inline-size;background:#F5F7FA;color:#202938;font-family:Inter,system-ui,sans-serif;font-size:15px;line-height:1.5;padding:10px;border-radius:16px}
.cm *{box-sizing:border-box}.cm small{color:#6B7280;opacity:1}.cm button{min-height:40px;font:inherit;transition:background .15s,transform .1s}.cm button:active{transform:scale(.97)}.cm :focus-visible{outline:3px solid var(--gold);outline-offset:1px}
.cm header{display:flex;align-items:center;gap:8px;color:var(--navy);font-weight:800;padding:4px 2px 8px}
.cm .hero{background:var(--navy) url(community-hero.webp) center/cover;color:#fff;border-radius:16px;padding:20px 16px;margin-bottom:12px;box-shadow:inset 0 0 0 100px rgba(11,31,58,.6);border-bottom:4px solid var(--gold)}.cm .hero h2{margin:0 0 4px;color:#fff;font-size:22px}.cm .hero p{margin:0 0 10px;max-width:46ch}.cm .hero .fb{background:var(--gold);color:var(--navy);margin:0;font-weight:700}
.cm nav{border:0;gap:4px;scrollbar-width:none}.cm nav button{display:flex;align-items:center;gap:6px;border-radius:99px;padding:8px 14px;color:#202938}.cm nav .on{background:var(--navy);color:#fff;box-shadow:none}
.cm article,.cm .box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:10px;box-shadow:0 1px 3px rgba(11,31,58,.06)}.cm .box .box{box-shadow:none}
.cm .av{width:44px;height:44px;background:var(--navy);color:var(--gold)}.cm .hd .lk{min-height:28px;padding:2px 4px;text-align:left}
.cm .acts{border-top:1px solid var(--line);margin-top:8px;padding-top:4px;align-items:center}.cm .acts .lk{display:inline-flex;align-items:center;gap:4px;min-width:40px;color:#6B7280}.cm .acts .on{color:#8A6412}.cm .acts .on svg{fill:#D4A537}
.cm .gal{display:grid;gap:4px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}.cm .gal .ph{height:100%;aspect-ratio:4/3}.cm .gal .ph:only-child{aspect-ratio:auto}
.cm input,.cm textarea{border:1px solid #CBD2DD;border-radius:10px;background:#fff;color:#202938}.cm .cover{height:90px;margin:-14px -14px 10px;border-radius:14px 14px 0 0;background:linear-gradient(120deg,#0B1F3A 65%,#D4A537)}
.cm .pv{display:flex;gap:8px;flex-wrap:wrap}.cm .pv figure{margin:0;text-align:center}.cm .pv img,.cm .pv video{width:80px;height:80px;object-fit:cover;border-radius:10px;display:block}
.cm .unread{border-left:4px solid var(--gold);background:#FFF9EA}.cm .empty{text-align:center;padding:32px 16px;color:#6B7280}.cm .empty svg{width:40px;height:40px;color:var(--gold)}
.cm aside{display:none}@container (min-width:760px){.cm .cols{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:12px}.cm aside{display:block}}`;
css.textContent+=`
.cm img.ill{display:block;width:min(260px,80%);margin:0 auto;border-radius:14px}.cm .promo{display:block;width:100%;border-radius:14px;margin-bottom:10px}
.cm .ideas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:10px}.cm .ideas figure{margin:0}.cm .ideas img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block}
@media (max-width:600px){.cm .hero{background-image:url(community-hero-mobile.webp);background-position:center 30%}}`;
document.head.appendChild(css);
const ILL={following:'feed',saved:'saved',notes:'notes'};
const inspiration=()=>`<img class='promo' loading='lazy' src='community-explore.webp' alt='Illustration of entrepreneurs networking at a small event'><div class='ideas'>${[['work','Work together'],['talk','Talk it through'],['farm','Grow a farm business'],['food','Build a food business']].map(([f,t])=>`<figure><img loading='lazy' src='community-${f}.webp' alt='Illustrative photo: ${t}'><small>${t}</small></figure>`).join('')}</div>`;
const font=document.createElement('link');font.rel='stylesheet';font.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap';document.head.appendChild(font);
// Lucide-style line icons
const PATHS={foryou:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',following:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-2a5 5 0 015-5h4a5 5 0 015 5v2M17 4a4 4 0 010 7M22 21v-2a5 5 0 00-4-5',latest:'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2',create:'M12 5v14M5 12h14',explore:'M12 22a10 10 0 100-20 10 10 0 000 20zM16 8l-2 6-6 2 2-6z',notes:'M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9M10 21h4',profile:'M12 13a5 5 0 100-10 5 5 0 000 10zM4 21a8 8 0 0116 0',saved:'M6 3h12v18l-6-4-6 4z',classic:'M5 3h14v18H5zM9 8h6M9 12h6',cm:'M21 12a9 9 0 01-13 8l-5 1 1-5a9 9 0 1117-4z',like:'M12 21l-8-8a5 5 0 017-7l1 1 1-1a5 5 0 017 7z',rp:'M17 2l4 4-4 4M3 11v-1a4 4 0 014-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 01-4 4H3',qt:'M12 20h9M16 4l4 4L8 20H4v-4z',sh:'M12 3v13M7 8l5-5 5 5M5 14v7h14v-7'};
const icon=k=>`<svg viewBox='0 0 24 24' width='19' height='19' fill='none' stroke='currentColor' stroke-width='2' stroke-linejoin='round' stroke-linecap='round' aria-hidden='true'><path d='${PATHS[k]}'/></svg>`;
const ib=(k,id,label,n,on)=>`<button class='lk ${on?'on':''}' data-${k}='${id}' aria-label='${label}' title='${label}'>${icon(k==='sv'?'saved':k)}<span class='n'>${n}</span></button>`;
const empty=(k,t)=>`<div class='empty'><img class='ill' alt='' src='community-empty-${ILL[k]||'feed'}.webp'><p>${t}</p><button class='fb' data-v='explore' style='margin:0'>Explore the community</button></div>`;
const box=()=>document.getElementById('mkbd'),tok=()=>LS('w17tok','');
const ago=a=>{const s=(Date.now()-a)/1000;return s<60?'now':s<3600?(s/60|0)+'m':s<86400?(s/3600|0)+'h':s<604800?(s/86400|0)+'d':new Date(a).toLocaleDateString()};
const time=a=>`<button class='lk' data-full='${E(new Date(a).toLocaleString())}'><small data-at='${a}'>${ago(a)}</small></button>`;
setInterval(()=>document.querySelectorAll('.cm [data-at]').forEach(e=>e.textContent=ago(+e.dataset.at)),30000);
const api=()=>((window.W17_AUTH||{}).api||'').replace(/\/$/,'');
const face=u=>u.pic?`<img class='av' alt='' src='${api()}/social/avatar/${u.h}?v=${u.pic}'>`:`<img class='av' alt='' src='community-avatar.webp'>`;
const photo=p=>`<div class='gal'>`+(p.media||[]).map(m=>m.v?`<video class='ph' controls playsinline preload='metadata' src='${api()}/social/video/${m.k}'></video>`:`<img class='ph' loading='lazy' alt='Photo posted by ${E(p.by.name)}' src='${api()}/social/image/${m.k}'>`).join('')+'</div>';
async function shrink(file,max){const im=await createImageBitmap(file),k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/jpeg',.8))}
async function upload(path,blob,type='image/jpeg'){const r=await fetch(api()+path,{method:'POST',headers:{'Content-Type':type,Authorization:'Bearer '+tok()},body:blob});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.msg||'Upload failed.'),{up:1});return j}
const FILES="multiple accept='image/*,video/mp4,video/webm,video/quicktime'";
// Check and shrink files before anything is posted.
async function pick(list){const f=[...list];if(f.length>4||(f.length>1&&f.some(x=>x.type.startsWith('video/'))))throw Object.assign(new Error('Choose up to 4 photos, or 1 video.'),{up:1});
 return Promise.all(f.map(async x=>{if(!x.type.startsWith('video/'))return{path:'image',type:'image/jpeg',blob:await shrink(x,1080)};if(x.size>8*1048576)throw Object.assign(new Error('Videos must be 8 MB or smaller.'),{up:1});return{path:'video',type:x.type,blob:x}}))}
async function attach(id,up){try{let held=0;for(let i=0;i<up.length;i++){toast('Uploading '+(i+1)+' of '+up.length);const r=await upload('/social/'+up[i].path+'/'+id+'?n='+i,up[i].blob,up[i].type);held=r.held}if(held)toast('Posted. Your media will show once approved.')}catch(er){toast('Posted, but a file did not upload. '+er.message)}}
function compose(title,text,files){return new Promise(done=>{const d=document.createElement('dialog');d.className='cm';d.style.cssText='width:min(520px,94vw);border:2px solid #D4A537;border-radius:14px;background:var(--card);color:inherit';
 d.innerHTML=`<b>${title}</b><textarea rows='4' maxlength='280' aria-label='${title}'>${E(text)}</textarea><small></small>${files?`<label>Add photos or a video <input type='file' ${FILES}></label>`:''}<p><button class='lk'>Cancel</button> <button class='fb'>${title==='Edit post'?'Save':'Post'}</button></p>`;
 const t=d.querySelector('textarea'),c=()=>d.querySelector('small').textContent=t.value.length+'/280',[no,ok]=d.querySelectorAll('button');t.oninput=c;c();
 no.onclick=()=>d.close();ok.onclick=()=>d.close('ok');d.onclose=()=>{done(d.returnValue==='ok'?{t:t.value,files:files?d.querySelector('input').files:[]}:null);d.remove()};document.body.appendChild(d);d.showModal()})}
const badge=b=>b?`<span class='mebadge mebadge-${b==='blue'?'blue':'gold'}' role='img' aria-label='${b==='blue'?'Official account':'Verified member'}' title='${b==='blue'?'Official account':'Verified member'}'></span>`:'';
const head=(u,at)=>`<div class='hd'>${face(u)}<span><button class='lk' data-u='${u.h}'><b>${E(u.name)}</b>${u.badge?'&nbsp;'+badge(u.badge):''} <small>@${u.h}</small></button>${at?time(at):''}</span>${u.me?'':u.following?`<details class='fm'><summary>Following</summary><button class='lk' data-f='${u.h}'>Unfollow @${u.h}</button></details>`:`<button class='fb' data-f='${u.h}'>Follow</button>`}</div>`;
const rich=t=>E(t).replace(/(^|\s)#(\w+)/g,"$1<button class='lk on' data-tag='$2'>#$2</button>");
const act=(k,id,label,on)=>`<button class='lk ${on?'on':''}' data-${k}='${id}'>${label}</button>`;
const post=p=>`<article>${p.repostedBy?`<small>${E(p.repostedBy)}${p.repostedBadge?'&nbsp;'+badge(p.repostedBadge):''} reposted</small>`:''}${head(p.by,p.at)}<p>${rich(p.t)}${p.edited?' <small>(edited)</small>':''}</p>${photo(p)}${p.quote?`<blockquote>${head(p.quote.by,p.quote.at)}<p>${rich(p.quote.t)}</p>${photo(p.quote)}</blockquote>`:''}
<div class='acts'>${ib('cm',p.i,'Comment',p.cc)}${ib('rp',p.i,'Repost',p.rc,p.reposted)}${ib('qt',p.i,'Quote','')}${ib('like',p.i,'Like',p.l,p.liked)}${ib('sv',p.i,'Save','',p.saved)}${ib('sh',p.i,'Share','')}<details><summary>⋯</summary>${p.by.me?act('ed',p.i,'Edit')+act('del',p.i,'Delete'):act('rep',p.i,'Report')}</details></div><div id='c-${p.i}'></div></article>`;
let seq=0,posts=[];
const urls=new Map(),url=f=>urls.get(f)||(urls.set(f,URL.createObjectURL(f)),urls.get(f));
function previews(){const t=document.getElementById('nt'),pv=document.getElementById('pv');if(!t)return;t.oninput=()=>{S.draft=t.value;document.getElementById('ct').textContent=t.value.length+'/280'};
 document.getElementById('nf').onchange=e=>{S.files=[...e.target.files];previews()};
 pv.innerHTML=(S.files||[]).map((f,i)=>`<figure>${f.type.startsWith('video/')?`<video src='${url(f)}' muted></video>`:`<img alt='Selected photo ${i+1}' src='${url(f)}'>`}<button class='lk' data-rm='${i}'>Remove</button></figure>`).join('')}
async function draw(){const el=box();if(!el)return;const n=++seq;
 const tabs=[['foryou','For You'],['following','Following'],['latest','Latest'],['create','Create a post'],['explore','Explore'],['notes','Notifications'],['profile','Profile'],['saved','Saved'],['classic','Tips & drafts']];
 const side=j=>j?`<aside>${j.trending.length?`<div class='box'><b>Trending</b><br>${j.trending.map(([g,c])=>act('tag',g.slice(1),g+' · '+c)).join('<br>')}</div>`:''}${j.suggested.length?`<div class='box'><b>Members to follow</b>${j.suggested.map(u=>head(u)).join('')}</div>`:''}</aside>`:'';
 const shell=(body,un,j)=>{el.innerHTML=`<div class='cm'><header>Money Engines Community</header>${S.view==='foryou'?`<section class='hero'><h2>Grow Together. Build Boldly.</h2><p>Connect with entrepreneurs, exchange knowledge, share opportunities and build a stronger business network.</p><button class='fb' data-v='create'>Create a post</button></section>`:''}<nav>${tabs.map(([k,l])=>`<button data-v='${k}' class='${S.view===k?'on':''}'>${icon(k)}${l}${k==='notes'&&un?' ('+un+')':''}</button>`).join('')}</nav><div class='cols'><main>${body}</main>${side(j)}</div></div>`;previews()};
 if(S.view==='classic'){classic();el.insertAdjacentHTML('afterbegin',`<div class='cm'><button class='fb' data-v='foryou'>Back to community</button></div>`);const old=el.onclick;el.onclick=e=>e.target.closest('[data-v]')?click(e):old(e);return}
 el.onclick=click;shell('<p>Loading…</p>');
 const composer=`<div class='box'><div class='hd'>${S.me?face(S.me):''}<b>Share with the community</b></div><textarea id='nt' maxlength='280' rows='3' aria-label='Post text' placeholder='Share what is working in your business'>${E(S.draft||'')}</textarea><small id='ct'>${(S.draft||'').length}/280</small><label>Add up to 4 photos, or a video up to 8 MB <input id='nf' type='file' ${FILES}></label><div class='pv' id='pv'></div><button class='fb' data-new='1'>Post</button></div>`;
 try{const v=S.view,prof=v==='profile'||v==='member';
  if((v==='following'||v==='saved'||v==='notes'||v==='profile')&&!tok())return shell('<p>Log in to see this.</p>');
  if(v==='create')return shell(tok()?composer:'<p>Log in to post.</p>');
  if(v==='notes'){const j=await mkApi('/social/notes'),w={follow:'followed you',like:'liked your post',comment:'commented on your post',reply:'replied to your comment',repost:'reposted your post',quote:'quoted your post'};if(n===seq)shell(j.notes.map(x=>`<div class='box ${x.seen?'':'unread'}'>${head(x.by,x.at)}${w[x.type]}</div>`).join('')||empty('notes','No notifications yet.'));return}
  const h=v==='member'?S.h:v==='profile'?(await mkApi('/social/feed')).me:null;
  const j=await mkApi('/social/feed?'+new URLSearchParams({limit:S.limit,...(h?{h}:S.tag?{tag:S.tag}:S.q?{q:S.q}:{tab:v})}));S.prof=prof?h:'';posts=j.posts;S.me=j.meCard;let top='';
  if(prof){const u=(await mkApi('/social/profile/'+h)).user;top=`<div class='box'><div class='cover'></div>${head(u)}<p>${E(u.bio)}</p>${u.joined?`<small>Joined ${new Date(u.joined).toLocaleDateString()}</small><br>`:''}${act('ppl',u.h+'/followers',u.followers+' followers')}${act('ppl',u.h+'/following',u.followingCount+' following')}<div id='ppl'></div>${!u.me&&u.pic?act('rph',u.h,'Report photo'):''}${u.me?`<details><summary>Edit profile</summary><input id='pn' maxlength='40' value='${E(u.name)}' aria-label='Display name'><input id='ph' maxlength='20' value='${u.h}' aria-label='Username'><label>Profile photo <input id='pf' type='file' accept='image/*'></label><textarea id='pb' maxlength='160' aria-label='Bio'>${E(u.bio)}</textarea><button class='fb' data-save='1'>Save profile</button><br><small>Changing your name, username or photo removes verification.</small></details>`:''}</div>`}
  else if(v==='explore')top=`<input id='sq' type='search' placeholder='Search members and posts, then press Enter' value='${E(S.q||'')}'>${!S.q&&!S.tag?inspiration():''}<div>${j.trending.map(([g,c])=>act('tag',g.slice(1),g+' · '+c)).join('')}</div>${j.people.map(u=>`<div class='box'>${head(u)}</div>`).join('')}${!S.q&&!S.tag&&j.suggested.length?`<div class='box'><b>Members to follow</b>${j.suggested.map(u=>head(u)).join('')}</div><b>Popular discussions</b>`:''}`;
  else if(v==='foryou')top=tok()?composer:'<p><b>Log in</b> to post and follow members.</p>';
  if(n!==seq)return;shell(top+(posts.map(post).join('')||empty(v==='saved'?'saved':'following',v==='saved'?'Posts you save appear here, visible only to you.':v==='following'?'Follow members to see their posts here.':'No posts here yet.'))+(j.more?"<button class='fb' data-more='1'>Load more</button>":''),j.unread,j);
  const sq=document.getElementById('sq');if(sq)sq.onkeydown=e=>{if(e.key==='Enter'){S.q=sq.value;S.tag='';draw()}};
 }catch(e){if(n===seq){shell(`<p>${E(mkErr(e))}</p><button class='fb' data-v='classic'>Open Tips & drafts</button>`)}}}
async function comments(id){const c=document.getElementById('c-'+id),j=await mkApi('/social/comments/'+id);const ids=new Set(j.comments.map(x=>x.i)),tree=(par,depth)=>j.comments.filter(x=>par?x.p===par:!ids.has(x.p)).map(x=>`<div class='box' style='margin-left:${Math.min(depth,3)*18}px'>${head(x.by,x.at)}<p>${E(x.t)}</p>${x.by.me?act('cdel',x.i,'Delete'):act('crep',x.i,'Report')}${tok()?act('reply',id,'Reply').replace('<button',`<button data-cid='${x.i}'`):''}</div>`+tree(x.i,depth+1)).join('');
 c.innerHTML=tree('',0)+(tok()?`<input id='i-${id}' maxlength='200' placeholder='Write a comment'>${act('send',id,'Comment')}`:'')}
async function click(e){const b=e.target.closest('button');if(!b)return;e.stopPropagation();const d=b.dataset;
 if(d.rm){S.files.splice(+d.rm,1);return previews()}
 if(d.more){S.limit+=30;const y=scrollY;await draw();return scrollTo(0,y)}if(d.v||d.u||d.tag)S.limit=30;
 if(d.v){S.view=d.v;S.q=S.tag='';return draw()}if(d.u){S.view='member';S.h=d.u;S.q=S.tag='';return draw()}if(d.tag){S.view='explore';S.tag=d.tag;S.q='';return draw()}
 if(d.full)return toast(d.full);
 try{if(d.cm)return await comments(d.cm);
  if(d.ppl){const list=document.getElementById('ppl'),skip=+d.skip||0,j=await mkApi('/social/people/'+d.ppl+'?skip='+skip),html=j.people.map(u=>head(u)).join('');if(skip)b.remove();else list.innerHTML='';list.insertAdjacentHTML('beforeend',(html||(skip?'':'<small>Nobody yet.</small>'))+(j.people.length===100?`<button class='fb' data-ppl='${d.ppl}' data-skip='${skip+100}'>More</button>`:''));return}
  if(d.sh){const p=posts.find(x=>x.i===d.sh),text=p.t+'\n\n'+p.by.name+' on Money Engines: '+mkLink('');if(navigator.share)await navigator.share({text});else ext('https://wa.me/?text='+mkEnc(text));return}
  if(!tok())return toast('Log in to do that');
  if(d.reply){if(document.getElementById('r-'+d.cid))return;b.insertAdjacentHTML('afterend',`<div><input id='r-${d.cid}' maxlength='200' placeholder='Write a reply'>${act('rsend',d.cid,'Send').replace('<button',`<button data-post='${d.reply}'`)}</div>`);return}
  if(d.rsend){await mkApi('/social/reply/'+d.rsend,{t:document.getElementById('r-'+d.rsend).value});return await comments(d.post)}
  if(d.send){await mkApi('/tips/'+d.send+'/comments',{t:document.getElementById('i-'+d.send).value});return await comments(d.send)}
  if(d.rph){if(!confirm('Report this profile photo?'))return;await mkApi('/social/report-photo/'+d.rph,{});toast('Thanks. We will review it.')}
  else if(d.f)await mkApi('/social/follow/'+d.f,{});
  else if(d.like)await mkApi('/tips/'+d.like+'/like',{});
  else if(d.rp)await mkApi('/social/repost/'+d.rp,{});
  else if(d.sv)await mkApi('/social/save/'+d.sv,{});
  else if(d.new){const up=await pick(S.files||[]);b.disabled=true;b.textContent='Posting…';const j=await mkApi('/tips',{c:'Community',t:document.getElementById('nt').value});await attach(j.tip.i,up);S.draft='';S.files=[];if(S.view==='create')S.view='latest'}
  else if(d.qt||d.ed){const r=await compose(d.qt?'Quote post':'Edit post',d.ed?posts.find(x=>x.i===d.ed).t:'',!!d.qt);if(!r)return;const up=await pick(r.files),j=await mkApi('/social/write',{t:r.t,quote:d.qt,edit:d.ed});if(d.qt)await attach(j.id,up)}
  else if(d.del||d.cdel){if(!confirm('Delete this?'))return;await mkApi(d.del?'/tips/'+d.del+'/delete':'/tips/comment/'+d.cdel+'/delete',{})}
  else if(d.rep||d.crep){if(!confirm('Report this as inappropriate?'))return;await mkApi(d.rep?'/tips/'+d.rep+'/report':'/tips/comment/'+d.crep+'/report',{});toast('Thanks. We will review it.')}
  else if(d.save){const val=i=>document.getElementById(i).value;await mkApi('/social/me',{name:val('pn'),h:val('ph'),bio:val('pb')});const f=document.getElementById('pf').files[0];if(f)await upload('/social/avatar',await shrink(f,240));toast('Profile saved')}
  else return;draw()
 }catch(er){b.disabled=false;toast(er.up?er.message:mkErr(er))}}
// Refresh counts in place every 30 seconds, without disturbing anyone who is typing.
setInterval(async()=>{const el=box();if(document.hidden||!el||!el.offsetParent||!el.querySelector('.cm')||S.view==='classic')return;try{
 const j=await mkApi('/social/counts?'+new URLSearchParams({ids:posts.slice(0,100).map(p=>p.i).join(','),h:S.prof||''})),set=(sel,t)=>el.querySelectorAll(sel).forEach(b=>(b.querySelector('.n')||b).textContent=t);
 j.posts.forEach(p=>{set(`[data-cm='${p.i}']`,p.cc);set(`[data-rp='${p.i}']`,p.rc);set(`[data-like='${p.i}']`,p.l)});
 el.querySelectorAll("nav [data-v='notes']").forEach(b=>b.innerHTML=icon('notes')+'Notifications'+(j.unread?' ('+j.unread+')':''));
 if(j.user){set("[data-ppl$='/followers']",j.user.followers+' followers');set("[data-ppl$='/following']",j.user.following+' following')}}catch(e){}},30000);
let shown;mkBoardUI=function(){const el=box();if(!el)return;if(S.view==='classic'||shown!==el||!el.querySelector('.cm')){shown=el;draw()}};
if(box())draw();
})();
