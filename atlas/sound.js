'use strict';

// One audio context for the globe, visitor cues and local stereo scores.
// No score is requested until the visitor opts into sound and visits its work.
const atlasSound = (() => {
  let ctx, master, wind, tone, noise, breeze, scene, sceneGain, on = false;
  let current = '', quiet = false;
  // The visitor's existing master owns volume, score ducking, and visibility.
  // Keep the title and the orbit on one transport. Browsers that suspend
  // audio at startup still offer the title toggle and both entry choices.
  function beginTitle() {
    if (!available || document.body.dataset.mode !== 'intro') return;
    if (document.hidden) {
      document.addEventListener('visibilitychange',beginTitle,{once:true});
      return;
    }
    try {
      if (!ctx) setup();
      if (ctx.state === 'running') return enable(true);
      // A new context may need a moment to become active. Don't wait for a
      // future, unrelated gesture or play through a silent entry.
      const ready = () => {
        if (ctx.state === 'running' && !on && !document.hidden &&
            document.body.dataset.mode === 'intro') enable(true);
      };
      ctx.addEventListener('statechange',ready,{once:true});
      setTimeout(() => ctx?.removeEventListener('statechange',ready),450);
    } catch {
      available = false;
      labels();
    }
  }
  // The shared portfolio player has no globe or interface volume controls.
  const amount = document.querySelector('#cue-level');
  const live = new Map();
  const last = new Map();
  let fx, destination = 0;
  let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const preference = () => Number(amount?.value ?? 0) / 100;
  const portable = document.documentElement.dataset.mobile === 'true';
  let bank, loadingCues, pendingEntry = 0;
  function audioBytes(data) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(data);
    const raw = atob(data);
    const bytes = new Uint8Array(raw.length);
    for (let i=0; i<raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
  }
  // Effects are optional. Loading or decoding them must never block Earth.
  function prepareCues() {
    if (!amount || !on || !ctx || reduced || !preference() || loadingCues || bank) return;
    loadingCues = true;
    const tag = document.createElement('script');
    tag.src = 'atlas/cues.js';
    tag.onload = tag.onerror = async () => {
      tag.remove();
      try {
        if (typeof cueBank !== 'undefined') bank = cueBank;
        else if (tag.clips) {
          const clips = new Map();
          await Promise.allSettled(Object.entries(tag.clips).map(async ([key,data]) => {
            clips.set(key,await ctx.decodeAudioData(audioBytes(data).buffer));
          }));
          if (clips.size) bank = {has:key => clips.has(key),get:(_,key) => clips.get(key)};
        }
        if (bank && pendingEntry > performance.now() && document.body.dataset.mode === 'orbit') {
          cue('enter','travel',1.17);
        }
      } finally {
        pendingEntry = 0;
        loadingCues = false;
        delete tag.clips;
      }
    };
    document.head.append(tag);
  }
  function stopCue(group) {
    const list = live.get(group);
    if (!list?.size || !ctx) return;
    const now = ctx.currentTime;
    for (const { src, env } of list) {
      env.gain.cancelScheduledValues(now);
      env.gain.setTargetAtTime(.0001,now,.012);
      src.stop(now + .068);
    }
    live.delete(group);
  }
  function clearCues() {
    pendingEntry = 0;
    destination = 0;
    for (const group of [...live.keys()]) stopCue(group);
  }
  if (amount) amount.oninput = () => {
    if (fx) fx.gain.setTargetAtTime(preference(),ctx.currentTime,.02);
    if (!preference()) clearCues();
    else prepareCues();
    amount.nextElementSibling.textContent = amount.value + '%';
  };
  function motion(value) {
    reduced = value;
    if (value) clearCues();
    else prepareCues();
  }
  function cue(key,group='touch',scale=1,wait=0,stack=false,pan=0) {
    if (!ctx || !on || reduced || document.hidden || !preference()) return;
    if (!bank) {
      if (key === 'enter') pendingEntry = performance.now()+850;
      return;
    }
    if (!bank.has(key)) return;
    const now = ctx.currentTime;
    if (now-(last.get(key) ?? -100) < (key==='zoom' ? .121 : .073)) return;
    last.set(key,now);
    if (ctx.state==='suspended') ctx.resume().catch(()=>{});
    if (!fx) {
      fx = ctx.createGain();
      fx.gain.value = preference();
      fx.connect(master);
    }
    if (!stack) stopCue(group);
    if (!live.has(group)) live.set(group,new Set());
    const nodes = live.get(group);
    const src=ctx.createBufferSource(),env=ctx.createGain(),item={src,env};
    nodes.add(item);
    src.buffer=bank.get(ctx,key);
    if (['next','prev','zoom','toggle'].includes(key)) src.playbackRate.value=.97+Math.random()*.06;
    env.gain.setValueAtTime(scale,now);
    const pos=pan && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pos) {
      pos.pan.value=pan;
      src.connect(pos).connect(env).connect(fx);
    } else src.connect(env).connect(fx);
    src.onended=()=>{
      nodes.delete(item);
      src.disconnect();
      pos?.disconnect();
      env.disconnect();
      if (!nodes.size && live.get(group)===nodes) live.delete(group);
    };
    src.start(now+wait);
  }
  function dive(id) {
    pendingEntry = 0;
    // A keyboard visit may follow dialog.close() before the asynchronous close event clears ducking.
    if (!on || reduced || !ctx || document.hidden || document.getElementById('viewer').open) return;
    stopCue('point');
    stopCue('panel');
    stopCue('touch');
    stopCue('arrival');
    stopCue('travel');
    destination = id;
    cue('pick','travel',1.12);
    cue('dive','travel',.68,.26,true);
  }
  function arrive(id) {
    if (destination !== id) return;
    destination = 0;
    if (!document.getElementById('viewer').open) cue('land'+id,'arrival',.88);
  }
  function travel(key) {
    clearCues();
    cue(key,'travel',key==='enter'?1.17:.99);
  }
  // A single loop, held under the globe only. Keep the playback position when
  // ducked, so the visitor never hears the same opening after every return.
  let skyBus,skySource,loadingSky=false,skyRetryAt=0;
  const depthControl=document.getElementById('sky-level');
  const orbitLevel=()=>Number(depthControl?.value ?? 0)/100;
  function syncOrbit() {
    const showing=on && !scoreId && !current;
    if (skyBus) skyBus.gain.setTargetAtTime(showing ? orbitLevel() : 0,ctx.currentTime,showing ? .88 : .154);
    if (!showing || !orbitLevel() || loadingSky || skySource || ctx.currentTime<skyRetryAt) return;
    loadingSky=true;
    const file=document.createElement('script');
    file.src='atlas/orbit.js';
    const fail=()=>{
      file.remove();loadingSky=false;skyRetryAt=ctx.currentTime+4;
    };
    file.onerror=fail;
    file.onload=async()=>{
      try {
        let src=file.orbit;
        delete file.orbit;
        file.remove();
        if (!on) { loadingSky=false; return; }
        const bytes=audioBytes(src);
        const buffer=await ctx.decodeAudioData(bytes.buffer);
        if(buffer.numberOfChannels!==2 || Math.abs(buffer.duration-96)>.01) throw Error('Invalid sky loop');
        if (!on) { loadingSky=false; return; }
        skyBus=ctx.createGain();
        skyBus.gain.value=0;
        skyBus.connect(master);
        skySource=ctx.createBufferSource();
        skySource.buffer=buffer;
        skySource.loop=true;
        skySource.connect(skyBus);
        skySource.start();
        loadingSky=false;
        mixAmbience();
        if (!scoreId && !current && document.body.dataset.mode === 'intro') {
          skyBus.gain.setTargetAtTime(orbitLevel(),ctx.currentTime,.22);
        }
      } catch {fail()}
    };
    document.head.append(file);
  }
  if (depthControl) depthControl.oninput=()=>{
    depthControl.nextElementSibling.textContent=depthControl.value+'%';
    if(ctx && skyBus) skyBus.gain.setTargetAtTime(on&&!current&&!scoreId ? orbitLevel():0,ctx.currentTime,.04);
    else if(ctx) syncOrbit();
  };

  const buttons = document.querySelectorAll('.wave-button');
  const title = document.getElementById('score-title');
  const Context = window.AudioContext || window.webkitAudioContext;
  let available = !!Context;
  const tracks = new Map(atlasWorks.filter(w => w.score).map(w => [w.id,w.score]));
  const buffers = new Map();
  let scoreId = 0, player = null, position = 0, failed = false;
  function labels() {
    const en = document.documentElement.lang === 'en';
    const name = tracks.get(scoreId)?.[en ? 1 : 0];
    const base = en ? 'Music and ambience' : '音乐与环境声';
    const unavailable = en ? 'Audio unavailable in this browser' : '当前浏览器不支持声音';
    title.hidden = !name;
    title.parentElement.classList.toggle('has-score',!!name);
    if (name) {
      title.textContent = !available ? (en ? 'No audio' : '声音不可用')
        : !on ? (en ? 'Play music' : '听配乐')
        : failed ? (en ? 'Ambience only' : '仅环境声')
        : player ? name : (en ? 'Loading…' : '载入中…');
    }
    for (const b of buttons) {
      b.setAttribute('aria-pressed',String(on));
      b.disabled = !available;
      const label = !available ? unavailable : b.id === 'title-audio' ? (en ? 'Opening music' : '开场音乐') : name && b.id !== 'sound' ? base+' · '+name : base;
      b.setAttribute('aria-label',label);
      b.title = label;
    }
    if (!available) {
      const enter = document.getElementById('enter');
      if (!enter) return;
      enter.querySelector('span').textContent = en ? 'Explore' : '开始探索';
      enter.querySelector('.speaker').setAttribute('hidden','');
      enter.title = unavailable;
    }
  }
  function loadScore(id) {
    if (buffers.has(id)) return buffers.get(id);
    const ready = new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = 'atlas/score-'+id+'.js';
      script.fetchPriority = 'high';
      const finish = () => {
        clearTimeout(timeout);
        script.remove();
        script.onload = script.onerror = null;
        if (script.score) resolve(script.score);
        else reject(new Error('Score unavailable'));
        delete script.score;
      };
      // Never discard a valid slow network response while the visitor is
      // still in this scene. The browser reports network failures via error.
      const timeout = location.protocol === 'file:' ? setTimeout(finish,15000) : null;
      script.onload = script.onerror = finish;
      document.head.append(script);
    }).then(data => {
      if (portable && (!on || id !== scoreId)) throw Error('Score superseded');
      return ctx.decodeAudioData(audioBytes(data).buffer);
    }).catch(error => {
      if (buffers.get(id) === ready) buffers.delete(id);
      throw error;
    });
    if (buffers.size >= (portable ? 1 : 3)) buffers.delete(buffers.keys().next().value);
    buffers.set(id,ready);
    return ready;
  }
  function fadeOut(pause) {
    if (!player) return;
    const { source, level, start } = player;
    const now = ctx.currentTime;
    if (pause) position = (now-start) % source.buffer.duration;
    level.gain.setTargetAtTime(0,now,pause ? .015 : .19);
    source.stop(now+(pause ? .095 : 1.04));
    player = null;
  }
  // Keep each approved mix intact, including the purely instrumental one.
  // Synthesized ambience fills loading, playback failures and unscored scenes.
  function mixAmbience() {
    if (!ctx) return;
    const now = ctx.currentTime;
    syncOrbit();
    const orbitReady=!!skySource && !scoreId && !current;
    const [type,frequency,gain] = moods[current] || ['lowpass',400,0];
    scene.type = type;
    scene.frequency.setTargetAtTime(frequency,now,.14);
    sceneGain.gain.setTargetAtTime(player ? 0 : gain,now,.28);
    tone.gain.setTargetAtTime(player || orbitReady ? 0 : .31,now,.31);
    breeze.gain.cancelScheduledValues(now);
    breeze.gain.setTargetAtTime(player || orbitReady ? 0 : .07,now,.32);
  }
  async function startScore(id) {
    try {
      const buffer = await loadScore(id);
      // Decoding may finish after a swipe, Back, or a mute.
      if (!on || id !== scoreId || player) return;
      const source = ctx.createBufferSource(), level = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.connect(level).connect(master);
      const now = ctx.currentTime;
      level.gain.setValueAtTime(0,now);
      level.gain.setTargetAtTime(.43,now,position ? .055 : .54);
      source.onended = () => { source.disconnect(); level.disconnect(); };
      source.start(now,position);
      player = { source, level, start:now-position };
      mixAmbience();
    } catch {
      if (id !== scoreId || !on || player) return;
      failed = true;
    }
    labels();
  }
  const moods = {
    rain:  ['highpass',2300,.018,196],
    sand:  ['bandpass',790,.053,293.66],
    wisp:  ['bandpass',320,.058,220],
    ember: ['lowpass',570,.090,146.83],
    snow:  ['bandpass',1480,.030,739.99],
    gold:  ['highpass',5300,.005,880],
    dawn:  ['bandpass',470,.022,493.88],
    shade: ['lowpass',240,.115,110]
  };

  function setup() {
    ctx = new Context();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 7, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let j = 0; j < samples.length; j++) samples[j] = Math.random()*2-1;
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    wind = ctx.createBiquadFilter();
    wind.type = 'lowpass';
    wind.frequency.value = 450;
    breeze = ctx.createGain();
    breeze.gain.value = .11;
    source.connect(wind).connect(breeze).connect(master);
    scene = ctx.createBiquadFilter();
    sceneGain = ctx.createGain();
    sceneGain.gain.value = 0;
    source.connect(scene).connect(sceneGain).connect(master);
    source.start();
    tone = ctx.createGain();
    tone.gain.value = .53;
    tone.connect(master);
    for (const [pitch, amplitude, rate] of [[73.416,.027,.065],[110,.016,.055],[146.83,.018,.045],[220.4,.014,.06],[329.63,.009,.031]]) {
      const voice = ctx.createOscillator(), gain = ctx.createGain();
      voice.frequency.value = pitch;
      gain.gain.value = amplitude;
      voice.connect(gain).connect(tone);
      const lfo = ctx.createOscillator(), mod = ctx.createGain();
      lfo.frequency.value = rate;
      mod.gain.value = amplitude*.75;
      lfo.connect(mod).connect(gain.gain);
      voice.start();
      lfo.start();
    }
  }
  function volume() {
    if (ctx) master.gain.setTargetAtTime(on && !document.hidden ? (quiet ? (scoreId ? .4 : .32) : .8) : 0, ctx.currentTime, on ? .11 : .012);
  }
  function enable(wanted) {
    if (!available || (!wanted && !ctx)) return;
    try {
      if (!ctx) setup();
      if (wanted) ctx.resume().catch(() => enable(false));
      on = wanted;
      if (on) prepareCues();
      volume();
      if (!on) { clearCues(); fadeOut(true); }
      ambience(current,scoreId);
    } catch {
      ctx?.close().catch(() => {});
      ctx = null;
      available = on = false;
      labels();
    }
  }
  function ambience(kind,workId = 0) {
    current = kind;
    const id = tracks.has(workId) ? workId : 0;
    if (id !== scoreId) {
      fadeOut(false);
      position = 0;
      scoreId = id;
      if (quiet) volume();
    }
    failed = false;
    mixAmbience();
    labels();
    if (on && id && !player) startScore(id);
  }
  function fly(forward = true, kind = '', duration = 1.5, workId = 0) {
    ambience(kind,workId);
    if (!on || quiet || document.hidden) return;
    const now = ctx.currentTime;
    wind.frequency.cancelScheduledValues(now);
    wind.frequency.setTargetAtTime(forward ? 1450 : 830,now,duration*.18);
    wind.frequency.setTargetAtTime(390,now+duration*.48,.32);
  }
  function drag(speed) {
    if (!on || document.hidden || scoreId) return;
    const now = ctx.currentTime;
    breeze.gain.cancelScheduledValues(now);
    breeze.gain.setTargetAtTime((skySource?0:.07)+Math.min(1,speed)*.053,now,.08);
    breeze.gain.setTargetAtTime(skySource?0:.07,now+.09,.26);
  }
  buttons.forEach(button => { button.onclick = () => { enable(!on); if (on && button.id !== 'title-audio') cue('toggle'); }; });
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) clearCues();
    volume();
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (on) ctx.resume().catch(() => enable(false));
  });
  window.addEventListener('pagehide',() => ctx?.suspend());
  window.addEventListener('pageshow',() => { if (on) ctx?.resume(); });
  return { enable, beginTitle, fly, cue, dive, arrive, travel, motion, drag, ambience, labels, hush(value) { quiet = value; volume(); } };
})();
