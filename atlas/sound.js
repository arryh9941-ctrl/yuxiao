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
  return {label,camera,load,supports,object,play,out,pref,turn:()=>frame.turn,hit:id=>sites[id]?.hit ?? .88};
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

// Discrete mono sources are placed before the headphone/speaker split.
// In Web Audio listener space, X is right, Y is up and -Z is forward.
const atlasShore = (() => {
  const count=id=>id===5?6:id===10||id===13?5:0;
  // Elevated salutes behind the arcade, applause at either end of the stands.
  const festivalField=[[-1.15,1.04,-1.26],[1.15,1.04,-1.26],[0,.57,-1.32],[-1.21,.08,.24],[1.26,.12,.33]];
  function position(id,index,t,turn=0,dx=0,raising=false){
    const spin=turn*Math.PI/180;
    if(id===5&&index>=4){
      const {x,height,away}=AtlasLandmarks.gullFlight(index===4?0:3,t);
      return [x*1.13,height*1.62,away*1.37];
    }
    let x,y,z;
    if(id===13){
      [x,y,z]=festivalField[index];
    }else if(id===5){
      // Four independently timed fronts meet the rock from different sides.
      const a=[1.11,-1.1,-2.52,2.6][index]+.34*Math.sin(1.61*t+index)+dx*.65;
      const r=1.23+.19*Math.cos(2.487*t+index*.41);
      x=r*Math.sin(a);y=-.38;z=-r*Math.cos(a);
    }else{
      const down=AtlasLandmarks.bridgeProgress(t,raising);
      if(index===0){
        x=.31+.23*down;y=.16-.56*down;z=-1.32+.61*down;
      }else if(index<=2){
        x=(index===1?-.58:.99)+.11*down;y=.35-.4*down;z=-.89+.36*down;
      }else{
        x=index===3?-1.28:1.37;y=-.59;z=.39+.41*Math.sin(1.24*t+index);
      }
    }
    return [x*Math.cos(spin)-z*Math.sin(spin),y,z*Math.cos(spin)+x*Math.sin(spin)];
  }
  const level=(id,i,raising)=>id===13?(i<3?1.19:1.08):id===5?(i<4?1.26:1.03):i===0?(raising?.82:1.07):i<=2?.92:1.09;
  function voice(ctx,dst,buffer,id,i,t,now,turn,dx,raising,ended){
    const src=ctx.createBufferSource(),bus=ctx.createGain();
    src.buffer=buffer;
    bus.gain.value=level(id,i,raising);
    const spatial=atlasField.object(ctx,src,bus);
    bus.connect(dst);
    function move(t,now,turn,dx,first=false){
      spatial.at(...position(id,i,t,turn,dx,raising),now,first);
    }
    move(t,now,turn,dx,true);
    src.onended=()=>{
      src.disconnect();spatial.dispose();bus.disconnect();
      ended?.();
    };
    src.start(now,t);
    return {move,stop(){
      const now=ctx.currentTime;
      bus.gain.setTargetAtTime(.00001,now,.012);
      src.stop(now+.065);
    }};
  }
  return {count,position,level,voice};
})();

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
        if(!YXRes.can('atlas/'+track+'.mp3'))return; player.src='atlas/'+track+'.mp3';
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
      dive:none,motion:none,detail:none,hush:none,drag:none};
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
    if(!await YXRes.allow('atlas/'+name+'.'+extension))throw Error('Media waiting for Wi-Fi');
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
    if(!YXRes.coreAllowed())return Promise.reject(Error('Offline cues'));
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
      const entries=Object.entries(await loadBank(name));
      if (name==='cues-travel') {
        const focus=['dive','diveL','diveR','land'+scoreId,'detail'+scoreId,'lift'];
        const priority=k=>focus.includes(k)?focus.indexOf(k):focus.length;
        entries.sort(([a],[b])=>priority(a)-priority(b));
      }
      for (const [key,encoded] of entries) {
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
      const network=navigator.connection;
      if (!bundled && (network?.saveData||/^(slow-)?2g$/.test(network?.effectiveType))) {
        await decode('cues');return;
      }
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
    detail(null);
    if (!on||reduced||document.hidden||!preference()) releasePreparation();
    pendingEntry = 0;
    destination = 0;
    for (const group of [...live.keys()]) stopCue(group);
  }
  if (amount) amount.oninput = () => {
    if (fx) fx.gain.setTargetAtTime(preference(),ctx.currentTime,.02);
    if (!preference()) clearCues();
    else {prepareCues();prepareScene();}
    amount.nextElementSibling.textContent = amount.value + '%';
  };
  function motion(value) {
    reduced = value;
    if (value) { stopRotation(); clearCues(); }
    else {prepareCues();prepareScene();}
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
    if(key!=='enter'||bundled)travelRequested=true;
    prepareCues();
    clearCues();
    cue(key,'travel',key==='enter'?1.38:.99);
  }
  // Use streaming for web visitors so that the first sound doesn't depend
  // on downloading five complete stems and the reverb impulse. The native
  // asset server is not a Range server, so keep its synchronized Web Audio mix.
  const bundled=location.hostname==='appassets.androidplatform.net';
  const canStream=()=>compactAudio && !!ctx.createMediaElementSource;
  // Keep the official Pages stream alive. If it queues behind terrain, try
  // exactly the same MP3 at the immutable public GitHub revision. Only the
  // winning source is ever connected to the output.
  function streamTrack(name,level,offset,ready,recover) {
    const sources=[];
    let winner=null,dead=false,timeout,backupTimer,started=false;
    const canRetry=false; // Only the verified resource manager may choose an origin.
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
      const base='https://raw.githubusercontent.com/arryh9941-ctrl/yuxiao/2971c8cab0a8218857ddaf5a5197502229353f5c/app/atlas/';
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
    if (!YXRes.coreAllowed()) return;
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
  window.addEventListener('yx-ready',()=>{
    if(!on||!ctx||document.hidden)return;
    if(scoreId && !player && !scoreRequest && YXRes.can('atlas/score-'+scoreId+'.mp3')) startScore(scoreId);
    else if(!scoreId)syncOrbit();
  });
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
        : player && player.ready!==false ? name : !YXRes.can('atlas/score-'+scoreId+'.mp3') ? (en ? 'Waiting for Wi-Fi' : '等待 Wi-Fi') : (en ? 'Loading…' : '载入中…');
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
    const lightMix = compactAudio && (!wantsStems() || navigator.deviceMemory<=2 || navigator.connection?.saveData ||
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
    if(!await YXRes.allow('atlas/score-'+id+'.mp3')) { if(serial===pendingScore)labels();return; }
    if(serial!==pendingScore || scoreId!==id || !on || document.hidden)return;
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
    prepareScene();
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
      releasePreparation();
      detail(null);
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
    if (on && id) prepareScene();
  }
  function fly(forward = true, kind = '', duration = 1.5, workId = 0) {
    ambience(kind,workId);
    if (!on || quiet || document.hidden) return;
    const now = ctx.currentTime;
    wind.frequency.cancelScheduledValues(now);
    wind.frequency.setTargetAtTime(forward ? 1450 : 830,now,duration*.18);
    wind.frequency.setTargetAtTime(390,now+duration*.48,.32);
  }
  // One environmental voice downstream of the existing effect level and
  // master mute. The scene's score and spatial stems keep their own clock.
  let accent=null;
  const acoustics={
    4:[2740,.78,.096],
    7:[268,5.1,.18],8:[545,7,.24]
  };
  // Audio for the current landmark only. The landing/UI collections have
  // independent caches and can never delay a celebration, wave or bridge.
  const realmClips=new Map();
  const weatherClips=new Map();
  let warmJob,weatherVoice;
  function releasePreparation(){
    if(!warmJob)return;
    clearTimeout(warmJob.timer);
    warmJob.worker?.terminate();
    warmJob=null;
  }
  function prepareScene(){
    if(!on||!amount||!ctx||!preference()||reduced||document.hidden||!scoreId||
       typeof AtlasLandmarks==='undefined')return;
    const id=scoreId;
    if(warmJob?.id===id)return;
    releasePreparation();
    const n=atlasShore.count(id);
    const job=warmJob={id};
    const active=()=>warmJob===job;
    if(n){
      if(realmClips.has(id))return;
      const readVoices=async attempt=>{
        try{
          if(!YXRes.coreAllowed())return; const encoded=await loadBank('realm-'+id);
          if(!active())return;
          const voices=[];
          // Decode in pairs so music and navigation keep a decoder available.
          for(let i=0;i<n;i+=2){
            const decode=j=>ctx.decodeAudioData(audioBytes(encoded['realm'+id+'-'+j]).buffer);
            voices.push(...await Promise.all(i+1<n?[decode(i),decode(i+1)]:[decode(i)]));
            if(!active())return;
          }
          if(realmClips.size>=2)realmClips.delete(realmClips.keys().next().value);
          realmClips.set(id,voices);
        }catch{
          if(active()&&attempt<2)job.timer=setTimeout(()=>readVoices(attempt+1),550+attempt*1100);
          else if(active())warmJob=null;
        }
      };
      readVoices(0);
      return;
    }
    if(![1,4,6,7,8,9,11,12].includes(id))return;
    // Promote existing variants together. Otherwise returning to a partially
    // evicted pond can replace the closing sound while restoring the opening.
    const cues=[];
    for(const k of id===11?[11,'pondClose','pondWake']:[id]){
      const clip=weatherClips.get(k);
      if(!clip)cues.push(k);
      else{weatherClips.delete(k);weatherClips.set(k,clip);}
    }
    if(!cues.length)return;
    const rate=ctx.sampleRate;
    const {fireRows,gateImpact,summitTime}=AtlasLandmarks;
    const config={rate,fireRows,gateImpact,summitTime};
    const store=(cue,channels)=>{
      const clip=ctx.createBuffer(2,channels[0].length,rate);
      clip.getChannelData(0).set(channels[0]);
      clip.getChannelData(1).set(channels[1]);
      if(weatherClips.size>=4)weatherClips.delete(weatherClips.keys().next().value);
      weatherClips.set(cue,clip);
    };
    // WebViews with disabled workers use short cooperative slices, including
    // on a cold tap. A missed frame never triggers synchronous synthesis.
    function fallback(){
      if(!active())return;
      job.worker?.terminate();job.worker=null;
      const input=noise.getChannelData(0);
      let render;
      function next(){
        if(!active())return;
        while(cues.length&&weatherClips.has(cues[0]))cues.shift();
        if(!cues.length)return;
        if(!render)render=renderWeather(cues[0],input,config);
        const until=performance.now()+2;
        do{
          const step=render.next();
          if(step.done){
            store(cues.shift(),step.value);
            render=null;break;
          }
        }while(performance.now()<until);
        if(cues.length)job.timer=setTimeout(next,4);
      }
      job.timer=setTimeout(next,0);
    }
    try{
      const src="'use strict';\n"+renderWeather.toString()+"\n("+renderInThread.toString()+")();";
      const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
      try{job.worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
      job.worker.onerror=e=>{e.preventDefault();fallback();};
      job.worker.onmessage=({data})=>{
        if(!active())return;
        store(data.cue,data.channels);
        if(data.last){job.worker.terminate();job.worker=null;}
      };
      job.worker.postMessage({cues,config});
    }catch{fallback();}
  }
  function renderInThread(){
    self.onmessage=({data:{cues,config}})=>{
      const input=new Float32Array(config.rate*7);
      for(let i=0;i<input.length;i++)input[i]=Math.random()*2-1;
      for(const cue of cues){
        const render=renderWeather(cue,input,config);
        let step;
        do{step=render.next();}while(!step.done);
        const channels=step.value;
        self.postMessage({cue,channels,last:cue===cues[cues.length-1]},channels.map(c=>c.buffer));
      }
    };
  }
  function* renderWeather(id,input,AtlasLandmarks){
    const rate=AtlasLandmarks.rate;
    const weatherCues={
      1:[7.4,makeBlizzard],4:[5.76,makeThunder],6:[8.4,makeBlaze],
      7:[7.8,makeProcession],8:[7.95,makeSandstorm],9:[8.8,makeBell],
      11:[3.2,makeBloom],pondClose:[3.2,makeFold],pondWake:[3.2,makeWater],12:[8,makeRiver]
    };
    const [duration,render]=weatherCues[id];
    const length=Math.round(rate*duration);
    const channels=[new Float32Array(length),new Float32Array(length)];
    const clip={length,sampleRate:rate,duration,getChannelData:i=>channels[i]};
    yield* render(clip,input,hz=>1-Math.exp(-Math.PI*2*hz/rate));
    return channels;
    // Smooth fronts and short, rounded gusts. Times are in seconds.
    function riseAt(t,start,end){
      const u=Math.max(0,Math.min(1,(t-start)/(end-start)));
      return u*u*(3-2*u);
    }
    function surge(t,centre,width){
      const u=(t-centre)/width;
      return 1/((1+u*u)*(1+u*u));
    }
    // The three layers overlap briefly as the petals spread and the masonry
    // leaves its plinth. Closing has a separate landing, not reversed water.
    function* makeFold(...args){yield* makeBloom(...args,true);}
    function* makeBloom(clip,input,pole,closing=false){
      yield* makeWater(clip,input,pole);
      const {sampleRate:rate,length}=clip, tau=2*Math.PI;
      const air=pole(6250),silk=pole(1780),body=pole(255),low=pole(104),dc=pole(36);
      const poleWear=pole(32),contact=closing?1.56:.245;
      const rand=i=>input[(i*7919+3543)%input.length];
      for(let ch=0;ch<2;ch++){
        const out=clip.getChannelData(ch);
        let hi=0,mid=0,rock=0,base=0,floor=0,wear=0;
        for(let i=0;i<length;i++){
          if((i&8191)===8191)yield;
          const t=i/rate,age=t-contact;
          const n=input[(i+ch*74123+11945)%input.length];
          const dry=input[i+15321];
          hi+=air*(n-hi);mid+=silk*(hi-mid);rock+=body*(.69*dry+.51*n-rock);
          base+=low*(rock-base);floor+=dc*(base-floor);
          wear+=poleWear*(n-wear);
          // Broad, slowly shifting pressure and the grain of stone in contact.
          const heavy=riseAt(t,.115,.44)*riseAt(1.76-t,0,.46);
          const pulse=1+.16*Math.sin(19*t+ch)+.13*Math.cos(32*t)+.12*Math.sin(53*t+ch*.78);
          out[i]+=heavy*pulse*(2.12*(base-floor)+.52*(rock-base)+.012*(mid-rock)*(1+8*Math.abs(wear)));
          if(age>0){
            const attack=riseAt(age,0,.014)*Math.exp(-9.8*age);
            out[i]+=attack*(.145*Math.sin(tau*(69*age+.57*(1-Math.exp(-23*age))))+.075*Math.sin(tau*134*age)+.28*(rock-base));
          }
          // Several folds open in succession, gently panned across the pond.
          const u=closing?1.76-t:t;
          const fold=surge(u,.16+.038*ch,.105)+.88*surge(u,.54-.072*ch,.123)+.84*surge(u,.87+.08*ch,.14);
          out[i]+=riseAt(t,0,.055)*riseAt(1.84-t,0,.17)*fold*(.088*(hi-mid)+.109*(mid-rock))*(1+.26*Math.sin(68*u+ch));
        }
        // Tiny reflections of the petals catching the water, with a short
        // soft resonant bloom above the much lower stone movement.
        for(let j=0;j<8;j++){
          const pitch=[523.25,783.99,1046.5,1174.66][(closing?7-j:j)%4]*(1+.004*rand(j+33));
          const delay=.09+j*.159+.043*rand(j+8);
          const pan=.69*rand(j+18);
          const start=Math.floor(rate*(delay+.008*(ch?pan:-pan)));
          const level=.067*(1+(ch?pan:-pan))*(.94+.14*rand(j));
          for(let k=0;k<rate*.78;k++){
            const t=k/rate,w=tau*pitch*t;
            out[start+k]+=level*riseAt(t,0,.027)*Math.exp(-5.8*t)*(Math.sin(w)+.34*Math.sin(w*2.012)*Math.exp(-5*t));
          }
        }
        yield;
        // Random short mineral contacts at takeoff or when the blocks reseat.
        for(let j=0;j<22;j++){
          const at=contact+.09+.21*rand(j+77)+.36*(j/22)**2;
          const start=Math.floor(at*rate),gain=(.47+.33*rand(j+109))*(1+.41*rand(j+128+ch*99));
          for(let k=0;k<.128*rate;k++){
            const t=k/rate;
            out[start+k]+=gain*riseAt(t,0,.0014)*Math.exp(-58*t)*(.102*input[k+1547*j+41]+.074*Math.sin(tau*(320+166*rand(j+62))*t));
          }
        }
        const left=Math.round(rate*(ch?.068:.047)),right=Math.round(rate*(ch?.139:.167));
        for(let i=0;i<length;i++){
          if((i&8191)===8191)yield;
          const early=(i>=left?.19*out[i-left]:0)+(i>=right?.11*out[i-right]:0);
          out[i]=.91*Math.tanh(1.52*(out[i]+early))*riseAt(length-i-1,0,.23*rate);
        }
      }
    }
    // Water under the terrace is quieter than the fast shallows at the bridge.
    function* makeWater(clip,input,pole,river=false){
      const {sampleRate:rate,length}=clip;
      const bass=pole(115),body=pole(493),air=pole(2780),wash=pole(1050);
      const duration=length/rate;
      for(let k=0;k<2;k++){
        const out=clip.getChannelData(k);
        let a=0,b=0,c=0,d=0,e=0;
        for(let i=0;i<length;i++){
          if((i&8191)===8191)yield;
          const t=i/rate,u=t-.27*k;
          const n=input[(i+82951*k)%input.length];
          a+=bass*(n-a);b+=body*(n-b);c+=air*(n-c);d+=air*(c-d);e+=wash*(d-e);
          const moving=.68+.17*Math.cos(3.46*u-1.4)+.10*Math.sin(6.1*u)+.05*Math.cos(12.9*u);
          const tide=riseAt(t,0,.48)*riseAt(duration-t,0,1.46);
          out[i]=tide*moving*((b-a)*(river?.27:.32)+(d-e)*(river?.106:.071));
        }
        // Small irregular bubbles and drips close to the waterline.
        if(!river){
          // Overlapping little cavities in the moving shallows. The delay and
          // level vary by ear, while each drop keeps the same pitch across ears.
          for(let j=0;j<76;j++){
            const r=input[1792+j*58],pan=input[811+j*128];
            const at=.08+(j+.39*r)*.034+.00052*(k?pan:-pan);
            const f=380+1060*(.5+.5*input[729+j*147])**2;
            const amp=(.042+.095*r*r)*(1+(k?pan:-pan)*.58)*riseAt(duration-at,0,1.13);
            const start=Math.round(at*rate);
            for(let n=0;n<rate*.071;n++){
              const t=n/rate,phase=6.283185*f*t*(1+(4.9+1.54*r)*t);
              out[start+n]+=amp*riseAt(t,0,.0013)*Math.exp(-(92+33*r)*t)*Math.sin(phase);
            }
          }
        }
        const drops=river?77:17;
        for(let j=0;j<drops;j++){
          const u=input[871+j*17+k*641],at=(.22+(j+.38*u)*(duration-.83)/drops);
          const gain=(river?.026:.111)*(.7+.3*u)*riseAt(duration-at,0,1.83);
          const hz=494+456*(1+input[975+j*37+326*k]);
          const start=Math.round(at*rate);
          for(let i=0;i<.087*rate;i++){
            const t=i/rate;
            out[start+i]+=gain*Math.sin(6.283*hz*t*(1+3.9*t))*Math.exp(-81*t)*riseAt(t,0,.003);
          }
        }
      }
    }
    function* makeRiver(...args){yield* makeWater(...args,true);}
    function* makeBlizzard(clip,input,pole){
      const {sampleRate:rate,length:count}=clip;
      // Wind through open rock gaps. Retune damped resonators with the gusts,
      // exciting them with moving air so the pitch never turns into a note.
      function gap(width){
        const radius=Math.exp(-Math.PI*width/rate),feed=Math.sqrt(1-radius*radius);
        let x=0,y=0,a=0,b=0;
        return {
          tune(hz){
            const phase=2*Math.PI*hz/rate;
            a=radius*Math.cos(phase);b=radius*Math.sin(phase);
          },
          sample(n){
            const next=a*x-b*y+feed*n;
            y=b*x+a*y;x=next;
            return y;
          }
        };
      }
      const body=pole(225),floor=pole(49),edge=pole(3560),muffle=pole(740),buffet=pole(4);
      for(let k=0;k<2;k++){
        const out=clip.getChannelData(k),side=k*2-1;
        const offset=Math.floor(rate*(.81+3.1*k)),hollow=gap(69),whistle=gap(14),ridge=gap(64);
        let lo=0,mid=0,sub=0,air=0,dust=0,soft=0,rattle=0,eddy=0;
        let level=0,wind=0,high=0,pan=0;
        for(let i=0;i<count;i++){
          if(i%4096===4095)yield;
          const t=i/rate,n=input[i%input.length],s=input[(i+offset)%input.length];
          // Three broad fronts cross the listener at different speeds. Keep
          // pressure centred and let the loose surface snow pass ear to ear.
          if((i&31)===0){
            const x=t-side*.118;
            const sweep=surge(x,1.16,.88)+1.18*surge(t+side*.17,3.18,1.18)+.91*surge(x,5.19,.77);
            const drift=.52*Math.sin(t*2.42-.97)+.27*Math.sin(3.62*t-1.1);
            wind=.37+.63*sweep;
            pan=1+side*.58*drift;
            high=.11+.92*surge(x,1.48,.81)+surge(t+side*.19,3.58,.97)+.72*surge(x,5.37,.74);
            level=riseAt(t,0,.58)*(1-riseAt(t,4.92,7.38));
            hollow.tune(192+79*wind+11*Math.sin(t*4.16));
            whistle.tune(367+134*high+21*Math.sin(t*1.61+.54)+8*Math.sin(t*5.13));
            ridge.tune(724+192*wind+77*Math.sin(t*2.45-.8));
          }
          lo+=body*(n+.39*s-lo);mid+=body*(lo-mid);sub+=floor*(mid-sub);
          air+=edge*(s-air);dust+=edge*(air-dust);soft+=muffle*(dust-soft);
          rattle+=buffet*(s-rattle);eddy+=buffet*(rattle-eddy);
          const pressure=(mid-sub)*2.29*wind*(1+Math.min(.45,29*Math.abs(eddy)));
          const howl=.153*hollow.sample(.67*n+.72*s)*wind+.218*whistle.sample(s)*high+.067*ridge.sample(s)*wind;
          const flurry=.245*soft+(.105+.126*high)*(dust-soft);
          const gust=(howl+flurry*wind)*pan;
          out[i]=.93*Math.tanh((pressure+gust)*level);
        }
      }
    }
    function* makeBlaze(clip,input,pole){
      const {sampleRate:rate,length:count}=clip;
      // One continuous flame. The slow pressure variations and the quicker
      // curling edges share a soft envelope without ignition hits or snaps.
      const low=pole(205),cut=pole(77),flame=pole(790),air=pole(2140);
      const slow=pole(6),fast=pole(29);
      for(let k=0;k<2;k++){
        const out=clip.getChannelData(k);
        const offset=Math.floor(rate*(.28+2.17*k));
        let a=0,b=0,c=0,d=0,e=0,f=0,swirl=0,flutter=0,breath=0;
        for(let i=0;i<count;i++){
          if(i%4096===4095)yield;
          const t=i/rate,n=input[i%input.length],s=input[(i+offset)%input.length];
          a+=flame*(n+.54*s-a);b+=low*(a-b);c+=low*(b-c);d+=cut*(c-d);
          e+=air*(s-e);f+=air*(e-f);
          swirl+=slow*(s-swirl);flutter+=fast*(s-flutter);breath+=fast*(flutter-breath);
          const rolling=1+.24*Math.tanh(56*swirl);
          const lick=.5+.5*Math.tanh(33*breath);
          const fire=riseAt(t,0,.43)*(.49+.51*riseAt(t,.36,3.52))*(1-riseAt(t,5.52,8.34));
          const heat=(c-d)*3.64+(b-c)*.87;
          const fringe=(a-b)*(.16+.35*lick)+f*(.039+.175*lick*lick);
          out[i]=.93*Math.tanh((heat+fringe)*rolling*fire);
        }
      }
    }
    function* makeBell(clip,input,pole){
      const {sampleRate:rate,length:count}=clip;
      const bronze=new Float32Array(count);
      // Hum, prime, minor third, fifth, nominal and upper modes. Asymmetry
      // splits the modes into close pairs with independent beating and decay.
      // Frequency, amplitude, decay time, frequency split and starting phase.
      const modes=[
        [93.1,.253,3.29,.41,1.1],[186.6,.213,2.62,.74,2.3],[222.4,.191,2.18,1.13,.3],
        [278.8,.084,1.87,1.42,1.8],[373.5,.29,1.75,1.68,4.2],[491.6,.076,1.02,2.35,2.1],
        [567.2,.13,1.29,2.84,.4],[622.1,.098,1.04,2.94,3.3],[774.7,.166,.96,3.58,1.5],
        [947.2,.107,.71,4.32,5.1],[1197,.12,.53,6.45,3.3],[1490,.083,.49,7.39,4.4],
        [1829,.067,.31,11.3,1.1],[2261,.063,.25,13.9,.4],[2837,.049,.17,18.5,2.8],
        [3424,.033,.082,27.6,1.9],[4322,.021,.058,38.2,.5]
      ];
      for(const [hz,volume,tau,split,phase] of modes)for(let side=0;side<2;side++){
        const w=2*Math.PI*(hz+side*split)/rate,decay=Math.exp(-1/(tau*rate));
        const feedback=2*Math.cos(w)*decay,damping=decay*decay;
        const end=Math.min(count,Math.ceil(7*tau*rate)),gain=volume*(side?.34:.66);
        // A damped second-order resonator avoids per-sample trigonometry.
        let a=gain*Math.sin(phase),b=gain*Math.sin(phase-w)/decay;
        for(let i=0;i<end;i++){
          if(i%16384===16383)yield;
          bronze[i]+=a;
          const next=feedback*a-damping*b;
          b=a;a=next;
        }
      }
      const knock=pole(860),clang=pole(5100);
      let edge=0,body=0;
      for(let i=0;i<rate*.43;i++){
        if(i%4096===4095)yield;
        const t=i/rate;
        edge+=clang*(input[i]-edge);body+=knock*(edge-body);
        const clapper=(edge-body)*.85*Math.exp(-t*137)+body*2.61*Math.exp(-t*39);
        bronze[i]=bronze[i]*riseAt(t,0,.014)+clapper*riseAt(t,0,.0013);
      }
      // Early stone reflections and two unequal paths around the nave.
      for(let k=0;k<2;k++){
        const out=clip.getChannelData(k),soft=pole(2240),dark=pole(1470);
        const [a,b,c,d,e,f]=[.037+.019*k,.099-.023*k,.164+.027*k,.307-.063*k,.446+.075*k,.729-.092*k]
          .map(t=>Math.round(t*rate));
        let wall=0,returning=0;
        for(let i=0;i<count;i++){
          if(i%8192===8191)yield;
          const early=.31*(bronze[i-a]||0)+.23*(bronze[i-b]||0)+.16*(bronze[i-c]||0);
          const late=.33*(out[i-d]||0)+.22*(out[i-e]||0)+.2*(out[i-f]||0);
          wall+=soft*(early-wall);returning+=dark*(late-returning);
          out[i]=.94*Math.tanh(1.14*(bronze[i]+wall+returning))*(1-riseAt(i/rate,7.4,8.8));
        }
      }
    }
    function* makeThunder(clip,input,pole){
      const {sampleRate:rate,length:count}=clip;
      const body=new Float32Array(count);
      // Separate arrivals along the bolt. The first cluster carries the
      // midrange crack, the later ones are mostly reflected low pressure.
      // Seconds, crack, hollow claps, distant roll.
      const ridge=[
        [0,0,0,0],[.039,.16,.25,.16],[.085,.19,.29,.35],[.137,.54,.42,.2],
        [.179,.52,.38,.31],[.211,1.46,.93,.77],[.262,.35,.22,.31],
        [.345,.18,.31,.24],[.418,.92,.73,.63],[.575,.52,.42,.36],
        [.674,.87,.56,.5],[.781,.44,.35,.24],[.862,.55,.68,.36],
        [1.057,.13,.16,.17],[1.123,1.32,1.28,1.03],[1.19,.14,.23,.31],
        [1.308,.64,1.18,.77],[1.43,.26,.53,.46],[1.69,.16,.84,.76],
        [1.85,.18,.44,.36],[2.02,.31,.66,.49],[2.26,.12,.51,.69],
        [2.46,.12,.54,.78],[2.7,.034,.20,.32],[2.87,.12,.55,.59],
        [3.05,.11,.9,1.12],[3.21,.06,.61,.83],[3.44,.09,.78,1.46],
        [3.57,.04,.44,.64],[3.78,.07,.76,1.18],[3.92,.04,.77,1.71],
        [4.16,.02,.35,.8],[4.31,.03,.4,1.13],[4.57,.02,.25,.48],
        [4.89,.014,.29,.58],[5.18,0,.12,.27],[5.57,0,0,0]
      ];
      // Closely spaced shocks excite the air in short, irregular bursts.
      // Low-pass twice before the split so the front never becomes a hiss.
      const edge=pole(1520),clap=pole(488),roll=pole(199),cut=pole(105);
      const freq=2*Math.PI*821/rate,q=Math.sin(freq)*.48;
      const b0=(1-Math.cos(freq))*.5/(1+q),a1=2*Math.cos(freq)/(1+q),a2=(q-1)/(q+1);
      const decay=Math.exp(-1/(rate*.018));
      let a=0,b=0,c=0,d=0,e=0,f=0,g=0,burst=0,i=0;
      let x1=0,x2=0,y1=0,y2=0;
      for(let j=1;j<ridge.length;j++){
        const [time,snap,knock,bass]=ridge[j-1];
        const [end,s,p,r]=ridge[j],span=1/((end-time)*rate);
        for(;i<end*rate;i++){
          if(i%8192===8191)yield;
          const n=input[i],v=(i-time*rate)*span,u=v*v*(3-2*v);
          burst*=decay;
          if(Math.abs(n)>1-29/rate)burst=.27+.67*Math.abs(input[i+173]);
          const y=b0*(n+2*x1+x2)+a1*y1+a2*y2;
          x2=x1;x1=n;y2=y1;y1=y;
          a+=edge*(y-a);b+=edge*(a-b);c+=clap*(b-c);d+=clap*(c-d);
          e+=roll*(d-e);f+=roll*(e-f);g+=cut*(f-g);
          const crack=(a-c)*2.55*(snap+u*(s-snap));
          const hollow=(c-e)*2.41*(knock+u*(p-knock));
          const rumble=(f-g)*3.92*(bass+u*(r-bass));
          body[i]=(crack+hollow)*(.64+burst)+rumble*.85;
        }
      }
      for(let k=0;k<2;k++){
        const channel=clip.getChannelData(k);
        const delay=[.041+.028*k,.158-.043*k,.303+.074*k,.635-.127*k].map(s=>Math.round(s*rate));
        const soft=pole(540),drizzle=pole(4900);
        const wall=Math.round(rate*(.017+k*.008));
        let echo=0,air=0;
        for(let i=0;i<count;i++){
          if(i%8192===8191)yield;
          const bounce=.42*(body[i-wall]||0)+.48*(body[i-delay[0]]||0)+.38*(body[i-delay[1]]||0)+
            .36*(body[i-delay[2]]||0)+.29*(body[i-delay[3]]||0);
          echo+=soft*(bounce-echo);
          air+=drizzle*(input[(i+delay[2])%input.length]-air);
          const fade=Math.min(1,i/(rate*.08),(count-i)/(rate*.63));
          channel[i]=.94*Math.tanh(1.17*body[i]+echo+.079*air*fade)*Math.min(1,(count-i)/(rate*.54));
        }
      }
    }
    function* makeProcession(clip,input,pole){
      const {fireRows,gateImpact,summitTime}=AtlasLandmarks;
      const rate=clip.sampleRate;
      const left=clip.getChannelData(0),right=clip.getChannelData(1);
      // A single accelerating front across the entire row. Keep the low
      // pressure centred, with separate turbulent edges on each side.
      function* ignite(time,row){
        const start=Math.round(rate*time),offset=Math.round((.19+row*.573)*rate);
        const far=row/(fireRows.length-1),level=row===3?1.22:1.04-.23*far;
        const breath=pole(92),body=pole(460),air=pole(3000-870*far);
        const peak=.099+.005*(row%3),ember=Math.exp(-1/(rate*.004));
        const west=Math.round(rate*.109),east=Math.round(rate*.224);
        const base=pole(328),swell=pole(2220)-base;
        let a=0,b=0,c=0,d=0,l=0,r=0,glow=0,jet=0;
        for(let i=0;i<rate*.92;i++){
          if(i%8192===8191)yield;
          const t=i/rate,n=input[offset+i],x=t-peak;
          const rise=Math.min(1,t/peak),rush=rise*rise*Math.exp(-Math.max(0,x)*13.4);
          const puff=Math.min(1,1.4*rise)*Math.exp(-Math.max(0,x)*6.8);
          const flare=Math.exp(-Math.abs(x)*40)+.45*Math.exp(-Math.abs(x-.036)*86);
          a+=air*(n-a);b+=body*(a-b);c+=breath*(b-c);d+=breath*(c-d);
          l+=air*(input[(offset+i+west)%input.length]-l);
          r+=air*(input[(offset+i+east)%input.length]-r);
          glow*=ember;
          if(x>0&&Math.abs(n)>1-46/rate)glow=.15+.32*Math.abs(l);
          const fizz=(.085*rush+.22*flare+.88*glow*Math.exp(-t*3.5))*rise;
          jet+=(base+swell*flare)*(a-jet);
          const sweep=Math.sin(2*Math.PI*(t*(50-7*far)+8*(1-Math.exp(-11*t))));
          const core=(7.6*d+.204*sweep)*puff+1.55*(b-d)*rush+1.04*(jet-b)*flare;
          const volume=level*Math.min(1,(.92-t)*8);
          left[start+i]+=volume*(core+l*fizz);
          right[start+i]+=volume*(core+r*fizz);
        }
      }
      // The same stone resonance for all seven gates. The first six settle
      // between rows. Only the last one can ring into the empty chamber.
      function* gate(time,number){
        const final=number===7,duration=final?2.45:1.08;
        const start=Math.round(rate*time),offset=Math.round(rate*.54*number);
        const cutoff=pole(155),scrape=pole(740),edge=pole(2550);
        const pitch=final?464:464+(7-number)*12;
        let air=0,mid=0,low=0,stone=0;
        for(let i=0;i<rate*duration;i++){
          if(i%8192===8191)yield;
          const t=i/rate,n=input[offset+i];
          air+=edge*(n-air);mid+=scrape*(air-mid);
          low+=cutoff*(mid-low);stone+=cutoff*(low-stone);
          const rise=Math.min(1,t/(final ? .16 : .088)),tail=Math.exp(-t*(final?1.68:4.85));
          const ring=.21*Math.sin(t*pitch+2*Math.sin(t*5))+.076*Math.sin(t*pitch*1.5);
          const weight=(12.8*stone+ring)*rise*rise*tail;
          const hit=Math.min(1,t/.007)*(Math.exp(-t*29)+.37*Math.exp(-Math.abs(t-.056)*88));
          const stop=(.97*mid+.13*(air-mid)+.28*Math.sin(t*pitch*1.88)+3.18*low)*hit;
          const grind=(mid-low)*.34*rise*tail;
          const sound=((final ? .84 : .76)*weight+(final ? .54 : .87)*stop+grind)*Math.min(1,(duration-t)*8);
          left[start+i]+=sound;right[start+i]+=sound;
        }
      }
      for(const [index,row] of fireRows.entries()){
        yield* ignite(row.time,index);
        if(row.gate)yield* gate(row.time+gateImpact,row.gate);
      }
      yield* gate(summitTime,7);
      const a=Math.round(rate*.129),b=Math.round(rate*.193),wall=pole(890);
      let l=0,r=0;
      for(let i=0;i<clip.length;i++){
        if(i%8192===8191)yield;
        l+=wall*((right[i-a]||0)-l);
        r+=wall*((left[i-b]||0)-r);
        const fade=.93*Math.min(1,(clip.length-i)/(rate*.42));
        left[i]=fade*Math.tanh(1.24*left[i]+.38*l);
        right[i]=fade*Math.tanh(1.24*right[i]+.41*r);
      }
    }
    function* makeSandstorm(clip,input,pole){
      const {sampleRate:rate,length:count}=clip;
      const low=pole(38),wind=pole(207),air=pole(3150),wash=pole(1020);
      for(let k=0;k<2;k++){
        const out=clip.getChannelData(k);
        const offset=Math.floor(rate*(.44+2.37*k));
        let a=0,b=0,c=0,d=0,e=0,f=0;
        for(let i=0;i<count;i++){
          if(i%8192===8191)yield;
          const t=i/rate, n=input[i%input.length], sand=input[(i+offset)%input.length];
          a+=wind*(n-a);b+=wind*(a-b);c+=low*(b-c);
          // The low front is shared. Two soft high cuts shape the diffuse
          // sand hiss, which swells with each gust as it crosses the valley.
          d+=air*(sand-d);e+=air*(d-e);f+=wash*(e-f);
          const x=t-k*.34;
          const gust=.93*Math.exp(-((x-2.1)**2)*1.04)+.79*Math.exp(-((x-4.34)**2)*1.62)
            +.43*Math.exp(-((x-5.68)**2)*2.3);
          const rise=Math.min(1,t/1.64),tail=Math.min(1,(count-i)/(rate*2.7));
          const swell=rise*tail*(.35+.65*gust);
          const howl=(b-c)*(5.42+.57*Math.sin(3.4*t))+(f-b)*(.76+.15*Math.sin(x*3.72));
          out[i]=.89*Math.tanh(swell*(howl+(e-f)*(.095+.165*gust)));
        }
      }
    }
  }

  function stopWeather(){
    if(!weatherVoice)return;
    const {source,gain}=weatherVoice,now=ctx.currentTime;
    gain.gain.setTargetAtTime(.00001,now,.012);
    source.stop(now+.065);
    weatherVoice=null;
  }
  function weather(event,width){
    if(event.sounded)return;
    const cue=event.id!==11?event.id:event.pondOnly?'pondWake':event.target===0?'pondClose':11;
    const clip=weatherClips.get(cue);
    if(!clip)return;
    event.sounded=true;
    stopWeather();
    const freePitch=event.id===4||event.id===8;
    const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();
    source.buffer=clip;
    source.playbackRate.value=freePitch ? .98+.04*Math.random() : 1;
    gain.gain.value=event.id===11?(event.pondOnly?1.7:1.16):.96;
    source.connect(gain);
    if(pan){
      pan.pan.value=(event.id===7||event.id===11||event.id===12)?0:Math.max(-.42,Math.min(.42,event.x*2/width-1));
      gain.connect(pan).connect(effects());
    }else gain.connect(effects());
    weatherVoice={id:event.id,source,gain,pan};
    source.onended=()=>{
      source.disconnect();gain.disconnect();pan?.disconnect();
      if(weatherVoice?.source===source)weatherVoice=null;
    };
    const elapsed=Math.max(0,(performance.now()-event.start)/1000);
    const delay=event.id===4?event.impact+.08:0;
    source.start(ctx.currentTime+Math.max(0,delay-elapsed),Math.max(0,elapsed-delay));
  }
  let ensemble;
  function stopShore(){
    if(!ensemble)return;
    for(const obj of ensemble.voices)obj?.stop();
    ensemble=null;
  }
  function shore(event){
    const {id,age,dx,raising}=event;
    if(ensemble?.event!==event){
      if(event.sounded)return;
      stopShore();
      ensemble={event,started:new Set(),voices:[]};
      event.sounded=true;
    }
    const group=ensemble,now=ctx.currentTime,turn=atlasField.turn();
    // Late decodes join at elapsed time, never re-trigger a missed impact.
    for(let i=0;i<atlasShore.count(id);i++){
      const obj=group.voices[i];
      if(obj){obj.move(age,now,turn,dx);continue;}
      if(group.started.has(i))continue;
      const data=realmClips.get(id)?.[i];
      if(!data||age>=data.duration)continue;
      group.started.add(i);
      group.voices[i]=atlasShore.voice(ctx,effects(),data,id,i,age,now,turn,dx,raising,()=>{
        group.voices[i]=null;
      });
    }
  }
  function detail(event,width,letBellRing=false) {
    const audible=ctx&&on&&!quiet&&!reduced&&!document.hidden&&preference();
    if (!event || !audible) {
      if(event)event.sounded=true;
      stopShore();
      if(!(letBellRing&&audible&&weatherVoice?.id===9))stopWeather();
      if (accent) {
        const {source,level}=accent, now=ctx.currentTime;
        level.gain.cancelScheduledValues(now);
        level.gain.setTargetAtTime(.00001,now,.012);
        source.stop(now+.075);
        accent=null;
      }
      return;
    }
    if (ctx.state!=='running') { wakeAudio(); return; }
    const {id,x,dx,dy,age,power}=event;
    if(!event.sounded&&warmJob?.id!==id)prepareScene();
    if(atlasShore.count(id))return shore(event);
    if(ensemble)stopShore();
    weather(event,width);
    // The bell has its own decay and reflections. No additional noise bed.
    if(id===9||id===11||id===12)return;
    if(id===1||id===6){
      weatherVoice?.pan?.pan.setTargetAtTime(.4*dx,ctx.currentTime,.105);
      // These renders already include their full ambience and stereo motion.
      return;
    }
    const [hz,q,volume]=acoustics[id];
    const now=ctx.currentTime;
    if (!accent) {
      const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain();
      const pan=ctx.createStereoPanner?.();
      filter.type='bandpass';
      filter.Q.value=q;
      filter.frequency.value=hz;
      source.buffer=noise;
      source.loop=true;
      level.gain.value=.00001;
      source.connect(filter).connect(level);
      if (pan) level.connect(pan).connect(effects());
      else level.connect(effects());
      source.onended=()=>{ source.disconnect(); filter.disconnect(); level.disconnect(); pan?.disconnect(); };
      source.start(now,id*.45);
      accent={source,filter,level,pan};
    }
    const gust=id===8?.78+.17*Math.sin(2.45*age)+.24*Math.abs(dx):.67+.33*Math.exp(-age*2.7)+.2*Math.abs(dx);
    if(id===8)weatherVoice?.pan?.pan.setTargetAtTime(.47*dx,now,.115);
    accent.pan?.pan.setTargetAtTime(Math.max(-.94,Math.min(.94,x*2/width-1)),now,.045);
    accent.filter.frequency.setTargetAtTime(hz*(1-.28*dy+.19*dx),now,.054);
    accent.level.gain.setTargetAtTime(Math.max(.00001,volume*power*gust),now,.034);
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
  window.addEventListener('pagehide',() => {clearCues();releasePreparation();ctx?.suspend().catch(()=>{});});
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
  return { enable, beginTitle, enter, drawMeter, fly, cue, dive, arrive, travel, motion, detail, drag, ambience, labels, camera:atlasField.camera, hush(value) { quiet = value;if(value)detail(null);player?.hush?.(value);volume(); } };
})();
