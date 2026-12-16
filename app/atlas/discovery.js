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
