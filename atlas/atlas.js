'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const body = document.body;
  const works = atlasWorks;
  const landing = $('landing');
  const inRealm = () => AtlasLandmarks.has(works[selected]?.id);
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
  const zoomSlider = $('zoom-slider');
  const minZoom = .72, maxZoom = 5.4, pinHitThreshold = .1;
  const zoomRange = log(maxZoom/minZoom);
  let lastPinAlpha = -1;
  const saved = key => { try { return sessionStorage.getItem(key); } catch { return null; } };
  function save(key,value) { try { sessionStorage.setItem(key,value); } catch {} }
  let language = Number(new URLSearchParams(location.search).get('lang') === 'en' || saved('yx-lang') === 'en');
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  atlasSound.motion(still);
  let mode = 'intro', selected = -1, pageIndex = 0, hovering = -1;
  let world, path, zoomGoal, catalogOpen = false, hintTimer, lastMove = 0, quietUntil = 0;
  let entered = false, shotStart = 0, inspected = null;
  // Bearing clockwise from north, depression from the local horizontal,
  // and line-of-sight distance in globe radii. Stable across translations.
  const landings = {
    4:[27,25,.082], 8:[30,25,.080], 7:[42,26,.100], 5:[-30,25,.078],
    1:[-12,26,.090], 6:[39,24,.078], 9:[38,24,.077], 10:[32,26,.085]
  };
  const home = { lon: 78, lat: 23, zoom: 1.02, side: 0, focus: 0, air: 0, dive: 0, shot:null };
  const intro = { ...home, lon: 101, lat: 23.5, zoom: 1.045, air: .91 };
  const pose = { ...intro };
  let anchor = { ...home };
  const inertia = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  let orbitSite = { turn:0, pitch:0, distance:1 };
  const env = { width: 1, height: 1, pixelRatio: 1, age: 0, mouseX: 0, mouseY: 0 };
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
  let manualMotion = false, finaleStart = 0;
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
    if (still || viewer.open) climate.from = value;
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
    size.openWidth = w - (size.bottom || inRealm() ? 0 : sheet.offsetWidth);
    size.openHeight = h - (size.bottom && !inRealm() ? sheet.offsetHeight : 0);
    const margin = min(h*.17,max($('mast').offsetTop+$('brand').offsetHeight+max(12,h*.012),
      h - $('catalog-toggle').parentElement.offsetTop + 9));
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
      r: size.base*pose.zoom, d: 1+12/(1+pose.zoom)
    };
    if (pose.shot?.model) {
      const f = segment(pose.focus,.24,.99);
      const margin = world?.renderer==='webgl2' ?
        (env.width<env.height ? .008 : env.height<560 ? -.018 : -.065)
        + .097*segment(pose.shot.orbit.pitch,8,50) : .07;
      camera.frameY = camera.y = y - env.height*margin*f;
      const heading = landings[pose.shot.id][0] + pose.shot.orbit.turn;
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
      const pitch = hero ? max(8,11.44+pose.shot.orbit.pitch+(still?0:env.mouseY*1.64)) : depression;
      const framing = {7:.926,6:1.039,4:.97,8:.956,5:.949,1:1.021,9:1.04,10:1.016};
      const fit = max(framing[id]*(env.height<560?1.09:1),.726*env.height/env.width);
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
      if (kind === 'visit') revealSheet();
      if (kind === 'back') world.local(null);
      if (kind === 'enter') quietUntil = performance.now()+4400;
      if (kind === 'intro' || kind === 'home') quietUntil = 0;
      // Commit the new camera, pins and UI in a single reduced-motion paint.
      if (still) paint(performance.now(),false);
    }
  }

  function setMode(next) {
    mode = body.dataset.mode = next;
    clearLanding();
    inspected = null;
    $('intro').inert = $('mute-enter').inert = next !== 'intro';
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
    const label = mode === 'intro' ? translated('静音进入','Enter without sound') : translated('回到开场','Return to introduction');
    $('brand').setAttribute('aria-label',$('brand').title = '万界之间 · '+label);
  }
  function showHint() {
    clearTimeout(hintTimer);
    $('hint').classList.add('active');
    hintTimer = setTimeout(dismissHint,7400);
  }
  function dismissHint() { $('hint').classList.remove('active'); }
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
  function explore({ silent = false, instant = false, record = true, sound = false } = {}) {
    if (record) remember('#earth',mode !== 'intro');
    if (sound || silent) atlasSound.enable(sound && !silent);
    const fromIntro = mode === 'intro';
    selected = -1;
    setMode('orbit');
    shotStart = performance.now() + (fromIntro && !instant && !still ? 490 : -1200);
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
    if (!world || !works[i]) return;
    const work = works[i], previous = mode === 'detail';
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
    pageIndex = 0;
    clearLanding();
    if (inRealm()) {
      sheet.classList.remove('open');
      sheet.inert = true;
      orbitSite = { turn:0,pitch:0,distance:1 };
      $('detail-close').setAttribute('aria-label',translated('关闭作品资料','Close details'));
    }
    // The destination owns the viewport. Opening a caption must not reframe it.
    if (previous && inRealm() !== AtlasLandmarks.has(pose.shot?.id)) {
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
    world.local(work);
    catalog(false);
    clearHighlight();
    refreshArticle(alreadyOpen);
    if (!alreadyOpen) sheet.classList.remove('open');
    const duration = viewer.open ? 500 : 2400;
    if (still) atlasSound.ambience(theme.kind,work.id);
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
    landing.inert = true;
    landing.classList.remove('arrived');
    body.classList.remove('in-realm');
    $('read').setAttribute('aria-expanded','false');
  }
  function info(show) {
    if (!inRealm() || mode !== 'detail') return;
    atlasSound.cue(show ? 'read' : 'put','panel');
    landing.inert = show;
    sheet.inert = !show;
    sheet.classList.toggle('open',show);
    $('read').setAttribute('aria-expanded',String(show));
    if (show) {
      refreshArticle();
      markVisited();
    }
    $(show?'detail-close':'read').focus({ preventScroll:true });
  }
  function revealSheet() {
    if (mode !== 'detail' || inPanel()) return;
    if (inRealm()) {
      if (landing.classList.contains('arrived')) return;
      body.classList.add('in-realm');
      landing.classList.add('arrived');
      atlasSound.arrive(works[selected].id);
      landing.inert = false;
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
    if (!viewer.open) $('detail-close').focus({ preventScroll:true });
  }
  function back(record = true) {
    if (mode !== 'detail') return;
    if (record && returnTo('#earth')) return;
    const last = selected;
    selected = -1;
    setMode('orbit');
    shotStart = performance.now()-1400;
    atlasSound.fly(false,'',1.42);
    atlasSound.travel('lift');
    fly(anchor,1420,'back');
    if (document.activeElement === body || sheet.contains(document.activeElement) || landing.contains(document.activeElement)) {
      $('catalog-toggle').focus({ preventScroll:true });
    }
    if (still && pins[last].classList.contains('on')) pins[last].focus({ preventScroll:true });
  }

  function catalog(open, group = null) {
    if (open && mode !== 'orbit') return;
    if (group || folder.dataset.group) {
      folder.dataset.group = group ? 'nearby' : '';
      entries.forEach((entry,i) => { entry.hidden = !!group && !group.has(i); });
      folder.querySelector('.catalog-head span').textContent = group
        ? translated('此处作品','Works here') : translated('作品目录','Works');
      $('catalog-count').textContent = group ? pad(group.size) : '01 — '+pad(works.length);
    }
    if (catalogOpen !== open && mode === 'orbit') atlasSound.cue(open ? 'open' : 'fold');
    if (!open && catalogOpen) clearHighlight();
    catalogOpen = open;
    $('replay').hidden = open || journey.seen.size !== works.length;
    folder.inert = !open;
    folder.classList.toggle('open',open);
    $('catalog-toggle').setAttribute('aria-expanded',String(open));
    if (open) {
      dismissHint();
      stopDrift();
      folder.scrollTop = 0;
      if (document.activeElement?.matches(':focus-visible')) {
        entries.find(entry => !entry.hidden).focus({preventScroll:true});
      }
    }
  }
  // Only a deliberate mouse dwell is voiced. Highlight can still be used on focus or touch.
  let cueTimer=0;
  let previousFocus=-Infinity;
  function cancelFocus() {
    clearTimeout(cueTimer);
    cueTimer=0;
  }
  function focusCue(i,e) {
    if (e.pointerType!=='mouse' || e.buttons || i!==hovering || mode!=='orbit' || still) return;
    const pan=clamp(e.clientX/innerWidth)*.82-.41;
    cancelFocus();
    cueTimer=setTimeout(()=>{
      cueTimer=0;
      const now=performance.now();
      if (hovering!==i || touches.size || menu.open || mode!=='orbit' || still ||
          document.hidden || pinLayer.inert || now-previousFocus<280 || now-lastMove<196) return;
      previousFocus=now;
      atlasSound.cue('hover','point',.98,0,false,pan);
    },88);
  }
  document.addEventListener('pointerdown',cancelFocus,true);
  document.addEventListener('visibilitychange',cancelFocus);
  window.addEventListener('blur',cancelFocus);

  function clearHighlight() {
    cancelFocus();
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
  // Overlapping hit areas are common on a small globe. Pick the closest visible dot.
  function nearestPin(e) {
    let index = -1, distance = Infinity;
    for (const [i,p] of pinCenters.entries()) {
      if (!p) continue;
      const d = hypot(e.clientX-p.x,e.clientY-p.y);
      if (d < distance) { distance = d; index = i; }
    }
    return index;
  }
  // Clip each 46 px target at the bisectors of nearby dots. This also gives
  // the browser's own touch targeting the correct button before click fires.
  function splitTargets() {
    for (const [i,p] of pinCenters.entries()) {
      if (!p) continue;
      let polygon;
      for (const q of pinCenters) {
        if (!q || p === q) continue;
        const dx = q.x-p.x, dy = q.y-p.y;
        const mid = (dx*dx+dy*dy)/2;
        if (!mid || mid >= 23*(abs(dx)+abs(dy))) continue;
        polygon ??= [[-23,-23],[23,-23],[23,23],[-23,23]];
        const clipped = [];
        let [x,y] = polygon.at(-1);
        let d = x*dx+y*dy-mid;
        for (const [u,v] of polygon) {
          const next = u*dx+v*dy-mid;
          if ((d>0) !== (next>0)) {
            const t = d/(d-next);
            clipped.push([mix(x,u,t),mix(y,v,t)]);
          }
          if (next<=0) clipped.push([u,v]);
          x=u; y=v; d=next;
        }
        polygon = clipped;
      }
      const shape = polygon ? 'polygon('+polygon.map(([x,y]) =>
        (x+23).toFixed(1)+'px '+(y+23).toFixed(1)+'px').join(',')+')' : '';
      if (shape !== pins[i].hitShape) {
        pins[i].style.setProperty('--hit',shape);
        pins[i].hitShape = shape;
      }
    }
  }
  function hoverPin(e) {
    if (e.pointerType !== 'mouse' || touches.size || mode !== 'orbit') return;
    const i = nearestPin(e);
    if (i >= 0 && i !== hovering) { highlight(i); focusCue(i,e); }
  }
  // Keep true coordinates even if several works occupy one dot at this zoom.
  function choosePin(i) {
    const point = pinCenters[i];
    if (!point) return;
    const group = new Set();
    pinCenters.forEach((p,n) => {
      if (p && hypot(p.x-point.x,p.y-point.y) < 7) group.add(n);
    });
    if (group.size > 1) catalog(true,group);
    else visit(i);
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
    pin.style.setProperty('--delay',(-i*.74)+'s');
    pin.style.setProperty('--breath',(3.75+(i*13%8)*.23)+'s');
    pin.innerHTML = '<span class="pin-mark" aria-hidden="true"><i></i></span><b></b>';
    pin.onfocus = () => { if (pin.matches(':focus-visible')) highlight(i); };
    pin.onblur = () => { if (hovering === i) clearHighlight(); };
    pin.onclick = e => {
      if (pinLayer.inert || (e.detail && performance.now()-lastMove < 180) || !pin.classList.contains('on')) return;
      if (mode === 'detail' && selected === i) showViewer();
      else if (mode === 'orbit') choosePin(e.detail ? nearestPin(e) : i);
    };
    pins.push(pin);
    pinLayer.append(pin);
    const item = document.createElement('button');
    item.innerHTML = '<small>' + pad(i+1) + '</small><span></span>';
    item.onpointerenter = e => { highlight(i); focusCue(i,e); };
    item.onpointerleave = clearHighlight;
    item.onfocus = () => highlight(i);
    item.onblur = clearHighlight;
    item.onclick = () => visit(i);
    $('work-list').append(item);
    entries.push(item);
  }
  function syncJourney() {
    const n = journey.seen.size;
    $('trail-count').hidden = !n;
    $('trail-count').textContent = n+' / '+works.length;
    $('trail-count').setAttribute('aria-label',translated('已探索 ','Visited ')+n+' / '+works.length);
    $('replay').hidden = catalogOpen || n !== works.length;
    works.forEach((work,i) => {
      const seen = journey.seen.has(work.id);
      pins[i].classList.toggle('seen',seen);
      entries[i].classList.toggle('seen',seen);
      const suffix = seen ? translated('，已探索',', visited') : '';
      entries[i].setAttribute('aria-label',work.name[language]+suffix);
      pins[i].setAttribute('aria-label',translated('查看作品 · ','View work · ')+work.name[language]+suffix);
    });
  }
  function markVisited() {
    if (mode !== 'detail' || (!viewer.open && !inPanel())) return;
    const image = viewer.open ? $('original') : $('plate-photo');
    const work = works[selected];
    const key = work.frames[pageIndex];
    const expected = viewer.open ? original(work,pageIndex) : photo(key);
    if (image.complete && image.naturalWidth && image.getAttribute('src') === expected &&
        journey.record(work.id)) syncJourney();
  }
  let beforeFinale;
  $('replay').onclick = () => {
    if (mode !== 'orbit' || farewell.open) return;
    beforeFinale = path?.kind === 'back' ? {...path.to} : {...pose};
    clearHighlight();
    dismissHint();
    finaleStart = performance.now();
    farewell.showModal();
    body.classList.add('finale');
    fly({...home,zoom:.85,lon:28,lat:27},1450,'finale');
    atlasSound.fly(true,'dawn');
    atlasSound.travel('end');
  };
  $('return-earth').onclick = () => farewell.close();
  farewell.onclose = () => {
    body.classList.remove('finale');
    atlasSound.fly(false);
    if (mode === 'orbit') { atlasSound.travel('lift'); fly(beforeFinale,790,'resume'); }
  };
  function markPins(camera,now) {
    // Follow the rendered camera, including wheel easing, pinches and return flights.
    // Give the first part of the zoom range more room in the fade curve.
    const t = clamp((camera.zoom-minZoom)/(maxZoom-minZoom));
    const tracked = camera.shot?.model && (mode==='detail'||camera.focus>.02);
    const alpha = t / (.04 + .96*t) * (tracked ? 1-segment(camera.focus,.2,AtlasLandmarks.pinFadeEnd) : 1);
    if (alpha !== lastPinAlpha) {
      lastPinAlpha = alpha;
      pinLayer.style.setProperty('--pin-alpha',alpha.toFixed(4));
      pinLayer.inert = mode === 'intro' || alpha < pinHitThreshold;
      if (pinLayer.inert && hovering >= 0) clearHighlight();
    }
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
      if (pin.classList.contains('on') !== active) {
        pin.classList.toggle('on',active);
        pin.disabled = !active;
        pin.tabIndex = active ? 0 : -1;
      }
      pin.classList.toggle('selected',chosen);
      if (active || (mode !== 'intro' && p.depth > 0)) {
        pin.style.transform = 'translate3d('+p.x.toFixed(2)+'px,'+p.y.toFixed(2)+'px,0)';
        pin.classList.toggle('flip',p.x > env.width/2);
      }
      any ||= active;
    }
    if (any && !pinLayer.inert) splitTargets();
    if (mode === 'orbit') {
      const lat = camera.lat, lon = shortest(camera.lon);
      const mark = abs(lat).toFixed(1)+'° '+(lat >= 0 ? 'N' : 'S')+'\n'+abs(lon).toFixed(1)+'° '+(lon >= 0 ? 'E' : 'W');
      if ($('position').textContent !== mark) $('position').textContent = mark;
      if ((!any || pinLayer.inert) && !catalogOpen && !path && !touches.size) {
        const hint = pinLayer.inert ? translated('放大地球查看作品点','Zoom in to reveal the markers')
          : translated('转动地球，或从目录定位作品','Rotate Earth or choose a work below');
        if ($('hint').firstElementChild.textContent !== hint) $('hint').firstElementChild.textContent = hint;
        $('hint').classList.add('active','empty');
      } else if ($('hint').classList.contains('empty')) {
        $('hint').classList.remove('empty','active');
        $('hint').firstElementChild.textContent = translated('拖动旋转 · 点选圆点查看作品','Drag to rotate · Select a point');
      }
    }
  }

  // Only the current frame owns its feedback. A retry never changes the work.
  function loadPicture(image,src,alt,retry = false) {
    image.alt = alt;
    if (!retry && image.getAttribute('src') === src && (!image.complete || image.naturalWidth)) return;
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
      clearTimeout(image.waiting);
      state.classList.add('failed');
      state.hidden = false;
      const message = document.createElement('span');
      message.textContent = translated('这幅图未能载入','Image unavailable');
      const again = document.createElement('button'), next = document.createElement('button');
      again.textContent = translated('重试','Retry');
      again.onclick = () => {
        loadPicture(image,src,alt,true);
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
      if (full) wakeViewer();
    };
    image.src = src;
  }
  function refreshArticle(animate = false) {
    if (selected < 0) return;
    const work = works[selected];
    landing.classList.toggle('has-location',!!work.landing);
    $('realm-name').textContent = (work.landing?.place ?? work.name)[language];
    $('realm-score').textContent = (work.landing?.region ?? work.score)?.[language] || '';
    $('bearing').textContent = pad(selected+1)+' / '+pad(works.length);
    $('realm-lang').textContent = translated('EN','中');
    const closeLabel = inRealm() ? translated('关闭作品资料','Close details') : translated('返回地球','Back to Earth');
    $('detail-close').setAttribute('aria-label',closeLabel);
    $('detail-close').title = closeLabel;
    frameLight(work.frames[pageIndex]);
    $('folio').textContent = pad(selected+1);
    const [w,h] = work.sizes?.[pageIndex] || [4700,2000];
    $('enlarge').style.setProperty('--photo-ratio',w/h);
    $('year').hidden = work.year == null;
    $('year').textContent = work.year ?? '';
    const credit = $('work-credit');
    credit.hidden = work.credit === false;
    credit.textContent = credit.hidden ? '' : translated('后期合成　／　余萧','Compositing　/　Yuxiao');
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
    if (!inRealm() || inPanel()) loadPicture($('plate-photo'),photo(work.frames[pageIndex]),work.name[language]);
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
      if (viewer.open && !film.pointers.size && !viewer.querySelector('button:focus-visible')) {
        viewer.classList.add('resting');
      }
    },2100);
  }
  viewer.addEventListener('pointermove',e => { if (e.pointerType === 'mouse') wakeViewer(); });
  viewer.addEventListener('focusin',e => { if (e.target.closest('button')) wakeViewer(); });
  viewer.addEventListener('keydown',wakeViewer);
  viewer.addEventListener('click',e => { if (e.target.closest('button')) wakeViewer(); });
  function boundZoom() {
    const image = $('original'), width = image.naturalWidth || 1, height = image.naturalHeight || 1;
    const fit = min(env.width/width,env.height/height);
    const dx = max(0,(width*fit*film.scale-env.width)/2);
    const dy = max(0,(height*fit*film.scale-env.height)/2);
    film.x = clamp(film.x,-dx,dx);
    film.y = clamp(film.y,-dy,dy);
    image.style.transform = 'translate3d('+film.x+'px,'+film.y+'px,0) scale('+film.scale+')';
    motion?.zoom(film.scale>1);
    $('lightbox').classList.toggle('fit-out',film.scale > 1);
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
    if (selected !== i || pageIndex !== n) {
      if (selected !== i) {
        visit(i,false);
        remember('#work/'+pad(works[i].id),true);
      }
      pageIndex = n;
      refreshArticle();
    }
    const title = works[i].name[language];
    $('viewer-title').textContent = title;
    loadPicture($('original'),original(works[i],n),title);
    motion?.open(works[i].motion && AtlasMotion.packURL(key),!!language,still);
    lastTouch = null;
    wakeViewer();
    $('frame-number').textContent = pad(film.index+1)+'　 /　 '+allFrames.length;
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
    film.index = allFrames.findIndex(entry => entry.i === selected && entry.n === pageIndex);
    drawFrame(0);
    viewer.showModal();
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
  $('view').onclick = $('enlarge').onclick = showViewer;
  $('prev-work').onclick = () => visit(indexOf(selected-1));
  $('next-work').onclick = () => visit(indexOf(selected+1));
  $('detail-close').onclick = () => inRealm() ? info(false) : back();
  $('read').onclick = () => info(true);
  $('watch').onclick = showViewer;
  $('lift').onclick = () => back();
  $('before').onclick = $('prev-work').onclick;
  $('after').onclick = $('next-work').onclick;
  $('realm-lang').onclick = () => $('lang').click();
  $('prev-frame').onclick = () => drawFrame(-1);
  $('next-frame').onclick = () => drawFrame(1);
  $('viewer-close').onclick = () => viewer.close();
  viewer.onclose = () => {
    motion?.close();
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
      $(inPanel()?'enlarge':'watch').focus({ preventScroll:true });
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
    film.drag = film.pointers.size === 1 ? { x:e.clientX, y:e.clientY } : null;
  };
  lightbox.onpointermove = e => {
    const point = film.pointers.get(e.pointerId);
    if (!point) return;
    if (film.pointers.size > 1) {
      const before = fingers(film.pointers);
      point.x = e.clientX; point.y = e.clientY;
      const after = fingers(film.pointers);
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
    atlasSound.drag(hypot(dx,dy)/dt);
    const f = 62/(size.base*pose.zoom);
    const x = -dx*f/max(.45,cos(pose.lat*PI/180)), y = dy*f;
    pose.lon = shortest(pose.lon+x);
    pose.lat = clamp(pose.lat+y,-86,86);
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
    if (catalogOpen) { catalog(false); return; }
    if (!touches.size) {
      zoomGoal = null;
      drag = false;
      started = { x:e.clientX, y:e.clientY, target:e.target, mode };
      stopDrift();
    }
    touches.set(e.pointerId,{ x:e.clientX,y:e.clientY,t:e.timeStamp });
    if (!e.target.closest('.pin')) stage.setPointerCapture(e.pointerId);
    if (touches.size > 1) drag = true;
  });
  stage.addEventListener('pointermove',e => {
    if (e.pointerType === 'mouse') {
      look.x = e.clientX/env.width-.5;
      look.y = e.clientY/env.height-.5;
    }
    const p = touches.get(e.pointerId);
    if (p && started && mode === 'detail' && inRealm()) {
      if (hypot(e.clientX-started.x,e.clientY-started.y)>4) drag = true;
      if (drag && !inPanel() && !path) {
        const before = touches.size>1 ? fingers(touches).dist : 0;
        if (!before) {
          orbitSite.turn = shortest(orbitSite.turn-(e.clientX-p.x)*225/env.width);
          orbitSite.pitch = clamp(orbitSite.pitch+(e.clientY-p.y)*86/env.height,-7,57);
        }
        p.x=e.clientX; p.y=e.clientY;
        if (before) orbitSite.distance=clamp(orbitSite.distance*before/max(1,fingers(touches).dist),.81,1.58);
      }
    }
    if (!p || !started || mode === 'detail') return;
    if (!drag && hypot(e.clientX-started.x,e.clientY-started.y) < 5) return;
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
      if (drag) {
        lastMove = performance.now();
        if (e.timeStamp-p.t > 80 || e.type === 'pointercancel') stopDrift();
      } else if (started && started.mode === 'detail' && mode === 'detail' &&
        !started.target.closest('.pin') && e.type !== 'pointercancel') {
        if (!inRealm()) back();
        else if (inPanel()) info(false);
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
        orbitSite.distance=clamp(orbitSite.distance*exp(clamp(e.deltaY,-140,140)*.0012),.81,1.58);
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
  zoomSlider.parentElement.addEventListener('wheel',wheelZoom,{ passive:false });
  stage.addEventListener('dblclick',e => {
    if (mode === 'orbit' && !e.target.closest('button')) zoomBy(pose.zoom < 3 ? 1.68 : 1/pose.zoom,e.clientX,e.clientY);
  });
  $('zoom-in').onclick = () => { zoomBy(1.34); atlasSound.cue('zoom'); };
  $('zoom-out').onclick = () => { zoomBy(1/1.34); atlasSound.cue('zoom','touch',.84); };
  // Equal travel on the rail gives equal scale ratios, just like the wheel.
  // Follow the rendered camera during a wheel gesture, pinch or reset flight.
  let displayedZoom;
  function syncZoom() {
    const zoom = clamp(pose.zoom,minZoom,maxZoom);
    if (zoom === displayedZoom) return;
    displayedZoom = zoom;
    const level = 100*log(zoom/minZoom)/zoomRange;
    zoomSlider.valueAsNumber = level;
    zoomSlider.style.setProperty('--level',level+'%');
    zoomSlider.setAttribute('aria-valuetext',zoom.toFixed(2)+'×');
    $('zoom-in').disabled = zoom >= maxZoom;
    $('zoom-out').disabled = zoom <= minZoom;
  }
  zoomSlider.oninput = () => {
    if (!handsOn()) return;
    zoomGoal = null;
    stopDrift(24000);
    const level = zoomSlider.valueAsNumber/100;
    pose.zoom = level === 1 ? maxZoom : minZoom*exp(level*zoomRange);
    syncZoom();
  };
  $('reset').onclick = () => explore();
  $('catalog-toggle').onclick = () => catalog(!catalogOpen);
  // Mobile browsers can suppress the click immediately following a flick.
  // Resolve a stationary single-finger tap on the map on pointer-up, and
  // consume its compatibility click if the browser sends one as well.
  // WebKit may send it to the newly revealed photo instead of the original pin.
  let lastTap = null;
  document.addEventListener('pointerdown',() => { lastTap = null; },true);
  document.addEventListener('click',e => {
    if (!lastTap || !e.detail || performance.now()-lastTap.time > 440) return;
    if (hypot(e.clientX-lastTap.x,e.clientY-lastTap.y) > 14) return;
    lastTap = null;
    e.preventDefault();
    e.stopImmediatePropagation();
  },true);
  const tapButtons = ['reset','zoom-in','zoom-out','catalog-toggle','viewer-close','prev-frame','next-frame','fit'];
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
  $('enter').onclick = () => explore({ sound:true });
  $('mute-enter').onclick = () => explore({ silent:true });
  $('brand').onclick = () => mode === 'intro' ? explore() : openHome();

  function settings() {
    body.classList.toggle('still',still);
    if (still) stopDrift();
    $('motion').textContent = still ? translated('开启动效','Enable motion') : translated('减少动效','Less motion');
    $('fullscreen').hidden = !document.fullscreenEnabled;
    $('fullscreen').textContent = document.fullscreenElement ? translated('退出全屏','Exit full screen') : translated('全屏','Full screen');
  }
  function translate() {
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
      pins[i].querySelector('b').textContent = work.name[language];
      pins[i].setAttribute('aria-label',translated('查看作品 · ','View work · ')+work.name[language]);
      entries[i].querySelector('span').textContent = work.name[language];
    });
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
  const menuTrigger = $('menu-open');
  let edgeTimer, leaveTimer;
  function openMenu(hover) {
    if (menu.open || farewell.open || mode === 'detail' || viewer.open || touches.size || body.classList.contains('loading')) return;
    catalog(false); clearHighlight(); stopDrift();
    const current = mode === 'intro' ? $('menu-home') : $('menu-world');
    menu.querySelector('[aria-current]')?.removeAttribute('aria-current');
    current.setAttribute('aria-current','page');
    menuTrigger.setAttribute('aria-expanded','true');
    // Hover leaves the globe interactive. Explicit activation keeps native dialog focus and Escape.
    if (hover) {
      menu.show();
      menu.focus({ preventScroll:true });
    } else menu.showModal();
    menu.scrollTop = 0;
  }
  function cancelEdge() {
    clearTimeout(edgeTimer);
    edgeTimer = null;
  }
  function leaveMenu() {
    cancelEdge();
    if (menu.open && !menu.matches(':modal') && !leaveTimer) {
      leaveTimer = setTimeout(() => menu.close(),140);
    }
  }
  document.addEventListener('pointermove',e => {
    if (e.pointerType !== 'mouse') return;
    if (menu.open) {
      // Use the final width so the pointer can move into the panel as it slides in.
      if (e.clientX > menu.offsetWidth) leaveMenu();
      else {
        clearTimeout(leaveTimer);
        leaveTimer = null;
      }
    } else if (e.buttons || touches.size || (e.clientX > 8 && !menuTrigger.contains(e.target))) {
      cancelEdge();
    } else if (!edgeTimer) {
      edgeTimer = setTimeout(() => {
        edgeTimer = null;
        openMenu(true);
      },75);
    }
  });
  document.addEventListener('pointerleave',leaveMenu);
  window.addEventListener('blur',leaveMenu);
  document.addEventListener('focusin',e => {
    if (menu.open && !menu.matches(':modal') && !menu.contains(e.target)) menu.close();
  });
  menu.onclose = () => {
    clearTimeout(leaveTimer);
    leaveTimer = null;
    menuTrigger.setAttribute('aria-expanded','false');
  };
  menuTrigger.onclick = () => openMenu(false);
  menu.querySelector('.menu-close').onclick = () => menu.close();
  menu.onclick = e => { if (e.clientX > menu.offsetWidth) menu.close(); };
  $('menu-home').onclick = () => { menu.close(); openHome(); };
  $('menu-world').onclick = () => { menu.close(); explore(); };
  $('menu-catalog').onclick = () => {
    menu.close();
    if (mode !== 'orbit') explore({ instant:true });
    catalog(true);
  };
  $('motion').onclick = () => {
    manualMotion = true;
    still = !still;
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
  $('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { $('fullscreen').hidden = true; }
  };
  document.addEventListener('fullscreenchange',settings);
  document.addEventListener('pointerdown',e => {
    cancelEdge();
    if (menu.open && !menu.contains(e.target)) menu.close();
    if (catalogOpen && !e.target.closest('.dock')) catalog(false);
  });
  document.addEventListener('keydown',e => {
    if (menu.open && e.key === 'Escape' && !menu.matches(':modal')) {
      e.preventDefault();
      menu.close();
      return;
    }
    if (!world || e.altKey || e.metaKey || e.ctrlKey || menu.open || farewell.open) return;
    if (viewer.open) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') drawFrame(e.key === 'ArrowRight' ? 1 : -1);
      if (e.key === '+' || e.key === '=') imageZoom(film.scale*1.28);
      if (e.key === '-') imageZoom(film.scale/1.28);
      return;
    }
    const key = e.key;
    if (e.target===landing && (key==='Enter'||key===' ')) { e.preventDefault();showViewer();return; }
    if (e.target === zoomSlider && (key.startsWith('Arrow') || key === 'Home' || key === 'End')) return;
    if (key === 'Escape') {
      if (catalogOpen) { catalog(false); $('catalog-toggle').focus(); }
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
      if (key === 'ArrowRight' || key === 'ArrowLeft') visit(indexOf(selected+(key === 'ArrowRight' ? 1 : -1)));
    } else if (key.startsWith('Arrow')) {
      e.preventDefault();
      if (!handsOn()) return;
      stopDrift();
      const amount = 11/pose.zoom;
      if (key === 'ArrowLeft' || key === 'ArrowRight') pose.lon = shortest(pose.lon+(key === 'ArrowRight' ? amount : -amount));
      else pose.lat = clamp(pose.lat+(key === 'ArrowUp' ? amount : -amount),-86,86);
    } else if (['+','=','-'].includes(key)) zoomBy(key === '-' ? 1/1.25 : 1.25);
    else if (mode === 'intro' && (key === 'Enter' || key === ' ') && document.activeElement === body) {
      e.preventDefault();
      explore({ silent:true });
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
  // During sustained slow movement, shrink only the GPU drawing buffer.
  // Keep CSS hit areas and image resolution intact. Ignore deliberate idle
  // throttling, shader startup and the first frame after a tab switch.
  let slowFrames = 0, renderScale = 1;
  function adaptRenderScale(ms,active) {
    if (!portable || world.renderer !== 'webgl2' || viewer.open || menu.open || still ||
        !(active || inRealm()) || ms>250) {
      slowFrames = 0;
      return;
    }
    slowFrames = ms>41 ? slowFrames+1 : max(0,slowFrames-2);
    if (slowFrames>=18 && renderScale>.65) {
      env.renderScale = renderScale = max(.65,renderScale*.8);
      slowFrames = 0;
    }
  }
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
    const active = path || zoomGoal || touches.size || zoomSlider.matches(':active') || abs(inertia.x)+abs(inertia.y) > .1;
    const minStep = (active || (inRealm() && !still && !viewer.open)) ? (world.renderer === 'canvas' ? 28 : 6)
      : viewer.open || menu.open || still ? 91 : world.renderer === 'canvas' ? 62 : 25;
    if (prev && ms < minStep) return;
    adaptRenderScale(ms,active);
    prev = now;
    const dt = clamp(ms/1000,.001,.068);
    if (!still && !menu.open && !viewer.open) {
      env.age += dt;
      env.mouseX = mix(env.mouseX,look.x,1-exp(-dt*3));
      env.mouseY = mix(env.mouseY,look.y,1-exp(-dt*3));
    }
    if (path) {
      const progress = clamp((now-path.start)/path.duration);
      advance(progress);
    } else if (farewell.open) {
      if (!still) pose.lon = shortest(28 + max(0,now-finaleStart-1450)*.018);
    }
    else if (zoomGoal) {
      const {value,x,y} = zoomGoal;
      const complete = still || abs(value-pose.zoom) < .0009;
      stepZoom(complete ? value : blend(pose.zoom,value,1-exp(-dt*15)),x,y);
      if (complete) zoomGoal = null;
    }
    else if (mode !== 'detail' && !touches.size && !menu.open && !catalogOpen && !still && hovering < 0) {
      const rate = exp(-dt*4.8);
      pose.lon = shortest(pose.lon + inertia.x*(1-rate)/4.8);
      pose.lat = clamp(pose.lat + inertia.y*(1-rate)/4.8,-86,86);
      inertia.x *= rate; inertia.y *= rate;
      if (now > quietUntil && pose.zoom < 1.38) {
        pose.lon = shortest(pose.lon + (mode === 'intro' ? .98 : .49)*dt);
      }
    }
    paint(now,!active);
  }
  function paint(now,resolve) {
    if (mode === 'orbit') syncZoom();
    const camera = getCamera();
    if (resolve) resolveTerrain(camera);
    if (!viewer.open) {
      env.software = world.renderer === 'canvas';
      env.climate = localWeather(camera,now);
      env.still=still;
      env.models=AtlasLandmarks.models(camera,env,world,works,now);
      world.draw(camera,env);
      journey.draw(camera,env);
    }
    markPins(camera,now);
    if (inRealm() && landing.classList.contains('arrived')) pinLayer.inert = true;
  }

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
    const slow = setTimeout(() => { $('load-error').hidden = false; },3500);
    $('load-label').textContent = translated('正在构建世界','Building the globe');
    world = await AtlasPlanet.create($('planet'),(done,total) => {
      $('loaded').style.strokeDashoffset = 100*(1-done/total);
      $('load-label').textContent = translated('正在绘制地球','Rendering Earth')+'　'+done+' / '+total;
    }).finally(() => clearTimeout(slow));
    world.draw(getCamera(),env);
    $('load-error').hidden = true;
    $('loaded').style.strokeDashoffset = '0';
    $('load-label').textContent = translated('地球已就绪','Earth is ready');
    if (location.hash) route();
    else if (!still) {
      Object.assign(pose, { ...intro, zoom:.91, lon:89, air:1.32 });
      fly(intro,2270,'intro');
    }
    tick(performance.now());
    body.classList.remove('loading');
    atlasSound.beginTitle();
  }
  start().catch(error => {
    console.error(error);
    $('load-label').textContent = translated('地球暂时无法载入','The globe could not load');
    $('retry-globe').hidden = false;
    $('load-error').hidden = false;
  });
})();
