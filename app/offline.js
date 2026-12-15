'use strict';
(()=>{
  const native=location.hostname==='appassets.androidplatform.net';
  const preview=native && document.documentElement.dataset.edition==='preview';
  const menu=document.querySelector('#menu .menu-end');
  const lang=(zh,en)=>document.documentElement.lang.startsWith('en')?en:zh;
  const standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
  if (!menu) return;
  // Restore sound preferences even when service workers are disabled.
  for (const input of menu.querySelectorAll('input[type="range"]')) {
    if (!/^(sky-level|cue-level|mix-(music|ambient|bass|room))$/.test(input.id)) continue;
    const key='yx-volume-'+input.id;
    try {
      const level=localStorage.getItem(key);
      if (level!==null && /^(100|\d{1,2})$/.test(level)) {
        input.value=level;
        if (input.nextElementSibling?.tagName==='OUTPUT') input.nextElementSibling.textContent=input.value+'%';
      }
    } catch {}
    input.addEventListener('change',()=>{try {localStorage.setItem(key,input.value);} catch {}});
  }
  let sw;
  if (!native && isSecureContext) try {sw=navigator.serviceWorker;} catch {}
  if (!native && !sw) return;
  const box=document.createElement('section');
  box.className='device-copy';
  menu.prepend(box);
  const translate=fn=>{
    fn();
    new MutationObserver(fn).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  };
  if (preview) {
    const note=document.createElement('small');
    box.append(note);
    translate(()=>{note.textContent=lang('2.5.0 体验版 · 已内置全部作品和音乐','2.5.0 preview · All art and music included');});
    return;
  }
  box.innerHTML='<button id="save-copy" type="button" aria-describedby="save-hint"></button><small id="save-hint"></small>'+
    '<button type="button" id="check-copy" aria-describedby="check-hint"></button><small id="check-hint" class="update-status"></small>'+
    '<progress max="100" hidden></progress><span role="status" class="copy-live"></span>';
  const [save,hint,check,status,bar,live]=box.children;
  let install,reg,copy='idle',mode='idle',applying=false;
  let progress=null,download=null,requesting=false,pausing=false;
  const size=bytes=>bytes>=1e6?(bytes/1e6).toFixed(1)+' MB':Math.ceil(bytes/1000)+' KB';
  const resumable=()=>progress && (mode==='available'||mode==='offline');
  function failure(reason) {
    switch(reason){
      case 'paused':return lang('下载已暂停。已校验的文件会保留。','Paused. Verified files will be kept.');
      case 'partial':return lang('已保留上次下载的文件。','Previously downloaded files are available.');
      case 'quota':return lang('设备空间不足。请腾出空间后继续。','Free up storage on this device, then resume.');
      case 'storage':return lang('无法写入浏览器存储。请检查网站存储权限和剩余空间。','Check site storage permissions and available space.');
      case 'integrity':return lang('文件校验未通过，请稍后重试。','File verification failed. Try again later.');
      case 'unavailable':return lang('暂时无法获取文件，请稍后重试。','A file is unavailable. Try again later.');
      case 'timeout':return lang('操作超时，请重新尝试。','The request timed out. Please retry.');
      default:return lang('未能连接更新服务，请检查网络后重试。','Check your connection and try again.');
    }
  }
  function meter(bytes,total,retries) {
    const percent=total?Math.min(99,Math.floor(bytes*100/total)):0;
    bar.hidden=!total;
    bar.value=percent;
    const amounts=total?size(bytes)+' / '+size(total):'';
    const retry=retries?lang(' · 已重试 ',' · Retries ')+retries:'';
    return {percent,amounts:amounts+retry};
  }
  function show() {
    const saved=copy==='saved';
    const busy=copy==='busy';
    bar.hidden=true;
    bar.setAttribute('aria-label',lang('下载进度','Download progress'));
    save.hidden=hint.hidden=native;
    save.disabled=busy || (saved&&(!install||standalone)) || mode==='busy' || mode==='checking' || mode==='ready';
    save.textContent=busy?lang('正在准备…','Preparing…'):
      copy==='retry'?lang('继续保存','Resume download'):!saved?lang('保存离线版','Save for offline use'):
      !save.disabled?lang('安装到主屏幕','Install app'):lang('已保存到设备','Saved on device');
    hint.textContent=busy?lang('请保持页面打开。','Keep this page open.'):
      copy==='retry'?failure(download?.reason):
      saved?lang('作品与音乐可离线使用。','Art and music are available offline.'):
      !standalone && ios?lang('Safari 共享 → 添加到主屏幕。请从新图标打开后保存离线版。','In Safari, share and add to Home Screen. Save offline from the new icon.'):
      lang('含 10 组作品与配乐，建议使用无线网络。','All 10 series and scores. Wi-Fi recommended.');
    if (busy && download?.total) {
      const {bytes,length,done,total,retries,tight}=download;
      const {percent,amounts}=meter(bytes,length,retries);
      save.disabled=pausing;
      save.textContent=pausing?lang('正在暂停…','Pausing…'):lang('暂停保存','Pause download')+'　'+(length?percent+'%':done+' / '+total);
      hint.textContent=(amounts?amounts+' · ':'')+(tight?lang('剩余空间可能不足','Storage may be low'):hint.textContent);
    }
    const after=busy?hint:status;
    if (bar.previousElementSibling!==after) after.after(bar);
    check.disabled=requesting||applying||mode==='checking'||mode==='busy'||busy;
    check.textContent=applying?lang('正在切换…','Switching…'):
      mode==='ready'?lang('重新打开新版','Open update'):
      mode==='available'?lang('下载内容更新','Download update'):
      mode==='checking'?lang('正在检查…','Checking…'):
      mode==='busy'?lang('正在更新…','Updating…'):lang('检查更新','Check for updates');
    status.textContent=({
      current:lang('已是最新版本','Up to date'),
      offline:failure(progress?.reason),
      available:lang('有新内容，只下载变更的文件。','New edition. Only changed files will be downloaded.'),
      ready:lang('新版已就绪，可在浏览结束后切换。','Ready to switch when you finish browsing.'),
      busy:lang('请保持应用打开，当前版本仍可使用。','Keep this app open. You can continue browsing.')
    })[mode]||'';
    if (native && progress && (resumable()||mode==='busy')) {
      const {bytes,total,retries,paused}=progress;
      const {percent,amounts}=meter(bytes,total,retries);
      if (mode==='busy') {
        check.disabled=requesting||paused||bytes>=total;
        check.textContent=paused?lang('正在暂停…','Pausing…'):
          bytes>=total?lang('正在校验…','Verifying…'):lang('暂停下载','Pause')+'　'+percent+'%';
        if (amounts) status.textContent=amounts;
      } else {
        check.disabled=requesting;
        check.textContent=(bytes||paused||mode==='offline')?lang('继续下载','Resume'):lang('下载内容更新','Download update');
        status.textContent=(mode==='offline'?lang('下载中断，进度已保留。','Interrupted. Progress saved. '):'')+
          (total?(bytes?amounts:lang('需下载 ','Download ')+size(total)):lang('本地文件待校验','Ready to verify'));
        bar.hidden=!bytes;
      }
    } else if (!native && mode==='busy' && progress?.length) {
      const {percent}=meter(progress.bytes,progress.length,0);
      check.textContent+=' '+percent+'%';
    }
    const text=busy?lang('正在保存','Saving'):mode==='busy'?lang('正在更新','Updating'):
      mode==='offline'||mode==='ready'||mode==='current'||mode==='available'?status.textContent:hint.textContent;
    if (live.textContent!==text) live.textContent=text;
    document.getElementById('menu-open')?.classList.toggle('has-update',['available','ready'].includes(mode));
  }
  translate(show);
  if (native) {
    let timer;
    async function run(action) {
      if (requesting) return;
      clearTimeout(timer);
      requesting=true;
      check.disabled=true;
      const c=new AbortController();
      const timeout=setTimeout(()=>c.abort(),10000);
      try {
        const response=await fetch('/_edition?op='+action,{method:action==='status'?'GET':'POST',cache:'no-store',signal:c.signal});
        if (!response.ok) throw Error();
        const reply=await response.json();
        if (!['idle','checking','current','available','busy','ready','offline'].includes(reply.state)) throw Error();
        mode=reply.state;
        progress=Number.isFinite(reply.total)&&Number.isFinite(reply.bytes)?reply:null;
        if (mode==='ready' && action==='apply') {location.replace('/index.html'+location.search+location.hash);return;}
        if (['checking','busy'].includes(mode)) timer=setTimeout(()=>run('status'),1000);
      } catch {
        mode='offline';
        progress=null;
      } finally {requesting=false;clearTimeout(timeout);}
      show();
    }
    check.onclick=()=>run(mode==='ready'?'apply':mode==='busy'&&progress?'pause':mode==='available'||resumable()?'save':'check');
    // A preexisting download may have completed while the WebView was asleep.
    document.addEventListener('visibilitychange',()=>{
      if (!document.hidden && ['checking','busy'].includes(mode)) run('status');
    });
    run('check');
    return;
  }
  let timer,applyTimer;
  function interrupted(reason) {
    clearTimeout(timer);
    download={reason};copy='retry';pausing=false;show();
  }
  function watchdog() {
    clearTimeout(timer);
    timer=setTimeout(()=>interrupted('timeout'),155000);
  }
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;show();});
  window.addEventListener('appinstalled',()=>{install=null;show();});
  sw.addEventListener('message',e=>{
    if (e.data?.type==='atlas-upgrade') {
      progress=e.data;
      mode=progress.state==='retry'?'offline':'busy';
    } else if (e.data?.type==='atlas-copy') {
      if (copy==='busy' && (e.data.state==='idle'||e.data.reason==='partial')) return;
      clearTimeout(timer);
      download=e.data;
      copy=e.data.state;
      if (copy==='busy') watchdog();
      else pausing=false;
    } else return;
    show();
  });
  sw.addEventListener('controllerchange',()=>{
    if (applying) {clearTimeout(applyTimer);location.reload();return;}
    if (!reg?.waiting && mode==='ready') mode='current';
    if (copy!=='busy') sw.controller?.postMessage('status');
    show();
  });
  function watch(worker) {
    if (!worker||!sw.controller||!reg?.active) return;
    progress=null;
    mode='busy';show();
    worker.addEventListener('statechange',()=>{
      if (worker.state==='installed') mode='ready';
      if (worker.state==='redundant') mode='offline';
      show();
    });
  }
  async function setup(existing) {
    if (reg && (reg.active||reg.installing||reg.waiting)) return reg;
    reg=existing || await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
    reg.addEventListener('updatefound',()=>watch(reg.installing));
    if (reg.waiting && reg.active) mode='ready';
    else if (reg.installing) watch(reg.installing);
    if (copy!=='busy') reg.active?.postMessage('status');
    show();
    return reg;
  }
  save.onclick=async()=>{
    if (copy==='saved'&&install) {
      const prompt=install;install=null;show();
      try {await prompt.prompt();} catch {}
      return;
    }
    if (copy==='busy') {
      pausing=true;show();
      try {reg.active.postMessage('pause');} catch {interrupted('storage');}
      return;
    }
    copy='busy';download=null;watchdog();show();
    try {
      await setup();
      const active=await sw.ready;
      if (copy==='busy') active.active.postMessage('save');
    } catch (e) {interrupted(e.name==='SecurityError'?'storage':'network');}
  };
  check.onclick=async()=>{
    if (reg?.waiting && reg.active) {
      applying=true;show();
      applyTimer=setTimeout(()=>{applying=false;mode=reg.waiting?'ready':'offline';show();},12000);
      reg.waiting.postMessage('activate');return;
    }
    progress=null;
    mode='checking';show();
    try {
      const existing=!!reg?.active;
      await setup();
      // WebKit can expose the first install briefly as waiting. There is no
      // previous edition to switch from until an active controller exists.
      if (!existing) await sw.ready;
      else await reg.update();
      if (reg.waiting && reg.active && reg.waiting!==reg.active) mode='ready';
      else if (mode==='checking') mode='current';
    } catch {mode='offline';}
    show();
  };
  sw.getRegistration('./').then(existing=>{
    if (existing?.active && existing.scope===new URL('./',location.href).href) return setup(existing);
    if (standalone) return setup();
  }).catch(()=>{mode='offline';show();});
})();
