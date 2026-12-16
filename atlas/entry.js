'use strict';
;
// Reserve room for a new song instead of filling all connections with banks.
const atlasBudget=(()=>{
  const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<=760||navigator.connection?.saveData;
  const tasks=[];
  let active=0,hold=0,timer=0;
  function drain(){
    clearTimeout(timer);
    const remaining=hold-performance.now();
    if(remaining>0){timer=setTimeout(drain,remaining+5);return;}
    while(tasks.length && active<2){
      const {load,resolve,reject}=tasks.shift();
      active++;
      Promise.resolve().then(load).then(resolve,reject).finally(()=>{active--;drain()});
    }
  }
  return {
    mobile,
    reserve(ms){
      if(!mobile)return;
      hold=performance.now()+ms;
      drain();
    },
    run(rank,load){
      if(!mobile)return load();
      return new Promise((resolve,reject)=>{
        tasks.push({rank,load,resolve,reject});
        tasks.sort((a,b)=>a.rank-b.rank);
        drain();
      });
    }
  };
})();
;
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
  function meshes(gl,cache,profiles,palette,attachMotion) {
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
      const {id,seq,v,i,outline,bounds,walkways,rig}=e.data;
      busy=false;
      if(gl.isContextLost())return;
      if(seq!==token||id!==wanted){dispatch();return;}
      clearTimeout(timer);
      if(cache.has(String(id)))return;
      if(!v||!i||!outline||!bounds||!walkways||((id===10||id===11)&&!rig))return fail();
      stats.built++;
      const vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
      gl.bufferData(gl.ARRAY_BUFFER,v.byteLength,rig?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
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
        const move=attachMotion(id,v,i,walkways,rig);
        cache.set(String(id),{...job,count:i.length,paint,move,hit:{key:String(id),v,i,bounds,walkways}});
        job=null;stats.uploaded++;prune(String(id));
      }
      requestAnimationFrame(copy);
    }
    function boot(){
      if(worker||disabled)return;
      try{
        worker=new Worker('atlas/scene-worker.js?v=c5708ab62bc4');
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

;
'use strict';
const AtlasPaper = (() => {
const smooth = x => (x=Math.max(0,Math.min(x,1)),x*x*(3-2*x));
// A stack of flat RGBA sprites. Only the UV grid of the fabric, water and
// individual anchored details has joints. No camera model, lighting mesh or Z buffer.
const effects = ['none', 'knight', 'mantle', 'rain', 'pool', 'flier', 'wyrm', 'serpent', 'nearOrb', 'orbsEast', 'orbsWest', 'sunOrb', 'subject', 'flag'];
const vertex = `
precision highp float;
attribute vec2 uv;
uniform vec4 rect, crop, flow;
uniform float t, kind, depth;
uniform vec2 offset, farShift;
varying vec2 sampleUV;
varying float highlight;
void main() {
  vec2 p = crop.xy + uv * crop.zw;
  float x = p.x, y = p.y;
  float f = sin(1.55*t) * .7 + sin(2.38*t) * .3;
  vec2 bend = vec2(0.);
  highlight = 0.;
  if (kind == 1.) {
    // Tower and both feet stay locked. The two ends of the mantle have separate pins.
    float body = 1. - smoothstep(.31, .678, y);
    float left = (1. - smoothstep(.487,.57,x))*smoothstep(.49,.535,y);
    float right = smoothstep(.619,.685,x)*smoothstep(.42,.48,y);
    bend.y = -.0036*f*body;
    bend.x = .00078*sin(t*1.45)*body;
    bend.y += .012*right*sin(t*2.9-x*52.+y*6.) + .0065*left*cos(t*3.6+x*36.);
    bend.x += .0028*right*cos(t*2.54-x*46.);
  } else if (kind == 2.) {
    // Delay the hem wave in proportion to the distance from the shoulder.
    float hem = smoothstep(.517 + max(y-.59,0.)*.22,.842,x);
    float phase = t*2.16-x*17.6+y*2.4;
    float flutter = sin(phase)+.31*sin(phase*1.73-y*7.);
    float head = (1.-smoothstep(.36,.78,y))*smoothstep(.34,.46,x)*(1.-hem);
    bend.y = hem*(.017*flutter+.006*sin(1.15*t+.4))-.0028*f*head;
    bend.x = hem*.0045*cos(phase+.84)+.0011*head*sin(t*1.13);
    highlight = hem*.044*sin(phase+.47);
  } else if (kind == 3.) {
    float breath = (1.-smoothstep(.25,.89,y));
    bend.y = -.004*f*breath;
    bend.x = .0011*sin(1.1*t)*breath;
    float tilt = .013*sin(.91*t+.2)*(1.-smoothstep(.25,.34,y));
    bend.x -= tilt*(y-.25)/2.35;
    bend.y += tilt*(x-.5)*2.35;
    bend.x += .0036*(1.-smoothstep(.451,.49,x))*smoothstep(.5,.79,y)*sin(2.31*t-y*3.);
    bend.x += .0028*smoothstep(.544,.57,x)*smoothstep(.42,.94,y)*sin(2.0*t-y*6.);
  } else if (kind == 4.) {
    float water = smoothstep(.817,.996,y);
    float wave = sin(y*166.-3.2*t+sin(x*60.+t*1.1))+.43*sin(2.4*t+x*89.+y*131.);
    bend.x = wave*.0015*water;
    bend.y = .0019*water*wave;
    highlight = wave*water*.031;
  } else if (kind == 5.) {
    bend.y = (.002+abs(x-.183)*.041)*sin(t*1.87+x*3.1)*smoothstep(0.,.15,y);
  } else if (kind == 6.) {
    float head = (1.-smoothstep(.206,.258,x))*(1.-smoothstep(.62,.91,y));
    bend.y = .0044*head*sin(t*1.91);
    bend.x = .0018*head*cos(t*1.3);
  } else if (kind == 7.) {
    float jaw = smoothstep(.01,.24,y)*smoothstep(.245,.424,x);
    bend.x = .0018*jaw*sin(t*1.17);
    bend.y = .009*jaw*f;
  } else if (kind >= 8. && kind < 12.) {
    float phase = (kind-7.)*2.1;
    float amp = kind == 8. ? .006 : .014;
    bend.x = .0025*sin(t*1.34 + phase);
    bend.y = amp*(sin(t*1.59+phase)+.26*cos(2.1*t+.3*phase));
    highlight = .052*cos(t*1.32+phase);
  }
  if (kind == 12. || kind == 13.) {
    float weight = 1.-smoothstep(.04,1.,length((p-flow.xy)/max(flow.zw,vec2(.0001))));
    float wave = 2.1*t-x*18.+y*7.;
    bend += weight * vec2(.0023*cos(wave+.85), (kind==13.?.007:.0032)*sin(wave));
    highlight += .016*weight*sin(wave-.5);
  }
  // Rain figure's ankles meet their reflection. Bring their differential
  // displacement back toward the distant layer at the water line.
  if (kind == 3.) bend += (farShift - offset)*smoothstep(.68,.942,y);
  vec2 position = rect.xy + (p + (bend + offset)*smoothstep(vec2(0.),vec2(.043),min(p,1.-p))) * rect.zw;
  gl_Position = vec4(position*vec2(2.,-2.) + vec2(-1.,1.),0.,1.);
  sampleUV = uv;
}`;
const fragment = `
precision highp float;
varying vec2 sampleUV;
varying float highlight;
uniform sampler2D layerTex, fieldTex;
uniform vec2 gaze;
uniform float t, sceneKind;
uniform bool intact;
// Radial waves on an oblique water plane, separated from the protected plate.
float rings(vec2 p, float seconds) {
  float r=length(p*vec2(2.35,3.9));
  return sin(69.*r-4.6*seconds)*exp(-3.3*r)*(1.-smoothstep(.46,.73,r));
}
float lensEdge(vec2 p,float radius) {
  float d=length(p*vec2(2.35,1.))/radius;
  return smoothstep(.64,.98,d)*(1.-smoothstep(.98,1.18,d));
}
void main() {
  vec2 uv = sampleUV;
  float light = highlight;
  vec3 air=vec3(0.);
  if (intact) {
    // R is depth, G is full-frame subject protection, B local wind/water.
    // Map every pixel back to the same intact colour plate. There are no
    // exposed holes at silhouette boundaries and no independent face warp.
    vec3 field = texture2D(fieldTex,uv).rgb;
    float freeSpace = 1.-smoothstep(.0,.995,field.g);
    float x=uv.x, y=uv.y;
    float phase=t*1.36 - 15.*x + 4.*y;
    vec2 offset=(field.r-.5)*gaze;
    float breeze = sin(phase) + .29*sin(phase*1.51+2.6);
    float f = field.b;
    if (sceneKind==9.) {
      // A low sun moves across the pool. Wakes originate at the submerged step.
      float pool=smoothstep(.812,.893,y)*smoothstep(.21,.37,x)*(1.-smoothstep(.604,.703,x));
      float wake=rings(uv-vec2(.504,.942),t)+.72*rings(uv-vec2(.531,.887),t-.79);
      float swell=sin(178.*y+3.4*sin(21.*x+1.43*t)-2.07*t);
      float caustic=sin(103.*x+96.*y+1.63*t+swell*1.17);
      float ridge=pool*(swell*.4+caustic*.24+wake*1.16);
      offset+=vec2(.00092*ridge,.0024*ridge);
      float rim=lensEdge(uv-vec2(.216,.731),.159)+lensEdge(uv-vec2(.737,.87),.186);
      float glass=rim*sin(32.*x+12.*y-1.53*t);
      offset+=vec2(.0005*glass,.0021*glass);
      light+=.074*glass+.096*ridge+.035*f*sin(1.18*t+27.*x+3.*y);
      air+=vec3(.61,.95,1.)*(.115*pool*smoothstep(.63,1.34,ridge)+.09*rim*smoothstep(.64,1.,glass));
      air+=vec3(1.,.91,.58)*.046*f*(.5+.5*sin(22.*x+7.*y-1.14*t));
    } else if (sceneKind==10.) {
      // Mist behind the figure moves slowly against the near slant of the rain.
      float fog=sin(18.*x+3.1*y+.54*t+sin(13.*y-.57*t));
      float depth=smoothstep(.12,.46,y)*(1.-smoothstep(.62,.94,y));
      float fieldLight=.46+.29*sin(1.37*t)+.18*sin(2.68*t+.94);
      float left=length((uv-vec2(.37,.642))*vec2(2.35,1.));
      float right=length((uv-vec2(.624,.568))*vec2(2.35,1.));
      float arc=exp(-13.*left)+exp(-11.*right);
      air+=vec3(.26,.68,1.)*arc*(.12+.4*fieldLight);
      air+=vec3(.46,.71,.86)*(.04+.038*fog)*depth;
      light+=.037*depth*fog+.076*arc*sin(2.1*t+23.*y);
      offset+=f*vec2(.00062*breeze,.0009*cos(phase));
    } else if (sceneKind==1.) {
      float water=smoothstep(.795,.951,y);
      float ripples=sin(141.*y-2.57*t+sin(28.*x+1.97*t))+.45*sin(83.*x+167.*y+t*2.1);
      offset += f * vec2(.0012*breeze+.0012*water*ripples,.0046*sin(1.43*t+16.*x)*(1.-water)+.00165*water*ripples);
      light += f*(.045*water*ripples+.034*sin(2.16*t+22.*x));
    } else if (sceneKind==2.) {
      offset += f*vec2(.0019*breeze,.00145*cos(phase));
    } else if (sceneKind==3. || sceneKind==4. || sceneKind==6.) {
      float heat = sin(72.*x+48.*y+3.*t)+.43*sin(169.*x+25.*y+2.3*t);
      float warm = smoothstep(.22,.75,dot(texture2D(layerTex,uv).rgb,vec3(.3,.4,.3)));
      offset.x += f*warm*.00125*heat;
      offset.y += f*warm*.0018*breeze;
      light += f*warm*.072*heat;
    } else if (sceneKind==7.) {
      offset += f*vec2(.0011*cos(phase),.0055*breeze);
      light += f*.027*sin(phase-.84);
    } else {
      light += f*.038*cos(phase*.45);
    }
    float boundary=smoothstep(.0,.061,min(min(x,1.-x),min(y,1.-y)));
    uv -= offset*freeSpace*boundary;
    light *= freeSpace;
    air *= freeSpace;
  }
  vec4 c = texture2D(layerTex,uv);
  gl_FragColor = vec4(c.rgb*(1.+light)+air,c.a);
}`;

class PaperStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.textures = new Map();
    const gl = this.gl = canvas.getContext('webgl', {
      alpha: false, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false
    });
    if (!gl) {
      this.ctx = canvas.getContext('2d', { alpha: false });
      return;
    }
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => {
      this.textures.clear();
      this.init();
      this.restore?.();
    });
    this.init();
  }
  init() {
    const gl = this.gl;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    this.u = Object.fromEntries(['crop','rect','offset','t','kind','farShift','flow','intact','fieldTex','sceneKind','gaze'].map(key => [key, gl.getUniformLocation(program, key)]));
    const vertices = [], indices = [], nx = 88, ny = 96;
    for (let y = 0; y <= ny; y++) {
      for (let x = 0; x <= nx; x++) {
        vertices.push(x / nx, y / ny);
        if (x && y) {
          const d = y * (nx + 1) + x;
          indices.push(d-nx-2, d-nx-1, d-1, d-1, d-nx-1, d);
        }
      }
    }
    this.count = indices.length;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'uv');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(.022, .028, .034, 1);
  }
  texture(img) {
    const gl = this.gl;
    if (this.textures.has(img)) {
      gl.bindTexture(gl.TEXTURE_2D, this.textures.get(img));
      return;
    }
    const tex = gl.createTexture();
    this.textures.set(img, tex);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  }
  clear() {
    for (const tex of this.textures.values()) this.gl.deleteTexture(tex);
    this.textures.clear();
    this.field = null;
  }
  paint(layers, rect, time) {
    const { gl, u, ctx, canvas } = this;
    if (gl) {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(u.rect, rect.x / canvas.width, rect.y / canvas.height, rect.w / canvas.width, rect.h / canvas.height);
      gl.uniform4fv(u.flow, this.flow || [-1,-1,1,1]);
      gl.uniform1f(u.t, time);
      gl.uniform2fv(u.farShift, layers[0].delta);
      gl.uniform1i(u.intact, this.field?1:0);
      gl.uniform1i(u.fieldTex, this.field?1:0);
      if (this.field) {
        gl.activeTexture(gl.TEXTURE1);
        this.texture(this.field);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1f(u.sceneKind,this.sceneKind);
        gl.uniform2fv(u.gaze,this.gaze);
      }
    } else {
      ctx.setTransform(canvas.width / canvas.width, 0, 0, canvas.height / canvas.height, 0, 0);
      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    for (const layer of layers) {
      const { img, box, name, delta } = layer;
      const kind = effects.indexOf(name);
      if (gl) {
        this.texture(img);
        gl.uniform4fv(u.crop, box);
        gl.uniform2fv(u.offset, delta);
        gl.uniform1f(u.kind, kind);
        gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
      } else {
        // On browsers with WebGL disabled all cutouts still move independently.
        const bob = kind >= 8 && kind < 12 ? Math.sin(1.55 * time + kind) * .012 : 0;
        const x = rect.x + (box[0] + delta[0]) * rect.w;
        const y = rect.y + (box[1] + delta[1] + bob) * rect.h;
        const w = box[2] * rect.w, h = box[3] * rect.h;
        if (kind === 2) {
          const n = 120;
          for (let i = 0; i < n; i++) {
            const wave = Math.sin(time * 2.16 - 11 * i / n) * smooth((i/n-.5)*2) * .012;
            ctx.drawImage(img, i * img.width/n, 0, img.width/n, img.height, x + i*w/n, y+wave*h, w/n+.65, h);
          }
        } else ctx.drawImage(img, x, y, w, h);
      }
    }
  }
}

return PaperStage;
})();

;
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
  return {create,packURL,compact,lens,exhibition};
})();

;
'use strict';

// The points are curatorial choices, never EXIF or shooting locations.
// Bilingual display names follow character records. Original files and approvals stay private.
const atlasWorks = [
  {
    // Mexcaltitán represents the legendary Aztlán. Its identification with Aztlán is unproven.
    landing: { region: ['墨西哥', 'Mexico'], place: ['梅斯卡尔蒂坦岛', 'Mexcaltitán Island'] },
    "culture":"mexica","weather":{"kind":"rain","rgb":[105,182,196]},"score":["雨落石阶","Rain on Stone"],
    hd: [[14993,6380],[14993,6380]],
    id: 4, name: ['特拉洛克', 'Tlaloc'], credit: false, lat: 21.90567, lon: -105.47496,
    frames: ['14055-01', '14055-02'],
    text: ['阿兹特克神话中的雨神、水神与风暴之神，其名意为“来自土地”，掌管降雨、干旱及自然灾害，在第三太阳纪元统治世界，是阿兹特克文明的核心信仰对象之一。', 'Tlaloc, the Aztec god of rain, water and storms, bears a name meaning “from the earth.” He governs rainfall, drought and natural disasters. A central figure in Aztec religion, he ruled the world during the Third Sun.']
  },
  {
    // Tomb KV62 in Egypt's Valley of the Kings, near Luxor.
    landing: { region: ['埃及', 'Egypt'], place: ['帝王谷', 'Valley of the Kings'] },
    "culture":"nile","weather":{"kind":"sand","rgb":[233,181,103]},"score":["风过金城","Wind over Gold"],
    hd: [[14993,6380]],
    id: 8, name: ['图坦卡蒙', 'Tutankhamun'], credit: false, lat: 25.74029, lon: 32.6013,
    frames: ['14056-03'],
    text: ['古埃及新王国时期第十八王朝的第十二位法老', 'The twelfth pharaoh of the Eighteenth Dynasty during the New Kingdom of ancient Egypt']
  },
  {
    // Tell Eridu, southern Iraq, table 4.1: https://whc.unesco.org/document/169033#page=146
    landing: { region: ['美索不达米亚', 'Mesopotamia'], place: ['冥界', 'The Underworld'] },
    "culture":"sumer","weather":{"kind":"wisp","rgb":[147,211,231]},"score":["七门之下","Beneath the Seventh Gate"],
    hd: [[14993,6380]],
    id: 7, name: ['埃列什基伽勒', 'Ereshkigal'], credit: false, lat: 30.816944, lon: 45.995833,
    frames: ['14056-02'], breakAfter: '。',
    text: ['美索不达米亚的土著神。冥界的女主人，死与亡灵的支配者。', 'A goddess native to Mesopotamia. Mistress of the underworld, she rules over death and the spirits of the dead.']
  },
  {
    // Central Crete, the island chosen for this scene.
    landing: { region: ['希腊', 'Greece'], place: ['克里特岛', 'Crete'] },
    "culture":"hellas","weather":{"kind":"ember","rgb":[255,120,59]},"score":["逆潮者","Against the Tide"],
    hd: [[14993,6380]],
    id: 5, name: ['凯尼斯', 'Caenis'], credit: false, lat: 35.1667, lon: 25,
    frames: ['14055-03'],
    text: ['希腊神话中登场的战士与僭主。作为阿耳戈船英雄之一，与众多英雄共同展开了冒险。', 'A warrior and tyrant in Greek mythology. As one of the Argonauts, Caenis sailed aboard the Argo alongside many other heroes.']
  },
  {
    "culture":"arthur","weather":{"kind":"snow","rgb":[208,228,248]},"score":["白夜未熄","Daylight Within"],
    hd: [[9588,4080]],
    // Dome Fuji represents the Antarctic interior. The former close-up tile covers a different continent.
    landing: { region: ['南极洲', 'Antarctica'], place: ['内陆冰原', 'Antarctic Plateau'] },
    id: 1, name: ['玛修·基列莱特', 'Mash Kyrielight'], credit: false, lat: -77.316944, lon: 39.703333,
    origin: { kind: 'region', place: ['南极洲 · 南极内陆冰原', 'Antarctic Plateau, Antarctica'] },
    region: false, altitude: 0.592156862745098,
    frames: ['14054-01'],
    text: ['迦勒底局成员——玛修·基列莱特，与从者附体融合后的模样。被称为亚从者。', 'This is Mash Kyrielight, a member of Chaldea, after fusing with a Servant. In this form, she is known as a Demi-Servant.']
  },
  {
    "culture":"rome","weather":{"kind":"gold","rgb":[255,208,116]},"score":["杯中之兽·暗宴","The Private Banquet"],
    landing: { region: ['死海', 'Dead Sea'], place: ['所多玛', 'Sodom'] },
    hd: [[9588,4080]],
    // Mount Sodom by the Dead Sea is a symbolic pin for the legendary city.
    id: 6, name: ['所多玛之兽／德拉科', 'Sodom’s Beast / Draco'], credit: false, lat: 31.09215, lon: 35.38278,
    frames: ['14056-01'],
    text: ['由“堕落”之理而生之物。\n据说在一个时代中繁荣到抵达了巅峰境地的都市走向腐坏之时，她就会为了品味那份恶性而现身。\n其名为索多玛之兽。', 'A being born of the principle of “Depravity.”\nIt is said that when the most prosperous city of an age begins to decay, she appears to savor its wickedness.\nHer name is the Beast of Sodom.']
  },
  {
    "culture":"lorraine","weather":{"kind":"dawn","rgb":[255,226,175]},"score":["残垣祷歌","A Prayer at the Broken Wall"],
    landing: { region: ['法国', 'France'], place: ['卢瓦尔河谷', 'Loire Valley'] },
    hd: [[9400,4000],[9400,4000]],
    // Joan of Arc monument, Place du Martroi, Orléans, Loire Valley.
    id: 9, name: ['贞德', 'Jeanne d’Arc'], credit: false, lat: 47.90246, lon: 1.90384,
    frames: ['14057-01', '14057-02'],
    text: ['将奥尔良从百年战争中解放出来的法国女英雄。天主教圣女。\n作为被圣杯战争本身所召唤的英灵，有着正确管理圣杯战争的职责。', 'The French heroine who liberated Orléans during the Hundred Years’ War. A saint of the Catholic Church.\nAs a Heroic Spirit summoned by the Holy Grail War itself, she is charged with ensuring that the war is conducted according to its rules.']
  },
  {
    "culture":"arthur","weather":{"kind":"shade","rgb":[174,188,221]},"score":["城下之誓","Oath Before the Walls"],
    landing: { region: ['法国', 'France'], place: ['卡姆兰', 'Camlann'] },
    hd: [[9400,4000]],
    // Château de Comper, Brittany. A French Arthurian landmark stands in for Camlann.
    id: 10, name: ['贝德维尔', 'Bedivere'], credit: false, lat: 48.07005, lon: -2.17236,
    frames: ['14057-03'],
    text: ['侍奉亚瑟王的骑士中的一人。最初的圆桌骑士成员，担任宫廷的执事，照看王的日常生活。\n同时也是见证了王的终末的一人。', 'One of the knights who served King Arthur. A founding member of the Knights of the Round Table, he served as steward of the court and attended to the king’s daily needs.\nHe was also among those who witnessed the king’s final moments.']
  }
];

// Generated by tools/atlas/intake.cjs. The original selection above stays hand-curated.
const reviewedWorks = {
  "7": {"frames": ["14056-02","0007-02","0007-03"], "hd": [[14993,6380],[9588,4080],[9588,4080]], "motion": false},
  "1": {"frames": ["14054-01","0001-02","0001-03","0001-04","0001-05"], "hd": [[9588,4080],[9588,4080],[9588,4080],[9588,4080],[9588,4080]], "motion": false},
  "4": {
    "landing": {
      "region": [
        "墨西哥",
        "Mexico"
      ],
      "place": [
        "梅斯卡尔蒂坦岛",
        "Mexcaltitán Island"
      ]
    },
    "culture": "mexica",
    "weather": {
      "kind": "rain",
      "rgb": [
        105,
        182,
        196
      ]
    },
    "score": [
      "雨落石阶",
      "Rain on Stone"
    ],
    "hd": [
      [
        14993,
        6380
      ],
      [
        14993,
        6380
      ]
    ],
    "id": 4,
    "name": [
      "特拉洛克",
      "Tlaloc"
    ],
    "credit": false,
    "lat": 21.90567,
    "lon": -105.47496,
    "frames": [
      "14055-01",
      "14055-02"
    ],
    "text": [
      "阿兹特克神话中的雨神、水神与风暴之神，其名意为“来自土地”，掌管降雨、干旱及自然灾害，在第三太阳纪元统治世界，是阿兹特克文明的核心信仰对象之一。",
      "Tlaloc, the Aztec god of rain, water and storms, bears a name meaning “from the earth.” He governs rainfall, drought and natural disasters. A central figure in Aztec religion, he ruled the world during the Third Sun."
    ],
    "origin": {
      "kind": "symbolic",
      "place": [
        "墨西哥 · 梅斯卡尔蒂坦岛",
        "Mexcaltitán, Mexico"
      ]
    },
    "motion": true
  },
  "8": {
    "landing": {
      "region": [
        "埃及",
        "Egypt"
      ],
      "place": [
        "帝王谷",
        "Valley of the Kings"
      ]
    },
    "culture": "nile",
    "weather": {
      "kind": "sand",
      "rgb": [
        233,
        181,
        103
      ]
    },
    "score": [
      "风过金城",
      "Wind over Gold"
    ],
    "hd": [
      [
        14993,
        6380
      ]
    ],
    "id": 8,
    "name": [
      "图坦卡蒙",
      "Tutankhamun"
    ],
    "credit": false,
    "lat": 25.74029,
    "lon": 32.6013,
    "frames": [
      "14056-03"
    ],
    "text": [
      "古埃及新王国时期第十八王朝的第十二位法老",
      "The twelfth pharaoh of the Eighteenth Dynasty during the New Kingdom of ancient Egypt"
    ],
    "origin": {
      "kind": "site",
      "place": [
        "埃及 · 帝王谷 KV62",
        "KV62, Valley of the Kings, Egypt"
      ]
    },
    "motion": true
  },
  "9": {
    "culture": "lorraine",
    "weather": {
      "kind": "dawn",
      "rgb": [
        255,
        226,
        175
      ]
    },
    "score": [
      "残垣祷歌",
      "A Prayer at the Broken Wall"
    ],
    "landing": {
      "region": [
        "法国",
        "France"
      ],
      "place": [
        "卢瓦尔河谷",
        "Loire Valley"
      ]
    },
    "hd": [
      [
        9400,
        4000
      ],
      [
        9400,
        4000
      ],
      [
        9588,
        4080
      ],
      [
        9400,
        4000
      ],
      [
        9400,
        4000
      ]
    ],
    "id": 9,
    "name": [
      "贞德",
      "Jeanne d’Arc"
    ],
    "credit": false,
    "lat": 47.90246,
    "lon": 1.90384,
    "frames": [
      "14057-01",
      "14057-02",
      "0009-03",
      "0009-04",
      "0009-05"
    ],
    "text": [
      "将奥尔良从百年战争中解放出来的法国女英雄。天主教圣女。\n作为被圣杯战争本身所召唤的英灵，有着正确管理圣杯战争的职责。",
      "The French heroine who liberated Orléans during the Hundred Years’ War. A saint of the Catholic Church.\nAs a Heroic Spirit summoned by the Holy Grail War itself, she is charged with ensuring that the war is conducted according to its rules."
    ],
    "motion": false
  }
};
for (const work of atlasWorks) Object.assign(work,reviewedWorks[work.id]);
const importedWorks = [
  {
    "id": 11,
    "name": [
      "迦摩",
      "Kama"
    ],
    "text": [
      "迦摩提婆，是印度神话中的爱神。原本是男性神。以似曾相识的某位少女作为凭依之躯现界。据说这与少女原本的特异性，以及同样身为拟似从者的另一个女神的存在有关。传说其拥有用甘蔗做成的弓与用鲜花装饰的箭，能唤醒被射中之人的情欲。",
      "Kamadeva is the god of love in Indian mythology. Originally a male deity, Kama manifests in the body of a strangely familiar girl. It is said that this has something to do with the girl’s unusual nature and the presence of another goddess who is also a Pseudo-Servant. According to legend, Kama carries a bow of sugarcane and arrows adorned with flowers that awaken desire in anyone they strike."
    ],
    "lat": 26.31972,
    "lon": 91.74083,
    "origin": {
      "kind": "region",
      "place": [
        "印度阿萨姆邦 · 马丹卡姆德夫遗址",
        "Madan Kamdev, Assam, India"
      ]
    },
    "credit": false,
    "frames": [
      "0011-01"
    ],
    "landing": {
      "region": [
        "印度",
        "India"
      ],
      "place": [
        "马丹卡姆德夫",
        "Madan Kamdev"
      ]
    },
    "sizes": [
      [
        4700,
        2000
      ]
    ],
    "hd": [
      [
        9588,
        4080
      ]
    ],
    "motion": true,
    "culture": "assam",
    "weather": {
      "kind": "dawn",
      "rgb": [
        244,
        208,
        197
      ]
    },
    "altitude": 0.011764705882352941,
    "score": [
      "莲间一息",
      "A Breath Among Lotuses"
    ]
  },
  {
    "id": 12,
    "name": [
      "莫德雷德",
      "Mordred"
    ],
    "text": [
      "莫德雷德是圆桌骑士的成员之一、也是亚瑟王的嫡子。\n同时也是在剑栏之丘将亚瑟王杀死——为传说画上句点的叛逆之骑士。",
      "Mordred is a Knight of the Round Table and King Arthur’s legitimate son.\nOn the Hill of Camlann, the Knight of Treachery slew Arthur and brought the legend to a close."
    ],
    "lat": 50.6386,
    "lon": -4.6753,
    "origin": {
      "kind": "region",
      "place": [
        "英国康沃尔 · 卡梅尔河畔",
        "River Camel, Cornwall, England"
      ]
    },
    "credit": false,
    "frames": [
      "0012-01"
    ],
    "landing": {
      "region": [
        "英国 · 康沃尔",
        "Cornwall, England"
      ],
      "place": [
        "卡梅尔河畔",
        "River Camel"
      ]
    },
    "sizes": [
      [
        4700,
        2000
      ]
    ],
    "hd": [
      [
        9400,
        4000
      ]
    ],
    "score": [
      "王不曾唤我",
      "The King Never Called My Name"
    ],
    "culture": "arthur",
    "weather": {
      "kind": "dust",
      "rgb": [
        231,
        208,
        178
      ]
    },
    "altitude": 0.023529411764705882
  },
  {
    "id": 13,
    "name": [
      "阿尔托莉雅·潘德拉贡",
      "Altria Pendragon"
    ],
    "text": [
      "在不列颠的传说里，亚瑟王曾召集各地的王侯，在卡尔利昂共度圣灵降临节。",
      "In Arthurian legend, kings and princes gathered at Caerleon for the feast of Pentecost."
    ],
    "lat": 51.6081,
    "lon": -2.957,
    "origin": {
      "kind": "region",
      "place": [
        "英国威尔士 · 卡尔利昂",
        "Caerleon, Wales, UK"
      ]
    },
    "credit": false,
    "frames": [
      "0013-01",
      "0013-02"
    ],
    "landing": {
      "region": [
        "英国 · 威尔士",
        "Wales, UK"
      ],
      "place": [
        "卡尔利昂",
        "Caerleon"
      ]
    },
    "sizes": [
      [
        4700,
        2000
      ],
      [
        4700,
        2000
      ]
    ],
    "hd": [
      [
        9400,
        4000
      ],
      [
        9400,
        4000
      ]
    ],
    "score": [
      "风替我加冕",
      "Crowned by the Wind"
    ],
    "culture": "arthur",
    "weather": {
      "kind": "dust",
      "rgb": [
        240,
        222,
        185
      ]
    },
    "altitude": 0.00392156862745098
  }
];
atlasWorks.push(...importedWorks);

if (typeof module !== 'undefined') module.exports = atlasWorks;

;
'use strict';
// Shared by Earth and the portfolio. Identity never depends on titles or display order.
const frameNotes = new Map([
  ['14054-01',[54,'雪原上低头的银发少女','A silver-haired figure on a snowfield']],
  ['14055-01',[51,'水面上的人物与遗迹间的羽蛇','A feathered serpent in sunlit ruins']],
  ['14055-02',[51,'细雨与闪电中的神庙','Rain and lightning at the temple']],
  ['14055-03',[60,'古老石阶上的红色披风','A red cape on ancient steps']],
  ['14056-01',[50,'金色宝藏中举起酒杯的红衣人','A crowned figure in red raising a golden cup']],
  ['14056-02',[50,'蓝焰照亮的夜色与拱门','Blue flames lighting a gateway at night']],
  ['14056-03',[50,'披着白色斗篷的人俯瞰沙漠城邦','A white cloak overlooking a desert city']],
  ['14057-01',[49,'在银色队列间回眸','A glance back among ranks of silver']],
  ['14057-02',[54,'晨光里的城墙与骑队','Horse riders and city walls in morning light']],
  ['14057-03',[50,'从人群缝隙间望向战场','A view of the field through a crowd']]
]);

function describeFrame(work,index,lang) {
  const text = frameNotes.get(work.frames[index])?.[1+lang] || work.descriptions?.[index]?.[lang];
  return work.name[lang]+' · '+(text || (lang?'Image ':'画面 ')+(index+1));
}

const AtlasTrail = (() => {
  const key = 'yuxiao-trail-v2', legacy = 'yuxiao-journey-1';
  function create(works,notify = () => {},host = window) {
    const valid = new Set(works.map(w => w.id));
    let storage, durable = false;
    for (const type of ['localStorage','sessionStorage']) {
      try {
        const db = host[type];
        db.setItem(key+'-probe','1');
        db.removeItem(key+'-probe');
        storage=db;
        durable=type==='localStorage';
        break;
      } catch {}
    }
    const unique = list => Array.isArray(list) ? [...new Set(list.filter(id=>valid.has(id)))] : [];
    function read() {
      try {
        const data = JSON.parse(storage?.getItem(key) || '{}');
        return { viewed:unique(data.viewed), route:unique(data.route),
          past:Array.isArray(data.past) ? data.past.map(unique).filter(a=>a.length) : [] };
      } catch { return {viewed:[],route:[],past:[]}; }
    }
    let state=read();
    function persist() {
      try { storage?.setItem(key,JSON.stringify(state)); }
      catch {
        durable=false;
        try { storage=host.sessionStorage; storage.setItem(key,JSON.stringify(state)); }
        catch { storage=null; }
      }
    }
    function commit() { persist(); notify(); }
    // A V1 read marker only proves a photo was displayed.
    try {
      const old = unique(JSON.parse(host.sessionStorage.getItem(legacy)));
      if (old.length) {
        state.viewed=unique([...state.viewed,...old]);
        persist();
      }
      if (storage) host.sessionStorage.removeItem(legacy);
    } catch {}
    function record(kind,id) {
      if (!valid.has(id)) return;
      if (storage) state=read();
      if (state[kind].includes(id)) return;
      state[kind].push(id);
      commit();
    }
    host.addEventListener('storage',e=>{
      if (storage && (e.key===key || e.key===null)) { state=read(); notify(); }
    });
    host.addEventListener('pageshow',e=>{
      if (storage && e.persisted) { state=read(); notify(); }
    });
    return {
      get durable() { return durable; },
      get current() { return state.route.slice(); },
      get past() { return state.past.map(route=>route.slice()); },
      get history() { return unique([...state.past.flat(),...state.route]); },
      get viewed() { return new Set(state.viewed); },
      arrive(id) { record('route',id); },
      view(id) { record('viewed',id); },
      restart() {
        if (storage) state=read();
        if (!state.route.length) return;
        state.past.push(state.route);
        state.route=[];
        commit();
      },
      clear() {
        state={viewed:[],route:[],past:[]};
        // Remove both copies so a later change of storage backend cannot
        // bring a deleted route back.
        for (const name of ['localStorage','sessionStorage']) {
          try { host[name].removeItem(key); } catch {}
        }
        try { host.sessionStorage.removeItem(legacy); } catch {}
        commit();
      }
    };
  }
  return {create,describeFrame};
})();
if (typeof module!=='undefined') module.exports=AtlasTrail;

;
'use strict';

// A detail exists only for the duration of a visit. Coordinates in this module
// are CSS pixels, independent of the backing store and its adaptive resolution.
const AtlasDiscovery = (() => {
  const sites = {
    1: ['唤起环山暴风雪','Summon a blizzard around the mountain',7600,'#b8eaff',24],
    4: ['触发落雷','Call down lightning',6800,'#bdedfc',23],
    5: ['唤起环礁海浪与海鸥','Call the tide and gulls',8400,'#aceaff',27],
    6: ['点燃所多玛','Ignite Sodom',8600,'#ffe3a8',27],
    7: ['点燃七重门','Kindle the Seven Gates',8000,'#93dfff',23],
    8: ['唤起沙暴','Summon a sandstorm',8200,'#ffda92',26],
    9: ['敲响教堂钟声，转动玫瑰窗光束','Ring the church bell and steer the light',2480,'#ffd3ab',22],
    10:['放下吊桥','Lower the drawbridge',5200,'#ffe2ab',27],
    11:['绽放莲花，升起遗迹','Open the lotuses and raise the ruins',3400,'#ffeed6',28],
    12:['唤起河风与流水','Stir the river and trees',8200,'#ffe7ad',27],
    13:['开启王座庆典','Start the royal celebration',8600,'#ffe4a3',29]
  };
  // Keep the event at full strength until the front passes, then fade.
  const fadeTime={1:2800,4:2960,5:1250,6:2800,7:1860,8:3160,10:1350,11:1160,12:1480,13:1680};
  const clamp = (v,a=-1,b=1) => Math.min(b,Math.max(a,v));
  function create(button,canvas,env,sound) {
    const label = button.querySelector('span');
    let id, point, next, language, contact, active, pulse, textPulse, temple;
    function signal() {
      if (env.still || active || !button.animate) return;
      pulse?.cancel();
      pulse=button.querySelector('svg').animate([
        {scale:1,opacity:.68},{scale:1.75,opacity:1,offset:.33},{scale:1,opacity:.68}
      ], {duration:1510,easing:'ease-in-out'});
      if (!next || !matchMedia('(pointer: coarse)').matches || textPulse) return;
      textPulse=label.animate([{opacity:0},{opacity:1,offset:.17},{opacity:1,offset:.77},{opacity:0}],2300);
    }
    function cancelPress() {
      clearTimeout(contact?.timer);
      contact=null;
      button.classList.remove('pressing');
    }
    function stop(ringOut=false) {
      if(active?.id===10){
        env.bridge=active.raising?0:1;
        translate(language);
      }
      if(active?.id===11)env.lotus=active.target;
      active=env.interaction=null;
      if(id===13)translate(language);
      sound.detail(null,undefined,ringOut);
      button.classList.remove('responding','held');
    }
    function reset() {
      if (!id && !contact && !active) return;
      cancelPress();
      stop();
      env.bridge=env.lotus=0;
      button.removeAttribute('aria-pressed');
      button.hidden=true;
      pulse?.cancel();
      textPulse?.cancel();
      point=id=next=textPulse=temple=null;
    }
    function start(x,y,held=false,dx=0,dy=0,pondOnly=held) {
      if (!id || button.hidden) return;
      if(id===10&&active&&active.age<3.44&&!env.still)return;
      // A sustained touch stirs the pond without changing its selected pose.
      if(id===11&&pondOnly&&active){
        active.held=true;active.release=null;button.classList.add('held');
        return;
      }
      if(id===13&&active)return stop();
      if(id===12&&active&&!env.still)return;
      if(id===10||id===12)held=false;
      textPulse?.cancel();
      pulse?.cancel();
      const now=performance.now();
      active={id,x,y,dx,dy,held,power:id===8||id===1?0:1,age:0,start:now,release:held?null:now,trail:[]};
      // Seconds from contact to the leader reaching the roof, shared by
      // the light rig, lightning geometry and Web Audio clock.
      if (id===4) active.impact=.78;
      if (id===10) active.raising=env.bridge>.5;
      if(id===11){
        active.from=env.lotus||0;
        active.pondOnly=pondOnly;
        active.target=pondOnly?Math.round(active.from):1-(env.interaction?.target??Math.round(active.from));
        if(env.still)env.lotus=active.target;
      }
      env.interaction=active;
      if(id===11||id===13)translate(language);
      next=now+8000+Math.random()*4000;
      button.classList.add('responding');
      button.classList.toggle('held',held);
      sound.detail(active,env.width);
    }
    function down(e) {
      const x=e.clientX,y=e.clientY;
      if (!id || button.hidden) return false;
      if (!button.contains(e.target) && !(temple &&
          AtlasLandmarks.templeHit(temple.camera,env,temple.item,x,y))) return false;
      button.classList.add('pressing');
      if(id===13){contact={x,y};return true;}
      contact={x,y,timer:setTimeout(()=>{
        if (!contact) return;
        contact.held=true;
        start(x,y,true);
      },260)};
      return true;
    }
    function move(e) {
      if (!contact) return false;
      const x=e.clientX,y=e.clientY, dx=x-contact.x,dy=y-contact.y;
      if (!contact.held) {
        if (Math.hypot(dx,dy)<=6) return true;
        cancelPress();
        return false;
      }
      if (active) {
        const span=Math.max(1,Math.min(env.width,env.height)*.25);
        const now=performance.now();
        if (Math.hypot(active.x-x,active.y-y)>2 && now-(active.trail[0]?.time??-100)>38) {
          active.trail.unshift({x:active.x,y:active.y,dx:active.dx,dy:active.dy,time:now,age:0});
          active.trail.length=Math.min(6,active.trail.length);
        }
        Object.assign(active,{x,y,dx:clamp(dx/span),dy:clamp(dy/span)});
      }
      return true;
    }
    function up(e) {
      if (!contact) return false;
      if (e.type==='pointercancel') stop();
      else if (contact.held && active) {
        active.release=performance.now();
        active.held=false;
        button.classList.remove('held');
      } else if (Math.hypot(e.clientX-contact.x,e.clientY-contact.y)<=6) start(e.clientX,e.clientY);
      cancelPress();
      return true;
    }
    function translate(lang) {
      if (!id) return;
      language=lang;
      const open=id===11&&(active?.target??env.lotus)===1;
      if(id===11)button.setAttribute('aria-pressed',String(open));
      if(id===13)button.setAttribute('aria-pressed',String(!!active));
      const action=id===13&&active?(lang?'End the celebration':'结束庆典'):open?(lang?'Close the lotuses and lower the ruins':'合拢莲花，落下遗迹')
        :id===10&&env.bridge>.5?(lang?'Raise the drawbridge':'收起吊桥'):sites[id][lang];
      label.textContent=id===1 ? (lang?'Tap for a blizzard · Drag for wind':'轻点唤起暴风雪 · 长按改变风向')
        : id===5 ? (lang?'Tap for gulls and tide · Drag for waves':'轻点唤起潮声与飞鸥 · 长按引导海浪')
        : id===13 ? (lang?(active?'Tap to end':'Tap for fireworks and cheers'):(active?'再点结束庆典':'轻点放礼花，听万众欢呼'))
        : id===12 ? (lang?'Tap for wind and water':'轻点唤起河风与流水')
        : id===11 ? (lang?(open?'Tap to lower · Hold for ripples':'Tap to bloom · Hold for ripples'):(open?'轻点收回 · 长按拨水':'轻点花开浮石 · 长按拨水'))
        : id===10 ? (lang?'Tap to '+action.toLowerCase():'轻点'+action)
        : id===6 ? (lang?'Tap for fire · Drag the flames':'轻点燃起大火 · 长按引导火势')
        : id===9 ? (lang?'Tap to ring · Drag the light':'轻点鸣钟 · 长按转动光束')
        : id===4 ? (lang?'Tap for lightning · Drag for rain':'轻点落雷 · 长按拖动雨幕')
        : id===8 ? (lang?'Tap for sandstorm · Drag for wind':'轻点唤起沙暴 · 长按改变风向')
        : id===7 ? (lang?'Light the flames · Drag the mist':'轻点燃起幽火 · 长按引导雾气')
        : (lang?'Hold & drag · ':'按住拖动 · ')+action;
      button.setAttribute('aria-label',(id===10||id===12||id===13)?action:action+(lang?' · Tap, hold and drag, or use arrow keys':' · 点击、按住拖动或用方向键'));
    }
    function paint(camera,item,now,lang) {
      if (!item || !sites[item.id]) return reset();
      if (id!==item.id) { reset(); id=item.id; next=now+1500; }
      if (id===4 || id===5 || id===7 || id===8 || id===10 || id===11) temple={camera,item};
      if(active?.id===11){
        const {from,target,start}=active;
        const fraction=env.still?1:clamp((now-start)/(1840*Math.max(.1,Math.abs(target-from))),0,1);
        env.lotus=from+(target-from)*fraction;
      }
      if(active?.id===10){
        const before=env.bridge>.5;
        env.bridge=env.still?(active.raising?0:1):AtlasLandmarks.bridgeProgress((now-active.start)/1000,active.raising);
        if((env.bridge>.5)!==before)translate(lang);
      }
      point=AtlasLandmarks.interactionPoint(camera,env,item);
      const site=sites[id];
      if (point.visible) {
        if (button.hidden || language!==lang) {
          translate(lang);
          button.classList.toggle('sandstorm',id===8);
          button.classList.toggle('pediment',id===6);
          button.classList.toggle('coast',id===5||id===10||id===12);
          button.classList.toggle('lotus',id===11);
          button.classList.toggle('throne',id===13);
          button.setAttribute('aria-keyshortcuts',id===13?'Enter Space':'Enter Space ArrowUp ArrowRight ArrowDown ArrowLeft');
          button.style.setProperty('--light',site[3]);
          button.style.setProperty('--radius',site[4]+'px');
          button.hidden=false;
        }
        label.style.setProperty('--shift',clamp(env.width/2-point.x,-Math.max(0,118-env.width+point.x),Math.max(0,118-point.x))+'px');
        button.style.transform='translate3d('+point.x.toFixed(2)+'px,'+point.y.toFixed(2)+'px,0) translate(-50%,-50%)';
        if (now>=next && !contact && !active) { signal(); next=now+8000+Math.random()*4000; }
      } else {
        const justHidden=!button.hidden;
        button.hidden=true;
        if (contact) cancelPress();
        // Keep scene-wide motion going while the anchor is out of sight.
        if ((id===1||id===5||id===10||id===11||id===12||id===13) && active) {
          if (active.held) {
            active.held=false;
            active.release=now;
            button.classList.remove('held');
          }
        } else if (active || (id===9&&justHidden)) stop();
      }
      if (!active) return;
      // For a sustained drag the weather stays present, but releasing it
      // after the crescendo should leave just the tail, not a second storm.
      const duration=env.still?1100:site[2];
      const weather=!env.still&&!!fadeTime[id];
      const hold=weather?duration-fadeTime[id]:0;
      const fade=weather?Math.max(active.start+hold,active.release??now):active.release??now;
      const u=clamp((now-fade)/(duration-hold),0,1);
      // The rose window keeps its original movement. Only a natural
      // end may leave the bell ringing after the light has faded.
      if (u>=1) return stop(id===9&&!env.still);
      const age=Math.max(0,now-active.start)/1000;
      if (id===1) {
        // Integrate steering instead of jumping the snow field on a drag.
        active.turn=(active.turn||0)+(age-active.age)*2.1*active.dx;
      }
      active.age=age;
      active.power=1-u*u*(3-2*u);
      if(id===13&&!env.still)active.power*=clamp(age/.11,0,1);
      if (id===8 && !env.still) active.power*=clamp(active.age/.8,0,1);
      if ((id===1||id===5||id===10||id===11||id===12) && !env.still) active.power*=clamp(active.age/(id===1?.58:.36),0,1);
      for (const p of active.trail) p.age=(now-p.time)/1000;
      while (active.trail.length && active.trail[active.trail.length-1].age>1.25) active.trail.pop();
      sound.detail(active,env.width);
    }
    button.onclick=e=>{ if (!e.detail && point?.visible) start(point.x,point.y); };
    button.onkeydown=e=>{
      if (e.altKey || e.ctrlKey || e.metaKey || !point?.visible || id===12 || id===13) return;
      const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if (!dir) return;
      e.preventDefault();
      const dx=clamp((active?.dx||0)+dir[0]*.26),dy=clamp((active?.dy||0)+dir[1]*.26);
      const span=Math.min(env.width,env.height)*.25;
      if(id===11&&active)return;
      start(point.x+dx*span,point.y+dy*span,false,dx,dy,id===11);
    };
    button.oncontextmenu=e=>e.preventDefault();
    window.addEventListener('pagehide',reset);
    window.addEventListener('blur',reset);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
    return {reset,paint,translate,down,move,up,forecast:weather(canvas,env),interrupt(){
      cancelPress();
      if(active?.id===11||active?.id===12){
        active.held=false;active.release??=performance.now();button.classList.remove('held');
      }else if(active||id===9)stop();
    }};
  }

  // One small transparent surface. Only the currently pointed-at climate
  // draws, even on a crowded globe. It never installs an arrival or a score.
  function weather(canvas,env) {
    const ctx=canvas.getContext('2d');
    let last,begin;
    return (id,p,now)=>{
      if (!ctx || !sites[id] || !p) {
        canvas.hidden=true;
        last=null;
        return;
      }
      if (last!==id) { begin=now;last=id;canvas.hidden=false; }
      canvas.style.transform='translate3d('+p.x+'px,'+p.y+'px,0)';
      const t=env.still?1:(now-begin)/1000;
      const tint=sites[id][3];
      ctx.setTransform(2,0,0,2,160,115);
      ctx.clearRect(-80,-58,160,116);
      ctx.globalAlpha=clamp(t*4,0,1);
      const halo=ctx.createRadialGradient(0,0,5,0,0,56);
      halo.addColorStop(0,tint+'69'); halo.addColorStop(1,tint+'00');
      ctx.fillStyle=halo;
      ctx.fillRect(-60,-58,120,116);
      ctx.fillStyle=ctx.strokeStyle=tint;
      for (let i=0;i<36;i++) {
        const u=(i*.619+t*(id===4 ? .95 : .28))%1;
        const v=(i*.437)%1-.5;
        const a=i*2.4+t*.55,r=15+u*38;
        let x=v*105,y=92*(u-.5);
        ctx.globalAlpha=clamp(t*4,0,1)*Math.sin(u*Math.PI)*.81;
        ctx.beginPath();
        if (id===4 || id===8) {
          if (id===8) [x,y]=[y*1.4,x*.57+6*Math.sin(a)];
          else x-=y*.23;
          ctx.moveTo(x,y);ctx.lineTo(x+(id===4?-2:11),y+(id===4?9:-1));
        } else if (id===11 || id===5 || id===12) {
          if (i>3) break;
          ctx.ellipse(id===11?0:Math.sin(i*31)*26,14+i*4,r,r*.27,0,id===11?0:.3,Math.PI*(id===11?2:.89));
        } else if (id===10 || id===7) {
          if (i>8) break;
          ctx.lineWidth=2.8;
          ctx.globalAlpha*=.32;
          ctx.moveTo(-r,y*.52);ctx.quadraticCurveTo(2,y*.4+Math.cos(a)*19,r,y*.47);
        } else if (id===13) {
          const side=i%2?1:-1,phase=a*1.71,run=6+9*Math.sin(i*14.1)**2;
          ctx.moveTo(side*22+Math.cos(phase)*run*.35,-7+Math.sin(phase)*run*.35);
          ctx.lineTo(side*22+Math.cos(phase)*run,-7+Math.sin(phase)*run);
        } else if (id===9) {
          if(i>11) break;
          ctx.moveTo(Math.cos(a)*12,Math.sin(a)*12);
          ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);
          ctx.globalAlpha*=.58;
        } else {
          ctx.arc(x+Math.cos(a)*6,id===1?y:-y,.65+i%3*.35,0,Math.PI*2);ctx.fill();continue;
        }
        ctx.stroke();
      }
      ctx.lineWidth=1;
    };
  }
  return {create};
})();

;
'use strict';

// Geographic miniatures. Dimensions are in workshop units. +X runs to the
// right of the principal facade, +Y into the building, +Z towards the sky.
// The camera is free to circle the site. No image plane or screen-space model.
// Submit complete programs without querying individual shader status.
// KHR lets the driver compile independent stages while the compact atlas decodes.
function atlasSubmitProgram(gl,vs,fs) {
  const p=gl.createProgram();
  for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,code);
    gl.compileShader(shader);
    gl.attachShader(p,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  return p;
}
function atlasReadyProgram(gl,p) {
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
    const log=(gl.getAttachedShaders(p)||[]).map(s=>gl.getShaderInfoLog(s)).filter(Boolean);
    log.push(gl.getProgramInfoLog(p));
    gl.deleteProgram(p);
    throw Error(log.join(' ')||'WebGL program could not link');
  }
  const u={},count=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<count;i++){
    const {name}=gl.getActiveUniform(p,i);
    u[name.replace('[0]','')]=gl.getUniformLocation(p,name);
  }
  return {p,u};
}
async function atlasWaitForLinks(gl,parallel,programs) {
  const deadline=performance.now()+12000;
  while(programs.some(p=>!gl.getProgramParameter(p,parallel.COMPLETION_STATUS_KHR))){
    if(gl.isContextLost())throw Error('Lost WebGL context during startup');
    if(performance.now()>deadline)break;
    await new Promise(resolve=>setTimeout(resolve,12));
  }
}
const AtlasSurfaces=(()=>{
  const skySource=`
    uniform sampler2D cloudDome;
    uniform vec3 sunArc;
    uniform float skyMix;
    vec3 horizonHue(){
      if(site==7)return vec3(.204,.366,.528);
      if(site==5)return vec3(.596,.649,.692);
      if(site==1)return vec3(.703,.732,.824);
      if(site==4)return vec3(.54,.661,.661);
      if(site==10)return vec3(.666,.761,.798);
      if(site==11)return vec3(.894,.906,.962);
      if(site==8)return vec3(.99,.849,.659);
      if(site==6)return vec3(1.,.729,.483);
      return vec3(.968,.818,.662);
    }
    vec3 firmament(vec3 dir,float time){
      // A transient change of key light must not rotate the sky panorama.
      vec3 light=normalize(site==4?vec3(-.64,.31,.9):keyRay);
      float z=abs(dir.z);
      float theta=atan(dir.y,dir.x)-atan(light.y,light.x);
      float align=pow(max(.0,dot(dir.xy,normalize(light.xy))),4.);
      vec2 coord=vec2(theta*.15915494+sunArc.x+time*.00019,.487-asin(min(1.,z))*.445);
      vec3 cloud=textureLod(cloudDome,coord,0.).rgb;
      vec3 haze=horizonHue();
      vec3 clear=mix(haze,vec3(.13,.266,.41),smoothstep(.0,.71,z));
      if(site==7)cloud=cloud*vec3(.42,.62,.88)*.89;
      if(site==5)cloud=cloud*vec3(.74,.85,.93);
      if(site==1)cloud=mix(cloud,vec3(.94,.956,1.),.49);
      if(site==6||site==9)cloud=cloud*vec3(1.08,.98,.92);
      if(site==8)cloud=mix(cloud,vec3(.83,.81,.65),.23);
      vec3 col=mix(clear,cloud,skyMix);
      float veil=exp(-z*(site==7?11.:15.));
      // The same sun illuminates the upper sky, the far ridges and their
      // reflection. Limit the aureole in overcast regions and behind cloud.
      float cosine=clamp(dot(dir,light),0.,1.);
      float phase=.024/(1.024-cosine);
      float opening=smoothstep(.19,.82,dot(col,vec3(.23,.68,.09)));
      float clearAir=site==6||site==8||site==9||site==12||site==13?.94:site==11?.64:.35;
      vec3 glow=mix(scattering.rgb,sqrt(sunlight)*.73,.55);
      col*=mix(vec3(1.),vec3(.76,.855,.965),smoothstep(.025,.57,z)*(1.-.73*align));
      col=mix(col,haze,veil*.78);
      col+=glow*(.13*align*veil+clearAir*(.13+.53*opening)*phase);
      if(site==4){
        col*=1.-.39*storm.y;
        col+=vec3(.23,.37,.58)*storm.x*(.4+.75*opening);
      }
      if(site==13)col*=mix(vec3(1.),vec3(.27,.32,.54),festival.x);
      vec3 excess=max(col-.82,vec3(0.));
      return col-excess+excess/(1.+excess*4.65);
    }
  `;
  const rockSource=`
    uniform highp sampler2DArray strata;
    uniform float grainMix;
    // World-projected textures. Use continuous gradients at material boundaries.
    vec3 facets(vec3 p,vec3 weights,float layer,vec3 dx,vec3 dy){
      vec3 a=textureGrad(strata,vec3(p.yz,layer),dx.yz,dy.yz).rgb;
      vec3 b=textureGrad(strata,vec3(p.xz,layer),dx.xz,dy.xz).rgb;
      vec3 c=textureGrad(strata,vec3(p.xy,layer),dx.xy,dy.xy).rgb;
      return a*weights.x+b*weights.y+c*weights.z;
    }
    vec3 strataColor(vec3 p,vec3 n,float layer,vec3 dx,vec3 dy,inout vec3 normal){
      vec3 w=n*n;
      w*=w;
      w/=max(.0001,w.x+w.y+w.z);
      vec3 tint=facets(p,w,layer,dx,dy);
      vec2 g=facets(p,w,layer+4.,dx,dy).rg*2.-1.;
      vec3 slope=vec3(g.x*w.y+g.x*w.z,g.x*w.x-g.y*w.z,-g.y*(1.-w.z));
      normal=normalize(n+(slope-dot(n,slope)*n)*grainMix*.97);
      return mix(vec3(.43),tint,grainMix);
    }
  `;
  // Bound both the water mesh and its shading to the bend beside the bridge.
  const reachSource=`
    float camelReach(vec2 p){
      float x=p.x-.106*sin(4.*p.y+.6)-.054*p.y;
      return (1.-smoothstep(.33,.51,abs(x)))*(1.-smoothstep(.71,1.14,abs(p.y+.08)));
    }
  `;
  return {rockSource,skySource,reachSource};
})();
const AtlasLandmarks = (() => {
  const {sin,cos,PI,min,max,abs,hypot,exp} = Math;
  const tau = PI*2, rad = PI/180;
  const clamp = n => min(1,max(0,n));
  const smooth = x => (x=clamp(x),x*x*(3-2*x));
  const enabled = !new URLSearchParams(location.search).has('classic');
  // Axis relative to north, radius in globe units and coloured enamel.
  const sites = {
    13:[9,.020,0x992330],
    12:[8,.020,0x893529],
    7:[22,.022,0x258b9b], 6:[18,.020,0x982d2d], 4:[16,.020,0x258675],
    8:[12,.020,0x1a6984], 5:[-51,.019,0x30586e], 1:[-28,.019,0x61bbd2],
    9:[14,.019,0x376495], 10:[9,.019,0x315b5d], 11:[12,.020,0xab477a]
  };
  const brass=0, gilt=1, iron=2, bronze=3, pearl=4, rock=5, slate=6,
    enamel=7, black=8, lamp=9, frost=10, aqua=11, ruby=12, timber=13, copper=14;
  // The site number is shared by geometry, illumination, weather and the ground shader.
  const basalt=15, leaf=16, water=17, foam=18, moss=19, sand=20, snow=21, cloth=22,
    windowGlass=23, domeMetal=24, fire=25, falls=26, masonry=28;
  const colors=[0xbb8c54,0xf8cf88,0x303b42,0x79573f,0xe9d4b5,0xb69474,
    0x506371,0,0x0e171c,0xffb156,0xc9edff,0x55efff,0x953329,0x603b24,0xb87146,
    0x514d4b,0x48824d,0x146975,0xd2f5fa,0x526c32,0xd8a565,0xf0faff,0x8e2a26,
    0xffab49,0xeab163,0xff5c11,0x90d5de,0xc1d3df,0xb3a487];
  const stains={
    13:{0:0xb98332,1:0xf4ce81,3:0x885840,4:0xffefcf,5:0xc5aa86,6:0x3e5562,7:0x213969,12:0x970e23,14:0x956456,15:0x796451,16:0x546836,19:0x707f41,20:0xdac3a4,22:0xae0c24,28:0xd9c2a6},
    12:{0:0x875231,1:0xc89864,2:0x373337,4:0xdfc8a7,5:0x928476,6:0x63534b,14:0x845645,15:0x504848,16:0x606132,17:0x275663,18:0xc0d6d0,19:0x736935,22:0xac1720,28:0xb39c82},
    7:{0:0x9c7852,1:0xcca575,2:0x293844,4:0x92a3a4,5:0x4a5359,15:0x243541,17:0x077095,28:0x455461},
    6:{3:0x844a30,4:0xf7e2c5,7:0x882529,12:0x8d3024,28:0xd6b498},
    4:{0:0x967c41,1:0xd6b56a,3:0x6c6849,4:0x9f9d76,5:0x797f63,15:0x414e43,16:0x3e723c,17:0x197e70,28:0x798363},
    8:{4:0xf7d69d,5:0xbd8951,7:0x176c85,16:0x61692e,17:0x1b8297,28:0xe1b37e},
    5:{0:0x88684f,1:0xc99e6d,4:0xd4c8bb,5:0x877f7c,6:0x515764,15:0x373c47,17:0x1d5263},
    1:{0:0x8baabb,1:0xdbeaf5,3:0x617886,6:0x485056,10:0xa9c9d6,15:0x36343a,17:0x082c47},
    9:{0:0x927457,1:0xdcb674,4:0xb5a793,5:0x938776,7:0x3e5464,28:0xa29380},
    10:{0:0x907458,1:0xc19e73,4:0xb6aea4,5:0x817c73,15:0x454b48,16:0x174439,17:0x224951,28:0xa99c8a},
    11:{0:0xb47b48,1:0xffd378,4:0xe7bd8f,5:0xa1745e,6:0x64484a,9:0xffac59,
      12:0xf890af,15:0x65514b,16:0x488257,17:0x258883,18:0xffe3e1,19:0x688143,28:0xc7916f}
  };
  const palette=id=>colors.map((c,i)=>stains[id][i]??(i===enamel?sites[id][2]:c));
  const climate={
    13:[[-.66,-.45,.74],[2.48,1.95,1.48],[.386,.491,.62],[1.,.826,.634,.25]],
    12:[[-.66,.86,.455],[2.54,1.53,.78],[.37,.383,.427],[.99,.783,.578,.28]],
    // Direction towards sun, incident light, skylight, airborne scattering.
    7: [[.48,.49,.76],[.66,1.19,1.65],[.158,.264,.42],[.12,.58,.79,.35]],
    6: [[-.137,1.02,.393],[2.52,1.33,.61],[.48,.30,.265],[1.,.5,.17,.34]],
    4: [[-.64,.31,.9],[1.48,1.72,1.24],[.205,.39,.355],[.39,.82,.68,.36]],
    8: [[1.02,-.066,.429],[3.54,2.18,.969],[.417,.349,.311],[1.,.76,.39,.30]],
    5: [[-.68,.81,.68],[.84,1.03,1.30],[.255,.314,.386],[.47,.61,.73,.32]],
    1: [[.75,.55,.525],[1.44,1.53,1.74],[.418,.46,.579],[.72,.88,1.,.32]],
    9: [[.69,.77,.39],[2.20,1.58,.90],[.36,.365,.40],[1.,.78,.47,.36]],
    10:[[-.82,.13,.67],[1.12,1.34,1.49],[.20,.276,.362],[.59,.725,.84,.38]],
    11:[[-.73,-.42,.81],[2.13,1.77,1.48],[.445,.497,.641],[.91,.812,.842,.27]]
  };

  // Keep just the outer vertices of the architecture in a few height bands.
  // Excluding the foundation keeps rivers, surrounding hills and sky draggable.
  const profiles=new Map();
  // Local coordinates on the finished mesh. A single point anchors picking,
  // light, weather and spatial audio even while the orbit/lens is changing.
  // Listener coordinates (+X right, +Y up, -Z in front). Calls follow
  // the same birds across the view, with different glides and bank angles.
  // One left-to-right pass. Start, crossing time, wing phase and relative size.
  // Short gaps separate neighbours without sending a second flock against them.
  const gulls=[
    [.12,5.32,0,.87],[.78,5.36,1.76,.68],[1.16,5.31,3.35,.78],
    [2.45,5.32,4.96,.67],[2.08,5.37,7.75,.51],
    [.34,5.34,2.45,.73],[.57,5.31,4.5,.87],[.96,5.35,2.17,.61],
    [1.38,5.33,6.16,.57],[1.57,5.34,1.06,.64],
    [1.84,5.31,3.49,.51],[2.27,5.34,6.38,.6],[2.69,5.35,5.68,.72]
  ];
  function gullFlight(index,t){
    const [start,duration,seed,scale]=gulls[index];
    const u=(t-start)/duration,angle=PI*u;
    const x=(u*2-1)*3.38;
    const height=1.04+.19*cos(1.61*t+seed)+.26*sin(angle+.9*seed);
    const away=-.45-.79*cos(angle+.31)-.19*cos(2.08*t+seed)-1.32*(1-scale);
    return {u,x,height,away,seed,scale};
  }
  // Bridge-local X is the axle. The winch towers, chains, pick point,
  // depth pass and software fallback share one physical hinge.
  const hingeY=-.685,hingeZ=.18,span=.42;
  function bridgePoint(open,distance,offset=0){
    const a=(1-open)*1.546;
    return [0,hingeY-distance*cos(a)+offset*sin(a),hingeZ+distance*sin(a)+offset*cos(a)];
  }
  function bridgeProgress(age,raising){
    const u=max(0,min(1,(age-.36)/2.86));
    const travel=u*u*(2.65-1.65*u);
    const rest=max(0,age-3.22);
    const bounce=.014*sin(32*rest)*exp(-11*rest);
    return raising?max(0,1-smooth(u)+bounce):min(1,travel-bounce);
  }
  function bridgeMarker(open){
    const p=bridgePoint(open,.218);
    p[1]-=.041;p[2]+=.041;
    return p;
  }
  const details={
    1:[-.258,-.418,.225], 4:[0,-.374,.409], 5:[0,-.518,.196],
    6:[0,-.605,.542], 7:[-.078,-.468,.251], 8:[0,-.537,.145],
    9:[0,-.247,.495], 10:bridgeMarker(0), 11:[0,-.595,.194],
    12:[0,-.344,.332], 13:[0,.583,.68]
  };
  // Each cue lights a full cross-section of the stair. The six courtyard
  // bowls and the first lintel share one row. Gate seven is the summit seam.
  const fireRows=[0,.45,.90,1.44,2.06,2.68,3.30,3.92,4.54]
    .map((time,i)=>({time,gate:max(0,i-2)}));
  const gateImpact=.16,summitTime=5.19;
  const braziers=[
    ...[0,1,2].map(i=>[.135,-.972+i*.194,.138+i*.024,i]),
    ...[2,1,0].map(i=>[.226+.124*i,-.429,.344,3]),
    ...[0,1,2,3,4,5].map(i=>[.079,-.42+i*.091,.316+i*.089,i+3,true])
  ].map(([x,y,z,row,lintel=false])=>({x,y,z,time:fireRows[row].time,lintel}));
  const flamesGLSL=`
    const float ignition[12]=float[12](${braziers.map(b=>b.time.toFixed(3)).join(',')});
    const vec3 lamps[12]=vec3[12](${braziers.map(b=>'vec3('+[b.x,b.y,b.z].map(n=>n.toFixed(3)).join(',')+')').join(',')});
    const float summitTime=${summitTime};
    int lampRow(vec3 p){
      if(p.y<-.51)return int(clamp(floor((p.y+.972)/.194+.5),0.,2.));
      if(abs(p.x)>.153)return int(clamp(floor((.474-abs(p.x))/.124+.5),0.,2.))+3;
      return int(clamp(floor((p.y+.42)/.091+.5),0.,5.))+6;
    }
  `;
  // The current mesh is shared with the renderer. Reject whole runs of
  // neighbouring faces before the exact ray/triangle test. No GPU readback.
  let picking;
  const runLength=3*32;
  function pickMesh(key,v,i,walkways,first=0){
    // Only the moving tail needs new bounds. Start at its first index run.
    const reuse=picking?.v===v&&first>0;
    const bounds=reuse?picking.bounds:new Float32Array(6*Math.ceil(i.length/runLength));
    let run=0;
    if(reuse){
      if(picking.dynamicRun===undefined){
        const start=i.findIndex(n=>n>=first/8);
        picking.dynamicRun=max(0,Math.floor(start/runLength));
      }
      run=picking.dynamicRun;
    }
    for(let j=run*runLength,b=6*run;j<i.length;j+=runLength,b+=6){
      let x=Infinity,y=x,z=x,X=-x,Y=-y,Z=-z;
      const end=min(i.length,j+runLength);
      for(let k=j;k<end;k++){
        const a=i[k]*8;
        x=min(x,v[a]);X=max(X,v[a]);
        y=min(y,v[a+1]);Y=max(Y,v[a+1]);
        z=min(z,v[a+2]);Z=max(Z,v[a+2]);
      }
      bounds[b]=x;bounds[b+1]=y;bounds[b+2]=z;
      bounds[b+3]=X;bounds[b+4]=Y;bounds[b+5]=Z;
    }
    if(!reuse)picking={key,v,i,bounds,walkways};
  }
  function blocked(key,origin,ray,hit=null){
    if(picking?.key!==key)return false;
    const {v,i,bounds}=picking,[x,y,z]=origin,[a,b,c]=ray;
    const inv=ray.map(u=>1/(u||1e-9));
    outer:for(let r=0,k=0;r<bounds.length;r+=6,k+=runLength){
      let near=.018,far=hit?hit.distance:4;
      for(let j=0;j<3;j++){
        const start=(bounds[r+j]-origin[j])*inv[j],end=(bounds[r+j+3]-origin[j])*inv[j];
        near=max(near,min(start,end));far=min(far,max(start,end));
        if(near>far)continue outer;
      }
      const end=min(k+runLength,i.length);
      for(let j=k;j<end;j+=3){
        const p=i[j]*8,q=i[j+1]*8,h=i[j+2]*8;
        if(v[p+3]===fire||v[p+3]===cloth)continue;
        const ex=v[q]-v[p],ey=v[q+1]-v[p+1],ez=v[q+2]-v[p+2];
        const fx=v[h]-v[p],fy=v[h+1]-v[p+1],fz=v[h+2]-v[p+2];
        const rx=b*fz-c*fy,ry=c*fx-a*fz,rz=a*fy-b*fx;
        const det=ex*rx+ey*ry+ez*rz;
        if(abs(det)<1e-10)continue;
        const tx=x-v[p],ty=y-v[p+1],tz=z-v[p+2];
        const u=(tx*rx+ty*ry+tz*rz)/det;
        if(u<0||u>1)continue;
        const sx=ty*ez-tz*ey,sy=tz*ex-tx*ez,sz=tx*ey-ty*ex;
        const w=(a*sx+b*sy+c*sz)/det;
        if(w<0||w+u>1)continue;
        const t=(fx*sx+fy*sy+fz*sz)/det;
        if(t<=.018)continue;
        if(!hit)return true;
        if(t<hit.distance){hit.distance=t;hit.triangle=j;}
      }
    }
    return false;
  }
  function profile(vertices,start){
    const points=new Set(), best=[], values=[];
    for(let j=start;j<vertices.length;j+=8){
      const x=vertices[j],y=vertices[j+1],z=vertices[j+2];
      if(z<0 || vertices[j+3]===fire)continue;
      const band=Math.floor(z*8)*8;
      for(let k=0;k<8;k++){
        const axis=k%4;
        const v=(k<4?1:-1)*(axis===0?x:axis===1?y:axis===2?x+y:x-y);
        if(values[band+k]===undefined || v>values[band+k]){
          values[band+k]=v;
          best[band+k]=j;
        }
      }
    }
    best.forEach(j=>points.add(j));
    return Array.from(points,j=>vertices.slice(j,j+3));
  }

  // Interleaved position, material, patina, lift timing, travel, and drive.
  function build(id,small=false) {
    const vertices=[],indices=[];
    const walkways=[];
    let structureStart,mechanism;
    let delay=0, travel=.18, drive=0, yaw=0, ox=0, oy=0, seed=id*99+3;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    // Keep each mechanism rigid. At rest before its lift even the finial
    // must start under the terrain, including ornaments above its nominal cap.
    let batch=0;
    function phase(t,h=1.6,s=0){
      for(let j=batch;j<vertices.length;j+=8)travel=max(travel,vertices[j+2]+.016);
      for(let j=batch;j<vertices.length;j+=8)vertices[j+6]=travel;
      batch=vertices.length;
      delay=t;travel=h;drive=s;
    }
    function place(x,y,a,draw){
      const before=[ox,oy,yaw];
      ox+=x*cos(yaw)-y*sin(yaw);
      oy+=y*cos(yaw)+x*sin(yaw);
      yaw+=a;
      draw();
      [ox,oy,yaw]=before;
    }
    function face(m,a,b,c,d){
      const k=vertices.length/8, value=.90+rand()*.14;
      const cs=cos(yaw),sn=sin(yaw);
      for(const v of d?[a,b,c,d]:[a,b,c]){
        vertices.push(ox+cs*v[0]-sn*v[1],oy+sn*v[0]+cs*v[1],v[2],m,value,delay,travel,drive);
      }
      indices.push(k,k+1,k+2);
      if(d)indices.push(k,k+2,k+3);
    }
    function box(x,y,z,w,d,h,m,taper=1){
      const p=(i,u=0)=>[x+(i===1||i===2?1:-1)*w*.5*(u?taper:1),
        y+(i>=2?1:-1)*d*.5*(u?taper:1),z+u*h];
      const base=[0,1,2,3].map(i=>p(i)),top=[0,1,2,3].map(i=>p(i,1));
      const edge=small?0:min(.005,w*.076,d*.076,h*.18)*min(1,taper);
      if(edge>.0013&&m!==water&&m!==aqua&&m!==windowGlass){
        const lip=top.map(([a,b,c])=>[a,b,c-edge]);
        const cap=top.map(([a,b,c])=>[a-Math.sign(a-x)*edge,b-Math.sign(b-y)*edge,c]);
        for(let i=0;i<4;i++){
          const j=(i+1)%4;
          face(m,lip[i],lip[j],cap[j],cap[i]);
          top[i][2]-=edge;
        }
        face(m,...cap);
      }else face(m,...top);
      if(z>0)face(m,...base.slice().reverse());
      for(let i=0;i<4;i++){const j=(i+1)%4;face(m,base[i],base[j],top[j],top[i]);}
    }
    // Solid of revolution or hollow annular sector. Profiles double as bevels.
    function lathe(x,y,z,profile,m,n=28,start=0,span=tau){
      if(small)n=max(4,Math.ceil(n*.5));
      const point=(r,h,a)=>[x+r*cos(a),y+r*sin(a),z+h];
      for(let i=1;i<profile.length;i++){
        const [r,h]=profile[i-1], [R,H,color=m]=profile[i];
        let a=point(r,h,start),b=point(R,H,start);
        for(let j=1;j<=n;j++){
          const t=start+span*j/n,c=point(r,h,t),d=point(R,H,t);
          if(r===0)face(color,a,d,b);
          else if(R===0)face(color,a,c,b);
          else face(color,a,c,d,b);
          a=c;b=d;
        }
      }
    }
    function disk(x,y,z,r,h,m,n=24,top=r){
      lathe(x,y,z,[[0,0],[r,0],[top,h],[0,h]],m,n);
    }
    function ring(r,z,w,h,m,n=96){
      lathe(0,0,z,[[r-w,0],[r,0],[r,h*.72],[r-h*.24,h],[r-w,h],[r-w,0]],m,n);
    }
    function around(n,r,draw,offset=0){
      for(let i=0;i<n;i++){
        const a=offset+tau*i/n;
        place(sin(a)*r,-cos(a)*r,a,()=>draw(i,a));
      }
    }
    function wheel(r,z,teeth,speed){
      phase(.07,.18,speed);
      ring(r,z,.082,.044,bronze);
      ring(r-.009,z+.042,.018,.01,gilt);
      around(small?teeth/2:teeth,r+.011,i=>{
        box(0,0,z+.003,r*3.18/teeth,.054,.035,i%3?brass:gilt,.92);
      });
      if(!small)around(24,r-.049,()=>disk(0,0,z+.043,.009,.006,iron,6));
    }
    // Low, irregular strata and fractured stone. Each perimeter is shared
    // across its vertical rings to keep the seams closed from any azimuth.
    function crag(x,y,z,r,d,h,m=basalt,cap=m,n=9,seal=false){
      // Aligned, weathered beds. The broad fault runs through several
      // adjoining outcrops, with finer local chipping at the exposed lip.
      const broad=!small&&r>.062&&h>.073;
      const sides=small?6:broad?min(36,n+12):max(6,n);
      const turn=rand()*tau,lean=(rand()-.46)*.31;
      const strata=rand()*tau,faces=[];
      for(let j=0;j<sides;j++){
        const a=tau*j/sides+turn;
        const u=cos(a),v=sin(a);
        const corner=1/Math.sqrt(Math.sqrt(u*u*u*u+v*v*v*v));
        const scatter=.91+.081*sin(3*a+strata)+.078*sin(5*a-turn)+.08*(rand()-.5);
        const channel=abs(sin(3*a+turn+.59*sin(5*a)));
        const rx=u*corner*scatter,ry=v*corner*scatter;
        faces.push([rx,ry,.074*rx-.054*ry+.037*sin(5*a+strata),channel]);
      }
      const beds=broad?[[0,1.06],[.36,.951],[.59,.90],[.67,.91],[.705,.82],[.728,.93],
        [.856,.914],[.922,.83],[.956,.68],[.988,.439],[1,.213]]:[[0,1.06],[.78,.86],[.971,.54]];
      let before;
      for(const [level,radial] of beds){
        const row=[];
        for(const [u,v,slope,channel] of faces){
          const erosion=.226*max(0,.58-channel)*level;
          const k=radial*(1-erosion+.069*(rand()-.5));
          const a=x+r*(u*k+lean*level),b=y+d*(v*k-lean*.51*level);
          const wrinkle=.034*sin(39*a+22*b)*sin(15*b-5*a)-.046*erosion;
          const top=z+h*(level+level*(slope*radial+wrinkle+.017*(rand()-.5)));
          row.push([a,b,top]);
        }
        if(!before&&seal)for(let i=1;i<sides-1;i++)face(m,row[0],row[i+1],row[i]);
        if(before){
          for(let i=0;i<sides;i++){
            const j=(i+1)%sides;
            face(level>.948?cap:m,before[i],before[j],row[j],row[i]);
          }
        }
        before=row;
      }
      const pole=[x+r*lean,y-d*lean*.51,z+h];
      for(let i=0;i<sides;i++)face(cap,before[i],before[(i+1)%sides],pole);
    }
    // In close view the water and the terrain continue outside the site.
    // Only the globe's simplified LOD needs its own shoreline mesh.
    function pool(r,z,m,n=52){
      if(!small)return;
      const point=(a,t)=>{
        const l=t*r*(.88+.055*sin(5*a)+.105*sin(3*a+.5));
        return [cos(a)*l,sin(a)*l,t===1?-.04:z];
      };
      for(let j=0;j<n;j++){
        const a=tau*j/n,b=tau*(j+1)/n;
        const u=point(a,.91),v=point(b,.91);
        face(m,u,v,[0,0,z]);
        face(m,point(a,1),point(b,1),v,u);
      }
    }
    // Continuous banks emerge into the terrain. The waterline intersects
    // a real slope instead of a vertical cylinder around the monument.
    function bank(ground,crest,shape){
      const rings=small?5:18,count=small?36:118;
      const row=[],next=[];
      for(let i=0;i<=rings;i++){
        const t=i/rings;
        for(let j=0;j<count;j++){
          const a=tau*j/count;
          const r=.442+.876*t+.144*t*sin(3*a+.83*id)+.058*t*sin(8*a-2.1)+.026*t*sin(19*a+t);
          const x=r*cos(a),y=r*sin(a);
          const z=shore(x,y,r,t,shape);
          const p=[x,y,z];
          if(i>0){
            const k=j-1;
            // The last seam closes once all vertices of this row exist.
            if(j>0)join(row[k],row[j],p,next[k]);
          }
          next[j]=p;
        }
        if(i)join(row[count-1],row[0],next[0],next[count-1]);
        for(let j=0;j<count;j++)row[j]=next[j];
      }
      function join(a,b,c,d){
        const height=(a[2]+b[2]+c[2]+d[2])*.25;
        if(max(a[2],b[2],c[2],d[2])<-.032)return;
        const tilt=abs(c[2]-a[2])+abs(b[2]-d[2]);
        face(height>.034&&tilt<.084?crest:ground,b,a,d,c);
      }
    }
    function shore(x,y,r,t,shape){
      const scar=.38*sin(11*x+7*y+id)+.28*cos(12*y-4*x)+.14*sin(24*y+35*x)+.13*cos(31*x-17*y)+.074*sin(72*y+53*x);
      const elevation=shape(x,y,r,scar);
      return elevation*(1-smooth((t-.695)/.305))-.085*smooth((t-.72)/.28);
    }
    function scatter(x,y,z,r,m,amount=12){
      if(small)return;
      const angle=tau*rand(),u=cos(angle),v=sin(angle);
      for(let i=0;i<amount;i++){
        const a=r*(rand()-.5),b=.41*r*(rand()-.5);
        const w=min(.042,r*.186)*(.18+.92*rand()**2);
        crag(x+a*u+b*v,y+a*v-b*u,z-w*.48,w,w*(.53+.68*rand()),w*(.68+rand()),m,m,6);
      }
    }
    function arch(x,y,z,w,h,depth,trim,m){
      const r=w*.5, count=small?6:13;
      const p=(j,R,D)=>[x+cos(j*PI/count)*R,y+D*depth*.5,z+h+sin(j*PI/count)*R];
      for(const s of [-1,1]){
        box(x+s*(w+trim)*.5,y,z,trim,depth,h,m);
        if(!small)box(x+s*(w+trim)*.5,y,z+h-.014,trim+.012,depth+.009,.016,pearl);
      }
      for(let i=0;i<count;i++){
        const R=r+trim*(i===6?1.36:1),k=i+1;
        for(const s of [-1,1])face(i===6?pearl:m,p(i,r,s),p(k,r,s),p(k,R,s),p(i,R,s));
        for(const t of [r,R])face(m,p(i,t,-1),p(k,t,-1),p(k,t,1),p(i,t,1));
      }
    }
    function quay(x,y,z,w,run,height,m){
      const n=small?5:12;
      for(let j=0;j<n;j++){
        box(x,y+run*(j+.5)/n,z-.12,w,run/n-.001,.12+height*(j+1)/n,m);
      }
    }
    function underworld(){
      pool(1.06,.015,water);
      bank(basalt,basalt,(x,y,r,k)=>{
        const ridge=.264+.107*k+.102*y-.34*abs(r-.724);
        const cut=smooth((-y-.463)/.235)*smooth((.704-abs(x+.035*sin(11*y)))/.118);
        return (ridge-.08)*(1-cut)-.067*cut;
      });
      for(const s of [-1,1]){
        const count=small?6:16;
        for(let j=0;j<count;j++){
          const u=j/(count-1),y=-.748+u*1.61;
          const x=s*(.679+.121*sin(4*u)+.072*rand());
          const high=.108+.146*u+.179*rand()*u+.073*sin(7*u);
          crag(x,y,-.05,.127+.077*rand(),.146+.072*rand(),high+.05);
          if(!small){
            crag(x+s*.127,y-.036,-.048,.049+.067*rand(),.115,.079+high*.57);
            scatter(x+s*.201,y-.062,.017,.244,basalt,7);
          }
        }
        for(let i=0;i<(small?4:8);i++){
          const x=s*(.036+.091*i),y=.604+.095*rand();
          crag(x,y,-.111,.133,.196,.275+.206*rand());
        }
        crag(.694*s,-.795,-.072,.169,.118,.164);
        scatter(.561*s,-.831,.016,.258,basalt);
        scatter(.312*s,-.759,.016,.102,slate);
      }
      wheel(.641,-.047,52,.67);
      phase(.10,.27);
      box(0,0,-.24,1.185,1.096,.343,basalt,.979);
      box(0,0,.092,1.153,1.061,.017,masonry);
      for(const s of [-1,1]){
        box(s*.588,0,-.04,.077,1.14,.146,iron);
        box(s*.588,0,.107,.026,1.124,.005,brass);
        box(s*.639,.007,.069,.041,1.132,.013,water);
        for(let i=0;i<5;i++){
          const y=-.526+i*.25;
          box(s*.676,y,-.027,.078,.091,.215,basalt,.78);
          box(s*.676,y,.184,.067,.082,.015,brass);
          box(s*.676,y,.20,.046,.053,.074,slate,.01);
        }
        box(s*.382,-.605,.008,.457,.112,.011,water);
        for(let i=0;i<5;i++){
          const x=s*(.201+.092*i),z=.032+.032*rand();
          box(x,-.679,-.076,.09,.081,z+.076,masonry,.92);
          if(!small)box(x,-.679,z,.088,.076,.012,slate,.972);
        }
        const torches=indices.length;
        for(const i of [0,1,2]){
          let y=-.972+i*.194;
          box(s*.135,y,-.026,.039,.04,.149+i*.024,basalt);
          disk(s*.135,y,.122+i*.024,.026,.014,gilt,8);
          disk(s*.135,y,.138+i*.024,.013,.037,aqua,7,.001);
        }
        walkways.push([torches,indices.length]);
      }
      const steps=indices.length;
      quay(0,-1.036,.016,.205,.426,.095,slate);
      box(0,-.576,-.026,.252,.243,.135,iron);
      walkways.push([steps,indices.length]);
    }
    function forum(){
      // The bath complex is raised on cut travertine over an eroded ridge.
      bank(rock,rock,(x,y,r,k)=>.062+.019*k-.42*max(0,r-.794));
      for(const s of [-1,1]){
        const count=small?9:21;
        for(let i=0;i<count;i++){
          const a=.06+2.75*i/count+.089*rand(),r=.855+.109*rand(),x=s*r*sin(a),y=r*cos(a);
          const h=.046+.092*rand()+.034*y;
          crag(x,y,-.077,.112,.147,h+.077,rock);
          if(!small){
            scatter(x+.041*s,y,.024,.253,rock,6);
            if(i%2===1){
              // Dark cypresses punctuate the outer procession.
              cypress(x,y,h*.76,.153+.245*rand());
              leafFan(x+.033*s,y,h*.76,.097,.078,11);
            }
          }
        }
      }
      disk(0,0,-.096,.805,.143,masonry,54,.799);
      wheel(.686,.014,68,-.66);
      phase(.10,.255);
      // Include the rotunda's outer colonnade and ceremonial steps.
      structureStart=vertices.length;
      disk(0,0,-.032,.739,.141,masonry,80);
      ring(.708,.106,.048,.007,ruby);
      ring(.699,.113,.006,.004,gilt);
      around(32,.78,(i)=>{
        if(i===0||i===1||i===31)return;
        arch(0,0,.037,.114,.089,.074,.019,masonry);
        if(!small){
          column(.077,-.042,.037,.009,.165,pearl);
          box(0,.062,.05,.054,.012,.059,i%3===1?windowGlass:black);
          box(0,0,.194,.157,.108,.017,pearl);
          box(0,0,.211,.157,.098,.006,rock);
          box(.068,0,.217,.021,.022,.029,pearl);
        }
      });
      quay(0,-.973,.015,.385,.318,.097,pearl);
      for(const s of [-1,1]){
        place(.43*s,.424,0,()=>{
          disk(0,0,.101,.114,.243,masonry,16);
          lathe(0,0,.336,[[.125,0],[.125,.014],[.093,.062],[.048,.09],[0,.103]],copper,20);
          finial(0,0,.433,.081);
        });
        box(.208*s,-.82,.012,.047,.25,.112,masonry);
        for(let j=0;j<3;j++)disk(.208*s,-.904+j*.083,.122,.016,.072,pearl,8);
        box(.208*s,-.82,.194,.034,.24,.012,brass);
        if(!small)for(let j=0;j<4;j++){
          const x=(.261+.052*j)*s,y=-.871+.047*j;
          crag(x,y,-.029,.085,.113,.098,rock);
          leafFan(x,y,.068,.069,.085,11);
        }
      }
    }
    function jungle(){
      pool(1.018,.015,water);
      bank(basalt,moss,(x,y,r,k)=>min(.167+.095*k+.087*y-.313*max(0,r-.745),y+.626));
      for(const s of [-1,1]){
        const count=small?11:19;
        for(let i=0;i<count;i++){
          const a=2.34*i/count+.069*rand(),r=.703+.194*rand();
          const x=s*sin(a)*r,y=cos(a)*r,h=.113+.149*rand()+.06*y;
          crag(x,y,-.089,.17,.184,h+.089,basalt,moss);
          if(!small){
            grove(x,y,.074,.199+.167*rand(),2,h*.77);
            leafFan(x+s*.062,y-.052,h*.93,.079,.067,11);
            crag(x+s*.106,y-.074,-.042,.074,.134,h*.62+.042,basalt,moss);
          }
        }
      }
      wheel(.544,-.039,54,.64);
      phase(.11,.24);
      box(0,0,-.21,1.23,1.242,.321,masonry,.946);
      box(0,0,.09,1.191,1.205,.022,moss);
      for(const s of [-1,1]){
        for(const side of [-1,1]){
          const x=s*.483,y=side*.48;
          box(x,y,.11,.197,.164,.084,masonry,.84);
          box(x,y,.193,.164,.14,.018,moss);
        }
        // Water follows the splash shelf in a ballistic sheet. A narrow
        // break in the middle exposes hanging roots and the wet stone below.
        const lip=(u)=>[s*(.26+.344*u),-.604-.029*sin(7*u)-.014*cos(14*u),
          .204+.071*u+.023*sin(10*u)+.016*sin(24*u)];
        for(let j=0;j<9;j++){
          const [x,y,z]=lip(j*.125);
          crag(x,y+.042,-.041,.086,.106,z+.033,basalt,moss);
          crag(x,y-.073,-.044,.064,.08,.093+.052*rand(),basalt,moss,6);
          if(!small){
            leafFan(x,y+.074,z,.054,.047,9);
            if(j%3===1)vine(x,y-.018,z,.138);
          }
        }
        const count=small?8:46;
        for(let j=0;j<count;j++){
          const u=j/count,strength=.58+.318*sin(15*u)+.315*rand();
          if(!small&&(u>.31&&u<.39||j%17===3))continue;
          const [x,y,z]=lip(u);
          const run=.139+.053*strength+.032*cos(11*u),w=(.64+.63*rand())/count;
          const edge=(t,du)=>{
            const [a,b,c]=lip(u+du);
            return [a+s*.027*t*(sin(31*u)+du*26),b-run*t,c-(c-.012)*t*t];
          };
          face(water,[x,y+.054,z],edge(0,0),edge(0,w),[x+s*w*.344,y+.054,z]);
          for(let i=0;i<6;i++)face(falls,edge(i/6,0),edge(i/6,w),edge((i+1)/6,w),edge((i+1)/6,0));
          if(!small){
            const [a,b]=edge(1,0);
            crag(a,b,.01,.019,.017+.041*rand(),.01+.009*rand(),foam,foam,5);
            if(j%5===2)crag(a,b-.033,-.018,.028,.018,.052,basalt,moss,6);
          }
        }
        for(const d of [.216,.627,.731,.81]){
          const x=s*d,y=-.615+.037*rand(),h=.112+.114*rand();
          crag(x,y,-.016,.117,.11,h+.016,basalt,moss);
          if(!small){
            for(let j=0;j<5;j++)leafFan(x+.088*(rand()-.5),y+.092*(rand()-.5),.91*h,.082,.095,11);
            vine(x,y-.085,h,.127);
          }
        }
        scatter(.679*s,-.776,.018,.271,basalt);
      }
      const bottom=indices.length;
      quay(0,-.966,0,.315,.38,.114,masonry);
      walkways.push([bottom,indices.length]);
    }
    function palm(x,y,h){
      if(small)return;
      const direction=tau*rand(),drift=.23*h;
      const p=t=>[x+drift*cos(direction)*t*t,y+drift*sin(direction)*t*t,.069+h*t];
      const trunk=(a,t)=>[p(t)[0]+cos(a)*(.011+.008*(1-t)),p(t)[1]+sin(a)*(.011+.008*(1-t)),p(t)[2]];
      for(let j=0;j<6;j++){
        const a=j*tau/6,b=(j+1)*tau/6;
        for(let k=0;k<7;k++)face(k%3?timber:bronze,trunk(a,k/7),trunk(b,k/7),trunk(b,(k+1)/7),trunk(a,(k+1)/7));
      }
      const [cx,cy,z]=p(1);
      place(cx,cy,direction,()=>around(14,0,(j)=>{
        const d=.113+.077*rand(),rise=.074+.074*rand()-.113*(j%3===0);
        const v=(a,b)=>[a*.024+.022*b*b,-b*d,z+rise*b+.083*sin(b*2.93)-b*.091-.014*abs(a)];
        for(const s of [-1,1])for(let i=0;i<13;i++){
          const u=i/13,tip=s*(.28+.727*sin(u*PI))*(.813+.25*rand());
          face(j%3?leaf:moss,v(0,u),v(tip,u+.093),v(tip,u+.124),v(0,u+.077));
          face(moss,v(0,u),v(.075*s,u),v(.075*s,u+.077),v(0,u+.077));
        }
      }));
    }
    function delta(){
      bank(sand,sand,(x,y,r,k)=>{
        const bankHeight=.046+.029*k+.022*sin(7*x-8*y)-.22*max(0,r-.83);
        return bankHeight-.107*smooth((-y-.51)/.18)*smooth((.33-abs(x))/.136);
      });
      wheel(.435,.003,44,-.74);
      phase(.087,.234);
      box(0,-.018,-.045,1.016,1.238,.153,masonry,.946);
      // Leave a continuous channel for the lower treads, all the way to
      // the water. A solid central slab would swallow their bottom half.
      for(const s of [-1,1])box(.274*s,-.725,-.067,.272,.346,.136,sand,.94);
      for(const s of [-1,1]){
        box(s*.576,0,.019,.17,1.325,.039,water);
        for(const side of [-1,1])box(s*.576+side*.096,0,.006,.023,1.36,.069,masonry);
        for(let j=0;j<7;j++){
          const y=.54-.175*j;
          box(s*.725,y,-.17,.129,.174,.259,j%2?rock:sand,.91);
          if(j%2===0)palm(s*.721,y,.167+rand()*.172);
          if(!small){
            for(let k=0;k<3;k++)leafFan(s*.71,y+.054*(k-1),.084,.059,.066,11);
            scatter(s*.82,y,.052,.107,sand,8);
          }
        }
        for(let i=0;i<4;i++){
          const x=.231*s,y=-.524-.104*i,z=i<1?.109:.069;
          box(x,y,z,.113,.098,.026,masonry);
          box(x,y,z+.026,.074,.092,.046,sand,.81);
          // Guardian with folded lion's flanks, outstretched paws and striped nemes.
          disk(x,y-.024,z+.057,.029,.054,rock,9,.021);
          box(x,y-.027,z+.102,.049,.039,.012,gilt,.8);
          for(const d of [-1,1]){
            box(x+d*.024,y-.052,z+.026,.017,.063,.019,pearl);
            box(x+d*.023,y-.024,z+.067,.018,.028,.039,sand,.49);
          }
          if(!small){
            box(x,y-.051,z+.075,.008,.013,.015,masonry,.5);
            for(let j=0;j<3;j++)box(x,y-.028,z+.091+j*.007,.047,.04,.002,brass);
          }
        }
        for(const j of [-1,1])box(.425*s,.462*j,.106,.093,.093,.28,rock,.49);
        for(let i=0;i<(small?4:11);i++){
          const x=s*(.325+.56*rand()),y=-.763+rand()*.224;
          crag(x,y,-.065,.115,.086,.092+.087*rand(),rock,sand);
          scatter(x,y-.076,.03,.117,sand,6);
        }
      }
      const steps=indices.length;
      quay(0,-1,.011,.277,.395,.101,pearl);
      walkways.push([steps,indices.length]);
    }
    function headland(){
      pool(1.085,.015,water,62);
      // Oblique basalt spur, uneven surge line and dark tide pools.
      bank(basalt,slate,(x,y,r,k)=>{
        const shelf=.193-.527*(r-.45)+.063*k+.052*sin(5*x+2*y);
        const gully=smooth((-y-.263)/.19)*smooth((.307-abs(x))/.168);
        return shelf*(1-gully)+(.059+.44*(.592+y))*gully;
      });
      wheel(.494,-.039,44,-.72);
      phase(.08,.355);
      crag(0,.088,-.133,.689,.495,.36,basalt,slate,22);
      const count=small?18:39;
      for(let i=0;i<count;i++){
        const a=tau*i/count,r=.669+.066*rand()+.107*sin(3*a)-.056*sin(5*a);
        const x=r*cos(a),y=r*sin(a),h=.087+(.837-r)*.58+rand()*.069;
        if(y<0&&abs(x)<.317)continue;
        crag(x,y,-.096,.098+.093*rand(),.106,.096+h,basalt);
        if(!small){
          const R=.889+.133*sin(4*a-.6)+.095*rand();
          crag(R*cos(a),R*sin(a),-.043,.088,.106,.089+.071*rand(),basalt);
          scatter(R*cos(a),R*sin(a),.017,.167,basalt,6);
        }
      }
      box(0,-.48,-.04,.309,.26,.151,basalt);
      quay(0,-.825,.013,.231,.226,.096,rock);
      for(const s of [-1,1]){
        crag(.219*s,-.663,-.053,.093,.118,.184,basalt,rock);
        scatter(.216*s,-.784,.016,.118,basalt,6);
      }
      for(const s of [-1,1]){
        crag(s*.584,-.344,-.087,.133,.164,.356,basalt,rock);
        column(s*.584,-.344,.257,.05,s===1?.21:.106);
      }
      place(-.398,-.583,.41,()=>{
        // The fallen shaft is solid. Use the same rim points for the sides
        // and the chipped ends so oblique views cannot see into the column.
        const point=(x,a,r)=>[x,r*cos(a),.208+x*.26+r*sin(a)];
        const rim=(end,lip)=>Array.from({length:16},(_,k)=>{
          const a=tau*k/16,wear=.0014*sin(5*a+end)+.0009*cos(3*a);
          const x=end+(end<0?1:-1)*(lip?wear:.005);
          return point(x,a,lip?.049+wear:.054);
        });
        const left=rim(-.159,false),right=rim(.17,false);
        const near=rim(-.159,true),far=rim(.17,true);
        for(let k=0;k<16;k++){
          const j=(k+1)%16;
          face(pearl,left[k],left[j],right[j],right[k]);
          face(pearl,far[k],far[j],point(.17,0,0));
        }
        // Keep the random patina and debris layout of the temple unchanged.
        const nextSeed=seed;
        for(let k=0;k<16;k++){
          const j=(k+1)%16;
          face(pearl,near[k],near[j],left[j],left[k]);
          face(pearl,right[k],right[j],far[j],far[k]);
          face(pearl,near[j],near[k],point(-.159,0,0));
        }
        seed=nextSeed;
      });
    }
    function floe(){
      pool(1.055,.015,water);
      wheel(.472,-.049,52,.78);
      phase(.086,.225);
      // A single off-axis glacier tongue breaking up down-valley, with
      // detached blocks from the calving face and snow along the upper bed.
      bank(slate,snow,(x,y,r,k)=>.148+.132*y-.45*max(0,r-.512)+.11*k);
      crag(0,.081,-.11,.587,.661,.231,slate,snow,22);
      for(const s of [-1,1]){
        for(let i=0;i<(small?9:21);i++){
          const y=-.613+1.42*rand();
          const x=s*(.414+.422*rand()-.124*y*y);
          const h=.086+.077*y+.096*rand();
          crag(x,y,-.044,.082+.079*rand(),.213,.044+h,slate,snow);
        }
      }
      for(let i=0;i<(small?9:51);i++){
        const x=rand()*1.53-.765,y=-.571-.414*rand()+.13*sin(7*x);
        const w=.021+.126*rand()**2;
        crag(x,y,-.018,w,w*(.48+.41*rand()),.039+.319*w*rand(),frost,snow,7);
        if(!small&&i%3===0)scatter(x,y-.074,.015,.157,snow,5);
      }
    }
    function ramparts(){
      bank(rock,moss,(x,y,r,k)=>.106+.044*k-.34*max(0,r-.649));
      wheel(.609,-.009,52,.5);
      phase(.105,.316);
      disk(0,0,-.056,.674,.165,moss,12);
      around(8,.722,i=>{
        if(i===0){
          for(const s of [-1,1])battlement(s*.217,0,.014,.168,.08,.155,masonry);
          arch(0,0,.058,.179,.113,.125,.041,rock);
          for(const s of [-1,1])turret(.144*s,0,.036,.054,.268,false);
        }else battlement(0,0,.012,.598,.075,.159,masonry);
        turret(.297,0,.012,.079,.265,i===3||i===4);
        if(i%3===1)banner(.297,0,.277,.173,cloth);
        if(i!==0)for(let j=-2;j<3;j++)box(.096*j,-.042,.018,.037,.035,.133,rock,.59);
      });
      box(0,-.82,.042,.189,.478,.041,timber);
      for(let j=0;j<12;j++)box(0,-1.036+.039*j,.082,.203,.036,.012,bronze);
      for(const s of [-1,1]){
        for(let j=0;j<4;j++)box(.096*s,-1.026+j*.084,.052,.016,.018,.098,timber);
        for(let j=0;j<(small?8:21);j++){
          const a=rand()*PI*.905,r=.795+.129*rand(),x=s*r*sin(a),y=r*cos(a),h=.067+.057*rand();
          crag(x,y,-.052,.102,.095,.052+h,rock,moss);
          if(!small){
            scatter(x*1.09,y*1.09,.029,.16,rock,5);
            for(let k=0;k<4;k++)leafFan(x+.075*(rand()-.5),y+.053*(rand()-.5),h*.813,.042,.054,8);
            if(j%6===0&&y>-.46)cypress(x,y,.079,.137+rand()*.096);
          }
        }
      }
    }
    function highland(){
      if(small)disk(0,0,.005,1.18,.01,water,76);
      bank(basalt,moss,(x,y,r,k)=>min(.31+.047*k-1.13*(r-.405),y+.648+abs(x)*.49));
      wheel(.464,-.037,42,-.58);
      phase(.09,.45);
      crag(0,.083,-.114,.565,.493,.407,basalt,moss,18);
      for(const s of [-1,1]){
        for(let j=0;j<(small?12:26);j++){
          const a=rand()*PI*.823,r=.435+.133*rand(),x=s*r*sin(a),y=r*cos(a);
          const h=(.71-r)*.77+.054+.1*rand()+y*.04;
          crag(x,y,-.053,.088+rand()*.055,.111,h+.053,basalt,j%4?moss:basalt);
          if(!small)grove(x,y,.043,.131,2,h*.88);
        }
      }
      // Let the road meet the forest in different ways on each bank.
      // Masonry only survives in short sections. Slate, rushes and firs
      // take over at the water's edge between the old retaining courses.
      const coast=a=>1.14+.043*sin(3*a)+.032*sin(7*a)+.019*sin(13*a);
      if(small){
        const n=67,pt=(a,r,z)=>[r*sin(a),-r*cos(a),z];
        for(let j=0;j<n;j++){
          const a=j*tau/n,b=(j+1)*tau/n;
          face(j%5?moss:basalt,pt(a,coast(a),.033),pt(b,coast(b),.033),
            pt(b,1.32+.061*sin(4*b),.09),pt(a,1.32+.061*sin(4*a),.09));
        }
      }
      for(const [start,length] of [[.124,.32],[.52,.24],[1.74,.31],[2.31,.38],[4.11,.33],[5.76,.40]]){
        for(let a=start;a<start+length;){
          const run=.048+.051*rand();
          place(0,0,a+.5*run,()=>{
            const r=coast(a)+.025;
            box(0,-r,-.043,run*r-.003,.089,.132+.01*rand(),masonry);
            if(rand()>.19)box(0,-r,.091,run*r-.006,.096,.016,rock);
          });
          a+=run;
        }
      }
      const count=small?42:128;
      for(let i=0;i<count;i++){
        const a=.207+(tau-.414)*(i+rand())/count;
        const pocket=.41+.31*cos(6*a)+.27*sin(13*a);
        const r=coast(a)+.011+.046*rand();
        place(0,0,a,()=>{
          if(rand()<.26+pocket)crag(0,-r,-.054,.053+.09*rand(),.065+.074*rand(),.101+.12*rand(),basalt,rand()>.68?moss:slate);
          if(small)return;
          if(rand()<.77)scatter(0,-r+.051,.02,.097,basalt,5);
          for(let j=0;j<4+pocket*7;j++){
            const x=rand()*.102-.051,y=-r-.038-.21*rand();
            const h=.03+.11*rand();
            leafFan(x,y,.076,.04+.052*rand(),h,8);
            if(j===1)leafFan(x,-r+.046,.014,.042,.084,12);
          }
          if(rand()<.25+pocket*.39){
            const h=(.117+.23*rand())*(cos(a)>.63?.52:1);
            grove(0,-r-.217,.127,h,2+Math.floor(3*rand()),.083);
          }
        });
      }
      // Offset courses lead from the stone landing to a fork in the road.
      if(!small){
        for(let j=0;j<9;j++){
          const bend=.009*j*j;
          const y=-1.517-.054*j;
          for(let i=-2;i<=2;i++){
            if(j>3&&rand()<.19)continue;
            box(.046*i+.29*bend+.007*rand(),y,.067,.039+.006*rand(),.047,.035+.012*rand(),
              rand()<.44?rock:masonry);
          }
        }
        for(const s of [-1,1]){
          for(let j=0;j<5;j++){
            const x=s*(.171+.019*rand())+.003*j*j,y=-1.32-.085*j;
            box(x,y,.079,.039,.045,.107+.027*sin(j*1.5),rock);
            if(j<4)box(x,y-.044,.147,.018,.091,.019,timber);
            scatter(x+.06*s,y,.099,.123,slate,5);
            leafFan(x+.041*s,y,.09,.088,.12,14);
          }
        }
      }
      box(0,-1.177,-.038,.319,.152,.242,masonry);
      box(0,-1.181,.204,.329,.156,.013,pearl);
      quay(0,-1.488,.085,.232,.234,.132,rock);
      for(const s of [-1,1]){
        box(s*.137,-1.188,.187,.047,.165,.072,rock);
        box(s*.137,-1.123,.257,.053,.053,.024,pearl);
      }
    }
    function drawbridge(){
      phase(.31,.78);
      box(0,-.586,-.054,.325,.196,.227,masonry);
      box(0,-.583,.173,.331,.199,.044,rock);
      for(const s of [-1,1]){
        turret(s*.169,-.59,.047,.065,.446,false);
        box(s*.141,-.651,.167,.052,.05,.36,rock);
        box(s*.141,-.651,.513,.061,.061,.022,pearl);
        box(s*.141,-.678,.402,.024,.012,.056,bronze);
        box(s*.116,-.695,.161,.035,.048,.051,bronze);
      }
      // Axle lugs, heavy oak decking and iron straps are one rigid body.
      const first=vertices.length,begin=indices.length;
      box(0,hingeY-span/2,hingeZ-.013,.211,span,.034,timber);
      for(let j=0;j<14;j++){
        const y=hingeY-span*(j+.5)/14;
        box(0,y,hingeZ-.016,.212,.028,.04,j%4?timber:bronze);
      }
      for(const s of [-1,1]){
        box(s*.1,hingeY-span/2,hingeZ-.022,.018,span,.058,iron);
        box(s*.1,hingeY-span/2,hingeZ+.034,.018,span,.005,brass);
        if(!small)for(let j=0;j<8;j++){
          box(s*.091,hingeY-.028-.052*j,hingeZ-.028,.012,.012,.008,gilt);
        }
        place(0,hingeY-span/2,s*.407,()=>box(0,0,hingeZ-.024,.013,.41,.008,bronze));
      }
      for(const d of [.026,.126,.292,.399]){
        box(0,hingeY-d,hingeZ-.024,.219,.016,.011,iron);
        box(0,hingeY-d,hingeZ+.022,.218,.013,.008,bronze);
      }
      box(0,hingeY-.218,hingeZ-.028,.065,.081,.01,brass);
      walkways.push([begin,indices.length]);
      const end=vertices.length;
      // Segmented chains run through the upper fairleads to the outer corners.
      const links=small?12:25;
      for(const s of [-1,1])for(let j=0;j<links;j++){
        const q=j/links,w=j%2?.0042:.0031;
        box(s*.106,q+.5/links,-w,w*2,1.03/links,w*2,j%2?iron:bronze);
      }
      const last=vertices.length,rest=vertices.slice(first,last);
      let previous=-1;
      mechanism=(v,open)=>{
        if(previous===open)return;
        previous=open;
        const tip=bridgePoint(open,.384,.024);
        const a=(1-open)*1.546,ca=cos(a),sa=sin(a);
        for(let j=first;j<last;j+=8){
          const k=j-first;
          if(j<end){
            const d=hingeY-rest[k+1],z=rest[k+2]-hingeZ;
            v[j+1]=hingeY-d*ca+z*sa;
            v[j+2]=hingeZ+d*sa+z*ca;
          }else{
            const u=rest[k+1],z=rest[k+2];
            v[j]=rest[k]*(1.24-.24*u);
            v[j+1]=-.664+u*(tip[1]+.664)+z*(1-open);
            v[j+2]=.496+u*(tip[2]-.496)-.018*sin(PI*u)*open+z;
          }
        }
        return [first,v.subarray(first,last)];
      };
    }
    // Madan Kamdev. The water and broken plinths sit outside the clickable shrine.
    // Store the buds until the end of the build so petals and moving stones
    // share a compact vertex range. The building keeps its static hit profile.
    const flowers=[];
    function lotus(x,y,z,r,light){
      flowers.push({x,y,z,r,light});
      disk(x,y,z,r*.126,r*.253,lamp,9,r*.20);
    }
    function pondMotion(){
      phase(.55,1.32);
      const first=vertices.length,rows=[],blocks=[],arc=[];
      const stage=(delay,start)=>rows.push({delay,start,end:vertices.length});
      for(const {x,y,z,r,light} of flowers){
        const lag=.07+.64*hypot(x,y+.78)+.08*cos(21*x);
        const layers=small?2:3;
        const R=r*(z<.12?1.19:1.05);
        for(let row=0;row<layers;row++){
          const start=vertices.length;
          const count=(small?7:10)-row,reach=1-.206*row;
          const inner=row===layers-1;
          for(let j=0;j<count;j++){
            const a=tau*j/count+row*.63+x*7+y,ca=cos(a),sa=sin(a);
            const length=reach*(.964+.066*cos(j*3+17*y));
            const height=.99+.056*sin(a*4.1)+.029*row;
            // Each petal unfolds along its curved midrib. The two edges
            // lift away from the centre so an open flower remains cupped.
            const point=(s,sign)=>{
              const bow=sin(s*PI),width=bow*sign;
              const folded=.085*(1-s)+.316*bow*(1-.19*row)+.016*s;
              const high=height*s-.052*abs(width);
              const spread=length*(.039+.961*s);
              const rise=(.32+.203*row)*s-.098*bow+.112*abs(width);
              const side=width*(.158-.017*row),wide=width*(.29-.025*row);
              return {p:[x+R*(ca*folded-sa*side),y+R*(sa*folded+ca*side),z+R*high],
                delta:[R*(ca*(spread-folded)-sa*(wide-side)),R*(sa*(spread-folded)+ca*(wide-side)),
                  R*(rise-high),R*s*.186]};
            };
            const petal=(m,...points)=>{
              face(m,...points.map(q=>q.p));
              for(const q of points)arc.push(...q.delta);
            };
            const root=point(0,0),tip=point(1,0);
            for(const s of [-1,1]){
              const a=point(.35,s),b=point(.35,0),c=point(.68,s),d=point(.68,0);
              const tone=inner||light&&row>0?foam:ruby;
              petal(tone,root,a,b);
              petal(tone,a,c,d,b);
              petal(row===1||light?foam:tone,c,tip,d);
            }
          }
          stage(lag+.263*row,start);
        }
      }
      const delta=new Float32Array(arc);
      // Only height changes. Keep each fragment's grain and mortar in its rest frame.
      function relic(x,y,turn,height,delay,draw){
        const start=vertices.length;
        place(x,y,turn,draw);
        blocks.push({start,end:vertices.length,height,delay});
      }
      for(const s of [-1,1]){
        const lhs=s<0;
        const x=s*(lhs?.86:.92),y=lhs?.215:.14;
        const base=lhs?.195:.192;
        // Long crosspieces lie in the rubble at rest.
        relic(x,y,s*.34,lhs?.64:.51,lhs?.63:.94,()=>{
          box(0,0,base,.28,.134,.055,rock,.95);
          box(0,-.003,base+.055,.315,.144,.023,pearl);
          for(let j=0;j<5;j++){
            box((j-2)*.056,-.065,base+.021,.022,.031,.034,brass);
            if(!small)box((j-2)*.056,.064,base+.018,.027,.022,.031,masonry);
          }
          for(let j=0;j<3;j++)box((j-1)*.086,0,base+.078,.085,.102,.05,masonry);
          box(s*.079,0,base+.128,.118,.103,.046,rock,.9);
          crag(s*.094,0,base+.17,.056,.048,.039,rock,moss,7,true);
        });
        const u=s*(lhs?.695:.805),v=lhs?-.451:-.49;
        relic(u,v,-s*.33,lhs?.36:.69,lhs?1.16:.52,()=>{
          box(0,0,.137,.127,.097,.087,masonry);
          box(0,0,.224,.151,.12,.026,pearl);
          box(0,0,.25,.092,.078,.06,rock,.94);
          crag(.008,.003,.302,.045,.037,.033,masonry,rock,6,true);
          for(const side of [-1,1])box(side*.05,-.051,.14,.014,.017,.081,rock);
        });
        // Smaller debris follows at uneven intervals on both banks.
        for(let j=0;j<(small?4:9);j++){
          const a=(j+1)*2.4+s*.39,d=.09+.035*(j%4);
          const X=s*(.91+d*cos(a)),Y=-.092+.39*sin(a);
          const z=Y<-.28?.025:.12+.06*cos(a),r=.015+.019*(.5+.5*cos(a*3.1));
          relic(X,Y,s*a,.22+.49*(.5+.5*sin(3.3*a)),.51+.121*j+.14*s,()=>{
            if(j%3)box(0,0,z-r*.42,2.1*r,1.45*r,1.53*r,j%2?rock:masonry,.88);
            else crag(0,0,z-r*.45,r,.83*r,1.49*r,rock,pearl,6,true);
          });
        }
      }
      const last=vertices.length,rest=new Float32Array(vertices.slice(first,last));
      let previous=-1;
      mechanism=(v,pose)=>{
        if(pose===previous)return;
        previous=pose;
        const t=4.2*clamp(pose);
        for(const row of rows){
          const a=smooth((t-row.delay)/1.62);
          const bow=4*a*(1-a);
          for(let j=row.start;j<row.end;j+=8){
            const k=j-first,i=k/2;
            v[j]=rest[k]+delta[i]*a;
            v[j+1]=rest[k+1]+delta[i+1]*a;
            v[j+2]=rest[k+2]+delta[i+2]*a+delta[i+3]*bow;
          }
        }
        for(const b of blocks){
          const lift=b.height*smooth((t-b.delay)/2.36);
          for(let j=b.start;j<b.end;j+=8){
            // The fourth part attribute is free on this non-rotating site.
            v[j+2]=rest[j-first+2]+lift;
            v[j+7]=lift;
          }
        }
        return [first,v.subarray(first,last)];
      };
    }
    function lotusPond(){
      pool(1.43,.015,water);
      bank(basalt,moss,(x,y,r,k)=>.104+.113*k+.065*y-.46*max(0,r-.69)-.91*max(0,-y-.23));
      wheel(.482,-.049,52,0);
      phase(.09,.32);
      box(0,.09,-.049,1.07,.869,.195,rock);
      for(const s of [-1,1]){
        for(let i=0;i<10;i++){
          const a=2.03*i/10,r=.63+rand()*.18,x=s*r*sin(a),y=r*cos(a);
          const top=.079+.072*rand()+.072*y;
          crag(x,y,-.08,.132,.162,top+.08,basalt,moss);
          if(i<8&&i%2===1)grove(x,y,.075,.18+.25*rand(),2,top);
          if(!small)leafFan(x,y,top-.006,.091,.097,12);
        }
        for(let i=0;i<4;i++){
          const x=s*(.53+.145*i),y=-.217-.064*i;
          box(x,y,-.014,.139,.19,.117,rock);
          box(x,y,.103,.146,.208,.029,masonry);
          const h=[.21,.369,.091,.057][s>0?i:3-i];
          box(x,y,.132,.081,.078,h,rock,.92);
          box(x,y,.145+h,.108,.097,.032,masonry);
          if(!small)vine(x,y-.05,.145+h,h+.05);
          scatter(x,y-.13,.036,.134,basalt,6);
        }
      }
      for(const s of [-1,1]){
        // Ruins sit on fractured pedestals before the water stirs.
        const rear=s<0?[-.86,.215,.195]:[.92,.14,.192];
        crag(rear[0],rear[1],-.067,.146,.103,rear[2]+.072,basalt,moss,9);
        box(s<0?-.695:.805,s<0?-.451:-.49,.015,.145,.105,.122,rock);
      }
      for(const [cx,cy] of [[-.57,-.59],[.58,-.49],[-.39,-.93],[.37,-.96],[.98,-.041],[-.99,.114],[-.71,.76],[.74,.74],[.02,1.02]]){
        for(let i=0;i<(small?6:16);i++){
          const a=i*2.4,d=.189*Math.sqrt(i/16),x=cx+d*cos(a),y=cy+d*sin(a);
          const r=.028+.042*rand();
          lathe(x,y,.02+rand()*.006,[[0,0],[r,.003],[r*.92,.008],[0,.004]],i%3?leaf:moss,11,a,tau-.25);
          if(i%6===0){
            const h=.055+rand()*.045;
            disk(x,y,.019,.002,h-.019,leaf,5);
            lotus(x,y,h,i===0?.082:i===6?.052:.046,i===6);
          }
        }
      }
    }
    function madanKamdev(){
      // Begin at the central terrace, leaving the lotus pond clear for orbiting.
      phase(.18,.35);
      box(0,.08,.13,1.14,.91,.053,masonry);
      box(0,.08,.183,1.062,.861,.052,rock);
      box(0,.08,.235,1.12,.91,.03,pearl);
      const steps=indices.length;
      stair(0,-.876,.003,.347,.51,.262,16,masonry);
      walkways.push([steps,indices.length]);
      // Curving courses with projecting ribs, a fluted crown and a small gilded kalasha.
      function spire(x,y,z,r,h,tierCount){
        place(x,y,0,()=>{
          const width=t=>r*(1-.18*t-.45*t*t);
          const n=small?Math.ceil(tierCount/2):tierCount;
          for(let i=0;i<n;i++){
            const t=i/n,w=width(t),next=width((i+1)/n);
            const foot=z+t*h*.78,rise=h*.78/n;
            box(0,0,foot,2*w,2*w,rise+.001,i%3?masonry:rock,next/w);
            for(let j=0;j<4;j++)place(0,0,j*PI/2,()=>{
              box(0,-w,foot,.83*w,.33*w,rise+.002,masonry,.95);
              if(!small){
                for(const s of [-1,1]){
                  box(.583*s*w,-w,foot,.17*w,.146*w,rise+.002,rock,.96);
                  box(s*.315*w,-1.16*w,foot,.064*w,.092*w,rise+.001,pearl,.88);
                }
                box(0,-1.174*w,foot,.36*w,.042*w,.83*rise,i%4?rock:brass,.86);
              }
            });
            if(i%3===0)box(0,0,foot,2.092*w,2.092*w,rise*.28,rock);
          }
          const cap=z+.769*h;
          lathe(0,0,cap,[[.36*r,0],[.57*r,.018*h],[.58*r,.047*h],[.44*r,.071*h],
            [.38*r,.091*h],[.19*r,.13*h,gilt],[.16*r,.154*h],[0,.165*h]],pearl,24);
          around(small?10:20,.53*r,()=>disk(0,0,cap+.014*h,.074*r,.054*h,pearl,7,.036*r));
          lathe(0,0,z+.89*h,[[.16*r,0],[.112*r,.017*h],[.18*r,.036*h],[.12*r,.068*h],[.05*r,.078*h],[0,.127*h]],gilt,12);
        });
      }
      function post(x,y,z,h,r){
        box(x,y,z,r*2.77,r*2.77,h*.16,rock,.9);
        lathe(x,y,z,[[r*1.35,h*.15],[r*1.2,h*.22],[r*1.32,h*.25,pearl],
          [r,h*.29],[.89*r,h*.74],[1.109*r,h*.77,brass],[1.22*r,h*.79],
          [1.08*r,h*.86],[r*1.56,h*.92,pearl]],masonry,8,PI/8);
        box(x,y,z+h*.92,r*3.34,r*3.34,h*.08,rock);
      }
      phase(.29,.76);
      // Sanctum behind an open entrance hall. Recesses continue on all four sides.
      const cy=.155;
      box(0,cy,.265,.568,.524,.333,masonry);
      box(0,cy,.279,.602,.566,.049,rock);
      box(0,cy,.328,.624,.58,.019,pearl);
      for(let k=0;k<4;k++)place(0,cy,k*PI/2,()=>{
        const y=k%2?-.284:-.262;
        box(0,y-.004,.341,.124,.015,.195,slate);
        for(const s of [-1,1])box(s*.018,y-.013,.354,.013,.01,.102,windowGlass);
        medallion(0,y-.016,.48,.021,brass,lamp,12);
        for(const s of [-1,1]){
          post(s*.074,y-.014,.322,.192,.009);
          post(s*.221,y-.015,.339,.2,.018);
          box(s*.158,y-.004,.362,.046,.025,.154,rock,.9);
        }
        box(0,y-.012,.513,.196,.052,.022,pearl);
        box(0,y-.012,.535,.176,.058,.046,rock,.52);
      });
      box(0,cy,.56,.642,.6,.026,rock);
      box(0,cy,.586,.667,.62,.022,pearl,.95);
      box(0,cy,.608,.611,.58,.026,rock);
      phase(.39,.71);
      for(const s of [-1,1]){
        for(let j=0;j<3;j++)post(s*.161,-.348+j*.111,.265,.201,.021);
        box(s*.182,-.26,.467,.123,.285,.023,rock);
        box(s*.454,-.135,.265,.17,.18,.154,masonry);
        box(s*.454,-.135,.419,.188,.2,.022,pearl);
        box(s*.454,-.223,.278,.063,.018,.109,slate);
        for(const t of [-1,1])box(s*.454+t*.011,-.236,.295,.008,.014,.054,lamp);
        medallion(s*.454,-.238,.366,.013,gilt,lamp,10);
        spire(s*.454,-.135,.44,.081,.221,7);
        for(let j=0;j<3;j++)post(s*.46,.073+j*.161,.265,.17,.016);
        box(s*.46,.217,.434,.112,.47,.039,rock,.94);
        for(let j=0;j<3;j++)vine(s*.477,.216-j*.083,.463,.112+j*.032);
        // Stone cups with pale blossoms flanking the water steps.
        for(let j=0;j<2;j++){
          const y=-.47-j*.22,z=.247-j*.114;
          disk(s*.23,y,-.03,.043,z+.03,rock,8,.026);
          disk(s*.23,y,z,.023,.03,pearl,12,.052);
          lotus(s*.23,y,z+.031,.062,false);
        }
      }
      box(0,-.238,.466,.452,.336,.027,pearl);
      for(let i=0;i<5;i++){
        const w=.469-i*.063;
        box(0,-.232,.493+i*.032,w,.34-i*.04,.032,i%2?rock:masonry,.89);
      }
      disk(0,-.232,.653,.064,.02,pearl,14,.046);
      finial(0,-.232,.671,.073);
      box(0,-.111,.265,.141,.071,.178,black);
      arch(0,-.168,.265,.104,.112,.036,.016,brass);
      medallion(0,-.153,.377,.033,gilt,lamp,16);
      for(const s of [-1,1]){
        box(s*.046,-.154,.269,.004,.008,.108,lamp);
        if(!small)post(s*.092,-.164,.265,.19,.012);
      }
      disk(0,-.198,.265,.038,.033,brass,10,.029);
      lotus(0,-.198,.298,.051,false);
      phase(.58,1.28);
      spire(0,cy,.634,.232,.53,16);
      phase(.72,1.);
      for(const s of [-1,1])for(const t of [-1,1]){
        spire(.237*s,cy+.213*t,.634,.067,.212,6);
      }
    }
    // River Camel. Three granite-lintel openings, knuckled cutwaters, and a ruined hall above the bend.
    // Match the bank grade to the bridge paving.
    function roadHeight(x){return .285-.139*smooth((abs(x)-.722)/.518);}
    function camelBanks(){
      pool(1.17,.002,water);
      const bend=y=>.106*sin(4*y+.6)+.054*y;
      const ht=(x,y)=>{
        const edge=abs(x-bend(y));
        const grade=roadHeight(x)-.023;
        const near=smooth((edge-.36)/.22)*(1-smooth((abs(y+.203+.055*x)-.12)/.19));
        const hill=-.07+.252*smooth((edge-.342)/.244)+.021*sin(y*12+x*3)
          +.24*smooth((y+.16)/.91)*smooth((edge-.29)/.32)-.036*cos(9*x-4*y);
        return hill*(1-near)+grade*near;
      };
      const g=(s,j,k)=>{
        const y=-1.34+j*(2.73/40),x=bend(y)+s*(.302+k*.055+.037*sin(10*y+k*.8));
        const skirt=smooth((hypot(x,y)-.94)/.49)*smooth((abs(y+.203+.055*x)-.156)/.25);
        return [x,y,ht(x,y)-.47*skirt+.012*rand()];
      };
      for(const s of [-1,1]){
        const grid=Array.from({length:41},(_,j)=>Array.from({length:22},(_,k)=>g(s,j,k)));
        for(let j=0;j<40;j++)for(let k=0;k<21;k++){
          const row=[grid[j][k],grid[j][k+1],grid[j+1][k+1],grid[j+1][k]];
          face(k<4?basalt:k<6?rock:moss,...(s===1?row:row.reverse()));
        }
        for(let j=0;j<(small?24:70);j++){
          const y=rand()*1.94-.95,x=bend(y)+s*(.29+rand()*.35),h=ht(x,y);
          if(abs(y+.203+.055*x)<.239||hypot(x,y)>1.06)continue;
          const a=.018+.065*rand();
          crag(x,y,-.05,a,a*.78,.064+max(0,h)+a*.45,basalt,j%3?rock:moss,6);
        }
        for(let j=0;j<(small?5:17);j++){
          const y=rand()*1.28-.45,x=bend(y)+s*(.59+rand()*.36);
          if(hypot(x,y)>1.03||abs(y+.203+.055*x)<.24||(s>0&&y>.04&&y<.53))continue;
          const z=max(.065,ht(x,y)-.098);
          grove(x,y,.093,.18+.169*rand(),2,z);
        }
        for(let j=0;j<8;j++){
          const x=s*(.47+rand()*.18),y=-.82+.27*rand();
          crag(x,y,-.055,.113,.081,.11+rand()*.09,basalt,rock);
        }
      }
      for(let j=0;j<(small?12:45);j++){
        const y=-.89+1.71*rand(),x=bend(y)+(.11+rand()*.19)*(j%2?1:-1);
        if(abs(y+.17)<.147)continue;
        const z=.008+rand()*.024;
        crag(x,y,-.04,z*1.28,z*1.73,.04+z,slate,rock,6);

      }
    }
    function slaughterbridge(){
      phase(.116,.55);
      // The bridge is deliberately low, with a wider clear opening at the centre.
      const deck=indices.length;
      place(0,-.203,-.055,()=>{
        for(const s of [-1,1]){
          box(.515*s,0,-.077,.282,.238,.315,basalt,.94);
          const x=.198*s;
          for(let j=0;j<6;j++){
            const z=-.029+.039*j;
            box(x,0,z,.09-.002*j,.238,.041,j%2?rock:basalt,.994);
            for(const d of [-1,1]){
              const tip=[x,.181*d,z],a=[x-.04,.108*d,z],b=[x+.04,.108*d,z],up=a=>[a[0],a[1],a[2]+.038];
              face(rock,a,tip,up(tip),up(a));face(basalt,tip,b,up(b),up(tip));face(masonry,up(a),up(b),up(tip));
            }
          }
        }
        for(let j=0;j<5;j++)for(const [x,w] of [[-.319,.229],[0,.399],[.319,.229]])
            box(x,-.10+.05*j,.202,w,.049,.049,j%2?masonry:rock);
        box(0,0,.246,1.465,.231,.038,rock);
        for(const end of [-1,1]){
          // Retaining walls flare into solid sloping shoulders on both banks.
          box(end*.67,0,-.043,.22,.259,.298,basalt,.93);
          for(const side of [-1,1]){
            box(end*.689,.122*side,.18,.122,.051,.117,rock);
            box(end*.689,.122*side,.297,.128,.057,.037,masonry);
          }
          const section=(u,side,w,z)=>[end*u,side*w,z];
          const n=small?11:23;
          for(let j=0;j<n;j++){
            const a=.73+j*.76/n,b=.73+(j+1)*.76/n;
            const z=roadHeight(a),h=roadHeight(b);
            const w=.108+.041*smooth((a-.74)/.51);
            const W=.108+.041*smooth((b-.74)/.51);
            const p=side=>section(a,side,w,z),q=side=>section(b,side,W,h);
            face(j%4?rock:masonry,p(-1),q(-1),q(1),p(1));
            for(const side of [-1,1]){
              face(basalt,p(side),q(side),section(b,side,W,.045),section(a,side,w,.045));
              face(moss,section(a,side,w,z-.008),section(b,side,W,h-.008),
                section(b,side,W+.169,h-.108),section(a,side,w+.169,z-.108));
              if(j<9&&!small)box(end*(a+b)*.5,side*w,z-.026,.035,.021,.047,rock);
            }
          }
        }
        for(let j=0;j<30;j++)box(-.703+.0485*j,0,.281,.047,.18,.005,j%3?rock:masonry);
        // Tapered stone arches leave the water visible between the piers.
        for(const [x,r] of [[0,.157],[-.309,.069],[.309,.069]]){
          const n=small?7:15;
          const pt=(j,side,d)=>[x+(r+d)*cos(PI*j/n),side*.121,.205-.65*r+.65*(r+d)*sin(PI*j/n)];
          for(let j=0;j<n;j++){
            const d=.024+(j===(n>>1)?.01:0);
            for(const side of [-1,1]){
              face(j%3?rock:masonry,pt(j,side,0),pt(j+1,side,0),pt(j+1,side,d),pt(j,side,d));
              const a=pt(j,side,d),b=pt(j+1,side,d);
              face(basalt,a,b,[b[0],b[1],.246],[a[0],a[1],.246]);
            }
            face(slate,pt(j,-1,0),pt(j+1,-1,0),pt(j+1,1,0),pt(j,1,0));
          }
        }
        for(const s of [-1,1]){
          box(0,s*.103,.259,1.46,.036,.042,basalt);
          for(let j=0;j<19;j++){
            const x=-.685+.076*j;
            box(x,.106*s,.297,.075,.042,.016+.005*rand(),j%4?masonry:rock,.97);
            if(!small)for(let n=0;n<2;n++)box(x+.021*(n%2),.122*s,.258+.021*n,.072,.011,.021,j%3?rock:slate);
          }

        }
      });
      walkways.push([deck,indices.length]);
      phase(.28,.71);
      crag(.48,.326,-.08,.349,.314,.47,basalt,moss,14);
      crag(.595,.22,.005,.282,.244,.424,rock,moss,12);
      for(let j=0;j<8;j++)box(.531,.00+j*.031,.257+j*.021,.139,.037,.023,masonry);
      // Remnant of a hall, narrow unglazed lancets and missing courses silhouetted against dusk.
      place(.518,.332,.08,()=>{
        phase(.42,.987);
        box(0,0,.36,.44,.365,.102,basalt,.936);
        for(let k=0;k<4;k++)place(0,0,k*PI/2,()=>{
          const w=k%2?.34:.402,d=k%2?.184:.154,base=.452,high=k===2?.323:.445;
          box(0,-d,base,w,.038,.094,rock);
          for(let j=0;j<3;j++){
            const x=(j-1)*w*.322, b=w*.201;
            if(k===2&&j===1)continue;
            for(const s of [-1,1])box(x+s*w*.133,-d,base+.074,w*.062,.044,.21,masonry);
            arch(x,-d,.551,b,.161,.042,.011,rock);
            box(x,-d,.746,w*.33,.041,high-.277+.01*(j%2),masonry);
            for(let t=0;t<3;t++)box(x+(t-1)*w*.103,-d,base+high,.041,.041,.022+rand()*.078,rock);
          }
          if(k!==2){
            box(0,-d,.813,w+.012,.052,.025,rock);
            box(0,-d,.877,w+.005,.051,.018,slate);
          }
          for(const s of [-1,1]){
            box(w*.442*s,-d,.442,.052,.077,.45,rock,.72);
            box(w*.442*s,-d,.429,.079,.102,.14,basalt,.77);
          }
        });
        phase(.61,1.26);
        const tx=.155,ty=.112;
        box(tx,ty,.43,.159,.143,.613,rock,.94);
        for(let j=0;j<8;j++) {
          const u=j/7,wallH=.71-u*.38+(j%2)*.027+rand()*.035;
          const x=-.187-j*.035,y=.012+.18*u;
          crag(x,y,-.063,.106,.112,.403-.053*u,basalt,moss,9);
          box(x,y,.266,.054,.086,wallH-.266,rock,.93);
          box(x,y,wallH,.051,.076,.014+rand()*.026,masonry);
          if(j%3===0)box(x,y-.045,.28,.022,.035,wallH-.318,basalt,.7);
        }
        for(let j=0;j<4;j++)place(tx,ty,PI*.5*j,()=>{
          for(let n=0;n<2;n++){
            box(0,-.073,.894-n*.197,.015,.006,.076,black);
            box(0,-.076,.889-n*.197,.029,.014,.007,masonry);
          }
          box(0,-.078,1.037,.174,.026,.027,basalt);
          for(let n=0;n<3;n++)box((n-1)*.068,-.076,1.056,.038,.034,.041+.022*rand(),masonry);
        });
        phase(.74,1.4);
        disk(tx,ty,1.029,.006,.325,iron,8);
        for(let j=0;j<18;j++){
          const side=(u,v)=>[tx-.366*u+.104*Math.pow(u,6)*sin(v*PI),ty+.021*sin(9*u),1.339-.053*u-.015*sin(5*u)-v*(.126-.014*u-.019*u*u)+.018*sin(9*u)*u];
          const u=j/18,v=(j+1)/18;
          for(let a=0;a<4;a++)face(cloth,side(u,a/4),side(u,(a+1)/4),side(v,(a+1)/4),side(v,a/4));
        }
      });
      phase(.42,.88);
      for(let j=0;j<19;j++){
        const x=-.839+.012*j,y=.57-.031*j;
        const h=.438+.052*sin(8*y)+.029*rand();
        box(x,y,.176,.102,.041,h-.176,rock,.9);
        if(j%3!==0)box(x,y,h,.099,.039,.016+.049*rand(),basalt);
      }
      for(const s of [-1,1]){
        for(let j=0;j<9;j++){
          const x=s*(.775+.079*j),y=-.203-.055*x;
          for(const k of [-1,1]){
            const h=roadHeight(x)-.035-rand()*.049;
            crag(x,y+k*(.211+rand()*.056),-.065,.102,.097,h+.065,basalt,moss,7);
          }
        }
        for(const k of [-1,1])grove(s*1.27,-.203-.07*s+k*.28,.098,.31,3,.128);
      }
      for(const side of [-1,1]){
        // Trees frame the path on both banks.
        for(let j=0;j<3;j++){
          const x=side*(1.275+.102*j),y=-.203-.055*x-.19;
          grove(x,y,.035,.295+.045*j,2,.135);
        }
      }
      for(let j=0;j<10;j++){
        const x=.713+.155*rand(),y=.05-.07*j;
        if(abs(y+.203+.055*x)>.19)grove(x,y,.038,.149+.09*rand(),1,.117);
      }
      for(let j=0;j<5;j++)grove(-.793+.103*j,.19+.047*j,.076,.28+rand()*.22,4,.242);
    }


    // Caerleon. A conjectural pageant inside the oval. Local x runs along the long axis.
    function usk(){
      bank(basalt,moss,(x,y,r,k)=>.094+.026*sin(3*x+4*y)+.016*sin(8*y-5*x)+.032*y-.108*smooth((r-.89)/.43));
      for(let i=0;i<36;i++){
        const a=tau*i/36,x=1.013*sin(a),y=-.786*cos(a);
        if(abs(x)<.334&&y<0)continue;
        crag(x,y,-.062,.119+.071*rand(),.116+.047*rand(),.162+.044*rand(),basalt,moss,8);
        if(i%3===1)grove(x,y,.063,.154+.06*rand(),2,.071);
      }
      for(let s of [-1,1]){
        for(let i=0;i<10;i++){
          const a=(.225+i*.246)*s, x=1.066*sin(a),y=-.941*cos(a);
          if(abs(x)<.335)continue;
          crag(x,y,-.049,.121,.108,.132+.11*max(0,y)+.034*rand(),rock,moss,7);
          if(abs(x)>.41&&y>-.58)grove(x,y,.073,.237+.15*rand(),2,.098);
        }
      }
    }
    function caerleon(){
      // All free edges stream toward local -X, independent of the arcade bearing.
      const flagYaw=PI;
      const ellipse=(a,r,z)=>[1.107*r*sin(a),-.847*r*cos(a),z];
      const band=(i,j,u,v,b,h,m,steps)=>{const P=ellipse;
        for(let k=0;k<steps;k++){
          const a=i+(j-i)*k/steps,t=i+(j-i)*(k+1)/steps;
          face(m,P(a,u,h),P(a,v,h),P(t,v,h),P(t,u,h));
          face(m,P(a,v,b),P(t,v,b),P(t,v,h),P(a,v,h));
          if(u>0)face(m,P(a,u,b),P(a,u,h),P(t,u,h),P(t,u,b));
        }
        for(let a of [i,j])face(m,P(a,u,b),P(a,v,b),P(a,v,h),P(a,u,h));
      };
      phase(.074,.23);
      band(0,tau,0,.941,-.026,.161,sand,small?48:98);
      // Flagstones and gilded inlay ring the central medallion.
      for(let k=0;k<4;k++)band(0,tau,.25+.072*k,.25+.072*k+.004,.160,.162,masonry,66);
      disk(0,0,.161,.273,.004,pearl,48);
      ring(.261,.165,.012,.004,brass,52);
      ring(.218,.165,.005,.004,brass,52);
      for(let j=0;j<16;j++)place(0,0,j*PI/8,()=>{
        const R=j%2?.121:.208;
        face(brass,[0,R,.169],[-.027,.064,.169],[0,.022,.169]);
        face(gilt,[0,R,.169],[.027,.064,.169],[0,.022,.169]);
      });
      // The floor runner is pinned to the stone. Only free-hanging fabric uses cloth (wind).
      const carpet=ruby;
      const runner=(front,back,top,w)=>{
        const y=(back+front)*.5,d=back-front;
        box(0,y,top-.005,w,d,.005,carpet);
        for(const s of [-1,1])box(s*(w*.5-.012),y,top-.001,.004,d,.002,gilt);
      };
      runner(-.802,-.251,.168,.236);
      for(let j=0;j<7;j++){
        const front=-1.117+j*.045,top=.030+.023*j;
        box(0,-1.091+j*.045,.002,.378,.046,.023*(j+1),masonry);
        runner(front,front+.045,top,.236);
        box(0,front+.002,top-.025,.236,.004,.025,carpet);
        for(let s of [-1,1])box(.19*s,-1.091+j*.045,.001,.036,.045,.06+.023*j,masonry);
      }
      const drape=(x,y,z,w,h,mat=cloth)=>{
        const edge=(u,v)=>[x+(u-.5)*w,y-.011*sin(tau*4*u)-.014*v-.009*sin(5*v+3*u),z-h*v+.031*abs(2*u-1)*v];
        let count=small?5:16;
        for(let j=0;j<count;j++)for(let v of [0,.92]){
          let u=j/count,t=(j+1)/count,l=v===0?.92:1;
          face(v===0?mat:gilt,edge(u,v),edge(u,l),edge(t,l),edge(t,v));
        }
      };
      const swag=(x,y,z,w,h)=>{
        const p=(u,v)=>[x+(u-.5)*w,y-.014*sin(PI*u)-.008*v,z-h*(sin(PI*u)*.79+.22*v)];
        for(let j=0;j<12;j++)for(let r of [0,.895]){
          const a=j/12,b=(j+1)/12,t=r===0?.895:1;
          face(r===0?cloth:gilt,p(a,r),p(a,t),p(b,t),p(b,r));
        }
      };
      // Tiered seating with four entrances. The front rows are low for a clear sight line.
      for(let i=0;i<24;i++){
        let a=(i+.5)*tau/24,front=cos(a)>.53;
        if(i===0||i===23||i===11||i===12)continue;
        phase(.1+.128*(1-cos(a)),.64);
        let r0=a-PI/24,r1=a+PI/24;
        const n=front?3:6;
        for(let j=0;j<n;j++){
          let r=.444+j*.061,b=.18+j*.046;
          band(r0+.003,r1-.003,r,r+.064,.114,b,masonry,small?2:4);
          band(r0+.005,r1-.005,r+.006,r+.064,b,b+.013,j%3?rock:pearl,small?2:4);
        }
        band(r0,r1,front?.619:.796,.915,.093,front?.274:.443,basalt,3);
        band(r0,r1,front?.623:.793,.923,front?.274:.443,front?.294:.471,pearl,3);
        const u=ellipse(a,.847,0),half=PI/24;
        const yaw=Math.atan2(.847*sin(a),1.107*cos(a)),w=2*.847*sin(half)*hypot(1.107*cos(a),.847*sin(a));
        if(front){
          place(u[0],u[1],yaw,()=>{box(0,-.043,.153,w,.042,.105,rock);box(0,-.052,.25,w,.06,.027,masonry)});
          continue;
        }
        if(abs(a-PI)<.59)continue;
        place(u[0],u[1],yaw,()=>{
          phase(.32+.067*(i%3),.933);
          const H=.47;
          arch(0,0,H,w*.737,.159,.076,.027,masonry);
          box(0,0,H+.16+w*.361,w+.004,.095,.043,masonry);
          box(0,0,H+.19+w*.361,w+.006,.115,.016,pearl);
          box(w*.46,0,H-.019,.042,.114,.237,masonry);
          box(w*.46,0,H+.179,.058,.134,.032,pearl);
          for(let s of [-1,1]){
            box(0,s*.056,H+.183+w*.361,w,.011,.01,brass);
            if(s>0)swag(0,.065,H+.185+w*.36,w*.951,.066);
            else swag(0,-.055,H+.185+w*.36,w*.951,.066);
          }
          if(i%2===0){
            drape(w*.441,-.072,.717,.086,.235);
            drape(w*.441,.085,.707,.08,.215);
            place(w*.404,0,flagYaw-yaw,()=>banner(0,0,.75,.14+.04*rand(),cloth));
          }
          for(let j=0;j<4;j++){
            let X=w*(j-1.5)*.25,Y=-.085;
            box(X,Y,.317,w*.243,.023,.048,rock);
          }
        });
      }
      // A raised royal chair. Draperies wrap the canopy; the view axis stays open.
      phase(.42,1.176); // Preserve the original lift of the canopy after removing its poles.
      // Fit all nine folds between the medallion and the face of the dais.
      const run=.0265,rise=(.48-.159)/9;
      for(let j=0;j<9;j++){
        const front=.066+run*j,base=.164+rise*j;
        box(0,front+.003+run*.5,.159,.494,run+.001,rise*(j+1)-.0005,pearl);
        runner(front,front+run,base+rise,.226);
        box(0,front+.002,base-.002,.226,.004,rise+.002,carpet);
        for(const s of [-1,1])box(.101*s,front,base-.001,.004,.002,rise+.002,gilt);
      }
      box(0,.523,.132,.784,.484,.319,masonry,.975);
      box(0,.53,.448,.805,.497,.032,pearl);
      runner(.066+run*9,.601,.485,.226);
      for(let s of [-1,1]){
        for(let j=0;j<3;j++){
          let a=s*(.34+.206*j),x=.913*sin(a),y=-.735*cos(a);
          place(x,y,a,()=>{
            box(0,0,.255,.11,.112,.085,masonry,.91);
            box(0,0,.337,.127,.124,.012,gilt);
            disk(0,0,.349,.039,.061,brass,10,.065);
            disk(0,0,.406,.07,.012,pearl,12);
            for(let k=0;k<(small?4:15);k++){
              let X=.06*sin(k*2.4)*Math.sqrt(k/15),Y=.06*cos(k*2.4)*Math.sqrt(k/15),h=.014+.036*rand();
              crag(X,Y,.41,.021,.019,h,leaf,k%3?ruby:leaf,5)
            }
          });
        }
        for(let i=0;i<3;i++){
          let a=s*(.35+.249*i);
          place(.994*sin(a),-.776*cos(a),Math.atan2(.847*sin(a),1.107*cos(a)),()=>swag(0,-.021,.286,.225,.084));
        }
      }
      for(const s of [-1,1]){
        for(let i=0;i<3;i++){
          const x=s*(.263+i*.135);
          box(x,.516,.198,.109,.408,.276,rock);
          box(x,.516,.474,.125,.426,.026,pearl);
          for(const y of [.344,.695])column(x,y,.495,.024,.436);
          if(i===2)for(let j=0;j<2;j++)column(x,.462+.12*j,.495,.018,.436);
        }
        drape(s*.407,.302,.938,.155,.367);
        drape(s*.273,.301,.946,.064,.416);
        for(let j=0;j<4;j++){
          box(s*.264,.064+.062*j,.16,.041,.068,.055+j*.058,masonry);
          box(s*.264,.064+.062*j,.211+j*.058,.05,.069,.011,gilt);
        }
        disk(s*.267,.249,.405,.037,.064,brass,12,.017);
        disk(s*.267,.249,.468,.034,.021,gilt,12);
        finial(s*.267,.249,.486,.066);
        arch(s*.239,.678,.489,.11,.256,.079,.022,masonry);
        arch(s*.409,.678,.489,.11,.256,.079,.022,masonry);
      }
      arch(0,.675,.479,.332,.233,.081,.03,pearl);
      box(0,.637,.485,.23,.045,.301,brass,.89);
      box(0,.606,.493,.194,.033,.272,enamel,.91);
      for(let i=0;i<9;i++){
        const a=i*PI/4.5;box(.039*sin(a),.584,.68+.044*cos(a),.011,.012,.014,gilt);
      }
      for(let s of [-1,1])box(s*.079,.585,.605,.005,.01,.151,brass);
      box(0,.563,.483,.222,.141,.085,brass);
      box(0,.559,.566,.24,.15,.027,cloth);
      for(let s of [-1,1]){
        box(.109*s,.545,.569,.025,.137,.072,gilt);
        finial(.092*s,.619,.77,.061);
      }
      phase(.64,1.167);
      box(0,.525,.919,1.134,.452,.043,masonry);
      box(0,.525,.955,1.174,.483,.02,gilt);
      swag(0,.311,.952,.5,.115);
      for(let s of [-1,1]){
        ridge(s*.407,.523,.972,.374,.5,.093,copper,masonry);
        box(s*.409,.279,.935,.371,.034,.023,brass);
      }
      ridge(0,.528,.974,.684,.556,.192,slate,pearl);
      for(const s of [-1,1])for(let i=0;i<20;i++){
        const x=(i+.5)/20;
        box(s*.34*x,.246,1.149-x*.191,.022,.025,.024,gilt);
      }
      for(let j=0;j<9;j++)box((j-4)*.046,.24,1.012,.014,.018,.092-.016*abs(j-4),brass);
      place(0,.228,0,()=>{for(let j=0;j<12;j++)face(gilt,[0,.005,1.057],[.061*cos(j*tau/12),0,1.057+.061*sin(j*tau/12)],[.061*cos((j+1)*tau/12),0,1.057+.061*sin((j+1)*tau/12)])});
    }

    function foundation(){
      phase(0,.18);
      ({7:underworld,6:forum,4:jungle,8:delta,5:headland,1:floe,9:ramparts,10:highland,11:lotusPond,12:camelBanks,13:usk})[id]();
    }
    function stair(x,y,z,w,run,rise,n,m=pearl){
      n=small?max(4,n>>1):n;
      for(let i=0;i<n;i++){
        box(x,y+run*(i+.5)/n,z,w,run/n+.001,rise*(i+1)/n,m);
      }
      for(const s of [-1,1]){
        const X=x+s*w*.51;
        for(let k=0;k<4;k++)box(X,y+run*(k+.5)/4,z,.022,run*.25+.002,rise*(k+1)/4+.014,brass);
      }
    }
    function column(x,y,z,r,h,m=pearl){
      if(small)return disk(x,y,z,r,h,m,10);
      lathe(x,y,z,[[r*1.38,0],[r*1.38,.053*h],[r*1.14,.073*h],[r*1.14,.099*h,brass],
        [r,.113*h],[r*.84,.849*h],[r*1.02,.87*h],[r*1.02,.895*h,brass],
        [r*1.34,.942*h],[r*1.34,h,id===5?pearl:gilt],[0,h,m]],m,r>.022?20:12);
      if(r>.018){
        const pt=(j,k)=>{
          const a=tau*j/32,R=r*(j%2?.978:1.055)*(1.-k*.16);
          return [x+R*cos(a),y+R*sin(a),z+h*(.113+k*.733)];
        };
        for(let j=0;j<32;j++)face(m,pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1));
        box(x,y,z+h-.012,r*2.74,r*2.74,.014,pearl);
      }
    }
    function finial(x,y,z,h){
      lathe(x,y,z,[[.014,0],[.012,h*.32],[.023,h*.39],[.003,h*.81],[0,h]],gilt,8);
    }
    function banner(x,y,z,h,m=enamel){
      disk(x,y,z,.005,h,brass,6);
      finial(x,y,z+h,.035);
      for(let i=0;i<6;i++){
        const k=i/6,t=(i+1)/6;
        const p=(b,d)=>[x+h*.92*b,y+.021*sin(7*b),z+h*(.95-.15*b-d*(.46-.1*b))];
        face(m===ruby||m===cloth?cloth:enamel,p(k,0),p(k,1),p(t,1),p(t,0));
      }
    }
    function battlement(x,y,z,w,d,h,m=rock){
      box(x,y,z,w,d,h,m,.96);
      box(x,y,z+h-.018,w+.017,d+.022,.026,brass);
      if(!small){
        const count=max(3,Math.round(w/.046));
        for(const s of [-1,1]){
          for(let i=0;i<count;i++){
            const X=x+w*((i+.5)/count-.5);
            box(X,y+s*(d-.022)*.5,z+h,.024,.026,.036,m);
            if(id!==10&&i%2===0)box(X,y+s*d*.494,z+.53*h,.009,.009,.04,black);
          }
        }
      }
    }
    function leafFan(x,y,z,r,h,n){
      const spin=tau*rand();
      for(let i=0;i<n;i++){
        const a=spin+i*2.399963,l=r*(.41+.692*rand()),w=l*(.079+.145*rand());
        const u=cos(a),v=sin(a),rise=(rand()-.17)*h;
        const tip=[x+l*u,y+l*v,z+rise];
        const mid=[x+.49*l*u,y+.49*l*v,z+.53*rise+.177*h];
        const m=rand()<.78?leaf:moss;
        for(const s of [-1,1]){
          const flank=[mid[0]+w*s*v,mid[1]-w*s*u,mid[2]-.127*h];
          face(m,[x,y,z],flank,tip,mid);
        }
      }
    }
    function vine(x,y,z,h){
      let px=x,py=y;
      for(let i=1;i<=9;i++){
        const q=x+.011*sin(i*.62),r=y-.006*i;
        const a=z-h*(i-1)/9,b=z-h*i/9;
        face(moss,[px,py,a],[px+.003,py,a],[q+.003,r,b],[q,r,b]);
        const k=i%2?.019:-.019;
        face(leaf,[q,r,b],[q+k*.39,r+.007,b],[q+k,r-.006,b-.015],[q+k*.41,r-.011,b-.011]);
        px=q;py=r;
      }
    }
    function cypress(x,y,z,h){
      disk(x,y,z-.049,h*.043,h*.832,timber,5,.003);
      for(let i=0;i<11;i++){
        const t=i/11,r=h*(.068+.051*sin(t*3.14))*(1.-t*t);
        leafFan(x,y,z+h*(.147+.78*t),r,h*.19,8);
      }
    }
    function grove(x,y,r,h,n,foot=.106){
      if(small)return;
      for(let j=0;j<n;j++){
        const a=rand()*tau,l=r*Math.sqrt(rand()),v=h*(.421+.81*rand());
        const X=x+l*cos(a),Y=y+l*sin(a);
        disk(X,Y,foot-.071,v*.041,.838*v+.071,timber,5,v*.009);
        if(id===4||id===11||id===12||id===13){
          for(let i=0;i<7;i++){
            const theta=tau*i*.381+a,L=v*.226*(1.-i*.098);
            const dx=cos(theta)*L,dy=sin(theta)*L,Z=foot+v*(.493+.066*i);
            const tx=X+dx,ty=Y+dy;
            face(timber,[X,Y,Z-.11*v],[X,Y,Z-.17*v],[tx,ty,Z]);
            leafFan(tx,ty,Z,v*.234,v*.156,10);
            leafFan(tx+.098*v,ty,Z+.022,v*.121,v*.089,5);
            if(i===3&&j%3===0)vine(tx,ty,Z,.315*v);
          }
        }else{
          // Branch fans with a broken, upward-reaching crown and dropped tips.
          const layers=n>8?6:8;
          for(let i=0;i<layers;i++){
            const t=i/layers,Z=foot+v*(.112+.854*t),w=v*(.249-.219*t);
            for(let k=0;k<6;k++){
              const theta=a+k*1.04719755+2.391*i,dx=cos(theta),dy=sin(theta);
              const len=w*(.542+.682*rand());
              const p=(d,b,z)=>[X+len*(d*dx-b*dy),Y+len*(d*dy+b*dx),Z+v*z];
              const crown=p(.36,0,.083),tip=p(1,0,.039);
              for(const s of [-1,1]){
                const side=p(.51,s*.32,-.013+.048*rand());
                face(k%4?leaf:moss,p(0,0,.16),crown,tip,side);
                face(leaf,crown,p(.74,s*.18,.021),p(.822,s*.297,.091));
              }
            }
          }
        }
      }
    }
    function sevenGates(){
      // A processional stair cuts across seven receding terraces. Broad
      // buttresses, recessed bays and a parapet break the skyline at each level.
      for(let i=0;i<7;i++){
        const w=1.031-.108*i,back=.464-i*.008,front=-.394+i*.091;
        const z=.107+.089*i,span=back-front,mid=(front+back)*.5;
        phase(.145+i*.086,z+.121);
        box(0,mid,z,w,span,.09,basalt,.96);
        box(0,mid,z+.081,w*.99,span*.99,.009,masonry);
        if(!small){
          for(const s of [-1,1]){
            const bays=Math.ceil(w*4.1);
            for(let j=0;j<bays;j++){
              const x=s*(.103+(.5*w-.126)*(j+.52)/bays);
              box(x,front+.005,z,.046,.033,.081,masonry,.8);
              box(x,front-.011,z+.014,.015,.005,.053,slate);
              box(x,back-.005,z,.05,.032,.08,masonry,.78);
            }
            const n=Math.ceil(span/.073);
            for(let j=0;j<n;j++){
              const y=front+(j+.5)*span/n;
              box(s*(w*.5-.006),y,z,.039,.026,.081,masonry,.67);
              if(j%3===0)box(s*(w*.5-.01),y,z+.082,.023,.032,.021,rock);
            }
          }
        }
        const path=indices.length;
        if(i<6){
          // Each actual gate sits across the path. The two pylons carry
          // the lintel, with a visible opening for the path to continue.
          for(const s of [-1,1]){
            const x=s*.079;
            box(x,front-.026,z+.045,.054,.078,.143,masonry,.92);
            box(x,front-.026,z+.177,.062,.082,.013,bronze);
            const lamp=braziers[i+6];
            const wick=indices.length;
            disk(x,lamp.y,lamp.z-.017,.016,.017,brass,8,.025);
            lathe(x,lamp.y,lamp.z,[[.009,0],[.013,.01],[.007,.026],[0,.052]],aqua,8);
            if(i>=2)walkways.push([wick,indices.length]);
            if(!small){
              box(x,front-.063,z+.069,.035,.008,.093,enamel);
              for(let k=-1;k<=1;k++)box(x+.013*k,front-.066,z+.182,.007,.014,.023,rock);
            }
          }
          box(0,front-.034,z+.159,.201,.052,.019,slate);
          box(0,front-.035,z+.174,.211,.058,.006,brass);
        }
        stair(0,front-.091,z,.111,.092,.089,9,masonry);
        // Keep the centre of the monument available for the information
        // sheet. Higher terraces respond only on the flames themselves.
        if(i<2)walkways.push([path,indices.length]);
      }
      phase(.9,1.18);
      const summit=.73;
      box(0,.286,summit,.256,.105,.218,basalt);
      for(const s of [-1,1]){
        box(s*.032,.203,summit,.059,.024,.247,iron);
        box(s*.127,.284,summit,.143,.196,.327,masonry,.91);
        box(s*.127,.286,1.034,.151,.207,.016,bronze);
        box(s*.127,.286,1.049,.154,.212,.014,slate);
        box(s*.127,.29,1.062,.109,.167,.026,basalt);
        box(s*.127,.183,.763,.108,.013,.232,basalt);
        for(let k=-2;k<=2;k++){
          const x=s*(.127+.024*k);
          box(x,.192,1.063,.017,.023,.023+(.01*(k%2===0)),masonry);
          if(small)continue;
          box(x,.173,.769,.009,.014,.222,k%2?masonry:bronze);
          for(let j=0;j<6;j++)box(x,.162,.78+j*.036,.006,.009,.008,enamel,.6);
        }
        if(!small)for(let j=0;j<5;j++){
          const y=.207+j*.038;
          box(s*.193,y,.743,.021,.014,.26,rock,.88);
          box(s*.191,y,1.063,.019,.014,.034,slate);
        }
      }
      box(0,.223,.958,.188,.078,.052,slate);
      box(0,.223,1.006,.212,.091,.01,brass);
      box(0,.198,.733,.009,.018,.222,aqua);
      if(!small)medallion(0,.174,.982,.032,brass,enamel,10);
      for(const s of [-1,1]){
        phase(.47,.63);
        // Side shrines echo the more distant tower gates.
        box(s*.435,.063,.101,.152,.497,.284,masonry,.927);
        box(s*.435,.063,.377,.159,.495,.022,slate);
        box(s*.434,.156,.398,.137,.191,.081,basalt,.89);
        for(let i=0;i<5;i++){
          const y=.245-.091*i;
          box(s*.513,y,.108,.045,.034,.263,rock,.63);
          if(!small)box(s*.525,y,.389,.031,.039,.023,masonry);
        }
        for(let i=0;i<3;i++){
          phase(.23+i*.12,.59);
          const x=s*(.226+.124*i),y=-.429;
          box(x,y,.108,.116,.148,.175,rock,.89);
          box(x,y,.279,.118,.143,.012,bronze);
          box(x,y,.291,.12,.143,.015,slate);
          if(!small){
            box(x,y-.071,.124,.082,.013,.13,basalt);
            box(x,y-.083,.14,.049,.019,.106,masonry,.63);
            for(let j=0;j<5;j++)box(x,y-.092,.146+j*.021,.047-.002*j,.014,.006,bronze);
            for(const t of [-1,1])box(x+t*.043,y-.076,.111,.013,.017,.153,masonry,.82);
          }
          const bowl=indices.length;
          lathe(x,y,.305,[[.033,0],[.019,.016],[.045,.037],[.045,.042,brass],[0,.039,iron]],bronze,14);
          for(let j=0;j<(small?1:4);j++){
            const dx=(j-1.5)*.009;
            lathe(x+dx,y,.344,[[.006,0],[.009,.011],[.004,.024],[0,.043+.014*cos(j*4)]],aqua,7);
          }
          walkways.push([bowl,indices.length]);
        }
      }
      phase(.18,.271);
      const approach=indices.length;
      stair(0,-.68,.098,.179,.195,.015,10,masonry);
      walkways.push([approach,indices.length]);
    }
    // Small articulated details are designed to read as shadow gaps and
    // edges at normal viewing distance, without a texture on a billboard.
    function medallion(x,y,z,r,frame,body,count){
      const p=(i,k,d=0)=>[x+r*k*cos(tau*i/count),y+r*d,z+r*k*sin(tau*i/count)];
      for(let i=0;i<count;i++){
        face(frame,p(i,1),p(i+1,1),p(i+1,.76,-.17),p(i,.76,-.17));
        face(body,p(i,.76,-.17),p(i+1,.76,-.17),p(0,0,-.28));
      }
    }
    // Continuous stone or slate gable with closed ends and a raised crest.
    function ridge(x,y,z,w,d,h,roof,wall){
      const L=x-w*.5,R=x+w*.5,F=y-d*.5,B=y+d*.5;
      for(const X of [L,R])face(roof,[X,F,z],[X,B,z],[x,B,z+h],[x,F,z+h]);
      for(const Y of [F,B])face(wall,[L,Y,z],[R,Y,z],[x,Y,z+h]);
      if(!small){
        box(x,y,z+h-.005,min(.018,w*.16),d+.013,.01,roof);
        for(const X of [L,R])box(X,y,z-.006,.009,d,.012,timber);
      }
    }
    function rotunda(){
      phase(.17,.26);
      lathe(0,0,.102,[[.539,0],[.539,.026],[.511,.026],[.509,.051],[.484,.051],
        [.484,.085],[.462,.085],[.462,.097],[0,.097]],masonry,84);
      phase(.345,.55);
      disk(0,0,.196,.35,.324,masonry,72);
      around(28,.419,i=>{
        column(0,0,.198,.019,.284,pearl);
        if(!small){
          box(0,0,.471,.068,.071,.019,pearl);
          box(0,0,.468,.045,.046,.008,brass);
        }
        place(.04,.071,0,()=>{
          box(0,0,.211,.043,.021,.198,i%3?black:windowGlass);
          if(!small){
            arch(0,0,.209,.048,.174,.026,.009,pearl);
            box(0,-.013,.29,.044,.006,.008,bronze);
            box(0,-.012,.22,.007,.007,.181,bronze);
          }
        });
      });
      lathe(0,0,.48,[[.455,0],[.46,.011],[.445,.016],[.445,.044],
        [.467,.047],[.467,.055],[.451,.06],[.451,.068],[.471,.072],[.471,.081],[0,.081]],pearl,84);
      if(!small)around(84,.448,j=>box(0,0,.495,.016,.011,.024,j%4?bronze:ruby));
      phase(.56,.794);
      disk(0,0,.56,.339,.168,rock,72);
      around(24,.349,i=>{
        column(0,0,.56,.009,.15);
        place(.043,.012,0,()=>{
          box(0,0,.578,.039,.019,.096,i%3?black:lamp);
          if(!small){
            arch(0,-.012,.577,.042,.074,.017,.012,masonry);
            box(0,-.011,.579,.007,.011,.09,brass);
          }
        });
      });
      lathe(0,0,.702,[[.369,0],[.369,.019],[.38,.023,brass],[.38,.034],[.365,.041],[0,.041]],pearl,84);
      phase(.76,1.15);
      const count=small?8:21;
      const dome=Array.from({length:count+1},(_,j)=>[.362*cos(1.427*j/count),.304*sin(1.427*j/count)]);
      lathe(0,0,.742,dome,domeMetal,112);
      if(!small)around(24,0,()=>{
        for(let j=1;j<dome.length;j++){
          const [r,z]=dome[j-1],[R,Z]=dome[j];
          for(const s of [-1,1])face(s>0?brass:gilt,[.006*s,-r,.742+z],[0,-r-.005,.75+z],[0,-R-.005,.75+Z],[.006*s,-R,.742+Z]);
        }
      });
      phase(.94,1.35);
      lathe(0,0,1.033,[[.082,0],[.085,.011],[.078,.024],[.074,.031],[.051,.033],
        [.051,.108,bronze],[.074,.113],[.074,.119],[.062,.123],[.055,.139],[.038,.155],[0,.164]],domeMetal,32);
      if(!small)around(10,.059,()=>disk(0,0,1.065,.006,.079,pearl,7));
      finial(0,0,1.192,.079);
      // Open portico, sculpted triangular pediment and ceremonial draperies.
      phase(.32,.69);
      stair(0,-.719,.107,.285,.241,.094,13,masonry);
      box(0,-.469,.109,.452,.177,.091,masonry);
      for(let i=-3;i<=3;i++){
        if(i===0)continue;
        const x=i*.069;
        column(x,-.536,.199,.019,.264,pearl);
        if(abs(i)===3)column(x,-.445,.198,.019,.265,pearl);
      }
      box(0,-.486,.46,.485,.191,.036,pearl);
      box(0,-.486,.495,.504,.199,.012,brass);
      ridge(0,-.486,.506,.498,.218,.094,copper,masonry);
      medallion(0,-.596,.542,.028,brass,domeMetal,small?10:18);
      if(!small){
        for(let j=-10;j<=10;j++)box(j*.022,-.583,.463,.009,.014,.022,rock);
        for(const s of [-1,1])place(.145*s,-.553,0,()=>{
          for(let i=0;i<18;i++){
            const p=(k,t)=>[.103*(k/18-.5)+.022*s*t,.011*sin(k*1.49)+t*.011,.461-t*(.219+.013*cos(.8*k))];
            face(cloth,p(i,0),p(i+1,0),p(i+1,1),p(i,1));
          }
          box(0,0,.461,.12,.015,.009,brass);
        });
      }
      for(const s of [-1,1]){
        phase(.4,.665);
        // A pair of smaller vaulted basilicas rather than identical houses.
        place(s*.466,.199,0,()=>{
          box(0,.029,.108,.212,.287,.178,masonry);
          disk(0,-.038,.267,.116,.074,pearl,28);
          lathe(0,-.038,.338,[[.124,0],[.116,.019],[.107,.052],[.078,.079],
            [.05,.095],[0,.106]],copper,32);
          if(!small){
            for(let j=-1;j<=1;j++)box(j*.059,-.116,.152,.034,.007,.09,black);
            for(let j=-1;j<=1;j++)column(.084*j,-.133,.109,.012,.173);
            box(0,-.132,.274,.221,.046,.024,pearl);
          }
        });
        for(let j=0;j<5;j++){
          const a=s*(.728+j*.151),r=.573;
          place(sin(a)*r,-cos(a)*r,a,()=>{
            const h=.11+.028*sin(1.24*j);
            box(0,0,.109,.102,.112,h,masonry);
            ridge(0,0,.107+h,.113,.124,.036,ruby,masonry);
            if(!small)for(const X of [-.024,0,.024])box(X,-.056,.136,.012,.007,.042,j%2?iron:lamp);
          });
        }
      }
    }
    function rainTemple(){
      phase(.137,.448);
      grove(-.484,.052,.139,.315,22);
      grove(.495,.092,.154,.372,24);
      for(let i=0;i<6;i++){
        const w=.91-.083*i,z=.108+i*.094,d=.847-.082*i;
        phase(.22+.078*i,z+.142);
        box(0,.04,z,w,d,.089,masonry,.93);
        box(0,.04,z+.081,w*.968,d*.967,.013,rock);
        for(const s of [-1,1]){
          const X=s*(w*.48-.03),Y=.04-.469*d;
          box(X,Y,z,.082,.087,.092,masonry,.73);
          if(small)continue;
          for(let j=0;j<8;j++){
            const y=Y+.042+j*d*.112;
            box(s*w*.482,y,z+.014,.027,.034,.056,rock,.63);
            const length=.02+rand()*.104;
            const x=s*w*.488;
            if(rand()<.42){
              box(x,y,z+.09-length,.008,.014,length,moss);
              for(let k=0;k<4;k++)leafFan(x,y,z+.091-k*length*.26,.017,.021,4);
            }
          }
          for(let j=0;j<4;j++){
            const x=s*(.203+(.48*w-.203)*j/4);
            box(x,Y-.009,z+.012,.036,.026,.057,rock,.85);
            if(i<3)leafFan(x,Y-.03,z+.09,.048,.04,9);
          }
        }
      }
      phase(.468,.79);
      const flight=indices.length;
      for(const s of [-1,1]){
        stair(.107*s,-.582,.108,.165,.447,.568,42,masonry);
        // A tapering stepped parapet protects the twin flights.
        for(let j=0;j<14;j++)box(s*.207,-.566+j*.032,.108,.035,.039,.061+j*.041,masonry);
      }
      // Cap the central spine at each landing. The second cap carries
      // the interaction glint halfway up the two flights.
      for(let j=0;j<4;j++){
        const y=-.582+.447*(j+.5)/4;
        box(0,y,.108,.043,.113,.142*(j+1)+.014,rock);
      }
      walkways.push([flight,indices.length]);
      for(const s of [-1,1]){
        phase(s>0?.74:.67,1.13);
        const x=s*.119;
        const glaze=s>0?enamel:ruby;
        // A through-passage with open ends. The raised paving connects
        // each last riser to the sill and the rear terrace.
        const passage=indices.length;
        box(x,.048,.661,.222,.37,.016,rock);
        for(let j=0;j<8;j++)box(x,-.113+j*.046,.676,.146,.045,.004,masonry);
        walkways.push([passage,indices.length]);
        box(x,.089,.837,.224,.282,.027,masonry);
        for(const t of [-1,1]){
          box(x+t*.09,.089,.676,.045,.28,.163,masonry,.946);
          box(x+t*.086,.217,.676,.043,.035,.163,rock);
          if(!small){
            // Side returns, stepped thresholds and a narrow inset lintel
            // stay visible when looking obliquely through either doorway.
            for(const y of [.024,.122]){
              box(x+t*.069,y,.679,.017,.019,.152,rock);
              box(x+t*.067,y,.811,.024,.03,.015,bronze);
              box(x+t*.067,y,.68,.024,.03,.013,masonry);
            }
            box(x+t*.064,.09,.682,.009,.267,.009,glaze);
          }
          box(x+t*.088,-.058,.677,.043,.054,.176,rock,.84);
          box(x+t*.086,-.085,.696,.018,.006,.133,glaze);
          if(!small)for(let j=0;j<7;j++)box(x+t*.086,-.09,.699+j*.019,.027,.012,.006,bronze);
        }
        box(x,.077,.837,.231,.315,.026,glaze);
        box(x,.077,.861,.229,.317,.012,rock);
        box(x,.077,.873,.216,.298,.055,masonry,.69);
        box(x,.077,.927,.171,.228,.017,rock);
        for(let j=-4;j<=4;j++){
          const h=.095-.014*abs(j)+rand()*.019;
          box(x+j*.0185,.109,.944,.013,.033,h,masonry,.79);
          if(abs(j)<2)box(x+j*.0185,.105,.943+h,.015,.045,.012,glaze);
        }
        if(!small){
          medallion(x,-.091,.871,.044,brass,glaze,12);
          for(let j=-5;j<=5;j++)box(x+.019*j,-.084,.836,.009,.012,.032,rock);
          for(let j=0;j<6;j++)box(x+s*.105,.011+j*.039,.681,.02,.019,.159,rock,.8);
          for(let j=0;j<4;j++)leafFan(x+s*.098,.14*rand(),.881,.032,.048,7);
        }
        phase(.26,.447);
        for(let k=0;k<3;k++)box(.259*s,-.511+k*.065,.11,.09,.072,.09+k*.043,masonry,.83);
        box(.254*s,-.578,.137,.075,.097,.036,rock);
        box(.254*s,-.576,.192,.091,.111,.047,rock,.86);
        if(!small)for(const j of [-1,1]){
          box(.254*s+j*.021,-.618,.166,.009,.016,.03,pearl);
          medallion(.254*s+j*.019,-.629,.217,.011,enamel,basalt,8);
        }
      }
    }
    function nile(){
      phase(.24,.446);
      box(0,.112,.107,.955,.677,.073,masonry,.945);
      const steps=indices.length;
      stair(0,-.625,.107,.194,.396,.075,13,pearl);
      walkways.push([steps,indices.length]);
      for(const s of [-1,1]){
        phase(s===1?.52:.43,.78);
        const x=s*.262;
        box(x,.018,.18,.389,.228,.437,masonry,.846);
        // Cavetto cornice and slender timber flagstaff recesses.
        box(x,.018,.603,.334,.194,.023,pearl);
        box(x,.018,.625,.338,.197,.021,enamel,1.089);
        box(x,.018,.644,.372,.219,.012,pearl);
        for(let k=-2;k<=2;k++){
          const u=x+.063*k;
          box(u,-.082,.238,.024,.023,.323,rock,.74);
          if(!small){
            for(let j=0;j<9;j++){
              const z=.27+j*.033;
              box(u,-.096+j*.0009,z,.017+.008*sin(k+j),.009,.007,bronze);
              box(u+.005,-.096+j*.0009,z,.006,.007,.015,sand);
            }
            for(let j=0;j<4;j++)box(u+j*.013-.021,-.086,.622,.006,.011,.022,gilt);
          }
        }
        phase(s===1?.873:.70,1.185);
        const X=s*.261;
        box(X,-.355,.108,.136,.14,.039,masonry,.9);
        box(X,-.355,.145,.104,.11,.06,rock,.92);
        box(X,-.355,.204,.081,.081,.753,pearl,.575);
        box(X,-.355,.957,.0465,.0465,.081,brass,.008);
        if(!small)for(const d of [0,PI*.5,PI,PI*1.5])place(X,-.355,d,()=>{
          for(let k=0;k<18;k++){
            const y=-.041+.00085*k,z=.249+.037*k;
            box(0,y,z,.024,.004,.004,bronze);
            box(.005*sin(k),y,z-.014,.007,.004,.014,rock);
            if(k%3===0)box(-.007,y,z-.021,.009,.004,.006,bronze);
          }
        });
        phase(.412,.75);
        for(let j=0;j<5;j++){
          const y=-.476+.208*j;
          if(j===2)continue;
          // Papyrus capitals.
          lathe(s*.409,y,.108,[[.046,0],[.046,.018],[.033,.024],[.029,.232],
            [.027,.237,enamel],[.042,.265],[.048,.27,brass],[.049,.278],[0,.278]],masonry,16);
        }
        if(!small){
          for(let j=0;j<2;j++){
            const xx=s*(.151+.205*j);
            box(xx,-.146,.18,.097,.101,.07,rock);
            box(xx,-.127,.25,.071,.084,.147,rock,.73);
            box(xx,-.174,.249,.063,.063,.068,masonry,.89);
            for(const t of [-1,1])box(xx+.019*t,-.195,.25,.021,.037,.049,masonry);
            lathe(xx,-.147,.317,[[.032,0],[.044,.04],[.016,.079],[.023,.114],
              [.018,.122],[.021,.149],[.013,.168],[0,.173]],masonry,11);
            box(xx,-.158,.465,.044,.043,.037,bronze,.63);
          }
          for(let j=0;j<2;j++)box(x+s*.063*j,.116,.201,.024,.078,.37,rock,.62);
        }
      }
      phase(.36,.716);
      // Open the axis through both pylons and the rear colonnade. Light
      // reaches the threshold and the valley stays visible through the gap.
      for(const s of [-1,1]){
        box(.081*s,-.065,.18,.039,.1,.305,pearl);
        box(.081*s,.125,.18,.038,.037,.296,pearl);
      }
      const passage=indices.length;
      for(let i=0;i<10;i++)box(0,-.193+.065*i,.179,.126,.064,.005,pearl);
      walkways.push([passage,indices.length]);
      box(0,-.062,.461,.202,.121,.041,masonry);
      box(0,-.063,.5,.214,.126,.016,enamel);
      medallion(0,-.134,.49,.035,brass,domeMetal,18);
      if(!small)for(const s of [-1,1])for(let j=0;j<7;j++)box(s*(.031+.013*j),-.129,.461+j*.003,.01,.008,.036-j*.004,brass);
      for(let j=-3;j<=3;j++)if(j)column(j*.105,.373,.18,.028,.301,masonry);
      box(0,.289,.477,.756,.243,.024,pearl);
      box(0,.286,.501,.711,.219,.027,rock,.94);
      for(const s of [-1,1])box(s*.288,.289,.525,.078,.191,.062,masonry,.66);
    }
    function coast(){
      phase(.19,.56);
      // Broken chalk promontory rather than a regular circle of hexagons.
      box(0,.054,.06,.891,.712,.19,basalt,.915);
      for(const s of [-1,1])for(let j=0;j<7;j++){
        const y=-.23+.09*j;
        crag(s*(.41+.018*rand()),y,.061,.104,.123,.14+.116*rand(),basalt,rock);
      }
      for(let i=0;i<4;i++){
        phase(.23+i*.065,.662);
        box(0,.056,.24+i*.035,.855-.035*i,.67-.035*i,.036,masonry);
      }
      const steps=indices.length;
      stair(0,-.606,.107,.247,.385,.275,19,masonry);
      walkways.push([steps,indices.length]);
      for(const s of [-1,1]){
        const y=.054+s*.22;
        for(let j=0;j<6;j++){
          phase(.42+j*.052,.968);
          const x=(j-2.5)*.127;
          if(j<4||s>0&&j===4)column(x,y,.38,.032,.389);
          else{
            const h=.11+rand()*.099;
            disk(x,y,.38,.036,h,pearl,19,.031);
            crag(x,y,.37+h,.033,.036,.037,pearl,rock,11);
          }
        }
        for(let j=0;j<3;j++)column(s*.316,.054+(j-1)*.109,.38,.03,s===1?.172:.389);
        phase(.71,1.075);
        const span=s>0?.635:.518,center=-.386+.5*span;
        box(center,y,.764,span,.091,.048,pearl);
        box(center,y,.81,span+.01,.098,.023,masonry);
        box(center,y,.831,span+.017,.107,.014,pearl);
        for(let j=0;j<Math.floor(span/.051);j++)box(-.36+j*.051,y+.049*s,.77,.017,.009,.039,rock);
        for(const t of [-1,1]){
          const Y=y+.044*t;
          face(masonry,[-.386,Y,.845],[.008,Y,.845],[.008,Y,.986]);
          face(masonry,[.008,Y,.845],[span-.386,Y,.845],[span-.386,Y,.973-.323*(span-.386)],[.008,Y,.986]);
        }
        if(!small)for(let j=0;j<20;j++)crag(.279*s+.147*(rand()-.5),-.195+rand()*.354,.373,.022,.026,.02+.041*rand(),masonry,pearl,6);
      }
      phase(.805,1.04);
      // Surviving tile courses on the western half and exposed rafters in
      // the collapsed eastern bay. The lip of each tile overlaps its neighbour.
      for(const s of [-1,1])for(let j=0;j<14;j++){
        const y=-.23+j*.041,end=s===1?.049+.18*rand():.397;
        const p=(x,Y,h=0)=>[s*x,Y,.995-.367*x+h];
        face(timber,p(0,y),p(end,y),p(end,y+.017),p(0,y+.017));
        if(small){
          face(rock,p(0,y,.004),p(end,y,.004),p(end,y+.042,.004),p(0,y+.042,.004));
        }else for(let k=0;k<end-.017;k+=.041){
          const e=min(end,k+.045);
          face(j%3?rock:masonry,p(k,y,.002),p(e,y,.008),p(e,y+.042,.008),p(k,y+.042,.002));
          face(masonry,p(k,y,.002),p(e,y,.008),p(e,y+.003,.015),p(k,y+.003,.01));
        }
      }
      box(0,.05,.988,.027,.583,.021,masonry);
      for(let j=0;j<5;j++)box(-.364,-.155+.101*j,.756,.067,.104,.079,pearl);
      // A low ember bed in the rubble, located under the local light.
      phase(.702,.707);
      for(let j=0;j<(small?6:30);j++){
        const x=.115+rand()*.161,y=-.098+rand()*.199;
        crag(x,y,.376,.032,.027,.025+rand()*.041,basalt,iron,5);
        const w=.006+.013*rand(),h=.024+.114*rand()*(1-abs(y)*5);
        lathe(x,y,.402,[[w,0],[w*.86,h*.32],[w*.42,h*.48],[w*.51,h*.71],[0,h]],fire,6);
      }
    }
    function ice(){
      phase(.144,.215);
      disk(0,0,.047,.487,.042,water,72);
      // Serrated névé above a fold of crevasses. Displacements fade out
      // toward the lake; there is no angular singularity near the summit.
      phase(.448,1.15);
      const cols=small?31:140,rows=small?22:101;
      const summit=(u,v)=>{
        const x=u+.029*sin(9*v-2*u)+.008*cos(21*u+7*v);
        const y=v+.041*sin(7*u+2*v)+.012*sin(28*x-7*v);
        const peak=(a,b,w,h)=>max(0,1-hypot((x-a)*w,(y-b)*h));
        const west=.738*peak(-.408,.101,1.317,1.55);
        const east=.557*peak(.426,.211,1.277,1.44);
        const center=.807*peak(.05,.239,1.21,1.312);
        const rockMass=max(center,west,east,.552*peak(.029,.016,.971,1.1));
        const divide=abs(sin(8.22*x+3*y+.8*cos(y*6))+.57*sin(15*x+y*3.32));
        const cuts=abs(sin(29*x+7*y+1.24*sin(8.2*y))+cos(61*x-13*y)*.46);
        const jagged=.0026*cos(43*u+48*v)+.002*sin(65*u-31*v);
        const r=hypot(x,y);
        const foot=smooth(clamp((1-r)*3.64));
        const front=smooth(clamp((-y-.073)*2.43));
        const ridges=.073*divide+.012*cuts+jagged;
        // The glacier flows toward the camera in a shallow trough.
        const trough=smooth(clamp((.54-abs(x+.147*sin(4*y)))*3))*front;
        const tilt=.10*trough-.013*front;
        const h=(.17+.976*rockMass+ridges-tilt)*foot;
        return [.699*u,.108+.608*v,.056+h];
      };
      let prev;
      for(let j=0;j<=rows;j++){
        const line=[];
        const v=2*j/rows-1;
        for(let i=0;i<=cols;i++)line.push(summit(2*i/cols-1,v));
        if(j>0)for(let i=1;i<=cols;i++){
          const a=prev[i-1],b=prev[i],c=line[i],d=line[i-1];
          const z=(a[2]+b[2]+c[2]+d[2])*.25;
          if(z<.057)continue;
          const slope=hypot((b[2]+c[2]-a[2]-d[2])*cols/2.795,(a[2]+b[2]-c[2]-d[2])*rows/2.43);
          const seam=.32*sin(z*21+c[0]*15+c[1]*5)+.29*sin(13*c[0]+z*6);
          const load=1.08+.91*z+seam;
          const low=z<.429;
          const m=low? (slope<1.19?snow:slope<2.89?frost:slate)
            : slope<load?snow:slope<load+.49?frost:slope>2.48?basalt:slate;
          face(m,a,b,c,d);
        }
        prev=line;
      }
      // An irregular calving front, not rows of identical ice columns.
      phase(.188,.413);
      for(let k=0;k<(small?14:64);k++){
        const a=(rand()-.5)*2.45;
        const r=.855+.17*rand(),w=.028+.068*rand();
        const h=.031+.17*(1.17-r)*rand()+.06*rand();
        const x=.611*sin(a)*r,y=.012-.506*cos(a)*r;
        crag(x,y,.06,w,.046+.035*rand(),h,k%3?frost:slate,snow,7);
      }
    }
    function turret(x,y,z,r,h,spire=true){
      const n=small?12:r>.07?24:16;
      lathe(x,y,z,[[1.125*r,0],[1.102*r,h*.068],[.959*r,h*.174],[.915*r,h*.786],
        [.976*r,h*.823],[.981*r,h*.861],[1.086*r,h*.911],[1.086*r,h*.985],[1.126*r,h],[0,h]],masonry,n);
      if(!small)place(x,y,0,()=>around(10,r*.929,i=>{
        const w=r*.136;
        if(id!==10){
          box(0,0,z+h*.542,w,.009,h*.159,i%4?black:windowGlass);
          box(0,-.003,z+h*.525,w*1.46,.019,.009,pearl);
          box(0,-.002,z+h*.711,w*1.39,.017,.011,rock);
          if(h>.22)box(0,-.007,z+h*.255,w*.72,.014,h*.122,i%5?black:lamp);
        }
        box(0,-.006,z+h*.767,r*.208,.017,h*.102,rock,1.18);
        if(!spire)box(0,-r*.043,z+h,r*.31,r*.263,r*.446,rock);
      }));
      if(spire){
        const roof=id===9?slate:enamel;
        lathe(x,y,z+h,[[1.31*r,0],[1.34*r,.067*r],[1.19*r,.136*r],[.886*r,.527*r],
          [.784*r,.861*r],[.703*r,1.09*r],[.619*r,1.35*r],[.241*r,2.41*r],[.069*r,2.962*r],[0,3.18*r]],roof,n);
        if(!small)place(x,y,0,()=>around(8,0,()=>{
          const a=z+h;
          face(iron,[-.003,-r*1.208,a+r*.134],[.003,-r*1.208,a+r*.134],[.003,-r*.895,a+.534*r],[-.003,-r*.895,a+.534*r]);
          face(iron,[-.003,-r*.895,a+.534*r],[.003,-r*.895,a+.534*r],[.001,-r*.064,a+3.01*r]);
        }));
        lathe(x,y,z+h+2.919*r,[[.089*r,0],[.104*r,.17*r],[.057*r,.245*r],[0,.61*r]],brass,7);
      }
    }
    function lancet(x,y,z,w,h){
      const q=(i,k,s)=>[x+w*k*s*(1-(i/5)**1.52),y-(1-k)*.012,z+h*(.73+.27*i/5*k)];
      for(const s of [-1,1]){
        box(x+w*s*.89,y,z,w*.174,.017,.731*h,rock);
        for(let j=0;j<5;j++){
          face(masonry,q(j,1,s),q(j+1,1,s),q(j+1,.74,s),q(j,.74,s));
          face(black,q(j,.74,s),q(j+1,.74,s),[x,y,z+h*.724]);
        }
      }
      box(x,y,z,w*1.51,.013,.731*h,black);
      box(x,y-.009,z,w*.075,.006,.814*h,pearl);
      if(!small)for(const t of [-1,1])box(x+w*.427*t,y-.008,z+h*.072,w*.311,.004,h*.596,t===1?enamel:windowGlass);
    }
    function chapel(){
      phase(.217,.384);
      for(let i=1;i<6;i++)place(0,0,i*PI/3,()=>battlement(0,-.484,.11,.535,.055,.097,rock));
      arch(0,-.47,.106,.104,.085,.08,.023,masonry);
      for(const s of [-1,1]){
        box(s*.171,-.469,.11,.172,.066,.088,masonry);
        if(!small)for(let j=0;j<7;j++)box(.328*s,-.253+j*.101,.111,.094,.078,.093,masonry);
      }
      phase(.437,.829);
      box(0,.131,.108,.361,.622,.481,masonry);
      ridge(0,.134,.579,.404,.671,.183,slate,masonry);
      for(const s of [-1,1]){
        for(let j=0;j<6;j++){
          const y=-.123+j*.102;
          box(s*.219,y,.11,.109,.033,.456,rock,.356);
          if(!small)place(.183*s,y+.048,s*PI*.5,()=>lancet(0,0,.261,.034,.289));
          const foot=s*.296;
          box(foot,y,.109,.047,.051,.226,rock,.68);
          box(foot,y,.327,.049,.049,.026,pearl);
          disk(foot,y,.351,.031,.128,masonry,6,.001);
          // Slender flying buttress with a continuous carved underside.
          const curve=(u,v,k)=>[s*(.302-.111*u),y+v*.013,.306+.154*u+.032*sin(u*PI)+.052*k];
          for(let k=0;k<6;k++){
            const a=k/6,b=(k+1)/6;
            for(const t of [-1,1])face(rock,curve(a,t,0),curve(b,t,0),curve(b,t,1),curve(a,t,1));
            for(const t of [0,1])face(pearl,curve(a,-1,t),curve(a,1,t),curve(b,1,t),curve(b,-1,t));
          }
        }
        phase(s===1?.66:.556,1.109);
        const x=s*.183,H=s>0?.675:.572;
        box(x,-.177,.108,.136,.173,H,masonry,.922);
        for(let j=0;j<4;j++)box(x,-.177,.106+H*(j+1)*.247,.141,.177,.013,pearl);
        for(const t of [-1,1]){
          box(x+t*.056,-.258,.106,.019,.027,H,rock,.769);
          if(!small){
            lancet(x+t*.023,-.267,.111+H*.58,.018,H*.26);
            lancet(x+t*.023,-.267,.111+H*.23,.018,H*.245);
          }
          for(const u of [-1,1])turret(x+t*.055,-.177+u*.067,.104+H,.018,.054);
        }
        turret(x,-.177,.11+H,.063,.07,s===1);
      }
      phase(.826,1.35);
      turret(0,.163,.624,.087,.277);
      phase(.474,.746);
      box(0,-.188,.106,.251,.056,.49,masonry);
      ridge(0,-.2,.589,.262,.077,.161,masonry,pearl);
      lancet(0,-.221,.129,.093,.253);
      if(!small){
        for(const s of [-1,1])for(let j=0;j<3;j++)box(s*(.076+.011*j),-.233,.108,.007,.027,.249+j*.013,pearl);
        for(let j=-3;j<=3;j++)box(.026*j,-.222,.597,.012,.014,.107-.018*abs(j),rock);
      }
      const q=(k,r,d=0)=>[cos(k*PI/16)*r,-.225-d,.478+sin(k*PI/16)*r];
      for(let i=0;i<32;i++){
        face(pearl,q(i,.116),q(i+1,.116),q(i+1,.097,.016),q(i,.097,.016));
        face(i%3?enamel:ruby,q(i,.097),q(i+1,.097),q(0,0));
        if(i%2===0)face(rock,q(i,.097,.009),q(i+.34,.097,.009),q(0,0,.009));
      }
      medallion(0,-.239,.478,.028,brass,windowGlass,16);
      place(-.365,-.225,PI,()=>banner(0,0,.107,.232,ruby));
      banner(.358,-.197,.107,.232,enamel);
    }
    function keep(){
      // Cut a shallow approach through the island before the moving bridge is built.
      function clearApproach(first){
        for(let j=first;j<vertices.length;j+=8){
          const x=abs(vertices[j]),y=vertices[j+1];
          if(y<-.69||y>.13||x>.227)continue;
          const height=.173+.169*clamp((y+.578)/.351)+.27*smooth((x-.13)/.097);
          vertices[j+2]=min(vertices[j+2],height);
        }
      }
      clearApproach(0);
      drawbridge();
      const foot=vertices.length;
      phase(.126,.492);
      for(let i=0;i<16;i++){
        const a=i*tau/16;
        crag(.342*cos(a),.076+.303*sin(a),.099,.121,.138,.231+.071*rand(),basalt,rock);
      }
      clearApproach(foot);
      grove(-.43,.132,.189,.295,19);
      grove(.43,.154,.191,.231,23);
      phase(.217,.559);
      disk(0,.072,.098,.374,.265,rock,12,.344);
      for(let j=0;j<8;j++){
        const y=-.57+.042*j,z=.217+.0185*(j+1);
        box(0,y,z-.078,.172,.044,.078,masonry);
        for(const s of [-1,1]){
          box(.083*s,y,z-.022,.016,.044,.058,rock);
          if(j%3===0)box(.083*s,y,z+.021,.024,.023,.047,pearl);
        }
      }
      place(0,-.487,PI*.5,()=>{
        for(let j=0;j<3;j++)arch(-.129+j*.129,0,.056,.099,.046+.045*j,.106,.017,masonry);
      });
      for(let i=0;i<8;i++){
        const a=(i+.5)*PI*.25;
        phase(.302+.031*i,1.05);
        place(0,.073,a,()=>{
          // Leave the centreline clear between the front curtain walls.
          if(i===0||i===7){
            const side=i===0?1:-1;
            battlement(side*.049,-.281,.339,.153,.062,.151,masonry);
          }else battlement(0,-.281,.339,.244,.062,.151,masonry);
          if(i!==7)turret(.116,-.281,.305,.059+.005*(i%3),.235+(i%3)*.053,i!==2&&i!==6);
        });
      }
      phase(.567,.979);
      // A continuous vaulted passage, with open leaves folded against the
      // reveals. The painted stone frame follows a real opening on both sides.
      const floor=.365,spring=.468,radius=.066;
      box(0,-.117,.333,.19,.33,.032,masonry);
      for(const s of [-1,1]){
        turret(.118*s,-.245,.334,.041,.229);
        box(.098*s,-.186,floor,.064,.175,.166,rock);
        box(.102*s,-.203,.529,.076,.148,.024,masonry);
        box(s*.060,-.204,floor,.008,.105,.096,timber);
        for(const z of [.382,.445])box(s*.055,-.204,z,.004,.103,.008,bronze);
        if(!small)for(let j=0;j<5;j++)box(s*.064,-.055+.022*j,floor,.01,.02,.125,rock);
      }
      arch(0,-.289,floor,.132,spring-floor,.046,.023,pearl);
      arch(0,-.094,floor,.118,.091,.024,.014,rock);
      const segments=small?8:16;
      for(let j=0;j<segments;j++){
        const p=(k,y,top=false)=>{
          const a=k*PI/segments;
          return [radius*cos(a),y,top?.559:spring+radius*sin(a)];
        };
        const k=j+1;
        for(const y of [-.276,-.098])face(masonry,p(j,y),p(k,y),p(k,y,true),p(j,y,true));
        face(j%2?rock:slate,p(j,-.276),p(k,-.276),p(k,-.098),p(j,-.098));
      }
      box(0,-.193,.559,.207,.193,.024,rock);
      for(let j=-2;j<=2;j++)box(.042*j,-.272,.582,.024,.024,.033,masonry);
      for(let j=0;j<8;j++)box(0,-.268+.04*j,.363,.108,.038,.004,j%2?rock:masonry);
      for(let j=0;j<8;j++){
        if(j===6)continue;
        const a=j*tau/8+.194;
        place(.203*cos(a)+(j===5?-.058:j===7?.027:0),.07+.191*sin(a),a,()=>{
          const h=.173+.076*sin(2.628*j);
          box(0,0,.358,.126,.154,h,rock);
          ridge(0,0,.347+h,.142,.174,.078,slate,masonry);
        });
      }
      phase(.648,.966);
      // Set the inner hall back from the entrance, leaving a walkable threshold.
      battlement(0,.075,.545,.294,.336,.206,masonry);
      for(const s of [-1,1])box(.109*s,.075,.356,.076,.336,.19,masonry);
      // Recess the hall behind a second colonnade. Keep a clear sightline
      // from the bridge into the lit interior even from a low frontal view.
      box(0,.226,.356,.15,.034,.191,basalt);
      box(0,.112,.343,.16,.213,.022,rock);
      for(let j=0;j<5;j++)box(0,.102+.023*j,.362,.134,.023,.011+.012*j,rock);
      arch(0,.037,floor,.098,.083,.02,.012,masonry);
      box(0,-.076,.367,.056,.341,.0018,ruby);
      for(const s of [-1,1])box(s*.029,-.076,.367,.002,.341,.002,brass);
      for(const s of [-1,1]){
        box(.047*s,.071,.358,.015,.015,.06,brass);
        box(.047*s,.071,.418,.009,.009,.018,lamp);
        // Two inset lanterns mark the opening from the far end of the bridge.
        box(.092*s,-.312,.405,.018,.019,.01,bronze);
        box(.092*s,-.312,.415,.011,.013,.021,lamp);
        box(.092*s,-.312,.436,.018,.018,.007,brass);
      }
      ridge(0,.074,.739,.265,.306,.132,slate,pearl);
      // Only the central hall is inhabited. Golden pointed lights are
      // inset into the stone above the roofline of the neighbouring halls.
      for(let k=0;k<4;k++)place(0,.075,k*PI/2,()=>{
        const y=k%2?-.147:-.168;
        for(const x of (k%2?[-.034,.034]:[-.058,0,.058])){
          box(x,y,.582,.033,.013,.008,pearl);
          box(x,y,.59,.019,.014,.072,lamp);
          face(lamp,[x-.0095,y-.007,.662],[x+.0095,y-.007,.662],[x,y-.007,.682]);
          box(x,y-.007,.59,.002,.002,.075,brass);
        }
      });
      for(const s of [-1,1])for(const u of [-1,1]){
        phase(.71+.066*(s+u+2),1.411);
        turret(s*.133,.077+u*.142,.587,.052,.212+.021*s+.033*u);
      }
      phase(.913,1.417);
      turret(-.022,.074,.712,.082,.249);
      banner(-.022,.074,1.199,.115,ruby);
    }
    foundation();
    structureStart??=vertices.length;
    ({7:sevenGates,6:rotunda,4:rainTemple,8:nile,5:coast,1:ice,9:chapel,10:keep,11:madanKamdev,12:slaughterbridge,13:caerleon})[id]();
    const key=id+(small?'s':'');
    if(!profiles.has(key))profiles.set(key,profile(vertices,structureStart));
    if(id===11)pondMotion();
    phase(1);
    const v=new Float32Array(vertices),i=new Uint32Array(indices);
    const move=mechanism?(open,power)=>{
      const patch=mechanism(v,open,power);
      if(patch)pickMesh(key,v,i,walkways,patch[0]);
      return patch;
    }:null;
    if(move)move(0);else pickMesh(key,v,i,walkways);
    return {v,i,move};
  }

  const shadowGLSL = `
    uniform sampler2D modelShadow;
    uniform vec3 keyRay, sunlight, skylight;
    uniform vec4 scattering;
    uniform highp int site;
    uniform vec2 storm;
    uniform vec3 festival;
    uniform vec4 sandWind; // local steering, elapsed seconds, density
    // The front crosses the valley first. Integrate only to the first
    // visible surface, so nearby pillars cut through the distant wall.
    vec3 dustAir(sampler2D field,vec3 rgb,vec3 eye,vec3 ray,float limit){
      if(site!=8||sandWind.w<=.001)return rgb;
      float t=sandWind.z,weight=sandWind.w;
      float front=11.*pow(max(0.,1.-t*.407),2.);
      float gust=.77+.21*sin(2.68*t+1.67)+.09*sin(5.63*t);
      vec2 drift=vec2(.91+1.83*sandWind.x,-.82+.58*sandWind.y)*t;
      float optical=0.,billow=0.,start=0.;
      for(int j=0;j<6;j++){
        float end=min(limit,start*1.52+.53);
        vec3 p=eye+ray*(.5*(start+end));
        vec2 uv=vec2(p.x+.44*p.y,p.z*1.63+.27*p.y)-drift;
        float coarse=textureLod(field,(uv*1.44+18.)/256.,0.).r;
        float fine=textureLod(field,(uv.yx*4.72+coarse*1.43+drift.yx*.42)/256.,0.).g;
        float curl=.72*coarse+.28*fine;
        float wall=smoothstep(front-1.24,front+.72,end+1.8*(curl-.5));
        float depth=(end-start)*wall*exp(-.37*max(0.,p.z))*(.11+1.38*curl*curl);
        optical+=depth;
        billow+=depth*curl;
        start=end;
        if(end>=limit)break;
      }
      float mass=billow/max(.001,optical);
      vec3 ochre=mix(vec3(.304,.179,.101),vec3(.836,.582,.321),smoothstep(.27,.93,mass));
      ochre*=1.-.38*smoothstep(.08,.73,ray.z);
      vec3 shadow=rgb*mix(vec3(1.),vec3(.47,.39,.32),weight);
      float opacity=weight*(1.-exp(-optical*gust*.57));
      return mix(shadow,ochre,opacity);
    }
    vec3 lightClip(vec3 p) {
      vec3 sunDir=normalize(keyRay);
      vec3 sunX=normalize(cross(vec3(0,0,1),sunDir));
      vec3 sunY=cross(sunDir,sunX);
      vec3 q=p-vec3(0.,0.,.22);
      return vec3(dot(q,sunX)*.835,dot(q,sunY)*.712,-dot(q,sunDir)*.29);
    }
    float occlusion(vec3 point,float offset) {
      vec3 q=.5+.5*lightClip(point);
      if(q.z>=1.||q.z<=.0||max(abs(q.x-.5),abs(q.y-.5))>.495)return 0.;
      vec2 stepSize=1./vec2(textureSize(modelShadow,0));
      float darkness=0.;
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
        float z=textureLod(modelShadow,q.xy+vec2(i,j)*stepSize,0.).r;
        darkness+=smoothstep(.00012,.00074,q.z-z-offset*.5577);
      }
      float penumbra=1.-smoothstep(.39,.496,max(abs(q.x-.5),abs(q.y-.5)));
      return darkness*penumbra/9.;
    }
    // Integrate a narrow column of rain-lit air, clipped at the first
    // visible surface. Broad scatter surrounds the much hotter stepped core.
    vec3 stormAir(vec3 eye,vec3 ray,float limit){
      if(site!=4||storm.x<.001)return vec3(0.);
      vec2 axis=vec2(.119,.104);
      vec2 to=axis-eye.xy;
      float d=clamp(dot(to,ray.xy)/max(.0001,dot(ray.xy,ray.xy)),0.,limit);
      vec3 q=eye+d*ray;
      float h=q.z-1.04;
      float r=distance(q.xy,axis+vec2(.16,-.051)*max(h,0.));
      float radial=exp(-r*r/(.062+.19*max(h,0.)));
      float cloud=radial*(.19+.31*smoothstep(.05,.72,h))*smoothstep(-.49,.18,h);
      float impact=exp(-length(vec2(r,h))*14.)*1.23;
      float beam=0.;
      if(r<.78&&q.z<1.33){
        for(int k=0;k<6;k++){
          float t=d+(float(k)-2.5)*.136;
          if(t<=0.||t>=limit)continue;
          vec3 p=eye+t*ray;
          vec3 uv=.5+.5*lightClip(p);
          float z=textureLod(modelShadow,uv.xy,0.).r;
          float lit=1.-smoothstep(.0,.012,uv.z-z);
          float spread=distance(p.xy,vec2(.056,-.09)-.08*keyRay.xy*p.z);
          beam+=lit*exp(-spread*spread*12.)*smoothstep(.09,.78,p.z);
        }
      }
      return storm.x*vec3(.49,.71,1.)*(cloud+impact+.066*beam);
    }
  `;
  // Integrate the same short segment of participating air up to the
  // actual visible surface in either pass. Noise and light occlusion are in
  // local 3D space so a foreground tower naturally cuts off the haze.
  const airGLSL = `
    vec3 airColumn(sampler2D field,vec3 surface,vec3 eye,vec3 rgb,float t){
      vec3 sight=normalize(eye-surface);
      vec3 light=normalize(keyRay);
      bool shaft=site==6||site==9||site==10;
      bool low=site==7||site==4||site==10;
      float layer=low?.29:site==8?.38:.62;
      float travel=min(length(eye-surface),2.56);
      float density=0.,lit=0.;
      vec2 drift=vec2(t*(site==8?.234:.064),-.035*t);
      for(int j=0;j<5;j++){
        float stepLength=(float(j)+.26)*.20*travel;
        vec3 q=surface+sight*stepLength;
        vec2 uv=q.xy*1.43+q.z*vec2(.91,.27)+drift;
        vec2 w=textureLod(field,uv/256.,0.).rg;
        float billow=.64*w.r+.36*textureLod(field,(uv*3.38+w.g)/256.,0.).r;
        float alpha=smoothstep(.165,.84,billow)*exp(-max(.0,q.z-.082)/layer);
        vec3 coord=.5+.5*lightClip(q);
        float cloud=textureLod(field,(coord.xy*vec2(10.,2.)+drift*.51)/256.,0.).r;
        float shadow=0.;
        if(coord.z<1.&&max(abs(coord.x-.5),abs(coord.y-.5))<.493){
          float depth=textureLod(modelShadow,coord.xy,0.).r;
          shadow=smoothstep(.0,.01,coord.z-depth);
        }
        density+=alpha;
        lit+=(1.-shadow)*smoothstep(.27,.82,cloud)*(shaft?.33+.4*alpha:alpha);
      }
      float back=pow(max(0.,dot(-sight,light)),2.);
      float amount=clamp(density*.20*(low?1.34:.61)*scattering.w,0.,.52);
      rgb=mix(rgb,scattering.rgb,amount);
      return rgb+scattering.rgb*(.26+.45*back)*lit*(shaft?.13:.087);
    }
  `;
  // Cast the fingertip onto the local water plane. Using the actual camera
  // ray keeps a drawn wake in the pond when orbit, zoom or aspect changes.
  function poolPoint(c,env,item,input){
    const [x,y]=details[item.id];
    if(!Number.isFinite(input.x)||!Number.isFinite(input.y))return [x,y];
    if(!c.view){
      const angle=(Math.round(c.heading||0)-sites[item.id][0])*rad;
      const s=flatSize(c,env)*284/640*(item.framing??1);
      const u=(input.x-item.x)/s,v=((item.y-input.y)/s-.015*.75)/.66;
      return [u*cos(angle)+v*sin(angle),v*cos(angle)-u*sin(angle)];
    }
    const {eye,basis:m,lens}=c.view,{axes:a,base:b}=item;
    const u=(input.x-c.x)/lens,v=(c.y-input.y)/lens;
    const d=[0,1,2].map(j=>m[j]*u+m[j+3]*v-m[j+6]);
    const start=eye.map((p,j)=>(p-b[j])/b[3]);
    const dot=(p,j)=>p[0]*a[j]+p[1]*a[j+1]+p[2]*a[j+2];
    const t=(.015-dot(start,6))/dot(d,6);
    if(!(t>0&&t<32))return [x,y];
    const px=dot(start,0)+dot(d,0)*t,py=dot(start,3)+dot(d,3)*t;
    const r=max(1,hypot(px,py)/1.48);
    return [px/r,py/r];
  }
  // The colour, reflection and depth passes use the same mesh pose.
  function sceneMotion(item,env){
    if(item.id===10)return [env.bridge||0,1];
    if(item.id===11){
      const pose=env.lotus||0;
      return [env.software?Math.round(pose*36)/36:pose,1];
    }
    const fx=env.interaction;
    if(!fx||fx.id!==item.id)return [0,0];
    if(env.still)return [item.id===11?4.12:6.2,1];
    return env.software?[Math.round(fx.age*16)/16,Math.round(fx.power*32)/32]:[fx.age,fx.power];
  }
  function gestureFrame(c,env,item){
    const fx=env.interaction;
    if(!fx||fx.id!==item.id||!fx.power)return null;
    const {id}=item;
    const dx=fx.dx||0,dy=fx.dy||0,t=env.still?(id===7?5.8:id===8?2.2:id===11?4.12:id===12?6.2:id===13?1.48:.54):fx.age;
    let [x,y]=details[id];
    if(id===11||id===12){
      if(fx.held||abs(dx)+abs(dy)>.001)[x,y]=poolPoint(c,env,item,fx);
      if(id===12)x=min(.26,max(-.32,x));
    }
    const wave=id===11?new Float32Array(7*3):null;
    let count=0;
    if(id===11){
      wave.set([0,0,t]);count=1;
      if(abs(dx)+abs(dy)>.001){
        wave.set([x,y,env.still?.34:.144],3);count++;
      }
      if(!env.still)for(const point of fx.trail||[]){
        if(count===7||point.age>1.34)break;
        const [px,py]=poolPoint(c,env,item,point);
        if(hypot(px-wave[count*3-3],py-wave[count*3-2])<.045)continue;
        wave.set([px,py,point.age],3*count++);
      }
    }
    const turn=id===1&&!env.still?(fx.turn??dx*t*2.1):0;
    return {dx,dy,t,x,y,wave,count,turn,power:fx.power};
  }
  function setGesture(gl,u,c,env,item){
    if(!u.gesture)return;
    const f=gestureFrame(c,env,item);
    if(!f){gl.uniform4f(u.gesture,0,0,0,0);return;}
    gl.uniform4f(u.gesture,item.id===1?f.turn:f.dx,f.dy,f.t,f.power);
    gl.uniform3f(u.sourcePoint,f.x,f.y,f.count);
    if(u.wakes&&f.count)gl.uniform3fv(u.wakes,f.wave);
  }
  const responseGLSL=`
    uniform vec4 gesture; // screen direction, elapsed seconds, envelope
    uniform vec3 sourcePoint;
    uniform vec3 wakes[7]; // local x, y and age of each impulse
    ${AtlasSurfaces.reachSource}
    // Surface slopes displace both the reflection and the highlight. The
    // third component is foam/glitter confined to the moving crest.
    vec3 waterResponse(vec2 q,float seconds){
      vec3 change=vec3(0.);
      float t=gesture.z;
      if(site==12){
        float y=q.y;
        float bend=.106*sin(4.*y+.6)+.054*y;
        float x=q.x-bend;
        float channel=gesture.w*camelReach(q);
        seconds=t;
        if(channel<=0.)return change;
        // Flow splits around the upstream cutwaters, then leaves two
        // diverging wave trains per pier and an irregular lee eddy.
        // Advect noise at bounded frequencies. Accumulating a time-varying
        // phase across the stream would tighten the ripples indefinitely.
        float stream=y+.443*seconds+.052*sin(7.*x-3.4*y+1.92*seconds)+.16*gesture.w;
        float chop=.44*sin(58.*x+21.*stream)+.38*cos(27.*x-37.*stream)+.18*sin(83.*stream);
        float swirl=.52*sin(108.*x+32.*stream+.94*chop)+.48*cos(53.*x-79.*stream+1.36*chop);
        vec2 normal=vec2(.037*sin(31.*x+8.*stream+1.5*sin(19.*stream)),
          .024*sin(39.*stream+4.2*x+.87*cos(28.*x))+.018*cos(59.*stream-11.*x));
        float crest=0.;
        for(int i=0;i<2;i++){
          float side=i==0?-1.:1.;
          float off=q.x-.198*side;
          float down=-y-.32-.011*side;
          float u=off+.022*sin(12.*down-4.7*seconds)*smoothstep(.0,.31,down);
          float wake=abs(u)-.037-.186*down+.018*chop+.013*swirl;
          float plume=smoothstep(-.07,.056,down)*exp(-max(0.,down)*2.9);
          float phase=116.*wake-6.7*seconds+1.85*sin(21.*down-6.*seconds);
          float v=sin(phase)*exp(-235.*wake*wake)*plume;
          normal+=vec2(sign(u),.53)*v*.26;
          float froth=pow(.5+.5*cos(phase+2.3*swirl),2.)*exp(-305.*wake*wake);
          crest+=plume*(.41*froth+.19*exp(-195.*u*u))*(.74+.51*chop+.29*swirl);
          float rr=length(vec2(off,y+.035+.011*side));
          float bow=sin(rr*109.-4.5*seconds)*smoothstep(-.129,-.032,y)*exp(-10.*rr);
          normal+=bow*vec2(sign(off),1.)*.34;
          crest+=.69*max(0.,bow);
        }
        float push=gesture.w*(.76+.24*cos(3.1*gesture.z));
        float run=stream*11.+chop*1.8+swirl+.87*sin(14.*x+4.3*stream);
        float through=exp(-6.3*x*x);
        crest+=.29*push*through*pow(max(0.,.62*swirl+.38*chop+.16),2.);
        normal+=through*vec2(chop*.07,swirl*.06+sin(run)*.046)*(.37+push);
        normal+=.03*gesture.w*sin(x*57.+stream*39.)*vec2(1.,-1.);
        return vec3(normal*(.81+.64*push),crest*(.73+.71*push))*channel;
      }
      if(gesture.w<=0.)return change;
      if(site==11){
        // Continuous wave trains run from the plinth out through the pond.
        float radius=length(q);
        vec2 dir=q/max(.001,radius);
        float warp=.019*sin(5.7*q.x+2.8*q.y)+.012*cos(9.2*q.y-1.72*t+q.x);
        float travel=t-(radius-.57+warp)/.49;
        float beat=3.46*travel;
        float pulse=smoothstep(-.38,.34,travel)*smoothstep(.45,.76,radius)
                   *(1.-smoothstep(1.12,2.12,radius))*(.22+.78*pow(.5+.5*cos(beat),2.));
        float wave=sin(beat*6.2)+.29*sin(beat*9.4+warp*49.);
        change=vec3(dir*pulse*wave*.126,
          pulse*pow(max(0.,.5+.5*wave),4.)*(.73+.18*sin(q.y*13.+t)));
        for(int j=1;j<7;j++){
          if(float(j)>=sourcePoint.z)break;
          vec2 p=q-wakes[j].xy;
          float r=length(p),life=wakes[j].z;
          float delta=r-.716*life;
          float wave=sin(65.*delta)*exp(-42.*delta*delta-.72*life);
          float weight=.6;
          change+=vec3(.174*wave*p/max(r,.006),max(wave,0.)*1.19)*weight;
        }
      }else if(site==5){
        // The moving normals bend real reflections, not a projected spray.
        // Break up the fronts with long swells and the reef's uneven outline.
        float r=length(q);
        if(r<.43||r>2.66)return change;
        vec2 dir=q/r;
        float bend=.044*sin(q.x*5.2+q.y*2.3)+.033*cos(4.4*q.y-2.1*q.x)
          +.012*sin(dot(q,vec2(10.,-8.))+t*1.3);
        float shore=.965+.066*sin(4.*atan(q.y,q.x)-.6)-bend;
        float delta=r-shore;
        float travel=(r-.96)+bend+.042*dot(gesture.xy,q);
        float arrival=t+.28*dir.x-.11*dir.y+.16*gesture.x;
        float pass=arrival+travel/.64;
        float beat=2.487*pass-3.73;
        float swell=pow(.5+.5*cos(beat),3.);
        float phase=beat*5.+.38*sin(dot(q,vec2(7.,5.))-.9*t);
        float pulse=(.49+.51*swell)*(.81+.19*sin(2.35*q.x+4.7*q.y+t));
        float incoming=(sin(phase)+.24*sin(phase*2.))*pulse;
        float raking=sin(phase*1.6+4.1*q.y+2.4*q.x)*.22;
        float reflected=sin(6.*(arrival*2.487-3.73)-delta*32.)*
          exp(-3.8*abs(delta))*smoothstep(.84,1.69,t)*.57;
        float envelope=smoothstep(.57,.88,r)*(1.-smoothstep(1.65,2.64,r));
        float cap=pow(.5+.5*cos(phase-.45),5.);
        float eddy=pow(max(0.,reflected*1.62),2.);
        change=envelope*vec3(dir*(.195*incoming+.15*reflected+.088*raking),
          .35*cap*pulse+.21*eddy);
      }else if(site==10){
        float r=length(q);
        vec2 d=q-vec2(0.,-1.067);
        float range=length(d);
        float dt=t-3.22;
        float wake=range-.51*dt;
        float ring=sin(63.*wake)*exp(-18.*wake*wake-1.48*max(dt,0.))*smoothstep(0.,.135,dt);
        float drift=sin(38.*r+3.3*t+1.9*sin(5.*q.y+4.*q.x-t));
        change=vec3(.16*ring*d/max(range,.005)+.039*drift*q,.24*max(ring,0.)+.031*max(drift,0.))
          *(1.-smoothstep(1.11,1.18,r));
      }
      return change*gesture.w;
    }
  `;
  const vertex=`#version 300 es
  precision highp float;
  layout(location=0) in vec4 vertex;
  layout(location=1) in vec4 part;
  uniform vec4 base, screen;
  uniform mat3 axes, view;
  uniform vec3 eye;
  uniform float progress, age, lens;
  uniform bool casting, mirrorView;
  uniform vec4 gesture;
  uniform vec3 sourcePoint;
  out vec3 pos;
  flat out vec3 color;
  ${shadowGLSL}
  ${flamesGLSL}
  void main(){
    vec3 p=vertex.xyz;
    float lift=smoothstep(part.y*.57,part.y*.57+.43,progress);
    p.z-=part.z*(1.-lift);
    // Expose the drive as the plinth unlocks, then seat it below the waterline.
    if(site!=11&&part.w!=0.)p.z+=.052*sin(3.14159265*lift);
    if(site==12&&gesture.w>0.&&(vertex.w==16.||vertex.w==13.)){
      float t=gesture.z;
      float gust=.68*sin(t*1.85+p.y*6.7)+.31*sin(3.53*t+p.x*3.14);
      gust+=smoothstep(.0,.93,t)*(.98+.64*sin(3.07*t+5.8*p.y)+.38*sin(5.83*t+p.x*3.7));
      float top=gesture.w*smoothstep(.164,.465,p.z)*(1.-smoothstep(.95,1.31,length(p.xy)));
      p.x+=top*(.024*gust+.009*sin(t*5.3+15.*p.y));
      p.y+=top*.011*cos(t*2.03+8.*p.x);
    }
    if(vertex.w==22.){
      float wave=(site==12?gesture.z:age)*2.7+p.x*37.+p.y*8.;
      float strength=site==12?gesture.w:1.;
      p.y+=strength*(.010*sin(wave)+.003*sin(wave*2.4));
      p.z+=strength*.003*cos(wave);
    }
    if(vertex.w==25.){
      float liftFlame=smoothstep(.41,.79,vertex.z);
      p.x+=liftFlame*(.046+.036*sin(5.*age+11.*p.z));
      p.z+=liftFlame*.067*sin(5.5*age+p.y*43.);
    }
    if(site==7&&vertex.w==11.&&vertex.y<.14){
      int row=lampRow(vertex.xyz);
      float lit=gesture.w*smoothstep(0.,.14,gesture.z-ignition[row]);
      float h=max(0.,vertex.z-lamps[row].z);
      float flicker=sin(age*9.+vertex.x*61.+vertex.z*57.);
      p.z+=h*(-.85+lit*(1.26+.25*flicker));
      p.x+=h*lit*(.18*flicker+.35*gesture.x);
    }
    float angle=site==11?0.:part.w*(.82*progress+.033*age);
    float s=sin(angle),c=cos(angle);
    p.xy=mat2(c,s,-s,c)*p.xy;
    pos=p;
    color=vec3(vertex.w,part.x,site==11?part.w:0.);
    if(casting){
      gl_Position=vertex.w==25.||(site==7&&vertex.w==11.)?vec4(2.,2.,2.,1.):vec4(lightClip(p),1.);
    }else{
      if(mirrorView)p.z=.03-p.z;
      vec3 ray=transpose(view)*(base.xyz-eye+axes*p*base.w);
      float depth=-ray.z;
      vec2 xy=2.*(ray.xy*lens+depth*screen.zw)/screen.xy-depth;
      gl_Position=vec4(xy,depth-.01,depth);
    }
  }`;
  const shade=`#version 300 es
  precision highp float;
  in vec3 pos;
  flat in vec3 color;
  uniform vec3 paint[29], observer;
  uniform sampler2D grain;
  uniform bool shaded,mirrorView;
  uniform float age, rainPhase;
  out vec4 result;
  ${shadowGLSL}
  ${airGLSL}
  ${AtlasSurfaces.rockSource}
  ${responseGLSL}
  ${flamesGLSL}
  float noiseAt(vec2 p){return textureLod(grain,p/256.,0.).r;}
  float sq(float x){return x*x;}
  // Coordinates in local workshop units, stable during camera orbit. Filter
  // the finest grain and bevelled mortar to the pixel footprint.
  void main(){
    if(mirrorView&&pos.z<.015)discard;
    vec3 dx=dFdx(pos),dy=dFdy(pos);
    vec3 n=normalize(cross(dx,dy));
    vec3 v=normalize(observer-pos);
    if(dot(n,v)<0.)n=-n;
    float footprint=max(length(dx),length(dy));
    int m=int(color.x+.5);
    vec3 base=paint[m]*color.y;
    bool metal=m<=3||m==14||m==24||m==27;
    bool wet=m==17||m==26;
    bool stone=m==4||m==5||m==6||m==28;
    bool ice=m==10;
    bool ground=m==15||m==19||m==20||m==21;
    vec3 materialPos=pos-vec3(0.,0.,color.z);
    vec2 uv=vec2(pos.x+.53*pos.y,materialPos.z+pos.y*.73-pos.x*.28);
    vec2 surface=abs(n.z)>.68 ? pos.xy : vec2(abs(n.x)>abs(n.y)?pos.y:pos.x,materialPos.z);
    float fine=1.-smoothstep(.002,.009,footprint);
    float cloud=noiseAt(uv*9.);
    float weather=noiseAt(uv*42.+cloud*1.7);
    float crystal=mix(.5,noiseAt(uv*178.),fine);
    float fleck=mix(.5,noiseAt(uv*441.),fine*.72);
    float field=.36*cloud+.4*weather+.24*crystal;
    float rough=metal?.284:wet?.16:m==7||ice?.225:m==6?.51:.69;
    rough=clamp(rough+.24*(field-.5)+.104*(fleck-.5),.12,.88);
    float relief=.0013*field+.00044*crystal+.00017*fleck;
    float cavity=1.;
    base*=1.+(field-.5)*(ground?.98:.49)+.17*(fleck-.5);
    if((stone&&site!=1)||m==24){
      vec2 tile=surface*vec2(m==24?31.:14.,m==24?48.:29.);
      if(m==24)tile=vec2(atan(pos.y,pos.x)*7.63944,pos.z*36.);
      tile+=.053*(vec2(weather,crystal)-.5);
      tile.x+=.5*mod(floor(tile.y),2.);
      vec2 edge=.5-abs(fract(tile)-.5);
      float seam=min(edge.x*1.68,edge.y);
      float mortar=1.-smoothstep(.011,.079,seam);
      float brick=noiseAt(floor(tile)*1.38);
      float strength=(m==28?1.:m==5?.78:.53)*(1.-smoothstep(.003,.014,footprint));
      cavity-=strength*mortar*.56;
      base*=1.+strength*(brick-.5)*.29;
      relief+=strength*(brick*.00054-mortar*.00126);
      // Marble hairlines, fired glaze, or water staining at the foot of stonework.
      if(m==4){
        float vein=abs(noiseAt(uv*vec2(4.,13.)+cloud+weather*.28)-.5);
        base*=.99-.23*(1.-smoothstep(.002,.033,vein));
      }
      if(site==4||site==10){
        float growth=smoothstep(.51,.78,field+.08*(1.-n.z));
        base=mix(base,paint[19]*.8,growth*.84);
        rough*=site==4?.50:.84;
      }
      if(site==7||site==5)rough*=.59;
    }
    if(m==7||m==22){
      float rib=noiseAt(surface*vec2(147.,12.));
      base*=.82+.34*rib;
      relief*=.26;
    }
    if(metal){
      float score=noiseAt(uv*vec2(97.,640.));
      base*=.96+.145*(score-.5);
      if(m==0||m==3||m==14)base=mix(base,vec3(.143,.35,.316),.72*smoothstep(.592,.821,field));
      relief*=.42;
    }
    if(ground||m==16){
      float split=abs(noiseAt(uv*vec2(13.,6.)+weather*.38)-.49);
      if(m==15)cavity-=.44*(1.-smoothstep(.001,.056,split));
      relief*=m==15?3.7:1.9;
      if(m==15&&(site==5||site==7||site==4))rough=.34;
    }
    float crest=0.;
    if(wet){
      vec2 q=m==26?vec2(pos.x+pos.y,pos.z+age*.37):pos.xy;
      vec2 flow=m==26?vec2(246.,12.):vec2(10.,24.);
      float a=noiseAt(q*flow+vec2(.53,-.74)*age);
      float b=noiseAt(q.yx*flow*1.9+vec2(1.,.4)*age+a);
      float c=noiseAt(q*flow*4.+age*1.74);
      crest=.51*a+.32*b+.17*c;
      if(site==4&&rainPhase>=0.&&m==17){
        // A repeating raindrop footprint, measured in the same local units
        // as the temple. Anchoring to the pool keeps it stable on orbit.
        vec2 tile=q*6.;
        float phase=fract(.94*age+noiseAt(floor(tile)*3.7));
        float radius=length(fract(tile)-.5);
        float ring=(radius-.44*phase)*19.;
        float drop=exp(-ring*ring)*sin(phase*3.14159);
        crest+=drop*(.055+.24*rainPhase)*fine;
      }
      relief=(site==5?.022:site==1?.003:.008)*crest;
      base=mix(base*.43,paint[18],smoothstep(.41,.98,crest)*(site==5?.86:.41));
      if(m==26)base=mix(paint[17]*.38,paint[18],.021+1.18*crest);
    }
    if((stone||ground||ice||metal||m==13)&&grainMix>.0){
      float tile=m==15||(site==1&&m==6)?0.:m==19?2.:m==20||m==21||ice?1.:3.;
      float freq=m==15?2.43:ground?3.67:ice?1.36:metal?5.72:2.91;
      vec3 facet=n;
      vec3 scanned=strataColor(materialPos*freq,n,tile,dx*freq,dy*freq,facet);
      float value=dot(scanned,vec3(.312,.574,.114))*(tile==3.?3.27:tile==1.?3.79:2.26);
      float factor=metal?.25:ice?.493:ground?.84:.642;
      base*=mix(1.,clamp(value,.24,1.69),factor*grainMix);
      n=normalize(mix(n,facet,factor));
      rough=clamp(rough+.32*(1.-value)*grainMix,.12,.88);
      cavity*=mix(1.,.665+.335*smoothstep(.34,.96,value),factor*grainMix);
    }
    if (site==4&&rainPhase>=0.&&(stone||m==15)) {
      float film=rainPhase*(.32+.68*smoothstep(.01,.85,n.z));
      base*=mix(vec3(1.),vec3(.64,.76,.83),film);
      rough=mix(rough,.139,film*.85);
    }
    // Surface gradient bump mapping does not require shared UVs across parts.
    vec3 r1=cross(dy,n),r2=cross(n,dx);
    float det=dot(dx,r1);
    vec3 grad=(dFdx(relief)*r1+dFdy(relief)*r2)*sign(det)/max(abs(det),1e-10);
    n=normalize(n-grad*min(1.,.72/max(length(grad),.001)));
    vec3 surge=vec3(0.);
    if(m==17&&gesture.w>0.){
      surge=waterResponse(pos.xy,age);
      n=normalize(n+vec3(surge.xy,0.));
    }
    vec3 l=normalize(keyRay);
    float nl=max(dot(n,l),0.);
    float shadow=shaded?occlusion(pos,.00062+.00134*(1.-nl)):0.;
    vec3 halfDir=normalize(l+v);
    float nv=clamp(dot(n,v),.01,1.),nh=clamp(dot(n,halfDir),0.,1.);
    float specular=sq(rough*rough);
    float D=specular/(3.14159*sq(nh*nh*(specular-1.)+1.));
    float k=sq(rough+1.)*.125;
    float visibility=.25/(mix(nv,1.,k)*mix(nl,1.,k));
    vec3 f0=metal?base*.74:vec3(ice?.078:wet?.026:.043);
    vec3 F=mix(f0,vec3(1.),pow(1.-clamp(dot(v,halfDir),0.,1.),5.));
    float rim=pow(1.-nv,4.);
    vec3 refl=reflect(-v,n);
    float sky=smoothstep(-.28,.45,refl.z);
    float ao=mix(.64,1.,smoothstep(.0,.27,pos.z))*cavity;
    vec3 ambient=skylight*(.72+.48*n.z)*(1.-.27*shadow);
    vec3 sun=sunlight*(1.-shadow*.948);
    vec3 albedo=base*base;
    vec3 rgb=albedo*(ambient*ao+sun*nl*cavity)*(metal?.24:1.);
    rgb+=sun*nl*F*min(D*visibility,10.)*cavity;
    float softbox=exp(-sq((refl.z-.2)/(.058+.25*rough)));
    vec3 env=skylight*(.18+sky)+sunlight*(softbox*.56+pow(max(dot(refl,l),0.),8.));
    rgb+=env*mix(f0,vec3(.86),rim)*ao*(1.-rough*.75)*(1.-.54*shadow);
    if(ice)rgb+=vec3(.036,.124,.169)*(.27+rim+.51*field);
    if(site==1&&(m==6||m==15||ice||m==21)){
      // Wind-loaded gullies retain snow. The steep, scoured faces expose bedrock.
      float drift=.47*noiseAt(pos.xy*26.+pos.z*9.)+.35*weather+.18*crystal;
      float snowpack=smoothstep(.43,.75,.85*n.z+.74*(drift-.48)+pos.z*.29+(m==21?.12:0.));
      vec3 granite=vec3(.085,.078,.081)*(.46+.91*field)*cavity;
      vec3 neveColor=mix(granite,vec3(.8,.834,.878),snowpack);
      vec3 deposit=neveColor*(ambient*ao+sun*nl*cavity);
      rgb=mix(rgb,deposit,smoothstep(.132,.403,pos.z+.13*(drift-.5))*.93);
    }
    if(site==7){
      float d=length(vec3(pos.x,pos.y-.234,max(0.,pos.z-.96)));
      rgb+=vec3(.01,.64,1.)*(.00046/(.005+d*d)+.037*exp(-abs(pos.z-.092)*20.));
      if(wet)rgb+=vec3(.0,.39,.64)*(.037+.89*crest*crest);
    }
    if(site==10){
      vec3 lantern=vec3(abs(pos.x)-.092,pos.y+.312,pos.z-.425);
      if(abs(pos.x)<.074&&pos.z>.361&&pos.z<.547&&pos.y>-.27&&pos.y<.216){
        float hall=smoothstep(-.27,-.11,pos.y);
        if(m!=9)rgb*=1.-.81*hall;
        vec3 torch=vec3(abs(pos.x)-.052,pos.y-.07,pos.z-.424);
        rgb+=vec3(1.,.45,.13)*.00058*hall/(.00072+dot(torch,torch));
      }
      rgb+=vec3(1.,.57,.21)*.000094/(.00018+dot(lantern,lantern));
    }
    if(site==5)rgb+=vec3(1.,.24,.043)*(.012+.004*sin(age*6.))/(.042+dot(pos-vec3(.19,0.,.48),pos-vec3(.19,0.,.48)));
    if(m==16)rgb+=albedo*(.15+.45*max(0.,dot(-l,n)))*sunlight;
    if(m==9||m==11||m==23)rgb=albedo*(1.86+.23*sin(age*4.+pos.z*27.))+vec3(.043,.035,.017);
    if(site==7&&m==11){
      float t=gesture.z-(pos.y>.14?summitTime:ignition[lampRow(pos)]);
      float lit=gesture.w*smoothstep(0.,.14,t);
      rgb=vec3(.015,.119,.176)+lit*(rgb*1.74+vec3(.32,1.55,2.15));
    }
    if(site==11){
      if(m==12||m==18){
        float edge=pow(1.-nv,2.);
        rgb+=albedo*(.21+edge*.28+.45*gesture.w*smoothstep(.18,2.1,gesture.z));
        rgb+=vec3(.31,.133,.072)*edge*gesture.w;
      }
      vec3 q=pos-vec3(0.,-.19,.359);
      rgb+=vec3(1.,.38,.084)*.00068/(.002+dot(q,q));
    }
    if(m==25){
      vec2 q=vec2((pos.x+.48*pos.y)*32.,pos.z*7.-age*3.1);
      float f=noiseAt(q)*.63+.37*noiseAt(q*2.63+vec2(0.,-age*1.4));
      float heat=.82+f-.84*smoothstep(.452,.901,pos.z);
      if(heat<.47)discard;
      rgb=mix(vec3(.74,.048,.002),vec3(2.74,.78,.069),smoothstep(.41,1.37,heat));
      rgb+=vec3(1.4,.9,.22)*smoothstep(1.22,1.58,heat);
    }
    if(site==12&&(m==12||m==7||m==2||m==0||m==1)&&pos.z<.65){
      rgb+=albedo*.37+vec3(.032,.022,.012)*smoothstep(.26,.44,pos.z);
    }
    if(m==26||m==18)rgb+=albedo*.18;
    if(gesture.w>0.){
      float t=gesture.z,dx=gesture.x,dy=gesture.y,power=gesture.w;
      if(site==1){
        // Windward snow streams round the surface. No displacement of the ice.
        float a=1.43*t+.19*sin(3.01*t-2.)+dx;
        vec2 p=mat2(cos(a),-sin(a),sin(a),cos(a))*pos.xy;
        float veil=noiseAt(p*4.+vec2(0.,8.*pos.z-t*.71));
        float gust=power*smoothstep(.15,.85,veil+.12*weather);
        rgb=mix(rgb,vec3(.58,.71,.87)*(.72+.45*nl),gust*.39);
      }else if(site==4){
        // A short white-blue key from above. Only upward-facing wet
        // facets catch the hottest reflection. Roofs cast onto the stairs.
        float falloff=exp(-2.85*dot(pos.xy,pos.xy));
        float top=nl*(1.-shadow*.995)*(.12+1.26*falloff);
        float salt=pow(max(dot(n,halfDir),0.),18.)*(wet?1.5:.51);
        float nearRoof=exp(-distance(pos,vec3(.119,.104,1.04))*9.);
        rgb*=mix(vec3(1.),vec3(.43,.55,.71),storm.y);
        rgb+=storm.x*vec3(.54,.83,1.35)*(top*(albedo*6.7+salt+vec3(.11))*cavity+
          albedo*(.48+3.7*nearRoof)+vec3(.13*rim*falloff));
      }else if(site==6){
        // Firelight follows the portico, arcades and dome in model space.
        float radius=length(pos.xy);
        float porch=distance(pos,vec3(0.,-.57,.51));
        float front=1.+pos.y/max(.045,radius);
        float arrival=min(2.24*porch,.49+.55*front+3.51*max(0.,pos.z-.34));
        float hot=smoothstep(arrival-.07,arrival+.57,t)*power;
        vec2 flow=vec2((pos.x+.74*pos.y)*13.,pos.z*9.-t*3.54);
        float flicker=.51+.58*noiseAt(flow)+.28*noiseAt(flow*2.21+vec2(0.,-t));
        float pool=exp(-sq(2.65*porch))+.53*(1.-smoothstep(.43,.86,radius));
        float fire=hot*flicker*pool;
        // Leave cooler masonry between the bright window recesses and
        // the ribs. The firelight dances independently along the eaves.
        float flick=pow(noiseAt(flow*1.54+vec2(0.,-.94*t)),2.);
        fire*=.54+.94*flick;
        rgb*=mix(vec3(1.),vec3(.49,.28,.23),hot);
        rgb+=vec3(1.,.156,.009)*fire*(albedo*1.37+.084+.21*rim)*cavity;
        if(m==8||m==9||m==23){
          float depth=smoothstep(.2,.84,noiseAt(flow*1.22)+.25*noiseAt(flow*2.6));
          rgb=mix(rgb,vec3(6.7,1.25,.072)*(.18+1.48*depth),hot);
        }
        if(m==24)rgb+=vec3(.72,.114,.009)*fire*(.22+.95*flick);
        if(m==0||m==1)rgb+=vec3(1.,.319,.039)*fire*flicker;
      }else if(site==7){
        int row=lampRow(pos);
        bool summit=pos.z>.73&&pos.y>.13;
        vec3 source=summit?vec3(0.,.182,.865):lamps[row]+vec3(0.,0.,.024);
        float dt=t-(summit?summitTime:ignition[row]);
        vec3 q=vec3(abs(pos.x),pos.yz)-source;
        float pool=exp(-dot(q,q)*(summit?50.:189.));
        float surge=smoothstep(0.,.145,dt)*(.48+1.26*exp(-sq(4.1*(dt-.164))));
        rgb+=vec3(.016,.59,1.13)*power*surge*pool*(.66+.34*max(0.,n.z));
        // The inset brass edge catches the impact between the two flames.
        if(!summit&&row>=6&&dt>0.&&dt<.59){
          vec3 beam=(vec3(pos.x,q.yz)+vec3(0.,.028,.061))*vec3(13.,36.,76.);
          float strike=smoothstep(0.,${gateImpact},dt)*exp(-sq(6.8*(dt-${gateImpact})));
          rgb+=vec3(.32,1.24,1.73)*power*strike*exp(-dot(beam,beam));
        }
      }else if(site==9){
        vec3 q=pos-vec3(0.,-.236,.478);
        vec3 hue=m==12?vec3(1.,.075,.12):m==7?vec3(.066,.369,1.):vec3(1.,.634,.227);
        float glass=m==12||m==7||m==23?3.1:.49;
        rgb+=hue*power*glass*exp(-68.*dot(q,q));
      }else if(site==10){
        float part=exp(-sq((pos.x-.56*dx)*2.77)-sq((pos.z-.426+.29*dy)*3.6));
        rgb+=vec3(.147,.134,.101)*part*power*(.4+max(0.,n.z));
      }else if(site==13){
        float beam=mix(festival.y,festival.z,smoothstep(-.97,.97,pos.x));
        float spot=exp(-sq(pos.x*3.3)-sq((pos.z-.64)*4.)-sq((pos.y-.58)*3.7));
        rgb*=mix(vec3(1.),vec3(.37,.34,.46),festival.x);
        rgb+=vec3(1.,.46,.1)*(.042+.44*albedo)*(.47+.85*max(0.,n.z))*beam;
        rgb+=(vec3(.83,.61,.49)*albedo*spot+vec3(1.,.63,.18)*(m==0||m==1?.092:.0))*festival.x;
      }
      if(m==17){
        float glitter=clamp(surge.z,0.,1.)*(.44+.98*weather);
        rgb+=glitter*(site==11?vec3(.31,.74,.69):vec3(.48,.75,.91));
      }
    }
    vec3 c=sqrt(max(vec3(0.),rgb));
    vec3 excess=max(vec3(0.),c-.72);
    c=c-excess+excess/(1.+excess*3.35);
    float veil=scattering.w*exp(-4.7*max(0.,pos.z))*(.5+.38*noiseAt(pos.xy*3.+age*.066));
    if(site==10){
      float bank=exp(-sq((pos.z-.408)*4.1))*(.43+.56*noiseAt(pos.xy*6.+age*.17));
      float opening=exp(-sq((pos.x-.61*gesture.x)*1.58)-sq((pos.z-.41+.33*gesture.y)*2.1));
      float spread=gesture.w*smoothstep(.0,.53,gesture.z);
      veil=veil*(1.-spread*opening)+bank*.91*(1.-spread*opening);
    }
    c=mix(c,scattering.rgb,veil*.44);
    if(shaded)c=airColumn(grain,pos,observer,c,age);
    if(site==4&&storm.x>0.)c+=stormAir(observer,-v,length(observer-pos));
    if(site==8)c=dustAir(grain,c,observer,-v,length(observer-pos));
    result=vec4(c,1.);
  }`;
  const depthOnly=`#version 300 es
  precision highp float;
  void main(){}`;

  // A branching channel fixed to the crest of the rain shrine. Subdivide
  // each branch in 3D once per discharge, not independently per frame.
  let channelSeed,segments;
  function lightningPath(seed=0){
    if(seed===channelSeed)return segments;
    channelSeed=seed;
    let n=(seed*157+57309)>>>0;
    const jitter=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296-.5);
    segments=[];
    function fork(a,b,width,depth){
      if(!depth){segments.push(...a,width,...b,0);return;}
      const span=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      const mid=a.map((v,i)=>(v+b[i])*.5+span*jitter()*(i===2?.24:.52));
      fork(a,mid,width,depth-1);
      fork(mid,b,width,depth-1);
    }
    const trunk=[[.119,.106,1.048],[.151,.097,1.159],[.097,.074,1.27],
      [.242,.04,1.439],[.169,.061,1.531],[.27,.018,1.735],[.48,-.059,2.68]];
    for(let i=1;i<trunk.length;i++){
      const p=trunk[i];
      p[0]+=jitter()*.064;
      p[1]+=jitter()*.106;
      fork(trunk[i-1],p,1,i===6?5:3);
      if(i<2||i===6)continue;
      const sign=i%2?1:-1;
      const split=[p[0]+sign*(.11+jitter()*.09),p[1]+jitter()*.18,p[2]-.079];
      fork(p,split,.49,3);
      for(const side of [-1,1]){
        fork(split,[split[0]+sign*(.15+.11*jitter()),split[1]+side*.095,split[2]-.13+.22*jitter()],.23,3);
      }
    }
    return segments;
  }
  const lightningVertex=`#version 300 es
    precision highp float;
    layout(location=0) in vec4 start;
    layout(location=1) in vec4 end;
    uniform vec4 base,screen;
    uniform mat3 axes,view;
    uniform vec3 eye;
    uniform float lens;
    out vec2 uv;
    flat out float span;
    flat out float energy;
    out float height;
    void main(){
      vec3 a=transpose(view)*(base.xyz-eye+axes*start.xyz*base.w);
      vec3 b=transpose(view)*(base.xyz-eye+axes*end.xyz*base.w);
      vec2 ab=b.xy/max(.001,-b.z)-a.xy/max(.001,-a.z);
      vec2 dir=ab/max(.000001,length(ab));
      float endPoint=float(gl_VertexID/2);
      float side=float(gl_VertexID%2)*2.-1.;
      vec3 p=mix(a,b,endPoint);
      float z=-p.z;
      height=mix(start.z,end.z,endPoint);
      energy=start.w;
      float radius=max(.64,lens*base.w*.0045/max(.001,z))*mix(.2,1.,energy);
      span=length(ab)*lens/radius;
      uv=vec2(mix(-6.,span+6.,endPoint),side*6.);
      vec2 offset=radius*6.*(side*vec2(-dir.y,dir.x)+(endPoint*2.-1.)*dir);
      vec2 xy=2.*(p.xy*lens+z*(screen.zw+offset))/screen.xy-z;
      gl_Position=vec4(xy,z-.01,z);
    }`;
  const lightningFragment=`#version 300 es
    precision highp float;
    in vec2 uv;
    flat in float span;
    flat in float energy;
    in float height;
    uniform float intensity,leader;
    out vec4 color;
    void main(){
      float r=length(vec2(uv.x-clamp(uv.x,0.,span),uv.y));
      float core=1.-smoothstep(.26,1.18,r);
      float bloom=exp(-.19*r*r);
      float lit=intensity*smoothstep(leader-.038,leader+.038,height);
      color=vec4(lit*sqrt(energy)*(vec3(1.,1.16,1.4)*core+vec3(.16,.31,.68)*bloom),0.);
    }`;
  // A cylindrical volume centred on the summit, in the same coordinates as
  // the terrain. Each layer covers the full azimuth. Snow behind a ridge
  // is hidden by its depth and can emerge round either flank as we orbit.
  // Time, centre, outer speed and tint. The same score drives sky light and sparks.
  const volleys=[
    [.80,-1.08,.33,1.15,1.21,0],[1.04,1.06,.34,1.13,1.12,1],
    [2.42,.92,.58,1.24,1.16,2],[2.72,-.94,.55,1.19,1.13,1],[3.39,0,.78,1.38,.88,0],
    [4.76,-1.1,.31,1.11,1.27,2],[5,1.1,.32,1.14,1.25,0],[5.54,0,.78,1.36,1.09,1]
  ];
  const fanTimes=[.05,2.08,4.39];
  function festivalLight(t,power){
    let left=0,right=0;
    for(const [at,x] of volleys){
      const v=t-at;
      if(v<0||v>1.7)continue;
      const light=exp(-v*4.9)*min(1,v*30);
      left+=light*(1-.67*x);
      right+=light*(1+.67*x);
    }
    let fan=0;
    for(const at of fanTimes)if(t>=at)fan+=.66*exp((at-t)*2.4);
    return [smooth(t/.74)*power,(left+fan)*power,(right+fan)*power];
  }
  // Immutable initial conditions, in local model space. Each row is four vec4s.
  const festivalSets=[];
  function festivalParticles(compact){
    const slot=compact?1:0;
    if(festivalSets[slot])return festivalSets[slot];
    let state=1313;
    const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
    const density=compact?.57:1,rows=[];
    const gold=[1,.52,.083],ruby=[1,.047,.078],aqua=[.08,.76,1],ivory=[1,.86,.5];
    const emit=(p,at,v,k,color,life,kind,width,trail)=>
      rows.push(...p,at,...v,k,...color,life,kind,width,trail,rand()*6.283185);
    for(const [at,x,y,z,speed,hue] of volleys){
      const origin=[x,y,z],tone=[gold,ruby,aqua][hue];
      const start=[x*.83,y,.38],flight=.55,q=1-Math.exp(-flight);
      emit(start,at-flight,[(x-start[0])/q,0,(z-start[2]+flight-q)/q],1,ivory,flight,0,.013,.27);
      emit(origin,at,[0,0,0],1,tone,.46,1,.295,0);
      emit(origin,at,[0,0,0],1,tone,1.36,1,.74,0);
      const n=Math.round((x?138:184)*density),phase=rand()*6.28;
      for(let j=0;j<n;j++){
        const h=2*(j+.5)/n-1,r=Math.sqrt(1-h*h),a=j*2.399963+phase;
        const inner=j%4===0,v=speed*(inner?.37+rand()*.29:.84+rand()*.24);
        const rgb=inner?ivory:j%5===1?gold:tone;
        const vel=[Math.cos(a)*r*v,Math.sin(a)*r*v,h*v+.13];
        const life=.95+rand()*.73+(at>4.7?.42:0);
        emit(origin,at+rand()*.027,vel,1.68,rgb,life,0,.006+rand()*.006,.19+rand()*.26);
      }
    }
    for(const at of fanTimes)for(const side of [-1,1]){
      const p=[.69*side,-.465,.35];
      emit(p,at,[0,0,0],1,gold,.42,1,.19,0);
      for(let j=0;j<103*density;j++){
        const a=rand()-.33,v=1.07+rand()*1.1;
        emit(p,at+rand()*.63,[side*v*Math.sin(a),rand()*.51-.22,v*Math.cos(a)],
          2.1,j%3?gold:ivory,.53+rand()*.7,0,.004+rand()*.005,.05+rand()*.14);
      }
      for(let j=0;j<146*density;j++){
        const v=1.1+rand()*1.83,a=rand()-.54;
        emit(p,at+rand()*.38,[side*a*v,rand()*1.89-.88,v],2.4,
          [ruby,ivory,gold,gold,ruby][j%5],1.71+rand()*1.84,2,.007+rand()*.011,0);
      }
    }
    return festivalSets[slot]=new Float32Array(rows);
  }
  const festivalVertex=`#version 300 es
    precision highp float;
    layout(location=0) in vec4 origin;
    layout(location=1) in vec4 motion;
    layout(location=2) in vec4 tint;
    layout(location=3) in vec4 shape;
    uniform vec4 base,screen;
    uniform mat3 axes,view;
    uniform vec3 eye;
    uniform float lens,elapsed,strength,narrow;
    out vec2 uv;
    flat out vec4 shine;
    flat out float kind;
    void main(){
      kind=shape.x;
      float age=elapsed-origin.w;
      gl_Position=vec4(2.,2.,2.,1.);
      if(age<0.||age>=tint.w)return;
      float along=float(gl_VertexID/2)*.2;
      float across=float(gl_VertexID%2)*2.-1.;
      float t=max(0.,age-along*shape.z);
      float k=motion.w,air=exp(-k*t),q=(1.-air)/k;
      vec3 p=origin.xyz+motion.xyz*q;
      p.z-=(kind>1.5?.84:1.)*(t-q)/k;
      // Keep a full corona above each stand in portrait framing.
      if(origin.y>0.){
        float lift=smoothstep(.4,1.,p.z)*narrow;
        p.x=mix(p.x,p.x*.70-.128,lift);
        p.z+=.277*lift;
      }
      float angle=shape.w+t*(4.5+shape.w);
      if(kind>1.5)p.xy+=.033*t*vec2(sin(angle*.64),cos(angle*.5));
      vec3 ray=transpose(view)*(base.xyz-eye+axes*p*base.w);
      float z=-ray.z;
      if(z<.011)return;
      float u=age/tint.w,scale=lens*base.w/z;
      float fade=strength*(1.-smoothstep(.49,1.,u))*smoothstep(.11,.23,p.z);
      float width=max(1.08,shape.y*scale);
      uv=vec2(across,along);
      vec2 offset;
      vec3 color=tint.rgb;
      if(kind<.5){
        vec3 dp=transpose(view)*axes*(motion.xyz*air-vec3(0.,0.,q));
        vec2 tangent=normalize(dp.xy+ray.xy*dp.z/z+vec2(.0001,0.));
        offset=width*(vec2(-tangent.y,tangent.x)*across*(1.-.65*along)+tangent*(1.-2.*along));
        fade*=.84+.16*sin(shape.w*25.+age*31.);
      }else{
        uv.y=along*2.-1.;
        if(kind<1.5){
          offset=width*uv*(.54+u);
          fade*=shape.y>.5?.29*exp(-1.42*u):exp(-4.1*u);
        }else{
          float tilt=cos(angle*1.51);
          vec2 dir=vec2(cos(angle),sin(angle));
          offset=width*(uv.x*dir+uv.y*vec2(-dir.y,dir.x)*tilt*.47);
          color=mix(color,vec3(1.,.93,.66),.59*pow(abs(tilt),11.))*(.82+.17*tilt);
        }
      }
      vec2 xy=2.*(ray.xy*lens+z*(screen.zw+offset))/screen.xy-z;
      gl_Position=vec4(xy,z-.01,z);
      shine=vec4(color,fade);
    }`;
  const festivalFragment=`#version 300 es
    precision highp float;
    in vec2 uv;
    flat in vec4 shine;
    flat in float kind;
    out vec4 frag;
    void main(){
      if(kind<.5){
        float hot=exp(-4.5*uv.y);
        float a=shine.a*(1.-uv.y)*exp(-3.85*uv.x*uv.x);
        frag=vec4((shine.rgb*(1.21+.68*hot)+.4*hot)*a,.48*a);
      }else if(kind<1.5){
        float r=dot(uv,uv),a=shine.a*exp(-4.3*r);
        frag=vec4((shine.rgb+exp(-67.*r))*a,.1*a);
      }else{
        frag=vec4(shine.rgb*shine.a,shine.a);
      }
    }`;
  const flurryVertex=`#version 300 es
    precision highp float;
    uniform vec4 base,screen,gesture;
    uniform mat3 axes,view;
    uniform vec3 eye;
    uniform float lens,cloudCount,steer;
    out vec2 uv;
    flat out vec4 state;
    float hash(float id){
      vec3 p=fract(id*vec3(.1031,.11369,.13787));
      p+=dot(p,p.yzx+19.19);
      return fract((p.x+p.y)*p.z);
    }
    void main(){
      float id=float(gl_InstanceID),t=gesture.z;
      bool cloud=id<cloudCount;
      float u=hash(id+37.),v=hash(id+241.),seed=hash(id+491.),s=hash(id+1009.);
      float sweep=t*1.43+.19*sin(3.01*t-2.)+steer;
      float radius=.34+2.96*v*v;
      float angle=u*6.2831853+sweep*(1.49-.29*radius+.25*s);
      float eddy=sin(3.*angle+7.*v-2.8*t+seed*6.);
      radius+=.081*eddy;
      vec2 radial=vec2(cos(angle),sin(angle)),tangent=vec2(-radial.y,radial.x);
      float fall=.17+.23*s;
      float life=fract(seed-t*fall*.47);
      float h=2.12*life+.12*eddy+.13*sin(2.*angle+t+v*7.)-gesture.y*.24;
      float fade=smoothstep(0.,.09,life)*(1.-smoothstep(.88,1.,life));
      float gust=.81+.19*sin(3.01*t-2.);
      float band=.67+.33*sin(3.*angle-3.8*t+5.*h+2.*v);
      if(cloud){
        // Slow streamers over the saddle and denser, faster spindrift
        // skimming the lake. Neither has an origin at the glint.
        bool ground=gl_InstanceID%3==0;
        if(ground){
          radius=.68+1.04*v+.09*eddy;
          h=.124+.14*s+.077*eddy;
        }else h=.18+1.45*seed+.18*eddy-.19*gesture.y;
        fade=(ground?1.05:.73)*(.5+.5*band);
      }
      vec3 p=vec3(radius*radial,max(.034,h));
      vec3 ray=transpose(view)*(base.xyz-eye+axes*p*base.w);
      float z=-ray.z;
      if(z<.011){gl_Position=vec4(2.,2.,2.,1.);return;}
      vec3 wind=transpose(view)*axes*vec3(tangent*(1.27+.72*radius)+radial*.29*eddy,
        cloud?.15*eddy:-fall+.32*eddy+.27*cos(3.*angle+4.*t));
      vec2 speed=wind.xy+ray.xy*wind.z/z;
      float scale=lens*base.w/z;
      vec2 along=normalize(speed+vec2(.0001,0.)),across=vec2(-along.y,along.x);
      uv=vec2(float(gl_VertexID%2),float(gl_VertexID/2))*2.-1.;
      vec2 offset;
      float strength=fade*gesture.w*gust*smoothstep(.011,.011+.58*base.w,z);
      if(cloud){
        float spread=.49+.51*s;
        offset=scale*spread*(along*uv.x*(.81+.52*length(speed))+
          across*uv.y*(.097+.34*seed));
        strength*=.33+.34*seed;
      }else{
        float r=clamp(scale*(.00175+.0047*s*s*s),.69,4.7);
        float len=min(22.,scale*length(speed)*(.0031+.0065*s)*gust);
        offset=along*uv.x*(r+len)+across*uv.y*r;
        strength*=(.36+.61*s)*(.58+.59*band)*smoothstep(.02,.18,h);
      }
      vec2 xy=2.*(ray.xy*lens+z*(screen.zw+offset))/screen.xy-z;
      gl_Position=vec4(xy,z-.01,z);
      state=vec4(seed,strength,cloud?1.:0.,t);
    }`;
  const flurryFragment=`#version 300 es
    precision highp float;
    uniform sampler2D grain;
    in vec2 uv;
    flat in vec4 state;
    out vec4 result;
    float gustNoise(vec2 p){
      vec2 d=fract(p);
      return textureLod(grain,(floor(p)+.5+d*d*(3.-2.*d))/256.,0.).r;
    }
    void main(){
      float r2=dot(uv,uv);
      if(r2>=1.)discard;
      float alpha=state.y;
      vec3 tint=vec3(.93,.97,1.);
      if(state.z>.5){
        vec2 p=uv*vec2(4.1,2.3)+state.x*173.-vec2(state.w*2.9,.33*state.w);
        float n=gustNoise(p);
        p.y+=n*.94;
        n=.39*n+.34*gustNoise(p*2.17)+.19*gustNoise(p*4.53)+.08*gustNoise(p*9.17);
        float plume=smoothstep(.23,.81,n+.11-.21*r2);
        alpha*=plume*(1.-r2)*(1.-r2);
        tint=mix(vec3(.51,.64,.76),vec3(.95,.983,1.),n);
      }else alpha*=(1.-r2)*(1.-r2);
      result=vec4(tint*alpha,alpha);
    }`;
  // Anchor the front to the pediment, then run along the arcades, dome
  // ribs and lantern. The same local sources drive both render paths.
  const hearths=(()=>{
    const row=[];
    function add(x,y,z,at,w,h){
      const seed=(row.length+1)*.618033989;
      row.push([x,y,z,at,w,h,seed%1,0]);
    }
    for(let i=-5;i<=5;i++){
      const d=abs(i)*.046;
      add(i*.046,-.6,.586-d*.37,d*2,.078,.24+.067*cos(i*7.6));
    }
    for(const s of [-1,1]){
      for(let i=0;i<3;i++)add(s*(.094+.048*i),-.572,.233+.086*i,.63-.12*i,.065,.26);
      for(let i=0;i<5;i++){
        const a=s*(.728+i*.151);
        add(.573*sin(a),-.573*cos(a),.238+.028*sin(i*1.24),1.05+i*.184,.11,.224+.082*sin(i*5.7));
      }
      for(let i=-1;i<=1;i++)add(s*.466+i*.083,.135,.423-.034*abs(i),2.04+i*.11,.124,.306);
    }
    function ring(n,r,z,delay,w,h,offset){
      for(let i=0;i<n;i++){
        const a=(i+offset)*tau/n;
        add(sin(a)*r,-cos(a)*r,z,delay+.54*(1-cos(a))+.135*sin(i*21.6),
          w,h*(.89+.2*sin(i*9.1)+.14*cos(3.17*i)));
      }
    }
    ring(28,.384,.32,.55,.068,.273,.5);
    ring(23,.462,.535,1.03,.104,.281,.22);
    ring(24,.372,.608,1.42,.067,.258,.5);
    ring(17,.367,.731,1.74,.124,.376,.3);
    ring(13,.292,.921,2.22,.119,.294,.15);
    ring(9,.166,1.012,2.46,.135,.452,.54);
    ring(4,.071,1.124,2.89,.098,.282,.14);
    // A deep layer of rolling orange plumes, the main fire, and a fine
    // fringe that hugs the roofs. The three layers rise at different speeds.
    const plumes=[],fringe=[];
    for(const [x,y,z,at,w,h,seed] of row){
      const a=seed*43.6;
      if(seed<.39&&z>.33){
        plumes.push([x,y,z,at+.27,w*1.52,h*(1.31+.39*cos(a)),(seed+.43)%1,2]);
      }
      if(seed<.76){
        const r=max(.06,hypot(x,y)),offset=.032+.018*sin(a);
        fringe.push([x+(x*offset-y*.03)/r,y+(y*offset+x*.03)/r,z-.008,
          at+.05,w*.55,h*(.4+.31*seed),1-seed,3]);
      }
    }
    // Fire spills down over the lip of the portico and licks the steps.
    for(let i=-7;i<=7;i++){
      const x=.031*i;
      fringe.push([x,-.602,.489,.4+abs(x)*2,.034,.094+.052*cos(i*5.1),(i+8)*.618034%1,3]);
      if(abs(i)>2)fringe.push([x,-.583,.202,.91+abs(x)*1.7,.044,.137+.069*sin(i*5.5),(i+8)*.41421%1,3]);
    }
    return [...plumes,...row,...fringe];
  })();
  // The quads stand on the actual ledges. Camera right sets their width,
  // local Z sets their rise. The opaque building depth clips the far side.
  const fireVertex=`#version 300 es
    precision highp float;
    layout(location=0) in vec4 origin;
    layout(location=1) in vec4 shape;
    uniform vec4 base,screen,gesture;
    uniform mat3 axes,view;
    uniform vec3 eye;
    uniform float lens;
    uniform bool mirrorView;
    out vec2 uv;
    flat out vec4 state;
    void main(){
      float age=gesture.z-origin.w;
      float seed=shape.z;
      bool smoke=shape.w==1.,plume=shape.w==2.,fringe=shape.w==3.;
      float open=smoothstep(0.,.46,age);
      float blaze=gesture.w*open;
      if(blaze<.0001){gl_Position=vec4(2.,2.,2.,1.);return;}
      float t=gesture.z;
      float angle=seed*49.28;
      vec3 side=transpose(axes)*view[0];
      vec3 p=origin.xyz;
      uv=vec2(float(gl_VertexID%2)*2.-1.,float(gl_VertexID/2));
      float wind=.22+1.15*gesture.x;
      float extent=shape.y*(.4+.6*open)*(.34+.66*gesture.w);
      float breadth=shape.x;
      if(smoke){
        float cycle=fract(t*(.31+.16*seed)+angle);
        float life=min(1.,max(0.,(age-.09)*.56));
        float lift=cycle*life;
        p.z+=.09+lift*(.96+seed*.57);
        p+=side*(lift*(wind+.074*sin(angle+lift*7.))+.048*sin(angle+t*2.));
        breadth*=.48+lift*.71;
        extent=breadth*1.88;
        p.z-=extent*.42;
        blaze*=sin(cycle*3.14159)*smoothstep(.19,.89,age);
      }else{
        float gust=sin(3.45*t+origin.x*14.+origin.z*8.+origin.y*6.);
        float pulse=sin(angle+4.37*t+sin(t*5.7+angle*2.));
        float surge=.5+.5*pulse;
        extent*=plume?.77+.58*surge:fringe?.76+.49*surge:.66+.49*surge;
        extent*=1.+.17*sin(t*7.86+angle)+.109*sin(t*15.39+angle*1.4)+.18*gust-.21*gesture.y;
        breadth*=.72+.15*gust+.13*surge;
        blaze*=(.74+.14*gust+.12*sin(angle+t*5.92))*(plume?.7:fringe?.94:.97);
        p+=side*(wind*.53+.165*pulse)*extent*uv.y;
      }
      p.z+=uv.y*extent;
      p+=side*uv.x*breadth;
      if(mirrorView)p.z=.03-p.z;
      vec3 ray=transpose(view)*(base.xyz-eye+axes*p*base.w);
      float z=-ray.z;
      vec2 xy=2.*(ray.xy*lens+z*screen.zw)/screen.xy-z;
      gl_Position=vec4(xy,z-.01,z);
      state=vec4(seed,blaze,shape.w,t);
    }`;
  const fireFragment=`#version 300 es
    precision highp float;
    uniform sampler2D grain;
    in vec2 uv;
    flat in vec4 state;
    out vec4 result;
    float burnNoise(vec2 p){
      vec2 f=fract(p);
      return textureLod(grain,(floor(p)+.5+f*f*(3.-2.*f))/256.,0.).r;
    }
    void main(){
      float seed=state.x,t=state.w;
      vec2 q=uv;
      vec2 shift=vec2(123.*seed,253.*seed);
      if(state.z==1.){
        vec2 d=vec2(q.x,q.y*2.-1.);
        vec2 p=d*2.36+shift-vec2(t*.59,t*.81);
        float n=.55*burnNoise(p)+.28*burnNoise(p*2.27)+.17*burnNoise(p*5.83);
        float soot=1.-smoothstep(.11,.98,length(d)+.9*(.48-n));
        float alpha=state.y*soot*(.4+.42*n);
        vec3 c=mix(vec3(.087,.073,.072),vec3(.44,.331,.245),smoothstep(.3,.86,n));
        c+=vec3(.32,.067,.013)*(1.-q.y)*(1.-q.y);
        result=vec4(c*alpha,alpha);
        return;
      }
      bool plume=state.z==2.,fringe=state.z==3.;
      float speed=plume?2.21:fringe?6.76:4.02;
      vec2 p=vec2(q.x*1.95,q.y*3.63-t*(speed+seed*1.89))+shift;
      float eddy=burnNoise(p*.77)-.5;
      p.x+=eddy*.94;
      p.y+=.43*burnNoise(p.yx*1.7);
      float n=.46*burnNoise(p)+.29*burnNoise(p*2.07)+.16*burnNoise(p*4.35)+.09*burnNoise(p*9.12);
      float fold=burnNoise(vec2(p.x*1.53,p.y*.56)+vec2(0.,-t*.69));
      float x=abs(q.x+q.y*(.89*eddy+.21*sin(11.*q.y-5.*t+seed*36.))+.26*(fold-.5));
      float heat=.85-1.03*q.y-1.11*x+(n-.47)*(1.1+1.31*q.y)+.45*(fold-.47);
      float edge=(1.-smoothstep(.69,1.,abs(q.x)))*(1.-smoothstep(.81,1.,q.y))*smoothstep(0.,.078,q.y);
      float flame=smoothstep(.015,.24,heat);
      float light=exp(-4.1*dot(q,q));
      float temp=heat+.28*(fold-.42)+(fringe?.21:plume?-.27:0.);
      vec3 color=mix(vec3(.73,.038,.002),vec3(1.,.275,.009),smoothstep(-.11,.32,temp));
      color=mix(color,vec3(1.,.73,.085),smoothstep(.27,.64,temp));
      color=mix(color,vec3(1.,.99,.81),smoothstep(.56,.93,temp));
      float alpha=state.y*edge*flame;
      result=vec4(color*alpha+vec3(.19,.043,.003)*light*edge*state.y,alpha);
    }`;
  function attachMotion(id,v,i,walkways,rig){
    if(!rig)return;
    const key=String(id),{first,last,rest,end,rows,blocks,delta}=rig;
    let previous=0,mechanism;
    if(id===10){
      mechanism=(v,open)=>{
        if(previous===open)return;
        previous=open;
        const tip=bridgePoint(open,.384,.024);
        const a=(1-open)*1.546,ca=cos(a),sa=sin(a);
        for(let j=first;j<last;j+=8){
          const k=j-first;
          if(j<end){
            const d=hingeY-rest[k+1],z=rest[k+2]-hingeZ;
            v[j+1]=hingeY-d*ca+z*sa;
            v[j+2]=hingeZ+d*sa+z*ca;
          }else{
            const u=rest[k+1],z=rest[k+2];
            v[j]=rest[k]*(1.24-.24*u);
            v[j+1]=-.664+u*(tip[1]+.664)+z*(1-open);
            v[j+2]=.496+u*(tip[2]-.496)-.018*sin(PI*u)*open+z;
          }
        }
        return [first,v.subarray(first,last)];
      };
    }else if(id===11){
      mechanism=(v,pose)=>{
        if(pose===previous)return;
        previous=pose;
        const t=4.2*clamp(pose);
        for(const row of rows){
          const a=smooth((t-row.delay)/1.62);
          const bow=4*a*(1-a);
          for(let j=row.start;j<row.end;j+=8){
            const k=j-first,i=k/2;
            v[j]=rest[k]+delta[i]*a;
            v[j+1]=rest[k+1]+delta[i+1]*a;
            v[j+2]=rest[k+2]+delta[i+2]*a+delta[i+3]*bow;
          }
        }
        for(const b of blocks){
          const lift=b.height*smooth((t-b.delay)/2.36);
          for(let j=b.start;j<b.end;j+=8){
            // The fourth part attribute is free on this non-rotating site.
            v[j+2]=rest[j-first+2]+lift;
            v[j+7]=lift;
          }
        }
        return [first,v.subarray(first,last)];
      };
    }else return;
    return (pose,power)=>{
      const patch=mechanism(v,pose,power);
      if(patch)pickMesh(key,v,i,walkways,patch[0]);
      return patch;
    };
  }
  function renderer(gl,phone){
    const cache=new Map();
    const staging=Immersion.meshes(gl,cache,profiles,palette,attachMotion);
    let requested;
    function request(id){requested=id;staging.request(id);}
    let normal,depth,shadow,buffer,shadowKey;
    const res=phone?768:1536;
    const prepared=new Map();
    function warmup(){
      const queue=[[shade,vertex],[depthOnly,vertex],...valley.shaders,
        [festivalFragment,festivalVertex],[flurryFragment,flurryVertex],
        [fireFragment,fireVertex],[lightningFragment,lightningVertex]];
      for(const [fs,vs] of queue)prepared.set(fs,atlasSubmitProgram(gl,vs,fs));
      return [...prepared.values()];
    }
    function ready(){
      for(const [fs,p] of prepared)prepared.set(fs,atlasReadyProgram(gl,p));
    }
    const valley=AtlasRelief.create(gl,phone,program);
    let festivalPass;
    function drawFestival(hero,c,env){
      const frame=gestureFrame(c,env,hero);
      if(!c.view||!frame)return;
      if(!festivalPass){
        const rows=festivalParticles(phone),vao=gl.createVertexArray();
        festivalPass={...program(festivalFragment,festivalVertex),vao,count:rows.length/16};
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER,rows,gl.STATIC_DRAW);
        for(let i=0;i<4;i++){
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i,4,gl.FLOAT,false,64,16*i);
          gl.vertexAttribDivisor(i,1);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER,null);
      }
      const {p,u,vao,count}=festivalPass;
      gl.useProgram(p);gl.bindVertexArray(vao);
      gl.uniform3fv(u.eye,c.view.eye);
      gl.uniformMatrix3fv(u.view,false,c.view.basis);
      gl.uniformMatrix3fv(u.axes,false,hero.axes);
      gl.uniform4fv(u.base,hero.base);
      gl.uniform4f(u.screen,env.width,env.height,c.x,env.height-c.y);
      gl.uniform1f(u.lens,c.view.lens);
      gl.uniform1f(u.elapsed,frame.t);
      gl.uniform1f(u.strength,frame.power);
      gl.uniform1f(u.narrow,Math.min(1,Math.max(0,(1-env.width/env.height)*2.18)));
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,12,count);
      gl.disable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(true);
    }
    let snowPass;
    function drawFlurry(hero,c,env){
      const fx=env.interaction;
      if(!c.view||fx?.id!==1||!fx.power||env.still)return;
      if(!snowPass)snowPass={...program(flurryFragment,flurryVertex),vao:gl.createVertexArray()};
      const {p,u,vao}=snowPass;
      gl.useProgram(p);
      gl.bindVertexArray(vao);
      gl.uniform3fv(u.eye,c.view.eye);
      gl.uniformMatrix3fv(u.view,false,c.view.basis);
      gl.uniformMatrix3fv(u.axes,false,hero.axes);
      gl.uniform4fv(u.base,hero.base);
      gl.uniform4f(u.screen,env.width,env.height,c.x,env.height-c.y);
      gl.uniform1f(u.lens,c.view.lens);
      gl.uniform1i(u.grain,4);
      gl.uniform1f(u.steer,fx.turn??fx.dx*fx.age*2.1);
      gl.uniform4f(u.gesture,fx.dx,fx.dy,fx.age,fx.power);
      const clouds=phone?78:114;
      gl.uniform1f(u.cloudCount,clouds);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,clouds+(phone?6700:14600));
      gl.disable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(true);
    }
    let firePass;
    function drawFire(hero,c,env,mirror=false){
      const fx=env.interaction;
      if(!c.view||hero.id!==6||fx?.id!==6||env.still||!fx.power)return;
      if(!firePass){
        const haze=[];
        for(const [x,y,z,delay,,,seed,layer] of hearths){
          if(layer||z<.48||seed>.46)continue;
          haze.push([x,y,z,delay,.31+.21*seed,0,seed,1]);
        }
        const vao=gl.createVertexArray(),buffer=gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([...haze,...hearths].flat()),gl.STATIC_DRAW);
        for(let j=0;j<2;j++){
          gl.enableVertexAttribArray(j);
          gl.vertexAttribPointer(j,4,gl.FLOAT,false,32,j*16);
          gl.vertexAttribDivisor(j,1);
        }
        firePass={...program(fireFragment,fireVertex),vao,count:haze.length+hearths.length};
      }
      const {p,u,vao,count}=firePass;
      gl.useProgram(p);
      gl.bindVertexArray(vao);
      gl.uniform3fv(u.eye,c.view.eye);
      gl.uniformMatrix3fv(u.view,false,c.view.basis);
      gl.uniformMatrix3fv(u.axes,false,hero.axes);
      gl.uniform4fv(u.base,hero.base);
      gl.uniform4f(u.screen,env.width,env.height,c.x,env.height-c.y);
      gl.uniform1f(u.lens,c.view.lens);
      gl.uniform1i(u.mirrorView,mirror?1:0);
      gl.uniform1i(u.grain,4);
      gl.uniform4f(u.gesture,fx.dx,fx.dy,fx.age,fx.power);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count);
      gl.disable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(true);
    }
    let discharge;
    function drawLightning(hero,c,env){
      const fx=env.interaction;
      if(!c.view||hero.id!==4||fx?.id!==4||env.still)return;
      const arc=lightningChannel(fx);
      if(!arc)return;
      if(!discharge){
        const vao=gl.createVertexArray(),vbo=gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
        for(let j=0;j<2;j++){
          gl.enableVertexAttribArray(j);
          gl.vertexAttribPointer(j,4,gl.FLOAT,false,32,j*16);
          gl.vertexAttribDivisor(j,1);
        }
        discharge={...program(lightningFragment,lightningVertex),vao,vbo};
      }
      const {p,u,vao,vbo}=discharge;
      const path=lightningPath(fx.start);
      if(discharge.path!==path){
        gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(path),gl.DYNAMIC_DRAW);
        discharge.path=path;
      }
      gl.useProgram(p);
      gl.bindVertexArray(vao);
      gl.uniform3fv(u.eye,c.view.eye);
      gl.uniformMatrix3fv(u.view,false,c.view.basis);
      gl.uniformMatrix3fv(u.axes,false,hero.axes);
      gl.uniform4fv(u.base,hero.base);
      gl.uniform1f(u.lens,c.view.lens);
      gl.uniform4f(u.screen,env.width,env.height,c.x,env.height-c.y);
      gl.uniform1f(u.leader,arc.height);
      gl.uniform1f(u.intensity,arc.energy);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,path.length/8);
      gl.disable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(true);
    }
    function program(fragment,vs=vertex){
      const existing=prepared.get(fragment);
      if(!existing)return atlasReadyProgram(gl,atlasSubmitProgram(gl,vs,fragment));
      prepared.delete(fragment);
      return existing;
    }
    function init(){
      normal=program(shade);
      depth=program(depthOnly);
      gl.activeTexture(gl.TEXTURE11);
      shadow=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,shadow);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,res,res,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      buffer=gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0);
      gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow depth target unavailable');
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
    function geometry(item){
      const key=item.id+(item.small?'s':'');
      if(cache.has(key)){
        const data=cache.get(key);
        picking=data.hit;
        return data;
      }
      const {v,i,move}=build(item.id,item.small);
      const vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
      gl.bufferData(gl.ARRAY_BUFFER,v,move?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i,gl.STATIC_DRAW);
      for(let j=0;j<2;j++){
        gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,4,gl.FLOAT,false,32,j*16);
      }
      const paint=palette(item.id).flatMap(rgb=>[rgb>>16,rgb>>8&255,rgb&255].map(x=>x/255));
      const data={vao,vbo,ibo,count:i.length,paint,move,hit:picking,bytes:v.byteLength+i.byteLength};
      cache.set(key,data);
      staging.prune(key);
      return data;
    }
    function illuminate(u,id,env,onlyDepth=false){
      const [dir,key,sky,air]=lighting(id,env);
      gl.uniform3fv(u.keyRay,dir);
      if(onlyDepth)return;
      setWeather(gl,u,id,env);
      gl.uniform3fv(u.sunlight,key);
      gl.uniform3fv(u.skylight,sky);
      gl.uniform4fv(u.scattering,air);
      gl.uniform1i(u.site,id);
    }
    function drawOne(item,c,env,cast,reflection=false){
      const {p,u}=cast?depth:normal;
      const data=geometry(item);
      const patch=data.move?.(...sceneMotion(item,env));
      if(patch){
        gl.bindBuffer(gl.ARRAY_BUFFER,data.vbo);
        gl.bufferSubData(gl.ARRAY_BUFFER,patch[0]*4,patch[1]);
      }
      gl.useProgram(p);
      gl.bindVertexArray(data.vao);
      illuminate(u,item.id,env,cast);
      if(cast)gl.uniform1i(u.site,item.id);
      setGesture(gl,u,c,env,item);
      gl.uniform1f(u.age,env.still?0:env.age);
      if(!cast)gl.uniform1f(u.rainPhase,item.id===4?max(env.exhibition?env.climate?.accent??0:-1,
        env.interaction?.id===4?env.interaction.power:-1):-1);
      gl.uniform1f(u.progress,item.progress);
      gl.uniform1i(u.casting,cast?1:0);
      if(!cast){
        const {eye,basis,lens}=c.view||{eye:[0,0,c.d],basis:[1,0,0,0,1,0,0,0,1],lens:c.r*Math.sqrt(c.d*c.d-1)};
        const {base,axes}=item;
        const from=eye.map((x,j)=>(x-base[j])/base[3]);
        const observer=[0,3,6].map(k=>from.reduce((sum,v,i)=>sum+v*axes[i+k],0));
        if(reflection)observer[2]=.03-observer[2];
        gl.uniform1i(u.mirrorView,reflection?1:0);
        valley.materials(u);
        gl.uniform3fv(u.paint,data.paint);
        gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.observer,observer);
        gl.uniformMatrix3fv(u.view,false,basis);
        gl.uniformMatrix3fv(u.axes,false,axes);
        gl.uniform4fv(u.base,base);
        gl.uniform1f(u.lens,lens);
        gl.uniform4f(u.screen,env.width,env.height,c.x,env.height-c.y);
        gl.uniform1i(u.grain,4);gl.uniform1i(u.modelShadow,11);
        gl.uniform1i(u.shaded,item.hero?1:0);
        if(item.hero)gl.canvas.dataset.triangles=String(data.count/3);
      }
      gl.drawElements(gl.TRIANGLES,data.count,gl.UNSIGNED_INT,0);
    }
    // First render a light-space depth texture. The geographic terrain pass
    // receives the same shadow as the arches and stairs, in site coordinates.
    function prepare(c,env,w,h,world,u){
      const list=env.models||[],hero=list.find(m=>m.hero);
      if(!list.length){
        if(u.storm)gl.uniform2f(u.storm,0,0);
        if(u.sandWind)gl.uniform4f(u.sandWind,0,0,0,0);
        picking=null;
        if(cache.size>1)staging.prune(String(requested??''),'');
        if(gl.canvas.dataset.landmark){
          delete gl.canvas.dataset.landmark;delete gl.canvas.dataset.triangles;
        }
        gl.uniform4f(u.plinth,0,0,0,0);
        return;
      }
      if(!normal)init();
      const ids=list.map(m=>m.id).join(',');
      if(gl.canvas.dataset.landmark!==ids)gl.canvas.dataset.landmark=ids;
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      if(hero){
        const key=[hero.id,hero.small,env.quality>=2?Math.floor(hero.progress*20):hero.progress,env.still?0:Math.floor(env.age*8),
          hero.id===4?min(.42,stormLight(4,env)[0]):hero.id===10?env.bridge||0:
            hero.id===11?sceneMotion(hero,env)[0]:hero.id===12?Math.ceil((env.interaction?.age||0)*16):0].join('/');
        if(key!==shadowKey){
          gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);
          gl.viewport(0,0,res,res);gl.clear(gl.DEPTH_BUFFER_BIT);
          drawOne(hero,c,env,true);
          gl.bindVertexArray(null);
          gl.bindFramebuffer(gl.FRAMEBUFFER,null);
          gl.viewport(0,0,w,h);
          gl.useProgram(world);shadowKey=key;
        }
        valley.prepare(hero,w,h,world,u);
        illuminate(u,hero.id,env);
        gl.uniform4fv(u.plinth,hero.base);
        gl.uniformMatrix3fv(u.localAxes,false,hero.axes);
        gl.uniform1f(u.unfold,hero.progress);
        gl.uniform1i(u.modelShadow,11);
      }else gl.uniform4f(u.plinth,0,0,0,0);
      gl.depthFunc(gl.ALWAYS);
    }
    let lake;
    function reflectionPass(hero,c,env){
      const ratio=Math.min(phone?[.36,.30,.23,.18][env.quality||0]:.55,1152/gl.drawingBufferWidth,928/gl.drawingBufferHeight);
      const w=Math.max(1,Math.floor(gl.drawingBufferWidth*ratio));
      const h=Math.max(1,Math.floor(gl.drawingBufferHeight*ratio));
      if(!lake)lake={target:gl.createFramebuffer(),color:gl.createTexture(),z:gl.createRenderbuffer()};
      gl.bindFramebuffer(gl.FRAMEBUFFER,lake.target);
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D,lake.color);
      if(w!==lake.w||h!==lake.h){
        lake.w=w;lake.h=h;
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,lake.color,0);
        gl.bindRenderbuffer(gl.RENDERBUFFER,lake.z);
        gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,lake.z);
        gl.bindRenderbuffer(gl.RENDERBUFFER,null);
      }
      gl.viewport(0,0,w,h);
      gl.clearColor(0,0,0,0);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      drawOne(hero,c,env,false,true);
      if(hero.id===6)drawFire(hero,c,env,true);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
    }
    function finish(c,env,world,previous){
      if(!env.models?.length)return;
      gl.depthFunc(gl.LESS);
      const hero=env.models.find(m=>m.hero);
      if(hero){
        reflectionPass(hero,c,env);
        valley.draw(hero,c,env);
        gl.activeTexture(gl.TEXTURE5);
        gl.bindTexture(gl.TEXTURE_2D,previous);
      }
      for(const item of env.models)drawOne(item,c,env,false);
      if(hero)drawLightning(hero,c,env);
      if(hero?.id===1)drawFlurry(hero,c,env);
      if(hero?.id===6)drawFire(hero,c,env);
      if(hero?.id===13)drawFestival(hero,c,env);
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(world);
    }
    return {prepare,finish,warmup,ready,request,waiting:staging.waiting};
  }
  // The map has pins only, even at maximum zoom. On the return flight
  // the selected model folds away before the pin layer becomes visible.
  const pinFadeEnd = .55;
  function models(c,env,world,works,now){
    const shot=c.shot;
    if(!enabled || !shot?.model || c.focus<=pinFadeEnd || !sites[shot.id])return [];
    const work=works.find(w=>w.id===shot.id);
    if(!work)return [];
    const {id}=work;
    const rise=env.still||shot.instant?1:clamp((now-shot.start-shot.wait)/(shot.riseDuration??1390));
    const progress=min(rise,smooth((c.focus-pinFadeEnd)/(.88-pinFadeEnd)));
    if(progress<.001)return [];
    const alt=work.altitude??world.altitude(id);
    const p=AtlasPlanet.project(c,work.lat,work.lon,alt);
    if(p.depth<.008 || p.x<-.3*env.width || p.x>1.3*env.width ||
      p.y<-.3*env.height || p.y>1.3*env.height)return [];
    const {center,east,north}=AtlasJourney.locate(c,work,1);
    const [orientation,unit]=sites[id];
    const angle=rad*orientation;
    const side=east.map((x,k)=>x*cos(angle)-north[k]*sin(angle));
    const forward=north.map((x,k)=>x*cos(angle)+east[k]*sin(angle));
    const shell=1+alt*(1.36-.36*alt)*(.043-.029*c.focus);
    // Tilting up to survey altitude restores the geographical basemap.
    const detail=1-smooth((shot.orbit.pitch-22)/26);
    return [{id,small:!!env.software,hero:true,progress,detail,axes:[...side,...forward,...center],
      base:[...center.map(x=>x*shell),unit],x:p.x,y:p.y}];
  }
  function flatSize(c,env){
    return min(env.height*.54,env.width*.83)*smooth((c.focus-.38)/.62);
  }
  // Both renderers project the same architectural profile as their visible
  // mesh. No pixel readbacks or duplicate full-resolution meshes are needed.
  function projectSite(c,env,item){
    const points=profiles.get(item.id+(item.small?'s':''));
    if(!points)return [];
    const project=projector(c,env,item);
    return points.map(p=>project(...p));
  }
  // In the orthographic fallback, keep the sight line below the royal canopy.
  // Projection, visibility and triangle sorting must all use the same pitch.
  const flatPitch=id=>id===13?[.32,.9474]:[.66,.75];
  function projector(c,env,item){
    const {axes:a,base:b}=item;
    if(!c.view){
      const angle=(Math.round(c.heading||0)-sites[item.id][0])*rad;
      const [up,forward]=flatPitch(item.id);
      const ca=cos(angle),sa=sin(angle),s=flatSize(c,env)*284/640*(item.framing??1);
      return (x,y,z)=>({
        x:item.x+s*(ca*x-sa*y),y:item.y-s*(up*(sa*x+ca*y)+forward*z),depth:1
      });
    }
    return (x,y,z)=>AtlasPlanet.projectPoint(c,
      b[0]+b[3]*(a[0]*x+a[3]*y+a[6]*z),
      b[1]+b[3]*(a[1]*x+a[4]*y+a[7]*z),
      b[2]+b[3]*(a[2]*x+a[5]*y+a[8]*z));
  }
  // Test the closest real triangle, including the lower quay outside the
  // building's outline. An open doorway has no front face to pick, so test
  // its threshold plane up to the first wall or other occluder.
  function templeHit(c,env,item,x,y){
    if(!picking?.walkways.length || picking.key!==item.id+(item.small?'s':''))return false;
    let eye,ray;
    if(c.view){
      const {basis:m,lens}=c.view,{axes:a,base:b}=item;
      const u=(x-c.x)/lens,v=(c.y-y)/lens;
      const local=p=>[0,3,6].map(k=>p[0]*a[k]+p[1]*a[k+1]+p[2]*a[k+2]);
      eye=local(c.view.eye.map((n,j)=>(n-b[j])/b[3]));
      ray=local([0,1,2].map(j=>m[j]*u+m[j+3]*v-m[j+6]));
    }else{
      const angle=(Math.round(c.heading||0)-sites[item.id][0])*rad;
      const s=flatSize(c,env)*284/640*(item.framing??1);
      const u=(x-item.x)/s,v=((item.y-y)/s-2*.75)/.66;
      eye=[u*cos(angle)+v*sin(angle),v*cos(angle)-u*sin(angle),2];
      ray=[.75*sin(angle),.75*cos(angle),-.66];
    }
    const hit={distance:32,triangle:-1};
    blocked(picking.key,eye,ray,hit);
    if(picking.walkways.some(([start,end])=>hit.triangle>=start&&hit.triangle<end))return true;
    if(item.id===7||item.id===5||item.id===10||item.id===11||item.id===12)return false;
    if(item.id===8){
      const t=((ray[1]>0?-.115:.139)-eye[1])/ray[1];
      const z=eye[2]+ray[2]*t;
      return t>0&&t<hit.distance&&abs(eye[0]+ray[0]*t)<.062&&z>.18&&z<.461;
    }
    const t=((ray[1]>0?-.083:.23)-eye[1])/ray[1];
    if(!(t>0&&t<hit.distance))return false;
    const dx=abs(eye[0]+ray[0]*t)-.119,z=eye[2]+ray[2]*t;
    return abs(dx)<.067&&z>=.677&&z<.837;
  }
  function interactionPoint(c,env,item){
    const p=item?.id===10?bridgeMarker(env.bridge||0):details[item?.id];
    if(!p||item.progress<.995)return {x:0,y:0,visible:false};
    const {x,y,depth}=projector(c,env,item)(...p);
    const {id,axes:a,base:b}=item;
    const angle=(Math.round(c.heading||0)-sites[id][0])*rad;
    let ray;
    if(c.view){
      const eye=c.view.eye.map((v,j)=>(v-b[j])/b[3]);
      const v=p.map((v,j)=>eye[0]*a[j*3]+eye[1]*a[j*3+1]+eye[2]*a[j*3+2]-v);
      const length=hypot(...v);
      ray=v.map(n=>n/length);
    }else{
      const [up,forward]=flatPitch(id);
      ray=[-forward*sin(angle),-forward*cos(angle),up];
    }
    // projectPoint.depth measures incidence on a spherical shell. At low
    // pitch temple roofs can sit above the eye. Only -1 is behind the lens.
    const visible=depth!==-1&&x>0&&x<env.width&&y>0&&y<env.height&&
      !((id===9||id===13)&&ray[1]>-.12)&&!blocked(id+(item.small?'s':''),p,ray);
    return {x,y,visible};
  }

  // Canvas-only devices rasterize a low-detail copy of the same mesh once
  // per angle. The basemap is still supplied by the globe's own CPU renderer.
  function software(){
    let key='',surface,moving;
    return (ctx,c,env,scale)=>{
      const item=env.models?.find(m=>m.hero);
      if(!item||c.focus<.38)return;
      const bearing=Math.round(c.heading||0),animated=item.id===10||item.id===11;
      const pose=animated?sceneMotion(item,env):[0,0];
      if(item.id===10)pose[0]=Math.round(pose[0]*48)/48;
      const stamp=[item.id,bearing,...pose].join('/');
      if(key!==stamp){
        if(moving?.id!==item.id)moving=animated?{id:item.id,...build(item.id,true)}:null;
        const {v,i,move}=moving??build(item.id,true),colors=palette(item.id);
        move?.(...pose);
        const a=(bearing-sites[item.id][0])*rad,ca=cos(a),sa=sin(a);
        const width=640;
        surface=document.createElement('canvas');
        surface.width=surface.height=width;
        const g=surface.getContext('2d');
        const [up,forward]=flatPitch(item.id);
        const points=[],faces=[];
        for(let j=0;j<v.length;j+=8){
          const x=ca*v[j]-sa*v[j+1],y=sa*v[j]+ca*v[j+1],z=max(0,v[j+2]);
          points.push([320+284*x,393-284*(up*y+forward*z),forward*y-up*z]);
        }
        for(let j=0;j<i.length;j+=3){
          const p=points[i[j]],q=points[i[j+1]],r=points[i[j+2]];
          const x=q[0]-p[0],y=q[1]-p[1],z=284*(q[2]-p[2]);
          const X=r[0]-p[0],Y=r[1]-p[1],Z=284*(r[2]-p[2]);
          const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;
          if(abs(nz)<.5)continue;
          const light=.58+.66*abs((nx*.62+ny*.72+nz*.32)/hypot(nx,ny,nz));
          const m=v[8*i[j]+3];
          const rgb=item.id===7&&m===aqua?0x255765:colors[m];
          const color='rgb('+[rgb>>16,rgb>>8&255,rgb&255].map(n=>Math.round(n*light)).join(',')+')';
          faces.push([p,q,r,p[2]+q[2]+r[2],color]);
        }
        g.lineWidth=.69;
        for(const [p,q,r,,color] of faces.sort((a,b)=>b[3]-a[3])){
          g.fillStyle=g.strokeStyle=color;
          g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.lineTo(r[0],r[1]);
          g.closePath();g.fill();g.stroke();
        }
        key=stamp;
      }
      const d=flatSize(c,env)*scale*(item.framing??1);
      ctx.save();
      ctx.shadowColor='#080604b5';ctx.shadowBlur=d*.04;ctx.shadowOffsetX=d*.04;ctx.shadowOffsetY=d*.033;
      ctx.drawImage(surface,item.x*scale-d*.5,item.y*scale-d*.614,d,d);
      ctx.restore();
    };
  }
  // Both renderers trace one leader down through the cloud. Its ionised
  // trail lingers after impact, with no extra strikes during a long hold.
  function lightningChannel(f){
    const t=f.age-f.impact;
    if(t<-.39||t>1.14)return null;
    return {
      height:2.72-1.76*smooth((t+.39)/.39),
      energy:f.power*(.34+.66*smooth((t+.12)/.14))*exp(-max(0,t-.19)*4.45)
    };
  }
  const calm=[0,0];
  function setWeather(gl,u,id,env){
    if(u.festival){
      const fx=env.interaction;
      if(id===13&&fx?.id===13)gl.uniform3fv(u.festival,festivalLight(env.still?1.48:fx.age,fx.power));
      else gl.uniform3f(u.festival,0,0,0);
    }
    if(u.storm)gl.uniform2fv(u.storm,stormLight(id,env));
    if(!u.sandWind)return;
    const f=env.interaction;
    if(id===8&&f?.id===8)gl.uniform4f(u.sandWind,f.dx,f.dy,env.still?2.2:f.age,f.power*(env.still?.46:1));
    else gl.uniform4f(u.sandWind,0,0,0,0);
  }
  function stormLight(id,env){
    const f=env.interaction;
    if(id!==4||f?.id!==4)return calm;
    if(env.still)return [.24*f.power,.36*f.power];
    const t=f.age-f.impact;
    // Diffuse cloud light gathers first, then fades in two broad swells
    // with the valley echoes. Only the main stroke reaches full exposure.
    const charge=.19*smooth(f.age/f.impact)*exp(-max(0,t)*1.1);
    const hit=.86*smooth((t+.109)/.13)*exp(-max(0,t-.24)*2.35);
    const cloud=.235*exp(-5*(t-1.24)**2)+.17*exp(-3*(t-2.71)**2);
    const rain=.22+.33*smooth(f.age/.5)+.45*smooth(f.age/.72)*exp(-max(0,t-.7)*.72);
    return [min(1,charge+hit+cloud)*f.power,rain*f.power];
  }
  // One light rig for architecture, water, distant relief and foliage.
  function lighting(id,env) {
    if(id===1&&env.interaction?.id===1&&!env.still){
      const fx=env.interaction;
      const haze=fx.power*(.82+.18*sin(3.01*fx.age-2));
      const [ray,sun,sky,air]=climate[id];
      return [ray,sun.map(x=>x*(1-.68*haze)),sky.map(x=>x*(1-.16*haze)),
        [air[0],air[1],air[2],air[3]+1.21*haze]];
    }
    if(id===6&&env.interaction?.id===6&&!env.still){
      const fx=env.interaction;
      const smoke=smooth((fx.age-.26)/3.4)*fx.power;
      const [ray,sun,sky,air]=climate[id];
      return [ray,sun.map(v=>v*(1-.53*smoke)),sky.map(v=>v*(1-.5*smoke)),air];
    }
    if(id!==4)return climate[id];
    const [flash]=stormLight(id,env);
    const [ray,sun,sky,air]=climate[id], rain=env.climate?.accent??0;
    const grade=(source,warm,cool)=>source.map((v,i)=>v*(warm[i]+(cool[i]-warm[i])*rain));
    const base=!env.exhibition||!env.climate?climate[id]:[ray,grade(sun,[1.29,1.13,.97],[.66,.76,.91]),
      grade(sky,[1.12,1.04,.92],[.72,.86,1.09]),
      grade(air,[1.09,1.01,.92,1],[.81,.94,1.09,1.24])];
    if(flash<=0)return base;
    const k=smooth(flash/.42);
    const peak=[[-.092,-.15,1],[1.1+.72*flash,1.28+1.17*flash,1.49+1.84*flash],
      [.165,.29,.39],[.43,.66,.87,.29]];
    return base.map((group,i)=>group.map((a,j)=>a+k*(peak[i][j]-a)));
  }
  const has=id=>enabled&&!!sites[id];
  return {has,lighting,festivalParticles,stormLight,lightningPath,lightningChannel,renderer,software,models,projectSite,interactionPoint,templeHit,projector,details,pinFadeEnd,bridgeMarker,bridgeProgress,gulls,gullFlight,
    gestureFrame,setGesture,setWeather,responseGLSL,shadowGLSL,airGLSL,build,palette,climate,braziers,fireRows,gateImpact,summitTime,hearths};
})();


// The detail mesh is in the same tangent frame as the geographical marker.
// Logarithmic spacing concentrates vertices in the first kilometre of the valley.
const AtlasRelief = (() => {
  const coord = `
    const float extent=4.11087386; // log(1+1.25*48)
    vec2 worldXY(vec2 uv){
      vec2 v=uv*2.-1.;
      return sign(v)*(exp(abs(v)*extent)-1.)*.80;
    }
    vec2 mapUV(vec2 p){return .5+.5*sign(p)*log(1.+abs(p)*1.25)/extent;}
    float elevation(sampler2D field, vec2 uv){
      return dot(textureLod(field,uv,0.).rg,vec2(1.,1./255.))*12.-1.;
    }
  `;
  const quad = `#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`;
  const relief = `#version 300 es
    precision highp float;
    in vec2 uv;
    uniform sampler2D grain;
    uniform highp int site;
    out vec4 result;
    ${coord}
    const mat2 turn=mat2(.8,.6,-.6,.8);
    float noise(vec2 p){
      vec2 f=fract(p);
      return textureLod(grain,(floor(p)+.5+f*f*(3.-2.*f))/256.,0.).r;
    }
    float folds(vec2 p){
      float z=0.,a=.50;
      for(int i=0;i<6;i++){
        z+=a*noise(p);
        p=turn*p*2.13+13.68;
        a*=.506;
      }
      return z;
    }
    // Narrow branching ridges. Local distortion breaks regular terrace edges.
    float ridge(vec2 p){
      float z=0.,amp=.56,weight=1.;
      for(int i=0;i<8;i++){
        float fold=1.-abs(noise(p)*2.-1.);
        fold=fold*(.40+.60*fold)*weight;
        z+=fold*amp;
        weight=clamp(.56+fold,.0,1.);
        p=turn*p*2.084+7.14;
        amp*=.445;
      }
      return z;
    }
    void main(){
      vec2 p=worldXY(uv);
      float r=length(p);
      vec2 q=p+vec2(float(site)*13.571,16.821);
      vec2 warp=vec2(folds(q*.37),folds(q.yx*.43+23.))-.5;
      vec2 u=q+warp*.52;
      float lo=folds(u*.106);
      float mid=folds(u*.72);
      float grit=folds(u*6.58);
      float teeth=ridge(u*.64);
      float channel=abs(p.x-.27*p.y-.66*sin(.91*p.y)-warp.y*.73);
      float shoulder=smoothstep(1.02,2.1,r);
      float height=0.,green=0.;
      float range=smoothstep(3.1,15.,r);
      // Separate the large alpine folds from small gullies. Broad saddles
      // and one broken granite massif keep the horizon from becoming uniform.
      vec2 eroded=q+.35*warp;
      float peaks=ridge(eroded*.091);
      vec2 summit=site==1?vec2(10.8,15.):site==10?vec2(-2.5,16.):
        site==5?vec2(-6.,14.):site==7?vec2(-1.,16.):vec2(13.,11.);
      float ridgeLine=max(.0,1.-length((p-summit)*vec2(.102,.117)));
      float spine=ridgeLine*ridgeLine*(1.77+.77*peaks);
      float mountain=(.021+.102*peaks+.048*lo+.021*teeth)*min(r,27.)*range+spine;
      float shore=smoothstep(.56,1.8,channel);
      float fine=.095*(grit-.5)+.134*(teeth-.43);
      float foot=.65*mid+.35*lo+.15*(grit-.51);
      if(site==7||site==8){
        // Eroded river cuts and horizontally bedded sandstone.
        float mass=smoothstep(.385,.62,mid*.32+.68*lo+.27*warp.x);
        float edge=smoothstep(.51,1.25,channel*.76+warp.y+.29*teeth);
        float scarp=(.17+mass+teeth*.29)*edge*smoothstep(1.63,4.6,r);
        scarp+=.037*sin(33.*scarp+.81*mid);
        height=site==7?-.072+.64*max(.0,foot-.44)+scarp*.73:
          .018+.48*(foot-.372)+scarp*.48;
        height+=fine*shore*(site==7?1.:.48);
        height+=mountain*(site==7?1.06:.76);
        green=(site==7?.08:.33)*smoothstep(.40,.70,foot);
      }else if(site==11){
        // A low alluvial valley and an old stream bed around the shrine.
        float floodplain=smoothstep(1.65,3.02,r+.39*warp.x);
        float bend=abs(p.x+.73*sin(.72*p.y)+.28*warp.y);
        height=-.085+.205*floodplain+.18*(foot-.38)+fine*.24;
        height+=.13*max(.0,teeth-.42)*floodplain+.47*mountain;
        height-=.27*(1.-smoothstep(.35,.85,bend))*floodplain;
        height-=.12*(1.-smoothstep(-2.8,-1.48,p.y))*(1.-smoothstep(.76,1.54,abs(p.x-.32*p.y+.17*warp.x)));
        green=clamp(.74+warp.y*.43+.24*lo,.43,1.);
      }else if(site==5||site==1){
        // A drowned headland and a glacial basin.
        float cut=site==5?.759:.654;
        height=-.092+max(0.,foot+.289*teeth-cut)*.77;
        height+=smoothstep(2.3,6.4,r)*(.28*peaks+.35*lo-.27);
        height+=mountain*(site==1?1.076:.75);
        if(site==1)height+=range*max(.0,.51+peaks*.8)*(teeth-.41)*.82;
        green=site==1?0.:.29;
      }else{
        float bank=smoothstep(.26,1.17,channel+warp.x);
        float slope=site==9?.49:site==6?.65:.87;
        height=(foot-.47)*.59+.032+.085*bank+fine*.34;
        height-=.152*(1.-bank);
        height+=max(.0,foot+.31*teeth-.606)*slope*smoothstep(1.23,3.1,r);
        height+=mountain*(site==9?.63:site==6?.73:1.10);
        green=clamp((.28+.94*noise(q*.58)+warp.x)*slope,.13,1.);
      }
      // Open the sight line around the camera's orbit. Steep ridges begin
      // beyond the shoulder. The entire footprint stays fixed at sea level.
      if(site==8){
        float banks=abs(p.x-.19*p.y+.67*sin(p.y*.82)+.28*warp.x);
        float terrace=folds(q*.28);
        float face=banks+1.02*warp.y+teeth*.68+.19*grit;
        float wall=smoothstep(2.84,3.26,face)*smoothstep(2.,4.1,r);
        float mesa=smoothstep(.29,.54,terrace)*(.43+.76*terrace+.47*teeth);
        float ledges=.064*smoothstep(.05,.48,sin(height*25.+mid*4.));
        height+=wall*mesa*.83+ledges*smoothstep(1.8,2.76,r);
        // Isolated sandstone buttes rise behind the river bend.
        vec2 b=p+warp*.74+vec2(.2,-.4)*teeth;
        float escarpment=min(length((b-vec2(-1.79,6.93))*vec2(1.17,.81)),
                             length((b-vec2(5.7,5.))*.8));
        height+=.34*(1.-smoothstep(.39,1.4,escarpment));
        height+=(b.x>0.?.83:.49)*(1.-smoothstep(.39,.71,escarpment))*(1.+.091*teeth);
        height-=.17*(1.-smoothstep(.29,.57,banks));
      }
      if(site==5)height-=.34*smoothstep(1.4,3.8,r)*(1.-smoothstep(-.8,2.4,p.x));
      float cap=.104+.049*r+1.34*smoothstep(2.85,5.6,r);
      float near=height;
      if(r<5.6)near=min(cap+.072*fine,height);
      height=mix(near,height,smoothstep(3.,5.6,r));
      height=mix(.001,height,smoothstep(.81,1.43,r));
      if(site==10){
        float bank=.087+.017*grit+.009*mid;
        float a=atan(p.x,-p.y);
        float edge=1.14+.043*sin(3.*a)+.032*sin(7.*a)+.019*sin(13.*a);
        float nearCastle=mix(-.13,bank,smoothstep(edge-.087,edge+.057,r));
        height=mix(nearCastle,height,smoothstep(1.56,2.03,r)*smoothstep(.11,.39,abs(p.x)-.22)+smoothstep(2.03,2.46,r)*(1.-smoothstep(.11,.39,abs(p.x)-.22)));
        green=max(green,.78*(1.-smoothstep(1.49,1.96,r)));
      }
      if(site==5)height=mix(-.126,height,smoothstep(1.84,2.48,r));
      if(site==13){float river=abs(p.x-1.94+.63*sin(.85*p.y)-.14*p.y-.21*warp.y);float edge=smoothstep(.38,.58,river);float hill=.046+.13*mid+.06*teeth+.027*grit+smoothstep(2.2,5.4,r)*(.34*mountain+mid*.16+.27*teeth);height=mix(.012,mix(-.083,hill,edge),smoothstep(.92,1.5,r));green=.92*edge;}
      if(site==12){
        // The same bed curve as the foreground shore. Blend into the
        // winding valley upstream, leaving a continuous strip on each bank.
        float bend=.106*sin(4.*p.y+.6)+.054*p.y;
        float farBend=.08*sin(p.y*2.8)+.055*p.y+.14*warp.x+.22*sin(.74*p.y);
        float stream=abs(p.x-mix(bend,farBend,smoothstep(.89,2.9,abs(p.y))));
        float width=.326+.049*sin(5.1*p.y+.6)+.29*smoothstep(.7,3.35,abs(p.y));
        float bank=smoothstep(width,width+.30+.22*smoothstep(1.2,3.,r),stream);
        float soil=.047+.103*mid+.076*teeth+.033*grit;
        float hill=smoothstep(2.1,5.2,r)*(.11+.31*peaks+mountain*.42);
        float road=abs(p.y+.203+.055*p.x);
        float nearRamp=(1.-smoothstep(.114,.347,road))*smoothstep(.46,.7,abs(p.x))*(1.-smoothstep(1.29,1.8,abs(p.x)));
        float grade=.268-.134*smoothstep(.709,1.238,abs(p.x));
        height=mix(-.118+.026*grit,soil+hill,bank);
        height=mix(height,grade,nearRamp);
        green=bank*(.9-.68*nearRamp);
      }
      vec2 pair=vec2(clamp((height+1.)/12.,0.,.9999),0.);
      pair.g=fract(pair.r*255.);
      pair.r-=pair.g/255.;
      result=vec4(pair,green*shoulder,grit);
    }`;
  const erosion=`#version 300 es
    precision highp float;
    in vec2 uv;
    uniform sampler2D bed;
    uniform vec3 keyRay;
    out vec4 result;
    ${coord}
    void main(){
      vec2 dp=1./vec2(textureSize(bed,0));
      vec2 p=worldXY(uv);
      float z=elevation(bed,uv);
      vec2 d=worldXY(uv+dp)-worldXY(uv-dp);
      vec2 fall=vec2(elevation(bed,uv-dp.xy*vec2(1,0))-elevation(bed,uv+dp.xy*vec2(1,0)),
        elevation(bed,uv-dp.xy*vec2(0,1))-elevation(bed,uv+dp.xy*vec2(0,1)));
      vec3 normal=normalize(vec3(fall/d,1.));
      float sun=1.,cavity=0.;
      vec3 l=normalize(keyRay);
      float stepLength=max(.014,.5*length(d));
      for(int i=0;i<21;i++){
        float depth=elevation(bed,mapUV(p+l.xy*stepLength));
        sun=min(sun,smoothstep(-.15,.028,(z+.008+stepLength*l.z-depth)/stepLength));
        stepLength*=1.38;
      }
      for(int j=0;j<8;j++){
        float a=float(j)*2.401,rad=(.037+length(d))*(1.+.83*float(j));
        vec2 offset=vec2(cos(a),sin(a))*rad;
        float h=elevation(bed,mapUV(p+offset))-z;
        cavity+=max(0.,dot(normal,normalize(vec3(offset,h))));
      }
      result=vec4(normal.xy*.5+.5,sun,clamp(1.-cavity*.21,.32,1.));
    }`;
  const {skySource,rockSource}=AtlasSurfaces;
  const cameraSource=`
    uniform vec4 base, screen;
    uniform mat3 axes,view;
    uniform vec3 eye;
    uniform float lens,settle;
    vec4 project(vec3 p){
      vec3 v=transpose(view)*(base.xyz-eye+axes*p*base.w);
      float z=-v.z;
      return vec4(2.*(v.xy*lens+z*screen.zw)/screen.xy-z,z-.01,z);
    }
  `;
  const meshVertex=`#version 300 es
    precision highp float;
    uniform sampler2D bed;
    uniform int count;
    uniform highp int site;
    uniform vec4 gesture;
    ${AtlasSurfaces.reachSource}
    out vec3 point;
    ${coord}
    ${cameraSource}
    void main(){
      vec2 uv=vec2(gl_VertexID%count,gl_VertexID/count)/float(count-1);
      vec2 p=worldXY(uv);
      float bedHeight=elevation(bed,uv);
      float h=max(.015,bedHeight);
      if(site==12&&gesture.w>0.&&bedHeight<.015){
        float v=p.y+.43*gesture.z;
        float y=-p.y-.32;
        float wake=abs(abs(p.x)-.198)-.035-.19*y;
        float bow=exp(-248.*wake*wake-2.72*max(0.,y))*smoothstep(-.11,.05,y);
        float ripples=.0041*sin(v*27.+p.x*5.)+.0021*cos(v*48.-p.x*22.);
        h+=smoothstep(.0,.046,.015-bedHeight)*gesture.w*camelReach(p)*
          (ripples+.016*bow*(.64+.52*sin(wake*101.-5.7*gesture.z)));
      }
      point=vec3(p,h);
      gl_Position=project(vec3(p,h*settle));
    }`;
  const landscape=`#version 300 es
    precision highp float;
    in vec3 point;
    out vec4 outputColor;
    uniform sampler2D grain,bed,aspect,reflection;
    uniform vec2 frameSize;
    uniform vec3 observer;
    uniform float age,settle;
    ${coord}
    ${AtlasLandmarks.shadowGLSL}
    ${AtlasLandmarks.responseGLSL}
    ${skySource}
    ${rockSource}
    float n2(vec2 v){return textureLod(grain,v/256.,0.).r;}
    float noise3(vec2 v){return n2(v)*.58+.28*n2(v.yx*2.27)+.14*n2(v*5.61);}
    vec3 water(vec3 p,vec3 v,vec3 l,float deep,float sun,float d){
      vec2 q=p.xy;
      vec2 f=q*vec2(43.,127.)+age*vec2(.7,3.7);
      float a=n2(f),b=n2(f*2.56-age*5.),c=n2(q*vec2(34.,64.)-age*1.63);
      float strength=site==5?.078:site==1?.036:site==11?.042:.083;
      vec3 normal=normalize(vec3((vec2(a,c)+b*.47-.735)*strength,1.));
      vec2 eddies=site==5?.031*vec2(n2(12.*q+age*.51)-.5,n2(23.*q-age*.84)-.5):vec2(0.);
      vec3 surge=waterResponse(q+eddies,age);
      float current=site==12?gesture.w*camelReach(q):0.;
      if(current>0.){
        float t=gesture.z;
        vec2 flow=q+vec2(.023*sin(11.*q.y+t*3.8),t*.44);
        float streak=n2(flow*vec2(56.,21.))*.68+n2(flow*vec2(84.,45.))*.32;
        float ripple=n2(flow*vec2(26.,14.)+vec2(15.,-t*1.5));
        surge.xy=surge.xy*(.45+.96*streak)+current*vec2(.098*(ripple-.5),.09*(streak-.5));
        surge.z*=.33+1.12*streak;
        normal=normalize(normal+current*vec3(.07*(streak-.5),.049*(ripple-.5),0.));
      }
      if(site==5)surge*=.68+.64*n2(5.*q-vec2(age*.26,.51*age));
      normal=normalize(normal+vec3(surge.xy,0.));
      vec3 reflected=reflect(-v,normal);
      vec3 sky=firmament(reflected,age);
      float occupied=0.;
      // Coarse reflected terrain, with ripples displacing its silhouette.
      for(int j=0;j<11;j++){
        vec3 hit=p+reflected*.246*exp(.45*float(j));
        float h=elevation(bed,mapUV(hit.xy));
        occupied=max(occupied,smoothstep(.0,.07,h-hit.z));
      }
      sky=mix(sky,horizonHue()*.32,.82*occupied);
      vec3 deepWater=site==7?vec3(.017,.24,.351):site==1?vec3(.03,.105,.161):site==5?vec3(.055,.16,.202):vec3(.067,.214,.206);
      if(site==10)deepWater=vec3(.061,.242,.269);
      if(site==12)deepWater=mix(vec3(.184,.252,.202),vec3(.038,.14,.172),smoothstep(.0,.128,deep));
      if(site==13)deepWater=vec3(.082,.225,.226);
      if(site==11)deepWater=vec3(.071,.34,.319);
      vec3 tint=mix(deepWater*.63,deepWater,clamp(n2(q*2.),0.,1.));
      float fresnel=pow(1.-clamp(dot(normal,v),0.,1.),4.);
      vec3 lake=mix(tint,sky,.14+.72*fresnel);
      vec2 offset=normal.xy*vec2(.105,.32)*min(1.,deep*21.+.42);
      vec4 image=textureLod(reflection,gl_FragCoord.xy/frameSize+offset,0.);
      lake=mix(lake,image.rgb*(.58+.31*fresnel)+deepWater*.164,image.a*(site==11?.87:.78));
      float glint=pow(max(.0,dot(normalize(l+v),normal)),326.);
      // Break the soft path of light into short glints along the crests.
      float streak=pow(clamp(dot(reflected,l),0.,1.),34.);
      lake+=sun*sunlight*(glint*.72+streak*(.016+.052*b));
      if(site==12){
        float depth=smoothstep(.004,.133,deep);
        float caustic=.5+.5*current*sin(79.*q.x+4.*a+2.*sin(57.*q.y+gesture.z*4.));
        vec3 gravel=mix(vec3(.123,.126,.091),vec3(.37,.303,.207),noise3(q*56.));
        lake=mix(gravel*(.84+.28*caustic),lake,.32+.68*depth);
        lake+=vec3(.42,.51,.54)*pow(max(0.,surge.z),1.51);
      }
      if(site==4&&storm.x>0.){
        vec3 reflectedLight=normalize(vec3(.119,.104,1.04)-p);
        float wake=pow(max(0.,dot(reflected,reflectedLight)),92.);
        lake+=storm.x*vec3(.39,.62,.98)*(.087+wake*(.17+1.13*b));
      }
      if(site==7)lake+=vec3(.013,.182,.25)*exp(-abs(p.x)*2.)*(.25+.75*b);
      float white=1.-smoothstep(.001,site==5?.061:.013,deep*(.42+.93*a));
      if(site!=5)lake=mix(lake,sky*.81+.17,white*.23);
      lake+=clamp(surge.z,0.,1.)*(.32+.73*b)*(site==11?vec3(.41,.84,.77):vec3(.67,.84,.96));
      return lake*(.68+.32*sun);
    }
    void main(){
      vec3 p=point;
      vec2 coords=mapUV(p.xy);
      vec4 layer=textureLod(bed,coords,0.);
      float h=dot(layer.rg,vec2(1.,1./255.))*12.-1.;
      vec4 slope=textureLod(aspect,coords,.0);
      vec2 xy=slope.xy*2.-1.;
      vec3 n=normalize(vec3(xy,sqrt(max(.0001,1.-dot(xy,xy)))));
      vec3 v=normalize(observer-p),l=normalize(keyRay);
      float d=distance(observer,p),r=length(p.xy);
      float local=1.-smoothstep(.89,1.97,r);
      float earth=noise3(p.xy*.83);
      float cloud=noise3(p.xy*.50+vec2(.041,.013)*age);
      float micro=noise3(p.xy*16.9+p.z*3.14);
      float light=slope.b*smoothstep(.02,.38,cloud+.106);
      if(r<3.)light*=1.-occlusion(p,.002)*(1.-smoothstep(1.23,2.86,r));
      vec3 ddx=dFdx(p),ddy=dFdy(p);
      vec3 color;
      if(h<.015){
        color=water(p,v,l,.015-h,light,d);
      }else{
        vec3 uv=p*vec3(1.93,1.93,2.67);
        vec3 norm=n;
        vec3 cliff=strataColor(uv,n,0.,ddx*vec3(1.93,1.93,2.67),ddy*vec3(1.93,1.93,2.67),norm);
        vec3 detail=textureGrad(strata,vec3((uv.xy+uv.zz*.4)*5.03,1.),ddx.xy*10.,ddy.xy*10.).rgb;
        float grit=dot(cliff,vec3(.32,.56,.12));
        float soil=dot(detail,vec3(.33,.5,.17));
        float lines=sin((p.z+.084*earth+.013*micro)*67.)*(1.-smoothstep(3.,14.,d));
        float ledge=smoothstep(.49,.92,n.z+.32*(grit-.43)+.17*(micro-.45));
        vec3 earthColor=vec3(.397,.322,.231);
        vec3 rock=vec3(.47,.416,.348);
        vec3 meadow=vec3(.184,.263,.125);
        if(site==8){rock=vec3(.512,.292,.18);earthColor=vec3(.69,.49,.32);meadow=vec3(.324,.392,.172);}
        if(site==6){rock=vec3(.61,.423,.313);meadow=vec3(.303,.30,.163);}
        if(site==4){rock=vec3(.257,.309,.262);meadow=vec3(.115,.247,.095);}
        if(site==11){rock=vec3(.42,.34,.29);earthColor=vec3(.47,.356,.258);meadow=vec3(.193,.319,.116);}
        if(site==7){rock=vec3(.225,.277,.335);earthColor=vec3(.187,.234,.266);}
        if(site==12){rock=vec3(.393,.342,.299);earthColor=vec3(.385,.295,.21);meadow=vec3(.27,.292,.13);}
        if(site==13){rock=vec3(.463,.417,.34);earthColor=vec3(.41,.335,.217);meadow=vec3(.23,.323,.129);}
        if(site==10){rock=vec3(.379,.39,.384);meadow=vec3(.15,.255,.154);}
        if(site==5||site==1){rock=vec3(.314,.313,.348);earthColor=vec3(.316,.304,.271);}
        float humid=layer.b*smoothstep(.02,.14,h)*(1.-smoothstep(1.26,3.76,h));
        vec3 dirt=mix(earthColor,meadow,smoothstep(.05,.56,humid+.38*(earth-.5)));
        if(site==8){
          ledge=smoothstep(.68,.99,n.z+.17*(grit-.43)+.075*(micro-.45));
          dirt=mix(earthColor,meadow,smoothstep(.14,.29,humid)*.36);
          float sediment=p.z+.061*earth+.014*micro;
          rock*=.957+.142*noise3(vec2(sediment*81.,.8))+.094*sin(sediment*32.);
        }
        float textureValue=mix(1.,clamp(.24+1.85*grit,.29,1.82),grainMix);
        vec3 stone=rock*textureValue*(1.+.145*lines*(1.-ledge)+.84*(layer.a-.5));
        vec3 albedo=mix(stone,dirt*(.51+1.19*soil)*(.72+.6*micro),ledge*.86);
        if(site==10){
          float run=max(0.,-p.y-1.52);
          float pathWidth=abs(p.x-.85*run*run+.029*(micro-.5));
          float towpath=abs(r-1.284-.04*cos(6.*p.x+3.*p.y)+.042*(earth-.5));
          albedo=mix(albedo,vec3(.382,.357,.288)*(.61+.66*micro),
            (1.-smoothstep(.022,.091,towpath))*(.55+.32*soil));
          float path=(1.-smoothstep(.09,.157,pathWidth))*smoothstep(1.35,1.56,-p.y)*
            (1.-smoothstep(1.71,2.37,-p.y));
          albedo=mix(albedo,vec3(.402,.385,.314)*(.66+.51*micro),path);
        }
        float snow=0.;
        if(site==1||site==10||site==7||site==5){
          snow=smoothstep(.29,.73,n.z+micro*.21+grit*.24-.21);
          if(site==1){
            float pack=.8*n.z+.23*norm.z+.31*(grit-.46)+.45*(earth-.46)+.38*(micro-.48);
            snow=smoothstep(.693,.91,pack+.066*min(h,2.));
            snow*=smoothstep(.065,.52,h+.35*(earth-.46)+.21*(micro-.44));
          }else snow*=smoothstep(2.26,3.64,h+.75*micro);
          albedo=mix(albedo,vec3(.879,.923,.966)*(.86+.213*grit),snow);
        }
        float warm=clamp(.55+.45*n.z,0.,1.);
        float ambient=slope.a*(.72+.28*warm);
        float diff=max(dot(norm,l),0.);
        float directLight=light*(.76+.29*cloud);
        vec3 irradiance=skylight*ambient*(.48+.65*n.z)+sunlight*diff*directLight;
        color=albedo*sqrt(max(irradiance,.0));
        float canopy=.61*n2((p.xy+.044*l.xy)*2.)+.39*n2((p.xy+.044*l.xy)*5.3);
        if(site==4||site==6||site==10||site==9||site==11){
          color*=1.-.31*smoothstep(.39,.75,canopy*.71+layer.b*.53)*ledge;
        }
        color*=1.-.28*local;
        color+=sunlight*pow(max(.0,dot(norm,normalize(v+l))),38.)*light*(site==4||site==7?.109:.046);
      }
      // Atmospheric extinction is measured along the local eye ray.
      float mist=site==8?.067:site==1?.079:site==7||site==4||site==10?.113:.085;
      float distanceFog=1.-exp(-max(.0,d-2.41)*mist);
      float ribbon=noise3(p.xy*.967+age*vec2(.063,-.018));
      distanceFog+=.19*smoothstep(.4,.91,ribbon)*exp(-max(.0,p.z)*3.9);
      float forward=pow(max(0.,dot(-v,l)),5.);
      vec3 air=mix(horizonHue()*vec3(.684,.764,.874),horizonHue(),smoothstep(5.,24.,d));
      air+=scattering.rgb*forward*.24;
      color=mix(color,air,clamp(distanceFog*.893,0.,1.));
      color=mix(color,firmament(-v,age),smoothstep(27.,47.,r));
      if(site==8)color=dustAir(grain,color,observer,-v,d);
      if(site==4){
        color*=mix(vec3(1.),vec3(.54,.66,.81),storm.y);
        color+=stormAir(observer,-v,d);
      }
      if(site==13)color*=mix(vec3(1.),vec3(.37,.41,.64),festival.x);
      vec3 excess=max(color-.78,vec3(0.));
      color=color-excess+excess/(1.+3.8*excess);
      float grainy=n2(gl_FragCoord.xy)-.5;
      outputColor=vec4(color+.014*grainy,settle);
    }`;
  // Each instance grows on the sampled bed, with a trunk and overlapping,
  // wind-bent boughs. Pin coordinates and shadow direction remain fixed in
  // the landscape even when the camera makes a complete circuit.
  const treeVertex=`#version 300 es
    precision highp float;
    uniform sampler2D grain,bed,aspect;
    uniform highp int site;
    uniform vec3 keyRay,observer;
    uniform float age;
    out vec3 foliage,leafCoord;
    out vec3 world;
    out float layer;
    ${coord}
    ${cameraSource}
    float random(vec2 p){return textureLod(grain,p/256.,0.).r;}
    void main(){
      int id=gl_InstanceID;
      vec2 seed=vec2(id%251,id/251);
      vec4 s=vec4(textureLod(grain,(seed+.5)/256.,0.).rg,textureLod(grain,(seed.yx+51.5)/256.,0.).rg);
      float radius=1.02+10.*pow(s.y,1.57);
      float bearing=6.2831853*s.x;
      vec2 pos=radius*vec2(cos(bearing),sin(bearing));
      vec2 uv=mapUV(pos);
      vec4 soil=textureLod(bed,uv,0.);
      vec4 slope=textureLod(aspect,uv,0.);
      float z=dot(soil.rg,vec2(1.,1./255.))*12.-1.;
      float fall=length(slope.xy*2.-1.);
      float rain=site==4?1.33:site==10?1.06:site==8?.52:.897;
      float cluster=.61*random(pos*2.)+.39*random(pos*5.3);
      float cover=rain*(cluster*.71+soil.b*.53);
      if(z<.027||fall>.81||z>1.42||cover<.276+.26*s.w||(site==8&&z>.148)||
        (site==12&&abs(pos.y+.203+.055*pos.x)<.201&&abs(pos.x)<1.52)||
        (site==10&&(length(pos)<1.44||(abs(pos.x)<.39&&pos.y<0.&&pos.y>-1.91)))){
        gl_Position=vec4(2.,2.,2.,1.);
        return;
      }
      float height=(.034+.122*s.z)*(site==4?1.04:site==8?.52:.85);
      float nearView=smoothstep(.87,1.89,distance(observer.xy,pos));
      height*=mix(.37,1.,nearView);
      bool fir=site==10||site==6;
      // A dozen seeded groups of leaves, each based on its own radial
      // branch in 3D. Their silhouette is cut at fragment resolution.
      int triangle=gl_VertexID/3,corner=gl_VertexID%3;
      int limb=triangle/2;
      float k=float(limb)/14.;
      float theta=2.39996*float(limb)+s.z*81.;
      vec2 dir=vec2(cos(theta),sin(theta));
      float jitter=fract(s.w*8.5+float(limb)*.437);
      bool pine=site==10||(site==6&&s.z>.65);
      float crown=pine?.161:.299;
      float rise=pine?.184+.797*k:.464+.398*k;
      float spread=pine?.82-.68*k:.77-.43*k;
      vec3 branch=vec3(dir*crown*spread*(.63+.57*jitter),rise+.106*jitter);
      float size=crown*spread*(1.15-.33*jitter);
      if(limb==14){
        branch=vec3(.0,.0,pine?1.:.929);
        size=pine?.061:.133;
      }
      bool trunk=limb==15;
      vec2 tip=vec2(corner==1?1.:-1.,corner==2?1.:-1.);
      if(triangle%2==1)tip=-tip;
      vec3 across=transpose(axes)*view[0];
      vec3 up=transpose(axes)*view[1];
      vec3 offset=branch+size*(tip.x*across+tip.y*up*(pine?1.48:1.03));
      if(trunk)offset=vec3(.0,.0,.28+.418*tip.y)+.014*across*tip.x;
      offset.x+=.013*offset.z*sin(age*1.15+pos.y*7.);
      world=vec3(pos,z-.009)+offset*height;
      float sunlight=.54+.46*dot(normalize(keyRay.xy),dir);
      foliage=vec3(slope.b*sunlight*(.44+.56*s.w),branch.z,.45+.50*s.z);
      leafCoord=vec3(tip,theta);
      layer=trunk?.0:1.;
      gl_Position=project(world);
    }`;
  const treeFragment=`#version 300 es
    precision highp float;
    in vec3 foliage,world,leafCoord;
    in float layer;
    uniform vec3 observer;
    uniform float settle;
    uniform sampler2D grain;
    out vec4 outputColor;
    ${AtlasLandmarks.shadowGLSL}
    ${skySource}
    void main(){
      vec2 rel=leafCoord.xy;
      vec2 uv=rel*3.9+leafCoord.z;
      vec2 shape=textureLod(grain,uv/256.,.0).rg;
      vec2 speck=textureLod(grain,uv*4.8/256.,.0).rg;
      float edge=dot(rel,rel);
      if(layer>.5&&edge>shape.r*.59+speck.r*.55+.119)discard;
      vec3 branch=site==10?vec3(.070,.135,.091):site==11?vec3(.09,.227,.135):site==4?vec3(.096,.176,.058):
        site==9?vec3(.22,.176,.067):vec3(.174,.191,.094);
      if(layer<.5)branch=vec3(.126,.084,.052);
      float d=distance(world,observer);
      float shadow=length(world.xy)<1.74?occlusion(world,.004):0.;
      vec3 irr=skylight*.85+sunlight*(.146+foliage.x*1.38)*(1.-shadow);
      float shade=(.45+.55*foliage.y)*(.86+.39*rel.y);
      vec3 c=branch*irr*foliage.z*shade*(.44+.63*shape.g+.76*speck.g);
      float fog=1.-exp(-max(0.,d-2.41)*(site==4||site==10?.113:.085));
      c=mix(c,horizonHue()*.83,.88*fog);
      if(site==4)c=c*(1.-.41*storm.y)+stormAir(observer,normalize(world-observer),d);
      if(site==8)c=dustAir(grain,c,observer,normalize(world-observer),d);
      if(site==13)c*=mix(vec3(1.),vec3(.4,.45,.61),festival.x);
      outputColor=vec4(c,smoothstep(.44,1.,settle));
    }`;
  // File URLs and mobile previews use the same local data, including the
  // texture array. An interrupted visit cannot replace the next skyline.
  const pending=new Map();
  function load(key){
    return atlasBudget.run(key==='mineral'?4:3,()=>loadSurface(key));
  }
  function loadSurface(key){
    if(!pending.has(key))pending.set(key,new Promise((resolve,reject)=>{
      const node=document.createElement('script');
      node.src='atlas/'+key+'.js';
      node.fetchPriority='low';
      node.onload=()=>{
        const urls=window.atlasSurfaceFiles?.[key];
        node.remove();
        if(!urls){reject(Error(key));return;}
        delete window.atlasSurfaceFiles[key];
        Promise.all(urls.map(src=>{
          const image=new Image();
          image.src=src;
          return image.decode().then(()=>image);
        })).then(resolve,reject);
      };
      node.onerror=()=>{node.remove();reject(Error(key));};
      document.head.append(node);
    }).catch(e=>{pending.delete(key);throw e;}));
    return pending.get(key);
  }
  const skies={6:'amber',8:'blue',9:'amber',1:'grey',4:'grey',5:'grey',7:'grey',10:'blue',11:'blue',12:'amber',13:'blue'};
  function create(gl,phone,program){
    const fieldSize=phone?1024:2048,divs=phone?248:558;
    const frame=gl.createFramebuffer();
    let bed,aspect,cloudDome,strata,heightProgram,erosionProgram,surfaceProgram,forestProgram,vao,treeVAO;
    let zone=0,textureLoaded=0,skyLoaded=0,sky='';
    function texture(i,w,h,repeat=false){
      const obj=gl.createTexture();
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,obj);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
      return obj;
    }
    function loadRock(){
      const target=gl.TEXTURE_2D_ARRAY;
      strata=gl.createTexture();
      gl.activeTexture(gl.TEXTURE12);
      gl.bindTexture(target,strata);
      gl.texImage3D(target,0,gl.RGBA8,1,1,8,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      load('mineral').then(async images=>{
        if(gl.isContextLost())return;
        const size=phone?512:1024;
        const tile=document.createElement('canvas');
        tile.width=tile.height=size;
        const ctx=tile.getContext('2d');
        gl.activeTexture(gl.TEXTURE12);
        gl.bindTexture(target,strata);
        gl.texImage3D(target,0,gl.RGBA8,size,size,8,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        for(const [k,im] of images.entries()){
          if(k%2===0)await new Promise(resolve=>requestAnimationFrame(resolve));
          if(gl.isContextLost())return;
          let decoded;
          if(window.createImageBitmap){
            try{decoded=await createImageBitmap(im,{resizeWidth:size,resizeHeight:size});}catch{}
          }
          try{
            if(gl.isContextLost())return;
            const resized=decoded && decoded.width===size && decoded.height===size;
            if(!resized)ctx.drawImage(im,0,0,size,size);
            gl.activeTexture(gl.TEXTURE12);
            gl.bindTexture(target,strata);
            gl.texSubImage3D(target,0,0,0,k,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,resized?decoded:tile);
          }finally{decoded?.close();}
        }
        gl.generateMipmap(target);
        gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        pending.delete('mineral');
        textureLoaded=performance.now();
        Immersion.invalidate(500);
      }).catch(e=>console.warn('Surface fallback',e.message));
    }
    function loadSky(name){
      if(sky===name)return;
      sky=name;
      skyLoaded=0;
      load(name).then(async ([image])=>{
        pending.delete(name);
        if(sky!==name||gl.isContextLost())return;
        const width=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),phone?2048:4096);
        let decoded;
        if(window.createImageBitmap){
          const options=image.width>width?{resizeWidth:width,resizeHeight:width/2}:{};
          try{decoded=await createImageBitmap(image,options);}catch{}
        }
        try{
          if(sky!==name||gl.isContextLost())return;
          let source=decoded||image;
          if(source.width>width){
            const tile=document.createElement('canvas');
            tile.width=width;
            tile.height=width/2;
            tile.getContext('2d').drawImage(source,0,0,tile.width,tile.height);
            source=tile;
          }
          gl.activeTexture(gl.TEXTURE15);
          gl.bindTexture(gl.TEXTURE_2D,cloudDome);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,source);
          skyLoaded=performance.now();
          Immersion.invalidate(500);
        }finally{decoded?.close();}
      }).catch(()=>{if(sky===name)skyLoaded=0;});
    }
    function init(){
      heightProgram=program(relief,quad);
      erosionProgram=program(erosion,quad);
      surfaceProgram=program(landscape,meshVertex);
      forestProgram=program(treeFragment,treeVertex);
      treeVAO=gl.createVertexArray();
      bed=texture(13,fieldSize,fieldSize);
      aspect=texture(14,fieldSize,fieldSize);
      cloudDome=texture(15,1,1,true);
      loadRock();
      const indices=new Uint32Array(divs*divs*6);
      let k=0;
      for(let y=0;y<divs;y++)for(let x=0;x<divs;x++){
        const a=y*(divs+1)+x,b=a+divs+1;
        indices[k++]=a;indices[k++]=a+1;indices[k++]=b;
        indices[k++]=b;indices[k++]=a+1;indices[k++]=b+1;
      }
      vao=gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
      gl.bindVertexArray(null);
    }
    function pass(texture,shader){
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
      gl.useProgram(shader.p);
      return shader.u;
    }
    function materials(u){
      const fade=t=>t?Math.min(1,Math.max(.01,(performance.now()-t)/480)):0;
      if(u.strata){
        gl.uniform1i(u.strata,12);
        gl.uniform1f(u.grainMix,fade(textureLoaded));
      }
      if(u.cloudDome){
        gl.uniform1i(u.cloudDome,15);
        gl.uniform1f(u.skyMix,fade(skyLoaded));
        gl.uniform3f(u.sunArc,sky==='amber'?.6001:sky==='grey'?.46726:.5999,0,0);
      }
    }
    function weight(item){
      const t=Math.min(1,Math.max(0,(item.progress-.06)/.63));
      return t*t*(3-2*t)*item.detail;
    }
    function prepare(item,w,h,world,u){
      if(!heightProgram)init();
      if(item.id!==zone){
        zone=item.id;
        loadSky(skies[zone]);
        gl.bindVertexArray(null);
        gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
        gl.viewport(0,0,fieldSize,fieldSize);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.DITHER);
        const v=pass(bed,heightProgram);
        gl.uniform1i(v.grain,4);
        gl.uniform1i(v.site,zone);
        gl.drawArrays(gl.TRIANGLES,0,3);
        const s=pass(aspect,erosionProgram);
        gl.uniform1i(s.bed,13);
        gl.uniform3fv(s.keyRay,AtlasLandmarks.climate[zone][0]);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.enable(gl.DITHER);
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        gl.enable(gl.DEPTH_TEST);
        gl.viewport(0,0,w,h);
        gl.useProgram(world);
      }
      gl.uniform1f(u.reliefWeight,weight(item));
      materials(u);
    }
    function draw(item,c,env){
      const a=weight(item);
      if(!c.view||a===0)return;
      const {base,axes,id}=item;
      const {basis,eye,lens}=c.view;
      const from=eye.map((x,j)=>(x-base[j])/base[3]);
      const observer=[0,3,6].map(k=>from.reduce((sum,v,i)=>sum+v*axes[i+k],0));
      function uniforms({p,u}){
        gl.useProgram(p);
        const [dir,key,sky,air]=AtlasLandmarks.lighting(id,env);
        AtlasLandmarks.setWeather(gl,u,id,env);
        gl.uniform3fv(u.keyRay,dir);
        gl.uniform3fv(u.sunlight,key);
        gl.uniform3fv(u.skylight,sky);
        if(u.scattering)gl.uniform4fv(u.scattering,air);
        gl.uniform1i(u.site,id);
        gl.uniform1i(u.modelShadow,11);
        gl.uniform1i(u.grain,4);
        gl.uniform1i(u.bed,13);gl.uniform1i(u.aspect,14);
        gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.observer,observer);
        gl.uniformMatrix3fv(u.view,false,basis);
        gl.uniformMatrix3fv(u.axes,false,axes);
        gl.uniform4fv(u.base,base);
        gl.uniform1f(u.lens,lens);
        gl.uniform4f(u.screen,env.width,env.height,c.x,env.height-c.y);
        gl.uniform1f(u.age,env.still?0:env.age);
        gl.uniform1f(u.settle,a);
        materials(u);
      }
      gl.bindVertexArray(vao);
      uniforms(surfaceProgram);
      AtlasLandmarks.setGesture(gl,surfaceProgram.u,c,env,item);
      gl.uniform1i(surfaceProgram.u.count,divs+1);
      gl.uniform1i(surfaceProgram.u.reflection,5);
      gl.uniform2f(surfaceProgram.u.frameSize,gl.drawingBufferWidth,gl.drawingBufferHeight);
      if(a<1){
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      }
      gl.drawElements(gl.TRIANGLES,divs*divs*6,gl.UNSIGNED_INT,0);
      if(a>.44&&id!==1&&id!==7&&id!==5){
        gl.bindVertexArray(treeVAO);
        uniforms(forestProgram);
        gl.drawArraysInstanced(gl.TRIANGLES,0,96,phone?4200:12300);
      }
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
    }
    return {prepare,draw,materials,shaders:[[landscape,meshVertex],[relief,quad],
      [erosion,quad],[treeFragment,treeVertex]]};
  }
  return {create};
})();
const AtlasPlanet = (() => {
  // Web and LAN editions share smaller texture packs. A desktop visiting
  // either edition can still render the full shaders and detailed terrain.
  const portable = document.documentElement.dataset.mobile === 'true';
  const mobile = portable && (matchMedia('(pointer:coarse)').matches ||
    innerWidth <= 760 || (navigator.deviceMemory || 8) <= 4 || navigator.connection?.saveData);
  const limited = mobile && ((navigator.deviceMemory || 4) < 4 ||
    navigator.connection?.saveData || /2g|3g/.test(navigator.connection?.effectiveType));
  const rad = Math.PI / 180;
  const { cos, sin, sqrt, atan2, asin, min, max, abs, PI } = Math;
  const clamp = x => min(1, max(0, x));
  const vertex = `#version 300 es
  void main() {
    vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    gl_Position = vec4(p * 2. - 1., 0., 1.);
  }`;

  // Intersect the camera ray with the displaced height field, then shade it
  // in its geographic tangent frame. The controls share the same projection.
  const fragment = `#version 300 es
  precision highp float;
  uniform sampler2D dayMap, veilMap, cityMap, patchMap, noiseMap, skyMap;
  uniform sampler2D reliefMap, depthMap, waterMap, patchRelief, patchWater;
  uniform vec2 size, origin, pose, cursor, frameCenter;
  uniform mat3 cameraBasis;
  uniform vec3 cameraEye;
  uniform float focalLength, lowView, aimRange;
  uniform float radius, distanceToCenter, age, air, dive, focus, patchFade, reliefScale;
  uniform float dawn;
  uniform vec4 cell, climate;
  uniform vec3 eastAxis, pigment;
  uniform int climateKind;
  uniform vec4 region;
  uniform vec4 plinth;
  uniform mat3 localAxes;
  uniform float unfold;
  ${AtlasLandmarks.shadowGLSL}
  ${AtlasLandmarks.airGLSL}
  uniform float reliefWeight;
  ${AtlasSurfaces.skySource}
  out vec4 fragColor;
  const float PI = 3.14159265359;
  const vec3 gold = vec3(1., .82, .53);
  float sat(float x) {return clamp(x,0.,1.);}
  vec2 randomPair(vec2 x){return textureLod(noiseMap, x / 256., 0.).rg;}
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    return randomPair(i + .5 + f*f*(3. - 2.*f)).r;
  }
  float haze(vec2 p) {
    mat2 m = mat2(1.68,1.26,-1.26,1.68);
    return .48*noise(p) + .27*noise(m*p) + .16*noise(m*m*p) + .09*noise(m*m*m*p);
  }
  // The negative atan branch crosses the antimeridian. Use wrapped gradients
  // to keep it from producing a line in the oceans when mipmapping.
  vec2 dxWrap(vec2 v) {v.x -= floor(v.x + .5); return v;}
  vec3 world(sampler2D map, vec2 uv) {
    vec2 dx = dxWrap(dFdx(uv)), dy = dxWrap(dFdy(uv));
    return textureGrad(map, uv, dx*.78, dy*.78).rgb;
  }
  vec2 geographic(vec3 n) {
    float c = cos(pose.y), s = sin(pose.y);
    float lat = atan(n.y*c + n.z*s,length(vec2(n.x,n.z*c - n.y*s)));
    float lon = pose.x + atan(n.x, n.z*c - n.y*s);
    return vec2(.5 + lon/(2.*PI), .5 - lat/PI);
  }
  vec3 space(vec2 uv, float len) {
    vec2 bg = (uv-.5)*size / max(size.x, size.y*1.44);
    // A closed path keeps the two depths of stars continuous across 180°.
    vec2 drift = vec2(.039*sin(pose.x),.014*pose.y+.009*cos(pose.x))+cursor*.0028;
    vec2 sky = bg+drift;
    vec2 skyUV = vec2(.5,.5)+sky*vec2(.88,1.32);
    // Fold a narrow, fragmented dust lane through the broad stellar band.
    // Keep its noise in sky coordinates so that it travels with the stars.
    float belt = haze(sky*5.1+vec2(.8,.2));
    float offset = sky.y-sky.x*.46+.051+(.5-belt)*.24;
    float ribbon = exp(-9.6*abs(offset));
    float dust = noise(vec2(sky.x*28.,offset*76.)+belt*6.);
    float filament = ribbon*smoothstep(.24,.82,belt+.32*(dust-.5));
    float lane = exp(-77.*abs(offset+.023*(dust-.5)));
    float scatter = filament*(1.-.71*lane);
    vec3 backdrop = vec3(.009,.018,.043)+vec3(.018,.038,.073)*belt;
    backdrop += vec3(.086,.138,.226)*scatter+vec3(.054,.038,.021)*filament*dust;
    float rim = max(0.,len-1.);
    vec3 stars = texture(skyMap,skyUV,-.36).rgb;
    ${mobile ? '' : 'stars += .28*texture(skyMap,vec2(.5,.5)-(bg+drift*.34-cursor*.021)*vec2(.96,1.44)).rgb;'}
    float glimmer = .071*sin(age*.48+skyUV.x*89.+skyUV.y*56.);
    backdrop += stars*(.76+.68*scatter+glimmer)*(1.-.86*exp(-rim*17.));
    return backdrop;
  }
  // Sastrugi and folded ice in polar coordinates. The field and its slope
  // share one continuous shape even where all meridians converge.
  float iceFold(vec2 uv) {
    vec2 pole = (1.-uv.y)*PI*vec2(cos(uv.x*6.2831853),sin(uv.x*6.2831853));
    vec2 ice = vec2(pole.x+.35*pole.y,pole.y-.35*pole.x);
    vec2 warp = vec2(noise(ice*34.),noise(ice*27.+31.))-.5;
    vec2 p = ice*vec2(25.,37.)+warp*.72;
    float bank = haze(p);
    float drift = noise(ice*vec2(98.,287.)+warp*4.6);
    return (bank-.5)*.24+(drift-.5)*.022*smoothstep(.26,.68,bank);
  }
  // Use the same elevation curve for silhouettes, cast shadows and pin anchors.
  float elevationAt(vec2 uv, float lod) {
    float h = textureLod(reliefMap,uv,lod).r;
    if (patchFade > .001) {
      vec2 rel = vec2(fract(uv.x-region.x+.5)-.5,uv.y-region.y)/region.zw;
      float fade = patchFade*(1.-smoothstep(.76,.995,max(abs(rel.x),abs(rel.y))));
      float tileLod = lod+log2(float(textureSize(patchRelief,0).y)/(2.*region.w*float(textureSize(reliefMap,0).y)));
      h = mix(h,textureLod(patchRelief,.5+rel*.5,max(.75,tileLod)).r,fade);
    }
    if (uv.y > .87 && h > .08) {
      h = sat(h+iceFold(uv)*smoothstep(.87,.92,uv.y)*smoothstep(.08,.25,h));
    }
    return h*(1.36-.36*h)*reliefScale;
  }
  float heightAt(vec3 point, float lod) {
    float terrain=elevationAt(geographic(point),lod);
    if(plinth.w>0.){
      // Seat the footing in the terrain at the original marker elevation.
      float r=length((transpose(localAxes)*(point-plinth.xyz)).xy);
      float pad=1.-smoothstep(.99,1.29,r/plinth.w);
      terrain=mix(terrain,length(plinth.xyz)-1.,pad*smoothstep(.0,.25,unfold));
    }
    return terrain;
  }
  vec3 ground(vec3 ray, float len, out float cover, out float terrainLod, out float altitude) {
    float foot = -dot(cameraEye,ray);
    vec3 axis = cameraEye + ray*foot;
    float b2 = dot(axis,axis), eye = sqrt(max(0.,1.-b2));
    float width = float(textureSize(reliefMap,0).x);
    float footprint = mix(distanceToCenter-1.,max(.01,foot-eye),lowView);
    terrainLod = max(0.,log2(width*footprint/(6.2831853*focalLength))-.28);
    float lod = max(terrainLod,log2(width/mix(3200.,8800.,focus))+.9*(1.-eye));
    float t = eye, edge = len - 1.;
    // Walk from the summit shell towards sea level. Bisection on the FIRST
    // crossing keeps a foreground ridge from jumping behind a distant one.
    float top = 1.+reliefScale;
    float start = min(foot,sqrt(max(0.,top*top-b2)));
    int count = int(mix(${mobile ? '29.,8.' : '46.,14.'},smoothstep(.01,.87,eye)));
    float stepSize = (start-eye)/float(count);
    float hi = start, lo = eye;
    bool hit = false;
    for (int i=0;i<=46;i++) {
      float s = max(eye,start-stepSize*float(i));
      float gap = sqrt(b2+s*s)-1.-heightAt(axis-ray*s,lod);
      edge = min(edge,gap);
      if (gap <= .000001) { lo = s; hit = true; break; }
      if (i >= count) break;
      hi = s;
    }
    if (hit) {
      for (int i=0;i<6;i++) {
        float mid = (lo+hi)*.5;
        float r = 1.+heightAt(axis-ray*mid,lod);
        if (b2+mid*mid > r*r) hi = mid;
        else lo = mid;
      }
      t = lo;
      float s = max(0.,lo-stepSize);
      edge = min(edge,sqrt(b2+s*s)-1.-heightAt(axis-ray*s,lod));
    }
    float aa = mix(1.05/radius,.82*footprint/focalLength,lowView);
    cover = 1.-smoothstep(-aa,aa,edge);
    altitude = max(0.,sqrt(b2+t*t)-1.);
    return normalize(axis-ray*t);
  }
  // Trace the high ground on the sunward side. Broader samples soften the
  // shadow as it moves away from the ridge, including across inlets.
  float mountainShade(vec3 n, float h, vec3 sun, float lod) {
    float above = dot(n,sun);
    if (above < -.04 || h > reliefScale*.97) return 1.;
    float dist = max(.00042,exp2(lod)*5.2/float(textureSize(reliefMap,0).x));
    float visibility = 1.;
    vec3 base = n*(1.+h+.00011);
    for (int i=0;i<${mobile ? 4 : 7};i++) {
      vec3 pos = base+sun*dist;
      float elev = length(pos)-1.;
      if (elev > reliefScale) break;
      float gap = elev-heightAt(pos,lod+float(i)*.33);
      visibility = min(visibility,smoothstep(-.34,.14,gap/dist));
      dist *= 1.93;
    }
    return visibility;
  }
  // Central differences on the DEM, in east/north metres, with an extra
  // wider sample for valley occlusion. Longitudes converge towards the poles.
  vec3 slope(sampler2D dem, vec2 uv, float lod, vec2 span, float latitudeScale) {
    vec2 stepUV = exp2(lod)/vec2(textureSize(dem,0));
    float west = textureLod(dem,uv-vec2(stepUV.x,0.),lod).r;
    float east = textureLod(dem,uv+vec2(stepUV.x,0.),lod).r;
    float south = textureLod(dem,uv+vec2(0.,stepUV.y),lod).r;
    float north = textureLod(dem,uv-vec2(0.,stepUV.y),lod).r;
    float mean = textureLod(dem,uv,lod+2.4).r;
    vec2 metres = stepUV*span*vec2(40030000.*latitudeScale,20015000.);
    vec2 grad = 3200.*vec2(east-west,north-south)/metres;
    float valley = mean - .25*(east+west+south+north);
    return vec3(grad,valley);
  }
  // A spherical coordinate frame avoids introducing a moving seam at 180°.
  vec3 planetCoord(vec3 n) {
    float c = cos(pose.y), s = sin(pose.y);
    float z = n.z*c-n.y*s;
    return vec3(n.x*cos(pose.x)+z*sin(pose.x),n.y*c+n.z*s,z*cos(pose.x)-n.x*sin(pose.x));
  }
  // Three travelling wave fields, progressively filtered at distance. Keep
  // the fine capillary highlights off land and out of the painted colour map.
  vec2 waveField(vec2 q, float lod) {
    return textureLod(noiseMap,q/256.,max(0.,lod)).rg-.5;
  }
  vec3 waterLight(vec3 n, vec3 east, vec3 north, vec3 view, vec3 light, vec2 uv,
                  float rough, float coast, float eye, float day) {
    // Each longitude period spans a whole number of 256-texel noise cycles.
    // A planar projection would stretch ripples into lines on its tangent arc.
    vec2 q = uv*vec2(256.,128.);
    q.x += .35*q.y;
    vec2 swash = waveField(q+vec2(-.085,.04)*age,0.);
    vec2 eddy = waveField(q.yx*2.+swash*.92+vec2(.13,.07)*age,0.);
    float lod = log2(380./(radius*max(.24,eye)));
    vec2 a = waveField(q*vec2(4.,8.7)+swash*1.7-vec2(.29,.52)*age,lod-.45);
    vec2 b = waveField(q.yx*vec2(20.4,12.)+eddy*2.3+vec2(.87,-.62)*age,lod+.68);
    vec2 c = waveField(q*vec2(50.,72.)+vec2(-1.4,1.5)*age,lod+2.55);
    rough *= smoothstep(.015,.16,sin(PI*uv.y));
    vec2 tilt = (.062*a+.102*b+.116*c+.022*eddy)*rough;
    vec3 wave = normalize(n+east*tilt.x+north*tilt.y);
    vec3 h = normalize(light+view);
    float spec = sat(dot(wave,h));
    float fresnel = .025+.975*pow(1.-sat(dot(wave,view)),5.);
    float glint = .22*pow(spec,46.)+.35*pow(spec,280.)+.54*pow(spec,1500.);
    float streak = (.55*a.x+.45*b.y+.24*eddy.x+.26*swash.y)*rough;
    vec3 glow = vec3(.42,.71,.94)*fresnel*.43 + vec3(1.,.936,.764)*glint;
    glow += vec3(.065,.23,.28)*streak*(.31+.57*coast);
    return glow*smoothstep(-.04,.32,day);
  }
  // Orbital weather. The relief is exaggerated up to 1.043 radii. Keep
  // even the cloud bases clear of it and fade out before entering a scene.
  const float cloudDeck = 1.049;
  const float cirrusDeck = 1.070;
  float orbitWeight() { return 1.-smoothstep(.06,.79,focus); }

  // Advect the wind field with its own deck, in a periodic frame. A bounded
  // latitude-dependent shear avoids stretching a storm on a long visit.
  vec2 windUV(vec3 n, float high) {
    vec3 v = planetCoord(n);
    float t = age*(1.+.53*high);
    float spin = (.015 + high*.273 - age*mix(.00184,.00346,high))*(2.*PI);
    v.xz = mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*v.xz;
    vec2 uv = vec2(.5+atan(v.x,v.z)/(2.*PI),.5-asin(clamp(v.y,-1.,1.))/PI);
    vec2 p = v.xy+v.z*vec2(.72,-.39);
    vec2 eddy = randomPair(p*6.7+vec2(.026,-.019)*t)-.5;
    float jet = sin(v.y*8.2-.46)*sin(.074*t+.8*v.y);
    vec2 flow = vec2(.0067*jet,.0016*sin(.104*t+5.*v.x+v.z));
    return uv + (flow+eddy*vec2(.003,.0038))*(1.-smoothstep(.91,1.,abs(v.y)));
  }
  // Replace the pinched ends of the cylindrical scan with a continuous
  // tangent-plane projection of broken cloud, shared with the shadow.
  float polarCover(vec2 uv, float lod) {
    float a = uv.x*(2.*PI);
    vec2 p = vec2(cos(a),sin(a))*min(uv.y,1.-uv.y);
    vec2 patchUV = vec2(.435,uv.y<.5?.212:.769)+p*vec2(.53,1.);
    return .79*textureLod(veilMap,patchUV,lod).r;
  }
  float polarBlend(vec2 uv) {
    return 1.-smoothstep(.042,.134,min(uv.y,1.-uv.y));
  }
  // Trace sunlight from the displaced terrain into the same drifting
  // density field as the visible clouds. The penumbra grows with distance.
  vec3 cloudShadow(vec3 terrain, vec3 point, vec3 light, float day) {
    float sun = max(.0,dot(point,light));
    float travel = sqrt(sun*sun+cloudDeck*cloudDeck-dot(point,point))-sun;
    vec2 uv = windUV(normalize(point+light*travel),0.);
    float width = float(textureSize(veilMap,0).x);
    float lod = log2(width*max(.00045,travel*.011));
    float shade = textureLod(veilMap,uv,lod).r;
    float polar = polarBlend(uv);
    if (polar > .0) shade = mix(shade,polarCover(uv,lod),polar);
    float blocking = smoothstep(.101,.835,shade);
    return terrain*(1.-vec3(.544,.485,.392)*blocking*smoothstep(.0,.32,day)*orbitWeight());
  }
  // Convert a short displacement on a cloud shell to longitude/latitude.
  // This also gives us the view and light directions in the same cloud.
  vec2 cloudStep(vec3 n, vec3 direction) {
    vec3 axis = vec3(0.,cos(pose.y),sin(pose.y));
    vec3 east = cross(axis,n);
    float scale = max(.09,length(east));
    east /= scale;
    return vec2(.5*dot(east,direction)/scale,-dot(cross(n,east),direction))/PI;
  }
  vec3 cloudLight(float altitude) {
    float sun = smoothstep(-.155,.129,altitude);
    vec3 dusk = mix(vec3(1.12,.72,.518),vec3(.984,1.,1.037),smoothstep(-.075,.34,altitude));
    return mix(vec3(.048,.083,.149),dusk*(.54+.558*sqrt(sat(altitude))),sun);
  }
  vec3 cloudBank(vec3 rgb, vec3 ray, vec3 tangent, float impact, vec3 light) {
    float chord = sqrt(max(.0,cloudDeck*cloudDeck-impact*impact));
    vec3 n = normalize(tangent-ray*chord);
    vec2 uv = windUV(n,0.);
    float elevation = dot(n,light);
    // Integrate base, body and sunlit cap back to front. The two short
    // oblique paths open up at the limb, giving the clouds visible depth.
    vec2 slopeUV = cloudStep(n,ray)*(.0042/max(.24,chord));
    vec2 towardsSun = cloudStep(n,light)*(.006/max(.27,elevation));
    vec2 dx = dxWrap(dFdx(uv))*.82, dy = dxWrap(dFdy(uv))*.82;
    float body = textureGrad(veilMap,uv,dx,dy).r;
    float bottom = textureGrad(veilMap,uv+slopeUV,dx*1.46,dy*1.46).r;
    float top = textureGrad(veilMap,uv-slopeUV,dx,dy).r;
    float occluder = textureGrad(veilMap,uv+towardsSun,dx*1.62,dy*1.62).r;
    float polar = polarBlend(uv);
    if (polar > .0) {
      float polarDeck = polarCover(uv,log2(float(textureSize(veilMap,0).x)/max(1.,radius*6.)));
      body = mix(body,polarDeck,polar);
      top = mix(top,polarDeck,polar);
      bottom = mix(bottom,polarDeck,polar);
      occluder = mix(occluder,polarDeck,polar);
    }
    // Smaller billows travel with the bank. Filter them to the pixel
    // footprint to avoid sparkling as the camera rolls over coastlines.
    float footprint = max(.001,max(length(dx),length(dy)));
    vec2 grain = waveField(uv*vec2(1024.,512.)+age*vec2(.039,.057),log2(1024.*footprint));
    float puff = (1.-polar)*(.133*grain.r+.054*grain.g);
    float base = smoothstep(.086,.86,bottom);
    float core = smoothstep(.105,.966,body+.49*puff);
    float cap = smoothstep(.34,.951,top+puff);
    float path = orbitWeight()*(1.-smoothstep(.986,cloudDeck,impact)*.93);
    path *= 1.-smoothstep(1.027,cloudDeck,impact);
    float edgeLight = clamp(body+puff-occluder,-.47,.51);
    vec3 beam = cloudLight(elevation);
    vec3 underside = beam*vec3(.54,.657,.824);
    vec3 middle = beam*(vec3(.743,.812,.903)+.65*edgeLight+.076*core);
    vec3 crest = beam*(.886+.586*edgeLight+.215*cap);
    rgb = mix(underside,rgb,exp(-.36*path*base));
    rgb = mix(middle,rgb,exp(-1.12*path*core));
    rgb = mix(crest,rgb,exp(-1.13*path*cap));

    // Wind-stretched ice crystals travel faster and catch light above
    // the terminator even where the lower deck is already in shadow.
    float span = sqrt(max(.0,cirrusDeck*cirrusDeck-impact*impact));
    vec3 upper = normalize(tangent-ray*span);
    vec2 highUV = windUV(upper,1.);
    // Shear fine strands along the wind. Longitude periods must be
    // multiples of the noise tile, including at the antimeridian.
    float curve = 12.*PI*highUV.x+8.*highUV.y+.068*age;
    vec2 flow = vec2(highUV.x,highUV.y+.011*sin(curve));
    float blur = max(length(dxWrap(dFdx(flow))),length(dxWrap(dFdy(flow))));
    vec2 strand = waveField(flow*vec2(256.,910.)-vec2(.063,.022)*age,log2(max(1.,910.*blur)));
    float wisp = world(veilMap,highUV).r;
    ${mobile ? '' : `
    vec2 drift = vec2(.0029,-.0012*cos(curve));
    wisp = .54*wisp+.23*(world(veilMap,highUV+drift).r+world(veilMap,highUV-drift).r);`}
    float veil = smoothstep(.162,.87,wisp)*(.285+.26*strand.r+.093*strand.g);
    veil *= 1.-smoothstep(.996,cirrusDeck,impact);
    veil *= smoothstep(.043,.167,min(highUV.y,1.-highUV.y));
    return mix(rgb,cloudLight(dot(upper,light)+.067)*vec3(.94,1.,1.08),veil*orbitWeight());
  }
  // The optical path lengthens towards the limb, then falls exponentially
  // with tangent altitude. Dense lower air sits behind the drifting clouds;
  // a thinner, bluer layer scatters across both clouds and open space.
  vec3 atmosphere(vec3 rgb, vec3 ray, float impact, float foot, vec3 light, float facing) {
    vec3 tangent = cameraEye+ray*foot;
    float above = max(0.,impact-1.);
    float mu = sqrt(max(0.,1.-impact*impact));
    vec3 normal = normalize(tangent-ray*mu);
    float day = dot(normal,light);
    float lit = smoothstep(-.37,.79,day);
    float flare = pow(facing,42.);
    float weight = orbitWeight();
    float path = max(0.,inversesqrt(.009+mu*mu)-.9955)*.105;
    float lower = path*exp(-above*94.);
    float upper = path*exp(-above*28.);
    vec3 horizon = mix(vec3(.035,.175,.414),vec3(.424,.816,1.18),lit);
    horizon += vec3(.441,.23,.102)*flare;
    rgb = mix(rgb,horizon,weight*(1.-exp(-lower*(.29+1.43*lit))));
    if (impact < cirrusDeck) rgb = cloudBank(rgb,ray,tangent,impact,light);
    vec3 sky = mix(vec3(.035,.186,.51),vec3(.104,.444,1.04),lit);
    sky += vec3(.84,.646,.27)*flare;
    rgb = mix(rgb,sky,weight*(1.-exp(-upper*(.143+.536*lit))));
    return rgb + weight*vec3(1.,.698,.398)*flare*lower*.295;
  }
  // Coordinates in the selected place's east/north frame. The mask is tied
  // to the sphere, even while a close-up texture is still being downloaded.
  vec2 district(vec3 n) {
    return vec2(dot(n,eastAxis),dot(n,cross(cell.xyz,eastAxis)))/climate.x;
  }
  float vaporField(vec2 q) {
    ${mobile ? 'return .64*noise(q)+.36*noise(mat2(1.68,1.26,-1.26,1.68)*q);' : 'return haze(q);'}
  }
  // Sample a continuous 3D medium in the east, north and altitude frame.
  // R and G in noiseMap hold consecutive slices of one periodic lattice.
  float airNoise(vec3 p) {
    vec3 s = floor(p), t = fract(p);
    t = t*t*(3.-2.*t);
    vec2 values = randomPair(s.xy+vec2(43.,71.)*s.z+t.xy+.5);
    return mix(values.x,values.y,t.z);
  }
  float billows(vec3 p) {
    vec3 turn = p.yzx*vec3(2.12,2.07,2.16)+vec3(9.,31.,5.);
    float f = .473*airNoise(p)+.236*airNoise(turn);
    ${mobile ? 'return f/.709;' : 'return f+.144*airNoise(turn.zxy*2.16)+.092*airNoise(turn*4.15)+.055*airNoise(turn.yzx*8.2);'}
  }
  // Erosion at small scales opens holes in the denser parts of the cloud.
  // Coarser samples along the sun ray share the same wind and cloud base.
  float densityAt(vec3 p, vec2 flow, float top, bool detail) {
    float z = p.z/top;
    if (z >= 1. || z < 0.) return 0.;
    vec2 v = p.xy-flow*(.8+.33*z);
    float shear = airNoise(vec3(v*3.6,z+climate.w*.031))-.5;
    vec3 field = vec3(v*7.7,z*1.72)+vec3(1.57,-1.13,.78)*shear;
    if (detail) {
      float curl = airNoise(field.yxz*1.91+vec3(0.,0.,climate.w*.034))-.5;
      float eddy = airNoise(field*5.74+curl*1.51)-.5;
      field += vec3(curl+.29*eddy,.75*eddy-.83*curl,.42*curl)*.77;
    }
    float base = .46;
    float band = .44;
    float erosion = .47;
    if (climateKind == 1) {
      // Lift the rain layer. Low cloud gathers ahead of the front.
      base = .55+.18*shear;
      erosion = .47-.058*climate.z;
    } else if (climateKind == 2 || climateKind == 5) {
      field.xy *= vec2(.71,1.55);
      field.y += sin(v.x*6.+shear*3.)*.84;
      base = .23+.28*shear;
      band = .55;
      erosion = .49;
    } else if (climateKind == 3) {
      field.xy *= vec2(1.,1.27);
      field.z -= climate.w*.13;
      base = .24+.3*shear;
      band = .39;
      erosion = .528;
    } else if (climateKind == 4) {
      field.z -= climate.w*.19;
      field.x -= z*1.32;
      base = .43+.42*shear;
    } else if (climateKind == 6) {
      base = .3;
      erosion = .53;
    } else {
      base = .64+.32*shear;
      erosion = climateKind==8 ? .43 : .49;
    }
    float f = detail ? billows(field) : .74*airNoise(field)+.26*airNoise(field.yzx*2.1+vec3(9.,31.,5.));
    float profile = (z-base)/band;
    float lump = smoothstep(erosion-.07,erosion+.168,f-.175*profile*profile);
    return lump*(1.-smoothstep(.78,1.,z));
  }
  vec3 volumeLight(vec3 surface, vec2 q, float height, vec3 n, vec3 look, vec3 light, float shade) {
    vec3 north = cross(cell.xyz,eastAxis);
    float top = climateKind==1 ? 1.28 : climateKind==2 ? .47 : climateKind==3 ? .39 :
      climateKind==5 ? 1.14 : climateKind==6 ? .62 : 1.07;
    // Antarctica's plateau is already several kilometres above the sea.
    if (climateKind==5) height = max(0.,height-.0084);
    float ceiling = .012*top;
    if (height >= ceiling || dot(look,n) <= .045) return surface;
    // Follow the actual sight line until it hits the displaced surface.
    // The same layer is thinner on the ridges and pools in low ground.
    float z0 = height/.012;
    vec3 eyeRay = vec3(dot(look,eastAxis),dot(look,north),dot(look,n));
    eyeRay.xy *= .012/(climate.x*eyeRay.z);
    eyeRay.z = 1.;
    vec3 sun = vec3(dot(light,eastAxis),dot(light,north),max(.19,dot(n,light)));
    sun.xy *= .012/(climate.x*sun.z);
    sun.z = 1.;
    vec3 groundPos = vec3(q,z0);
    vec2 flow = climate.w*vec2(.021,-.006);
    vec3 scatter = vec3(.77,.80,.83);
    vec3 ambient = vec3(.26,.32,.36);
    float extinction = 2.3;
    if (climateKind==1) {
      scatter = mix(vec3(.78,.86,.84),vec3(.59,.69,.77),climate.z);
      flow = climate.w*vec2(-.020,-.009);
    } else if (climateKind==2) {
      scatter = vec3(1.,.845,.665);
      ambient = vec3(.51,.378,.25);
      extinction = 3.3;
      flow = climate.w*vec2(.048,-.008);
    } else if (climateKind==3) {
      scatter = vec3(.283,.403,.456);
      ambient = vec3(.079,.11,.13);
      extinction = 1.83;
      flow = climate.w*vec2(-.011,.009);
    } else if (climateKind==4) {
      ambient = vec3(.105,.096,.097);
      scatter = vec3(.59,.51,.46);
      flow = climate.w*vec2(.033,.004);
    } else if (climateKind==5) {
      scatter = vec3(.94,.968,1.);
      ambient = vec3(.49,.56,.63);
      flow = climate.w*vec2(.042,-.008);
      extinction = 2.55;
    } else if (climateKind==6) {
      scatter = vec3(.92,.765,.55);
      ambient = vec3(.22,.17,.127);
      extinction = 1.62;
    } else if (climateKind==7) {
      scatter = mix(vec3(.87,.89,.91),vec3(1.,.922,.776),climate.z);
      ambient = vec3(.46,.46,.44);
      extinction = 1.8;
    } else if (climateKind==8) {
      scatter = vec3(.624,.696,.77);
      ambient = vec3(.193,.239,.292);
      extinction = 1.75;
    }
    // The volume both intercepts sunlight and scatters it toward the lens.
    // Calculate transmittance in linear light. Stop when the land is hidden.
    float cloudShadow = 0.;
    for (int i=0;i<${mobile ? 2 : 4};i++) {
      float climb = (top-z0)*(float(i)+.5)/${mobile ? '2.' : '4.'};
      cloudShadow += densityAt(groundPos+sun*climb,flow,top,false);
    }
    cloudShadow *= (top-z0)/top/${mobile ? '2.' : '4.'};
    float power = (.37+.54*climate.y)*mix(.51,1.,smoothstep(.0,.36,length(q)));
    float shadeT = exp(-cloudShadow*1.84*power);
    const int slices = ${limited ? 4 : mobile ? 6 : 13};
    float stride = (top-z0)/float(slices);
    float jitter = .18+.64*randomPair(gl_FragCoord.xy).x;
    float transmission = 1.;
    vec3 fogLight = vec3(0.);
    float phase = .72+.35*pow(sat(dot(-look,light)*.5+.5),3.);
    for (int i=0;i<slices;i++) {
      float climb = (top-z0)-(float(i)+jitter)*stride;
      vec3 pos = groundPos+eyeRay*climb;
      float density = densityAt(pos,flow,top,true);
      if (density < .008) continue;
      float sunDensity = densityAt(pos+sun*(.19*top),flow,top,false);
      float visibility = exp(-sunDensity*1.92)*mix(shade,1.,smoothstep(.0,.35,climb));
      float direct = sat(.14+.62*visibility+.66*(density-sunDensity));
      vec3 lit = mix(ambient*ambient,scatter*scatter,direct*phase);
      if (climateKind==3) {
        // The only coloured emission is the thin, light-facing rim of the fog.
        lit += pigment*pigment*.39*pow(sat(density-sunDensity),3.);
      }
      float alpha = 1.-exp(-density*extinction*stride*power/(top*max(.46,dot(look,n))));
      fogLight += transmission*lit*alpha;
      transmission *= 1.-alpha;
      if (transmission < .028) break;
    }
    vec3 clear = surface*surface*mix(.54,1.,shadeT);
    return mix(surface,sqrt(max(vec3(0.),clear*transmission+fogLight)),smoothstep(.045,.18,dot(look,n)));
  }
  vec3 localSky(vec3 c, vec3 n, float wet, float hills, float h, vec3 look, vec3 light, float shade) {
    vec2 q = district(n);
    float activity = climate.y, accent = climate.z, t = climate.w;
    float banks = vaporField(q*3.28+vec2(-.057,.024)*t);
    float distance = length(q)+.21*(banks-.5);
    float mask = cell.w*(1.-smoothstep(.39,1.095,distance));
    if (mask < .0001) return c;
    // Compress chroma in the ground itself, leaving space for coloured
    // highlights. Work in scene luminance so the shoreline remains legible.
    float y = dot(c,vec3(.23,.69,.08));
    float ridge = sat((hills-.62)*1.23);
    vec3 result = mix(vec3(y),c,.46);
    if (climateKind == 1) {
      vec3 forest = c*vec3(.72,.956,.898)+vec3(.009,.045,.054);
      vec3 sea = c*vec3(.59,.797,.856)+vec3(.03,.029,.038);
      result = mix(forest,sea,wet)*mix(vec3(1.),vec3(.72,.82,.94),accent);
      result = mix(result,vec3(dot(result,vec3(.22,.65,.13))),.31);
      if (activity>0.) {
        float rain = vaporField(vec2(q.x-.17*q.y,q.y*.09)*22.+vec2(.06,.44)*t);
        float film = smoothstep(.42,.91,rain)*(.6+.4*accent);
        result += vec3(.52,.63,.65)*film*(.078+activity*.09)*(.53+.6*wet);
        result += vec3(.077,.105,.108)*wet*pow(1.-banks,2.);
      }
    } else if (climateKind == 2) {
      result = mix(result*vec3(1.09,1.,.86),c,.26)+vec3(.053,.021,.004);
      result *= 1.-.13*(1.-ridge)*(1.-wet);
      result += vec3(.082,.061,.042)*ridge*shade;
    } else if (climateKind == 3) {
      float stone = sat(.57*y+.23*ridge-.115*banks);
      result = vec3(.021,.033,.042)+vec3(.166,.227,.25)*stone;
      result *= 1.-.26*banks-.28*wet;
      mask = 1.-pow(1.-mask,2.);
    } else if (climateKind == 4) {
      float ash = vaporField(q*vec2(4.,6.)+vec2(-.079,-.12)*t);
      result = vec3(.05,.046,.052)+vec3(.58,.475,.437)*y;
      result *= .69+.31*shade;
      result += vec3(.32,.111,.036)*pow(sat(1.-q.y*.54-banks*.96),3.)*ash;
    } else if (climateKind == 5) {
      float snow = smoothstep(.08,.7,.76*y+.24*ridge+.17*banks)*(1.-wet);
      vec3 frost = vec3(.79,.835,.87)*(.33+.50*ridge+.19*shade);
      result = mix(vec3(.055,.076,.091)+y*vec3(.45,.53,.57),frost,snow);
      result += vec3(.08,.10,.12)*wet*shade;
    } else if (climateKind == 6) {
      float burnish = pow(sat(.55*y+.36*ridge+.19*banks),4.)*shade;
      result = vec3(.076,.035,.045)+c*vec3(.26,.17,.16)+vec3(.15,.11,.096)*y;
      result += vec3(.50,.36,.19)*burnish;
    } else if (climateKind == 7) {
      result = mix(vec3(.084,.10,.115)+vec3(.82,.88,.94)*y,
        vec3(.172,.123,.074)+vec3(.934,.90,.79)*y,accent);
      result += .14*c;
    } else if (climateKind == 8) {
      result = vec3(.03,.045,.068)+vec3(.55,.588,.65)*y;
      result *= .65+.35*shade;
    }
    if (activity > 0. && mask > .008) {
      result = volumeLight(result,q,h,n,look,light,shade);
      if (climateKind==7 || climateKind==8) {
        // Broken light through a shifting gap in the higher cloud deck.
        float lane = q.x+(climateKind==7 ? .64 : -.53)*q.y+.05*sin(.19*t);
        float lightCut = vaporField(vec2(4.9*lane-.07*t,3.2+.42*q.y));
        float breakUp = noise(vec2(17.*lane-.15*t,.36*q.y+5.));
        float shaft = smoothstep(.26,.83,.79*lightCut+.21*breakUp)*(.42+.58*shade);
        if (climateKind==7) result += vec3(.292,.244,.185)*shaft*(.18+.82*accent);
        else result += vec3(.29,.319,.34)*exp(-14.*lane*lane)*(.37+.63*shaft);
      }
    }
    float lum = dot(result,vec3(.22,.68,.1));
    result = mix(vec3(lum),result,climateKind==3 ? .94 : .81);
    return mix(c,result,mask);
  }
  // The far atmosphere spans the horizon independently of the small patch
  // of weather on the ground. Anchor its clouds to geographic sightlines.
  vec3 skyTint() {
    vec3 tint = mix(vec3(.44,.62,.74),pigment,.65);
    if (climateKind == 3) tint = vec3(.27,.505,.665);
    if (climateKind == 4) tint = vec3(.60,.438,.368);
    if (climateKind == 5) tint = vec3(.8,.864,.91);
    if (climateKind == 6) tint = vec3(.84,.606,.343);
    if (climateKind == 7) tint = vec3(.98,.814,.644);
    return tint;
  }
  vec3 skyline(vec3 ray, float edge, vec3 tint) {
    float rise = dot(cameraEye,ray) >= 0. ? 1. : clamp(edge*25.,0.,1.);
    // Track a wind-swept bank beyond the mountains. Perspective compresses
    // the layers where they meet the far skyline.
    vec2 cloudUV = normalize(cameraEye+ray*.38).xy;
    cloudUV = cloudUV*vec2(10.,8.)+vec2(0.,rise*.86);
    float cloud = haze(cloudUV+age*vec2(.012,.004));
    float strand = haze(cloudUV*vec2(2.3,4.1)+cloud*2.1+age*vec2(-.02,.008));
    float light = .79+.23*smoothstep(-.35,.41,dot(ray,cameraBasis[0]));
    vec3 zenith = tint*vec3(.31,.405,.55);
    vec3 sky = mix(tint,zenith,smoothstep(-.04,.86,rise+.17*(cloud-.46)));
    float band = (.53+.47*cloud)*smoothstep(.22,.72,strand);
    sky += tint*(band-.38)*(.13+.20*rise);
    float opening = exp(-8.*pow(abs(dot(ray,cameraBasis[0])-.10),2.)-2.9*rise);
    return sky*(light+opening*.24)+tint*(cloud-.47)*(.14+.24*rise);
  }
  vec3 earth(vec3 ray, float len, vec3 light, out float cover) {
    float lod, height;
    vec3 n = ground(ray,len,cover,lod,height);
    vec3 terrainPoint=n*(1.+height);
    if(cover>.5)gl_FragDepth=1.-.005/max(.005,-dot(terrainPoint-cameraEye,cameraBasis[2]));
    bool local = cell.w > .0001 && dot(n-cell.xyz,n-cell.xyz) < 1.5*climate.x*climate.x;
    if (local && climateKind == 2 && climate.y > 0.) {
      vec2 q = district(n);
      float ripple = noise(vec2(q.x*19.,q.y*83.-climate.w*1.8))-.5;
      n = normalize(n + eastAxis*ripple*.00069*cell.w*climate.y*(1.-smoothstep(.22,.88,length(q))));
    }
    vec2 uv = geographic(n);
    float latitudeScale = max(.12,sin(PI*uv.y));
    vec3 east = normalize(cross(vec3(0.,cos(pose.y),sin(pose.y)),n)+vec3(.000001,0.,0.));
    vec3 north = cross(n,east);
    vec3 raw = world(dayMap,uv);
    vec2 hydro = world(waterMap,uv).rg;
    vec3 hill = slope(reliefMap,uv,lod,vec2(1.),latitudeScale);
    if (uv.y > .87 && height > reliefScale*.08) {
      vec2 stepIce = min(.003,max(.00028,1.2/radius))/vec2(6.2831853*latitudeScale,PI);
      float x = iceFold(uv+vec2(stepIce.x,0.))-iceFold(uv-vec2(stepIce.x,0.));
      float y = iceFold(uv-vec2(0.,stepIce.y))-iceFold(uv+vec2(0.,stepIce.y));
      float amount = smoothstep(.87,.92,uv.y)*smoothstep(.08,.25,height/reliefScale);
      hill.xy += vec2(x,y)*.0005*amount/(stepIce.y*PI);
    }
    vec2 rel = vec2(fract(uv.x-region.x+.5)-.5, uv.y-region.y) / region.zw;
    float localDetail = patchFade*(1.-smoothstep(.76,.995,max(abs(rel.x),abs(rel.y))));
    vec2 tile = .5+rel*.5;
    if (patchFade > .001) {
      vec2 dx = dFdx(tile)*.76, dy = dFdy(tile)*.76;
      raw = mix(raw,textureGrad(patchMap,tile,dx,dy).rgb,localDetail);
      hydro = mix(hydro,textureGrad(patchWater,tile,dx,dy).rg,localDetail);
      hill = mix(hill,slope(patchRelief,tile,0.,2.*region.zw,latitudeScale),localDetail);
    }
    float depth = world(depthMap,uv).r;
    float ice = smoothstep(.55,.87,min(raw.r,raw.b));
    float blue = smoothstep(.016,.104,raw.b-raw.r)*smoothstep(.003,.07,raw.b-raw.g);
    float ocean = max(blue,smoothstep(.003,.05,depth))*(1.-ice);
    float phase = hydro.g/max(.001,hydro.r);
    float river = smoothstep(.025,.078,phase);
    float inland = sat(hydro.r*1.1)*(1.-.65*ice);
    float wet = max(ocean,inland);
    float foliage = smoothstep(.012,.122,raw.g-raw.b)*(1.-smoothstep(.31,.59,raw.r));
    vec3 land = pow(max(raw,vec3(.001)),vec3(.905,.88,.92));
    land = land*vec3(1.087,1.047,.955) + vec3(.005,.009,.006);
    land += foliage*vec3(.036,.076,.043);
    float shelf = exp(-depth*8.3);
    float shoals = smoothstep(.12,.59,raw.b);
    vec3 deepBlue = vec3(.01,.069,.139)+vec3(.042,.181,.263)*shoals;
    vec3 coast = vec3(.026,.286,.377)+vec3(.059,.31,.284)*raw.g;
    vec3 seaColor = mix(deepBlue,coast,.11+.86*shelf);
    float flow = cos(6.2831853*((phase-.08)/.92-age*.19));
    vec3 fresh = mix(vec3(.037,.263,.352),vec3(.09,.324,.366),river);
    fresh += vec3(.069,.102,.096)*river*flow*(.25+.75*smoothstep(.24,.8,inland));
    vec3 base = mix(mix(land,seaColor,ocean),fresh,inland);
    float day = dot(n,light);
    vec3 viewRay = -ray;
    float body = sat(dot(n,viewRay));
    float noon = smoothstep(-.14,.25,day);
    vec3 sunColor = mix(vec3(1.24,.83,.55),vec3(1.036,1.016,.995),smoothstep(-.1,.60,day));
    vec3 shadow = vec3(.012,.031,.068)+base*vec3(.165,.228,.355);
    vec3 normal = normalize(n-(east*hill.x+north*hill.y)*mix(14.5,8.3,focus));
    float slopeLight = dot(normal,light);
    float irradiance = .15+.955*pow(sat((day+.064)*1.1),.62);
    float shade = mountainShade(n,height,light,lod);
    float hills = clamp(1.+(slopeLight-day)*1.06-hill.z*2.1,.41,1.6);
    irradiance *= mix(hills,1.,wet);
    vec3 natural = base*sunColor*(irradiance+.06*focus);
    natural = mix(natural,vec3(dot(natural,vec3(.285,.62,.095))),.062+.04*focus);
    vec3 terrain = mix(shadow,natural,noon);
    terrain *= mix(vec3(.57,.646,.71),vec3(1.),mix(1.,shade,noon));
    float city = world(cityMap,uv).r;
    float lamps = pow(city,.76)*(1.-smoothstep(-.13,.095,day));
    terrain += lamps*mix(vec3(1.34,.704,.31),vec3(1.56,1.15,.68),lamps);
    if (wet > .001) {
      vec3 reflected = waterLight(n,east,north,viewRay,light,uv,1.-.44*inland,shelf,body,day);
      terrain += reflected*wet*(1.-inland*.54)*(1.-focus*.23);
    }
    vec3 color = terrain;
    if (orbitWeight() > .0) color = cloudShadow(color,terrainPoint,light,day);
    if (local) color = localSky(color,n,wet,hills,height,viewRay,light,shade);
    vec3 localColor = color;
    if (lowView > 0.) {
      float distanceToHill = length(cameraEye-n*(1.+height));
      // Scale the long path from orbit out of the local optical depth.
      // It is the *extra* distance past the foreground that washes out.
      float airPath = max(0.,distanceToHill-aimRange+.031);
      float veil = 1.-exp(-airPath*airPath*82.);
      float light = .79+.23*smoothstep(-.35,.41,dot(ray,cameraBasis[0]));
      vec3 hazeColor = skyTint()*light;
      float luminance = dot(localColor,vec3(.24,.68,.08));
      localColor = mix(localColor,vec3(luminance),.52*veil);
      float farBank = smoothstep(.018,.093,airPath);
      if (climateKind == 3) {
        // Cool the sunlit rock outside the district. Thin luminous pockets
        // gather in the valley without painting over the crests.
        float valley = 1.-smoothstep(.0002,.0055,height);
        vec2 bankUV = n.xy*vec2(46.,65.)+vec2(.014,-.006)*age;
        float mist = smoothstep(.26,.73,haze(bankUV));
        localColor = mix(localColor,vec3(.036,.099,.159)+vec3(.17,.25,.32)*luminance,farBank*.95);
        localColor += vec3(.028,.103,.15)*valley*mist*(.31+.69*farBank);
        veil *= .72+.28*smoothstep(.10,.22,airPath);
      } else if (climateKind == 4 || climateKind == 6 || climateKind == 7) {
        vec3 illuminated = skyTint()*(.075+1.02*luminance);
        localColor = mix(localColor,illuminated,farBank*.65);
      }
      vec3 terrestrial = mix(localColor,hazeColor,veil*.98);
      color = mix(color,terrestrial,smoothstep(.12,.96,lowView));
    }
    if(plinth.w>0.){
      // Keep the region's coastline, relief and vegetation legible in the close shot.
      float amount=smoothstep(.0,.68,unfold);
      vec3 original=terrain*vec3(1.04,.99,.91);
      original=mix(original,base*vec3(1.16,1.08,.94),.13);
      float distanceHaze=smoothstep(.025,.2,length(terrainPoint-cameraEye)-aimRange);
      original=mix(original,vec3(.56,.60,.61),.56*distanceHaze);
      vec3 p=transpose(localAxes)*(terrainPoint-plinth.xyz)/plinth.w;
      float r=length(p.xy);
      float contact=(1.-smoothstep(.82,1.22,r))*.58;
      float castShade=r<3.?occlusion(p,.0012)*(1.-smoothstep(1.12,2.96,r)):0.;
      float cloud=haze(p.xy*.58+vec2(age*.032,age*.009));
      float shade=smoothstep(.24,.8,cloud);
      float intensity=dot(original,vec3(.26,.61,.13));
      vec3 tint=skylight*.94+sunlight*(.32+.25*shade);
      vec3 litMap=mix(vec3(intensity),original,site==7?.32:.74)*tint;
      if(site==7)litMap=litMap*vec3(.46,.61,.69)+vec3(.005,.027,.064);
      if(site==1)litMap=mix(litMap,vec3(.64,.83,1.)*(.28+intensity),.56);
      // Preserve the brighter canopy and the dark lagoon under rainclouds.
      if(site==4)litMap*=mix(vec3(1.18,1.28,1.14),vec3(.59,.82,1.08),wet);
      float mist=.11+.34*distanceHaze+.24*(1.-shade);
      litMap=mix(litMap,scattering.rgb,scattering.w*mist);
      // Atmospheric perspective and passing shadows stay registered to the relief.
      float rollOff=smoothstep(.56,3.6,r);
      vec3 over=max(vec3(0.),litMap-.64);
      litMap=litMap-over+over/(1.+over*3.8);
      litMap*=mix(.65,1.,shade)*mix(1.,site==1?.85:.74,rollOff);
      litMap=mix(litMap,scattering.rgb,rollOff*(.09+.20*(1.-shade))*smoothstep(.0,.07,length(terrainPoint-cameraEye)-aimRange+.018));
      vec3 observer=transpose(localAxes)*(cameraEye-plinth.xyz)/plinth.w;
      litMap=mix(litMap,airColumn(noiseMap,p,observer,litMap,age),1.-smoothstep(1.26,4.42,r));
      color=mix(color,litMap,amount*.92);
      color*=1.-max(castShade*.56,contact)*smoothstep(0.,.28,unfold);
    }
    return color;
  }
  void main() {
    gl_FragDepth=1.;
    vec2 uv = gl_FragCoord.xy / size;
    vec2 p = (gl_FragCoord.xy-origin)/radius;
    vec3 ray = normalize(cameraBasis*vec3((gl_FragCoord.xy-origin)/focalLength,-1.));
    if(plinth.w>0.&&reliefWeight>=1.){
      vec3 skyDir=transpose(localAxes)*ray;
      vec3 skyEye=transpose(localAxes)*(cameraEye-plinth.xyz)/plinth.w;
      vec3 dome=firmament(skyDir,age)+stormAir(skyEye,skyDir,42.);
      if(site==8)dome=dustAir(noiseMap,dome,skyEye,skyDir,42.);
      fragColor=vec4(dome,1.);
      return;
    }
    float foot = -dot(cameraEye,ray);
    float impact = length(cameraEye+ray*foot);
    float len = mix(length(p),impact,smoothstep(0.,.075,lowView));
    vec3 light = normalize(mix(vec3(-.77,.47,.452),vec3(-.76,.42,.46),focus));
    light = normalize(mix(light, vec3(-.33,.29,-.96), dawn));
    if(plinth.w>0.)light=normalize(mix(light,localAxes*normalize(keyRay),smoothstep(.0,.77,unfold)));
    vec2 sun = normalize(light.xy);
    float facing = sat(dot(p/max(len,.0001),sun));
    vec3 rgb = vec3(0.);
    float aa = max(1.25/radius,lowView*.7/focalLength);
    if (len > 1.-aa || foot <= 0. || impact > 1.-aa) {
      rgb = space(uv,len);
      if (lowView > 0.) {
        rgb = mix(rgb,skyline(ray,impact-1.,skyTint()),smoothstep(.1,.87,lowView));
      }
    }
    if (foot > 0. && impact < 1.+reliefScale+aa) {
      float cover;
      vec3 globe = earth(ray,len,light,cover);
      rgb = mix(rgb,globe,cover);
    }
    // The air has its own silhouette and never writes terrain depth.
    if (foot > 0. && impact < 1.27 && orbitWeight() > .0) {
      rgb = atmosphere(rgb,ray,impact,foot,light,facing);
      vec3 highlights = max(rgb-.79,vec3(0.));
      rgb -= orbitWeight()*(highlights-highlights/(1.+highlights*3.48));
    }
    if (facing > .0 && orbitWeight() > .0) {
      float arc = length(p-sun*1.006);
      rgb += orbitWeight()*vec3(1.,.699,.427)*(.123*exp(-arc*4.4)+.201*exp(-arc*15.)+.77*exp(-arc*71.));
    }
    if(plinth.w>0.&&reliefWeight>.0){
      gl_FragDepth=1.;
      rgb=mix(rgb,firmament(transpose(localAxes)*ray,age),reliefWeight*reliefWeight);
    }
    // A separate bank of near clouds passes the lens on entry and descent.
    if (air+dive > .0001) {
      vec2 q = (uv-.5)*vec2(size.x/size.y,1.);
      float side = 2.*smoothstep(-.12,.12,q.y)-1.;
      vec2 pos = q / (1.+dive*.71) + cursor*.019;
      float bank = smoothstep(.07,.52,abs(q.y)+.14*abs(q.x));
      vec2 lane = vec2((pos.x+.045*age*side)*.19,abs(pos.y)*.26+.47+.052*side+.048*(1.-air)+.033*dive);
      float fog = texture(veilMap,lane).r + .32*haze(pos*5. + age*.023);
      float wings=smoothstep(.13,.54,abs(uv.x-.5)+.11*abs(q.y));
      float mist = (air*bank*.72 + dive*(.11+.28*bank+.69*wings)) * smoothstep(.17,.95,fog);
      vec3 vapor = mix(vec3(.35,.45,.45),vec3(.91,.89,.79),sat(.54+pos.y*.63-pos.x*.29));
      rgb = mix(rgb,vapor,mist*.84);
    }
    if (dawn > .001) {
      float arc = length(p-sun);
      rgb *= 1.-.52*dawn;
      rgb += vec3(1.,.72,.37)*sin(PI*dawn)*(.29*exp(-arc*3.)+1.42*exp(-arc*27.));
    }
    vec2 edge = abs(uv-.5);
    // Centre the lens falloff on the exposed portion of the map, not the
    // whole viewport. Its size follows the sheet as it moves or rotates.
    float lens = length((vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)-frameCenter)/max(frameCenter,vec2(1.)));
    float falloff = smoothstep(.24,1.61,lens);
    float vignette = mix(.23*pow(1.36*length(edge),2.25),(.65-.29*lowView)*falloff,focus);
    rgb = mix(rgb,vec3(dot(rgb,vec3(.22,.69,.09))),focus*(.06+.29*falloff));
    rgb *= 1.-vignette;
    rgb += (randomPair(gl_FragCoord.xy).g-.5)*.009;
    fragColor = vec4(rgb,1.);
  }`;

  // Vertical exaggeration makes ranges legible at globe scale. Ease it off on descent.
  const elevationScale = focus => .043*(1-focus)+.014*focus;
  // All coordinates use the local east/north/radial frame of the point
  // being aimed at. Columns are the image right, up and backward vectors.
  const identity = [1,0,0, 0,1,0, 0,0,1];
  function aim(camera,{bearing,depression,range,lens,altitude}) {
    const a = bearing*rad, t = depression*rad;
    const s = sin(a), c = cos(a), u = sin(t), v = cos(t);
    const shell = 1+altitude*(1.36-.36*altitude)*elevationScale(camera.focus);
    const basis = [c,-s,0, s*u,c*u,v, -s*v,-c*v,u];
    const eye = [-s*v*range,-c*v*range,shell+u*range];
    camera.d = Math.hypot(...eye);
    camera.view = { basis, eye, lens, range, shell, low:clamp(v/Math.cos(26*rad)) };
  }
  function projectPoint(camera,x,y,z) {
    const {eye,basis:m,lens} = camera.view;
    const a = x-eye[0], b = y-eye[1], c = z-eye[2];
    const depth = -(a*m[6]+b*m[7]+c*m[8]);
    if (depth <= .00001) return { x:0, y:0, depth:-1 };
    const scale = lens/depth;
    return {
      x:camera.x+scale*(a*m[0]+b*m[1]+c*m[2]),
      y:camera.y-scale*(a*m[3]+b*m[4]+c*m[5]),
      depth:-(x*a+y*b+z*c)/Math.hypot(a,b,c)
    };
  }
  function project(camera, latitude, longitude, altitude = 0) {
    const phi = camera.lat * rad, lat = latitude * rad, delta = (longitude - camera.lon) * rad;
    const a = cos(lat) * cos(delta);
    const x = cos(lat) * sin(delta);
    const y = sin(lat) * cos(phi) - a * sin(phi);
    const z = sin(lat) * sin(phi) + a * cos(phi);
    const d = camera.d, shell = 1 + altitude*(1.36-.36*altitude)*elevationScale(camera.focus);
    if (camera.view) return projectPoint(camera,x*shell,y*shell,z*shell);
    const scale = camera.r * sqrt(d * d - 1) / (d/shell - z);
    return { x: camera.x + scale * x, y: camera.y - scale * y, depth: z - shell / d };
  }

  function unproject(camera, clientX, clientY) {
    if (camera.view) {
      const {eye,basis:m,lens} = camera.view;
      const u = (clientX-camera.x)/lens, v = (camera.y-clientY)/lens;
      const ray = eye.map((_,k) => (m[k]*u+m[k+3]*v-m[k+6])/Math.hypot(u,v,1));
      const foot = -eye.reduce((s,n,k) => s+n*ray[k],0);
      const delta = foot*foot+1-camera.d*camera.d;
      if (foot < 0 || delta < 0) return null;
      const [x,y,z] = eye.map((n,k) => n+ray[k]*(foot-sqrt(delta)));
      const phi = camera.lat*rad;
      return { lon:camera.lon+atan2(x,z*cos(phi)-y*sin(phi))/rad,
        lat:asin(min(1,max(-1,y*cos(phi)+z*sin(phi))))/rad };
    }
    const x = (clientX - camera.x) / camera.r, y = (camera.y - clientY) / camera.r;
    const r2 = x*x + y*y, d = camera.d, q = sqrt(max(0, 1 - r2));
    if (r2 > 1) return null;
    const k = sqrt(d*d - 1) / (d+q);
    const z = (1+d*q)/(d+q), phi = camera.lat * rad;
    return {
      lon: camera.lon + atan2(x*k, z*cos(phi)-y*k*sin(phi))/rad,
      lat: asin(min(1,max(-1,y*k*cos(phi)+z*sin(phi))))/rad
    };
  }

  function random(seed = 7) {
    let i = seed;
    return () => ((i = Math.imul(i, 1664525) + 1013904223 >>> 0) / 4294967296);
  }

  function stars(fallback = false) {
    const canvas = document.createElement('canvas');
    const scale = mobile || fallback ? .5 : 1;
    canvas.width = 2400*scale;
    canvas.height = 1600*scale;
    const ctx = canvas.getContext('2d'), rng = random(5100);
    ctx.scale(scale,scale);
    if (fallback) {
      const sky = ctx.createRadialGradient(1090,770,0,1090,770,1320);
      sky.addColorStop(0,'#152f54');
      sky.addColorStop(.58,'#091629');
      sky.addColorStop(1,'#040812');
      ctx.fillStyle = sky;
    }
    ctx.fillRect(0, 0, 2400,1600);
    ctx.globalCompositeOperation = 'lighter';
    const tones = ['#bbd9ff','#e1efff','#fff1db','#c3deff','#f1f6ff','#ffd1a4'];
    for (let i = 0; i < 17600; i++) {
      const x = rng()*2400;
      const field = i < 9000;
      const y = field ? rng()*1600 : 692+(x-1200)*.46+(rng()+rng()+rng()-1.5)*345;
      const m = rng() ** 10, b = (.23 + .77*rng()) * (field ? 1 : .56);
      ctx.fillStyle = tones[i%tones.length];
      ctx.globalAlpha = b * (.46 + .54*m);
      const w = (scale === 1 ? .57 : .8) + m*1.23;
      ctx.fillRect(x, y, w, w);
      if (m > .88) {
        const r = 4.6+(m-.88)*57;
        const halo = ctx.createRadialGradient(x+w*.5, y+w*.5, 0, x+w*.5, y+w*.5, r);
        halo.addColorStop(0,tones[i%tones.length]);
        halo.addColorStop(.18,i%3===2?'#ffd5a53c':'#93bcff49');
        halo.addColorStop(.5,i%3===2?'#ffe2ad0d':'#8cb9ff11');
        halo.addColorStop(1,'#9ac7ff00');
        ctx.fillStyle = halo;
        ctx.fillRect(x-r, y-r, 2*r+w, 2*r+w);
      }
    }
    return canvas;
  }

  async function makeRenderer(canvas,lost) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: !mobile, depth: true, powerPreference: 'high-performance' });
    if (!gl) return software(canvas);
    if (gl.getParameter(gl.MAX_TEXTURE_SIZE) < (mobile ? 2048 : 4096)) throw Error('Insufficient texture size');
    const parallel=gl.getExtension('KHR_parallel_shader_compile');
    const models=AtlasLandmarks.renderer(gl,mobile);
    // In the opening shot and free orbit, local weather, ground-level
    // camera and landmark shadows are all inactive. Specialize these
    // three uniforms until the driver has linked the regular program.
    const opening=parallel && canvas.isConnected && (!location.hash||location.hash==='#earth');
    let pending=null;
    const orbit=opening && fragment
      .replace('uniform vec4 plinth;', 'const vec4 plinth=vec4(0.,0.,0.,-1.);')
      .replace('uniform vec4 cell, climate;', 'const vec4 cell=vec4(0.); uniform vec4 climate;')
      .replace('uniform float focalLength, lowView, aimRange;','uniform float focalLength,aimRange; const float lowView=0.;');
    let program=atlasSubmitProgram(gl,vertex,orbit || fragment);
    if(opening) {
      await atlasWaitForLinks(gl,parallel,[program]);
      if(gl.getProgramParameter(program,gl.LINK_STATUS))pending={};
      else {
        gl.deleteProgram(program);
        program=atlasSubmitProgram(gl,vertex,fragment);
      }
    }
    if(parallel && !pending){
      await atlasWaitForLinks(gl,parallel,[program,...models.warmup()]);
      models.ready();
    }
    let {u:locations}=atlasReadyProgram(gl,program);
    if(pending){
      // These uniforms can be optimized out of the orbital specialization.
      for(const name of ['aimRange','lowView','cell','climate','climateKind','pigment','eastAxis','plinth']){
        if(!locations[name])locations[name]=null;
      }
    }
    gl.useProgram(program);
    const keys = ['dayMap','veilMap','cityMap','patchMap','noiseMap','skyMap',
      'reliefMap','depthMap','waterMap','patchRelief','patchWater'];
    const units = keys.map((name, i) => {
      gl.uniform1i(locations[name], i);
      return gl.createTexture();
    });
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const samples = aniso ? min(mobile ? 2 : 4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1;
    function bind(i, texture) {
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, i === 3 || i >= 9 ? gl.CLAMP_TO_EDGE : gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, i === 4 || i === 5 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (aniso && (i === 0 || i === 3)) {
        gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,samples);
      }
    }
    function upload(i, img) {
      bind(i,units[i]);
      if (i === 4) {
        const data = new Uint8Array(256*256*2), rng = random();
        // Pack neighbouring Z slices in R and G. Bilinear sampling plus
        // a single interpolation yields continuous noise in three dimensions.
        for (let j=0;j<data.length;j+=2) data[j] = Math.floor(rng()*256);
        for (let y=0;y<256;y++) for (let x=0;x<256;x++) {
          data[2*(256*y+x)+1] = data[2*(256*((y+71)&255)+((x+43)&255))];
        }
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,256,256,0,gl.RG,gl.UNSIGNED_BYTE,data);
      } else if (i === 8 || i === 10) {
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,gl.RG,gl.UNSIGNED_BYTE,img);
      } else if (i === 1 || i === 2 || i === 6 || i === 7 || i === 9) {
        gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,img);
      } else {
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      }
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    // A 14K image is more than 390 MiB once decoded. Populate a fresh
    // texture in strips, keeping the last complete one bound between uploads.
    async function upgrade(i, img) {
      const {width,height} = img;
      const levels = 1+Math.floor(Math.log2(width));
      const format = i === 0 ? gl.RGBA : i === 8 ? gl.RG : gl.RED;
      const storage = i === 0 ? gl.RGBA8 : i === 8 ? gl.RG8 : gl.R8;
      const next = gl.createTexture();
      bind(i,next);
      gl.texStorage2D(gl.TEXTURE_2D,levels,storage,width,height);
      try {
        const rows = Math.floor(3200000/width);
        for (let y=0;y<height;y+=rows) {
          if (y) {
            gl.bindTexture(gl.TEXTURE_2D,units[i]);
            await new Promise(resolve => setTimeout(resolve,4));
            gl.activeTexture(gl.TEXTURE0+i);
            gl.bindTexture(gl.TEXTURE_2D,next);
          }
          gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y);
          gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,width,min(rows,height-y),format,gl.UNSIGNED_BYTE,img);
          gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);
        }
        gl.generateMipmap(gl.TEXTURE_2D);
        if (gl.getError() !== gl.NO_ERROR) throw Error('Cannot upgrade '+keys[i]);
      } catch (error) {
        gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);
        gl.bindTexture(gl.TEXTURE_2D,units[i]);
        gl.deleteTexture(next);
        throw error;
      }
      gl.deleteTexture(units[i]);
      units[i] = next;
    }

    upload(4);
    upload(5,stars());
    let region=[0,0,1,1];
    gl.uniform4fv(locations.region,region);
    async function compileScene(job) {
      if(gl.isContextLost())return;
      try{
        const next=atlasSubmitProgram(gl,vertex,fragment);
        await atlasWaitForLinks(gl,parallel,[next,...models.warmup()]);
        if(gl.isContextLost())return;
        models.ready();
        job.next=next;
        Immersion.invalidate();
      }catch(e){
        if(!gl.isContextLost()){console.warn('Scene initialization failed',e);lost();}
      }
    }
    function beforeDraw(c,env){
      if(!pending)return true;
      if(!pending.started){
        pending.started=true;
        setTimeout(compileScene,80,pending);
      }
      if(!pending.next)return c.focus<=AtlasLandmarks.pinFadeEnd && !env.models?.length;
      const next=pending.next;
      pending=null;
      if(gl.isContextLost())return false;
      if(!gl.getProgramParameter(next,gl.LINK_STATUS)){
        console.warn('Scene program failed',gl.getProgramInfoLog(next));
        gl.deleteProgram(next);
        lost();
        return false;
      }
      locations=atlasReadyProgram(gl,next).u;
      gl.useProgram(next);
      keys.forEach((name,i)=>gl.uniform1i(locations[name],i));
      gl.uniform4fv(locations.region,region);
      gl.deleteProgram(program);
      program=next;
      Immersion.invalidate();
      return true;
    }
    const blank = document.createElement('canvas');
    blank.width = blank.height = 1;
    for (const i of [3,9,10]) upload(i,blank);
    return {
      request:models.request,beforeDraw,waiting:id=>!!pending||models.waiting(id),
      type: 'webgl2', capacity: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      async surface(images,high,offset = 0) {
        const layers = [0,1,2,6,7,8];
        for (const [i,img] of images.entries()) {
          try {
            if (high && img.width > 4096) await upgrade(layers[i+offset],img);
            else upload(layers[i+offset],img);
          } finally { img.close?.(); }
        }
      },
      patch(img, data) {
        const { center, span } = data;
        if(data.layer===undefined)data.layer=0;
        const index=data.layer++;
        upload([3,9,10][index],[img,data.relief,data.water][index]);
        if(index<2)return false;
        delete data.layer;
        region=[.5+center[0]/360,.5-center[1]/180,span[0]/360,span[1]/180];
        gl.uniform4fv(locations.region,region);
      },
      draw(c, env) {
        const compact = document.documentElement.dataset.audio==='mobile';
        const budget = mobile ? (limited ? (compact ? 500000 : 650000) : (compact ? 950000 : 1450000)) : (portable ? 3700000 : 8400000);
        const ratio = min(env.pixelRatio, mobile ? (limited ? 1.5 : 2) : 2.5,
          sqrt(budget/(env.width*env.height))) * (env.renderScale || 1);
        const w = Math.round(env.width*ratio), h = Math.round(env.height*ratio);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          gl.viewport(0,0,w,h);
        }
        const s = w/env.width, u = locations;
        gl.uniform2f(u.size, w,h);
        gl.uniform2f(u.origin, c.x*s, h-c.y*s);
        gl.uniform2f(u.frameCenter,(c.frameX ?? c.x)*s,(c.frameY ?? c.y)*s);
        gl.uniform1f(u.radius, (c.view ? c.view.lens/sqrt(c.d*c.d-1) : c.r)*s);
        gl.uniform1f(u.aimRange,c.view?.range ?? c.d-1);
        gl.uniform1f(u.distanceToCenter, c.d);
        gl.uniform3fv(u.cameraEye,c.view?.eye ?? [0,0,c.d]);
        gl.uniformMatrix3fv(u.cameraBasis,false,c.view?.basis ?? identity);
        gl.uniform1f(u.focalLength,(c.view?.lens ?? c.r*sqrt(c.d*c.d-1))*s);
        gl.uniform1f(u.lowView,c.view?.low ?? 0);
        gl.uniform2f(u.pose, c.lon*rad,c.lat*rad);
        gl.uniform2f(u.cursor, env.mouseX,env.mouseY);
        gl.uniform1f(u.age, env.age);
        gl.uniform1f(u.air, c.air);
        gl.uniform1f(u.dawn, env.dawn || 0);
        const front = env.climate;
        if (front) {
          gl.uniform4f(u.cell,...front.center,front.weight);
          gl.uniform3fv(u.eastAxis,front.east);
          gl.uniform3fv(u.pigment,c.shot?.tint ?? front.tint);
          gl.uniform1i(u.climateKind,c.shot?.type ?? front.type);
          gl.uniform4f(u.climate,front.radius,front.still ? 0 : front.power,front.accent,env.age);
        } else {
          gl.uniform4f(u.cell,0,0,0,0);
          gl.uniform3fv(u.pigment,c.shot?.tint ?? [.44,.62,.74]);
          gl.uniform1i(u.climateKind,c.shot?.type ?? 0);
        }
        gl.uniform1f(u.dive, c.dive);
        gl.uniform1f(u.focus, c.focus);
        gl.uniform1f(u.reliefScale,elevationScale(c.focus));
        gl.uniform1f(u.patchFade, env.patchFade);
        models.prepare(c,env,w,h,program,u);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        models.finish(c,env,program,units[5]);
      }
    };
  }

  // CPU fallback for devices where accelerated rendering has been disabled.
  // The same camera and spherical coordinates keep the pins and touch controls active.
  function software(canvas) {
    const ctx = canvas.getContext('2d');
    const monuments=AtlasLandmarks.software();
    const tmp = document.createElement('canvas');
    const source = tmp.getContext('2d', { willReadFrequently: true });
    let base, weather, winds, light, dem, w, h, buf, tile, courtView;
    function read(img) {
      source.drawImage(img,0,0,w,h);
      return source.getImageData(0,0,w,h).data;
    }
    // Keep just one channel, padding each scanline for bilinear sampling at 180°.
    function cloudAt(u,v) {
      const y = min(h-1,max(0,v*h-.5)), row = Math.floor(y);
      const drift = u+winds[row]+(winds[row+1]-winds[row])*(y-row);
      const x = (drift-Math.floor(drift))*w, col = Math.floor(x);
      const i = row*(w+1)+col, j = i+w+1;
      const a = weather[i]+(weather[i+1]-weather[i])*(x-col);
      const b = weather[j]+(weather[j+1]-weather[j])*(x-col);
      return clamp((a+(b-a)*(y-row)-13)/204);
    }
    return {
      type: 'canvas', capacity: 3072,
      surface(images) {
        courtView=null;
        w = tmp.width = mobile ? 1536 : 2560;
        h = tmp.height = w/2;
        [base,weather,light,dem] = images.map(read);
        const mask = new Uint8Array((w+1)*(h+1));
        for (let y=0; y<h; y++) {
          const row = y*(w+1);
          for (let x=0; x<w; x++) mask[row+x] = weather[4*(y*w+x)];
          mask[row+w] = mask[row];
        }
        mask.copyWithin(h*(w+1),(h-1)*(w+1),h*(w+1));
        weather = mask;
        winds = new Float32Array(h+1);
        images.forEach(img => img.close?.());
      },
      patch(img, data) {
        courtView=null;
        const resolution = mobile ? 1024 : 1664;
        tmp.width = tmp.height = resolution;
        source.drawImage(img,0,0,resolution,resolution);
        tile = {
          x:.5+data.center[0]/360, y:.5-data.center[1]/180,
          dx:360/data.span[0], dy:180/data.span[1], resolution,
          pixels:source.getImageData(0,0,resolution,resolution).data
        };
      },
      draw(c, env) {
        const scale = min(1, sqrt((c.focus > .995 ? 860000 : 385000)/(env.width*env.height)));
        const width = Math.round(env.width*scale), height = Math.round(env.height*scale);
        if (width !== canvas.width || height !== canvas.height || !buf) {
          canvas.width = width;
          canvas.height = height;
          buf = ctx.createImageData(width,height);
          courtView=null;
        }
        // In Canvas mode the salutes live on the journey layer. Keep the
        // settled court in the underlying canvas while only the fireworks move.
        const court=env.models?.find(m=>m.hero&&m.id===13&&m.progress>=.995);
        if(court&&c.focus>.995){
          const key=[env.width,env.height,c.x,c.y,c.frameX,c.frameY,c.r,c.d,c.lat,c.lon,c.focus,
            Math.round(c.heading||0),court.x,court.y,court.framing].join('/');
          if(key===courtView)return;
          courtView=key;
        }else courtView=null;
        const cp = cos(c.lat*rad), sp = sin(c.lat*rad), d = c.d, f = sqrt(d*d - 1);
        // Re-express the camera in units of the raised cloud shell. The
        // focal length stays fixed, so its silhouette extends past the land.
        const shell = 1.045-.021*c.focus, eye = d/shell;
        const cloudF = (eye*eye-1)/f, toCloud = cloudF/f;
        const visibility = 1-.91*c.focus, meridian = .5+c.lon/360;
        const drift = .015-(env.age*.0014)%1-.5/w;
        for (let y=0; y<=h; y++) {
          const lat = PI*(.5-y/h);
          winds[y] = drift+.004*cos(lat)*sin(7*lat-.19*env.age);
        }
        const front = env.climate;
        const [cx,cy,cz] = front?.center || [0,0,0];
        const area = front ? front.radius*front.radius : 0;
        const lightShift = front ? front.accent-.5 : 0;
        const fx = scale*(c.frameX ?? c.x), fy = scale*(c.frameY ?? c.y);
        let j = 0;
        const out = buf.data;
        for (let y = 0; y < height; y++) {
          const b = (c.y-(y+.5)/scale)/c.r;
          const dy2 = ((y+.5)/fy-1)**2;
          for (let x = 0; x < width; x++,j+=4) {
            const a = ((x+.5)/scale-c.x)/c.r, r = a*a + b*b;
            const c2 = 1-r*toCloud;
            if (c2 <= 0) { out[j+3] = 0; continue; }
            const chord = sqrt(c2), ck = cloudF/(eye+chord), cloudZ = (1+eye*chord)/(eye+chord);
            const polar = min(1,max(-1,b*ck*cp+cloudZ*sp));
            const cu = meridian+atan2(a*ck,cloudZ*cp-b*ck*sp)/(2*PI), cv = .5-asin(polar)/PI;
            const density = cloudAt(cu,cv);
            const cloud = visibility*density*(.55+.4*density)*(1-.69*clamp((abs(polar)-.93)/.07));
            const lightXY = -.77*a+.47*b;
            const daylight = lightXY*ck+.452*cloudZ;
            const noon = clamp((daylight+.12)*3.2);
            const vapor = 18+noon*(137+90*max(0,daylight)+16*density);
            const redCloud = vapor+noon*(1-daylight)*9, blueCloud = vapor+16;
            const airR = 21+64*noon, airG = 47+116*noon, airB = 86+155*noon;
            if (r > 1) {
              // Meet the same sky colour at the horizon from either side.
              const fade = clamp(c2/(1-toCloud)), arc = fade*fade*(3-2*fade);
              const air = arc*arc;
              const mist = cloud*arc;
              const alpha = air*(1-mist)+mist;
              const weight = mist/alpha;
              out[j] = airR+(redCloud-airR)*weight;
              out[j+1] = airG+(vapor-airG)*weight;
              out[j+2] = airB+(blueCloud-airB)*weight;
              out[j+3] = alpha*255;
              continue;
            }
            const q = sqrt(1-r), k = f/(d+q), z = (1+d*q)/(d+q);
            const u = meridian+atan2(a*k, z*cp-b*k*sp)/(2*PI);
            const v = .5-asin(min(1,max(-1,b*k*cp+z*sp)))/PI;
            const i = 4*(min(h-1,Math.floor(h*v))*w+Math.floor(w*(u-Math.floor(u))));
            let red = base[i], green = base[i+1], blue = base[i+2];
            if (tile && env.patchFade > 0) {
              const tx = (u-tile.x-Math.round(u-tile.x))*tile.dx, ty = (v-tile.y)*tile.dy;
              const alpha = clamp((1-max(abs(tx),abs(ty)))*4.7)*env.patchFade;
              if (alpha > 0) {
                const s = tile.resolution;
                const t = 4*(Math.floor((ty*.5+.5)*s)*s+Math.floor((tx*.5+.5)*s));
                red += (tile.pixels[t]-red)*alpha;
                green += (tile.pixels[t+1]-green)*alpha;
                blue += (tile.pixels[t+2]-blue)*alpha;
              }
            }
            const sun = clamp((-.68*a+.48*b)*k+.74*z+.17+c.focus*.12);
            const water = blue > red+14 && blue > green+7;
            const tilt = (dem[i]-dem[max(0,i-4*w-4)])*.009;
            const ripple = water ? .04*sin(u*986*PI+env.age*1.04)*cos(v*2560-env.age*.83) : 0;
            const brightness = sun*(1+(water ? ripple : max(-.35,min(.35,-tilt))));
            const l = light[i]*(1-sun)**4, limb = (1-q)**3*(1-cloud);
            const ground = 1-cloud-limb;
            out[j] = (red*(.1+brightness)+l*1.4)*ground+redCloud*cloud+airR*limb;
            out[j+1] = ((green*1.13+(water?26:11))*(.12+brightness)+l*.8)*ground+vapor*cloud+airG*limb;
            out[j+2] = ((blue*.88+17)*(.17+brightness)+l*.5)*ground+blueCloud*cloud+airB*limb;
            // The software path shares the spherical footprint without extra
            // texture reads. Use low-cost cloud cover and a two-colour grade.
            if (front) {
              const dx = a*k-cx, dy = b*k-cy, dz = z-cz;
              const r2 = (dx*dx+dy*dy+dz*dz)/area;
              if (r2 < 1.2) {
                const edge = clamp((1.02-r2-.06*(cloud-.1))/.85);
                const strength = front.weight*edge*edge*(3-2*edge);
                const grey = (out[j]+2*out[j+1]+out[j+2])/1020;
                const dawn = front.kind === 'dawn', rain = front.kind === 'rain';
                const lightness = grey*(front.light+(dawn ? .28 : rain ? -.32 : 0)*lightShift);
                const glow = lightness+(water ? .03 : .075)+cloud*(front.kind === 'snow' ? .12 : .37);
                const chroma = front.kind === 'wisp' ? .86 : .49;
                const middle = grey*255*front.keep+front.black[1]+glow*front.rgb[1];
                for (let channel=0; channel<3; channel++) {
                  const value = out[j+channel];
                  const tint = front.rgb[channel]+(dawn && channel===2 ? -75*lightShift : 0);
                  const graded = value*front.keep+front.black[channel]+glow*tint;
                  out[j+channel] = value+strength*(middle+(graded-middle)*chroma-value);
                }
              }
            }
            // Composite once into the same buffer. Canvas gradient blending
            // can round differently when the browser switches raster backends.
            if (c.focus > 0) {
              const dx = (x+.5)/fx-1;
              const t = clamp((sqrt(dx*dx+dy2)-.24)/1.37);
              const exposure = 1-.65*c.focus*t*t*(3-2*t);
              out[j] *= exposure;
              out[j+1] *= exposure;
              out[j+2] *= exposure;
            }
            out[j+3] = 255;
          }
        }
        ctx.putImageData(buf,0,0);
        monuments(ctx,c,env,scale);
      }
    };
  }

  const starter = {"heights":{"1":0.1411764705882353,"4":0,"5":0.08627450980392157,"6":0,"7":0,"8":0.0196078431372549,"9":0.0196078431372549,"10":0.023529411764705882},"day":"data:image/webp;base64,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","clouds":"data:image/webp;base64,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","night":"data:image/webp;base64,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","relief":"data:image/webp;base64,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","depth":"data:image/webp;base64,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","water":"data:image/webp;base64,UklGRhQCAABXRUJQVlA4IAgCAAAQGQCdASqAAcAAPsViqlInpaQjoJM4cPAYiWlu/HyYbOh4lFgLbj3yXeTMhmBmRvqagJlbaZ3U1AbvgBAqiADftpOwN9cX+5lODl2gXg+BRproE67lWqqPgJGBZHqZ4V+vB/5QCeFY4E9Cm3DegJnY/tRvqsyhechGydkb6moMeAuEywgNoHzXWZeES1JOnpgRxuTnyWuIXG+pqAmFLwebE6moCZW2md1topGXWXwyxs7qanda+6moCZW2md1NQEyttM7qagJlbaZ3U1ATK20yoAD+/cIgCDxlq6IJI/P4luaOn3tzusXnv6QiddWLqMXY8K8FaeE+wCfHNcuDDXeD8+OrQAY9cwYBdxHGAwULAIW6T/2nTDVYewAPS1/J59K8LoZDJZa5jihsy/DQZBcD+TMIUx/rO17cDQw3KFiX0CfsaQQgcFZBiuVOgGn5fsSpe8er4KBaPBRqahMeAec7V9vchF/H/MUiqFvWJADLABlTZItCwJdNV4gIAx1p678BvwUS9F/SFPc+ceCMEASQe4wPYIGgKH7tTXnUxr/OrsAVQVk3MX2q7MDh4Qt2SSjl034oRTQyYdWJCAvWEs55fuZaSEIHDu9RgGA2Wv0ZJeXI3eGVGRhr1pQiTWso+mimbVKtcrXsopraKQBOKmvMngGn+E7nkZQgqCUR3pi2nIeKAAAAAAAA"};
  const waiting = new Map();
  window.atlasTexture = (key, data) => {
    const job = waiting.get(key);
    if (job) {
      job.resolve(data);
      waiting.delete(key);
    }
  };
  function readPack(key,active) {
    return atlasBudget.run(key==='world'?7:key==='compact'?3:2,()=>{
      if(active && !active())throw Error('Cancelled region');
      return startPack(key);
    });
  }
  function startPack(key) {
    if (waiting.has(key)) return waiting.get(key).promise;
    const task = {};
    task.promise = new Promise((resolve,reject) => {
      task.resolve = resolve;
      const tag = document.createElement('script');
      tag.src = 'atlas/' + key + '.js';
      if (key === 'world' || key === 'compact' || key.startsWith('region-')) tag.fetchPriority = 'low';
      // An interrupted transfer or HTML fallback can fire load without
      // registering the texture. Never leave the loading screen pending.
      const timeout = setTimeout(() => tag.onerror(), 18000);
      tag.onload = tag.onerror = () => {
        clearTimeout(timeout);
        tag.remove();
        if (waiting.get(key) !== task) return;
        waiting.delete(key);
        reject(Error('Cannot load ' + key));
      };
      document.head.append(tag);
    });
    waiting.set(key,task);
    return task.promise;
  }
  async function bitmap(url, resizeWidth) {
    if (window.createImageBitmap) {
      const base64 = url.slice(url.indexOf(',')+1);
      let bytes;
      if (Uint8Array.fromBase64) bytes = Uint8Array.fromBase64(base64);
      else {
        const raw = atob(base64);
        bytes = new Uint8Array(raw.length);
        for (let i=0;i<raw.length;i++) bytes[i] = raw.charCodeAt(i);
      }
      const options = resizeWidth ? { resizeWidth, resizeHeight:resizeWidth/2, resizeQuality:'high' } : {};
      try {
        return await createImageBitmap(new Blob([bytes],{type:'image/webp'}),options);
      } catch (error) {
        if (!portable) throw error;
      }
    }
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  }
  async function create(canvas, progress = () => {}) {
    const reserve = {tiles:new Map()};
    let current, work = null, model = null, rebuilding = false, lastLoss = -Infinity;
    async function recover() {
      if (rebuilding || !current) return;
      rebuilding = true;
      const old = current.canvas;
      old.dataset.render = 'recovering';
      const repeated = performance.now() - lastLoss < 30000;
      lastLoss = performance.now();
      current.release();
      function fresh() {
        const node = old.cloneNode();
        for (const k of ['landmark','triangles','detail','region']) delete node.dataset[k];
        return node;
      }
      try {
        // Repeated driver losses are a signal to use the compatible renderer.
        current = await mount(fresh(), () => {}, reserve, lost, repeated);
      } catch (error) {
        console.warn('Rebuilding with the compatible renderer', error);
        current = await mount(fresh(), () => {}, reserve, lost, true);
      }
      old.replaceWith(current.canvas);
      rebuilding = false;
      Immersion.invalidate();
      current.request(model);
      current.local(work);
    }
    function lost() {
      recover().catch(error => {
        // Both graphics backends failed. The archive and viewer still work.
        console.warn('Renderer recovery failed', error);
        current.canvas.dataset.render = 'unavailable';
        rebuilding = false;
      });
    }
    current = await mount(canvas, progress, reserve, lost);
    return {
      get renderer() { return current.renderer; },
      altitude: id => current.altitude(id),
      waiting: id => !rebuilding && current.waiting(id),
      request(id) {
        model = id;
        if (!rebuilding) current.request(id);
      },
      local(target) {
        work = target;
        if (!rebuilding) return current.local(target);
      },
      draw(camera, env) {
        if (!rebuilding && env.width > 0 && env.height > 0) current.draw(camera, env);
      }
    };
  }
  async function mount(canvas, progress, reserve, lost, compatible = false) {
    let renderer;
    const initial=reserve.compact ? 'compact' : 'starter';
    const first=Promise.resolve(reserve.compact || starter)
      .then(async data=>({data,day:await bitmap(data.day)})).catch(error=>({error}));
    try { renderer = compatible ? software(canvas) : await makeRenderer(canvas,lost); }
    catch (error) {
      console.warn('WebGL unavailable', error);
      const next = canvas.cloneNode();
      canvas.replaceWith(next);
      canvas = next;
      renderer = software(canvas);
    }
    const cache = reserve.tiles;
    const unchanged = Immersion.frameCache();
    let patchKey = '', reveal = 0, upcoming, heights = {}, released = false, selection = 0;
    async function globe(key) {
      const seed=key===initial?await first:null;
      if(seed?.error)throw seed.error;
      const data=seed?.data || reserve[key] || await readPack(key);
      if (released) return;
      const names = ['day','clouds','night','relief'];
      if (renderer.type === 'webgl2') names.push('depth','water');
      let done = 0;
      const ready = () => { if (key === initial) progress(++done,names.length+2); };
      ready();
      if (mobile && renderer.type === 'webgl2') {
        // These packs are already phone-sized. Decode one layer at a time
        // and release it before the next to avoid six RGBA buffers at once.
        for (const [i,name] of names.entries()) {
          const image = seed && i===0 ? seed.day : await bitmap(data[name]);
          if (released) { image.close?.(); return; }
          await renderer.surface([image],key === 'world',i);
          Immersion.invalidate();
          ready();
        }
      } else {
        const limit = !portable && key === 'world' && (renderer.capacity < 16384 || matchMedia('(pointer:coarse)').matches);
        const images = await Promise.all(names.map(async name => {
          const image = seed && name==='day' ? seed.day : await bitmap(data[name],limit && (name === 'day' || name === 'relief') ? 8192 : 0);
          ready();
          return image;
        }));
        if (released) {
          images.forEach(image => image.close?.());
          return;
        }
        await renderer.surface(images,key === 'world');
      }
      if (renderer.type === 'webgl2' && data.heights) heights = data.heights;
      if (released) return;
      if (key === 'compact') reserve.compact = data;
      canvas.dataset.detail = key;
      Immersion.invalidate();
    }
    canvas.dataset.render = renderer.type;
    try {
      await globe(initial);
    } catch (error) {
      // A browser with a faulty mip decoder may still render the original pack.
      if (initial === 'starter') await globe('compact');
      else await globe('world');
    }
    let phoneUpgrade = canvas.dataset.detail !== 'world' && portable && !limited &&
      renderer.type === 'webgl2' && renderer.capacity >= 4096;
    // Serialize higher levels. A late compact response must never overwrite
    // a world texture or keep a lost WebGL context alive.
    let enhancing=false;
    async function enhance(key) {
      if(released || enhancing) return;
      enhancing=true;
      try { await globe(key); }
      catch { /* The last complete, interactive globe stays on screen. */ }
      finally { enhancing=false; }
    }
    // WebKit can omit the WebGL layer even on the first portrait frame.
    // Present through a separate canvas from startup, keeping GL textures
    // and the original renderer alive across orientation changes.
    const webkit = renderer.type === 'webgl2' && navigator.vendor === 'Apple Computer, Inc.' &&
      (mobile || matchMedia('(pointer:coarse)').matches || !window.AudioContext);
    const surface = canvas;
    let display;
    if (webkit) {
      const next = surface.cloneNode();
      display = next.getContext('2d',{alpha:false});
      if (display) {
        surface.replaceWith(next);
        canvas = next;
      }
    }
    if (!portable && (renderer.capacity >= 16384 || (renderer.capacity >= 8192 && window.createImageBitmap)) &&
        !navigator.connection?.saveData && (navigator.deviceMemory || 8) >= 4 &&
        (innerWidth >= 720 || matchMedia('(pointer:fine)').matches)) {
      setTimeout(() => enhance('world'), 200);
    }
    if (renderer.type === 'webgl2') {
      surface.addEventListener('webglcontextlost', lost, {once:true});
      if (surface.getContext('webgl2').isContextLost()) {
        surface.removeEventListener('webglcontextlost', lost);
        const next = canvas.cloneNode();
        canvas.replaceWith(next);
        return mount(next, progress, reserve, lost, true);
      }
    }
    if(canvas.dataset.detail==='starter' && portable) {
      setTimeout(()=>{
        if(!released && !enhancing && canvas.dataset.detail==='starter') enhance('compact');
      },250);
    }
    return {
      canvas, renderer: renderer.type,
      release() {
        released = true;
        selection++;
        // Region bitmaps are decoded independently of GL and remain valid.
        // Keep the existing bounded LRU during recovery, including offline.
        if (upcoming) delete upcoming.layer;
        upcoming = null;
      },
      altitude: id => heights[id] || 0,
      request:id=>renderer.request?.(id), waiting:id=>renderer.waiting?.(id),
      async local(work) {
        const key = work && work.region !== false ? 'region-' + (work.region ?? work.id) : '';
        if (key === patchKey) return;
        const selected = ++selection;
        patchKey = key;
        if(upcoming && upcoming.layer!==undefined){delete upcoming.layer;reveal=0;}
        upcoming = null;
        if (!key) { reveal = 0; delete canvas.dataset.region; return; }
        try {
          if (!cache.has(key)) {
            const data = await readPack(key,()=>!released&&selected===selection);
            if (selected !== selection) return;
            const layers = renderer.type === 'webgl2' ? [data.day,data.relief,data.water] : [data.day];
            const [img,relief,water] = await Promise.all(layers.map(url => bitmap(url)));
            if (selected !== selection) {
              for (const layer of [img,relief,water]) layer?.close?.();
              return;
            }
            cache.set(key,{ img, relief, water, center: data.center, span: data.span });
            if (cache.size > (mobile ? 1 : 3)) {
              const first = cache.keys().next().value;
              const old = cache.get(first);
              if (old !== upcoming) {
                old.img.close?.();
                old.relief?.close?.();
                old.water?.close?.();
              }
              cache.delete(first);
            }
          }
          if (key !== patchKey) return;
          upcoming = cache.get(key);
        } catch (error) { if(!released&&selected===selection)console.warn('Using global terrain',error); }
      },
      draw(camera, env) {
        if (phoneUpgrade && !enhancing && (!mobile || camera.zoom>1.15 || !limited && env.age>5) && document.body.dataset.mode === 'orbit' && !camera.air && !camera.focus) {
          phoneUpgrade = false;
          enhance('world');
        }
        // Keep the previous sharp tile in place while climbing out of the
        // old location. Upload the next one as soon as it is out of view.
        if (upcoming && (!reveal || camera.focus < .29 ||
          Math.abs(camera.lat-upcoming.center[1]) + Math.abs((camera.lon-upcoming.center[0])%360) < .0001 ||
          document.body.classList.contains('still'))) {
          if(renderer.patch(upcoming.img,upcoming)===false){reveal=0;}
          else {canvas.dataset.region = patchKey;upcoming=null;reveal=performance.now();}
        }
        const detail = max((camera.focus-.24)*1.55,(camera.zoom-2.2)*.8);
        env.patchFade = reveal ? clamp((performance.now()-reveal)/380)*clamp(detail) : 0;
        if (released || (renderer.beforeDraw&&!renderer.beforeDraw(camera,env)) || unchanged(camera,env)) return;
        renderer.draw(camera,env);
        if (display) {
          if (canvas.width !== surface.width || canvas.height !== surface.height) {
            canvas.width = surface.width;
            canvas.height = surface.height;
          }
          display.drawImage(surface,0,0);
          for (const key of ['landmark','triangles']) {
            const value = surface.dataset[key];
            if (canvas.dataset[key] === value) continue;
            if (value === undefined) delete canvas.dataset[key];
            else canvas.dataset[key] = value;
          }
        }
      }
    };
  }
  return { create, aim, project, projectPoint, unproject };
})();

// Overlay for the same camera. Also works with the Canvas fallback.
// Visual cues are keyed to the permanent work ID, never to its catalogue position.
const AtlasJourney = (() => {
  // The first column identifies a shader treatment. The remaining columns
  // are its shadow colour, retained terrain and exposure on Canvas devices.
  const climates = {
    dust:  [0,[4,5,6],.75,.23],
    rain:  [1,[1,16,18],.29,.62],
    sand:  [2,[34,14,2],.38,.76],
    wisp:  [3,[4,8,11],.04,.155],
    ember: [4,[29,3,7],.13,.49],
    snow:  [5,[17,23,33],.21,.54],
    gold:  [6,[36,1,6],.09,.58],
    dawn:  [7,[37,31,29],.45,.55],
    shade: [8,[3,6,15],.09,.59]
  };
  function mood(work) {
    const {kind,rgb} = work?.weather || {kind:'dust',rgb:[201,207,199]};
    const [type,black,keep,light] = Object.prototype.hasOwnProperty.call(climates,kind) ? climates[kind] : climates.dust;
    return { kind, rgb, tint:rgb.map(x => x/255), type, black, keep, light };
  }
  // Same camera-space basis as AtlasPlanet.project. The angular radius is
  // independent of zoom, canvas DPI, framing and the lifetime of region tiles.
  function locate(camera,front,weight) {
    const lat = front.lat*rad, phi = camera.lat*rad, dl = (front.lon-camera.lon)*rad;
    const s = sin(dl), c = cos(dl), sp = sin(phi), cp = cos(phi);
    const a = cos(lat), b = sin(lat);
    const center = [a*s,b*cp-a*c*sp,b*sp+a*c*cp];
    const east = [c,s*sp,-s*cp];
    const north = [-b*s,a*cp+b*c*sp,a*sp-b*c*cp];
    return { ...front, center, east, north, radius:front.kind === 'wisp' ? .098 : .087, weight };
  }
  const pi = Math.PI, rad = pi/180, tau = 2*pi;
  const { cos, sin, min, max } = Math;
  const clamp = n => min(1,max(0,n));
  function create(canvas,works) {
    const g = canvas.getContext('2d');
    // Only the closest suspended droplets and motes live on the overlay.
    // Vary height and focal blur, and fade them before their altitude wraps.
    const phone = document.documentElement.dataset.mobile === 'true' || matchMedia('(pointer:coarse)').matches;
    const unit = n => n-Math.floor(n);
    const seeds = Array.from({length:phone ? 600 : 1660},() => [Math.random(),Math.random(),Math.random(),Math.random()]);
    const halos = new Map();
    function softLight(color) {
      if (halos.has(color)) return halos.get(color);
      const sprite = document.createElement('canvas');
      sprite.width = sprite.height = 64;
      const ctx = sprite.getContext('2d');
      const glow = ctx.createRadialGradient(32,32,0,32,32,32);
      for (const [pos,alpha] of [[0,1],[.1,.66],[.28,.29],[.6,.075],[1,0]]) {
        glow.addColorStop(pos,'rgba('+color+','+alpha+')');
      }
      ctx.fillStyle = glow;
      ctx.fillRect(0,0,64,64);
      halos.set(color,sprite);
      return sprite;
    }
    // A patch of broken vapour. Cache its noise once and shear several
    // overlapping patches with the wind instead of drawing luminous spots.
    let vapour;
    let dustPatch;
    function airborneSand(){
      if(dustPatch)return dustPatch;
      dustPatch=document.createElement('canvas');
      dustPatch.width=192;dustPatch.height=96;
      const ctx=dustPatch.getContext('2d');
      const image=ctx.createImageData(192,96);
      for(let j=0;j<96;j++)for(let i=0;i<192;i++){
        const x=i/96-1,y=j/48-1;
        const billow=y+.21*sin(8*x+.94*sin(6*y))+.08*cos(18*x+5*y);
        const grain=.69+.18*sin(12*x+3*cos(6*y))+.09*cos(23*y+sin(x*28)*3)+.125*seeds[(i+j*193)%seeds.length][0];
        const a=clamp(1-x*x-y*y),n=4*(j*192+i);
        image.data[n]=193+42*grain;image.data[n+1]=119+49*grain;image.data[n+2]=60+47*grain;
        image.data[n+3]=255*a*a*grain*Math.exp(-2.42*billow*billow);
      }
      ctx.putImageData(image,0,0);
      return dustPatch;
    }
    // Turbulent density and a short optical-depth estimate towards the key
    // light. Cache four distinct billows; advection and rotation stay live.
    const powder=[];
    function powderCloud(index){
      if(powder[index])return powder[index];
      const n=128,canvas=document.createElement('canvas');
      canvas.width=canvas.height=n;
      const ctx=canvas.getContext('2d'),image=ctx.createImageData(n,n);
      const density=new Float32Array(n*n);
      const field=(x,y)=>seeds[(x*37+y*83+index*317+8500)%seeds.length][index];
      const fb=(x,y)=>{
        let u=Math.floor(x),v=Math.floor(y);
        x-=u;y-=v;
        x*=x*(3-2*x);y*=y*(3-2*y);
        return (field(u,v)*(1-x)+field(u+1,v)*x)*(1-y)+
          (field(u,v+1)*(1-x)+field(u+1,v+1)*x)*y;
      };
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const x=i/64-1,y=j/64-1;
        const u=x+.31*(fb(3*x,3*y)-.5),v=y+.37*(fb(4*y,-3*x)-.5);
        let haze=0,a=.57,b=2.8;
        for(let k=0;k<5;k++){
          haze+=a*fb(b*u,b*v);
          b*=2.05;a*=.55;
        }
        const envelope=clamp(2.1*(1-x*x-y*y));
        density[j*n+i]=clamp(1.01-u*u-v*v+1.64*(haze-.59))*envelope;
      }
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const k=j*n+i,d=density[k];
        if(!d)continue;
        const shade=.43*(density[k-2*n-1]||0)+.35*(density[k-8*n-4]||0)+.22*(density[k-22*n-10]||0);
        const light=clamp(.79-.43*j/n+.51*d-.99*shade);
        image.data[4*k]=97+177*light;
        image.data[4*k+1]=122+147*light;
        image.data[4*k+2]=152+114*light;
        image.data[4*k+3]=255*(1-Math.exp(-2.24*d))*clamp(2*d);
      }
      ctx.putImageData(image,0,0);
      powder[index]=canvas;
      return canvas;
    }
    // A small loop of turbulent flame textures for Canvas devices.
    // Cache frames across the ring so no image assets or GPU are needed.
    const tongues=[];
    function firePatch(frame){
      if(tongues[frame])return tongues[frame];
      const sprite=document.createElement('canvas');
      const w=sprite.width=56,h=sprite.height=96;
      const ctx=sprite.getContext('2d'),image=ctx.createImageData(w,h);
      const angle=frame*tau/24;
      for(let row=0;row<h;row++)for(let col=0;col<w;col++){
        const x=(col+.5)*2/w-1,y=1-(row+.5)/h;
        const curl=sin(9*y-2*angle+sin(7*x+5*y-angle));
        const f=.13*curl+.092*sin(12*x-6*y+3*angle+curl*1.6)+.054*cos(24*y+11*x-5*angle+2*sin(19*x+angle));
        const heat=1-y-.98*Math.abs(x+.24*y*curl+.42*f)+f;
        const off=4*(row*w+col);
        image.data[off]=255;
        image.data[off+1]=44+211*clamp(1.32*heat);
        image.data[off+2]=185*clamp(2.4*heat-1.13);
        image.data[off+3]=245*clamp(4.4*heat)*clamp(y*9)*clamp(9*(1-y))*clamp(4*(1-Math.abs(x)));
      }
      ctx.putImageData(image,0,0);
      tongues[frame]=sprite;
      return sprite;
    }
    function fogPatch(){
      if(vapour)return vapour;
      const sprite=document.createElement('canvas');
      sprite.width=128;sprite.height=64;
      const ctx=sprite.getContext('2d'),image=ctx.createImageData(128,64);
      for(let row=0;row<64;row++)for(let col=0;col<128;col++){
        const x=col/64-1,y=row/32-1;
        const billow=y+.17*sin(9.*x)+.09*cos(7.*y+14.*x)+.035*sin(29.*x+5.*y);
        const edge=clamp(1-x*x-y*y);
        const cloud=.73+.22*sin(19.*x+cos(23.*y))+.09*cos(37.*x+sin(29.*y));
        const j=4*(row*128+col);
        image.data[j]=186;image.data[j+1]=207;image.data[j+2]=219;
        image.data[j+3]=234*edge*edge*cloud*Math.exp(-4.3*billow*billow);
      }
      ctx.putImageData(image,0,0);
      vapour=sprite;
      return sprite;
    }
    // Project the luminous mist and windblown spray through the camera that
    // rendered the landmark. Coarse scatter is integrated in WebGL above.
    function foreground(camera,env){
      const item=env.models.find(m=>m.hero);
      if(!item)return;
      const {id,base:b,progress}=item;
      const view=camera.view,t=env.age,fade=clamp((progress-.35)/.65)*env.climate.weight;
      if(!fade)return;
      const size=b[3]*view.lens/view.range;
      const project=AtlasLandmarks.projector(camera,env,item);
      const color=AtlasLandmarks.climate[id][3].slice(0,3).map(v=>Math.round(255*v)).join(',');
      const haze=softLight(color);
      const wind=id===8||id===1?.21:id===5?.13:.047;
      g.save();
      g.globalCompositeOperation='lighter';
      function plume(x,y,z,w,h,alpha,texture=haze){
        const p=project(x,y,z);
        if(p.depth===-1)return;
        g.globalAlpha=clamp(alpha*fade);
        g.drawImage(texture,p.x-size*w,p.y-size*h,size*2*w,size*2*h);
      }
      for(let i=0;i<(phone?26:50);i++){
        const [u,v,h,k]=seeds[i];
        const life=unit(u+t*wind*(.31+k*.67));
        const alpha=(1.-Math.abs(2*life-1))*(id===10||id===7||id===8?.195:.115);
        let x=(life-.5)*3.69;
        const y=(v-.5)*2.67;
        const fx=env.interaction;
        if(fx?.id===id&&id===10){
          const side=x<fx.dx*.63?-1:1;
          x+=side*fx.power*clamp(fx.age*2)*.83;
        }
        if(Math.hypot(x,y)<.59)continue;
        plume(x,y,.064+h*.10+.038*sin(1.47*t+k*36),.54+.63*k,.071+.216*h,alpha);
      }
      if(id===7){
        plume(0,.208,.888,.226,.33,.118*clamp((progress-.81)*5.26),softLight('14,198,255'));
      }else if(id===4){
        const storm=env.exhibition ? env.climate.accent : 0;
        for(const s of [-1,1])plume(.454*s,-.734,.082,.27,.127,.71-.23*storm,softLight('188,243,236'));
        if(storm>0)plume(.08*sin(t*.37),-.49,.135,.89,.128,.26*storm,softLight('163,205,237'));
      }else if(id===5){
        plume(.182,-.046,.49,.51,.66,.64+.14*sin(6*t),softLight('255,104,18'));
        for(let i=0;i<26;i++){
          const [u,v,k,h]=seeds[i],phase=unit(u+t*(.18+.09*v));
          plume(.176+phase*.41+.12*cos(k*23),h*.32,.713+phase*.86,.26+phase*.43,.17+.41*phase,.125*sin(pi*phase));
        }
      }else if(id===1){
        plume(0,.036,1.06,.33,.32,.59*clamp((progress-.83)*6),softLight('126,232,255'));
      }
      if(id===6||id===9||id===10||id===8||id===12||id===13){
        const [dx,dy,dz]=AtlasLandmarks.climate[id][0];
        // Narrow gaps in a drifting cloud bank, projected along the light.
        for(let i=0;i<14;i++){
          const [u,v,k,h]=seeds[61+i];
          const x=-.88+u*1.75+.11*sin(t*.22+v*35),y=v*1.64-.73;
          const p=project(x,y,.04),q=project(x+dx*2.6,y+dy*2.6,.04+dz*2.6);
          const length=Math.hypot(q.y-p.y,q.x-p.x);
          if(length<5)continue;
          g.save();
          g.translate(p.x,p.y);g.rotate(Math.atan2(q.y-p.y,q.x-p.x));
          const beam=g.createLinearGradient(0,0,length,0);
          beam.addColorStop(0,'rgba('+color+',0)');
          beam.addColorStop(.58,'rgba('+color+',1)');
          beam.addColorStop(1,'rgba('+color+',0)');
          g.fillStyle=beam;
          for(let j=1;j<6;j++){
            const width=(.02+.22*h)*size*j/5;
            g.globalAlpha=fade*(.006+.016*k)*(id===8?.56*(1-(env.interaction?.power||0)):1);
            g.beginPath();g.moveTo(0,-width);g.lineTo(length,-width*.32);
            g.lineTo(length,width*.32);g.lineTo(0,width);g.fill();
          }
          g.restore();
        }
      }
      g.restore();
    }
    // Fine atmospheric detail is projected from the same tangent frame as
    // the materials. Use the same path for the low-detail Canvas edition.
    // Project a small articulated mesh from below. The primaries lag the
    // wrist on each upstroke. During the glide the elbow locks and banks.
    function flight(t,power,env,project){
      const w=env.width,h=env.height;
      const roof=project(0,0,1.046);
      const line=max(.158*h,min(.42*h,roof.y));
      for(let i=AtlasLandmarks.gulls.length-1;i>=0;i--){
        const {u,x,height,away,seed,scale}=AtlasLandmarks.gullFlight(i,t);
        if(u<=0||u>=1)continue;
        const center=w*(.5+.178*x);
        const across=Math.abs(x);
        const y=line-(height-.62)*h*.116+across*h*.038+(i===1?-.042:i===4?.032:0)*h;
        const extent=clamp(1.04-.26*Math.abs(away))*(.76+.24*sin(pi*u));
        const size=max(21,min(.038*w,.05*h))*(.69+.31*extent)*scale;
        const bank=.25*cos(1.86*t+seed)+.18*sin(u*5+seed);
        const heading=.68+.17*cos(t*1.24+seed)+.11*sin(pi*u);
        const phase=12.4*t+seed+sin(3*t+seed)*.4;
        const stroke=.16+.64*clamp(1.47*cos(2.48*t+seed)+.23);
        const view=.28+.2*sin(pi*u);
        const tris=[];
        // Nose, span and height in body space, then roll, yaw and project.
        const pt=(a,b,c)=>{
          const s=b*cos(bank)-c*sin(bank),z=c*cos(bank)+b*sin(bank);
          const px=a*sin(heading)+s*cos(heading),d=a*cos(heading)-s*sin(heading);
          const distance=d*cos(view)-z*sin(view),f=size/(1-distance*.125);
          return [center+px*f,y-(z*cos(view)+d*sin(view))*f,distance];
        };
        const panel=(color,...p)=>tris.push([p.reduce((sum,q)=>sum+q[2],0)/p.length,color,p]);
        for(const sign of [-1,1]){
          const root=.245+stroke*.748*sin(phase)+sign*.057;
          const wrist=-.11+.91*stroke*sin(phase-.65);
          const wristX=.235*cos(root),wristY=.235*sin(root);
          const wing=(l,a,thickness=0)=>{
            const b=l<.235?l*cos(root):wristX+(l-.235)*cos(wrist);
            const z=l<.235?l*sin(root):wristY+(l-.235)*sin(wrist)-.044*((l-.235)/.305)**2;
            return pt(a,b*sign,z+thickness);
          };
          const contour=[[.018,.086,-.126],[.146,.056,-.142],[.235,.087,-.12],
            [.342,.031,-.138],[.444,-.046,-.158],[.533,-.161,-.175]];
          const light=sign*sin(bank)+.68*cos(root);
          for(let j=1;j<contour.length;j++){
            const [l,a,b]=contour[j-1],[r,c,d]=contour[j];
            panel(light>.23?'#fffef8':'#e1edf3',wing(l,a),wing(r,c),wing(r,d),wing(l,b));
          }
          panel('#dae1e5',pt(-.119,0,0),pt(-.247,.078*sign,.012),pt(-.266,0,.014));
        }
        panel('#fffef9',pt(-.228,0,0),pt(.064,-.051,.01),pt(.222,0,.022),pt(.064,.051,.01));
        g.globalAlpha=power*clamp(min(u,1-u)*16)*(.69+.31*scale);
        g.lineWidth=.48;g.lineJoin='round';
        for(const [,color,p] of tris.sort((a,b)=>a[0]-b[0])){
          g.beginPath();g.moveTo(p[0][0],p[0][1]);
          for(let j=1;j<p.length;j++)g.lineTo(p[j][0],p[j][1]);
          g.closePath();g.fillStyle=g.strokeStyle=color;g.fill();g.stroke();
        }
      }
    }
    function response(camera,env,item){
      const f=AtlasLandmarks.gestureFrame(camera,env,item);
      if(!f)return;
      const {id}=item,{x,y,t,power,dx,dy}=f;
      const [ax,ay,az]=AtlasLandmarks.details[id];
      const project=AtlasLandmarks.projector(camera,env,item);
      const size=camera.view?item.base[3]*camera.view.lens/camera.view.range:
        min(env.height*.54,env.width*.83)*284/640*(item.framing??1);
      const compact=phone||env.software||env.width<760;
      const count=env.still?28:compact?54:108;
      const blue=softLight('47,162,255'),snow=softLight('183,226,255');
      const amber=softLight('255,167,48');
      function glow(sprite,x,y,z,w,h,amount){
        const p=project(x,y,z);
        if(p.depth===-1||amount<=.001)return;
        g.globalAlpha=power*clamp(amount);
        g.drawImage(sprite,p.x-w*size,p.y-h*size,w*size*2,h*size*2);
      }
      function mote(x,y,z,width,amount){
        const p=project(x,y,z);
        if(p.depth===-1)return;
        g.globalAlpha=clamp(power*amount);
        const r=max(.52,width*size);
        g.beginPath();g.arc(p.x,p.y,r,0,tau);g.fill();
      }
      function trace(cx,cy,z,r,limit,shade,alpha,weight=1){
        g.strokeStyle=shade;g.globalAlpha=clamp(power*alpha);g.lineWidth=weight;
        g.beginPath();
        let pen=false;
        for(let j=0;j<=64;j++){
          const px=cx+r*cos(j*tau/64),py=cy+r*sin(j*tau/64);
          if(limit&&(Math.hypot(px,py)>1.09||py>-.36||Math.abs(px)<.17)){pen=false;continue;}
          const p=project(px,py,z);
          if(pen)g.lineTo(p.x,p.y);else g.moveTo(p.x,p.y);
          pen=true;
        }
        g.stroke();
      }
      g.save();
      g.globalCompositeOperation='lighter';
      g.fillStyle='#d6edff';
      if(id===1){
        if(env.still){
          glow(snow,0,0,.57,.99,.71,.44);
        }else if(env.software){
          const sweep=t*1.43+.19*sin(3.01*t-2)+f.turn;
          const wind=.81+.19*cos(3.01*t-.43);
          if(powder.length<4)powderCloud(powder.length);
          g.globalCompositeOperation='source-over';
          g.fillStyle='#91adc7';g.globalAlpha=power*.23;
          g.fillRect(0,0,env.width,env.height);
          g.lineCap='round';g.strokeStyle='#f1f9ff';
          const origin=project(0,0,0);
          for(let j=0;j<seeds.length;j++){
            const [u,v,k,s]=seeds[j],cloud=j<56,low=cloud&&j%3===0;
            const radius=low?.72+v: .34+2.96*v*v;
            const a=u*tau+sweep*(1.49-.29*radius+.25*s);
            const eddy=sin(3*a+7*v-2.8*t+k*6);
            const r=radius+.081*eddy;
            const life=unit(k-t*(.17+.23*s)*.47);
            const h=low?.15+.13*s+.09*eddy:cloud?.18+1.45*k+.18*eddy-.19*dy:
              2.12*life+.12*eddy+.13*sin(2*a+t+v*7)-dy*.24;
            if(h<.02)continue;
            const x=r*cos(a),y=r*sin(a);
            const p=project(x,y,h),ground=project(x,y,0);
            // Hide the back half within the silhouette of the small model.
            if(ground.y<origin.y&&Math.abs(p.x-origin.x)<size*.52&&p.y>origin.y-size*.74)continue;
            const q=project(x-.024*y,y+.024*x,h+(cloud?.002*eddy:-.008+.006*eddy));
            if(cloud){
              const w=(.62+.67*s)*size,depth=(low?.138:.19+.24*k)*size;
              g.save();
              g.translate(p.x,p.y);g.rotate(Math.atan2(q.y-p.y,q.x-p.x));
              g.globalAlpha=power*wind*(.19+.28*k);
              g.drawImage(powderCloud(j%4),-w,-depth,w*2,depth*2);
              g.restore();
            }else{
              g.globalAlpha=power*wind*(.46+.53*s)*clamp(min(life,1-life)*9);
              g.lineWidth=max(.86,size*(.004+.012*s*s*s));
              g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();
            }
          }
        }
      }else if(id===4){
        // On the software path project the very same 3D branches. WebGL
        // depth-tests them with the building and lights the surfaces itself.
        if(env.software){
          const flash=AtlasLandmarks.stormLight(id,env)[0];
          glow(snow,.119,.104,1.04,.63,.69,flash);
          glow(snow,0,-.35,.53,.37,.65,.47*flash);
          const arc=!env.still&&AtlasLandmarks.lightningChannel(env.interaction);
          if(arc){
            const path=AtlasLandmarks.lightningPath(env.interaction.start);
            g.strokeStyle='#eaf6ff';g.lineCap='round';
            for(let i=0;i<path.length;i+=8){
              if(path[i+2]<arc.height)continue;
              const a=project(path[i],path[i+1],path[i+2]);
              const b=project(path[i+4],path[i+5],path[i+6]);
              g.lineWidth=max(.52,size*.007*path[i+3]);
              g.globalAlpha=arc.energy*path[i+3];
              g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
            }
          }
        }
        g.strokeStyle='#cbdfea';
        const slope=-.158+.77*dx;
        for(let j=0;j<count*2;j++){
          const [u,v,k,h]=seeds[j],a=unit(u+t*(1.38+.53*h));
          const x=(v-.5)*2.94+slope*(a-.5)*1.42;
          const p=project(x,-.26-.73*k,(1-a)*1.53);
          if(p.depth===-1)continue;
          const length=size*(.037+.106*h)*(1+.34*dy);
          g.globalAlpha=power*(.23+.49*h)*sin(pi*a);
          g.lineWidth=.54+.53*k;
          g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+length*slope,p.y+length);g.stroke();
        }
      }else if(id===5){
        if(env.software){
          for(let j=0;j<4;j++){
            const phase=unit(.397*t+j/4),r=1.71-.83*phase;
            for(let k=0;k<40;k++){
              const a=k*tau/40,b=a+.136;
              const p=project(r*cos(a),r*sin(a),.014),q=project(r*cos(b),r*sin(b),.014);
              if(p.y<item.y&&Math.abs(p.x-item.x)<.63*size)continue;
              g.globalAlpha=power*.51*sin(pi*phase)*(.65+.35*cos(7.*a+3*t));
              g.lineWidth=1.47;g.strokeStyle='#acdbe7';
              g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();
            }
          }
        }
        if(!env.still){
          g.globalCompositeOperation='source-over';
          flight(t,power,env,project);
        }
      }else if(id===6){
        const sources=AtlasLandmarks.hearths;
        const wind=.22+dx*1.15;
        // The low-detail path shares the same ledges, timing and updraft.
        // The wall in front hides the far ring of the dome.
        if(env.software&&!env.still){
          g.globalCompositeOperation='source-over';
          const dark=softLight('40,30,26');
          g.globalAlpha=.23*power*clamp(t*.5);
          g.fillStyle='#37110a';g.fillRect(0,0,env.width,env.height);
          for(const [px,py,pz,delay,w,h,seed,layer] of sources){
            if(layer||py>.045||pz<.47||seed>.5||t<delay+.19)continue;
            const a=unit(t*(.31+.16*seed)+49.28*seed);
            const lift=a*clamp((t-delay-.19)*.56);
            const d=.21+lift*.35;
            glow(dark,px+lift*wind,py,pz+.11+lift*1.23,d,d*1.25,.61*sin(pi*a)*clamp((t-delay-.19)*2));
          }
          for(const [px,py,pz,delay,w,h,seed,layer] of sources){
            const start=clamp((t-delay)/.46);
            if(py>.06||!start)continue;
            const p=project(px,py,pz);
            const angle=seed*49.28;
            const height=size*h*start*(.67+.19*sin(t*9+angle)+.14*cos(t*13+angle));
            const side=wind*height*.59+sin(angle+t*8)*height*.17;
            const width=1.74*size*w;
            const speed=layer===2?15:layer===3?34:24;
            g.save();
            g.globalAlpha=(layer===2?.47:.86)*power*start;
            g.transform(1,0,-side/max(1,height),1,p.x,p.y);
            g.drawImage(firePatch(Math.floor((t*speed+seed*24)%24)),-width/2,-height,width,height);
            g.restore();
          }
          g.globalCompositeOperation='lighter';
        }
        const red=softLight('255,87,12');
        glow(amber,ax,ay,az,.32,.22,.43*clamp(t*4));
        if(!env.still){
          g.strokeStyle='#ffbe58';g.lineCap='round';
          for(let j=0;j<count*2;j++){
            const [u,v,k,h]=seeds[j];
            const [px,py,pz,delay]=sources[Math.floor(k*sources.length)];
            const a=unit(u+t*(.49+.59*h));
            if(t-delay<a/(.49+.59*h)||py>.06)continue;
            const lift=a*(.49+.66*v);
            const x=px+lift*(wind+(h-.5)*.55)+.043*sin(4*t+v*48.+a*6.);
            const z=pz+lift*(1.27-.37*a-.26*dy);
            const p=project(x,py-a*.24,z);
            if(p.depth===-1)continue;
            const len=size*(.002+h*h*.014);
            const light=sin(pi*a)*(.55+.44*cos(7.*t+u*42.)**2);
            g.lineWidth=max(.52,size*.0036*v);
            g.globalAlpha=power*light;
            g.beginPath();g.moveTo(p.x,p.y);
            g.lineTo(p.x-len*(wind+.49*sin(t*5.+u*31.)),p.y+len);
            g.stroke();
            if(j%9===0)glow(red,x,py-a*.24,z,.022,.023,light*.62);
          }
        }
      }else if(id===7){
        const flame=softLight('45,206,255');
        const {gateImpact,summitTime,fireRows}=AtlasLandmarks;
        for(const lamp of AtlasLandmarks.braziers){
          const stage=t-lamp.time;
          if(stage<=0)continue;
          const z=lamp.z+.024;
          const heat=clamp(stage*8)*(.69+.36*Math.exp(-3*stage)+.068*sin(t*9+lamp.y*37));
          for(const side of [-1,1]){
            const x=lamp.x*side;
            glow(flame,x,lamp.y,z,.133,.163,.72*heat);
            glow(snow,x+.009*dx,lamp.y,z,.028,.067,heat);
          }
          if(lamp.lintel&&stage<.59){
            const strike=clamp(stage/gateImpact)*Math.exp(-((6.8*(stage-gateImpact))**2));
            glow(flame,0,lamp.y-.028,lamp.z-.037,.148,.049,strike*(env.software?.87:.52));
          }
        }
        const summit=clamp((t-summitTime)*2.78);
        glow(flame,0,.181,.865,.344,.46,.88*summit);
        glow(snow,0,.181,.865,.027,.219,summit);
        const start=fireRows[3].time,reach=clamp((t-start)/(summitTime-start));
        for(let j=0;j<count/2;j++){
          const [u,v,k,h]=seeds[j],a=unit(u+t*.59);
          if(a>reach)continue;
          const bend=sin(a*pi)*dx*.47;
          const x=bend+(k-.5)*.24+.051*sin(a*11.+v*5.);
          const z=.151+a*.67+.089*h-.28*dy*sin(a*pi);
          glow(blue,x,-.648+.83*a,z,.135,.046,(compact?.137:.076)+.071*h);
          mote(x,-.648+.83*a,z,.0015+.002*h,.46);
        }
      }else if(id===8){
        g.globalCompositeOperation='source-over';
        const {width:w,height:h}=env;
        const front=clamp((t-.48)/1.64)*(env.still?.42:1);
        if(env.software){
          g.globalAlpha=power*(env.still?.29:.61);
          g.fillStyle='#321c0e';g.fillRect(0,0,w,h);
          g.globalAlpha=power*front*.37;g.fillStyle='#c78442';g.fillRect(0,0,w,h);
        }
        const dust=airborneSand();
        // Sand curls up from the steps, then crosses the lens in faster,
        // elongated eddies. Layer speeds stay continuous when steering.
        const steer=dx*.41,tilt=.38*dy-.045;
        for(let j=0;j<(compact?17:30);j++){
          const [u,v,k,h]=seeds[109+j];
          const a=unit(u+t*(.27+k*.19)+steer);
          const x=(a-.5)*4.6,z=.12+.66*h*h+.095*sin(v*17+t*2.26)+tilt*(a-.5);
          glow(dust,x,-.66-.72*k,z,.76+.51*v,.123+.386*h,front*(.18+.19*v)*sin(pi*a));
        }
        g.save();
        g.translate(w*.5,h*.5);
        g.rotate(tilt);
        for(let j=0;j<count*4;j++){
          const [u,v,k,b]=seeds[j];
          const near=k*k, speed=.36+.72*near;
          const a=unit(u+t*speed+steer*(.8+near));
          const x=(a-.5)*w*1.66,y=(v-.47+.024*sin(6*t+u*21)+dy*.17)*h*1.48;
          g.globalAlpha=power*front*sin(pi*a)*(.18+.49*b);
          g.fillStyle=b<.39?'#563014':b<.7?'#e9ab61':'#ffdda4';
          g.fillRect(x,y,(1.6+near*near*12)*(.6+b),.52+1.12*near*b);
        }
        g.restore();
      }else if(id===9){
        const p=project(0,-.248,.478);
        const colors=['255,105,76','255,194,72','75,175,255','128,102,255'];
        for(let j=0;j<12;j++){
          const shape=(j-5.5)/12;
          const q=project(.064+.94*dx+.42*shape,-1.131,.118-.29*dy+.145*shape);
          const angle=Math.atan2(q.y-p.y,q.x-p.x),len=Math.hypot(q.x-p.x,q.y-p.y);
          if(len<1)continue;
          const rgb=colors[Math.floor(j/3)];
          g.save();g.translate(p.x,p.y);g.rotate(angle);
          const gradient=g.createLinearGradient(0,0,len,0);
          gradient.addColorStop(0,'rgba('+rgb+',.99)');
          gradient.addColorStop(.58,'rgba('+rgb+',.46)');
          gradient.addColorStop(1,'rgba('+rgb+',0)');
          g.fillStyle=gradient;
          for(let k=1;k<=3;k++){
            const w=size*(.013+.023*k);
            g.globalAlpha=power*(.036+.032*seeds[j][2]);
            g.beginPath();g.moveTo(0,-w*.17);g.lineTo(len,-w*1.47);
            g.lineTo(len,w*1.47);g.lineTo(0,w*.17);g.fill();
          }
          g.restore();
        }
        glow(amber,0,-.248,.478,.185,.198,.71);
      }else if(id===10){
        const spread=clamp(t*1.67);
        const fog=fogPatch();
        for(let j=0;j<24;j++){
          const [u,v,k,h]=seeds[j],sign=j%2===0?-1:1;
          const side=.64*dx+sign*(.14+.46*spread+1.22*h)+.081*sin(4*u+t);
          const z=.169+.29*k-.27*dy+.067*sin(t*1.8+u*tau);
          glow(fog,side,-.343+.61*v,z,.573+.32*u,.119+.18*k,.102+.097*h);
        }
      }else if(id===11){
        // The GPU shades the surface itself. The software path clips the
        // ripples to the visible foreground so they never cross the shrine.
        if(env.software){
          const bearing=((camera.heading||0)-12)*pi/180;
          for(let n=0;n<3;n++){
            const life=t-n*1.815;
            if(life<0)continue;
            const r=.57+.49*(life%5.445);
            if(r>1.38)continue;
            g.strokeStyle='#c7f5eb';g.lineWidth=1.05;
            g.globalAlpha=power*.62*clamp((r-.58)*3)*clamp((1.37-r)*3);
            g.beginPath();
            for(let j=0;j<=60;j++){
              const a=pi*(1+j/60)-bearing;
              const p=project(r*cos(a),r*sin(a),.027);
              if(j)g.lineTo(p.x,p.y);else g.moveTo(p.x,p.y);
            }
            g.stroke();
          }
        }
        for(let j=1;j<f.count;j++){
          const a=f.wave[3*j],b=f.wave[3*j+1],life=f.wave[3*j+2];
          if(life<1.13&&env.software)trace(a,b,.025,min(.5,.716*life),true,'#d5fcff',.63);
        }
      }else if(id===12){
        if(env.software)for(let j=0;j<count;j++){
          const [u,v,h,k]=seeds[j],a=unit(u+.59*t);
          const py=-.368-.63*a,px=(j%2?.198:-.198)+(v-.5)*.189+.021*sin(21*py+t*5.);
          mote(px,py,.026,.002+.005*k,.52*sin(a*pi)*h);
        }
      }else if(id===13&&env.software){
        const a=AtlasLandmarks.festivalParticles(true),narrow=clamp((1-env.width/env.height)*2.18);
        g.lineCap='round';
        for(let i=0;i<a.length;i+=16){
          const age=t-a[i+3],life=a[i+11],kind=a[i+12],k=a[i+7];
          if(age<0||age>=life)continue;
          const at=u=>{
            const q=(1-Math.exp(-k*u))/k;
            const x=a[i]+a[i+4]*q,z=a[i+2]+a[i+6]*q-(kind===2?.84:1)*(u-q)/k;
            const lift=a[i+1]>0?narrow*clamp((z-.4)/.6):0;
            return project(x-(.3*x+.128)*lift,a[i+1]+a[i+5]*q,z+.277*lift);
          };
          const head=at(age);
          if(head.depth===-1)continue;
          const color='rgb('+[8,9,10].map(j=>Math.round(a[i+j]*255)).join(',')+')';
          g.globalAlpha=power*clamp((1-age/life)*2);
          if(kind===1){
            g.globalAlpha=power*Math.exp(-age*7);
            g.drawImage(amber,head.x-size*.23,head.y-size*.23,size*.46,size*.46);
          }
          else if(kind===2){
            g.save();g.globalCompositeOperation='source-over';
            g.translate(head.x,head.y);g.rotate(a[i+15]+age*6);
            const w=max(1,size*a[i+13]);g.fillStyle=color;
            g.fillRect(-w,-w*.43,2*w,w*.86);g.restore();
          }else{
            const tail=at(max(0,age-a[i+14]*.72));
            g.strokeStyle=color;g.lineWidth=max(1,size*a[i+13]*.83);
            g.beginPath();g.moveTo(head.x,head.y);g.lineTo(tail.x,tail.y);g.stroke();
          }
        }
      }
      g.restore();
    }
    function particles(camera,env,front) {
      const {center,east,north,radius,kind,rgb,weight,power,accent} = front;
      const {r,d} = camera;
      const horizon = 1/d;
      if (center[2]+radius <= horizon) return;
      const depth = r*Math.sqrt(d*d-1);
      const span = camera.view ? camera.view.lens*radius/camera.view.range : depth*radius/(d-center[2]);
      const rain = kind === 'rain', sand = kind === 'sand', snow = kind === 'snow';
      const sparks = kind === 'ember', souls = kind === 'wisp', gilt = kind === 'gold';
      const color = (snow ? [244,248,252] : rgb.map(v=>Math.round(.66*v+67))).join(',');
      const density = rain ? .93 : snow ? .78 : sand ? .46 : sparks || gilt ? .28 : souls ? .135 : .073;
      const item=env.models?.find(m=>m.hero);
      const detail=item?clamp(item.progress*1.5-.42):0;
      const wind=item&&env.interaction?.id===item.id?env.interaction:null;
      const count = Math.round(density*min(seeds.length,120+span*span/390));
      const opacity = weight*(power+detail*.72*(1-power))*clamp(span/125)*(env.software ? 1 : rain ? .53+.36*accent : .83);
      const size = min(1.42,max(.58,span/590));
      const sprite = softLight(color);
      const t = env.age;
      g.save();
      g.lineCap = 'round';
      for (let j=0;j<count;j++) {
        const [a,b,k,h] = seeds[j];
        const z = .32+1.16*k*k;
        const phase = h*tau;
        let u = a, v = b;
        if (rain) {
          u -= t*.09*z+.004*sin(2.2*t+phase);
          v -= t*.446*z;
        } else if (sand) {
          u += t*.27*z;
          v -= t*.026*z+.015*sin(3*t+phase);
        } else if (snow) {
          u += t*.093*z+.018*sin(1.4*t+phase)+.006*sin(t*2.8+19*a);
          v -= t*.067*z+.005*sin(t*1.55+phase);
        } else if (souls || sparks) {
          u += t*(sparks ? .069 : -.013)*z+.022*sin(t*1.75+phase);
          v += t*(sparks ? .165 : .067)*z;
        } else {
          u += .016*t*z+.012*sin(t+phase);
          v += t*.027*z;
        }
        u = unit(u)*2-1;
        v = unit(v)*2-1;
        // Concentrate a separate band of precipitation near the landing.
        const near=1.-detail*(j%3===0?.18:.62);
        u*=near;v*=near;
        const rad2 = (u*u+v*v)/(near*near);
        if (rad2 >= .94) continue;
        const life = unit(h+(rain ? -1.18 : snow ? -.21 : .124)*t*z);
        const lift = camera.view
          ? camera.view.shell-1+.0015+.010*life
          : .013+.028*life;
        const height = Math.sqrt(1-rad2*radius*radius)+lift*camera.focus;
        const nx = center[0]*height+radius*(east[0]*u+north[0]*v);
        const ny = center[1]*height+radius*(east[1]*u+north[1]*v);
        const nz = center[2]*height+radius*(east[2]*u+north[2]*v);
        const projected = camera.view && AtlasPlanet.projectPoint(camera,nx,ny,nz);
        if (projected ? projected.depth < .02 : nz < horizon+.002) continue;
        const scale = depth/(d-nz);
        const x = projected ? projected.x : camera.x+scale*nx;
        const y = projected ? projected.y : camera.y-scale*ny;
        if (x < -45 || y < -45 || x > env.width+45 || y > env.height+45) continue;
        const edge = clamp((.94-rad2)/.69);
        const shimmer = .62+.38*sin(t*(1.3+.72*h)+phase+27*k);
        const lens = Math.hypot((x-camera.frameX)/camera.frameX,(y-camera.frameY)/camera.frameY);
        const strength = opacity*edge*edge*(3-2*edge)*(.52+.46*h)*clamp(life*(1-life)*11)*clamp(1.4-.76*lens);
        const length = size*z*(.73+.48*life);
        if (rain || sand || (sparks && j%4 === 0)) {
          g.strokeStyle = rain ? '#d1e3e6' : sand ? '#f0dfc5' : '#ffce89';
          g.globalAlpha = strength*(sand ? .51 : rain ? .71 : shimmer);
          g.lineWidth = max(.49,length*.68);
          g.beginPath();
          g.moveTo(x,y);
          if (rain) g.lineTo(x+(-2.5-.52*sin(2.2*t+phase)+(wind?wind.dx*wind.power*10.:0))*length,y+length*(11+5*a));
          else if (sand) g.lineTo(x+length*(1.3+4.1*h),y+length*.62);
          else g.lineTo(x+1.47*length,y-2.56*length);
          g.stroke();
          continue;
        }
        g.globalAlpha = strength*(snow ? 1 : souls ? .65+.35*shimmer : shimmer);
        const glow = length*(souls ? 9 : gilt ? 7.5 : snow ? 3.4+6.*life**4 : 5.6);
        g.drawImage(sprite,x-glow,y-glow,glow*2,glow*2);
        if (!snow && k>.54) {
          const core = length*(souls ? 1.5 : .83);
          g.fillStyle = souls ? '#cdf3ff' : sparks ? '#ffd293' : '#fff4db';
          g.beginPath();
          g.ellipse(x,y,core*.67,core,.41*sin(3*t+phase),0,tau);
          g.fill();
        }
      }
      g.restore();
    }

    let drawn = false;
    function draw(camera,env) {
      if (!g) return;
      const active = env.climate && !env.climate.still && env.climate.weight > .001;
      const item=env.interaction&&env.models?.find(m=>m.hero&&m.id===env.interaction.id);
      if (!drawn && !active && !item) return;
      // Keep dark wing tips visible against the sky and allow the fallback
      // renderer to composite snow and smoke over the low-detail mesh.
      const opaque=item?.id===5||env.software&&(item?.id===6||item?.id===1||item?.id===13);
      const blend=opaque&&!env.still?'normal':'';
      if(canvas.style.mixBlendMode!==blend)canvas.style.mixBlendMode=blend;
      const s = min(1.75,env.pixelRatio,Math.sqrt((phone ? 1050000 : 2400000)/(env.width*env.height)));
      const w = Math.round(env.width*s), h = Math.round(env.height*s);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        g.setTransform(s,0,0,s,0,0);
      } else g.clearRect(0,0,env.width+1,env.height+1);
      drawn = !!active||!!item;
      if (active){
        if(camera.view&&env.models?.length) foreground(camera,env);
        particles(camera,env,env.climate);
      }
      if(item)response(camera,env,item);
    }
    return { draw };
  }
  return { create, mood, locate };
})();

;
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
  const handheld=atlasBudget.mobile;
  const jobs=new Map();
  async function compactCues(group) {
    if(jobs.has(group))return;
    const job=new AbortController();
    jobs.set(group,job);
    try{
      const clipsForGroup=await atlasBudget.run(typeof group==='number'?1:2,async()=>{
        if(job.signal.aborted)return {};
        const r=await fetch('atlas/fx-'+group+'.json',{priority:'low',signal:job.signal});
        if(!r.ok)throw Error('No effects');
        return r.json();
      });
      for(const [key,encoded] of Object.entries(clipsForGroup)){
        if(job.signal.aborted)return;
        if(clips.has(key))continue;
        const clip=await ctx.decodeAudioData(audioBytes(encoded).buffer);
        clips.set(key,clip);
        if(!bank)bank={has:k=>clips.has(k),get:(_,k)=>clips.get(k)};
        if(key==='enter' && pendingEntry>performance.now() && document.body.dataset.mode==='orbit'){
          pendingEntry=0;cue('enter','travel',1.38);
        }
      }
    }catch{
      if(jobs.get(group)===job)jobs.delete(group);
    }
  }
  function mobileCues(){
    for(const [key,job] of jobs){
      if(typeof key==='number'&&key!==scoreId&&!clips.has('detail'+key)){
        job.abort();jobs.delete(key);
      }
    }
    compactCues('ui');
    if(travelRequested)compactCues('flight');
    if(scoreId&&scoreId<12)compactCues(scoreId);
  }
  async function prepareCues() {
    if (reduced || !amount || !on || !ctx || !preference() || loadingCues || clips.size===37) return;
    if(handheld)return mobileCues();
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
  const canStream=()=>compactAudio && !bundled && !!ctx.createMediaElementSource;
  // Keep the official Pages stream alive. If it queues behind terrain, try
  // exactly the same MP3 at the immutable public GitHub revision. Only the
  // winning source is ever connected to the output.
  function streamTrack(name,level,offset,ready,recover) {
    if(name!=='orbit')atlasBudget.reserve(1100);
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
      },10500);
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
        if(name!=='orbit')atlasBudget.reserve(180);
        winner=t;
        for(const other of sources)if(other!==t&&!other.failed)dispose(other);
        t.node.connect(level);
        started=true;
        ready(element);
      };
      element.src=url;
      play(t);
    }
    add('atlas/'+name+'.mp3');
    guard();
    if (canRetry) backupTimer=setTimeout(()=>{
      if(!sources.some(t=>!t.failed&&t.element.buffered.length))fallback();
    },1350);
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
    const lightMix = compactAudio && ((!bundled && !wantsStems()) || navigator.deviceMemory<=2 || navigator.connection?.saveData ||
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
    const media=from.element;
    if(media.buffered.length && !media.ended && media.buffered.end(media.buffered.length-1)-media.currentTime<9 &&
       media.buffered.end(media.buffered.length-1)<media.duration-.1){
      if(!from.checking){
        from.checking=setTimeout(()=>{from.checking=0;if(player===from && on && !document.hidden)expandField();},800);
      }
      return;
    }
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
    if (on && id) {
      if(handheld)prepareCues();
      prepareScene();
    }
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
          const encoded=await atlasBudget.run(1,()=>active()?loadBank('realm-'+id):null);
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
      if(handheld)job.timer=setTimeout(()=>{if(active())readVoices(0);},1550);
      else readVoices(0);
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

;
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
    const duration = viewer.open ? 500 : 2400;
    if (still) {atlasSound.ambience(theme.kind,work.id);atlasSound.cue('pick','point');}
    else {
      atlasSound.fly(true,theme.kind,duration/1000,work.id);
      if (!viewer.open) atlasSound.dive(work.id);
    }
    world.request(shot.model ? work.id : null);
    world.local(work);
    catalog(false);
    clearHighlight();
    refreshArticle(alreadyOpen);
    if (!alreadyOpen) sheet.classList.remove('open');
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
    image.preview = !retry && portable && env.width < env.height && env.width <= 620 &&
      src.startsWith('images/plate-') ? {src} : null;
    image.decoding = 'async';
    image.src = image.preview ? src.replace('images/plate-','images/thumb-') :
      retry ? src+'?retry='+Date.now() : src;
    if(image.preview) image.upgradeTimer=setTimeout(()=>upgradePlate(image),650);
  }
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
  function upgradePlate(image) {
    const shot=image.preview, full=image.id==='original';
    if(!shot || shot.pending || (full ? !viewer.open : (viewer.open || !inPanel()))) return;
    const zoomed=full && film.scale>1;
    if(!zoomed && env.width<env.height && env.width*(devicePixelRatio||1)<=940)return;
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
