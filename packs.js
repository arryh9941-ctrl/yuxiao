'use strict';
(() => {
  const api=YXRes, {items,works}=api.catalog;
  const en=()=>document.documentElement.lang==='en';
  const t=(zh,eng)=>en()?eng:zh;
  const $=s=>document.getElementById('yx-'+s);
  const element=(tag,cls,txt)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(txt)node.textContent=txt;
    return node;
  };
  const mb=b=>b<0?'—':b<1e6?(b?Math.ceil(b/1e3)+' KB':'0 MB'):b<1e9?(b/1e6).toFixed(1)+' MB':(b/1e9).toFixed(2)+' GB';
  const welcomeKey='yx-packs-welcome-260';
  const fmt=sec=>sec>59?Math.ceil(sec/60)+' '+t('分钟','min'):Math.ceil(sec)+' '+t('秒','s');
  const menu=document.querySelector('#more-menu .menu-end');
  for(const input of menu?.querySelectorAll('input[type="range"]')||[]){
    if(!/^(sky-level|cue-level|mix-(music|ambient|bass|room))$/.test(input.id))continue;
    const key='yx-volume-'+input.id;
    try{
      const level=localStorage.getItem(key);
      if(level!==null&&/^(100|\d{1,2})$/.test(level)){
        input.value=level;
        if(input.nextElementSibling?.tagName==='OUTPUT')input.nextElementSibling.textContent=level+'%';
      }
    }catch{}
    input.addEventListener('change',()=>{try{localStorage.setItem(key,input.value);}catch{}});
  }
  let welcome=false, drawLang, confirming='',action='',toast='',duration,elapsed,lastBytes,speed=0;
  const button=element('button');
  button.id='yx-manage';
  button.innerHTML='<svg class="orbit-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 14v5h16v-5M12 3v12m-5-5 5 5 5-5" stroke-linecap="round" stroke-linejoin="round"/></svg><span data-zh="资源管理" data-en="Downloads"></span><small></small>';
  menu?.prepend(button);
  const dialog=element('dialog');
  dialog.id='yx-storage';
  dialog.setAttribute('aria-labelledby','yx-title');
  document.body.append(dialog);
  const rows=[];
  const icon='M5 11v7h14v-7M12 3v11m-4-4 4 4 4-4';
  function words() {
    drawLang=en();
    rows.length=0;
    button.querySelector('span').textContent=t('资源管理','Downloads');
    dialog.innerHTML='<section id="yx-pane"><header><div class="yx-over">YUXIAO &nbsp; / &nbsp; 2.6.1</div>'+
      '<h2 id="yx-title"></h2><button type="button" id="yx-close" data-op="close" aria-label="'+t('关闭','Close')+'"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>'+
      '<div class="yx-body"><p id="yx-hint"></p><div class="yx-stats">'+
      '<div><span>'+t('还需下载','Remaining')+'</span><strong id="yx-missing">—</strong></div>'+
      '<div><span>'+t('本地资源','On device')+'</span><strong id="yx-local">—</strong></div>'+
      '<div><span>'+t('可用空间','Available')+'</span><strong id="yx-free">—</strong></div></div>'+
      '<p id="yx-network"></p><button type="button" id="yx-wifi" data-op="wifi" hidden>'+t('已连接 Wi-Fi，本次允许联网加载','Connected to Wi-Fi · Allow this session')+'</button>'+
      '<div id="yx-progress"><progress max="100" value="0"></progress><p id="yx-state" aria-live="polite"></p></div>'+
      '<button id="yx-full" data-op="all" class="yx-primary"></button>'+
      '<button id="yx-continue" data-op="close">'+t('跳过，直接进入展馆','Skip and enter')+'</button>'+
      '<div id="yx-more"><div class="yx-split"><button id="yx-check" data-op="check">'+t('检查更新','Check for updates')+'</button><button data-op="verify">'+t('检查资源完整性','Verify files')+'</button></div>'+
      '<div class="yx-split"><button id="yx-pause" data-op="pause"></button><button id="yx-cancel" data-op="cancel">'+t('取消任务','Cancel job')+'</button></div>'+
      '<p id="yx-feedback" role="status"></p><div id="yx-sets"></div><details><summary>'+t('按角色保存','Save by character')+'</summary><div id="yx-groups"></div></details>'+
      '<section id="yx-cache"><h3>'+t('自动缓存','Temporary cache')+'</h3>'+
      '<label>'+t('容量上限','Limit')+'<select id="yx-limit"><option value="300000000">300 MB</option><option value="500000000">500 MB</option><option value="1000000000">1 GB</option><option value="0">'+t('无限制','Unlimited')+'</option></select></label>'+
      '<p id="yx-protected"></p><div class="yx-split"><button data-op="clear">'+t('清理自动缓存','Clear cache')+'</button><button data-op="unpin">'+t('取消离线保留','Remove pins')+'</button></div></section>'+
      '<details><summary>'+t('下载诊断','Transfer details')+'</summary><p id="yx-diag"></p></details></div></div></section>';
    function row(parent,name,scope,id) {
      const item=element('button','yx-pack');
      item.dataset.op=scope;
      if(id)item.dataset.role=id;
      const files=Object.keys(items).filter(k=>id?items[k].group===id:items[k].kind===scope);
      if(!files.length)return;
      const label=element('span','',name),info=element('small');
      const glyph=element('i');
      glyph.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icon+'"/></svg>';
      item.append(label,info,glyph);$(parent).append(item);
      rows.push({files,item,info,glyph});
    }
    row('sets',t('动态影像','Motion pictures'),'video');
    row('sets',t('空间音频','Spatial audio'),'spatial');
    for(const w of works)row('groups',w.name[en()?1:0],'role',w.id);
    $('limit').onchange=()=>request('limit',{bytes:$('limit').value});
  }
  function message(s) {
    const errors={
      wifi:t('等待连接 Wi-Fi','Waiting for Wi-Fi'),storage:t('可用空间不足','Insufficient storage'),
      network:t('连接中断，已保留下载进度','Connection interrupted. Progress saved.'),
      integrity:t('文件校验未通过，请重试','Verification failed. Retry.'),
      preview:t('本地候选版，正式更新通道尚未开放','Local candidate. Update channel pending.'),
      version:t('请先更新应用程序','Please update the app first.'),
      unsupported:t('此环境不支持离线下载，请在安全连接中打开','Offline downloads require a secure browser.')
    };
    if(s.error)return errors[s.error]||t('未完成，请重试','Could not complete. Retry.');
    const states={
      waiting:errors.wifi,paused:t('下载已暂停','Paused'),checking:t('正在检查更新…','Checking for updates…'),
      available:t('有新内容可用','Content update available'),current:t('已是最新版本','Up to date'),
      updated:t('已就绪，重新打开即可使用','Ready to reopen'),verifying:t('正在校验…','Verifying…')
    };
    if(s.state==='busy'){
      const remain=Math.max(0,s.total-s.bytes);
      return [mb(s.bytes)+' / '+mb(s.total),speed>0?mb(speed)+'/s':'',speed>0&&remain?t('约 ','~')+fmt(remain/speed):''].filter(Boolean).join('  ·  ');
    }
    return states[s.state]||'';
  }
  function render() {
    const s=api.status();
    if(drawLang!==en())words();
    const busy=['busy','verifying','checking'].includes(s.state);
    const task=['paused','waiting','busy'].includes(s.state);
    const percent=s.total?Math.min(100,s.bytes/s.total*100):0;
    button.querySelector('small').textContent=task?Math.floor(percent)+'%':mb(s.used||0);
    if(!dialog.open)return;
    const ready=new Set(s.ready||[]),fixed=new Set(s.saved||[]);
    const missing=keys=>keys.reduce((sum,k)=>sum+(ready.has(k)?0:items[k].size),0);
    const all=Object.keys(items), bytes=missing(all), complete=all.every(k=>fixed.has(k)&&ready.has(k))&&(!api.web||s.shellReady);
    const now=performance.now();
    if(!elapsed||lastBytes>s.bytes||!task){speed=0;lastBytes=s.bytes;elapsed=now;}
    else if(now-elapsed>580){speed=(s.bytes-lastBytes)*1000/(now-elapsed);lastBytes=s.bytes;elapsed=now;}
    dialog.classList.toggle('yx-welcome',welcome);
    $('title').textContent=welcome?t('高清资源下载','Offline collection'):t('资源管理','Downloads');
    $('more').hidden=welcome;
    $('continue').hidden=!welcome;
    $('hint').textContent=welcome?t('保存全部高清影像、动态作品、场景和音乐，随时离线欣赏。也可先进入展馆，按需加载。','Save the full collection for offline viewing or enter now and load as you go.'):
      t('大文件仅在 Wi-Fi 下下载。已保存的作品可离线欣赏。','Large downloads use Wi-Fi only. Saved works are available offline.');
    $('network').textContent=s.embedded&&!bytes?t('已内置全部高清资源，可离线欣赏','Full collection included for offline viewing'):
      s.wifi?t('已连接  ·  可下载','Online  ·  Ready'):
      s.unknown?t('浏览器无法识别网络类型。请先确认已使用 Wi-Fi。','Your network is unknown. Confirm Wi-Fi before downloading.'):
      t('仅使用本地资源  ·  等待 Wi-Fi','Local files only  ·  Waiting for Wi-Fi');
    $('wifi').hidden=!s.unknown||s.wifi;
    $('missing').textContent=mb(bytes+Math.max(0,s.shellMissing||0));
    $('free').textContent=mb(s.free??-1);$('local').textContent=mb(s.used||0);
    $('state').textContent=message(s);$('state').hidden=!$('state').textContent;
    const meter=$('progress').querySelector('progress');meter.hidden=!task;meter.value=percent;
    $('full').textContent=task?t('继续浏览展馆','Continue exploring'):complete?t('已完整保存','Saved offline'):
      !bytes&&!api.web?t('保留全部离线资源','Keep all offline'):t('下载完整高清资源包','Download full collection');
    $('full').disabled=!!action||!task&&(complete||busy)||s.error==='unsupported';
    $('check').textContent=s.state==='available'?t('下载内容更新','Update collection'):
      s.state==='updated'?t('重新打开新版','Reopen'):t('检查更新','Check for updates');
    $('pause').hidden=$('cancel').hidden=!task;
    $('pause').textContent=s.state==='busy'?t('暂停下载','Pause'):t('继续下载','Resume');
    $('limit').value=String(s.limit??500000000);
    $('protected').textContent=s.embedded?t('安装包内置的资源始终可用，清理缓存和取消保留只影响后续下载。','Bundled files stay available. Clearing and unpinning apply to later downloads only.'):
      t('离线保留 ','Pinned ')+mb(s.pinned||0)+t('，独立于自动缓存。清理缓存会保留这些文件和个人设置。','. Cache limits and clearing do not affect pinned files or preferences.');
    $('feedback').textContent=toast;$('feedback').hidden=!toast;
    $('diag').textContent=t('内容版本 ','Revision ')+(s.revision||'—')+'\n'+(s.diag||t('暂无下载记录','No transfers yet'));
    for(const {files,item,info,glyph} of rows){
      const size=missing(files),saved=files.every(k=>fixed.has(k)&&ready.has(k));
      item.disabled=saved||busy||!!action||task;
      info.textContent=saved?t('已保存','Saved'):size?mb(size):t('保留','Pin');
      glyph.hidden=saved;
    }
    for(const node of $('more').querySelectorAll('.yx-split button:not(#yx-pause):not(#yx-cancel),select'))node.disabled=!!action||busy||task;
  }
  function seen(){try{localStorage.setItem(welcomeKey,'1');}catch{}}
  function close(){seen();dialog.close();}
  function show(first=false) {
    welcome=first;toast='';confirming='';
    if(!dialog.open){dialog.showModal();dialog.scrollTop=0;requestAnimationFrame(()=>dialog.scrollTop=0);}
    render();api.refresh();
  }
  async function request(op,props={}) {
    action=op;toast='';render();
    const r=await api.send(op,props);
    action='';lastBytes=0;elapsed=0;
    if(r.state==='idle'&&!r.error)toast=t('操作已完成','Done');
    render();
  }
  dialog.addEventListener('click',async event=>{
    const btn=event.target.closest('button');
    if(!btn||btn.disabled)return;
    const op=btn.dataset.op,state=api.status().state;
    if(op==='close'||op==='all'&&['busy','paused','waiting'].includes(state))return close();
    if(action)return;
    if(['clear','unpin'].includes(op)&&confirming!==op){
      confirming=op;toast=op==='clear'?t('再次点击清理未固定的缓存','Tap again to clear unpinned files.'):t('再次点击取消所有保留，文件会转入自动缓存','Tap again to move all saved files to cache.');
      clearTimeout(duration);duration=setTimeout(()=>{confirming='';toast='';render();},5500);
      render();$('feedback').scrollIntoView({block:'nearest'});return;
    }
    confirming='';clearTimeout(duration);
    if(['role','all','video','spatial'].includes(op)){
      seen();welcome=false;
      await request('save',{scope:op,...(btn.dataset.role?{id:btn.dataset.role}:{})});
      dialog.scrollTop=0;
      requestAnimationFrame(()=>{dialog.scrollTop=0; $('close').focus({preventScroll:true});});
    }else if(op==='check'&&state==='updated')location.reload();
    else if(op==='check'&&state==='available')await request('apply');
    else if(op==='pause'&&state!=='busy')await request('resume');
    else if(op==='wifi'){
      await request('wifi');
      if(document.querySelector('#viewer[open]')&&api.status().wifi)close();
    }else await request(op);
  });
  dialog.addEventListener('close',()=>{if(welcome)seen();welcome=false;});
  for(const name of ['keydown','pointerdown','pointerup','wheel'])dialog.addEventListener(name,e=>e.stopPropagation());
  window.addEventListener('yx-packs',render);
  window.addEventListener('yx-open',()=>show(false));
  button.onclick=()=>show(false);
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  words();render();
  let first=true;
  try {first=!localStorage.getItem(welcomeKey);} catch {first=false;}
  if(first&&menu&&(!api.web||matchMedia('(display-mode: standalone)').matches||window.navigator.standalone)){
    const welcomeWhenReady=()=>{
      if(document.body.classList.contains('loading')&&performance.now()<8000)return setTimeout(welcomeWhenReady,120);
      if(!document.querySelector('dialog[open]'))show(true);
    };
    setTimeout(()=>{if(api.status().embedded)seen();else welcomeWhenReady();},250);
  }
})();

