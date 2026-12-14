'use strict';

// Only serve verified, complete editions. An interrupted install leaves the old
// worker and its cache in place. The next attempt can pick up verified files.
const files={"index.html":"6d89428f399d18a7f20796d1b7368647c3b1bcdbabc5ec7269a2727155f84ef3","portfolio.html":"941ce5ee11d2f96905d439de32a00ca596b6b173c8d23714487f3407f3ca7055","style.css":"7f02a17bffbb8dc9d8fad528561201d73411e7c7f473b4c59a3d2b16bdacba58","gallery.js":"f59d24f8778112e1415f00b0fb6f7c2e9a072acc2faf871cc64d66d2f33e1ee0","atlas/atlas.css":"1d74522e9b89836669cfbfcfea11adf012b7d92974baa2336b8c09bc00c4a8ad","atlas/atlas.js":"40a68d2af44a49f8d93330851fb4b813909bc58e3e31bdaab3b70e4c39aa1a5d","atlas/works.js":"e8379f257763ee023b01ac495a2452e9b5e03c930264ff54d31bb25d712943f9","atlas/mesh-worker.js":"70f85af598d8ba79b0eb6c001215471d9fe596736bdb0acf8d7118f63fd51721","atlas/planet.js":"a7dd589812a0e43512a3cbbd39abf1e057ff5c730c452ace0d9e72f5d2edfaad","atlas/sound.js":"4b84e7ec3bc33bd29d4394c0d1fd865c8bef335ad82cb19ce237354ba5500c5b","atlas/credits.html":"2e00403a310a29d27a8b60684539289fd262a667def6efdecc5819a8755a47c9","atlas/mineral.js":"428fd1fda49789b5c90515f236b003004c4f57283009e6aa50a6c0dc9de0b1a5","atlas/amber.js":"eccfd4550faed5b53d5a1701e3136b6976e318c4a5f211663a18cc9f1fbb9efb","atlas/blue.js":"06df3e5004df384e1146039d2c0acaab335fabee1dc09317567db79adb9fe210","atlas/grey.js":"bf1bdb5dcf7b3710766139e0a2182972c60962b2c05c7b386547a966b5835136","atlas/motion.js":"5000f48c4bf7e99684dd79c9a83fb3c77a163b7bbf28e92ca2ca0021151d3a80","atlas/trail.js":"a3c9bd4c328d43943c317084bdf27f92f563f50ef6f7192c700499d566419d8e","atlas/exhibition.css":"a5e77984a4e74ba28364703f562052c6ea8af800d31c390d1ebd29981777d8bc","atlas/motion.css":"648a0743579c8e3f4bf1c6904474926e747243b81bf317890d0a6bd8c1ac0141","atlas/paper.js":"ef0d9a40bedd49cb7cecb8164adbebed5632b21d7882c2a7328b9c207ec51c1d","atlas/sound.css":"c8a6d37cdb55d0fc79d40de53a15fd02f4d4f6b8a22ac9078637930ceacae234","atlas/cues.js":"4f76d733965d23f1350d55c86d1b975bdfe2fa701a0969bca51198008021da09","atlas/orbit.mp3":"12f42363ff223400886369bc950be14015c4183395f11ca1b63e65d8da10f02f","atlas/AtlasSong.ttf":"fffa2154d62c7129d9f7b8a5f2f907595843c3128898100982cac974a050f8d0","atlas/atlas-song-OFL.txt":"f0127fd855c62d5a23cfa588bfa5491041a7003b9c51e89cd5f29b967f7003fc","atlas/CormorantGaramond.ttf":"7258bf47ec3328c83682a4f85eac94468c900152835a6ab133845524412ddf60","atlas/cormorantgaramond-OFL.txt":"6f5a41d57400577a50aae88475b11f292f3d7de78ee7d5113c69577331d8ad31","atlas/compact.js":"314772c87b0ed4be912224e4fcf44b8288add61b66e074bd5ef5cb759fdc14c1","atlas/world.js":"c3e4ddcb967a2a7f2b8c5e5e99d5e8f0abfd735312f0f135a850f1b1f9d0aa89","images/atlas-mark.png":"df5f1fc970e6fbdc82deac26b3fd8c653192079283024ee53cb8a21eba504263","images/lumen.png":"95abe36d36abcc1be79c23d7cf27261db2e9b62d5b5985df7d508484d4ff8149","atlas/score-4.mp3":"7fc1775fc90c28dc9a6e7884f968cb50869b95e455aafbf6aa7c8cbd0e3e09d4","atlas/spatial-4-rest.mp3":"b4751ac50f925f6e71b97d0c1a67cfe2f5eaf6112da1834b8252ff0aadff58ef","atlas/spatial-4-bass.mp3":"925787346377bc67afd1ed939199c1aac12242a29010495e3ed87752e4b038f9","atlas/spatial-4-bed.mp3":"6e09458a40c7e5a4c1e2bad557eba2011d74cb95787466f07f3b15282bc9dc0b","atlas/spatial-4-focus.mp3":"aa062a1f2a3c49048049e7ab6c68cfe659a78c05cb44698162746947bcb6c97f","atlas/spatial-4-air.mp3":"aa0e881e2debce0c2b33c75b5590ebd18bcf81f6722a3f51511d561ca2ca3b92","atlas/spatial-4-room.flac":"0e731a742b75cbe66c78b25e280d136fdfc47a2d1e750fab1ca0fd130916beaa","atlas/region-4.js":"28f745626c20687caa2d31ad9c04763639bb229202841b2cd74366382acae2df","images/plate-14055-01.webp":"fd159eef734c7314db335bb607c6b3f6d054cfd74de36777b0d7eb85c885e036","atlas/motion-14055-01.js":"883d2fd15e3f6eb247ba5ea93d8b4dc783b583b2f107fc18523ca3c0efcde6c7","atlas/motion-14055-01-small.js":"72d175edd20dd8575f544503a35d20d352d5c2fe36d24f82db445a047affe9ff","images/thumb-14055-01.webp":"2bda6f9b27ed10aa549724c9113a522d7d8e3f525e117d4fcec406005c7b6faf","images/plate-14055-02.webp":"1ff70831bffb2b7f377f380d5ab579d837161bdd35a85024960f595a529fc9a2","atlas/motion-14055-02.js":"cddd664f6eff55a68fa68398ec89bb928a4347ec56260bc0682131826321515d","atlas/motion-14055-02-small.js":"bd526deb89cc1d9cf0f056315fe202d79fd3d5abbe096ba1875a88dd7434cfa0","images/thumb-14055-02.webp":"6bee54737533f80a053c949da5792471ee50000f9096b97a0eb57530af29adff","atlas/score-8.mp3":"9a74e162d91230d84a7f19accda6dd37cbf1818022fd635daa4ac934edaae8c0","atlas/spatial-8-rest.mp3":"90291f81590f39a60fa2c7c136794a22f3a132c084e206c4d6a443c63c175864","atlas/spatial-8-bass.mp3":"fcfcef32a71175f39c083bab34266f7e971031fdd86610c0bcfd84d69672ae19","atlas/spatial-8-bed.mp3":"a195324a0bda39ddedb770e5fcbabdbf3bbf36cd80c5e7f9b7f5dc0e58f72341","atlas/spatial-8-focus.mp3":"3cf81264d31d081dcbd9689675de920888df73dbef3b3fca9935a7acb9ef4530","atlas/spatial-8-air.mp3":"95ccb505c90dad9bd6ac034d0f67756a290c94820392047f700d67d1410e8140","atlas/spatial-8-room.flac":"c74e818a0f11c5fcf91f7376087acca0da8740c72251e9c9856d52c6972db3a9","atlas/region-8.js":"540ff2e5eb252b1ac09fa67e406d5f8ce51f95ffdc6db44cc962b9db57c51aee","images/plate-14056-03.webp":"a88a7423f7d4c359c36a28edb7c3499bce25e68a09fac84004ad8b13f4674787","atlas/motion-14056-03.js":"f813c67f9b92bcdf74ff90f86d642a2a9f6d40998dae94918c9227c7e7d552cd","atlas/motion-14056-03-small.js":"7119ead33d34d9682a26f330107af25549ff6de4cf665a1df8882396e66135f6","images/thumb-14056-03.webp":"f519d0844284eb39a0e4aca72a0788e69eb965346b5a13e0b8e2cde6a119ade8","atlas/score-7.mp3":"1b4e5bba7addad8b093190559363771fb906fda774d6c5aefe8e65b9808d226b","atlas/spatial-7-rest.mp3":"a8e6ac04a693c6c163df5fbe1923a18021c107ea588bafe01b1c3791318f6ac9","atlas/spatial-7-bass.mp3":"076afd68422bac00e093a09c3f9a73f1ec0c51292a8fcd314476a682ab0c5771","atlas/spatial-7-bed.mp3":"75f8ec9ccc8177125e19483e0338431b3b9b26e0a8a515c7345da388e5721b85","atlas/spatial-7-focus.mp3":"6862b1ff0cf73357bab790255abf8d6d10b14085228498847d46d2577b383834","atlas/spatial-7-air.mp3":"f86714f8877af03026c4a60a15e7c3ec19719ad3586204ab6b8303ab874fd244","atlas/spatial-7-room.flac":"4cbb8873a94f317162ed2203d7ec0d3de6502acd506a956c3ad9af77a1cb9256","atlas/region-7.js":"1abe0212d7b0c067b66bbd71292211bd2a3a35e09bb1af70bc2a9ad12b4f5fc2","images/plate-14056-02.webp":"6c1be4dcffaae7752b1b1cbdc4966b15e770374de08712620d6c0fe2b186a749","images/thumb-14056-02.webp":"2befeabc7f667db6ef62f17cf3a0b51a1a90c1faf6fd1d546e909aac4a701476","atlas/score-5.mp3":"b6eb3f339869e5350189ae88f3f7046906c91314d875c2cb59d2e319bc1e887a","atlas/spatial-5-rest.mp3":"e1edd822166fe2be25fecb66a0417d33afe6aa04614e5f5503f90f9f0f5fba4d","atlas/spatial-5-bass.mp3":"b26a665d765e0c747c422657bf0a38e4384798ff849001fbf2137b6d5eed6841","atlas/spatial-5-bed.mp3":"bdc7c76f98cc9e80177b1d66e9542bc7f9eb8d8cb09d213ccc352779f78e5f14","atlas/spatial-5-focus.mp3":"1d199a5e8a2cc1f23aaca6d59fe9a93ee8b00c7337b8e94e4ed771e589ddb433","atlas/spatial-5-air.mp3":"51ee44701028c28b9a31417afc2b545660ff4abb9ffa40923106e65d7628e9eb","atlas/spatial-5-room.flac":"df6970f47af0a435aed62a92b9cb0f4b0abadfc0b8328faa248c76e9a985fed0","atlas/region-5.js":"7fd84b4a65865d220c9d042bc0f9264608980428dba2876c5bde1ce2656e6010","images/plate-14055-03.webp":"68c92f46f4e19014dbd07275206edbe54c2bd2e64720bac9d4d4699f4b4276b1","images/thumb-14055-03.webp":"2f1954b7b47f2c9d1c1b62acfa934adbaedf51407b546b18fc9b3d6e0e86b8dd","atlas/score-1.mp3":"f7e6571708f58db96196535255a92cb9e9f1cfbd9bd7a55a5f9f44b74faec1a0","atlas/spatial-1-rest.mp3":"f72c83ad41a45739a6ae06e121f51c348842f40b4a4270711d6e0b84c607fba3","atlas/spatial-1-bass.mp3":"941b0b3f75863b29eef472cf5f7f9f32bbc89593e8383ed989eda578272b5d41","atlas/spatial-1-bed.mp3":"8fcbf97e9486510d074a69ea5663581edf81aa76b8fba959977895d66e0808d1","atlas/spatial-1-focus.mp3":"10cb0929bb1dbf18b96aa1dde70e2a096bc7d9189cef0b92c3da878d184c217e","atlas/spatial-1-air.mp3":"f7d607b7a452ad3d81d9886209a8e78a5202f2bbcc0d36fdb28d1f2344d9ce78","atlas/spatial-1-room.flac":"02aec373fbddd94aded45829c9fe03270c64a433c1cbdea4f32faa113d21c209","images/plate-14054-01.webp":"5f327ea75cd645193495275626318ea85406651b8b353f224e88f06c948a5fc1","images/thumb-14054-01.webp":"b1eae257e5aa125e9a150d23df3768c84dad2337006a170693d0765284e0834e","atlas/score-6.mp3":"ae5394f07948ea2e566e4ee5201a6ce7a67c9f47e7b95aec8dccf9140633cc7b","atlas/spatial-6-rest.mp3":"1dc33127e1db0264b829cd9c439ab12cd9e87c21b9a0cd4e99fd47b41edb1d9f","atlas/spatial-6-bass.mp3":"f7d02b3c311b2c013869079c66770c57561b0af62c0573feabe272a85e1446ed","atlas/spatial-6-bed.mp3":"8cafc5c81c53361e621874a3e8848774c07a419d0d73cb854b7432256ebf60b7","atlas/spatial-6-focus.mp3":"db059c9bdb8fb92ef8d1e6eee96ecc926f0f6414952856e39329b03a153f7bdb","atlas/spatial-6-air.mp3":"0353b08f4f1c446afb8329c5e4a4666c42a350ac88b33e58a004d359b886a455","atlas/spatial-6-room.flac":"02272811d5b3650a48006150e9b7307d4c29636df9c7d69256db6b4d6e38182b","atlas/region-6.js":"32a11a4ebc018817215c694616bd19057430926f08dac8a2bc8df85ae54e22e9","images/plate-14056-01.webp":"317e7bb1c3e778e9f7785a3dcbcc49b2df174269fa01777e536e7f5f4de8e685","images/thumb-14056-01.webp":"142c26d67852c20c4f1f16b4fd7e734abd8273866d2e6bd6ce97d39c86e30f07","atlas/score-9.mp3":"69bf21aaeb2b68abcfe7f8a1e70c5ebe8dedc8513820c59980e89fc14303e289","atlas/spatial-9-rest.mp3":"6b74a4736c822e40298ac381b23ae2204fad5c83dd22442936a780e272a56106","atlas/spatial-9-bass.mp3":"94434baf52a49df26957c74e950994a968b24c2c1c895a49d952e3388c7b9767","atlas/spatial-9-bed.mp3":"85f175f481278537cd29b0a6fa1eae833923347954541d15b47603c1c218d518","atlas/spatial-9-focus.mp3":"353e8c862d026c3b20ebe42e978177f7151337367b0299cfe91581729c7a0b7b","atlas/spatial-9-air.mp3":"75890ba62506969e654383445ac4ab6e25f174329340cebbd46a5ab2cd688755","atlas/spatial-9-room.flac":"eb5013e9d17423221b0ef34457020bb6d8c0d9a169054a54247f644a6e98771f","atlas/region-9.js":"6ab69bd117af0352e6ea98cb8a5e6aebd642f23b9eaf55dece4f793f7eafbbd6","images/plate-14057-01.webp":"f4f9f47ee5e710d12f5fcc91c766b7841c11784da379bbd68783c0d04eadc4ce","images/thumb-14057-01.webp":"4502de519aaa2f722b16fdf8a04804218cdfefeef5b721ffd1d3170b15718dbd","images/plate-14057-02.webp":"2c9e0c687a8b0783fd301a5195dea0c33ffecf3381465082599afcd2de1734de","images/thumb-14057-02.webp":"1d36694111a197ac18f1d0870b97496dafef41aa5b403d4cbf74ad7979414c95","images/plate-0009-03.webp":"0573ebced0d747005486b543d01ba5238f48b05cef2570fc0dfe82b07ef6074c","images/thumb-0009-03.webp":"33fc948f0fc66b7f6ee18a08b8e790432863a5b8407e826ecab834293f392d76","images/plate-0009-04.webp":"58556a946ddccef68dd71026840ee669af178bcd60344cdf3cf8245e7d117dbb","images/thumb-0009-04.webp":"de9ccbda92a0532dd5e71316dba432277c3dbbff11e10681bda83a0be650053d","images/plate-0009-05.webp":"db266067d06164f90416097514af18ee32437f21ef8e3f2a3e8ba985b2473f79","images/thumb-0009-05.webp":"c5f7bba4a8f923a886b561ef44f8ccb16224ac4461703195d26b0080bb27e7d2","atlas/score-10.mp3":"ba681e079e8032bab9daa77b2dc86dd9861f59ccd927e6b19cbaee6e0c28f1b8","atlas/spatial-10-rest.mp3":"1118fb75c5b39f79d300a3ea95c2ba704026ba18f8dede062a77be47b343a667","atlas/spatial-10-bass.mp3":"181e6be9c17af056c195b7eb1d7b7ebeb7f7493b9d95869d4b3ed98c5948839d","atlas/spatial-10-bed.mp3":"9313cb21a2edcf311fa4686e3a8fc8ffadd7c9f3e738e1ea9cfc98cab3d50c7a","atlas/spatial-10-focus.mp3":"a72f427a319305a2b927fbe6726cbcf9e63a544440bf10f3a6f17a82faf7fffb","atlas/spatial-10-air.mp3":"f7c681dafc6d11d543d4b146722c80ee89bb3b9d063596366e21c14f6952ddca","atlas/spatial-10-room.flac":"2f5b5417bdd1c515dfa54269c32811836aed750efab3b48b6b1621189be6c48e","atlas/region-10.js":"b6ebfe082de8a4308bee292d5241fa044dd40a1dbe24087ce542883244bc745e","images/plate-14057-03.webp":"f441ab5dd4e8b7383be5bff45d8ee04001c3f91756b66ee8e39726bc87665efa","images/thumb-14057-03.webp":"b47078b5236c03ffc2f1521d3d9471c0dcb615b0f4f70476a59c9023c4dd73ee","atlas/score-11.mp3":"2db2481ef458ead5a1658b11864c1653b409707714507ee576ab156765baf620","atlas/spatial-11-rest.mp3":"5105134401e873811268d94350481945d0c0eaf25864e92f7c27b3768d2528a5","atlas/spatial-11-bass.mp3":"9def63611e32374eb78be5b79b8f3f54cb7eec5b2432bb45fd4f44e0eb8f1ad1","atlas/spatial-11-bed.mp3":"d4ea4d3a684c503f58698ce45a2b4a7e1d2d76a67a893d1152a20894eebe00e8","atlas/spatial-11-focus.mp3":"922bd74eee82303d1f94cc42f5cd4976982836f4809b60e17f549cd896640648","atlas/spatial-11-air.mp3":"ff60f17a044cb56f09ef42d4e03694009808f68f8f6d1f1fc59d1c9cdde13b34","atlas/spatial-11-room.flac":"4e0ad498f5bfd396e5bfa8efbcc64049bd943e9cd2d37a3c8f1177dd93cc6bfc","atlas/region-11.js":"549df2460eed405f7a77bbead3cb9073106061051cf9b83e039fa06a5b62cda7","images/plate-0011-01.webp":"663245ae3ab74f276f01e3430cd5991f092ef953410d5efb316bae610d27526e","atlas/motion-0011-01.js":"933010717bcc835b9e4bfca06a3ccab61a2b7c68cacfa72923c7455a303d4471","atlas/motion-0011-01-small.js":"765390546f51cfed4cd65b30ab507ea4b7851d227d6f86a3814ce3b2459d7ca3","images/thumb-0011-01.webp":"78b73f98d0902017801841a82589a28d4c8a2c711dc61c600ed721c75bca3d42","phone.css":"5c5eb9e0f2ecbb4b4f7afbd52e78f9fd86a2318e76a4c32fef0d2b4cda457429","images/touch-icon.png":"054ca2856ce86ca5417aedc1ecbe3eee58903c6b09c4009437e95171a99cce35","images/icon-192.png":"cea931eb0ad9b15ccd339da0acd2303de7fed4971be94bc8d16790409f178dc3","images/icon-512.png":"4461f476ce65701dd176e94e06bdc2ec69abe8a090e830f7ddeb4d3bfe77e60a","manifest.webmanifest":"5d15912dec2ba9588e6182d694104d96224d8830491ef0ac8f1317a4ceeecac6","offline.css":"6a1b1404e3d2d4089c23bf9a8388dc2f246eb2611a9e244988f9b9293f624565","atlas/immersion.js":"7693d8b3d162cdd2a7773896d94b82ed3657f604898a7f26bc9f4406e0782712","offline.js":"92a5ac7a45098d9a7be8879bbddb962384c373f80b4cf44793b0d264973b1f60"};
const root=self.registration.scope;
const prefix='yuxiao:'+new URL(root).pathname+':';
const edition=prefix+'277b158dce870441';
const url=path=>new URL(path,root).href;
const receipt=url('.saved');
let job,ready=false;
async function tell(value) {
  for (const client of await self.clients.matchAll({includeUncontrolled:true})) {
    if (client.url.startsWith(root)) client.postMessage({type:'atlas-copy',...value});
  }
}
async function previous() {
  for (const key of await caches.keys()) {
    if (!key.startsWith(prefix)||key===edition) continue;
    const cache=await caches.open(key);
    const marker=await cache.match(receipt);
    if (marker) return {cache,hashes:await marker.json().catch(()=>({}))};
  }
}
async function save(old,progress) {
  const cache=await caches.open(edition);
  const queue=Object.keys(files);
  const total=queue.length;
  let done=0,failed=false;
  async function next() {
    while (queue.length && !failed) {
      const name=queue.shift(),key=url(name);
      try {
        if (!await cache.match(key)) {
          let response=old && old.hashes[name]===files[name] && await old.cache.match(key);
          if (!response) {
            const c=new AbortController();
            const timeout=setTimeout(()=>c.abort(),45000);
            try {
              const res=await fetch(key+'?v='+files[name].slice(0,16),{cache:'no-store',signal:c.signal});
              if (!res.ok || res.redirected || res.status!==200) throw Error(name);
              const bytes=await res.arrayBuffer();
              const sum=await crypto.subtle.digest('SHA-256',bytes);
              if (Array.from(new Uint8Array(sum),n=>n.toString(16).padStart(2,'0')).join('')!==files[name]) throw Error(name);
              response=new Response(bytes,{headers:{'Content-Type':res.headers.get('Content-Type')||'application/octet-stream'}});
            } finally { clearTimeout(timeout); }
          }
          await cache.put(key,response);
        }
        done++;
        if (progress) await tell({state:'busy',done,total});
      } catch { failed=true; }
    }
  }
  await Promise.all([next(),next(),next()]);
  if (failed || done!==total) throw Error('Copy incomplete');
  await cache.put(receipt,new Response(JSON.stringify(files)));
  ready=true;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const old=await previous();
  if (old) await save(old,false);
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key!==edition) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('message',event=>{
  if (!event.source?.url.startsWith(root)) return;
  if (event.data==='activate') {event.waitUntil(self.skipWaiting());return;}
  if (!['save','status'].includes(event.data)) return;
  event.waitUntil((async()=>{
    if (job) return job;
    const cache=await caches.open(edition);
    if (await cache.match(receipt)) {
      if ((await cache.keys()).length===Object.keys(files).length+1 && await cache.match(url('index.html'))) {
        ready=true;
        return tell({state:'saved'});
      }
      ready=false;
      await cache.delete(receipt);
    }
    if (event.data==='status') return tell({state:'idle'});
    if (!job) job=save(null,true).then(()=>tell({state:'saved'}),()=>tell({state:'retry'})).finally(()=>{job=null;});
    await job;
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if (req.method!=='GET' || !req.url.startsWith(root)) return;
  let name=req.url.slice(root.length).split(/[?#]/,1)[0] || 'index.html';
  // A visitor may bookmark the invitation itself from Safari. If the origin
  // cannot be reached, that icon should also open the saved exhibition.
  if (name==='install.html' && req.mode==='navigate') {
    event.respondWith(fetch(req).catch(async()=>{
      const cache=await caches.open(edition);
      if (await cache.match(receipt)) return cache.match(url('index.html'));
      return Response.error();
    }));
    return;
  }
  if (!Object.prototype.hasOwnProperty.call(files,name)) return;
  event.respondWith((async()=>{
    try {
      const cache=await caches.open(edition);
      if (!ready) ready=!!await cache.match(receipt);
      if (ready) {
        const stored=await cache.match(url(name));
        if (stored) return stored;
      }
    } catch { /* Network remains available if storage is denied. */ }
    return fetch(req);
  })());
});
