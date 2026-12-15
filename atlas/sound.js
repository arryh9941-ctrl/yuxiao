'use strict';
// 48 kHz mix. Cameras are transformed into listener space, so the
// stable score and the directional flight cues never inherit an unrelated yaw.
const atlasField = (() => {
  const sites = {"1":{"arrival":[[-72,-12],[7,-23],[94,1]],"field":[[-22,-12],[33,18]],"length":92,"wet":0.39,"hit":1.22},"4":{"arrival":[[32,61],[9,18],[-24,-20]],"field":[[-59,-19],[101,58]],"length":80,"wet":0.43,"hit":1.34},"5":{"arrival":[[-52,-3],[22,24],[157,27]],"field":[[-44,-17],[77,29]],"length":92,"wet":0.43,"hit":1.18},"6":{"arrival":[[29,-5],[-9,-13],[-77,-29]],"field":[[32,6],[-116,27]],"length":92,"wet":0.49,"hit":1.14},"7":{"arrival":[[-38,3],[17,7],[146,30]],"field":[[48,3],[-98,48]],"length":92,"wet":0.52,"hit":1.12},"8":{"arrival":[[-83,-4],[-18,9],[136,29]],"field":[[-39,5],[94,30]],"length":80,"wet":0.46,"hit":1.26},"9":{"arrival":[[19,31],[63,53],[136,64]],"field":[[37,16],[-74,68]],"length":92,"wet":0.57,"hit":1.18},"10":{"arrival":[[-64,18],[26,44],[126,37]],"field":[[-36,-4],[113,47]],"length":92,"wet":0.48,"hit":1.16},"11":{"arrival":[[38,6],[5,-12],[-49,-21]],"field":[[27,-11],[-64,46]],"length":92,"wet":0.42,"hit":1.28},"12":{"arrival":[[-40,4],[13,13],[112,39]],"field":[[-53,-11],[108,36]],"length":84,"wet":0.31,"hit":1},"13":{"arrival":[[-40,4],[13,13],[113,39]],"field":[[-53,5],[116,40]],"length":84,"wet":0.26,"hit":1}};
  const setting = 'yx-listening-v1';
  let mode = 'phones';
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const radians = Math.PI/180;
  const control = document.getElementById('listening');
  const here = document.getElementById('listening-here');
  const objects = new Set();
  const groups = new Set();
  const axes = ['music','ambient','bass','room'];
  function pref(k) {
    const el = document.getElementById('mix-'+k);
    if (el) return Number(el.value)/100;
    try {
      const value=localStorage.getItem('yx-volume-mix-'+k);
      if (value!==null) return clamp(Number(value)||0,0,100)/100;
    } catch {}
    return 1;
  }
  function label() {
    if (!here) return;
    const en = document.documentElement.lang === 'en';
    here.textContent = mode === 'phones' ? (en ? 'Headphones' : '耳机') : (en ? 'Stereo' : '外放');
    here.setAttribute('aria-label',mode==='phones'
      ? (en ? 'Spatial headphones. Switch to stereo speakers' : '耳机空间声，切换到扬声器立体声')
      : (en ? 'Stereo speakers. Switch to spatial headphones' : '扬声器立体声，切换到耳机空间声'));
    here.title = here.getAttribute('aria-label');
    here.hidden = !supports(frame.id);
  }
  function change(next,write=false) {
    if (!['stereo','phones'].includes(next)) next='auto';
    mode=next==='auto' ? (Immersion.route==='phones'?'phones':'stereo') : next;
    if (control) control.value=next;
    if (write) try { localStorage.setItem(setting,next); } catch {}
    for (const item of objects) item.switchMode();
    for (const active of groups) active.gains();
    label();
  }
  function restore() {
    try { change(localStorage.getItem(setting) || 'auto'); } catch { change('auto'); }
  }
  let frame = {id:0,turn:0,pitch:0,distance:1,x:0,y:0,open:false,focus:1};
  restore();
  window.addEventListener('storage',e=>{ if(e.key===setting) change(e.newValue); });
  window.addEventListener('pageshow',restore);
  window.addEventListener('atlas-output',restore);
  if (control) control.onchange = () => change(control.value,true);
  if (here) here.onclick = () => change(mode==='phones'?'stereo':'phones',true);
  for (const k of axes) {
    const el = document.getElementById('mix-'+k);
    if (!el) continue;
    el.oninput = () => {
      el.nextElementSibling.textContent = el.value+'%';
      for (const scene of groups) scene.gains();
      window.dispatchEvent(new Event('atlas-mix'));
    };
  }
  // Both spatializers consume the same sample clock. A short crossfade changes
  // renderer without seeking or touching loop points. No HRTF on stereo beds.
  function object(ctx,src,dst) {
    const leftRight = ctx.createPanner();
    leftRight.panningModel = 'equalpower';
    let binaural;
    try {
      binaural = ctx.createPanner();
      binaural.panningModel = 'HRTF';
      if (binaural.panningModel!=='HRTF') binaural=null;
    } catch { binaural = null; }
    const paths = [leftRight,binaural].filter(Boolean).map(node => {
      node.distanceModel='inverse';
      node.refDistance=1;
      node.rolloffFactor=.30;
      const gain = ctx.createGain();
      src.connect(node).connect(gain).connect(dst);
      return {node,gain};
    });
    const obj = {
      switchMode(initial=false) {
        const spatial=mode==='phones' && binaural;
        for (const {node,gain} of paths) {
          const level = node===(spatial || leftRight) ? 1 : 0;
          if (initial) gain.gain.value = level;
          else gain.gain.setTargetAtTime(level,ctx.currentTime,.017);
        }
      },
      at(x,y,z,now=ctx.currentTime,first=false) {
        for (const {node} of paths) {
          if (!node.positionX) { node.setPosition(x,y,z); continue; }
          const pos=[x,y,z];
          [node.positionX,node.positionY,node.positionZ].forEach((p,i)=>{
            if (first) p.setValueAtTime(pos[i],now);
            else p.setTargetAtTime(pos[i],now,.045);
          });
        }
      },
      fly(key,start,duration) {
        const side = key==='diveL' ? -1 : 1;
        const pass = key==='diveL' ? .83 : 1.46;
        const move = sites[Number(key.slice(6))]?.arrival;
        const arc = move?.map(([a,e],i)=>{
          const r=[2.57,.94,2.41][i], l=r*Math.cos(e*radians);
          return [[0,.66/duration,1][i], l*Math.sin(a*radians), r*Math.sin(e*radians), -l*Math.cos(a*radians)];
        });
        const points = key==='detail4' ?
          [[0,1.7,2.2,-1.8],[.46,-.22,.14,-.86],[1,-1.5,-1.29,-1.43]] :
          key==='detail7' ? [[0,-1.97,.91,-2.14],[.57,-.23,.21,-.86],[1,1.94,.69,2.36]] :
          arc || [[0,.23*side,1.76,-4.9],[pass/duration,.79*side,.08,0],[1,1.13*side,-.46,4.68]];
        for (const {node} of paths) {
          if (!node.positionX) { node.setPosition(points[1][1],points[1][2],points[1][3]); continue; }
          for (let axis=0;axis<3;axis++) {
            const p=[node.positionX,node.positionY,node.positionZ][axis];
            p.setValueAtTime(points[0][axis+1],start);
            for (const row of points.slice(1)) p.linearRampToValueAtTime(row[axis+1],start+row[0]*duration);
          }
        }
      },
      dispose() {
        for (const {node,gain} of paths) { node.disconnect(); gain.disconnect(); }
        objects.delete(obj);
      }
    };
    obj.switchMode(true);
    objects.add(obj);
    return obj;
  }
  function supports(id) { return !!sites[id]; }
  async function load(id,signal,read) {
    const q=['rest','bass','bed','focus','air','room'];
    const result={id};
    async function loadPart() {
      while (q.length) {
        if (signal.aborted) throw Error('Cancelled');
        const key=q.shift();
        if(key!=='rest' && key!=='bass')await new Promise(resolve=>setTimeout(resolve,18));
        if(signal.aborted)throw Error('Cancelled');
        const buf=await read('spatial-'+id+'-'+key,'stem',signal);
        if (signal.aborted) throw Error('Cancelled');
        const channels=(key==='focus'||key==='air')?1:2;
        if (buf.numberOfChannels!==channels) throw Error('Invalid stem layout');
        if (key!=='room' && Math.abs(buf.duration-(sites[id].length-12))>.0001) throw Error('Invalid stem duration');
        result[key]=buf;
      }
    }
    try {
      if((navigator.hardwareConcurrency||8)<=4)await loadPart();
      else await Promise.all([loadPart(),loadPart()]);
    } catch (error) {
      q.length=0;
      throw error;
    }
    return result;
  }
  function play(ctx,master,s,position,quiet) {
    const all=[], sources=[], start=ctx.currentTime+.025;
    const node = n => { all.push(n); return n; };
    function gain(to,initial=1) {
      const g=node(ctx.createGain());
      g.gain.value=initial;
      if (to) g.connect(to);
      return g;
    }
    const level=gain(master,0);
    const music=gain(level),bass=gain(level),ambient=gain(level),room=gain(ambient);
    // Scene-specific, level-calibrated 24 bit IR, not Web Audio's automatic normalization.
    const reverb=node(ctx.createConvolver());
    reverb.normalize=false;
    reverb.buffer=s.room;
    reverb.connect(room);
    const source = (name,to) => {
      const n=node(ctx.createBufferSource());
      n.buffer=s[name];
      n.loop=true;
      if (to) n.connect(to);
      sources.push(n);
      return n;
    };
    const rest=source('rest',music);
    source('bass',bass);
    source('bed',ambient);
    const focus=source('focus'), air=source('air');
    const foreground=object(ctx,focus,ambient), sky=object(ctx,air,ambient);
    focus.connect(gain(reverb,.5));
    air.connect(gain(reverb,.27));
    const depth=gain(reverb,.083);
    music.connect(depth);
    const gentle=[1,5,10].includes(s.id);
    let first=true, lastTick=-1, panel=false, full=quiet;
    const active={
      level, source:rest, start:start-position,
      gains() {
        const t=ctx.currentTime;
        const db=Immersion.speaker?({1:.3,6:.3,7:.2}[s.id]||0):0;
        const set=(g,v)=>{const target=g===room?v:v*Math.pow(10,db/20);if(first)g.gain.value=target;else g.gain.setTargetAtTime(target,t,gentle?.55:.113);};
        if (gentle) {
          const level=full ? .94 : panel ? .97 : 1;
          set(music,pref('music')*level);
          set(bass,pref('bass')*(mode==='stereo' ? .96 : 1)*level);
          set(ambient,pref('ambient')*(full ? .78 : panel ? .88 : 1));
          set(room,pref('room')*sites[s.id].wet);
          return;
        }
        set(music,pref('music')*(panel?.96:1));
        set(bass,pref('bass')*(mode==='stereo'?.96:1)*(panel?.95:1));
        set(ambient,pref('ambient')*(full?.78:panel?.88:1));
        set(room,pref('room')*sites[s.id].wet);
      },
      hush(value) { full=value;active.gains(); },
      track(f) {
        if (f.id!==s.id) return;
        if (!first && f.open!==panel) { panel=f.open;active.gains(); }
        if (!first && ctx.currentTime-lastTick<.024) return;
        lastTick=ctx.currentTime;
        const yaw=f.turn*radians;
        const pitch=clamp(f.pitch,-10,57)*radians;
        const range=clamp(f.distance,.81,1.58);
        // Offset masonry and ceiling sources stay fixed in world space. Project
        // both through the real orbit, pitch, zoom and the sliding panel's lens shift.
        function project(obj,azimuth,height,radius,zBase) {
          const a=yaw+azimuth;
          const x=Math.sin(a)*radius;
          const z=zBase*range+Math.cos(a)*radius;
          const depth=z*Math.cos(pitch)+height*Math.sin(pitch);
          const elevation=height*Math.cos(pitch)-z*Math.sin(pitch);
          const dist=1+1.65*(1-f.focus);
          obj.at((x+f.x*.94)*dist,(elevation+f.y*.83)*dist,-depth*dist,ctx.currentTime,first);
        }
        if (s.id===4) {
          project(foreground,-1.02,-.37,.76,.84);
          project(sky,1.77,1.44,.95,.38);
        } else if (s.id===7) {
          project(foreground,.84,.06,.74,.95);
          project(sky,-1.72,1.06,1.11,.37);
        } else {
          const [[az,el],[azHigh,elHigh]]=sites[s.id].field;
          project(foreground,az*radians,Math.sin(el*radians)*1.27,.85,.95);
          project(sky,azHigh*radians,Math.sin(elHigh*radians)*1.66,1.14,.46);
        }
        first=false;
      },
      stop(when) {
        groups.delete(active);
        for (const n of sources) n.stop(when);
      }
    };
    rest.onended=()=>{
      foreground.dispose();
      sky.dispose();
      for (const n of all) n.disconnect();
      groups.delete(active);
    };
    groups.add(active);
    panel=frame.id===s.id && frame.open;
    active.gains();
    active.track(frame.id===s.id ? frame : {id:s.id,turn:0,pitch:0,distance:1,x:0,y:0,open:false,focus:0});
    level.gain.setTargetAtTime(.77,start,position?.042:.25);
    for (const n of sources) n.start(start,position);
    return active;
  }
  function camera(id,turn,pitch,distance,x,y,open,focus) {
    const changed=frame.id!==id;
    frame={id,turn,pitch,distance,x,y,open,focus};
    if (changed) label();
    for (const active of groups) active.track(frame);
  }
  function out(ctx,master) {
    const limit=ctx.createDynamicsCompressor();
    limit.threshold.value=-4.4;
    limit.knee.value=1.2;
    limit.ratio.value=18;
    limit.attack.value=.0013;
    limit.release.value=.113;
    // Reserve headroom for simultaneous interface gestures at 100% and overs.
    const guard=ctx.createWaveShaper();
    const table=new Float32Array(32769);
    for (let i=0;i<table.length;i++) {
      const x=i/16384-1, a=Math.abs(x);
      table[i]=a<.65 ? x : Math.sign(x)*(.65+.12*Math.tanh((a-.65)/.12));
    }
    guard.curve=table;
    guard.oversample='4x';
    Immersion.mix(ctx,master,limit);
    limit.connect(guard).connect(ctx.destination);
  }
  return {label,camera,load,supports,object,play,out,pref,hit:id=>sites[id]?.hit ?? .88};
})();


