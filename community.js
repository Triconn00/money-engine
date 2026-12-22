(function start(){
if(typeof mkBoardUI!=='function'||typeof mkApi!=='function')return setTimeout(start,300);
const classic=mkBoardUI,S={view:'foryou',limit:30},E=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const css=document.createElement('style');css.textContent=`.cm nav{display:flex;overflow-x:auto;border-bottom:2px solid #0B1F3A;margin-bottom:10px}.cm nav button{flex:none;background:none;border:0;color:inherit;padding:12px;font:inherit}.cm nav .on{font-weight:700;box-shadow:inset 0 -3px #D4A537}
.cm article,.cm .box{border-bottom:1px solid var(--line);padding:12px 2px;overflow-wrap:anywhere}.cm .hd{display:flex;gap:8px;align-items:center}.cm .av{width:40px;height:40px;border-radius:50%;background:#0B1F3A;color:#D4A537;display:grid;place-items:center;font-weight:700;flex:none}
.cm button{cursor:pointer}.cm .lk{background:none;border:0;color:inherit;padding:6px;font:inherit}.cm .on{color:#B8860B}.cm .fb{margin-left:auto;border:1px solid #D4A537;border-radius:99px;background:#0B1F3A;color:#fff;padding:6px 14px}.cm .acts{display:flex;flex-wrap:wrap;justify-content:space-between}.cm blockquote{border:1px solid var(--line);border-radius:12px;padding:10px;margin:8px 0}.cm textarea,.cm input{width:100%;box-sizing:border-box;margin:4px 0;font:inherit;padding:10px}.cm small{opacity:.7}.cm .fm{margin-left:auto;text-align:right}.cm .fm summary{border:1px solid #D4A537;border-radius:99px;padding:6px 14px;cursor:pointer}.cm img.av{object-fit:cover}.cm .ph{display:block;width:100%;max-height:420px;object-fit:cover;border-radius:14px}`;document.head.appendChild(css);
const box=()=>document.getElementById('mkbd'),tok=()=>LS('w17tok','');
const ago=a=>{const s=(Date.now()-a)/1000;return s<60?'now':s<3600?(s/60|0)+'m':s<86400?(s/3600|0)+'h':s<604800?(s/86400|0)+'d':new Date(a).toLocaleDateString()};
const time=a=>`<button class='lk' data-full='${E(new Date(a).toLocaleString())}'><small data-at='${a}'>${ago(a)}</small></button>`;
setInterval(()=>document.querySelectorAll('.cm [data-at]').forEach(e=>e.textContent=ago(+e.dataset.at)),30000);
const api=()=>((window.W17_AUTH||{}).api||'').replace(/\/$/,'');
const face=u=>u.pic?`<img class='av' alt='' src='${api()}/social/avatar/${u.h}?v=${u.pic}'>`:`<span class='av'>${E(u.name[0])}</span>`;
const photo=p=>(p.media||[]).map(m=>m.v?`<video class='ph' controls playsinline preload='metadata' src='${api()}/social/video/${m.k}'></video>`:`<img class='ph' loading='lazy' alt='Photo posted by ${E(p.by.name)}' src='${api()}/social/image/${m.k}'>`).join('');
async function shrink(file,max){const im=await createImageBitmap(file),k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/jpeg',.8))}
async function upload(path,blob,type='image/jpeg'){const r=await fetch(api()+path,{method:'POST',headers:{'Content-Type':type,Authorization:'Bearer '+tok()},body:blob});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.msg||'Upload failed.'),{up:1});return j}
const FILES="multiple accept='image/*,video/mp4,video/webm,video/quicktime'";
// Check and shrink files before anything is posted.
async function pick(list){const f=[...list];if(f.length>4||(f.length>1&&f.some(x=>x.type.startsWith('video/'))))throw Object.assign(new Error('Choose up to 4 photos, or 1 video.'),{up:1});
 return Promise.all(f.map(async x=>{if(!x.type.startsWith('video/'))return{path:'image',type:'image/jpeg',blob:await shrink(x,1080)};if(x.size>8*1048576)throw Object.assign(new Error('Videos must be 8 MB or smaller.'),{up:1});return{path:'video',type:x.type,blob:x}}))}
async function attach(id,up){try{let held=0;for(let i=0;i<up.length;i++){const r=await upload('/social/'+up[i].path+'/'+id+'?n='+i,up[i].blob,up[i].type);held=r.held}if(held)toast('Posted. Your media will show once approved.')}catch(er){toast('Posted, but a file did not upload. '+er.message)}}
function compose(title,text,files){return new Promise(done=>{const d=document.createElement('dialog');d.className='cm';d.style.cssText='width:min(520px,94vw);border:2px solid #D4A537;border-radius:14px;background:var(--card);color:inherit';
 d.innerHTML=`<b>${title}</b><textarea rows='4' maxlength='280' aria-label='${title}'>${E(text)}</textarea><small></small>${files?`<label>Add photos or a video <input type='file' ${FILES}></label>`:''}<p><button class='lk'>Cancel</button> <button class='fb'>${title==='Edit post'?'Save':'Post'}</button></p>`;
 const t=d.querySelector('textarea'),c=()=>d.querySelector('small').textContent=t.value.length+'/280',[no,ok]=d.querySelectorAll('button');t.oninput=c;c();
 no.onclick=()=>d.close();ok.onclick=()=>d.close('ok');d.onclose=()=>{done(d.returnValue==='ok'?{t:t.value,files:files?d.querySelector('input').files:[]}:null);d.remove()};document.body.appendChild(d);d.showModal()})}
const badge=b=>b?`<span title='${b==='blue'?'Official account':'Verified member'}' style='color:${b==='blue'?'#1D9BF0':'#D4A537'}'>✔</span>`:'';
const head=(u,at)=>`<div class='hd'>${face(u)}<span><button class='lk' data-u='${u.h}'><b>${E(u.name)}</b> ${badge(u.badge)} <small>@${u.h}</small></button>${at?time(at):''}</span>${u.me?'':u.following?`<details class='fm'><summary>Following</summary><button class='lk' data-f='${u.h}'>Unfollow @${u.h}</button></details>`:`<button class='fb' data-f='${u.h}'>Follow</button>`}</div>`;
const rich=t=>E(t).replace(/(^|\s)#(\w+)/g,"$1<button class='lk on' data-tag='$2'>#$2</button>");
const act=(k,id,label,on)=>`<button class='lk ${on?'on':''}' data-${k}='${id}'>${label}</button>`;
const post=p=>`<article>${p.repostedBy?`<small>🔁 ${E(p.repostedBy)} reposted</small>`:''}${head(p.by,p.at)}<p>${rich(p.t)}${p.edited?' <small>(edited)</small>':''}</p>${photo(p)}${p.quote?`<blockquote>${head(p.quote.by,p.quote.at)}<p>${rich(p.quote.t)}</p>${photo(p.quote)}</blockquote>`:''}
<div class='acts'>${act('cm',p.i,'💬 '+p.cc)}${act('rp',p.i,'🔁 '+p.rc,p.reposted)}${act('qt',p.i,'Quote')}${act('like',p.i,'♥ '+p.l,p.liked)}${act('sv',p.i,'🔖',p.saved)}${act('sh',p.i,'Share')}<details><summary>⋯</summary>${p.by.me?act('ed',p.i,'Edit')+act('del',p.i,'Delete'):act('rep',p.i,'Report')}</details></div><div id='c-${p.i}'></div></article>`;
let seq=0,posts=[];
async function draw(){const el=box();if(!el)return;const n=++seq;
 const tabs=[['foryou','For You'],['following','Following'],['latest','Latest'],['create','Create a post'],['explore','Explore'],['notes','Notifications'],['profile','Profile'],['saved','Saved'],['classic','Tips & drafts']];
 const shell=(body,un)=>{el.innerHTML=`<div class='cm'><nav>${tabs.map(([k,l])=>`<button data-v='${k}' class='${S.view===k?'on':''}'>${l}${k==='notes'&&un?' ('+un+')':''}</button>`).join('')}</nav>${body}</div>`};
 if(S.view==='classic'){classic();el.insertAdjacentHTML('afterbegin',`<div class='cm'><button class='fb' data-v='foryou'>Back to community</button></div>`);const old=el.onclick;el.onclick=e=>e.target.closest('[data-v]')?click(e):old(e);return}
 el.onclick=click;shell('<p>Loading…</p>');
 const composer=`<div class='box'><textarea id='nt' maxlength='280' rows='3' placeholder='Share what is working in your business' oninput="this.nextElementSibling.textContent=this.value.length+'/280'"></textarea><small>0/280</small><label>Add up to 4 photos, or a video up to 8 MB <input id='nf' type='file' ${FILES}></label><button class='fb' data-new='1'>Post</button></div>`;
 try{const v=S.view,prof=v==='profile'||v==='member';
  if((v==='following'||v==='saved'||v==='notes'||v==='profile')&&!tok())return shell('<p>Log in to see this.</p>');
  if(v==='create')return shell(tok()?composer:'<p>Log in to post.</p>');
  if(v==='notes'){const j=await mkApi('/social/notes'),w={follow:'followed you',like:'liked your post',comment:'commented on your post',reply:'replied to your comment',repost:'reposted your post',quote:'quoted your post'};if(n===seq)shell(j.notes.map(x=>`<div class='box'>${head(x.by,x.at)}${w[x.type]}</div>`).join('')||'<p>No notifications yet.</p>');return}
  const h=v==='member'?S.h:v==='profile'?(await mkApi('/social/feed')).me:null;
  const j=await mkApi('/social/feed?'+new URLSearchParams({limit:S.limit,...(h?{h}:S.tag?{tag:S.tag}:S.q?{q:S.q}:{tab:v})}));S.prof=prof?h:'';posts=j.posts;let top='';
  if(prof){const u=(await mkApi('/social/profile/'+h)).user;top=`<div class='box'>${head(u)}<p>${E(u.bio)}</p>${u.joined?`<small>Joined ${new Date(u.joined).toLocaleDateString()}</small><br>`:''}${act('ppl',u.h+'/followers',u.followers+' followers')}${act('ppl',u.h+'/following',u.followingCount+' following')}<div id='ppl'></div>${!u.me&&u.pic?act('rph',u.h,'Report photo'):''}${u.me?`<details><summary>Edit profile</summary><input id='pn' maxlength='40' value='${E(u.name)}' aria-label='Display name'><input id='ph' maxlength='20' value='${u.h}' aria-label='Username'><label>Profile photo <input id='pf' type='file' accept='image/*'></label><textarea id='pb' maxlength='160' aria-label='Bio'>${E(u.bio)}</textarea><button class='fb' data-save='1'>Save profile</button><br><small>Changing your name, username or photo removes verification.</small></details>`:''}</div>`}
  else if(v==='explore')top=`<input id='sq' type='search' placeholder='Search members and posts, then press Enter' value='${E(S.q||'')}'><div>${j.trending.map(([g,c])=>act('tag',g.slice(1),g+' · '+c)).join('')}</div>${j.people.map(u=>`<div class='box'>${head(u)}</div>`).join('')}`;
  else if(v==='foryou')top=tok()?`<div class='box'><textarea id='nt' maxlength='280' rows='3' placeholder='Share what is working in your business' oninput="this.nextElementSibling.textContent=this.value.length+'/280'"></textarea><small>0/280</small><label>Add a photo <input id='nf' type='file' accept='image/*'></label><button class='fb' data-new='1'>Post</button></div>`:'<p><b>Log in</b> to post and follow members.</p>';
  if(n!==seq)return;shell(top+(posts.map(post).join('')||'<p>No posts here yet. Explore to find members to follow.</p>')+(j.more?"<button class='fb' data-more='1'>Load more</button>":''),j.unread);
  const sq=document.getElementById('sq');if(sq)sq.onkeydown=e=>{if(e.key==='Enter'){S.q=sq.value;S.tag='';draw()}};
 }catch(e){if(n===seq){shell(`<p>${E(mkErr(e))}</p><button class='fb' data-v='classic'>Open Tips & drafts</button>`)}}}
async function comments(id){const c=document.getElementById('c-'+id),j=await mkApi('/social/comments/'+id);const ids=new Set(j.comments.map(x=>x.i)),tree=(par,depth)=>j.comments.filter(x=>par?x.p===par:!ids.has(x.p)).map(x=>`<div class='box' style='margin-left:${Math.min(depth,3)*18}px'>${head(x.by,x.at)}<p>${E(x.t)}</p>${x.by.me?act('cdel',x.i,'Delete'):act('crep',x.i,'Report')}${tok()?act('reply',id,'Reply').replace('<button',`<button data-cid='${x.i}'`):''}</div>`+tree(x.i,depth+1)).join('');
 c.innerHTML=tree('',0)+(tok()?`<input id='i-${id}' maxlength='200' placeholder='Write a comment'>${act('send',id,'Comment')}`:'')}
async function click(e){const b=e.target.closest('button');if(!b)return;e.stopPropagation();const d=b.dataset;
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
  else if(d.new){const up=await pick(document.getElementById('nf').files);b.disabled=true;const j=await mkApi('/tips',{c:'Community',t:document.getElementById('nt').value});await attach(j.tip.i,up);if(S.view==='create')S.view='latest'}
  else if(d.qt||d.ed){const r=await compose(d.qt?'Quote post':'Edit post',d.ed?posts.find(x=>x.i===d.ed).t:'',!!d.qt);if(!r)return;const up=await pick(r.files),j=await mkApi('/social/write',{t:r.t,quote:d.qt,edit:d.ed});if(d.qt)await attach(j.id,up)}
  else if(d.del||d.cdel){if(!confirm('Delete this?'))return;await mkApi(d.del?'/tips/'+d.del+'/delete':'/tips/comment/'+d.cdel+'/delete',{})}
  else if(d.rep||d.crep){if(!confirm('Report this as inappropriate?'))return;await mkApi(d.rep?'/tips/'+d.rep+'/report':'/tips/comment/'+d.crep+'/report',{});toast('Thanks. We will review it.')}
  else if(d.save){const val=i=>document.getElementById(i).value;await mkApi('/social/me',{name:val('pn'),h:val('ph'),bio:val('pb')});const f=document.getElementById('pf').files[0];if(f)await upload('/social/avatar',await shrink(f,240));toast('Profile saved')}
  else return;draw()
 }catch(er){b.disabled=false;toast(er.up?er.message:mkErr(er))}}
// Refresh counts in place every 30 seconds, without disturbing anyone who is typing.
setInterval(async()=>{const el=box();if(document.hidden||!el||!el.offsetParent||!el.querySelector('.cm')||S.view==='classic')return;try{
 const j=await mkApi('/social/counts?'+new URLSearchParams({ids:posts.slice(0,100).map(p=>p.i).join(','),h:S.prof||''})),set=(sel,t)=>el.querySelectorAll(sel).forEach(b=>b.textContent=t);
 j.posts.forEach(p=>{set(`[data-cm='${p.i}']`,'💬 '+p.cc);set(`[data-rp='${p.i}']`,'🔁 '+p.rc);set(`[data-like='${p.i}']`,'♥ '+p.l)});
 set("nav [data-v='notes']",'Notifications'+(j.unread?' ('+j.unread+')':''));
 if(j.user){set("[data-ppl$='/followers']",j.user.followers+' followers');set("[data-ppl$='/following']",j.user.following+' following')}}catch(e){}},30000);
let shown;mkBoardUI=function(){const el=box();if(!el)return;if(S.view==='classic'||shown!==el||!el.querySelector('.cm')){shown=el;draw()}};
if(box())draw();
})();
