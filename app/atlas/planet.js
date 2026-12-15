'use strict';

// Geographic miniatures. Dimensions are in workshop units. +X runs to the
// right of the principal facade, +Y into the building, +Z towards the sky.
// The camera is free to circle the site. No image plane or screen-space model.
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
      vec3 light=normalize(keyRay);
      float z=abs(dir.z);
      float theta=atan(dir.y,dir.x)-atan(light.y,light.x);
      float align=pow(max(.0,dot(dir.xy,normalize(keyRay.xy))),4.);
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
      col=mix(col,haze,veil*.76);
      col+=scattering.rgb*align*veil*.125;
      return col;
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
  return {rockSource,skySource};
})();
const AtlasLandmarks = (() => {
  const {sin,cos,PI,min,max,abs,hypot} = Math;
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
    windowGlass=23, domeMetal=24, fire=25, falls=26, silver=27, masonry=28;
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
    let structureStart;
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
    function crag(x,y,z,r,d,h,m=basalt,cap=m,n=9){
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
        for(const i of [0,1,2]){
          let y=-.972+i*.194;
          box(s*.135,y,-.026,.039,.04,.149+i*.024,basalt);
          disk(s*.135,y,.122+i*.024,.026,.014,gilt,8);
          disk(s*.135,y,.138+i*.024,.013,.037,aqua,7,.001);
        }
      }
      quay(0,-1.036,.016,.205,.426,.095,slate);
      box(0,-.576,-.026,.252,.243,.135,iron);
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
      quay(0,-.966,0,.315,.38,.114,masonry);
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
      bank(sand,sand,(x,y,r,k)=>.046+.029*k+.022*sin(7*x-8*y)-.22*max(0,r-.83));
      wheel(.435,.003,44,-.74);
      phase(.087,.234);
      box(0,-.018,-.045,1.016,1.238,.153,masonry,.946);
      box(0,-.725,-.067,.82,.346,.136,sand,.94);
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
      quay(0,-1,.011,.277,.395,.101,pearl);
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
          const arc=(t,k)=>[(R+k+.016*sin(t*65))*cos(t),(R+k+.018*cos(t*37))*sin(t),.018+.005*cos(t*57)];
          for(let j=0;j<10;j++){
            const t=a+.011*j,k=.094+.009*rand();
            face(foam,arc(t,k),arc(t+.013,k),arc(t+.012,k+.018*rand()),arc(t,k+.021*rand()));
          }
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
        const v=(x,k)=>[x,.054*cos(tau*k/16),.208+x*.26+.054*sin(tau*k/16)];
        for(let k=0;k<16;k++){
          face(pearl,v(-.159,k),v(.17,k),v(.17,k+1),v(-.159,k+1));
          face(rock,v(.17,k),v(.17,k+1),[.17,0,.252]);
        }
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
      pool(.946,.015,water);
      bank(basalt,moss,(x,y,r,k)=>min(.327+.095*k-.617*(r-.41),y+.618+abs(x)*.49));
      wheel(.505,-.037,42,-.58);
      phase(.09,.347);
      crag(0,.11,-.114,.738,.666,.407,basalt,moss,18);
      for(const s of [-1,1]){
        for(let j=0;j<(small?13:27);j++){
          const a=rand()*PI*.81,r=.534+.392*rand(),x=s*r*sin(a),y=r*cos(a);
          const h=(.94-r)*.563+.064+.129*rand()+y*.04;
          crag(x,y,-.053,.116+rand()*.083,.161,h+.053,basalt,j%4?moss:basalt);
          if(!small){
            grove(x,y,.069,.197,2,h*.821);
            if(j%3===0)scatter(x*1.14,y*1.14,.016,.12,basalt);
          }
        }
        for(let j=0;j<7;j++){
          const x=s*(.311+rand()*.297),y=-.836+rand()*.151;
          crag(x,y,-.123,.156,.135,.177+rand()*.14,basalt,moss);
          scatter(x,y-.084,.017,.115,basalt,7);
        }
        place(.051*s,-.804,PI*.5,()=>{
          for(let j=0;j<3;j++)arch(-.128+j*.128,0,.003,.092,.091,.026,.017,masonry);
        });
        box(.059*s,-.794,.169,.013,.368,.044,rock);
      }
      box(0,-.795,.15,.137,.373,.03,masonry);
      quay(0,-1.106,0,.14,.145,.18,rock);
    }
    // Madan Kamdev. The water and broken plinths sit outside the clickable shrine.
    function lotus(x,y,z,r,light){
      const count=small?7:10;
      for(let row=0;row<(small?1:2);row++){
        const R=r*(1-.39*row),h=r*(.61+.31*row);
        place(x,y,row*.31,()=>around(count,0,j=>{
          const p=[0,0,z],tip=[0,-R,z+h*(.89+.16*cos(j*3))];
          const ridge=[0,-.58*R,z+h*.25];
          for(const sign of [-1,1]){
            const rim=[sign*.25*R,-.49*R,z+h*.47];
            face(row||light?foam:ruby,p,rim,tip,ridge);
          }
        }));
      }
      disk(x,y,z,.19*r,.47*r,lamp,9,.24*r);
    }
    function lotusPond(){
      pool(1.11,.015,water);
      bank(basalt,moss,(x,y,r,k)=>.104+.113*k+.065*y-.46*max(0,r-.69)-.91*max(0,-y-.23));
      wheel(.482,-.049,52,.43);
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
      for(const [cx,cy] of [[-.56,-.59],[.58,-.49],[-.42,-.89],[.33,-.96],[.88,-.061],[-.94,.114]]){
        for(let i=0;i<(small?5:17);i++){
          const a=i*2.4,d=.16*Math.sqrt(i/17),x=cx+d*cos(a),y=cy+d*sin(a);
          const r=.028+.042*rand();
          lathe(x,y,.02+rand()*.006,[[0,0],[r,.003],[r*.92,.008],[0,.004]],i%3?leaf:moss,11,a,tau-.25);
          if(i%6===0){
            const h=.055+rand()*.045;
            disk(x,y,.019,.002,h-.019,leaf,5);
            lotus(x,y,h,i===0?.063:.042,i===6);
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
      stair(0,-.876,.003,.347,.51,.262,16,masonry);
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
          lotus(s*.23,y,z+.031,.05,false);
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
    function camelBanks(){
      pool(1.17,.002,water);
      const bend=y=>.106*sin(4*y+.6)+.054*y;
      const ht=(x,y)=>{const z=abs(x-bend(y));return -.055+.249*smooth((z-.342)/.244)+.021*sin(y*12+x*3)+.24*smooth((y+.16)/.91)*smooth((z-.29)/.32)-.036*cos(9*x-4*y)};
      const g=(s,j,k)=>{const y=-1.34+j*(2.73/40);const x=bend(y)+s*(.302+k*.055+.045*sin(10*y+k*.8));return [x,y,ht(x,y)-.47*smooth((hypot(x,y)-.88)/.49)+.022*rand()]};
      for(const s of [-1,1]){
        const grid=Array.from({length:41},(_,j)=>Array.from({length:22},(_,k)=>g(s,j,k)));
        for(let j=0;j<40;j++)for(let k=0;k<21;k++){
          const row=[grid[j][k],grid[j][k+1],grid[j+1][k+1],grid[j+1][k]];
          face(k<4?basalt:k<6?rock:moss,...(s===1?row:row.reverse()));
        }
        for(let j=0;j<(small?24:70);j++){
          const y=rand()*1.94-.95,x=bend(y)+s*(.29+rand()*.35),h=ht(x,y);
          if(abs(y+.18)<.15||hypot(x,y)>1.06)continue;
          const a=.018+.065*rand();
          crag(x,y,-.05,a,a*.78,.064+max(0,h)+a*.45,basalt,j%3?rock:moss,6);
        }
        for(let j=0;j<(small?5:17);j++){
          const y=rand()*1.28-.45,x=bend(y)+s*(.59+rand()*.36);
          if(hypot(x,y)>1.03||abs(y+.165)<.169||(s>0&&y>.04&&y<.53))continue;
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
        for(const s of [-1,1])face(foam,[x+s*z,y,.007],[x+s*(z+.006),y-.009,.009],[x+s*1.2*z,y-.076,.004]);
      }
    }
    function slaughterbridge(){
      phase(.116,.55);
      // The bridge is deliberately low, with a wider clear opening at the centre.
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
        for(const s of [-1,1]){
          box(0,s*.103,.266,1.46,.036,.063,basalt);
          for(let j=0;j<19;j++){
            const x=-.685+.076*j;
            box(x,.106*s,.313,.075,.042,.024+.008*rand(),j%4?masonry:rock,.97);
            if(!small)for(let n=0;n<2;n++)box(x+.021*(n%2),.122*s,.263+.023*n,.072,.011,.022,j%3?rock:slate);
          }
          for(let j=0;j<4;j++)box((.678+.042*j)*s,0,.262-.018*j,.042,.19,.022,rock);
        }
      });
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
      for(const s of [-1,1])for(let j=0;j<6;j++){
        const x=s*(.765+.048*j),y=-.235-s*.04;
        crag(x,y,-.078,.083,.133,.333-.029*j,basalt,moss,7);
        box(x,y,.228-.027*j,.056,.178,.025,rock);
      }
      for(let j=0;j<10;j++)grove(.713+.155*rand(),.05-.07*j,.038,.149+.09*rand(),1,.117);
      for(let j=0;j<5;j++)grove(-.793+.103*j,.19+.047*j,.076,.28+rand()*.22,4,.242);
    }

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
      ({12:camelBanks,13:usk,7:underworld,6:forum,4:jungle,8:delta,5:headland,1:floe,9:ramparts,10:highland,11:lotusPond})[id]();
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
    function gate(x,y,z,w,h,t,m=rock){
      const leg=w*.245;
      for(const s of [-1,1]){
        const X=x+s*(w-leg)/2;
        box(X,y,z,leg,t,h,m,.86);
        box(X,y,z+h*.88,leg*1.08,t+.01,.019,brass);
        box(X,y,z+h*.98,leg*1.07,t+.014,.015,gilt);
        if(!small)box(X,y-t*.49,z+.015,.009,.018,h*.78,brass);
      }
      box(x,y,z+h*.75,w,t,h*.15,m);
      box(x,y,z+h*.88,w*1.02,t*1.09,.012,gilt);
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
            if(i%2===0)box(X,y+s*d*.494,z+.53*h,.009,.009,.04,black);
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
        if(id===4||id===11||id===13||id===12){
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
        if(i<6){
          // Each actual gate sits across the path. The two pylons carry
          // the lintel, with a visible opening for the path to continue.
          for(const s of [-1,1]){
            const x=s*.079;
            box(x,front-.026,z+.045,.054,.078,.143,masonry,.92);
            box(x,front-.026,z+.177,.062,.082,.013,bronze);
            if(!small){
              box(x,front-.063,z+.069,.035,.008,.093,enamel);
              for(let k=-1;k<=1;k++)box(x+.013*k,front-.066,z+.182,.007,.014,.023,rock);
            }
          }
          box(0,front-.034,z+.159,.201,.052,.019,slate);
          box(0,front-.035,z+.174,.211,.058,.006,brass);
        }
        stair(0,front-.091,z,.111,.092,.089,9,masonry);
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
          lathe(x,y,.305,[[.033,0],[.019,.016],[.045,.037],[.045,.042,brass],[0,.039,iron]],bronze,14);
          for(let j=0;j<(small?1:4);j++){
            const dx=(j-1.5)*.009;
            lathe(x+dx,y,.344,[[.006,0],[.009,.011],[.004,.024],[0,.043+.014*cos(j*4)]],aqua,7);
          }
        }
      }
      phase(.18,.271);
      stair(0,-.68,.098,.179,.195,.015,10,masonry);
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
      if(!small){
        medallion(0,-.596,.542,.028,brass,domeMetal,18);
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
      for(const s of [-1,1]){
        stair(.107*s,-.582,.108,.165,.447,.568,42,masonry);
        // A tapering stepped parapet protects the twin flights.
        for(let j=0;j<14;j++)box(s*.207,-.566+j*.032,.108,.035,.039,.061+j*.041,masonry);
      }
      for(const s of [-1,1]){
        phase(s>0?.74:.67,1.13);
        const x=s*.119;
        const glaze=s>0?enamel:ruby;
        box(x,.089,.663,.225,.282,.201,masonry,.934);
        box(x,-.045,.677,.132,.018,.159,black);
        for(const t of [-1,1]){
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
      stair(0,-.625,.107,.194,.396,.075,13,pearl);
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
      box(0,-.005,.182,.15,.087,.306,basalt);
      for(const s of [-1,1])box(.075*s,-.065,.18,.045,.1,.305,pearl);
      box(0,-.062,.461,.202,.121,.041,masonry);
      box(0,-.063,.5,.214,.126,.016,enamel);
      medallion(0,-.134,.49,.035,brass,domeMetal,18);
      if(!small)for(const s of [-1,1])for(let j=0;j<7;j++)box(s*(.031+.013*j),-.129,.461+j*.003,.01,.008,.036-j*.004,brass);
      for(let j=-3;j<=3;j++)column(j*.105,.373,.18,.028,.301,masonry);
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
      stair(0,-.606,.107,.247,.385,.275,19,masonry);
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
        box(0,0,z+h*.542,w,.009,h*.159,i%4?black:windowGlass);
        box(0,-.003,z+h*.525,w*1.46,.019,.009,pearl);
        box(0,-.002,z+h*.711,w*1.39,.017,.011,rock);
        if(h>.22)box(0,-.007,z+h*.255,w*.72,.014,h*.122,i%5?black:lamp);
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
      phase(.126,.492);
      for(let i=0;i<16;i++){
        const a=i*tau/16;
        crag(.342*cos(a),.076+.303*sin(a),.099,.121,.138,.231+.071*rand(),basalt,rock);
      }
      grove(-.43,.132,.189,.295,19);
      grove(.43,.154,.191,.231,23);
      phase(.217,.559);
      disk(0,.072,.098,.374,.265,rock,12,.344);
      for(let j=0;j<7;j++){
        const y=-.651+.061*j,z=.177+.026*j;
        box(0,y,z-.037,.124,.065,.052,masonry);
        for(const s of [-1,1]){
          box(.059*s,y,z+.015,.012,.062,.036,rock);
          if(j%2===0)box(.059*s,y,z+.015,.02,.021,.083,pearl);
        }
      }
      place(0,-.487,PI*.5,()=>{
        for(let j=0;j<3;j++)arch(-.129+j*.129,0,.056,.099,.046+.045*j,.106,.017,masonry);
      });
      for(let i=0;i<8;i++){
        const a=(i+.5)*PI*.25;
        phase(.302+.031*i,1.05);
        place(0,.073,a,()=>{
          battlement(0,-.281,.339,.244,.062,.151,masonry);
          turret(.116,-.281,.305,.059+.005*(i%3),.235+(i%3)*.053,i!==2&&i!==6);
        });
      }
      phase(.567,.979);
      arch(0,-.254,.347,.096,.109,.068,.022,pearl);
      for(const s of [-1,1])turret(.083*s,-.235,.345,.039,.208);
      for(let j=0;j<8;j++){
        const a=j*tau/8+.194;
        place(.203*cos(a),.07+.191*sin(a),a,()=>{
          const h=.173+.076*sin(2.628*j);
          box(0,0,.358,.126,.154,h,rock);
          ridge(0,0,.347+h,.142,.174,.078,slate,masonry);
          if(!small)for(const q of [-1,0,1])box(.034*q,-.079,.35+.55*h,.013,.008,.26*h,black);
        });
      }
      phase(.648,.966);
      battlement(0,.075,.357,.294,.336,.394,masonry);
      ridge(0,.074,.739,.265,.306,.132,slate,pearl);
      if(!small)for(let i=-2;i<=2;i++)lancet(.043*i,-.099,.536,.015,.116);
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
    ({12:slaughterbridge,13:caerleon,7:sevenGates,6:rotunda,4:rainTemple,8:nile,5:coast,1:ice,9:chapel,10:keep,11:madanKamdev})[id]();
    phase(1);
    const key=id+(small?'s':'');
    if(!profiles.has(key))profiles.set(key,profile(vertices,structureStart));
    return {v:new Float32Array(vertices),i:new Uint32Array(indices)};
  }

  const shadowGLSL = `
    uniform sampler2D modelShadow;
    uniform vec3 keyRay, sunlight, skylight;
    uniform vec4 scattering;
    uniform highp int site;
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
  const vertex=`#version 300 es
  precision highp float;
  layout(location=0) in vec4 vertex;
  layout(location=1) in vec4 part;
  uniform vec4 base, screen;
  uniform mat3 axes, view;
  uniform vec3 eye;
  uniform float progress, age, lens;
  uniform bool casting, mirrorView;
  out vec3 pos;
  flat out vec2 color;
  ${shadowGLSL}
  void main(){
    vec3 p=vertex.xyz;
    float lift=smoothstep(part.y*.57,part.y*.57+.43,progress);
    p.z-=part.z*(1.-lift);
    // Expose the drive as the plinth unlocks, then seat it below the waterline.
    if(part.w!=0.)p.z+=.052*sin(3.14159265*lift);
    if(vertex.w==22.){
      float wave=age*2.7+p.x*37.+p.y*8.;
      p.y+=.010*sin(wave)+.003*sin(wave*2.4);
      p.z+=.003*cos(wave);
    }
    if(vertex.w==25.){
      float liftFlame=smoothstep(.41,.79,vertex.z);
      p.x+=liftFlame*(.046+.036*sin(5.*age+11.*p.z));
      p.z+=liftFlame*.067*sin(5.5*age+p.y*43.);
    }
    float angle=part.w*(.82*progress+.033*age);
    float s=sin(angle),c=cos(angle);
    p.xy=mat2(c,s,-s,c)*p.xy;
    pos=p;
    color=vec2(vertex.w,part.x);
    if(casting){
      gl_Position=vertex.w==25.?vec4(2.,2.,2.,1.):vec4(lightClip(p),1.);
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
  flat in vec2 color;
  uniform vec3 paint[29], observer;
  uniform sampler2D grain;
  uniform bool shaded,mirrorView;
  uniform float age, rainPhase;
  out vec4 result;
  ${shadowGLSL}
  ${airGLSL}
  ${AtlasSurfaces.rockSource}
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
    vec2 uv=vec2(pos.x+.53*pos.y,pos.z+pos.y*.73-pos.x*.28);
    vec2 surface=abs(n.z)>.68 ? pos.xy : vec2(abs(n.x)>abs(n.y)?pos.y:pos.x,pos.z);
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
      vec3 scanned=strataColor(pos*freq,n,tile,dx*freq,dy*freq,facet);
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
      rgb+=vec3(.01,.64,1.)*(.0028/(.005+d*d)+.037*exp(-abs(pos.z-.092)*20.));
      if(wet)rgb+=vec3(.0,.39,.64)*(.037+.89*crest*crest);
    }
    if(site==5)rgb+=vec3(1.,.24,.043)*(.012+.004*sin(age*6.))/(.042+dot(pos-vec3(.19,0.,.48),pos-vec3(.19,0.,.48)));
    if(m==16)rgb+=albedo*(.15+.45*max(0.,dot(-l,n)))*sunlight;
    if(m==9||m==11||m==23)rgb=albedo*(1.86+.23*sin(age*4.+pos.z*27.))+vec3(.043,.035,.017);
    if(site==11){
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
    if(m==26||m==18)rgb+=albedo*.18;
    vec3 c=sqrt(max(vec3(0.),rgb));
    vec3 excess=max(vec3(0.),c-.72);
    c=c-excess+excess/(1.+excess*3.35);
    float veil=scattering.w*exp(-4.7*max(0.,pos.z))*(.5+.38*noiseAt(pos.xy*3.+age*.066));
    c=mix(c,scattering.rgb,veil*.44);
    if(shaded)c=airColumn(grain,pos,observer,c,age);
    result=vec4(c,1.);
  }`;
  const depthOnly=`#version 300 es
  precision highp float;
  void main(){}`;

  function renderer(gl,phone){
    const cache=new Map();
    const staging=Immersion.meshes(gl,cache,profiles,palette);
    let normal,depth,shadow,buffer,shadowKey;
    const res=phone?768:1536;
    const programs=new Map();
    const parallel=gl.getExtension('KHR_parallel_shader_compile');
    function link(fragment,vs=vertex){
      const entry=programs.get(fragment);
      if(entry)return entry;
      const p=gl.createProgram();
      for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fragment]]){
        const obj=gl.createShader(type);
        gl.shaderSource(obj,src);gl.compileShader(obj);
        gl.attachShader(p,obj);gl.deleteShader(obj);
      }
      gl.linkProgram(p);
      const desc={p,u:null};
      programs.set(fragment,desc);
      return desc;
    }
    function program(fragment,vs=vertex){
      const desc=link(fragment,vs);
      if(desc.u)return desc;
      const p=desc.p,u={};
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
      const count=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
      for(let i=0;i<count;i++){
        const {name}=gl.getActiveUniform(p,i);
        u[name.replace('[0]','')]=gl.getUniformLocation(p,name);
      }
      desc.u=u;
      return desc;
    }
    const valley=AtlasRelief.create(gl,phone,program);
    const pending=[[shade],[depthOnly],...valley.programs];
    function warm(){
      if(gl.isContextLost())return;
      if(pending.length){
        const args=pending.shift();
        link(...args);
        if(!parallel)program(...args);
        return Immersion.idle(warm);
      }
      if(parallel && [...programs.values()].some(({p})=>!gl.getProgramParameter(p,parallel.COMPLETION_STATUS_KHR))){
        return setTimeout(warm,24);
      }
      if(!normal)init();
      valley.init();
      Immersion.stats.warm=true;
    }
    Immersion.idle(warm);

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
      if(cache.has(key))return cache.get(key);
      const {v,i}=build(item.id,item.small);
      const vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
      gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i,gl.STATIC_DRAW);
      for(let j=0;j<2;j++){
        gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,4,gl.FLOAT,false,32,j*16);
      }
      const paint=palette(item.id).flatMap(rgb=>[rgb>>16,rgb>>8&255,rgb&255].map(x=>x/255));
      const data={vao,vbo,ibo,count:i.length,paint,bytes:v.byteLength+i.byteLength};
      cache.set(key,data);
      staging.prune(key);
      return data;
    }
    function illuminate(u,id,env,onlyDepth=false){
      const [dir,key,sky,air]=lighting(id,env);
      gl.uniform3fv(u.keyRay,dir);
      if(onlyDepth)return;
      gl.uniform3fv(u.sunlight,key);
      gl.uniform3fv(u.skylight,sky);
      gl.uniform4fv(u.scattering,air);
      gl.uniform1i(u.site,id);
    }
    function drawOne(item,c,env,cast,reflection=false){
      const {p,u}=cast?depth:normal;
      const data=geometry(item);
      gl.useProgram(p);
      gl.bindVertexArray(data.vao);
      illuminate(u,item.id,env,cast);
      gl.uniform1f(u.age,env.still?0:env.age);
      if(!cast)gl.uniform1f(u.rainPhase,env.exhibition&&item.id===4 ? (env.climate?.accent ?? 0) : -1);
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
        if(item.hero && !reflection && gl.canvas.dataset.triangles !== String(data.count/3)) {
          gl.canvas.dataset.triangles=String(data.count/3);
        }
      }
      gl.drawElements(gl.TRIANGLES,data.count,gl.UNSIGNED_INT,0);
    }
    // First render a light-space depth texture. The geographic terrain pass
    // receives the same shadow as the arches and stairs, in site coordinates.
    function prepare(c,env,w,h,world,u){
      const list=env.models||[],hero=list.find(m=>m.hero);
      if(!list.length){
        if(cache.size>1)staging.prune("");
        if(gl.canvas.dataset.landmark){
          delete gl.canvas.dataset.landmark;delete gl.canvas.dataset.triangles;
        }
        gl.uniform4f(u.plinth,0,0,0,0);
        return;
      }
      if(!normal)init();
      const ids = list.length === 1 ? String(list[0].id) : list.map(m=>m.id).join(',');
      if (gl.canvas.dataset.landmark !== ids) gl.canvas.dataset.landmark = ids;
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      if(hero){
        const key=[hero.id,hero.small,env.quality>=2?Math.floor(hero.progress*20):hero.progress,env.still?0:Math.floor(env.age*(env.quality>=2?5:8))].join('/');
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
      // Only the reflection color is sampled. The depth attachment will
      // be cleared on the next pass, so tile GPUs can discard its storage.
      gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]);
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
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(world);
    }
    return {prepare,finish,request:staging.request,waiting:staging.waiting};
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
    const rise=env.still||shot.instant?1:clamp((now-shot.start-shot.wait)/1390);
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
    const {axes:a,base:b}=item;
    if(!c.view){
      const angle=(Math.round(c.heading||0)-sites[item.id][0])*rad;
      const ca=cos(angle),sa=sin(angle),s=flatSize(c,env)*284/640;
      return points.map(([x,y,z])=>({
        x:item.x+s*(ca*x-sa*y),y:item.y-s*(.66*(sa*x+ca*y)+.75*z)
      }));
    }
    return points.map(([x,y,z])=>AtlasPlanet.projectPoint(c,
      b[0]+b[3]*(a[0]*x+a[3]*y+a[6]*z),
      b[1]+b[3]*(a[1]*x+a[4]*y+a[7]*z),
      b[2]+b[3]*(a[2]*x+a[5]*y+a[8]*z)));
  }

  // Canvas-only devices rasterize a low-detail copy of the same mesh once
  // per angle. The basemap is still supplied by the globe's own CPU renderer.
  function software(){
    let key='',surface;
    return (ctx,c,env,scale)=>{
      const item=env.models?.find(m=>m.hero);
      if(!item||c.focus<.38)return;
      const bearing=Math.round(c.heading||0),stamp=item.id+'/'+bearing;
      if(key!==stamp){
        const {v,i}=build(item.id,true),colors=palette(item.id);
        const a=(bearing-sites[item.id][0])*rad,ca=cos(a),sa=sin(a);
        const width=640;
        surface=document.createElement('canvas');
        surface.width=surface.height=width;
        const g=surface.getContext('2d');
        const points=[],faces=[];
        for(let j=0;j<v.length;j+=8){
          const x=ca*v[j]-sa*v[j+1],y=sa*v[j]+ca*v[j+1],z=max(0,v[j+2]);
          points.push([320+284*x,393-284*(.66*y+.75*z),.75*y-.66*z]);
        }
        for(let j=0;j<i.length;j+=3){
          const p=points[i[j]],q=points[i[j+1]],r=points[i[j+2]];
          const x=q[0]-p[0],y=q[1]-p[1],z=284*(q[2]-p[2]);
          const X=r[0]-p[0],Y=r[1]-p[1],Z=284*(r[2]-p[2]);
          const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;
          if(abs(nz)<.5)continue;
          const light=.58+.66*abs((nx*.62+ny*.72+nz*.32)/hypot(nx,ny,nz));
          const rgb=colors[v[8*i[j]+3]];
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
  // One light rig for architecture, water, distant relief and foliage.
  function lighting(id,env) {
    if(id!==4 || !env.exhibition || !env.climate)return climate[id];
    const [ray,sun,sky,air]=climate[id], rain=env.climate.accent;
    const grade=(source,warm,cool)=>source.map((v,i)=>v*(warm[i]+(cool[i]-warm[i])*rain));
    return [ray,grade(sun,[1.29,1.13,.97],[.66,.76,.91]),
      grade(sky,[1.12,1.04,.92],[.72,.86,1.09]),
      grade(air,[1.09,1.01,.92,1],[.81,.94,1.09,1.24])];
  }
  const has=id=>enabled&&!!sites[id];
  return {has,lighting,renderer,software,models,projectSite,pinFadeEnd,shadowGLSL,airGLSL,build,palette,climate};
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
      if(site==12){float stream=abs(p.x-.08*sin(p.y*2.8)-.055*p.y-.14*warp.x-.22*sin(.74*p.y)*smoothstep(1.2,3.,r));float flood=1.-smoothstep(-.4,1.,p.y);float cliff=smoothstep(.31+flood*.3,1.35+flood*.66,stream);height=mix(-.071,.048+.128*mid+.091*teeth+.034*grit,cliff)+smoothstep(2.1,5.2,r)*cliff*(.11+.31*peaks+mountain*.42);height=mix(-.07,height,smoothstep(.89,1.39,r));green=.83*cliff;}
      if(site==13){float river=abs(p.x-1.94+.63*sin(.85*p.y)-.14*p.y-.21*warp.y);float edge=smoothstep(.38,.58,river);float hill=.046+.13*mid+.06*teeth+.027*grit+smoothstep(2.2,5.4,r)*(.34*mountain+mid*.16+.27*teeth);height=mix(.012,mix(-.083,hill,edge),smoothstep(.92,1.5,r));green=.92*edge;}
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
    out vec3 point;
    ${coord}
    ${cameraSource}
    void main(){
      vec2 uv=vec2(gl_VertexID%count,gl_VertexID/count)/float(count-1);
      vec2 p=worldXY(uv);
      float h=max(.015,elevation(bed,uv));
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
    ${skySource}
    ${rockSource}
    float n2(vec2 v){return textureLod(grain,v/256.,0.).r;}
    float noise3(vec2 v){return n2(v)*.58+.28*n2(v.yx*2.27)+.14*n2(v*5.61);}
    vec3 water(vec3 p,vec3 v,vec3 l,float deep,float sun,float d){
      vec2 q=p.xy;
      vec2 f=q*vec2(43.,127.)+age*vec2(.7,3.7);
      float a=n2(f),b=n2(f*2.56-age*5.),c=n2(q*vec2(34.,64.)-age*1.63);
      float strength=site==5?.163:site==1?.036:site==11?.042:.083;
      vec3 normal=normalize(vec3((vec2(a,c)+b*.47-.735)*strength,1.));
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
      if(site==12)deepWater=vec3(.061,.157,.168);
      if(site==13)deepWater=vec3(.082,.225,.226);
      if(site==11)deepWater=vec3(.071,.34,.319);
      vec3 tint=mix(deepWater*.63,deepWater,clamp(n2(q*2.),0.,1.));
      float fresnel=pow(1.-clamp(dot(normal,v),0.,1.),4.);
      vec3 lake=mix(tint,sky,.14+.72*fresnel);
      vec2 offset=normal.xy*vec2(.105,.32)*min(1.,deep*21.+.42);
      vec4 image=textureLod(reflection,gl_FragCoord.xy/frameSize+offset,0.);
      lake=mix(lake,image.rgb*(.58+.31*fresnel)+deepWater*.164,image.a*(site==11?.87:.78));
      float glint=pow(max(.0,dot(normalize(l+v),normal)),326.);
      lake+=sun*sunlight*glint*.78;
      if(site==7)lake+=vec3(.013,.182,.25)*exp(-abs(p.x)*2.)*(.25+.75*b);
      float white=1.-smoothstep(.001,site==5?.061:.013,deep*(.42+.93*a));
      lake=mix(lake,sky*.81+.17,white*(site==5?.92:.23));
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
      vec3 air=mix(horizonHue()*.77,horizonHue(),smoothstep(5.,24.,d));
      air+=scattering.rgb*forward*.24;
      color=mix(color,air,clamp(distanceFog*.893,0.,1.));
      color=mix(color,firmament(-v,age),smoothstep(27.,47.,r));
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
      if(z<.027||fall>.81||z>1.42||cover<.276+.26*s.w||(site==8&&z>.148)){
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
  const skies={13:'blue',12:'amber',6:'amber',8:'blue',9:'amber',1:'grey',4:'grey',5:'grey',7:'grey',10:'blue',11:'blue'};
  function create(gl,phone,program){
    const fieldSize=phone?1024:2048,divs=phone?248:558;
    const frame=gl.createFramebuffer();
    let bed,aspect,cloudDome,strata,heightProgram,erosionProgram,surfaceProgram,forestProgram,vao,treeVAO;
    let zone=0,textureLoaded=0,skyLoaded=0,sky='',lastAge=0;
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
          await new Promise(requestAnimationFrame);
          if(gl.isContextLost())return;
          gl.activeTexture(gl.TEXTURE12);gl.bindTexture(target,strata);
          ctx.drawImage(im,0,0,size,size);
          gl.texSubImage3D(target,0,0,0,k,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,tile);
        }
        gl.generateMipmap(target);
        gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        pending.delete('mineral');
        textureLoaded=performance.now();
        Immersion.invalidate(480);
      }).catch(e=>console.warn('Surface fallback',e.message));
    }
    function loadSky(name){
      if(sky===name)return;
      sky=name;
      skyLoaded=0;
      load(name).then(([image])=>{
        pending.delete(name);
        if(sky!==name||gl.isContextLost())return;
        gl.activeTexture(gl.TEXTURE15);
        gl.bindTexture(gl.TEXTURE_2D,cloudDome);
        let source=image;
        const maxWidth=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),phone?2048:4096);
        if(image.width>maxWidth){
          source=document.createElement('canvas');
          source.width=maxWidth;
          source.height=maxWidth/2;
          source.getContext('2d').drawImage(image,0,0,source.width,source.height);
        }
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,source);
        skyLoaded=performance.now();
        Immersion.invalidate(480);
      }).catch(()=>{if(sky===name)skyLoaded=0;});
    }
    function init(){
      if(heightProgram)return;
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
    return {prepare,draw,materials,init,programs:[[relief,quad],[erosion,quad],[landscape,meshVertex],[treeFragment,treeVertex]]};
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
  // Intersections are evaluated in the same frame as the projected pins.
  vec3 cloudNormal(vec3 ray, float shell) {
    float foot = -dot(cameraEye,ray);
    float halfChord = sqrt(max(0.,foot*foot+shell*shell-dot(cameraEye,cameraEye)));
    return normalize(cameraEye+ray*max(0.,foot-halfChord));
  }
  vec3 space(vec2 uv, vec2 p, float len, vec2 sun) {
    vec2 bg = (uv-.5)*size / max(size.x, size.y*1.44);
    vec2 drift = (pose*vec2(.021,.015) + cursor*.004);
    vec2 skyUV = vec2(.52,.5) + (bg+drift)*vec2(.94,1.48);
    float belt = haze(bg*4. + vec2(.8,.2) + drift);
    float ribbon = exp(-6.5*abs(bg.y-bg.x*.49+.055+(.5-belt)*.3));
    float scatter = pow(max(.01, belt),2.3) * (.16 + 1.05*ribbon);
    vec3 backdrop = vec3(.011,.027,.034) + vec3(.072,.142,.152)*scatter;
    float rim = max(0.,len-1.);
    float direction = dot(p/max(.001,len),sun);
    float sunFall = exp(-length(p-sun*1.02)*1.33);
    float diffuse = smoothstep(-.78, .94, direction);
    backdrop += mix(vec3(.09,.22,.25),vec3(.63,.55,.34),sunFall*sunFall) *
      (.11*exp(-2.1*rim) + .27*sunFall*(.28+.85*belt));
    vec3 stars = texture(skyMap,skyUV).rgb;
    backdrop += stars * (.37 + .83*scatter + .13*sin(age*.48+uv.x*65.));
    vec3 rays = mix(vec3(.04,.32,.51),vec3(.71,.83,.77),pow(max(direction,0.),10.));
    backdrop += rays*(.047+.62*diffuse)*(.9*exp(-rim*62.)+.27*exp(-rim*14.));
    backdrop += vec3(1.,.84,.56)*.40*pow(max(0.,direction),75.)*exp(-rim*7.);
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
  // Separate low and high winds. Bounded deformation lets weather evolve
  // without shearing the satellite composite into stripes over a long visit.
  vec2 windUV(vec3 n, float high) {
    vec3 v = planetCoord(n);
    vec2 uv = geographic(n);
    float t = age*(1.+high*.43);
    float belt = sin(v.y*10.2-.42);
    vec2 q = vec2(v.x+v.z*.71,v.y-v.z*.37);
    vec2 swirl = randomPair(q*8.7+vec2(.067,-.051)*t)-.5;
    vec2 gust = randomPair(q*39.5+vec2(-.13,.112)*t+swirl*.8)-.5;
    vec2 jet = vec2(.0068*belt*sin(.084*t)+.0023*cos(7.*v.y+.16*t),
                    .0017*sin(.14*t+4.*v.x+v.z));
    uv.x += .015-t*.00049 + .235*high;
    uv += (jet+swirl*vec2(.0034,.0041)+gust*.00087)*(1.-smoothstep(.93,1.,abs(v.y)));
    return uv;
  }
  vec3 weather(vec3 color, vec3 n, vec3 light, vec3 sunColor, vec3 ray, float noon, float day) {
    float shell = 1.012+reliefScale*.83;
    vec3 low = cloudNormal(ray,shell);
    vec3 high = cloudNormal(ray,shell+.008);
    vec2 cv = windUV(low,0.);
    vec2 cirrusUV = windUV(high,1.);
    float thick = world(veilMap,cv).r;
    float wisps = world(veilMap,cirrusUV).r;
    // Project the shadow along the sun vector rather than translating the map.
    float diffuse = max(.15,day);
    float shadowDistance = sqrt(diffuse*diffuse+shell*shell-1.)-diffuse;
    vec2 shadeUV = windUV(normalize(n+light*shadowDistance),0.);
    float shade = world(veilMap,shadeUV).r;
    float litSide = world(veilMap,mix(cv,cv+dxWrap(shadeUV-cv),.125)).r;
    float weatherCover = 1.-focus*.91;
    float clouds = sat(1.125*thick+.16*wisps*(1.-thick));
    float opacity = pow(clouds,1.21)*weatherCover;
    float polar = smoothstep(.925,1.,abs(planetCoord(low).y));
    opacity *= 1.-.66*polar;
    color *= 1.-shade*(.24+.19*shade)*noon*weatherCover*(1.-.65*polar);
    float silver = clamp(thick-litSide,-.43,.5);
    float daylight = .45+.63*sqrt(sat(dot(low,light)));
    vec3 vapor = mix(vec3(.062,.105,.15),vec3(.967,.987,1.)*sunColor,noon);
    vapor *= daylight*(.92+.39*silver+.095*thick);
    return mix(color,vapor,opacity);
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
  vec3 earth(vec3 ray, float len, vec3 light, float facing, out float cover) {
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
    vec3 deepBlue = vec3(.008,.074,.121)+vec3(.036,.196,.25)*shoals;
    vec3 coast = vec3(.021,.305,.374)+vec3(.055,.32,.26)*raw.g;
    vec3 seaColor = mix(deepBlue,coast,.11+.86*shelf);
    float flow = cos(6.2831853*((phase-.08)/.92-age*.19));
    vec3 fresh = mix(vec3(.037,.263,.352),vec3(.09,.324,.366),river);
    fresh += vec3(.069,.102,.096)*river*flow*(.25+.75*smoothstep(.24,.8,inland));
    vec3 base = mix(mix(land,seaColor,ocean),fresh,inland);
    float day = dot(n,light);
    vec3 viewRay = -ray;
    float body = sat(dot(n,viewRay));
    float noon = smoothstep(-.14,.25,day);
    float rim = pow(1.-body,3.);
    vec3 sunColor = mix(vec3(1.24,.83,.55),vec3(1.036,1.016,.995),smoothstep(-.1,.60,day));
    vec3 shadow = vec3(.017,.044,.072)+base*vec3(.16,.24,.33);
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
    terrain += pow(city,.8)*vec3(1.5,.94,.44)*(1.-smoothstep(-.13,.095,day));
    if (wet > .001) {
      vec3 reflected = waterLight(n,east,north,viewRay,light,uv,1.-.44*inland,shelf,body,day);
      terrain += reflected*wet*(1.-inland*.54)*(1.-focus*.23);
    }
    vec3 color = weather(terrain,n,light,sunColor,ray,noon,day);
    if (local) color = localSky(color,n,wet,hills,height,viewRay,light,shade);
    vec3 localColor = color;
    // Rayleigh haze and the amber rim on the side facing the sun.
    float horizon = pow(1.-body,1.8);
    float back = smoothstep(-.53,.85,day);
    color *= 1.-.21*horizon;
    color += vec3(.034,.18,.27)*horizon*(.22+.84*back);
    color += mix(vec3(.04,.40,.67),vec3(.65,.88,.93),back*back)*rim*(.16+.61*back);
    color += vec3(.94,.67,.28)*pow(facing,24.)*pow(1.-body,4.)*.76;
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
      fragColor=vec4(firmament(transpose(localAxes)*ray,age),1.);
      return;
    }
    float foot = -dot(cameraEye,ray);
    float impact = length(cameraEye+ray*foot);
    float len = mix(length(p),impact,smoothstep(0.,.075,lowView));
    vec3 light = normalize(mix(vec3(-.77,.47,.53),vec3(-.76,.42,.46),focus));
    light = normalize(mix(light, vec3(-.33,.29,-.96), dawn));
    if(plinth.w>0.)light=normalize(mix(light,localAxes*normalize(keyRay),smoothstep(.0,.77,unfold)));
    vec2 sun = normalize(light.xy);
    float facing = sat(dot(p/max(len,.0001),sun));
    vec3 rgb = vec3(0.);
    float aa = max(1.25/radius,lowView*.7/focalLength);
    if (len > 1.-aa || foot <= 0. || impact > 1.-aa) {
      rgb = space(uv,p,len,sun);
      if (lowView > 0.) {
        rgb = mix(rgb,skyline(ray,impact-1.,skyTint()),smoothstep(.1,.87,lowView));
      }
    }
    if (foot > 0. && impact < 1.+reliefScale+aa) {
      float cover;
      vec3 globe = earth(ray,len,light,facing,cover);
      rgb = mix(rgb,globe,cover);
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
      float mist = (air*bank*.72 + dive*(.44+.56*bank)) * smoothstep(.17,.95,fog);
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

  function stars() {
    const canvas = document.createElement('canvas');
    const scale = mobile ? .5 : 1;
    canvas.width = 2400*scale;
    canvas.height = 1600*scale;
    const ctx = canvas.getContext('2d'), rng = random(5100);
    ctx.scale(scale,scale);
    ctx.fillRect(0, 0, 2400,1600);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12700; i++) {
      const x = rng()*2400;
      const y = i < 7500 ? rng()*1600 : 690 + (x-1200)*.46 + (rng()+rng()+rng()-1.5)*410;
      const m = rng() ** 9, b = (.22 + .78*rng()) * (i < 7500 ? 1 : .49);
      ctx.fillStyle = i%4 ? '#e8f7ff' : '#ffe9c3';
      ctx.globalAlpha = b * (.44 + .56*m);
      const w = .48 + m*.98;
      ctx.fillRect(x, y, w, w);
      if (m > .88) {
        const halo = ctx.createRadialGradient(x+.5, y+.5, 0, x+.5, y+.5, 5.9);
        halo.addColorStop(0,'#faffff');
        halo.addColorStop(.22,'#aecffe45');
        halo.addColorStop(1,'#98bdde00');
        ctx.fillStyle = halo;
        ctx.fillRect(x-6, y-6, 13, 13);
      }
    }
    return canvas;
  }

  function makeRenderer(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: !mobile, depth: true, powerPreference: 'high-performance' });
    if (!gl) return software(canvas);
    if (gl.getParameter(gl.MAX_TEXTURE_SIZE) < (mobile ? 2048 : 4096)) throw Error('Insufficient texture size');
    const program = gl.createProgram();
    for (const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const locations = {};
    const uniformCount = gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < uniformCount; i++) {
      const { name } = gl.getActiveUniform(program, i);
      locations[name] = gl.getUniformLocation(program, name);
    }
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
    const models=AtlasLandmarks.renderer(gl,mobile);
    upload(4);
    upload(5,stars());
    gl.uniform4f(locations.region, 0,0,1,1);
    const blank = document.createElement('canvas');
    blank.width = blank.height = 1;
    for (const i of [3,9,10]) upload(i,blank);
    return {
      request:models.request, waiting:models.waiting,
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
        gl.uniform4f(locations.region, .5+center[0]/360, .5-center[1]/180, span[0]/360, span[1]/180);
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
    let base, weather, light, dem, w, h, buf, tile;
    function read(img) {
      source.drawImage(img,0,0,w,h);
      return source.getImageData(0,0,w,h).data;
    }
    return {
      type: 'canvas', capacity: 3072,
      surface(images) {
        w = tmp.width = mobile ? 1536 : 2560;
        h = tmp.height = w/2;
        [base,weather,light,dem] = images.map(read);
        images.forEach(img => img.close?.());
      },
      patch(img, data) {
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
        }
        const cp = cos(c.lat*rad), sp = sin(c.lat*rad), d = c.d, f = sqrt(d*d - 1);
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
            if (r > 1) { out[j+3] = 0; continue; }
            const q = sqrt(1-r), k = f/(d+q), z = (1+d*q)/(d+q);
            const u = (.5+c.lon/360+atan2(a*k, z*cp-b*k*sp)/(2*PI));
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
            const wind = env.age*1.16;
            const row = i-i%(4*w);
            const j0 = row+(i-row+4*(w-Math.floor(wind)%w))%(4*w);
            const j1 = j0 === row ? row+4*w-4 : j0-4;
            const cloud = (weather[j0]+(weather[j1]-weather[j0])*(wind%1))/320*(1-c.focus*.89);
            const sun = clamp((-.68*a+.48*b)*k+.74*z+.17+c.focus*.12);
            const water = blue > red+14 && blue > green+7;
            const tilt = (dem[i]-dem[max(0,i-4*w-4)])*.009;
            const ripple = water ? .04*sin(u*986*PI+env.age*1.04)*cos(v*2560-env.age*.83) : 0;
            const brightness = sun*(1+(water ? ripple : max(-.35,min(.35,-tilt))));
            const l = light[i]*(1-sun)**4, limb = (1-q)**3;
            out[j] = (red*(1-cloud)+238*cloud)*(.1+brightness)+l*1.4+55*limb;
            out[j+1] = ((green*1.13+(water?26:11))*(1-cloud)+243*cloud)*(.12+brightness)+l*.8+104*limb;
            out[j+2] = ((blue*.88+17)*(1-cloud)+248*cloud)*(.17+brightness)+l*.5+140*limb;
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
    try { renderer = compatible ? software(canvas) : makeRenderer(canvas); }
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
      const data = reserve[key] || await readPack(key);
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
          const image = await bitmap(data[name]);
          if (released) { image.close?.(); return; }
          await renderer.surface([image],key === 'world',i);
          Immersion.invalidate();
          ready();
        }
      } else {
        const limit = !portable && key === 'world' && (renderer.capacity < 16384 || matchMedia('(pointer:coarse)').matches);
        const images = await Promise.all(names.map(async name => {
          const image = await bitmap(data[name],limit && (name === 'day' || name === 'relief') ? 8192 : 0);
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
        if (released || unchanged(camera,env)) return;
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
    // Project the luminous mist and windblown spray through the camera that
    // rendered the landmark. Coarse scatter is integrated in WebGL above.
    function foreground(camera,env){
      const item=env.models.find(m=>m.hero);
      if(!item)return;
      const {id,axes:a,base:b,progress}=item;
      const view=camera.view,t=env.age,fade=clamp((progress-.35)/.65)*env.climate.weight;
      if(!fade)return;
      const size=b[3]*view.lens/view.range;
      const project=(x,y,z)=>AtlasPlanet.projectPoint(camera,
        b[0]+b[3]*(a[0]*x+a[3]*y+a[6]*z),
        b[1]+b[3]*(a[1]*x+a[4]*y+a[7]*z),
        b[2]+b[3]*(a[2]*x+a[5]*y+a[8]*z));
      const color=AtlasLandmarks.climate[id][3].slice(0,3).map(v=>Math.round(255*v)).join(',');
      const haze=softLight(color);
      const wind=id===8||id===1?.21:id===5?.13:.047;
      g.save();
      g.globalCompositeOperation='lighter';
      function plume(x,y,z,w,h,alpha,texture=haze){
        const p=project(x,y,z);
        if(p.depth<=0)return;
        g.globalAlpha=clamp(alpha*fade);
        g.drawImage(texture,p.x-size*w,p.y-size*h,size*2*w,size*2*h);
      }
      for(let i=0;i<(phone?26:50);i++){
        const [u,v,h,k]=seeds[i];
        const life=unit(u+t*wind*(.31+k*.67));
        const alpha=(1.-Math.abs(2*life-1))*(id===10||id===7||id===8?.195:.115);
        const x=(life-.5)*3.69,y=(v-.5)*2.67;
        if(Math.hypot(x,y)<.59)continue;
        plume(x,y,.064+h*.10+.038*sin(1.47*t+k*36),.54+.63*k,.071+.216*h,alpha);
      }
      if(id===7){
        plume(0,.208,.888,.319,.52,.57*clamp((progress-.81)*5.26),softLight('14,198,255'));
        for(const s of [-1,1]){
          for(let j=0;j<3;j++){
            const x=s*(.238+.12*j);
            plume(x,-.438,.373,.137,.169,.59+.10*sin(t*4+11*x),softLight('56,223,255'));
            plume(s*.135,-.972+.194*j,.167+.021*j,.107,.122,.57);
          }
        }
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
      if(id===6||id===9||id===10||id===8||id===13||id===12){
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
            g.globalAlpha=fade*(.006+.016*k)*(id===8?.56:1);
            g.beginPath();g.moveTo(0,-width);g.lineTo(length,-width*.32);
            g.lineTo(length,width*.32);g.lineTo(0,width);g.fill();
          }
          g.restore();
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
          if (rain) g.lineTo(x-(2.5+.52*sin(2.2*t+phase))*length,y+length*(11+5*a));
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
    const unchanged = Immersion.frameCache();
    function draw(camera,env) {
      if (!g || ((drawn || env.climate) && unchanged(camera,env))) return;
      const active = env.climate && !env.climate.still && env.climate.weight > .001;
      if (!drawn && !active) return;
      const s = min(1.75,env.pixelRatio,Math.sqrt((phone ? 1050000 : 2400000)/(env.width*env.height)));
      const w = Math.round(env.width*s), h = Math.round(env.height*s);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        g.setTransform(s,0,0,s,0,0);
      } else g.clearRect(0,0,env.width+1,env.height+1);
      drawn = !!active;
      if (active){
        if(camera.view&&env.models?.length) foreground(camera,env);
        particles(camera,env,env.climate);
      }
    }
    return { draw };
  }
  return { create, mood, locate };
})();
