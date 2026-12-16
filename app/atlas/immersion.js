'use strict';
// Audio test build. Keep the native output separate from manual spatialization.
window.Immersion=(()=>{
  const root=document.documentElement;
  const stats={built:0,reused:0,failed:0,uploaded:0,bytes:0,good:0};
  // A frozen animation clock does not mean a finished frame. GPU uploads,
  // texture fades, resizes and returning from background invalidate the frame.
  let revision = 0, settling = 0;
  function invalidate(duration = 0) {
    revision++;
    settling = Math.max(settling, performance.now() + duration);
  }
  for (const name of ['pageshow','resize','orientationchange']) {
    window.addEventListener(name, () => invalidate());
  }
  document.addEventListener('visibilitychange', () => invalidate());
  function frameCache() {
    let saved, clock;
    return (camera, env) => {
      // Dynamic frames take this branch without allocating a cache key.
      const paused = clock === env.age;
      clock = env.age;
      if (!paused || performance.now() < settling) {
        saved = null;
        return false;
      }
      // Snapshot the input values, since the caller mutates its pose and
      // weather objects in place. This also handles framing during a drag.
      const state = JSON.stringify([revision,camera,env]);
      if (state === saved) {
        stats.savedFrames = (stats.savedFrames || 0) + 1;
        return true;
      }
      saved = state;
      return false;
    };
  }
  let route='unknown',output=null;
  function device(l,t,r,b,next) {
    [l,t,r,b].forEach((v,i)=>{
      const px=Math.ceil(v/(devicePixelRatio||1))+'px';
      const k='--native-'+['left','top','right','bottom'][i];
      if(root.style.getPropertyValue(k)!==px)root.style.setProperty(k,px);
    });
    if(next===route)return;
    route=next;
    root.dataset.output=route;
    output?.adjust();
    window.dispatchEvent(new Event('atlas-output'));
  }
  // Gains in dB precede the existing compressor and oversampled peak guard.
  function mix(ctx,master,limit) {
    const bass=ctx.createBiquadFilter(),presence=ctx.createBiquadFilter(),trim=ctx.createGain();
    bass.type='lowshelf';bass.frequency.value=135;
    presence.type='peaking';presence.frequency.value=1850;presence.Q.value=.72;
    bass.gain.value=presence.gain.value=0;
    master.connect(bass).connect(presence).connect(trim).connect(limit);
    const bands={};
    function adjust(){
      const external=route==='speaker',t=ctx.currentTime,tau=external?.105:.009;
      const gain=(p,value)=>p.setTargetAtTime(external?value:0,t,tau);
      const boost=(node,db)=>node.gain.setTargetAtTime(external?Math.pow(10,db/20):1,t,tau);
      gain(bass.gain,-2.6);
      gain(presence.gain,.8);
      boost(trim,4.6);
      for(const {node,db} of Object.values(bands))boost(node,db);
    }
    output={adjust,bands,ctx};
    adjust();
  }
  function bus(ctx,master,key,db){
    if(!output||ctx!==output.ctx)return master;
    if(!output.bands[key]){
      const node=ctx.createGain();
      node.connect(master);
      output.bands[key]={node,db};
      output.adjust();
    }
    return output.bands[key].node;
  }
  // One quality decision per consistent window. Avoid reallocating the canvas each frame.
  const low=(navigator.deviceMemory||4)<4 || (navigator.hardwareConcurrency||6)<=4;
  let cost=low?2:0,flight=false,quality=0,late=0,fast=0,last=0,recover=0;
  function adapt(ms,kind,env) {
    const now=performance.now(),moving=kind==='visit'||kind==='back';
    if(moving!==flight) {
      flight=moving;late=fast=stats.good=0;last=now;
      if(moving)quality=cost;
      else recover=now+400;
    }
    if(moving && ms<350) {
      const slow=ms>(cost>=2?42:24);
      late=slow?late+1:Math.max(0,late-1);
      fast=ms<20?fast+1:0;
      if(late>=4 && now-last>230 && cost<3) {
        quality=++cost;late=fast=0;last=now;
      } else if(fast>35 && now-last>800 && cost===1) {
        quality=--cost;fast=0;last=now;
      }
      if(!low && cost>=2 && ms<36 && !slow && ++stats.good>45 && now-last>1350) {
        cost--;stats.good=0;last=now;
      } else if(slow)stats.good=0;
    } else if(!moving && quality && now>=recover) {
      quality--;recover=now+355;
    }
    env.quality=quality;
    env.renderScale=[1,.87,.75,.64][quality];
    stats.quality=quality;
  }
  function step(){return cost>=2?29:14;}
  function idle(fn){
    if(window.requestIdleCallback)requestIdleCallback(fn,{timeout:260});
    else setTimeout(fn,24);
  }
  // One worker, one in-flight upload and at most two resident GPU meshes.
  function meshes(gl,cache,profiles,palette) {
    const budget=(low?11:21)*1048576;
    let worker,job,token=0,wanted=null,disabled=false,timer,busy=false;
    function dispose(m){
      gl.deleteBuffer(m.vbo);gl.deleteBuffer(m.ibo);gl.deleteVertexArray(m.vao);
    }
    function prune(keep,visible=gl.canvas.dataset.landmark) {
      const overlap=visible && keep && visible!==keep;
      let size=0,resident=0;
      for(const [key,m] of [...cache].reverse()) {
        if(key!==keep && key!==visible && (overlap || resident>=(low?1:2) || size+m.bytes>budget)) {
          dispose(m);cache.delete(key);
        } else {size+=m.bytes;resident++;}
      }
      stats.bytes=size;
    }
    function reset() {
      if(job)dispose(job);
      job=null;clearTimeout(timer);token++;
    }
    function fail(){
      stats.failed++;reset();worker?.terminate();worker=null;disabled=true;
    }
    function receive(e) {
      const {id,seq,v,i,outline,bounds,walkways}=e.data;
      busy=false;
      if(gl.isContextLost())return;
      if(seq!==token||id!==wanted){dispatch();return;}
      clearTimeout(timer);
      if(cache.has(String(id)))return;
      if(!v||!i||!outline||!bounds||!walkways)return fail();
      stats.built++;
      const vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
      gl.bufferData(gl.ARRAY_BUFFER,v.byteLength,gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i.byteLength,gl.STATIC_DRAW);
      for(let j=0;j<2;j++){
        gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,4,gl.FLOAT,false,32,j*16);
      }
      gl.bindVertexArray(null);
      job={vao,vbo,ibo,bytes:v.byteLength+i.byteLength};
      const blocks=[[gl.ARRAY_BUFFER,vbo,v],[gl.ELEMENT_ARRAY_BUFFER,ibo,i]];
      let offset=0;
      function copy(){
        if(seq!==token||gl.isContextLost())return;
        if(cache.has(String(id)))return reset();
        const [target,buffer,src]=blocks[0];
        gl.bindVertexArray(vao);
        gl.bindBuffer(target,buffer);
        const end=Math.min(src.length,offset+262144);
        gl.bufferSubData(target,offset*4,src.subarray(offset,end));
        gl.bindVertexArray(null);
        offset=end;
        if(end===src.length){blocks.shift();offset=0;}
        if(blocks.length){requestAnimationFrame(copy);return;}
        const paint=palette(id).flatMap(rgb=>[rgb>>16,rgb>>8&255,rgb&255].map(x=>x/255));
        profiles.set(String(id),outline);
        cache.set(String(id),{...job,count:i.length,paint,hit:{key:String(id),v,i,bounds,walkways}});
        job=null;stats.uploaded++;prune(String(id));
      }
      requestAnimationFrame(copy);
    }
    function boot(){
      if(worker||disabled)return;
      try{
        worker=new Worker('atlas/mesh-worker.js?v=0273ec6e5727');
        worker.onmessage=receive;
        worker.onerror=()=>fail();
      }catch{fail();}
    }
    // A discarded context cannot consume replies from a previous mesh job.
    gl.canvas.addEventListener('webglcontextlost', () => {
      disabled = true;
      worker?.terminate();
      worker = job = null;
      token++;
      clearTimeout(timer);
      cache.clear();
    }, {once:true});
    idle(boot);
    // Only queue the latest destination if the user swipes mid-build.
    function dispatch(){
      if(!worker||busy||!wanted||cache.has(String(wanted)))return;
      busy=true;
      worker.postMessage({id:wanted,seq:token});
    }
    function request(id) {
      if(wanted===id || disabled)return;
      reset(); wanted=id;
      if(!id)return;
      const key=String(id),hit=cache.get(key);
      if(hit){
        cache.delete(key);cache.set(key,hit);stats.reused++;return;
      }
      // Instant landings can build the mesh in this same task. Check the
      // cache after paint instead of issuing a duplicate worker build.
      const current = token;
      Promise.resolve().then(() => {
        if (token !== current || disabled || cache.has(key)) return;
        boot();
        if (!worker) return;
        dispatch();
        timer = setTimeout(fail, 3000);
      });
    }
    return {request,prune,waiting:id=>wanted===id&&!disabled&&!cache.has(String(id))};
  }
  return {device,mix,bus,stats,adapt,step,idle,meshes,invalidate,frameCache,get route(){return route;},get speaker(){return route==='speaker';}};
})();

