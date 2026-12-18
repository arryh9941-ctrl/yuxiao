'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const body = document.body;
  const works = atlasWorks;
  const landing = $('landing');
  // Drafts without a landing open directly in the artwork sheet.
  const inRealm = () => !!works[selected]?.landing && AtlasLandmarks.has(works[selected].id);
  const inPanel = () => sheet.classList.contains('open');
  const rich = typeof AtlasMotion !== 'undefined';
  const motion = rich ? AtlasMotion.create($('lightbox'),$('viewer')) : null;
  const { sin, cos, PI, min, max, abs, sqrt, exp, log, hypot } = Math;
  const clamp = (x, a = 0, b = 1) => max(a,min(b,x));
  const mix = (a,b,t) => a + (b-a)*t;
  const blend = (a,b,t) => exp(mix(log(a),log(b),t));
  const smooth = t => t*t*t*(10+t*(-15+6*t));
  const segment = (t,start,end) => smooth(clamp((t-start)/(end-start)));
  const shortest = x => ((x+180)%360+360)%360-180;
  const indexOf = (n,len = works.length) => (n+len)%len;
  const pad = n => String(n).padStart(2,'0');
  const portable = document.documentElement.dataset.mobile === 'true';
  const photo = key => 'images/'+(rich || portable ? 'plate-' : 'work-')+key+'.webp';
  const original = (work,i) => !portable && work.hd ? 'images/work-'+work.frames[i]+(work.hd[i][0]>16383?'.jpg':'.webp') : photo(work.frames[i]);
  const translated = (zh,en) => language ? en : zh;
  const folder = $('catalog'), viewer = $('viewer'), menu = $('menu'), sheet = $('detail');
  const stage = $('stage'), pinLayer = $('pins');
  const landmark = $('landmark');
  // Older Android WebViews do not reflect el.inert back to the HTML
  // attribute used by the pin and landing styles. Limit the shim to these nodes.
  if (!('inert' in HTMLElement.prototype)) {
    for (const el of [pinLayer,sheet,folder,landing,$('intro'),$('mast'),$('controls')]) {
      Object.defineProperty(el,'inert',{
        get() { return this.hasAttribute('inert'); },
        set(value) { this.toggleAttribute('inert',!!value); }
      });
    }
  }

  const minZoom = .72, maxZoom = 5.4, pinHitThreshold = .1;

  let lastPinAlpha = -1;
  const saved = key => { try { return sessionStorage.getItem(key); } catch { return null; } };
  function save(key,value) { try { sessionStorage.setItem(key,value); } catch {} }
  const urlLanguage = new URLSearchParams(location.search).get('lang');
  let language = Number((/^(zh|en)$/.test(urlLanguage) ? urlLanguage : saved('yx-lang')) === 'en');
  let still = saved('yx-still')!==null ? saved('yx-still')==='1' : matchMedia('(prefers-reduced-motion: reduce)').matches;
  atlasSound.motion(still);
  let mode = 'intro', selected = -1, pageIndex = 0, hovering = -1;
  let requestedView=null;
  function queueView(i){
    requestedView=i;
    $('begin-trip').setAttribute('aria-busy','true');
    $('begin-trip').querySelector('span').textContent=translated('正在准备地球','Preparing Earth');
  }
  let world, path, zoomGoal, catalogOpen = false, hintTimer, lastMove = 0, quietUntil = 0;
  let entered = false, shotStart = 0, inspected = null;
  // Bearing clockwise from north, depression from the local horizontal,
  // and line-of-sight distance in globe radii. Stable across translations.
  const landings = {
    13:[-9,23,.078],
    12:[-7,20,.073],
    4:[27,25,.082], 8:[30,25,.080], 7:[42,26,.100], 5:[-30,25,.078],
    1:[-12,26,.090], 6:[39,24,.078], 9:[38,24,.077], 10:[32,26,.085],
    11:[12,24,.082]
  };
  const home = { lon: 78, lat: 23, zoom: 1.02, side: 0, focus: 0, air: 0, dive: 0, shot:null };
  const intro = { ...home, lon: 101, lat: 23.5, zoom: 1.045, air: .91 };
  const pose = { ...intro };
  let anchor = { ...home };
  const inertia = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  let orbitSite = { turn:0, pitch:0, distance:1 };
  const env = { exhibition:rich && AtlasMotion.exhibition, width: 1, height: 1, pixelRatio: 1, age: 0, mouseX: 0, mouseY: 0 };
  const discovery = AtlasDiscovery.create($('discovery'),$('forecast'),env,atlasSound);
  const size = {};
  const pins = [];
  const pinCenters = [];
  const entries = [];
  const allFrames = works.flatMap((w,i) => w.frames.map((key,n) => ({ i, n, key })));
  const isLegacy = () => /^#(booking|about|archive|works)$/.test(location.hash);
  function legacy() { location.replace('portfolio.html'+location.search+location.hash); }
  if (isLegacy()) { legacy(); return; }
  const journey = AtlasJourney.create($('journey'),works);
  const farewell = $('farewell');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let manualMotion = saved('yx-still')!==null;
  let climate, outgoing;
  // A frame changes the light within a weather system, never its particle clock.
  // Key by the published frame ID, independent of catalogue order or translations.
  const frameAccent = { '14055-01':0, '14055-02':1, '14057-01':0, '14057-02':1 };
  function frameLight(frame) {
    const value = frameAccent[frame] ?? .5;
    if (climate.target === value) return;
    climate.from = climate.accent ?? value;
    climate.target = value;
    climate.change = env.age;
    if (still) climate.from = value;
    climate.accent = climate.from;
  }
  function fadeClimate(seconds) {
    // Retain the last painted coordinates on interrupted flights. Never move
    // an outgoing rain field across the globe to reach the next work.
    const last = env.climate;
    outgoing = last && !still && !viewer.open ? { last, start:performance.now(), ms:seconds*1000 } : null;
    climate = null;
  }
  function localWeather(camera,now) {
    if (still || farewell.open || !path) outgoing = null;
    if (outgoing) {
      const t = (now-outgoing.start)/outgoing.ms;
      if (t < 1) {
        const { last } = outgoing;
        return AtlasJourney.locate(camera,last,last.weight*(1-smooth(clamp(t))));
      }
      outgoing = null;
    }
    if (!climate || mode !== 'detail') return null;
    const c = climate;
    const landing = path?.kind === 'visit';
    const t = landing ? (now-path.start)/path.duration : 1;
    const weight = segment(t,c.delay,1);
    if (!landing && c.arrived == null) c.arrived = env.age;
    if (still) { c.quiet = true; c.from = c.target; }
    c.accent = mix(c.from,c.target,segment(env.age-c.change,0,.85));
    c.power = c.quiet ? .35 : 1-.65*segment(env.age-(c.arrived ?? env.age),0,1.8);
    c.still = still;
    return weight > 0 ? AtlasJourney.locate(camera,c,weight) : null;
  }
  $('catalog-count').textContent = '01 — '+pad(works.length);
  $('folio-count').textContent = pad(works.length);

  function measure() {
    env.width = stage.clientWidth;
    env.height = stage.clientHeight;
    const w = env.width, h = env.height;
    env.pixelRatio = min(devicePixelRatio || 1, 2.5, sqrt(8400000/(w*h)));
    size.bottom = sheet.offsetWidth >= w-1;
    size.panel = size.bottom ? sheet.offsetHeight : sheet.offsetWidth;
    size.openWidth = w - (size.bottom || inRealm() ? 0 : sheet.offsetWidth);
    size.openHeight = h - (size.bottom && !inRealm() ? sheet.offsetHeight : 0);
    const margin = min(h*.17,max($('mast').offsetTop+$('brand').offsetHeight+max(12,h*.012),
      h - document.querySelector('.dock').offsetTop + 9));
    size.base = min(w*.454,h*.415,(h*.5-margin)/intro.zoom);
    zoomGoal = null;
    size.focus = max(size.openWidth,size.openHeight)*4.42/size.base;
    if (mode === 'detail') {
      if (path) path.to.zoom = size.focus;
      else pose.zoom = size.focus;
    }
    resetZoom();
    if (viewer.open) wakeViewer();
  }

  // Only direct taps toggle the HUD. Nothing in this block runs on a render tick.
  const siteOptions=$('site-options'), siteMore=$('site-more');
  const siteShown=()=>body.classList.contains('site-visible');
  const siteReady=()=>mode==='detail' && inRealm() && !inPanel() && !viewer.open &&
    !landing.inert && landing.classList.contains('arrived') && !siteOptions.open;
  function endSiteHint(){
    const hint=$('orbit-help');
    clearTimeout(hint.timer);
    hint.hidden=true;
  }
  function hideSite(){
    endSiteHint();
    if(siteOptions.open) siteOptions.close();
    siteMore.setAttribute('aria-expanded','false');
    if(siteShown() && landing.contains(document.activeElement)) landing.focus({preventScroll:true});
    body.classList.remove('site-visible');
  }
  function showSite(){
    if(!siteReady())return;
    endSiteHint();
    body.classList.add('site-visible');
  }
  // The same blank-area tap opens and closes both the labels and the navigation.
  function toggleSite(){
    if(siteShown()) hideSite();
    else showSite();
  }
  siteMore.onclick=()=>{
    if(!siteReady() || !siteShown())return;
    siteMore.setAttribute('aria-expanded','true');
    siteOptions.showModal();
  };
  siteOptions.addEventListener('click',e=>{
    if(e.target===siteOptions) {
      const r=siteOptions.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)siteOptions.close();
    } else if(e.target.closest('button')) siteOptions.close();
  });
  siteOptions.addEventListener('close',()=>{
    if(siteOptions.open)return;
    siteMore.setAttribute('aria-expanded','false');
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hideSite();});
  window.addEventListener('pagehide',hideSite);

  function movedSite() {
    if (!$('orbit-help').hidden) $('orbit-help').hidden=true;
    if (!saved('yx-orbited')) save('yx-orbited','1');
    $('reset-site').hidden=abs(orbitSite.turn)<.1 && abs(orbitSite.pitch)<.1 && abs(orbitSite.distance-1)<.001;
  }
  function restoreSite() {
    Object.assign(orbitSite,{turn:0,pitch:0,distance:1});
    look.x=look.y=env.mouseX=env.mouseY=0;
    movedSite();
    landing.focus({preventScroll:true});
  }
  $('reset-site').onclick=restoreSite;
  // Elevate the eye above the rock walls when looking across a ridge.
  // The safe angle is continuous through a full turn and leaves the hero view intact.
  const floors = { 8:[8,58,34], 4:[28,97,17], 5:[20,95,19], 7:[26,91,21],
    1:[22,88,18], 6:[22,84,22], 9:[23,88,18], 10:[27,90,19] };
  function safePitch(id,orbit) {
    const [start,end,high]=floors[id] || [25,90,18];
    const ridge=segment(abs(orbit.turn),start,end);
    const floor=mix(8,high,ridge);
    return max(floor,(id===13?20.3:id===12?16.1:id===10?22.4:id===11?17.6:id===5?15.4:11.44)+orbit.pitch);
  }
  const sitePivots = {4:.152,8:.153,7:.136,5:.142,1:.137,6:.161,9:.172,10:.174,11:.152};
  const siteFit = {7:.926,6:1.039,4:.97,8:.956,5:.949,1:1.021,9:1.04,10:1.016};
  function getCamera() {
    let x = mix(env.width,size.openWidth,pose.side)/2;
    let y = mix(env.height,size.openHeight,pose.side)/2;
    // While the panel is sliding, follow its displayed edge even on a
    // slow frame or interrupted transition. No layout reads at rest.
    if (path && pose.side > 0 && pose.side < 1 && !still) {
      const rect = sheet.getBoundingClientRect();
      if (size.bottom) y = min(env.height,rect.top)/2;
      else x = min(env.width,rect.left)/2;
    }
    const camera = {
      ...pose, x, y, frameX:x, frameY:y,
      r: orbitRadius()*pose.zoom, d: 1+12/(1+pose.zoom)
    };
    if (farewell.open) {
      const stacked=env.width<=760 && env.height>540;
      const side=stacked ? env.width : env.width-min(env.width*.48,470);
      const height=stacked ? env.height*.36 : env.height;
      camera.x=camera.frameX=side/2;
      camera.y=camera.frameY=height/2;
      camera.r=min(camera.r,min(side,height)*.46);
    }
    const fit = pose.shot?.model ? max((siteFit[pose.shot.id] ?? 1)*(env.height<560?1.09:1),.726*env.height/env.width) : 1;
    if (pose.shot?.model) {
      const f = segment(pose.focus,.24,.99);
      const centre = (sitePivots[pose.shot.id] ?? .15)/(fit*pose.shot.orbit.distance);
      const original = env.width<env.height ? .008 : env.height<560 ? -.018 : -.065;
      // Keep some space below the subject for its reflection and the caption.
      const margin = world?.renderer==='webgl2' ?
        mix(original,-centre,2/3) + .097*segment(pose.shot.orbit.pitch,8,50) : .07;
      camera.frameY = camera.y = y - env.height*margin*f;
      const heading = (landings[pose.shot.id]?.[0] ?? 0) + pose.shot.orbit.turn;
      camera.heading = heading + (still?0:f*(env.mouseX*10+1.6*sin(env.age*.21)));
    }
    if (pose.focus > 0 && pose.shot && world?.renderer === 'webgl2') {
      const { id, altitude } = pose.shot;
      const [bearing, depression, range] = landings[id] || [0,26,.09];
      const f = pose.focus;
      const height = mix(env.height,size.openHeight,segment(f,.05,.93));
      // Widen the lens as the eye descends. The optical axis passes through
      // the centre of the map left exposed by the moving sheet.
      const lens = blend(camera.r*sqrt(camera.d**2-1),height/(2*Math.tan(23*PI/180)),f);
      const hero = pose.shot.model;
      const pitch = hero ? safePitch(id,pose.shot.orbit) : depression;
      const distance = hero ? range*fit*pose.shot.orbit.distance : range;
      AtlasPlanet.aim(camera, {
        bearing:(hero?camera.heading:bearing)*segment(f,.015,.94),
        depression:90-(90-pitch)*segment(f,.18,.985),
        range:blend(camera.d-1,distance,f), lens, altitude
      });
    }
    return camera;
  }

  function stopDrift(ms = 16000) {
    quietUntil = performance.now()+ms;
    inertia.x = inertia.y = 0;
  }

  function fly(target, duration, kind, pull = 0) {
    stopDrift();
    zoomGoal = null;
    const from = { ...pose }, to = { ...target };
    to.lon = from.lon + shortest(to.lon - from.lon);
    path = { from, to, duration, kind, pull, start: performance.now() };
    if (kind !== 'intro') env.dawn = 0;
    if (still) advance(1);
  }

  function advance(t) {
    const { from, to, kind, pull } = path;
    let pan = smooth(t), zoom = pan, side = pan;
    let altitude = 0;
    if (kind === 'intro') env.dawn = 1-segment(t,0,.76);
    if (kind === 'visit') {
      // Establish the destination while there is still an entire globe
      // in frame. A change of work climbs out along the previous sightline.
      pan = segment(t,pull ? .24 : 0,pull ? .66 : .55);
      zoom = segment(t,pull ? .45 : .19,1);
      side = segment(t,.77,1);
      altitude = sin(PI*segment(t,pull ? .45 : .18,.86))**2;
      if (t >= .785 && t < .86 && inRealm() && !body.classList.contains('in-realm')) body.classList.add('in-realm');
      if (t >= (inRealm() ? .86 : .77)) revealSheet();
    } else if (kind === 'back') {
      pan = segment(t,.45,1);
      zoom = segment(t,0,.81);
      side = segment(t,0,.41);
      altitude = sin(PI*segment(t,.11,.83))**2;
    } else if (kind === 'enter') {
      pan = segment(t, .01, 1);
      zoom = segment(t, 0, 1);
      altitude = sin(t*PI)**2*.4;
    }
    pose.lat = mix(from.lat,to.lat,pan);
    pose.lon = mix(from.lon,to.lon,pan);
    pose.zoom = pull && kind === 'visit'
      ? blend(blend(from.zoom,pull,segment(t,0,.36)),to.zoom,zoom)
      : blend(from.zoom,to.zoom,zoom);
    if (kind === 'enter') pose.zoom *= 1+.09*sin(t*PI)**2;
    pose.focus = kind === 'visit' && pull
      ? mix(from.focus,0,segment(t,0,.35)) + zoom
      : mix(from.focus,to.focus,zoom);
    pose.shot = kind === 'visit' && (!pull || t >= .4) ? to.shot : from.shot;
    pose.side = mix(from.side,to.side,side);
    pose.air = mix(from.air,to.air,kind === 'enter' ? segment(t,0,.72) : zoom);
    pose.dive = mix(from.dive,0,segment(t,0,.36)) + (pose.shot?.model ? .06 :.86)*altitude;
    if (t >= 1) {
      Object.assign(pose,to,{ lon:shortest(to.lon) });
      path = null;
      if (kind === 'visit') { revealSheet(); registerLanding(); }
      if (kind === 'back') world.local(null);
      if (kind === 'enter') quietUntil = performance.now()+4400;
      if (kind === 'intro' || kind === 'home') quietUntil = 0;
      // Commit the new camera, pins and UI in a single reduced-motion paint.
      if (still) paint(performance.now(),false);
    }
  }

  function setMode(next) {
    mode = body.dataset.mode = next;
    if (next === "intro") syncEntrance();
    clearLanding();
    inspected = null;
    $('intro').inert = next !== 'intro';
    $('entrance').hidden = next !== 'intro';
    $('mast').inert = next === 'detail';
    $('controls').inert = next !== 'orbit';
    pinLayer.inert = next === 'intro' || lastPinAlpha < pinHitThreshold;
    sheet.inert = true;
    sheet.classList.remove('open');
    catalog(false);
    clearHighlight();
    if (next !== 'orbit') dismissHint();
    if (next !== 'detail') {
      fadeClimate(.72);
      atlasSound.ambience('');
      body.removeAttribute('data-weather');
    }
    brandLabel();
  }
  function brandLabel() {
    const label = translated('回到开场','Return to introduction');
    $('brand').setAttribute('aria-label',$('brand').title = '万界之间 · '+label);
  }
  // Inserted inside the atlas closure. The toolbar never changes the camera's layout.
  function orbitRadius() {
    const full = min(env.width*.435,env.height*.402);
    return mix(size.base,full,(1-segment(pose.air,0,intro.air))*(1-segment(pose.focus,0,.4)));
  }
  const quick = $('quick');
  const menuTrigger = $('menu-open');
  const constrained = (navigator.deviceMemory || 4)<4 || (navigator.hardwareConcurrency || 6)<=4;

  let quickTimer, tapTimer, pendingTap = null;
  function showHint() {
    if (saved('yx-star-guide-241')) return;
    try { if (localStorage.getItem('yx-star-guide-241')) return; } catch {}
    save('yx-star-guide-241','1');
    try { localStorage.setItem('yx-star-guide-241','1'); } catch {}
    $('hint').classList.add('active');
    hintTimer = setTimeout(dismissHint,4000);
  }
  function dismissHint() {
    clearTimeout(hintTimer);
    $('hint').classList.remove('active');
  }
  function clearTap() {
    clearTimeout(tapTimer);
    pendingTap = null;
  }
  function scheduleFold() {
    clearTimeout(quickTimer);
    if (quick.classList.contains('shown') && !catalogOpen) {
      quickTimer = setTimeout(() => {
        if (document.activeElement.matches(':focus-visible') && (quick.contains(document.activeElement) || corners.includes(document.activeElement))) return;
        setQuick(false);
      },3000);
    }
  }
  function setQuick(visible,listing=false) {
    clearTap();
    if (visible) dismissHint();
    body.classList.toggle('orbit-tools',mode==='orbit' && visible && !listing);
    changeQuick(visible,listing);
    quick.setAttribute('aria-hidden',String(!visible));
    quick.toggleAttribute('inert',!visible);
    $('reset').hidden = listing || (!visible && quick.classList.contains('listing'));
    $('catalog-toggle').setAttribute('aria-label',translated('关闭目录','Close works'));
    if (!visible && quick.contains(document.activeElement)) document.activeElement.blur();
    scheduleFold();
  }
  const corners = [menuTrigger,$('earth-index'),$('sound'),$('orbit-screen')];
  for (const control of [quick,...corners]) {
    control.addEventListener('pointerdown',()=>clearTimeout(quickTimer));
    for (const type of ['pointerup','pointercancel','focusout']) control.addEventListener(type,scheduleFold);
  }
  function tapOrbit(e) {
    const x=e.clientX, y=e.clientY, now=e.timeStamp;
    const old = pendingTap;
    clearTap();
    if (menu.open || book.open || catalogOpen || path?.kind==='back') return;
    if (!AtlasPlanet.unproject(getCamera(),x,y)) {
      setQuick(!quick.classList.contains('shown'));
      return;
    }
    if (old && started.time-old.now < 325 && hypot(x-old.x,y-old.y)<30) {
      setQuick(false);
      const target = pose.zoom > home.zoom*1.18 ? home.zoom : home.zoom*2.1;
      zoomBy(target/pose.zoom,x,y);
      atlasSound.cue('zoom');
      return;
    }
    pendingTap = {x,y,now};
    tapTimer = setTimeout(() => {
      pendingTap = null;
      if (mode==='orbit' && !menu.open && !book.open && !catalogOpen && !touches.size) {
        setQuick(!quick.classList.contains('shown'));
      }
    },325);
  }
  document.addEventListener('pointerdown',e => {
    if (mode!=='orbit') return;
    dismissHint();
    if (!stage.contains(e.target) || e.target.closest('.pin')) clearTap();
  },true);
  stage.addEventListener('pointercancel',clearTap);
  window.addEventListener('blur',() => { clearTap(); if (!catalogOpen) setQuick(false); });
  // Keep hit testing immediate while the previous shape fades at its original location.
  let foldQuickTimer;
  function changeQuick(visible,listing) {
    const expanded=quick.classList.contains('shown');
    clearTimeout(foldQuickTimer);
    pinLayer.classList.toggle('beneath',listing);
    if(listing) clearHighlight();
    if(visible) {
      quick.classList.toggle('from-pill',listing && expanded && !quick.classList.contains('listing'));
      quick.classList.toggle('listing',listing);
      quick.classList.add('shown');
    } else {
      quick.classList.remove('shown','from-pill');
      if(quick.classList.contains('listing')) {
        const releaseShape=()=>{
          quick.classList.remove('listing');
          $('reset').hidden=false;
        };
        if(still || mode!=='orbit') releaseShape();
        else foldQuickTimer=setTimeout(releaseShape,190);
      }
    }
  }

  // Only measure on a deliberate drill-in, never in a camera or pointer-move loop.
  const stretches=new WeakMap();
  function easeHeight(node,before) {
    const previous=stretches.get(node);
    previous?.cancel();
    if(!node.animate || still || constrained || !before || !node.isConnected) return;
    const after=node.offsetHeight;
    if(!after || before===after) return;
    const animate=node.animate([{height:before+'px'},{height:after+'px'}],
      {duration:260,easing:'cubic-bezier(.19,.77,.22,1)'});
    stretches.set(node,animate);
  }
  menu.addEventListener('click',e=>{
    const summary=e.target.closest('summary');
    if (!summary || still || e.defaultPrevented) return;
    const section=summary.parentElement;
    if(section.tagName!=='DETAILS')return;
    e.preventDefault();
    const before=menu.offsetHeight;
    section.open=!section.open;
    easeHeight(menu,before);
    if(section.open)requestAnimationFrame(()=>{
      const rc=summary.getBoundingClientRect(),parent=menu.getBoundingClientRect();
      if(rc.bottom>parent.bottom-92) menu.scrollBy({top:rc.top-parent.top-12,behavior:'smooth'});
    });
  });
  // Back via the native WebView calls dialog.close(). Only collapse in place
  // for dismissals; selecting an item must hand focus over synchronously.
  const dismissPanel=menu.close.bind(menu);
  let closingPanel=null,closeTimer;
  menu.close=function(value) {
      if(menu.open && !closingPanel) atlasSound.cue('fold','panel');
    if(!menu.open || still || !menu.animate || document.hidden) {
      dismissPanel(value);
      return;
    }
    if(closingPanel) return;
    menuTrigger.setAttribute('aria-expanded','false');
    closingPanel=menu.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'translateY(-5px)'}],
      {duration:148,easing:'cubic-bezier(.35,0,.75,.25)'});
    menu.classList.add('folding');
    const animation=closingPanel;
    const finish=()=>{
      if(closingPanel!==animation) return;
      clearTimeout(closeTimer);
      closingPanel=null;
      if(menu.open) dismissPanel(value);
    };
    // Compositor callbacks may arrive late under GL load. Never leave the
    // invisible modal blocking input while waiting on the last animation frame.
    animation.onfinish=finish;
    closeTimer=setTimeout(finish,175);
  };
  menu.addEventListener('close',()=>{
    clearTimeout(closeTimer);
    closingPanel?.cancel();
    closingPanel=null;
    stretches.get(menu)?.cancel();
  });
  menu.addEventListener('cancel',e=>{e.preventDefault();menu.close();});

  function moreSettings(active) {
    const startHeight=menu.open ? menu.offsetHeight : 0;
    $('main-menu').hidden = active;
    $('more-menu').hidden = !active;
    $('menu-more').setAttribute('aria-expanded',String(active));
    menu.scrollTop = 0;
    if (menu.open) {
      easeHeight(menu,startHeight);
      $(active?'menu-back':'menu-more').focus({preventScroll:true});
    }
  }
  $('menu-more').onclick = () => moreSettings(true);
  $('menu-back').onclick = () => moreSettings(false);
  $('menu-lang').onclick = () => $('lang').click();
  menuTrigger.onclick = () => {
    if (menu.open || farewell.open || mode==='detail' || viewer.open || touches.size || body.classList.contains('loading')) return;
    catalog(false);
    clearHighlight();
    dismissHint();
    stopDrift();
    zoomGoal = null;
    $('menu-home').hidden = mode==='intro';
    $('menu-world').hidden = mode!=='intro';
    moreSettings(false);
    menuTrigger.setAttribute('aria-expanded','true');
    menu.showModal();
    atlasSound.cue('open','panel');
    menu.classList.remove('folding');
    menu.scrollTop = 0;
  };
  menu.onclose = () => {
    if (menu.open) return;
    menuTrigger.setAttribute('aria-expanded','false');
    menu.classList.remove('folding');
    for (const node of menu.querySelectorAll('details[open]')) node.open = false;
    moreSettings(false);
  };
  menu.addEventListener('click',e => {
    if (e.target!==menu) return;
    const rect = menu.getBoundingClientRect();
    if (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) menu.close();
  });

  let routedHash = location.hash;
  function remember(hash, replace = false) {
    if (location.hash === hash) return;
    const next = location.pathname+location.search+hash;
    if (replace) history.replaceState({ atlas:true, from:history.state?.from },'',next);
    else history.pushState({ atlas:true, from:location.hash },'',next);
    routedHash = location.hash;
  }
  // Reuse the previous view only when this tab created it. A link opened
  // directly on a work must return to Earth without leaving the website.
  function returnTo(hash) {
    if (location.hash === hash) return false;
    if (history.state?.atlas && history.state.from === hash) {
      history.back();
      return true;
    }
    remember(hash,true);
    return false;
  }
  function openHome(record = true) {
    if (record && returnTo('')) return;
    selected = -1;
    setMode('intro');
    world.local(null);
    fly(intro,1450,'home');
    atlasSound.fly(false);
    if (!still) $('heading').getAnimations({ subtree:true }).forEach(anim => { anim.currentTime = 0; });
  }
  function explore({ instant = false, record = true } = {}) {
    if(!world)return queueView(-1);
    if (record) remember('#earth',mode !== 'intro');
    const fromIntro = mode === 'intro';
    if (fromIntro && !instant) atlasSound.enter();
    selected = -1;
    setMode('orbit');
    shotStart = performance.now() + (fromIntro && !instant && !still ? 490 : -1200);
    if (fromIntro && !instant) setQuick(true);
    if (fromIntro && !entered) showHint();
    entered = true;
    if (instant) {
      path = null;
      env.dawn = 0;
      Object.assign(pose,home);
      stopDrift(4900);
    } else {
      fly(home,fromIntro ? 2130 : 1360,fromIntro ? 'enter' : 'reset');
      atlasSound.fly();
      atlasSound.travel(fromIntro ? 'enter' : 'reset');
    }
  }
  function visit(i, record = true) {
    if (!works[i]) return;
    if (!world) return queueView(i);
    const work = works[i], previous = mode === 'detail';
    if (navigator.userActivation?.isActive) atlasSound.enter();
    if (record) remember('#work/'+pad(work.id),previous);
    // Selecting again during lift-off must still restore the original orbit.
    const returning = path?.kind === 'back';
    if (!previous && !returning) {
      anchor = mode === 'intro' ? { ...home } : { ...pose, air:0, focus:0, side:0, dive:0, shot:null };
    }
    const distant = abs(shortest(work.lon-pose.lon)) > 68 || abs(work.lat-pose.lat) > 57;
    const pull = previous || (returning && pose.focus > 0) || (pose.zoom > 1.7 && distant)
      ? min(distant ? .9 : 1.24, min(size.openHeight,size.openWidth)*.49/size.base) : 0;
    const alreadyOpen = previous && sheet.classList.contains('open');
    if (!previous) setMode('detail');
    selected = i;
    directVisit = !viewer.open;
    discovery.reset();
    $('reset-site').hidden=$('orbit-help').hidden=true;
    pageIndex = 0;
    clearLanding();
    if (inRealm()) {
      sheet.classList.remove('open');
      sheet.inert = true;
      orbitSite = { turn:0,pitch:0,distance:1 };
    }
    // The arrival uses the whole viewport. Only a request for details
    // reframes a landmark, independently of the geographic pin camera.
    if (previous && inRealm() !== !!pose.shot?.model) {
      sheet.classList.remove('open');
      sheet.inert = true;
    }
    size.openWidth = env.width-(inRealm() || size.bottom ? 0 : sheet.offsetWidth);
    size.openHeight = env.height-(inRealm() || !size.bottom ? 0 : sheet.offsetHeight);
    size.focus = max(size.openWidth,size.openHeight)*4.42/size.base;
    const theme = AtlasJourney.mood(work);
    const shot = { id:work.id, altitude:work.altitude ?? world.altitude(work.id),
      type:theme.type, tint:theme.tint, model:inRealm(), start:performance.now(),
      wait:pull?1370:1080, instant:viewer.open||still, orbit:orbitSite };
    fadeClimate(.36);
    climate = { ...theme, lat:work.lat, lon:work.lon, delay:pull ? .55 : .42,
      quiet:still || viewer.open };
    body.dataset.weather = theme.kind;
    body.style.setProperty('--scene-rgb',theme.rgb.join(' '));
    world.request(shot.model ? work.id : null);
    world.local(work);
    catalog(false);
    clearHighlight();
    refreshArticle(alreadyOpen);
    if (!alreadyOpen) sheet.classList.remove('open');
    const duration = viewer.open ? 500 : 2400;
    if (still) {atlasSound.ambience(theme.kind,work.id);atlasSound.cue('pick','point');}
    else {
      atlasSound.fly(true,theme.kind,duration/1000,work.id);
      if (!viewer.open) atlasSound.dive(work.id);
    }
    if (!still && !previous && !viewer.open) {
      pins[i].classList.remove('pulse');
      void pins[i].offsetWidth;
      pins[i].classList.add('pulse');
    }
    fly({ ...home, lon:work.lon, lat:work.lat, zoom:size.focus, side:1, focus:1, shot },
      duration,'visit',pull);
  }
  function clearLanding() {
    hideSite();
    landing.inert = true;
    landing.classList.remove('arrived');
    body.classList.remove('in-realm');
    landmark.hidden=true;
    landmark.setAttribute('aria-expanded','false');
    panelMoving=false;
  }
  let panelMoving=false, returnFocus=landing;
  sheet.addEventListener('transitionend',e=>{
    if(e.target===sheet && e.propertyName==='transform')panelMoving=false;
  });
  function info(show,source=landing) {
    if (!inRealm() || mode !== 'detail' || viewer.open || show===inPanel() ||
        !landing.classList.contains('arrived')) return;
    if (show) { discovery.reset(); returnFocus=source; hideSite(); }
    atlasSound.cue(show ? 'read' : 'put','panel');
    landing.inert = show;
    sheet.inert = !show;
    panelMoving=!still;
    sheet.classList.toggle('open',show);
    landmark.hidden=show;
    landmark.setAttribute('aria-expanded',String(show));
    $('orbit-help').hidden=true;
    if (show) {
      if (!path) { directVisit=true; registerLanding(); }
      refreshArticle();
      markVisited();
    }
    if(still)paint(performance.now(),false);
    (show?sheet:returnFocus).focus({ preventScroll:true });
  }
  // The button follows the projected outline, so a tap in the hills cannot
  // trigger the panel and a drag can start directly on the building.
  function outline(points) {
    const half=list=>{
      const edge=[];
      for (const p of list) {
        while (edge.length>=2) {
          const a=edge[edge.length-2], b=edge[edge.length-1];
          if ((b.x-a.x)*(p.y-a.y)>(b.y-a.y)*(p.x-a.x)) break;
          edge.pop();
        }
        edge.push(p);
      }
      edge.pop();
      return edge;
    };
    points.sort((a,b)=>a.x-b.x || a.y-b.y);
    return half(points).concat(half(points.reverse()));
  }
  function frameLandmark(camera) {
    const item=env.models.find(model=>model.id===works[selected].id);
    if (!item) return;
    const points=AtlasLandmarks.projectSite(camera,env,item);
    if (!points.length) return;
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
    let left=min(...xs),top=min(...ys),w=max(...xs)-left,h=max(...ys)-top;
    const open=inPanel();
    let t=open?1:0;
    // Use the actual moving edge, including an interrupted slide or resize.
    if (panelMoving && !still) {
      const edge=sheet.getBoundingClientRect();
      t=clamp((size.bottom ? env.height-edge.top : env.width-edge.left)/size.panel);
    }
    if (t>0) {
      const width=env.width-(size.bottom?0:size.panel);
      const height=env.height-(size.bottom?size.panel:0);
      const fraction=item.id===6 ? .84 : .74;
      const fit=min(1.2,width*fraction/w,height*.65/h);
      const scale=mix(1,fit,t);
      const x=mix(left+w/2,width*.5,t),y=mix(top+h/2,height*.47,t);
      // Offset the principal point of the whole scene. The saved orbit and
      // lens are untouched, so closing retraces the exact same view.
      const offsetX=x-(left+w/2)*scale,offsetY=y-(top+h/2)*scale;
      camera.x=camera.frameX=camera.x*scale+offsetX;
      camera.y=camera.frameY=camera.y*scale+offsetY;
      if (camera.view) camera.view.lens*=scale;
      else camera.r*=scale;
      item.x=item.x*scale+offsetX;
      item.y=item.y*scale+offsetY;
      item.framing=scale;
      if (open) return;
      for (const p of points) {
        p.x=p.x*scale+offsetX;
        p.y=p.y*scale+offsetY;
      }
      w*=scale; h*=scale; left=x-w/2; top=y-h/2;
    }
    if (open) return;
    const pad=coarsePointer.matches?9:4;
    const shape=outline(points).map(p=>
      Math.round((p.x-left)*(1+2*pad/w))+'px '+Math.round((p.y-top)*(1+2*pad/h))+'px');
    const placement=[Math.round(left-pad),Math.round(top-pad),Math.round(w),Math.round(h),pad,...shape].join(';');
    if (!landmark.hidden && landmark.placement===placement) return;
    landmark.placement=placement;
    const style=landmark.style;
    style.width=Math.round(w+2*pad)+'px';
    style.height=Math.round(h+2*pad)+'px';
    style.transform='translate('+Math.round(left-pad)+'px,'+Math.round(top-pad)+'px)';
    style.clipPath='polygon('+shape.join(',')+')';
    landmark.hidden=false;
  }
  function revealSheet() {
    if (mode !== 'detail' || inPanel()) return;
    if (inRealm()) {
      if (landing.classList.contains('arrived')) return;
      body.classList.add('in-realm');
      landing.classList.add('arrived');
      atlasSound.arrive(works[selected].id);
      landing.inert = false;
      registerLanding();
      if (!viewer.open) {
        landing.tabIndex = -1;
        landing.focus({ preventScroll:true });
      }
      return;
    }
    sheet.classList.add('open');
    atlasSound.arrive(works[selected].id);
    sheet.inert = false;
    markVisited();
    if (!viewer.open) sheet.focus({ preventScroll:true });
  }
  function back(record = true) {
    if (mode !== 'detail') return;
    if (record && returnTo('#earth')) return;
    const last = selected;
    selected = -1;
    setMode('orbit');
    shotStart = performance.now()-1400;
    world.request(null);
    atlasSound.fly(false,'',1.42);
    atlasSound.travel('lift');
    fly(anchor,1420,'back');
    if (document.activeElement === body || sheet.contains(document.activeElement) || landing.contains(document.activeElement)) {
      $('menu-open').focus({ preventScroll:true });
    }
    if (still && pins[last].classList.contains('on')) pins[last].focus({ preventScroll:true });
  }

  function catalog(open, group = null) {
    if (open && mode !== 'orbit') return;
    if (open && (group || folder.dataset.group)) {
      folder.dataset.group = group ? 'nearby' : '';
      entries.forEach((entry,i) => { entry.hidden = !!group && !group.has(i); });
      folder.querySelector('.catalog-head span').textContent = group
        ? translated('此处作品','Works here') : translated('作品目录','Works');
      $('catalog-count').textContent = group ? pad(group.size) : '01 — '+pad(works.length);
    }
    if (catalogOpen !== open && mode === 'orbit') atlasSound.cue(open ? 'open' : 'fold');
    if (!open && catalogOpen) clearHighlight();
    catalogOpen = open;
    setQuick(open,open);

    folder.inert = !open;
    folder.classList.toggle('open',open);
    $('catalog-toggle').setAttribute('aria-expanded',String(open));
    if (open) {
      dismissHint();
      stopDrift();
      $('work-list').scrollTop = 0;
      let order=0;
      for(const entry of entries) {
        if(entry.hidden) continue;
        entry.style.setProperty('--order',Math.min(order++,6));
        const image=entry.querySelector('img');
        if(!image.hasAttribute('src')) image.src=image.dataset.source;
      }
      $('catalog-count').textContent=translated(order+' 组',String(order));
      if (document.activeElement?.matches(':focus-visible')) {
        entries.find(entry => !entry.hidden).focus({preventScroll:true});
      }
    }
  }
  function clearHighlight() {
    discovery.forecast(null);

    hovering = -1;
    for (const pin of pins) pin.classList.remove('lit');
  }
  function highlight(i) {
    clearHighlight();
    if (mode !== 'orbit' || touches.size || pinLayer.inert) return;
    hovering = i;
    pins[i].classList.add('lit');
    stopDrift(1200);

  }

  // Group nearby markers in screen space. A group always lives on one of its
  // real geographic anchors. Zooming or rotating never offsets any coordinates.
  const starRoot = new Int16Array(works.length).fill(-1);
  const previousRoot = new Int16Array(works.length);
  const starCount = new Uint16Array(works.length);
  const starWarm = new Uint8Array(works.length);
  function starDistance(i,j) {
    const p = pinCenters[i], q = pinCenters[j];
    const dx = p.x-q.x, dy = p.y-q.y;
    return dx*dx + dy*dy;
  }
  function regionTitle(work) {
    return (work.landing?.region ?? work.score)?.[language] || '';
  }
  function labelStar(i) {
    const pin = pins[i], n = starCount[i];
    const cluster = n > 1 && !pin.classList.contains('tracing');
    const name = cluster ? translated('此处 '+n+' 组作品',n+' works here') : regionTitle(works[i]);
    pin.querySelector('b').textContent = name;
    pin.querySelector('em').textContent = cluster ? String(n) : '';
    pin.setAttribute('aria-label',cluster ? translated('展开，','Show ')+name : pin.starLabel);
  }
  let hadStars = false;
  function layoutStars(any) {
    // Once the final point has faded, landing frames have no marker work.
    if (!any && !hadStars) return;
    hadStars = any;
    previousRoot.set(starRoot);
    starRoot.fill(-1);
    starCount.fill(0);
    starWarm.fill(0);
    const n = pins.length;
    const lead = tourStep >= 0 ? pins.findIndex(pin => pin.classList.contains('tracing')) : hovering;
    // Pick non-overlapping anchors first; grouping connected chains alone could
    // collapse several distant places into a single point on narrow screens.
    for (let k = -1; k < n; k++) {
      const i = k < 0 ? lead : k;
      if ((k >= 0 && i === lead) || !pinCenters[i]) continue;
      starRoot[i] = i;
      for (let j = 0; j < n; j++) {
        if (j === i || starRoot[j] !== j) continue;
        // A small dead band keeps near-threshold clusters stable while drifting.
        const radius = previousRoot[i] === j ? 48 : 44;
        if (starDistance(i,j) < radius*radius) {
          starRoot[i] = -1;
          break;
        }
      }
    }
    for (let i = 0; i < n; i++) {
      if (!pinCenters[i]) continue;
      if (starRoot[i] < 0) {
        // Assign only to the nearest visible anchor. Coincident works stay together.
        let distance = Infinity;
        for (let j = 0; j < n; j++) {
          if (starRoot[j] !== j) continue;
          const d = starDistance(i,j);
          if (d < distance) { distance = d; starRoot[i] = j; }
        }
      }
      const head = starRoot[i];
      starCount[head]++;
      if (pins[i].classList.contains('seen') || pins[i].classList.contains('visited')) starWarm[head] = 1;
      if (head !== i) pinCenters[i] = null;
    }
    for (let i = 0; i < n; i++) {
      const pin = pins[i], active = !!pinCenters[i], size = starCount[i];
      if (previousRoot[i] !== starRoot[i]) {
        pin.classList.toggle('star-member',starRoot[i] >= 0 && !active);
        pin.classList.toggle('on',active);
        pin.disabled = !active;
        pin.tabIndex = active ? 0 : -1;
      }
      const tracing = pin.classList.contains('tracing');
      if (pin.starSize !== size || pin.starTrace !== tracing) {
        pin.starSize = size;
        pin.starTrace = tracing;
        pin.classList.toggle('star-cluster',size > 1);
        pin.dataset.group = size > 1 ? String(size) : '';
        labelStar(i);
      }
      pin.classList.toggle('star-warm',!!starWarm[i]);
    }
  }
  // Resolve only within the rendered hit discs, allowing for rounded event coordinates.
  function nearestPin(e) {
    let index = -1, distance = 24*24;
    for (let i = 0; i < pinCenters.length; i++) {
      const p = pinCenters[i];
      if (!p) continue;
      const dx = e.clientX-p.x, dy = e.clientY-p.y, d = dx*dx+dy*dy;
      if (d < distance) { distance = d; index = i; }
    }
    return index;
  }
  function hoverPin(e) {
    if (e.pointerType !== 'mouse' || touches.size || mode !== 'orbit') return;
    const i = nearestPin(e);
    if (i >= 0 && i !== hovering) { highlight(i); }
  }
  function choosePin(i) {
    if (!pinCenters[i] || pinLayer.inert) return;
    if (starCount[i] > 1) {
      const group = new Set();
      starRoot.forEach((head,k) => { if (head === i) group.add(k); });
      catalog(true,group);
    } else visit(i);
  }
  pinLayer.addEventListener('pointerover',hoverPin);
  pinLayer.addEventListener('pointermove',hoverPin);
  pinLayer.addEventListener('pointerleave',clearHighlight);
  for (const [i,work] of works.entries()) {
    const pin = document.createElement('button');
    pin.className = 'pin';
    pin.disabled = true;
    pin.tabIndex = -1;
    pin.dataset.id = work.id;
    pin.style.setProperty('--weather','rgb('+AtlasJourney.mood(work).rgb.join(' ')+')');
    pin.style.setProperty('--delay',(-i*.74)+'s');
    pin.style.setProperty('--breath',(3.75+(i*13%8)*.23)+'s');
    pin.innerHTML = '<span class="pin-mark" aria-hidden="true"><i></i><em></em></span><b></b>';
    pin.onfocus = () => { if (pin.matches(':focus-visible')) highlight(i); };
    pin.onblur = () => { if (hovering === i) clearHighlight(); };
    pin.onclick = e => {
      if (mode === 'orbit' && catalogOpen) { catalog(false); return; }
      if (pinLayer.inert || (e.detail && performance.now()-lastMove < 180) || !pin.classList.contains('on')) return;
      if (mode === 'detail' && selected === i) showViewer();
      else if (mode === 'orbit') choosePin(e.detail ? nearestPin(e) : i);
    };
    pins.push(pin);
    pinLayer.append(pin);
    const item = document.createElement('button');
    item.innerHTML = '<img alt="" decoding="async" width="60" height="43"><span></span><small></small><svg class="orbit-icon" aria-hidden="true"><use href="#ico-right"/></svg>';
    const thumbnail=item.querySelector('img');
    thumbnail.dataset.source='images/thumb-'+work.frames[0]+'.webp';
    thumbnail.onerror=()=>{ thumbnail.hidden=true; };
    item.onpointerenter = e => { if(e.pointerType==='mouse'){ highlight(i); } };
    item.onpointerleave = clearHighlight;
    item.onfocus = () => { if(item.matches(':focus-visible')) highlight(i); };
    item.onblur = clearHighlight;
    item.onclick = () => visit(i);
    $('work-list').append(item);
    entries.push(item);
  }
  const trail = AtlasTrail.create(works,syncJourney);
  const byId = new Map(works.map((work,i)=>[work.id,i]));
  const workFor = id => works[byId.get(id)];
  let beforeBook, historyTab=false, tourTimer, tourStep=-1, pendingAction='';
  const book = farewell, confirmBox = book.querySelector('form');
  function syncJourney() {
    const route = new Set(trail.current), history=trail.history, viewed=trail.viewed;
    const lit = [...route].filter(id=>viewed.has(id)).length;

    $('trip-meter').textContent = translated('已点亮 '+lit+' 个世界',lit+' lit');
    $('menu-journey').disabled = !(history.length || viewed.size);
    $('progress-count').textContent = route.size+' / '+works.length;
    $('menu-journey').setAttribute('aria-label',translated('回望旅程，已探索 '+route.size+' 个世界','Your journey, '+route.size+' visited'));
    works.forEach((work,i)=>{
      const here=route.has(work.id), seen=here && viewed.has(work.id);
      for (const item of [pins[i],entries[i]]) {
        item.classList.toggle('seen',seen);
        item.classList.toggle('visited',here && !seen);
      }
      const suffix=seen ? translated('，已点亮',', illuminated') : here ? translated('，已抵达',', visited') : '';
      entries[i].setAttribute('aria-label',work.name[language]+suffix);
      pins[i].starLabel = regionTitle(work)+translated('，查看作品 · ',', view work · ')+work.name[language]+suffix;
      labelStar(i);
    });
    if (book.open) renderBook();
  }
  function markVisited() {
    if (document.hidden || (!viewer.open && (mode !== 'detail' || !inPanel()))) return;
    const image = viewer.open ? $('original') : $('plate-photo');
    const active = viewer.open ? allFrames[film.index] : { i:selected, n:pageIndex };
    const work = works[active.i];
    const key = work.frames[active.n];
    const expected = viewer.open ? original(work,active.n) : photo(key);
    if (image.complete && image.naturalWidth && image.dataset.frameSource===expected &&
        image.style.visibility!=='hidden') {
      if (viewer.open) rememberFrame(key);
      trail.view(work.id);
    }
  }
  // Only explicit navigation can initiate a landing. Viewer paging calls
  // visit with the viewer open, even when the camera finishes after close.
  let directVisit=false, noticeTimer;
  function notice(text) {
    clearTimeout(noticeTimer);
    $('visit-notice').textContent=text;
    $('visit-notice').hidden=false;
    noticeTimer=setTimeout(()=>{ $('visit-notice').hidden=true; },3200);
  }
  function registerLanding() {
    if (mode!=='detail' || selected<0 || document.hidden || viewer.open) return;
    if (directVisit && (landing.classList.contains('arrived') || (!path && inPanel()))) {
      directVisit=false;
      trail.arrive(works[selected].id);
      if (!trail.durable && !saved('yx-warned')) {
        notice($('book-warning').textContent);
        save('yx-warned','1');
      }
      if (inRealm() && !saved('yx-site-help-24') && !siteShown()) {
        save('yx-site-help-24','1');
        const hint=$('orbit-help');
        hint.hidden=false;
        clearTimeout(hint.timer);
        hint.timer=setTimeout(()=>{hint.hidden=true;},3900);
      }
    }
    markVisited();
  }
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden) { registerLanding(); markVisited(); }
  });
  function currentBook() { return historyTab ? trail.history : trail.current; }
  function stopTour() {
    clearTimeout(tourTimer);
    tourStep=-1;
    for (const pin of pins) pin.classList.remove('tracing');
    book.querySelectorAll('.tracing').forEach(row=>row.classList.remove('tracing'));
    $('book-play').querySelector('span').textContent=translated('循迹','Replay');
  }
  function turnPage(all) {
    historyTab=all;
    renderBook();
    book.querySelector('.book-scroll').scrollTop=0;
  }
  function renderBook() {
    stopTour();
    const ids=currentBook(), viewed=trail.viewed;
    $('book-current').setAttribute('aria-pressed',String(!historyTab));
    $('book-all').setAttribute('aria-pressed',String(historyTab));
    $('book-play').hidden=!ids.length || still;
    $('book-restart').disabled=!trail.current.length;
    $('book-warning').hidden=trail.durable;
    $('book-key').hidden=!ids.length || historyTab || ids.every(id=>viewed.has(id));
    const lit=ids.filter(id=>viewed.has(id)).length;
    $('book-summary').textContent=ids.length ?
      translated('已抵达 '+ids.length+' 处　·　已点亮 '+lit+' 个世界',
        ids.length+' visited　·　'+lit+' illuminated') :
      translated('从地球上选择一处光点，留下第一枚足迹。','Choose a point on Earth to begin.');
    const list=$('book-list');
    list.replaceChildren();
    function appendRoute(route,heading,trip=0) {
      if (heading) {
        const h=document.createElement('h3');
        h.textContent=heading;
        list.append(h);
      }
      route.forEach((id,n)=>{
        const w=workFor(id), row=document.createElement('button');
        row.className='book-entry';
        row.dataset.world=id;
        row.dataset.trip=trip;
        row.innerHTML='<small></small><img alt="" loading="lazy"><span><strong></strong><em></em></span><svg aria-hidden="true"><use href="#spark"/></svg>';
        row.querySelector('small').textContent=pad(n+1);
        row.querySelector('img').src='images/thumb-'+w.frames[0]+'.webp';
        row.querySelector('strong').textContent=w.name[language];
        row.querySelector('em').textContent=(w.landing?.place ?? w.origin?.place ?? w.name)[language];
        row.classList.toggle('illuminated',viewed.has(id));
        row.setAttribute('aria-label',w.name[language]+translated(viewed.has(id)?'，已点亮':'，已抵达',viewed.has(id)?', illuminated':', visited'));
        row.onclick=()=>{book.close();visit(byId.get(id));};
        list.append(row);
      });
    }
    if (historyTab) {
      const seenOnly=[...viewed].filter(id=>!ids.includes(id));
      if (seenOnly.length) {
        appendRoute(seenOnly,translated('已欣赏的作品','Art viewed without a visit'));
        if (!ids.length) $('book-summary').textContent=translated('已欣赏 '+seenOnly.length+' 组作品，还未抵达地标。',seenOnly.length+' series viewed. No landmarks visited yet.');
      }
      const trips=trail.past;
      if (trail.current.length) appendRoute(trail.current,translated('本次旅程','This trip'),trips.length);
      for (let i=trips.length-1;i>=0;i--) appendRoute(trips[i],translated('旅程 ','Trip ')+pad(i+1),i);
    } else appendRoute(ids);
  }
  $('book-current').onclick=()=>turnPage(false);
  $('book-all').onclick=()=>turnPage(true);
  $('book-play').onclick=()=>{
    if (tourStep>=0) {stopTour();return;}
    // Follow the visible trip sections from oldest to newest, including
    // repeated stops in separate trips. History totals count distinct places.
    const rows=[...book.querySelectorAll('.book-entry')];
    if (historyTab) {
      for (let i=rows.length-1;i>=0;i--) if (!ids.includes(Number(rows[i].dataset.world))) rows.splice(i,1);
      rows.sort((a,b)=>Number(a.dataset.trip)-Number(b.dataset.trip));
    }
    function next() {
      const index=tourStep+1;
      stopTour();
      if (!book.open || index>=rows.length || still) return;
      tourStep=index;
      const row=rows[index], id=Number(row.dataset.world), w=workFor(id);
      $('book-play').querySelector('span').textContent=translated('停止','Stop');
      row.classList.add('tracing');
      row.scrollIntoView({block:'nearest',behavior:'smooth'});
      pins[byId.get(id)].classList.add('tracing');
      fly({...home,lon:w.lon,lat:w.lat,zoom:.94},1330,'trace');
      tourTimer=setTimeout(next,2580);
    }
    next();
  };
  $('replay').onclick=()=>{
    if (mode!=='orbit' || book.open) return;
    if (path?.kind==='back') advance(1);
    beforeBook={...pose};
    clearHighlight();
    dismissHint();
    book.showModal();
    body.classList.add('finale');
    turnPage(!trail.current.length);
    const first=workFor(currentBook()[0]);
    fly({...home,zoom:.91,lon:first?.lon ?? beforeBook.lon,lat:first?.lat ?? beforeBook.lat},840,'trace');
    atlasSound.cue('open','panel');
  };
  function requestAction(action) {
    stopTour();
    pendingAction=action;
    const clear=action==='clear';
    $('book-question').textContent=clear ?
      translated('清除本机全部旅程与观看记录？此操作无法撤销。','Delete all trips and viewing history on this device? This cannot be undone.') :
      translated('开启新旅程？本次足迹会保留在历史中。','Start another trip? This route will remain in your history.');
    $('book-confirm').textContent=clear ? translated('确认清除','Delete all') : translated('重新出发','Start');
    for (const sibling of confirmBox.parentElement.children) if (sibling!==confirmBox) sibling.inert=true;
    confirmBox.hidden=false;
    $('book-cancel').focus();
  }
  $('book-restart').onclick=()=>requestAction('restart');
  $('book-clear').onclick=()=>requestAction('clear');
  function dismissAction() {
    for (const sibling of confirmBox.parentElement.children) sibling.inert=false;
    confirmBox.hidden=true;
    if (pendingAction) $('book-'+pendingAction).focus({preventScroll:true});
    pendingAction='';
  }
  $('book-cancel').onclick=dismissAction;
  confirmBox.onsubmit=e=>{
    e.preventDefault();
    if (!pendingAction) return;
    const clearing=pendingAction==='clear';
    if (clearing) { clearResume(); trail.clear(); } else trail.restart();
    book.close();
    notice(clearing ? translated('已清除本机记录','Local history cleared') : translated('新旅程已开始','A new journey begins'));
  };
  book.oncancel=e=>{ if (pendingAction) {e.preventDefault();dismissAction();} };
  $('return-earth').onclick=()=>book.close();
  book.onclose=()=>{
    stopTour();
    dismissAction();
    body.classList.remove('finale');
    if (mode==='orbit') {
      fly(beforeBook,790,'resume');
      $('menu-open').focus({preventScroll:true});
    }
  };

  function markPins(camera,now) {
    // Follow the rendered camera, including wheel easing, pinches and return flights.
    // Blend from a bare globe through the home view to the closest inspection scale.
    const t = clamp((camera.zoom-minZoom)/(maxZoom-minZoom));
    const tracked = camera.shot?.model && (mode==='detail'||camera.focus>.02);
    const distance = clamp((camera.zoom-minZoom)/(home.zoom-minZoom));
    const near = Math.log(max(1,min(camera.zoom,maxZoom)/home.zoom))/Math.log(maxZoom/home.zoom);
    const orbitAlpha = .82*smooth(distance)+.18*near;
    const alpha = (mode==='orbit' ? orbitAlpha : t/(.04+.96*t)) *
      (tracked ? 1-segment(camera.focus,.2,AtlasLandmarks.pinFadeEnd) : 1);
    if (alpha !== lastPinAlpha) {
      lastPinAlpha = alpha;
      pinLayer.style.setProperty('--pin-alpha',alpha.toFixed(4));
      pinLayer.inert = mode === 'intro' || alpha < pinHitThreshold;
      if (pinLayer.inert && hovering >= 0) clearHighlight();
    }
    if (!hadStars && !alpha && mode==='detail' && landing.classList.contains('arrived')) return;
    let any = false;
    for (const [i,pin] of pins.entries()) {
      const work = works[i];
      const height = world.renderer === 'webgl2' ? work.altitude ?? world.altitude(work.id) : 0;
      const p = AtlasPlanet.project(camera,work.lat,work.lon,height);
      const chosen = selected === i;
      const active = alpha > 0 && mode !== 'intro' && p.depth > .025 && p.x >= 8 && p.x <= env.width-8 &&
        p.y >= 8 && p.y < env.height-8 &&
        (mode === 'detail' ? chosen : camera.focus < .24 && now > shotStart + (still ? 0 : min(i,12)*81));
      pinCenters[i] = active ? p : null;
      pin.classList.toggle('selected',chosen);
      if (active || (mode !== 'intro' && p.depth > 0)) {
        pin.style.transform = 'translate3d('+p.x.toFixed(2)+'px,'+p.y.toFixed(2)+'px,0)';
        pin.classList.toggle('flip',p.x > env.width/2);
      }
      any ||= active;
    }
    layoutStars(any);
    if(hovering>=0&&any&&mode==='orbit'&&!pinLayer.inert){
      const el=catalogOpen?entries[hovering]:pins[hovering];
      const r=el.getBoundingClientRect();
      if(r.width)discovery.forecast(works[hovering].id,{x:r.left+r.width*.5,y:r.top+r.height*.5},performance.now());
    }

  }

  // Only the current frame owns its feedback. A retry never changes the work.
  function loadPicture(image,src,alt,retry = false) {
    image.alt = alt;
    if (!retry && image.dataset.frameSource === src && (!image.complete || image.naturalWidth)) return;
    const full = image.id === 'original';
    const state = $(full ? 'frame-state' : 'plate-state');
    clearTimeout(image.waiting);
    image.style.visibility = 'hidden';
    state.hidden = true;
    state.classList.remove('failed');
    image.waiting = setTimeout(() => {
      state.textContent = translated('正在载入画面…','Loading image…');
      state.hidden = false;
    },380);
    image.onload = () => {
      clearTimeout(image.waiting);
      state.hidden = true;
      image.style.visibility = '';
      if (full) {
        boundZoom();
        if (viewer.open && !viewer.classList.contains('resting')) wakeViewer();
      }
      markVisited();
    };
    image.onerror = () => {
      if(image.preview) {
        clearTimeout(image.upgradeTimer);
        image.preview = null;
        image.src = src;
        return;
      }
      clearTimeout(image.waiting);
      state.classList.add('failed');
      state.hidden = false;
      const message = document.createElement('span');
      message.textContent = translated('这幅图未能载入','Image unavailable');
      const again = document.createElement('button'), next = document.createElement('button');
      again.textContent = translated('重试','Retry');
      again.onclick = () => {
        loadPicture(image,src,alt,true);
        if (full) {
          const {i,key}=allFrames[film.index];
          motion?.open(AtlasMotion.packURL(key,works[i].motion),!!language,still);
        }
        $(full ? 'viewer-close' : 'enlarge').focus({preventScroll:true});
      };
      next.textContent = translated('下一幅','Next image');
      next.onclick = () => {
        if (full) drawFrame(1);
        else if (pageIndex+1 < works[selected].frames.length) {
          pageIndex++;
          refreshArticle();
        } else visit(indexOf(selected+1));
      };
      state.replaceChildren(message,again,next);
      if (full) {
        motion?.close();
        wakeViewer();
      }
    };
    // Some WebKit versions retain a failed response for the same URL.
    image.dataset.frameSource = src;
    // Keep the logical plate URL for resume and visitation, including the first paint.
    clearTimeout(image.upgradeTimer);
    image.underlay?.remove();
    image.underlay=null;
    image.preview = !retry &&
      src.startsWith('images/plate-') ? {src} : null;
    image.decoding = 'async';
    image.src = image.preview ? src.replace('images/plate-','images/thumb-') :
      retry ? src+'?retry='+Date.now() : src;
    if(image.preview) image.upgradeTimer=setTimeout(()=>upgradePlate(image),170);
    if(full)YXRes.adjacent(src);
  }
  window.addEventListener('yx-ready',()=> {
    const img=$(viewer.open?'original':'plate-photo');
    if(img?.preview)upgradePlate(img);
  });
  function refreshArticle(animate = false) {
    if (selected < 0) return;
    const work = works[selected];
    landing.classList.toggle('has-location',!!work.landing);
    $('site-place').textContent = (work.landing?.place ?? work.name)[language];
    landmark.setAttribute('aria-label',translated('查看作品资料 · ','View details · ')+work.name[language]);
    const help=$('orbit-help');
    const tips={
      1:['点击星芒唤起环山暴风雪 · 拖动环顾','Tap the glint for a blizzard · Drag to orbit'],
      4:['点击台阶或门廊落雷 · 拖动环顾','Tap steps or doorway for lightning · Drag to orbit'],
      5:['点击台阶唤起潮声与飞鸥 · 拖动环顾','Tap the steps for gulls and waves · Drag to orbit'],
      13:['轻点王座靠背的星芒，开启庆典 · 再点结束','Tap the star on the throne to celebrate · Tap again to end'],
      12:['轻点桥上星芒，唤起桥下流水 · 拖动环顾','Tap the glint for wind and water · Drag to orbit'],
      11:['轻点正中星芒，切换莲花与遗迹的形态 · 拖动环顾','Tap the glint to open or close the lotuses and ruins · Drag to orbit'],
      10:['点击吊桥星芒收放桥面 · 拖动环顾','Tap the glint to lower or raise the drawbridge · Drag to orbit'],
      6:['点击门牌星芒燃起大火 · 拖动环顾','Tap the crest to ignite the dome · Drag to orbit'],
      7:['点击台阶逐排点火 · 拖动环顾','Tap steps to light each row · Drag to orbit'],
      8:['点击台阶唤起沙暴 · 拖动环顾','Tap steps for a sandstorm · Drag to orbit'],
      9:['点击彩窗星芒鸣钟 · 拖动环顾','Tap the rose window to ring the bell · Drag to orbit']
    };
    help.textContent=tips[work.id]?.[language]??translated(help.dataset.zh,help.dataset.en);
    $('realm-score').textContent = regionTitle(work);

    $('site-language').textContent = translated('English','中文');
    frameLight(work.frames[pageIndex]);
    $('folio').textContent = pad(selected+1);
    const [w,h] = work.sizes?.[pageIndex] || [4700,2000];
    $('enlarge').style.setProperty('--photo-ratio',w/h);
    $('work-name').textContent = work.name[language];
    const place = $('work-place');
    place.hidden = !work.origin;
    place.replaceChildren();
    if (work.origin) {
      const labels = {
        birth: translated('诞生地','Birthplace'), origin: translated('传说发源地','Origin of the legend'),
        civilization: translated('文明发源地','Civilization'), site: translated('历史遗址','Historical site'),
        region: translated('传说地域','Region of the legend'), symbolic: translated('象征地点','Symbolic location')
      };
      const kind = document.createElement('span');
      kind.textContent = labels[work.origin.kind]+'　/　';
      place.append(kind,work.origin.place[language]);
    }
    const copy = work.text[language];
    const split = work.breakAfter ? copy.indexOf(work.breakAfter) : -1;
    if (split < 0) $('work-text').textContent = copy;
    else {
      const end = split + work.breakAfter.length;
      $('work-text').replaceChildren(copy.slice(0,end),document.createElement('br'),copy.slice(end));
    }
    if (!inRealm() || inPanel()) loadPicture($('plate-photo'),photo(work.frames[pageIndex]),describeFrame(work,pageIndex,language));
    $('plate-pages').replaceChildren();
    if (work.frames.length > 1) {
      work.frames.forEach((key,i) => {
        const page = document.createElement('button');
        page.setAttribute('aria-label',translated('画面 ','Image ')+(i+1));
        page.setAttribute('aria-pressed',String(i === pageIndex));
        page.textContent = pad(i+1);
        page.onclick = () => {
          if (pageIndex !== i) atlasSound.cue(i>pageIndex ? 'next' : 'prev','frame');
          pageIndex = i;
          refreshArticle();
          $('plate-pages').children[i].focus({preventScroll:true});
        };
        $('plate-pages').append(page);
      });
    }
    $('sheet-body').scrollTop = 0;
    $('article').scrollTop = 0;
    if (animate && !still) {
      $('article').classList.remove('reveal');
      void $('article').offsetWidth;
      $('article').classList.add('reveal');
    }
  }

  const film = { index:0, scale:1, x:0, y:0, pointers:new Map() };
  let sleepTimer, scaleTimer, lastTouch = null;
  function wakeViewer() {
    clearTimeout(sleepTimer);
    viewer.classList.remove('resting');
    // Start the idle timer only once the frame is visible. If a slow image
    // arrives after this call, its load handler will start the timer.
    if (!viewer.open || $('frame-state').classList.contains('failed') ||
        !$('original').complete || !$('original').naturalWidth) return;
    sleepTimer = setTimeout(() => {
      if (viewer.open && !film.pointers.size && scrubbing===null && !viewer.querySelector('button:focus-visible')) {
        viewer.classList.add('resting');
      }
    },3650);
  }
  viewer.addEventListener('pointermove',e => { if (e.pointerType === 'mouse') wakeViewer(); });
  viewer.addEventListener('focusin',e => { if (e.target.closest('button')) wakeViewer(); });
  viewer.addEventListener('keydown',wakeViewer);
  viewer.addEventListener('click',e => { if (e.target.closest('button')) wakeViewer(); });
  async function upgradePlate(image) {
    const shot=image.preview, full=image.id==='original';
    if(!shot || shot.pending || (full ? !viewer.open : (viewer.open || !inPanel()))) return;
    const zoomed=full && film.scale>1;
    if(!zoomed && !full && env.width<env.height && env.width*(devicePixelRatio||1)<=940)return;
    if(!await YXRes.allow(shot.src)||image.preview!==shot||!image.isConnected||shot.pending)return;
    if(full && !viewer.open)return;
    const next=new Image();
    shot.pending=true;
    next.decoding='async';
    next.src=shot.src;
    next.decode().then(async ()=>{
      if(image.preview!==shot)return;
      // Let the zoom transition finish on the small image. Never blank that layer
      // while WebView uploads the large texture, even after decode() resolved.
      if(full && film.transition?.playState==='running') await film.transition.finished.catch(()=>{});
      if(image.preview!==shot)return;
      shot.pending=false;
      if(full && !viewer.open)return;
      if(!image.complete || !image.naturalWidth)return;
      image.preview=null;
      if(!full){image.src=shot.src;return;}
      next.alt=image.alt;
      next.draggable=false;
      next.dataset.frameSource=shot.src;
      next.style.cssText=image.style.cssText;
      next.underlay=image;
      image.removeAttribute('id');
      image.setAttribute('aria-hidden','true');
      image.style.cssText+=';width:100%;height:100%;object-fit:contain;position:absolute;pointer-events:none';
      next.id='original';
      image.after(next);
      markVisited();
      requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
        image.remove();
        next.underlay=null;
      })));
    }).catch(()=>{shot.pending=false;});
  }
  function boundZoom() {
    if(film.scale>1) upgradePlate($('original'));
    if (film.scale>1) $('viewer-guide').hidden=true;
    const image = $('original'), width = image.naturalWidth || 1, height = image.naturalHeight || 1;
    const fit = min(env.width/width,env.height/height);
    const dx = max(0,(width*fit*film.scale-env.width)/2);
    const dy = max(0,(height*fit*film.scale-env.height)/2);
    film.x = clamp(film.x,-dx,dx);
    film.y = clamp(film.y,-dy,dy);
    image.style.transform = 'translate3d('+film.x+'px,'+film.y+'px,0) scale('+film.scale+')';
    if(image.underlay)image.underlay.style.transform=image.style.transform;
    motion?.zoom(film.scale>1);
    $('lightbox').classList.toggle('fit-out',film.scale > 1);
    updateLocator(width*fit,height*fit);
    $('fit').querySelector('use').setAttribute('href',film.scale > 1 ? '#minus' : '#plus');
  }
  function resetZoom() {
    film.transition?.cancel();
    film.x = film.y = 0;
    film.scale = 1;
    $('magnification').hidden = true;
    boundZoom();
  }
  function imageZoom(next,x = env.width/2,y = env.height/2) {
    film.transition?.cancel();
    next = clamp(next,1,6);
    const ratio = next/film.scale;
    film.x += (x-env.width/2-film.x)*(1-ratio);
    film.y += (y-env.height/2-film.y)*(1-ratio);
    film.scale = next;
    boundZoom();
    const readout = $('magnification');
    readout.hidden = false;
    readout.textContent = Math.round(next*100)+'%';
    clearTimeout(scaleTimer);
    scaleTimer = setTimeout(() => { readout.hidden = true; },780);
  }
  function drawFrame(step) {
    if (step) atlasSound.cue(step>0 ? 'next' : 'prev','frame',1.27);
    film.index = indexOf(film.index+step,allFrames.length);
    const { key,i,n } = allFrames[film.index];
    if (fromReel) {
      if (reelWork !== i) {
        reelWork = i;
        atlasSound.ambience(works[i].weather.kind,works[i].id);
      }
    } else if (selected !== i || pageIndex !== n) {
      if (selected !== i) {
        visit(i,false);
        remember('#work/'+pad(works[i].id),true);
      }
      pageIndex = n;
      refreshArticle();
    }
    const title = works[i].name[language];
    $('viewer-title').textContent = title;
    loadPicture($('original'),original(works[i],n),describeFrame(works[i],n,language));
    if (viewer.open) markVisited();
    motion?.open(AtlasMotion.packURL(key,works[i].motion),!!language,still);
    lastTouch = null;
    wakeViewer();
    updateFilm(key,i,n);
    const next=allFrames[indexOf(film.index+1,allFrames.length)].i;
    $('next-caption').textContent=next!==i ? translated('下一组 · ','Next · ')+works[next].name[language]+' →' : '';
    const nextLabel=$('next-caption').textContent || translated('下一幅','Next image');
    $('next-frame').setAttribute('aria-label',nextLabel);
    $('next-frame').title=nextLabel;
    resetZoom();
    if (step && !still) {
      const frame = film.index;
      $('original').decode().then(() => {
        if (frame !== film.index || !viewer.open || film.scale !== 1) return;
        film.transition = $('original').animate([
          { opacity:.34, transform:'translateX('+(step*2.2)+'%)' },
          { opacity:1, transform:'none' }
        ], { duration:395, easing:'cubic-bezier(.16,.74,.21,1)' });
      }).catch(() => {});
    }
  }
  function showViewer() {
    if (selected < 0 || viewer.open || (!inPanel() && landing.inert)) return;
    // An explicit watch action from the site also confirms the visitor is here.
    if (!path || directVisit) { directVisit=true; registerLanding(); }
    discovery.reset();
    hideSite();
    film.index = allFrames.findIndex(entry => entry.i === selected && entry.n === pageIndex);
    drawFrame(0);
    viewer.showModal();
    if (env.width<env.height && !saved('yx-wide')) {
      const guide=$('viewer-guide');
      guide.hidden=false;
      save('yx-wide','1');
      setTimeout(()=>{guide.hidden=true;},3900);
    }
    atlasSound.cue('wide','panel',1.13);
    atlasSound.hush(true);
    wakeViewer();
    markVisited();
    if (!inPanel()) {
      if (!still) film.transition = $('original').animate([{opacity:0},{opacity:1}],{duration:460});
      return;
    }
    const plate = $('plate-photo'), box = plate.getBoundingClientRect();
    if (still || !plate.naturalWidth || box.right > env.width + 1 || box.bottom > env.height + 1) return;
    // Match the fitted image in the preview before expanding to the viewport.
    const w = env.width, h = env.height;
    const ratio = min(box.width/plate.naturalWidth,box.height/plate.naturalHeight) /
      min(w/plate.naturalWidth,h/plate.naturalHeight);
    const x = box.x+(box.width-w)/2, y = box.y+(box.height-h)/2;
    const clip = 'inset('+((h-box.height/ratio)/2)+'px '+((w-box.width/ratio)/2)+'px)';
    film.transition = $('original').animate([
      { transform:'translate('+x+'px,'+y+'px) scale('+ratio+')', clipPath:clip },
      { transform:'none', clipPath:'inset(0px 0px)' }
    ],{ duration:670, easing:'cubic-bezier(.65,0,.13,1)' });
  }
  $('enlarge').onclick = showViewer;
  $('prev-work').onclick = () => visit(indexOf(selected-1));
  $('next-work').onclick = () => visit(indexOf(selected+1));
  // Pointer input goes through the stage's tap/drag discriminator below.
  landmark.onclick = e => { if (!e.detail) info(true,landmark); };

  $('lift').onclick = () => inRealm() && inPanel() ? info(false) : back();
  $('before').onclick = $('prev-work').onclick;
  $('after').onclick = $('next-work').onclick;
  $('realm-lang').onclick = () => $('lang').click();
  $('prev-frame').onclick = () => drawFrame(-1);
  $('next-frame').onclick = () => drawFrame(1);
  $('viewer-close').onclick = () => viewer.close();
  viewer.onclose = () => {
    motion?.close();
    closeFilm();
    $('viewer-guide').hidden=true;
    atlasSound.hush(false);
    if (!path || path.kind !== 'visit' || climate?.quiet) atlasSound.cue('narrow','panel');
    clearTimeout(sleepTimer);
    viewer.classList.remove('resting');
    film.transition?.cancel();
    film.pointers.clear();
    film.drag = null;
    if (mode === 'detail') {
      if (path?.kind === 'visit' && climate.quiet) advance(1);
      paint(performance.now(),false);
      (inPanel()?$('enlarge'):landing).focus({ preventScroll:true });
    }
  };
  function toggleZoom(x,y) {
    const image = $('original'), start = image.style.transform;
    imageZoom(film.scale > 1 ? 1 : 2.4,x,y);
    if (!still) film.transition = image.animate([{ transform:start },{ transform:image.style.transform }],
      { duration:320, easing:'cubic-bezier(.19,.78,.17,1)' });
  }
  $('fit').onclick = () => toggleZoom();
  const lightbox = $('lightbox');
  lightbox.addEventListener('wheel',e => {
    e.preventDefault();
    wakeViewer();
    imageZoom(film.scale*exp(-e.deltaY*.0016),e.clientX,e.clientY);
  }, { passive:false });
  function fingers(collection) {
    const [a,b] = [...collection.values()];
    return { x:(a.x+b.x)/2, y:(a.y+b.y)/2, dist:max(1,hypot(a.x-b.x,a.y-b.y)) };
  }
  lightbox.onpointerdown = e => {
    if (e.button !== 0) return;
    lightbox.setPointerCapture(e.pointerId);
    film.pointers.set(e.pointerId,{ x:e.clientX, y:e.clientY });
    if (film.pointers.size > 1) lastTouch = null;
    film.drag = film.pointers.size === 1 ? { x:e.clientX, y:e.clientY } : null;
  };
  lightbox.onpointermove = e => {
    const point = film.pointers.get(e.pointerId);
    if (!point) return;
    if (film.pointers.size > 1) {
      const before = fingers(film.pointers);
      point.x = e.clientX; point.y = e.clientY;
      const after = fingers(film.pointers);
      film.x += after.x-before.x; film.y += after.y-before.y;
      imageZoom(film.scale*after.dist/before.dist,after.x,after.y);
    } else {
      film.x += e.clientX-point.x; film.y += e.clientY-point.y;
      point.x = e.clientX; point.y = e.clientY;
      boundZoom();
    }
  };
  lightbox.onpointerup = e => {
    film.pointers.delete(e.pointerId);
    if (film.drag && !film.pointers.size) {
      const dx = e.clientX-film.drag.x, dy = e.clientY-film.drag.y;
      if (film.scale === 1 && abs(dx) > 50 && abs(dx) > abs(dy)*1.3) drawFrame(dx > 0 ? -1 : 1);
      else if (hypot(dx,dy) < 6) {
        if (e.pointerType === 'touch') {
          const now = performance.now();
          if (lastTouch && now-lastTouch.time < 330 && hypot(e.clientX-lastTouch.x,e.clientY-lastTouch.y)<34) {
            lastTouch = null;
            toggleZoom(e.clientX,e.clientY);
            wakeViewer();
          } else {
            lastTouch = {time:now,x:e.clientX,y:e.clientY};
            if (viewer.classList.contains('resting')) wakeViewer();
            else viewer.classList.add('resting');
          }
        } else toggleZoom(e.clientX,e.clientY);
      }
    }
    film.drag = null;
    if (!film.pointers.size && !viewer.classList.contains('resting')) wakeViewer();
  };
  lightbox.onpointercancel = e => { film.pointers.delete(e.pointerId); film.drag = null; };

  // Direct manipulation. A drag begins only after a small movement so a tap
  // on a pin cannot accidentally impart momentum, or vice versa.
  const touches = new Map();
  let started = null, drag = false;
  function handsOn() {
    if (mode === 'intro') explore({ instant:true });
    if (mode !== 'orbit') return false;
    if (path?.kind === 'back' && (pose.side > .02 || pose.focus > .001)) return false;
    if (path) {
      path = null;
      pose.air = pose.dive = pose.focus = pose.side = 0;
      pose.shot = null;
    }
    quietUntil = performance.now()+24000;
    dismissHint();
    return true;
  }
  function rotate(dx,dy,dt,kinetic) {
    const f = 62/(orbitRadius()*pose.zoom);
    const latitude=pose.lat, parallel=max(.45,cos(latitude*PI/180));
    const x = -dx*f/parallel, y = dy*f;
    pose.lon = shortest(pose.lon+x);
    pose.lat = clamp(pose.lat+y,-86,86);
    // Surface velocity in degrees/second, right and up positive. Stop at
    // the poles and ignore the camera's automatic drift and zoom correction.
    atlasSound.drag(-x*parallel*1000/dt,(latitude-pose.lat)*1000/dt);
    if (kinetic && !still) {
      inertia.x = mix(inertia.x,clamp(x*1000/dt,-215,215),.48);
      inertia.y = mix(inertia.y,clamp(y*1000/dt,-160,160),.48);
    }
  }
  function stepZoom(value,x,y) {
    const before = AtlasPlanet.unproject(getCamera(),x,y);
    pose.zoom = clamp(value,minZoom,maxZoom);
    if (before) {
      for (let i = 0; i < 3; i++) {
        const after = AtlasPlanet.unproject(getCamera(),x,y);
        if (!after) break;
        const change = before.lat-after.lat;
        pose.lat = clamp(pose.lat+change,-86,86);
        pose.lon = shortest(pose.lon+shortest(before.lon-after.lon));
        if (abs(change) < .001) break;
      }
    }
  }
  function zoomBy(factor, x = env.width/2, y = env.height/2, direct = false) {
    if (!handsOn()) return;
    stopDrift(24000);
    const target = clamp((zoomGoal?.value || pose.zoom)*factor,minZoom,maxZoom);
    if (direct || still) {
      zoomGoal = null;
      stepZoom(target,x,y);
    } else zoomGoal = { value:target, x, y };
  }
  stage.addEventListener('pointerdown',e => {
    if (!world || e.button !== 0) return;
    if (catalogOpen) {
      e.preventDefault();
      catalog(false);
      stage.setPointerCapture(e.pointerId);
      return;
    }
    if (!touches.size) {
      zoomGoal = null;
      drag = false;
      started = { x:e.clientX, y:e.clientY, target:e.target, mode, site:selected, ready:siteReady(), time:e.timeStamp };
      if (pendingTap) clearTimeout(tapTimer);
      if (siteReady() && !path) started.local=discovery.down(e);
      if (mode==='orbit' && e.target.closest('.pin')) setQuick(false);
      stopDrift();
    }
    touches.set(e.pointerId,{ x:e.clientX,y:e.clientY,t:e.timeStamp });
    if (!e.target.closest('.pin')) stage.setPointerCapture(e.pointerId);
    if (touches.size > 1) {
      discovery.interrupt();drag = true;
      if (mode==='detail') hideSite();
      setQuick(false);
    }
  });
  stage.addEventListener('pointermove',e => {
    if (e.pointerType === 'mouse') {
      look.x = e.clientX/env.width-.5;
      look.y = e.clientY/env.height-.5;
    }
    const p = touches.get(e.pointerId);
    if (p && started && mode === 'detail' && inRealm()) {
      if(started.local && !drag && discovery.move(e)){
        if(env.interaction?.held){p.x=e.clientX;p.y=e.clientY;}
        return;
      }
      if (hypot(e.clientX-started.x,e.clientY-started.y)>4) drag = true;
      if (drag && !inPanel() && !path) {
        if(siteShown() || !$('orbit-help').hidden) hideSite();
        const pinching = touches.size > 1;
        const before = pinching ? fingers(touches).dist : 0;
        if (!pinching) {
          // Turn the foreground landmark with the finger. A mouse still orbits
          // the camera, and the independent globe and photo gestures stay intact.
          const delta = (e.clientX-p.x)*225/env.width;
          orbitSite.turn = shortest(orbitSite.turn+(e.pointerType==='touch' ? delta : -delta));
          orbitSite.pitch = clamp(orbitSite.pitch+(e.clientY-p.y)*86/env.height,-7,57);
        }
        p.x=e.clientX; p.y=e.clientY;
        if (before) orbitSite.distance=clamp(orbitSite.distance*before/max(1,fingers(touches).dist),.81,1.58);
        movedSite();
      } else if (path || inPanel()) {
        // Do not apply movement collected during the approach on the first
        // interactive frame.
        p.x=e.clientX; p.y=e.clientY;
      }
    }
    if (!p || !started || mode === 'detail') return;
    if (!drag && hypot(e.clientX-started.x,e.clientY-started.y) < 5) return;
    if (!drag) setQuick(false);
    drag = true;
    if (!handsOn()) return;
    if (!stage.hasPointerCapture(e.pointerId)) stage.setPointerCapture(e.pointerId);
    stage.classList.add('dragging');
    clearHighlight();
    if (touches.size > 1) {
      const before = fingers(touches);
      p.x = e.clientX; p.y = e.clientY;
      const after = fingers(touches);
      zoomBy(after.dist/before.dist,after.x,after.y,true);
      rotate(after.x-before.x,after.y-before.y,16,false);
    } else {
      rotate(e.clientX-p.x,e.clientY-p.y,clamp(e.timeStamp-p.t,6,80),true);
      p.x = e.clientX; p.y = e.clientY;
    }
    p.t = e.timeStamp;
  });
  function release(e) {
    const p = touches.get(e.pointerId);
    if (!p) return;
    touches.delete(e.pointerId);
    if (e.pointerType !== 'mouse' && inRealm()) look.x = look.y = 0;
    if (!touches.size) {
      if(started?.local && discovery.up(e)){
        started=null;stage.classList.remove('dragging');return;
      }
      if (drag) {
        lastMove = performance.now();
        if (e.timeStamp-p.t > 80 || e.type === 'pointercancel') stopDrift();
      } else if (started && started.mode==='orbit' && mode==='orbit' && !started.target.closest('.pin') &&
                 e.type==='pointerup' && e.timeStamp-started.time < 550 &&
                 hypot(e.clientX-started.x,e.clientY-started.y)<=7) {
        tapOrbit(e);
      } else if (started && started.mode === 'detail' && mode === 'detail' &&
        hypot(e.clientX-started.x,e.clientY-started.y)<=7 &&
        !started.target.closest('.pin') && e.type !== 'pointercancel') {
        if (!inRealm()) back();
        else if (e.type==='pointerup' && e.timeStamp-started.time<550 && started.site===selected) {
          if (e.pointerType==='touch') lastTap={x:e.clientX,y:e.clientY,time:performance.now(),openedSheet:!inPanel() && started.target===landmark};
          if (inPanel()) info(false);
          else if (started.ready && siteReady()) {
            if(started.target===landmark || landmark.contains(started.target)) info(true,landmark);
            else toggleSite();
          }
        }
      }
      started = null;
      stage.classList.remove('dragging');
    }
  }
  stage.addEventListener('pointerup',release);
  stage.addEventListener('pointercancel',release);
  window.addEventListener('pointerup',release);
  window.addEventListener('blur',() => {
    touches.clear();
    started = null;
    stage.classList.remove('dragging');
    clearHighlight();
    stopDrift();
  });
  function wheelZoom(e) {
    if (!world) return;
    if (mode === 'detail') {
      if (inRealm() && !inPanel() && !path) {
        e.preventDefault();
        hideSite();
        orbitSite.distance=clamp(orbitSite.distance*exp(clamp(e.deltaY,-140,140)*.0012),.81,1.58);
        movedSite();
      }
      return;
    }
    e.preventDefault();
    catalog(false);
    const factor = exp(-clamp(e.deltaY*(e.deltaMode === 1 ? 16 : 1),-220,220)*.0018);
    if (e.currentTarget === stage) zoomBy(factor,e.clientX,e.clientY);
    else zoomBy(factor);
  }
  stage.addEventListener('wheel',wheelZoom,{ passive:false });
  $('reset').onclick = () => explore();
  $('catalog-toggle').onclick = () => catalog(false);
  // Mobile browsers can suppress the click immediately following a flick.
  // Resolve a stationary single-finger tap on the map on pointer-up, and
  // consume its compatibility click if the browser sends one as well.
  // WebKit may send it to the newly revealed photo instead of the original pin.
  let lastTap = null;
  document.addEventListener('pointerdown',() => { lastTap = null; },true);
  document.addEventListener('click',e => {
    if (!lastTap || !e.detail || performance.now()-lastTap.time > 440) return;
    // WebKit can snap the follow-up click to a newly revealed sheet control.
    // A separate tap clears lastTap on pointerdown, even at the same location.
    const retargeted = lastTap.openedSheet && sheet.contains(e.target);
    if (!retargeted && hypot(e.clientX-lastTap.x,e.clientY-lastTap.y) > 14) return;
    lastTap = null;
    e.preventDefault();
    e.stopImmediatePropagation();
  },true);
  const tapButtons = ['reset','catalog-toggle','viewer-close','prev-frame','next-frame','fit'];
  for (const button of [...pins,...tapButtons.map($),...landing.querySelectorAll('button')]) {
    const isPin = button.classList.contains('pin');
    let press = null;
    button.addEventListener('pointerdown',e => {
      press = e.pointerType === 'touch' && e.isPrimary ? { x:e.clientX, y:e.clientY } : null;
    });
    button.addEventListener('pointercancel',() => { press = null; });
    button.addEventListener('pointerup',e => {
      const initial = press;
      press = null;
      if (!initial || !e.isPrimary || e.pointerType !== 'touch' ||
        hypot(e.clientX-initial.x,e.clientY-initial.y) > 7 ||
        (isPin && (drag || touches.size > 1))) return;
      lastTap = { x:e.clientX, y:e.clientY, time:performance.now() };
      const target = isPin && mode === 'orbit' ? pins[nearestPin(e)] : button;
      target?.click();
    });
  }
  $('enter').onclick = () => explore();
  $('brand').onclick = () => openHome();

  function settings() {
    body.classList.toggle('still',still);
    if (still) { stopDrift(); panelMoving=false; }
    $('motion-label').textContent = still ? translated('开启动效','Enable motion') : translated('减少动效','Less motion');
    syncDisplayIcon();
  }
  function translate() {
    discovery.translate(language);
    document.documentElement.lang = translated('zh-CN','en');
    document.title = translated('万界之间 · 余萧 YUXIAO','Between Worlds · Yuxiao');
    for (const el of document.querySelectorAll('[data-zh]')) el.textContent = translated(el.dataset.zh,el.dataset.en);
    for (const el of document.querySelectorAll('[data-label]')) {
      const name = el.dataset.label.split('|')[language];
      el.setAttribute('aria-label',name);
      if (el.tagName === 'BUTTON') el.title = name;
    }
    for (const el of document.querySelectorAll('[data-page]')) el.href = 'portfolio.html'+(language ? '?lang=en' : '')+'#'+el.dataset.page;
    const text = $('heading').textContent;
    $('heading').replaceChildren();
    $('heading').setAttribute('aria-label',text);
    for (const [i,letter] of (language ? ['Between','\u00a0','Worlds'] : [...text]).entries()) {
      const span = document.createElement('span');
      span.textContent = letter;
      span.style.setProperty('--letter',i);
      $('heading').append(span);
    }
    $('lang').textContent = translated('EN','中');
    works.forEach((work,i) => {
      entries[i].querySelector('span').textContent = work.name[language];
      entries[i].querySelector('small').textContent = work.landing.region[language]+' · '+work.landing.place[language];
    });
    syncEntrance();
    settings();
    syncJourney();
    atlasSound.labels();
    brandLabel();
    if (selected >= 0) refreshArticle();
  }
  $('lang').onclick = () => {
    language = 1-language;
    atlasSound.cue('toggle');
    save('yx-lang', language ? 'en' : 'zh');
    const address = new URL(location.href);
    if (language) address.searchParams.set('lang','en');
    else address.searchParams.delete('lang');
    if (address.protocol !== 'file:') history.replaceState(history.state,'',address.href);
    translate();
  };
  $('menu-home').onclick = () => { dismissPanel(); openHome(); };
  $('menu-world').onclick = () => { dismissPanel(); explore(); };
  $('menu-journey').onclick = () => {
    dismissPanel();
    if (mode!=='orbit') explore({ instant:true });
    $('replay').click();
  };
  $('menu-catalog').onclick = () => {
    dismissPanel();
    if (mode !== 'orbit') explore({ instant:true });
    catalog(true);
  };
  $('motion').onclick = () => {
    manualMotion = true;
    still = !still;
    save('yx-still',still?'1':'0');
    atlasSound.motion(still);
    settings();
    if (path && still) advance(1);
    stopDrift();
  };
  motionPreference.addEventListener?.('change',event => {
    if (manualMotion) return;
    still = event.matches;
    atlasSound.motion(still);
    settings();
    if (still && path) advance(1);
    if (still) film.transition?.cancel();
  });
  // Browser edition only. Read the document's actual state, including exits via Escape.
  const displayButtons=[$('intro-screen'),$('orbit-screen'),$('site-screen')];
  const displayRoot=document.documentElement;
  const displayActive=()=>!!(document.fullscreenElement || document.webkitFullscreenElement || document.webkitIsFullScreen);
  const enterDisplay=displayRoot.requestFullscreen || displayRoot.webkitRequestFullscreen;
  const leaveDisplay=document.exitFullscreen || document.webkitExitFullscreen;
  let displayTimeout=0;
  function syncDisplayIcon(){
    const full=displayActive();
    const label=full ? translated('退出全屏','Exit full screen') : translated('进入全屏','Enter full screen');
    for(const button of displayButtons){
      button.setAttribute('aria-label',label);
      button.classList.toggle('is-full',full);
    }
  }
  function displayChanged(){
    clearTimeout(displayTimeout);
    displayTimeout=0;
    syncDisplayIcon();
  }
  function displayDenied(){
    if(!displayTimeout)return;
    displayChanged();
    notice(translated('当前浏览器无法切换全屏，请使用支持全屏的浏览器。','Full screen is unavailable in this browser.'));
  }
  function toggleDisplay(){
    if(displayTimeout)return;
    displayTimeout=setTimeout(displayDenied,2600);
    try{
      const full=displayActive();
      const action=full ? leaveDisplay : enterDisplay;
      if(!action)return displayDenied();
      // Request in the tap handler, before user activation expires.
      const pending=action.call(full ? document : displayRoot);
      if(pending?.then)pending.then(displayChanged,displayDenied);
    }catch{displayDenied();}
  }
  const installedDisplay=location.hostname==='appassets.androidplatform.net'||!!navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  for(const button of displayButtons){
    if(installedDisplay)button.hidden=true;
    else button.addEventListener('click',toggleDisplay);
  }
  for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,displayChanged);
  for(const type of ['fullscreenerror','webkitfullscreenerror'])document.addEventListener(type,displayDenied);
  window.addEventListener('pageshow',displayChanged);
  document.addEventListener('pointerdown',e => {

    if (catalogOpen && !e.target.closest('.dock') && !stage.contains(e.target)) catalog(false);
  });
  document.addEventListener('keydown',e => {
    if (e.defaultPrevented || !world || e.altKey || e.metaKey || e.ctrlKey || menu.open || farewell.open || siteOptions.open) return;
    if (viewer.open) {
      if (e.target.closest('#navigator')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') drawFrame(e.key === 'ArrowRight' ? 1 : -1);
      if (e.key === '+' || e.key === '=') imageZoom(film.scale*1.28);
      if (e.key === '-') imageZoom(film.scale/1.28);
      return;
    }
    const key = e.key;
    if (mode==='orbit' && key==='Tab' && !catalogOpen && !book.open && !quick.classList.contains('shown')) {
      e.preventDefault();
      setQuick(true);
      (e.shiftKey?$('reset'):menuTrigger).focus({preventScroll:true});
      return;
    }
    if(siteReady() && key==='Tab' && !siteShown()) {
      e.preventDefault(); showSite();
      $(e.shiftKey?'after':'lift').focus({preventScroll:true}); return;
    }
    if (key.toLowerCase()==='i' && inRealm() && !landing.inert) {
      e.preventDefault(); info(true); return;
    }
    if (e.target===landing && (key==='Enter'||key===' ')) { e.preventDefault();showViewer();return; }
    if (key === 'Escape') {
      if (quick.classList.contains('shown')) { catalog(false); $('menu-open').focus(); }
      else if (mode === 'detail') inRealm() && inPanel() ? info(false) : back();
      else if (mode === 'orbit') openHome();
    } else if (catalogOpen && (key === 'ArrowDown' || key === 'ArrowUp')) {
      e.preventDefault();
      const visible = entries.filter(entry => !entry.hidden);
      visible[indexOf(visible.indexOf(document.activeElement)+(key === 'ArrowDown' ? 1 : -1),visible.length)].focus();
    } else if (key === 'Home' && mode === 'orbit') {
      explore();
    } else if (/^[0-9]$/.test(key)) {
      visit(key === '0' ? 9 : Number(key)-1);
    } else if (mode === 'detail') {
      if (inRealm() && !inPanel() && !path) {
        const k=key.toLowerCase();
        if (k==='home') { e.preventDefault(); restoreSite(); }
        if (['a','s','d','w','+','=','-'].includes(k)) {
          e.preventDefault();
          if (k==='a' || k==='d') orbitSite.turn=shortest(orbitSite.turn+(k==='a'?-12:12));
          else if (k==='s' || k==='w') orbitSite.pitch=clamp(orbitSite.pitch+(k==='w'?6:-6),-7,57);
          else orbitSite.distance=clamp(orbitSite.distance*(k==='-' ? 1.1 : 1/1.1),.81,1.58);
          movedSite();
        }
      }
      if (key === 'ArrowRight' || key === 'ArrowLeft') visit(indexOf(selected+(key === 'ArrowRight' ? 1 : -1)));
    } else if (key.startsWith('Arrow')) {
      e.preventDefault();
      if (!handsOn()) return;
      stopDrift();
      const amount = 11/pose.zoom;
      const oldLon=pose.lon,oldLat=pose.lat;
      if (key === 'ArrowLeft' || key === 'ArrowRight') pose.lon = shortest(pose.lon+(key === 'ArrowRight' ? amount : -amount));
      else pose.lat = clamp(pose.lat+(key === 'ArrowUp' ? amount : -amount),-86,86);
      atlasSound.drag(shortest(oldLon-pose.lon)*9,(oldLat-pose.lat)*9);
    } else if (['+','=','-'].includes(key)) zoomBy(key === '-' ? 1/1.25 : 1.25);
    else if (mode === 'intro' && (key === 'Enter' || key === ' ') && document.activeElement === body) {
      e.preventDefault();
      $('enter').click();
    }
  });

  function route() {
    if (isLegacy()) { legacy(); return; }
    if (!world) return;
    if (farewell.open) farewell.close();
    if (viewer.open) viewer.close();
    if (menu.open) menu.close();
    const match = /^#work\/(\d+)$/.exec(location.hash);
    const target = match ? works.findIndex(item => item.id === Number(match[1])) : -1;
    if (match && target < 0) remember('#earth',true);
    if (target >= 0) visit(target,false);
    else if (location.hash === '#earth') {
      if (mode === 'detail') back(false);
      else explore({ instant:true,record:false });
    } else openHome(false);
  }

  let prev = 0;
  const coarsePointer = matchMedia('(pointer:coarse)');
  // During sustained slow movement, shrink only the GPU drawing buffer.
  // Keep CSS hit areas and image resolution intact. Ignore deliberate idle
  // throttling, shader startup and the first frame after a tab switch.
  // A free zoom over an artwork should resolve the same fine ground as a
  // click. Request only the nearby tile, after inertial travel has settled.
  function resolveTerrain(camera) {
    if (mode !== 'orbit' || world.renderer !== 'webgl2' || navigator.connection?.saveData) return;
    if (camera.zoom < 2.2) {
      if (inspected) world.local(null);
      inspected = null;
      return;
    }
    const nearby = works.find(work => abs(camera.lat-work.lat) < 9.6 &&
      abs(shortest(camera.lon-work.lon))*cos(work.lat*PI/180) < 9.6);
    if (nearby && nearby !== inspected) {
      inspected = nearby;
      world.local(nearby);
    }
  }
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden) { prev = 0; return; }
    const ms = prev ? now-prev : 16.67;
    const active = path || zoomGoal || touches.size || env.interaction || abs(inertia.x)+abs(inertia.y) > .1;
    const handHeld = portable && navigator.maxTouchPoints>0 && coarsePointer.matches;
    const minStep = (active || (inRealm() && !still && !viewer.open && !menu.open)) ? (world.renderer === 'canvas' ? 28
      : handHeld ? (touches.size || zoomGoal ? 14 : path ? Immersion.step() : 29) : 6)
      : viewer.open || menu.open || still ? 91 : world.renderer === 'canvas' ? 62 : 25;
    if (prev && ms < minStep) return;
    if(world.renderer==='webgl2')Immersion.adapt(ms,still?'':path?.kind,env);
    prev = now;
    const dt = clamp(ms/1000,.001,.068);
    if (!still && !menu.open && !viewer.open) {
      env.age += dt;
      env.mouseX = mix(env.mouseX,look.x,1-exp(-dt*3));
      env.mouseY = mix(env.mouseY,look.y,1-exp(-dt*3));
    }
    if (path) {
      const pending=path.to.shot;
      if(path.kind==='visit' && pending?.model && !pending.instant && now-path.start>path.duration*.45 && world.waiting(pending.id)){
        const lag=Math.min(ms*.89,now-path.start-path.duration*.45);
        path.start+=lag;pending.start+=lag;
      }
      const progress = clamp((now-path.start)/path.duration);
      advance(progress);
    } else if (farewell.open) {
      stopDrift();
    }
    else if (zoomGoal) {
      const {value,x,y} = zoomGoal;
      const complete = still || abs(value-pose.zoom) < .0009;
      stepZoom(complete ? value : blend(pose.zoom,value,1-exp(-dt*15)),x,y);
      if (complete) zoomGoal = null;
    }
    else if (mode !== 'detail' && !touches.size && !menu.open && !catalogOpen && !still && hovering < 0) {
      const rate = exp(-dt*4.8);
      const latitude=pose.lat;
      pose.lon = shortest(pose.lon + inertia.x*(1-rate)/4.8);
      pose.lat = clamp(pose.lat + inertia.y*(1-rate)/4.8,-86,86);
      if (abs(inertia.x)+abs(inertia.y)>3) {
        atlasSound.drag(-inertia.x*max(.45,cos(latitude*PI/180)),(latitude-pose.lat)/dt,true);
      }
      inertia.x *= rate; inertia.y *= rate;
      if (now > quietUntil && pose.zoom < 1.38) {
        pose.lon = shortest(pose.lon + (mode === 'intro' ? .98 : .49)*dt);
      }
    }
    paint(now,!active);
  }
  function paint(now,resolve) {
    if (mode === 'intro' || mode === 'orbit') atlasSound.drawMeter(mode);
    if (mode!=='detail'||viewer.open) discovery.reset();

    const camera = getCamera();
    if (resolve) resolveTerrain(camera);
    if (!viewer.open) {
      env.software = world.renderer === 'canvas';
      env.climate = localWeather(camera,now);
      env.still=still;
      env.models=AtlasLandmarks.models(camera,env,world,works,now);
      const landed=inRealm() && landing.classList.contains('arrived');
      const framing=landed && (inPanel() || panelMoving);
      if (framing) frameLandmark(camera);
      const id=mode==='detail' ? works[selected]?.id || 0 : 0;
      discovery.paint(camera,landed && !framing && !path && !menu.open && !farewell.open &&
        env.models.find(m=>m.id===id && m.detail>.1),now,language);
      atlasSound.camera(id, (camera.heading ?? 0)-(landings[id]?.[0] ?? 0),
        orbitSite.pitch,orbitSite.distance,2*camera.frameX/env.width-1,
        1-2*camera.frameY/env.height,inPanel(),camera.focus);
      const local=env.models[0]?.id;
      const scene=local===11||local===12?{...env,age:0}:env;
      world.draw(camera,scene);
      // The first draw builds the profile, including on an instant landing.
      if (landed && !framing) frameLandmark(camera);
      journey.draw(camera,scene);
    }
    markPins(camera,now);
    if (inRealm() && landing.classList.contains('arrived')) pinLayer.inert = true;
  }

