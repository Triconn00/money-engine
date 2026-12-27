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
css.textContent+=`
.cm .lk{display:inline-flex;align-items:center;justify-content:flex-start;gap:4px;margin:0;text-decoration:none}.cm .hd .lk{gap:0}
.cm .hero{min-height:0;animation:none}.cm .hero:after{content:none}.cm .empty{border:0;background:none}.cm .pv{margin:0;padding:0}.mebadge{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.22em;background:center/contain no-repeat}.mebadge-green{background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAMAAACdt4HsAAAAkFBMVEU0olI/fz8qf1UvrVJIkUhy5XK55sXZ8eAfnz8Ysz8/vmEq1FV/f3980JOD1JgnuU0AAAD+/v4rw1JUqVQcs0QutlAus1ArtU8quU8A/wA/vz8A/38AqlWj3bMztVQst08Af38quU+d269uzIcAfwA2p1Cp4Lk1mjUzmWYzzGYzzDNUxHJjyH3K69PW8N0A/1Vj1fL1AAAAMHRSTlMfBgZABwP//wj//wYC///+AP/+A/9KNW3RAQQCA/8ZiwKv//8CE/8FBQUF/////wM72L8QAAACdklEQVR42sWXabejIAyGmbvODoqoFNdW206XO///3030WgsCFvTD5Jz2tOr7ICSQBBG7UfKFlSVD8MNuaE7PUhyGOGVzBDtgQxJQg4VhAn+8AQfQ48GAcPAF/CFs1AOBwQUHQEUprTgnPDuQGCvGyCmDG7x/xALIhHSdYTwl3K3JTAC4WDAWx0X7WsQl1qyOW0oLFDNW9A9PAZTENf5c9hQmrQPC/kbnFFxLjkXj+IPTXKxzbKYCqLLoDojxHQZAQ1M/QEq5DHideu2xxcMroCFs/WbQB+dGASS+gHItQH0D6j8FNgE8Y2+AvIhirRecABGYDBC+a7DL851tCi5e2AdgW7MX+N/jo0iO8qC3y20W6TFrbgC+IaWjPsijeyT12wEAcEI564NtJMVit44Ivr7WzvrgfHdEWL+AGAnSpu76rbqnC9IgUjzUbwN9AjcCRz98xo+mAV3/RKYAkENOGj+PDJsSpaaY+31x00M4IMPFKzx9ddNjbAC89c9/uOmxPoXvg+LDSZ/qi3gORsJjPSxipYXhe6BZbjuXaor4NJCii663jd8FUqOFcrRz15Oq20yHepawt+nrp24zmbazQtjbUwsXtgNFIljHvx8on0caNhNs4+P05X6kmQ7Vb7t5vZbatLwQnd/er79mMhNXEwsy7Gn4zGUmsS61Pa/MjZPMtCi9rwQk/71CUQGLCgyhFJrEt9A8NpNSN17mBLnYxmuK7aHcHxnmcn8s+w3lvtxwUEvDUbRtAf1G13AIY8tTubY8PLM3XQKaLs6z02RRw5icRHdHzDRdc21f4tb2zTSem1Wtb7mk9VWa72xR9w6yvv1/mtOTfxIACvB37pxjAAAAAElFTkSuQmCC)}.mebadge-blue{background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAMAAACdt4HsAAAAkFBMVEUJZ9kAAAD9/v4KbeMAf/8PZs0AXdMMZ9IMZtOOuOQKZ8sAVf8DVqwKaNcBfr0AAP8A//8LaNgKcOoLaNcAf3+bwedVldvG3O8GZvhinNwRZbUoedZIjdo/P38zZpkqf6qpyuq40+zY5vQPWsMLa+AXc9wAqv8/Pz8qVX8/h9ppod1wpOH///8AAAAAAAAAAACXl5yUAAAAMHRSTlP+AP/+AjP/TW//DQMEzAQBAbL/kAL///8G/w///wQFBv///xHOFgMEBv///wEAAABAgIThAAACXklEQVR42sWX6ZqrIAyGg4Io4lYd2+l01rMv9399J7hUoeDaZ05+TQe+lwAhJkDcFpNnHob8Gf9wG7iHvhOegO/DVz5FcANSEqIazfdD/LEaQFEPnR1CItYCBOFXPTrBnQQNkMuY0jzLMnoiDDRj5CRxJKc0lrkDQOno/xwM48Q+E0abJoJxxoR8EayEGyuZeEkFwymimWwCJGEFtMee4KZvAX4zoC4FCjZcLFz13aWBVa0P+HioUgfg+k6Z1Vi/C+gPIFkF8BMdQM1bW+4CdGHL1+1AhVaqAcK1gNAA7PQg3gKINcCGQ4zveQuLAAHaLkAdRbUbMH+NDx5aNLrGESCjf2cj+c1r7DLEcpr1gEzMOhA8tHovCgYXRNYC8mp+A71+AChClStARUi5dH3P+zWKpZKgGHIii8PS9UcOqGxfSJIDFclh8fqaXp2koECKzXrlAwHrKwrm/e/fFNgCoP5zuaKiKT1uwrL80xFnv3c/pvV2e2/mHxes31hhbuGpUxyXrI9b4C4AEubXx0PMbq7xw7sxl15dIz2ZgVQv16tAqsjZ8CGoF+r94gupbI8peFymbx8TPuebfKT54NRjTqpcCWXkw4ReDCktNT/OV4JTP05ptqQa/J6OPz2p2tJ6cHn7OD7u+rAE+rPe/2WaAsT7ATs/7+l+wP8oce5aYKwvNAujUpUrXfBZXyxvK7YhNIvtJpaK8RRXue+35T6daDjOr66G4/X8jfGm4ZC2lkfubHlGTVdOhaXpakeku+m6Q9unE8KDmf8+t/VVJ90238nG5luFxk8elvzHZPv/D2b4HU2Di2bgAAAAAElFTkSuQmCC)}.mebadge-gold{background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAMAAACdt4HsAAAAkFBMVEXVoi3epSXpzIYAAP+5iy62kUjgpSjQuUX589/gpSIAAADeoyH+/v7ZpC3cnhbvsCX/qlX//wDdoBvaoynr0pL/fwCqqgDYpDHbpCr/qgD/vz/u26jPmzPkqSbTpDTdoyXmxHO/vz/NqE7iqCbjt1L16sx/fwD/AADiqi+5mjX/mTPhpyqqqlXImknkvmXy5LypTGBuAAAAMHRSTlMVpP8BCwd9C//+AP7/S//+AwH+c/8CAzGMAwT/CtIX0/8EE6z//wIBUAgFkAMS//8AgpHGAAAD0klEQVR42p1XC1fbPAz1Ht+3yaqbOiFpMtIUKJQyXv//301x/JLtdjAdTmnc3CvJkmVJyPPSyafTc3+a5HDhJXH+p0GqHZDslNz8C8Ev2VSAJFD9Tw+fJhgtHuijaujxkwS/pQKjH2EmaWjhAwTtZrPRR611N3q8oQBQchz0LPRKe4ag09F6wMNig+LxKRDQ4lYptZ3u7qbt84KfPw2c/g6KfhnNK1LqnEBLdZiD5oFWv1kxOwnueQ5slxJ0sgGjKJBYzebZg5dl2tSOE2ykqsDps3BLEK9a2wArn1yWQE97MNvl1VvvvSmGx31B2P+nY4JBbq19YF/zdiME48E7hbC1J0SEtHX7BYiMwO0LxELJecsI+sp5C0EPhLUgy0rV2/MRCLBAEMIYMxQsuHUuJPY67wviwiBcFCNUGYN8sUQQvYGZ05AYsz1PgIkvNjBQr9d12KatbGOCR5VaiqlF9c319Vvtl9TjJouCi73PeIjSoL5ekVzVIQ+iMLadAJaELplCIi341eq+dhY9Da0j0IPsvVKfh74aGP8tfnW1tj5RJrV6ISCi5ypsodUd+Eg83hOQPH+b64qggz0eqjjpneHoz/Da450LZhsO3+WLFK2cdlXtQoUhdugl6F99raMIV7tJakF4cO6GQGIkkf7IgYVhK8VmX7kzHBxA8B+xfo6fGfZCNMBKp/lmUu5v+hdpxN7vmQ85vn29r+uP4MlI4aqvj0OND/T2O9ZFPKbFRWB8DxiCd/P+w8zwF/tnyOxCHHyo7y2CGBI8Fl1oILoGaMUTEMMVx2NGgbSJd/vIfLP4c5WJ1Z8cUfq//yEeTSJhoF+/FfFZhTKUlEhail187onhJscju3edHTsxp3Inp+QwJQxBf2wofTuMBF6Oc88LOGPI4ucOXC+X4yzlcfAMuQ1lPM744ehLWvuEgHGYPEN2fnzde2qP7HJlN6JnKOi3G8GKqinrSZKs798fHm7WuevWUF7W7cXCpF5TLmN2zbiF5GIpEBRu53ijOcEgVbmPyA6ff4FfrrecAIuGAMs2lbU4UVOC8UXruzMW6GKLc6arCVU2MiFrcZIOBZCX9hQ/u3CbtHm8P0kIQrfn6HkUpB73rC8qKQ/N+9xojse81WV98lkB2/3zVpce511Af9hy+5Nm+yVt9zs7oyFv96MOm7X7m3zgoD0RJ5omxrvXSX1JrQD4oqbXyQ0cXWnkYeOl4gx85NHdhaGr1dnQteCFGbpeLgxdydjXVBHBB8c+Pnj2VYT/9fnRd660duObfxl9Q2B36tL4Li6O/6+nvj+NF8f/P0T2t7yT38TSAAAAAElFTkSuQmCC)}`;
document.head.appendChild(css);
const ILL={following:'feed',saved:'saved',notes:'notes'};
const inspiration=()=>`<img class='promo' loading='lazy' src='community-explore.webp' alt='Illustration of entrepreneurs networking at a small event'><div class='ideas'>${[['work','Work together'],['talk','Talk it through'],['farm','Grow a farm business'],['food','Build a food business']].map(([f,t])=>`<figure><img loading='lazy' src='community-${f}.webp' alt='Illustrative photo: ${t}'><small>${t}</small></figure>`).join('')}</div>`;
const font=document.createElement('link');font.rel='stylesheet';font.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap';document.head.appendChild(font);
// Lucide-style line icons
const PATHS={foryou:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',following:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-2a5 5 0 015-5h4a5 5 0 015 5v2M17 4a4 4 0 010 7M22 21v-2a5 5 0 00-4-5',latest:'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2',create:'M12 5v14M5 12h14',explore:'M12 22a10 10 0 100-20 10 10 0 000 20zM16 8l-2 6-6 2 2-6z',notes:'M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9M10 21h4',profile:'M12 13a5 5 0 100-10 5 5 0 000 10zM4 21a8 8 0 0116 0',saved:'M6 3h12v18l-6-4-6 4z',classic:'M5 3h14v18H5zM9 8h6M9 12h6',cm:'M21 12a9 9 0 01-13 8l-5 1 1-5a9 9 0 1117-4z',like:'M12 21l-8-8a5 5 0 017-7l1 1 1-1a5 5 0 017 7z',rp:'M17 2l4 4-4 4M3 11v-1a4 4 0 014-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 01-4 4H3',qt:'M12 20h9M16 4l4 4L8 20H4v-4z',sh:'M12 3v13M7 8l5-5 5 5M5 14v7h14v-7'};
const icon=k=>`<svg viewBox='0 0 24 24' width='19' height='19' fill='none' stroke='currentColor' stroke-width='2' stroke-linejoin='round' stroke-linecap='round' aria-hidden='true'><path d='${PATHS[k]}'/></svg>`;
const ib=(k,id,label,n,on)=>`<button class='lk ${on?'on':''}' data-${k}='${id}' aria-label='${label}' title='${label}'>${icon(k==='sv'?'saved':k)}<span>${label} <span class='n'>${n}</span></span></button>`;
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
/* ---- sharing: the link opens a public page with the post, and carries the sharer's referral code ---- */
const postLink=p=>{const u=typeof ACC!=='undefined'&&ACC.cur();return api()+'/p/'+p.i+(u&&u.code?'?r='+encodeURIComponent(u.code):'')};
function shareSheet(p){if(!p)return;const link=postLink(p),text=p.t+'\n\n'+p.by.name+' on Money Engines',enc=encodeURIComponent;
 const to=[['WhatsApp','https://wa.me/?text='+enc(text+'\n'+link)],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+enc(link)],['X','https://twitter.com/intent/tweet?text='+enc(text.slice(0,200))+'&url='+enc(link)],['Telegram','https://t.me/share/url?url='+enc(link)+'&text='+enc(text)],['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+enc(link)]];
 const d=document.createElement('dialog');d.className='cm';d.style.cssText='width:min(420px,94vw);border:1px solid var(--line);border-radius:20px;padding:16px;background:#fff;color:#202938';
 d.innerHTML=`<b>Share post</b><div style='display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0'>${to.map(([n,h])=>`<button class='fb' style='margin:0' data-to='${E(h)}'>${n}</button>`).join('')}<button class='fb' style='margin:0' data-copy>Copy link</button><button class='fb' style='margin:0' data-more>More apps</button><button class='fb' style='margin:0' data-file hidden></button></div><button class='lk' data-close>Cancel</button>`;
 // fetch the photos or video early, so the phone's share menu can open straight from the tap
 let files=[];const fb=d.querySelector('[data-file]'),media=p.media||[];
 if(media.length&&navigator.canShare)Promise.all(media.map(async(m,i)=>{const r=await fetch(api()+'/social/'+(m.v?'video/':'image/')+m.k);if(!r.ok)throw 0;const b=await r.blob();return new File([b],'post-'+(i+1)+'.'+(m.v?(b.type.includes('webm')?'webm':b.type.includes('quicktime')?'mov':'mp4'):'jpg'),{type:b.type})}))
  .then(f=>{if(navigator.canShare({files:f})){files=f;fb.hidden=false;fb.textContent=media[0].v?'Send video file':'Send photo file'}}).catch(()=>{});
 d.onclick=async e=>{const b=e.target.closest('button');if(e.target===d)return d.close();if(!b)return;
  if(b.dataset.to)ext(b.dataset.to);
  else if(b.hasAttribute('data-copy'))await navigator.clipboard.writeText(link).then(()=>toast('Link copied'),()=>toast(link));
  else if(b.hasAttribute('data-more')){if(navigator.share)await navigator.share({text,url:link}).catch(()=>{});else await navigator.clipboard.writeText(link).then(()=>toast('Link copied'),()=>toast(link))}
  else if(b.hasAttribute('data-file'))await navigator.share({files,text:text+'\n'+link}).catch(()=>{});
  d.close()};
 d.onclose=()=>d.remove();document.body.appendChild(d);d.showModal()}
// A still frame from a new video, used as its link preview picture.
function frame(file){return new Promise(done=>{const v=document.createElement('video'),u=URL.createObjectURL(file),end=b=>{clearTimeout(t);URL.revokeObjectURL(u);done(b)},t=setTimeout(()=>end(null),8000);
 v.muted=true;v.playsInline=true;v.preload='auto';v.onerror=()=>end(null);v.onloadeddata=()=>{v.currentTime=Math.min(1,(v.duration||0)/2)||0.1};
 v.onseeked=()=>{const k=Math.min(1,1080/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');c.width=v.videoWidth*k;c.height=v.videoHeight*k;c.getContext('2d').drawImage(v,0,0,c.width,c.height);c.toBlob(end,'image/jpeg',.8)};v.src=u})}
async function attach(id,up){try{let held=0;for(let i=0;i<up.length;i++){toast('Uploading '+(i+1)+' of '+up.length);const r=await upload('/social/'+up[i].path+'/'+id+'?n='+i,up[i].blob,up[i].type);held=r.held;if(up[i].path==='video'){const f=await frame(up[i].blob);if(f)await upload('/social/poster/'+id,f).catch(()=>{})}}if(held)toast('Posted. Your media will show once approved.')}catch(er){toast('Posted, but a file did not upload. '+er.message)}}
function compose(title,text,files){return new Promise(done=>{const d=document.createElement('dialog');d.className='cm';d.style.cssText='width:min(520px,94vw);border:2px solid #D4A537;border-radius:14px;background:var(--card);color:inherit';
 d.innerHTML=`<b>${title}</b><textarea rows='4' maxlength='280' aria-label='${title}'>${E(text)}</textarea><small></small>${files?`<label>Add photos or a video <input type='file' ${FILES}></label>`:''}<p><button class='lk'>Cancel</button> <button class='fb'>${title==='Edit post'?'Save':'Post'}</button></p>`;
 const t=d.querySelector('textarea'),c=()=>d.querySelector('small').textContent=t.value.length+'/280',[no,ok]=d.querySelectorAll('button');t.oninput=c;c();
 no.onclick=()=>d.close();ok.onclick=()=>d.close('ok');d.onclose=()=>{done(d.returnValue==='ok'?{t:t.value,files:files?d.querySelector('input').files:[]}:null);d.remove()};document.body.appendChild(d);d.showModal()})}
const badge=b=>b?`<span class='mebadge mebadge-${b==='blue'?'blue':'gold'}' role='img' aria-label='${b==='blue'?'Official account':'Verified member'}' title='${b==='blue'?'Official account':'Verified member'}'></span>`:'';
const head=(u,at)=>`<div class='hd'>${face(u)}<span><button class='lk' data-u='${u.h}'><b>${E(u.name)}</b>${u.badge?'&nbsp;'+badge(u.badge):''} <small>@${u.h}</small></button>${at?time(at):''}</span>${u.me?'':`<button type='button' class='dmchat' data-msg='${u.h}' title='Message' aria-label='Message @${u.h}'><svg viewBox='0 0 24 24' width='22' height='22' fill='none' stroke='currentColor' stroke-width='2' stroke-linejoin='round' aria-hidden='true'><path d='M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z'/></svg></button>`}${u.me?'':u.following?`<details class='fm'><summary>Following</summary><button class='lk' data-f='${u.h}'>Unfollow @${u.h}</button></details>`:`<button class='fb' data-f='${u.h}'>Follow</button>`}</div>`;
const rich=t=>E(t).replace(/(^|\s)#(\w+)/g,"$1<button class='lk on' data-tag='$2'>#$2</button>");
const act=(k,id,label,on)=>`<button class='lk ${on?'on':''}' data-${k}='${id}'>${label}</button>`;
const post=p=>`<article>${p.repostedBy?`<small>${E(p.repostedBy)}${p.repostedBadge?'&nbsp;'+badge(p.repostedBadge):''} reposted</small>`:''}${head(p.by,p.at)}<p>${rich(p.t)}${p.edited?' <small>(edited)</small>':''}</p>${photo(p)}${p.quote?`<blockquote>${head(p.quote.by,p.quote.at)}<p>${rich(p.quote.t)}</p>${photo(p.quote)}</blockquote>`:''}
<div class='acts'>${ib('cm',p.i,'Comment',p.cc)}${ib('rp',p.i,'Repost',p.rc,p.reposted)}${ib('qt',p.i,'Quote','')}${ib('like',p.i,'Like',p.l,p.liked)}${ib('sv',p.i,'Save','',p.saved)}${ib('sh',p.i,'Share','')}<details><summary>⋯<small>More</small></summary>${p.by.me?act('ed',p.i,'Edit')+act('del',p.i,'Delete'):act('rep',p.i,'Report')+act('mute',p.by.h,P.m.includes(p.by.h)?'Unmute member':'Mute member')}</details></div><div id='c-${p.i}'></div></article>`;
let seq=0,posts=[];
const P=Object.assign({m:[]},LS('w17cmp',{})),keep=()=>LW('w17cmp',P);
const apply=()=>{const el=box();if(el)['dk','big','calm'].forEach(k=>el.classList.toggle(k,!!P[k]))};
S.draft=LS('w17cmd','');
const urls=new Map(),url=f=>urls.get(f)||(urls.set(f,URL.createObjectURL(f)),urls.get(f));
function previews(){const t=document.getElementById('nt'),pv=document.getElementById('pv');if(!t)return;t.oninput=()=>{S.draft=t.value;LW('w17cmd',S.draft);document.getElementById('ct').textContent=t.value.length+'/280'};
 document.getElementById('nf').onchange=e=>{S.files=[...e.target.files];previews()};
 pv.innerHTML=(S.files||[]).map((f,i)=>`<figure>${f.type.startsWith('video/')?`<video src='${url(f)}' muted></video>`:`<img alt='Selected photo ${i+1}' src='${url(f)}'>`}<button class='lk' data-rm='${i}'>Remove</button></figure>`).join('')}
async function draw(){const el=box();if(!el)return;const n=++seq;
 const home=['foryou','following','latest'],tabs=[['foryou','Home'],['explore','Explore'],['create','Create'],['notes','Notifications'],['profile','Profile']];
 const side=j=>j?`<aside>${j.trending.length?`<div class='box'><b>Trending</b><br>${j.trending.map(([g,c])=>act('tag',g.slice(1),g+' · '+c)).join('<br>')}</div>`:''}${j.suggested.length?`<div class='box'><b>Members to follow</b>${j.suggested.map(u=>head(u)).join('')}</div>`:''}</aside>`:'';
 const shell=(body,un,j)=>{el.innerHTML=`<div class='cm'><header><details class='cmmenu'><summary aria-label='Marketing menu' title='Marketing menu'><i></i><i></i><i></i></summary><div>${[['overview','Marketing overview'],['audience','Audience and contacts'],['campaigns','Campaigns'],['channels','Share to channels'],['analytics','Analytics'],['shop','Marketplace'],['play','Playbook'],['sprint','30-day sprint'],['refer','Refer and earn'],['wallet','My wallet']].map(([k,l])=>act('go',k,l)).join('')}</div></details>Community<button type='button' class='cmmsg' data-dm='1' data-n='${window.W17_unread||''}'>Messages</button></header>${S.view==='foryou'?`<section class='hero'><h2>Grow Together. Build Boldly.</h2><p>Connect with entrepreneurs, exchange knowledge, share opportunities and build a stronger business network.</p><div class='cm-cta' style='display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:stretch'><button class='fb' data-v='create' style='width:100%;min-height:52px;margin:0;padding:8px'>Create a post</button><button class='fb' data-v='classic' style='width:100%;min-height:52px;margin:0;padding:8px'>Tips/Drafts</button></div></section>`:''}<nav>${tabs.map(([k,l])=>`<button data-v='${k}' class='${S.view===k||(k==='foryou'&&home.includes(S.view))?'on':''}'>${icon(k)}${l}${k==='notes'&&un?' ('+un+')':''}</button>`).join('')}</nav>${home.includes(S.view)?`<div class='sub'>${[['foryou','For You'],['following','Following'],['latest','Latest']].map(([k,l])=>act('v',k,l,S.view===k)).join('')}</div>`:''}<div class='cols'><main>${body}</main>${side(j)}</div></div>`;previews()};
 if(S.view==='classic'){el.dataset.k='classic';classic();el.insertAdjacentHTML('afterbegin',`<div class='cm'><nav>${tabs.map(([k,l])=>`<button data-v='${k}' class='${k==='classic'?'on':''}'>${icon(k)}${l}</button>`).join('')}</nav></div>`);polish(el);const old=el.onclick;el.onclick=e=>{if(e.target.closest('[data-v]'))return click(e);const l=e.target.closest('[data-sl]');return l?likeTip(l):old(e)};return}
 el.classList.remove('tp');apply();
 el.onclick=click;const key=[S.view,S.h,S.tag,S.q].join('|'),same=el.dataset.k===key&&!!el.querySelector('article,.box');el.dataset.k=key;if(!same)shell('<p>Loading…</p>');
 const composer=`<div class='box'><div class='hd'>${S.me?face(S.me):''}<b>Share with the community</b></div><textarea id='nt' maxlength='280' rows='3' aria-label='Post text' placeholder='Share what is working in your business'>${E(S.draft||'')}</textarea><small id='ct'>${(S.draft||'').length}/280</small><label>Add up to 4 photos, or a video up to 8 MB <input id='nf' type='file' ${FILES}></label><div class='pv' id='pv'></div><button class='fb' data-new='1'>Post</button></div>`;
 try{const v=S.view,prof=v==='profile'||v==='member';
  if((v==='following'||v==='saved'||v==='notes'||v==='profile')&&!tok())return shell(`<p>Log in to see this.</p>${act('v','classic','Tips and drafts')}`);
  if(v==='create')return shell(tok()?composer:'<p>Log in to post.</p>');
  if(v==='notes'){const j=await mkApi('/social/notes'),w={follow:'followed you',like:'liked your post',comment:'commented on your post',reply:'replied to your comment',repost:'reposted your post',quote:'quoted your post'};const F={all:['All'],likes:['Likes','like'],talk:['Comments','comment','reply'],rp:['Reposts','repost','quote'],fol:['Followers','follow']},f=S.nf||'all';if(n===seq)shell(`<div class='sub'>${Object.entries(F).map(([k,v])=>act('nf',k,v[0],f===k)).join('')}</div>`+(j.notes.filter(x=>(f==='all'||F[f].includes(x.type))&&!P.m.includes(x.by.h)).map(x=>`<div class='box ${x.seen?'':'unread'}'>${head(x.by,x.at)}${w[x.type]}</div>`).join('')||empty('notes','Nothing here yet.')));return}
  const h=v==='member'?S.h:v==='profile'?(await mkApi('/social/feed')).me:null;
  const j=await mkApi('/social/feed?'+new URLSearchParams({limit:S.limit,...(h?{h}:S.tag?{tag:S.tag}:S.q?{q:S.q}:{tab:v})}));S.prof=prof?h:'';if(!prof)j.posts=j.posts.filter(p=>!P.m.includes(p.by.h));posts=j.posts;S.me=j.meCard;let top='';
  if(prof){const u=(await mkApi('/social/profile/'+h)).user,pt=S.pt||'posts',when=u.joined?new Date(u.joined).toLocaleDateString(undefined,{month:'long',year:'numeric'}):'';
   const up=(k,label)=>`<label class='up up-${k}'>${label}<input type='file' accept='image/*' data-up='${k}'></label>`;
   top=`<div class='box pf'><div class='cover'>${u.cover?`<img alt='Timeline photo' src='${api()}/social/cover/${u.h}?v=${u.cover}'>`:''}<button class='dots' data-set='1' aria-label='Profile settings' title='Profile settings'>⋮</button></div>${head(u)}<p>${E(u.bio||(u.me?'Add a short bio so members know what you do.':''))}</p><small>${[u.loc&&'📍 '+E(u.loc),when&&'Joined '+when].filter(Boolean).join('<br>')}</small><div class='stats'><span><b>${u.posts??posts.length}</b>posts</span>${act('ppl',u.h+'/followers','<b>'+u.followers+'</b>followers')}${act('ppl',u.h+'/following','<b>'+u.followingCount+'</b>following')}</div><div id='ppl'></div><dialog class='set' aria-label='Profile settings'><div class='sh'><b>${u.me?'Settings':'Profile options'}</b><button class='lk' data-x='1'>Close</button></div><p id='serr' role='alert'></p>${u.me?`<h4>Account</h4><details><summary>Name, username and bio</summary><label>Display name<input id='pn' maxlength='40' value='${E(u.name)}'></label><label>Username<input id='ph' maxlength='20' value='${u.h}'></label><label>Location<input id='pl' maxlength='40' value='${E(u.loc||'')}' placeholder='City, state'></label><label>Bio<textarea id='pb' maxlength='160' rows='3'>${E(u.bio)}</textarea></label><button class='fb' data-save='1'>Save changes</button></details><h4>Photos</h4>${up('avatar','Change profile picture')}${up('cover','Change timeline cover photo')}${u.pic?act('unpic','avatar','Remove profile picture'):''}${u.cover?act('unpic','cover','Remove cover photo'):''}<small>Changing your name, username or photos removes verification.</small><h4>Activity</h4>${act('v','saved','Saved posts')}${act('v','notes','Notifications')}${act('v','classic','Tips and drafts')}`:''}<h4>Appearance and accessibility</h4>${[['dk','Dark mode'],['big','Larger text'],['calm','Reduce motion']].map(([k,l])=>act('pref',k,l+(P[k]?': on':': off'),P[k])).join('')}<h4>Muted members</h4>${P.m.map(h=>act('mute',h,'Unmute @'+E(h))).join('')||'<small>Nobody is muted on this device.</small>'}<h4>Community guidelines</h4><small>Be respectful. No scams, hate or misleading money promises. Use More on a post to report it.</small><h4>Sharing</h4>${act('share',u.h,'Share profile')}${!u.me&&(u.pic||u.cover)?act('rph',u.h,'Report photos'):''}<h4>Help and legal</h4><a class='lk' href='privacy.html'>Privacy policy</a><a class='lk' href='terms.html'>Terms of use</a>${u.me?"<button class='lk out' data-out='1'>Log out</button>":''}</dialog></div><div class='ptabs'>${['posts','photos'].map(t=>`<button class='${pt===t?'on':''}' data-pt='${t}'>${t==='posts'?'Posts':'Media'}</button>`).join('')}</div>`}
  else if(v==='explore')top=`<input id='sq' type='search' placeholder='Search members and posts' value='${E(S.q||'')}'>${!S.q&&!S.tag?inspiration():''}<div>${j.trending.map(([g,c])=>act('tag',g.slice(1),g+' · '+c)).join('')}</div>${j.people.map(u=>`<div class='box'>${head(u)}</div>`).join('')}${!S.q&&!S.tag&&j.suggested.length?`<div class='box'><b>Members to follow</b>${j.suggested.map(u=>head(u)).join('')}</div><b>Popular discussions</b>`:''}`;
  else if(v==='foryou')top=tok()?composer:'<p><b>Log in</b> to post and follow members.</p>';
  if(n!==seq)return;const y=scrollY,open=same?[...el.querySelectorAll("[id^='c-']")].filter(c=>c.innerHTML).map(c=>c.id.slice(2)):[];const gal=prof&&S.pt==='photos',pics=gal?posts.flatMap(p=>(p.media||[]).filter(m=>!m.v)):[];shell(top+(gal?(pics.length?`<div class='pg'>${pics.map(m=>`<img loading='lazy' alt='Posted photo' src='${api()}/social/image/${m.k}'>`).join('')}</div>`:'<p>No photos in these posts yet.</p>'):posts.map(post).join('')||empty(v==='saved'?'saved':'following',v==='saved'?'Posts you save appear here, visible only to you.':v==='following'?'Follow members to see their posts here.':'No posts here yet.'))+(j.more?"<button class='fb' data-more='1'>Load more</button>":''),j.unread,j);
  if(same){scrollTo({top:y,behavior:'instant'});open.forEach(id=>document.getElementById('c-'+id)&&comments(id).catch(()=>{}))}
  if(v==='latest')seen(posts);
  el.querySelectorAll('[data-up]').forEach(x=>x.onchange=async()=>{const f=x.files[0];if(!f)return;x.closest('dialog')?.close();const c=x.dataset.up==='cover';try{toast('Uploading photo…');await upload(c?'/social/cover':'/social/avatar',await shrink(f,c?1200:400));toast(c?'Cover updated':'Profile photo updated');window.W17_syncAvatar?.();draw()}catch(er){toast(er.up?er.message:'Could not upload that photo. Try another.')}});
  const sq=document.getElementById('sq');if(sq)sq.onkeydown=e=>{if(e.key==='Enter'){S.q=sq.value;S.tag='';draw()}};
 }catch(e){if(n===seq){shell(`<p>${E(mkErr(e))}</p><button class='fb' data-v='classic'>Open Tips & drafts</button>`)}}}
async function comments(id){const c=document.getElementById('c-'+id),j=await mkApi('/social/comments/'+id);const ids=new Set(j.comments.map(x=>x.i)),tree=(par,depth)=>j.comments.filter(x=>par?x.p===par:!ids.has(x.p)).map(x=>`<div class='box' style='margin-left:${Math.min(depth,3)*18}px'>${head(x.by,x.at)}<p>${E(x.t)}</p>${x.by.me?act('cdel',x.i,'Delete'):act('crep',x.i,'Report')}${tok()?act('reply',id,'Reply').replace('<button',`<button data-cid='${x.i}'`):''}</div>`+tree(x.i,depth+1)).join('');
 c.innerHTML=tree('',0)+(tok()?`<input id='i-${id}' maxlength='200' placeholder='Write a comment'>${act('send',id,'Comment')}`:'')}
async function click(e){const b=e.target.closest('button');if(!b)return;e.stopPropagation();const d=b.dataset;
 if(d.rm){S.files.splice(+d.rm,1);return previews()}
 if(d.more){S.limit+=30;const y=scrollY;await draw();return scrollTo(0,y)}if(d.v||d.u||d.tag)S.limit=30;
 if(d.v){S.view=d.v;S.q=S.tag='';return draw()}if(d.u){S.view='member';S.h=d.u;S.q=S.tag='';return draw()}if(d.tag){S.view='explore';S.tag=d.tag;S.q='';return draw()}
 if(d.full)return toast(d.full);
 if(d.pref){P[d.pref]=!P[d.pref];keep();apply();b.classList.toggle('on',P[d.pref]);b.textContent=b.textContent.replace(/: (on|off)$/,P[d.pref]?': on':': off');return}
 if(d.mute){P.m=P.m.includes(d.mute)?P.m.filter(h=>h!==d.mute):P.m.concat(d.mute);keep();toast(P.m.includes(d.mute)?'Member muted on this device':'Member unmuted');return draw()}
 if(d.nf){S.nf=d.nf;return draw()}
 const dlg=box().querySelector('dialog.set');
 if(d.set)return dlg.showModal();if(d.x)return dlg.close();if(d.share||d.rph)dlg&&dlg.close();
 if(d.msg)return tok()&&window.W17_dm?window.W17_dm(d.msg):toast('Log in to message members');
 if(d.dm)return tok()&&window.W17_dm?window.W17_dm():toast('Log in to use messages');
 if(d.out){dlg.close();return outSheet()}
 if(d.go){b.closest('details').open=false;if(d.go==='play'||d.go==='sprint')return mkSub(d.go);if(['shop','refer','wallet'].includes(d.go))return void(location.hash=d.go);MK.tab=d.go;return location.hash==='#market'?market():void(location.hash='market')}
 try{if(d.cm)return await comments(d.cm);
  if(d.ppl){const list=document.getElementById('ppl'),skip=+d.skip||0,j=await mkApi('/social/people/'+d.ppl+'?skip='+skip),html=j.people.map(u=>head(u)).join('');if(skip)b.remove();else list.innerHTML='';list.insertAdjacentHTML('beforeend',(html||(skip?'':'<small>Nobody yet.</small>'))+(j.people.length===100?`<button class='fb' data-ppl='${d.ppl}' data-skip='${skip+100}'>More</button>`:''));return}
  if(d.sh)return shareSheet(posts.find(x=>x.i===d.sh));
  if(!tok())return toast('Log in to do that');
  if(d.like||d.rp||d.sv){const k=d.like?'like':d.rp?'rp':'sv',id=d[k],all=()=>box().querySelectorAll(`[data-${k}='${id}']`);if(b.disabled)return;
   const was=b.classList.contains('on'),num=+b.querySelector('.n').textContent||0,paint=(on,c)=>all().forEach(x=>{x.classList.toggle('on',on);if(k!=='sv')x.querySelector('.n').textContent=c});
   paint(!was,num+(was?-1:1));b.classList.add('pop');b.disabled=true;
   try{const r=await mkApi(k==='like'?'/tips/'+id+'/like':'/social/'+(k==='rp'?'repost':'save')+'/'+id,{});if(k==='like'&&r.l!=null)paint(r.liked,r.l);
    const p=posts.find(x=>x.i===id);if(p){if(k==='like'){p.liked=r.liked;p.l=r.l}else if(k==='rp'){p.reposted=!was;p.rc=num+(was?-1:1)}else p.saved=!was}
    if(k==='sv'&&was&&S.view==='saved')b.closest('article').remove()}catch(er){paint(was,num);throw er}finally{b.disabled=false;b.classList.remove('pop')}return}
  if(d.reply){if(document.getElementById('r-'+d.cid))return;b.insertAdjacentHTML('afterend',`<div><input id='r-${d.cid}' maxlength='200' placeholder='Write a reply'>${act('rsend',d.cid,'Send').replace('<button',`<button data-post='${d.reply}'`)}</div>`);return}
  if(d.rsend){await mkApi('/social/reply/'+d.rsend,{t:document.getElementById('r-'+d.rsend).value});return await comments(d.post)}
  if(d.send){await mkApi('/tips/'+d.send+'/comments',{t:document.getElementById('i-'+d.send).value});return await comments(d.send)}
  if(d.rph){if(!confirm('Report this profile photo?'))return;await mkApi('/social/report-photo/'+d.rph,{});toast('Thanks. We will review it.')}
  else if(d.f)await mkApi('/social/follow/'+d.f,{});
  else if(d.new){const up=await pick(S.files||[]);b.disabled=true;b.textContent='Posting…';const j=await mkApi('/tips',{c:'Community',t:document.getElementById('nt').value});await attach(j.tip.i,up);S.draft='';LW('w17cmd','');S.files=[];if(S.view==='create')S.view='latest'}
  else if(d.qt||d.ed){const r=await compose(d.qt?'Quote post':'Edit post',d.ed?posts.find(x=>x.i===d.ed).t:'',!!d.qt);if(!r)return;const up=await pick(r.files),j=await mkApi('/social/write',{t:r.t,quote:d.qt,edit:d.ed});if(d.qt)await attach(j.id,up)}
  else if(d.del||d.cdel){if(!confirm('Delete this?'))return;await mkApi(d.del?'/tips/'+d.del+'/delete':'/tips/comment/'+d.cdel+'/delete',{})}
  else if(d.rep||d.crep){if(!confirm('Report this as inappropriate?'))return;await mkApi(d.rep?'/tips/'+d.rep+'/report':'/tips/comment/'+d.crep+'/report',{});toast('Thanks. We will review it.')}
  else if(d.save){const val=i=>document.getElementById(i).value;await mkApi('/social/me',{name:val('pn'),h:val('ph'),bio:val('pb'),loc:val('pl')});toast('Profile saved')}
  else if(d.pt){S.pt=d.pt}
  else if(d.unpic){if(!confirm('Remove this photo?'))return;await mkApi('/social/photo-remove',{k:d.unpic});toast('Photo removed');window.W17_syncAvatar?.()}
  else if(d.share){const t='Find @'+d.share+' in the Money Engines Community: '+location.origin+location.pathname;if(navigator.share)navigator.share({text:t}).catch(()=>{});else navigator.clipboard.writeText(t).then(()=>toast('Profile copied'));return}
  else return;draw()
 }catch(er){b.disabled=false;const se=box().querySelector('dialog[open] #serr');if(se)se.textContent=er.up?er.message:mkErr(er);toast(er.up?er.message:mkErr(er))}}
// Refresh counts in place every 30 seconds, without disturbing anyone who is typing.
setInterval(async()=>{const el=box();if(document.hidden||!el||!el.offsetParent||!el.querySelector('.cm')||S.view==='classic')return;try{
 const j=await mkApi('/social/counts?'+new URLSearchParams({ids:posts.slice(0,100).map(p=>p.i).join(','),h:S.prof||''})),set=(sel,t)=>el.querySelectorAll(sel).forEach(b=>(b.querySelector('.n')||b).textContent=t);
 j.posts.forEach(p=>{set(`[data-cm='${p.i}']`,p.cc);set(`[data-rp='${p.i}']`,p.rc);set(`[data-like='${p.i}']`,p.l)});
 el.querySelectorAll("nav [data-v='notes']").forEach(b=>b.innerHTML=icon('notes')+'Notifications'+(j.unread?' ('+j.unread+')':''));
 if(j.user){set("[data-ppl$='/followers']",j.user.followers+' followers');set("[data-ppl$='/following']",j.user.following+' following')}}catch(e){}},30000);
/* ---- refreshed look ---- */
css.textContent+=`
.cm{background:#F3F5F9;padding:12px;border-radius:20px}
.cm header{font-size:19px;letter-spacing:-.01em}
.cm nav{position:relative;padding-bottom:4px}.cm nav button{background:#fff;border:1px solid var(--line);white-space:nowrap;font-weight:600;font-size:14px}.cm nav .on{border-color:var(--navy);color:#fff}
.cm article,.cm .box{border-radius:20px;padding:16px;margin-bottom:12px;border-color:#E8EBF2;box-shadow:0 8px 24px -18px rgba(11,31,58,.35)}
.cm article>p{font-size:16px;line-height:1.6;margin:12px 0}
.cm .fb{border:0;font-weight:700;padding:8px 18px}
.cm .acts{justify-content:flex-start;gap:2px}.cm .acts .lk{border-radius:99px;padding:6px 9px;justify-content:center}.cm .acts .lk:hover{background:#EEF1F7}.cm .acts details{margin-left:auto}.cm .acts summary{list-style:none;cursor:pointer;padding:6px 10px}
.cm .acts [data-like].on{color:#D62F5B;background:#FDECF1}.cm .acts [data-like].on svg{fill:#D62F5B}
.cm .acts [data-rp].on{color:#12805A;background:#E7F6EF}.cm .acts [data-rp].on svg{fill:none}
.cm .lk:disabled{opacity:1}.cm .pop svg{animation:mepop .35s}@keyframes mepop{50%{transform:scale(1.4)}}
#mkbd.tp{--navy:#0B1F3A;--line:#E8EBF2;--card:#fff;--bg:#F3F5F9;--mut:#6B7280;--ink:#202938;color:#202938;background:#F3F5F9;border-radius:20px;padding:12px;font-family:Inter,system-ui,sans-serif}
#mkbd.tp>.cm{padding:0;margin-bottom:10px;background:none}#mkbd.tp>.cm .fb{margin:0;background:#fff;color:var(--navy);border:1px solid var(--line)}
#mkbd.tp .note{background:none;border:0;box-shadow:none;padding:0 4px;margin:0 0 10px;color:var(--mut);font-size:13px}
#mkbd.tp .mkcard,#mkbd.tp .mkr{background:#fff;border:1px solid var(--line);border-radius:20px;box-shadow:0 8px 24px -18px rgba(11,31,58,.35)}
#mkbd.tp .mkcard{padding:14px}
#mkbd.tp select,#mkbd.tp textarea,#mkbd.tp input{box-sizing:border-box;border:1px solid #DDE2EC;border-radius:14px;background:#F8F9FC;color:#202938;padding:11px 12px;font:inherit}#mkbd.tp textarea{width:100%;margin:8px 0;resize:vertical}
#mkbd.tp #mkbp2{display:block;margin-left:auto;background:var(--navy);color:#fff;border:0;border-radius:99px;padding:11px 24px;font-weight:700}
#mkbd.tp .mkz{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;margin:12px 0;scrollbar-width:none}#mkbd.tp .mkz button{flex:none;background:#fff;color:#202938;border:1px solid var(--line);border-radius:99px;padding:8px 15px;font:600 13px Inter,sans-serif}#mkbd.tp .mkz button.on{background:var(--navy);border-color:var(--navy);color:#fff}
#mkbd.tp .tow{background:linear-gradient(135deg,#0B1F3A,#1C3A66);border:0;color:#fff}#mkbd.tp .tow small{color:#F4D58A}
#mkbd.tp .mkl2{gap:12px}#mkbd.tp .mkr{display:block;padding:16px}
#mkbd.tp .mkr b{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--mut)}#mkbd.tp .mkr b i{width:34px;height:34px;border-radius:50%;background:var(--navy);color:#D4A537;display:grid;place-items:center;font-style:normal;font-size:15px}
#mkbd.tp .mkr small{display:block;font-size:16px;line-height:1.6;color:#202938;opacity:1;margin:10px 0}
#mkbd.tp .mka{display:flex!important;flex-wrap:wrap;gap:4px;border-top:1px solid var(--line);padding-top:8px}
#mkbd.tp .mka button{display:inline-flex;align-items:center;gap:5px;min-height:38px;border:0;background:none;color:var(--mut);border-radius:99px;padding:6px 10px;font:600 13px Inter,sans-serif}#mkbd.tp .mka button:active{background:#EEF1F7}
#mkbd.tp .mka [data-sl].on,#mkbd.tp .mka [data-l].on{color:#D62F5B;background:#FDECF1}#mkbd.tp .mka .on svg{fill:currentColor}
.me-new{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9999;display:flex;align-items:center;gap:8px;white-space:nowrap;border:2px solid #D4A537;border-radius:99px;background:#0B1F3A;color:#fff;padding:12px 20px;font:700 14px Inter,system-ui,sans-serif;box-shadow:0 12px 30px rgba(11,31,58,.4);cursor:pointer}.me-new[hidden]{display:none}
.me-new b{background:#D4A537;color:#0B1F3A;border-radius:99px;min-width:24px;padding:1px 7px}
@media (prefers-reduced-motion:reduce){.cm .pop svg{animation:none}}`;
Object.assign(PATHS,{del:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',flag:'M5 21V4h12l-2 4 2 4H5',pub:'M12 22a10 10 0 100-20 10 10 0 000 20zM2 12h20M12 2c4 5 4 15 0 20M12 2c-4 5-4 15 0 20'});
// Restyle the Tips buttons while keeping their data attributes, so existing actions still work.
function polish(el){el.classList.add('tp');
 el.querySelectorAll('.mkr').forEach(r=>{const h=r.querySelector('b');if(h&&!h.querySelector('i'))h.insertAdjacentHTML('afterbegin',`<i aria-hidden='true'>${E(h.textContent.trim()[0]||'T')}</i>`)});
 const set=(sel,k,label,count)=>el.querySelectorAll('.mka '+sel).forEach(b=>{const c=(b.textContent.match(/\d+/)||[0])[0];b.innerHTML=icon(k)+label+(count?` <span class='n'>${c}</span>`:'')});
 set('[data-sl],.mka [data-l]','like','Like',1);set('[data-sc]','cm','Comment',1);set('[data-s]','sh','Share');set('[data-pub]','pub','Publish');set('[data-sr]','flag','Report');set('[data-sd],.mka [data-d]','del','Delete')}
async function likeTip(b){if(!tok())return toast('Log in to do that');if(b.disabled)return;const t=(MK.srv||[]).find(x=>x.i===b.dataset.sl);b.disabled=true;
 try{const j=await mkApi('/tips/'+b.dataset.sl+'/like',{});if(t){t.l=j.l;t.liked=j.liked}b.classList.toggle('on',!!j.liked);b.querySelector('.n').textContent=j.l}catch(er){toast(mkErr(er))}b.disabled=false}
// Floating "new posts" button.
const pill=document.createElement('button');pill.type='button';pill.className='me-new';pill.hidden=true;pill.setAttribute('aria-live','polite');document.body.appendChild(pill);
let since=null,fresh=[],busy=false;
const shownNow=()=>{const el=box();return !!(el&&el.offsetParent)};
const paintPill=()=>{const c=fresh.length;pill.hidden=!c||!shownNow();if(c)pill.innerHTML=`\u2191 <b>${c>=30?'30+':c}</b> new post${c>1?'s':''}`};
function seen(list){since=Math.max(since||0,...list.map(p=>p.at));fresh=fresh.filter(p=>p.at>since);paintPill()}
async function check(){if(busy||document.hidden||!shownNow())return;busy=true;try{const list=(await mkApi('/social/feed?tab=latest&limit=30')).posts;
 if(since===null)since=list.length?Math.max(...list.map(p=>p.at)):0;else{fresh=list.filter(p=>p.at>since&&!p.by.me);paintPill()}}catch(e){}busy=false}
pill.onclick=async()=>{seen(fresh);S.view='latest';S.tag=S.q='';S.limit=30;await draw();box().scrollIntoView({behavior:'smooth',block:'start'})};
setInterval(check,20000);setInterval(()=>{paintPill();if(since===null)check()},1000);
document.addEventListener('visibilitychange',check);
let shown;mkBoardUI=function(){const el=box();if(!el)return;if(S.view==='classic'||shown!==el||!el.querySelector('.cm')){shown=el;draw()}};
if(box())draw();
})();

document.head.insertAdjacentHTML('beforeend',`<style>.cm .pf .cover{position:relative;height:clamp(120px,32vw,200px);overflow:hidden}.cm .pf .cover img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}
.cm .pf .hd{flex-wrap:wrap;align-items:flex-end;margin-top:-52px;position:relative;pointer-events:none}.cm .pf .hd>*{pointer-events:auto}.cm .pf .hd .av{width:92px;height:92px;border-radius:50%;object-fit:cover;border:4px solid var(--card);background:var(--card)}
.cm .up{cursor:pointer;display:inline-block;padding:7px 12px;border-radius:99px;background:#0B1F3A;color:#fff;font-size:13px;font-weight:600}.cm .up input{position:absolute;opacity:0;width:1px;height:1px}.cm .up:focus-within{outline:3px solid #D4A537}.cm .up-cover{position:absolute;right:10px;top:10px}
.cm .stats{display:flex;margin-top:12px;border-block:1px solid var(--line)}.cm .stats>*{flex:1;text-align:center;padding:10px 0}.cm .stats b{display:block;font-size:18px}
.cm .pf details label{display:block;margin:10px 0;font-size:13px;font-weight:600}.cm .pf details input,.cm .pf details textarea{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:10px}
.cm .ptabs{display:flex;margin:10px 0;border-bottom:1px solid var(--line)}.cm .ptabs button{flex:1;background:none;border:0;border-bottom:3px solid transparent;color:inherit;font:700 14px system-ui;padding:10px}.cm .ptabs button.on{border-color:#D4A537}
.cm .pg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.cm .pg img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px}</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>.cm,.cm *{box-sizing:border-box}.cm,.cm .cols,.cm main,.cm nav,.cm header,.cm section,.cm article,.cm .box{min-width:0;max-width:100%}.cm{overflow-wrap:anywhere}.cm input:not([type=checkbox]):not([type=radio]),.cm textarea,.cm select,.cm img,.cm video{max-width:100%}
@media(max-width:700px){.cm .cols{grid-template-columns:minmax(0,1fr)!important}}</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>.cm .acts{flex-wrap:nowrap}.cm .acts .lk,.cm .acts summary{flex:1;flex-direction:column;justify-content:center;gap:2px;min-width:0;padding:6px 1px;font-size:11px;border-radius:12px;text-align:center}.cm .acts summary small{display:block}
.cm header{position:relative}.cm .cmmenu summary{list-style:none;cursor:pointer;width:40px;height:40px;display:grid;place-content:center;gap:4px}.cm .cmmenu summary::-webkit-details-marker{display:none}.cm .cmmenu i{width:20px;height:3px;border-radius:2px;background:#0B1F3A}
.cm .cmmenu>div{position:absolute;left:0;top:100%;z-index:20;width:240px;max-height:60vh;overflow:auto;background:#fff;border:1px solid var(--line);border-radius:14px;padding:6px;box-shadow:0 14px 30px rgba(11,31,58,.25)}.cm .cmmenu>div button{display:flex;width:100%;font-weight:600;padding:8px 10px}
.cm .dots{position:absolute;right:10px;top:10px;width:40px;border:0;border-radius:50%;background:#0B1F3A;color:#fff;font-size:22px!important}
.cm dialog.set{width:min(440px,94vw);max-height:85vh;overflow:auto;border:1px solid var(--line);border-radius:20px;padding:16px;background:#fff;color:#202938}.cm dialog.set::backdrop{background:rgba(11,31,58,.55)}.cm .sh{display:flex;justify-content:space-between;align-items:center}.cm .set h4{margin:14px 0 4px}
.cm .set>.lk,.cm .set>.up,.cm .set>details>summary{display:flex;width:100%;min-height:44px;align-items:center;background:none;color:inherit;padding:8px 2px;border-radius:0;font-size:15px;font-weight:400;cursor:pointer}.cm .set .out{color:#B42318;font-weight:700;margin-top:10px}.cm #serr{color:#B42318;margin:0}</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>.cm nav{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));overflow:visible;position:sticky;top:0;z-index:15;background:#F3F5F9;padding:4px 0}.cm nav button{flex-direction:column;justify-content:center;gap:2px;padding:6px 0;font-size:10.5px;border-radius:14px;min-height:52px}
.cm .sub{display:flex;gap:6px;overflow-x:auto;margin-bottom:10px}.cm .sub button{flex:1 0 auto;border:0;border-bottom:3px solid transparent;background:none;color:inherit;font-weight:700;padding:6px 10px}.cm .sub button.on{border-color:#D4A537}
#mkbd.big .cm{font-size:17px}#mkbd.big .cm article>p{font-size:19px}#mkbd.calm .cm *{animation:none!important;transition:none!important}
#mkbd.dk .cm,#mkbd.dk .cm nav{--line:#24344F;--card:#12213A;background:#081222;color:#E8EDF6}#mkbd.dk .cm :is(article,.box,.cmmenu>div,dialog.set,nav button,input,textarea){background:#12213A;color:#E8EDF6;border-color:#24344F}#mkbd.dk .cm nav .on{background:#D4A537;color:#0B1F3A}#mkbd.dk .cm :is(header,h4,.sub button){color:#E8EDF6}#mkbd.dk .cm small{color:#A9B6CC}#mkbd.dk .cm .cmmenu i{background:#E8EDF6}</style>`);

/* ---- my profile picture everywhere the app shows an avatar for me ---- */
(function(){
  const tok=()=>typeof LS==='function'?LS('w17tok',''):'';
  const base=()=>((window.W17_AUTH||{}).api||'').replace(/\/$/,'');
  // Add any new "this is me" avatar spot to this list.
  const SPOTS=".stme i, .dsh .dga, button[data-h='profile']";
  let url='',last=null,seq=0;
  const css=document.createElement('style');
  css.textContent=`.me-fill{font-size:0!important;overflow:hidden;padding:0!important}.me-fill>.me-pic{width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block}.me-icon>svg{display:none!important}.me-icon>.me-pic{width:26px;height:26px;border-radius:50%;object-fit:cover;vertical-align:middle}`;
  document.head.appendChild(css);
  function paint(){
    document.querySelectorAll(SPOTS).forEach(el=>{
      const icon=el.matches("button:not(.dga)");
      if(icon&&!el.querySelector(':scope>svg'))return;
      let img=el.querySelector(':scope>.me-pic');
      if(!url){if(img){img.remove();el.classList.remove('me-fill','me-icon')}return}
      if(!img){img=document.createElement('img');img.className='me-pic';img.alt='';el.appendChild(img);el.classList.add(icon?'me-icon':'me-fill')}
      if(img.getAttribute('src')!==url){img.onerror=()=>{url='';paint()};img.src=url}
    });
  }
  async function sync(){
    const t=tok(),n=++seq;
    if(t!==last){last=t;url='';paint()}
    if(!t||!base())return;
    try{
      const r=await fetch(base()+'/social/feed?limit=1',{headers:{Authorization:'Bearer '+t}});
      if(!r.ok)return;
      const me=(await r.json()).meCard;
      if(n!==seq)return;
      url=me&&me.pic?`${base()}/social/avatar/${encodeURIComponent(me.h)}?v=${me.pic}`:'';
      paint();
    }catch(e){} // offline: keep what is showing
  }
  window.W17_syncAvatar=sync;
  new MutationObserver(()=>{if(tok()!==last)sync();else paint()}).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  sync();
})();

document.head.insertAdjacentHTML('beforeend',`<style>#mkbd .cm header .cmmsg{margin-left:auto;flex:none;border:1px solid #D4A537;border-radius:99px;background:#0B1F3A;color:#fff;padding:6px 14px;font:700 13px system-ui}</style>`);

document.head.insertAdjacentHTML('beforeend',`<style>
#mkbd .cm .stats>*{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;min-width:0;margin:0;padding:10px 0;line-height:1.3}
#mkbd .cm .hd button[data-u]{display:block;text-align:left;line-height:1.3}
#mkbd .cm .hd button[data-u] small{display:block}
#mkbd .cm .cmmenu>div button{justify-content:flex-start;text-align:left}
#mkbd .cm .pf .hd>.av{order:1}#mkbd .cm .pf .hd>.dmchat{order:2}#mkbd .cm .pf .hd>.fb,#mkbd .cm .pf .hd>.fm{order:3}#mkbd .cm .pf .hd>span{order:4;flex:0 0 100%}
#mkbd .cm .acts .lk,#mkbd .cm .acts summary{font-size:9px;letter-spacing:-.03em}
@media(max-width:340px){#mkbd .cm .acts .lk span{font-size:0}#mkbd .cm .acts .lk span .n{font-size:10px}}
</style>`);

/* ---- alignment: equal-width tabs, one-line header, actions and Follow ---- */
document.head.insertAdjacentHTML('beforeend',`<style>
#mksub{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;overflow:visible!important}
#mksub button{min-width:0!important;width:100%;margin:0!important;padding:8px 2px!important;white-space:normal!important;line-height:1.2;font-size:11.5px;letter-spacing:-.02em;text-align:center}
#mkbd .cm header{display:flex!important;flex-direction:row!important;align-items:center;justify-content:flex-start;gap:8px;min-height:0;margin:0 0 8px;padding:0;text-align:left}
#mkbd .cm header .cmmenu{position:static;flex:none;margin:0!important;padding:0!important;min-height:0!important}
#mkbd .cm nav{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;position:static!important;margin:0 0 8px}
#mkbd .cm nav button{width:100%;min-width:0;margin:0;padding:6px 0;font-size:10px;letter-spacing:-.02em;white-space:nowrap;align-items:center}
#mkbd .cm .sub{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;overflow:visible}
#mkbd .cm .sub button{width:100%;min-width:0;margin:0;padding:6px 2px;justify-content:center;text-align:center;white-space:nowrap;font-size:13px}
#mkbd .cm .hd>span{flex:1;min-width:0}
#mkbd .cm .hd .fb{flex:none;width:auto;white-space:nowrap;padding:8px 14px}
#mkbd .cm .acts{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:0;align-items:start}
#mkbd .cm .acts>*{width:100%;min-width:0;margin:0}
#mkbd .cm .acts .lk,#mkbd .cm .acts summary{width:100%;padding:6px 0;font-size:10px}
</style>`);

/* ===== Community design system: one place for layout and alignment ===== */
(function(){
const c='html body #mkbd .cm', s=document.createElement('style');
s.textContent=`
#mkbd{--u-card:var(--card,#fff);--u-ink:var(--ink,#172033);--u-line:var(--line,#e5e9f0);--u-mut:var(--mut,#667085)}
#mkbd.dk{--u-card:#12213a;--u-ink:#e8edf6;--u-line:#24344f;--u-mut:#a9b6cc}
#mkbd.dk .cm{background:#081222!important}
${c}{background:transparent;padding:0;color:var(--u-ink);font-size:15px}
${c} :is(header,h2:not(.hero h2),h4){color:var(--u-ink)}
${c} .hero h2{color:#fff;font-size:21px;line-height:1.25}
${c} small{color:var(--u-mut)!important}
${c} .hero{padding:18px;border-radius:16px}
${c} header{gap:6px;margin-bottom:10px;font-size:17px;white-space:nowrap}
${c} .cmmenu i{background:var(--u-ink)}
${c} nav{background:var(--u-card)!important;border:1px solid var(--u-line)!important;border-radius:16px;padding:4px;margin-bottom:12px}
${c} nav button{color:var(--u-mut)!important;font-weight:600}
${c} nav button.on{background:#0B1F3A!important;color:#fff!important}
${c} .sub{display:flex!important;gap:8px;overflow-x:auto!important;margin-bottom:12px;padding-bottom:2px}
${c} .sub button{flex:1 0 auto;width:auto!important;padding:7px 14px!important;border:1px solid var(--u-line)!important;border-radius:99px;background:var(--u-card);color:var(--u-ink)!important}
${c} .sub button.on{background:#0B1F3A!important;color:#fff!important}
${c} :is(article,.box){background:var(--u-card);color:var(--u-ink);border:1px solid var(--u-line);border-radius:16px;box-shadow:none;padding:14px;margin-bottom:10px}
${c} .box .box{margin-bottom:8px}
${c} .hd{display:flex;align-items:center;gap:10px}
${c} .hd .av{width:42px;height:42px;flex:none}
${c} .hd>span{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start}
${c} .hd>span>button{min-height:0;max-width:100%;padding:0;margin:0}
${c} .hd button[data-u] :is(b,small){display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${c} .hd button[data-u]{display:grid;grid-template-columns:minmax(0,auto) auto;column-gap:4px;justify-content:start;align-items:center}
${c} .hd button[data-u] small{grid-column:1/-1;grid-row:2}
${c} .hd .dmchat{width:36px;height:36px;min-width:36px;min-height:36px;margin:0;padding:0}
${c} .hd .dmchat svg{width:18px;height:18px}
${c} .hd .fb,${c} .hd .fm summary{min-height:36px;padding:6px 14px;font-size:13px}
${c} article>p,${c} .box>p{margin:10px 0;font-size:15px;line-height:1.55}
${c} .acts{display:flex!important;justify-content:space-between;align-items:center;border-top:1px solid var(--u-line);padding-top:6px}
${c} .acts>*{flex:0 0 auto;width:auto!important}
${c} .acts .lk,${c} .acts summary{flex-direction:row!important;gap:4px;min-width:38px;min-height:38px;padding:0 6px!important;font-size:0!important;color:var(--u-mut);justify-content:center;align-items:center}
${c} .acts .lk .n{font-size:12px}
${c} .acts summary{display:flex;font-size:18px!important}${c} .acts summary small{display:none}
${c} :is(input:not([type=file]),textarea){width:100%;background:var(--u-card);color:var(--u-ink);border:1px solid var(--u-line);border-radius:12px;padding:11px 12px;font-size:16px}
${c} input[type=file]{display:block;width:100%;margin:6px 0 10px;font-size:13px}
${c} label{font-size:13px}
${c} [data-new]{display:block;margin:8px 0 0 auto;min-width:96px}
${c} .empty{padding:24px 12px}
${c} .cmmsg{position:relative}${c} .cmmsg[data-n]:not([data-n=""])::after{content:attr(data-n);position:absolute;top:-6px;right:0;min-width:18px;border-radius:99px;background:#E5263A;color:#fff;font:700 11px/18px system-ui}
${c} dialog.set{background:var(--u-card);color:var(--u-ink);padding:0 16px 16px}
${c} dialog.set .sh{position:sticky;top:0;z-index:3;background:var(--u-card);padding:14px 0 10px;border-bottom:1px solid var(--u-line)}
${c} dialog.set .up{position:static!important;background:none;color:var(--u-ink)}
${c} dialog.set :is(.lk,.up,summary){justify-content:flex-start;text-align:left;font-size:15px}
${c} dialog.set .sh .lk{width:auto}
${c} dialog.set h4{margin:18px 0 4px;font-size:12px;color:var(--u-mut)}
body:has(#mkbd .cm) #dmfab,body:has(#mkbd .cm) .chint{display:none!important}
html body #mksub button{white-space:nowrap!important}
${c} .hd button[data-u]{display:flex;flex-wrap:wrap;column-gap:0}
${c} .hd button[data-u] b{max-width:calc(100% - 30px)}
${c} .hd button[data-u] small{flex-basis:100%;text-align:left}
${c} .pf .hd .av{width:92px;height:92px}
${c} nav button svg{fill:none!important}
${c} dialog.set{overflow-x:hidden;mask-image:none!important;-webkit-mask-image:none!important}`;
const dark=r=>`
${r} #mkbd{--u-card:#12213a;--u-ink:#e8edf6;--u-line:#24344f;--u-mut:#a9b6cc}
${r} #mkbd .cm :is(nav button.on,.sub button.on,.fb){background:#D4A537!important;color:#0B1F3A!important}
${r} #mkbd.tp{background:transparent!important;color:#e8edf6}
${r} #mkbd.tp :is(.mkcard,.mkr,.mkz button:not(.on),.chip:not(.on),input,textarea,select,summary,.cm .fb){background:#12213a!important;color:#e8edf6!important;border-color:#24344f!important}
${r} #mkbd.tp .mkr small{color:#e8edf6}
${r} body #dm{background:#0b1426;color:#e8edf6}
${r} body #dm :is(footer,#dmsheet,.dmrow,.dmm:not(.me),#dmin){background:#12213a!important;color:#e8edf6;border-color:#24344f}`;
s.textContent+=dark('html[data-theme="dark"]')+'@media (prefers-color-scheme:dark){'+dark('html:not([data-theme="light"])')+'}';
s.textContent+=`${c} article .hd .dmchat{display:none}@media(max-width:340px){${c} .box:not(.pf) .hd .dmchat{display:none}${c} .hd .av{width:36px;height:36px}}`;
document.head.appendChild(s);
})();
