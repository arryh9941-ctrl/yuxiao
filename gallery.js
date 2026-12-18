'use strict';
// Keep the original archive order and crops. Each work owns its bilingual
// name and frame sequence, including when several works came from one sheet.
const trail = AtlasTrail.create(atlasWorks);
const frameOrder = new Map([...frameNotes.keys()].map((key,i)=>[key,i]));
const rank = work => frameOrder.get(work.frames[0]) ?? frameOrder.size;
const series = [...atlasWorks].sort((a,b)=>rank(a)-rank(b));
const featured = ['14054-01','14055-01','14056-01','14057-01']
  .map(key=>series.findIndex(work=>work.frames[0]===key)).filter(i=>i>=0);
if (!featured.length) featured.push(...series.slice(0,4).map((_,i)=>i));
const featuredCount = featured.length;
const frameKey = (s,f) => series[s].frames[f];
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2,'0');
let lang = 0, active = 0, filter = -1, playing = [], cursor = 0;
try {lang = Number(sessionStorage.getItem('yx-lang') === 'en')} catch {}
const urlLang = new URLSearchParams(location.search).get('lang');
if (urlLang === 'en' || urlLang === 'zh') lang = Number(urlLang === 'en');
const all = series.flatMap((entry,s) => entry.frames.map((_,f) => [s,f]));
const label = (zh,en) => lang ? en : zh;
const create = (tag,cls) => Object.assign(document.createElement(tag),{className:cls});
const nameOf = s => series[s].name[lang];
const onEarth = work => 'index.html'+label('','?lang=en')+'#work/'+pad(work.id);
const profileIndex = Math.max(0,series.findIndex(work=>work.id===8));
const rich = typeof AtlasMotion !== 'undefined';
const portable = document.documentElement.dataset.mobile === 'true';
if(!CSS.supports('width:1cqw') && window.ResizeObserver){
  new ResizeObserver(([entry])=>{
    $('photo').style.setProperty('--photo-height',entry.contentRect.height+'px');
  }).observe($('photo'));
}
const motion = rich ? AtlasMotion.create($('photo'),$('viewer')) : null;
const lens=rich ? AtlasMotion.lens($('photo'),motion,$('archive-zoom')) : null;
if (!rich) { $('archive-zoom').hidden=true; $('photo').style.touchAction='pinch-zoom'; }
let loadingTimer, opener;
function finishLoad() {
  clearTimeout(loadingTimer);
  $('image-status').textContent='';
  $('photo').setAttribute('aria-busy','false');
}
$('viewer').addEventListener('close',()=>{
  if ($('viewer').open) return;
  finishLoad();
  $('viewer').classList.remove('clear-frame');
  motion?.close();
  $('photo').replaceChildren();
  $('filmstrip').replaceChildren();
  if (opener?.isConnected && opener.closest('section')?.hidden!==true) opener.focus({preventScroll:true});
  opener=null;
  atlasSound.hush(false);
  atlasSound.ambience('');
  atlasSound.enable(false);
});
function picture(s,f,thumbnail = false,full = false){
  const key=frameKey(s,f);
  const info = series[s];
  const [x] = frameNotes.get(key) || [50,...info.name];
  const sheet = create('span','sheet');
  sheet.setAttribute('role','img');
  sheet.setAttribute('aria-label',describeFrame(info,f,lang));
  const frame = create('span','shot');
  if (thumbnail && rich) {
    const img = document.createElement('img');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = '';
    img.addEventListener('error',()=>{
      // A missing thumbnail should still leave a working entry into the viewer.
      img.hidden=true;
      frame.classList.add('missing');
      frame.textContent=label('查看全幅','Open image');
    },{once:true});
    img.src = 'images/thumb-'+key+'.webp';
    frame.append(img);
  } else {
    const hd = full && !portable && info.hd?.[f];
    // Keep the frame visible while the full-resolution image decodes.
    if (full && rich) sheet.style.backgroundImage='url("images/thumb-'+key+'.webp")';
    sheet.dataset.src='images/'+(hd || (!rich && !portable) ? 'work-' : 'plate-')+key+(hd?.[0]>16383?'.jpg':'.webp');
    if (!full) frame.style.backgroundImage='url("'+sheet.dataset.src+'")';
  }
  frame.style.setProperty('--focus',x+'%');
  frame.style.setProperty('--ratio',2.35);
  sheet.append(frame);
  return sheet;
}
function makeButton(parent,cls,name,action){
  const btn = create('button',cls);
  btn.type='button';
  btn.setAttribute('aria-label',name);
  btn.addEventListener('click', action);
  parent.append(btn);
  return btn;
}
function degrees(value,positive,negative){
  const minutes=Math.round(Math.abs(value)*60);
  return pad(Math.floor(minutes/60))+'°'+pad(minutes%60)+'′ '+(value<0?negative:positive);
}
let releaseCovers;
function select(s){
  active=(s+featuredCount)%featuredCount;
  const info=series[featured[active]];
  $('title').textContent=info.name[lang];
  $('subtitle').textContent=info.name[1-lang];
  $('coordinates').textContent=degrees(info.lat,'N','S')+'   '+degrees(info.lon,'E','W');
  $('view-label').textContent=info.frames.length>1 ? label('查看系列','View series') : label('查看全幅','Full image');
  $('heading').classList.toggle('long-name',info.name[lang].length>(lang?17:7));
  $('index').textContent=pad(active+1);
  $('total').textContent=pad(featuredCount);
  document.querySelector('.meter i').style.transform='scaleX('+((active+1)/featuredCount)+')';
  [...$('backdrop').children].forEach((el,i)=>{
    el.classList.toggle('active',i===active);
    if (i===active && el.dataset.cover && YXRes.can('images/plate-'+frameKey(featured[i],0)+'.webp')) {
      el.firstChild.style.backgroundImage=el.dataset.cover;
    }
  });
  // Retain a thumbnail after the crossfade instead of four decoded 4700 px covers.
  clearTimeout(releaseCovers);
  releaseCovers=setTimeout(()=>{
    for (const el of $('backdrop').children) {
      if (el.dataset.preview && !el.classList.contains('active')) el.firstChild.style.backgroundImage=el.dataset.preview;
    }
  },750);
  [...$('thumbs').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===active)));
}
function buildStage(){
  $('backdrop').replaceChildren();
  $('thumbs').replaceChildren();
  $('thumbs').style.setProperty('--slides',featuredCount);
  featured.forEach((s,i)=>{
    const cover=picture(s,0);
    cover.dataset.work=series[s].id;
    if (portable) {
      // Only the selected cover needs a 4700 px background. Keep the
      // thumbnail visible during decoding and reuse it in the filmstrip.
      const preview='url("images/thumb-'+frameKey(s,0)+'.webp")';
      cover.dataset.cover=cover.firstChild.style.backgroundImage+', '+preview;
      cover.dataset.preview=preview;
      cover.firstChild.style.backgroundImage=preview;
    }
    $('backdrop').append(cover);
    const btn=makeButton($('thumbs'),'thumb',nameOf(s),()=>select(i));
    btn.append(picture(s,0,portable));
  });
  select(active);
}
function sequence(){
  return all.filter(pair=>filter===-1||pair[0]===filter);
}
function drawGrid(){
  const entries=sequence();
  [...$('filters').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===filter+1)));
  const count=filter===-1 ? series.length : 1;
  $('inventory').textContent=label(count+' 组作品，共 '+entries.length+' 幅',
    count+' series, '+entries.length+(entries.length===1?' frame':' frames'));
  $('archive-note').hidden=filter===-1;
  if(filter!==-1){
    $('archive-story').textContent=series[filter].text[lang];
    $('archive-location').href=onEarth(series[filter]);
  }
  $('grid').classList.toggle('single',entries.length===1);
  $('grid').replaceChildren();
  entries.forEach(([s,f],n)=>{
    const name = describeFrame(series[s],f,lang);
    const btn = makeButton($('grid'),'tile',name,e=>show(entries,n,e.currentTarget));
    btn.append(picture(s,f,true));
    const heading=create('span','tile-heading');
    const alternate=create('span','alternate');
    alternate.textContent=series[s].name[1-lang];
    heading.append(nameOf(s),alternate);
    btn.append(heading);
    btn.append($('view').querySelector('svg').cloneNode(true));
  });
}
const compactArchive=matchMedia('(max-width:940px)');
function revealFilter() {
  const selected=$('filters').querySelector('[aria-pressed="true"]');
  if (!selected || $('archive').hidden) return;
  if (compactArchive.matches) {
    if (!$('filters').classList.contains('expanded')) centerItem($('filters'),selected);
  } else {
    $('filters').scrollTop=selected.offsetTop-($('filters').clientHeight-selected.offsetHeight)/2;
  }
}
function centerItem(rail,item) {
  rail.scrollLeft=item.offsetLeft-(rail.clientWidth-item.offsetWidth)/2;
}
function expandFilters(expanded) {
  $('filters').classList.toggle('expanded',expanded);
  const toggle=$('filter-toggle');
  toggle.setAttribute('aria-expanded',String(expanded));
  toggle.setAttribute('aria-label',expanded ? label('收起角色列表','Collapse characters') : label('展开角色列表','Show all characters'));
  revealFilter();
}
$('filter-toggle').onclick=()=>expandFilters(!$('filters').classList.contains('expanded'));
function buildArchive(){
  $('filters').replaceChildren();
  [label('全部','All')+' ('+all.length+')',...series.map((_,s)=>nameOf(s))].forEach((text,i)=>{
    const btn=makeButton($('filters'),'filter',text,()=>{
      filter=i-1;
      drawGrid();
      expandFilters(false);
      window.scrollTo(0,0);
    });
    btn.textContent=text;
  });
  drawGrid();
  expandFilters(false);
}
function setLayout(list){
  $('grid').classList.toggle('list',list);
  $('list-mode').setAttribute('aria-pressed',String(list));
  $('grid-mode').setAttribute('aria-pressed',String(!list));
  try { sessionStorage.setItem('yx-gallery-list',list?'1':'0'); } catch {}
  window.scrollTo(0,0);
}
try { if (sessionStorage.getItem('yx-gallery-list')==='1') setLayout(true); } catch {}
$('grid-mode').onclick=()=>setLayout(false);
$('list-mode').onclick=()=>setLayout(true);
function recordVisiblePhoto(){
  const photo=$('photo').querySelector('.sheet[data-loaded]');
  if (!photo || !$('viewer').open || document.hidden) return;
  trail.view(Number(photo.dataset.loaded));
  try { localStorage.setItem('yx-frame-250',photo.dataset.frame); } catch {}
}
document.addEventListener('visibilitychange',recordVisiblePhoto);
function buildStrip() {
  const strip=$('filmstrip');
  strip.replaceChildren();
  strip.hidden=playing.length<2;
  if (strip.hidden) return;
  playing.forEach(([s,f],i)=>{
    const button=makeButton(strip,'thumb',describeFrame(series[s],f,lang),()=>{
      if (i!==cursor) displayFrame(i-cursor);
    });
    button.append(picture(s,f,true));
  });
}
function alignStrip() {
  const strip=$('filmstrip');
  if (!strip.offsetWidth) return;
  const chosen=strip.children[cursor];
  if (chosen) centerItem(strip,chosen);
}
function displayFrame(move,retryLoad=false){
  cursor=(cursor+move+playing.length)%playing.length;
  const [s,f]=playing[cursor];
  $('viewer').classList.remove('clear-frame');
  const shot=picture(s,f,false,true);
  const key=frameKey(s,f);
  $('photo').style.setProperty('--full-ratio',2.35);
  $('photo').replaceChildren(shot);
  lens?.reset(shot,!!lang);
  const work=series[s];
  const src=shot.dataset.src;
  finishLoad();
  $('photo').setAttribute('aria-busy','true');
  loadingTimer=setTimeout(()=>$('image-status').textContent=label('正在载入高清图…','Loading full image…'),400);
  const image=new Image();
  image.alt='';
  image.decoding='async';
  image.fetchPriority='high';
  image.onload=async()=>{
    try { await image.decode?.(); } catch { if (!image.naturalWidth) return image.onerror(); }
    if (!shot.isConnected || !$('viewer').open) return;
    shot.firstChild.append(image);
    shot.dataset.loaded=work.id;
    shot.dataset.frame=key;
    finishLoad();
    recordVisiblePhoto();
  };
  image.onerror=()=>{
    if (!shot.isConnected || !$('viewer').open) return;
    finishLoad();
    motion?.close();
    $('image-status').textContent=label('高清图载入失败','Full image unavailable');
    const retry=create('button','photo-retry');
    retry.textContent=label('重试','Retry');
    retry.onpointerdown=e=>e.stopPropagation();
    retry.onclick=e=>{
      e.stopPropagation();
      $('dismiss').focus({preventScroll:true});
      displayFrame(0,true);
    };
    $('photo').append(retry);
  };
  const pref='images/thumb-'+key+'.webp';
  const onLoaded=image.onload, failed=image.onerror;
  image.onerror=()=>{if(image.src.endsWith(pref))failed();else image.src=pref;};
  image.onload=async()=>{
    await onLoaded();
    if(!shot.isConnected||!image.src.endsWith(pref)||!$('viewer').open)return;
    if(!await YXRes.allow(src))return;
    const sharp=new Image();
    sharp.decoding='async';
    sharp.onload=()=>{if(shot.isConnected&&image.isConnected)image.replaceWith(sharp);};
    sharp.alt='';
    sharp.src=src;
  };
  image.src=pref;
  YXRes.adjacent(src);
  atlasSound.hush(true);
  atlasSound.ambience(work?.score ? work.weather?.kind : '',work?.id);
  let reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { if (sessionStorage.getItem('yx-still')!==null) reduce=sessionStorage.getItem('yx-still')==='1'; } catch {}
  motion?.open(AtlasMotion.packURL(key,work.motion),!!lang,reduce);
  $('frameTitle').textContent=nameOf(s);
  $('frameAlternate').textContent=work.name[1-lang];
  $('frameAlternate').lang=label('en','zh-CN');
  const place=work.landing?.place[lang] || work.name[lang];
  $('frame-place').href=onEarth(work);
  $('frame-place').querySelector('span').textContent=place;
  $('frame-place').setAttribute('aria-label',label('在地球上查看','View on Earth')+' · '+place);
  $('position').textContent=label('画面　','Image　')+pad(cursor+1)+' / '+pad(playing.length);
  if (playing.length>1) {
    [...$('filmstrip').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===cursor)));
    alignStrip();
  }
  for (const [id,delta,caption] of [['prevFrame',-1,label('上一幅','Previous image')],['nextFrame',1,label('下一幅','Next image')]]) {
    const [next,idx]=playing[(cursor+delta+playing.length)%playing.length];
    const text=caption+' · '+describeFrame(series[next],idx,lang);
    $(id).setAttribute('aria-label',text);
    $(id).title=text;
  }
}
function show(entries,n,trigger){
  opener=trigger;
  playing=entries; cursor=n;
  buildStrip();
  $('prevFrame').hidden=$('nextFrame').hidden=entries.length===1;
  displayFrame(0);
  atlasSound.enter();
  $('viewer').showModal();
  alignStrip();
}
function route(){
  // Legacy enquiry bookmarks now lead to the artist's contact links.
  if(location.hash==='#booking') history.replaceState(history.state,'','#about');
  const dest=['archive','about'].includes(location.hash.slice(1))?location.hash.slice(1):'works';
  if($('viewer').open) $('viewer').close();
  for(const el of document.querySelectorAll('main > section')) el.hidden=el.id!==dest;
  document.body.dataset.page=dest;
  if (dest==='archive') revealFilter();
  for(const el of document.querySelectorAll('nav a')){
    if(el.hash==='#'+dest) el.setAttribute('aria-current','page');
    else el.removeAttribute('aria-current');
  }
  window.scrollTo(0,0);
}
function fullscreenState(){
  const enabled=!!(document.fullscreenElement||document.webkitFullscreenElement);
  $('fullscreen').hidden=location.hostname==='appassets.androidplatform.net'||!!navigator.standalone||matchMedia('(display-mode: standalone)').matches||!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  $('fullscreen').setAttribute('aria-label',enabled?label('退出全屏','Exit full screen'):label('全屏','Full screen'));
  $('fullscreen').querySelector('use').setAttribute('href',enabled?'#shrink':'#expand');
}
function render(){
  document.documentElement.lang=label('zh-CN','en');
  document.querySelector('.to-globe').href = 'index.html'+label('','?lang=en')+'#earth';
  document.title=label('余萧 YUXIAO · 视觉合成','YUXIAO · Visual Artist');
  document.querySelectorAll('[data-zh]').forEach(el=>el.textContent=label(el.dataset.zh,el.dataset.en));
  document.querySelectorAll('[data-label]').forEach(el=>el.setAttribute('aria-label',el.dataset.label.split('|')[lang]));
  const coordinates=document.querySelector('.coordinates');
  coordinates.title=coordinates.getAttribute('aria-label');
  buildStage();
  buildArchive();
  $('portrait').replaceChildren(picture(profileIndex,0));
  $('profile-title').textContent=nameOf(profileIndex);
  $('profile-work').setAttribute('aria-label',label('查看全幅 ','View image of ')+nameOf(profileIndex));
  fullscreenState();
}
let noticeTimer;
document.querySelector('.douyin').onclick=async()=>{
  const nickname='余萧Yuxiao.';
  let copied=false;
  try {
    await navigator.clipboard.writeText(nickname);
    copied=true;
  } catch {
    const field=create('textarea','copy-helper');
    field.value=nickname;
    field.readOnly=true;
    document.body.append(field);
    field.select();
    try { copied=document.execCommand('copy'); } catch {}
    field.remove();
    document.querySelector('.douyin').focus({preventScroll:true});
  }
  clearTimeout(noticeTimer);
  $('notice').textContent=(copied ? label('已复制抖音昵称  ','Douyin name copied  ') : label('请手动复制  ','Copy manually  '))+nickname;
  $('notice').hidden=false;
  noticeTimer=setTimeout(()=>$('notice').hidden=true,3600);
};
$('language').onclick=()=>{
  lang=1-lang;
  try {sessionStorage.setItem('yx-lang',label('zh','en'))} catch {}
  if (location.protocol!=='file:'){
    const address=new URL(location.href);
    if (lang) address.searchParams.set('lang','en');
    else address.searchParams.delete('lang');
    history.replaceState(history.state,'',address.href);
  }
  render();
};
$('fullscreen').onclick=async()=>{
  try {
    const el=document.documentElement;
    if(document.fullscreenElement||document.webkitFullscreenElement) await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await (el.requestFullscreen||el.webkitRequestFullscreen).call(el);
  } catch { $('fullscreen').hidden=true; }
};
document.addEventListener('fullscreenchange',fullscreenState);
document.addEventListener('webkitfullscreenchange',fullscreenState);
$('prev').onclick=()=>select(active-1);
$('nextSeries').onclick=()=>select(active+1);
$('view').onclick=e=>show(all.filter(pair=>pair[0]===featured[active]),0,e.currentTarget);
$('profile-work').onclick=e=>show(all.filter(pair=>pair[0]===profileIndex),0,e.currentTarget);
$('dismiss').onclick=()=>$('viewer').close();
$('prevFrame').onclick=()=>displayFrame(-1);
$('nextFrame').onclick=()=>displayFrame(1);
function step(dir){
  if($('viewer').open) {
    if (playing.length>1) displayFrame(dir);
  }
  else if(!$('works').hidden) select(active+dir);
}
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey) return;
  if ($('viewer').open && ['+','=','-','0'].includes(e.key) && lens) {
    if (lens.zoomed()===['-','0'].includes(e.key)) $('archive-zoom').click();
    e.preventDefault();
  }
  if(e.key==='ArrowLeft') step(-1);
  if(e.key==='ArrowRight') step(1);
});
for(const el of [$('viewer'),$('works')]){
  let touch;
  el.addEventListener('touchstart',e=>{
    touch=e.touches.length===1 && !e.target.closest('button,a,#filmstrip') && !($('viewer').open && lens?.zoomed()) ? e.touches[0] : null;
  },{passive:true});
  el.addEventListener('touchcancel',()=>{touch=null});
  el.addEventListener('touchend',e=>{
    if(!touch||e.touches.length||($('viewer').open && lens?.zoomed())) return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>48&&Math.abs(dx)>1.6*Math.abs(dy)) step(dx<0?1:-1);
    touch=null;
  },{passive:true});
}
// Preserve a clear view without losing zoom, swipe or the keyboard exit.
let tapTimer;
let startPoint;
const photo=$('photo');
photo.addEventListener('pointerdown',e=>{
  startPoint=e.isPrimary ? [e.clientX,e.clientY] : null;
  clearTimeout(tapTimer);
});
photo.addEventListener('pointercancel',()=>{startPoint=null;});
photo.addEventListener('click',e=>{
  if (!startPoint || e.detail>1 || Math.hypot(startPoint[0]-e.clientX,startPoint[1]-e.clientY)>7) return;
  const frame=photo.firstElementChild;
  tapTimer=setTimeout(()=>{
    if ($('viewer').open && frame?.isConnected && !photo.querySelector('.photo-retry')) $('viewer').classList.toggle('clear-frame');
  },265);
});
$('viewer').addEventListener('keydown',()=>$('viewer').classList.remove('clear-frame'));
window.addEventListener('resize',()=>{
  if ($('viewer').open) alignStrip();
  else revealFilter();
});
window.addEventListener('hashchange',route);
render();
route();