'use strict';

// Earth's surface moves under the hand. Use a continuous pressure layer and
// three moving mono sources, sharing the clock, output switch and FX fader.
// The sources are re-used across a reversal and expire on the audio clock.
function globeRotation(ctx,noise,output) {
  const layers=[];
  const start=ctx.currentTime;
  function layer(offset,lo,cutoff,q,release,spatial=true) {
    const source=ctx.createBufferSource(),hp=ctx.createBiquadFilter();
    const filter=ctx.createBiquadFilter(),level=ctx.createGain();
    source.buffer=noise;
    source.loop=true;
    hp.type='highpass';
    hp.frequency.value=lo;
    hp.Q.value=-3;
    filter.type='lowpass';
    filter.frequency.value=cutoff;
    filter.Q.value=q;
    level.gain.value=0;
    source.connect(hp).connect(filter).connect(level);
    const object=spatial ? atlasField.object(ctx,level,output) : null;
    if (!object) level.connect(output);
    const colors=[];
    const item={source,filter,level,release,object,colors};
    layers.push(item);
    source.onended=()=>{
      object?.dispose();
      for (const node of [source,hp,filter,level,...colors]) node.disconnect();
    };
    source.start(start,offset);
    return item;
  }
  const pressure=layer(.01,34,84,4,.114,false);
  const front=layer(1.71,104,340,1,.097);
  const high=layer(3.29,620,1620,-1,.183);
  const wake=layer(5.08,148,518,1.6,.187);
  // Excite soft bands in the orbit score's D/A series with the same air.
  // They decay with their object, without a separate chime on each move.
  function resonance(item,hz,q,amount) {
    const band=ctx.createBiquadFilter(),mix=ctx.createGain();
    band.type='bandpass';
    band.frequency.value=hz;
    band.Q.value=q;
    mix.gain.value=amount;
    item.source.connect(band).connect(mix).connect(item.level);
    item.colors.push(band,mix);
  }
  resonance(pressure,146.83,11,1.15);
  resonance(wake,219.9,14,1.06);
  resonance(high,440.8,34,5.4);
  resonance(high,587.3,43,4.5);
  resonance(high,882.1,55,2.7);
  let last=-1, distance=0, vx=0, vy=0, expires=start;
  const turn={
    alive:()=>ctx.currentTime<expires-.08,
    stop() {
      const t=ctx.currentTime;
      for (const {level,source} of layers) {
        level.gain.cancelScheduledValues(t);
        level.gain.setTargetAtTime(0,t,.012);
        source.stop(t+.087);
      }
    },
    move(x,y,coast) {
      const t=ctx.currentTime,dt=Math.max(.004,Math.min(.062,t-last));
      const fresh=last<0 || t-last>.23;
      const follow=fresh ? 1 : 1-Math.exp(-dt/(coast?.052:.031));
      if (fresh || x*vx+y*vy<0) distance=0;
      vx+=(x-vx)*follow;
      vy+=(y-vy)*follow;
      const speed=Math.hypot(vx,vy);
      const lateral=vx/Math.max(1,speed),up=vy/Math.max(1,speed);
      const drive=1-Math.exp(-Math.max(0,speed-2)/114);
      distance+=speed*(fresh?.012:dt);
      const sweep=1-Math.exp(-distance/29);
      const back=coast ? .87 : 0;
      const angle=(sweep*1.51+.014+back)*lateral;
      const tail=up*(.51+.31*sweep);
      function ride(item,gain,hz,rate,pos) {
        const {level,filter,source,release,object}=item;
        const amp=level.gain;
        amp.cancelScheduledValues(t);
        amp.setTargetAtTime(gain,t,coast?.056:.031);
        amp.setTargetAtTime(0,t+.06,release);
        filter.frequency.setTargetAtTime(hz,t,.067);
        source.playbackRate.setTargetAtTime(rate,t,.086);
        object?.at(...pos,t,last<0);
        source.stop(expires);
      }
      expires=t+1.43;
      // Keep the deepest pressure centred. The leading edge sweeps past
      // the listener and its slower reflection recedes on the opposite side.
      ride(pressure,1.59*drive,58+42*drive,.74+.23*drive);
      ride(front,1.12*drive,222+489*drive,.85+.41*drive,
        [Math.sin(angle),tail,-Math.cos(angle)]);
      ride(high,.243*drive*(.43+.57*drive),1060+2350*drive,.89+.55*drive,
        [lateral*(.35+sweep),1.09+tail*1.24,-1.26+sweep*1.47+back]);
      ride(wake,.655*drive,206+336*drive,.72+.18*drive,
        [-lateral*(1.31-.36*sweep),.49-tail,-.52+1.59*sweep+back]);
      last=t;
    }
  };
  return turn;
}