// An image-first route shares the lightbox and score but never pretends
  // the visitor flew to a location. Closing it restores the title in place.
  const resumeKey = 'yx-frame-250';
  let fromReel = false, reelWork = -1, resume = '', built = false;
  const locator = $('navigator');
  const thumb = key => 'images/thumb-'+key+'.webp';
  function readResume() {
    try { resume = localStorage.getItem(resumeKey) || ''; } catch {}
    return allFrames.findIndex(item=>item.key===resume);
  }
  function clearResume() {
    resume = '';
    try { localStorage.removeItem(resumeKey); } catch {}
    syncEntrance();
  }
  function rememberFrame(key) {
    if (resume === key) return;
    resume = key;
    try { localStorage.setItem(resumeKey,key); } catch {}
  }
  function centerButton(row,index) {
    const item = row.children[index];
    if (!item) return;
    row.scrollLeft = item.offsetLeft + (item.offsetWidth-row.clientWidth)/2;
  }
  function syncEntrance() {
    const index = readResume(), last = allFrames[index];
    const total = allFrames.length;
    const label = last ? works[last.i].name[language] : '';
    $('begin-film').querySelector('span').textContent = last ?
      translated('继续看 · '+label,'Resume · '+label) : translated('欣赏作品','View art');
    $('archive-link').querySelector('span').textContent = translated('影像档案 · '+total+' 幅','Archive · '+total);
    if (!built) return;
    for (const row of [$('home-frames'),$('film-frames')]) {
      allFrames.forEach(({i,n},pos)=>{
        const btn = row.children[pos];
        btn.setAttribute('aria-label',pad(pos+1)+' · '+describeFrame(works[i],n,language));
        btn.title = works[i].name[language];
        if (row.id==='home-frames') btn.toggleAttribute('data-last',pos===index);
      });
    }
    if (mode==='intro' && index>=0) requestAnimationFrame(()=>centerButton($('home-frames'),index));
  }
  function populateEntrance() {
    const homeStrip = $('home-frames'), filmStrip = $('film-frames');
    for (const row of [homeStrip,filmStrip]) {
      allFrames.forEach(({key},pos)=>{
        const button = document.createElement('button');
        const image = new Image();
        image.alt = '';
        image.draggable = false;
        image.loading = 'lazy';
        image.decoding = 'async';
        image.fetchPriority = 'low';
        image.src = thumb(key);
        image.onerror = ()=>{image.remove();button.textContent=pad(pos+1);};
        button.append(image);
        button.onclick = ()=>{
          if (row===homeStrip) openReel(pos);
          else if (pos!==film.index) drawFrame(pos-film.index);
        };
        row.append(button);
      });
      row.addEventListener('keydown',e=>{
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
        e.preventDefault();
        const pos = Array.from(row.children).indexOf(e.target);
        const next = e.key==='Home' ? 0 : e.key==='End' ? allFrames.length-1 :
          indexOf(pos+(e.key==='ArrowLeft'?-1:1),allFrames.length);
        row.children[next].focus({preventScroll:true});
        centerButton(row,next);
        if (row===filmStrip && next!==film.index) drawFrame(next-film.index);
      });
      row.addEventListener('wheel',e=>{
        if (Math.abs(e.deltaX)>=Math.abs(e.deltaY) || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        row.scrollLeft+=e.deltaY;
      },{passive:false});
    }
    built = true;
    syncEntrance();
  }
  $('begin-trip').onclick=()=>$('enter').click();
  $('begin-film').onclick=()=>openReel(max(0,readResume()));
  $('earth-index').onclick=()=>catalog(true);
  $('put-away').onclick=()=>info(false);
  $('site-art').onclick=()=>info(true,landing);
  let goToSite = false;
  $('film-place').onclick=()=>{ goToSite=true; viewer.close(); };
  window.addEventListener('pageshow',()=>{if(built) syncEntrance();});
  window.addEventListener('storage',e=>{if(e.key===resumeKey || e.key===null) syncEntrance();});
  function openReel(pos) {
    if (mode!=='intro' || viewer.open || !allFrames[pos]) return;
    if(!world&&requestedView!==null){
      requestedView=null;
      $('begin-trip').removeAttribute('aria-busy');
      $('begin-trip').querySelector('span').textContent=translated('探索地球','Explore Earth');
    }
    fromReel=true;
    reelWork=-1;
    film.index=pos;
    atlasSound.enter();
    viewer.showModal();
    drawFrame(0);
    atlasSound.hush(true);
    wakeViewer();
  }
  function updateFilm(key,i,n) {
    const work=works[i], row=$('film-frames');
    const location=work.landing;
    const caption=location.region[language]+' · '+location.place[language];
    $('film-caption').textContent=caption;
    $('film-place').setAttribute('aria-label',translated('前往地标 · ','Visit landmark · ')+caption);
    const [title,alt]=viewer.querySelector('.film-title').children;
    title.textContent=work.name[language];
    alt.textContent=work.name[1-language];
    alt.lang=translated('en','zh-CN');
    $('frame-number').textContent=pad(film.index+1)+' / '+pad(allFrames.length);
    $('frame-number').setAttribute('aria-label',translated('全展第 '+(film.index+1)+' 幅，共 '+allFrames.length+' 幅','Image '+(film.index+1)+' of '+allFrames.length));
    $('viewer').style.setProperty('--frame-tint',work.weather.rgb.join(' '));
    for (let j=0;j<row.children.length;j++) {
      const button=row.children[j];
      button.setAttribute('aria-current',String(j===film.index));
      button.tabIndex=j===film.index ? 0 : -1;
    }
    const mini=locator.querySelector('img');
    mini.src=thumb(key);
    requestAnimationFrame(()=>centerButton(row,film.index));
  }
  function closeFilm() {
    const site=goToSite;
    goToSite=false;
    if (site) {
      if (fromReel) {
        fromReel=false;
        reelWork=-1;
        visit(allFrames[film.index].i);
      } else if (inPanel()) info(false);
      return;
    }
    if (!fromReel) return;
    fromReel=false;
    reelWork=-1;
    if (mode==='intro') {
      atlasSound.ambience('');
      syncEntrance();
    }
  }

  // Keep the overview in the same coordinate system as the contain-fitted
  // original. Only show it when the image can actually pan along one axis.
  let boxWidth=0, boxHeight=0, scrubbing=null;
  function updateLocator(w,h) {
    boxWidth=w*film.scale; boxHeight=h*film.scale;
    const visibleX=min(1,env.width/boxWidth), visibleY=min(1,env.height/boxHeight);
    locator.hidden=film.scale<=1 || (visibleX===1 && visibleY===1) || !$('original').naturalWidth;
    if (locator.hidden) return;
    const view=locator.querySelector('i');
    view.style.width=100*visibleX+'%';
    view.style.height=100*visibleY+'%';
    view.style.left=100*((1-visibleX)/2-film.x/boxWidth)+'%';
    view.style.top=100*((1-visibleY)/2-film.y/boxHeight)+'%';
  }
  function panFromOverview(e) {
    if (scrubbing!==e.pointerId) return;
    const r=locator.getBoundingClientRect();
    film.transition?.cancel();
    film.x=(.5-(e.clientX-r.left)/r.width)*boxWidth;
    film.y=(.5-(e.clientY-r.top)/r.height)*boxHeight;
    boundZoom();
    wakeViewer();
  }
  const navigatorHandle=locator.querySelector('button');
  navigatorHandle.onpointerdown=e=>{
    if (e.button!==0) return;
    scrubbing=e.pointerId;
    navigatorHandle.setPointerCapture(e.pointerId);
    panFromOverview(e);
  };
  navigatorHandle.onpointermove=panFromOverview;
  navigatorHandle.onlostpointercapture=()=>{scrubbing=null;if(viewer.open)wakeViewer();};
  navigatorHandle.onkeydown=e=>{
    const arrows={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
    if (!Object.prototype.hasOwnProperty.call(arrows,e.key)) return;
    e.preventDefault();
    const [x,y]=arrows[e.key];
    film.x+=x*env.width*.25; film.y+=y*env.height*.25;
    boundZoom();
  };
  window.addEventListener('resize',()=>{
    if (viewer.open) requestAnimationFrame(()=>centerButton($('film-frames'),film.index));
    requestAnimationFrame(()=>upgradePlate($(viewer.open?'original':'plate-photo')));
  });

  async function start() {
    $('load-error').classList.remove('delayed');
    $('load-error').hidden = true;
    $('retry-globe').onclick = () => location.reload();
    measure();
    translate();
    window.addEventListener('resize',measure);
    // Mobile browser chrome can resize the stage without a window resize event.
    if (window.ResizeObserver) new ResizeObserver(() => {
      if (stage.clientWidth !== env.width || stage.clientHeight !== env.height) measure();
    }).observe(stage);
    // Switching language changes the query string. Back may then fire only
    // popstate. Handle both events once per change of view.
    function onNavigation() {
      if (routedHash === location.hash) return;
      routedHash = location.hash;
      route();
    }
    window.addEventListener('popstate',onNavigation);
    window.addEventListener('hashchange',onNavigation);
    document.addEventListener('visibilitychange',() => {
      prev = 0;
      body.classList.toggle('paused',document.hidden);
    });
    if(!location.hash){
      populateEntrance();
      body.classList.add('gallery-first');
      $('stage').setAttribute('aria-busy','true');
    }
    const slow = setTimeout(() => { $('load-error').hidden = false; },5500);
    $('load-label').textContent = translated('正在构建世界','Building the globe');
    world = await AtlasPlanet.create($('planet'),(done,total) => {
      $('loaded').style.strokeDashoffset = 100*(1-done/total);
      $('load-label').textContent = translated('正在绘制地球','Rendering Earth')+'　'+done+' / '+total;
    }).finally(() => clearTimeout(slow));
    world.draw(getCamera(),env);
    $('load-error').hidden = true;
    $('loaded').style.strokeDashoffset = '0';
    $('load-label').textContent = translated('地球已就绪','Earth is ready');
    if(!built)populateEntrance();
    $('stage').removeAttribute('aria-busy');
    $('begin-trip').removeAttribute('aria-busy');
    $('begin-trip').querySelector('span').textContent=translated('探索地球','Explore Earth');
    if (location.hash) route();
    else if(requestedView!==null&&!viewer.open){
      const target=requestedView;
      requestedView=null;
      if(target<0)explore();else visit(target);
    }
    else if (!still&&!viewer.open) {
      Object.assign(pose, { ...intro, zoom:.91, lon:89, air:1.32 });
      fly(intro,2270,'intro');
    }
    tick(performance.now());
    body.classList.remove('loading');
    if(mode==='intro'&&!viewer.open)atlasSound.beginTitle();
  }
  start().catch(error => {
    console.error(error);
    body.classList.remove('gallery-first');
    $('load-label').textContent = translated('地球暂时无法载入','The globe could not load');
    $('retry-globe').hidden = false;
    $('load-error').hidden = false;
  });
})();
