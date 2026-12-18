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
  function renderer(gl,phone){
    const cache=new Map();
    const staging=Immersion.meshes(gl,cache,profiles,palette);
    // Hinges and petals need their live deformation functions.
    let requested;
    function request(id){
      requested=id;
      if(id!==10&&id!==11)return staging.request(id);
      staging.request(null);
      Immersion.idle(()=>{
        if(requested!==id||gl.isContextLost()||cache.has(String(id)))return;
        const previous=picking;
        geometry({id,small:false});
        picking=previous;
      });
    }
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
    const opening=parallel && canvas.isConnected && !limited &&
      (!location.hash||location.hash==='#earth') && !document.body.classList.contains('still') &&
      !matchMedia('(prefers-reduced-motion:reduce)').matches &&
      (navigator.hardwareConcurrency||4)>=6;
    const regular=atlasSubmitProgram(gl,vertex,fragment);
    const expires=performance.now()+12000;
    let pending=opening?regular:null;
    const orbit=opening && fragment
      .replace('uniform vec4 plinth;', 'const vec4 plinth=vec4(0.,0.,0.,-1.);')
      .replace('uniform vec4 cell, climate;', 'const vec4 cell=vec4(0.); uniform vec4 climate;')
      .replace('uniform float focalLength, lowView, aimRange;','uniform float focalLength,aimRange; const float lowView=0.;');
    let program=opening?atlasSubmitProgram(gl,vertex,orbit):regular;
    if(parallel){
      await atlasWaitForLinks(gl,parallel,[program,...models.warmup()]);
      models.ready();
    }
    if(pending && !gl.getProgramParameter(program,gl.LINK_STATUS)){
      gl.deleteProgram(program);
      program=pending;
      pending=null;
      await atlasWaitForLinks(gl,parallel,[program]);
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
    function beforeDraw(c,env){
      if(!pending)return true;
      if(!gl.getProgramParameter(pending,parallel.COMPLETION_STATUS_KHR)){
        if(performance.now()<expires){
          // Retain the last complete orbit frame if a very slow driver
          // falls behind even after easing the approach via waiting().
          return c.focus<=AtlasLandmarks.pinFadeEnd && !env.models?.length;
        }
        gl.deleteProgram(pending);
        pending=null;
        lost();
        return false;
      }
      const next=pending;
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

  const waiting = new Map();
  window.atlasTexture = (key, data) => {
    const job = waiting.get(key);
    if (job) {
      job.resolve(data);
      waiting.delete(key);
    }
  };
  function readPack(key) {
    if (key.startsWith('region-')) return YXRes.terrain(key);
    if (waiting.has(key)) return waiting.get(key).promise;
    const task = {};
    task.promise = new Promise((resolve,reject) => {
      task.resolve = resolve;
      const tag = document.createElement('script');
      tag.src = 'atlas/' + key + '.js';
      if (key === 'world') tag.fetchPriority = 'low';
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
    const first=Promise.resolve(reserve.compact || readPack('compact'))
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
      const seed=key==='compact'?await first:null;
      if(seed?.error)throw seed.error;
      const data=seed?.data || reserve[key] || await readPack(key);
      if (released) return;
      const names = ['day','clouds','night','relief'];
      if (renderer.type === 'webgl2') names.push('depth','water');
      let done = 0;
      const ready = () => { if (key === 'compact') progress(++done,names.length+2); };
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
      if (key === 'compact' || !reserve.compact) reserve.compact = data;
      canvas.dataset.detail = key;
      Immersion.invalidate();
    }
    canvas.dataset.render = renderer.type;
    try {
      await globe('compact');
    } catch (error) {
      // A damaged or absent compact pack must not lock out the exhibition.
      if (renderer.type === 'webgl2' && renderer.capacity < 4096) throw error;
      await globe('world');
    }
    let phoneUpgrade = canvas.dataset.detail !== 'world' && portable && !limited && renderer.type === 'webgl2' && renderer.capacity >= 4096;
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
      setTimeout(() => globe('world').catch(console.warn), 200);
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
            const data = await readPack(key);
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
        } catch (error) { console.warn('Using global terrain',error); }
      },
      draw(camera, env) {
        if (phoneUpgrade && document.body.dataset.mode === 'orbit' && !camera.air && !camera.focus) {
          phoneUpgrade = false;
          globe('world').catch(console.warn);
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