// One audio context for the globe, visitor cues and local stereo scores.
// No score is requested until the visitor opts into sound and visits its work.
const atlasSound = (() => {
// A browser can decode MP3 even when there is no Web Audio graph.
  // Use one element for the entire fallback, including the portfolio.
  if (!(window.AudioContext || window.webkitAudioContext) && new Audio().canPlayType('audio/mpeg')) {
    const byId = id=>document.getElementById(id);
    const controls = Array.from(document.querySelectorAll('.wave-button'));
    const player = new Audio();
    player.loop = true;
    player.preload = 'none';
    const sky = byId('sky-level');
    const settings = byId('audio-options');
    const info = document.createElement('p');
    if (settings) {
      for (const el of settings.querySelectorAll('.listening-row,.mix-detail')) el.hidden=true;
      byId('cue-level').closest('label').hidden=true;
      settings.append(info);
    }
    const isAtlas = !!byId('planet');
    let muted=false, enabled=false, current=null, playing='', epoch=0, blocked=false;
    try { muted=localStorage.getItem('yx-audio-muted')==='1'; } catch {}
    const t=(zh,en)=>document.documentElement.lang==='en'?en:zh;
    function labels() {
      const name=current?.score[document.documentElement.lang==='en'?1:0];
      const title=byId('score-title');
      info.textContent=t('本浏览器使用立体声配乐，分轨混音和交互音效不可用。','Stereo music is available here. Stem mixing and interface sounds need Web Audio.');
      if (title) {
        title.hidden=!name;
        title.parentElement.classList.toggle('has-score',!!name);
        title.textContent=blocked?t('重试播放','Retry audio'):enabled?name || '':t('听配乐','Play music');
      }
      for (const button of controls) {
        const on=button.id==='title-audio' ? !muted && !blocked : enabled && !blocked;
        button.setAttribute('aria-pressed',String(on));
        button.title=blocked?t('重试播放','Retry audio'):on?t('关闭配乐','Mute music'):t('播放配乐','Play music');
        button.setAttribute('aria-label',button.title+(name?' · '+name:''));
      }
    }
    function volume() {
      player.volume=current ? .76 : Number(sky?.value || 0)/100;
    }
    if (sky) sky.oninput=()=>{sky.nextElementSibling.textContent=sky.value+'%';volume();};
    function sync() {
      const track=current?'score-'+current.id:isAtlas?'orbit':'';
      if (!enabled || document.hidden || !track) {
        epoch++;
        player.pause();
        labels();
        return;
      }
      if (track!==playing || player.error) {
        player.pause();
        playing=track;
        player.src='atlas/'+track+'.mp3';
      }
      volume();
      blocked=false;
      labels();
      if (!player.paused) return;
      const token=++epoch;
      player.play()?.catch(()=>{
        if (token!==epoch) return;
        blocked=true;
        labels();
      });
    }
    const enable=value=>{enabled=!!value;sync();};
    const enter=()=>{if (!muted) enable(true);};
    const ambience=(_,id)=>{current=atlasWorks.find(w=>w.id===id)||null;sync();};
    for (const button of controls) {
      button.querySelectorAll('i').forEach((bar,i)=>bar.style.setProperty('--bar',i));
      button.onclick=()=>{
        muted=button.getAttribute('aria-pressed')==='true';
        try {localStorage.setItem('yx-audio-muted',muted?'1':'0');} catch {}
        enable(!muted);
      };
    }
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('pagehide',()=>{epoch++;player.pause();});
    window.addEventListener('pageshow',sync);
    window.addEventListener('online',sync);
    labels();
    const none=()=>{};
    return {enable,enter,labels,ambience,fly:(_,kind,_duration,id)=>ambience(kind,id),
      beginTitle:labels,drawMeter:none,camera:none,cue:none,arrive:none,travel:none,
      dive:none,motion:none,hush:none,drag:none};
  }

  let ctx, master, wind, tone, noise, breeze, scene, sceneGain, on = false;
  let current = '', quiet = false;
  // A suspended AudioContext is not a visitor mute. The title shows the
  // desired state even if the browser needs a gesture to start playback.
  let muted = false;
  try { muted=sessionStorage.getItem('yx-audio-muted')==='1'; } catch {}
  try { const choice=localStorage.getItem('yx-audio-muted'); if (choice!==null) muted=choice==='1'; } catch {}
  function enter() {
    if (muted) return;
    if (on) wakeAudio();
    else enable(true);
  }
  function beginTitle() {
    if (!available || muted || document.body.dataset.mode !== 'intro') return;
    if (document.hidden) {
      document.addEventListener('visibilitychange',beginTitle,{once:true});
      return;
    }
    try {
      if (!ctx) setup();
      if (ctx.state === 'running') return enable(true);
      // A new context may need a moment to become active.
      const ready = () => {
        if (ctx?.state === 'running' && !muted && !on && !document.hidden &&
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
  let fx, rotation, destination = 0;
  function effects() {
    if (!fx) {
      fx = ctx.createGain();
      fx.gain.value = preference();
      fx.connect(Immersion.bus(ctx,master,'cue',-.35));
    }
    return fx;
  }
  function stopRotation() {
    rotation?.stop();
    rotation=null;
  }
  let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Preserve saved endpoints and leave headroom for a user at 100%.
  function taper(input,shape) {
    const x=Math.min(1,Math.max(0,Number(input?.value ?? 0)/100));
    return x/(shape+(1-shape)*x);
  }
  const preference = () => taper(amount,.26);
  const portable = document.documentElement.dataset.mobile === 'true';
  const compactAudio = document.documentElement.dataset.audio === 'mobile';
  const binaryTracks = compactAudio || document.documentElement.dataset.audio === 'flac';
  let scoreRequest, skyRequest, pendingScore = 0;
  // Keep long tracks out of the script parser. A change of destination cancels
  // the old download, and a temporary connection error gets one bounded retry.
  async function fetchTrack(name, signal, extension = 'mp3') {
    for (let attempt=0; attempt<2; attempt++) {
      if (signal.aborted) throw new Error('Cancelled');
      const task = new AbortController();
      const cancel = () => task.abort();
      signal.addEventListener('abort',cancel,{once:true});
      const timer = setTimeout(cancel,name.startsWith('spatial-') && !bundled ? 6000 : 20000);
      try {
        const response = await fetch('atlas/'+name+'.'+extension,{
          signal:task.signal, priority:'high', cache:attempt ? 'reload' : 'default'
        });
        if (!response.ok) throw new Error('Music unavailable');
        const bytes = await response.arrayBuffer();
        if (signal.aborted || !bytes.byteLength) throw new Error('Empty track');
        return await ctx.decodeAudioData(bytes);
      } catch (error) {
        if (attempt || signal.aborted) throw error;
      } finally {
        clearTimeout(timer);
        signal.removeEventListener('abort',cancel);
      }
      await new Promise(resolve=>setTimeout(resolve,350));
    }
  }
  let bank, loadingCues, pendingEntry = 0;
  function audioBytes(data) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(data);
    // Older mobile WebViews do not expose fromBase64. Decode in aligned chunks.
    const pad=data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0;
    const bytes = new Uint8Array(data.length*3/4-pad);
    let offset=0;
    for (let start=0;start<data.length;start+=65536) {
      const raw=atob(data.slice(start,start+65536));
      for (let i=0;i<raw.length;i++) bytes[offset++]=raw.charCodeAt(i);
    }
    return bytes;
  }
  // Short UI sounds don't have to wait for all landing sequences.
  const clips=new Map();
  let retryCues=0, travelRequested=false;
  function loadBank(name) {
    return new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.fetchPriority='low';
      tag.src='atlas/'+name+'.js';
      const timer=setTimeout(()=>finish(false),18000);
      function finish(ok){
        clearTimeout(timer);
        tag.onload=tag.onerror=null;
        tag.remove();
        if (ok && tag.clips) resolve(tag.clips);
        else reject(Error('Audio bank unavailable'));
        delete tag.clips;
      }
      tag.onload=()=>finish(true);
      tag.onerror=()=>finish(false);
      document.head.append(tag);
    });
  }
  async function prepareCues() {
    if (reduced || !amount || !on || !ctx || !preference() || loadingCues || clips.size===37) return;
    loadingCues=true;
    const decode=async name=>{
      for (const [key,encoded] of Object.entries(await loadBank(name))) {
        if (clips.has(key)) continue;
        try {
          clips.set(key,await ctx.decodeAudioData(audioBytes(encoded).buffer));
          if (!bank) bank={has:k=>clips.has(k),get:(_,k)=>clips.get(k)};
          if (key==='enter' && pendingEntry>performance.now() && document.body.dataset.mode==='orbit') {
            pendingEntry=0;
            cue('enter','travel',1.38);
          }
        } catch { /* Recover unsupported FLACs from the MP3 bank. */ }
      }
    };
    try {
      if (clips.size<14) await decode('cues-ui').catch(()=>{});
      if (reduced || !on || !preference()) return;
      if (!travelRequested && clips.size===14) return;
      await decode('cues-travel').catch(()=>{});
      if (clips.size!==37) await decode('cues');
    } catch {
      if (retryCues++<2) setTimeout(prepareCues,2500);
    } finally {
      loadingCues=false;
    }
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
    stopRotation();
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
    if (value) { stopRotation(); clearCues(); }
    else prepareCues();
  }
  function cue(key,group='touch',scale=1,wait=0,stack=false,pan=0) {
    if (reduced || !ctx || !on || document.hidden || !preference()) return;
    if (!bank?.has(key)) {
      if (key === 'enter') pendingEntry = performance.now()+850;
      return;
    }

    const now = ctx.currentTime;
    if (now-(last.get(key) ?? -100) < (key==='zoom' ? .121 : .073)) return;
    last.set(key,now);
    wakeAudio();
    if (!stack) stopCue(group);
    if (!live.has(group)) live.set(group,new Set());
    const nodes = live.get(group);
    const src=ctx.createBufferSource(),env=ctx.createGain(),item={src,env};
    nodes.add(item);
    src.buffer=bank.get(ctx,key);
    if (['next','prev','zoom','toggle'].includes(key)) src.playbackRate.value=.97+Math.random()*.06;
    // Calibrate short UI transients separately from travel and arrival swells.
    const trim={enter:-1.8,pick:-1.5,lift:-2,end:-2,hover:3,open:1,fold:3,next:2,prev:2,
      read:2,put:1,toggle:2,reset:1,land4:2,land7:2,land1:2,land8:2,land11:1.5,land5:-1};
    env.gain.setValueAtTime(scale*10**((trim[key]||0)/20),now);
    const pos=pan && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pos) {
      pos.pan.value=pan;
      src.connect(pos).connect(env).connect(effects());
    } else src.connect(env).connect(effects());
    src.onended=()=>{
      nodes.delete(item);
      src.disconnect();
      pos?.disconnect();
      env.disconnect();
      if (!nodes.size && live.get(group)===nodes) live.delete(group);
    };
    const start=now+wait;
    const extra=key==='dive' ? ['diveL','diveR'] : key.startsWith('land') ? ['detail'+key.slice(4)] : [];
    for (const id of extra) {
      if (!bank.has(id)) continue;
      const sound=ctx.createBufferSource(), send=ctx.createGain();
      sound.buffer=bank.get(ctx,id);
      send.gain.value=scale;
      send.connect(fx);
      const voice=atlasField.object(ctx,sound,send);
      voice.fly(id,start,sound.buffer.duration);
      const hit={src:sound,env:send};
      nodes.add(hit);
      sound.onended=()=>{
        sound.disconnect();voice.dispose();send.disconnect();
        nodes.delete(hit);
        if (!nodes.size && live.get(group)===nodes) live.delete(group);
      };
      sound.start(start);
    }
    src.start(start);
  }
  function dive(id) {
    travelRequested=true;
    prepareCues();
    pendingEntry = 0;
    // A keyboard visit may follow dialog.close() before the asynchronous close event clears ducking.
    if (!on || !ctx || document.hidden || document.getElementById('viewer').open) return;
    stopCue('point');
    stopCue('panel');
    stopCue('touch');
    stopCue('arrival');
    stopCue('travel');
    destination = id;
    cue('pick','travel',1.12);
    cue('dive','travel',.61,.26,true);
  }
  function arrive(id) {
    if (destination !== id) return;
    destination = 0;
    if (!document.getElementById('viewer').open) cue('land'+id,'arrival',atlasField.hit(id));
  }
  function travel(key) {
    travelRequested=true;
    prepareCues();
    clearCues();
    cue(key,'travel',key==='enter'?1.38:.99);
  }
  // Use streaming for web visitors so that the first sound doesn't depend
  // on downloading five complete stems and the reverb impulse. The native
  // asset server is not a Range server, so keep its synchronized Web Audio mix.
  const bundled=location.hostname==='appassets.androidplatform.net';
  const canStream=()=>compactAudio && !bundled && !!ctx.createMediaElementSource;
  // Keep the official Pages stream alive. If it queues behind terrain, try
  // exactly the same MP3 at the immutable public GitHub revision. Only the
  // winning source is ever connected to the output.
  function streamTrack(name,level,offset,ready,recover) {
    const sources=[];
    let winner=null,dead=false,timeout,backupTimer,started=false;
    const canRetry=location.protocol==='https:' && location.hostname==='arryh9941-ctrl.github.io' && navigator.onLine;
    function dispose(track){
      const el=track.element;
      el.onplaying=el.onerror=el.onwaiting=el.onloadedmetadata=el.onprogress=null;
      track.failed=true;
      el.pause();
      el.removeAttribute('src');
      el.load();
      track.node.disconnect();
    }
    function stop(delay=0){
      if (dead) return;
      dead=true;
      clearTimeout(timeout);
      clearTimeout(backupTimer);
      const close=()=>{
        for (const t of sources) if(!t.failed) dispose(t);
        level.disconnect();
      };
      if (delay>0 && started) setTimeout(close,delay);
      else close();
    }
    function guard(){
      clearTimeout(timeout);
      timeout=setTimeout(()=>{
        if (dead) return;
        if (document.hidden) guard();
        else recover();
      },24000);
    }
    function play(t) {
      if (dead || t.failed || !t.element.paused || document.hidden) return;
      t.element.play().catch(()=>{if (!dead && !document.hidden && t.element.paused) failed(t);});
    }
    function fallback() {
      if (dead || winner || sources.length!==1 || !canRetry) return;
      const base='https://raw.githubusercontent.com/arryh9941-ctrl/yuxiao/e3ae88214f43ea3a020a10400d4d276dfca3c97e/app/atlas/';
      try { add(base+name+'.mp3',true); }
      catch { if (sources.every(t=>t.failed)) recover(); }
    }
    function failed(t) {
      if (dead || t.failed) return;
      if (winner===t) return recover();
      dispose(t);
      if (!winner && sources.length===1 && canRetry) return fallback();
      if (!winner && sources.every(v=>v.failed)) recover();
    }
    function add(url,alternate=false) {
      const element=new Audio();
      if (alternate) element.crossOrigin='anonymous';
      element.preload='auto';
      element.loop=true;
      element.setAttribute('playsinline','');
      const t={element,node:ctx.createMediaElementSource(element),failed:false};
      sources.push(t);
      element.onerror=()=>failed(t);
      element.onwaiting=()=>{if(!dead && !t.failed && !timeout)guard();};
      element.onprogress=()=>{if (!dead && timeout)guard();};
      element.onloadedmetadata=()=>{
        if (offset>0 && Number.isFinite(element.duration)) element.currentTime=offset%element.duration;
      };
      element.onplaying=()=>{
        if (dead || t.failed || (winner && winner!==t)) return;
        clearTimeout(timeout);
        clearTimeout(backupTimer);
        timeout=0;
        if (winner) return;
        winner=t;
        for(const other of sources)if(other!==t&&!other.failed)dispose(other);
        t.node.connect(level);
        started=true;
        ready(element);
      };
      element.src=url;
      play(t);
    }
    add('atlas/'+name+'.mp3?v=244');
    guard();
    if (canRetry) backupTimer=setTimeout(fallback,1600);
    return {
      get element(){return (winner||sources[0]).element;},
      get source(){return (winner||sources[0]).node;},
      stop,resume(){for(const t of sources)play(t);}
    };
  }

  let skyStream,skyBroken=false,skyOffset=0;
  function webOrbit(){
    skyBus=ctx.createGain();
    skyBus.gain.value=0;
    skyBus.connect(Immersion.bus(ctx,master,'orbit',1));
    const recover=()=>{
      skyBroken=true;
      skyStream?.stop();
      skyStream=skyBus=skySource=null;
      syncOrbit();
    };
    try {
      skyStream=streamTrack('orbit',skyBus,skyOffset,()=>{
        skySource=skyStream.source;
        mixAmbience();
      },recover);
    } catch { recover(); }
  }
  // A single loop, held under the globe only. Keep the playback position when
  // ducked, so the visitor never hears the same opening after every return.
  let skyBus,skySource,loadingSky=false,skyRetryAt=0;
  const depthControl=document.getElementById('sky-level');
  const orbitLevel=()=>taper(depthControl,.14);
  function syncOrbit() {
    const showing=on && !document.hidden && !scoreId && !current;
    if (skyBus) skyBus.gain.setTargetAtTime(showing ? orbitLevel() : 0,ctx.currentTime,showing ? .88 : .154);
    if (skyStream) {
      if (showing && orbitLevel()) skyStream.resume();
      else if (!skySource) {skyStream.stop();skyStream=skyBus=null;}
      else {
        const fading=skyStream;
        setTimeout(()=>{
          if(fading!==skyStream || (on && !scoreId && !current && orbitLevel()))return;
          skyOffset=fading.element.currentTime || 0;
          fading.stop();
          skyStream=skyBus=skySource=null;
        },680);
      }
      return;
    }
    if (!showing || !orbitLevel() || loadingSky || skySource || ctx.currentTime<skyRetryAt) return;
    if (!skyBroken && canStream()) return webOrbit();
    loadingSky=true;
    const job = skyRequest = new AbortController();
    const load = async()=>{
      try {
        const buffer = await (binaryTracks ? fetchTrack('orbit',job.signal,compactAudio?'mp3':'flac') : scriptTrack('orbit','orbit',job.signal));
        if (job.signal.aborted || !on) return;
        if(buffer.numberOfChannels!==2 || Math.abs(buffer.duration-96)>.2) throw Error('Invalid sky loop');
        skyBus=ctx.createGain();
        skyBus.gain.value=0;
        skyBus.connect(Immersion.bus(ctx,master,'orbit',1));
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
      } catch {
        if (!job.signal.aborted) skyRetryAt=ctx.currentTime+4;
      } finally {
        if (skyRequest===job) {
          loadingSky=false;
          skyRequest=null;
          if (!skySource && !job.signal.aborted) setTimeout(syncOrbit,4300);
        }
      }
    };
    load();
  }
  if (depthControl) depthControl.oninput=()=>{
    depthControl.nextElementSibling.textContent=depthControl.value+'%';
    if (ctx) syncOrbit();
  };

  const buttons = document.querySelectorAll('.wave-button');
  const meters = {
    intro:document.getElementById('title-audio'),
    orbit:document.getElementById('sound')
  };
  for (const meter of Object.values(meters)) {
    meter?.querySelectorAll('i').forEach((bar,i) => bar.style.setProperty('--bar',i));
  }
  // Put the stronger low frequencies near the centre of the waveform.
  const bands = [4,2,6,3,5,1,7,0,8].map((index,i) => ({
    index, end:Math.round(2 ** (1 + i * .85)), phase:index * 1.55
  }));
  let analyser, spectrum;
  function drawMeter(mode) {
    const meter = meters[mode];
    if (!meter || meter.childElementCount !== bands.length) return;
    const playing = on && !reduced && ctx?.state === 'running';
    meter.classList.toggle('playing',playing);
    if (!playing) return;
    // Sample the shared mix on the globe's render clock. The analyser is a
    // side branch so it can't change playback or add a second audio output.
    if (!analyser) {
      analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = .4;
      spectrum = new Uint8Array(analyser.frequencyBinCount);
      master.connect(analyser);
    }
    analyser.getByteFrequencyData(spectrum);
    let start = 1;
    const time = ctx.currentTime * 5.4;
    for (const {index,end,phase} of bands) {
      let peak = 0;
      for (; start < end; start++) peak = Math.max(peak,spectrum[start]);
      const pulse = .72 + .28 * Math.sin(time - phase);
      const level = .13 + .87 * Math.min(1,(peak / 184) ** 2) * pulse;
      meter.children[index].style.setProperty('--level',level.toFixed(2));
    }
  }
  const title = document.getElementById('score-title');
  const Context = window.AudioContext || window.webkitAudioContext;
  let available = !!Context;
  const tracks = new Map(atlasWorks.filter(w => w.score).map(w => [w.id,w.score]));
  const buffers = new Map();
  let scoreId = 0, player = null, position = 0, failed = false;
  function labels() {
    atlasField.label();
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
        : player && player.ready!==false ? name : (en ? 'Loading…' : '载入中…');
    }
    for (const b of buttons) {
      const opening = b.id === 'title-audio';
      const active = opening ? available && !muted : on;
      b.setAttribute('aria-pressed',String(active));
      b.disabled = !available;
      const label = !available ? unavailable : opening ? (en ? 'Sound' : '声音') : name && b.id !== 'sound' ? base+' · '+name : base;
      b.setAttribute('aria-label',label);
      b.title = (opening || b === meters.orbit) && available
        ? (active ? (en ? 'Mute sound' : '关闭声音') : (en ? 'Turn sound on' : '开启声音'))
        : label;
    }
  }
  function scriptTrack(name,key,signal,id=0) {
    return new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = 'atlas/'+name+'.js';
      script.fetchPriority = 'high';
      const finish = () => {
        clearTimeout(timeout);
        signal.removeEventListener('abort',finish);
        script.remove();
        script.onload = script.onerror = null;
        if (!signal.aborted && script[key]) resolve({data:script[key],stems:script.stems});
        else reject(new Error('Score unavailable'));
        delete script[key];
        delete script.stems;
      };
      // Never discard a valid slow network response while the visitor is
      // still in this scene. The browser reports network failures via error.
      const timeout = location.protocol === 'file:' ? setTimeout(finish,15000) : null;
      script.onload = script.onerror = finish;
      signal.addEventListener('abort',finish,{once:true});
      document.head.append(script);
    }).then(async ({data,stems}) => {
      if (stems && atlasField.supports(id)) {
        try {
          return await atlasField.load(id,signal,part=>{
            const slot=part.slice(part.lastIndexOf('-')+1);
            const bytes=audioBytes(stems[slot]);
            delete stems[slot];
            return ctx.decodeAudioData(bytes.buffer);
          });
        } catch (error) {
          if (signal.aborted) throw error;
          // Older decoders may only be able to play the compatibility mix.
        }
      }
      if (signal.aborted) throw Error('Superseded');
      return ctx.decodeAudioData(audioBytes(data).buffer);
    });
  }
  function loadScore(id) {
    if (buffers.has(id)) return buffers.get(id);
    const job = scoreRequest = new AbortController();
    const name = 'score-'+id;
    const fallback = () => binaryTracks ? fetchTrack(name,job.signal) : scriptTrack(name,'score',job.signal,id);
    const read = (part,key,signal)=>fetchTrack(part,signal,compactAudio && !part.endsWith('-room') ? 'mp3' : 'flac');
    // On memory-constrained phones avoid allocating five uncompressed tracks at once.
    const lightMix = compactAudio && (navigator.deviceMemory<=2 || navigator.connection?.saveData ||
      /^(slow-)?2g$/.test(navigator.connection?.effectiveType));
    const ready = (binaryTracks && !lightMix && atlasField.supports(id) ? atlasField.load(id,job.signal,read).catch(error=>{
      if (job.signal.aborted) throw error;
      return fallback();
    }) : fallback()).catch(error => {
      if (buffers.get(id) === ready) buffers.delete(id);
      throw error;
    }).finally(() => {
      if (scoreRequest===job) scoreRequest=null;
    });
    if (buffers.size >= (portable || navigator.maxTouchPoints || navigator.deviceMemory<=4 ? 1 : 2)) buffers.delete(buffers.keys().next().value);
    buffers.set(id,ready);
    return ready;
  }
  function cancelPending() {
    clearTimeout(retryScore);
    retryCount=0;
    pendingScore++;
    if (scoreRequest) {
      buffers.delete(scoreId);
      scoreRequest.abort();
      scoreRequest=null;
    }
  }
  function fadeOut(pause) {
    if (!player) return;
    const { source, level, start } = player;
    const now = ctx.currentTime;
    if (pause) position = player.element ? player.element.currentTime : Math.max(0,now-start)%source.buffer.duration;
    level.gain.setTargetAtTime(0,now,pause ? .015 : .19);
    if (player.stop) player.stop(now+(pause ? .095 : 1.04));
    else source.stop(now+(pause ? .095 : 1.04));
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
  // The stereo and spatial players always share the same output chain.
  // A muted or superseded job cannot revive itself after decode or a retry.
  let retryScore=0, retryCount=0;
  const musicLevel=()=>.89*atlasField.pref('music');
  function stereo(id) {
    const level=ctx.createGain();
    level.gain.value=0;
    level.connect(master);
    const currentPlayer={level,ready:false};
    function recover() {
      if (player!==currentPlayer) return;
      position=currentPlayer.element.currentTime || position;
      currentPlayer.stop(ctx.currentTime);
      player=null;
      startScore(id,true);
    }
    const track=streamTrack('score-'+id,level,position,element=>{
      if (player!==currentPlayer) return;
      currentPlayer.element=element;
      currentPlayer.ready=true;
      level.gain.setTargetAtTime(musicLevel(),ctx.currentTime,.09);
      mixAmbience();
      labels();
      // Upgrade only after playback has started. Slow networks can stay
      // stereo without a gap. Spatial mixing is available on demand too.
      if (wantsStems()) expandField();
    },recover);
    player=Object.assign(currentPlayer,track,{
      stop(when){track.stop(Math.max(0,(when-ctx.currentTime)*1000));}
    });
  }
  function wantsStems() {
    return Immersion.route==='phones' || document.getElementById('listening')?.value==='phones'
      || ['music','ambient','room','bass'].some(k=>atlasField.pref(k)!==1);
  }
  async function expandField() {
    const from=player,id=scoreId;
    if (!from?.element || !from.ready || from.expanding || !atlasField.supports(id)) return;
    from.expanding=true;
    try {
      const s=await loadScore(id);
      if (!s.rest || player!==from || !on || id!==scoreId || document.hidden) return;
      const time=(from.element.currentTime+.025)%s.rest.duration;
      const next=atlasField.play(ctx,master,s,time,quiet);
      from.level.gain.setTargetAtTime(0,ctx.currentTime+.025,.042);
      from.stop(ctx.currentTime+.36);
      player=next;
      mixAmbience();
      labels();
    } catch { /* Keep the audible full stereo track if any part is missing. */ }
    finally {from.expanding=false;}
  }
  window.addEventListener('atlas-mix',()=>{
    if (player?.stereo || player?.element) {
      player.level.gain.setTargetAtTime(musicLevel(),ctx.currentTime,.035);
      expandField();
    }
  });
  document.getElementById('listening')?.addEventListener('change',expandField);
  document.getElementById('listening-here')?.addEventListener('click',expandField);
  window.addEventListener('atlas-output',()=>{if (wantsStems()) expandField();});
  async function startScore(id,noStream=false) {
    clearTimeout(retryScore);
    const serial=++pendingScore;
    if (!noStream && canStream() && !buffers.has(id)) {
      try {stereo(id);return;}
      catch { /* An older web engine can still play decoded buffers. */ }
    }
    try {
      const buffer=await loadScore(id);
      if (serial!==pendingScore || !on || id!==scoreId || player) return;
      wakeAudio();
      if (buffer.rest) {
        player=atlasField.play(ctx,master,buffer,position%buffer.rest.duration,quiet);
      } else {
        const source=ctx.createBufferSource(),level=ctx.createGain();
        source.buffer=buffer;
        source.loop=true;
        source.connect(level).connect(master);
        const now=ctx.currentTime;
        level.gain.setValueAtTime(0,now);
        level.gain.setTargetAtTime(musicLevel(),now,position ? .055 : .17);
        source.onended=()=>{source.disconnect();level.disconnect();};
        source.start(now,position%buffer.duration);
        player={source,level,start:now-position,stereo:true};
      }
      mixAmbience();
    } catch {
      if (serial!==pendingScore || id!==scoreId || !on || player) return;
      failed=true;
      if (retryCount<2) retryScore=setTimeout(()=>{
        if (serial!==pendingScore || !on || id!==scoreId || player || document.hidden) return;
        failed=false;
        startScore(id);
        labels();
      },[1400,4200][retryCount++]);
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
    try { ctx = new Context({sampleRate:48000,latencyHint:portable ? 'balanced' : 'interactive'}); }
    catch { ctx = new Context(); }
    master = ctx.createGain();
    master.gain.value = 0;
    atlasField.out(ctx,master);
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
    source.connect(scene).connect(sceneGain).connect(Immersion.bus(ctx,master,'air',-.9));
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
    if (ctx) master.gain.setTargetAtTime(on && !document.hidden ? (quiet ? .76 : .8) : 0, ctx.currentTime, on ? .11 : .012);
  }
  function wakeAudio() {
    if (!ctx || !on || document.hidden || ctx.state==='running' || ctx.state==='closed') return;
    // A phone can require a fresh gesture after an interruption. Preserve the
    // user's sound preference and the transport position until it resumes.
    ctx.resume().catch(()=>{});
  }
  function restoreAudio() {
    if (document.hidden || !on) return;
    wakeAudio();
    volume();
    player?.resume?.();
    if (scoreId && failed && !player) {
      failed=false;
      labels();
      startScore(scoreId);
    } else if (!scoreId) syncOrbit();
  }
  function enable(wanted) {
    if (!available || (!wanted && !ctx)) return labels();
    try {
      if (!ctx) setup();
      on = wanted;
      wakeAudio();
      if (on) prepareCues();
      volume();
      if (!on) { cancelPending(); clearCues(); fadeOut(true); }
      ambience(current,scoreId);
    } catch {
      ctx?.close().catch(() => {});
      ctx = null;
      available = on = false;
      labels();
    }
  }
  function ambience(kind,workId = 0) {
    if (kind || workId) stopRotation();
    current = kind;
    const id = tracks.has(workId) ? workId : 0;
    if (id !== scoreId) {
      cancelPending();
      fadeOut(false);
      position = 0;
      scoreId = id;
      if (quiet) volume();
    }
    if (portable && (id || !on) && skyRequest) {
      skyRequest.abort();
      skyRequest=null;
      loadingSky=false;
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
  function drag(x,y,coast=false) {
    if (!on || !ctx || quiet || current || scoreId || document.hidden || reduced || !preference()) return;
    if (document.body.dataset.mode!=='orbit' || Math.hypot(x,y)<3) return;
    if (ctx.state!=='running') { wakeAudio(); return; }
    if (!rotation?.alive()) {
      if (coast) return;
      rotation=globeRotation(ctx,noise,effects());
    }
    rotation.move(x,y,coast);
  }
  for (const button of buttons) {
    button.onclick = () => {
      const opening = button.id === 'title-audio';
      muted = opening ? !muted : on;
      try { sessionStorage.setItem('yx-audio-muted',muted?'1':'0'); } catch {}
      try { localStorage.setItem('yx-audio-muted',muted?'1':'0'); } catch {}
      enable(!muted);
      if (on && !opening) cue('toggle');
    };
  }
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) clearCues();
    volume();
    if (!ctx) return;
    if (document.hidden) {
      player?.element?.pause();
      skyStream?.element.pause();
      ctx.suspend().catch(() => {});
    }
    else restoreAudio();
  });
  window.addEventListener('pagehide',() => {stopRotation();ctx?.suspend().catch(()=>{});});
  window.addEventListener('pageshow',restoreAudio);
  window.addEventListener('online',restoreAudio);
  function unlock() {
    if (!on && !muted && (scoreId || document.body.dataset.mode==='orbit')) enter();
    else wakeAudio();
    player?.resume?.();
    if (!scoreId && !current && on && orbitLevel()) skyStream?.resume();
  }
  document.addEventListener('pointerup',unlock,true);
  document.addEventListener('keydown',unlock,true);
  return { enable, beginTitle, enter, drawMeter, fly, cue, dive, arrive, travel, motion, drag, ambience, labels, camera:atlasField.camera, hush(value) { quiet = value;player?.hush?.(value);volume(); } };
})();