// Finite release feedback carries through short taps, including in the viewer.
// Camera gestures, media and scroll gestures never create a document animation.
(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const quiet=()=>document.body.classList.contains('still') || reduced.matches;
  const controls='button:not(.pin),a[href],summary,select,input[type="range"]';
  const active=new WeakMap();
  function bounce(el) {
    if (quiet() || !el?.animate || el.disabled || el.closest('[inert],[hidden]')) return;
    active.get(el)?.cancel();
    const tight=el.clientWidth<72;
    const motion=el.animate([
      {scale:tight?'.91':'.977',opacity:.79},
      {scale:tight?'1.035':'1.007',opacity:1,offset:.63},
      {scale:'1',opacity:1}
    ],{duration:240,easing:'cubic-bezier(.21,.75,.32,1)'});
    active.set(el,motion);
  }
  let press;
  document.addEventListener('pointerdown',event=>{
    const el=event.target.closest(controls);
    press=event.isPrimary && el && event.button===0 ?
      {el,id:event.pointerId,x:event.clientX,y:event.clientY} : null;
  },{passive:true,capture:true});
  document.addEventListener('pointercancel',()=>{press=null;},true);
  document.addEventListener('pointerup',event=>{
    const start=press;
    press=null;
    if(!start || event.pointerId!==start.id ||
      Math.hypot(event.clientX-start.x,event.clientY-start.y)>8 ||
      !start.el.contains(event.target))return;
    bounce(start.el);
  },{passive:true,capture:true});
  document.addEventListener('keydown',event=>{
    if((event.key==='Enter'||event.key===' ') && !event.repeat)bounce(event.target.closest(controls));
  },true);
  if (document.body.classList.contains('portfolio')) {
    try { if(sessionStorage.getItem('yx-still')==='1')document.body.classList.add('still'); }catch{}
  }
})();
