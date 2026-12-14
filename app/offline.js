'use strict';
(()=>{
  const native=location.hostname==='appassets.androidplatform.net';
  const sw=navigator.serviceWorker;
  const menu=document.querySelector('#menu .menu-end');
  const lang=(zh,en)=>document.documentElement.lang==='en'?en:zh;
  const standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
  if (!menu || (!native && (!sw || !isSecureContext))) return;
  // Preserve the visitor's mix across a restart after applying an update.
  for (const input of menu.querySelectorAll('input[type="range"]')) {
    if (!/^(sky-level|cue-level|mix-(music|ambient|bass|room))$/.test(input.id)) continue;
    const key='yx-volume-'+input.id;
    try {
      const level=localStorage.getItem(key);
      if (level!==null && /^(100|\d{1,2})$/.test(level)) {
        input.value=level;
        if (input.nextElementSibling?.tagName==='OUTPUT') input.nextElementSibling.textContent=input.value+'%';
      }
    } catch { /* Use the default mix when storage is restricted. */ }
    input.addEventListener('change',()=>{try {localStorage.setItem(key,input.value);} catch {}});
  }
  const box=document.createElement('section');
  box.className='device-copy';
  box.innerHTML='<button id="save-copy" type="button"></button><small role="status"></small><button type="button" id="check-copy"></button><small class="update-status" role="status"></small>';
  menu.prepend(box);
  const [save,hint,check,status]=box.children;
  let install,reg,copy='idle',n=0,total=0,mode='idle',applying=false;
  const show=()=>{
    const saved=copy==='saved';
    save.hidden=hint.hidden=native;
    save.disabled=copy==='busy'||(saved&&(!install||standalone));
    save.textContent=copy==='busy'?lang('正在保存','Saving')+' '+n+' / '+(total||'…'):
      copy==='retry'?lang('继续保存','Resume download'):!saved?lang('保存离线版','Save for offline use'):
      !save.disabled?lang('安装到主屏幕','Install app'):lang('已保存到设备','Saved on device');
    hint.textContent=copy==='busy'?lang('请保持页面打开','Keep this page open'):
      copy==='retry'?lang('请检查网络和设备空间，可继续保存。','Check your connection and storage. You can resume.'):
      saved?lang('作品与音乐可离线使用。','Art and music are available offline.'):
      !standalone && ios?lang('Safari 共享 → 添加到主屏幕。请从新图标打开后保存离线版。','In Safari, share and add to Home Screen. Save offline from the new icon.'):
      lang('全部作品与音乐，约 167 MB','All works and music · about 167 MB');
    check.disabled=mode==='checking'||mode==='busy'||copy==='busy';
    check.textContent=mode==='ready'?lang('重新打开新版','Open update'):
      mode==='available'?lang('下载内容更新','Download update'):
      mode==='checking'?lang('正在检查…','Checking…'):
      mode==='busy'?lang('正在更新…','Updating…'):lang('检查更新','Check for updates');
    status.textContent=({
      current:lang('已是最新版本','Up to date'),
      offline:lang('未能连接更新服务，请稍后再试。','Update unavailable. Try again later.'),
      available:lang('有新内容，只下载变更的文件。','New edition. Only changed files will be downloaded.'),
      ready:lang('新版已就绪，可在浏览结束后切换。','Ready to switch when you finish browsing.'),
      busy:lang('请保持应用打开，当前版本仍可使用。','Keep this app open. You can continue browsing.')
    })[mode]||'';
    document.getElementById('menu-open')?.classList.toggle('has-update',['available','ready'].includes(mode));
  };
  new MutationObserver(show).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  show();
  if (native) {
    let timer;
    async function run(action) {
      clearTimeout(timer);
      try {
        const response=await fetch('/_edition?op='+action,{method:action==='status'?'GET':'POST',cache:'no-store'});
        if (!response.ok) throw Error();
        mode=(await response.json()).state;
        if (mode==='ready' && action==='apply') {location.replace('/index.html');return;}
        if (['checking','busy'].includes(mode)) timer=setTimeout(()=>run('status'),1000);
      } catch {mode='offline';}
      show();
    }
    check.onclick=()=>run(mode==='ready'?'apply':mode==='available'?'save':'check');
    run('check');
    return;
  }
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;show();});
  window.addEventListener('appinstalled',()=>{install=null;show();});
  sw.addEventListener('message',e=>{
    if(e.data?.type!=='atlas-copy')return;
    if(copy==='busy' && e.data.state==='idle')return;
    ({state:copy,done:n,total}=e.data);
    show();
  });
  sw.addEventListener('controllerchange',()=>{if(applying)location.reload();});
  function watch(worker) {
    if(!worker||!sw.controller) return;
    mode='busy';show();
    worker.addEventListener('statechange',()=>{
      if(worker.state==='installed')mode='ready';
      if(worker.state==='redundant')mode='offline';
      show();
    });
  }
  async function setup(existing) {
    if (reg) return reg;
    reg=existing || await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
    reg.addEventListener('updatefound',()=>watch(reg.installing));
    if(reg.waiting)mode='ready';
    else if(reg.installing)watch(reg.installing);
    reg.active?.postMessage('status');
    show();
    return reg;
  }
  save.onclick=async()=>{
    if(copy==='saved'&&install){
      const prompt=install;install=null;show();
      try{await prompt.prompt();}catch{}return;
    }
    copy='busy';n=0;total=0;show();
    try {
      await setup();
      (await sw.ready).active.postMessage('save');
    } catch {copy='retry';show();}
  };
  check.onclick=async()=>{
    if (reg?.waiting) {applying=true;reg.waiting.postMessage('activate');return;}
    mode='checking';show();
    try {
      await setup();
      await reg.update();
      if(reg.waiting)mode='ready';
      else if(!reg.installing && mode==='checking')mode='current';
    } catch {mode='offline';}
    show();
  };
  // Start a worker after opting in, or when opened from the phone's home
  // screen. A first visit in a browser needs no worker or storage permission.
  sw.getRegistration('./').then(existing=>{
    if (existing?.active && existing.scope===new URL('./',location.href).href) return setup(existing);
    if (standalone) return setup();
  }).catch(()=>{mode='offline';show();});
})();
