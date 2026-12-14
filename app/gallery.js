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
if(new URLSearchParams(location.search).get('lang') === 'en') lang = 1;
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
$('viewer').addEventListener('close',()=>{
  if ($('viewer').open) return;
  motion?.close();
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
    img.src = 'images/thumb-'+key+'.webp';
    frame.append(img);
  } else {
    const hd = full && !portable && info.hd?.[f];
    // Keep the frame visible while the full-resolution image decodes.
    if (full && rich) sheet.style.backgroundImage='url("images/thumb-'+key+'.webp")';
    sheet.dataset.src='images/'+(hd || (!rich && !portable) ? 'work-' : 'plate-')+key+(hd?.[0]>16383?'.jpg':'.webp');
    frame.style.backgroundImage='url("'+sheet.dataset.src+'")';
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
    if (i===active && el.dataset.cover) {
      el.firstChild.style.backgroundImage=el.dataset.cover;
      delete el.dataset.cover;
    }
  });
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
    const name = nameOf(s)+'  /  '+pad(f+1);
    const btn = makeButton($('grid'),'tile',name,()=>show(entries,n));
    btn.append(picture(s,f,true));
    const heading=create('span','tile-heading');
    const alternate=create('span','alternate');
    alternate.textContent=series[s].name[1-lang];
    heading.append(nameOf(s),alternate);
    btn.append(heading);
    btn.append($('view').querySelector('svg').cloneNode(true));
  });
}
function buildArchive(){
  $('filters').replaceChildren();
  [label('全部','All')+' ('+all.length+')',...series.map((_,s)=>nameOf(s))].forEach((text,i)=>{
    const btn=makeButton($('filters'),'filter',text,()=>{
      filter=i-1;
      drawGrid();
      window.scrollTo(0,0);
    });
    btn.textContent=text;
  });
  drawGrid();
}
function setLayout(list){
  $('grid').classList.toggle('list',list);
  $('list-mode').setAttribute('aria-pressed',String(list));
  $('grid-mode').setAttribute('aria-pressed',String(!list));
  window.scrollTo(0,0);
}
$('grid-mode').onclick=()=>setLayout(false);
$('list-mode').onclick=()=>setLayout(true);
function recordVisiblePhoto(){
  const photo=$('photo').querySelector('.sheet[data-loaded]');
  if (photo && $('viewer').open && !document.hidden) trail.view(Number(photo.dataset.loaded));
}
document.addEventListener('visibilitychange',recordVisiblePhoto);
function displayFrame(move){
  cursor=(cursor+move+playing.length)%playing.length;
  const [s,f]=playing[cursor];
  const shot=picture(s,f,false,true);
  const key=frameKey(s,f);
  $('photo').style.setProperty('--full-ratio',2.35);
  $('photo').replaceChildren(shot);
  lens?.reset(shot,!!lang);
  const work=series[s];
  const src=shot.dataset.src;
  const probe=new Image();
  probe.onload=()=>{
    if (!shot.isConnected) return;
    shot.dataset.loaded=work.id;
    recordVisiblePhoto();
  };
  probe.onerror=()=>{
    if (!shot.isConnected) return;
    const retry=create('button','photo-retry');
    retry.textContent=label('高清图载入失败 · 重试','Full image unavailable · Retry');
    retry.onclick=e=>{e.stopPropagation();displayFrame(0);};
    $('photo').append(retry);
  };
  probe.src=src;
  atlasSound.hush(true);
  atlasSound.ambience(work?.score ? work.weather?.kind : '',work?.id);
  let reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { if (sessionStorage.getItem('yx-still')!==null) reduce=sessionStorage.getItem('yx-still')==='1'; } catch {}
  motion?.open(AtlasMotion.packURL(key,work.motion),!!lang,reduce);
  $('frameTitle').textContent=nameOf(s);
  $('position').textContent=label('画面　','Image　')+pad(f+1)+' / '+pad(work.frames.length);
  const next=series[playing[(cursor+1)%playing.length][0]];
  const nextLabel=next.id!==work.id ? label('下一组 · ','Next · ')+next.name[lang] : label('下一幅','Next image');
  $('nextFrame').setAttribute('aria-label',nextLabel);
  $('nextFrame').title=nextLabel;
}
function show(entries,n){
  playing=entries; cursor=n;
  $('prevFrame').hidden=$('nextFrame').hidden=entries.length===1;
  displayFrame(0);
  atlasSound.enter();
  $('viewer').showModal();
}
function route(){
  // Legacy enquiry bookmarks now lead to the artist's contact links.
  if(location.hash==='#booking') history.replaceState(history.state,'','#about');
  const dest=['archive','about'].includes(location.hash.slice(1))?location.hash.slice(1):'works';
  if($('viewer').open) $('viewer').close();
  for(const el of document.querySelectorAll('main > section')) el.hidden=el.id!==dest;
  document.body.dataset.page=dest;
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
$('view').onclick=()=>show(all.filter(pair=>pair[0]===featured[active]),0);
$('profile-work').onclick=()=>show(all.filter(pair=>pair[0]===profileIndex),0);
$('dismiss').onclick=()=>$('viewer').close();
$('prevFrame').onclick=()=>displayFrame(-1);
$('nextFrame').onclick=()=>displayFrame(1);
function step(dir){
  if($('viewer').open) displayFrame(dir);
  else if(!$('works').hidden) select(active+dir);
}
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey) return;
  if(e.key==='ArrowLeft') step(-1);
  if(e.key==='ArrowRight') step(1);
});
for(const el of [$('viewer'),$('works')]){
  let touch;
  el.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
  el.addEventListener('touchcancel',()=>{touch=null});
  el.addEventListener('touchend',e=>{
    if(!touch||e.touches.length||lens?.zoomed()) return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>48&&Math.abs(dx)>1.6*Math.abs(dy)) step(dx<0?1:-1);
    touch=null;
  },{passive:true});
}
window.addEventListener('hashchange',route);
render();
route();
