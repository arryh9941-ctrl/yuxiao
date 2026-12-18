'use strict';
const YXRes=(()=>{
  const web=document.documentElement.dataset.platform==='web';
  const catalog=(()=>{
    // On first visit the inline signed snapshot is ready before any network.
    // Only an installed local handler can supply a replacement catalog.
    if(!web) {
      try {
        const req=new XMLHttpRequest();
        req.open('GET','atlas/catalog.json',false);
        req.send();
        if(req.status===200){
          const data=JSON.parse(req.responseText);
          if(data.schema===2 && data.works?.length && data.items && data.films)return data;
        }
      } catch {}
    }
    return /*YX_CURRENT*/ {"schema":2,"works":[{"landing":{"region":["墨西哥","Mexico"],"place":["梅斯卡尔蒂坦岛","Mexcaltitán Island"]},"culture":"mexica","weather":{"kind":"rain","rgb":[105,182,196]},"score":["雨落石阶","Rain on Stone"],"hd":[[14993,6380],[14993,6380]],"id":4,"name":["特拉洛克","Tlaloc"],"credit":false,"lat":21.90567,"lon":-105.47496,"frames":["14055-01","14055-02"],"text":["阿兹特克神话中的雨神、水神与风暴之神，其名意为“来自土地”，掌管降雨、干旱及自然灾害，在第三太阳纪元统治世界，是阿兹特克文明的核心信仰对象之一。","Tlaloc, the Aztec god of rain, water and storms, bears a name meaning “from the earth.” He governs rainfall, drought and natural disasters. A central figure in Aztec religion, he ruled the world during the Third Sun."],"origin":{"kind":"symbolic","place":["墨西哥 · 梅斯卡尔蒂坦岛","Mexcaltitán, Mexico"]},"motion":true},{"landing":{"region":["埃及","Egypt"],"place":["帝王谷","Valley of the Kings"]},"culture":"nile","weather":{"kind":"sand","rgb":[233,181,103]},"score":["风过金城","Wind over Gold"],"hd":[[14993,6380]],"id":8,"name":["图坦卡蒙","Tutankhamun"],"credit":false,"lat":25.74029,"lon":32.6013,"frames":["14056-03"],"text":["古埃及新王国时期第十八王朝的第十二位法老","The twelfth pharaoh of the Eighteenth Dynasty during the New Kingdom of ancient Egypt"],"origin":{"kind":"site","place":["埃及 · 帝王谷 KV62","KV62, Valley of the Kings, Egypt"]},"motion":true},{"landing":{"region":["美索不达米亚","Mesopotamia"],"place":["冥界","The Underworld"]},"culture":"sumer","weather":{"kind":"wisp","rgb":[147,211,231]},"score":["七门之下","Beneath the Seventh Gate"],"hd":[[14993,6380],[9588,4080],[9588,4080]],"id":7,"name":["埃列什基伽勒","Ereshkigal"],"credit":false,"lat":30.816944,"lon":45.995833,"frames":["14056-02","0007-02","0007-03"],"breakAfter":"。","text":["美索不达米亚的土著神。冥界的女主人，死与亡灵的支配者。","A goddess native to Mesopotamia. Mistress of the underworld, she rules over death and the spirits of the dead."],"motion":false},{"landing":{"region":["希腊","Greece"],"place":["克里特岛","Crete"]},"culture":"hellas","weather":{"kind":"ember","rgb":[255,120,59]},"score":["逆潮者","Against the Tide"],"hd":[[14993,6380]],"id":5,"name":["凯尼斯","Caenis"],"credit":false,"lat":35.1667,"lon":25,"frames":["14055-03"],"text":["希腊神话中登场的战士与僭主。作为阿耳戈船英雄之一，与众多英雄共同展开了冒险。","A warrior and tyrant in Greek mythology. As one of the Argonauts, Caenis sailed aboard the Argo alongside many other heroes."]},{"culture":"arthur","weather":{"kind":"snow","rgb":[208,228,248]},"score":["白夜未熄","Daylight Within"],"hd":[[9588,4080],[9588,4080],[9588,4080],[9588,4080],[9588,4080]],"landing":{"region":["南极洲","Antarctica"],"place":["内陆冰原","Antarctic Plateau"]},"id":1,"name":["玛修·基列莱特","Mash Kyrielight"],"credit":false,"lat":-77.316944,"lon":39.703333,"origin":{"kind":"region","place":["南极洲 · 南极内陆冰原","Antarctic Plateau, Antarctica"]},"region":false,"altitude":0.592156862745098,"frames":["14054-01","0001-02","0001-03","0001-04","0001-05"],"text":["迦勒底局成员——玛修·基列莱特，与从者附体融合后的模样。被称为亚从者。","This is Mash Kyrielight, a member of Chaldea, after fusing with a Servant. In this form, she is known as a Demi-Servant."],"motion":false},{"culture":"rome","weather":{"kind":"gold","rgb":[255,208,116]},"score":["杯中之兽·暗宴","The Private Banquet"],"landing":{"region":["死海","Dead Sea"],"place":["所多玛","Sodom"]},"hd":[[9588,4080]],"id":6,"name":["所多玛之兽／德拉科","Sodom’s Beast / Draco"],"credit":false,"lat":31.09215,"lon":35.38278,"frames":["14056-01"],"text":["由“堕落”之理而生之物。\n据说在一个时代中繁荣到抵达了巅峰境地的都市走向腐坏之时，她就会为了品味那份恶性而现身。\n其名为索多玛之兽。","A being born of the principle of “Depravity.”\nIt is said that when the most prosperous city of an age begins to decay, she appears to savor its wickedness.\nHer name is the Beast of Sodom."]},{"culture":"lorraine","weather":{"kind":"dawn","rgb":[255,226,175]},"score":["残垣祷歌","A Prayer at the Broken Wall"],"landing":{"region":["法国","France"],"place":["卢瓦尔河谷","Loire Valley"]},"hd":[[9400,4000],[9400,4000],[9588,4080],[9400,4000],[9400,4000]],"id":9,"name":["贞德","Jeanne d’Arc"],"credit":false,"lat":47.90246,"lon":1.90384,"frames":["14057-01","14057-02","0009-03","0009-04","0009-05"],"text":["将奥尔良从百年战争中解放出来的法国女英雄。天主教圣女。\n作为被圣杯战争本身所召唤的英灵，有着正确管理圣杯战争的职责。","The French heroine who liberated Orléans during the Hundred Years’ War. A saint of the Catholic Church.\nAs a Heroic Spirit summoned by the Holy Grail War itself, she is charged with ensuring that the war is conducted according to its rules."],"motion":false},{"culture":"arthur","weather":{"kind":"shade","rgb":[174,188,221]},"score":["城下之誓","Oath Before the Walls"],"landing":{"region":["法国","France"],"place":["卡姆兰","Camlann"]},"hd":[[9400,4000]],"id":10,"name":["贝德维尔","Bedivere"],"credit":false,"lat":48.07005,"lon":-2.17236,"frames":["14057-03"],"text":["侍奉亚瑟王的骑士中的一人。最初的圆桌骑士成员，担任宫廷的执事，照看王的日常生活。\n同时也是见证了王的终末的一人。","One of the knights who served King Arthur. A founding member of the Knights of the Round Table, he served as steward of the court and attended to the king’s daily needs.\nHe was also among those who witnessed the king’s final moments."]},{"id":11,"name":["迦摩","Kama"],"text":["迦摩提婆，是印度神话中的爱神。原本是男性神。以似曾相识的某位少女作为凭依之躯现界。据说这与少女原本的特异性，以及同样身为拟似从者的另一个女神的存在有关。传说其拥有用甘蔗做成的弓与用鲜花装饰的箭，能唤醒被射中之人的情欲。","Kamadeva is the god of love in Indian mythology. Originally a male deity, Kama manifests in the body of a strangely familiar girl. It is said that this has something to do with the girl’s unusual nature and the presence of another goddess who is also a Pseudo-Servant. According to legend, Kama carries a bow of sugarcane and arrows adorned with flowers that awaken desire in anyone they strike."],"lat":26.31972,"lon":91.74083,"origin":{"kind":"region","place":["印度阿萨姆邦 · 马丹卡姆德夫遗址","Madan Kamdev, Assam, India"]},"credit":false,"frames":["0011-01"],"landing":{"region":["印度","India"],"place":["马丹卡姆德夫","Madan Kamdev"]},"sizes":[[4700,2000]],"hd":[[9588,4080]],"motion":true,"culture":"assam","weather":{"kind":"dawn","rgb":[244,208,197]},"altitude":0.011764705882352941,"score":["莲间一息","A Breath Among Lotuses"]},{"id":12,"name":["莫德雷德","Mordred"],"text":["莫德雷德是圆桌骑士的成员之一、也是亚瑟王的嫡子。\n同时也是在剑栏之丘将亚瑟王杀死——为传说画上句点的叛逆之骑士。","Mordred is a Knight of the Round Table and King Arthur’s legitimate son.\nOn the Hill of Camlann, the Knight of Treachery slew Arthur and brought the legend to a close."],"lat":50.6386,"lon":-4.6753,"origin":{"kind":"region","place":["英国康沃尔 · 卡梅尔河畔","River Camel, Cornwall, England"]},"credit":false,"frames":["0012-01"],"landing":{"region":["英国 · 康沃尔","Cornwall, England"],"place":["卡梅尔河畔","River Camel"]},"sizes":[[4700,2000]],"hd":[[9400,4000]],"score":["王不曾唤我","The King Never Called My Name"],"culture":"arthur","weather":{"kind":"dust","rgb":[231,208,178]},"altitude":0.023529411764705882},{"id":13,"name":["阿尔托莉雅·潘德拉贡","Altria Pendragon"],"text":["在不列颠的传说里，亚瑟王曾召集各地的王侯，在卡尔利昂共度圣灵降临节。","In Arthurian legend, kings and princes gathered at Caerleon for the feast of Pentecost."],"lat":51.6081,"lon":-2.957,"origin":{"kind":"region","place":["英国威尔士 · 卡尔利昂","Caerleon, Wales, UK"]},"credit":false,"frames":["0013-01","0013-02"],"landing":{"region":["英国 · 威尔士","Wales, UK"],"place":["卡尔利昂","Caerleon"]},"sizes":[[4700,2000],[4700,2000]],"hd":[[9400,4000],[9400,4000]],"score":["风替我加冕","Crowned by the Wind"],"culture":"arthur","weather":{"kind":"dust","rgb":[240,222,185]},"altitude":0.00392156862745098}],"films":["0001-02","0001-03","0001-04","0001-05","0007-02","0007-03","0009-03","0009-04","0009-05","0011-01","0012-01","0013-01","0013-02","14054-01","14055-01","14055-02","14055-03","14056-01","14056-02","14056-03","14057-01","14057-02","14057-03"],"items":{"atlas/live-0001-02.mp4":{"size":10213308,"kind":"video","group":1},"atlas/live-0001-03.mp4":{"size":9650878,"kind":"video","group":1},"atlas/live-0001-04.mp4":{"size":6999331,"kind":"video","group":1},"atlas/live-0001-05.mp4":{"size":10360241,"kind":"video","group":1},"atlas/live-0007-02.mp4":{"size":5605484,"kind":"video","group":7},"atlas/live-0007-03.mp4":{"size":7034882,"kind":"video","group":7},"atlas/live-0009-03.mp4":{"size":4303854,"kind":"video","group":9},"atlas/live-0009-04.mp4":{"size":3475332,"kind":"video","group":9},"atlas/live-0009-05.mp4":{"size":3947597,"kind":"video","group":9},"atlas/live-0011-01.mp4":{"size":3939095,"kind":"video","group":11},"atlas/live-0012-01.mp4":{"size":3774671,"kind":"video","group":12},"atlas/live-0013-01.mp4":{"size":3850500,"kind":"video","group":13},"atlas/live-0013-02.mp4":{"size":2821006,"kind":"video","group":13},"atlas/live-14054-01.mp4":{"size":8638596,"kind":"video","group":1},"atlas/live-14055-01.mp4":{"size":4599564,"kind":"video","group":4},"atlas/live-14055-02.mp4":{"size":6903237,"kind":"video","group":4},"atlas/live-14055-03.mp4":{"size":3792299,"kind":"video","group":5},"atlas/live-14056-01.mp4":{"size":4655433,"kind":"video","group":6},"atlas/live-14056-02.mp4":{"size":5377204,"kind":"video","group":7},"atlas/live-14056-03.mp4":{"size":5877348,"kind":"video","group":8},"atlas/live-14057-01.mp4":{"size":2885400,"kind":"video","group":9},"atlas/live-14057-02.mp4":{"size":5036832,"kind":"video","group":9},"atlas/live-14057-03.mp4":{"size":3140679,"kind":"video","group":10},"atlas/region-10.js":{"size":975084,"kind":"scene","group":10},"atlas/region-11.js":{"size":2161652,"kind":"scene","group":11},"atlas/region-12.js":{"size":763942,"kind":"scene","group":12},"atlas/region-13.js":{"size":833865,"kind":"scene","group":13},"atlas/region-4.js":{"size":911507,"kind":"scene","group":4},"atlas/region-5.js":{"size":995396,"kind":"scene","group":5},"atlas/region-6.js":{"size":1168827,"kind":"scene","group":6},"atlas/region-7.js":{"size":1252853,"kind":"scene","group":7},"atlas/region-8.js":{"size":878238,"kind":"scene","group":8},"atlas/region-9.js":{"size":1141818,"kind":"scene","group":9},"atlas/score-1.mp3":{"size":3202604,"kind":"music","group":1},"atlas/score-10.mp3":{"size":3202604,"kind":"music","group":10},"atlas/score-11.mp3":{"size":3202604,"kind":"music","group":11},"atlas/score-12.mp3":{"size":2881964,"kind":"music","group":12},"atlas/score-13.mp3":{"size":2881964,"kind":"music","group":13},"atlas/score-4.mp3":{"size":2722604,"kind":"music","group":4},"atlas/score-5.mp3":{"size":3202604,"kind":"music","group":5},"atlas/score-6.mp3":{"size":3202604,"kind":"music","group":6},"atlas/score-7.mp3":{"size":3202604,"kind":"music","group":7},"atlas/score-8.mp3":{"size":2722604,"kind":"music","group":8},"atlas/score-9.mp3":{"size":3202604,"kind":"music","group":9},"atlas/spatial-1-air.mp3":{"size":1281068,"kind":"spatial","group":1},"atlas/spatial-1-bass.mp3":{"size":1601324,"kind":"spatial","group":1},"atlas/spatial-1-bed.mp3":{"size":2241836,"kind":"spatial","group":1},"atlas/spatial-1-focus.mp3":{"size":1281068,"kind":"spatial","group":1},"atlas/spatial-1-rest.mp3":{"size":2241836,"kind":"spatial","group":1},"atlas/spatial-1-room.flac":{"size":188304,"kind":"spatial","group":1},"atlas/spatial-10-air.mp3":{"size":1281068,"kind":"spatial","group":10},"atlas/spatial-10-bass.mp3":{"size":1601324,"kind":"spatial","group":10},"atlas/spatial-10-bed.mp3":{"size":2241836,"kind":"spatial","group":10},"atlas/spatial-10-focus.mp3":{"size":1281068,"kind":"spatial","group":10},"atlas/spatial-10-rest.mp3":{"size":2241836,"kind":"spatial","group":10},"atlas/spatial-10-room.flac":{"size":176010,"kind":"spatial","group":10},"atlas/spatial-11-air.mp3":{"size":1281068,"kind":"spatial","group":11},"atlas/spatial-11-bass.mp3":{"size":1601324,"kind":"spatial","group":11},"atlas/spatial-11-bed.mp3":{"size":2241836,"kind":"spatial","group":11},"atlas/spatial-11-focus.mp3":{"size":1281068,"kind":"spatial","group":11},"atlas/spatial-11-rest.mp3":{"size":2241836,"kind":"spatial","group":11},"atlas/spatial-11-room.flac":{"size":158950,"kind":"spatial","group":11},"atlas/spatial-12-air.mp3":{"size":1152812,"kind":"spatial","group":12},"atlas/spatial-12-bass.mp3":{"size":1441004,"kind":"spatial","group":12},"atlas/spatial-12-bed.mp3":{"size":2017388,"kind":"spatial","group":12},"atlas/spatial-12-focus.mp3":{"size":1152812,"kind":"spatial","group":12},"atlas/spatial-12-rest.mp3":{"size":2017388,"kind":"spatial","group":12},"atlas/spatial-12-room.flac":{"size":112723,"kind":"spatial","group":12},"atlas/spatial-13-air.mp3":{"size":1152812,"kind":"spatial","group":13},"atlas/spatial-13-bass.mp3":{"size":1441004,"kind":"spatial","group":13},"atlas/spatial-13-bed.mp3":{"size":2017388,"kind":"spatial","group":13},"atlas/spatial-13-focus.mp3":{"size":1152812,"kind":"spatial","group":13},"atlas/spatial-13-rest.mp3":{"size":2017388,"kind":"spatial","group":13},"atlas/spatial-13-room.flac":{"size":112712,"kind":"spatial","group":13},"atlas/spatial-4-air.mp3":{"size":1089068,"kind":"spatial","group":4},"atlas/spatial-4-bass.mp3":{"size":1361324,"kind":"spatial","group":4},"atlas/spatial-4-bed.mp3":{"size":1905836,"kind":"spatial","group":4},"atlas/spatial-4-focus.mp3":{"size":1089068,"kind":"spatial","group":4},"atlas/spatial-4-rest.mp3":{"size":1905836,"kind":"spatial","group":4},"atlas/spatial-4-room.flac":{"size":112649,"kind":"spatial","group":4},"atlas/spatial-5-air.mp3":{"size":1281068,"kind":"spatial","group":5},"atlas/spatial-5-bass.mp3":{"size":1601324,"kind":"spatial","group":5},"atlas/spatial-5-bed.mp3":{"size":2241836,"kind":"spatial","group":5},"atlas/spatial-5-focus.mp3":{"size":1281068,"kind":"spatial","group":5},"atlas/spatial-5-rest.mp3":{"size":2241836,"kind":"spatial","group":5},"atlas/spatial-5-room.flac":{"size":140653,"kind":"spatial","group":5},"atlas/spatial-6-air.mp3":{"size":1281068,"kind":"spatial","group":6},"atlas/spatial-6-bass.mp3":{"size":1601324,"kind":"spatial","group":6},"atlas/spatial-6-bed.mp3":{"size":2241836,"kind":"spatial","group":6},"atlas/spatial-6-focus.mp3":{"size":1281068,"kind":"spatial","group":6},"atlas/spatial-6-rest.mp3":{"size":2241836,"kind":"spatial","group":6},"atlas/spatial-6-room.flac":{"size":190165,"kind":"spatial","group":6},"atlas/spatial-7-air.mp3":{"size":1281068,"kind":"spatial","group":7},"atlas/spatial-7-bass.mp3":{"size":1601324,"kind":"spatial","group":7},"atlas/spatial-7-bed.mp3":{"size":2241836,"kind":"spatial","group":7},"atlas/spatial-7-focus.mp3":{"size":1281068,"kind":"spatial","group":7},"atlas/spatial-7-rest.mp3":{"size":2241836,"kind":"spatial","group":7},"atlas/spatial-7-room.flac":{"size":241306,"kind":"spatial","group":7},"atlas/spatial-8-air.mp3":{"size":1089068,"kind":"spatial","group":8},"atlas/spatial-8-bass.mp3":{"size":1361324,"kind":"spatial","group":8},"atlas/spatial-8-bed.mp3":{"size":1905836,"kind":"spatial","group":8},"atlas/spatial-8-focus.mp3":{"size":1089068,"kind":"spatial","group":8},"atlas/spatial-8-rest.mp3":{"size":1905836,"kind":"spatial","group":8},"atlas/spatial-8-room.flac":{"size":146259,"kind":"spatial","group":8},"atlas/spatial-9-air.mp3":{"size":1281068,"kind":"spatial","group":9},"atlas/spatial-9-bass.mp3":{"size":1601324,"kind":"spatial","group":9},"atlas/spatial-9-bed.mp3":{"size":2241836,"kind":"spatial","group":9},"atlas/spatial-9-focus.mp3":{"size":1281068,"kind":"spatial","group":9},"atlas/spatial-9-rest.mp3":{"size":2241836,"kind":"spatial","group":9},"atlas/spatial-9-room.flac":{"size":301714,"kind":"spatial","group":9},"images/plate-0001-02.webp":{"size":1133128,"kind":"plate","group":1},"images/plate-0001-03.webp":{"size":1461436,"kind":"plate","group":1},"images/plate-0001-04.webp":{"size":1287684,"kind":"plate","group":1},"images/plate-0001-05.webp":{"size":1213952,"kind":"plate","group":1},"images/plate-0007-02.webp":{"size":1187880,"kind":"plate","group":7},"images/plate-0007-03.webp":{"size":2561838,"kind":"plate","group":7},"images/plate-0009-03.webp":{"size":1200084,"kind":"plate","group":9},"images/plate-0009-04.webp":{"size":884040,"kind":"plate","group":9},"images/plate-0009-05.webp":{"size":989100,"kind":"plate","group":9},"images/plate-0011-01.webp":{"size":1295076,"kind":"plate","group":11},"images/plate-0012-01.webp":{"size":1448642,"kind":"plate","group":12},"images/plate-0013-01.webp":{"size":3173168,"kind":"plate","group":13},"images/plate-0013-02.webp":{"size":1003164,"kind":"plate","group":13},"images/plate-14054-01.webp":{"size":2007006,"kind":"plate","group":1},"images/plate-14055-01.webp":{"size":1639656,"kind":"plate","group":4},"images/plate-14055-02.webp":{"size":1007416,"kind":"plate","group":4},"images/plate-14055-03.webp":{"size":1026704,"kind":"plate","group":5},"images/plate-14056-01.webp":{"size":1790330,"kind":"plate","group":6},"images/plate-14056-02.webp":{"size":1468112,"kind":"plate","group":7},"images/plate-14056-03.webp":{"size":2178564,"kind":"plate","group":8},"images/plate-14057-01.webp":{"size":1017266,"kind":"plate","group":9},"images/plate-14057-02.webp":{"size":1451878,"kind":"plate","group":9},"images/plate-14057-03.webp":{"size":1225422,"kind":"plate","group":10}}};
  })();
  let current={free:-1,limit:500000000,ready:[],saved:[],used:0,pinned:0,state:'idle',wifi:false};
  let seen=0,poll,run,nonce=0,last=0;
  let found=new Set(),terrainJob;
  const interactive=()=>!document.hidden;
  const timer=()=>performance.now();
  const call=async(op,params={})=>{
    if(web) {
      if(!window.yxBrowser)throw Error('unsupported');
      return window.yxBrowser(op,params);
    }
    const req=await fetch('_packs?'+new URLSearchParams({op,...params}),{method:op==='status'?'GET':'POST',cache:'no-store'});
    if(!req.ok)throw Error('network');
    return req.json();
  };
  function update(result) {
    if(!result || typeof result.wifi!=='boolean')return;
    const newlyAvailable=!current.wifi && result.wifi;
    const more=result.ready?.length>found.size;
    current={...current,error:'',...result};
    found=new Set(current.ready);
    last=timer();seen++;
    window.dispatchEvent(new Event('yx-packs'));
    if(newlyAvailable||more)window.dispatchEvent(new Event('yx-ready'));
  }
  async function send(op='status',params={}) {
    if (op==='status'&&run)return run;
    const id=++nonce;
    const work=call(op,params).then(result=>{if(id===nonce)update(result);return current;}).catch(e=>{
      if(id===nonce)update({...current,wifi:false,state:'error',error:e.message==='unsupported'?'unsupported':'network'});
      return current;
    }).finally(()=>{if(run===work)run=null;});
    run=work;
    return work;
  }
  function can(path){
    if(web&&navigator.connection?.type==='cellular')return found.has(path);
    return !!current.wifi || found.has(path) || (!web && !(path in catalog.items));
  }
  async function allow(path) {
    if(!seen||timer()-last>1000||run)await send();
    return can(path);
  }
  function coreAllowed(){return !web||current.wifi||current.offline===true||current.shellReady===true;}
  let nearby;
  function adjacent(src) {
    clearTimeout(nearby);
    const keys=Object.keys(catalog.items), id=catalog.items[src]?.group;
    const group=catalog.works.find(w=>w.id===id);
    if(!group)return;
    const start=group.frames.findIndex(k=>src==='images/plate-'+k+'.webp');
    if(start<0||start+1>=group.frames.length)return;
    const path='images/plate-'+group.frames[start+1]+'.webp';
    if(!keys.includes(path))return;
    nearby=setTimeout(()=>{
      if(!interactive()||!current.wifi||found.has(path)||navigator.connection?.saveData||
        !document.querySelector('#viewer[open]')||current.state==='busy')return;
      void call('get',{path,low:'1'}).catch(()=>{});
    },4500);
  }
  async function terrain(key) {
    terrainJob?.abort();
    const job=terrainJob=new AbortController();
    const path='atlas/'+key+'.js';
    if(catalog.items[path]?.kind!=='scene'||!await allow(path))throw Error('Waiting for region');
    const r=await fetch(path,{signal:job.signal,priority:'low'});
    if(!r.ok)throw Error('No region');
    const envelope=(await r.text()).match(/^\/\/[^\n]+\nwindow\.atlasTexture\("(region-\d+)", (\{[^\n]+\})\);\s*$/);
    if(!envelope||envelope[1]!==key)throw Error('Invalid region');
    const data=JSON.parse(envelope[2]);
    if(!['day','water','relief'].every(k=>data[k]?.startsWith('data:image/')))throw Error('Missing terrain');
    return data;
  }
  function refresh(){
    clearTimeout(poll);
    if(interactive())void send();
    poll=setTimeout(refresh,document.getElementById('yx-storage')?.open?850:6500);
  }
  function start(){
    if(web && document.body.classList.contains('loading') && timer()<9000)return setTimeout(start,100);
    refresh();
  }
  window.addEventListener('yx-network',refresh);
  window.addEventListener('yx-browser-ready',refresh);
  document.addEventListener('visibilitychange',refresh);
  document.addEventListener('DOMContentLoaded',start);
  return {catalog,send,can,allow,coreAllowed,adjacent,terrain,web,refresh,
    unknown:()=>current.unknown&&!current.wifi,
    status:()=>current,open:()=>window.dispatchEvent(new Event('yx-open'))};
})();


;
"use strict";const atlasBudget=(()=>{const t=matchMedia("(pointer:coarse)").matches||innerWidth<=760||navigator.connection?.saveData,j=[];let le=0,Ue=0,Ie=0;function H(){clearTimeout(Ie);const W=Ue-performance.now();if(W>0){Ie=setTimeout(H,W+5);return}for(;j.length&&le<2;){const{load:k,resolve:fe,reject:nt}=j.shift();le++,Promise.resolve().then(k).then(fe,nt).finally(()=>{le--,H()})}}return{mobile:t,reserve(W){t&&(Ue=performance.now()+W,H())},run(W,k){return t?new Promise((fe,nt)=>{j.push({rank:W,load:k,resolve:fe,reject:nt}),j.sort((C,me)=>C.rank-me.rank),H()}):k()}}})();window.Immersion=(()=>{const t=document.documentElement,j={built:0,reused:0,failed:0,uploaded:0,bytes:0,good:0};let le=0,Ue=0;function Ie(X=0){le++,Ue=Math.max(Ue,performance.now()+X)}for(const X of["pageshow","resize","orientationchange"])window.addEventListener(X,()=>Ie());document.addEventListener("visibilitychange",()=>Ie());function H(){let X,ze;return(ve,Ve)=>{const qe=ze===Ve.age;if(ze=Ve.age,!qe||performance.now()<Ue)return X=null,!1;const Ke=JSON.stringify([le,ve,Ve]);return Ke===X?(j.savedFrames=(j.savedFrames||0)+1,!0):(X=Ke,!1)}}let W="unknown",k=null;function fe(X,ze,ve,Ve,qe){[X,ze,ve,Ve].forEach((Ke,x)=>{const Te=Math.ceil(Ke/(devicePixelRatio||1))+"px",O="--native-"+["left","top","right","bottom"][x];t.style.getPropertyValue(O)!==Te&&t.style.setProperty(O,Te)}),qe!==W&&(W=qe,t.dataset.output=W,k?.adjust(),window.dispatchEvent(new Event("atlas-output")))}function nt(X,ze,ve){const Ve=X.createBiquadFilter(),qe=X.createBiquadFilter(),Ke=X.createGain();Ve.type="lowshelf",Ve.frequency.value=135,qe.type="peaking",qe.frequency.value=1850,qe.Q.value=.72,Ve.gain.value=qe.gain.value=0,ze.connect(Ve).connect(qe).connect(Ke).connect(ve);const x={};function Te(){const O=W==="speaker",Be=X.currentTime,R=O?.105:.009,q=(D,Z)=>D.setTargetAtTime(O?Z:0,Be,R),u=(D,Z)=>D.gain.setTargetAtTime(O?Math.pow(10,Z/20):1,Be,R);q(Ve.gain,-2.6),q(qe.gain,.8),u(Ke,4.6);for(const{node:D,db:Z}of Object.values(x))u(D,Z)}k={adjust:Te,bands:x,ctx:X},Te()}function C(X,ze,ve,Ve){if(!k||X!==k.ctx)return ze;if(!k.bands[ve]){const qe=X.createGain();qe.connect(ze),k.bands[ve]={node:qe,db:Ve},k.adjust()}return k.bands[ve].node}const me=(navigator.deviceMemory||4)<4||(navigator.hardwareConcurrency||6)<=4;let rt=me?2:0,ct=!1,m=0,I=0,T=0,Ne=0,M=0;function b(X,ze,ve){const Ve=performance.now(),qe=ze==="visit"||ze==="back";if(qe!==ct&&(ct=qe,I=T=j.good=0,Ne=Ve,qe?m=rt:M=Ve+400),qe&&X<350){const Ke=X>(rt>=2?42:24);I=Ke?I+1:Math.max(0,I-1),T=X<20?T+1:0,I>=4&&Ve-Ne>230&&rt<3?(m=++rt,I=T=0,Ne=Ve):T>35&&Ve-Ne>800&&rt===1&&(m=--rt,T=0,Ne=Ve),!me&&rt>=2&&X<36&&!Ke&&++j.good>45&&Ve-Ne>1350?(rt--,j.good=0,Ne=Ve):Ke&&(j.good=0)}else!qe&&m&&Ve>=M&&(m--,M=Ve+355);ve.quality=m,ve.renderScale=[1,.87,.75,.64][m],j.quality=m}function xe(){return rt>=2?29:14}function $(X){window.requestIdleCallback?requestIdleCallback(X,{timeout:260}):setTimeout(X,24)}function re(X,ze,ve,Ve,qe){const Ke=(me?11:21)*1048576;let x,Te,O=0,Be=null,R=!1,q,u=!1;function D(G){X.deleteBuffer(G.vbo),X.deleteBuffer(G.ibo),X.deleteVertexArray(G.vao)}function Z(G,B=X.canvas.dataset.landmark){const V=B&&G&&B!==G;let se=0,Oe=0;for(const[ne,ce]of[...ze].reverse())ne!==G&&ne!==B&&(V||Oe>=(me?1:2)||se+ce.bytes>Ke)?(D(ce),ze.delete(ne)):(se+=ce.bytes,Oe++);j.bytes=se}function de(){Te&&D(Te),Te=null,clearTimeout(q),O++}function ye(){j.failed++,de(),x?.terminate(),x=null,R=!0}function Ge(G){const{id:B,seq:V,v:se,i:Oe,outline:ne,bounds:ce,walkways:Ze,rig:we}=G.data;if(u=!1,X.isContextLost())return;if(V!==O||B!==Be){Re();return}if(clearTimeout(q),ze.has(String(B)))return;if(!se||!Oe||!ne||!ce||!Ze||(B===10||B===11)&&!we)return ye();j.built++;const Ee=X.createVertexArray(),N=X.createBuffer(),ge=X.createBuffer();X.bindVertexArray(Ee),X.bindBuffer(X.ARRAY_BUFFER,N),X.bufferData(X.ARRAY_BUFFER,se.byteLength,we?X.DYNAMIC_DRAW:X.STATIC_DRAW),X.bindBuffer(X.ELEMENT_ARRAY_BUFFER,ge),X.bufferData(X.ELEMENT_ARRAY_BUFFER,Oe.byteLength,X.STATIC_DRAW);for(let ue=0;ue<2;ue++)X.enableVertexAttribArray(ue),X.vertexAttribPointer(ue,4,X.FLOAT,!1,32,ue*16);X.bindVertexArray(null),Te={vao:Ee,vbo:N,ibo:ge,bytes:se.byteLength+Oe.byteLength};const Pe=[[X.ARRAY_BUFFER,N,se],[X.ELEMENT_ARRAY_BUFFER,ge,Oe]];let lt=0;function Ae(){if(V!==O||X.isContextLost())return;if(ze.has(String(B)))return de();const[ue,Ye,Fe]=Pe[0];X.bindVertexArray(Ee),X.bindBuffer(ue,Ye);const Le=Math.min(Fe.length,lt+262144);if(X.bufferSubData(ue,lt*4,Fe.subarray(lt,Le)),X.bindVertexArray(null),lt=Le,Le===Fe.length&&(Pe.shift(),lt=0),Pe.length){requestAnimationFrame(Ae);return}const je=Ve(B).flatMap(_=>[_>>16,_>>8&255,_&255].map(vt=>vt/255));ve.set(String(B),ne);const Qe=qe(B,se,Oe,Ze,we);ze.set(String(B),{...Te,count:Oe.length,paint:je,move:Qe,hit:{key:String(B),v:se,i:Oe,bounds:ce,walkways:Ze}}),Te=null,j.uploaded++,Z(String(B))}requestAnimationFrame(Ae)}function v(){if(!(x||R))try{x=new Worker("atlas/scene-worker.js?v=c5708ab62bc4"),x.onmessage=Ge,x.onerror=()=>ye()}catch{ye()}}X.canvas.addEventListener("webglcontextlost",()=>{R=!0,x?.terminate(),x=Te=null,O++,clearTimeout(q),ze.clear()},{once:!0}),$(v);function Re(){!x||u||!Be||ze.has(String(Be))||(u=!0,x.postMessage({id:Be,seq:O}))}function be(G){if(Be===G||R||(de(),Be=G,!G))return;const B=String(G),V=ze.get(B);if(V){ze.delete(B),ze.set(B,V),j.reused++;return}const se=O;Promise.resolve().then(()=>{O!==se||R||ze.has(B)||(v(),x&&(Re(),q=setTimeout(ye,3e3)))})}return{request:be,prune:Z,waiting:G=>Be===G&&!R&&!ze.has(String(G))}}return{device:fe,mix:nt,bus:C,stats:j,adapt:b,step:xe,idle:$,meshes:re,invalidate:Ie,frameCache:H,get route(){return W},get speaker(){return W==="speaker"}}})(),(()=>{const t=matchMedia("(prefers-reduced-motion: reduce)"),j=()=>document.body.classList.contains("still")||t.matches,le='button:not(.pin),a[href],summary,select,input[type="range"]',Ue=new WeakMap;function Ie(W){if(j()||!W?.animate||W.disabled||W.closest("[inert],[hidden]"))return;Ue.get(W)?.cancel();const k=W.clientWidth<72,fe=W.animate([{scale:k?".91":".977",opacity:.79},{scale:k?"1.035":"1.007",opacity:1,offset:.63},{scale:"1",opacity:1}],{duration:240,easing:"cubic-bezier(.21,.75,.32,1)"});Ue.set(W,fe)}let H;if(document.addEventListener("pointerdown",W=>{const k=W.target.closest(le);H=W.isPrimary&&k&&W.button===0?{el:k,id:W.pointerId,x:W.clientX,y:W.clientY}:null},{passive:!0,capture:!0}),document.addEventListener("pointercancel",()=>{H=null},!0),document.addEventListener("pointerup",W=>{const k=H;H=null,!(!k||W.pointerId!==k.id||Math.hypot(W.clientX-k.x,W.clientY-k.y)>8||!k.el.contains(W.target))&&Ie(k.el)},{passive:!0,capture:!0}),document.addEventListener("keydown",W=>{(W.key==="Enter"||W.key===" ")&&!W.repeat&&Ie(W.target.closest(le))},!0),document.body.classList.contains("portfolio"))try{sessionStorage.getItem("yx-still")==="1"&&document.body.classList.add("still")}catch{}})();const AtlasPaper=(()=>{const t=H=>(H=Math.max(0,Math.min(H,1)),H*H*(3-2*H)),j=["none","knight","mantle","rain","pool","flier","wyrm","serpent","nearOrb","orbsEast","orbsWest","sunOrb","subject","flag"],le=`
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
}`,Ue=`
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
}`;class Ie{constructor(W){if(this.canvas=W,this.textures=new Map,!(this.gl=W.getContext("webgl",{alpha:!1,depth:!1,stencil:!1,antialias:!1,preserveDrawingBuffer:!1}))){this.ctx=W.getContext("2d",{alpha:!1});return}W.addEventListener("webglcontextlost",fe=>fe.preventDefault()),W.addEventListener("webglcontextrestored",()=>{this.textures.clear(),this.init(),this.restore?.()}),this.init()}init(){const W=this.gl,k=W.createProgram();for(const[ct,m]of[[W.VERTEX_SHADER,le],[W.FRAGMENT_SHADER,Ue]]){const I=W.createShader(ct);if(W.shaderSource(I,m),W.compileShader(I),!W.getShaderParameter(I,W.COMPILE_STATUS))throw Error(W.getShaderInfoLog(I));W.attachShader(k,I),W.deleteShader(I)}if(W.linkProgram(k),!W.getProgramParameter(k,W.LINK_STATUS))throw Error(W.getProgramInfoLog(k));W.useProgram(k),this.u=Object.fromEntries(["crop","rect","offset","t","kind","farShift","flow","intact","fieldTex","sceneKind","gaze"].map(ct=>[ct,W.getUniformLocation(k,ct)]));const fe=[],nt=[],C=88,me=96;for(let ct=0;ct<=me;ct++)for(let m=0;m<=C;m++)if(fe.push(m/C,ct/me),m&&ct){const I=ct*(C+1)+m;nt.push(I-C-2,I-C-1,I-1,I-1,I-C-1,I)}this.count=nt.length,W.bindBuffer(W.ARRAY_BUFFER,W.createBuffer()),W.bufferData(W.ARRAY_BUFFER,new Float32Array(fe),W.STATIC_DRAW),W.bindBuffer(W.ELEMENT_ARRAY_BUFFER,W.createBuffer()),W.bufferData(W.ELEMENT_ARRAY_BUFFER,new Uint16Array(nt),W.STATIC_DRAW);const rt=W.getAttribLocation(k,"uv");W.enableVertexAttribArray(rt),W.vertexAttribPointer(rt,2,W.FLOAT,!1,0,0),W.pixelStorei(W.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),W.enable(W.BLEND),W.blendFunc(W.ONE,W.ONE_MINUS_SRC_ALPHA),W.clearColor(.022,.028,.034,1)}texture(W){const k=this.gl;if(this.textures.has(W)){k.bindTexture(k.TEXTURE_2D,this.textures.get(W));return}const fe=k.createTexture();this.textures.set(W,fe),k.bindTexture(k.TEXTURE_2D,fe),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_WRAP_S,k.CLAMP_TO_EDGE),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_WRAP_T,k.CLAMP_TO_EDGE),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_MIN_FILTER,k.LINEAR),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_MAG_FILTER,k.LINEAR),k.texImage2D(k.TEXTURE_2D,0,k.RGBA,k.RGBA,k.UNSIGNED_BYTE,W)}clear(){for(const W of this.textures.values())this.gl.deleteTexture(W);this.textures.clear(),this.field=null}paint(W,k,fe){const{gl:nt,u:C,ctx:me,canvas:rt}=this;if(nt){if(nt.isContextLost())return;nt.viewport(0,0,rt.width,rt.height),nt.clear(nt.COLOR_BUFFER_BIT),nt.uniform4f(C.rect,k.x/rt.width,k.y/rt.height,k.w/rt.width,k.h/rt.height),nt.uniform4fv(C.flow,this.flow||[-1,-1,1,1]),nt.uniform1f(C.t,fe),nt.uniform2fv(C.farShift,W[0].delta),nt.uniform1i(C.intact,this.field?1:0),nt.uniform1i(C.fieldTex,this.field?1:0),this.field&&(nt.activeTexture(nt.TEXTURE1),this.texture(this.field),nt.activeTexture(nt.TEXTURE0),nt.uniform1f(C.sceneKind,this.sceneKind),nt.uniform2fv(C.gaze,this.gaze))}else me.setTransform(rt.width/rt.width,0,0,rt.height/rt.height,0,0),me.fillStyle="#060709",me.fillRect(0,0,rt.width,rt.height);for(const ct of W){const{img:m,box:I,name:T,delta:Ne}=ct,M=j.indexOf(T);if(nt)this.texture(m),nt.uniform4fv(C.crop,I),nt.uniform2fv(C.offset,Ne),nt.uniform1f(C.kind,M),nt.drawElements(nt.TRIANGLES,this.count,nt.UNSIGNED_SHORT,0);else{const b=M>=8&&M<12?Math.sin(1.55*fe+M)*.012:0,xe=k.x+(I[0]+Ne[0])*k.w,$=k.y+(I[1]+Ne[1]+b)*k.h,re=I[2]*k.w,X=I[3]*k.h;if(M===2)for(let ve=0;ve<120;ve++){const Ve=Math.sin(fe*2.16-11*ve/120)*t((ve/120-.5)*2)*.012;me.drawImage(m,ve*m.width/120,0,m.width/120,m.height,xe+ve*re/120,$+Ve*X,re/120+.65,X)}else me.drawImage(m,xe,$,re,X)}}}}return Ie})(),AtlasMotion=(()=>{const t=document.documentElement.dataset.exhibition==="preview",j={"14055-01":9,"14055-02":10},le=matchMedia("(prefers-reduced-motion: reduce)"),Ue=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4||navigator.connection?.saveData,Ie=()=>Ue||Math.min(innerWidth,innerHeight)<770&&matchMedia("(pointer: coarse)").matches,H=(M,b)=>b===!0||Array.isArray(b)&&b.includes(M)?"atlas/motion-"+M+(Ie()?"-small":"")+".js":null;function W(M){return new Promise((b,xe)=>{const $=document.createElement("script");$.src=M,$.onload=$.onerror=()=>{const re=$.scene;$.remove(),delete $.scene,re?b(re):xe(new Error("No animation"))},document.head.append($)})}const k={pool:"#9af6f8",rain:"#b2dcff",wisp:"#65cdff",ember:"#ff944c",sand:"#fff1ad",snow:"#e2f2ff",gold:"#ffd686",dawn:"#fff5c9",shade:"#d7e8ff"},fe=M=>M-Math.floor(M);function nt(M){const b=document.createElement("canvas");b.width=M.width,b.height=M.height;const xe=b.getContext("2d");xe.drawImage(M,0,0);const $=xe.getImageData(0,0,b.width,b.height);for(let re=0;re<$.data.length;re+=4)$.data[re+3]=$.data[re+1];return xe.putImageData($,0,0),b}function C(M,b,xe,$,re){M.strokeStyle="#d4fff8",M.lineWidth=Math.max(.7,b/1900);for(let ze=0;ze<9;ze++){const ve=fe(ze*.618+$*(.26+.037*(ze%3))),Ve=b*(.297+.337*fe(.37+ze*.739)),qe=xe*(.856+.131*fe(.26+ze*.33));M.globalAlpha=.44*Math.sin(Math.PI*ve)*(1-ve),M.beginPath(),M.ellipse(Ve,qe,b*(.002+.061*ve),xe*(.001+.018*ve),0,0,Math.PI*2),M.stroke()}const X=[[.161,.181,.035],[.317,.427,.05],[.688,.212,.034],[.611,.414,.031],[.212,.727,.151],[.74,.865,.179],[.666,.628,.043],[.074,.548,.032]];for(const[ze,[ve,Ve,qe]]of X.entries()){const Ke=.97*$+3.91*ze,x=4.23+.77*Math.sin(Ke),Te=qe*xe,O=.5+.5*Math.cos(Ke),Be=ve*b,R=Ve*xe+.045*Te*Math.sin(.89*Ke);re(Be+Te*.91*Math.cos(x),R+Te*.91*Math.sin(x),Te*.48,.19+.36*O),M.globalAlpha=.2+.37*O,M.beginPath(),M.arc(Be,R,Te*.91,x-.21,x+.16),M.stroke()}for(let ze=0;ze<28;ze++){const ve=fe(.051*$+ze*.417);re(b*fe(ze*.618+.013*Math.sin($+ze)),xe*(.923-ve*.81),b*(.0018+.0014*(ze%3)),.48*Math.sin(Math.PI*ve))}}function me(M,b,xe,$,re){const X=b<1400?110:205;M.strokeStyle="#badaff";for(let ve=0;ve<X;ve++){const Ve=fe(.754877*ve),qe=.51+1.36*Ve*Ve,Ke=fe($*qe+.683*ve),x=.064+.021*Math.sin($*.79+ve*.074),Te=b*fe(.019+.618034*ve-x*Ke),O=xe*Ke,Be=xe*(.012+.064*Ve*Ve);M.lineWidth=Math.max(.5,b*(21e-5+59e-5*Ve*Ve)),M.globalAlpha=(.075+.29*Ve*Ve)*Math.sin(Math.PI*Ke),M.beginPath(),M.moveTo(Te,O),M.lineTo(Te+x*Be*2.35,O-Be),M.stroke()}for(let ve=0;ve<22;ve++){const Ve=fe(1.1*$+.73*ve),qe=b*(.21+.588*fe(ve*.628)),Ke=xe*(.735+.244*fe(ve*.382));re(qe+b*.005*Ve,Ke-xe*.046*Ve*(1-Ve),b*.0021,.42*Math.sin(Math.PI*Ve))}const ze=.5+.28*Math.sin($*1.37)+.18*Math.sin($*2.68+.94);re(.371*b,.639*xe,.061*b,.28*ze),re(.615*b,.56*xe,.093*b,.32*ze),re((.74+.034*Math.sin(.36*$))*b,.52*xe,.29*b,.047+.022*ze)}function rt(M,b,xe,$,re){const{width:X,height:ze}=M.canvas,{weather:ve,lights:Ve=[]}=b;M.clearRect(0,0,X,ze),M.globalCompositeOperation="lighter";const qe=k[ve]||"#fff4da",Ke=(Te,O,Be,R)=>{const q=M.createRadialGradient(Te,O,0,Te,O,Be);q.addColorStop(0,qe),q.addColorStop(1,qe+"00"),M.globalAlpha=R,M.fillStyle=q,M.fillRect(Te-Be,O-Be,2*Be,2*Be)};b.study===9?C(M,X,ze,xe,Ke):b.study===10?me(M,X,ze,xe,Ke):x();function x(){if(Ve.forEach(([R,q,u],D)=>{const Z=.55+.25*Math.sin(2*xe+D)+.2*Math.sin(xe*3.47+D*2);if(Ke((R+$*.002)*X,(q+re*.002)*ze,X*u,(ve==="wisp"?.23:.117)*Z),ve==="wisp"||ve==="ember")for(let de=0;de<5;de++){const ye=fe(xe*.61+de*.2+D*.27);Ke(X*(R+.004*Math.sin(xe*4+de)),ze*(q-.051*ye),(.016-.011*ye)*X,.14*Math.sin(Math.PI*ye))}}),ve==="wisp")for(let R=0;R<4;R++)Ke(X*fe(xe*.013+R*.29)-X*.1,ze*(.9+.09*Math.sin(R+xe*.39)),X*.17,.045);ve==="rain"&&Ke(X*.51,ze*.47,X*.42,.09*Math.pow(Math.max(0,Math.sin(xe*.71)),90));const Te=ve==="rain",O=ve==="snow",Be=ve==="ember"||ve==="wisp";M.fillStyle=M.strokeStyle=qe,M.lineWidth=Math.max(1,X/2400);for(let R=0;R<(Te?165:O?69:34);R++){const q=.24+.76*fe(R*.754877),u=fe(R*.381967+xe*q*(Te?1.42:O?.108:Be?.13:.038)),D=X*fe(.13+R*.618033+$*q*.012+(Te?-.122*u:Math.sin(xe*.67+R)*.019+xe*.019*q)),Z=ze*((Be?1-u:u)+re*q*.009);M.globalAlpha=Math.sin(Math.PI*u)*q*(Te?.35:.48),M.beginPath(),Te?(M.moveTo(D,Z),M.lineTo(D+.003*X*q,Z-.03*ze*q),M.stroke()):ve==="pool"&&R<8?(M.ellipse(D,ze*(.87+.105*q),X*.045*u,ze*.014*u,0,0,2*Math.PI),M.stroke()):(M.arc(D,Z,Math.max(.7,q*X*(O?.0016:.001)),0,2*Math.PI),M.fill())}}b.shield&&(M.globalAlpha=1,M.globalCompositeOperation="destination-out",M.drawImage(b.shield,0,0,X,ze))}function ct(M,b=M){const xe=Ee=>document.createElement(Ee),$=xe("canvas"),re=xe("canvas"),X=xe("div"),ze=xe("button"),ve=xe("button"),Ve=re.getContext("2d");let qe,Ke,x,Te=0,O=!1,Be,R,q=0,u=0,D=0,Z=0,de=0,ye=0,Ge=!1,v=!1,Re=!1,be=!1,G=!1;X.className="motion-bar",$.className=re.className="motion-plane",ze.type=ve.type="button",X.append(ze,ve),b.append(X);const B=()=>{cancelAnimationFrame(R),q=0},V=()=>!x||v||Re||document.hidden;function se(){Te++,B(),clearTimeout(Be),Ke=x=null,O=!1,qe?.clear(),$.remove(),re.remove(),X.hidden=!0}se();function Oe(){const Ee=$.width,N=$.height;if(Ke.shield){const ge=Ke.strength;qe.gaze=[.008*ge*(D+.38*Math.sin(u*.49)),.012*ge*(Z+.29*Math.cos(u*.62))]}for(const ge of Ke.layers){const Pe=ge.depth;ge.delta=[.0042*Pe*(D+.32*Math.sin(u*.53)),.0055*Pe*(Z+.25*Math.cos(u*.72))]}qe.paint(Ke.layers,{x:0,y:0,w:Ee,h:N},u),rt(Ve,Ke,u,D,Z)}function ne(Ee){if(!Ke||V()||Ge||(R=requestAnimationFrame(ne),q&&Ee-q<(Ke.study&&!Ie()?15:30)))return;const N=q?Math.min(.08,(Ee-q)/1e3):0;q=Ee,u+=N;const ge=1-Math.exp(-5*N);D+=(de-D)*ge,Z+=(ye-Z)*ge,Oe()}async function ce(Ee){if(!(Ee!==Te||V()||O||Ke)){O=!0;try{const N=await W(x);if(Ee!==Te||(await Promise.all(N.layers.map(async Pe=>{Pe.img=new Image,Pe.img.src=Pe.src,delete Pe.src,await Pe.img.decode()})),Ee!==Te))return;if(qe||(qe=new AtlasPaper($)),N.field){const Pe=new Image;if(Pe.src=N.field,await Pe.decode(),Ee!==Te)return;delete N.field,N.shield=nt(Pe),qe.field=Pe;const lt=/motion-(\d+-\d+)(?:-small)?\.js$/.exec(x)?.[1];N.study=t&&j[lt],$.dataset.study=N.study?lt:"",qe.sceneKind=N.study||["dust","pool","rain","wisp","ember","snow","gold","dawn","shade"].indexOf(N.weather)}const ge=N.layers[0].img;if(qe.gl&&ge.width>qe.gl.getParameter(qe.gl.MAX_TEXTURE_SIZE))throw Error("Texture limit");$.width=ge.width,$.height=ge.height,re.width=Math.min(1880,ge.width),re.height=Math.round(re.width/2.35),qe.flow=N.flow,Ke=N,O=!1,qe.restore=()=>{Ke&&Oe()},M.append($,re),Oe(),Ze()}catch(N){Ee===Te&&(console.warn("Static frame",N.message),se())}}}function Ze(){if(B(),!x)return;X.hidden=Re;const Ee=V();$.hidden=re.hidden=Ee,ze.hidden=v,ze.textContent=Ge?be?"Resume":"继续动态":be?"Pause":"暂停动态",ve.textContent=v?be?"Animate":"开启动效":be?"Original":"静态原作",!Ee&&!Ke&&!O&&(clearTimeout(Be),Be=setTimeout(()=>ce(Te),105)),!Ee&&Ke&&!Ge&&(R=requestAnimationFrame(ne))}ze.onclick=()=>{Ge=!Ge,Ze()},ve.onclick=()=>{v=!v,Ze()},M.addEventListener("pointermove",we,{passive:!0}),M.addEventListener("pointerdown",we,{passive:!0});function we(Ee){if(!Ke||V())return;const N=M.getBoundingClientRect(),ge=Pe=>Math.max(-1,Math.min(1,Pe));de=ge((Ee.clientX-N.left)/N.width*2-1),ye=ge((Ee.clientY-N.top)/N.height*2-1)}return M.addEventListener("pointerleave",()=>{de=ye=0}),document.addEventListener("visibilitychange",Ze),le.addEventListener?.("change",()=>{v=G=le.matches,Ze()}),{close:se,zoom(Ee){Re!==Ee&&(Re=Ee,Ze())},open(Ee,N=!1,ge=le.matches){se(),Ee&&(ge!==G&&(v=G=ge),ge&&(v=!0),x=Ee,be=N,Re=!1,D=Z=de=ye=u=0,Ze())}}}function m(M,b,xe){const $=new Map;let re=1,X=0,ze=0,ve,Ve;function qe(x,Te=0,O=0){if(!ve)return;const Be=Math.min(6,Math.max(1,x)),R=(q,u)=>Math.sign(q)*Math.min(Math.abs(q),Math.max(0,u/2));X=R(Te+(X-Te)*Be/re,ve.offsetWidth*Be-M.clientWidth),ze=R(O+(ze-O)*Be/re,ve.offsetHeight*Be-M.clientHeight),re=Be,ve.style.transform="translate("+X+"px,"+ze+"px) scale("+re+")",b.zoom(re>1),M.classList.toggle("zoomed",re>1),xe.textContent=re>1?"−":"＋",xe.setAttribute("aria-label",re>1?Ve?"Fit":"适应画面":Ve?"Zoom":"放大")}function Ke(){const[x,Te=x]=$.values(),O=M.getBoundingClientRect();return[(x.clientX+Te.clientX-O.left-O.right)/2,(x.clientY+Te.clientY-O.top-O.bottom)/2,Math.max(1,Math.hypot(x.clientX-Te.clientX,x.clientY-Te.clientY))]}M.addEventListener("pointerdown",x=>{$.set(x.pointerId,x),M.setPointerCapture(x.pointerId)}),M.addEventListener("pointermove",x=>{if(!$.has(x.pointerId))return;const Te=Ke();$.set(x.pointerId,x);const O=Ke();X+=O[0]-Te[0],ze+=O[1]-Te[1],qe(re*O[2]/Te[2],O[0],O[1])});for(const x of["pointerup","pointercancel","lostpointercapture"])M.addEventListener(x,Te=>$.delete(Te.pointerId));return M.addEventListener("wheel",x=>{x.preventDefault();const Te=M.getBoundingClientRect();qe(re*Math.exp(-x.deltaY*.0016),x.clientX-Te.left-Te.width/2,x.clientY-Te.top-Te.height/2)},{passive:!1}),xe.onclick=M.ondblclick=()=>qe(re>1?1:2.5),window.addEventListener("resize",()=>qe(1)),{zoomed:()=>re>1,reset(x,Te){$.clear(),ve=x,Ve=Te,X=ze=0,qe(1)}}}const I=new Set(YXRes.catalog.films);function T(M,b){return I.has(M)?{key:M,path:"atlas/live-"+M+".mp4"}:H(M,b)}function Ne(M,b=M){const xe=ct(M,b),$=document.createElement("div"),re=document.createElement("button"),X=document.createElement("button"),ze=document.createElement("span");$.className="motion-bar live-art",$.hidden=!0,$.setAttribute("role","group"),ze.setAttribute("role","status"),re.type=X.type="button",$.append(re,X,ze),b.append($);let ve,Ve,qe,Ke,x,Te,O=!1,Be=!1,R=!1,q=!1,u=0,D=!1,Z=!1;const de=()=>ve&&O&&!Be&&!document.hidden&&b.open,ye=()=>"yx-live-art:"+ve.key,Ge=(ne,ce)=>R?ce:ne;function v(){ve&&($.hidden=Be,re.setAttribute("aria-pressed",String(!O)),X.setAttribute("aria-pressed",String(O)),$.setAttribute("aria-label",Ge("作品显示方式","Artwork display")),re.textContent=Ge("静态","Still"),X.textContent=Ge("动态","Motion"),ze.textContent=D?YXRes.unknown()?Ge("确认 Wi-Fi","Confirm Wi-Fi"):Ge("等待 Wi-Fi","Waiting for Wi-Fi"):q?Ge("播放失败，可重试","Tap to retry"):"",ze.hidden=!q&&!D,ze.classList.toggle("confirm-link",D&&YXRes.unknown()),ze.onclick=D&&YXRes.unknown()?()=>YXRes.open():null)}function Re(){if(++u,clearTimeout(x),clearTimeout(Te),qe?.abort(),qe=null,Ve){const ne=Ve;Ve=null,ne.onplaying=ne.onerror=null,ne.pause(),ne.removeAttribute("src"),ne.load(),ne.remove()}Ke&&URL.revokeObjectURL(Ke),Ke=null}function be(ne){ne!==u||!ve||(Re(),q=!0,O=!1,v())}function G(ne){!de()||ne!==u||!Ve?.getAttribute("src")||Ve.play().catch(ce=>{de()&&ce.name!=="AbortError"&&be(ne)})}async function B(ne){if(!de()||ne!==u||Ve)return;const ce=ve.path,Ze=await YXRes.allow(ce);if(!de()||ne!==u||Ve)return;if(!Ze){D=!0,O=!1,v();return}D=!1;const we=document.createElement("video");Ve=we,we.playsInline=we.loop=we.muted=we.defaultMuted=!0,we.setAttribute("muted",""),we.disablePictureInPicture=!0,we.setAttribute("aria-hidden","true"),we.className="motion-plane live-film",we.hidden=!0,we.onerror=()=>{if(!(ne!==u||!de())){if(Z)return be(ne);Z=!0,Re(),V(!0)}},we.onplaying=()=>{ne!==u||!de()||(clearTimeout(Te),we.hidden=!1)},M.append(we),Te=setTimeout(()=>{de()&&we.hidden&&be(ne)},45e3);try{if(Z){qe=new AbortController;const Ee=await fetch(ve.path,{signal:qe.signal});if(!Ee.ok)throw new Error("Local film unavailable");const N=await Ee.blob();if(ne!==u)return;Ke=URL.createObjectURL(N.slice(0,N.size,"video/mp4")),we.src=Ke}else we.src=ve.path;G(ne)}catch{be(ne)}}function V(ne=!1){if(clearTimeout(x),!ve)return;if(v(),!O){Re();return}if(!de()){Ve&&(Ve.hidden=!0,Ve.pause());return}if(Ve){G(u);return}const ce=u;ne?B(ce):x=setTimeout(()=>B(ce),95)}function se(ne){if(ve){if(D=!1,Z=!1,ne&&ve&&YXRes.unknown()&&!YXRes.can(ve.path)){try{localStorage.setItem(ye(),"1")}catch{}D=!0,O=!1,v(),YXRes.open();return}O=ne,q=!1;try{localStorage.setItem(ye(),ne?"1":"0")}catch{}V(!0)}}re.onclick=()=>se(!1),X.onclick=()=>se(!0),document.addEventListener("visibilitychange",()=>V()),window.addEventListener("yx-ready",()=>{D&&ve&&YXRes.can(ve.path)&&(D=!1,O=!0,V())}),window.addEventListener("pageshow",()=>V()),window.addEventListener("pagehide",Re),le.addEventListener?.("change",ne=>{ve&&ne.matches&&(O=!1,V())});function Oe(){Re(),ve=null,$.hidden=!0,xe.close()}return{close:Oe,zoom(ne){if(!ve)return xe.zoom(ne);ne!==Be&&(Be=ne,V())},open(ne,ce=!1,Ze=le.matches){if(Oe(),!ne?.key)return xe.open(ne,ce,Ze);ve=ne,R=ce,Z=D=q=Be=!1;let we=null;try{we=localStorage.getItem(ye())}catch{}O=!Ze&&we!=="0",V(),b.open||queueMicrotask(()=>V())}}}return{create:Ne,packURL:T,compact:Ie,lens:m,exhibition:t}})(),atlasWorks=YXRes.catalog.works,frameNotes=new Map([["14054-01",[54,"雪原上低头的银发少女","A silver-haired figure on a snowfield"]],["14055-01",[51,"水面上的人物与遗迹间的羽蛇","A feathered serpent in sunlit ruins"]],["14055-02",[51,"细雨与闪电中的神庙","Rain and lightning at the temple"]],["14055-03",[60,"古老石阶上的红色披风","A red cape on ancient steps"]],["14056-01",[50,"金色宝藏中举起酒杯的红衣人","A crowned figure in red raising a golden cup"]],["14056-02",[50,"蓝焰照亮的夜色与拱门","Blue flames lighting a gateway at night"]],["14056-03",[50,"披着白色斗篷的人俯瞰沙漠城邦","A white cloak overlooking a desert city"]],["14057-01",[49,"在银色队列间回眸","A glance back among ranks of silver"]],["14057-02",[54,"晨光里的城墙与骑队","Horse riders and city walls in morning light"]],["14057-03",[50,"从人群缝隙间望向战场","A view of the field through a crowd"]]]);function describeFrame(t,j,le){const Ue=frameNotes.get(t.frames[j])?.[1+le]||t.descriptions?.[j]?.[le];return t.name[le]+" · "+(Ue||(le?"Image ":"画面 ")+(j+1))}const AtlasTrail=(()=>{const t="yuxiao-trail-v2",j="yuxiao-journey-1";function le(Ue,Ie=()=>{},H=window){const W=new Set(Ue.map(I=>I.id));let k,fe=!1;for(const I of["localStorage","sessionStorage"])try{const T=H[I];T.setItem(t+"-probe","1"),T.removeItem(t+"-probe"),k=T,fe=I==="localStorage";break}catch{}const nt=I=>Array.isArray(I)?[...new Set(I.filter(T=>W.has(T)))]:[];function C(){try{const I=JSON.parse(k?.getItem(t)||"{}");return{viewed:nt(I.viewed),route:nt(I.route),past:Array.isArray(I.past)?I.past.map(nt).filter(T=>T.length):[]}}catch{return{viewed:[],route:[],past:[]}}}let me=C();function rt(){try{k?.setItem(t,JSON.stringify(me))}catch{fe=!1;try{k=H.sessionStorage,k.setItem(t,JSON.stringify(me))}catch{k=null}}}function ct(){rt(),Ie()}try{const I=nt(JSON.parse(H.sessionStorage.getItem(j)));I.length&&(me.viewed=nt([...me.viewed,...I]),rt()),k&&H.sessionStorage.removeItem(j)}catch{}function m(I,T){W.has(T)&&(k&&(me=C()),!me[I].includes(T)&&(me[I].push(T),ct()))}return H.addEventListener("storage",I=>{k&&(I.key===t||I.key===null)&&(me=C(),Ie())}),H.addEventListener("pageshow",I=>{k&&I.persisted&&(me=C(),Ie())}),{get durable(){return fe},get current(){return me.route.slice()},get past(){return me.past.map(I=>I.slice())},get history(){return nt([...me.past.flat(),...me.route])},get viewed(){return new Set(me.viewed)},arrive(I){m("route",I)},view(I){m("viewed",I)},restart(){k&&(me=C()),me.route.length&&(me.past.push(me.route),me.route=[],ct())},clear(){me={viewed:[],route:[],past:[]};for(const I of["localStorage","sessionStorage"])try{H[I].removeItem(t)}catch{}try{H.sessionStorage.removeItem(j)}catch{}ct()}}}return{create:le,describeFrame}})();typeof module<"u"&&(module.exports=AtlasTrail);const AtlasDiscovery=(()=>{const t={1:["唤起环山暴风雪","Summon a blizzard around the mountain",7600,"#b8eaff",24],4:["触发落雷","Call down lightning",6800,"#bdedfc",23],5:["唤起环礁海浪与海鸥","Call the tide and gulls",8400,"#aceaff",27],6:["点燃所多玛","Ignite Sodom",8600,"#ffe3a8",27],7:["点燃七重门","Kindle the Seven Gates",8e3,"#93dfff",23],8:["唤起沙暴","Summon a sandstorm",8200,"#ffda92",26],9:["敲响教堂钟声，转动玫瑰窗光束","Ring the church bell and steer the light",2480,"#ffd3ab",22],10:["放下吊桥","Lower the drawbridge",5200,"#ffe2ab",27],11:["绽放莲花，升起遗迹","Open the lotuses and raise the ruins",3400,"#ffeed6",28],12:["唤起河风与流水","Stir the river and trees",8200,"#ffe7ad",27],13:["开启王座庆典","Start the royal celebration",8600,"#ffe4a3",29]},j={1:2800,4:2960,5:1250,6:2800,7:1860,8:3160,10:1350,11:1160,12:1480,13:1680},le=(H,W=-1,k=1)=>Math.min(k,Math.max(W,H));function Ue(H,W,k,fe){const nt=H.querySelector("span");let C,me,rt,ct,m,I,T,Ne,M;function b(){k.still||I||!H.animate||(T?.cancel(),T=H.querySelector("svg").animate([{scale:1,opacity:.68},{scale:1.75,opacity:1,offset:.33},{scale:1,opacity:.68}],{duration:1510,easing:"ease-in-out"}),!(!rt||!matchMedia("(pointer: coarse)").matches||Ne)&&(Ne=nt.animate([{opacity:0},{opacity:1,offset:.17},{opacity:1,offset:.77},{opacity:0}],2300)))}function xe(){clearTimeout(m?.timer),m=null,H.classList.remove("pressing")}function $(x=!1){I?.id===10&&(k.bridge=I.raising?0:1,qe(ct)),I?.id===11&&(k.lotus=I.target),I=k.interaction=null,C===13&&qe(ct),fe.detail(null,void 0,x),H.classList.remove("responding","held")}function re(){!C&&!m&&!I||(xe(),$(),k.bridge=k.lotus=0,H.removeAttribute("aria-pressed"),H.hidden=!0,T?.cancel(),Ne?.cancel(),me=C=rt=Ne=M=null)}function X(x,Te,O=!1,Be=0,R=0,q=O){if(!C||H.hidden||C===10&&I&&I.age<3.44&&!k.still)return;if(C===11&&q&&I){I.held=!0,I.release=null,H.classList.add("held");return}if(C===13&&I)return $();if(C===12&&I&&!k.still)return;(C===10||C===12)&&(O=!1),Ne?.cancel(),T?.cancel();const u=performance.now();I={id:C,x,y:Te,dx:Be,dy:R,held:O,power:C===8||C===1?0:1,age:0,start:u,release:O?null:u,trail:[]},C===4&&(I.impact=.78),C===10&&(I.raising=k.bridge>.5),C===11&&(I.from=k.lotus||0,I.pondOnly=q,I.target=q?Math.round(I.from):1-(k.interaction?.target??Math.round(I.from)),k.still&&(k.lotus=I.target)),k.interaction=I,(C===11||C===13)&&qe(ct),rt=u+8e3+Math.random()*4e3,H.classList.add("responding"),H.classList.toggle("held",O),fe.detail(I,k.width)}function ze(x){const Te=x.clientX,O=x.clientY;return!C||H.hidden||!H.contains(x.target)&&!(M&&AtlasLandmarks.templeHit(M.camera,k,M.item,Te,O))?!1:(H.classList.add("pressing"),C===13?(m={x:Te,y:O},!0):(m={x:Te,y:O,timer:setTimeout(()=>{m&&(m.held=!0,X(Te,O,!0))},260)},!0))}function ve(x){if(!m)return!1;const Te=x.clientX,O=x.clientY,Be=Te-m.x,R=O-m.y;if(!m.held)return Math.hypot(Be,R)<=6?!0:(xe(),!1);if(I){const q=Math.max(1,Math.min(k.width,k.height)*.25),u=performance.now();Math.hypot(I.x-Te,I.y-O)>2&&u-(I.trail[0]?.time??-100)>38&&(I.trail.unshift({x:I.x,y:I.y,dx:I.dx,dy:I.dy,time:u,age:0}),I.trail.length=Math.min(6,I.trail.length)),Object.assign(I,{x:Te,y:O,dx:le(Be/q),dy:le(R/q)})}return!0}function Ve(x){return m?(x.type==="pointercancel"?$():m.held&&I?(I.release=performance.now(),I.held=!1,H.classList.remove("held")):Math.hypot(x.clientX-m.x,x.clientY-m.y)<=6&&X(x.clientX,x.clientY),xe(),!0):!1}function qe(x){if(!C)return;ct=x;const Te=C===11&&(I?.target??k.lotus)===1;C===11&&H.setAttribute("aria-pressed",String(Te)),C===13&&H.setAttribute("aria-pressed",String(!!I));const O=C===13&&I?x?"End the celebration":"结束庆典":Te?x?"Close the lotuses and lower the ruins":"合拢莲花，落下遗迹":C===10&&k.bridge>.5?x?"Raise the drawbridge":"收起吊桥":t[C][x];nt.textContent=C===1?x?"Tap for a blizzard · Drag for wind":"轻点唤起暴风雪 · 长按改变风向":C===5?x?"Tap for gulls and tide · Drag for waves":"轻点唤起潮声与飞鸥 · 长按引导海浪":C===13?x?I?"Tap to end":"Tap for fireworks and cheers":I?"再点结束庆典":"轻点放礼花，听万众欢呼":C===12?x?"Tap for wind and water":"轻点唤起河风与流水":C===11?x?Te?"Tap to lower · Hold for ripples":"Tap to bloom · Hold for ripples":Te?"轻点收回 · 长按拨水":"轻点花开浮石 · 长按拨水":C===10?x?"Tap to "+O.toLowerCase():"轻点"+O:C===6?x?"Tap for fire · Drag the flames":"轻点燃起大火 · 长按引导火势":C===9?x?"Tap to ring · Drag the light":"轻点鸣钟 · 长按转动光束":C===4?x?"Tap for lightning · Drag for rain":"轻点落雷 · 长按拖动雨幕":C===8?x?"Tap for sandstorm · Drag for wind":"轻点唤起沙暴 · 长按改变风向":C===7?x?"Light the flames · Drag the mist":"轻点燃起幽火 · 长按引导雾气":(x?"Hold & drag · ":"按住拖动 · ")+O,H.setAttribute("aria-label",C===10||C===12||C===13?O:O+(x?" · Tap, hold and drag, or use arrow keys":" · 点击、按住拖动或用方向键"))}function Ke(x,Te,O,Be){if(!Te||!t[Te.id])return re();if(C!==Te.id&&(re(),C=Te.id,rt=O+1500),(C===4||C===5||C===7||C===8||C===10||C===11)&&(M={camera:x,item:Te}),I?.id===11){const{from:Ge,target:v,start:Re}=I,be=k.still?1:le((O-Re)/(1840*Math.max(.1,Math.abs(v-Ge))),0,1);k.lotus=Ge+(v-Ge)*be}if(I?.id===10){const Ge=k.bridge>.5;k.bridge=k.still?I.raising?0:1:AtlasLandmarks.bridgeProgress((O-I.start)/1e3,I.raising),k.bridge>.5!==Ge&&qe(Be)}me=AtlasLandmarks.interactionPoint(x,k,Te);const R=t[C];if(me.visible)(H.hidden||ct!==Be)&&(qe(Be),H.classList.toggle("sandstorm",C===8),H.classList.toggle("pediment",C===6),H.classList.toggle("coast",C===5||C===10||C===12),H.classList.toggle("lotus",C===11),H.classList.toggle("throne",C===13),H.setAttribute("aria-keyshortcuts",C===13?"Enter Space":"Enter Space ArrowUp ArrowRight ArrowDown ArrowLeft"),H.style.setProperty("--light",R[3]),H.style.setProperty("--radius",R[4]+"px"),H.hidden=!1),nt.style.setProperty("--shift",le(k.width/2-me.x,-Math.max(0,118-k.width+me.x),Math.max(0,118-me.x))+"px"),H.style.transform="translate3d("+me.x.toFixed(2)+"px,"+me.y.toFixed(2)+"px,0) translate(-50%,-50%)",O>=rt&&!m&&!I&&(b(),rt=O+8e3+Math.random()*4e3);else{const Ge=!H.hidden;H.hidden=!0,m&&xe(),(C===1||C===5||C===10||C===11||C===12||C===13)&&I?I.held&&(I.held=!1,I.release=O,H.classList.remove("held")):(I||C===9&&Ge)&&$()}if(!I)return;const q=k.still?1100:R[2],u=!k.still&&!!j[C],D=u?q-j[C]:0,Z=u?Math.max(I.start+D,I.release??O):I.release??O,de=le((O-Z)/(q-D),0,1);if(de>=1)return $(C===9&&!k.still);const ye=Math.max(0,O-I.start)/1e3;C===1&&(I.turn=(I.turn||0)+(ye-I.age)*2.1*I.dx),I.age=ye,I.power=1-de*de*(3-2*de),C===13&&!k.still&&(I.power*=le(ye/.11,0,1)),C===8&&!k.still&&(I.power*=le(I.age/.8,0,1)),(C===1||C===5||C===10||C===11||C===12)&&!k.still&&(I.power*=le(I.age/(C===1?.58:.36),0,1));for(const Ge of I.trail)Ge.age=(O-Ge.time)/1e3;for(;I.trail.length&&I.trail[I.trail.length-1].age>1.25;)I.trail.pop();fe.detail(I,k.width)}return H.onclick=x=>{!x.detail&&me?.visible&&X(me.x,me.y)},H.onkeydown=x=>{if(x.altKey||x.ctrlKey||x.metaKey||!me?.visible||C===12||C===13)return;const Te={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[x.key];if(!Te)return;x.preventDefault();const O=le((I?.dx||0)+Te[0]*.26),Be=le((I?.dy||0)+Te[1]*.26),R=Math.min(k.width,k.height)*.25;C===11&&I||X(me.x+O*R,me.y+Be*R,!1,O,Be,C===11)},H.oncontextmenu=x=>x.preventDefault(),window.addEventListener("pagehide",re),window.addEventListener("blur",re),document.addEventListener("visibilitychange",()=>{document.hidden&&re()}),{reset:re,paint:Ke,translate:qe,down:ze,move:ve,up:Ve,forecast:Ie(W,k),interrupt(){xe(),I?.id===11||I?.id===12?(I.held=!1,I.release??(I.release=performance.now()),H.classList.remove("held")):(I||C===9)&&$()}}}function Ie(H,W){const k=H.getContext("2d");let fe,nt;return(C,me,rt)=>{if(!k||!t[C]||!me){H.hidden=!0,fe=null;return}fe!==C&&(nt=rt,fe=C,H.hidden=!1),H.style.transform="translate3d("+me.x+"px,"+me.y+"px,0)";const ct=W.still?1:(rt-nt)/1e3,m=t[C][3];k.setTransform(2,0,0,2,160,115),k.clearRect(-80,-58,160,116),k.globalAlpha=le(ct*4,0,1);const I=k.createRadialGradient(0,0,5,0,0,56);I.addColorStop(0,m+"69"),I.addColorStop(1,m+"00"),k.fillStyle=I,k.fillRect(-60,-58,120,116),k.fillStyle=k.strokeStyle=m;for(let T=0;T<36;T++){const Ne=(T*.619+ct*(C===4?.95:.28))%1,M=T*.437%1-.5,b=T*2.4+ct*.55,xe=15+Ne*38;let $=M*105,re=92*(Ne-.5);if(k.globalAlpha=le(ct*4,0,1)*Math.sin(Ne*Math.PI)*.81,k.beginPath(),C===4||C===8)C===8?[$,re]=[re*1.4,$*.57+6*Math.sin(b)]:$-=re*.23,k.moveTo($,re),k.lineTo($+(C===4?-2:11),re+(C===4?9:-1));else if(C===11||C===5||C===12){if(T>3)break;k.ellipse(C===11?0:Math.sin(T*31)*26,14+T*4,xe,xe*.27,0,C===11?0:.3,Math.PI*(C===11?2:.89))}else if(C===10||C===7){if(T>8)break;k.lineWidth=2.8,k.globalAlpha*=.32,k.moveTo(-xe,re*.52),k.quadraticCurveTo(2,re*.4+Math.cos(b)*19,xe,re*.47)}else if(C===13){const X=T%2?1:-1,ze=b*1.71,ve=6+9*Math.sin(T*14.1)**2;k.moveTo(X*22+Math.cos(ze)*ve*.35,-7+Math.sin(ze)*ve*.35),k.lineTo(X*22+Math.cos(ze)*ve,-7+Math.sin(ze)*ve)}else if(C===9){if(T>11)break;k.moveTo(Math.cos(b)*12,Math.sin(b)*12),k.lineTo(Math.cos(b)*xe,Math.sin(b)*xe),k.globalAlpha*=.58}else{k.arc($+Math.cos(b)*6,C===1?re:-re,.65+T%3*.35,0,Math.PI*2),k.fill();continue}k.stroke()}k.lineWidth=1}}return{create:Ue}})();function atlasSubmitProgram(t,j,le){const Ue=t.createProgram();for(const[Ie,H]of[[t.VERTEX_SHADER,j],[t.FRAGMENT_SHADER,le]]){const W=t.createShader(Ie);t.shaderSource(W,H),t.compileShader(W),t.attachShader(Ue,W),t.deleteShader(W)}return t.linkProgram(Ue),Ue}function atlasReadyProgram(t,j){if(!t.getProgramParameter(j,t.LINK_STATUS)){const Ie=(t.getAttachedShaders(j)||[]).map(H=>t.getShaderInfoLog(H)).filter(Boolean);throw Ie.push(t.getProgramInfoLog(j)),t.deleteProgram(j),Error(Ie.join(" ")||"WebGL program could not link")}const le={},Ue=t.getProgramParameter(j,t.ACTIVE_UNIFORMS);for(let Ie=0;Ie<Ue;Ie++){const{name:H}=t.getActiveUniform(j,Ie);le[H.replace("[0]","")]=t.getUniformLocation(j,H)}return{p:j,u:le}}async function atlasWaitForLinks(t,j,le){const Ue=performance.now()+12e3;for(;le.some(Ie=>!t.getProgramParameter(Ie,j.COMPLETION_STATUS_KHR));){if(t.isContextLost())throw Error("Lost WebGL context during startup");if(performance.now()>Ue)break;await new Promise(Ie=>setTimeout(Ie,12))}}const AtlasSurfaces={rockSource:`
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
  `,skySource:`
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
  `,reachSource:`
    float camelReach(vec2 p){
      float x=p.x-.106*sin(4.*p.y+.6)-.054*p.y;
      return (1.-smoothstep(.33,.51,abs(x)))*(1.-smoothstep(.71,1.14,abs(p.y+.08)));
    }
  `},AtlasLandmarks=(()=>{const{sin:t,cos:j,PI:le,min:Ue,max:Ie,abs:H,hypot:W,exp:k}=Math,fe=le*2,nt=le/180,C=n=>Ue(1,Ie(0,n)),me=n=>(n=C(n),n*n*(3-2*n)),rt=!new URLSearchParams(location.search).has("classic"),ct={13:[9,.02,10036016],12:[8,.02,8992041],7:[22,.022,2460571],6:[18,.02,9973037],4:[16,.02,2459253],8:[12,.02,1730948],5:[-51,.019,3168366],1:[-28,.019,6405074],9:[14,.019,3630229],10:[9,.019,3234653],11:[12,.02,11224954]},m=0,I=1,T=2,Ne=3,M=4,b=5,xe=6,$=7,re=8,X=9,ze=10,ve=11,Ve=12,qe=13,Ke=14,x=15,Te=16,O=17,Be=18,R=19,q=20,u=21,D=22,Z=23,de=24,ye=25,Ge=26,v=28,Re=[12291156,16306056,3160898,7952191,15324341,11965556,5268337,0,923420,16757078,13233663,5631999,9777961,6306596,12087622,5328203,4751949,1337717,13825530,5401650,14198117,15792895,9316902,16755529,15380835,16735249,9491934,12702687,11773063],be={13:{0:12157746,1:16043649,3:8935488,4:16773071,5:12954246,6:4085090,7:2177385,12:9899555,14:9790550,15:7955537,16:5531702,19:7372609,20:14336932,22:11406372,28:14271142},12:{0:8868401,1:13146212,2:3617591,4:14665895,5:9602166,6:6509387,14:8672837,15:5261384,16:6316338,17:2578019,18:12637904,19:7563573,22:11278112,28:11771010},7:{0:10254418,1:13411701,2:2701380,4:9610148,5:4871001,15:2372929,17:487573,28:4543585},6:{3:8669744,4:16245445,7:8922409,12:9252900,28:14070936},4:{0:9862209,1:14071146,3:7104585,4:10460534,5:7962467,15:4279875,16:4092476,17:1670768,28:7963491},8:{4:16242333,5:12421457,7:1535109,16:6383918,17:1802903,28:14791550},5:{0:8939599,1:13213293,4:13945019,5:8879996,6:5330788,15:3619911,17:1921635},1:{0:9153211,1:14412533,3:6387846,6:4739158,10:11127254,15:3552314,17:535623},9:{0:9598039,1:14464628,4:11904915,5:9668470,7:4084836,28:10654592},10:{0:9466968,1:12689011,4:11972260,5:8486003,15:4541256,16:1524793,17:2246993,28:11115658},11:{0:11828040,1:16765816,4:15187343,5:10581086,6:6572106,9:16755801,12:16289967,15:6639947,16:4751959,17:2459779,18:16770017,19:6848835,28:13078895}},G=n=>Re.map((A,ae)=>be[n][ae]??(ae===$?ct[n][2]:A)),B={13:[[-.66,-.45,.74],[2.48,1.95,1.48],[.386,.491,.62],[1,.826,.634,.25]],12:[[-.66,.86,.455],[2.54,1.53,.78],[.37,.383,.427],[.99,.783,.578,.28]],7:[[.48,.49,.76],[.66,1.19,1.65],[.158,.264,.42],[.12,.58,.79,.35]],6:[[-.137,1.02,.393],[2.52,1.33,.61],[.48,.3,.265],[1,.5,.17,.34]],4:[[-.64,.31,.9],[1.48,1.72,1.24],[.205,.39,.355],[.39,.82,.68,.36]],8:[[1.02,-.066,.429],[3.54,2.18,.969],[.417,.349,.311],[1,.76,.39,.3]],5:[[-.68,.81,.68],[.84,1.03,1.3],[.255,.314,.386],[.47,.61,.73,.32]],1:[[.75,.55,.525],[1.44,1.53,1.74],[.418,.46,.579],[.72,.88,1,.32]],9:[[.69,.77,.39],[2.2,1.58,.9],[.36,.365,.4],[1,.78,.47,.36]],10:[[-.82,.13,.67],[1.12,1.34,1.49],[.2,.276,.362],[.59,.725,.84,.38]],11:[[-.73,-.42,.81],[2.13,1.77,1.48],[.445,.497,.641],[.91,.812,.842,.27]]},V=new Map,se=[[.12,5.32,0,.87],[.78,5.36,1.76,.68],[1.16,5.31,3.35,.78],[2.45,5.32,4.96,.67],[2.08,5.37,7.75,.51],[.34,5.34,2.45,.73],[.57,5.31,4.5,.87],[.96,5.35,2.17,.61],[1.38,5.33,6.16,.57],[1.57,5.34,1.06,.64],[1.84,5.31,3.49,.51],[2.27,5.34,6.38,.6],[2.69,5.35,5.68,.72]];function Oe(n,A){const[ae,ee,De,pe]=se[n],Me=(A-ae)/ee,Je=le*Me,at=(Me*2-1)*3.38,g=1.04+.19*j(1.61*A+De)+.26*t(Je+.9*De),P=-.45-.79*j(Je+.31)-.19*j(2.08*A+De)-1.32*(1-pe);return{u:Me,x:at,height:g,away:P,seed:De,scale:pe}}const ne=-.685,ce=.18,Ze=.42;function we(n,A,ae=0){const ee=(1-n)*1.546;return[0,ne-A*j(ee)+ae*t(ee),ce+A*t(ee)+ae*j(ee)]}function Ee(n,A){const ae=Ie(0,Ue(1,(n-.36)/2.86)),ee=ae*ae*(2.65-1.65*ae),De=Ie(0,n-3.22),pe=.014*t(32*De)*k(-11*De);return A?Ie(0,1-me(ae)+pe):Ue(1,ee-pe)}function N(n){const A=we(n,.218);return A[1]-=.041,A[2]+=.041,A}const ge={1:[-.258,-.418,.225],4:[0,-.374,.409],5:[0,-.518,.196],6:[0,-.605,.542],7:[-.078,-.468,.251],8:[0,-.537,.145],9:[0,-.247,.495],10:N(0),11:[0,-.595,.194],12:[0,-.344,.332],13:[0,.583,.68]},Pe=[0,.45,.9,1.44,2.06,2.68,3.3,3.92,4.54].map((n,A)=>({time:n,gate:Ie(0,A-2)})),lt=.16,Ae=5.19,ue=[...[0,1,2].map(n=>[.135,-.972+n*.194,.138+n*.024,n]),...[2,1,0].map(n=>[.226+.124*n,-.429,.344,3]),...[0,1,2,3,4,5].map(n=>[.079,-.42+n*.091,.316+n*.089,n+3,!0])].map(([n,A,ae,ee,De=!1])=>({x:n,y:A,z:ae,time:Pe[ee].time,lintel:De})),Ye=`
    const float ignition[12]=float[12](${ue.map(n=>n.time.toFixed(3)).join(",")});
    const vec3 lamps[12]=vec3[12](${ue.map(n=>"vec3("+[n.x,n.y,n.z].map(A=>A.toFixed(3)).join(",")+")").join(",")});
    const float summitTime=${Ae};
    int lampRow(vec3 p){
      if(p.y<-.51)return int(clamp(floor((p.y+.972)/.194+.5),0.,2.));
      if(abs(p.x)>.153)return int(clamp(floor((.474-abs(p.x))/.124+.5),0.,2.))+3;
      return int(clamp(floor((p.y+.42)/.091+.5),0.,5.))+6;
    }
  `;let Fe;const Le=96;function je(n,A,ae,ee,De=0){const pe=Fe?.v===A&&De>0,Me=pe?Fe.bounds:new Float32Array(6*Math.ceil(ae.length/Le));let Je=0;if(pe){if(Fe.dynamicRun===void 0){const at=ae.findIndex(g=>g>=De/8);Fe.dynamicRun=Ie(0,Math.floor(at/Le))}Je=Fe.dynamicRun}for(let at=Je*Le,g=6*Je;at<ae.length;at+=Le,g+=6){let P=1/0,L=P,U=P,K=-P,p=-L,he=-U;const Y=Ue(ae.length,at+Le);for(let ke=at;ke<Y;ke++){const te=ae[ke]*8;P=Ue(P,A[te]),K=Ie(K,A[te]),L=Ue(L,A[te+1]),p=Ie(p,A[te+1]),U=Ue(U,A[te+2]),he=Ie(he,A[te+2])}Me[g]=P,Me[g+1]=L,Me[g+2]=U,Me[g+3]=K,Me[g+4]=p,Me[g+5]=he}pe||(Fe={key:n,v:A,i:ae,bounds:Me,walkways:ee})}function Qe(n,A,ae,ee=null){if(Fe?.key!==n)return!1;const{v:De,i:pe,bounds:Me}=Fe,[Je,at,g]=A,[P,L,U]=ae,K=ae.map(p=>1/(p||1e-9));e:for(let p=0,he=0;p<Me.length;p+=6,he+=Le){let Y=.018,ke=ee?ee.distance:4;for(let c=0;c<3;c++){const $e=(Me[p+c]-A[c])*K[c],Xe=(Me[p+c+3]-A[c])*K[c];if(Y=Ie(Y,Ue($e,Xe)),ke=Ue(ke,Ie($e,Xe)),Y>ke)continue e}const te=Ue(he+Le,pe.length);for(let c=he;c<te;c+=3){const $e=pe[c]*8,Xe=pe[c+1]*8,mt=pe[c+2]*8;if(De[$e+3]===ye||De[$e+3]===D)continue;const Et=De[Xe]-De[$e],Dt=De[Xe+1]-De[$e+1],it=De[Xe+2]-De[$e+2],Lt=De[mt]-De[$e],to=De[mt+1]-De[$e+1],Xt=De[mt+2]-De[$e+2],Wt=L*Xt-U*to,pt=U*Lt-P*Xt,kt=P*to-L*Lt,zt=Et*Wt+Dt*pt+it*kt;if(H(zt)<1e-10)continue;const We=Je-De[$e],Ce=at-De[$e+1],et=g-De[$e+2],ut=(We*Wt+Ce*pt+et*kt)/zt;if(ut<0||ut>1)continue;const gt=Ce*it-et*Dt,ht=et*Et-We*it,bt=We*Dt-Ce*Et,Ct=(P*gt+L*ht+U*bt)/zt;if(Ct<0||Ct+ut>1)continue;const oo=(Lt*gt+to*ht+Xt*bt)/zt;if(!(oo<=.018)){if(!ee)return!0;oo<ee.distance&&(ee.distance=oo,ee.triangle=c)}}}return!1}function _(n,A){const ae=new Set,ee=[],De=[];for(let pe=A;pe<n.length;pe+=8){const Me=n[pe],Je=n[pe+1],at=n[pe+2];if(at<0||n[pe+3]===ye)continue;const g=Math.floor(at*8)*8;for(let P=0;P<8;P++){const L=P%4,U=(P<4?1:-1)*(L===0?Me:L===1?Je:L===2?Me+Je:Me-Je);(De[g+P]===void 0||U>De[g+P])&&(De[g+P]=U,ee[g+P]=pe)}}return ee.forEach(pe=>ae.add(pe)),Array.from(ae,pe=>n.slice(pe,pe+3))}function vt(n,A=!1){const ae=[],ee=[],De=[];let pe,Me,Je=0,at=.18,g=0,P=0,L=0,U=0,K=n*99+3;const p=()=>(K=Math.imul(1664525,K)+1013904223>>>0)/4294967296;let he=0;function Y(S,l=1.6,a=0){for(let o=he;o<ae.length;o+=8)at=Ie(at,ae[o+2]+.016);for(let o=he;o<ae.length;o+=8)ae[o+6]=at;he=ae.length,Je=S,at=l,g=a}function ke(S,l,a,o){const r=[L,U,P];L+=S*j(P)-l*t(P),U+=l*j(P)+S*t(P),P+=a,o(),[L,U,P]=r}function te(S,l,a,o,r){const i=ae.length/8,s=.9+p()*.14,f=j(P),y=t(P);for(const w of r?[l,a,o,r]:[l,a,o])ae.push(L+f*w[0]-y*w[1],U+y*w[0]+f*w[1],w[2],S,s,Je,at,g);ee.push(i,i+1,i+2),r&&ee.push(i,i+2,i+3)}function c(S,l,a,o,r,i,s,f=1){const y=(Q,oe=0)=>[S+(Q===1||Q===2?1:-1)*o*.5*(oe?f:1),l+(Q>=2?1:-1)*r*.5*(oe?f:1),a+oe*i],w=[0,1,2,3].map(Q=>y(Q)),z=[0,1,2,3].map(Q=>y(Q,1)),F=A?0:Ue(.005,o*.076,r*.076,i*.18)*Ue(1,f);if(F>.0013&&s!==O&&s!==ve&&s!==Z){const Q=z.map(([He,tt,Rt])=>[He,tt,Rt-F]),oe=z.map(([He,tt,Rt])=>[He-Math.sign(He-S)*F,tt-Math.sign(tt-l)*F,Rt]);for(let He=0;He<4;He++){const tt=(He+1)%4;te(s,Q[He],Q[tt],oe[tt],oe[He]),z[He][2]-=F}te(s,...oe)}else te(s,...z);a>0&&te(s,...w.slice().reverse());for(let Q=0;Q<4;Q++){const oe=(Q+1)%4;te(s,w[Q],w[oe],z[oe],z[Q])}}function $e(S,l,a,o,r,i=28,s=0,f=fe){A&&(i=Ie(4,Math.ceil(i*.5)));const y=(w,z,F)=>[S+w*j(F),l+w*t(F),a+z];for(let w=1;w<o.length;w++){const[z,F]=o[w-1],[Q,oe,He=r]=o[w];let tt=y(z,F,s),Rt=y(Q,oe,s);for(let _e=1;_e<=i;_e++){const dt=s+f*_e/i,Yt=y(z,F,dt),$t=y(Q,oe,dt);z===0?te(He,tt,$t,Rt):Q===0?te(He,tt,Yt,Rt):te(He,tt,Yt,$t,Rt),tt=Yt,Rt=$t}}}function Xe(S,l,a,o,r,i,s=24,f=o){$e(S,l,a,[[0,0],[o,0],[f,r],[0,r]],i,s)}function mt(S,l,a,o,r,i=96){$e(0,0,l,[[S-a,0],[S,0],[S,o*.72],[S-o*.24,o],[S-a,o],[S-a,0]],r,i)}function Et(S,l,a,o=0){for(let r=0;r<S;r++){const i=o+fe*r/S;ke(t(i)*l,-j(i)*l,i,()=>a(r,i))}}function Dt(S,l,a,o){Y(.07,.18,o),mt(S,l,.082,.044,Ne),mt(S-.009,l+.042,.018,.01,I),Et(A?a/2:a,S+.011,r=>{c(0,0,l+.003,S*3.18/a,.054,.035,r%3?m:I,.92)}),A||Et(24,S-.049,()=>Xe(0,0,l+.043,.009,.006,T,6))}function it(S,l,a,o,r,i,s=x,f=s,y=9,w=!1){const z=!A&&o>.062&&i>.073,F=A?6:z?Ue(36,y+12):Ie(6,y),Q=p()*fe,oe=(p()-.46)*.31,He=p()*fe,tt=[];for(let Yt=0;Yt<F;Yt++){const $t=fe*Yt/F+Q,yo=j($t),mo=t($t),Ao=1/Math.sqrt(Math.sqrt(yo*yo*yo*yo+mo*mo*mo*mo)),an=.91+.081*t(3*$t+He)+.078*t(5*$t-Q)+.08*(p()-.5),Uo=H(t(3*$t+Q+.59*t(5*$t))),Ho=yo*Ao*an,yn=mo*Ao*an;tt.push([Ho,yn,.074*Ho-.054*yn+.037*t(5*$t+He),Uo])}const Rt=z?[[0,1.06],[.36,.951],[.59,.9],[.67,.91],[.705,.82],[.728,.93],[.856,.914],[.922,.83],[.956,.68],[.988,.439],[1,.213]]:[[0,1.06],[.78,.86],[.971,.54]];let _e;for(const[Yt,$t]of Rt){const yo=[];for(const[mo,Ao,an,Uo]of tt){const Ho=.226*Ie(0,.58-Uo)*Yt,yn=$t*(1-Ho+.069*(p()-.5)),Cn=S+o*(mo*yn+oe*Yt),en=l+r*(Ao*yn-oe*.51*Yt),zn=.034*t(39*Cn+22*en)*t(15*en-5*Cn)-.046*Ho,Rn=a+i*(Yt+Yt*(an*$t+zn+.017*(p()-.5)));yo.push([Cn,en,Rn])}if(!_e&&w)for(let mo=1;mo<F-1;mo++)te(s,yo[0],yo[mo+1],yo[mo]);if(_e)for(let mo=0;mo<F;mo++){const Ao=(mo+1)%F;te(Yt>.948?f:s,_e[mo],_e[Ao],yo[Ao],yo[mo])}_e=yo}const dt=[S+o*oe,l-r*oe*.51,a+i];for(let Yt=0;Yt<F;Yt++)te(f,_e[Yt],_e[(Yt+1)%F],dt)}function Lt(S,l,a,o=52){if(!A)return;const r=(i,s)=>{const f=s*S*(.88+.055*t(5*i)+.105*t(3*i+.5));return[j(i)*f,t(i)*f,s===1?-.04:l]};for(let i=0;i<o;i++){const s=fe*i/o,f=fe*(i+1)/o,y=r(s,.91),w=r(f,.91);te(a,y,w,[0,0,l]),te(a,r(s,1),r(f,1),w,y)}}function to(S,l,a){const o=A?5:18,r=A?36:118,i=[],s=[];for(let y=0;y<=o;y++){const w=y/o;for(let z=0;z<r;z++){const F=fe*z/r,Q=.442+.876*w+.144*w*t(3*F+.83*n)+.058*w*t(8*F-2.1)+.026*w*t(19*F+w),oe=Q*j(F),He=Q*t(F),tt=Xt(oe,He,Q,w,a),Rt=[oe,He,tt];if(y>0){const _e=z-1;z>0&&f(i[_e],i[z],Rt,s[_e])}s[z]=Rt}y&&f(i[r-1],i[0],s[0],s[r-1]);for(let z=0;z<r;z++)i[z]=s[z]}function f(y,w,z,F){const Q=(y[2]+w[2]+z[2]+F[2])*.25;if(Ie(y[2],w[2],z[2],F[2])<-.032)return;const oe=H(z[2]-y[2])+H(w[2]-F[2]);te(Q>.034&&oe<.084?l:S,w,y,F,z)}}function Xt(S,l,a,o,r){const i=.38*t(11*S+7*l+n)+.28*j(12*l-4*S)+.14*t(24*l+35*S)+.13*j(31*S-17*l)+.074*t(72*l+53*S);return r(S,l,a,i)*(1-me((o-.695)/.305))-.085*me((o-.72)/.28)}function Wt(S,l,a,o,r,i=12){if(A)return;const s=fe*p(),f=j(s),y=t(s);for(let w=0;w<i;w++){const z=o*(p()-.5),F=.41*o*(p()-.5),Q=Ue(.042,o*.186)*(.18+.92*p()**2);it(S+z*f+F*y,l+z*y-F*f,a-Q*.48,Q,Q*(.53+.68*p()),Q*(.68+p()),r,r,6)}}function pt(S,l,a,o,r,i,s,f){const y=o*.5,w=A?6:13,z=(F,Q,oe)=>[S+j(F*le/w)*Q,l+oe*i*.5,a+r+t(F*le/w)*Q];for(const F of[-1,1])c(S+F*(o+s)*.5,l,a,s,i,r,f),A||c(S+F*(o+s)*.5,l,a+r-.014,s+.012,i+.009,.016,M);for(let F=0;F<w;F++){const Q=y+s*(F===6?1.36:1),oe=F+1;for(const He of[-1,1])te(F===6?M:f,z(F,y,He),z(oe,y,He),z(oe,Q,He),z(F,Q,He));for(const He of[y,Q])te(f,z(F,He,-1),z(oe,He,-1),z(oe,He,1),z(F,He,1))}}function kt(S,l,a,o,r,i,s){const f=A?5:12;for(let y=0;y<f;y++)c(S,l+r*(y+.5)/f,a-.12,o,r/f-.001,.12+i*(y+1)/f,s)}function zt(){Lt(1.06,.015,O),to(x,x,(l,a,o,r)=>{const i=.264+.107*r+.102*a-.34*H(o-.724),s=me((-a-.463)/.235)*me((.704-H(l+.035*t(11*a)))/.118);return(i-.08)*(1-s)-.067*s});for(const l of[-1,1]){const a=A?6:16;for(let o=0;o<a;o++){const r=o/(a-1),i=-.748+r*1.61,s=l*(.679+.121*t(4*r)+.072*p()),f=.108+.146*r+.179*p()*r+.073*t(7*r);it(s,i,-.05,.127+.077*p(),.146+.072*p(),f+.05),A||(it(s+l*.127,i-.036,-.048,.049+.067*p(),.115,.079+f*.57),Wt(s+l*.201,i-.062,.017,.244,x,7))}for(let o=0;o<(A?4:8);o++){const r=l*(.036+.091*o),i=.604+.095*p();it(r,i,-.111,.133,.196,.275+.206*p())}it(.694*l,-.795,-.072,.169,.118,.164),Wt(.561*l,-.831,.016,.258,x),Wt(.312*l,-.759,.016,.102,xe)}Dt(.641,-.047,52,.67),Y(.1,.27),c(0,0,-.24,1.185,1.096,.343,x,.979),c(0,0,.092,1.153,1.061,.017,v);for(const l of[-1,1]){c(l*.588,0,-.04,.077,1.14,.146,T),c(l*.588,0,.107,.026,1.124,.005,m),c(l*.639,.007,.069,.041,1.132,.013,O);for(let o=0;o<5;o++){const r=-.526+o*.25;c(l*.676,r,-.027,.078,.091,.215,x,.78),c(l*.676,r,.184,.067,.082,.015,m),c(l*.676,r,.2,.046,.053,.074,xe,.01)}c(l*.382,-.605,.008,.457,.112,.011,O);for(let o=0;o<5;o++){const r=l*(.201+.092*o),i=.032+.032*p();c(r,-.679,-.076,.09,.081,i+.076,v,.92),A||c(r,-.679,i,.088,.076,.012,xe,.972)}const a=ee.length;for(const o of[0,1,2]){let r=-.972+o*.194;c(l*.135,r,-.026,.039,.04,.149+o*.024,x),Xe(l*.135,r,.122+o*.024,.026,.014,I,8),Xe(l*.135,r,.138+o*.024,.013,.037,ve,7,.001)}De.push([a,ee.length])}const S=ee.length;kt(0,-1.036,.016,.205,.426,.095,xe),c(0,-.576,-.026,.252,.243,.135,T),De.push([S,ee.length])}function We(){to(b,b,(S,l,a,o)=>.062+.019*o-.42*Ie(0,a-.794));for(const S of[-1,1]){const l=A?9:21;for(let a=0;a<l;a++){const o=.06+2.75*a/l+.089*p(),r=.855+.109*p(),i=S*r*t(o),s=r*j(o),f=.046+.092*p()+.034*s;it(i,s,-.077,.112,.147,f+.077,b),A||(Wt(i+.041*S,s,.024,.253,b,6),a%2===1&&(ko(i,s,f*.76,.153+.245*p()),Pt(i+.033*S,s,f*.76,.097,.078,11)))}}Xe(0,0,-.096,.805,.143,v,54,.799),Dt(.686,.014,68,-.66),Y(.1,.255),pe=ae.length,Xe(0,0,-.032,.739,.141,v,80),mt(.708,.106,.048,.007,Ve),mt(.699,.113,.006,.004,I),Et(32,.78,S=>{S===0||S===1||S===31||(pt(0,0,.037,.114,.089,.074,.019,v),A||(Ft(.077,-.042,.037,.009,.165,M),c(0,.062,.05,.054,.012,.059,S%3===1?Z:re),c(0,0,.194,.157,.108,.017,M),c(0,0,.211,.157,.098,.006,b),c(.068,0,.217,.021,.022,.029,M)))}),kt(0,-.973,.015,.385,.318,.097,M);for(const S of[-1,1]){ke(.43*S,.424,0,()=>{Xe(0,0,.101,.114,.243,v,16),$e(0,0,.336,[[.125,0],[.125,.014],[.093,.062],[.048,.09],[0,.103]],Ke,20),fo(0,0,.433,.081)}),c(.208*S,-.82,.012,.047,.25,.112,v);for(let l=0;l<3;l++)Xe(.208*S,-.904+l*.083,.122,.016,.072,M,8);if(c(.208*S,-.82,.194,.034,.24,.012,m),!A)for(let l=0;l<4;l++){const a=(.261+.052*l)*S,o=-.871+.047*l;it(a,o,-.029,.085,.113,.098,b),Pt(a,o,.068,.069,.085,11)}}}function Ce(){Lt(1.018,.015,O),to(x,R,(l,a,o,r)=>Ue(.167+.095*r+.087*a-.313*Ie(0,o-.745),a+.626));for(const l of[-1,1]){const a=A?11:19;for(let o=0;o<a;o++){const r=2.34*o/a+.069*p(),i=.703+.194*p(),s=l*t(r)*i,f=j(r)*i,y=.113+.149*p()+.06*f;it(s,f,-.089,.17,.184,y+.089,x,R),A||(Ht(s,f,.074,.199+.167*p(),2,y*.77),Pt(s+l*.062,f-.052,y*.93,.079,.067,11),it(s+l*.106,f-.074,-.042,.074,.134,y*.62+.042,x,R))}}Dt(.544,-.039,54,.64),Y(.11,.24),c(0,0,-.21,1.23,1.242,.321,v,.946),c(0,0,.09,1.191,1.205,.022,R);for(const l of[-1,1]){for(const r of[-1,1]){const i=l*.483,s=r*.48;c(i,s,.11,.197,.164,.084,v,.84),c(i,s,.193,.164,.14,.018,R)}const a=r=>[l*(.26+.344*r),-.604-.029*t(7*r)-.014*j(14*r),.204+.071*r+.023*t(10*r)+.016*t(24*r)];for(let r=0;r<9;r++){const[i,s,f]=a(r*.125);it(i,s+.042,-.041,.086,.106,f+.033,x,R),it(i,s-.073,-.044,.064,.08,.093+.052*p(),x,R,6),A||(Pt(i,s+.074,f,.054,.047,9),r%3===1&&co(i,s-.018,f,.138))}const o=A?8:46;for(let r=0;r<o;r++){const i=r/o,s=.58+.318*t(15*i)+.315*p();if(!A&&(i>.31&&i<.39||r%17===3))continue;const[f,y,w]=a(i),z=.139+.053*s+.032*j(11*i),F=(.64+.63*p())/o,Q=(oe,He)=>{const[tt,Rt,_e]=a(i+He);return[tt+l*.027*oe*(t(31*i)+He*26),Rt-z*oe,_e-(_e-.012)*oe*oe]};te(O,[f,y+.054,w],Q(0,0),Q(0,F),[f+l*F*.344,y+.054,w]);for(let oe=0;oe<6;oe++)te(Ge,Q(oe/6,0),Q(oe/6,F),Q((oe+1)/6,F),Q((oe+1)/6,0));if(!A){const[oe,He]=Q(1,0);it(oe,He,.01,.019,.017+.041*p(),.01+.009*p(),Be,Be,5),r%5===2&&it(oe,He-.033,-.018,.028,.018,.052,x,R,6)}}for(const r of[.216,.627,.731,.81]){const i=l*r,s=-.615+.037*p(),f=.112+.114*p();if(it(i,s,-.016,.117,.11,f+.016,x,R),!A){for(let y=0;y<5;y++)Pt(i+.088*(p()-.5),s+.092*(p()-.5),.91*f,.082,.095,11);co(i,s-.085,f,.127)}}Wt(.679*l,-.776,.018,.271,x)}const S=ee.length;kt(0,-.966,0,.315,.38,.114,v),De.push([S,ee.length])}function et(S,l,a){if(A)return;const o=fe*p(),r=.23*a,i=z=>[S+r*j(o)*z*z,l+r*t(o)*z*z,.069+a*z],s=(z,F)=>[i(F)[0]+j(z)*(.011+.008*(1-F)),i(F)[1]+t(z)*(.011+.008*(1-F)),i(F)[2]];for(let z=0;z<6;z++){const F=z*fe/6,Q=(z+1)*fe/6;for(let oe=0;oe<7;oe++)te(oe%3?qe:Ne,s(F,oe/7),s(Q,oe/7),s(Q,(oe+1)/7),s(F,(oe+1)/7))}const[f,y,w]=i(1);ke(f,y,o,()=>Et(14,0,z=>{const F=.113+.077*p(),Q=.074+.074*p()-.113*(z%3===0),oe=(He,tt)=>[He*.024+.022*tt*tt,-tt*F,w+Q*tt+.083*t(tt*2.93)-tt*.091-.014*H(He)];for(const He of[-1,1])for(let tt=0;tt<13;tt++){const Rt=tt/13,_e=He*(.28+.727*t(Rt*le))*(.813+.25*p());te(z%3?Te:R,oe(0,Rt),oe(_e,Rt+.093),oe(_e,Rt+.124),oe(0,Rt+.077)),te(R,oe(0,Rt),oe(.075*He,Rt),oe(.075*He,Rt+.077),oe(0,Rt+.077))}}))}function ut(){to(q,q,(l,a,o,r)=>.046+.029*r+.022*t(7*l-8*a)-.22*Ie(0,o-.83)-.107*me((-a-.51)/.18)*me((.33-H(l))/.136)),Dt(.435,.003,44,-.74),Y(.087,.234),c(0,-.018,-.045,1.016,1.238,.153,v,.946);for(const l of[-1,1])c(.274*l,-.725,-.067,.272,.346,.136,q,.94);for(const l of[-1,1]){c(l*.576,0,.019,.17,1.325,.039,O);for(const a of[-1,1])c(l*.576+a*.096,0,.006,.023,1.36,.069,v);for(let a=0;a<7;a++){const o=.54-.175*a;if(c(l*.725,o,-.17,.129,.174,.259,a%2?b:q,.91),a%2===0&&et(l*.721,o,.167+p()*.172),!A){for(let r=0;r<3;r++)Pt(l*.71,o+.054*(r-1),.084,.059,.066,11);Wt(l*.82,o,.052,.107,q,8)}}for(let a=0;a<4;a++){const o=.231*l,r=-.524-.104*a,i=a<1?.109:.069;c(o,r,i,.113,.098,.026,v),c(o,r,i+.026,.074,.092,.046,q,.81),Xe(o,r-.024,i+.057,.029,.054,b,9,.021),c(o,r-.027,i+.102,.049,.039,.012,I,.8);for(const s of[-1,1])c(o+s*.024,r-.052,i+.026,.017,.063,.019,M),c(o+s*.023,r-.024,i+.067,.018,.028,.039,q,.49);if(!A){c(o,r-.051,i+.075,.008,.013,.015,v,.5);for(let s=0;s<3;s++)c(o,r-.028,i+.091+s*.007,.047,.04,.002,m)}}for(const a of[-1,1])c(.425*l,.462*a,.106,.093,.093,.28,b,.49);for(let a=0;a<(A?4:11);a++){const o=l*(.325+.56*p()),r=-.763+p()*.224;it(o,r,-.065,.115,.086,.092+.087*p(),b,q),Wt(o,r-.076,.03,.117,q,6)}}const S=ee.length;kt(0,-1,.011,.277,.395,.101,M),De.push([S,ee.length])}function gt(){Lt(1.085,.015,O,62),to(x,xe,(l,a,o,r)=>{const i=.193-.527*(o-.45)+.063*r+.052*t(5*l+2*a),s=me((-a-.263)/.19)*me((.307-H(l))/.168);return i*(1-s)+(.059+.44*(.592+a))*s}),Dt(.494,-.039,44,-.72),Y(.08,.355),it(0,.088,-.133,.689,.495,.36,x,xe,22);const S=A?18:39;for(let l=0;l<S;l++){const a=fe*l/S,o=.669+.066*p()+.107*t(3*a)-.056*t(5*a),r=o*j(a),i=o*t(a),s=.087+(.837-o)*.58+p()*.069;if(!(i<0&&H(r)<.317)&&(it(r,i,-.096,.098+.093*p(),.106,.096+s,x),!A)){const f=.889+.133*t(4*a-.6)+.095*p();it(f*j(a),f*t(a),-.043,.088,.106,.089+.071*p(),x),Wt(f*j(a),f*t(a),.017,.167,x,6)}}c(0,-.48,-.04,.309,.26,.151,x),kt(0,-.825,.013,.231,.226,.096,b);for(const l of[-1,1])it(.219*l,-.663,-.053,.093,.118,.184,x,b),Wt(.216*l,-.784,.016,.118,x,6);for(const l of[-1,1])it(l*.584,-.344,-.087,.133,.164,.356,x,b),Ft(l*.584,-.344,.257,.05,l===1?.21:.106);ke(-.398,-.583,.41,()=>{const l=(y,w,z)=>[y,z*j(w),.208+y*.26+z*t(w)],a=(y,w)=>Array.from({length:16},(z,F)=>{const Q=fe*F/16,oe=.0014*t(5*Q+y)+9e-4*j(3*Q),He=y+(y<0?1:-1)*(w?oe:.005);return l(He,Q,w?.049+oe:.054)}),o=a(-.159,!1),r=a(.17,!1),i=a(-.159,!0),s=a(.17,!0);for(let y=0;y<16;y++){const w=(y+1)%16;te(M,o[y],o[w],r[w],r[y]),te(M,s[y],s[w],l(.17,0,0))}const f=K;for(let y=0;y<16;y++){const w=(y+1)%16;te(M,i[y],i[w],o[w],o[y]),te(M,r[y],r[w],s[w],s[y]),te(M,i[w],i[y],l(-.159,0,0))}K=f})}function ht(){Lt(1.055,.015,O),Dt(.472,-.049,52,.78),Y(.086,.225),to(xe,u,(S,l,a,o)=>.148+.132*l-.45*Ie(0,a-.512)+.11*o),it(0,.081,-.11,.587,.661,.231,xe,u,22);for(const S of[-1,1])for(let l=0;l<(A?9:21);l++){const a=-.613+1.42*p(),o=S*(.414+.422*p()-.124*a*a),r=.086+.077*a+.096*p();it(o,a,-.044,.082+.079*p(),.213,.044+r,xe,u)}for(let S=0;S<(A?9:51);S++){const l=p()*1.53-.765,a=-.571-.414*p()+.13*t(7*l),o=.021+.126*p()**2;it(l,a,-.018,o,o*(.48+.41*p()),.039+.319*o*p(),ze,u,7),!A&&S%3===0&&Wt(l,a-.074,.015,.157,u,5)}}function bt(){to(b,R,(S,l,a,o)=>.106+.044*o-.34*Ie(0,a-.649)),Dt(.609,-.009,52,.5),Y(.105,.316),Xe(0,0,-.056,.674,.165,R,12),Et(8,.722,S=>{if(S===0){for(const l of[-1,1])Nt(l*.217,0,.014,.168,.08,.155,v);pt(0,0,.058,.179,.113,.125,.041,b);for(const l of[-1,1])bo(.144*l,0,.036,.054,.268,!1)}else Nt(0,0,.012,.598,.075,.159,v);if(bo(.297,0,.012,.079,.265,S===3||S===4),S%3===1&&xt(.297,0,.277,.173,D),S!==0)for(let l=-2;l<3;l++)c(.096*l,-.042,.018,.037,.035,.133,b,.59)}),c(0,-.82,.042,.189,.478,.041,qe);for(let S=0;S<12;S++)c(0,-1.036+.039*S,.082,.203,.036,.012,Ne);for(const S of[-1,1]){for(let l=0;l<4;l++)c(.096*S,-1.026+l*.084,.052,.016,.018,.098,qe);for(let l=0;l<(A?8:21);l++){const a=p()*le*.905,o=.795+.129*p(),r=S*o*t(a),i=o*j(a),s=.067+.057*p();if(it(r,i,-.052,.102,.095,.052+s,b,R),!A){Wt(r*1.09,i*1.09,.029,.16,b,5);for(let f=0;f<4;f++)Pt(r+.075*(p()-.5),i+.053*(p()-.5),s*.813,.042,.054,8);l%6===0&&i>-.46&&ko(r,i,.079,.137+p()*.096)}}}}function Ct(){A&&Xe(0,0,.005,1.18,.01,O,76),to(x,R,(a,o,r,i)=>Ue(.31+.047*i-1.13*(r-.405),o+.648+H(a)*.49)),Dt(.464,-.037,42,-.58),Y(.09,.45),it(0,.083,-.114,.565,.493,.407,x,R,18);for(const a of[-1,1])for(let o=0;o<(A?12:26);o++){const r=p()*le*.823,i=.435+.133*p(),s=a*i*t(r),f=i*j(r),y=(.71-i)*.77+.054+.1*p()+f*.04;it(s,f,-.053,.088+p()*.055,.111,y+.053,x,o%4?R:x),A||Ht(s,f,.043,.131,2,y*.88)}const S=a=>1.14+.043*t(3*a)+.032*t(7*a)+.019*t(13*a);if(A){const o=(r,i,s)=>[i*t(r),-i*j(r),s];for(let r=0;r<67;r++){const i=r*fe/67,s=(r+1)*fe/67;te(r%5?R:x,o(i,S(i),.033),o(s,S(s),.033),o(s,1.32+.061*t(4*s),.09),o(i,1.32+.061*t(4*i),.09))}}for(const[a,o]of[[.124,.32],[.52,.24],[1.74,.31],[2.31,.38],[4.11,.33],[5.76,.4]])for(let r=a;r<a+o;){const i=.048+.051*p();ke(0,0,r+.5*i,()=>{const s=S(r)+.025;c(0,-s,-.043,i*s-.003,.089,.132+.01*p(),v),p()>.19&&c(0,-s,.091,i*s-.006,.096,.016,b)}),r+=i}const l=A?42:128;for(let a=0;a<l;a++){const o=.207+(fe-.414)*(a+p())/l,r=.41+.31*j(6*o)+.27*t(13*o),i=S(o)+.011+.046*p();ke(0,0,o,()=>{if(p()<.26+r&&it(0,-i,-.054,.053+.09*p(),.065+.074*p(),.101+.12*p(),x,p()>.68?R:xe),!A){p()<.77&&Wt(0,-i+.051,.02,.097,x,5);for(let s=0;s<4+r*7;s++){const f=p()*.102-.051,y=-i-.038-.21*p(),w=.03+.11*p();Pt(f,y,.076,.04+.052*p(),w,8),s===1&&Pt(f,-i+.046,.014,.042,.084,12)}if(p()<.25+r*.39){const s=(.117+.23*p())*(j(o)>.63?.52:1);Ht(0,-i-.217,.127,s,2+Math.floor(3*p()),.083)}}})}if(!A){for(let a=0;a<9;a++){const o=.009*a*a,r=-1.517-.054*a;for(let i=-2;i<=2;i++)a>3&&p()<.19||c(.046*i+.29*o+.007*p(),r,.067,.039+.006*p(),.047,.035+.012*p(),p()<.44?b:v)}for(const a of[-1,1])for(let o=0;o<5;o++){const r=a*(.171+.019*p())+.003*o*o,i=-1.32-.085*o;c(r,i,.079,.039,.045,.107+.027*t(o*1.5),b),o<4&&c(r,i-.044,.147,.018,.091,.019,qe),Wt(r+.06*a,i,.099,.123,xe,5),Pt(r+.041*a,i,.09,.088,.12,14)}}c(0,-1.177,-.038,.319,.152,.242,v),c(0,-1.181,.204,.329,.156,.013,M),kt(0,-1.488,.085,.232,.234,.132,b);for(const a of[-1,1])c(a*.137,-1.188,.187,.047,.165,.072,b),c(a*.137,-1.123,.257,.053,.053,.024,M)}function oo(){Y(.31,.78),c(0,-.586,-.054,.325,.196,.227,v),c(0,-.583,.173,.331,.199,.044,b);for(const f of[-1,1])bo(f*.169,-.59,.047,.065,.446,!1),c(f*.141,-.651,.167,.052,.05,.36,b),c(f*.141,-.651,.513,.061,.061,.022,M),c(f*.141,-.678,.402,.024,.012,.056,Ne),c(f*.116,-.695,.161,.035,.048,.051,Ne);const S=ae.length,l=ee.length;c(0,ne-Ze/2,ce-.013,.211,Ze,.034,qe);for(let f=0;f<14;f++){const y=ne-Ze*(f+.5)/14;c(0,y,ce-.016,.212,.028,.04,f%4?qe:Ne)}for(const f of[-1,1]){if(c(f*.1,ne-Ze/2,ce-.022,.018,Ze,.058,T),c(f*.1,ne-Ze/2,ce+.034,.018,Ze,.005,m),!A)for(let y=0;y<8;y++)c(f*.091,ne-.028-.052*y,ce-.028,.012,.012,.008,I);ke(0,ne-Ze/2,f*.407,()=>c(0,0,ce-.024,.013,.41,.008,Ne))}for(const f of[.026,.126,.292,.399])c(0,ne-f,ce-.024,.219,.016,.011,T),c(0,ne-f,ce+.022,.218,.013,.008,Ne);c(0,ne-.218,ce-.028,.065,.081,.01,m),De.push([l,ee.length]);const a=ae.length,o=A?12:25;for(const f of[-1,1])for(let y=0;y<o;y++){const w=y/o,z=y%2?.0042:.0031;c(f*.106,w+.5/o,-z,z*2,1.03/o,z*2,y%2?T:Ne)}const r=ae.length,i=ae.slice(S,r);let s=-1;Me=(f,y)=>{if(s===y)return;s=y;const w=we(y,.384,.024),z=(1-y)*1.546,F=j(z),Q=t(z);for(let oe=S;oe<r;oe+=8){const He=oe-S;if(oe<a){const tt=ne-i[He+1],Rt=i[He+2]-ce;f[oe+1]=ne-tt*F+Rt*Q,f[oe+2]=ce+tt*Q+Rt*F}else{const tt=i[He+1],Rt=i[He+2];f[oe]=i[He]*(1.24-.24*tt),f[oe+1]=-.664+tt*(w[1]+.664)+Rt*(1-y),f[oe+2]=.496+tt*(w[2]-.496)-.018*t(le*tt)*y+Rt}}return[S,f.subarray(S,r)]}}const At=[];function It(S,l,a,o,r){At.push({x:S,y:l,z:a,r:o,light:r}),Xe(S,l,a,o*.126,o*.253,X,9,o*.2)}function so(){Y(.55,1.32);const S=ae.length,l=[],a=[],o=[],r=(z,F)=>l.push({delay:z,start:F,end:ae.length});for(const{x:z,y:F,z:Q,r:oe,light:He}of At){const tt=.07+.64*W(z,F+.78)+.08*j(21*z),Rt=A?2:3,_e=oe*(Q<.12?1.19:1.05);for(let dt=0;dt<Rt;dt++){const Yt=ae.length,$t=(A?7:10)-dt,yo=1-.206*dt,mo=dt===Rt-1;for(let Ao=0;Ao<$t;Ao++){const an=fe*Ao/$t+dt*.63+z*7+F,Uo=j(an),Ho=t(an),yn=yo*(.964+.066*j(Ao*3+17*F)),Cn=.99+.056*t(an*4.1)+.029*dt,en=(fn,kn)=>{const hn=t(fn*le),dn=hn*kn,wn=.085*(1-fn)+.316*hn*(1-.19*dt)+.016*fn,Sn=Cn*fn-.052*H(dn),qn=yn*(.039+.961*fn),Bn=(.32+.203*dt)*fn-.098*hn+.112*H(dn),An=dn*(.158-.017*dt),Tn=dn*(.29-.025*dt);return{p:[z+_e*(Uo*wn-Ho*An),F+_e*(Ho*wn+Uo*An),Q+_e*Sn],delta:[_e*(Uo*(qn-wn)-Ho*(Tn-An)),_e*(Ho*(qn-wn)+Uo*(Tn-An)),_e*(Bn-Sn),_e*fn*.186]}},zn=(fn,...kn)=>{te(fn,...kn.map(hn=>hn.p));for(const hn of kn)o.push(...hn.delta)},Rn=en(0,0),In=en(1,0);for(const fn of[-1,1]){const kn=en(.35,fn),hn=en(.35,0),dn=en(.68,fn),wn=en(.68,0),Sn=mo||He&&dt>0?Be:Ve;zn(Sn,Rn,kn,hn),zn(Sn,kn,dn,wn,hn),zn(dt===1||He?Be:Sn,dn,In,wn)}}r(tt+.263*dt,Yt)}}const i=new Float32Array(o);function s(z,F,Q,oe,He,tt){const Rt=ae.length;ke(z,F,Q,tt),a.push({start:Rt,end:ae.length,height:oe,delay:He})}for(const z of[-1,1]){const F=z<0,Q=z*(F?.86:.92),oe=F?.215:.14,He=F?.195:.192;s(Q,oe,z*.34,F?.64:.51,F?.63:.94,()=>{c(0,0,He,.28,.134,.055,b,.95),c(0,-.003,He+.055,.315,.144,.023,M);for(let _e=0;_e<5;_e++)c((_e-2)*.056,-.065,He+.021,.022,.031,.034,m),A||c((_e-2)*.056,.064,He+.018,.027,.022,.031,v);for(let _e=0;_e<3;_e++)c((_e-1)*.086,0,He+.078,.085,.102,.05,v);c(z*.079,0,He+.128,.118,.103,.046,b,.9),it(z*.094,0,He+.17,.056,.048,.039,b,R,7,!0)});const tt=z*(F?.695:.805);s(tt,F?-.451:-.49,-z*.33,F?.36:.69,F?1.16:.52,()=>{c(0,0,.137,.127,.097,.087,v),c(0,0,.224,.151,.12,.026,M),c(0,0,.25,.092,.078,.06,b,.94),it(.008,.003,.302,.045,.037,.033,v,b,6,!0);for(const _e of[-1,1])c(_e*.05,-.051,.14,.014,.017,.081,b)});for(let _e=0;_e<(A?4:9);_e++){const dt=(_e+1)*2.4+z*.39,Yt=.09+.035*(_e%4),$t=z*(.91+Yt*j(dt)),yo=-.092+.39*t(dt),mo=yo<-.28?.025:.12+.06*j(dt),Ao=.015+.019*(.5+.5*j(dt*3.1));s($t,yo,z*dt,.22+.49*(.5+.5*t(3.3*dt)),.51+.121*_e+.14*z,()=>{_e%3?c(0,0,mo-Ao*.42,2.1*Ao,1.45*Ao,1.53*Ao,_e%2?b:v,.88):it(0,0,mo-Ao*.45,Ao,.83*Ao,1.49*Ao,b,M,6,!0)})}}const f=ae.length,y=new Float32Array(ae.slice(S,f));let w=-1;Me=(z,F)=>{if(F===w)return;w=F;const Q=4.2*C(F);for(const oe of l){const He=me((Q-oe.delay)/1.62),tt=4*He*(1-He);for(let Rt=oe.start;Rt<oe.end;Rt+=8){const _e=Rt-S,dt=_e/2;z[Rt]=y[_e]+i[dt]*He,z[Rt+1]=y[_e+1]+i[dt+1]*He,z[Rt+2]=y[_e+2]+i[dt+2]*He+i[dt+3]*tt}}for(const oe of a){const He=oe.height*me((Q-oe.delay)/2.36);for(let tt=oe.start;tt<oe.end;tt+=8)z[tt+2]=y[tt-S+2]+He,z[tt+7]=He}return[S,z.subarray(S,f)]}}function Vt(){Lt(1.43,.015,O),to(x,R,(S,l,a,o)=>.104+.113*o+.065*l-.46*Ie(0,a-.69)-.91*Ie(0,-l-.23)),Dt(.482,-.049,52,0),Y(.09,.32),c(0,.09,-.049,1.07,.869,.195,b);for(const S of[-1,1]){for(let l=0;l<10;l++){const a=2.03*l/10,o=.63+p()*.18,r=S*o*t(a),i=o*j(a),s=.079+.072*p()+.072*i;it(r,i,-.08,.132,.162,s+.08,x,R),l<8&&l%2===1&&Ht(r,i,.075,.18+.25*p(),2,s),A||Pt(r,i,s-.006,.091,.097,12)}for(let l=0;l<4;l++){const a=S*(.53+.145*l),o=-.217-.064*l;c(a,o,-.014,.139,.19,.117,b),c(a,o,.103,.146,.208,.029,v);const r=[.21,.369,.091,.057][S>0?l:3-l];c(a,o,.132,.081,.078,r,b,.92),c(a,o,.145+r,.108,.097,.032,v),A||co(a,o-.05,.145+r,r+.05),Wt(a,o-.13,.036,.134,x,6)}}for(const S of[-1,1]){const l=S<0?[-.86,.215,.195]:[.92,.14,.192];it(l[0],l[1],-.067,.146,.103,l[2]+.072,x,R,9),c(S<0?-.695:.805,S<0?-.451:-.49,.015,.145,.105,.122,b)}for(const[S,l]of[[-.57,-.59],[.58,-.49],[-.39,-.93],[.37,-.96],[.98,-.041],[-.99,.114],[-.71,.76],[.74,.74],[.02,1.02]])for(let a=0;a<(A?6:16);a++){const o=a*2.4,r=.189*Math.sqrt(a/16),i=S+r*j(o),s=l+r*t(o),f=.028+.042*p();if($e(i,s,.02+p()*.006,[[0,0],[f,.003],[f*.92,.008],[0,.004]],a%3?Te:R,11,o,fe-.25),a%6===0){const y=.055+p()*.045;Xe(i,s,.019,.002,y-.019,Te,5),It(i,s,y,a===0?.082:a===6?.052:.046,a===6)}}}function Zt(){Y(.18,.35),c(0,.08,.13,1.14,.91,.053,v),c(0,.08,.183,1.062,.861,.052,b),c(0,.08,.235,1.12,.91,.03,M);const S=ee.length;eo(0,-.876,.003,.347,.51,.262,16,v),De.push([S,ee.length]);function l(r,i,s,f,y,w){ke(r,i,0,()=>{const z=oe=>f*(1-.18*oe-.45*oe*oe),F=A?Math.ceil(w/2):w;for(let oe=0;oe<F;oe++){const He=oe/F,tt=z(He),Rt=z((oe+1)/F),_e=s+He*y*.78,dt=y*.78/F;c(0,0,_e,2*tt,2*tt,dt+.001,oe%3?v:b,Rt/tt);for(let Yt=0;Yt<4;Yt++)ke(0,0,Yt*le/2,()=>{if(c(0,-tt,_e,.83*tt,.33*tt,dt+.002,v,.95),!A){for(const $t of[-1,1])c(.583*$t*tt,-tt,_e,.17*tt,.146*tt,dt+.002,b,.96),c($t*.315*tt,-1.16*tt,_e,.064*tt,.092*tt,dt+.001,M,.88);c(0,-1.174*tt,_e,.36*tt,.042*tt,.83*dt,oe%4?b:m,.86)}});oe%3===0&&c(0,0,_e,2.092*tt,2.092*tt,dt*.28,b)}const Q=s+.769*y;$e(0,0,Q,[[.36*f,0],[.57*f,.018*y],[.58*f,.047*y],[.44*f,.071*y],[.38*f,.091*y],[.19*f,.13*y,I],[.16*f,.154*y],[0,.165*y]],M,24),Et(A?10:20,.53*f,()=>Xe(0,0,Q+.014*y,.074*f,.054*y,M,7,.036*f)),$e(0,0,s+.89*y,[[.16*f,0],[.112*f,.017*y],[.18*f,.036*y],[.12*f,.068*y],[.05*f,.078*y],[0,.127*y]],I,12)})}function a(r,i,s,f,y){c(r,i,s,y*2.77,y*2.77,f*.16,b,.9),$e(r,i,s,[[y*1.35,f*.15],[y*1.2,f*.22],[y*1.32,f*.25,M],[y,f*.29],[.89*y,f*.74],[1.109*y,f*.77,m],[1.22*y,f*.79],[1.08*y,f*.86],[y*1.56,f*.92,M]],v,8,le/8),c(r,i,s+f*.92,y*3.34,y*3.34,f*.08,b)}Y(.29,.76);const o=.155;c(0,o,.265,.568,.524,.333,v),c(0,o,.279,.602,.566,.049,b),c(0,o,.328,.624,.58,.019,M);for(let r=0;r<4;r++)ke(0,o,r*le/2,()=>{const i=r%2?-.284:-.262;c(0,i-.004,.341,.124,.015,.195,xe);for(const s of[-1,1])c(s*.018,i-.013,.354,.013,.01,.102,Z);uo(0,i-.016,.48,.021,m,X,12);for(const s of[-1,1])a(s*.074,i-.014,.322,.192,.009),a(s*.221,i-.015,.339,.2,.018),c(s*.158,i-.004,.362,.046,.025,.154,b,.9);c(0,i-.012,.513,.196,.052,.022,M),c(0,i-.012,.535,.176,.058,.046,b,.52)});c(0,o,.56,.642,.6,.026,b),c(0,o,.586,.667,.62,.022,M,.95),c(0,o,.608,.611,.58,.026,b),Y(.39,.71);for(const r of[-1,1]){for(let i=0;i<3;i++)a(r*.161,-.348+i*.111,.265,.201,.021);c(r*.182,-.26,.467,.123,.285,.023,b),c(r*.454,-.135,.265,.17,.18,.154,v),c(r*.454,-.135,.419,.188,.2,.022,M),c(r*.454,-.223,.278,.063,.018,.109,xe);for(const i of[-1,1])c(r*.454+i*.011,-.236,.295,.008,.014,.054,X);uo(r*.454,-.238,.366,.013,I,X,10),l(r*.454,-.135,.44,.081,.221,7);for(let i=0;i<3;i++)a(r*.46,.073+i*.161,.265,.17,.016);c(r*.46,.217,.434,.112,.47,.039,b,.94);for(let i=0;i<3;i++)co(r*.477,.216-i*.083,.463,.112+i*.032);for(let i=0;i<2;i++){const s=-.47-i*.22,f=.247-i*.114;Xe(r*.23,s,-.03,.043,f+.03,b,8,.026),Xe(r*.23,s,f,.023,.03,M,12,.052),It(r*.23,s,f+.031,.062,!1)}}c(0,-.238,.466,.452,.336,.027,M);for(let r=0;r<5;r++){const i=.469-r*.063;c(0,-.232,.493+r*.032,i,.34-r*.04,.032,r%2?b:v,.89)}Xe(0,-.232,.653,.064,.02,M,14,.046),fo(0,-.232,.671,.073),c(0,-.111,.265,.141,.071,.178,re),pt(0,-.168,.265,.104,.112,.036,.016,m),uo(0,-.153,.377,.033,I,X,16);for(const r of[-1,1])c(r*.046,-.154,.269,.004,.008,.108,X),A||a(r*.092,-.164,.265,.19,.012);Xe(0,-.198,.265,.038,.033,m,10,.029),It(0,-.198,.298,.051,!1),Y(.58,1.28),l(0,o,.634,.232,.53,16),Y(.72,1);for(const r of[-1,1])for(const i of[-1,1])l(.237*r,o+.213*i,.634,.067,.212,6)}function jt(S){return .285-.139*me((H(S)-.722)/.518)}function Qt(){Lt(1.17,.002,O);const S=o=>.106*t(4*o+.6)+.054*o,l=(o,r)=>{const i=H(o-S(r)),s=jt(o)-.023,f=me((i-.36)/.22)*(1-me((H(r+.203+.055*o)-.12)/.19));return(-.07+.252*me((i-.342)/.244)+.021*t(r*12+o*3)+.24*me((r+.16)/.91)*me((i-.29)/.32)-.036*j(9*o-4*r))*(1-f)+s*f},a=(o,r,i)=>{const s=-1.34+r*.06825,f=S(s)+o*(.302+i*.055+.037*t(10*s+i*.8)),y=me((W(f,s)-.94)/.49)*me((H(s+.203+.055*f)-.156)/.25);return[f,s,l(f,s)-.47*y+.012*p()]};for(const o of[-1,1]){const r=Array.from({length:41},(i,s)=>Array.from({length:22},(f,y)=>a(o,s,y)));for(let i=0;i<40;i++)for(let s=0;s<21;s++){const f=[r[i][s],r[i][s+1],r[i+1][s+1],r[i+1][s]];te(s<4?x:s<6?b:R,...o===1?f:f.reverse())}for(let i=0;i<(A?24:70);i++){const s=p()*1.94-.95,f=S(s)+o*(.29+p()*.35),y=l(f,s);if(H(s+.203+.055*f)<.239||W(f,s)>1.06)continue;const w=.018+.065*p();it(f,s,-.05,w,w*.78,.064+Ie(0,y)+w*.45,x,i%3?b:R,6)}for(let i=0;i<(A?5:17);i++){const s=p()*1.28-.45,f=S(s)+o*(.59+p()*.36);if(W(f,s)>1.03||H(s+.203+.055*f)<.24||o>0&&s>.04&&s<.53)continue;const y=Ie(.065,l(f,s)-.098);Ht(f,s,.093,.18+.169*p(),2,y)}for(let i=0;i<8;i++){const s=o*(.47+p()*.18),f=-.82+.27*p();it(s,f,-.055,.113,.081,.11+p()*.09,x,b)}}for(let o=0;o<(A?12:45);o++){const r=-.89+1.71*p(),i=S(r)+(.11+p()*.19)*(o%2?1:-1);if(H(r+.17)<.147)continue;const s=.008+p()*.024;it(i,r,-.04,s*1.28,s*1.73,.04+s,xe,b,6)}}function Jt(){Y(.116,.55);const S=ee.length;ke(0,-.203,-.055,()=>{for(const l of[-1,1]){c(.515*l,0,-.077,.282,.238,.315,x,.94);const a=.198*l;for(let o=0;o<6;o++){const r=-.029+.039*o;c(a,0,r,.09-.002*o,.238,.041,o%2?b:x,.994);for(const i of[-1,1]){const s=[a,.181*i,r],f=[a-.04,.108*i,r],y=[a+.04,.108*i,r],w=z=>[z[0],z[1],z[2]+.038];te(b,f,s,w(s),w(f)),te(x,s,y,w(y),w(s)),te(v,w(f),w(y),w(s))}}}for(let l=0;l<5;l++)for(const[a,o]of[[-.319,.229],[0,.399],[.319,.229]])c(a,-.1+.05*l,.202,o,.049,.049,l%2?v:b);c(0,0,.246,1.465,.231,.038,b);for(const l of[-1,1]){c(l*.67,0,-.043,.22,.259,.298,x,.93);for(const r of[-1,1])c(l*.689,.122*r,.18,.122,.051,.117,b),c(l*.689,.122*r,.297,.128,.057,.037,v);const a=(r,i,s,f)=>[l*r,i*s,f],o=A?11:23;for(let r=0;r<o;r++){const i=.73+r*.76/o,s=.73+(r+1)*.76/o,f=jt(i),y=jt(s),w=.108+.041*me((i-.74)/.51),z=.108+.041*me((s-.74)/.51),F=oe=>a(i,oe,w,f),Q=oe=>a(s,oe,z,y);te(r%4?b:v,F(-1),Q(-1),Q(1),F(1));for(const oe of[-1,1])te(x,F(oe),Q(oe),a(s,oe,z,.045),a(i,oe,w,.045)),te(R,a(i,oe,w,f-.008),a(s,oe,z,y-.008),a(s,oe,z+.169,y-.108),a(i,oe,w+.169,f-.108)),r<9&&!A&&c(l*(i+s)*.5,oe*w,f-.026,.035,.021,.047,b)}}for(let l=0;l<30;l++)c(-.703+.0485*l,0,.281,.047,.18,.005,l%3?b:v);for(const[l,a]of[[0,.157],[-.309,.069],[.309,.069]]){const o=A?7:15,r=(i,s,f)=>[l+(a+f)*j(le*i/o),s*.121,.205-.65*a+.65*(a+f)*t(le*i/o)];for(let i=0;i<o;i++){const s=.024+(i===o>>1?.01:0);for(const f of[-1,1]){te(i%3?b:v,r(i,f,0),r(i+1,f,0),r(i+1,f,s),r(i,f,s));const y=r(i,f,s),w=r(i+1,f,s);te(x,y,w,[w[0],w[1],.246],[y[0],y[1],.246])}te(xe,r(i,-1,0),r(i+1,-1,0),r(i+1,1,0),r(i,1,0))}}for(const l of[-1,1]){c(0,l*.103,.259,1.46,.036,.042,x);for(let a=0;a<19;a++){const o=-.685+.076*a;if(c(o,.106*l,.297,.075,.042,.016+.005*p(),a%4?v:b,.97),!A)for(let r=0;r<2;r++)c(o+.021*(r%2),.122*l,.258+.021*r,.072,.011,.021,a%3?b:xe)}}}),De.push([S,ee.length]),Y(.28,.71),it(.48,.326,-.08,.349,.314,.47,x,R,14),it(.595,.22,.005,.282,.244,.424,b,R,12);for(let l=0;l<8;l++)c(.531,0+l*.031,.257+l*.021,.139,.037,.023,v);ke(.518,.332,.08,()=>{Y(.42,.987),c(0,0,.36,.44,.365,.102,x,.936);for(let o=0;o<4;o++)ke(0,0,o*le/2,()=>{const r=o%2?.34:.402,i=o%2?.184:.154,s=.452,f=o===2?.323:.445;c(0,-i,s,r,.038,.094,b);for(let y=0;y<3;y++){const w=(y-1)*r*.322,z=r*.201;if(!(o===2&&y===1)){for(const F of[-1,1])c(w+F*r*.133,-i,s+.074,r*.062,.044,.21,v);pt(w,-i,.551,z,.161,.042,.011,b),c(w,-i,.746,r*.33,.041,f-.277+.01*(y%2),v);for(let F=0;F<3;F++)c(w+(F-1)*r*.103,-i,s+f,.041,.041,.022+p()*.078,b)}}o!==2&&(c(0,-i,.813,r+.012,.052,.025,b),c(0,-i,.877,r+.005,.051,.018,xe));for(const y of[-1,1])c(r*.442*y,-i,.442,.052,.077,.45,b,.72),c(r*.442*y,-i,.429,.079,.102,.14,x,.77)});Y(.61,1.26);const l=.155,a=.112;c(l,a,.43,.159,.143,.613,b,.94);for(let o=0;o<8;o++){const r=o/7,i=.71-r*.38+o%2*.027+p()*.035,s=-.187-o*.035,f=.012+.18*r;it(s,f,-.063,.106,.112,.403-.053*r,x,R,9),c(s,f,.266,.054,.086,i-.266,b,.93),c(s,f,i,.051,.076,.014+p()*.026,v),o%3===0&&c(s,f-.045,.28,.022,.035,i-.318,x,.7)}for(let o=0;o<4;o++)ke(l,a,le*.5*o,()=>{for(let r=0;r<2;r++)c(0,-.073,.894-r*.197,.015,.006,.076,re),c(0,-.076,.889-r*.197,.029,.014,.007,v);c(0,-.078,1.037,.174,.026,.027,x);for(let r=0;r<3;r++)c((r-1)*.068,-.076,1.056,.038,.034,.041+.022*p(),v)});Y(.74,1.4),Xe(l,a,1.029,.006,.325,T,8);for(let o=0;o<18;o++){const r=(f,y)=>[l-.366*f+.104*Math.pow(f,6)*t(y*le),a+.021*t(9*f),1.339-.053*f-.015*t(5*f)-y*(.126-.014*f-.019*f*f)+.018*t(9*f)*f],i=o/18,s=(o+1)/18;for(let f=0;f<4;f++)te(D,r(i,f/4),r(i,(f+1)/4),r(s,(f+1)/4),r(s,f/4))}}),Y(.42,.88);for(let l=0;l<19;l++){const a=-.839+.012*l,o=.57-.031*l,r=.438+.052*t(8*o)+.029*p();c(a,o,.176,.102,.041,r-.176,b,.9),l%3!==0&&c(a,o,r,.099,.039,.016+.049*p(),x)}for(const l of[-1,1]){for(let a=0;a<9;a++){const o=l*(.775+.079*a),r=-.203-.055*o;for(const i of[-1,1]){const s=jt(o)-.035-p()*.049;it(o,r+i*(.211+p()*.056),-.065,.102,.097,s+.065,x,R,7)}}for(const a of[-1,1])Ht(l*1.27,-.203-.07*l+a*.28,.098,.31,3,.128)}for(const l of[-1,1])for(let a=0;a<3;a++){const o=l*(1.275+.102*a),r=-.203-.055*o-.19;Ht(o,r,.035,.295+.045*a,2,.135)}for(let l=0;l<10;l++){const a=.713+.155*p(),o=.05-.07*l;H(o+.203+.055*a)>.19&&Ht(a,o,.038,.149+.09*p(),1,.117)}for(let l=0;l<5;l++)Ht(-.793+.103*l,.19+.047*l,.076,.28+p()*.22,4,.242)}function yt(){to(x,R,(S,l,a,o)=>.094+.026*t(3*S+4*l)+.016*t(8*l-5*S)+.032*l-.108*me((a-.89)/.43));for(let S=0;S<36;S++){const l=fe*S/36,a=1.013*t(l),o=-.786*j(l);H(a)<.334&&o<0||(it(a,o,-.062,.119+.071*p(),.116+.047*p(),.162+.044*p(),x,R,8),S%3===1&&Ht(a,o,.063,.154+.06*p(),2,.071))}for(let S of[-1,1])for(let l=0;l<10;l++){const a=(.225+l*.246)*S,o=1.066*t(a),r=-.941*j(a);H(o)<.335||(it(o,r,-.049,.121,.108,.132+.11*Ie(0,r)+.034*p(),b,R,7),H(o)>.41&&r>-.58&&Ht(o,r,.073,.237+.15*p(),2,.098))}}function io(){const S=le,l=(w,z,F)=>[1.107*z*t(w),-.847*z*j(w),F],a=(w,z,F,Q,oe,He,tt,Rt)=>{const _e=l;for(let dt=0;dt<Rt;dt++){const Yt=w+(z-w)*dt/Rt,$t=w+(z-w)*(dt+1)/Rt;te(tt,_e(Yt,F,He),_e(Yt,Q,He),_e($t,Q,He),_e($t,F,He)),te(tt,_e(Yt,Q,oe),_e($t,Q,oe),_e($t,Q,He),_e(Yt,Q,He)),F>0&&te(tt,_e(Yt,F,oe),_e(Yt,F,He),_e($t,F,He),_e($t,F,oe))}for(let dt of[w,z])te(tt,_e(dt,F,oe),_e(dt,Q,oe),_e(dt,Q,He),_e(dt,F,He))};Y(.074,.23),a(0,fe,0,.941,-.026,.161,q,A?48:98);for(let w=0;w<4;w++)a(0,fe,.25+.072*w,.25+.072*w+.004,.16,.162,v,66);Xe(0,0,.161,.273,.004,M,48),mt(.261,.165,.012,.004,m,52),mt(.218,.165,.005,.004,m,52);for(let w=0;w<16;w++)ke(0,0,w*le/8,()=>{const z=w%2?.121:.208;te(m,[0,z,.169],[-.027,.064,.169],[0,.022,.169]),te(I,[0,z,.169],[.027,.064,.169],[0,.022,.169])});const o=Ve,r=(w,z,F,Q)=>{const oe=(z+w)*.5,He=z-w;c(0,oe,F-.005,Q,He,.005,o);for(const tt of[-1,1])c(tt*(Q*.5-.012),oe,F-.001,.004,He,.002,I)};r(-.802,-.251,.168,.236);for(let w=0;w<7;w++){const z=-1.117+w*.045,F=.03+.023*w;c(0,-1.091+w*.045,.002,.378,.046,.023*(w+1),v),r(z,z+.045,F,.236),c(0,z+.002,F-.025,.236,.004,.025,o);for(let Q of[-1,1])c(.19*Q,-1.091+w*.045,.001,.036,.045,.06+.023*w,v)}const i=(w,z,F,Q,oe,He=D)=>{const tt=(_e,dt)=>[w+(_e-.5)*Q,z-.011*t(fe*4*_e)-.014*dt-.009*t(5*dt+3*_e),F-oe*dt+.031*H(2*_e-1)*dt];let Rt=A?5:16;for(let _e=0;_e<Rt;_e++)for(let dt of[0,.92]){let Yt=_e/Rt,$t=(_e+1)/Rt,yo=dt===0?.92:1;te(dt===0?He:I,tt(Yt,dt),tt(Yt,yo),tt($t,yo),tt($t,dt))}},s=(w,z,F,Q,oe)=>{const He=(tt,Rt)=>[w+(tt-.5)*Q,z-.014*t(le*tt)-.008*Rt,F-oe*(t(le*tt)*.79+.22*Rt)];for(let tt=0;tt<12;tt++)for(let Rt of[0,.895]){const _e=tt/12,dt=(tt+1)/12,Yt=Rt===0?.895:1;te(Rt===0?D:I,He(_e,Rt),He(_e,Yt),He(dt,Yt),He(dt,Rt))}};for(let w=0;w<24;w++){let z=(w+.5)*fe/24,F=j(z)>.53;if(w===0||w===23||w===11||w===12)continue;Y(.1+.128*(1-j(z)),.64);let Q=z-le/24,oe=z+le/24;const He=F?3:6;for(let Yt=0;Yt<He;Yt++){let $t=.444+Yt*.061,yo=.18+Yt*.046;a(Q+.003,oe-.003,$t,$t+.064,.114,yo,v,A?2:4),a(Q+.005,oe-.005,$t+.006,$t+.064,yo,yo+.013,Yt%3?b:M,A?2:4)}a(Q,oe,F?.619:.796,.915,.093,F?.274:.443,x,3),a(Q,oe,F?.623:.793,.923,F?.274:.443,F?.294:.471,M,3);const tt=l(z,.847,0),Rt=le/24,_e=Math.atan2(.847*t(z),1.107*j(z)),dt=2*.847*t(Rt)*W(1.107*j(z),.847*t(z));if(F){ke(tt[0],tt[1],_e,()=>{c(0,-.043,.153,dt,.042,.105,b),c(0,-.052,.25,dt,.06,.027,v)});continue}H(z-le)<.59||ke(tt[0],tt[1],_e,()=>{Y(.32+.067*(w%3),.933);const Yt=.47;pt(0,0,Yt,dt*.737,.159,.076,.027,v),c(0,0,Yt+.16+dt*.361,dt+.004,.095,.043,v),c(0,0,Yt+.19+dt*.361,dt+.006,.115,.016,M),c(dt*.46,0,Yt-.019,.042,.114,.237,v),c(dt*.46,0,Yt+.179,.058,.134,.032,M);for(let $t of[-1,1])c(0,$t*.056,Yt+.183+dt*.361,dt,.011,.01,m),$t>0?s(0,.065,Yt+.185+dt*.36,dt*.951,.066):s(0,-.055,Yt+.185+dt*.36,dt*.951,.066);w%2===0&&(i(dt*.441,-.072,.717,.086,.235),i(dt*.441,.085,.707,.08,.215),ke(dt*.404,0,S-_e,()=>xt(0,0,.75,.14+.04*p(),D)));for(let $t=0;$t<4;$t++){let yo=dt*($t-1.5)*.25;c(yo,-.085,.317,dt*.243,.023,.048,b)}})}Y(.42,1.176);const f=.0265,y=(.48-.159)/9;for(let w=0;w<9;w++){const z=.066+f*w,F=.164+y*w;c(0,z+.003+f*.5,.159,.494,f+.001,y*(w+1)-5e-4,M),r(z,z+f,F+y,.226),c(0,z+.002,F-.002,.226,.004,y+.002,o);for(const Q of[-1,1])c(.101*Q,z,F-.001,.004,.002,y+.002,I)}c(0,.523,.132,.784,.484,.319,v,.975),c(0,.53,.448,.805,.497,.032,M),r(.066+f*9,.601,.485,.226);for(let w of[-1,1]){for(let z=0;z<3;z++){let F=w*(.34+.206*z),Q=.913*t(F),oe=-.735*j(F);ke(Q,oe,F,()=>{c(0,0,.255,.11,.112,.085,v,.91),c(0,0,.337,.127,.124,.012,I),Xe(0,0,.349,.039,.061,m,10,.065),Xe(0,0,.406,.07,.012,M,12);for(let He=0;He<(A?4:15);He++){let tt=.06*t(He*2.4)*Math.sqrt(He/15),Rt=.06*j(He*2.4)*Math.sqrt(He/15),_e=.014+.036*p();it(tt,Rt,.41,.021,.019,_e,Te,He%3?Ve:Te,5)}})}for(let z=0;z<3;z++){let F=w*(.35+.249*z);ke(.994*t(F),-.776*j(F),Math.atan2(.847*t(F),1.107*j(F)),()=>s(0,-.021,.286,.225,.084))}}for(const w of[-1,1]){for(let z=0;z<3;z++){const F=w*(.263+z*.135);c(F,.516,.198,.109,.408,.276,b),c(F,.516,.474,.125,.426,.026,M);for(const Q of[.344,.695])Ft(F,Q,.495,.024,.436);if(z===2)for(let Q=0;Q<2;Q++)Ft(F,.462+.12*Q,.495,.018,.436)}i(w*.407,.302,.938,.155,.367),i(w*.273,.301,.946,.064,.416);for(let z=0;z<4;z++)c(w*.264,.064+.062*z,.16,.041,.068,.055+z*.058,v),c(w*.264,.064+.062*z,.211+z*.058,.05,.069,.011,I);Xe(w*.267,.249,.405,.037,.064,m,12,.017),Xe(w*.267,.249,.468,.034,.021,I,12),fo(w*.267,.249,.486,.066),pt(w*.239,.678,.489,.11,.256,.079,.022,v),pt(w*.409,.678,.489,.11,.256,.079,.022,v)}pt(0,.675,.479,.332,.233,.081,.03,M),c(0,.637,.485,.23,.045,.301,m,.89),c(0,.606,.493,.194,.033,.272,$,.91);for(let w=0;w<9;w++){const z=w*le/4.5;c(.039*t(z),.584,.68+.044*j(z),.011,.012,.014,I)}for(let w of[-1,1])c(w*.079,.585,.605,.005,.01,.151,m);c(0,.563,.483,.222,.141,.085,m),c(0,.559,.566,.24,.15,.027,D);for(let w of[-1,1])c(.109*w,.545,.569,.025,.137,.072,I),fo(.092*w,.619,.77,.061);Y(.64,1.167),c(0,.525,.919,1.134,.452,.043,v),c(0,.525,.955,1.174,.483,.02,I),s(0,.311,.952,.5,.115);for(let w of[-1,1])po(w*.407,.523,.972,.374,.5,.093,Ke,v),c(w*.409,.279,.935,.371,.034,.023,m);po(0,.528,.974,.684,.556,.192,xe,M);for(const w of[-1,1])for(let z=0;z<20;z++){const F=(z+.5)/20;c(w*.34*F,.246,1.149-F*.191,.022,.025,.024,I)}for(let w=0;w<9;w++)c((w-4)*.046,.24,1.012,.014,.018,.092-.016*H(w-4),m);ke(0,.228,0,()=>{for(let w=0;w<12;w++)te(I,[0,.005,1.057],[.061*j(w*fe/12),0,1.057+.061*t(w*fe/12)],[.061*j((w+1)*fe/12),0,1.057+.061*t((w+1)*fe/12)])})}function ao(){Y(0,.18),{7:zt,6:We,4:Ce,8:ut,5:gt,1:ht,9:bt,10:Ct,11:Vt,12:Qt,13:yt}[n]()}function eo(S,l,a,o,r,i,s,f=M){s=A?Ie(4,s>>1):s;for(let y=0;y<s;y++)c(S,l+r*(y+.5)/s,a,o,r/s+.001,i*(y+1)/s,f);for(const y of[-1,1]){const w=S+y*o*.51;for(let z=0;z<4;z++)c(w,l+r*(z+.5)/4,a,.022,r*.25+.002,i*(z+1)/4+.014,m)}}function Ft(S,l,a,o,r,i=M){if(A)return Xe(S,l,a,o,r,i,10);if($e(S,l,a,[[o*1.38,0],[o*1.38,.053*r],[o*1.14,.073*r],[o*1.14,.099*r,m],[o,.113*r],[o*.84,.849*r],[o*1.02,.87*r],[o*1.02,.895*r,m],[o*1.34,.942*r],[o*1.34,r,n===5?M:I],[0,r,i]],i,o>.022?20:12),o>.018){const s=(f,y)=>{const w=fe*f/32,z=o*(f%2?.978:1.055)*(1-y*.16);return[S+z*j(w),l+z*t(w),a+r*(.113+y*.733)]};for(let f=0;f<32;f++)te(i,s(f,0),s(f+1,0),s(f+1,1),s(f,1));c(S,l,a+r-.012,o*2.74,o*2.74,.014,M)}}function fo(S,l,a,o){$e(S,l,a,[[.014,0],[.012,o*.32],[.023,o*.39],[.003,o*.81],[0,o]],I,8)}function xt(S,l,a,o,r=$){Xe(S,l,a,.005,o,m,6),fo(S,l,a+o,.035);for(let i=0;i<6;i++){const s=i/6,f=(i+1)/6,y=(w,z)=>[S+o*.92*w,l+.021*t(7*w),a+o*(.95-.15*w-z*(.46-.1*w))];te(r===Ve||r===D?D:$,y(s,0),y(s,1),y(f,1),y(f,0))}}function Nt(S,l,a,o,r,i,s=b){if(c(S,l,a,o,r,i,s,.96),c(S,l,a+i-.018,o+.017,r+.022,.026,m),!A){const f=Ie(3,Math.round(o/.046));for(const y of[-1,1])for(let w=0;w<f;w++){const z=S+o*((w+.5)/f-.5);c(z,l+y*(r-.022)*.5,a+i,.024,.026,.036,s),n!==10&&w%2===0&&c(z,l+y*r*.494,a+.53*i,.009,.009,.04,re)}}}function Pt(S,l,a,o,r,i){const s=fe*p();for(let f=0;f<i;f++){const y=s+f*2.399963,w=o*(.41+.692*p()),z=w*(.079+.145*p()),F=j(y),Q=t(y),oe=(p()-.17)*r,He=[S+w*F,l+w*Q,a+oe],tt=[S+.49*w*F,l+.49*w*Q,a+.53*oe+.177*r],Rt=p()<.78?Te:R;for(const _e of[-1,1]){const dt=[tt[0]+z*_e*Q,tt[1]-z*_e*F,tt[2]-.127*r];te(Rt,[S,l,a],dt,He,tt)}}}function co(S,l,a,o){let r=S,i=l;for(let s=1;s<=9;s++){const f=S+.011*t(s*.62),y=l-.006*s,w=a-o*(s-1)/9,z=a-o*s/9;te(R,[r,i,w],[r+.003,i,w],[f+.003,y,z],[f,y,z]);const F=s%2?.019:-.019;te(Te,[f,y,z],[f+F*.39,y+.007,z],[f+F,y-.006,z-.015],[f+F*.41,y-.011,z-.011]),r=f,i=y}}function ko(S,l,a,o){Xe(S,l,a-.049,o*.043,o*.832,qe,5,.003);for(let r=0;r<11;r++){const i=r/11,s=o*(.068+.051*t(i*3.14))*(1-i*i);Pt(S,l,a+o*(.147+.78*i),s,o*.19,8)}}function Ht(S,l,a,o,r,i=.106){if(!A)for(let s=0;s<r;s++){const f=p()*fe,y=a*Math.sqrt(p()),w=o*(.421+.81*p()),z=S+y*j(f),F=l+y*t(f);if(Xe(z,F,i-.071,w*.041,.838*w+.071,qe,5,w*.009),n===4||n===11||n===12||n===13)for(let Q=0;Q<7;Q++){const oe=fe*Q*.381+f,He=w*.226*(1-Q*.098),tt=j(oe)*He,Rt=t(oe)*He,_e=i+w*(.493+.066*Q),dt=z+tt,Yt=F+Rt;te(qe,[z,F,_e-.11*w],[z,F,_e-.17*w],[dt,Yt,_e]),Pt(dt,Yt,_e,w*.234,w*.156,10),Pt(dt+.098*w,Yt,_e+.022,w*.121,w*.089,5),Q===3&&s%3===0&&co(dt,Yt,_e,.315*w)}else{const Q=r>8?6:8;for(let oe=0;oe<Q;oe++){const He=oe/Q,tt=i+w*(.112+.854*He),Rt=w*(.249-.219*He);for(let _e=0;_e<6;_e++){const dt=f+_e*1.04719755+2.391*oe,Yt=j(dt),$t=t(dt),yo=Rt*(.542+.682*p()),mo=(Uo,Ho,yn)=>[z+yo*(Uo*Yt-Ho*$t),F+yo*(Uo*$t+Ho*Yt),tt+w*yn],Ao=mo(.36,0,.083),an=mo(1,0,.039);for(const Uo of[-1,1]){const Ho=mo(.51,Uo*.32,-.013+.048*p());te(_e%4?Te:R,mo(0,0,.16),Ao,an,Ho),te(Te,Ao,mo(.74,Uo*.18,.021),mo(.822,Uo*.297,.091))}}}}}}function ro(){for(let a=0;a<7;a++){const o=1.031-.108*a,r=.464-a*.008,i=-.394+a*.091,s=.107+.089*a,f=r-i,y=(i+r)*.5;if(Y(.145+a*.086,s+.121),c(0,y,s,o,f,.09,x,.96),c(0,y,s+.081,o*.99,f*.99,.009,v),!A)for(const z of[-1,1]){const F=Math.ceil(o*4.1);for(let oe=0;oe<F;oe++){const He=z*(.103+(.5*o-.126)*(oe+.52)/F);c(He,i+.005,s,.046,.033,.081,v,.8),c(He,i-.011,s+.014,.015,.005,.053,xe),c(He,r-.005,s,.05,.032,.08,v,.78)}const Q=Math.ceil(f/.073);for(let oe=0;oe<Q;oe++){const He=i+(oe+.5)*f/Q;c(z*(o*.5-.006),He,s,.039,.026,.081,v,.67),oe%3===0&&c(z*(o*.5-.01),He,s+.082,.023,.032,.021,b)}}const w=ee.length;if(a<6){for(const z of[-1,1]){const F=z*.079;c(F,i-.026,s+.045,.054,.078,.143,v,.92),c(F,i-.026,s+.177,.062,.082,.013,Ne);const Q=ue[a+6],oe=ee.length;if(Xe(F,Q.y,Q.z-.017,.016,.017,m,8,.025),$e(F,Q.y,Q.z,[[.009,0],[.013,.01],[.007,.026],[0,.052]],ve,8),a>=2&&De.push([oe,ee.length]),!A){c(F,i-.063,s+.069,.035,.008,.093,$);for(let He=-1;He<=1;He++)c(F+.013*He,i-.066,s+.182,.007,.014,.023,b)}}c(0,i-.034,s+.159,.201,.052,.019,xe),c(0,i-.035,s+.174,.211,.058,.006,m)}eo(0,i-.091,s,.111,.092,.089,9,v),a<2&&De.push([w,ee.length])}Y(.9,1.18);const S=.73;c(0,.286,S,.256,.105,.218,x);for(const a of[-1,1]){c(a*.032,.203,S,.059,.024,.247,T),c(a*.127,.284,S,.143,.196,.327,v,.91),c(a*.127,.286,1.034,.151,.207,.016,Ne),c(a*.127,.286,1.049,.154,.212,.014,xe),c(a*.127,.29,1.062,.109,.167,.026,x),c(a*.127,.183,.763,.108,.013,.232,x);for(let o=-2;o<=2;o++){const r=a*(.127+.024*o);if(c(r,.192,1.063,.017,.023,.023+.01*(o%2===0),v),!A){c(r,.173,.769,.009,.014,.222,o%2?v:Ne);for(let i=0;i<6;i++)c(r,.162,.78+i*.036,.006,.009,.008,$,.6)}}if(!A)for(let o=0;o<5;o++){const r=.207+o*.038;c(a*.193,r,.743,.021,.014,.26,b,.88),c(a*.191,r,1.063,.019,.014,.034,xe)}}c(0,.223,.958,.188,.078,.052,xe),c(0,.223,1.006,.212,.091,.01,m),c(0,.198,.733,.009,.018,.222,ve),A||uo(0,.174,.982,.032,m,$,10);for(const a of[-1,1]){Y(.47,.63),c(a*.435,.063,.101,.152,.497,.284,v,.927),c(a*.435,.063,.377,.159,.495,.022,xe),c(a*.434,.156,.398,.137,.191,.081,x,.89);for(let o=0;o<5;o++){const r=.245-.091*o;c(a*.513,r,.108,.045,.034,.263,b,.63),A||c(a*.525,r,.389,.031,.039,.023,v)}for(let o=0;o<3;o++){Y(.23+o*.12,.59);const r=a*(.226+.124*o),i=-.429;if(c(r,i,.108,.116,.148,.175,b,.89),c(r,i,.279,.118,.143,.012,Ne),c(r,i,.291,.12,.143,.015,xe),!A){c(r,i-.071,.124,.082,.013,.13,x),c(r,i-.083,.14,.049,.019,.106,v,.63);for(let f=0;f<5;f++)c(r,i-.092,.146+f*.021,.047-.002*f,.014,.006,Ne);for(const f of[-1,1])c(r+f*.043,i-.076,.111,.013,.017,.153,v,.82)}const s=ee.length;$e(r,i,.305,[[.033,0],[.019,.016],[.045,.037],[.045,.042,m],[0,.039,T]],Ne,14);for(let f=0;f<(A?1:4);f++){const y=(f-1.5)*.009;$e(r+y,i,.344,[[.006,0],[.009,.011],[.004,.024],[0,.043+.014*j(f*4)]],ve,7)}De.push([s,ee.length])}}Y(.18,.271);const l=ee.length;eo(0,-.68,.098,.179,.195,.015,10,v),De.push([l,ee.length])}function uo(S,l,a,o,r,i,s){const f=(y,w,z=0)=>[S+o*w*j(fe*y/s),l+o*z,a+o*w*t(fe*y/s)];for(let y=0;y<s;y++)te(r,f(y,1),f(y+1,1),f(y+1,.76,-.17),f(y,.76,-.17)),te(i,f(y,.76,-.17),f(y+1,.76,-.17),f(0,0,-.28))}function po(S,l,a,o,r,i,s,f){const y=S-o*.5,w=S+o*.5,z=l-r*.5,F=l+r*.5;for(const Q of[y,w])te(s,[Q,z,a],[Q,F,a],[S,F,a+i],[S,z,a+i]);for(const Q of[z,F])te(f,[y,Q,a],[w,Q,a],[S,Q,a+i]);if(!A){c(S,l,a+i-.005,Ue(.018,o*.16),r+.013,.01,s);for(const Q of[y,w])c(Q,l,a-.006,.009,r,.012,qe)}}function Po(){Y(.17,.26),$e(0,0,.102,[[.539,0],[.539,.026],[.511,.026],[.509,.051],[.484,.051],[.484,.085],[.462,.085],[.462,.097],[0,.097]],v,84),Y(.345,.55),Xe(0,0,.196,.35,.324,v,72),Et(28,.419,a=>{Ft(0,0,.198,.019,.284,M),A||(c(0,0,.471,.068,.071,.019,M),c(0,0,.468,.045,.046,.008,m)),ke(.04,.071,0,()=>{c(0,0,.211,.043,.021,.198,a%3?re:Z),A||(pt(0,0,.209,.048,.174,.026,.009,M),c(0,-.013,.29,.044,.006,.008,Ne),c(0,-.012,.22,.007,.007,.181,Ne))})}),$e(0,0,.48,[[.455,0],[.46,.011],[.445,.016],[.445,.044],[.467,.047],[.467,.055],[.451,.06],[.451,.068],[.471,.072],[.471,.081],[0,.081]],M,84),A||Et(84,.448,a=>c(0,0,.495,.016,.011,.024,a%4?Ne:Ve)),Y(.56,.794),Xe(0,0,.56,.339,.168,b,72),Et(24,.349,a=>{Ft(0,0,.56,.009,.15),ke(.043,.012,0,()=>{c(0,0,.578,.039,.019,.096,a%3?re:X),A||(pt(0,-.012,.577,.042,.074,.017,.012,v),c(0,-.011,.579,.007,.011,.09,m))})}),$e(0,0,.702,[[.369,0],[.369,.019],[.38,.023,m],[.38,.034],[.365,.041],[0,.041]],M,84),Y(.76,1.15);const S=A?8:21,l=Array.from({length:S+1},(a,o)=>[.362*j(1.427*o/S),.304*t(1.427*o/S)]);$e(0,0,.742,l,de,112),A||Et(24,0,()=>{for(let a=1;a<l.length;a++){const[o,r]=l[a-1],[i,s]=l[a];for(const f of[-1,1])te(f>0?m:I,[.006*f,-o,.742+r],[0,-o-.005,.75+r],[0,-i-.005,.75+s],[.006*f,-i,.742+s])}}),Y(.94,1.35),$e(0,0,1.033,[[.082,0],[.085,.011],[.078,.024],[.074,.031],[.051,.033],[.051,.108,Ne],[.074,.113],[.074,.119],[.062,.123],[.055,.139],[.038,.155],[0,.164]],de,32),A||Et(10,.059,()=>Xe(0,0,1.065,.006,.079,M,7)),fo(0,0,1.192,.079),Y(.32,.69),eo(0,-.719,.107,.285,.241,.094,13,v),c(0,-.469,.109,.452,.177,.091,v);for(let a=-3;a<=3;a++){if(a===0)continue;const o=a*.069;Ft(o,-.536,.199,.019,.264,M),H(a)===3&&Ft(o,-.445,.198,.019,.265,M)}if(c(0,-.486,.46,.485,.191,.036,M),c(0,-.486,.495,.504,.199,.012,m),po(0,-.486,.506,.498,.218,.094,Ke,v),uo(0,-.596,.542,.028,m,de,A?10:18),!A){for(let a=-10;a<=10;a++)c(a*.022,-.583,.463,.009,.014,.022,b);for(const a of[-1,1])ke(.145*a,-.553,0,()=>{for(let o=0;o<18;o++){const r=(i,s)=>[.103*(i/18-.5)+.022*a*s,.011*t(i*1.49)+s*.011,.461-s*(.219+.013*j(.8*i))];te(D,r(o,0),r(o+1,0),r(o+1,1),r(o,1))}c(0,0,.461,.12,.015,.009,m)})}for(const a of[-1,1]){Y(.4,.665),ke(a*.466,.199,0,()=>{if(c(0,.029,.108,.212,.287,.178,v),Xe(0,-.038,.267,.116,.074,M,28),$e(0,-.038,.338,[[.124,0],[.116,.019],[.107,.052],[.078,.079],[.05,.095],[0,.106]],Ke,32),!A){for(let o=-1;o<=1;o++)c(o*.059,-.116,.152,.034,.007,.09,re);for(let o=-1;o<=1;o++)Ft(.084*o,-.133,.109,.012,.173);c(0,-.132,.274,.221,.046,.024,M)}});for(let o=0;o<5;o++){const r=a*(.728+o*.151),i=.573;ke(t(r)*i,-j(r)*i,r,()=>{const s=.11+.028*t(1.24*o);if(c(0,0,.109,.102,.112,s,v),po(0,0,.107+s,.113,.124,.036,Ve,v),!A)for(const f of[-.024,0,.024])c(f,-.056,.136,.012,.007,.042,o%2?T:X)})}}}function Go(){Y(.137,.448),Ht(-.484,.052,.139,.315,22),Ht(.495,.092,.154,.372,24);for(let l=0;l<6;l++){const a=.91-.083*l,o=.108+l*.094,r=.847-.082*l;Y(.22+.078*l,o+.142),c(0,.04,o,a,r,.089,v,.93),c(0,.04,o+.081,a*.968,r*.967,.013,b);for(const i of[-1,1]){const s=i*(a*.48-.03),f=.04-.469*r;if(c(s,f,o,.082,.087,.092,v,.73),!A){for(let y=0;y<8;y++){const w=f+.042+y*r*.112;c(i*a*.482,w,o+.014,.027,.034,.056,b,.63);const z=.02+p()*.104,F=i*a*.488;if(p()<.42){c(F,w,o+.09-z,.008,.014,z,R);for(let Q=0;Q<4;Q++)Pt(F,w,o+.091-Q*z*.26,.017,.021,4)}}for(let y=0;y<4;y++){const w=i*(.203+(.48*a-.203)*y/4);c(w,f-.009,o+.012,.036,.026,.057,b,.85),l<3&&Pt(w,f-.03,o+.09,.048,.04,9)}}}}Y(.468,.79);const S=ee.length;for(const l of[-1,1]){eo(.107*l,-.582,.108,.165,.447,.568,42,v);for(let a=0;a<14;a++)c(l*.207,-.566+a*.032,.108,.035,.039,.061+a*.041,v)}for(let l=0;l<4;l++){const a=-.582+.447*(l+.5)/4;c(0,a,.108,.043,.113,.142*(l+1)+.014,b)}De.push([S,ee.length]);for(const l of[-1,1]){Y(l>0?.74:.67,1.13);const a=l*.119,o=l>0?$:Ve,r=ee.length;c(a,.048,.661,.222,.37,.016,b);for(let i=0;i<8;i++)c(a,-.113+i*.046,.676,.146,.045,.004,v);De.push([r,ee.length]),c(a,.089,.837,.224,.282,.027,v);for(const i of[-1,1]){if(c(a+i*.09,.089,.676,.045,.28,.163,v,.946),c(a+i*.086,.217,.676,.043,.035,.163,b),!A){for(const s of[.024,.122])c(a+i*.069,s,.679,.017,.019,.152,b),c(a+i*.067,s,.811,.024,.03,.015,Ne),c(a+i*.067,s,.68,.024,.03,.013,v);c(a+i*.064,.09,.682,.009,.267,.009,o)}if(c(a+i*.088,-.058,.677,.043,.054,.176,b,.84),c(a+i*.086,-.085,.696,.018,.006,.133,o),!A)for(let s=0;s<7;s++)c(a+i*.086,-.09,.699+s*.019,.027,.012,.006,Ne)}c(a,.077,.837,.231,.315,.026,o),c(a,.077,.861,.229,.317,.012,b),c(a,.077,.873,.216,.298,.055,v,.69),c(a,.077,.927,.171,.228,.017,b);for(let i=-4;i<=4;i++){const s=.095-.014*H(i)+p()*.019;c(a+i*.0185,.109,.944,.013,.033,s,v,.79),H(i)<2&&c(a+i*.0185,.105,.943+s,.015,.045,.012,o)}if(!A){uo(a,-.091,.871,.044,m,o,12);for(let i=-5;i<=5;i++)c(a+.019*i,-.084,.836,.009,.012,.032,b);for(let i=0;i<6;i++)c(a+l*.105,.011+i*.039,.681,.02,.019,.159,b,.8);for(let i=0;i<4;i++)Pt(a+l*.098,.14*p(),.881,.032,.048,7)}Y(.26,.447);for(let i=0;i<3;i++)c(.259*l,-.511+i*.065,.11,.09,.072,.09+i*.043,v,.83);if(c(.254*l,-.578,.137,.075,.097,.036,b),c(.254*l,-.576,.192,.091,.111,.047,b,.86),!A)for(const i of[-1,1])c(.254*l+i*.021,-.618,.166,.009,.016,.03,M),uo(.254*l+i*.019,-.629,.217,.011,$,x,8)}}function Do(){Y(.24,.446),c(0,.112,.107,.955,.677,.073,v,.945);const S=ee.length;eo(0,-.625,.107,.194,.396,.075,13,M),De.push([S,ee.length]);for(const a of[-1,1]){Y(a===1?.52:.43,.78);const o=a*.262;c(o,.018,.18,.389,.228,.437,v,.846),c(o,.018,.603,.334,.194,.023,M),c(o,.018,.625,.338,.197,.021,$,1.089),c(o,.018,.644,.372,.219,.012,M);for(let i=-2;i<=2;i++){const s=o+.063*i;if(c(s,-.082,.238,.024,.023,.323,b,.74),!A){for(let f=0;f<9;f++){const y=.27+f*.033;c(s,-.096+f*9e-4,y,.017+.008*t(i+f),.009,.007,Ne),c(s+.005,-.096+f*9e-4,y,.006,.007,.015,q)}for(let f=0;f<4;f++)c(s+f*.013-.021,-.086,.622,.006,.011,.022,I)}}Y(a===1?.873:.7,1.185);const r=a*.261;if(c(r,-.355,.108,.136,.14,.039,v,.9),c(r,-.355,.145,.104,.11,.06,b,.92),c(r,-.355,.204,.081,.081,.753,M,.575),c(r,-.355,.957,.0465,.0465,.081,m,.008),!A)for(const i of[0,le*.5,le,le*1.5])ke(r,-.355,i,()=>{for(let s=0;s<18;s++){const f=-.041+85e-5*s,y=.249+.037*s;c(0,f,y,.024,.004,.004,Ne),c(.005*t(s),f,y-.014,.007,.004,.014,b),s%3===0&&c(-.007,f,y-.021,.009,.004,.006,Ne)}});Y(.412,.75);for(let i=0;i<5;i++){const s=-.476+.208*i;i!==2&&$e(a*.409,s,.108,[[.046,0],[.046,.018],[.033,.024],[.029,.232],[.027,.237,$],[.042,.265],[.048,.27,m],[.049,.278],[0,.278]],v,16)}if(!A){for(let i=0;i<2;i++){const s=a*(.151+.205*i);c(s,-.146,.18,.097,.101,.07,b),c(s,-.127,.25,.071,.084,.147,b,.73),c(s,-.174,.249,.063,.063,.068,v,.89);for(const f of[-1,1])c(s+.019*f,-.195,.25,.021,.037,.049,v);$e(s,-.147,.317,[[.032,0],[.044,.04],[.016,.079],[.023,.114],[.018,.122],[.021,.149],[.013,.168],[0,.173]],v,11),c(s,-.158,.465,.044,.043,.037,Ne,.63)}for(let i=0;i<2;i++)c(o+a*.063*i,.116,.201,.024,.078,.37,b,.62)}}Y(.36,.716);for(const a of[-1,1])c(.081*a,-.065,.18,.039,.1,.305,M),c(.081*a,.125,.18,.038,.037,.296,M);const l=ee.length;for(let a=0;a<10;a++)c(0,-.193+.065*a,.179,.126,.064,.005,M);if(De.push([l,ee.length]),c(0,-.062,.461,.202,.121,.041,v),c(0,-.063,.5,.214,.126,.016,$),uo(0,-.134,.49,.035,m,de,18),!A)for(const a of[-1,1])for(let o=0;o<7;o++)c(a*(.031+.013*o),-.129,.461+o*.003,.01,.008,.036-o*.004,m);for(let a=-3;a<=3;a++)a&&Ft(a*.105,.373,.18,.028,.301,v);c(0,.289,.477,.756,.243,.024,M),c(0,.286,.501,.711,.219,.027,b,.94);for(const a of[-1,1])c(a*.288,.289,.525,.078,.191,.062,v,.66)}function Oo(){Y(.19,.56),c(0,.054,.06,.891,.712,.19,x,.915);for(const l of[-1,1])for(let a=0;a<7;a++){const o=-.23+.09*a;it(l*(.41+.018*p()),o,.061,.104,.123,.14+.116*p(),x,b)}for(let l=0;l<4;l++)Y(.23+l*.065,.662),c(0,.056,.24+l*.035,.855-.035*l,.67-.035*l,.036,v);const S=ee.length;eo(0,-.606,.107,.247,.385,.275,19,v),De.push([S,ee.length]);for(const l of[-1,1]){const a=.054+l*.22;for(let i=0;i<6;i++){Y(.42+i*.052,.968);const s=(i-2.5)*.127;if(i<4||l>0&&i===4)Ft(s,a,.38,.032,.389);else{const f=.11+p()*.099;Xe(s,a,.38,.036,f,M,19,.031),it(s,a,.37+f,.033,.036,.037,M,b,11)}}for(let i=0;i<3;i++)Ft(l*.316,.054+(i-1)*.109,.38,.03,l===1?.172:.389);Y(.71,1.075);const o=l>0?.635:.518,r=-.386+.5*o;c(r,a,.764,o,.091,.048,M),c(r,a,.81,o+.01,.098,.023,v),c(r,a,.831,o+.017,.107,.014,M);for(let i=0;i<Math.floor(o/.051);i++)c(-.36+i*.051,a+.049*l,.77,.017,.009,.039,b);for(const i of[-1,1]){const s=a+.044*i;te(v,[-.386,s,.845],[.008,s,.845],[.008,s,.986]),te(v,[.008,s,.845],[o-.386,s,.845],[o-.386,s,.973-.323*(o-.386)],[.008,s,.986])}if(!A)for(let i=0;i<20;i++)it(.279*l+.147*(p()-.5),-.195+p()*.354,.373,.022,.026,.02+.041*p(),v,M,6)}Y(.805,1.04);for(const l of[-1,1])for(let a=0;a<14;a++){const o=-.23+a*.041,r=l===1?.049+.18*p():.397,i=(s,f,y=0)=>[l*s,f,.995-.367*s+y];if(te(qe,i(0,o),i(r,o),i(r,o+.017),i(0,o+.017)),A)te(b,i(0,o,.004),i(r,o,.004),i(r,o+.042,.004),i(0,o+.042,.004));else for(let s=0;s<r-.017;s+=.041){const f=Ue(r,s+.045);te(a%3?b:v,i(s,o,.002),i(f,o,.008),i(f,o+.042,.008),i(s,o+.042,.002)),te(v,i(s,o,.002),i(f,o,.008),i(f,o+.003,.015),i(s,o+.003,.01))}}c(0,.05,.988,.027,.583,.021,v);for(let l=0;l<5;l++)c(-.364,-.155+.101*l,.756,.067,.104,.079,M);Y(.702,.707);for(let l=0;l<(A?6:30);l++){const a=.115+p()*.161,o=-.098+p()*.199;it(a,o,.376,.032,.027,.025+p()*.041,x,T,5);const r=.006+.013*p(),i=.024+.114*p()*(1-H(o)*5);$e(a,o,.402,[[r,0],[r*.86,i*.32],[r*.42,i*.48],[r*.51,i*.71],[0,i]],ye,6)}}function vo(){Y(.144,.215),Xe(0,0,.047,.487,.042,O,72),Y(.448,1.15);const S=A?31:140,l=A?22:101,a=(r,i)=>{const s=r+.029*t(9*i-2*r)+.008*j(21*r+7*i),f=i+.041*t(7*r+2*i)+.012*t(28*s-7*i),y=(Ao,an,Uo,Ho)=>Ie(0,1-W((s-Ao)*Uo,(f-an)*Ho)),w=.738*y(-.408,.101,1.317,1.55),z=.557*y(.426,.211,1.277,1.44),F=.807*y(.05,.239,1.21,1.312),Q=Ie(F,w,z,.552*y(.029,.016,.971,1.1)),oe=H(t(8.22*s+3*f+.8*j(f*6))+.57*t(15*s+f*3.32)),He=H(t(29*s+7*f+1.24*t(8.2*f))+j(61*s-13*f)*.46),tt=.0026*j(43*r+48*i)+.002*t(65*r-31*i),Rt=W(s,f),_e=me(C((1-Rt)*3.64)),dt=me(C((-f-.073)*2.43)),Yt=.073*oe+.012*He+tt,yo=.1*(me(C((.54-H(s+.147*t(4*f)))*3))*dt)-.013*dt,mo=(.17+.976*Q+Yt-yo)*_e;return[.699*r,.108+.608*i,.056+mo]};let o;for(let r=0;r<=l;r++){const i=[],s=2*r/l-1;for(let f=0;f<=S;f++)i.push(a(2*f/S-1,s));if(r>0)for(let f=1;f<=S;f++){const y=o[f-1],w=o[f],z=i[f],F=i[f-1],Q=(y[2]+w[2]+z[2]+F[2])*.25;if(Q<.057)continue;const oe=W((w[2]+z[2]-y[2]-F[2])*S/2.795,(y[2]+w[2]-z[2]-F[2])*l/2.43),He=.32*t(Q*21+z[0]*15+z[1]*5)+.29*t(13*z[0]+Q*6),tt=1.08+.91*Q+He,_e=Q<.429?oe<1.19?u:oe<2.89?ze:xe:oe<tt?u:oe<tt+.49?ze:oe>2.48?x:xe;te(_e,y,w,z,F)}o=i}Y(.188,.413);for(let r=0;r<(A?14:64);r++){const i=(p()-.5)*2.45,s=.855+.17*p(),f=.028+.068*p(),y=.031+.17*(1.17-s)*p()+.06*p(),w=.611*t(i)*s,z=.012-.506*j(i)*s;it(w,z,.06,f,.046+.035*p(),y,r%3?ze:xe,u,7)}}function bo(S,l,a,o,r,i=!0){const s=A?12:o>.07?24:16;if($e(S,l,a,[[1.125*o,0],[1.102*o,r*.068],[.959*o,r*.174],[.915*o,r*.786],[.976*o,r*.823],[.981*o,r*.861],[1.086*o,r*.911],[1.086*o,r*.985],[1.126*o,r],[0,r]],v,s),A||ke(S,l,0,()=>Et(10,o*.929,f=>{const y=o*.136;n!==10&&(c(0,0,a+r*.542,y,.009,r*.159,f%4?re:Z),c(0,-.003,a+r*.525,y*1.46,.019,.009,M),c(0,-.002,a+r*.711,y*1.39,.017,.011,b),r>.22&&c(0,-.007,a+r*.255,y*.72,.014,r*.122,f%5?re:X)),c(0,-.006,a+r*.767,o*.208,.017,r*.102,b,1.18),i||c(0,-o*.043,a+r,o*.31,o*.263,o*.446,b)})),i){const f=n===9?xe:$;$e(S,l,a+r,[[1.31*o,0],[1.34*o,.067*o],[1.19*o,.136*o],[.886*o,.527*o],[.784*o,.861*o],[.703*o,1.09*o],[.619*o,1.35*o],[.241*o,2.41*o],[.069*o,2.962*o],[0,3.18*o]],f,s),A||ke(S,l,0,()=>Et(8,0,()=>{const y=a+r;te(T,[-.003,-o*1.208,y+o*.134],[.003,-o*1.208,y+o*.134],[.003,-o*.895,y+.534*o],[-.003,-o*.895,y+.534*o]),te(T,[-.003,-o*.895,y+.534*o],[.003,-o*.895,y+.534*o],[.001,-o*.064,y+3.01*o])})),$e(S,l,a+r+2.919*o,[[.089*o,0],[.104*o,.17*o],[.057*o,.245*o],[0,.61*o]],m,7)}}function Ro(S,l,a,o,r){const i=(s,f,y)=>[S+o*f*y*(1-(s/5)**1.52),l-(1-f)*.012,a+r*(.73+.27*s/5*f)];for(const s of[-1,1]){c(S+o*s*.89,l,a,o*.174,.017,.731*r,b);for(let f=0;f<5;f++)te(v,i(f,1,s),i(f+1,1,s),i(f+1,.74,s),i(f,.74,s)),te(re,i(f,.74,s),i(f+1,.74,s),[S,l,a+r*.724])}if(c(S,l,a,o*1.51,.013,.731*r,re),c(S,l-.009,a,o*.075,.006,.814*r,M),!A)for(const s of[-1,1])c(S+o*.427*s,l-.008,a+r*.072,o*.311,.004,r*.596,s===1?$:Z)}function bn(){Y(.217,.384);for(let l=1;l<6;l++)ke(0,0,l*le/3,()=>Nt(0,-.484,.11,.535,.055,.097,b));pt(0,-.47,.106,.104,.085,.08,.023,v);for(const l of[-1,1])if(c(l*.171,-.469,.11,.172,.066,.088,v),!A)for(let a=0;a<7;a++)c(.328*l,-.253+a*.101,.111,.094,.078,.093,v);Y(.437,.829),c(0,.131,.108,.361,.622,.481,v),po(0,.134,.579,.404,.671,.183,xe,v);for(const l of[-1,1]){for(let r=0;r<6;r++){const i=-.123+r*.102;c(l*.219,i,.11,.109,.033,.456,b,.356),A||ke(.183*l,i+.048,l*le*.5,()=>Ro(0,0,.261,.034,.289));const s=l*.296;c(s,i,.109,.047,.051,.226,b,.68),c(s,i,.327,.049,.049,.026,M),Xe(s,i,.351,.031,.128,v,6,.001);const f=(y,w,z)=>[l*(.302-.111*y),i+w*.013,.306+.154*y+.032*t(y*le)+.052*z];for(let y=0;y<6;y++){const w=y/6,z=(y+1)/6;for(const F of[-1,1])te(b,f(w,F,0),f(z,F,0),f(z,F,1),f(w,F,1));for(const F of[0,1])te(M,f(w,-1,F),f(w,1,F),f(z,1,F),f(z,-1,F))}}Y(l===1?.66:.556,1.109);const a=l*.183,o=l>0?.675:.572;c(a,-.177,.108,.136,.173,o,v,.922);for(let r=0;r<4;r++)c(a,-.177,.106+o*(r+1)*.247,.141,.177,.013,M);for(const r of[-1,1]){c(a+r*.056,-.258,.106,.019,.027,o,b,.769),A||(Ro(a+r*.023,-.267,.111+o*.58,.018,o*.26),Ro(a+r*.023,-.267,.111+o*.23,.018,o*.245));for(const i of[-1,1])bo(a+r*.055,-.177+i*.067,.104+o,.018,.054)}bo(a,-.177,.11+o,.063,.07,l===1)}if(Y(.826,1.35),bo(0,.163,.624,.087,.277),Y(.474,.746),c(0,-.188,.106,.251,.056,.49,v),po(0,-.2,.589,.262,.077,.161,v,M),Ro(0,-.221,.129,.093,.253),!A){for(const l of[-1,1])for(let a=0;a<3;a++)c(l*(.076+.011*a),-.233,.108,.007,.027,.249+a*.013,M);for(let l=-3;l<=3;l++)c(.026*l,-.222,.597,.012,.014,.107-.018*H(l),b)}const S=(l,a,o=0)=>[j(l*le/16)*a,-.225-o,.478+t(l*le/16)*a];for(let l=0;l<32;l++)te(M,S(l,.116),S(l+1,.116),S(l+1,.097,.016),S(l,.097,.016)),te(l%3?$:Ve,S(l,.097),S(l+1,.097),S(0,0)),l%2===0&&te(b,S(l,.097,.009),S(l+.34,.097,.009),S(0,0,.009));uo(0,-.239,.478,.028,m,Z,16),ke(-.365,-.225,le,()=>xt(0,0,.107,.232,Ve)),xt(.358,-.197,.107,.232,$)}function rn(){function S(s){for(let f=s;f<ae.length;f+=8){const y=H(ae[f]),w=ae[f+1];if(w<-.69||w>.13||y>.227)continue;const z=.173+.169*C((w+.578)/.351)+.27*me((y-.13)/.097);ae[f+2]=Ue(ae[f+2],z)}}S(0),oo();const l=ae.length;Y(.126,.492);for(let s=0;s<16;s++){const f=s*fe/16;it(.342*j(f),.076+.303*t(f),.099,.121,.138,.231+.071*p(),x,b)}S(l),Ht(-.43,.132,.189,.295,19),Ht(.43,.154,.191,.231,23),Y(.217,.559),Xe(0,.072,.098,.374,.265,b,12,.344);for(let s=0;s<8;s++){const f=-.57+.042*s,y=.217+.0185*(s+1);c(0,f,y-.078,.172,.044,.078,v);for(const w of[-1,1])c(.083*w,f,y-.022,.016,.044,.058,b),s%3===0&&c(.083*w,f,y+.021,.024,.023,.047,M)}ke(0,-.487,le*.5,()=>{for(let s=0;s<3;s++)pt(-.129+s*.129,0,.056,.099,.046+.045*s,.106,.017,v)});for(let s=0;s<8;s++){const f=(s+.5)*le*.25;Y(.302+.031*s,1.05),ke(0,.073,f,()=>{s===0||s===7?Nt((s===0?1:-1)*.049,-.281,.339,.153,.062,.151,v):Nt(0,-.281,.339,.244,.062,.151,v),s!==7&&bo(.116,-.281,.305,.059+.005*(s%3),.235+s%3*.053,s!==2&&s!==6)})}Y(.567,.979);const a=.365,o=.468,r=.066;c(0,-.117,.333,.19,.33,.032,v);for(const s of[-1,1]){bo(.118*s,-.245,.334,.041,.229),c(.098*s,-.186,a,.064,.175,.166,b),c(.102*s,-.203,.529,.076,.148,.024,v),c(s*.06,-.204,a,.008,.105,.096,qe);for(const f of[.382,.445])c(s*.055,-.204,f,.004,.103,.008,Ne);if(!A)for(let f=0;f<5;f++)c(s*.064,-.055+.022*f,a,.01,.02,.125,b)}pt(0,-.289,a,.132,o-a,.046,.023,M),pt(0,-.094,a,.118,.091,.024,.014,b);const i=A?8:16;for(let s=0;s<i;s++){const f=(w,z,F=!1)=>{const Q=w*le/i;return[r*j(Q),z,F?.559:o+r*t(Q)]},y=s+1;for(const w of[-.276,-.098])te(v,f(s,w),f(y,w),f(y,w,!0),f(s,w,!0));te(s%2?b:xe,f(s,-.276),f(y,-.276),f(y,-.098),f(s,-.098))}c(0,-.193,.559,.207,.193,.024,b);for(let s=-2;s<=2;s++)c(.042*s,-.272,.582,.024,.024,.033,v);for(let s=0;s<8;s++)c(0,-.268+.04*s,.363,.108,.038,.004,s%2?b:v);for(let s=0;s<8;s++){if(s===6)continue;const f=s*fe/8+.194;ke(.203*j(f)+(s===5?-.058:s===7?.027:0),.07+.191*t(f),f,()=>{const y=.173+.076*t(2.628*s);c(0,0,.358,.126,.154,y,b),po(0,0,.347+y,.142,.174,.078,xe,v)})}Y(.648,.966),Nt(0,.075,.545,.294,.336,.206,v);for(const s of[-1,1])c(.109*s,.075,.356,.076,.336,.19,v);c(0,.226,.356,.15,.034,.191,x),c(0,.112,.343,.16,.213,.022,b);for(let s=0;s<5;s++)c(0,.102+.023*s,.362,.134,.023,.011+.012*s,b);pt(0,.037,a,.098,.083,.02,.012,v),c(0,-.076,.367,.056,.341,.0018,Ve);for(const s of[-1,1])c(s*.029,-.076,.367,.002,.341,.002,m);for(const s of[-1,1])c(.047*s,.071,.358,.015,.015,.06,m),c(.047*s,.071,.418,.009,.009,.018,X),c(.092*s,-.312,.405,.018,.019,.01,Ne),c(.092*s,-.312,.415,.011,.013,.021,X),c(.092*s,-.312,.436,.018,.018,.007,m);po(0,.074,.739,.265,.306,.132,xe,M);for(let s=0;s<4;s++)ke(0,.075,s*le/2,()=>{const f=s%2?-.147:-.168;for(const y of s%2?[-.034,.034]:[-.058,0,.058])c(y,f,.582,.033,.013,.008,M),c(y,f,.59,.019,.014,.072,X),te(X,[y-.0095,f-.007,.662],[y+.0095,f-.007,.662],[y,f-.007,.682]),c(y,f-.007,.59,.002,.002,.075,m)});for(const s of[-1,1])for(const f of[-1,1])Y(.71+.066*(s+f+2),1.411),bo(s*.133,.077+f*.142,.587,.052,.212+.021*s+.033*f);Y(.913,1.417),bo(-.022,.074,.712,.082,.249),xt(-.022,.074,1.199,.115,Ve)}ao(),pe??(pe=ae.length),{7:ro,6:Po,4:Go,8:Do,5:Oo,1:vo,9:bn,10:rn,11:Zt,12:Jt,13:io}[n]();const Vo=n+(A?"s":"");V.has(Vo)||V.set(Vo,_(ae,pe)),n===11&&so(),Y(1);const st=new Float32Array(ae),vn=new Uint32Array(ee),gn=Me?(S,l)=>{const a=Me(st,S,l);return a&&je(Vo,st,vn,De,a[0]),a}:null;return gn?gn(0):je(Vo,st,vn,De),{v:st,i:vn,move:gn}}const ft=`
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
  `,St=`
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
  `;function Mt(n,A,ae,ee){const[De,pe]=ge[ae.id];if(!Number.isFinite(ee.x)||!Number.isFinite(ee.y))return[De,pe];if(!n.view){const $e=(Math.round(n.heading||0)-ct[ae.id][0])*nt,Xe=Qo(n,A)*284/640*(ae.framing??1),mt=(ee.x-ae.x)/Xe,Et=((ae.y-ee.y)/Xe-.015*.75)/.66;return[mt*j($e)+Et*t($e),Et*j($e)-mt*t($e)]}const{eye:Me,basis:Je,lens:at}=n.view,{axes:g,base:P}=ae,L=(ee.x-n.x)/at,U=(n.y-ee.y)/at,K=[0,1,2].map($e=>Je[$e]*L+Je[$e+3]*U-Je[$e+6]),p=Me.map(($e,Xe)=>($e-P[Xe])/P[3]),he=($e,Xe)=>$e[0]*g[Xe]+$e[1]*g[Xe+1]+$e[2]*g[Xe+2],Y=(.015-he(p,6))/he(K,6);if(!(Y>0&&Y<32))return[De,pe];const ke=he(p,0)+he(K,0)*Y,te=he(p,3)+he(K,3)*Y,c=Ie(1,W(ke,te)/1.48);return[ke/c,te/c]}function ie(n,A){if(n.id===10)return[A.bridge||0,1];if(n.id===11){const ee=A.lotus||0;return[A.software?Math.round(ee*36)/36:ee,1]}const ae=A.interaction;return!ae||ae.id!==n.id?[0,0]:A.still?[n.id===11?4.12:6.2,1]:A.software?[Math.round(ae.age*16)/16,Math.round(ae.power*32)/32]:[ae.age,ae.power]}function no(n,A,ae){const ee=A.interaction;if(!ee||ee.id!==ae.id||!ee.power)return null;const{id:De}=ae,pe=ee.dx||0,Me=ee.dy||0,Je=A.still?De===7?5.8:De===8?2.2:De===11?4.12:De===12?6.2:De===13?1.48:.54:ee.age;let[at,g]=ge[De];(De===11||De===12)&&((ee.held||H(pe)+H(Me)>.001)&&([at,g]=Mt(n,A,ae,ee)),De===12&&(at=Ue(.26,Ie(-.32,at))));const P=De===11?new Float32Array(21):null;let L=0;if(De===11&&(P.set([0,0,Je]),L=1,H(pe)+H(Me)>.001&&(P.set([at,g,A.still?.34:.144],3),L++),!A.still))for(const K of ee.trail||[]){if(L===7||K.age>1.34)break;const[p,he]=Mt(n,A,ae,K);W(p-P[L*3-3],he-P[L*3-2])<.045||P.set([p,he,K.age],3*L++)}const U=De===1&&!A.still?ee.turn??pe*Je*2.1:0;return{dx:pe,dy:Me,t:Je,x:at,y:g,wave:P,count:L,turn:U,power:ee.power}}function wt(n,A,ae,ee,De){if(!A.gesture)return;const pe=no(ae,ee,De);if(!pe){n.uniform4f(A.gesture,0,0,0,0);return}n.uniform4f(A.gesture,De.id===1?pe.turn:pe.dx,pe.dy,pe.t,pe.power),n.uniform3f(A.sourcePoint,pe.x,pe.y,pe.count),A.wakes&&pe.count&&n.uniform3fv(A.wakes,pe.wave)}const Ot=`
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
  `,_t=`#version 300 es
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
  ${ft}
  ${Ye}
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
  }`,Gt=`#version 300 es
  precision highp float;
  in vec3 pos;
  flat in vec3 color;
  uniform vec3 paint[29], observer;
  uniform sampler2D grain;
  uniform bool shaded,mirrorView;
  uniform float age, rainPhase;
  out vec4 result;
  ${ft}
  ${St}
  ${AtlasSurfaces.rockSource}
  ${Ot}
  ${Ye}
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
          float strike=smoothstep(0.,${lt},dt)*exp(-sq(6.8*(dt-${lt})));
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
  }`,qt=`#version 300 es
  precision highp float;
  void main(){}`;let Kt,Ut;function jo(n=0){if(n===Kt)return Ut;Kt=n;let A=n*157+57309>>>0;const ae=()=>(A=Math.imul(A,1664525)+1013904223>>>0)/4294967296-.5;Ut=[];function ee(pe,Me,Je,at){if(!at){Ut.push(...pe,Je,...Me,0);return}const g=W(Me[0]-pe[0],Me[1]-pe[1],Me[2]-pe[2]),P=pe.map((L,U)=>(L+Me[U])*.5+g*ae()*(U===2?.24:.52));ee(pe,P,Je,at-1),ee(P,Me,Je,at-1)}const De=[[.119,.106,1.048],[.151,.097,1.159],[.097,.074,1.27],[.242,.04,1.439],[.169,.061,1.531],[.27,.018,1.735],[.48,-.059,2.68]];for(let pe=1;pe<De.length;pe++){const Me=De[pe];if(Me[0]+=ae()*.064,Me[1]+=ae()*.106,ee(De[pe-1],Me,1,pe===6?5:3),pe<2||pe===6)continue;const Je=pe%2?1:-1,at=[Me[0]+Je*(.11+ae()*.09),Me[1]+ae()*.18,Me[2]-.079];ee(Me,at,.49,3);for(const g of[-1,1])ee(at,[at[0]+Je*(.15+.11*ae()),at[1]+g*.095,at[2]-.13+.22*ae()],.23,3)}return Ut}const xo=`#version 300 es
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
    }`,Eo=`#version 300 es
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
    }`,tn=[[.8,-1.08,.33,1.15,1.21,0],[1.04,1.06,.34,1.13,1.12,1],[2.42,.92,.58,1.24,1.16,2],[2.72,-.94,.55,1.19,1.13,1],[3.39,0,.78,1.38,.88,0],[4.76,-1.1,.31,1.11,1.27,2],[5,1.1,.32,1.14,1.25,0],[5.54,0,.78,1.36,1.09,1]],To=[.05,2.08,4.39];function Bo(n,A){let ae=0,ee=0;for(const[pe,Me]of tn){const Je=n-pe;if(Je<0||Je>1.7)continue;const at=k(-Je*4.9)*Ue(1,Je*30);ae+=at*(1-.67*Me),ee+=at*(1+.67*Me)}let De=0;for(const pe of To)n>=pe&&(De+=.66*k((pe-n)*2.4));return[me(n/.74)*A,(ae+De)*A,(ee+De)*A]}const Zo=[];function So(n){const A=n?1:0;if(Zo[A])return Zo[A];let ae=1313;const ee=()=>(ae=Math.imul(1664525,ae)+1013904223>>>0)/4294967296,De=n?.57:1,pe=[],Me=[1,.52,.083],Je=[1,.047,.078],at=[.08,.76,1],g=[1,.86,.5],P=(L,U,K,p,he,Y,ke,te,c)=>pe.push(...L,U,...K,p,...he,Y,ke,te,c,ee()*6.283185);for(const[L,U,K,p,he,Y]of tn){const ke=[U,K,p],te=[Me,Je,at][Y],c=[U*.83,K,.38],$e=.55,Xe=1-Math.exp(-$e);P(c,L-$e,[(U-c[0])/Xe,0,(p-c[2]+$e-Xe)/Xe],1,g,$e,0,.013,.27),P(ke,L,[0,0,0],1,te,.46,1,.295,0),P(ke,L,[0,0,0],1,te,1.36,1,.74,0);const mt=Math.round((U?138:184)*De),Et=ee()*6.28;for(let Dt=0;Dt<mt;Dt++){const it=2*(Dt+.5)/mt-1,Lt=Math.sqrt(1-it*it),to=Dt*2.399963+Et,Xt=Dt%4===0,Wt=he*(Xt?.37+ee()*.29:.84+ee()*.24),pt=Xt?g:Dt%5===1?Me:te,kt=[Math.cos(to)*Lt*Wt,Math.sin(to)*Lt*Wt,it*Wt+.13],zt=.95+ee()*.73+(L>4.7?.42:0);P(ke,L+ee()*.027,kt,1.68,pt,zt,0,.006+ee()*.006,.19+ee()*.26)}}for(const L of To)for(const U of[-1,1]){const K=[.69*U,-.465,.35];P(K,L,[0,0,0],1,Me,.42,1,.19,0);for(let p=0;p<103*De;p++){const he=ee()-.33,Y=1.07+ee()*1.1;P(K,L+ee()*.63,[U*Y*Math.sin(he),ee()*.51-.22,Y*Math.cos(he)],2.1,p%3?Me:g,.53+ee()*.7,0,.004+ee()*.005,.05+ee()*.14)}for(let p=0;p<146*De;p++){const he=1.1+ee()*1.83,Y=ee()-.54;P(K,L+ee()*.38,[U*Y*he,ee()*1.89-.88,he],2.4,[Je,g,Me,Me,Je][p%5],1.71+ee()*1.84,2,.007+ee()*.011,0)}}return Zo[A]=new Float32Array(pe)}const qo=`#version 300 es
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
    }`,cn=`#version 300 es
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
    }`,_o=`#version 300 es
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
    }`,Fo=`#version 300 es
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
    }`,Lo=(()=>{const n=[];function A(pe,Me,Je,at,g,P){const L=(n.length+1)*.618033989;n.push([pe,Me,Je,at,g,P,L%1,0])}for(let pe=-5;pe<=5;pe++){const Me=H(pe)*.046;A(pe*.046,-.6,.586-Me*.37,Me*2,.078,.24+.067*j(pe*7.6))}for(const pe of[-1,1]){for(let Me=0;Me<3;Me++)A(pe*(.094+.048*Me),-.572,.233+.086*Me,.63-.12*Me,.065,.26);for(let Me=0;Me<5;Me++){const Je=pe*(.728+Me*.151);A(.573*t(Je),-.573*j(Je),.238+.028*t(Me*1.24),1.05+Me*.184,.11,.224+.082*t(Me*5.7))}for(let Me=-1;Me<=1;Me++)A(pe*.466+Me*.083,.135,.423-.034*H(Me),2.04+Me*.11,.124,.306)}function ae(pe,Me,Je,at,g,P,L){for(let U=0;U<pe;U++){const K=(U+L)*fe/pe;A(t(K)*Me,-j(K)*Me,Je,at+.54*(1-j(K))+.135*t(U*21.6),g,P*(.89+.2*t(U*9.1)+.14*j(3.17*U)))}}ae(28,.384,.32,.55,.068,.273,.5),ae(23,.462,.535,1.03,.104,.281,.22),ae(24,.372,.608,1.42,.067,.258,.5),ae(17,.367,.731,1.74,.124,.376,.3),ae(13,.292,.921,2.22,.119,.294,.15),ae(9,.166,1.012,2.46,.135,.452,.54),ae(4,.071,1.124,2.89,.098,.282,.14);const ee=[],De=[];for(const[pe,Me,Je,at,g,P,L]of n){const U=L*43.6;if(L<.39&&Je>.33&&ee.push([pe,Me,Je,at+.27,g*1.52,P*(1.31+.39*j(U)),(L+.43)%1,2]),L<.76){const K=Ie(.06,W(pe,Me)),p=.032+.018*t(U);De.push([pe+(pe*p-Me*.03)/K,Me+(Me*p+pe*.03)/K,Je-.008,at+.05,g*.55,P*(.4+.31*L),1-L,3])}}for(let pe=-7;pe<=7;pe++){const Me=.031*pe;De.push([Me,-.602,.489,.4+H(Me)*2,.034,.094+.052*j(pe*5.1),(pe+8)*.618034%1,3]),H(pe)>2&&De.push([Me,-.583,.202,.91+H(Me)*1.7,.044,.137+.069*t(pe*5.5),(pe+8)*.41421%1,3])}return[...ee,...n,...De]})(),Mo=`#version 300 es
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
    }`,Co=`#version 300 es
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
    }`;function on(n,A,ae,ee,De){if(!De)return;const pe=String(n),{first:Me,last:Je,rest:at,end:g,rows:P,blocks:L,delta:U}=De;let K=0,p;if(n===10)p=(he,Y)=>{if(K===Y)return;K=Y;const ke=we(Y,.384,.024),te=(1-Y)*1.546,c=j(te),$e=t(te);for(let Xe=Me;Xe<Je;Xe+=8){const mt=Xe-Me;if(Xe<g){const Et=ne-at[mt+1],Dt=at[mt+2]-ce;he[Xe+1]=ne-Et*c+Dt*$e,he[Xe+2]=ce+Et*$e+Dt*c}else{const Et=at[mt+1],Dt=at[mt+2];he[Xe]=at[mt]*(1.24-.24*Et),he[Xe+1]=-.664+Et*(ke[1]+.664)+Dt*(1-Y),he[Xe+2]=.496+Et*(ke[2]-.496)-.018*t(le*Et)*Y+Dt}}return[Me,he.subarray(Me,Je)]};else if(n===11)p=(he,Y)=>{if(Y===K)return;K=Y;const ke=4.2*C(Y);for(const te of P){const c=me((ke-te.delay)/1.62),$e=4*c*(1-c);for(let Xe=te.start;Xe<te.end;Xe+=8){const mt=Xe-Me,Et=mt/2;he[Xe]=at[mt]+U[Et]*c,he[Xe+1]=at[mt+1]+U[Et+1]*c,he[Xe+2]=at[mt+2]+U[Et+2]*c+U[Et+3]*$e}}for(const te of L){const c=te.height*me((ke-te.delay)/2.36);for(let $e=te.start;$e<te.end;$e+=8)he[$e+2]=at[$e-Me+2]+c,he[$e+7]=c}return[Me,he.subarray(Me,Je)]};else return;return(he,Y)=>{const ke=p(A,he,Y);return ke&&je(pe,A,ae,ee,ke[0]),ke}}function Yo(n,A){const ae=new Map,ee=Immersion.meshes(n,ae,V,G,on);let De;function pe(We){De=We,ee.request(We)}let Me,Je,at,g,P;const L=A?768:1536,U=new Map;function K(){const We=[[Gt,_t],[qt,_t],...he.shaders,[cn,qo],[Fo,_o],[Co,Mo],[Eo,xo]];for(const[Ce,et]of We)U.set(Ce,atlasSubmitProgram(n,et,Ce));return[...U.values()]}function p(){for(const[We,Ce]of U)U.set(We,atlasReadyProgram(n,Ce))}const he=AtlasRelief.create(n,A,Dt);let Y;function ke(We,Ce,et){const ut=no(Ce,et,We);if(!Ce.view||!ut)return;if(!Y){const oo=So(A),At=n.createVertexArray();Y={...Dt(cn,qo),vao:At,count:oo.length/16},n.bindVertexArray(At),n.bindBuffer(n.ARRAY_BUFFER,n.createBuffer()),n.bufferData(n.ARRAY_BUFFER,oo,n.STATIC_DRAW);for(let It=0;It<4;It++)n.enableVertexAttribArray(It),n.vertexAttribPointer(It,4,n.FLOAT,!1,64,16*It),n.vertexAttribDivisor(It,1);n.bindBuffer(n.ARRAY_BUFFER,null)}const{p:gt,u:ht,vao:bt,count:Ct}=Y;n.useProgram(gt),n.bindVertexArray(bt),n.uniform3fv(ht.eye,Ce.view.eye),n.uniformMatrix3fv(ht.view,!1,Ce.view.basis),n.uniformMatrix3fv(ht.axes,!1,We.axes),n.uniform4fv(ht.base,We.base),n.uniform4f(ht.screen,et.width,et.height,Ce.x,et.height-Ce.y),n.uniform1f(ht.lens,Ce.view.lens),n.uniform1f(ht.elapsed,ut.t),n.uniform1f(ht.strength,ut.power),n.uniform1f(ht.narrow,Math.min(1,Math.max(0,(1-et.width/et.height)*2.18))),n.depthMask(!1),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE_MINUS_SRC_ALPHA),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,12,Ct),n.disable(n.BLEND),n.blendFunc(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA),n.depthMask(!0)}let te;function c(We,Ce,et){const ut=et.interaction;if(!Ce.view||ut?.id!==1||!ut.power||et.still)return;te||(te={...Dt(Fo,_o),vao:n.createVertexArray()});const{p:gt,u:ht,vao:bt}=te;n.useProgram(gt),n.bindVertexArray(bt),n.uniform3fv(ht.eye,Ce.view.eye),n.uniformMatrix3fv(ht.view,!1,Ce.view.basis),n.uniformMatrix3fv(ht.axes,!1,We.axes),n.uniform4fv(ht.base,We.base),n.uniform4f(ht.screen,et.width,et.height,Ce.x,et.height-Ce.y),n.uniform1f(ht.lens,Ce.view.lens),n.uniform1i(ht.grain,4),n.uniform1f(ht.steer,ut.turn??ut.dx*ut.age*2.1),n.uniform4f(ht.gesture,ut.dx,ut.dy,ut.age,ut.power);const Ct=A?78:114;n.uniform1f(ht.cloudCount,Ct),n.depthMask(!1),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE_MINUS_SRC_ALPHA),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,Ct+(A?6700:14600)),n.disable(n.BLEND),n.blendFunc(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA),n.depthMask(!0)}let $e;function Xe(We,Ce,et,ut=!1){const gt=et.interaction;if(!Ce.view||We.id!==6||gt?.id!==6||et.still||!gt.power)return;if(!$e){const At=[];for(const[Vt,Zt,jt,Qt,,,Jt,yt]of Lo)yt||jt<.48||Jt>.46||At.push([Vt,Zt,jt,Qt,.31+.21*Jt,0,Jt,1]);const It=n.createVertexArray(),so=n.createBuffer();n.bindVertexArray(It),n.bindBuffer(n.ARRAY_BUFFER,so),n.bufferData(n.ARRAY_BUFFER,new Float32Array([...At,...Lo].flat()),n.STATIC_DRAW);for(let Vt=0;Vt<2;Vt++)n.enableVertexAttribArray(Vt),n.vertexAttribPointer(Vt,4,n.FLOAT,!1,32,Vt*16),n.vertexAttribDivisor(Vt,1);$e={...Dt(Co,Mo),vao:It,count:At.length+Lo.length}}const{p:ht,u:bt,vao:Ct,count:oo}=$e;n.useProgram(ht),n.bindVertexArray(Ct),n.uniform3fv(bt.eye,Ce.view.eye),n.uniformMatrix3fv(bt.view,!1,Ce.view.basis),n.uniformMatrix3fv(bt.axes,!1,We.axes),n.uniform4fv(bt.base,We.base),n.uniform4f(bt.screen,et.width,et.height,Ce.x,et.height-Ce.y),n.uniform1f(bt.lens,Ce.view.lens),n.uniform1i(bt.mirrorView,ut?1:0),n.uniform1i(bt.grain,4),n.uniform4f(bt.gesture,gt.dx,gt.dy,gt.age,gt.power),n.depthMask(!1),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE_MINUS_SRC_ALPHA),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,oo),n.disable(n.BLEND),n.blendFunc(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA),n.depthMask(!0)}let mt;function Et(We,Ce,et){const ut=et.interaction;if(!Ce.view||We.id!==4||ut?.id!==4||et.still)return;const gt=wo(ut);if(!gt)return;if(!mt){const It=n.createVertexArray(),so=n.createBuffer();n.bindVertexArray(It),n.bindBuffer(n.ARRAY_BUFFER,so);for(let Vt=0;Vt<2;Vt++)n.enableVertexAttribArray(Vt),n.vertexAttribPointer(Vt,4,n.FLOAT,!1,32,Vt*16),n.vertexAttribDivisor(Vt,1);mt={...Dt(Eo,xo),vao:It,vbo:so}}const{p:ht,u:bt,vao:Ct,vbo:oo}=mt,At=jo(ut.start);mt.path!==At&&(n.bindBuffer(n.ARRAY_BUFFER,oo),n.bufferData(n.ARRAY_BUFFER,new Float32Array(At),n.DYNAMIC_DRAW),mt.path=At),n.useProgram(ht),n.bindVertexArray(Ct),n.uniform3fv(bt.eye,Ce.view.eye),n.uniformMatrix3fv(bt.view,!1,Ce.view.basis),n.uniformMatrix3fv(bt.axes,!1,We.axes),n.uniform4fv(bt.base,We.base),n.uniform1f(bt.lens,Ce.view.lens),n.uniform4f(bt.screen,et.width,et.height,Ce.x,et.height-Ce.y),n.uniform1f(bt.leader,gt.height),n.uniform1f(bt.intensity,gt.energy),n.depthMask(!1),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,At.length/8),n.disable(n.BLEND),n.blendFunc(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA),n.depthMask(!0)}function Dt(We,Ce=_t){const et=U.get(We);return et?(U.delete(We),et):atlasReadyProgram(n,atlasSubmitProgram(n,Ce,We))}function it(){if(Me=Dt(Gt),Je=Dt(qt),n.activeTexture(n.TEXTURE11),at=n.createTexture(),n.bindTexture(n.TEXTURE_2D,at),n.texImage2D(n.TEXTURE_2D,0,n.DEPTH_COMPONENT24,L,L,0,n.DEPTH_COMPONENT,n.UNSIGNED_INT,null),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),g=n.createFramebuffer(),n.bindFramebuffer(n.FRAMEBUFFER,g),n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,at,0),n.drawBuffers([n.NONE]),n.readBuffer(n.NONE),n.checkFramebufferStatus(n.FRAMEBUFFER)!==n.FRAMEBUFFER_COMPLETE)throw Error("Shadow depth target unavailable");n.bindFramebuffer(n.FRAMEBUFFER,null)}function Lt(We){const Ce=We.id+(We.small?"s":"");if(ae.has(Ce)){const It=ae.get(Ce);return Fe=It.hit,It}const{v:et,i:ut,move:gt}=vt(We.id,We.small),ht=n.createVertexArray(),bt=n.createBuffer(),Ct=n.createBuffer();n.bindVertexArray(ht),n.bindBuffer(n.ARRAY_BUFFER,bt),n.bufferData(n.ARRAY_BUFFER,et,gt?n.DYNAMIC_DRAW:n.STATIC_DRAW),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,Ct),n.bufferData(n.ELEMENT_ARRAY_BUFFER,ut,n.STATIC_DRAW);for(let It=0;It<2;It++)n.enableVertexAttribArray(It),n.vertexAttribPointer(It,4,n.FLOAT,!1,32,It*16);const oo=G(We.id).flatMap(It=>[It>>16,It>>8&255,It&255].map(so=>so/255)),At={vao:ht,vbo:bt,ibo:Ct,count:ut.length,paint:oo,move:gt,hit:Fe,bytes:et.byteLength+ut.byteLength};return ae.set(Ce,At),ee.prune(Ce),At}function to(We,Ce,et,ut=!1){const[gt,ht,bt,Ct]=Jo(Ce,et);n.uniform3fv(We.keyRay,gt),!ut&&(Io(n,We,Ce,et),n.uniform3fv(We.sunlight,ht),n.uniform3fv(We.skylight,bt),n.uniform4fv(We.scattering,Ct),n.uniform1i(We.site,Ce))}function Xt(We,Ce,et,ut,gt=!1){const{p:ht,u:bt}=ut?Je:Me,Ct=Lt(We),oo=Ct.move?.(...ie(We,et));if(oo&&(n.bindBuffer(n.ARRAY_BUFFER,Ct.vbo),n.bufferSubData(n.ARRAY_BUFFER,oo[0]*4,oo[1])),n.useProgram(ht),n.bindVertexArray(Ct.vao),to(bt,We.id,et,ut),ut&&n.uniform1i(bt.site,We.id),wt(n,bt,Ce,et,We),n.uniform1f(bt.age,et.still?0:et.age),ut||n.uniform1f(bt.rainPhase,We.id===4?Ie(et.exhibition?et.climate?.accent??0:-1,et.interaction?.id===4?et.interaction.power:-1):-1),n.uniform1f(bt.progress,We.progress),n.uniform1i(bt.casting,ut?1:0),!ut){const{eye:At,basis:It,lens:so}=Ce.view||{eye:[0,0,Ce.d],basis:[1,0,0,0,1,0,0,0,1],lens:Ce.r*Math.sqrt(Ce.d*Ce.d-1)},{base:Vt,axes:Zt}=We,jt=At.map((Jt,yt)=>(Jt-Vt[yt])/Vt[3]),Qt=[0,3,6].map(Jt=>jt.reduce((yt,io,ao)=>yt+io*Zt[ao+Jt],0));gt&&(Qt[2]=.03-Qt[2]),n.uniform1i(bt.mirrorView,gt?1:0),he.materials(bt),n.uniform3fv(bt.paint,Ct.paint),n.uniform3fv(bt.eye,At),n.uniform3fv(bt.observer,Qt),n.uniformMatrix3fv(bt.view,!1,It),n.uniformMatrix3fv(bt.axes,!1,Zt),n.uniform4fv(bt.base,Vt),n.uniform1f(bt.lens,so),n.uniform4f(bt.screen,et.width,et.height,Ce.x,et.height-Ce.y),n.uniform1i(bt.grain,4),n.uniform1i(bt.modelShadow,11),n.uniform1i(bt.shaded,We.hero?1:0),We.hero&&(n.canvas.dataset.triangles=String(Ct.count/3))}n.drawElements(n.TRIANGLES,Ct.count,n.UNSIGNED_INT,0)}function Wt(We,Ce,et,ut,gt,ht){const bt=Ce.models||[],Ct=bt.find(At=>At.hero);if(!bt.length){ht.storm&&n.uniform2f(ht.storm,0,0),ht.sandWind&&n.uniform4f(ht.sandWind,0,0,0,0),Fe=null,ae.size>1&&ee.prune(String(De??""),""),n.canvas.dataset.landmark&&(delete n.canvas.dataset.landmark,delete n.canvas.dataset.triangles),n.uniform4f(ht.plinth,0,0,0,0);return}Me||it();const oo=bt.map(At=>At.id).join(",");if(n.canvas.dataset.landmark!==oo&&(n.canvas.dataset.landmark=oo),n.enable(n.DEPTH_TEST),n.depthFunc(n.LESS),Ct){const At=[Ct.id,Ct.small,Ce.quality>=2?Math.floor(Ct.progress*20):Ct.progress,Ce.still?0:Math.floor(Ce.age*8),Ct.id===4?Ue(.42,No(4,Ce)[0]):Ct.id===10?Ce.bridge||0:Ct.id===11?ie(Ct,Ce)[0]:Ct.id===12?Math.ceil((Ce.interaction?.age||0)*16):0].join("/");At!==P&&(n.bindFramebuffer(n.FRAMEBUFFER,g),n.viewport(0,0,L,L),n.clear(n.DEPTH_BUFFER_BIT),Xt(Ct,We,Ce,!0),n.bindVertexArray(null),n.bindFramebuffer(n.FRAMEBUFFER,null),n.viewport(0,0,et,ut),n.useProgram(gt),P=At),he.prepare(Ct,et,ut,gt,ht),to(ht,Ct.id,Ce),n.uniform4fv(ht.plinth,Ct.base),n.uniformMatrix3fv(ht.localAxes,!1,Ct.axes),n.uniform1f(ht.unfold,Ct.progress),n.uniform1i(ht.modelShadow,11)}else n.uniform4f(ht.plinth,0,0,0,0);n.depthFunc(n.ALWAYS)}let pt;function kt(We,Ce,et){const ut=Math.min(A?[.36,.3,.23,.18][et.quality||0]:.55,1152/n.drawingBufferWidth,928/n.drawingBufferHeight),gt=Math.max(1,Math.floor(n.drawingBufferWidth*ut)),ht=Math.max(1,Math.floor(n.drawingBufferHeight*ut));pt||(pt={target:n.createFramebuffer(),color:n.createTexture(),z:n.createRenderbuffer()}),n.bindFramebuffer(n.FRAMEBUFFER,pt.target),n.activeTexture(n.TEXTURE5),n.bindTexture(n.TEXTURE_2D,pt.color),(gt!==pt.w||ht!==pt.h)&&(pt.w=gt,pt.h=ht,n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,gt,ht,0,n.RGBA,n.UNSIGNED_BYTE,null),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,pt.color,0),n.bindRenderbuffer(n.RENDERBUFFER,pt.z),n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_COMPONENT24,gt,ht),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,pt.z),n.bindRenderbuffer(n.RENDERBUFFER,null)),n.viewport(0,0,gt,ht),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT),Xt(We,Ce,et,!1,!0),We.id===6&&Xe(We,Ce,et,!0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.viewport(0,0,n.drawingBufferWidth,n.drawingBufferHeight)}function zt(We,Ce,et,ut){if(!Ce.models?.length)return;n.depthFunc(n.LESS);const gt=Ce.models.find(ht=>ht.hero);gt&&(kt(gt,We,Ce),he.draw(gt,We,Ce),n.activeTexture(n.TEXTURE5),n.bindTexture(n.TEXTURE_2D,ut));for(const ht of Ce.models)Xt(ht,We,Ce,!1);gt&&Et(gt,We,Ce),gt?.id===1&&c(gt,We,Ce),gt?.id===6&&Xe(gt,We,Ce),gt?.id===13&&ke(gt,We,Ce),n.bindVertexArray(null),n.disable(n.DEPTH_TEST),n.useProgram(et)}return{prepare:Wt,finish:zt,warmup:K,ready:p,request:pe,waiting:ee.waiting}}const $o=.55;function nn(n,A,ae,ee,De){const pe=n.shot;if(!rt||!pe?.model||n.focus<=$o||!ct[pe.id])return[];const Me=ee.find(mt=>mt.id===pe.id);if(!Me)return[];const{id:Je}=Me,at=A.still||pe.instant?1:C((De-pe.start-pe.wait)/(pe.riseDuration??1390)),g=Ue(at,me((n.focus-$o)/(.88-$o)));if(g<.001)return[];const P=Me.altitude??ae.altitude(Je),L=AtlasPlanet.project(n,Me.lat,Me.lon,P);if(L.depth<.008||L.x<-.3*A.width||L.x>1.3*A.width||L.y<-.3*A.height||L.y>1.3*A.height)return[];const{center:U,east:K,north:p}=AtlasJourney.locate(n,Me,1),[he,Y]=ct[Je],ke=nt*he,te=K.map((mt,Et)=>mt*j(ke)-p[Et]*t(ke)),c=p.map((mt,Et)=>mt*j(ke)+K[Et]*t(ke)),$e=1+P*(1.36-.36*P)*(.043-.029*n.focus),Xe=1-me((pe.orbit.pitch-22)/26);return[{id:Je,small:!!A.software,hero:!0,progress:g,detail:Xe,axes:[...te,...c,...U],base:[...U.map(mt=>mt*$e),Y],x:L.x,y:L.y}]}function Qo(n,A){return Ue(A.height*.54,A.width*.83)*me((n.focus-.38)/.62)}function ln(n,A,ae){const ee=V.get(ae.id+(ae.small?"s":""));if(!ee)return[];const De=mn(n,A,ae);return ee.map(pe=>De(...pe))}const un=n=>n===13?[.32,.9474]:[.66,.75];function mn(n,A,ae){const{axes:ee,base:De}=ae;if(!n.view){const pe=(Math.round(n.heading||0)-ct[ae.id][0])*nt,[Me,Je]=un(ae.id),at=j(pe),g=t(pe),P=Qo(n,A)*284/640*(ae.framing??1);return(L,U,K)=>({x:ae.x+P*(at*L-g*U),y:ae.y-P*(Me*(g*L+at*U)+Je*K),depth:1})}return(pe,Me,Je)=>AtlasPlanet.projectPoint(n,De[0]+De[3]*(ee[0]*pe+ee[3]*Me+ee[6]*Je),De[1]+De[3]*(ee[1]*pe+ee[4]*Me+ee[7]*Je),De[2]+De[3]*(ee[2]*pe+ee[5]*Me+ee[8]*Je))}function Xo(n,A,ae,ee,De){if(!Fe?.walkways.length||Fe.key!==ae.id+(ae.small?"s":""))return!1;let pe,Me;if(n.view){const{basis:L,lens:U}=n.view,{axes:K,base:p}=ae,he=(ee-n.x)/U,Y=(n.y-De)/U,ke=te=>[0,3,6].map(c=>te[0]*K[c]+te[1]*K[c+1]+te[2]*K[c+2]);pe=ke(n.view.eye.map((te,c)=>(te-p[c])/p[3])),Me=ke([0,1,2].map(te=>L[te]*he+L[te+3]*Y-L[te+6]))}else{const L=(Math.round(n.heading||0)-ct[ae.id][0])*nt,U=Qo(n,A)*284/640*(ae.framing??1),K=(ee-ae.x)/U,p=((ae.y-De)/U-2*.75)/.66;pe=[K*j(L)+p*t(L),p*j(L)-K*t(L),2],Me=[.75*t(L),.75*j(L),-.66]}const Je={distance:32,triangle:-1};if(Qe(Fe.key,pe,Me,Je),Fe.walkways.some(([L,U])=>Je.triangle>=L&&Je.triangle<U))return!0;if(ae.id===7||ae.id===5||ae.id===10||ae.id===11||ae.id===12)return!1;if(ae.id===8){const L=((Me[1]>0?-.115:.139)-pe[1])/Me[1],U=pe[2]+Me[2]*L;return L>0&&L<Je.distance&&H(pe[0]+Me[0]*L)<.062&&U>.18&&U<.461}const at=((Me[1]>0?-.083:.23)-pe[1])/Me[1];if(!(at>0&&at<Je.distance))return!1;const g=H(pe[0]+Me[0]*at)-.119,P=pe[2]+Me[2]*at;return H(g)<.067&&P>=.677&&P<.837}function xn(n,A,ae){const ee=ae?.id===10?N(A.bridge||0):ge[ae?.id];if(!ee||ae.progress<.995)return{x:0,y:0,visible:!1};const{x:De,y:pe,depth:Me}=mn(n,A,ae)(...ee),{id:Je,axes:at,base:g}=ae,P=(Math.round(n.heading||0)-ct[Je][0])*nt;let L;if(n.view){const K=n.view.eye.map((Y,ke)=>(Y-g[ke])/g[3]),p=ee.map((Y,ke)=>K[0]*at[ke*3]+K[1]*at[ke*3+1]+K[2]*at[ke*3+2]-Y),he=W(...p);L=p.map(Y=>Y/he)}else{const[K,p]=un(Je);L=[-p*t(P),-p*j(P),K]}const U=Me!==-1&&De>0&&De<A.width&&pe>0&&pe<A.height&&!((Je===9||Je===13)&&L[1]>-.12)&&!Qe(Je+(ae.small?"s":""),ee,L);return{x:De,y:pe,visible:U}}function Wo(){let n="",A,ae;return(ee,De,pe,Me)=>{const Je=pe.models?.find(K=>K.hero);if(!Je||De.focus<.38)return;const at=Math.round(De.heading||0),g=Je.id===10||Je.id===11,P=g?ie(Je,pe):[0,0];Je.id===10&&(P[0]=Math.round(P[0]*48)/48);const L=[Je.id,at,...P].join("/");if(n!==L){ae?.id!==Je.id&&(ae=g?{id:Je.id,...vt(Je.id,!0)}:null);const{v:K,i:p,move:he}=ae??vt(Je.id,!0),Y=G(Je.id);he?.(...P);const ke=(at-ct[Je.id][0])*nt,te=j(ke),c=t(ke),$e=640;A=document.createElement("canvas"),A.width=A.height=$e;const Xe=A.getContext("2d"),[mt,Et]=un(Je.id),Dt=[],it=[];for(let Lt=0;Lt<K.length;Lt+=8){const to=te*K[Lt]-c*K[Lt+1],Xt=c*K[Lt]+te*K[Lt+1],Wt=Ie(0,K[Lt+2]);Dt.push([320+284*to,393-284*(mt*Xt+Et*Wt),Et*Xt-mt*Wt])}for(let Lt=0;Lt<p.length;Lt+=3){const to=Dt[p[Lt]],Xt=Dt[p[Lt+1]],Wt=Dt[p[Lt+2]],pt=Xt[0]-to[0],kt=Xt[1]-to[1],zt=284*(Xt[2]-to[2]),We=Wt[0]-to[0],Ce=Wt[1]-to[1],et=284*(Wt[2]-to[2]),ut=kt*et-zt*Ce,gt=zt*We-pt*et,ht=pt*Ce-kt*We;if(H(ht)<.5)continue;const bt=.58+.66*H((ut*.62+gt*.72+ht*.32)/W(ut,gt,ht)),Ct=K[8*p[Lt]+3],oo=Je.id===7&&Ct===ve?2447205:Y[Ct],At="rgb("+[oo>>16,oo>>8&255,oo&255].map(It=>Math.round(It*bt)).join(",")+")";it.push([to,Xt,Wt,to[2]+Xt[2]+Wt[2],At])}Xe.lineWidth=.69;for(const[Lt,to,Xt,,Wt]of it.sort((pt,kt)=>kt[3]-pt[3]))Xe.fillStyle=Xe.strokeStyle=Wt,Xe.beginPath(),Xe.moveTo(Lt[0],Lt[1]),Xe.lineTo(to[0],to[1]),Xe.lineTo(Xt[0],Xt[1]),Xe.closePath(),Xe.fill(),Xe.stroke();n=L}const U=Qo(De,pe)*Me*(Je.framing??1);ee.save(),ee.shadowColor="#080604b5",ee.shadowBlur=U*.04,ee.shadowOffsetX=U*.04,ee.shadowOffsetY=U*.033,ee.drawImage(A,Je.x*Me-U*.5,Je.y*Me-U*.614,U,U),ee.restore()}}function wo(n){const A=n.age-n.impact;return A<-.39||A>1.14?null:{height:2.72-1.76*me((A+.39)/.39),energy:n.power*(.34+.66*me((A+.12)/.14))*k(-Ie(0,A-.19)*4.45)}}const zo=[0,0];function Io(n,A,ae,ee){if(A.festival){const pe=ee.interaction;ae===13&&pe?.id===13?n.uniform3fv(A.festival,Bo(ee.still?1.48:pe.age,pe.power)):n.uniform3f(A.festival,0,0,0)}if(A.storm&&n.uniform2fv(A.storm,No(ae,ee)),!A.sandWind)return;const De=ee.interaction;ae===8&&De?.id===8?n.uniform4f(A.sandWind,De.dx,De.dy,ee.still?2.2:De.age,De.power*(ee.still?.46:1)):n.uniform4f(A.sandWind,0,0,0,0)}function No(n,A){const ae=A.interaction;if(n!==4||ae?.id!==4)return zo;if(A.still)return[.24*ae.power,.36*ae.power];const ee=ae.age-ae.impact,De=.19*me(ae.age/ae.impact)*k(-Ie(0,ee)*1.1),pe=.86*me((ee+.109)/.13)*k(-Ie(0,ee-.24)*2.35),Me=.235*k(-5*(ee-1.24)**2)+.17*k(-3*(ee-2.71)**2),Je=.22+.33*me(ae.age/.5)+.45*me(ae.age/.72)*k(-Ie(0,ee-.7)*.72);return[Ue(1,De+pe+Me)*ae.power,Je*ae.power]}function Jo(n,A){if(n===1&&A.interaction?.id===1&&!A.still){const U=A.interaction,K=U.power*(.82+.18*t(3.01*U.age-2)),[p,he,Y,ke]=B[n];return[p,he.map(te=>te*(1-.68*K)),Y.map(te=>te*(1-.16*K)),[ke[0],ke[1],ke[2],ke[3]+1.21*K]]}if(n===6&&A.interaction?.id===6&&!A.still){const U=A.interaction,K=me((U.age-.26)/3.4)*U.power,[p,he,Y,ke]=B[n];return[p,he.map(te=>te*(1-.53*K)),Y.map(te=>te*(1-.5*K)),ke]}if(n!==4)return B[n];const[ae]=No(n,A),[ee,De,pe,Me]=B[n],Je=A.climate?.accent??0,at=(U,K,p)=>U.map((he,Y)=>he*(K[Y]+(p[Y]-K[Y])*Je)),g=!A.exhibition||!A.climate?B[n]:[ee,at(De,[1.29,1.13,.97],[.66,.76,.91]),at(pe,[1.12,1.04,.92],[.72,.86,1.09]),at(Me,[1.09,1.01,.92,1],[.81,.94,1.09,1.24])];if(ae<=0)return g;const P=me(ae/.42),L=[[-.092,-.15,1],[1.1+.72*ae,1.28+1.17*ae,1.49+1.84*ae],[.165,.29,.39],[.43,.66,.87,.29]];return g.map((U,K)=>U.map((p,he)=>p+P*(L[K][he]-p)))}return{has:n=>rt&&!!ct[n],lighting:Jo,festivalParticles:So,stormLight:No,lightningPath:jo,lightningChannel:wo,renderer:Yo,software:Wo,models:nn,projectSite:ln,interactionPoint:xn,templeHit:Xo,projector:mn,details:ge,pinFadeEnd:$o,bridgeMarker:N,bridgeProgress:Ee,gulls:se,gullFlight:Oe,gestureFrame:no,setGesture:wt,setWeather:Io,responseGLSL:Ot,shadowGLSL:ft,airGLSL:St,build:vt,palette:G,climate:B,braziers:ue,fireRows:Pe,gateImpact:lt,summitTime:Ae,hearths:Lo}})(),AtlasRelief=(()=>{const t=`
    const float extent=4.11087386; // log(1+1.25*48)
    vec2 worldXY(vec2 uv){
      vec2 v=uv*2.-1.;
      return sign(v)*(exp(abs(v)*extent)-1.)*.80;
    }
    vec2 mapUV(vec2 p){return .5+.5*sign(p)*log(1.+abs(p)*1.25)/extent;}
    float elevation(sampler2D field, vec2 uv){
      return dot(textureLod(field,uv,0.).rg,vec2(1.,1./255.))*12.-1.;
    }
  `,j=`#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`,le=`#version 300 es
    precision highp float;
    in vec2 uv;
    uniform sampler2D grain;
    uniform highp int site;
    out vec4 result;
    ${t}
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
    }`,Ue=`#version 300 es
    precision highp float;
    in vec2 uv;
    uniform sampler2D bed;
    uniform vec3 keyRay;
    out vec4 result;
    ${t}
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
    }`,{skySource:Ie,rockSource:H}=AtlasSurfaces,W=`
    uniform vec4 base, screen;
    uniform mat3 axes,view;
    uniform vec3 eye;
    uniform float lens,settle;
    vec4 project(vec3 p){
      vec3 v=transpose(view)*(base.xyz-eye+axes*p*base.w);
      float z=-v.z;
      return vec4(2.*(v.xy*lens+z*screen.zw)/screen.xy-z,z-.01,z);
    }
  `,k=`#version 300 es
    precision highp float;
    uniform sampler2D bed;
    uniform int count;
    uniform highp int site;
    uniform vec4 gesture;
    ${AtlasSurfaces.reachSource}
    out vec3 point;
    ${t}
    ${W}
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
    }`,fe=`#version 300 es
    precision highp float;
    in vec3 point;
    out vec4 outputColor;
    uniform sampler2D grain,bed,aspect,reflection;
    uniform vec2 frameSize;
    uniform vec3 observer;
    uniform float age,settle;
    ${t}
    ${AtlasLandmarks.shadowGLSL}
    ${AtlasLandmarks.responseGLSL}
    ${Ie}
    ${H}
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
    }`,nt=`#version 300 es
    precision highp float;
    uniform sampler2D grain,bed,aspect;
    uniform highp int site;
    uniform vec3 keyRay,observer;
    uniform float age;
    out vec3 foliage,leafCoord;
    out vec3 world;
    out float layer;
    ${t}
    ${W}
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
    }`,C=`#version 300 es
    precision highp float;
    in vec3 foliage,world,leafCoord;
    in float layer;
    uniform vec3 observer;
    uniform float settle;
    uniform sampler2D grain;
    out vec4 outputColor;
    ${AtlasLandmarks.shadowGLSL}
    ${Ie}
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
    }`,me=new Map;function rt(T){return YXRes.coreAllowed()?atlasBudget.run(T==="mineral"?4:3,()=>ct(T)):Promise.reject(Error("Offline surface"))}function ct(T){return me.has(T)||me.set(T,new Promise((Ne,M)=>{const b=document.createElement("script");b.src="atlas/"+T+".js",b.fetchPriority="low",b.onload=()=>{const xe=window.atlasSurfaceFiles?.[T];if(b.remove(),!xe){M(Error(T));return}delete window.atlasSurfaceFiles[T],Promise.all(xe.map($=>{const re=new Image;return re.src=$,re.decode().then(()=>re)})).then(Ne,M)},b.onerror=()=>{b.remove(),M(Error(T))},document.head.append(b)}).catch(Ne=>{throw me.delete(T),Ne})),me.get(T)}const m={6:"amber",8:"blue",9:"amber",1:"grey",4:"grey",5:"grey",7:"grey",10:"blue",11:"blue",12:"amber",13:"blue"};function I(T,Ne,M){const b=Ne?1024:2048,xe=Ne?248:558,$=T.createFramebuffer();let re,X,ze,ve,Ve,qe,Ke,x,Te,O,Be=0,R=0,q=0,u="";function D(B,V,se,Oe=!1){const ne=T.createTexture();return T.activeTexture(T.TEXTURE0+B),T.bindTexture(T.TEXTURE_2D,ne),T.texImage2D(T.TEXTURE_2D,0,T.RGBA8,V,se,0,T.RGBA,T.UNSIGNED_BYTE,null),T.texParameteri(T.TEXTURE_2D,T.TEXTURE_MIN_FILTER,T.LINEAR),T.texParameteri(T.TEXTURE_2D,T.TEXTURE_MAG_FILTER,T.LINEAR),T.texParameteri(T.TEXTURE_2D,T.TEXTURE_WRAP_T,T.CLAMP_TO_EDGE),T.texParameteri(T.TEXTURE_2D,T.TEXTURE_WRAP_S,Oe?T.REPEAT:T.CLAMP_TO_EDGE),ne}function Z(){const B=T.TEXTURE_2D_ARRAY;ve=T.createTexture(),T.activeTexture(T.TEXTURE12),T.bindTexture(B,ve),T.texImage3D(B,0,T.RGBA8,1,1,8,0,T.RGBA,T.UNSIGNED_BYTE,null),T.texParameteri(B,T.TEXTURE_MIN_FILTER,T.LINEAR),rt("mineral").then(async V=>{if(T.isContextLost())return;const se=Ne?512:1024,Oe=document.createElement("canvas");Oe.width=Oe.height=se;const ne=Oe.getContext("2d");T.activeTexture(T.TEXTURE12),T.bindTexture(B,ve),T.texImage3D(B,0,T.RGBA8,se,se,8,0,T.RGBA,T.UNSIGNED_BYTE,null);for(const[ce,Ze]of V.entries()){if(ce%2===0&&await new Promise(Ee=>requestAnimationFrame(Ee)),T.isContextLost())return;let we;if(window.createImageBitmap)try{we=await createImageBitmap(Ze,{resizeWidth:se,resizeHeight:se})}catch{}try{if(T.isContextLost())return;const Ee=we&&we.width===se&&we.height===se;Ee||ne.drawImage(Ze,0,0,se,se),T.activeTexture(T.TEXTURE12),T.bindTexture(B,ve),T.texSubImage3D(B,0,0,0,ce,se,se,1,T.RGBA,T.UNSIGNED_BYTE,Ee?we:Oe)}finally{we?.close()}}T.generateMipmap(B),T.texParameteri(B,T.TEXTURE_MIN_FILTER,T.LINEAR_MIPMAP_LINEAR),me.delete("mineral"),R=performance.now(),Immersion.invalidate(500)}).catch(V=>console.warn("Surface fallback",V.message))}function de(B){u!==B&&(u=B,q=0,rt(B).then(async([V])=>{if(me.delete(B),u!==B||T.isContextLost())return;const se=Math.min(T.getParameter(T.MAX_TEXTURE_SIZE),Ne?2048:4096);let Oe;if(window.createImageBitmap){const ne=V.width>se?{resizeWidth:se,resizeHeight:se/2}:{};try{Oe=await createImageBitmap(V,ne)}catch{}}try{if(u!==B||T.isContextLost())return;let ne=Oe||V;if(ne.width>se){const ce=document.createElement("canvas");ce.width=se,ce.height=se/2,ce.getContext("2d").drawImage(ne,0,0,ce.width,ce.height),ne=ce}T.activeTexture(T.TEXTURE15),T.bindTexture(T.TEXTURE_2D,ze),T.texImage2D(T.TEXTURE_2D,0,T.RGBA8,T.RGBA,T.UNSIGNED_BYTE,ne),q=performance.now(),Immersion.invalidate(500)}finally{Oe?.close()}}).catch(()=>{u===B&&(q=0)}))}function ye(){Ve=M(le,j),qe=M(Ue,j),Ke=M(fe,k),x=M(C,nt),O=T.createVertexArray(),re=D(13,b,b),X=D(14,b,b),ze=D(15,1,1,!0),Z();const B=new Uint32Array(xe*xe*6);let V=0;for(let se=0;se<xe;se++)for(let Oe=0;Oe<xe;Oe++){const ne=se*(xe+1)+Oe,ce=ne+xe+1;B[V++]=ne,B[V++]=ne+1,B[V++]=ce,B[V++]=ce,B[V++]=ne+1,B[V++]=ce+1}Te=T.createVertexArray(),T.bindVertexArray(Te),T.bindBuffer(T.ELEMENT_ARRAY_BUFFER,T.createBuffer()),T.bufferData(T.ELEMENT_ARRAY_BUFFER,B,T.STATIC_DRAW),T.bindVertexArray(null)}function Ge(B,V){return T.framebufferTexture2D(T.FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_2D,B,0),T.useProgram(V.p),V.u}function v(B){const V=se=>se?Math.min(1,Math.max(.01,(performance.now()-se)/480)):0;B.strata&&(T.uniform1i(B.strata,12),T.uniform1f(B.grainMix,V(R))),B.cloudDome&&(T.uniform1i(B.cloudDome,15),T.uniform1f(B.skyMix,V(q)),T.uniform3f(B.sunArc,u==="amber"?.6001:u==="grey"?.46726:.5999,0,0))}function Re(B){const V=Math.min(1,Math.max(0,(B.progress-.06)/.63));return V*V*(3-2*V)*B.detail}function be(B,V,se,Oe,ne){if(Ve||ye(),B.id!==Be){Be=B.id,de(m[Be]),T.bindVertexArray(null),T.bindFramebuffer(T.FRAMEBUFFER,$),T.viewport(0,0,b,b),T.disable(T.DEPTH_TEST),T.disable(T.DITHER);const ce=Ge(re,Ve);T.uniform1i(ce.grain,4),T.uniform1i(ce.site,Be),T.drawArrays(T.TRIANGLES,0,3);const Ze=Ge(X,qe);T.uniform1i(Ze.bed,13),T.uniform3fv(Ze.keyRay,AtlasLandmarks.climate[Be][0]),T.drawArrays(T.TRIANGLES,0,3),T.enable(T.DITHER),T.bindFramebuffer(T.FRAMEBUFFER,null),T.enable(T.DEPTH_TEST),T.viewport(0,0,V,se),T.useProgram(Oe)}T.uniform1f(ne.reliefWeight,Re(B)),v(ne)}function G(B,V,se){const Oe=Re(B);if(!V.view||Oe===0)return;const{base:ne,axes:ce,id:Ze}=B,{basis:we,eye:Ee,lens:N}=V.view,ge=Ee.map((Ae,ue)=>(Ae-ne[ue])/ne[3]),Pe=[0,3,6].map(Ae=>ge.reduce((ue,Ye,Fe)=>ue+Ye*ce[Fe+Ae],0));function lt({p:Ae,u:ue}){T.useProgram(Ae);const[Ye,Fe,Le,je]=AtlasLandmarks.lighting(Ze,se);AtlasLandmarks.setWeather(T,ue,Ze,se),T.uniform3fv(ue.keyRay,Ye),T.uniform3fv(ue.sunlight,Fe),T.uniform3fv(ue.skylight,Le),ue.scattering&&T.uniform4fv(ue.scattering,je),T.uniform1i(ue.site,Ze),T.uniform1i(ue.modelShadow,11),T.uniform1i(ue.grain,4),T.uniform1i(ue.bed,13),T.uniform1i(ue.aspect,14),T.uniform3fv(ue.eye,Ee),T.uniform3fv(ue.observer,Pe),T.uniformMatrix3fv(ue.view,!1,we),T.uniformMatrix3fv(ue.axes,!1,ce),T.uniform4fv(ue.base,ne),T.uniform1f(ue.lens,N),T.uniform4f(ue.screen,se.width,se.height,V.x,se.height-V.y),T.uniform1f(ue.age,se.still?0:se.age),T.uniform1f(ue.settle,Oe),v(ue)}T.bindVertexArray(Te),lt(Ke),AtlasLandmarks.setGesture(T,Ke.u,V,se,B),T.uniform1i(Ke.u.count,xe+1),T.uniform1i(Ke.u.reflection,5),T.uniform2f(Ke.u.frameSize,T.drawingBufferWidth,T.drawingBufferHeight),Oe<1&&(T.enable(T.BLEND),T.blendFunc(T.SRC_ALPHA,T.ONE_MINUS_SRC_ALPHA)),T.drawElements(T.TRIANGLES,xe*xe*6,T.UNSIGNED_INT,0),Oe>.44&&Ze!==1&&Ze!==7&&Ze!==5&&(T.bindVertexArray(O),lt(x),T.drawArraysInstanced(T.TRIANGLES,0,96,Ne?4200:12300)),T.disable(T.BLEND),T.bindVertexArray(null)}return{prepare:be,draw:G,materials:v,shaders:[[fe,k],[le,j],[Ue,j],[C,nt]]}}return{create:I}})(),AtlasPlanet=(()=>{const t=document.documentElement.dataset.mobile==="true",j=t&&(matchMedia("(pointer:coarse)").matches||innerWidth<=760||(navigator.deviceMemory||8)<=4||navigator.connection?.saveData),le=j&&((navigator.deviceMemory||4)<4||navigator.connection?.saveData||/2g|3g/.test(navigator.connection?.effectiveType)),Ue=Math.PI/180,{cos:Ie,sin:H,sqrt:W,atan2:k,asin:fe,min:nt,max:C,abs:me,PI:rt}=Math,ct=R=>nt(1,C(0,R)),m=`#version 300 es
  void main() {
    vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    gl_Position = vec4(p * 2. - 1., 0., 1.);
  }`,I=`#version 300 es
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
    ${j?"":"stars += .28*texture(skyMap,vec2(.5,.5)-(bg+drift*.34-cursor*.021)*vec2(.96,1.44)).rgb;"}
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
    int count = int(mix(${j?"29.,8.":"46.,14."},smoothstep(.01,.87,eye)));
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
    for (int i=0;i<${j?4:7};i++) {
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
    ${j?"":`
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
    ${j?"return .64*noise(q)+.36*noise(mat2(1.68,1.26,-1.26,1.68)*q);":"return haze(q);"}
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
    ${j?"return f/.709;":"return f+.144*airNoise(turn.zxy*2.16)+.092*airNoise(turn*4.15)+.055*airNoise(turn.yzx*8.2);"}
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
    for (int i=0;i<${j?2:4};i++) {
      float climb = (top-z0)*(float(i)+.5)/${j?"2.":"4."};
      cloudShadow += densityAt(groundPos+sun*climb,flow,top,false);
    }
    cloudShadow *= (top-z0)/top/${j?"2.":"4."};
    float power = (.37+.54*climate.y)*mix(.51,1.,smoothstep(.0,.36,length(q)));
    float shadeT = exp(-cloudShadow*1.84*power);
    const int slices = ${le?4:j?6:13};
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
  }`,T=R=>.043*(1-R)+.014*R,Ne=[1,0,0,0,1,0,0,0,1];function M(R,{bearing:q,depression:u,range:D,lens:Z,altitude:de}){const ye=q*Ue,Ge=u*Ue,v=H(ye),Re=Ie(ye),be=H(Ge),G=Ie(Ge),B=1+de*(1.36-.36*de)*T(R.focus),V=[Re,-v,0,v*be,Re*be,G,-v*G,-Re*G,be],se=[-v*G*D,-Re*G*D,B+be*D];R.d=Math.hypot(...se),R.view={basis:V,eye:se,lens:Z,range:D,shell:B,low:ct(G/Math.cos(26*Ue))}}function b(R,q,u,D){const{eye:Z,basis:de,lens:ye}=R.view,Ge=q-Z[0],v=u-Z[1],Re=D-Z[2],be=-(Ge*de[6]+v*de[7]+Re*de[8]);if(be<=1e-5)return{x:0,y:0,depth:-1};const G=ye/be;return{x:R.x+G*(Ge*de[0]+v*de[1]+Re*de[2]),y:R.y-G*(Ge*de[3]+v*de[4]+Re*de[5]),depth:-(q*Ge+u*v+D*Re)/Math.hypot(Ge,v,Re)}}function xe(R,q,u,D=0){const Z=R.lat*Ue,de=q*Ue,ye=(u-R.lon)*Ue,Ge=Ie(de)*Ie(ye),v=Ie(de)*H(ye),Re=H(de)*Ie(Z)-Ge*H(Z),be=H(de)*H(Z)+Ge*Ie(Z),G=R.d,B=1+D*(1.36-.36*D)*T(R.focus);if(R.view)return b(R,v*B,Re*B,be*B);const V=R.r*W(G*G-1)/(G/B-be);return{x:R.x+V*v,y:R.y-V*Re,depth:be-B/G}}function $(R,q,u){if(R.view){const{eye:G,basis:B,lens:V}=R.view,se=(q-R.x)/V,Oe=(R.y-u)/V,ne=G.map((Pe,lt)=>(B[lt]*se+B[lt+3]*Oe-B[lt+6])/Math.hypot(se,Oe,1)),ce=-G.reduce((Pe,lt,Ae)=>Pe+lt*ne[Ae],0),Ze=ce*ce+1-R.d*R.d;if(ce<0||Ze<0)return null;const[we,Ee,N]=G.map((Pe,lt)=>Pe+ne[lt]*(ce-W(Ze))),ge=R.lat*Ue;return{lon:R.lon+k(we,N*Ie(ge)-Ee*H(ge))/Ue,lat:fe(nt(1,C(-1,Ee*Ie(ge)+N*H(ge))))/Ue}}const D=(q-R.x)/R.r,Z=(R.y-u)/R.r,de=D*D+Z*Z,ye=R.d,Ge=W(C(0,1-de));if(de>1)return null;const v=W(ye*ye-1)/(ye+Ge),Re=(1+ye*Ge)/(ye+Ge),be=R.lat*Ue;return{lon:R.lon+k(D*v,Re*Ie(be)-Z*v*H(be))/Ue,lat:fe(nt(1,C(-1,Z*v*Ie(be)+Re*H(be))))/Ue}}function re(R=7){let q=R;return()=>(q=Math.imul(q,1664525)+1013904223>>>0)/4294967296}function X(R=!1){const q=document.createElement("canvas"),u=j||R?.5:1;q.width=2400*u,q.height=1600*u;const D=q.getContext("2d"),Z=re(5100);if(D.scale(u,u),R){const ye=D.createRadialGradient(1090,770,0,1090,770,1320);ye.addColorStop(0,"#152f54"),ye.addColorStop(.58,"#091629"),ye.addColorStop(1,"#040812"),D.fillStyle=ye}D.fillRect(0,0,2400,1600),D.globalCompositeOperation="lighter";const de=["#bbd9ff","#e1efff","#fff1db","#c3deff","#f1f6ff","#ffd1a4"];for(let ye=0;ye<17600;ye++){const Ge=Z()*2400,v=ye<9e3,Re=v?Z()*1600:692+(Ge-1200)*.46+(Z()+Z()+Z()-1.5)*345,be=Z()**10,G=(.23+.77*Z())*(v?1:.56);D.fillStyle=de[ye%de.length],D.globalAlpha=G*(.46+.54*be);const B=(u===1?.57:.8)+be*1.23;if(D.fillRect(Ge,Re,B,B),be>.88){const V=4.6+(be-.88)*57,se=D.createRadialGradient(Ge+B*.5,Re+B*.5,0,Ge+B*.5,Re+B*.5,V);se.addColorStop(0,de[ye%de.length]),se.addColorStop(.18,ye%3===2?"#ffd5a53c":"#93bcff49"),se.addColorStop(.5,ye%3===2?"#ffe2ad0d":"#8cb9ff11"),se.addColorStop(1,"#9ac7ff00"),D.fillStyle=se,D.fillRect(Ge-V,Re-V,2*V+B,2*V+B)}}return q}async function ze(R,q){const u=R.getContext("webgl2",{alpha:!1,antialias:!j,depth:!0,powerPreference:"high-performance"});if(!u)return ve(R);if(u.getParameter(u.MAX_TEXTURE_SIZE)<(j?2048:4096))throw Error("Insufficient texture size");const D=u.getExtension("KHR_parallel_shader_compile"),Z=AtlasLandmarks.renderer(u,j),de=D&&R.isConnected&&(!location.hash||location.hash==="#earth");let ye=null;const Ge=de&&I.replace("uniform vec4 plinth;","const vec4 plinth=vec4(0.,0.,0.,-1.);").replace("uniform vec4 cell, climate;","const vec4 cell=vec4(0.); uniform vec4 climate;").replace("uniform float focalLength, lowView, aimRange;","uniform float focalLength,aimRange; const float lowView=0.;");let v=atlasSubmitProgram(u,m,Ge||I);de&&(await atlasWaitForLinks(u,D,[v]),u.getProgramParameter(v,u.LINK_STATUS)?ye={}:(u.deleteProgram(v),v=atlasSubmitProgram(u,m,I))),D&&!ye&&(await atlasWaitForLinks(u,D,[v,...Z.warmup()]),Z.ready());let{u:Re}=atlasReadyProgram(u,v);if(ye)for(const N of["aimRange","lowView","cell","climate","climateKind","pigment","eastAxis","plinth"])Re[N]||(Re[N]=null);u.useProgram(v);const be=["dayMap","veilMap","cityMap","patchMap","noiseMap","skyMap","reliefMap","depthMap","waterMap","patchRelief","patchWater"],G=be.map((N,ge)=>(u.uniform1i(Re[N],ge),u.createTexture())),B=u.getExtension("EXT_texture_filter_anisotropic"),V=B?nt(j?2:4,u.getParameter(B.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1;function se(N,ge){u.activeTexture(u.TEXTURE0+N),u.bindTexture(u.TEXTURE_2D,ge),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_S,N===3||N>=9?u.CLAMP_TO_EDGE:u.REPEAT),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_T,N===4||N===5?u.REPEAT:u.CLAMP_TO_EDGE),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MAG_FILTER,u.LINEAR),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MIN_FILTER,u.LINEAR_MIPMAP_LINEAR),B&&(N===0||N===3)&&u.texParameterf(u.TEXTURE_2D,B.TEXTURE_MAX_ANISOTROPY_EXT,V)}function Oe(N,ge){if(se(N,G[N]),N===4){const Pe=new Uint8Array(131072),lt=re();for(let Ae=0;Ae<Pe.length;Ae+=2)Pe[Ae]=Math.floor(lt()*256);for(let Ae=0;Ae<256;Ae++)for(let ue=0;ue<256;ue++)Pe[2*(256*Ae+ue)+1]=Pe[2*(256*(Ae+71&255)+(ue+43&255))];u.texImage2D(u.TEXTURE_2D,0,u.RG8,256,256,0,u.RG,u.UNSIGNED_BYTE,Pe)}else N===8||N===10?u.texImage2D(u.TEXTURE_2D,0,u.RG8,u.RG,u.UNSIGNED_BYTE,ge):N===1||N===2||N===6||N===7||N===9?u.texImage2D(u.TEXTURE_2D,0,u.R8,u.RED,u.UNSIGNED_BYTE,ge):u.texImage2D(u.TEXTURE_2D,0,u.RGBA,u.RGBA,u.UNSIGNED_BYTE,ge);u.generateMipmap(u.TEXTURE_2D)}async function ne(N,ge){const{width:Pe,height:lt}=ge,Ae=1+Math.floor(Math.log2(Pe)),ue=N===0?u.RGBA:N===8?u.RG:u.RED,Ye=N===0?u.RGBA8:N===8?u.RG8:u.R8,Fe=u.createTexture();se(N,Fe),u.texStorage2D(u.TEXTURE_2D,Ae,Ye,Pe,lt);try{const Le=Math.floor(32e5/Pe);for(let je=0;je<lt;je+=Le)je&&(u.bindTexture(u.TEXTURE_2D,G[N]),await new Promise(Qe=>setTimeout(Qe,4)),u.activeTexture(u.TEXTURE0+N),u.bindTexture(u.TEXTURE_2D,Fe)),u.pixelStorei(u.UNPACK_SKIP_ROWS,je),u.texSubImage2D(u.TEXTURE_2D,0,0,je,Pe,nt(Le,lt-je),ue,u.UNSIGNED_BYTE,ge),u.pixelStorei(u.UNPACK_SKIP_ROWS,0);if(u.generateMipmap(u.TEXTURE_2D),u.getError()!==u.NO_ERROR)throw Error("Cannot upgrade "+be[N])}catch(Le){throw u.pixelStorei(u.UNPACK_SKIP_ROWS,0),u.bindTexture(u.TEXTURE_2D,G[N]),u.deleteTexture(Fe),Le}u.deleteTexture(G[N]),G[N]=Fe}Oe(4),Oe(5,X());let ce=[0,0,1,1];u.uniform4fv(Re.region,ce);async function Ze(N){if(!u.isContextLost())try{const ge=atlasSubmitProgram(u,m,I);if(await atlasWaitForLinks(u,D,[ge,...Z.warmup()]),u.isContextLost())return;Z.ready(),N.next=ge,Immersion.invalidate()}catch(ge){u.isContextLost()||(console.warn("Scene initialization failed",ge),q())}}function we(N,ge){if(!ye)return!0;if(ye.started||(ye.started=!0,setTimeout(Ze,80,ye)),!ye.next)return N.focus<=AtlasLandmarks.pinFadeEnd&&!ge.models?.length;const Pe=ye.next;return ye=null,u.isContextLost()?!1:u.getProgramParameter(Pe,u.LINK_STATUS)?(Re=atlasReadyProgram(u,Pe).u,u.useProgram(Pe),be.forEach((lt,Ae)=>u.uniform1i(Re[lt],Ae)),u.uniform4fv(Re.region,ce),u.deleteProgram(v),v=Pe,Immersion.invalidate(),!0):(console.warn("Scene program failed",u.getProgramInfoLog(Pe)),u.deleteProgram(Pe),q(),!1)}const Ee=document.createElement("canvas");Ee.width=Ee.height=1;for(const N of[3,9,10])Oe(N,Ee);return{request:Z.request,beforeDraw:we,waiting:N=>!!ye||Z.waiting(N),type:"webgl2",capacity:u.getParameter(u.MAX_TEXTURE_SIZE),async surface(N,ge,Pe=0){const lt=[0,1,2,6,7,8];for(const[Ae,ue]of N.entries())try{ge&&ue.width>4096?await ne(lt[Ae+Pe],ue):Oe(lt[Ae+Pe],ue)}finally{ue.close?.()}},patch(N,ge){const{center:Pe,span:lt}=ge;ge.layer===void 0&&(ge.layer=0);const Ae=ge.layer++;if(Oe([3,9,10][Ae],[N,ge.relief,ge.water][Ae]),Ae<2)return!1;delete ge.layer,ce=[.5+Pe[0]/360,.5-Pe[1]/180,lt[0]/360,lt[1]/180],u.uniform4fv(Re.region,ce)},draw(N,ge){const Pe=document.documentElement.dataset.audio==="mobile",lt=j?le?Pe?5e5:65e4:Pe?95e4:145e4:t?37e5:84e5,Ae=nt(ge.pixelRatio,j?le?1.5:2:2.5,W(lt/(ge.width*ge.height)))*(ge.renderScale||1),ue=Math.round(ge.width*Ae),Ye=Math.round(ge.height*Ae);(R.width!==ue||R.height!==Ye)&&(R.width=ue,R.height=Ye,u.viewport(0,0,ue,Ye));const Fe=ue/ge.width,Le=Re;u.uniform2f(Le.size,ue,Ye),u.uniform2f(Le.origin,N.x*Fe,Ye-N.y*Fe),u.uniform2f(Le.frameCenter,(N.frameX??N.x)*Fe,(N.frameY??N.y)*Fe),u.uniform1f(Le.radius,(N.view?N.view.lens/W(N.d*N.d-1):N.r)*Fe),u.uniform1f(Le.aimRange,N.view?.range??N.d-1),u.uniform1f(Le.distanceToCenter,N.d),u.uniform3fv(Le.cameraEye,N.view?.eye??[0,0,N.d]),u.uniformMatrix3fv(Le.cameraBasis,!1,N.view?.basis??Ne),u.uniform1f(Le.focalLength,(N.view?.lens??N.r*W(N.d*N.d-1))*Fe),u.uniform1f(Le.lowView,N.view?.low??0),u.uniform2f(Le.pose,N.lon*Ue,N.lat*Ue),u.uniform2f(Le.cursor,ge.mouseX,ge.mouseY),u.uniform1f(Le.age,ge.age),u.uniform1f(Le.air,N.air),u.uniform1f(Le.dawn,ge.dawn||0);const je=ge.climate;je?(u.uniform4f(Le.cell,...je.center,je.weight),u.uniform3fv(Le.eastAxis,je.east),u.uniform3fv(Le.pigment,N.shot?.tint??je.tint),u.uniform1i(Le.climateKind,N.shot?.type??je.type),u.uniform4f(Le.climate,je.radius,je.still?0:je.power,je.accent,ge.age)):(u.uniform4f(Le.cell,0,0,0,0),u.uniform3fv(Le.pigment,N.shot?.tint??[.44,.62,.74]),u.uniform1i(Le.climateKind,N.shot?.type??0)),u.uniform1f(Le.dive,N.dive),u.uniform1f(Le.focus,N.focus),u.uniform1f(Le.reliefScale,T(N.focus)),u.uniform1f(Le.patchFade,ge.patchFade),Z.prepare(N,ge,ue,Ye,v,Le),u.drawArrays(u.TRIANGLES,0,3),Z.finish(N,ge,v,G[5])}}}function ve(R){const q=R.getContext("2d"),u=AtlasLandmarks.software(),D=document.createElement("canvas"),Z=D.getContext("2d",{willReadFrequently:!0});let de,ye,Ge,v,Re,be,G,B,V,se;function Oe(ce){return Z.drawImage(ce,0,0,be,G),Z.getImageData(0,0,be,G).data}function ne(ce,Ze){const we=nt(G-1,C(0,Ze*G-.5)),Ee=Math.floor(we),N=ce+Ge[Ee]+(Ge[Ee+1]-Ge[Ee])*(we-Ee),ge=(N-Math.floor(N))*be,Pe=Math.floor(ge),lt=Ee*(be+1)+Pe,Ae=lt+be+1,ue=ye[lt]+(ye[lt+1]-ye[lt])*(ge-Pe),Ye=ye[Ae]+(ye[Ae+1]-ye[Ae])*(ge-Pe);return ct((ue+(Ye-ue)*(we-Ee)-13)/204)}return{type:"canvas",capacity:3072,surface(ce){se=null,be=D.width=j?1536:2560,G=D.height=be/2,[de,ye,v,Re]=ce.map(Oe);const Ze=new Uint8Array((be+1)*(G+1));for(let we=0;we<G;we++){const Ee=we*(be+1);for(let N=0;N<be;N++)Ze[Ee+N]=ye[4*(we*be+N)];Ze[Ee+be]=Ze[Ee]}Ze.copyWithin(G*(be+1),(G-1)*(be+1),G*(be+1)),ye=Ze,Ge=new Float32Array(G+1),ce.forEach(we=>we.close?.())},patch(ce,Ze){se=null;const we=j?1024:1664;D.width=D.height=we,Z.drawImage(ce,0,0,we,we),V={x:.5+Ze.center[0]/360,y:.5-Ze.center[1]/180,dx:360/Ze.span[0],dy:180/Ze.span[1],resolution:we,pixels:Z.getImageData(0,0,we,we).data}},draw(ce,Ze){const we=nt(1,W((ce.focus>.995?86e4:385e3)/(Ze.width*Ze.height))),Ee=Math.round(Ze.width*we),N=Math.round(Ze.height*we);(Ee!==R.width||N!==R.height||!B)&&(R.width=Ee,R.height=N,B=q.createImageData(Ee,N),se=null);const ge=Ze.models?.find(Kt=>Kt.hero&&Kt.id===13&&Kt.progress>=.995);if(ge&&ce.focus>.995){const Kt=[Ze.width,Ze.height,ce.x,ce.y,ce.frameX,ce.frameY,ce.r,ce.d,ce.lat,ce.lon,ce.focus,Math.round(ce.heading||0),ge.x,ge.y,ge.framing].join("/");if(Kt===se)return;se=Kt}else se=null;const Pe=Ie(ce.lat*Ue),lt=H(ce.lat*Ue),Ae=ce.d,ue=W(Ae*Ae-1),Ye=1.045-.021*ce.focus,Fe=Ae/Ye,Le=(Fe*Fe-1)/ue,je=Le/ue,Qe=1-.91*ce.focus,_=.5+ce.lon/360,vt=.015-Ze.age*.0014%1-.5/be;for(let Kt=0;Kt<=G;Kt++){const Ut=rt*(.5-Kt/G);Ge[Kt]=vt+.004*Ie(Ut)*H(7*Ut-.19*Ze.age)}const ft=Ze.climate,[St,Mt,ie]=ft?.center||[0,0,0],no=ft?ft.radius*ft.radius:0,wt=ft?ft.accent-.5:0,Ot=we*(ce.frameX??ce.x),_t=we*(ce.frameY??ce.y);let Gt=0;const qt=B.data;for(let Kt=0;Kt<N;Kt++){const Ut=(ce.y-(Kt+.5)/we)/ce.r,jo=((Kt+.5)/_t-1)**2;for(let xo=0;xo<Ee;xo++,Gt+=4){const Eo=((xo+.5)/we-ce.x)/ce.r,tn=Eo*Eo+Ut*Ut,To=1-tn*je;if(To<=0){qt[Gt+3]=0;continue}const Bo=W(To),Zo=Le/(Fe+Bo),So=(1+Fe*Bo)/(Fe+Bo),qo=nt(1,C(-1,Ut*Zo*Pe+So*lt)),cn=_+k(Eo*Zo,So*Pe-Ut*Zo*lt)/(2*rt),_o=.5-fe(qo)/rt,Fo=ne(cn,_o),Lo=Qe*Fo*(.55+.4*Fo)*(1-.69*ct((me(qo)-.93)/.07)),Co=(-.77*Eo+.47*Ut)*Zo+.452*So,on=ct((Co+.12)*3.2),Yo=18+on*(137+90*C(0,Co)+16*Fo),$o=Yo+on*(1-Co)*9,nn=Yo+16,Qo=21+64*on,ln=47+116*on,un=86+155*on;if(tn>1){const Je=ct(To/(1-je)),at=Je*Je*(3-2*Je),g=at*at,P=Lo*at,L=g*(1-P)+P,U=P/L;qt[Gt]=Qo+($o-Qo)*U,qt[Gt+1]=ln+(Yo-ln)*U,qt[Gt+2]=un+(nn-un)*U,qt[Gt+3]=L*255;continue}const mn=W(1-tn),Xo=ue/(Ae+mn),xn=(1+Ae*mn)/(Ae+mn),Wo=_+k(Eo*Xo,xn*Pe-Ut*Xo*lt)/(2*rt),wo=.5-fe(nt(1,C(-1,Ut*Xo*Pe+xn*lt)))/rt,zo=4*(nt(G-1,Math.floor(G*wo))*be+Math.floor(be*(Wo-Math.floor(Wo))));let Io=de[zo],No=de[zo+1],Jo=de[zo+2];if(V&&Ze.patchFade>0){const Je=(Wo-V.x-Math.round(Wo-V.x))*V.dx,at=(wo-V.y)*V.dy,g=ct((1-C(me(Je),me(at)))*4.7)*Ze.patchFade;if(g>0){const P=V.resolution,L=4*(Math.floor((at*.5+.5)*P)*P+Math.floor((Je*.5+.5)*P));Io+=(V.pixels[L]-Io)*g,No+=(V.pixels[L+1]-No)*g,Jo+=(V.pixels[L+2]-Jo)*g}}const Mn=ct((-.68*Eo+.48*Ut)*Xo+.74*xn+.17+ce.focus*.12),n=Jo>Io+14&&Jo>No+7,A=(Re[zo]-Re[C(0,zo-4*be-4)])*.009,ae=n?.04*H(Wo*986*rt+Ze.age*1.04)*Ie(wo*2560-Ze.age*.83):0,ee=Mn*(1+(n?ae:C(-.35,nt(.35,-A)))),De=v[zo]*(1-Mn)**4,pe=(1-mn)**3*(1-Lo),Me=1-Lo-pe;if(qt[Gt]=(Io*(.1+ee)+De*1.4)*Me+$o*Lo+Qo*pe,qt[Gt+1]=((No*1.13+(n?26:11))*(.12+ee)+De*.8)*Me+Yo*Lo+ln*pe,qt[Gt+2]=((Jo*.88+17)*(.17+ee)+De*.5)*Me+nn*Lo+un*pe,ft){const Je=Eo*Xo-St,at=Ut*Xo-Mt,g=xn-ie,P=(Je*Je+at*at+g*g)/no;if(P<1.2){const L=ct((1.02-P-.06*(Lo-.1))/.85),U=ft.weight*L*L*(3-2*L),K=(qt[Gt]+2*qt[Gt+1]+qt[Gt+2])/1020,p=ft.kind==="dawn",he=ft.kind==="rain",ke=K*(ft.light+(p?.28:he?-.32:0)*wt)+(n?.03:.075)+Lo*(ft.kind==="snow"?.12:.37),te=ft.kind==="wisp"?.86:.49,c=K*255*ft.keep+ft.black[1]+ke*ft.rgb[1];for(let $e=0;$e<3;$e++){const Xe=qt[Gt+$e],mt=ft.rgb[$e]+(p&&$e===2?-75*wt:0),Et=Xe*ft.keep+ft.black[$e]+ke*mt;qt[Gt+$e]=Xe+U*(c+(Et-c)*te-Xe)}}}if(ce.focus>0){const Je=(xo+.5)/Ot-1,at=ct((W(Je*Je+jo)-.24)/1.37),g=1-.65*ce.focus*at*at*(3-2*at);qt[Gt]*=g,qt[Gt+1]*=g,qt[Gt+2]*=g}qt[Gt+3]=255}}q.putImageData(B,0,0),u(q,ce,Ze,we)}}}const Ve={heights:{1:.1411764705882353,4:0,5:.08627450980392157,6:0,7:0,8:.0196078431372549,9:.0196078431372549,10:.023529411764705882},day:"data:image/webp;base64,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",clouds:"data:image/webp;base64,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",night:"data:image/webp;base64,UklGRvAJAABXRUJQVlA4IOQJAACQSwCdASoAAgABPrlYplCnJKMqoTG5AVAXCWknkD6dp+FIIwJrnH0HgxQavrPqRQwMYqp7vH0wbOSoJsJOIfmdfvDMNs+WdjTGGDCE1YZA3c6zWd6oMl/tLkEhqbRlu5A0e4AsBWJD0A3yQ0qJuaPzq6gas199OJxleQUrEvblNPIYvrhX4qnPJn61JgZUP0srDD9SKvDmPV9YySjiXWAw866yPnvUv22Yrn/wf84oTZKoDTy9g+M4Ht1Jp9wEx6whf/FR4mczfsD52ldsTA9OPMEi/PGeYXfyRd6P6qkUDh0f8tBtxIiwCvP0Cc4AC20hE8OexnXqEvLPuiD5qy0hdt1C6MFcOdIG4BBoyhbYs/J8EyQHG32cYQGybxyGZPHLMo3gWea8AIQ1axAAHdfgidfMVZ2/tZCHAKkdcLBm0KAduTYtSVhE/J/APbFsNbWGo5IQut+CRm0Ddv8DgEK8AQJxohsTPc4557fCJhFgaD4Jryvjam1Ngu/a6w0k5XvDG29LNnv73mqkEZ9rM84VHDpxtNDQ6BK/Zqg+CFRwayLglV2bIBqCo4dONpqljQ7iSxoh26LAWLrNL31rhw6cbUuj3Hd1LxDJ+pvJ+WVfIKjh041+82Mn2ptzOptTarUuCUCQa2vNk42mllToVHDpxtTatam1NqbVYSAiEBMZr3Sc0LnhwcP0TW5vIfis9+WrgxAYBkf4cRRXkz+3e+5+ORC3nA2Qs6tTYP0VV+s8S6SM7Eb8sC62Zat3FLNXsoY94fegNPd0Hg0k98/cjeBwbhVuxOzyERJf80BWVbrhrRFHLUgAAP78xVoDnKnIPpeZ0US2wwwWByx70fszYm/65qBNFx4Lqk96vTa2phlaRRGRh9qNgfral4DPAYaqPf8A/B9zV/u1fsbAclGuixcXIaTPTTPk1uY+nc/sdEZ6Rlicr0cj0VZ25qtiloli6BlfjdkIgtPHHbdayNA82rEHg8Z2UZxwh16goGAbp4gmfaOvLuIL9xx1m+lHTFeEZNMnyu6hxariP3d/79s3/i4KbEKviwt94byJS4xtjITzLttXmnBmlD5D17J2lAPrhAShDYUFPbQxTUzg2tkKCde4yWRXeNoacenBpYL6TCs/GQMBNU1LFHmsQp2LewqemedGAzFzZ3L8ElBKXcFU+WuyAcFUnsWGuDWOi5VLMoS1VU/hyQ8+mMjk5WpsYt7krEfXkeg6s46bA546kxN/+lLQVOzB/2rfYgOsEE3nhi6P2KK85uY1NtNQEsS5yeMaxnADL+vP9lXYjmPNR92pPHhp6bTSALX7Q+THIJ2X4I5izZh8WJPODNWsJfirbrHu/OIRxELBXcnIQuFZC0p66jny+BcApp8lSYHBGw3uN6TSCWbwt4JtJL1kVFDfFKZVO1ehRGTDTl82B1Ga3UtpjaEizc3MabCDPeQ4nz9tpgmFOYiehIcgR7BRu7krXjr4G2+ZIvgvfc6SEZtjjjGKsGJvuxJG0A7TTTZqwrIiCg3+o56h7ub1fItE88ydX9CdNIiRUjVGEiTcgeSyj9iURAZwT0pdcItNgssUz8qOpauj4MYRpZEWS1SrVxkqbd/PWWsty2AvX3vniAvy2LVzYGqIJmx+JIXAtvJxzt4Oe4zNLfc4riEzs+3o6XEEHoe+C3Xf5zHd79iUHW/H1VuhWqa16Bsn+FT1hBE/uIddIV3kwQpx3wdkAOMQvsRTG9a7EzpxlGwDhGF31GmG16bmmnnwhWzmQ/edNA6xXvLZ/9kX3+S2h8ubpIgRNlSJ/NdTWZnPynl6niegcTNMuqiokyYGYrq9qkbOdFvZXgDxvYRVs4RT9JSEKS18OhZ5ab8Eg0N7CMjOI1noDHOTVJxnEgeaJdX3Hd0G9XR3f74k3VeGJx92WaCpZbuof6jzDLzUw5U8jtFuUh0Ug1EzuV2VcCbgf9YHcX011jKJAFhMyAS+/+JWiTtl9YXWEAR/crbgXirq0q7bIik6gYhStUmPf3VaOAqSe3c5rqccWvG5axXTtXVcsn8Our1JrQ614AonqLqFvqH0F2RAd5q4+zxu5e1p0lUIeakWhhd71G7ExMLqgvko1o4GxnV8eF/Rza+oZDfPzdUov77765ERz6rz1+EZfV46YwrUGN3obVNxZTCVDaM0mx/e2bt6rxq4XWKukI+oDSK9Xt733FZmaR+GZeIt+dTNNu7ZrY3V2FlD3JZDDJRbeTuu3VbZUq2salfZujbIhlTIeJVAviBM0pusH8qzbWUPEFC3s03dfmynfWWuzlyM/HyjKfeE5DVI02EWncw39JWXzzSBSQ7E2iVAPYcfct9t9XQsTDS6dxntAUngV+Eo3vWERqSv89ofxdRLy4f3l2OrtLdnQXMJmTxtleRyuBvsKg8Ml9kid7Cxhh7zY+3bKqn6MGqj25z1HSYnJ2/yiFTCaPC5TtV6C/lAFoOHZcHWtXLJzgLDLaE6ea4InmP617PFLO8B2RCUUwTjbWOnG7en2TdRg1F5gimoIhLIV2wjf+FeZRadnKqhazTtFQtLcGtYRPjX9lR01nkEC+7cSk9KPWyMgOFPvyMsqzp73uozRMTEcH9LKOYVoR8MwBnVjTUm24qou8QGeODSihuU+MNeWMh+enUpU5At4e1DggSrF4zYHaHwtgwnz/7w6S4qYCYwOFwXZK7WlMBa1MdV7UQiC2+WA04xsXeTzUpXAQ+zbYPUxQHTC5pHctuTisy4xMke1pmLbCEqcCp1RcNEOErfpwYQQGCYI2CB63goKbCbBgVA/Drktzt2yojQgWsLVKBPGg67c0jB2L5eI+wmigt69DuEfa3irvJcCDBefIEH6p9GNeVD6/4OsO1ZxSRGzzsvn7MzFfF3kw2whuXIMomYNI2gggX46jgsQVeKzno/csOvq6NDhdlQ7KWauqTD1wtEpZcX0Zx9sKlMuZF3GGFytAjS2Lo4DSlUxAINXth2ugHO4KFW8jEiBxw5nVKQ5J5xikIw8+ERuaYYq51VrlDQ9YePUsqfA0XBgBVZ/2fHGbtI1wH8SR75apVGK7rhWoGm7QeBYn1GWZR8njPT7mQ5zwZGTFWExzZ7GXbS7A9pvwi0oZvJ4ZUsVXoLioFMoj5TQbYrLJQ933sUhtwAzapwtVxXGljif0L7Qhond/cTBqhQaKqC2Ykd5JMPWXT0u5S9HO1QAYcIYLM7vRSwUNcIc0i85OwYmAAI/7aSzwx8BRhUoSrhIMZgNzl1EVgl+cBQl8FCkvTFEzyotYIcyB16ekXSHn8V9cMzMXVmLrKIjUksF3BsUPGCrUukRaIW+M5/Blf1Z4u3bvIGxtYsW8/LoQpMD0UdKABloaaqbHlb7hLR60G2HCYH+wAAAAAAAAA=",relief:"data:image/webp;base64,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",depth:"data:image/webp;base64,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",water:"data:image/webp;base64,UklGRhQCAABXRUJQVlA4IAgCAAAQGQCdASqAAcAAPsViqlInpaQjoJM4cPAYiWlu/HyYbOh4lFgLbj3yXeTMhmBmRvqagJlbaZ3U1AbvgBAqiADftpOwN9cX+5lODl2gXg+BRproE67lWqqPgJGBZHqZ4V+vB/5QCeFY4E9Cm3DegJnY/tRvqsyhechGydkb6moMeAuEywgNoHzXWZeES1JOnpgRxuTnyWuIXG+pqAmFLwebE6moCZW2md1topGXWXwyxs7qanda+6moCZW2md1NQEyttM7qagJlbaZ3U1ATK20yoAD+/cIgCDxlq6IJI/P4luaOn3tzusXnv6QiddWLqMXY8K8FaeE+wCfHNcuDDXeD8+OrQAY9cwYBdxHGAwULAIW6T/2nTDVYewAPS1/J59K8LoZDJZa5jihsy/DQZBcD+TMIUx/rO17cDQw3KFiX0CfsaQQgcFZBiuVOgGn5fsSpe8er4KBaPBRqahMeAec7V9vchF/H/MUiqFvWJADLABlTZItCwJdNV4gIAx1p678BvwUS9F/SFPc+ceCMEASQe4wPYIGgKH7tTXnUxr/OrsAVQVk3MX2q7MDh4Qt2SSjl034oRTQyYdWJCAvWEs55fuZaSEIHDu9RgGA2Wv0ZJeXI3eGVGRhr1pQiTWso+mimbVKtcrXsopraKQBOKmvMngGn+E7nkZQgqCUR3pi2nIeKAAAAAAAA"},qe=new Map;window.atlasTexture=(R,q)=>{const u=qe.get(R);u&&(u.resolve(q),qe.delete(R))};function Ke(R,q){return R.startsWith("region-")?q&&!q()?Promise.reject(Error("Cancelled region")):YXRes.terrain(R):atlasBudget.run(R==="world"?7:R==="compact"?3:2,()=>{if(q&&!q())throw Error("Cancelled region");return x(R)})}function x(R){if(qe.has(R))return qe.get(R).promise;const q={};return q.promise=new Promise((u,D)=>{q.resolve=u;const Z=document.createElement("script");Z.src="atlas/"+R+".js",(R==="world"||R==="compact"||R.startsWith("region-"))&&(Z.fetchPriority="low");const de=setTimeout(()=>Z.onerror(),18e3);Z.onload=Z.onerror=()=>{clearTimeout(de),Z.remove(),qe.get(R)===q&&(qe.delete(R),D(Error("Cannot load "+R)))},document.head.append(Z)}),qe.set(R,q),q.promise}async function Te(R,q){if(window.createImageBitmap){const D=R.slice(R.indexOf(",")+1);let Z;if(Uint8Array.fromBase64)Z=Uint8Array.fromBase64(D);else{const ye=atob(D);Z=new Uint8Array(ye.length);for(let Ge=0;Ge<ye.length;Ge++)Z[Ge]=ye.charCodeAt(Ge)}const de=q?{resizeWidth:q,resizeHeight:q/2,resizeQuality:"high"}:{};try{return await createImageBitmap(new Blob([Z],{type:"image/webp"}),de)}catch(ye){if(!t)throw ye}}const u=new Image;return u.src=R,await u.decode(),u}async function O(R,q=()=>{}){const u={tiles:new Map};let D,Z=null,de=null,ye=!1,Ge=-1/0;async function v(){if(ye||!D)return;ye=!0;const be=D.canvas;be.dataset.render="recovering";const G=performance.now()-Ge<3e4;Ge=performance.now(),D.release();function B(){const V=be.cloneNode();for(const se of["landmark","triangles","detail","region"])delete V.dataset[se];return V}try{D=await Be(B(),()=>{},u,Re,G)}catch(V){console.warn("Rebuilding with the compatible renderer",V),D=await Be(B(),()=>{},u,Re,!0)}be.replaceWith(D.canvas),ye=!1,Immersion.invalidate(),D.request(de),D.local(Z)}function Re(){v().catch(be=>{console.warn("Renderer recovery failed",be),D.canvas.dataset.render="unavailable",ye=!1})}return D=await Be(R,q,u,Re),{get renderer(){return D.renderer},altitude:be=>D.altitude(be),waiting:be=>!ye&&D.waiting(be),request(be){de=be,ye||D.request(be)},local(be){if(Z=be,!ye)return D.local(be)},draw(be,G){!ye&&G.width>0&&G.height>0&&D.draw(be,G)}}}async function Be(R,q,u,D,Z=!1){let de;const ye=u.compact?"compact":"starter",Ge=Promise.resolve(u.compact||Ve).then(async Pe=>({data:Pe,day:await Te(Pe.day)})).catch(Pe=>({error:Pe}));try{de=Z?ve(R):await ze(R,D)}catch(Pe){console.warn("WebGL unavailable",Pe);const lt=R.cloneNode();R.replaceWith(lt),R=lt,de=ve(R)}const v=u.tiles,Re=Immersion.frameCache();let be="",G=0,B,V={},se=!1,Oe=0;async function ne(Pe){const lt=Pe===ye?await Ge:null;if(lt?.error)throw lt.error;const Ae=lt?.data||u[Pe]||await Ke(Pe);if(se)return;const ue=["day","clouds","night","relief"];de.type==="webgl2"&&ue.push("depth","water");let Ye=0;const Fe=()=>{Pe===ye&&q(++Ye,ue.length+2)};if(Fe(),j&&de.type==="webgl2")for(const[Le,je]of ue.entries()){const Qe=lt&&Le===0?lt.day:await Te(Ae[je]);if(se){Qe.close?.();return}await de.surface([Qe],Pe==="world",Le),Immersion.invalidate(),Fe()}else{const Le=!t&&Pe==="world"&&(de.capacity<16384||matchMedia("(pointer:coarse)").matches),je=await Promise.all(ue.map(async Qe=>{const _=lt&&Qe==="day"?lt.day:await Te(Ae[Qe],Le&&(Qe==="day"||Qe==="relief")?8192:0);return Fe(),_}));if(se){je.forEach(Qe=>Qe.close?.());return}await de.surface(je,Pe==="world")}de.type==="webgl2"&&Ae.heights&&(V=Ae.heights),!se&&(Pe==="compact"&&(u.compact=Ae),R.dataset.detail=Pe,Immersion.invalidate())}R.dataset.render=de.type;try{await ne(ye)}catch{ye==="starter"?await ne("compact"):await ne("world")}let ce=R.dataset.detail!=="world"&&t&&!le&&de.type==="webgl2"&&de.capacity>=4096,Ze=!1;window.addEventListener("yx-ready",()=>{!se&&R.dataset.detail==="starter"&&YXRes.coreAllowed()&&we("compact")});async function we(Pe){if(YXRes.coreAllowed()&&!(se||Ze)){Ze=!0;try{await ne(Pe)}catch{}finally{Ze=!1}}}const Ee=de.type==="webgl2"&&navigator.vendor==="Apple Computer, Inc."&&(j||matchMedia("(pointer:coarse)").matches||!window.AudioContext),N=R;let ge;if(Ee){const Pe=N.cloneNode();ge=Pe.getContext("2d",{alpha:!1}),ge&&(N.replaceWith(Pe),R=Pe)}if(!t&&(de.capacity>=16384||de.capacity>=8192&&window.createImageBitmap)&&!navigator.connection?.saveData&&(navigator.deviceMemory||8)>=4&&(innerWidth>=720||matchMedia("(pointer:fine)").matches)&&setTimeout(()=>we("world"),200),de.type==="webgl2"&&(N.addEventListener("webglcontextlost",D,{once:!0}),N.getContext("webgl2").isContextLost())){N.removeEventListener("webglcontextlost",D);const Pe=R.cloneNode();return R.replaceWith(Pe),Be(Pe,q,u,D,!0)}return R.dataset.detail==="starter"&&t&&setTimeout(()=>{!se&&!Ze&&R.dataset.detail==="starter"&&we("compact")},250),{canvas:R,renderer:de.type,release(){se=!0,Oe++,B&&delete B.layer,B=null},altitude:Pe=>V[Pe]||0,request:Pe=>de.request?.(Pe),waiting:Pe=>de.waiting?.(Pe),async local(Pe){const lt=Pe&&Pe.region!==!1?"region-"+(Pe.region??Pe.id):"";if(lt===be)return;const Ae=++Oe;if(be=lt,B&&B.layer!==void 0&&(delete B.layer,G=0),B=null,!lt){G=0,delete R.dataset.region;return}try{if(!v.has(lt)){const ue=await Ke(lt,()=>!se&&Ae===Oe);if(Ae!==Oe)return;const Ye=de.type==="webgl2"?[ue.day,ue.relief,ue.water]:[ue.day],[Fe,Le,je]=await Promise.all(Ye.map(Qe=>Te(Qe)));if(Ae!==Oe){for(const Qe of[Fe,Le,je])Qe?.close?.();return}if(v.set(lt,{img:Fe,relief:Le,water:je,center:ue.center,span:ue.span}),v.size>(j?1:3)){const Qe=v.keys().next().value,_=v.get(Qe);_!==B&&(_.img.close?.(),_.relief?.close?.(),_.water?.close?.()),v.delete(Qe)}}if(lt!==be)return;B=v.get(lt)}catch(ue){!se&&Ae===Oe&&console.warn("Using global terrain",ue)}},draw(Pe,lt){ce&&!Ze&&(!j||Pe.zoom>1.15||!le&&lt.age>5)&&document.body.dataset.mode==="orbit"&&!Pe.air&&!Pe.focus&&(ce=!1,we("world")),B&&(!G||Pe.focus<.29||Math.abs(Pe.lat-B.center[1])+Math.abs((Pe.lon-B.center[0])%360)<1e-4||document.body.classList.contains("still"))&&(de.patch(B.img,B)===!1?G=0:(R.dataset.region=be,B=null,G=performance.now()));const Ae=C((Pe.focus-.24)*1.55,(Pe.zoom-2.2)*.8);if(lt.patchFade=G?ct((performance.now()-G)/380)*ct(Ae):0,!(se||de.beforeDraw&&!de.beforeDraw(Pe,lt)||Re(Pe,lt))&&(de.draw(Pe,lt),ge)){(R.width!==N.width||R.height!==N.height)&&(R.width=N.width,R.height=N.height),ge.drawImage(N,0,0);for(const ue of["landmark","triangles"]){const Ye=N.dataset[ue];R.dataset[ue]!==Ye&&(Ye===void 0?delete R.dataset[ue]:R.dataset[ue]=Ye)}}}}}return{create:O,aim:M,project:xe,projectPoint:b,unproject:$}})(),AtlasJourney=(()=>{const t={dust:[0,[4,5,6],.75,.23],rain:[1,[1,16,18],.29,.62],sand:[2,[34,14,2],.38,.76],wisp:[3,[4,8,11],.04,.155],ember:[4,[29,3,7],.13,.49],snow:[5,[17,23,33],.21,.54],gold:[6,[36,1,6],.09,.58],dawn:[7,[37,31,29],.45,.55],shade:[8,[3,6,15],.09,.59]};function j(rt){const{kind:ct,rgb:m}=rt?.weather||{kind:"dust",rgb:[201,207,199]},[I,T,Ne,M]=Object.prototype.hasOwnProperty.call(t,ct)?t[ct]:t.dust;return{kind:ct,rgb:m,tint:m.map(b=>b/255),type:I,black:T,keep:Ne,light:M}}function le(rt,ct,m){const I=ct.lat*Ie,T=rt.lat*Ie,Ne=(ct.lon-rt.lon)*Ie,M=k(Ne),b=W(Ne),xe=k(T),$=W(T),re=W(I),X=k(I),ze=[re*M,X*$-re*b*xe,X*xe+re*b*$],ve=[b,M*xe,-M*$],Ve=[-X*M,re*$+X*b*xe,re*xe-X*b*$];return{...ct,center:ze,east:ve,north:Ve,radius:ct.kind==="wisp"?.098:.087,weight:m}}const Ue=Math.PI,Ie=Ue/180,H=2*Ue,{cos:W,sin:k,min:fe,max:nt}=Math,C=rt=>fe(1,nt(0,rt));function me(rt,ct){const m=rt.getContext("2d"),I=document.documentElement.dataset.mobile==="true"||matchMedia("(pointer:coarse)").matches,T=q=>q-Math.floor(q),Ne=Array.from({length:I?600:1660},()=>[Math.random(),Math.random(),Math.random(),Math.random()]),M=new Map;function b(q){if(M.has(q))return M.get(q);const u=document.createElement("canvas");u.width=u.height=64;const D=u.getContext("2d"),Z=D.createRadialGradient(32,32,0,32,32,32);for(const[de,ye]of[[0,1],[.1,.66],[.28,.29],[.6,.075],[1,0]])Z.addColorStop(de,"rgba("+q+","+ye+")");return D.fillStyle=Z,D.fillRect(0,0,64,64),M.set(q,u),u}let xe,$;function re(){if($)return $;$=document.createElement("canvas"),$.width=192,$.height=96;const q=$.getContext("2d"),u=q.createImageData(192,96);for(let D=0;D<96;D++)for(let Z=0;Z<192;Z++){const de=Z/96-1,ye=D/48-1,Ge=ye+.21*k(8*de+.94*k(6*ye))+.08*W(18*de+5*ye),v=.69+.18*k(12*de+3*W(6*ye))+.09*W(23*ye+k(de*28)*3)+.125*Ne[(Z+D*193)%Ne.length][0],Re=C(1-de*de-ye*ye),be=4*(D*192+Z);u.data[be]=193+42*v,u.data[be+1]=119+49*v,u.data[be+2]=60+47*v,u.data[be+3]=255*Re*Re*v*Math.exp(-2.42*Ge*Ge)}return q.putImageData(u,0,0),$}const X=[];function ze(q){if(X[q])return X[q];const u=128,D=document.createElement("canvas");D.width=D.height=u;const Z=D.getContext("2d"),de=Z.createImageData(u,u),ye=new Float32Array(u*u),Ge=(Re,be)=>Ne[(Re*37+be*83+q*317+8500)%Ne.length][q],v=(Re,be)=>{let G=Math.floor(Re),B=Math.floor(be);return Re-=G,be-=B,Re*=Re*(3-2*Re),be*=be*(3-2*be),(Ge(G,B)*(1-Re)+Ge(G+1,B)*Re)*(1-be)+(Ge(G,B+1)*(1-Re)+Ge(G+1,B+1)*Re)*be};for(let Re=0;Re<u;Re++)for(let be=0;be<u;be++){const G=be/64-1,B=Re/64-1,V=G+.31*(v(3*G,3*B)-.5),se=B+.37*(v(4*B,-3*G)-.5);let Oe=0,ne=.57,ce=2.8;for(let we=0;we<5;we++)Oe+=ne*v(ce*V,ce*se),ce*=2.05,ne*=.55;const Ze=C(2.1*(1-G*G-B*B));ye[Re*u+be]=C(1.01-V*V-se*se+1.64*(Oe-.59))*Ze}for(let Re=0;Re<u;Re++)for(let be=0;be<u;be++){const G=Re*u+be,B=ye[G];if(!B)continue;const V=.43*(ye[G-2*u-1]||0)+.35*(ye[G-8*u-4]||0)+.22*(ye[G-22*u-10]||0),se=C(.79-.43*Re/u+.51*B-.99*V);de.data[4*G]=97+177*se,de.data[4*G+1]=122+147*se,de.data[4*G+2]=152+114*se,de.data[4*G+3]=255*(1-Math.exp(-2.24*B))*C(2*B)}return Z.putImageData(de,0,0),X[q]=D,D}const ve=[];function Ve(q){if(ve[q])return ve[q];const u=document.createElement("canvas"),D=u.width=56,Z=u.height=96,de=u.getContext("2d"),ye=de.createImageData(D,Z),Ge=q*H/24;for(let v=0;v<Z;v++)for(let Re=0;Re<D;Re++){const be=(Re+.5)*2/D-1,G=1-(v+.5)/Z,B=k(9*G-2*Ge+k(7*be+5*G-Ge)),V=.13*B+.092*k(12*be-6*G+3*Ge+B*1.6)+.054*W(24*G+11*be-5*Ge+2*k(19*be+Ge)),se=1-G-.98*Math.abs(be+.24*G*B+.42*V)+V,Oe=4*(v*D+Re);ye.data[Oe]=255,ye.data[Oe+1]=44+211*C(1.32*se),ye.data[Oe+2]=185*C(2.4*se-1.13),ye.data[Oe+3]=245*C(4.4*se)*C(G*9)*C(9*(1-G))*C(4*(1-Math.abs(be)))}return de.putImageData(ye,0,0),ve[q]=u,u}function qe(){if(xe)return xe;const q=document.createElement("canvas");q.width=128,q.height=64;const u=q.getContext("2d"),D=u.createImageData(128,64);for(let Z=0;Z<64;Z++)for(let de=0;de<128;de++){const ye=de/64-1,Ge=Z/32-1,v=Ge+.17*k(9*ye)+.09*W(7*Ge+14*ye)+.035*k(29*ye+5*Ge),Re=C(1-ye*ye-Ge*Ge),be=.73+.22*k(19*ye+W(23*Ge))+.09*W(37*ye+k(29*Ge)),G=4*(Z*128+de);D.data[G]=186,D.data[G+1]=207,D.data[G+2]=219,D.data[G+3]=234*Re*Re*be*Math.exp(-4.3*v*v)}return u.putImageData(D,0,0),xe=q,q}function Ke(q,u){const D=u.models.find(ne=>ne.hero);if(!D)return;const{id:Z,base:de,progress:ye}=D,Ge=q.view,v=u.age,Re=C((ye-.35)/.65)*u.climate.weight;if(!Re)return;const be=de[3]*Ge.lens/Ge.range,G=AtlasLandmarks.projector(q,u,D),B=AtlasLandmarks.climate[Z][3].slice(0,3).map(ne=>Math.round(255*ne)).join(","),V=b(B),se=Z===8||Z===1?.21:Z===5?.13:.047;m.save(),m.globalCompositeOperation="lighter";function Oe(ne,ce,Ze,we,Ee,N,ge=V){const Pe=G(ne,ce,Ze);Pe.depth!==-1&&(m.globalAlpha=C(N*Re),m.drawImage(ge,Pe.x-be*we,Pe.y-be*Ee,be*2*we,be*2*Ee))}for(let ne=0;ne<(I?26:50);ne++){const[ce,Ze,we,Ee]=Ne[ne],N=T(ce+v*se*(.31+Ee*.67)),ge=(1-Math.abs(2*N-1))*(Z===10||Z===7||Z===8?.195:.115);let Pe=(N-.5)*3.69;const lt=(Ze-.5)*2.67,Ae=u.interaction;if(Ae?.id===Z&&Z===10){const ue=Pe<Ae.dx*.63?-1:1;Pe+=ue*Ae.power*C(Ae.age*2)*.83}Math.hypot(Pe,lt)<.59||Oe(Pe,lt,.064+we*.1+.038*k(1.47*v+Ee*36),.54+.63*Ee,.071+.216*we,ge)}if(Z===7)Oe(0,.208,.888,.226,.33,.118*C((ye-.81)*5.26),b("14,198,255"));else if(Z===4){const ne=u.exhibition?u.climate.accent:0;for(const ce of[-1,1])Oe(.454*ce,-.734,.082,.27,.127,.71-.23*ne,b("188,243,236"));ne>0&&Oe(.08*k(v*.37),-.49,.135,.89,.128,.26*ne,b("163,205,237"))}else if(Z===5){Oe(.182,-.046,.49,.51,.66,.64+.14*k(6*v),b("255,104,18"));for(let ne=0;ne<26;ne++){const[ce,Ze,we,Ee]=Ne[ne],N=T(ce+v*(.18+.09*Ze));Oe(.176+N*.41+.12*W(we*23),Ee*.32,.713+N*.86,.26+N*.43,.17+.41*N,.125*k(Ue*N))}}else Z===1&&Oe(0,.036,1.06,.33,.32,.59*C((ye-.83)*6),b("126,232,255"));if(Z===6||Z===9||Z===10||Z===8||Z===12||Z===13){const[ne,ce,Ze]=AtlasLandmarks.climate[Z][0];for(let we=0;we<14;we++){const[Ee,N,ge,Pe]=Ne[61+we],lt=-.88+Ee*1.75+.11*k(v*.22+N*35),Ae=N*1.64-.73,ue=G(lt,Ae,.04),Ye=G(lt+ne*2.6,Ae+ce*2.6,.04+Ze*2.6),Fe=Math.hypot(Ye.y-ue.y,Ye.x-ue.x);if(Fe<5)continue;m.save(),m.translate(ue.x,ue.y),m.rotate(Math.atan2(Ye.y-ue.y,Ye.x-ue.x));const Le=m.createLinearGradient(0,0,Fe,0);Le.addColorStop(0,"rgba("+B+",0)"),Le.addColorStop(.58,"rgba("+B+",1)"),Le.addColorStop(1,"rgba("+B+",0)"),m.fillStyle=Le;for(let je=1;je<6;je++){const Qe=(.02+.22*Pe)*be*je/5;m.globalAlpha=Re*(.006+.016*ge)*(Z===8?.56*(1-(u.interaction?.power||0)):1),m.beginPath(),m.moveTo(0,-Qe),m.lineTo(Fe,-Qe*.32),m.lineTo(Fe,Qe*.32),m.lineTo(0,Qe),m.fill()}m.restore()}}m.restore()}function x(q,u,D,Z){const de=D.width,ye=D.height,Ge=Z(0,0,1.046),v=nt(.158*ye,fe(.42*ye,Ge.y));for(let Re=AtlasLandmarks.gulls.length-1;Re>=0;Re--){const{u:be,x:G,height:B,away:V,seed:se,scale:Oe}=AtlasLandmarks.gullFlight(Re,q);if(be<=0||be>=1)continue;const ne=de*(.5+.178*G),ce=Math.abs(G),Ze=v-(B-.62)*ye*.116+ce*ye*.038+(Re===1?-.042:Re===4?.032:0)*ye,we=C(1.04-.26*Math.abs(V))*(.76+.24*k(Ue*be)),Ee=nt(21,fe(.038*de,.05*ye))*(.69+.31*we)*Oe,N=.25*W(1.86*q+se)+.18*k(be*5+se),ge=.68+.17*W(q*1.24+se)+.11*k(Ue*be),Pe=12.4*q+se+k(3*q+se)*.4,lt=.16+.64*C(1.47*W(2.48*q+se)+.23),Ae=.28+.2*k(Ue*be),ue=[],Ye=(Le,je,Qe)=>{const _=je*W(N)-Qe*k(N),vt=Qe*W(N)+je*k(N),ft=Le*k(ge)+_*W(ge),St=Le*W(ge)-_*k(ge),Mt=St*W(Ae)-vt*k(Ae),ie=Ee/(1-Mt*.125);return[ne+ft*ie,Ze-(vt*W(Ae)+St*k(Ae))*ie,Mt]},Fe=(Le,...je)=>ue.push([je.reduce((Qe,_)=>Qe+_[2],0)/je.length,Le,je]);for(const Le of[-1,1]){const je=.245+lt*.748*k(Pe)+Le*.057,Qe=-.11+.91*lt*k(Pe-.65),_=.235*W(je),vt=.235*k(je),ft=(ie,no,wt=0)=>{const Ot=ie<.235?ie*W(je):_+(ie-.235)*W(Qe),_t=ie<.235?ie*k(je):vt+(ie-.235)*k(Qe)-.044*((ie-.235)/.305)**2;return Ye(no,Ot*Le,_t+wt)},St=[[.018,.086,-.126],[.146,.056,-.142],[.235,.087,-.12],[.342,.031,-.138],[.444,-.046,-.158],[.533,-.161,-.175]],Mt=Le*k(N)+.68*W(je);for(let ie=1;ie<St.length;ie++){const[no,wt,Ot]=St[ie-1],[_t,Gt,qt]=St[ie];Fe(Mt>.23?"#fffef8":"#e1edf3",ft(no,wt),ft(_t,Gt),ft(_t,qt),ft(no,Ot))}Fe("#dae1e5",Ye(-.119,0,0),Ye(-.247,.078*Le,.012),Ye(-.266,0,.014))}Fe("#fffef9",Ye(-.228,0,0),Ye(.064,-.051,.01),Ye(.222,0,.022),Ye(.064,.051,.01)),m.globalAlpha=u*C(fe(be,1-be)*16)*(.69+.31*Oe),m.lineWidth=.48,m.lineJoin="round";for(const[,Le,je]of ue.sort((Qe,_)=>Qe[0]-_[0])){m.beginPath(),m.moveTo(je[0][0],je[0][1]);for(let Qe=1;Qe<je.length;Qe++)m.lineTo(je[Qe][0],je[Qe][1]);m.closePath(),m.fillStyle=m.strokeStyle=Le,m.fill(),m.stroke()}}}function Te(q,u,D){const Z=AtlasLandmarks.gestureFrame(q,u,D);if(!Z)return;const{id:de}=D,{x:ye,y:Ge,t:v,power:Re,dx:be,dy:G}=Z,[B,V,se]=AtlasLandmarks.details[de],Oe=AtlasLandmarks.projector(q,u,D),ne=q.view?D.base[3]*q.view.lens/q.view.range:fe(u.height*.54,u.width*.83)*284/640*(D.framing??1),ce=I||u.software||u.width<760,Ze=u.still?28:ce?54:108,we=b("47,162,255"),Ee=b("183,226,255"),N=b("255,167,48");function ge(Ae,ue,Ye,Fe,Le,je,Qe){const _=Oe(ue,Ye,Fe);_.depth===-1||Qe<=.001||(m.globalAlpha=Re*C(Qe),m.drawImage(Ae,_.x-Le*ne,_.y-je*ne,Le*ne*2,je*ne*2))}function Pe(Ae,ue,Ye,Fe,Le){const je=Oe(Ae,ue,Ye);if(je.depth===-1)return;m.globalAlpha=C(Re*Le);const Qe=nt(.52,Fe*ne);m.beginPath(),m.arc(je.x,je.y,Qe,0,H),m.fill()}function lt(Ae,ue,Ye,Fe,Le,je,Qe,_=1){m.strokeStyle=je,m.globalAlpha=C(Re*Qe),m.lineWidth=_,m.beginPath();let vt=!1;for(let ft=0;ft<=64;ft++){const St=Ae+Fe*W(ft*H/64),Mt=ue+Fe*k(ft*H/64);if(Le&&(Math.hypot(St,Mt)>1.09||Mt>-.36||Math.abs(St)<.17)){vt=!1;continue}const ie=Oe(St,Mt,Ye);vt?m.lineTo(ie.x,ie.y):m.moveTo(ie.x,ie.y),vt=!0}m.stroke()}if(m.save(),m.globalCompositeOperation="lighter",m.fillStyle="#d6edff",de===1){if(u.still)ge(Ee,0,0,.57,.99,.71,.44);else if(u.software){const Ae=v*1.43+.19*k(3.01*v-2)+Z.turn,ue=.81+.19*W(3.01*v-.43);X.length<4&&ze(X.length),m.globalCompositeOperation="source-over",m.fillStyle="#91adc7",m.globalAlpha=Re*.23,m.fillRect(0,0,u.width,u.height),m.lineCap="round",m.strokeStyle="#f1f9ff";const Ye=Oe(0,0,0);for(let Fe=0;Fe<Ne.length;Fe++){const[Le,je,Qe,_]=Ne[Fe],vt=Fe<56,ft=vt&&Fe%3===0,St=ft?.72+je:.34+2.96*je*je,Mt=Le*H+Ae*(1.49-.29*St+.25*_),ie=k(3*Mt+7*je-2.8*v+Qe*6),no=St+.081*ie,wt=T(Qe-v*(.17+.23*_)*.47),Ot=ft?.15+.13*_+.09*ie:vt?.18+1.45*Qe+.18*ie-.19*G:2.12*wt+.12*ie+.13*k(2*Mt+v+je*7)-G*.24;if(Ot<.02)continue;const _t=no*W(Mt),Gt=no*k(Mt),qt=Oe(_t,Gt,Ot);if(Oe(_t,Gt,0).y<Ye.y&&Math.abs(qt.x-Ye.x)<ne*.52&&qt.y>Ye.y-ne*.74)continue;const Ut=Oe(_t-.024*Gt,Gt+.024*_t,Ot+(vt?.002*ie:-.008+.006*ie));if(vt){const jo=(.62+.67*_)*ne,xo=(ft?.138:.19+.24*Qe)*ne;m.save(),m.translate(qt.x,qt.y),m.rotate(Math.atan2(Ut.y-qt.y,Ut.x-qt.x)),m.globalAlpha=Re*ue*(.19+.28*Qe),m.drawImage(ze(Fe%4),-jo,-xo,jo*2,xo*2),m.restore()}else m.globalAlpha=Re*ue*(.46+.53*_)*C(fe(wt,1-wt)*9),m.lineWidth=nt(.86,ne*(.004+.012*_*_*_)),m.beginPath(),m.moveTo(qt.x,qt.y),m.lineTo(Ut.x,Ut.y),m.stroke()}}}else if(de===4){if(u.software){const ue=AtlasLandmarks.stormLight(de,u)[0];ge(Ee,.119,.104,1.04,.63,.69,ue),ge(Ee,0,-.35,.53,.37,.65,.47*ue);const Ye=!u.still&&AtlasLandmarks.lightningChannel(u.interaction);if(Ye){const Fe=AtlasLandmarks.lightningPath(u.interaction.start);m.strokeStyle="#eaf6ff",m.lineCap="round";for(let Le=0;Le<Fe.length;Le+=8){if(Fe[Le+2]<Ye.height)continue;const je=Oe(Fe[Le],Fe[Le+1],Fe[Le+2]),Qe=Oe(Fe[Le+4],Fe[Le+5],Fe[Le+6]);m.lineWidth=nt(.52,ne*.007*Fe[Le+3]),m.globalAlpha=Ye.energy*Fe[Le+3],m.beginPath(),m.moveTo(je.x,je.y),m.lineTo(Qe.x,Qe.y),m.stroke()}}}m.strokeStyle="#cbdfea";const Ae=-.158+.77*be;for(let ue=0;ue<Ze*2;ue++){const[Ye,Fe,Le,je]=Ne[ue],Qe=T(Ye+v*(1.38+.53*je)),_=(Fe-.5)*2.94+Ae*(Qe-.5)*1.42,vt=Oe(_,-.26-.73*Le,(1-Qe)*1.53);if(vt.depth===-1)continue;const ft=ne*(.037+.106*je)*(1+.34*G);m.globalAlpha=Re*(.23+.49*je)*k(Ue*Qe),m.lineWidth=.54+.53*Le,m.beginPath(),m.moveTo(vt.x,vt.y),m.lineTo(vt.x+ft*Ae,vt.y+ft),m.stroke()}}else if(de===5){if(u.software)for(let Ae=0;Ae<4;Ae++){const ue=T(.397*v+Ae/4),Ye=1.71-.83*ue;for(let Fe=0;Fe<40;Fe++){const Le=Fe*H/40,je=Le+.136,Qe=Oe(Ye*W(Le),Ye*k(Le),.014),_=Oe(Ye*W(je),Ye*k(je),.014);Qe.y<D.y&&Math.abs(Qe.x-D.x)<.63*ne||(m.globalAlpha=Re*.51*k(Ue*ue)*(.65+.35*W(7*Le+3*v)),m.lineWidth=1.47,m.strokeStyle="#acdbe7",m.beginPath(),m.moveTo(Qe.x,Qe.y),m.lineTo(_.x,_.y),m.stroke())}}u.still||(m.globalCompositeOperation="source-over",x(v,Re,u,Oe))}else if(de===6){const Ae=AtlasLandmarks.hearths,ue=.22+be*1.15;if(u.software&&!u.still){m.globalCompositeOperation="source-over";const Fe=b("40,30,26");m.globalAlpha=.23*Re*C(v*.5),m.fillStyle="#37110a",m.fillRect(0,0,u.width,u.height);for(const[Le,je,Qe,_,vt,ft,St,Mt]of Ae){if(Mt||je>.045||Qe<.47||St>.5||v<_+.19)continue;const ie=T(v*(.31+.16*St)+49.28*St),no=ie*C((v-_-.19)*.56),wt=.21+no*.35;ge(Fe,Le+no*ue,je,Qe+.11+no*1.23,wt,wt*1.25,.61*k(Ue*ie)*C((v-_-.19)*2))}for(const[Le,je,Qe,_,vt,ft,St,Mt]of Ae){const ie=C((v-_)/.46);if(je>.06||!ie)continue;const no=Oe(Le,je,Qe),wt=St*49.28,Ot=ne*ft*ie*(.67+.19*k(v*9+wt)+.14*W(v*13+wt)),_t=ue*Ot*.59+k(wt+v*8)*Ot*.17,Gt=1.74*ne*vt,qt=Mt===2?15:Mt===3?34:24;m.save(),m.globalAlpha=(Mt===2?.47:.86)*Re*ie,m.transform(1,0,-_t/nt(1,Ot),1,no.x,no.y),m.drawImage(Ve(Math.floor((v*qt+St*24)%24)),-Gt/2,-Ot,Gt,Ot),m.restore()}m.globalCompositeOperation="lighter"}const Ye=b("255,87,12");if(ge(N,B,V,se,.32,.22,.43*C(v*4)),!u.still){m.strokeStyle="#ffbe58",m.lineCap="round";for(let Fe=0;Fe<Ze*2;Fe++){const[Le,je,Qe,_]=Ne[Fe],[vt,ft,St,Mt]=Ae[Math.floor(Qe*Ae.length)],ie=T(Le+v*(.49+.59*_));if(v-Mt<ie/(.49+.59*_)||ft>.06)continue;const no=ie*(.49+.66*je),wt=vt+no*(ue+(_-.5)*.55)+.043*k(4*v+je*48+ie*6),Ot=St+no*(1.27-.37*ie-.26*G),_t=Oe(wt,ft-ie*.24,Ot);if(_t.depth===-1)continue;const Gt=ne*(.002+_*_*.014),qt=k(Ue*ie)*(.55+.44*W(7*v+Le*42)**2);m.lineWidth=nt(.52,ne*.0036*je),m.globalAlpha=Re*qt,m.beginPath(),m.moveTo(_t.x,_t.y),m.lineTo(_t.x-Gt*(ue+.49*k(v*5+Le*31)),_t.y+Gt),m.stroke(),Fe%9===0&&ge(Ye,wt,ft-ie*.24,Ot,.022,.023,qt*.62)}}}else if(de===7){const Ae=b("45,206,255"),{gateImpact:ue,summitTime:Ye,fireRows:Fe}=AtlasLandmarks;for(const _ of AtlasLandmarks.braziers){const vt=v-_.time;if(vt<=0)continue;const ft=_.z+.024,St=C(vt*8)*(.69+.36*Math.exp(-3*vt)+.068*k(v*9+_.y*37));for(const Mt of[-1,1]){const ie=_.x*Mt;ge(Ae,ie,_.y,ft,.133,.163,.72*St),ge(Ee,ie+.009*be,_.y,ft,.028,.067,St)}if(_.lintel&&vt<.59){const Mt=C(vt/ue)*Math.exp(-((6.8*(vt-ue))**2));ge(Ae,0,_.y-.028,_.z-.037,.148,.049,Mt*(u.software?.87:.52))}}const Le=C((v-Ye)*2.78);ge(Ae,0,.181,.865,.344,.46,.88*Le),ge(Ee,0,.181,.865,.027,.219,Le);const je=Fe[3].time,Qe=C((v-je)/(Ye-je));for(let _=0;_<Ze/2;_++){const[vt,ft,St,Mt]=Ne[_],ie=T(vt+v*.59);if(ie>Qe)continue;const wt=k(ie*Ue)*be*.47+(St-.5)*.24+.051*k(ie*11+ft*5),Ot=.151+ie*.67+.089*Mt-.28*G*k(ie*Ue);ge(we,wt,-.648+.83*ie,Ot,.135,.046,(ce?.137:.076)+.071*Mt),Pe(wt,-.648+.83*ie,Ot,.0015+.002*Mt,.46)}}else if(de===8){m.globalCompositeOperation="source-over";const{width:Ae,height:ue}=u,Ye=C((v-.48)/1.64)*(u.still?.42:1);u.software&&(m.globalAlpha=Re*(u.still?.29:.61),m.fillStyle="#321c0e",m.fillRect(0,0,Ae,ue),m.globalAlpha=Re*Ye*.37,m.fillStyle="#c78442",m.fillRect(0,0,Ae,ue));const Fe=re(),Le=be*.41,je=.38*G-.045;for(let Qe=0;Qe<(ce?17:30);Qe++){const[_,vt,ft,St]=Ne[109+Qe],Mt=T(_+v*(.27+ft*.19)+Le),ie=(Mt-.5)*4.6,no=.12+.66*St*St+.095*k(vt*17+v*2.26)+je*(Mt-.5);ge(Fe,ie,-.66-.72*ft,no,.76+.51*vt,.123+.386*St,Ye*(.18+.19*vt)*k(Ue*Mt))}m.save(),m.translate(Ae*.5,ue*.5),m.rotate(je);for(let Qe=0;Qe<Ze*4;Qe++){const[_,vt,ft,St]=Ne[Qe],Mt=ft*ft,ie=.36+.72*Mt,no=T(_+v*ie+Le*(.8+Mt)),wt=(no-.5)*Ae*1.66,Ot=(vt-.47+.024*k(6*v+_*21)+G*.17)*ue*1.48;m.globalAlpha=Re*Ye*k(Ue*no)*(.18+.49*St),m.fillStyle=St<.39?"#563014":St<.7?"#e9ab61":"#ffdda4",m.fillRect(wt,Ot,(1.6+Mt*Mt*12)*(.6+St),.52+1.12*Mt*St)}m.restore()}else if(de===9){const Ae=Oe(0,-.248,.478),ue=["255,105,76","255,194,72","75,175,255","128,102,255"];for(let Ye=0;Ye<12;Ye++){const Fe=(Ye-5.5)/12,Le=Oe(.064+.94*be+.42*Fe,-1.131,.118-.29*G+.145*Fe),je=Math.atan2(Le.y-Ae.y,Le.x-Ae.x),Qe=Math.hypot(Le.x-Ae.x,Le.y-Ae.y);if(Qe<1)continue;const _=ue[Math.floor(Ye/3)];m.save(),m.translate(Ae.x,Ae.y),m.rotate(je);const vt=m.createLinearGradient(0,0,Qe,0);vt.addColorStop(0,"rgba("+_+",.99)"),vt.addColorStop(.58,"rgba("+_+",.46)"),vt.addColorStop(1,"rgba("+_+",0)"),m.fillStyle=vt;for(let ft=1;ft<=3;ft++){const St=ne*(.013+.023*ft);m.globalAlpha=Re*(.036+.032*Ne[Ye][2]),m.beginPath(),m.moveTo(0,-St*.17),m.lineTo(Qe,-St*1.47),m.lineTo(Qe,St*1.47),m.lineTo(0,St*.17),m.fill()}m.restore()}ge(N,0,-.248,.478,.185,.198,.71)}else if(de===10){const Ae=C(v*1.67),ue=qe();for(let Ye=0;Ye<24;Ye++){const[Fe,Le,je,Qe]=Ne[Ye],_=Ye%2===0?-1:1,vt=.64*be+_*(.14+.46*Ae+1.22*Qe)+.081*k(4*Fe+v),ft=.169+.29*je-.27*G+.067*k(v*1.8+Fe*H);ge(ue,vt,-.343+.61*Le,ft,.573+.32*Fe,.119+.18*je,.102+.097*Qe)}}else if(de===11){if(u.software){const Ae=((q.heading||0)-12)*Ue/180;for(let ue=0;ue<3;ue++){const Ye=v-ue*1.815;if(Ye<0)continue;const Fe=.57+.49*(Ye%5.445);if(!(Fe>1.38)){m.strokeStyle="#c7f5eb",m.lineWidth=1.05,m.globalAlpha=Re*.62*C((Fe-.58)*3)*C((1.37-Fe)*3),m.beginPath();for(let Le=0;Le<=60;Le++){const je=Ue*(1+Le/60)-Ae,Qe=Oe(Fe*W(je),Fe*k(je),.027);Le?m.lineTo(Qe.x,Qe.y):m.moveTo(Qe.x,Qe.y)}m.stroke()}}}for(let Ae=1;Ae<Z.count;Ae++){const ue=Z.wave[3*Ae],Ye=Z.wave[3*Ae+1],Fe=Z.wave[3*Ae+2];Fe<1.13&&u.software&&lt(ue,Ye,.025,fe(.5,.716*Fe),!0,"#d5fcff",.63)}}else if(de===12){if(u.software)for(let Ae=0;Ae<Ze;Ae++){const[ue,Ye,Fe,Le]=Ne[Ae],je=T(ue+.59*v),Qe=-.368-.63*je,_=(Ae%2?.198:-.198)+(Ye-.5)*.189+.021*k(21*Qe+v*5);Pe(_,Qe,.026,.002+.005*Le,.52*k(je*Ue)*Fe)}}else if(de===13&&u.software){const Ae=AtlasLandmarks.festivalParticles(!0),ue=C((1-u.width/u.height)*2.18);m.lineCap="round";for(let Ye=0;Ye<Ae.length;Ye+=16){const Fe=v-Ae[Ye+3],Le=Ae[Ye+11],je=Ae[Ye+12],Qe=Ae[Ye+7];if(Fe<0||Fe>=Le)continue;const _=St=>{const Mt=(1-Math.exp(-Qe*St))/Qe,ie=Ae[Ye]+Ae[Ye+4]*Mt,no=Ae[Ye+2]+Ae[Ye+6]*Mt-(je===2?.84:1)*(St-Mt)/Qe,wt=Ae[Ye+1]>0?ue*C((no-.4)/.6):0;return Oe(ie-(.3*ie+.128)*wt,Ae[Ye+1]+Ae[Ye+5]*Mt,no+.277*wt)},vt=_(Fe);if(vt.depth===-1)continue;const ft="rgb("+[8,9,10].map(St=>Math.round(Ae[Ye+St]*255)).join(",")+")";if(m.globalAlpha=Re*C((1-Fe/Le)*2),je===1)m.globalAlpha=Re*Math.exp(-Fe*7),m.drawImage(N,vt.x-ne*.23,vt.y-ne*.23,ne*.46,ne*.46);else if(je===2){m.save(),m.globalCompositeOperation="source-over",m.translate(vt.x,vt.y),m.rotate(Ae[Ye+15]+Fe*6);const St=nt(1,ne*Ae[Ye+13]);m.fillStyle=ft,m.fillRect(-St,-St*.43,2*St,St*.86),m.restore()}else{const St=_(nt(0,Fe-Ae[Ye+14]*.72));m.strokeStyle=ft,m.lineWidth=nt(1,ne*Ae[Ye+13]*.83),m.beginPath(),m.moveTo(vt.x,vt.y),m.lineTo(St.x,St.y),m.stroke()}}}m.restore()}function O(q,u,D){const{center:Z,east:de,north:ye,radius:Ge,kind:v,rgb:Re,weight:be,power:G,accent:B}=D,{r:V,d:se}=q,Oe=1/se;if(Z[2]+Ge<=Oe)return;const ne=V*Math.sqrt(se*se-1),ce=q.view?q.view.lens*Ge/q.view.range:ne*Ge/(se-Z[2]),Ze=v==="rain",we=v==="sand",Ee=v==="snow",N=v==="ember",ge=v==="wisp",Pe=v==="gold",lt=(Ee?[244,248,252]:Re.map(ft=>Math.round(.66*ft+67))).join(","),Ae=Ze?.93:Ee?.78:we?.46:N||Pe?.28:ge?.135:.073,ue=u.models?.find(ft=>ft.hero),Ye=ue?C(ue.progress*1.5-.42):0,Fe=ue&&u.interaction?.id===ue.id?u.interaction:null,Le=Math.round(Ae*fe(Ne.length,120+ce*ce/390)),je=be*(G+Ye*.72*(1-G))*C(ce/125)*(u.software?1:Ze?.53+.36*B:.83),Qe=fe(1.42,nt(.58,ce/590)),_=b(lt),vt=u.age;m.save(),m.lineCap="round";for(let ft=0;ft<Le;ft++){const[St,Mt,ie,no]=Ne[ft],wt=.32+1.16*ie*ie,Ot=no*H;let _t=St,Gt=Mt;Ze?(_t-=vt*.09*wt+.004*k(2.2*vt+Ot),Gt-=vt*.446*wt):we?(_t+=vt*.27*wt,Gt-=vt*.026*wt+.015*k(3*vt+Ot)):Ee?(_t+=vt*.093*wt+.018*k(1.4*vt+Ot)+.006*k(vt*2.8+19*St),Gt-=vt*.067*wt+.005*k(vt*1.55+Ot)):ge||N?(_t+=vt*(N?.069:-.013)*wt+.022*k(vt*1.75+Ot),Gt+=vt*(N?.165:.067)*wt):(_t+=.016*vt*wt+.012*k(vt+Ot),Gt+=vt*.027*wt),_t=T(_t)*2-1,Gt=T(Gt)*2-1;const qt=1-Ye*(ft%3===0?.18:.62);_t*=qt,Gt*=qt;const Kt=(_t*_t+Gt*Gt)/(qt*qt);if(Kt>=.94)continue;const Ut=T(no+(Ze?-1.18:Ee?-.21:.124)*vt*wt),jo=q.view?q.view.shell-1+.0015+.01*Ut:.013+.028*Ut,xo=Math.sqrt(1-Kt*Ge*Ge)+jo*q.focus,Eo=Z[0]*xo+Ge*(de[0]*_t+ye[0]*Gt),tn=Z[1]*xo+Ge*(de[1]*_t+ye[1]*Gt),To=Z[2]*xo+Ge*(de[2]*_t+ye[2]*Gt),Bo=q.view&&AtlasPlanet.projectPoint(q,Eo,tn,To);if(Bo?Bo.depth<.02:To<Oe+.002)continue;const Zo=ne/(se-To),So=Bo?Bo.x:q.x+Zo*Eo,qo=Bo?Bo.y:q.y-Zo*tn;if(So<-45||qo<-45||So>u.width+45||qo>u.height+45)continue;const cn=C((.94-Kt)/.69),_o=.62+.38*k(vt*(1.3+.72*no)+Ot+27*ie),Fo=Math.hypot((So-q.frameX)/q.frameX,(qo-q.frameY)/q.frameY),Lo=je*cn*cn*(3-2*cn)*(.52+.46*no)*C(Ut*(1-Ut)*11)*C(1.4-.76*Fo),Mo=Qe*wt*(.73+.48*Ut);if(Ze||we||N&&ft%4===0){m.strokeStyle=Ze?"#d1e3e6":we?"#f0dfc5":"#ffce89",m.globalAlpha=Lo*(we?.51:Ze?.71:_o),m.lineWidth=nt(.49,Mo*.68),m.beginPath(),m.moveTo(So,qo),Ze?m.lineTo(So+(-2.5-.52*k(2.2*vt+Ot)+(Fe?Fe.dx*Fe.power*10:0))*Mo,qo+Mo*(11+5*St)):we?m.lineTo(So+Mo*(1.3+4.1*no),qo+Mo*.62):m.lineTo(So+1.47*Mo,qo-2.56*Mo),m.stroke();continue}m.globalAlpha=Lo*(Ee?1:ge?.65+.35*_o:_o);const Co=Mo*(ge?9:Pe?7.5:Ee?3.4+6*Ut**4:5.6);if(m.drawImage(_,So-Co,qo-Co,Co*2,Co*2),!Ee&&ie>.54){const on=Mo*(ge?1.5:.83);m.fillStyle=ge?"#cdf3ff":N?"#ffd293":"#fff4db",m.beginPath(),m.ellipse(So,qo,on*.67,on,.41*k(3*vt+Ot),0,H),m.fill()}}m.restore()}let Be=!1;function R(q,u){if(!m)return;const D=u.climate&&!u.climate.still&&u.climate.weight>.001,Z=u.interaction&&u.models?.find(be=>be.hero&&be.id===u.interaction.id);if(!Be&&!D&&!Z)return;const ye=(Z?.id===5||u.software&&(Z?.id===6||Z?.id===1||Z?.id===13))&&!u.still?"normal":"";rt.style.mixBlendMode!==ye&&(rt.style.mixBlendMode=ye);const Ge=fe(1.75,u.pixelRatio,Math.sqrt((I?105e4:24e5)/(u.width*u.height))),v=Math.round(u.width*Ge),Re=Math.round(u.height*Ge);rt.width!==v||rt.height!==Re?(rt.width=v,rt.height=Re,m.setTransform(Ge,0,0,Ge,0,0)):m.clearRect(0,0,u.width+1,u.height+1),Be=!!D||!!Z,D&&(q.view&&u.models?.length&&Ke(q,u),O(q,u,u.climate)),Z&&Te(q,u,Z)}return{draw:R}}return{create:me,mood:j,locate:le}})(),atlasField=(()=>{const t={1:{arrival:[[-72,-12],[7,-23],[94,1]],field:[[-22,-12],[33,18]],length:92,wet:.39,hit:1.22},4:{arrival:[[32,61],[9,18],[-24,-20]],field:[[-59,-19],[101,58]],length:80,wet:.43,hit:1.34},5:{arrival:[[-52,-3],[22,24],[157,27]],field:[[-44,-17],[77,29]],length:92,wet:.43,hit:1.18},6:{arrival:[[29,-5],[-9,-13],[-77,-29]],field:[[32,6],[-116,27]],length:92,wet:.49,hit:1.14},7:{arrival:[[-38,3],[17,7],[146,30]],field:[[48,3],[-98,48]],length:92,wet:.52,hit:1.12},8:{arrival:[[-83,-4],[-18,9],[136,29]],field:[[-39,5],[94,30]],length:80,wet:.46,hit:1.26},9:{arrival:[[19,31],[63,53],[136,64]],field:[[37,16],[-74,68]],length:92,wet:.57,hit:1.18},10:{arrival:[[-64,18],[26,44],[126,37]],field:[[-36,-4],[113,47]],length:92,wet:.48,hit:1.16},11:{arrival:[[38,6],[5,-12],[-49,-21]],field:[[27,-11],[-64,46]],length:92,wet:.42,hit:1.28},12:{arrival:[[-40,4],[13,13],[112,39]],field:[[-53,-11],[108,36]],length:84,wet:.31,hit:1},13:{arrival:[[-40,4],[13,13],[113,39]],field:[[-53,5],[116,40]],length:84,wet:.26,hit:1}},j="yx-listening-v1";let le="phones";const Ue=($,re,X)=>Math.max(re,Math.min(X,$)),Ie=Math.PI/180,H=document.getElementById("listening"),W=document.getElementById("listening-here"),k=new Set,fe=new Set,nt=["music","ambient","bass","room"];function C($){const re=document.getElementById("mix-"+$);if(re)return Number(re.value)/100;try{const X=localStorage.getItem("yx-volume-mix-"+$);if(X!==null)return Ue(Number(X)||0,0,100)/100}catch{}return 1}function me(){if(!W)return;const $=document.documentElement.lang==="en";W.textContent=le==="phones"?$?"Headphones":"耳机":$?"Stereo":"外放",W.setAttribute("aria-label",le==="phones"?$?"Spatial headphones. Switch to stereo speakers":"耳机空间声，切换到扬声器立体声":$?"Stereo speakers. Switch to spatial headphones":"扬声器立体声，切换到耳机空间声"),W.title=W.getAttribute("aria-label"),W.hidden=!T(m.id)}function rt($,re=!1){if(["stereo","phones"].includes($)||($="auto"),le=$==="auto"?Immersion.route==="phones"?"phones":"stereo":$,H&&(H.value=$),re)try{localStorage.setItem(j,$)}catch{}for(const X of k)X.switchMode();for(const X of fe)X.gains();me()}function ct(){try{rt(localStorage.getItem(j)||"auto")}catch{rt("auto")}}let m={id:0,turn:0,pitch:0,distance:1,x:0,y:0,open:!1,focus:1};ct(),window.addEventListener("storage",$=>{$.key===j&&rt($.newValue)}),window.addEventListener("pageshow",ct),window.addEventListener("atlas-output",ct),H&&(H.onchange=()=>rt(H.value,!0)),W&&(W.onclick=()=>rt(le==="phones"?"stereo":"phones",!0));for(const $ of nt){const re=document.getElementById("mix-"+$);re&&(re.oninput=()=>{re.nextElementSibling.textContent=re.value+"%";for(const X of fe)X.gains();window.dispatchEvent(new Event("atlas-mix"))})}function I($,re,X){const ze=$.createPanner();ze.panningModel="equalpower";let ve;try{ve=$.createPanner(),ve.panningModel="HRTF",ve.panningModel!=="HRTF"&&(ve=null)}catch{ve=null}const Ve=[ze,ve].filter(Boolean).map(Ke=>{Ke.distanceModel="inverse",Ke.refDistance=1,Ke.rolloffFactor=.3;const x=$.createGain();return re.connect(Ke).connect(x).connect(X),{node:Ke,gain:x}}),qe={switchMode(Ke=!1){const x=le==="phones"&&ve;for(const{node:Te,gain:O}of Ve){const Be=Te===(x||ze)?1:0;Ke?O.gain.value=Be:O.gain.setTargetAtTime(Be,$.currentTime,.017)}},at(Ke,x,Te,O=$.currentTime,Be=!1){for(const{node:R}of Ve){if(!R.positionX){R.setPosition(Ke,x,Te);continue}const q=[Ke,x,Te];[R.positionX,R.positionY,R.positionZ].forEach((u,D)=>{Be?u.setValueAtTime(q[D],O):u.setTargetAtTime(q[D],O,.045)})}},fly(Ke,x,Te){const O=Ke==="diveL"?-1:1,Be=Ke==="diveL"?.83:1.46,q=t[Number(Ke.slice(6))]?.arrival?.map(([D,Z],de)=>{const ye=[2.57,.94,2.41][de],Ge=ye*Math.cos(Z*Ie);return[[0,.66/Te,1][de],Ge*Math.sin(D*Ie),ye*Math.sin(Z*Ie),-Ge*Math.cos(D*Ie)]}),u=Ke==="detail4"?[[0,1.7,2.2,-1.8],[.46,-.22,.14,-.86],[1,-1.5,-1.29,-1.43]]:Ke==="detail7"?[[0,-1.97,.91,-2.14],[.57,-.23,.21,-.86],[1,1.94,.69,2.36]]:q||[[0,.23*O,1.76,-4.9],[Be/Te,.79*O,.08,0],[1,1.13*O,-.46,4.68]];for(const{node:D}of Ve){if(!D.positionX){D.setPosition(u[1][1],u[1][2],u[1][3]);continue}for(let Z=0;Z<3;Z++){const de=[D.positionX,D.positionY,D.positionZ][Z];de.setValueAtTime(u[0][Z+1],x);for(const ye of u.slice(1))de.linearRampToValueAtTime(ye[Z+1],x+ye[0]*Te)}}},dispose(){for(const{node:Ke,gain:x}of Ve)Ke.disconnect(),x.disconnect();k.delete(qe)}};return qe.switchMode(!0),k.add(qe),qe}function T($){return!!t[$]}async function Ne($,re,X){const ze=["rest","bass","bed","focus","air","room"],ve={id:$};async function Ve(){for(;ze.length;){if(re.aborted)throw Error("Cancelled");const qe=ze.shift();if(qe!=="rest"&&qe!=="bass"&&await new Promise(Te=>setTimeout(Te,18)),re.aborted)throw Error("Cancelled");const Ke=await X("spatial-"+$+"-"+qe,"stem",re);if(re.aborted)throw Error("Cancelled");const x=qe==="focus"||qe==="air"?1:2;if(Ke.numberOfChannels!==x)throw Error("Invalid stem layout");if(qe!=="room"&&Math.abs(Ke.duration-(t[$].length-12))>1e-4)throw Error("Invalid stem duration");ve[qe]=Ke}}try{(navigator.hardwareConcurrency||8)<=4?await Ve():await Promise.all([Ve(),Ve()])}catch(qe){throw ze.length=0,qe}return ve}function M($,re,X,ze,ve){const Ve=[],qe=[],Ke=$.currentTime+.025,x=ce=>(Ve.push(ce),ce);function Te(ce,Ze=1){const we=x($.createGain());return we.gain.value=Ze,ce&&we.connect(ce),we}const O=Te(re,0),Be=Te(O),R=Te(O),q=Te(O),u=Te(q),D=x($.createConvolver());D.normalize=!1,D.buffer=X.room,D.connect(u);const Z=(ce,Ze)=>{const we=x($.createBufferSource());return we.buffer=X[ce],we.loop=!0,Ze&&we.connect(Ze),qe.push(we),we},de=Z("rest",Be);Z("bass",R),Z("bed",q);const ye=Z("focus"),Ge=Z("air"),v=I($,ye,q),Re=I($,Ge,q);ye.connect(Te(D,.5)),Ge.connect(Te(D,.27));const be=Te(D,.083);Be.connect(be);const G=[1,5,10].includes(X.id);let B=!0,V=-1,se=!1,Oe=ve;const ne={level:O,source:de,start:Ke-ze,gains(){const ce=$.currentTime,Ze=Immersion.speaker&&{1:.3,6:.3,7:.2}[X.id]||0,we=(Ee,N)=>{const ge=Ee===u?N:N*Math.pow(10,Ze/20);B?Ee.gain.value=ge:Ee.gain.setTargetAtTime(ge,ce,G?.55:.113)};if(G){const Ee=Oe?.94:se?.97:1;we(Be,C("music")*Ee),we(R,C("bass")*(le==="stereo"?.96:1)*Ee),we(q,C("ambient")*(Oe?.78:se?.88:1)),we(u,C("room")*t[X.id].wet);return}we(Be,C("music")*(se?.96:1)),we(R,C("bass")*(le==="stereo"?.96:1)*(se?.95:1)),we(q,C("ambient")*(Oe?.78:se?.88:1)),we(u,C("room")*t[X.id].wet)},hush(ce){Oe=ce,ne.gains()},track(ce){if(ce.id!==X.id||(!B&&ce.open!==se&&(se=ce.open,ne.gains()),!B&&$.currentTime-V<.024))return;V=$.currentTime;const Ze=ce.turn*Ie,we=Ue(ce.pitch,-10,57)*Ie,Ee=Ue(ce.distance,.81,1.58);function N(ge,Pe,lt,Ae,ue){const Ye=Ze+Pe,Fe=Math.sin(Ye)*Ae,Le=ue*Ee+Math.cos(Ye)*Ae,je=Le*Math.cos(we)+lt*Math.sin(we),Qe=lt*Math.cos(we)-Le*Math.sin(we),_=1+1.65*(1-ce.focus);ge.at((Fe+ce.x*.94)*_,(Qe+ce.y*.83)*_,-je*_,$.currentTime,B)}if(X.id===4)N(v,-1.02,-.37,.76,.84),N(Re,1.77,1.44,.95,.38);else if(X.id===7)N(v,.84,.06,.74,.95),N(Re,-1.72,1.06,1.11,.37);else{const[[ge,Pe],[lt,Ae]]=t[X.id].field;N(v,ge*Ie,Math.sin(Pe*Ie)*1.27,.85,.95),N(Re,lt*Ie,Math.sin(Ae*Ie)*1.66,1.14,.46)}B=!1},stop(ce){fe.delete(ne);for(const Ze of qe)Ze.stop(ce)}};de.onended=()=>{v.dispose(),Re.dispose();for(const ce of Ve)ce.disconnect();fe.delete(ne)},fe.add(ne),se=m.id===X.id&&m.open,ne.gains(),ne.track(m.id===X.id?m:{id:X.id,turn:0,pitch:0,distance:1,x:0,y:0,open:!1,focus:0}),O.gain.setTargetAtTime(.77,Ke,ze?.042:.25);for(const ce of qe)ce.start(Ke,ze);return ne}function b($,re,X,ze,ve,Ve,qe,Ke){const x=m.id!==$;m={id:$,turn:re,pitch:X,distance:ze,x:ve,y:Ve,open:qe,focus:Ke},x&&me();for(const Te of fe)Te.track(m)}function xe($,re){const X=$.createDynamicsCompressor();X.threshold.value=-4.4,X.knee.value=1.2,X.ratio.value=18,X.attack.value=.0013,X.release.value=.113;const ze=$.createWaveShaper(),ve=new Float32Array(32769);for(let Ve=0;Ve<ve.length;Ve++){const qe=Ve/16384-1,Ke=Math.abs(qe);ve[Ve]=Ke<.65?qe:Math.sign(qe)*(.65+.12*Math.tanh((Ke-.65)/.12))}ze.curve=ve,ze.oversample="4x",Immersion.mix($,re,X),X.connect(ze).connect($.destination)}return{label:me,camera:b,load:Ne,supports:T,object:I,play:M,out:xe,pref:C,turn:()=>m.turn,hit:$=>t[$]?.hit??.88}})();function globeRotation(t,j,le){const Ue=[],Ie=t.currentTime;function H(Ne,M,b,xe,$,re=!0){const X=t.createBufferSource(),ze=t.createBiquadFilter(),ve=t.createBiquadFilter(),Ve=t.createGain();X.buffer=j,X.loop=!0,ze.type="highpass",ze.frequency.value=M,ze.Q.value=-3,ve.type="lowpass",ve.frequency.value=b,ve.Q.value=xe,Ve.gain.value=0,X.connect(ze).connect(ve).connect(Ve);const qe=re?atlasField.object(t,Ve,le):null;qe||Ve.connect(le);const Ke=[],x={source:X,filter:ve,level:Ve,release:$,object:qe,colors:Ke};return Ue.push(x),X.onended=()=>{qe?.dispose();for(const Te of[X,ze,ve,Ve,...Ke])Te.disconnect()},X.start(Ie,Ne),x}const W=H(.01,34,84,4,.114,!1),k=H(1.71,104,340,1,.097),fe=H(3.29,620,1620,-1,.183),nt=H(5.08,148,518,1.6,.187);function C(Ne,M,b,xe){const $=t.createBiquadFilter(),re=t.createGain();$.type="bandpass",$.frequency.value=M,$.Q.value=b,re.gain.value=xe,Ne.source.connect($).connect(re).connect(Ne.level),Ne.colors.push($,re)}C(W,146.83,11,1.15),C(nt,219.9,14,1.06),C(fe,440.8,34,5.4),C(fe,587.3,43,4.5),C(fe,882.1,55,2.7);let me=-1,rt=0,ct=0,m=0,I=Ie;return{alive:()=>t.currentTime<I-.08,stop(){const Ne=t.currentTime;for(const{level:M,source:b}of Ue)M.gain.cancelScheduledValues(Ne),M.gain.setTargetAtTime(0,Ne,.012),b.stop(Ne+.087)},move(Ne,M,b){const xe=t.currentTime,$=Math.max(.004,Math.min(.062,xe-me)),re=me<0||xe-me>.23,X=re?1:1-Math.exp(-$/(b?.052:.031));(re||Ne*ct+M*m<0)&&(rt=0),ct+=(Ne-ct)*X,m+=(M-m)*X;const ze=Math.hypot(ct,m),ve=ct/Math.max(1,ze),Ve=m/Math.max(1,ze),qe=1-Math.exp(-Math.max(0,ze-2)/114);rt+=ze*(re?.012:$);const Ke=1-Math.exp(-rt/29),x=b?.87:0,Te=(Ke*1.51+.014+x)*ve,O=Ve*(.51+.31*Ke);function Be(R,q,u,D,Z){const{level:de,filter:ye,source:Ge,release:v,object:Re}=R,be=de.gain;be.cancelScheduledValues(xe),be.setTargetAtTime(q,xe,b?.056:.031),be.setTargetAtTime(0,xe+.06,v),ye.frequency.setTargetAtTime(u,xe,.067),Ge.playbackRate.setTargetAtTime(D,xe,.086),Re?.at(...Z,xe,me<0),Ge.stop(I)}I=xe+1.43,Be(W,1.59*qe,58+42*qe,.74+.23*qe),Be(k,1.12*qe,222+489*qe,.85+.41*qe,[Math.sin(Te),O,-Math.cos(Te)]),Be(fe,.243*qe*(.43+.57*qe),1060+2350*qe,.89+.55*qe,[ve*(.35+Ke),1.09+O*1.24,-1.26+Ke*1.47+x]),Be(nt,.655*qe,206+336*qe,.72+.18*qe,[-ve*(1.31-.36*Ke),.49-O,-.52+1.59*Ke+x]),me=xe}}}const atlasShore=(()=>{const t=H=>H===5?6:H===10||H===13?5:0,j=[[-1.15,1.04,-1.26],[1.15,1.04,-1.26],[0,.57,-1.32],[-1.21,.08,.24],[1.26,.12,.33]];function le(H,W,k,fe=0,nt=0,C=!1){const me=fe*Math.PI/180;if(H===5&&W>=4){const{x:I,height:T,away:Ne}=AtlasLandmarks.gullFlight(W===4?0:3,k);return[I*1.13,T*1.62,Ne*1.37]}let rt,ct,m;if(H===13)[rt,ct,m]=j[W];else if(H===5){const I=[1.11,-1.1,-2.52,2.6][W]+.34*Math.sin(1.61*k+W)+nt*.65,T=1.23+.19*Math.cos(2.487*k+W*.41);rt=T*Math.sin(I),ct=-.38,m=-T*Math.cos(I)}else{const I=AtlasLandmarks.bridgeProgress(k,C);W===0?(rt=.31+.23*I,ct=.16-.56*I,m=-1.32+.61*I):W<=2?(rt=(W===1?-.58:.99)+.11*I,ct=.35-.4*I,m=-.89+.36*I):(rt=W===3?-1.28:1.37,ct=-.59,m=.39+.41*Math.sin(1.24*k+W))}return[rt*Math.cos(me)-m*Math.sin(me),ct,m*Math.cos(me)+rt*Math.sin(me)]}const Ue=(H,W,k)=>H===13?W<3?1.19:1.08:H===5?W<4?1.26:1.03:W===0?k?.82:1.07:W<=2?.92:1.09;function Ie(H,W,k,fe,nt,C,me,rt,ct,m,I){const T=H.createBufferSource(),Ne=H.createGain();T.buffer=k,Ne.gain.value=Ue(fe,nt,m);const M=atlasField.object(H,T,Ne);Ne.connect(W);function b(xe,$,re,X,ze=!1){M.at(...le(fe,nt,xe,re,X,m),$,ze)}return b(C,me,rt,ct,!0),T.onended=()=>{T.disconnect(),M.dispose(),Ne.disconnect(),I?.()},T.start(me,C),{move:b,stop(){const xe=H.currentTime;Ne.gain.setTargetAtTime(1e-5,xe,.012),T.stop(xe+.065)}}}return{count:t,position:le,level:Ue,voice:Ie}})(),atlasSound=(()=>{if(!(window.AudioContext||window.webkitAudioContext)&&new Audio().canPlayType("audio/mpeg")){let Et=function(){const pt=te?.score[document.documentElement.lang==="en"?1:0],kt=g("score-title");p.textContent=mt("本浏览器使用立体声配乐，分轨混音和交互音效不可用。","Stereo music is available here. Stem mixing and interface sounds need Web Audio."),kt&&(kt.hidden=!pt,kt.parentElement.classList.toggle("has-score",!!pt),kt.textContent=Xe?mt("重试播放","Retry audio"):ke?pt||"":mt("听配乐","Play music"));for(const zt of P){const We=zt.id==="title-audio"?!Y&&!Xe:ke&&!Xe;zt.setAttribute("aria-pressed",String(We)),zt.title=Xe?mt("重试播放","Retry audio"):We?mt("关闭配乐","Mute music"):mt("播放配乐","Play music"),zt.setAttribute("aria-label",zt.title+(pt?" · "+pt:""))}},Dt=function(){L.volume=te?.76:Number(U?.value||0)/100},it=function(){const pt=te?"score-"+te.id:he?"orbit":"";if(!ke||document.hidden||!pt){$e++,L.pause(),Et();return}if(pt!==c||L.error){if(L.pause(),c=pt,!YXRes.can("atlas/"+pt+".mp3"))return;L.src="atlas/"+pt+".mp3"}if(Dt(),Xe=!1,Et(),!L.paused)return;const kt=++$e;L.play()?.catch(()=>{kt===$e&&(Xe=!0,Et())})};const g=pt=>document.getElementById(pt),P=Array.from(document.querySelectorAll(".wave-button")),L=new Audio;L.loop=!0,L.preload="none";const U=g("sky-level"),K=g("audio-options"),p=document.createElement("p");if(K){for(const pt of K.querySelectorAll(".listening-row,.mix-detail"))pt.hidden=!0;g("cue-level").closest("label").hidden=!0,K.append(p)}const he=!!g("planet");let Y=!1,ke=!1,te=null,c="",$e=0,Xe=!1;try{Y=localStorage.getItem("yx-audio-muted")==="1"}catch{}const mt=(pt,kt)=>document.documentElement.lang==="en"?kt:pt;U&&(U.oninput=()=>{U.nextElementSibling.textContent=U.value+"%",Dt()});const Lt=pt=>{ke=!!pt,it()},to=()=>{Y||Lt(!0)},Xt=(pt,kt)=>{te=atlasWorks.find(zt=>zt.id===kt)||null,it()};for(const pt of P)pt.querySelectorAll("i").forEach((kt,zt)=>kt.style.setProperty("--bar",zt)),pt.onclick=()=>{Y=pt.getAttribute("aria-pressed")==="true";try{localStorage.setItem("yx-audio-muted",Y?"1":"0")}catch{}Lt(!Y)};document.addEventListener("visibilitychange",it),window.addEventListener("pagehide",()=>{$e++,L.pause()}),window.addEventListener("pageshow",it),window.addEventListener("online",it),Et();const Wt=()=>{};return{enable:Lt,enter:to,labels:Et,ambience:Xt,fly:(pt,kt,zt,We)=>Xt(kt,We),beginTitle:Et,drawMeter:Wt,camera:Wt,cue:Wt,arrive:Wt,travel:Wt,dive:Wt,motion:Wt,detail:Wt,hush:Wt,drag:Wt}}let t,j,le,Ue,Ie,H,W,k,fe=!1,nt="",C=!1,me=!1;try{me=sessionStorage.getItem("yx-audio-muted")==="1"}catch{}try{const g=localStorage.getItem("yx-audio-muted");g!==null&&(me=g==="1")}catch{}function rt(){me||(fe?nn():ln(!0))}function ct(){if(!(!_t||me||document.body.dataset.mode!=="intro")){if(document.hidden){document.addEventListener("visibilitychange",ct,{once:!0});return}try{if(t||Yo(),t.state==="running")return ln(!0);const g=()=>{t?.state==="running"&&!me&&!fe&&!document.hidden&&document.body.dataset.mode==="intro"&&ln(!0)};t.addEventListener("statechange",g,{once:!0}),setTimeout(()=>t?.removeEventListener("statechange",g),450)}catch{_t=!1,Eo()}}}const m=document.querySelector("#cue-level"),I=new Map,T=new Map;let Ne,M,b=0;function xe(){return Ne||(Ne=t.createGain(),Ne.gain.value=ze(),Ne.connect(Immersion.bus(t,j,"cue",-.35))),Ne}function $(){M?.stop(),M=null}let re=matchMedia("(prefers-reduced-motion: reduce)").matches;function X(g,P){const L=Math.min(1,Math.max(0,Number(g?.value??0)/100));return L/(P+(1-P)*L)}const ze=()=>X(m,.26),ve=document.documentElement.dataset.mobile==="true",Ve=document.documentElement.dataset.audio==="mobile",qe=Ve||document.documentElement.dataset.audio==="flac";let Ke,x,Te=0;async function O(g,P,L="mp3"){if(!await YXRes.allow("atlas/"+g+"."+L))throw Error("Media waiting for Wi-Fi");for(let U=0;U<2;U++){if(P.aborted)throw new Error("Cancelled");const K=new AbortController,p=()=>K.abort();P.addEventListener("abort",p,{once:!0});const he=setTimeout(p,g.startsWith("spatial-")&&!we?6e3:2e4);try{const Y=await fetch("atlas/"+g+"."+L,{signal:K.signal,priority:"high",cache:U?"reload":"default"});if(!Y.ok)throw new Error("Music unavailable");const ke=await Y.arrayBuffer();if(P.aborted||!ke.byteLength)throw new Error("Empty track");return await t.decodeAudioData(ke)}catch(Y){if(U||P.aborted)throw Y}finally{clearTimeout(he),P.removeEventListener("abort",p)}await new Promise(Y=>setTimeout(Y,350))}}let Be,R,q=0;function u(g){if(Uint8Array.fromBase64)return Uint8Array.fromBase64(g);const P=g.endsWith("==")?2:g.endsWith("=")?1:0,L=new Uint8Array(g.length*3/4-P);let U=0;for(let K=0;K<g.length;K+=65536){const p=atob(g.slice(K,K+65536));for(let he=0;he<p.length;he++)L[U++]=p.charCodeAt(he)}return L}const D=new Map;let Z=0,de=!1;function ye(g){return YXRes.coreAllowed()?new Promise((P,L)=>{const U=document.createElement("script");U.fetchPriority="low",U.src="atlas/"+g+".js";const K=setTimeout(()=>p(!1),18e3);function p(he){clearTimeout(K),U.onload=U.onerror=null,U.remove(),he&&U.clips?P(U.clips):L(Error("Audio bank unavailable")),delete U.clips}U.onload=()=>p(!0),U.onerror=()=>p(!1),document.head.append(U)}):Promise.reject(Error("Offline cues"))}const Ge=atlasBudget.mobile,v=new Map;async function Re(g){if(v.has(g))return;const P=new AbortController;v.set(g,P);try{const L=await atlasBudget.run(typeof g=="number"?1:2,async()=>{if(P.signal.aborted)return{};const U=await fetch("atlas/fx-"+g+".json",{priority:"low",signal:P.signal});if(!U.ok)throw Error("No effects");return U.json()});for(const[U,K]of Object.entries(L)){if(P.signal.aborted)return;if(D.has(U))continue;const p=await t.decodeAudioData(u(K).buffer);D.set(U,p),Be||(Be={has:he=>D.has(he),get:(he,Y)=>D.get(Y)}),U==="enter"&&q>performance.now()&&document.body.dataset.mode==="orbit"&&(q=0,Oe("enter","travel",1.38))}}catch{v.get(g)===P&&v.delete(g)}}function be(){for(const[g,P]of v)typeof g=="number"&&g!==Kt&&!D.has("detail"+g)&&(P.abort(),v.delete(g));Re("ui"),de&&Re("flight"),Kt&&Kt<12&&Re(Kt)}async function G(){if(re||!m||!fe||!t||!ze()||R||D.size===37)return;if(Ge)return be();R=!0;const g=async P=>{const L=Object.entries(await ye(P));if(P==="cues-travel"){const U=["dive","diveL","diveR","land"+Kt,"detail"+Kt,"lift"],K=p=>U.includes(p)?U.indexOf(p):U.length;L.sort(([p],[he])=>K(p)-K(he))}for(const[U,K]of L)if(!D.has(U))try{D.set(U,await t.decodeAudioData(u(K).buffer)),Be||(Be={has:p=>D.has(p),get:(p,he)=>D.get(he)}),U==="enter"&&q>performance.now()&&document.body.dataset.mode==="orbit"&&(q=0,Oe("enter","travel",1.38))}catch{}};try{const P=navigator.connection;if(!we&&(P?.saveData||/^(slow-)?2g$/.test(P?.effectiveType))){await g("cues");return}if(D.size<14&&await g("cues-ui").catch(()=>{}),re||!fe||!ze()||!de&&D.size===14)return;await g("cues-travel").catch(()=>{}),D.size!==37&&await g("cues")}catch{Z++<2&&setTimeout(G,2500)}finally{R=!1}}function B(g){const P=I.get(g);if(!P?.size||!t)return;const L=t.currentTime;for(const{src:U,env:K}of P)K.gain.cancelScheduledValues(L),K.gain.setTargetAtTime(1e-4,L,.012),U.stop(L+.068);I.delete(g)}function V(){$(),Me(null),(!fe||re||document.hidden||!ze())&&No(),q=0,b=0;for(const g of[...I.keys()])B(g)}m&&(m.oninput=()=>{Ne&&Ne.gain.setTargetAtTime(ze(),t.currentTime,.02),ze()?(G(),Jo()):V(),m.nextElementSibling.textContent=m.value+"%"});function se(g){re=g,g?($(),V()):(G(),Jo())}function Oe(g,P="touch",L=1,U=0,K=!1,p=0){if(re||!t||!fe||document.hidden||!ze())return;if(!Be?.has(g)){g==="enter"&&(q=performance.now()+850);return}const he=t.currentTime;if(he-(T.get(g)??-100)<(g==="zoom"?.121:.073))return;T.set(g,he),nn(),K||B(P),I.has(P)||I.set(P,new Set);const Y=I.get(P),ke=t.createBufferSource(),te=t.createGain(),c={src:ke,env:te};Y.add(c),ke.buffer=Be.get(t,g),["next","prev","zoom","toggle"].includes(g)&&(ke.playbackRate.value=.97+Math.random()*.06);const $e={enter:-1.8,pick:-1.5,lift:-2,end:-2,hover:3,open:1,fold:3,next:2,prev:2,read:2,put:1,toggle:2,reset:1,land4:2,land7:2,land1:2,land8:2,land11:1.5,land5:-1};te.gain.setValueAtTime(L*10**(($e[g]||0)/20),he);const Xe=p&&t.createStereoPanner?t.createStereoPanner():null;Xe?(Xe.pan.value=p,ke.connect(Xe).connect(te).connect(xe())):ke.connect(te).connect(xe()),ke.onended=()=>{Y.delete(c),ke.disconnect(),Xe?.disconnect(),te.disconnect(),!Y.size&&I.get(P)===Y&&I.delete(P)};const mt=he+U,Et=g==="dive"?["diveL","diveR"]:g.startsWith("land")?["detail"+g.slice(4)]:[];for(const Dt of Et){if(!Be.has(Dt))continue;const it=t.createBufferSource(),Lt=t.createGain();it.buffer=Be.get(t,Dt),Lt.gain.value=L,Lt.connect(Ne);const to=atlasField.object(t,it,Lt);to.fly(Dt,mt,it.buffer.duration);const Xt={src:it,env:Lt};Y.add(Xt),it.onended=()=>{it.disconnect(),to.dispose(),Lt.disconnect(),Y.delete(Xt),!Y.size&&I.get(P)===Y&&I.delete(P)},it.start(mt)}ke.start(mt)}function ne(g){de=!0,G(),q=0,!(!fe||!t||document.hidden||document.getElementById("viewer").open)&&(B("point"),B("panel"),B("touch"),B("arrival"),B("travel"),b=g,Oe("pick","travel",1.12),Oe("dive","travel",.61,.26,!0))}function ce(g){b===g&&(b=0,document.getElementById("viewer").open||Oe("land"+g,"arrival",atlasField.hit(g)))}function Ze(g){(g!=="enter"||we)&&(de=!0),G(),V(),Oe(g,"travel",g==="enter"?1.38:.99)}const we=location.hostname==="appassets.androidplatform.net",Ee=()=>Ve&&!!t.createMediaElementSource;function N(g,P,L,U,K){g!=="orbit"&&atlasBudget.reserve(1100);const p=[];let he=null,Y=!1,ke,te,c=!1;const $e=!1;function Xe(Xt){const Wt=Xt.element;Wt.onplaying=Wt.onerror=Wt.onwaiting=Wt.onloadedmetadata=Wt.onprogress=null,Xt.failed=!0,Wt.pause(),Wt.removeAttribute("src"),Wt.load(),Xt.node.disconnect()}function mt(Xt=0){if(Y)return;Y=!0,clearTimeout(ke),clearTimeout(te);const Wt=()=>{for(const pt of p)pt.failed||Xe(pt);P.disconnect()};Xt>0&&c?setTimeout(Wt,Xt):Wt()}function Et(){clearTimeout(ke),ke=setTimeout(()=>{Y||(document.hidden?Et():K())},10500)}function Dt(Xt){Y||Xt.failed||!Xt.element.paused||document.hidden||Xt.element.play().catch(()=>{!Y&&!document.hidden&&Xt.element.paused&&Lt(Xt)})}function it(){if(Y||he||p.length!==1||!$e)return;const Xt="https://raw.githubusercontent.com/arryh9941-ctrl/yuxiao/2971c8cab0a8218857ddaf5a5197502229353f5c/app/atlas/";try{to(Xt+g+".mp3",!0)}catch{p.every(Wt=>Wt.failed)&&K()}}function Lt(Xt){if(!(Y||Xt.failed)){if(he===Xt)return K();if(Xe(Xt),!he&&p.length===1&&$e)return it();!he&&p.every(Wt=>Wt.failed)&&K()}}function to(Xt,Wt=!1){const pt=new Audio;Wt&&(pt.crossOrigin="anonymous"),pt.preload="auto",pt.loop=!0,pt.setAttribute("playsinline","");const kt={element:pt,node:t.createMediaElementSource(pt),failed:!1};p.push(kt),pt.onerror=()=>Lt(kt),pt.onwaiting=()=>{!Y&&!kt.failed&&!ke&&Et()},pt.onprogress=()=>{!Y&&ke&&Et()},pt.onloadedmetadata=()=>{L>0&&Number.isFinite(pt.duration)&&(pt.currentTime=L%pt.duration)},pt.onplaying=()=>{if(!(Y||kt.failed||he&&he!==kt)&&(clearTimeout(ke),clearTimeout(te),ke=0,!he)){g!=="orbit"&&atlasBudget.reserve(180),he=kt;for(const zt of p)zt!==kt&&!zt.failed&&Xe(zt);kt.node.connect(P),c=!0,U(pt)}},pt.src=Xt,Dt(kt)}return to("atlas/"+g+".mp3"),Et(),$e&&(te=setTimeout(()=>{p.some(Xt=>!Xt.failed&&Xt.element.buffered.length)||it()},1350)),{get element(){return(he||p[0]).element},get source(){return(he||p[0]).node},stop:mt,resume(){for(const Xt of p)Dt(Xt)}}}let ge,Pe=!1,lt=0;function Ae(){ue=t.createGain(),ue.gain.value=0,ue.connect(Immersion.bus(t,j,"orbit",1));const g=()=>{Pe=!0,ge?.stop(),ge=ue=Ye=null,_()};try{ge=N("orbit",ue,lt,()=>{Ye=ge.source,So()},g)}catch{g()}}let ue,Ye,Fe=!1,Le=0;const je=document.getElementById("sky-level"),Qe=()=>X(je,.14);function _(){const g=fe&&!document.hidden&&!Kt&&!nt;if(ue&&ue.gain.setTargetAtTime(g?Qe():0,t.currentTime,g?.88:.154),ge){if(g&&Qe())ge.resume();else if(!Ye)ge.stop(),ge=ue=null;else{const U=ge;setTimeout(()=>{U!==ge||fe&&!Kt&&!nt&&Qe()||(lt=U.element.currentTime||0,U.stop(),ge=ue=Ye=null)},680)}return}if(!g||!Qe()||Fe||Ye||t.currentTime<Le||!YXRes.coreAllowed())return;if(!Pe&&Ee())return Ae();Fe=!0;const P=x=new AbortController;(async()=>{try{const U=await(qe?O("orbit",P.signal,Ve?"mp3":"flac"):tn("orbit","orbit",P.signal));if(P.signal.aborted||!fe)return;if(U.numberOfChannels!==2||Math.abs(U.duration-96)>.2)throw Error("Invalid sky loop");ue=t.createGain(),ue.gain.value=0,ue.connect(Immersion.bus(t,j,"orbit",1)),Ye=t.createBufferSource(),Ye.buffer=U,Ye.loop=!0,Ye.connect(ue),Ye.start(),Fe=!1,So(),!Kt&&!nt&&document.body.dataset.mode==="intro"&&ue.gain.setTargetAtTime(Qe(),t.currentTime,.22)}catch{P.signal.aborted||(Le=t.currentTime+4)}finally{x===P&&(Fe=!1,x=null,!Ye&&!P.signal.aborted&&setTimeout(_,4300))}})()}je&&(je.oninput=()=>{je.nextElementSibling.textContent=je.value+"%",t&&_()});const vt=document.querySelectorAll(".wave-button"),ft={intro:document.getElementById("title-audio"),orbit:document.getElementById("sound")};for(const g of Object.values(ft))g?.querySelectorAll("i").forEach((P,L)=>P.style.setProperty("--bar",L));const St=[4,2,6,3,5,1,7,0,8].map((g,P)=>({index:g,end:Math.round(2**(1+P*.85)),phase:g*1.55}));let Mt,ie;function no(g){const P=ft[g];if(!P||P.childElementCount!==St.length)return;const L=fe&&!re&&t?.state==="running";if(P.classList.toggle("playing",L),!L)return;Mt||(Mt=t.createAnalyser(),Mt.fftSize=1024,Mt.smoothingTimeConstant=.4,ie=new Uint8Array(Mt.frequencyBinCount),j.connect(Mt)),Mt.getByteFrequencyData(ie);let U=1;const K=t.currentTime*5.4;for(const{index:p,end:he,phase:Y}of St){let ke=0;for(;U<he;U++)ke=Math.max(ke,ie[U]);const te=.72+.28*Math.sin(K-Y),c=.13+.87*Math.min(1,(ke/184)**2)*te;P.children[p].style.setProperty("--level",c.toFixed(2))}}const wt=document.getElementById("score-title"),Ot=window.AudioContext||window.webkitAudioContext;let _t=!!Ot;const Gt=new Map(atlasWorks.filter(g=>g.score).map(g=>[g.id,g.score])),qt=new Map;let Kt=0,Ut=null,jo=0,xo=!1;window.addEventListener("yx-ready",()=>{!fe||!t||document.hidden||(Kt&&!Ut&&!Ke&&YXRes.can("atlas/score-"+Kt+".mp3")?Co(Kt):Kt||_())});function Eo(){atlasField.label();const g=document.documentElement.lang==="en",P=Gt.get(Kt)?.[g?1:0],L=g?"Music and ambience":"音乐与环境声",U=g?"Audio unavailable in this browser":"当前浏览器不支持声音";wt.hidden=!P,wt.parentElement.classList.toggle("has-score",!!P),P&&(wt.textContent=_t?fe?xo?g?"Ambience only":"仅环境声":Ut&&Ut.ready!==!1?P:YXRes.can("atlas/score-"+Kt+".mp3")?g?"Loading…":"载入中…":g?"Waiting for Wi-Fi":"等待 Wi-Fi":g?"Play music":"听配乐":g?"No audio":"声音不可用");for(const K of vt){const p=K.id==="title-audio",he=p?_t&&!me:fe;K.setAttribute("aria-pressed",String(he)),K.disabled=!_t;const Y=_t?p?g?"Sound":"声音":P&&K.id!=="sound"?L+" · "+P:L:U;K.setAttribute("aria-label",Y),K.title=(p||K===ft.orbit)&&_t?he?g?"Mute sound":"关闭声音":g?"Turn sound on":"开启声音":Y}}function tn(g,P,L,U=0){return new Promise((K,p)=>{const he=document.createElement("script");he.src="atlas/"+g+".js",he.fetchPriority="high";const Y=()=>{clearTimeout(ke),L.removeEventListener("abort",Y),he.remove(),he.onload=he.onerror=null,!L.aborted&&he[P]?K({data:he[P],stems:he.stems}):p(new Error("Score unavailable")),delete he[P],delete he.stems},ke=location.protocol==="file:"?setTimeout(Y,15e3):null;he.onload=he.onerror=Y,L.addEventListener("abort",Y,{once:!0}),document.head.append(he)}).then(async({data:K,stems:p})=>{if(p&&atlasField.supports(U))try{return await atlasField.load(U,L,he=>{const Y=he.slice(he.lastIndexOf("-")+1),ke=u(p[Y]);return delete p[Y],t.decodeAudioData(ke.buffer)})}catch(he){if(L.aborted)throw he}if(L.aborted)throw Error("Superseded");return t.decodeAudioData(u(K).buffer)})}function To(g){if(qt.has(g))return qt.get(g);const P=Ke=new AbortController,L="score-"+g,U=()=>qe?O(L,P.signal):tn(L,"score",P.signal,g),K=(Y,ke,te)=>O(Y,te,Ve&&!Y.endsWith("-room")?"mp3":"flac"),p=Ve&&(!Lo()||navigator.deviceMemory<=2||navigator.connection?.saveData||/^(slow-)?2g$/.test(navigator.connection?.effectiveType)),he=(qe&&!p&&atlasField.supports(g)?atlasField.load(g,P.signal,K).catch(Y=>{if(P.signal.aborted)throw Y;return U()}):U()).catch(Y=>{throw qt.get(g)===he&&qt.delete(g),Y}).finally(()=>{Ke===P&&(Ke=null)});return qt.size>=(ve||navigator.maxTouchPoints||navigator.deviceMemory<=4?1:2)&&qt.delete(qt.keys().next().value),qt.set(g,he),he}function Bo(){clearTimeout(qo),cn=0,Te++,Ke&&(qt.delete(Kt),Ke.abort(),Ke=null)}function Zo(g){if(!Ut)return;const{source:P,level:L,start:U}=Ut,K=t.currentTime;g&&(jo=Ut.element?Ut.element.currentTime:Math.max(0,K-U)%P.buffer.duration),L.gain.setTargetAtTime(0,K,g?.015:.19),Ut.stop?Ut.stop(K+(g?.095:1.04)):P.stop(K+(g?.095:1.04)),Ut=null}function So(){if(!t)return;const g=t.currentTime;_();const P=!!Ye&&!Kt&&!nt,[L,U,K]=on[nt]||["lowpass",400,0];W.type=L,W.frequency.setTargetAtTime(U,g,.14),k.gain.setTargetAtTime(Ut?0:K,g,.28),Ue.gain.setTargetAtTime(Ut||P?0:.31,g,.31),H.gain.cancelScheduledValues(g),H.gain.setTargetAtTime(Ut||P?0:.07,g,.32)}let qo=0,cn=0;const _o=()=>.89*atlasField.pref("music");function Fo(g){const P=t.createGain();P.gain.value=0,P.connect(j);const L={level:P,ready:!1};function U(){Ut===L&&(jo=L.element.currentTime||jo,L.stop(t.currentTime),Ut=null,Co(g,!0))}const K=N("score-"+g,P,jo,p=>{Ut===L&&(L.element=p,L.ready=!0,P.gain.setTargetAtTime(_o(),t.currentTime,.09),So(),Eo(),Lo()&&Mo())},U);Ut=Object.assign(L,K,{stop(p){K.stop(Math.max(0,(p-t.currentTime)*1e3))}})}function Lo(){return Immersion.route==="phones"||document.getElementById("listening")?.value==="phones"||["music","ambient","room","bass"].some(g=>atlasField.pref(g)!==1)}async function Mo(){const g=Ut,P=Kt;if(!g?.element||!g.ready||g.expanding||!atlasField.supports(P))return;const L=g.element;if(L.buffered.length&&!L.ended&&L.buffered.end(L.buffered.length-1)-L.currentTime<9&&L.buffered.end(L.buffered.length-1)<L.duration-.1){g.checking||(g.checking=setTimeout(()=>{g.checking=0,Ut===g&&fe&&!document.hidden&&Mo()},800));return}g.expanding=!0;try{const U=await To(P);if(!U.rest||Ut!==g||!fe||P!==Kt||document.hidden)return;const K=(g.element.currentTime+.025)%U.rest.duration,p=atlasField.play(t,j,U,K,C);g.level.gain.setTargetAtTime(0,t.currentTime+.025,.042),g.stop(t.currentTime+.36),Ut=p,So(),Eo()}catch{}finally{g.expanding=!1}}window.addEventListener("atlas-mix",()=>{(Ut?.stereo||Ut?.element)&&(Ut.level.gain.setTargetAtTime(_o(),t.currentTime,.035),Mo())}),document.getElementById("listening")?.addEventListener("change",Mo),document.getElementById("listening-here")?.addEventListener("click",Mo),window.addEventListener("atlas-output",()=>{Lo()&&Mo()});async function Co(g,P=!1){clearTimeout(qo);const L=++Te;if(!await YXRes.allow("atlas/score-"+g+".mp3")){L===Te&&Eo();return}if(!(L!==Te||Kt!==g||!fe||document.hidden)){if(!P&&Ee()&&!qt.has(g))try{Fo(g);return}catch{}try{const U=await To(g);if(L!==Te||!fe||g!==Kt||Ut)return;if(nn(),U.rest)Ut=atlasField.play(t,j,U,jo%U.rest.duration,C);else{const K=t.createBufferSource(),p=t.createGain();K.buffer=U,K.loop=!0,K.connect(p).connect(j);const he=t.currentTime;p.gain.setValueAtTime(0,he),p.gain.setTargetAtTime(_o(),he,jo?.055:.17),K.onended=()=>{K.disconnect(),p.disconnect()},K.start(he,jo%U.duration),Ut={source:K,level:p,start:he-jo,stereo:!0}}So()}catch{if(L!==Te||g!==Kt||!fe||Ut)return;xo=!0,cn<2&&(qo=setTimeout(()=>{L!==Te||!fe||g!==Kt||Ut||document.hidden||(xo=!1,Co(g),Eo())},[1400,4200][cn++]))}Eo()}}const on={rain:["highpass",2300,.018,196],sand:["bandpass",790,.053,293.66],wisp:["bandpass",320,.058,220],ember:["lowpass",570,.09,146.83],snow:["bandpass",1480,.03,739.99],gold:["highpass",5300,.005,880],dawn:["bandpass",470,.022,493.88],shade:["lowpass",240,.115,110]};function Yo(){try{t=new Ot({sampleRate:48e3,latencyHint:ve?"balanced":"interactive"})}catch{t=new Ot}j=t.createGain(),j.gain.value=0,atlasField.out(t,j),Ie=t.createBuffer(1,t.sampleRate*7,t.sampleRate);const g=Ie.getChannelData(0);for(let L=0;L<g.length;L++)g[L]=Math.random()*2-1;const P=t.createBufferSource();P.buffer=Ie,P.loop=!0,le=t.createBiquadFilter(),le.type="lowpass",le.frequency.value=450,H=t.createGain(),H.gain.value=.11,P.connect(le).connect(H).connect(j),W=t.createBiquadFilter(),k=t.createGain(),k.gain.value=0,P.connect(W).connect(k).connect(Immersion.bus(t,j,"air",-.9)),P.start(),Ue=t.createGain(),Ue.gain.value=.53,Ue.connect(j);for(const[L,U,K]of[[73.416,.027,.065],[110,.016,.055],[146.83,.018,.045],[220.4,.014,.06],[329.63,.009,.031]]){const p=t.createOscillator(),he=t.createGain();p.frequency.value=L,he.gain.value=U,p.connect(he).connect(Ue);const Y=t.createOscillator(),ke=t.createGain();Y.frequency.value=K,ke.gain.value=U*.75,Y.connect(ke).connect(he.gain),p.start(),Y.start()}}function $o(){t&&j.gain.setTargetAtTime(fe&&!document.hidden?C?.76:.8:0,t.currentTime,fe?.11:.012)}function nn(){!t||!fe||document.hidden||t.state==="running"||t.state==="closed"||t.resume().catch(()=>{})}function Qo(){document.hidden||!fe||(nn(),$o(),Ut?.resume?.(),Jo(),Kt&&xo&&!Ut?(xo=!1,Eo(),Co(Kt)):Kt||_())}function ln(g){if(!_t||!g&&!t)return Eo();try{t||Yo(),fe=g,nn(),fe&&G(),$o(),fe||(Bo(),V(),Zo(!0)),un(nt,Kt)}catch{t?.close().catch(()=>{}),t=null,_t=fe=!1,Eo()}}function un(g,P=0){(g||P)&&$(),nt=g;const L=Gt.has(P)?P:0;L!==Kt&&(No(),Me(null),Bo(),Zo(!1),jo=0,Kt=L,C&&$o()),ve&&(L||!fe)&&x&&(x.abort(),x=null,Fe=!1),xo=!1,So(),Eo(),fe&&L&&!Ut&&Co(L),fe&&L&&(Ge&&G(),Jo())}function mn(g=!0,P="",L=1.5,U=0){if(un(P,U),!fe||C||document.hidden)return;const K=t.currentTime;le.frequency.cancelScheduledValues(K),le.frequency.setTargetAtTime(g?1450:830,K,L*.18),le.frequency.setTargetAtTime(390,K+L*.48,.32)}let Xo=null;const xn={4:[2740,.78,.096],7:[268,5.1,.18],8:[545,7,.24]},Wo=new Map,wo=new Map;let zo,Io;function No(){zo&&(clearTimeout(zo.timer),zo.worker?.terminate(),zo=null)}function Jo(){if(!fe||!m||!t||!ze()||re||document.hidden||!Kt||typeof AtlasLandmarks>"u")return;const g=Kt;if(zo?.id===g)return;No();const P=atlasShore.count(g),L=zo={id:g},U=()=>zo===L;if(P){if(Wo.has(g))return;const Xe=async mt=>{try{const Et=await atlasBudget.run(1,()=>U()?ye("realm-"+g):null);if(!U())return;const Dt=[];for(let it=0;it<P;it+=2){const Lt=to=>t.decodeAudioData(u(Et["realm"+g+"-"+to]).buffer);if(Dt.push(...await Promise.all(it+1<P?[Lt(it),Lt(it+1)]:[Lt(it)])),!U())return}Wo.size>=2&&Wo.delete(Wo.keys().next().value),Wo.set(g,Dt)}catch{U()&&mt<2?L.timer=setTimeout(()=>Xe(mt+1),550+mt*1100):U()&&(zo=null)}};Ge?L.timer=setTimeout(()=>{U()&&Xe(0)},1550):Xe(0);return}if(![1,4,6,7,8,9,11,12].includes(g))return;const K=[];for(const Xe of g===11?[11,"pondClose","pondWake"]:[g]){const mt=wo.get(Xe);mt?(wo.delete(Xe),wo.set(Xe,mt)):K.push(Xe)}if(!K.length)return;const p=t.sampleRate,{fireRows:he,gateImpact:Y,summitTime:ke}=AtlasLandmarks,te={rate:p,fireRows:he,gateImpact:Y,summitTime:ke},c=(Xe,mt)=>{const Et=t.createBuffer(2,mt[0].length,p);Et.getChannelData(0).set(mt[0]),Et.getChannelData(1).set(mt[1]),wo.size>=4&&wo.delete(wo.keys().next().value),wo.set(Xe,Et)};function $e(){if(!U())return;L.worker?.terminate(),L.worker=null;const Xe=Ie.getChannelData(0);let mt;function Et(){if(!U())return;for(;K.length&&wo.has(K[0]);)K.shift();if(!K.length)return;mt||(mt=n(K[0],Xe,te));const Dt=performance.now()+2;do{const it=mt.next();if(it.done){c(K.shift(),it.value),mt=null;break}}while(performance.now()<Dt);K.length&&(L.timer=setTimeout(Et,4))}L.timer=setTimeout(Et,0)}try{const Xe=`'use strict';
`+n.toString()+`
(`+Mn.toString()+")();",mt=URL.createObjectURL(new Blob([Xe],{type:"text/javascript"}));try{L.worker=new Worker(mt)}finally{URL.revokeObjectURL(mt)}L.worker.onerror=Et=>{Et.preventDefault(),$e()},L.worker.onmessage=({data:Et})=>{U()&&(c(Et.cue,Et.channels),Et.last&&(L.worker.terminate(),L.worker=null))},L.worker.postMessage({cues:K,config:te})}catch{$e()}}function Mn(){self.onmessage=({data:{cues:g,config:P}})=>{const L=new Float32Array(P.rate*7);for(let U=0;U<L.length;U++)L[U]=Math.random()*2-1;for(const U of g){const K=n(U,L,P);let p;do p=K.next();while(!p.done);const he=p.value;self.postMessage({cue:U,channels:he,last:U===g[g.length-1]},he.map(Y=>Y.buffer))}}}function*n(g,P,L){const U=L.rate,K={1:[7.4,it],4:[5.76,Xt],6:[8.4,Lt],7:[7.8,Wt],8:[7.95,pt],9:[8.8,to],11:[3.2,mt],pondClose:[3.2,Xe],pondWake:[3.2,Et],12:[8,Dt]},[p,he]=K[g],Y=Math.round(U*p),ke=[new Float32Array(Y),new Float32Array(Y)];return yield*he({length:Y,sampleRate:U,duration:p,getChannelData:kt=>ke[kt]},P,kt=>1-Math.exp(-Math.PI*2*kt/U)),ke;function c(kt,zt,We){const Ce=Math.max(0,Math.min(1,(kt-zt)/(We-zt)));return Ce*Ce*(3-2*Ce)}function $e(kt,zt,We){const Ce=(kt-zt)/We;return 1/((1+Ce*Ce)*(1+Ce*Ce))}function*Xe(...kt){yield*mt(...kt,!0)}function*mt(kt,zt,We,Ce=!1){yield*Et(kt,zt,We);const{sampleRate:et,length:ut}=kt,gt=2*Math.PI,ht=We(6250),bt=We(1780),Ct=We(255),oo=We(104),At=We(36),It=We(32),so=Ce?1.56:.245,Vt=Zt=>zt[(Zt*7919+3543)%zt.length];for(let Zt=0;Zt<2;Zt++){const jt=kt.getChannelData(Zt);let Qt=0,Jt=0,yt=0,io=0,ao=0,eo=0;for(let xt=0;xt<ut;xt++){(xt&8191)===8191&&(yield);const Nt=xt/et,Pt=Nt-so,co=zt[(xt+Zt*74123+11945)%zt.length],ko=zt[xt+15321];Qt+=ht*(co-Qt),Jt+=bt*(Qt-Jt),yt+=Ct*(.69*ko+.51*co-yt),io+=oo*(yt-io),ao+=At*(io-ao),eo+=It*(co-eo);const Ht=c(Nt,.115,.44)*c(1.76-Nt,0,.46),ro=1+.16*Math.sin(19*Nt+Zt)+.13*Math.cos(32*Nt)+.12*Math.sin(53*Nt+Zt*.78);if(jt[xt]+=Ht*ro*(2.12*(io-ao)+.52*(yt-io)+.012*(Jt-yt)*(1+8*Math.abs(eo))),Pt>0){const Po=c(Pt,0,.014)*Math.exp(-9.8*Pt);jt[xt]+=Po*(.145*Math.sin(gt*(69*Pt+.57*(1-Math.exp(-23*Pt))))+.075*Math.sin(gt*134*Pt)+.28*(yt-io))}const uo=Ce?1.76-Nt:Nt,po=$e(uo,.16+.038*Zt,.105)+.88*$e(uo,.54-.072*Zt,.123)+.84*$e(uo,.87+.08*Zt,.14);jt[xt]+=c(Nt,0,.055)*c(1.84-Nt,0,.17)*po*(.088*(Qt-Jt)+.109*(Jt-yt))*(1+.26*Math.sin(68*uo+Zt))}for(let xt=0;xt<8;xt++){const Nt=[523.25,783.99,1046.5,1174.66][(Ce?7-xt:xt)%4]*(1+.004*Vt(xt+33)),Pt=.09+xt*.159+.043*Vt(xt+8),co=.69*Vt(xt+18),ko=Math.floor(et*(Pt+.008*(Zt?co:-co))),Ht=.067*(1+(Zt?co:-co))*(.94+.14*Vt(xt));for(let ro=0;ro<et*.78;ro++){const uo=ro/et,po=gt*Nt*uo;jt[ko+ro]+=Ht*c(uo,0,.027)*Math.exp(-5.8*uo)*(Math.sin(po)+.34*Math.sin(po*2.012)*Math.exp(-5*uo))}}yield;for(let xt=0;xt<22;xt++){const Nt=so+.09+.21*Vt(xt+77)+.36*(xt/22)**2,Pt=Math.floor(Nt*et),co=(.47+.33*Vt(xt+109))*(1+.41*Vt(xt+128+Zt*99));for(let ko=0;ko<.128*et;ko++){const Ht=ko/et;jt[Pt+ko]+=co*c(Ht,0,.0014)*Math.exp(-58*Ht)*(.102*zt[ko+1547*xt+41]+.074*Math.sin(gt*(320+166*Vt(xt+62))*Ht))}}const Ft=Math.round(et*(Zt?.068:.047)),fo=Math.round(et*(Zt?.139:.167));for(let xt=0;xt<ut;xt++){(xt&8191)===8191&&(yield);const Nt=(xt>=Ft?.19*jt[xt-Ft]:0)+(xt>=fo?.11*jt[xt-fo]:0);jt[xt]=.91*Math.tanh(1.52*(jt[xt]+Nt))*c(ut-xt-1,0,.23*et)}}}function*Et(kt,zt,We,Ce=!1){const{sampleRate:et,length:ut}=kt,gt=We(115),ht=We(493),bt=We(2780),Ct=We(1050),oo=ut/et;for(let At=0;At<2;At++){const It=kt.getChannelData(At);let so=0,Vt=0,Zt=0,jt=0,Qt=0;for(let yt=0;yt<ut;yt++){(yt&8191)===8191&&(yield);const io=yt/et,ao=io-.27*At,eo=zt[(yt+82951*At)%zt.length];so+=gt*(eo-so),Vt+=ht*(eo-Vt),Zt+=bt*(eo-Zt),jt+=bt*(Zt-jt),Qt+=Ct*(jt-Qt);const Ft=.68+.17*Math.cos(3.46*ao-1.4)+.1*Math.sin(6.1*ao)+.05*Math.cos(12.9*ao),fo=c(io,0,.48)*c(oo-io,0,1.46);It[yt]=fo*Ft*((Vt-so)*(Ce?.27:.32)+(jt-Qt)*(Ce?.106:.071))}if(!Ce)for(let yt=0;yt<76;yt++){const io=zt[1792+yt*58],ao=zt[811+yt*128],eo=.08+(yt+.39*io)*.034+52e-5*(At?ao:-ao),Ft=380+1060*(.5+.5*zt[729+yt*147])**2,fo=(.042+.095*io*io)*(1+(At?ao:-ao)*.58)*c(oo-eo,0,1.13),xt=Math.round(eo*et);for(let Nt=0;Nt<et*.071;Nt++){const Pt=Nt/et,co=6.283185*Ft*Pt*(1+(4.9+1.54*io)*Pt);It[xt+Nt]+=fo*c(Pt,0,.0013)*Math.exp(-(92+33*io)*Pt)*Math.sin(co)}}const Jt=Ce?77:17;for(let yt=0;yt<Jt;yt++){const io=zt[871+yt*17+At*641],ao=.22+(yt+.38*io)*(oo-.83)/Jt,eo=(Ce?.026:.111)*(.7+.3*io)*c(oo-ao,0,1.83),Ft=494+456*(1+zt[975+yt*37+326*At]),fo=Math.round(ao*et);for(let xt=0;xt<.087*et;xt++){const Nt=xt/et;It[fo+xt]+=eo*Math.sin(6.283*Ft*Nt*(1+3.9*Nt))*Math.exp(-81*Nt)*c(Nt,0,.003)}}}}function*Dt(...kt){yield*Et(...kt,!0)}function*it(kt,zt,We){const{sampleRate:Ce,length:et}=kt;function ut(At){const It=Math.exp(-Math.PI*At/Ce),so=Math.sqrt(1-It*It);let Vt=0,Zt=0,jt=0,Qt=0;return{tune(Jt){const yt=2*Math.PI*Jt/Ce;jt=It*Math.cos(yt),Qt=It*Math.sin(yt)},sample(Jt){const yt=jt*Vt-Qt*Zt+so*Jt;return Zt=Qt*Vt+jt*Zt,Vt=yt,Zt}}}const gt=We(225),ht=We(49),bt=We(3560),Ct=We(740),oo=We(4);for(let At=0;At<2;At++){const It=kt.getChannelData(At),so=At*2-1,Vt=Math.floor(Ce*(.81+3.1*At)),Zt=ut(69),jt=ut(14),Qt=ut(64);let Jt=0,yt=0,io=0,ao=0,eo=0,Ft=0,fo=0,xt=0,Nt=0,Pt=0,co=0,ko=0;for(let Ht=0;Ht<et;Ht++){Ht%4096===4095&&(yield);const ro=Ht/Ce,uo=zt[Ht%zt.length],po=zt[(Ht+Vt)%zt.length];if((Ht&31)===0){const vo=ro-so*.118,bo=$e(vo,1.16,.88)+1.18*$e(ro+so*.17,3.18,1.18)+.91*$e(vo,5.19,.77),Ro=.52*Math.sin(ro*2.42-.97)+.27*Math.sin(3.62*ro-1.1);Pt=.37+.63*bo,ko=1+so*.58*Ro,co=.11+.92*$e(vo,1.48,.81)+$e(ro+so*.19,3.58,.97)+.72*$e(vo,5.37,.74),Nt=c(ro,0,.58)*(1-c(ro,4.92,7.38)),Zt.tune(192+79*Pt+11*Math.sin(ro*4.16)),jt.tune(367+134*co+21*Math.sin(ro*1.61+.54)+8*Math.sin(ro*5.13)),Qt.tune(724+192*Pt+77*Math.sin(ro*2.45-.8))}Jt+=gt*(uo+.39*po-Jt),yt+=gt*(Jt-yt),io+=ht*(yt-io),ao+=bt*(po-ao),eo+=bt*(ao-eo),Ft+=Ct*(eo-Ft),fo+=oo*(po-fo),xt+=oo*(fo-xt);const Po=(yt-io)*2.29*Pt*(1+Math.min(.45,29*Math.abs(xt))),Go=.153*Zt.sample(.67*uo+.72*po)*Pt+.218*jt.sample(po)*co+.067*Qt.sample(po)*Pt,Do=.245*Ft+(.105+.126*co)*(eo-Ft),Oo=(Go+Do*Pt)*ko;It[Ht]=.93*Math.tanh((Po+Oo)*Nt)}}}function*Lt(kt,zt,We){const{sampleRate:Ce,length:et}=kt,ut=We(205),gt=We(77),ht=We(790),bt=We(2140),Ct=We(6),oo=We(29);for(let At=0;At<2;At++){const It=kt.getChannelData(At),so=Math.floor(Ce*(.28+2.17*At));let Vt=0,Zt=0,jt=0,Qt=0,Jt=0,yt=0,io=0,ao=0,eo=0;for(let Ft=0;Ft<et;Ft++){Ft%4096===4095&&(yield);const fo=Ft/Ce,xt=zt[Ft%zt.length],Nt=zt[(Ft+so)%zt.length];Vt+=ht*(xt+.54*Nt-Vt),Zt+=ut*(Vt-Zt),jt+=ut*(Zt-jt),Qt+=gt*(jt-Qt),Jt+=bt*(Nt-Jt),yt+=bt*(Jt-yt),io+=Ct*(Nt-io),ao+=oo*(Nt-ao),eo+=oo*(ao-eo);const Pt=1+.24*Math.tanh(56*io),co=.5+.5*Math.tanh(33*eo),ko=c(fo,0,.43)*(.49+.51*c(fo,.36,3.52))*(1-c(fo,5.52,8.34)),Ht=(jt-Qt)*3.64+(Zt-jt)*.87,ro=(Vt-Zt)*(.16+.35*co)+yt*(.039+.175*co*co);It[Ft]=.93*Math.tanh((Ht+ro)*Pt*ko)}}}function*to(kt,zt,We){const{sampleRate:Ce,length:et}=kt,ut=new Float32Array(et),gt=[[93.1,.253,3.29,.41,1.1],[186.6,.213,2.62,.74,2.3],[222.4,.191,2.18,1.13,.3],[278.8,.084,1.87,1.42,1.8],[373.5,.29,1.75,1.68,4.2],[491.6,.076,1.02,2.35,2.1],[567.2,.13,1.29,2.84,.4],[622.1,.098,1.04,2.94,3.3],[774.7,.166,.96,3.58,1.5],[947.2,.107,.71,4.32,5.1],[1197,.12,.53,6.45,3.3],[1490,.083,.49,7.39,4.4],[1829,.067,.31,11.3,1.1],[2261,.063,.25,13.9,.4],[2837,.049,.17,18.5,2.8],[3424,.033,.082,27.6,1.9],[4322,.021,.058,38.2,.5]];for(const[At,It,so,Vt,Zt]of gt)for(let jt=0;jt<2;jt++){const Qt=2*Math.PI*(At+jt*Vt)/Ce,Jt=Math.exp(-1/(so*Ce)),yt=2*Math.cos(Qt)*Jt,io=Jt*Jt,ao=Math.min(et,Math.ceil(7*so*Ce)),eo=It*(jt?.34:.66);let Ft=eo*Math.sin(Zt),fo=eo*Math.sin(Zt-Qt)/Jt;for(let xt=0;xt<ao;xt++){xt%16384===16383&&(yield),ut[xt]+=Ft;const Nt=yt*Ft-io*fo;fo=Ft,Ft=Nt}}const ht=We(860),bt=We(5100);let Ct=0,oo=0;for(let At=0;At<Ce*.43;At++){At%4096===4095&&(yield);const It=At/Ce;Ct+=bt*(zt[At]-Ct),oo+=ht*(Ct-oo);const so=(Ct-oo)*.85*Math.exp(-It*137)+oo*2.61*Math.exp(-It*39);ut[At]=ut[At]*c(It,0,.014)+so*c(It,0,.0013)}for(let At=0;At<2;At++){const It=kt.getChannelData(At),so=We(2240),Vt=We(1470),[Zt,jt,Qt,Jt,yt,io]=[.037+.019*At,.099-.023*At,.164+.027*At,.307-.063*At,.446+.075*At,.729-.092*At].map(Ft=>Math.round(Ft*Ce));let ao=0,eo=0;for(let Ft=0;Ft<et;Ft++){Ft%8192===8191&&(yield);const fo=.31*(ut[Ft-Zt]||0)+.23*(ut[Ft-jt]||0)+.16*(ut[Ft-Qt]||0),xt=.33*(It[Ft-Jt]||0)+.22*(It[Ft-yt]||0)+.2*(It[Ft-io]||0);ao+=so*(fo-ao),eo+=Vt*(xt-eo),It[Ft]=.94*Math.tanh(1.14*(ut[Ft]+ao+eo))*(1-c(Ft/Ce,7.4,8.8))}}}function*Xt(kt,zt,We){const{sampleRate:Ce,length:et}=kt,ut=new Float32Array(et),gt=[[0,0,0,0],[.039,.16,.25,.16],[.085,.19,.29,.35],[.137,.54,.42,.2],[.179,.52,.38,.31],[.211,1.46,.93,.77],[.262,.35,.22,.31],[.345,.18,.31,.24],[.418,.92,.73,.63],[.575,.52,.42,.36],[.674,.87,.56,.5],[.781,.44,.35,.24],[.862,.55,.68,.36],[1.057,.13,.16,.17],[1.123,1.32,1.28,1.03],[1.19,.14,.23,.31],[1.308,.64,1.18,.77],[1.43,.26,.53,.46],[1.69,.16,.84,.76],[1.85,.18,.44,.36],[2.02,.31,.66,.49],[2.26,.12,.51,.69],[2.46,.12,.54,.78],[2.7,.034,.2,.32],[2.87,.12,.55,.59],[3.05,.11,.9,1.12],[3.21,.06,.61,.83],[3.44,.09,.78,1.46],[3.57,.04,.44,.64],[3.78,.07,.76,1.18],[3.92,.04,.77,1.71],[4.16,.02,.35,.8],[4.31,.03,.4,1.13],[4.57,.02,.25,.48],[4.89,.014,.29,.58],[5.18,0,.12,.27],[5.57,0,0,0]],ht=We(1520),bt=We(488),Ct=We(199),oo=We(105),At=2*Math.PI*821/Ce,It=Math.sin(At)*.48,so=(1-Math.cos(At))*.5/(1+It),Vt=2*Math.cos(At)/(1+It),Zt=(It-1)/(It+1),jt=Math.exp(-1/(Ce*.018));let Qt=0,Jt=0,yt=0,io=0,ao=0,eo=0,Ft=0,fo=0,xt=0,Nt=0,Pt=0,co=0,ko=0;for(let Ht=1;Ht<gt.length;Ht++){const[ro,uo,po,Po]=gt[Ht-1],[Go,Do,Oo,vo]=gt[Ht],bo=1/((Go-ro)*Ce);for(;xt<Go*Ce;xt++){xt%8192===8191&&(yield);const Ro=zt[xt],bn=(xt-ro*Ce)*bo,rn=bn*bn*(3-2*bn);fo*=jt,Math.abs(Ro)>1-29/Ce&&(fo=.27+.67*Math.abs(zt[xt+173]));const Vo=so*(Ro+2*Nt+Pt)+Vt*co+Zt*ko;Pt=Nt,Nt=Ro,ko=co,co=Vo,Qt+=ht*(Vo-Qt),Jt+=ht*(Qt-Jt),yt+=bt*(Jt-yt),io+=bt*(yt-io),ao+=Ct*(io-ao),eo+=Ct*(ao-eo),Ft+=oo*(eo-Ft);const st=(Qt-yt)*2.55*(uo+rn*(Do-uo)),vn=(yt-ao)*2.41*(po+rn*(Oo-po)),gn=(eo-Ft)*3.92*(Po+rn*(vo-Po));ut[xt]=(st+vn)*(.64+fo)+gn*.85}}for(let Ht=0;Ht<2;Ht++){const ro=kt.getChannelData(Ht),uo=[.041+.028*Ht,.158-.043*Ht,.303+.074*Ht,.635-.127*Ht].map(vo=>Math.round(vo*Ce)),po=We(540),Po=We(4900),Go=Math.round(Ce*(.017+Ht*.008));let Do=0,Oo=0;for(let vo=0;vo<et;vo++){vo%8192===8191&&(yield);const bo=.42*(ut[vo-Go]||0)+.48*(ut[vo-uo[0]]||0)+.38*(ut[vo-uo[1]]||0)+.36*(ut[vo-uo[2]]||0)+.29*(ut[vo-uo[3]]||0);Do+=po*(bo-Do),Oo+=Po*(zt[(vo+uo[2])%zt.length]-Oo);const Ro=Math.min(1,vo/(Ce*.08),(et-vo)/(Ce*.63));ro[vo]=.94*Math.tanh(1.17*ut[vo]+Do+.079*Oo*Ro)*Math.min(1,(et-vo)/(Ce*.54))}}}function*Wt(kt,zt,We){const{fireRows:Ce,gateImpact:et,summitTime:ut}=L,gt=kt.sampleRate,ht=kt.getChannelData(0),bt=kt.getChannelData(1);function*Ct(jt,Qt){const Jt=Math.round(gt*jt),yt=Math.round((.19+Qt*.573)*gt),io=Qt/(Ce.length-1),ao=Qt===3?1.22:1.04-.23*io,eo=We(92),Ft=We(460),fo=We(3e3-870*io),xt=.099+.005*(Qt%3),Nt=Math.exp(-1/(gt*.004)),Pt=Math.round(gt*.109),co=Math.round(gt*.224),ko=We(328),Ht=We(2220)-ko;let ro=0,uo=0,po=0,Po=0,Go=0,Do=0,Oo=0,vo=0;for(let bo=0;bo<gt*.92;bo++){bo%8192===8191&&(yield);const Ro=bo/gt,bn=zt[yt+bo],rn=Ro-xt,Vo=Math.min(1,Ro/xt),st=Vo*Vo*Math.exp(-Math.max(0,rn)*13.4),vn=Math.min(1,1.4*Vo)*Math.exp(-Math.max(0,rn)*6.8),gn=Math.exp(-Math.abs(rn)*40)+.45*Math.exp(-Math.abs(rn-.036)*86);ro+=fo*(bn-ro),uo+=Ft*(ro-uo),po+=eo*(uo-po),Po+=eo*(po-Po),Go+=fo*(zt[(yt+bo+Pt)%zt.length]-Go),Do+=fo*(zt[(yt+bo+co)%zt.length]-Do),Oo*=Nt,rn>0&&Math.abs(bn)>1-46/gt&&(Oo=.15+.32*Math.abs(Go));const S=(.085*st+.22*gn+.88*Oo*Math.exp(-Ro*3.5))*Vo;vo+=(ko+Ht*gn)*(ro-vo);const l=Math.sin(2*Math.PI*(Ro*(50-7*io)+8*(1-Math.exp(-11*Ro)))),a=(7.6*Po+.204*l)*vn+1.55*(uo-Po)*st+1.04*(vo-uo)*gn,o=ao*Math.min(1,(.92-Ro)*8);ht[Jt+bo]+=o*(a+Go*S),bt[Jt+bo]+=o*(a+Do*S)}}function*oo(jt,Qt){const Jt=Qt===7,yt=Jt?2.45:1.08,io=Math.round(gt*jt),ao=Math.round(gt*.54*Qt),eo=We(155),Ft=We(740),fo=We(2550),xt=Jt?464:464+(7-Qt)*12;let Nt=0,Pt=0,co=0,ko=0;for(let Ht=0;Ht<gt*yt;Ht++){Ht%8192===8191&&(yield);const ro=Ht/gt,uo=zt[ao+Ht];Nt+=fo*(uo-Nt),Pt+=Ft*(Nt-Pt),co+=eo*(Pt-co),ko+=eo*(co-ko);const po=Math.min(1,ro/(Jt?.16:.088)),Po=Math.exp(-ro*(Jt?1.68:4.85)),Go=.21*Math.sin(ro*xt+2*Math.sin(ro*5))+.076*Math.sin(ro*xt*1.5),Do=(12.8*ko+Go)*po*po*Po,Oo=Math.min(1,ro/.007)*(Math.exp(-ro*29)+.37*Math.exp(-Math.abs(ro-.056)*88)),vo=(.97*Pt+.13*(Nt-Pt)+.28*Math.sin(ro*xt*1.88)+3.18*co)*Oo,bo=(Pt-co)*.34*po*Po,Ro=((Jt?.84:.76)*Do+(Jt?.54:.87)*vo+bo)*Math.min(1,(yt-ro)*8);ht[io+Ht]+=Ro,bt[io+Ht]+=Ro}}for(const[jt,Qt]of Ce.entries())yield*Ct(Qt.time,jt),Qt.gate&&(yield*oo(Qt.time+et,Qt.gate));yield*oo(ut,7);const At=Math.round(gt*.129),It=Math.round(gt*.193),so=We(890);let Vt=0,Zt=0;for(let jt=0;jt<kt.length;jt++){jt%8192===8191&&(yield),Vt+=so*((bt[jt-At]||0)-Vt),Zt+=so*((ht[jt-It]||0)-Zt);const Qt=.93*Math.min(1,(kt.length-jt)/(gt*.42));ht[jt]=Qt*Math.tanh(1.24*ht[jt]+.38*Vt),bt[jt]=Qt*Math.tanh(1.24*bt[jt]+.41*Zt)}}function*pt(kt,zt,We){const{sampleRate:Ce,length:et}=kt,ut=We(38),gt=We(207),ht=We(3150),bt=We(1020);for(let Ct=0;Ct<2;Ct++){const oo=kt.getChannelData(Ct),At=Math.floor(Ce*(.44+2.37*Ct));let It=0,so=0,Vt=0,Zt=0,jt=0,Qt=0;for(let Jt=0;Jt<et;Jt++){Jt%8192===8191&&(yield);const yt=Jt/Ce,io=zt[Jt%zt.length],ao=zt[(Jt+At)%zt.length];It+=gt*(io-It),so+=gt*(It-so),Vt+=ut*(so-Vt),Zt+=ht*(ao-Zt),jt+=ht*(Zt-jt),Qt+=bt*(jt-Qt);const eo=yt-Ct*.34,Ft=.93*Math.exp(-((eo-2.1)**2)*1.04)+.79*Math.exp(-((eo-4.34)**2)*1.62)+.43*Math.exp(-((eo-5.68)**2)*2.3),fo=Math.min(1,yt/1.64),xt=Math.min(1,(et-Jt)/(Ce*2.7)),Nt=fo*xt*(.35+.65*Ft),Pt=(so-Vt)*(5.42+.57*Math.sin(3.4*yt))+(Qt-so)*(.76+.15*Math.sin(eo*3.72));oo[Jt]=.89*Math.tanh(Nt*(Pt+(jt-Qt)*(.095+.165*Ft)))}}}}function A(){if(!Io)return;const{source:g,gain:P}=Io,L=t.currentTime;P.gain.setTargetAtTime(1e-5,L,.012),g.stop(L+.065),Io=null}function ae(g,P){if(g.sounded)return;const L=g.id!==11?g.id:g.pondOnly?"pondWake":g.target===0?"pondClose":11,U=wo.get(L);if(!U)return;g.sounded=!0,A();const K=g.id===4||g.id===8,p=t.createBufferSource(),he=t.createGain(),Y=t.createStereoPanner?.();p.buffer=U,p.playbackRate.value=K?.98+.04*Math.random():1,he.gain.value=g.id===11?g.pondOnly?1.7:1.16:.96,p.connect(he),Y?(Y.pan.value=g.id===7||g.id===11||g.id===12?0:Math.max(-.42,Math.min(.42,g.x*2/P-1)),he.connect(Y).connect(xe())):he.connect(xe()),Io={id:g.id,source:p,gain:he,pan:Y},p.onended=()=>{p.disconnect(),he.disconnect(),Y?.disconnect(),Io?.source===p&&(Io=null)};const ke=Math.max(0,(performance.now()-g.start)/1e3),te=g.id===4?g.impact+.08:0;p.start(t.currentTime+Math.max(0,te-ke),Math.max(0,ke-te))}let ee;function De(){if(ee){for(const g of ee.voices)g?.stop();ee=null}}function pe(g){const{id:P,age:L,dx:U,raising:K}=g;if(ee?.event!==g){if(g.sounded)return;De(),ee={event:g,started:new Set,voices:[]},g.sounded=!0}const p=ee,he=t.currentTime,Y=atlasField.turn();for(let ke=0;ke<atlasShore.count(P);ke++){const te=p.voices[ke];if(te){te.move(L,he,Y,U);continue}if(p.started.has(ke))continue;const c=Wo.get(P)?.[ke];!c||L>=c.duration||(p.started.add(ke),p.voices[ke]=atlasShore.voice(t,xe(),c,P,ke,L,he,Y,U,K,()=>{p.voices[ke]=null}))}}function Me(g,P,L=!1){const U=t&&fe&&!C&&!re&&!document.hidden&&ze();if(!g||!U){if(g&&(g.sounded=!0),De(),L&&U&&Io?.id===9||A(),Xo){const{source:Dt,level:it}=Xo,Lt=t.currentTime;it.gain.cancelScheduledValues(Lt),it.gain.setTargetAtTime(1e-5,Lt,.012),Dt.stop(Lt+.075),Xo=null}return}if(t.state!=="running"){nn();return}const{id:K,x:p,dx:he,dy:Y,age:ke,power:te}=g;if(!g.sounded&&zo?.id!==K&&Jo(),atlasShore.count(K))return pe(g);if(ee&&De(),ae(g,P),K===9||K===11||K===12)return;if(K===1||K===6){Io?.pan?.pan.setTargetAtTime(.4*he,t.currentTime,.105);return}const[c,$e,Xe]=xn[K],mt=t.currentTime;if(!Xo){const Dt=t.createBufferSource(),it=t.createBiquadFilter(),Lt=t.createGain(),to=t.createStereoPanner?.();it.type="bandpass",it.Q.value=$e,it.frequency.value=c,Dt.buffer=Ie,Dt.loop=!0,Lt.gain.value=1e-5,Dt.connect(it).connect(Lt),to?Lt.connect(to).connect(xe()):Lt.connect(xe()),Dt.onended=()=>{Dt.disconnect(),it.disconnect(),Lt.disconnect(),to?.disconnect()},Dt.start(mt,K*.45),Xo={source:Dt,filter:it,level:Lt,pan:to}}const Et=K===8?.78+.17*Math.sin(2.45*ke)+.24*Math.abs(he):.67+.33*Math.exp(-ke*2.7)+.2*Math.abs(he);K===8&&Io?.pan?.pan.setTargetAtTime(.47*he,mt,.115),Xo.pan?.pan.setTargetAtTime(Math.max(-.94,Math.min(.94,p*2/P-1)),mt,.045),Xo.filter.frequency.setTargetAtTime(c*(1-.28*Y+.19*he),mt,.054),Xo.level.gain.setTargetAtTime(Math.max(1e-5,Xe*te*Et),mt,.034)}function Je(g,P,L=!1){if(!(!fe||!t||C||nt||Kt||document.hidden||re||!ze())&&!(document.body.dataset.mode!=="orbit"||Math.hypot(g,P)<3)){if(t.state!=="running"){nn();return}if(!M?.alive()){if(L)return;M=globeRotation(t,Ie,xe())}M.move(g,P,L)}}for(const g of vt)g.onclick=()=>{const P=g.id==="title-audio";me=P?!me:fe;try{sessionStorage.setItem("yx-audio-muted",me?"1":"0")}catch{}try{localStorage.setItem("yx-audio-muted",me?"1":"0")}catch{}ln(!me),fe&&!P&&Oe("toggle")};document.addEventListener("visibilitychange",()=>{document.hidden&&V(),$o(),t&&(document.hidden?(Ut?.element?.pause(),ge?.element.pause(),t.suspend().catch(()=>{})):Qo())}),window.addEventListener("pagehide",()=>{V(),No(),t?.suspend().catch(()=>{})}),window.addEventListener("pageshow",Qo),window.addEventListener("online",Qo);function at(){!fe&&!me&&(Kt||document.body.dataset.mode==="orbit")?rt():nn(),Ut?.resume?.(),!Kt&&!nt&&fe&&Qe()&&ge?.resume()}return document.addEventListener("pointerup",at,!0),document.addEventListener("keydown",at,!0),{enable:ln,beginTitle:ct,enter:rt,drawMeter:no,fly:mn,cue:Oe,dive:ne,arrive:ce,travel:Ze,motion:se,detail:Me,drag:Je,ambience:un,labels:Eo,camera:atlasField.camera,hush(g){C=g,g&&Me(null),Ut?.hush?.(g),$o()}}})();(()=>{const t=e=>document.getElementById(e),j=document.body,le=atlasWorks,Ue=t("landing"),Ie=()=>!!le[se]?.landing&&AtlasLandmarks.has(le[se].id),H=()=>R.classList.contains("open"),W=typeof AtlasMotion<"u",k=W?AtlasMotion.create(t("lightbox"),t("viewer")):null,{sin:fe,cos:nt,PI:C,min:me,max:rt,abs:ct,sqrt:m,exp:I,log:T,hypot:Ne}=Math,M=(e,d=0,h=1)=>rt(d,me(h,e)),b=(e,d,h)=>e+(d-e)*h,xe=(e,d,h)=>I(b(T(e),T(d),h)),$=e=>e*e*e*(10+e*(-15+6*e)),re=(e,d,h)=>$(M((e-d)/(h-d))),X=e=>((e+180)%360+360)%360-180,ze=(e,d=le.length)=>(e+d)%d,ve=e=>String(e).padStart(2,"0"),Ve=document.documentElement.dataset.mobile==="true",qe=e=>"images/"+(W||Ve?"plate-":"work-")+e+".webp",Ke=(e,d)=>!Ve&&e.hd?"images/work-"+e.frames[d]+(e.hd[d][0]>16383?".jpg":".webp"):qe(e.frames[d]),x=(e,d)=>G?d:e,Te=t("catalog"),O=t("viewer"),Be=t("menu"),R=t("detail"),q=t("stage"),u=t("pins"),D=t("landmark");if(!("inert"in HTMLElement.prototype))for(const e of[u,R,Te,Ue,t("intro"),t("mast"),t("controls")])Object.defineProperty(e,"inert",{get(){return this.hasAttribute("inert")},set(d){this.toggleAttribute("inert",!!d)}});const Z=.72,de=5.4,ye=.1;let Ge=-1;const v=e=>{try{return sessionStorage.getItem(e)}catch{return null}};function Re(e,d){try{sessionStorage.setItem(e,d)}catch{}}const be=new URLSearchParams(location.search).get("lang");let G=+((/^(zh|en)$/.test(be)?be:v("yx-lang"))==="en"),B=v("yx-still")!==null?v("yx-still")==="1":matchMedia("(prefers-reduced-motion: reduce)").matches;atlasSound.motion(B);let V="intro",se=-1,Oe=0,ne=-1,ce=null;function Ze(e){ce=e,t("begin-trip").setAttribute("aria-busy","true"),t("begin-trip").querySelector("span").textContent=x("正在准备地球","Preparing Earth")}let we,Ee,N,ge=!1,Pe,lt=0,Ae=0,ue=!1,Ye=0,Fe=null;const Le={13:[-9,23,.078],12:[-7,20,.073],4:[27,25,.082],8:[30,25,.08],7:[42,26,.1],5:[-30,25,.078],1:[-12,26,.09],6:[39,24,.078],9:[38,24,.077],10:[32,26,.085],11:[12,24,.082]},je={lon:78,lat:23,zoom:1.02,side:0,focus:0,air:0,dive:0,shot:null},Qe={...je,lon:101,lat:23.5,zoom:1.045,air:.91},_={...Qe};let vt={...je};const ft={x:0,y:0},St={x:0,y:0};let Mt={turn:0,pitch:0,distance:1};const ie={exhibition:W&&AtlasMotion.exhibition,width:1,height:1,pixelRatio:1,age:0,mouseX:0,mouseY:0},no=AtlasDiscovery.create(t("discovery"),t("forecast"),ie,atlasSound),wt={},Ot=[],_t=[],Gt=[],qt=le.flatMap((e,d)=>e.frames.map((h,E)=>({i:d,n:E,key:h}))),Kt=()=>/^#(booking|about|archive|works)$/.test(location.hash);function Ut(){location.replace("portfolio.html"+location.search+location.hash)}if(Kt()){Ut();return}const jo=AtlasJourney.create(t("journey"),le),xo=t("farewell"),Eo=matchMedia("(prefers-reduced-motion: reduce)");let tn=v("yx-still")!==null,To,Bo;const Zo={"14055-01":0,"14055-02":1,"14057-01":0,"14057-02":1};function So(e){const d=Zo[e]??.5;To.target!==d&&(To.from=To.accent??d,To.target=d,To.change=ie.age,B&&(To.from=d),To.accent=To.from)}function qo(e){const d=ie.climate;Bo=d&&!B&&!O.open?{last:d,start:performance.now(),ms:e*1e3}:null,To=null}function cn(e,d){if((B||xo.open||!Ee)&&(Bo=null),Bo){const ot=(d-Bo.start)/Bo.ms;if(ot<1){const{last:Tt}=Bo;return AtlasJourney.locate(e,Tt,Tt.weight*(1-$(M(ot))))}Bo=null}if(!To||V!=="detail")return null;const h=To,E=Ee?.kind==="visit",J=E?(d-Ee.start)/Ee.duration:1,Se=re(J,h.delay,1);return!E&&h.arrived==null&&(h.arrived=ie.age),B&&(h.quiet=!0,h.from=h.target),h.accent=b(h.from,h.target,re(ie.age-h.change,0,.85)),h.power=h.quiet?.35:1-.65*re(ie.age-(h.arrived??ie.age),0,1.8),h.still=B,Se>0?AtlasJourney.locate(e,h,Se):null}t("catalog-count").textContent="01 — "+ve(le.length),t("folio-count").textContent=ve(le.length);function _o(){ie.width=q.clientWidth,ie.height=q.clientHeight;const e=ie.width,d=ie.height;ie.pixelRatio=me(devicePixelRatio||1,2.5,m(84e5/(e*d))),wt.bottom=R.offsetWidth>=e-1,wt.panel=wt.bottom?R.offsetHeight:R.offsetWidth,wt.openWidth=e-(wt.bottom||Ie()?0:R.offsetWidth),wt.openHeight=d-(wt.bottom&&!Ie()?R.offsetHeight:0);const h=me(d*.17,rt(t("mast").offsetTop+t("brand").offsetHeight+rt(12,d*.012),d-document.querySelector(".dock").offsetTop+9));wt.base=me(e*.454,d*.415,(d*.5-h)/Qe.zoom),N=null,wt.focus=rt(wt.openWidth,wt.openHeight)*4.42/wt.base,V==="detail"&&(Ee?Ee.to.zoom=wt.focus:_.zoom=wt.focus),r(),O.open&&l()}const Fo=t("site-options"),Lo=t("site-more"),Mo=()=>j.classList.contains("site-visible"),Co=()=>V==="detail"&&Ie()&&!H()&&!O.open&&!Ue.inert&&Ue.classList.contains("arrived")&&!Fo.open;function on(){const e=t("orbit-help");clearTimeout(e.timer),e.hidden=!0}function Yo(){on(),Fo.open&&Fo.close(),Lo.setAttribute("aria-expanded","false"),Mo()&&Ue.contains(document.activeElement)&&Ue.focus({preventScroll:!0}),j.classList.remove("site-visible")}function $o(){Co()&&(on(),j.classList.add("site-visible"))}function nn(){Mo()?Yo():$o()}Lo.onclick=()=>{!Co()||!Mo()||(Lo.setAttribute("aria-expanded","true"),Fo.showModal())},Fo.addEventListener("click",e=>{if(e.target===Fo){const d=Fo.getBoundingClientRect();(e.clientX<d.left||e.clientX>d.right||e.clientY<d.top||e.clientY>d.bottom)&&Fo.close()}else e.target.closest("button")&&Fo.close()}),Fo.addEventListener("close",()=>{Fo.open||Lo.setAttribute("aria-expanded","false")}),document.addEventListener("visibilitychange",()=>{document.hidden&&Yo()}),window.addEventListener("pagehide",Yo);function Qo(){t("orbit-help").hidden||(t("orbit-help").hidden=!0),v("yx-orbited")||Re("yx-orbited","1"),t("reset-site").hidden=ct(Mt.turn)<.1&&ct(Mt.pitch)<.1&&ct(Mt.distance-1)<.001}function ln(){Object.assign(Mt,{turn:0,pitch:0,distance:1}),St.x=St.y=ie.mouseX=ie.mouseY=0,Qo(),Ue.focus({preventScroll:!0})}t("reset-site").onclick=ln;const un={8:[8,58,34],4:[28,97,17],5:[20,95,19],7:[26,91,21],1:[22,88,18],6:[22,84,22],9:[23,88,18],10:[27,90,19]};function mn(e,d){const[h,E,J]=un[e]||[25,90,18],Se=re(ct(d.turn),h,E),ot=b(8,J,Se);return rt(ot,(e===13?20.3:e===12?16.1:e===10?22.4:e===11?17.6:e===5?15.4:11.44)+d.pitch)}const Xo={4:.152,8:.153,7:.136,5:.142,1:.137,6:.161,9:.172,10:.174,11:.152},xn={7:.926,6:1.039,4:.97,8:.956,5:.949,1:1.021,9:1.04,10:1.016};function Wo(){let e=b(ie.width,wt.openWidth,_.side)/2,d=b(ie.height,wt.openHeight,_.side)/2;if(Ee&&_.side>0&&_.side<1&&!B){const J=R.getBoundingClientRect();wt.bottom?d=me(ie.height,J.top)/2:e=me(ie.width,J.left)/2}const h={..._,x:e,y:d,frameX:e,frameY:d,r:Mn()*_.zoom,d:1+12/(1+_.zoom)};if(xo.open){const J=ie.width<=760&&ie.height>540,Se=J?ie.width:ie.width-me(ie.width*.48,470),ot=J?ie.height*.36:ie.height;h.x=h.frameX=Se/2,h.y=h.frameY=ot/2,h.r=me(h.r,me(Se,ot)*.46)}const E=_.shot?.model?rt((xn[_.shot.id]??1)*(ie.height<560?1.09:1),.726*ie.height/ie.width):1;if(_.shot?.model){const J=re(_.focus,.24,.99),Se=(Xo[_.shot.id]??.15)/(E*_.shot.orbit.distance),ot=ie.width<ie.height?.008:ie.height<560?-.018:-.065,Tt=we?.renderer==="webgl2"?b(ot,-Se,2/3)+.097*re(_.shot.orbit.pitch,8,50):.07;h.frameY=h.y=d-ie.height*Tt*J;const Bt=(Le[_.shot.id]?.[0]??0)+_.shot.orbit.turn;h.heading=Bt+(B?0:J*(ie.mouseX*10+1.6*fe(ie.age*.21)))}if(_.focus>0&&_.shot&&we?.renderer==="webgl2"){const{id:J,altitude:Se}=_.shot,[ot,Tt,Bt]=Le[J]||[0,26,.09],go=_.focus,lo=b(ie.height,wt.openHeight,re(go,.05,.93)),ho=xe(h.r*m(h.d**2-1),lo/(2*Math.tan(23*C/180)),go),Ln=_.shot.model,sn=Ln?mn(J,_.shot.orbit):Tt,En=Ln?Bt*E*_.shot.orbit.distance:Bt;AtlasPlanet.aim(h,{bearing:(Ln?h.heading:ot)*re(go,.015,.94),depression:90-(90-sn)*re(go,.18,.985),range:xe(h.d-1,En,go),lens:ho,altitude:Se})}return h}function wo(e=16e3){Ae=performance.now()+e,ft.x=ft.y=0}function zo(e,d,h,E=0){wo(),N=null;const J={..._},Se={...e};Se.lon=J.lon+X(Se.lon-J.lon),Ee={from:J,to:Se,duration:d,kind:h,pull:E,start:performance.now()},h!=="intro"&&(ie.dawn=0),B&&Io(1)}function Io(e){const{from:d,to:h,kind:E,pull:J}=Ee;let Se=$(e),ot=Se,Tt=Se,Bt=0;E==="intro"&&(ie.dawn=1-re(e,0,.76)),E==="visit"?(Se=re(e,J?.24:0,J?.66:.55),ot=re(e,J?.45:.19,1),Tt=re(e,.77,1),Bt=fe(C*re(e,J?.45:.18,.86))**2,e>=.785&&e<.86&&Ie()&&!j.classList.contains("in-realm")&&j.classList.add("in-realm"),e>=(Ie()?.86:.77)&&We()):E==="back"?(Se=re(e,.45,1),ot=re(e,0,.81),Tt=re(e,0,.41),Bt=fe(C*re(e,.11,.83))**2):E==="enter"&&(Se=re(e,.01,1),ot=re(e,0,1),Bt=fe(e*C)**2*.4),_.lat=b(d.lat,h.lat,Se),_.lon=b(d.lon,h.lon,Se),_.zoom=xe(J&&E==="visit"?xe(d.zoom,J,re(e,0,.36)):d.zoom,h.zoom,ot),E==="enter"&&(_.zoom*=1+.09*fe(e*C)**2),_.focus=E==="visit"&&J?b(d.focus,0,re(e,0,.35))+ot:b(d.focus,h.focus,ot),_.shot=E==="visit"&&(!J||e>=.4)?h.shot:d.shot,_.side=b(d.side,h.side,Tt),_.air=b(d.air,h.air,E==="enter"?re(e,0,.72):ot),_.dive=b(d.dive,0,re(e,0,.36))+(_.shot?.model?.06:.86)*Bt,e>=1&&(Object.assign(_,h,{lon:X(h.lon)}),Ee=null,E==="visit"&&(We(),Po()),E==="back"&&we.local(null),E==="enter"&&(Ae=performance.now()+4400),(E==="intro"||E==="home")&&(Ae=0),B&&Bn(performance.now(),!1))}function No(e){V=j.dataset.mode=e,e==="intro"&&Pn(),to(),Fe=null,t("intro").inert=e!=="intro",t("entrance").hidden=e!=="intro",t("mast").inert=e==="detail",t("controls").inert=e!=="orbit",u.inert=e==="intro"||Ge<ye,R.inert=!0,R.classList.remove("open"),et(!1),ut(),e!=="orbit"&&Je(),e!=="detail"&&(qo(.72),atlasSound.ambience(""),j.removeAttribute("data-weather")),Jo()}function Jo(){const e=x("回到开场","Return to introduction");t("brand").setAttribute("aria-label",t("brand").title="万界之间 · "+e)}function Mn(){const e=me(ie.width*.435,ie.height*.402);return b(wt.base,e,(1-re(_.air,0,Qe.air))*(1-re(_.focus,0,.4)))}const n=t("quick"),A=t("menu-open"),ae=(navigator.deviceMemory||4)<4||(navigator.hardwareConcurrency||6)<=4;let ee,De,pe=null;function Me(){if(!v("yx-star-guide-241")){try{if(localStorage.getItem("yx-star-guide-241"))return}catch{}Re("yx-star-guide-241","1");try{localStorage.setItem("yx-star-guide-241","1")}catch{}t("hint").classList.add("active"),Pe=setTimeout(Je,4e3)}}function Je(){clearTimeout(Pe),t("hint").classList.remove("active")}function at(){clearTimeout(De),pe=null}function g(){clearTimeout(ee),n.classList.contains("shown")&&!ge&&(ee=setTimeout(()=>{document.activeElement.matches(":focus-visible")&&(n.contains(document.activeElement)||L.includes(document.activeElement))||P(!1)},3e3))}function P(e,d=!1){at(),e&&Je(),j.classList.toggle("orbit-tools",V==="orbit"&&e&&!d),p(e,d),n.setAttribute("aria-hidden",String(!e)),n.toggleAttribute("inert",!e),t("reset").hidden=d||!e&&n.classList.contains("listing"),t("catalog-toggle").setAttribute("aria-label",x("关闭目录","Close works")),!e&&n.contains(document.activeElement)&&document.activeElement.blur(),g()}const L=[A,t("earth-index"),t("sound"),t("orbit-screen")];for(const e of[n,...L]){e.addEventListener("pointerdown",()=>clearTimeout(ee));for(const d of["pointerup","pointercancel","focusout"])e.addEventListener(d,g)}function U(e){const d=e.clientX,h=e.clientY,E=e.timeStamp,J=pe;if(at(),!(Be.open||Pt.open||ge||Ee?.kind==="back")){if(!AtlasPlanet.unproject(Wo(),d,h)){P(!n.classList.contains("shown"));return}if(J&&Q.time-J.now<325&&Ne(d-J.x,h-J.y)<30){P(!1);const Se=_.zoom>je.zoom*1.18?je.zoom:je.zoom*2.1;_e(Se/_.zoom,d,h),atlasSound.cue("zoom");return}pe={x:d,y:h,now:E},De=setTimeout(()=>{pe=null,V==="orbit"&&!Be.open&&!Pt.open&&!ge&&!F.size&&P(!n.classList.contains("shown"))},325)}}document.addEventListener("pointerdown",e=>{V==="orbit"&&(Je(),(!q.contains(e.target)||e.target.closest(".pin"))&&at())},!0),q.addEventListener("pointercancel",at),window.addEventListener("blur",()=>{at(),ge||P(!1)});let K;function p(e,d){const h=n.classList.contains("shown");if(clearTimeout(K),u.classList.toggle("beneath",d),d&&ut(),e)n.classList.toggle("from-pill",d&&h&&!n.classList.contains("listing")),n.classList.toggle("listing",d),n.classList.add("shown");else if(n.classList.remove("shown","from-pill"),n.classList.contains("listing")){const E=()=>{n.classList.remove("listing"),t("reset").hidden=!1};B||V!=="orbit"?E():K=setTimeout(E,190)}}const he=new WeakMap;function Y(e,d){if(he.get(e)?.cancel(),!e.animate||B||ae||!d||!e.isConnected)return;const E=e.offsetHeight;if(!E||d===E)return;const J=e.animate([{height:d+"px"},{height:E+"px"}],{duration:260,easing:"cubic-bezier(.19,.77,.22,1)"});he.set(e,J)}Be.addEventListener("click",e=>{const d=e.target.closest("summary");if(!d||B||e.defaultPrevented)return;const h=d.parentElement;if(h.tagName!=="DETAILS")return;e.preventDefault();const E=Be.offsetHeight;h.open=!h.open,Y(Be,E),h.open&&requestAnimationFrame(()=>{const J=d.getBoundingClientRect(),Se=Be.getBoundingClientRect();J.bottom>Se.bottom-92&&Be.scrollBy({top:J.top-Se.top-12,behavior:"smooth"})})});const ke=Be.close.bind(Be);let te=null,c;Be.close=function(e){if(Be.open&&!te&&atlasSound.cue("fold","panel"),!Be.open||B||!Be.animate||document.hidden){ke(e);return}if(te)return;A.setAttribute("aria-expanded","false"),te=Be.animate([{opacity:1,transform:"scale(1)"},{opacity:0,transform:"translateY(-5px)"}],{duration:148,easing:"cubic-bezier(.35,0,.75,.25)"}),Be.classList.add("folding");const d=te,h=()=>{te===d&&(clearTimeout(c),te=null,Be.open&&ke(e))};d.onfinish=h,c=setTimeout(h,175)},Be.addEventListener("close",()=>{clearTimeout(c),te?.cancel(),te=null,he.get(Be)?.cancel()}),Be.addEventListener("cancel",e=>{e.preventDefault(),Be.close()});function $e(e){const d=Be.open?Be.offsetHeight:0;t("main-menu").hidden=e,t("more-menu").hidden=!e,t("menu-more").setAttribute("aria-expanded",String(e)),Be.scrollTop=0,Be.open&&(Y(Be,d),t(e?"menu-back":"menu-more").focus({preventScroll:!0}))}t("menu-more").onclick=()=>$e(!0),t("menu-back").onclick=()=>$e(!1),t("menu-lang").onclick=()=>t("lang").click(),A.onclick=()=>{Be.open||xo.open||V==="detail"||O.open||F.size||j.classList.contains("loading")||(et(!1),ut(),Je(),wo(),N=null,t("menu-home").hidden=V==="intro",t("menu-world").hidden=V!=="intro",$e(!1),A.setAttribute("aria-expanded","true"),Be.showModal(),atlasSound.cue("open","panel"),Be.classList.remove("folding"),Be.scrollTop=0)},Be.onclose=()=>{if(!Be.open){A.setAttribute("aria-expanded","false"),Be.classList.remove("folding");for(const e of Be.querySelectorAll("details[open]"))e.open=!1;$e(!1)}},Be.addEventListener("click",e=>{if(e.target!==Be)return;const d=Be.getBoundingClientRect();(e.clientX<d.left||e.clientX>d.right||e.clientY<d.top||e.clientY>d.bottom)&&Be.close()});let Xe=location.hash;function mt(e,d=!1){if(location.hash===e)return;const h=location.pathname+location.search+e;d?history.replaceState({atlas:!0,from:history.state?.from},"",h):history.pushState({atlas:!0,from:location.hash},"",h),Xe=location.hash}function Et(e){return location.hash===e?!1:history.state?.atlas&&history.state.from===e?(history.back(),!0):(mt(e,!0),!1)}function Dt(e=!0){e&&Et("")||(se=-1,No("intro"),we.local(null),zo(Qe,1450,"home"),atlasSound.fly(!1),B||t("heading").getAnimations({subtree:!0}).forEach(d=>{d.currentTime=0}))}function it({instant:e=!1,record:d=!0}={}){if(!we)return Ze(-1);d&&mt("#earth",V!=="intro");const h=V==="intro";h&&!e&&atlasSound.enter(),se=-1,No("orbit"),Ye=performance.now()+(h&&!e&&!B?490:-1200),h&&!e&&P(!0),h&&!ue&&Me(),ue=!0,e?(Ee=null,ie.dawn=0,Object.assign(_,je),wo(4900)):(zo(je,h?2130:1360,h?"enter":"reset"),atlasSound.fly(),atlasSound.travel(h?"enter":"reset"))}function Lt(e,d=!0){if(!le[e])return;if(!we)return Ze(e);const h=le[e],E=V==="detail";navigator.userActivation?.isActive&&atlasSound.enter(),d&&mt("#work/"+ve(h.id),E);const J=Ee?.kind==="back";!E&&!J&&(vt=V==="intro"?{...je}:{..._,air:0,focus:0,side:0,dive:0,shot:null});const Se=ct(X(h.lon-_.lon))>68||ct(h.lat-_.lat)>57,ot=E||J&&_.focus>0||_.zoom>1.7&&Se?me(Se?.9:1.24,me(wt.openHeight,wt.openWidth)*.49/wt.base):0,Tt=E&&R.classList.contains("open");E||No("detail"),se=e,ro=!O.open,no.reset(),t("reset-site").hidden=t("orbit-help").hidden=!0,Oe=0,to(),Ie()&&(R.classList.remove("open"),R.inert=!0,Mt={turn:0,pitch:0,distance:1}),E&&Ie()!==!!_.shot?.model&&(R.classList.remove("open"),R.inert=!0),wt.openWidth=ie.width-(Ie()||wt.bottom?0:R.offsetWidth),wt.openHeight=ie.height-(Ie()||!wt.bottom?0:R.offsetHeight),wt.focus=rt(wt.openWidth,wt.openHeight)*4.42/wt.base;const Bt=AtlasJourney.mood(h),go={id:h.id,altitude:h.altitude??we.altitude(h.id),type:Bt.type,tint:Bt.tint,model:Ie(),start:performance.now(),wait:ot?1370:1080,instant:O.open||B,orbit:Mt};qo(.36),To={...Bt,lat:h.lat,lon:h.lon,delay:ot?.55:.42,quiet:B||O.open},j.dataset.weather=Bt.kind,j.style.setProperty("--scene-rgb",Bt.rgb.join(" "));const lo=O.open?500:2400;B?(atlasSound.ambience(Bt.kind,h.id),atlasSound.cue("pick","point")):(atlasSound.fly(!0,Bt.kind,lo/1e3,h.id),O.open||atlasSound.dive(h.id)),we.request(go.model?h.id:null),we.local(h),et(!1),ut(),Vo(Tt),Tt||R.classList.remove("open"),!B&&!E&&!O.open&&(Ot[e].classList.remove("pulse"),Ot[e].offsetWidth,Ot[e].classList.add("pulse")),zo({...je,lon:h.lon,lat:h.lat,zoom:wt.focus,side:1,focus:1,shot:go},lo,"visit",ot)}function to(){Yo(),Ue.inert=!0,Ue.classList.remove("arrived"),j.classList.remove("in-realm"),D.hidden=!0,D.setAttribute("aria-expanded","false"),Xt=!1}let Xt=!1,Wt=Ue;R.addEventListener("transitionend",e=>{e.target===R&&e.propertyName==="transform"&&(Xt=!1)});function pt(e,d=Ue){!Ie()||V!=="detail"||O.open||e===H()||!Ue.classList.contains("arrived")||(e&&(no.reset(),Wt=d,Yo()),atlasSound.cue(e?"read":"put","panel"),Ue.inert=e,R.inert=!e,Xt=!B,R.classList.toggle("open",e),D.hidden=e,D.setAttribute("aria-expanded",String(e)),t("orbit-help").hidden=!0,e&&(Ee||(ro=!0,Po()),Vo(),Ht()),B&&Bn(performance.now(),!1),(e?R:Wt).focus({preventScroll:!0}))}function kt(e){const d=h=>{const E=[];for(const J of h){for(;E.length>=2;){const Se=E[E.length-2],ot=E[E.length-1];if((ot.x-Se.x)*(J.y-Se.y)>(ot.y-Se.y)*(J.x-Se.x))break;E.pop()}E.push(J)}return E.pop(),E};return e.sort((h,E)=>h.x-E.x||h.y-E.y),d(e).concat(d(e.reverse()))}function zt(e){const d=ie.models.find(Ko=>Ko.id===le[se].id);if(!d)return;const h=AtlasLandmarks.projectSite(e,ie,d);if(!h.length)return;const E=h.map(Ko=>Ko.x),J=h.map(Ko=>Ko.y);let Se=me(...E),ot=me(...J),Tt=rt(...E)-Se,Bt=rt(...J)-ot;const go=H();let lo=go?1:0;if(Xt&&!B){const Ko=R.getBoundingClientRect();lo=M((wt.bottom?ie.height-Ko.top:ie.width-Ko.left)/wt.panel)}if(lo>0){const Ko=ie.width-(wt.bottom?0:wt.panel),ei=ie.height-(wt.bottom?wt.panel:0),li=d.id===6?.84:.74,fi=me(1.2,Ko*li/Tt,ei*.65/Bt),pn=b(1,fi,lo),ti=b(Se+Tt/2,Ko*.5,lo),oi=b(ot+Bt/2,ei*.47,lo),Gn=ti-(Se+Tt/2)*pn,Kn=oi-(ot+Bt/2)*pn;if(e.x=e.frameX=e.x*pn+Gn,e.y=e.frameY=e.y*pn+Kn,e.view?e.view.lens*=pn:e.r*=pn,d.x=d.x*pn+Gn,d.y=d.y*pn+Kn,d.framing=pn,go)return;for(const On of h)On.x=On.x*pn+Gn,On.y=On.y*pn+Kn;Tt*=pn,Bt*=pn,Se=ti-Tt/2,ot=oi-Bt/2}if(go)return;const ho=wn.matches?9:4,Ln=kt(h).map(Ko=>Math.round((Ko.x-Se)*(1+2*ho/Tt))+"px "+Math.round((Ko.y-ot)*(1+2*ho/Bt))+"px"),sn=[Math.round(Se-ho),Math.round(ot-ho),Math.round(Tt),Math.round(Bt),ho,...Ln].join(";");if(!D.hidden&&D.placement===sn)return;D.placement=sn;const En=D.style;En.width=Math.round(Tt+2*ho)+"px",En.height=Math.round(Bt+2*ho)+"px",En.transform="translate("+Math.round(Se-ho)+"px,"+Math.round(ot-ho)+"px)",En.clipPath="polygon("+Ln.join(",")+")",D.hidden=!1}function We(){if(!(V!=="detail"||H())){if(Ie()){if(Ue.classList.contains("arrived"))return;j.classList.add("in-realm"),Ue.classList.add("arrived"),atlasSound.arrive(le[se].id),Ue.inert=!1,Po(),O.open||(Ue.tabIndex=-1,Ue.focus({preventScroll:!0}));return}R.classList.add("open"),atlasSound.arrive(le[se].id),R.inert=!1,Ht(),O.open||R.focus({preventScroll:!0})}}function Ce(e=!0){if(V!=="detail"||e&&Et("#earth"))return;const d=se;se=-1,No("orbit"),Ye=performance.now()-1400,we.request(null),atlasSound.fly(!1,"",1.42),atlasSound.travel("lift"),zo(vt,1420,"back"),(document.activeElement===j||R.contains(document.activeElement)||Ue.contains(document.activeElement))&&t("menu-open").focus({preventScroll:!0}),B&&Ot[d].classList.contains("on")&&Ot[d].focus({preventScroll:!0})}function et(e,d=null){if(!(e&&V!=="orbit")&&(e&&(d||Te.dataset.group)&&(Te.dataset.group=d?"nearby":"",Gt.forEach((h,E)=>{h.hidden=!!d&&!d.has(E)}),Te.querySelector(".catalog-head span").textContent=d?x("此处作品","Works here"):x("作品目录","Works"),t("catalog-count").textContent=d?ve(d.size):"01 — "+ve(le.length)),ge!==e&&V==="orbit"&&atlasSound.cue(e?"open":"fold"),!e&&ge&&ut(),ge=e,P(e,e),Te.inert=!e,Te.classList.toggle("open",e),t("catalog-toggle").setAttribute("aria-expanded",String(e)),e)){Je(),wo(),t("work-list").scrollTop=0;let h=0;for(const E of Gt){if(E.hidden)continue;E.style.setProperty("--order",Math.min(h++,6));const J=E.querySelector("img");J.hasAttribute("src")||(J.src=J.dataset.source)}t("catalog-count").textContent=x(h+" 组",String(h)),document.activeElement?.matches(":focus-visible")&&Gt.find(E=>!E.hidden).focus({preventScroll:!0})}}function ut(){no.forecast(null),ne=-1;for(const e of Ot)e.classList.remove("lit")}function gt(e){ut(),!(V!=="orbit"||F.size||u.inert)&&(ne=e,Ot[e].classList.add("lit"),wo(1200))}const ht=new Int16Array(le.length).fill(-1),bt=new Int16Array(le.length),Ct=new Uint16Array(le.length),oo=new Uint8Array(le.length);function At(e,d){const h=_t[e],E=_t[d],J=h.x-E.x,Se=h.y-E.y;return J*J+Se*Se}function It(e){return(e.landing?.region??e.score)?.[G]||""}function so(e){const d=Ot[e],h=Ct[e],E=h>1&&!d.classList.contains("tracing"),J=E?x("此处 "+h+" 组作品",h+" works here"):It(le[e]);d.querySelector("b").textContent=J,d.querySelector("em").textContent=E?String(h):"",d.setAttribute("aria-label",E?x("展开，","Show ")+J:d.starLabel)}let Vt=!1;function Zt(e){if(!e&&!Vt)return;Vt=e,bt.set(ht),ht.fill(-1),Ct.fill(0),oo.fill(0);const d=Ot.length,h=xt>=0?Ot.findIndex(E=>E.classList.contains("tracing")):ne;for(let E=-1;E<d;E++){const J=E<0?h:E;if(!(E>=0&&J===h||!_t[J])){ht[J]=J;for(let Se=0;Se<d;Se++){if(Se===J||ht[Se]!==Se)continue;const ot=bt[J]===Se?48:44;if(At(J,Se)<ot*ot){ht[J]=-1;break}}}}for(let E=0;E<d;E++){if(!_t[E])continue;if(ht[E]<0){let Se=1/0;for(let ot=0;ot<d;ot++){if(ht[ot]!==ot)continue;const Tt=At(E,ot);Tt<Se&&(Se=Tt,ht[E]=ot)}}const J=ht[E];Ct[J]++,(Ot[E].classList.contains("seen")||Ot[E].classList.contains("visited"))&&(oo[J]=1),J!==E&&(_t[E]=null)}for(let E=0;E<d;E++){const J=Ot[E],Se=!!_t[E],ot=Ct[E];bt[E]!==ht[E]&&(J.classList.toggle("star-member",ht[E]>=0&&!Se),J.classList.toggle("on",Se),J.disabled=!Se,J.tabIndex=Se?0:-1);const Tt=J.classList.contains("tracing");(J.starSize!==ot||J.starTrace!==Tt)&&(J.starSize=ot,J.starTrace=Tt,J.classList.toggle("star-cluster",ot>1),J.dataset.group=ot>1?String(ot):"",so(E)),J.classList.toggle("star-warm",!!oo[E])}}function jt(e){let d=-1,h=576;for(let E=0;E<_t.length;E++){const J=_t[E];if(!J)continue;const Se=e.clientX-J.x,ot=e.clientY-J.y,Tt=Se*Se+ot*ot;Tt<h&&(h=Tt,d=E)}return d}function Qt(e){if(e.pointerType!=="mouse"||F.size||V!=="orbit")return;const d=jt(e);d>=0&&d!==ne&&gt(d)}function Jt(e){if(!(!_t[e]||u.inert))if(Ct[e]>1){const d=new Set;ht.forEach((h,E)=>{h===e&&d.add(E)}),et(!0,d)}else Lt(e)}u.addEventListener("pointerover",Qt),u.addEventListener("pointermove",Qt),u.addEventListener("pointerleave",ut);for(const[e,d]of le.entries()){const h=document.createElement("button");h.className="pin",h.disabled=!0,h.tabIndex=-1,h.dataset.id=d.id,h.style.setProperty("--weather","rgb("+AtlasJourney.mood(d).rgb.join(" ")+")"),h.style.setProperty("--delay",-e*.74+"s"),h.style.setProperty("--breath",3.75+e*13%8*.23+"s"),h.innerHTML='<span class="pin-mark" aria-hidden="true"><i></i><em></em></span><b></b>',h.onfocus=()=>{h.matches(":focus-visible")&&gt(e)},h.onblur=()=>{ne===e&&ut()},h.onclick=Se=>{if(V==="orbit"&&ge){et(!1);return}u.inert||Se.detail&&performance.now()-lt<180||!h.classList.contains("on")||(V==="detail"&&se===e?f():V==="orbit"&&Jt(Se.detail?jt(Se):e))},Ot.push(h),u.append(h);const E=document.createElement("button");E.innerHTML='<img alt="" decoding="async" width="60" height="43"><span></span><small></small><svg class="orbit-icon" aria-hidden="true"><use href="#ico-right"/></svg>';const J=E.querySelector("img");J.dataset.source="images/thumb-"+d.frames[0]+".webp",J.onerror=()=>{J.hidden=!0},E.onpointerenter=Se=>{Se.pointerType==="mouse"&&gt(e)},E.onpointerleave=ut,E.onfocus=()=>{E.matches(":focus-visible")&&gt(e)},E.onblur=ut,E.onclick=()=>Lt(e),t("work-list").append(E),Gt.push(E)}const yt=AtlasTrail.create(le,ko),io=new Map(le.map((e,d)=>[e.id,d])),ao=e=>le[io.get(e)];let eo,Ft=!1,fo,xt=-1,Nt="";const Pt=xo,co=Pt.querySelector("form");function ko(){const e=new Set(yt.current),d=yt.history,h=yt.viewed,E=[...e].filter(J=>h.has(J)).length;t("trip-meter").textContent=x("已点亮 "+E+" 个世界",E+" lit"),t("menu-journey").disabled=!(d.length||h.size),t("progress-count").textContent=e.size+" / "+le.length,t("menu-journey").setAttribute("aria-label",x("回望旅程，已探索 "+e.size+" 个世界","Your journey, "+e.size+" visited")),le.forEach((J,Se)=>{const ot=e.has(J.id),Tt=ot&&h.has(J.id);for(const go of[Ot[Se],Gt[Se]])go.classList.toggle("seen",Tt),go.classList.toggle("visited",ot&&!Tt);const Bt=Tt?x("，已点亮",", illuminated"):ot?x("，已抵达",", visited"):"";Gt[Se].setAttribute("aria-label",J.name[G]+Bt),Ot[Se].starLabel=It(J)+x("，查看作品 · ",", view work · ")+J.name[G]+Bt,so(Se)}),Pt.open&&vo()}function Ht(){if(document.hidden||!O.open&&(V!=="detail"||!H()))return;const e=O.open?t("original"):t("plate-photo"),d=O.open?qt[st.index]:{i:se,n:Oe},h=le[d.i],E=h.frames[d.n],J=O.open?Ke(h,d.n):qe(E);e.complete&&e.naturalWidth&&e.dataset.frameSource===J&&e.style.visibility!=="hidden"&&(O.open&&ii(E),yt.view(h.id))}let ro=!1,uo;function po(e){clearTimeout(uo),t("visit-notice").textContent=e,t("visit-notice").hidden=!1,uo=setTimeout(()=>{t("visit-notice").hidden=!0},3200)}function Po(){if(!(V!=="detail"||se<0||document.hidden||O.open)){if(ro&&(Ue.classList.contains("arrived")||!Ee&&H())&&(ro=!1,yt.arrive(le[se].id),!yt.durable&&!v("yx-warned")&&(po(t("book-warning").textContent),Re("yx-warned","1")),Ie()&&!v("yx-site-help-24")&&!Mo())){Re("yx-site-help-24","1");const e=t("orbit-help");e.hidden=!1,clearTimeout(e.timer),e.timer=setTimeout(()=>{e.hidden=!0},3900)}Ht()}}document.addEventListener("visibilitychange",()=>{document.hidden||(Po(),Ht())});function Go(){return Ft?yt.history:yt.current}function Do(){clearTimeout(fo),xt=-1;for(const e of Ot)e.classList.remove("tracing");Pt.querySelectorAll(".tracing").forEach(e=>e.classList.remove("tracing")),t("book-play").querySelector("span").textContent=x("循迹","Replay")}function Oo(e){Ft=e,vo(),Pt.querySelector(".book-scroll").scrollTop=0}function vo(){Do();const e=Go(),d=yt.viewed;t("book-current").setAttribute("aria-pressed",String(!Ft)),t("book-all").setAttribute("aria-pressed",String(Ft)),t("book-play").hidden=!e.length||B,t("book-restart").disabled=!yt.current.length,t("book-warning").hidden=yt.durable,t("book-key").hidden=!e.length||Ft||e.every(Se=>d.has(Se));const h=e.filter(Se=>d.has(Se)).length;t("book-summary").textContent=e.length?x("已抵达 "+e.length+" 处　·　已点亮 "+h+" 个世界",e.length+" visited　·　"+h+" illuminated"):x("从地球上选择一处光点，留下第一枚足迹。","Choose a point on Earth to begin.");const E=t("book-list");E.replaceChildren();function J(Se,ot,Tt=0){if(ot){const Bt=document.createElement("h3");Bt.textContent=ot,E.append(Bt)}Se.forEach((Bt,go)=>{const lo=ao(Bt),ho=document.createElement("button");ho.className="book-entry",ho.dataset.world=Bt,ho.dataset.trip=Tt,ho.innerHTML='<small></small><img alt="" loading="lazy"><span><strong></strong><em></em></span><svg aria-hidden="true"><use href="#spark"/></svg>',ho.querySelector("small").textContent=ve(go+1),ho.querySelector("img").src="images/thumb-"+lo.frames[0]+".webp",ho.querySelector("strong").textContent=lo.name[G],ho.querySelector("em").textContent=(lo.landing?.place??lo.origin?.place??lo.name)[G],ho.classList.toggle("illuminated",d.has(Bt)),ho.setAttribute("aria-label",lo.name[G]+x(d.has(Bt)?"，已点亮":"，已抵达",d.has(Bt)?", illuminated":", visited")),ho.onclick=()=>{Pt.close(),Lt(io.get(Bt))},E.append(ho)})}if(Ft){const Se=[...d].filter(Tt=>!e.includes(Tt));Se.length&&(J(Se,x("已欣赏的作品","Art viewed without a visit")),e.length||(t("book-summary").textContent=x("已欣赏 "+Se.length+" 组作品，还未抵达地标。",Se.length+" series viewed. No landmarks visited yet.")));const ot=yt.past;yt.current.length&&J(yt.current,x("本次旅程","This trip"),ot.length);for(let Tt=ot.length-1;Tt>=0;Tt--)J(ot[Tt],x("旅程 ","Trip ")+ve(Tt+1),Tt)}else J(e)}t("book-current").onclick=()=>Oo(!1),t("book-all").onclick=()=>Oo(!0),t("book-play").onclick=()=>{if(xt>=0){Do();return}const e=[...Pt.querySelectorAll(".book-entry")];if(Ft){for(let h=e.length-1;h>=0;h--)ids.includes(Number(e[h].dataset.world))||e.splice(h,1);e.sort((h,E)=>Number(h.dataset.trip)-Number(E.dataset.trip))}function d(){const h=xt+1;if(Do(),!Pt.open||h>=e.length||B)return;xt=h;const E=e[h],J=Number(E.dataset.world),Se=ao(J);t("book-play").querySelector("span").textContent=x("停止","Stop"),E.classList.add("tracing"),E.scrollIntoView({block:"nearest",behavior:"smooth"}),Ot[io.get(J)].classList.add("tracing"),zo({...je,lon:Se.lon,lat:Se.lat,zoom:.94},1330,"trace"),fo=setTimeout(d,2580)}d()},t("replay").onclick=()=>{if(V!=="orbit"||Pt.open)return;Ee?.kind==="back"&&Io(1),eo={..._},ut(),Je(),Pt.showModal(),j.classList.add("finale"),Oo(!yt.current.length);const e=ao(Go()[0]);zo({...je,zoom:.91,lon:e?.lon??eo.lon,lat:e?.lat??eo.lat},840,"trace"),atlasSound.cue("open","panel")};function bo(e){Do(),Nt=e;const d=e==="clear";t("book-question").textContent=d?x("清除本机全部旅程与观看记录？此操作无法撤销。","Delete all trips and viewing history on this device? This cannot be undone."):x("开启新旅程？本次足迹会保留在历史中。","Start another trip? This route will remain in your history."),t("book-confirm").textContent=d?x("确认清除","Delete all"):x("重新出发","Start");for(const h of co.parentElement.children)h!==co&&(h.inert=!0);co.hidden=!1,t("book-cancel").focus()}t("book-restart").onclick=()=>bo("restart"),t("book-clear").onclick=()=>bo("clear");function Ro(){for(const e of co.parentElement.children)e.inert=!1;co.hidden=!0,Nt&&t("book-"+Nt).focus({preventScroll:!0}),Nt=""}t("book-cancel").onclick=Ro,co.onsubmit=e=>{if(e.preventDefault(),!Nt)return;const d=Nt==="clear";d?(ni(),yt.clear()):yt.restart(),Pt.close(),po(d?x("已清除本机记录","Local history cleared"):x("新旅程已开始","A new journey begins"))},Pt.oncancel=e=>{Nt&&(e.preventDefault(),Ro())},t("return-earth").onclick=()=>Pt.close(),Pt.onclose=()=>{Do(),Ro(),j.classList.remove("finale"),V==="orbit"&&(zo(eo,790,"resume"),t("menu-open").focus({preventScroll:!0}))};function bn(e,d){const h=M((e.zoom-Z)/(de-Z)),E=e.shot?.model&&(V==="detail"||e.focus>.02),J=M((e.zoom-Z)/(je.zoom-Z)),Se=Math.log(rt(1,me(e.zoom,de)/je.zoom))/Math.log(de/je.zoom),ot=.82*$(J)+.18*Se,Tt=(V==="orbit"?ot:h/(.04+.96*h))*(E?1-re(e.focus,.2,AtlasLandmarks.pinFadeEnd):1);if(Tt!==Ge&&(Ge=Tt,u.style.setProperty("--pin-alpha",Tt.toFixed(4)),u.inert=V==="intro"||Tt<ye,u.inert&&ne>=0&&ut()),!Vt&&!Tt&&V==="detail"&&Ue.classList.contains("arrived"))return;let Bt=!1;for(const[go,lo]of Ot.entries()){const ho=le[go],Ln=we.renderer==="webgl2"?ho.altitude??we.altitude(ho.id):0,sn=AtlasPlanet.project(e,ho.lat,ho.lon,Ln),En=se===go,Ko=Tt>0&&V!=="intro"&&sn.depth>.025&&sn.x>=8&&sn.x<=ie.width-8&&sn.y>=8&&sn.y<ie.height-8&&(V==="detail"?En:e.focus<.24&&d>Ye+(B?0:me(go,12)*81));_t[go]=Ko?sn:null,lo.classList.toggle("selected",En),(Ko||V!=="intro"&&sn.depth>0)&&(lo.style.transform="translate3d("+sn.x.toFixed(2)+"px,"+sn.y.toFixed(2)+"px,0)",lo.classList.toggle("flip",sn.x>ie.width/2)),Bt||(Bt=Ko)}if(Zt(Bt),ne>=0&&Bt&&V==="orbit"&&!u.inert){const lo=(ge?Gt[ne]:Ot[ne]).getBoundingClientRect();lo.width&&no.forecast(le[ne].id,{x:lo.left+lo.width*.5,y:lo.top+lo.height*.5},performance.now())}}function rn(e,d,h,E=!1){if(e.alt=h,!E&&e.dataset.frameSource===d&&(!e.complete||e.naturalWidth))return;const J=e.id==="original",Se=t(J?"frame-state":"plate-state");clearTimeout(e.waiting),e.style.visibility="hidden",Se.hidden=!0,Se.classList.remove("failed"),e.waiting=setTimeout(()=>{Se.textContent=x("正在载入画面…","Loading image…"),Se.hidden=!1},380),e.onload=()=>{clearTimeout(e.waiting),Se.hidden=!0,e.style.visibility="",J&&(o(),O.open&&!O.classList.contains("resting")&&l()),Ht()},e.onerror=()=>{if(e.preview){clearTimeout(e.upgradeTimer),e.preview=null,e.src=d;return}clearTimeout(e.waiting),Se.classList.add("failed"),Se.hidden=!1;const ot=document.createElement("span");ot.textContent=x("这幅图未能载入","Image unavailable");const Tt=document.createElement("button"),Bt=document.createElement("button");Tt.textContent=x("重试","Retry"),Tt.onclick=()=>{if(rn(e,d,h,!0),J){const{i:go,key:lo}=qt[st.index];k?.open(AtlasMotion.packURL(lo,le[go].motion),!!G,B)}t(J?"viewer-close":"enlarge").focus({preventScroll:!0})},Bt.textContent=x("下一幅","Next image"),Bt.onclick=()=>{J?s(1):Oe+1<le[se].frames.length?(Oe++,Vo()):Lt(ze(se+1))},Se.replaceChildren(ot,Tt,Bt),J&&(k?.close(),l())},e.dataset.frameSource=d,clearTimeout(e.upgradeTimer),e.underlay?.remove(),e.underlay=null,e.preview=!E&&d.startsWith("images/plate-")?{src:d}:null,e.decoding="async",e.src=e.preview?d.replace("images/plate-","images/thumb-"):E?d+"?retry="+Date.now():d,e.preview&&(e.upgradeTimer=setTimeout(()=>a(e),170)),J&&YXRes.adjacent(d)}window.addEventListener("yx-ready",()=>{const e=t(O.open?"original":"plate-photo");e?.preview&&a(e)});function Vo(e=!1){if(se<0)return;const d=le[se];Ue.classList.toggle("has-location",!!d.landing),t("site-place").textContent=(d.landing?.place??d.name)[G],D.setAttribute("aria-label",x("查看作品资料 · ","View details · ")+d.name[G]);const h=t("orbit-help"),E={1:["点击星芒唤起环山暴风雪 · 拖动环顾","Tap the glint for a blizzard · Drag to orbit"],4:["点击台阶或门廊落雷 · 拖动环顾","Tap steps or doorway for lightning · Drag to orbit"],5:["点击台阶唤起潮声与飞鸥 · 拖动环顾","Tap the steps for gulls and waves · Drag to orbit"],13:["轻点王座靠背的星芒，开启庆典 · 再点结束","Tap the star on the throne to celebrate · Tap again to end"],12:["轻点桥上星芒，唤起桥下流水 · 拖动环顾","Tap the glint for wind and water · Drag to orbit"],11:["轻点正中星芒，切换莲花与遗迹的形态 · 拖动环顾","Tap the glint to open or close the lotuses and ruins · Drag to orbit"],10:["点击吊桥星芒收放桥面 · 拖动环顾","Tap the glint to lower or raise the drawbridge · Drag to orbit"],6:["点击门牌星芒燃起大火 · 拖动环顾","Tap the crest to ignite the dome · Drag to orbit"],7:["点击台阶逐排点火 · 拖动环顾","Tap steps to light each row · Drag to orbit"],8:["点击台阶唤起沙暴 · 拖动环顾","Tap steps for a sandstorm · Drag to orbit"],9:["点击彩窗星芒鸣钟 · 拖动环顾","Tap the rose window to ring the bell · Drag to orbit"]};h.textContent=E[d.id]?.[G]??x(h.dataset.zh,h.dataset.en),t("realm-score").textContent=It(d),t("site-language").textContent=x("English","中文"),So(d.frames[Oe]),t("folio").textContent=ve(se+1);const[J,Se]=d.sizes?.[Oe]||[4700,2e3];t("enlarge").style.setProperty("--photo-ratio",J/Se),t("work-name").textContent=d.name[G];const ot=t("work-place");if(ot.hidden=!d.origin,ot.replaceChildren(),d.origin){const go={birth:x("诞生地","Birthplace"),origin:x("传说发源地","Origin of the legend"),civilization:x("文明发源地","Civilization"),site:x("历史遗址","Historical site"),region:x("传说地域","Region of the legend"),symbolic:x("象征地点","Symbolic location")},lo=document.createElement("span");lo.textContent=go[d.origin.kind]+"　/　",ot.append(lo,d.origin.place[G])}const Tt=d.text[G],Bt=d.breakAfter?Tt.indexOf(d.breakAfter):-1;if(Bt<0)t("work-text").textContent=Tt;else{const go=Bt+d.breakAfter.length;t("work-text").replaceChildren(Tt.slice(0,go),document.createElement("br"),Tt.slice(go))}(!Ie()||H())&&rn(t("plate-photo"),qe(d.frames[Oe]),describeFrame(d,Oe,G)),t("plate-pages").replaceChildren(),d.frames.length>1&&d.frames.forEach((go,lo)=>{const ho=document.createElement("button");ho.setAttribute("aria-label",x("画面 ","Image ")+(lo+1)),ho.setAttribute("aria-pressed",String(lo===Oe)),ho.textContent=ve(lo+1),ho.onclick=()=>{Oe!==lo&&atlasSound.cue(lo>Oe?"next":"prev","frame"),Oe=lo,Vo(),t("plate-pages").children[lo].focus({preventScroll:!0})},t("plate-pages").append(ho)}),t("sheet-body").scrollTop=0,t("article").scrollTop=0,e&&!B&&(t("article").classList.remove("reveal"),t("article").offsetWidth,t("article").classList.add("reveal"))}const st={index:0,scale:1,x:0,y:0,pointers:new Map};let vn,gn,S=null;function l(){clearTimeout(vn),O.classList.remove("resting"),!(!O.open||t("frame-state").classList.contains("failed")||!t("original").complete||!t("original").naturalWidth)&&(vn=setTimeout(()=>{O.open&&!st.pointers.size&&Nn===null&&!O.querySelector("button:focus-visible")&&O.classList.add("resting")},3650))}O.addEventListener("pointermove",e=>{e.pointerType==="mouse"&&l()}),O.addEventListener("focusin",e=>{e.target.closest("button")&&l()}),O.addEventListener("keydown",l),O.addEventListener("click",e=>{e.target.closest("button")&&l()});async function a(e){const d=e.preview,h=e.id==="original";if(!d||d.pending||(h?!O.open:O.open||!H())||!(h&&st.scale>1)&&!h&&ie.width<ie.height&&ie.width*(devicePixelRatio||1)<=940||!await YXRes.allow(d.src)||e.preview!==d||!e.isConnected||d.pending||h&&!O.open)return;const J=new Image;d.pending=!0,J.decoding="async",J.src=d.src,J.decode().then(async()=>{if(e.preview===d&&(h&&st.transition?.playState==="running"&&await st.transition.finished.catch(()=>{}),e.preview===d&&(d.pending=!1,!(h&&!O.open)&&!(!e.complete||!e.naturalWidth)))){if(e.preview=null,!h){e.src=d.src;return}J.alt=e.alt,J.draggable=!1,J.dataset.frameSource=d.src,J.style.cssText=e.style.cssText,J.underlay=e,e.removeAttribute("id"),e.setAttribute("aria-hidden","true"),e.style.cssText+=";width:100%;height:100%;object-fit:contain;position:absolute;pointer-events:none",J.id="original",e.after(J),Ht(),requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{e.remove(),J.underlay=null})))}}).catch(()=>{d.pending=!1})}function o(){st.scale>1&&a(t("original")),st.scale>1&&(t("viewer-guide").hidden=!0);const e=t("original"),d=e.naturalWidth||1,h=e.naturalHeight||1,E=me(ie.width/d,ie.height/h),J=rt(0,(d*E*st.scale-ie.width)/2),Se=rt(0,(h*E*st.scale-ie.height)/2);st.x=M(st.x,-J,J),st.y=M(st.y,-Se,Se),e.style.transform="translate3d("+st.x+"px,"+st.y+"px,0) scale("+st.scale+")",e.underlay&&(e.underlay.style.transform=e.style.transform),k?.zoom(st.scale>1),t("lightbox").classList.toggle("fit-out",st.scale>1),si(d*E,h*E),t("fit").querySelector("use").setAttribute("href",st.scale>1?"#minus":"#plus")}function r(){st.transition?.cancel(),st.x=st.y=0,st.scale=1,t("magnification").hidden=!0,o()}function i(e,d=ie.width/2,h=ie.height/2){st.transition?.cancel(),e=M(e,1,6);const E=e/st.scale;st.x+=(d-ie.width/2-st.x)*(1-E),st.y+=(h-ie.height/2-st.y)*(1-E),st.scale=e,o();const J=t("magnification");J.hidden=!1,J.textContent=Math.round(e*100)+"%",clearTimeout(gn),gn=setTimeout(()=>{J.hidden=!0},780)}function s(e){e&&atlasSound.cue(e>0?"next":"prev","frame",1.27),st.index=ze(st.index+e,qt.length);const{key:d,i:h,n:E}=qt[st.index];Tn?jn!==h&&(jn=h,atlasSound.ambience(le[h].weather.kind,le[h].id)):(se!==h||Oe!==E)&&(se!==h&&(Lt(h,!1),mt("#work/"+ve(le[h].id),!0)),Oe=E,Vo());const J=le[h].name[G];t("viewer-title").textContent=J,rn(t("original"),Ke(le[h],E),describeFrame(le[h],E,G)),O.open&&Ht(),k?.open(AtlasMotion.packURL(d,le[h].motion),!!G,B),S=null,l(),ri(d,h,E);const Se=qt[ze(st.index+1,qt.length)].i;t("next-caption").textContent=Se!==h?x("下一组 · ","Next · ")+le[Se].name[G]+" →":"";const ot=t("next-caption").textContent||x("下一幅","Next image");if(t("next-frame").setAttribute("aria-label",ot),t("next-frame").title=ot,r(),e&&!B){const Tt=st.index;t("original").decode().then(()=>{Tt!==st.index||!O.open||st.scale!==1||(st.transition=t("original").animate([{opacity:.34,transform:"translateX("+e*2.2+"%)"},{opacity:1,transform:"none"}],{duration:395,easing:"cubic-bezier(.16,.74,.21,1)"}))}).catch(()=>{})}}function f(){if(se<0||O.open||!H()&&Ue.inert)return;if((!Ee||ro)&&(ro=!0,Po()),no.reset(),Yo(),st.index=qt.findIndex(Bt=>Bt.i===se&&Bt.n===Oe),s(0),O.showModal(),ie.width<ie.height&&!v("yx-wide")){const Bt=t("viewer-guide");Bt.hidden=!1,Re("yx-wide","1"),setTimeout(()=>{Bt.hidden=!0},3900)}if(atlasSound.cue("wide","panel",1.13),atlasSound.hush(!0),l(),Ht(),!H()){B||(st.transition=t("original").animate([{opacity:0},{opacity:1}],{duration:460}));return}const e=t("plate-photo"),d=e.getBoundingClientRect();if(B||!e.naturalWidth||d.right>ie.width+1||d.bottom>ie.height+1)return;const h=ie.width,E=ie.height,J=me(d.width/e.naturalWidth,d.height/e.naturalHeight)/me(h/e.naturalWidth,E/e.naturalHeight),Se=d.x+(d.width-h)/2,ot=d.y+(d.height-E)/2,Tt="inset("+(E-d.height/J)/2+"px "+(h-d.width/J)/2+"px)";st.transition=t("original").animate([{transform:"translate("+Se+"px,"+ot+"px) scale("+J+")",clipPath:Tt},{transform:"none",clipPath:"inset(0px 0px)"}],{duration:670,easing:"cubic-bezier(.65,0,.13,1)"})}t("enlarge").onclick=f,t("prev-work").onclick=()=>Lt(ze(se-1)),t("next-work").onclick=()=>Lt(ze(se+1)),D.onclick=e=>{e.detail||pt(!0,D)},t("lift").onclick=()=>Ie()&&H()?pt(!1):Ce(),t("before").onclick=t("prev-work").onclick,t("after").onclick=t("next-work").onclick,t("realm-lang").onclick=()=>t("lang").click(),t("prev-frame").onclick=()=>s(-1),t("next-frame").onclick=()=>s(1),t("viewer-close").onclick=()=>O.close(),O.onclose=()=>{k?.close(),ai(),t("viewer-guide").hidden=!0,atlasSound.hush(!1),(!Ee||Ee.kind!=="visit"||To?.quiet)&&atlasSound.cue("narrow","panel"),clearTimeout(vn),O.classList.remove("resting"),st.transition?.cancel(),st.pointers.clear(),st.drag=null,V==="detail"&&(Ee?.kind==="visit"&&To.quiet&&Io(1),Bn(performance.now(),!1),(H()?t("enlarge"):Ue).focus({preventScroll:!0}))};function y(e,d){const h=t("original"),E=h.style.transform;i(st.scale>1?1:2.4,e,d),B||(st.transition=h.animate([{transform:E},{transform:h.style.transform}],{duration:320,easing:"cubic-bezier(.19,.78,.17,1)"}))}t("fit").onclick=()=>y();const w=t("lightbox");w.addEventListener("wheel",e=>{e.preventDefault(),l(),i(st.scale*I(-e.deltaY*.0016),e.clientX,e.clientY)},{passive:!1});function z(e){const[d,h]=[...e.values()];return{x:(d.x+h.x)/2,y:(d.y+h.y)/2,dist:rt(1,Ne(d.x-h.x,d.y-h.y))}}w.onpointerdown=e=>{e.button===0&&(w.setPointerCapture(e.pointerId),st.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}),st.pointers.size>1&&(S=null),st.drag=st.pointers.size===1?{x:e.clientX,y:e.clientY}:null)},w.onpointermove=e=>{const d=st.pointers.get(e.pointerId);if(d)if(st.pointers.size>1){const h=z(st.pointers);d.x=e.clientX,d.y=e.clientY;const E=z(st.pointers);st.x+=E.x-h.x,st.y+=E.y-h.y,i(st.scale*E.dist/h.dist,E.x,E.y)}else st.x+=e.clientX-d.x,st.y+=e.clientY-d.y,d.x=e.clientX,d.y=e.clientY,o()},w.onpointerup=e=>{if(st.pointers.delete(e.pointerId),st.drag&&!st.pointers.size){const d=e.clientX-st.drag.x,h=e.clientY-st.drag.y;if(st.scale===1&&ct(d)>50&&ct(d)>ct(h)*1.3)s(d>0?-1:1);else if(Ne(d,h)<6)if(e.pointerType==="touch"){const E=performance.now();S&&E-S.time<330&&Ne(e.clientX-S.x,e.clientY-S.y)<34?(S=null,y(e.clientX,e.clientY),l()):(S={time:E,x:e.clientX,y:e.clientY},O.classList.contains("resting")?l():O.classList.add("resting"))}else y(e.clientX,e.clientY)}st.drag=null,!st.pointers.size&&!O.classList.contains("resting")&&l()},w.onpointercancel=e=>{st.pointers.delete(e.pointerId),st.drag=null};const F=new Map;let Q=null,oe=!1;function He(){return V==="intro"&&it({instant:!0}),V!=="orbit"||Ee?.kind==="back"&&(_.side>.02||_.focus>.001)?!1:(Ee&&(Ee=null,_.air=_.dive=_.focus=_.side=0,_.shot=null),Ae=performance.now()+24e3,Je(),!0)}function tt(e,d,h,E){const J=62/(Mn()*_.zoom),Se=_.lat,ot=rt(.45,nt(Se*C/180)),Tt=-e*J/ot,Bt=d*J;_.lon=X(_.lon+Tt),_.lat=M(_.lat+Bt,-86,86),atlasSound.drag(-Tt*ot*1e3/h,(Se-_.lat)*1e3/h),E&&!B&&(ft.x=b(ft.x,M(Tt*1e3/h,-215,215),.48),ft.y=b(ft.y,M(Bt*1e3/h,-160,160),.48))}function Rt(e,d,h){const E=AtlasPlanet.unproject(Wo(),d,h);if(_.zoom=M(e,Z,de),E)for(let J=0;J<3;J++){const Se=AtlasPlanet.unproject(Wo(),d,h);if(!Se)break;const ot=E.lat-Se.lat;if(_.lat=M(_.lat+ot,-86,86),_.lon=X(_.lon+X(E.lon-Se.lon)),ct(ot)<.001)break}}function _e(e,d=ie.width/2,h=ie.height/2,E=!1){if(!He())return;wo(24e3);const J=M((N?.value||_.zoom)*e,Z,de);E||B?(N=null,Rt(J,d,h)):N={value:J,x:d,y:h}}q.addEventListener("pointerdown",e=>{if(!(!we||e.button!==0)){if(ge){e.preventDefault(),et(!1),q.setPointerCapture(e.pointerId);return}F.size||(N=null,oe=!1,Q={x:e.clientX,y:e.clientY,target:e.target,mode:V,site:se,ready:Co(),time:e.timeStamp},pe&&clearTimeout(De),Co()&&!Ee&&(Q.local=no.down(e)),V==="orbit"&&e.target.closest(".pin")&&P(!1),wo()),F.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp}),e.target.closest(".pin")||q.setPointerCapture(e.pointerId),F.size>1&&(no.interrupt(),oe=!0,V==="detail"&&Yo(),P(!1))}}),q.addEventListener("pointermove",e=>{e.pointerType==="mouse"&&(St.x=e.clientX/ie.width-.5,St.y=e.clientY/ie.height-.5);const d=F.get(e.pointerId);if(d&&Q&&V==="detail"&&Ie()){if(Q.local&&!oe&&no.move(e)){ie.interaction?.held&&(d.x=e.clientX,d.y=e.clientY);return}if(Ne(e.clientX-Q.x,e.clientY-Q.y)>4&&(oe=!0),oe&&!H()&&!Ee){(Mo()||!t("orbit-help").hidden)&&Yo();const h=F.size>1,E=h?z(F).dist:0;if(!h){const J=(e.clientX-d.x)*225/ie.width;Mt.turn=X(Mt.turn+(e.pointerType==="touch"?J:-J)),Mt.pitch=M(Mt.pitch+(e.clientY-d.y)*86/ie.height,-7,57)}d.x=e.clientX,d.y=e.clientY,E&&(Mt.distance=M(Mt.distance*E/rt(1,z(F).dist),.81,1.58)),Qo()}else(Ee||H())&&(d.x=e.clientX,d.y=e.clientY)}if(!(!d||!Q||V==="detail")&&!(!oe&&Ne(e.clientX-Q.x,e.clientY-Q.y)<5)&&(oe||P(!1),oe=!0,!!He())){if(q.hasPointerCapture(e.pointerId)||q.setPointerCapture(e.pointerId),q.classList.add("dragging"),ut(),F.size>1){const h=z(F);d.x=e.clientX,d.y=e.clientY;const E=z(F);_e(E.dist/h.dist,E.x,E.y,!0),tt(E.x-h.x,E.y-h.y,16,!1)}else tt(e.clientX-d.x,e.clientY-d.y,M(e.timeStamp-d.t,6,80),!0),d.x=e.clientX,d.y=e.clientY;d.t=e.timeStamp}});function dt(e){const d=F.get(e.pointerId);if(d&&(F.delete(e.pointerId),e.pointerType!=="mouse"&&Ie()&&(St.x=St.y=0),!F.size)){if(Q?.local&&no.up(e)){Q=null,q.classList.remove("dragging");return}oe?(lt=performance.now(),(e.timeStamp-d.t>80||e.type==="pointercancel")&&wo()):Q&&Q.mode==="orbit"&&V==="orbit"&&!Q.target.closest(".pin")&&e.type==="pointerup"&&e.timeStamp-Q.time<550&&Ne(e.clientX-Q.x,e.clientY-Q.y)<=7?U(e):Q&&Q.mode==="detail"&&V==="detail"&&Ne(e.clientX-Q.x,e.clientY-Q.y)<=7&&!Q.target.closest(".pin")&&e.type!=="pointercancel"&&(Ie()?e.type==="pointerup"&&e.timeStamp-Q.time<550&&Q.site===se&&(e.pointerType==="touch"&&($t={x:e.clientX,y:e.clientY,time:performance.now(),openedSheet:!H()&&Q.target===D}),H()?pt(!1):Q.ready&&Co()&&(Q.target===D||D.contains(Q.target)?pt(!0,D):nn())):Ce()),Q=null,q.classList.remove("dragging")}}q.addEventListener("pointerup",dt),q.addEventListener("pointercancel",dt),window.addEventListener("pointerup",dt),window.addEventListener("blur",()=>{F.clear(),Q=null,q.classList.remove("dragging"),ut(),wo()});function Yt(e){if(!we)return;if(V==="detail"){Ie()&&!H()&&!Ee&&(e.preventDefault(),Yo(),Mt.distance=M(Mt.distance*I(M(e.deltaY,-140,140)*.0012),.81,1.58),Qo());return}e.preventDefault(),et(!1);const d=I(-M(e.deltaY*(e.deltaMode===1?16:1),-220,220)*.0018);e.currentTarget===q?_e(d,e.clientX,e.clientY):_e(d)}q.addEventListener("wheel",Yt,{passive:!1}),t("reset").onclick=()=>it(),t("catalog-toggle").onclick=()=>et(!1);let $t=null;document.addEventListener("pointerdown",()=>{$t=null},!0),document.addEventListener("click",e=>{!$t||!e.detail||performance.now()-$t.time>440||!($t.openedSheet&&R.contains(e.target))&&Ne(e.clientX-$t.x,e.clientY-$t.y)>14||($t=null,e.preventDefault(),e.stopImmediatePropagation())},!0);const yo=["reset","catalog-toggle","viewer-close","prev-frame","next-frame","fit"];for(const e of[...Ot,...yo.map(t),...Ue.querySelectorAll("button")]){const d=e.classList.contains("pin");let h=null;e.addEventListener("pointerdown",E=>{h=E.pointerType==="touch"&&E.isPrimary?{x:E.clientX,y:E.clientY}:null}),e.addEventListener("pointercancel",()=>{h=null}),e.addEventListener("pointerup",E=>{const J=h;if(h=null,!J||!E.isPrimary||E.pointerType!=="touch"||Ne(E.clientX-J.x,E.clientY-J.y)>7||d&&(oe||F.size>1))return;$t={x:E.clientX,y:E.clientY,time:performance.now()},(d&&V==="orbit"?Ot[jt(E)]:e)?.click()})}t("enter").onclick=()=>it(),t("brand").onclick=()=>Dt();function mo(){j.classList.toggle("still",B),B&&(wo(),Xt=!1),t("motion-label").textContent=B?x("开启动效","Enable motion"):x("减少动效","Less motion"),zn()}function Ao(){no.translate(G),document.documentElement.lang=x("zh-CN","en"),document.title=x("万界之间 · 余萧 YUXIAO","Between Worlds · Yuxiao");for(const d of document.querySelectorAll("[data-zh]"))d.textContent=x(d.dataset.zh,d.dataset.en);for(const d of document.querySelectorAll("[data-label]")){const h=d.dataset.label.split("|")[G];d.setAttribute("aria-label",h),d.tagName==="BUTTON"&&(d.title=h)}for(const d of document.querySelectorAll("[data-page]"))d.href="portfolio.html"+(G?"?lang=en":"")+"#"+d.dataset.page;const e=t("heading").textContent;t("heading").replaceChildren(),t("heading").setAttribute("aria-label",e);for(const[d,h]of(G?["Between"," ","Worlds"]:[...e]).entries()){const E=document.createElement("span");E.textContent=h,E.style.setProperty("--letter",d),t("heading").append(E)}t("lang").textContent=x("EN","中"),le.forEach((d,h)=>{Gt[h].querySelector("span").textContent=d.name[G],Gt[h].querySelector("small").textContent=d.landing.region[G]+" · "+d.landing.place[G]}),Pn(),mo(),ko(),atlasSound.labels(),Jo(),se>=0&&Vo()}t("lang").onclick=()=>{G=1-G,atlasSound.cue("toggle"),Re("yx-lang",G?"en":"zh");const e=new URL(location.href);G?e.searchParams.set("lang","en"):e.searchParams.delete("lang"),e.protocol!=="file:"&&history.replaceState(history.state,"",e.href),Ao()},t("menu-home").onclick=()=>{ke(),Dt()},t("menu-world").onclick=()=>{ke(),it()},t("menu-journey").onclick=()=>{ke(),V!=="orbit"&&it({instant:!0}),t("replay").click()},t("menu-catalog").onclick=()=>{ke(),V!=="orbit"&&it({instant:!0}),et(!0)},t("motion").onclick=()=>{tn=!0,B=!B,Re("yx-still",B?"1":"0"),atlasSound.motion(B),mo(),Ee&&B&&Io(1),wo()},Eo.addEventListener?.("change",e=>{tn||(B=e.matches,atlasSound.motion(B),mo(),B&&Ee&&Io(1),B&&st.transition?.cancel())});const an=[t("intro-screen"),t("orbit-screen"),t("site-screen")],Uo=document.documentElement,Ho=()=>!!(document.fullscreenElement||document.webkitFullscreenElement||document.webkitIsFullScreen),yn=Uo.requestFullscreen||Uo.webkitRequestFullscreen,Cn=document.exitFullscreen||document.webkitExitFullscreen;let en=0;function zn(){const e=Ho(),d=e?x("退出全屏","Exit full screen"):x("进入全屏","Enter full screen");for(const h of an)h.setAttribute("aria-label",d),h.classList.toggle("is-full",e)}function Rn(){clearTimeout(en),en=0,zn()}function In(){en&&(Rn(),po(x("当前浏览器无法切换全屏，请使用支持全屏的浏览器。","Full screen is unavailable in this browser.")))}function fn(){if(!en){en=setTimeout(In,2600);try{const e=Ho(),d=e?Cn:yn;if(!d)return In();const h=d.call(e?document:Uo);h?.then&&h.then(Rn,In)}catch{In()}}}const kn=location.hostname==="appassets.androidplatform.net"||!!navigator.standalone||matchMedia("(display-mode: standalone)").matches;for(const e of an)kn?e.hidden=!0:e.addEventListener("click",fn);for(const e of["fullscreenchange","webkitfullscreenchange"])document.addEventListener(e,Rn);for(const e of["fullscreenerror","webkitfullscreenerror"])document.addEventListener(e,In);window.addEventListener("pageshow",Rn),document.addEventListener("pointerdown",e=>{ge&&!e.target.closest(".dock")&&!q.contains(e.target)&&et(!1)}),document.addEventListener("keydown",e=>{if(e.defaultPrevented||!we||e.altKey||e.metaKey||e.ctrlKey||Be.open||xo.open||Fo.open)return;if(O.open){if(e.target.closest("#navigator"))return;(e.key==="ArrowRight"||e.key==="ArrowLeft")&&s(e.key==="ArrowRight"?1:-1),(e.key==="+"||e.key==="=")&&i(st.scale*1.28),e.key==="-"&&i(st.scale/1.28);return}const d=e.key;if(V==="orbit"&&d==="Tab"&&!ge&&!Pt.open&&!n.classList.contains("shown")){e.preventDefault(),P(!0),(e.shiftKey?t("reset"):A).focus({preventScroll:!0});return}if(Co()&&d==="Tab"&&!Mo()){e.preventDefault(),$o(),t(e.shiftKey?"after":"lift").focus({preventScroll:!0});return}if(d.toLowerCase()==="i"&&Ie()&&!Ue.inert){e.preventDefault(),pt(!0);return}if(e.target===Ue&&(d==="Enter"||d===" ")){e.preventDefault(),f();return}if(d==="Escape")n.classList.contains("shown")?(et(!1),t("menu-open").focus()):V==="detail"?Ie()&&H()?pt(!1):Ce():V==="orbit"&&Dt();else if(ge&&(d==="ArrowDown"||d==="ArrowUp")){e.preventDefault();const h=Gt.filter(E=>!E.hidden);h[ze(h.indexOf(document.activeElement)+(d==="ArrowDown"?1:-1),h.length)].focus()}else if(d==="Home"&&V==="orbit")it();else if(/^[0-9]$/.test(d))Lt(d==="0"?9:Number(d)-1);else if(V==="detail"){if(Ie()&&!H()&&!Ee){const h=d.toLowerCase();h==="home"&&(e.preventDefault(),ln()),["a","s","d","w","+","=","-"].includes(h)&&(e.preventDefault(),h==="a"||h==="d"?Mt.turn=X(Mt.turn+(h==="a"?-12:12)):h==="s"||h==="w"?Mt.pitch=M(Mt.pitch+(h==="w"?6:-6),-7,57):Mt.distance=M(Mt.distance*(h==="-"?1.1:1/1.1),.81,1.58),Qo())}(d==="ArrowRight"||d==="ArrowLeft")&&Lt(ze(se+(d==="ArrowRight"?1:-1)))}else if(d.startsWith("Arrow")){if(e.preventDefault(),!He())return;wo();const h=11/_.zoom,E=_.lon,J=_.lat;d==="ArrowLeft"||d==="ArrowRight"?_.lon=X(_.lon+(d==="ArrowRight"?h:-h)):_.lat=M(_.lat+(d==="ArrowUp"?h:-h),-86,86),atlasSound.drag(X(E-_.lon)*9,(J-_.lat)*9)}else["+","=","-"].includes(d)?_e(d==="-"?1/1.25:1.25):V==="intro"&&(d==="Enter"||d===" ")&&document.activeElement===j&&(e.preventDefault(),t("enter").click())});function hn(){if(Kt()){Ut();return}if(!we)return;xo.open&&xo.close(),O.open&&O.close(),Be.open&&Be.close();const e=/^#work\/(\d+)$/.exec(location.hash),d=e?le.findIndex(h=>h.id===Number(e[1])):-1;e&&d<0&&mt("#earth",!0),d>=0?Lt(d,!1):location.hash==="#earth"?V==="detail"?Ce(!1):it({instant:!0,record:!1}):Dt(!1)}let dn=0;const wn=matchMedia("(pointer:coarse)");function Sn(e){if(V!=="orbit"||we.renderer!=="webgl2"||navigator.connection?.saveData)return;if(e.zoom<2.2){Fe&&we.local(null),Fe=null;return}const d=le.find(h=>ct(e.lat-h.lat)<9.6&&ct(X(e.lon-h.lon))*nt(h.lat*C/180)<9.6);d&&d!==Fe&&(Fe=d,we.local(d))}function qn(e){if(requestAnimationFrame(qn),document.hidden){dn=0;return}const d=dn?e-dn:16.67,h=Ee||N||F.size||ie.interaction||ct(ft.x)+ct(ft.y)>.1,E=Ve&&navigator.maxTouchPoints>0&&wn.matches,J=h||Ie()&&!B&&!O.open&&!Be.open?we.renderer==="canvas"?28:E?F.size||N?14:Ee?Immersion.step():29:6:O.open||Be.open||B?91:we.renderer==="canvas"?62:25;if(dn&&d<J)return;we.renderer==="webgl2"&&Immersion.adapt(d,B?"":Ee?.kind,ie),dn=e;const Se=M(d/1e3,.001,.068);if(!B&&!Be.open&&!O.open&&(ie.age+=Se,ie.mouseX=b(ie.mouseX,St.x,1-I(-Se*3)),ie.mouseY=b(ie.mouseY,St.y,1-I(-Se*3))),Ee){const ot=Ee.to.shot;if(Ee.kind==="visit"&&ot?.model&&!ot.instant&&e-Ee.start>Ee.duration*.45&&we.waiting(ot.id)){const Bt=Math.min(d*.89,e-Ee.start-Ee.duration*.45);Ee.start+=Bt,ot.start+=Bt}const Tt=M((e-Ee.start)/Ee.duration);Io(Tt)}else if(xo.open)wo();else if(N){const{value:ot,x:Tt,y:Bt}=N,go=B||ct(ot-_.zoom)<9e-4;Rt(go?ot:xe(_.zoom,ot,1-I(-Se*15)),Tt,Bt),go&&(N=null)}else if(V!=="detail"&&!F.size&&!Be.open&&!ge&&!B&&ne<0){const ot=I(-Se*4.8),Tt=_.lat;_.lon=X(_.lon+ft.x*(1-ot)/4.8),_.lat=M(_.lat+ft.y*(1-ot)/4.8,-86,86),ct(ft.x)+ct(ft.y)>3&&atlasSound.drag(-ft.x*rt(.45,nt(Tt*C/180)),(Tt-_.lat)/Se,!0),ft.x*=ot,ft.y*=ot,e>Ae&&_.zoom<1.38&&(_.lon=X(_.lon+(V==="intro"?.98:.49)*Se))}Bn(e,!h)}function Bn(e,d){(V==="intro"||V==="orbit")&&atlasSound.drawMeter(V),(V!=="detail"||O.open)&&no.reset();const h=Wo();if(d&&Sn(h),!O.open){ie.software=we.renderer==="canvas",ie.climate=cn(h,e),ie.still=B,ie.models=AtlasLandmarks.models(h,ie,we,le,e);const E=Ie()&&Ue.classList.contains("arrived"),J=E&&(H()||Xt);J&&zt(h);const Se=V==="detail"&&le[se]?.id||0;no.paint(h,E&&!J&&!Ee&&!Be.open&&!xo.open&&ie.models.find(Bt=>Bt.id===Se&&Bt.detail>.1),e,G),atlasSound.camera(Se,(h.heading??0)-(Le[Se]?.[0]??0),Mt.pitch,Mt.distance,2*h.frameX/ie.width-1,1-2*h.frameY/ie.height,H(),h.focus);const ot=ie.models[0]?.id,Tt=ot===11||ot===12?{...ie,age:0}:ie;we.draw(h,Tt),E&&!J&&zt(h),jo.draw(h,Tt)}bn(h,e),Ie()&&Ue.classList.contains("arrived")&&(u.inert=!0)}const An="yx-frame-250";let Tn=!1,jn=-1,Dn="",Wn=!1;const Fn=t("navigator"),Qn=e=>"images/thumb-"+e+".webp";function Jn(){try{Dn=localStorage.getItem(An)||""}catch{}return qt.findIndex(e=>e.key===Dn)}function ni(){Dn="";try{localStorage.removeItem(An)}catch{}Pn()}function ii(e){if(Dn!==e){Dn=e;try{localStorage.setItem(An,e)}catch{}}}function Hn(e,d){const h=e.children[d];h&&(e.scrollLeft=h.offsetLeft+(h.offsetWidth-e.clientWidth)/2)}function Pn(){const e=Jn(),d=qt[e],h=qt.length,E=d?le[d.i].name[G]:"";if(t("begin-film").querySelector("span").textContent=d?x("继续看 · "+E,"Resume · "+E):x("欣赏作品","View art"),t("archive-link").querySelector("span").textContent=x("影像档案 · "+h+" 幅","Archive · "+h),!!Wn){for(const J of[t("home-frames"),t("film-frames")])qt.forEach(({i:Se,n:ot},Tt)=>{const Bt=J.children[Tt];Bt.setAttribute("aria-label",ve(Tt+1)+" · "+describeFrame(le[Se],ot,G)),Bt.title=le[Se].name[G],J.id==="home-frames"&&Bt.toggleAttribute("data-last",Tt===e)});V==="intro"&&e>=0&&requestAnimationFrame(()=>Hn(t("home-frames"),e))}}function Zn(){const e=t("home-frames"),d=t("film-frames");for(const h of[e,d])qt.forEach(({key:E},J)=>{const Se=document.createElement("button"),ot=new Image;ot.alt="",ot.draggable=!1,ot.loading="lazy",ot.decoding="async",ot.fetchPriority="low",ot.src=Qn(E),ot.onerror=()=>{ot.remove(),Se.textContent=ve(J+1)},Se.append(ot),Se.onclick=()=>{h===e?_n(J):J!==st.index&&s(J-st.index)},h.append(Se)}),h.addEventListener("keydown",E=>{if(!["ArrowLeft","ArrowRight","Home","End"].includes(E.key))return;E.preventDefault();const J=Array.from(h.children).indexOf(E.target),Se=E.key==="Home"?0:E.key==="End"?qt.length-1:ze(J+(E.key==="ArrowLeft"?-1:1),qt.length);h.children[Se].focus({preventScroll:!0}),Hn(h,Se),h===d&&Se!==st.index&&s(Se-st.index)}),h.addEventListener("wheel",E=>{Math.abs(E.deltaX)>=Math.abs(E.deltaY)||E.ctrlKey||E.metaKey||(E.preventDefault(),h.scrollLeft+=E.deltaY)},{passive:!1});Wn=!0,Pn()}t("begin-trip").onclick=()=>t("enter").click(),t("begin-film").onclick=()=>_n(rt(0,Jn())),t("earth-index").onclick=()=>et(!0),t("put-away").onclick=()=>pt(!1),t("site-art").onclick=()=>pt(!0,Ue);let Vn=!1;t("film-place").onclick=()=>{Vn=!0,O.close()},window.addEventListener("pageshow",()=>{Wn&&Pn()}),window.addEventListener("storage",e=>{(e.key===An||e.key===null)&&Pn()});function _n(e){V!=="intro"||O.open||!qt[e]||(!we&&ce!==null&&(ce=null,t("begin-trip").removeAttribute("aria-busy"),t("begin-trip").querySelector("span").textContent=x("探索地球","Explore Earth")),Tn=!0,jn=-1,st.index=e,atlasSound.enter(),O.showModal(),s(0),atlasSound.hush(!0),l())}function ri(e,d,h){const E=le[d],J=t("film-frames"),Se=E.landing,ot=Se.region[G]+" · "+Se.place[G];t("film-caption").textContent=ot,t("film-place").setAttribute("aria-label",x("前往地标 · ","Visit landmark · ")+ot);const[Tt,Bt]=O.querySelector(".film-title").children;Tt.textContent=E.name[G],Bt.textContent=E.name[1-G],Bt.lang=x("en","zh-CN"),t("frame-number").textContent=ve(st.index+1)+" / "+ve(qt.length),t("frame-number").setAttribute("aria-label",x("全展第 "+(st.index+1)+" 幅，共 "+qt.length+" 幅","Image "+(st.index+1)+" of "+qt.length)),t("viewer").style.setProperty("--frame-tint",E.weather.rgb.join(" "));for(let lo=0;lo<J.children.length;lo++){const ho=J.children[lo];ho.setAttribute("aria-current",String(lo===st.index)),ho.tabIndex=lo===st.index?0:-1}const go=Fn.querySelector("img");go.src=Qn(e),requestAnimationFrame(()=>Hn(J,st.index))}function ai(){const e=Vn;if(Vn=!1,e){Tn?(Tn=!1,jn=-1,Lt(qt[st.index].i)):H()&&pt(!1);return}Tn&&(Tn=!1,jn=-1,V==="intro"&&(atlasSound.ambience(""),Pn()))}let Yn=0,Xn=0,Nn=null;function si(e,d){Yn=e*st.scale,Xn=d*st.scale;const h=me(1,ie.width/Yn),E=me(1,ie.height/Xn);if(Fn.hidden=st.scale<=1||h===1&&E===1||!t("original").naturalWidth,Fn.hidden)return;const J=Fn.querySelector("i");J.style.width=100*h+"%",J.style.height=100*E+"%",J.style.left=100*((1-h)/2-st.x/Yn)+"%",J.style.top=100*((1-E)/2-st.y/Xn)+"%"}function $n(e){if(Nn!==e.pointerId)return;const d=Fn.getBoundingClientRect();st.transition?.cancel(),st.x=(.5-(e.clientX-d.left)/d.width)*Yn,st.y=(.5-(e.clientY-d.top)/d.height)*Xn,o(),l()}const Un=Fn.querySelector("button");Un.onpointerdown=e=>{e.button===0&&(Nn=e.pointerId,Un.setPointerCapture(e.pointerId),$n(e))},Un.onpointermove=$n,Un.onlostpointercapture=()=>{Nn=null,O.open&&l()},Un.onkeydown=e=>{const d={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};if(!Object.prototype.hasOwnProperty.call(d,e.key))return;e.preventDefault();const[h,E]=d[e.key];st.x+=h*ie.width*.25,st.y+=E*ie.height*.25,o()},window.addEventListener("resize",()=>{O.open&&requestAnimationFrame(()=>Hn(t("film-frames"),st.index)),requestAnimationFrame(()=>a(t(O.open?"original":"plate-photo")))});async function ci(){t("load-error").classList.remove("delayed"),t("load-error").hidden=!0,t("retry-globe").onclick=()=>location.reload(),_o(),Ao(),window.addEventListener("resize",_o),window.ResizeObserver&&new ResizeObserver(()=>{(q.clientWidth!==ie.width||q.clientHeight!==ie.height)&&_o()}).observe(q);function e(){Xe!==location.hash&&(Xe=location.hash,hn())}window.addEventListener("popstate",e),window.addEventListener("hashchange",e),document.addEventListener("visibilitychange",()=>{dn=0,j.classList.toggle("paused",document.hidden)}),location.hash||(Zn(),j.classList.add("gallery-first"),t("stage").setAttribute("aria-busy","true"));const d=setTimeout(()=>{t("load-error").hidden=!1},5500);if(t("load-label").textContent=x("正在构建世界","Building the globe"),we=await AtlasPlanet.create(t("planet"),(h,E)=>{t("loaded").style.strokeDashoffset=100*(1-h/E),t("load-label").textContent=x("正在绘制地球","Rendering Earth")+"　"+h+" / "+E}).finally(()=>clearTimeout(d)),we.draw(Wo(),ie),t("load-error").hidden=!0,t("loaded").style.strokeDashoffset="0",t("load-label").textContent=x("地球已就绪","Earth is ready"),Wn||Zn(),t("stage").removeAttribute("aria-busy"),t("begin-trip").removeAttribute("aria-busy"),t("begin-trip").querySelector("span").textContent=x("探索地球","Explore Earth"),location.hash)hn();else if(ce!==null&&!O.open){const h=ce;ce=null,h<0?it():Lt(h)}else!B&&!O.open&&(Object.assign(_,{...Qe,zoom:.91,lon:89,air:1.32}),zo(Qe,2270,"intro"));qn(performance.now()),j.classList.remove("loading"),setTimeout(()=>{const h=document.createElement("style");h.textContent=`@font-face {
  font-family: Cormorant;
  font-weight: 300 700;
  font-display: swap;
  src: url("atlas/CormorantGaramond.ttf") format("truetype");
}
@font-face {
  font-family:"Atlas Song";
  font-weight:400 500;
  font-display:swap;
  src:url("atlas/AtlasSong.ttf") format("truetype");
}`,document.head.append(h);const E=document.querySelector("[data-yx-mark]");E&&(E.src="images/atlas-mark.png")},120),V==="intro"&&!O.open&&atlasSound.beginTitle()}ci().catch(e=>{console.error(e),j.classList.remove("gallery-first"),t("load-label").textContent=x("地球暂时无法载入","The globe could not load"),t("retry-globe").hidden=!1,t("load-error").hidden=!1})})();
