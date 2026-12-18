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

