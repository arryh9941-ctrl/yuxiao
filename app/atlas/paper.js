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
