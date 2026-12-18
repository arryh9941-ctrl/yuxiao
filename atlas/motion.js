'use strict';

// A single decoder and animation clock per open viewer. Script packs work on file://.
const AtlasMotion = (() => {
  // Only the private candidate build opts into the two exhibition studies.
  const exhibition=document.documentElement.dataset.exhibition==='preview';
  const studies = { '14055-01':9, '14055-02':10 };
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const low = navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4 || navigator.connection?.saveData;
  const compact = () => low || Math.min(innerWidth,innerHeight) < 770 && matchMedia('(pointer: coarse)').matches;
  // Older series can keep their existing motion packs when stills are appended.
  const packURL = (key,motion) => motion===true || Array.isArray(motion) && motion.includes(key)
    ? 'atlas/motion-'+key+(compact()?'-small':'')+'.js' : null;
  function load(src) {
    return new Promise((resolve,reject) => {
      const el = document.createElement('script');
      el.src = src;
      el.onload = el.onerror = () => {
        const data = el.scene;
        el.remove();
        delete el.scene;
        if (data) resolve(data);
        else reject(new Error('No animation'));
      };
      document.head.append(el);
    });
  }
  const ink = {pool:'#9af6f8',rain:'#b2dcff',wisp:'#65cdff',ember:'#ff944c',sand:'#fff1ad',
    snow:'#e2f2ff',gold:'#ffd686',dawn:'#fff5c9',shade:'#d7e8ff'};
  const fract = x => x-Math.floor(x);
  function shield(image) {
    const c=document.createElement('canvas');
    c.width=image.width;c.height=image.height;
    const ctx=c.getContext('2d');
    ctx.drawImage(image,0,0);
    const pixels=ctx.getImageData(0,0,c.width,c.height);
    for(let i=0;i<pixels.data.length;i+=4) pixels.data[i+3]=pixels.data[i+1];
    ctx.putImageData(pixels,0,0);
    return c;
  }
  // Each phase has its own particle paths. Both pass through the original
  // subject mask in atmosphere(), on WebGL and on the 2D fallback.
  function poolSurface(ctx,w,h,t,light) {
    ctx.strokeStyle='#d4fff8';
    ctx.lineWidth=Math.max(.7,w/1900);
    for (let i=0;i<9;i++) {
      const u=fract(i*.618+t*(.26+.037*(i%3)));
      const x=w*(.297+.337*fract(.37+i*.739));
      const y=h*(.856+.131*fract(.26+i*.33));
      ctx.globalAlpha=.44*Math.sin(Math.PI*u)*(1-u);
      ctx.beginPath();
      ctx.ellipse(x,y,w*(.002+.061*u),h*(.001+.018*u),0,0,Math.PI*2);
      ctx.stroke();
    }
    const beads=[[.161,.181,.035],[.317,.427,.05],[.688,.212,.034],[.611,.414,.031],
      [.212,.727,.151],[.74,.865,.179],[.666,.628,.043],[.074,.548,.032]];
    for (const [i,[x,y,size]] of beads.entries()) {
      const phase=.97*t+3.91*i, angle=4.23+.77*Math.sin(phase);
      const r=size*h, shine=.5+.5*Math.cos(phase);
      const cx=x*w, cy=y*h+.045*r*Math.sin(.89*phase);
      light(cx+r*.91*Math.cos(angle),cy+r*.91*Math.sin(angle),r*.48,.19+.36*shine);
      ctx.globalAlpha=.2+.37*shine;
      ctx.beginPath();
      ctx.arc(cx,cy,r*.91,angle-.21,angle+.16);
      ctx.stroke();
    }
    for (let i=0;i<28;i++) {
      const u=fract(.051*t+i*.417);
      light(w*fract(i*.618+.013*Math.sin(t+i)),h*(.923-u*.81),w*(.0018+.0014*(i%3)),.48*Math.sin(Math.PI*u));
    }
  }
  function templeRain(ctx,w,h,t,light) {
    const count=w<1400?110:205;
    ctx.strokeStyle='#badaff';
    for (let i=0;i<count;i++) {
      const z=fract(.754877*i), speed=.51+1.36*z*z;
      const life=fract(t*speed+.683*i);
      const dx=.064+.021*Math.sin(t*.79+i*.074);
      const x=w*fract(.019+.618034*i-dx*life), y=h*life;
      const len=h*(.012+.064*z*z);
      ctx.lineWidth=Math.max(.5,w*(.00021+.00059*z*z));
      ctx.globalAlpha=(.075+.29*z*z)*Math.sin(Math.PI*life);
      ctx.beginPath();
      ctx.moveTo(x,y); ctx.lineTo(x+dx*len*2.35,y-len);
      ctx.stroke();
    }
    for (let i=0;i<22;i++) {
      const u=fract(1.1*t+.73*i);
      const x=w*(.21+.588*fract(i*.628)), y=h*(.735+.244*fract(i*.382));
      light(x+w*.005*u,y-h*.046*u*(1-u),w*.0021,.42*Math.sin(Math.PI*u));
    }
    const pulse=.5+.28*Math.sin(t*1.37)+.18*Math.sin(t*2.68+.94);
    light(.371*w,.639*h,.061*w,.28*pulse);
    light(.615*w,.56*h,.093*w,.32*pulse);
    light((.74+.034*Math.sin(.36*t))*w,.52*h,.29*w,.047+.022*pulse);
  }
  function atmosphere(ctx,scene,t,dx,dy) {
    const {width:w,height:h} = ctx.canvas;
    const {weather:k,lights=[]} = scene;
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation = 'lighter';
    const color = ink[k] || '#fff4da';
    const light = (x,y,r,a) => {
      const g = ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);
      g.addColorStop(1,color+'00');
      ctx.globalAlpha = a;
      ctx.fillStyle = g;
      ctx.fillRect(x-r,y-r,2*r,2*r);
    };
    if (scene.study===9) poolSurface(ctx,w,h,t,light);
    else if (scene.study===10) templeRain(ctx,w,h,t,light);
    else ambientParticles();
    function ambientParticles() {
      lights.forEach(([x,y,r],i) => {
        const pulse = .55+.25*Math.sin(2*t+i)+.2*Math.sin(t*3.47+i*2);
        light((x+dx*.002)*w,(y+dy*.002)*h,w*r,(k==='wisp'?.23:.117)*pulse);
        if (k==='wisp'||k==='ember') {
          for (let j=0;j<5;j++) {
            const u = fract(t*.61+j*.2+i*.27);
            light(w*(x+.004*Math.sin(t*4+j)),h*(y-.051*u),(.016-.011*u)*w,.14*Math.sin(Math.PI*u));
          }
        }
      });
      if (k==='wisp') for (let j=0;j<4;j++) light(w*fract(t*.013+j*.29)-w*.1,h*(.9+.09*Math.sin(j+t*.39)),w*.17,.045);
      if (k==='rain') light(w*.51,h*.47,w*.42,.09*Math.pow(Math.max(0,Math.sin(t*.71)),90));
      const rain = k==='rain', snow = k==='snow', rise = k==='ember'||k==='wisp';
      ctx.fillStyle = ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1,w/2400);
      for (let i=0;i<(rain ? 165 : snow ? 69 : 34);i++) {
        const d = .24+.76*fract(i*.754877);
        const q = fract(i*.381967+t*d*(rain?1.42:snow?.108:rise?.13:.038));
        const x = w*fract(.13+i*.618033+dx*d*.012+(rain?-.122*q:Math.sin(t*.67+i)*.019+t*.019*d));
        const y = h*((rise ? 1-q:q)+dy*d*.009);
        ctx.globalAlpha = Math.sin(Math.PI*q)*d*(rain?.35:.48);
        ctx.beginPath();
        if (rain) {
          ctx.moveTo(x,y); ctx.lineTo(x+.003*w*d,y-.03*h*d); ctx.stroke();
        } else if (k==='pool' && i<8) {
          ctx.ellipse(x,h*(.87+.105*d),w*.045*q,h*.014*q,0,0,2*Math.PI); ctx.stroke();
        } else {
          ctx.arc(x,y,Math.max(.7,d*w*(snow?.0016:.001)),0,2*Math.PI); ctx.fill();
        }
      }
    }
    if (scene.shield) {
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation='destination-out';
      ctx.drawImage(scene.shield,0,0,w,h);
    }
  }
  function create(host,controls=host) {
    const node = tag => document.createElement(tag);
    const picture=node('canvas'), mist=node('canvas'), bar=node('div'), play=node('button'), compare=node('button');
    const ctx=mist.getContext('2d');
    let stage, scene, url, token=0, pending=false, timer, raf, last=0, t=0, x=0,y=0,dx=0,dy=0;
    let paused=false, original=false, zoom=false, en=false, limited=false;
    bar.className='motion-bar';
    picture.className=mist.className='motion-plane';
    play.type=compare.type='button';
    bar.append(play,compare);
    controls.append(bar);
    const stop = () => {cancelAnimationFrame(raf); last=0;};
    const hidden = () => !url || original || zoom || document.hidden;
    function close() {
      token++; stop(); clearTimeout(timer);
      scene=url=null; pending=false; stage?.clear();
      picture.remove(); mist.remove(); bar.hidden=true;
    }
    close();
    function paint() {
      const w=picture.width,h=picture.height;
      if(scene.shield) {
        const gain=scene.strength;
        stage.gaze=[.008*gain*(x+.38*Math.sin(t*.49)),.012*gain*(y+.29*Math.cos(t*.62))];
      }
      for (const l of scene.layers) {
        const d=l.depth;
        l.delta=[.0042*d*(x+.32*Math.sin(t*.53)),.0055*d*(y+.25*Math.cos(t*.72))];
      }
      stage.paint(scene.layers,{x:0,y:0,w,h},t);
      atmosphere(ctx,scene,t,x,y);
    }
    function tick(now) {
      if (!scene || hidden() || paused) return;
      raf=requestAnimationFrame(tick);
      if (last && now-last < (scene.study && !compact() ? 15 : 30)) return;
      const step=last ? Math.min(.08,(now-last)/1000) : 0;
      last=now; t+=step;
      const ease=1-Math.exp(-5*step);
      x+=(dx-x)*ease; y+=(dy-y)*ease;
      paint();
    }
    async function start(epoch) {
      if (epoch!==token || hidden() || pending || scene) return;
      pending=true;
      try {
        const pack=await load(url);
        if (epoch!==token) return;
        await Promise.all(pack.layers.map(async l => {
          l.img=new Image(); l.img.src=l.src; delete l.src;
          await l.img.decode();
        }));
        if (epoch!==token) return;
        stage ||= new AtlasPaper(picture);
        if (pack.field) {
          const map=new Image();
          map.src=pack.field;
          await map.decode();
          if(epoch!==token)return;
          delete pack.field;
          pack.shield=shield(map);
          stage.field=map;
          const frame=/motion-(\d+-\d+)(?:-small)?\.js$/.exec(url)?.[1];
          pack.study=exhibition && studies[frame];
          picture.dataset.study=pack.study ? frame : '';
          stage.sceneKind=pack.study || ['dust','pool','rain','wisp','ember','snow','gold','dawn','shade'].indexOf(pack.weather);
        }
        const base=pack.layers[0].img;
        if (stage.gl && base.width>stage.gl.getParameter(stage.gl.MAX_TEXTURE_SIZE)) throw Error('Texture limit');
        picture.width=base.width; picture.height=base.height;
        mist.width=Math.min(1880,base.width); mist.height=Math.round(mist.width/2.35);
        stage.flow=pack.flow;
        scene=pack; pending=false;
        stage.restore=()=>{if (scene) paint();};
        host.append(picture,mist);
        paint(); sync();
      } catch (error) {
        if (epoch===token) { console.warn('Static frame',error.message); close(); }
      }
    }
    function sync() {
      stop();
      if (!url) return;
      bar.hidden=zoom;
      const off=hidden();
      picture.hidden=mist.hidden=off;
      play.hidden=original;
      play.textContent=paused ? (en?'Resume':'继续动态') : (en?'Pause':'暂停动态');
      compare.textContent=original ? (en?'Animate':'开启动效') : (en?'Original':'静态原作');
      if (!off && !scene && !pending) { clearTimeout(timer); timer=setTimeout(()=>start(token),105); }
      if (!off && scene && !paused) raf=requestAnimationFrame(tick);
    }
    play.onclick=()=>{paused=!paused;sync();};
    compare.onclick=()=>{original=!original;sync();};
    host.addEventListener('pointermove',point,{passive:true});
    host.addEventListener('pointerdown',point,{passive:true});
    function point(e) {
      if (!scene || hidden()) return;
      const b=host.getBoundingClientRect();
      const clamp=v=>Math.max(-1,Math.min(1,v));
      dx=clamp((e.clientX-b.left)/b.width*2-1);dy=clamp((e.clientY-b.top)/b.height*2-1);
    }
    host.addEventListener('pointerleave',()=>{dx=dy=0;});
    document.addEventListener('visibilitychange',sync);
    preference.addEventListener?.('change',()=>{original=limited=preference.matches;sync();});
    return {close,zoom(value){if(zoom!==value){zoom=value;sync();}},
      open(src,english=false,reduced=preference.matches) {
        close();
        if (!src) return;
        if (reduced!==limited) original=limited=reduced;
        if (reduced) original=true;
        url=src; en=english; zoom=false;
        x=y=dx=dy=t=0;
        sync();
      }
    };
  }
  function lens(host,motion,button) {
    const points = new Map();
    let scale=1,x=0,y=0,photo,en;
    function update(s,cx=0,cy=0) {
      if (!photo) return;
      const next=Math.min(6,Math.max(1,s));
      const bound=(v,limit)=>Math.sign(v)*Math.min(Math.abs(v),Math.max(0,limit/2));
      x=bound(cx+(x-cx)*next/scale,photo.offsetWidth*next-host.clientWidth);
      y=bound(cy+(y-cy)*next/scale,photo.offsetHeight*next-host.clientHeight);
      scale=next;
      photo.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
      motion.zoom(scale>1);
      host.classList.toggle('zoomed',scale>1);
      button.textContent=scale>1?'−':'＋';
      button.setAttribute('aria-label',scale>1?(en?'Fit':'适应画面'):(en?'Zoom':'放大'));
    }
    function center() {
      const [a,b=a]=points.values(),rect=host.getBoundingClientRect();
      return [(a.clientX+b.clientX-rect.left-rect.right)/2,(a.clientY+b.clientY-rect.top-rect.bottom)/2,
        Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))];
    }
    host.addEventListener('pointerdown',e=>{
      points.set(e.pointerId,e);host.setPointerCapture(e.pointerId);
    });
    host.addEventListener('pointermove',e=>{
      if (!points.has(e.pointerId)) return;
      const a=center();points.set(e.pointerId,e);
      const b=center();
      x+=b[0]-a[0];y+=b[1]-a[1];
      update(scale*b[2]/a[2],b[0],b[1]);
    });
    for(const kind of ['pointerup','pointercancel','lostpointercapture']) {
      host.addEventListener(kind,e=>points.delete(e.pointerId));
    }
    host.addEventListener('wheel',e=>{
      e.preventDefault();
      const r=host.getBoundingClientRect();
      update(scale*Math.exp(-e.deltaY*.0016),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
    },{passive:false});
    button.onclick=host.ondblclick=()=>update(scale>1?1:2.5);
    window.addEventListener('resize',()=>update(1));
    return {zoomed:()=>scale>1,reset(image,english){points.clear();photo=image;en=english;x=y=0;update(1);}};
  }
  // Included inside the app's AtlasMotion scope; other artwork retains its renderer.
  const films = new Set(YXRes.catalog.films);
  function sourceFor(key, enabled) {
    return films.has(key) ? {key, path:'atlas/live-'+key+'.mp4'} : packURL(key,enabled);
  }

  function player(host, controls=host) {
    const prior = create(host,controls);
    const bar = document.createElement('div');
    const stillButton = document.createElement('button');
    const liveButton = document.createElement('button');
    const status = document.createElement('span');
    bar.className = 'motion-bar live-art';
    bar.hidden = true;
    bar.setAttribute('role','group');
    status.setAttribute('role','status');
    stillButton.type = liveButton.type = 'button';
    bar.append(stillButton,liveButton,status);
    controls.append(bar);
    let clip, movie, request, href, pending, deadline;
    let live = false, enlarged = false, english = false, blocked = false;
    let sequence = 0, networkBlocked=false, fallback=false;
    const wanted = () => clip && live && !enlarged && !document.hidden && controls.open;
    const pref = () => 'yx-live-art:'+clip.key;
    const copy = (zh,en) => english ? en : zh;

    function labels() {
      if (!clip) return;
      bar.hidden = enlarged;
      stillButton.setAttribute('aria-pressed',String(!live));
      liveButton.setAttribute('aria-pressed',String(live));
      bar.setAttribute('aria-label',copy('作品显示方式','Artwork display'));
      stillButton.textContent = copy('静态','Still');
      liveButton.textContent = copy('动态','Motion');
      status.textContent = networkBlocked ? (YXRes.unknown() ? copy('确认 Wi-Fi','Confirm Wi-Fi') : copy('等待 Wi-Fi','Waiting for Wi-Fi')) : blocked ? copy('播放失败，可重试','Tap to retry') : '';
      status.hidden = !blocked && !networkBlocked;
      status.classList.toggle('confirm-link',networkBlocked && YXRes.unknown());
      status.onclick=networkBlocked && YXRes.unknown() ? ()=>YXRes.open() : null;
    }
    function dispose() {
      ++sequence;
      clearTimeout(pending);
      clearTimeout(deadline);
      request?.abort();
      request = null;
      if (movie) {
        const old = movie;
        movie = null;
        old.onplaying = old.onerror = null;
        old.pause();
        old.removeAttribute('src');
        old.load();
        old.remove();
      }
      if (href) URL.revokeObjectURL(href);
      href = null;
    }
    function fail(id) {
      if (id !== sequence || !clip) return;
      dispose();
      blocked = true;
      live = false;
      labels();
    }
    function resume(id) {
      if (!wanted() || id !== sequence || !movie?.getAttribute('src')) return;
      movie.play().catch(error=>{
        if (wanted() && error.name !== 'AbortError') fail(id);
      });
    }
    async function boot(id) {
      if (!wanted() || id !== sequence || movie) return;
      const path=clip.path;
      const can=await YXRes.allow(path);
      if (!wanted() || id!==sequence || movie) return;
      if(!can) { networkBlocked=true;live=false;labels();return; }
      networkBlocked=false;
      const video = document.createElement('video');
      movie = video;
      video.playsInline = video.loop = video.muted = video.defaultMuted = true;
      video.setAttribute('muted','');
      video.disablePictureInPicture = true;
      video.setAttribute('aria-hidden','true');
      video.className = 'motion-plane live-film';
      video.hidden = true;
      video.onerror = () => {
        if(id!==sequence || !wanted())return;
        if (fallback) return fail(id);
        fallback=true;
        dispose(); sync(true);
      };
      video.onplaying = () => {
        if (id !== sequence || !wanted()) return;
        clearTimeout(deadline);
        video.hidden = false;
      };
      host.append(video);
      deadline = setTimeout(()=>{ if (wanted() && video.hidden) fail(id); },45000);
      try {
        if (fallback) {
          request = new AbortController();
          const response = await fetch(clip.path,{signal:request.signal});
          if (!response.ok) throw new Error('Local film unavailable');
          const bytes = await response.blob();
          if (id !== sequence) return;
          href = URL.createObjectURL(bytes.slice(0,bytes.size,'video/mp4'));
          video.src = href;
        } else video.src = clip.path;
        resume(id);
      } catch { fail(id); }
    }
    function sync(immediate=false) {
      clearTimeout(pending);
      if (!clip) return;
      labels();
      if (!live) { dispose(); return; }
      if (!wanted()) {
        if (movie) { movie.hidden = true; movie.pause(); }
        return;
      }
      if (movie) { resume(sequence); return; }
      const id = sequence;
      if (immediate) boot(id);
      else pending = setTimeout(()=>boot(id),95);
    }
    function choose(on) {
      if (!clip) return;
      networkBlocked=false;fallback=false;
      if (on && clip && YXRes.unknown() && !YXRes.can(clip.path)) {
        try {localStorage.setItem(pref(),'1');} catch {}
        networkBlocked=true;live=false;labels();YXRes.open();return;
      }
      live = on;
      blocked = false;
      try { localStorage.setItem(pref(), on ? '1':'0'); } catch {}
      sync(true);
    }
    stillButton.onclick = () => choose(false);
    liveButton.onclick = () => choose(true);
    document.addEventListener('visibilitychange',()=>sync());
    window.addEventListener('yx-ready',()=>{
      if(networkBlocked && clip && YXRes.can(clip.path)) {
        networkBlocked=false;live=true;sync();
      }
    });
    window.addEventListener('pageshow',()=>sync());
    window.addEventListener('pagehide',dispose);
    preference.addEventListener?.('change',event=>{
      if (clip && event.matches) { live = false; sync(); }
    });
    function close() {
      dispose();
      clip = null;
      bar.hidden = true;
      prior.close();
    }
    return {
      close,
      zoom(value) {
        if (!clip) return prior.zoom(value);
        if (value !== enlarged) { enlarged = value; sync(); }
      },
      open(src,en=false,reduced=preference.matches) {
        close();
        if (!src?.key) return prior.open(src,en,reduced);
        clip = src;
        english = en;
        fallback = networkBlocked = blocked = enlarged = false;
        let state = null;
        try { state = localStorage.getItem(pref()); } catch {}
        live = !reduced && state !== '0';
        sync();
        // Landmark and archive views may open the dialog after setting its frame.
        if (!controls.open) queueMicrotask(()=>sync());
      }
    };
  }
  return {create:player,packURL:sourceFor,compact,lens,exhibition};
})();
