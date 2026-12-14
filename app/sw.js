'use strict';

// Only serve verified, complete editions. An interrupted install leaves the old
// worker and its cache in place. The next attempt can pick up verified files.
const files={"index.html":"421d3be1d15ba6dfe4d1689a5384707463ea66ba25a003cb7baa2df53506f2c8","portfolio.html":"941ce5ee11d2f96905d439de32a00ca596b6b173c8d23714487f3407f3ca7055","style.css":"7f02a17bffbb8dc9d8fad528561201d73411e7c7f473b4c59a3d2b16bdacba58","gallery.js":"665913fc50e5bfa5dee2ffb855299a94ee91e400e9d154c7735736bc389673b1","atlas/atlas.css":"1d74522e9b89836669cfbfcfea11adf012b7d92974baa2336b8c09bc00c4a8ad","atlas/atlas.js":"de5f05bd7b86d02f79adf33f4d13ba5afc4960a3b2faffa529e6249f7f35cd31","atlas/works.js":"e8379f257763ee023b01ac495a2452e9b5e03c930264ff54d31bb25d712943f9","atlas/mesh-worker.js":"70f85af598d8ba79b0eb6c001215471d9fe596736bdb0acf8d7118f63fd51721","atlas/planet.js":"a7dd589812a0e43512a3cbbd39abf1e057ff5c730c452ace0d9e72f5d2edfaad","atlas/sound.js":"242b455a53aea8db5b82d0be177f1bc5734d62719e23fc9d477fa0996d9cd20d","atlas/credits.html":"2e00403a310a29d27a8b60684539289fd262a667def6efdecc5819a8755a47c9","atlas/mineral.js":"428fd1fda49789b5c90515f236b003004c4f57283009e6aa50a6c0dc9de0b1a5","atlas/amber.js":"eccfd4550faed5b53d5a1701e3136b6976e318c4a5f211663a18cc9f1fbb9efb","atlas/blue.js":"06df3e5004df384e1146039d2c0acaab335fabee1dc09317567db79adb9fe210","atlas/grey.js":"bf1bdb5dcf7b3710766139e0a2182972c60962b2c05c7b386547a966b5835136","atlas/motion.js":"5000f48c4bf7e99684dd79c9a83fb3c77a163b7bbf28e92ca2ca0021151d3a80","atlas/trail.js":"a3c9bd4c328d43943c317084bdf27f92f563f50ef6f7192c700499d566419d8e","atlas/exhibition.css":"a5e77984a4e74ba28364703f562052c6ea8af800d31c390d1ebd29981777d8bc","atlas/motion.css":"648a0743579c8e3f4bf1c6904474926e747243b81bf317890d0a6bd8c1ac0141","atlas/paper.js":"ef0d9a40bedd49cb7cecb8164adbebed5632b21d7882c2a7328b9c207ec51c1d","atlas/sound.css":"c8a6d37cdb55d0fc79d40de53a15fd02f4d4f6b8a22ac9078637930ceacae234","atlas/cues.js":"4f76d733965d23f1350d55c86d1b975bdfe2fa701a0969bca51198008021da09","atlas/orbit.mp3":"ead0054ca9cf60f1891f86a83fa741143abe44d1e1e554ff31b2bb32947bf722","atlas/AtlasSong.ttf":"fffa2154d62c7129d9f7b8a5f2f907595843c3128898100982cac974a050f8d0","atlas/atlas-song-OFL.txt":"f0127fd855c62d5a23cfa588bfa5491041a7003b9c51e89cd5f29b967f7003fc","atlas/CormorantGaramond.ttf":"7258bf47ec3328c83682a4f85eac94468c900152835a6ab133845524412ddf60","atlas/cormorantgaramond-OFL.txt":"6f5a41d57400577a50aae88475b11f292f3d7de78ee7d5113c69577331d8ad31","atlas/compact.js":"314772c87b0ed4be912224e4fcf44b8288add61b66e074bd5ef5cb759fdc14c1","atlas/world.js":"c3e4ddcb967a2a7f2b8c5e5e99d5e8f0abfd735312f0f135a850f1b1f9d0aa89","images/atlas-mark.png":"df5f1fc970e6fbdc82deac26b3fd8c653192079283024ee53cb8a21eba504263","images/lumen.png":"95abe36d36abcc1be79c23d7cf27261db2e9b62d5b5985df7d508484d4ff8149","atlas/score-4.mp3":"a8204fee38e7c85275e4fcd092f24d23597164817b2334e93fa3c5edab8207b3","atlas/spatial-4-rest.mp3":"d16edc12fc18b05cf5497932b8a4a3071d501870d1f04531a2f27ac298813160","atlas/spatial-4-bass.mp3":"70fbd493ed24e58ffc51aae1e342c7ce0753ee5c4f8f7b5e6471a11e9f5deb58","atlas/spatial-4-bed.mp3":"ce3ce73c6ae7b13246d59aae9b39b1cad76323f7c8b712435e989c366c084227","atlas/spatial-4-focus.mp3":"1b03267da8b24a3a681e2d1c71a9f9cd775fded1e30ecced07b8f12c87a3995c","atlas/spatial-4-air.mp3":"574f6dda7b6d3719651ff0e6fc2ff496499edadcbf9da9dd7838f4b34ff034f7","atlas/spatial-4-room.flac":"0e731a742b75cbe66c78b25e280d136fdfc47a2d1e750fab1ca0fd130916beaa","atlas/region-4.js":"28f745626c20687caa2d31ad9c04763639bb229202841b2cd74366382acae2df","images/plate-14055-01.webp":"fd159eef734c7314db335bb607c6b3f6d054cfd74de36777b0d7eb85c885e036","atlas/motion-14055-01.js":"883d2fd15e3f6eb247ba5ea93d8b4dc783b583b2f107fc18523ca3c0efcde6c7","atlas/motion-14055-01-small.js":"72d175edd20dd8575f544503a35d20d352d5c2fe36d24f82db445a047affe9ff","images/thumb-14055-01.webp":"2bda6f9b27ed10aa549724c9113a522d7d8e3f525e117d4fcec406005c7b6faf","images/plate-14055-02.webp":"1ff70831bffb2b7f377f380d5ab579d837161bdd35a85024960f595a529fc9a2","atlas/motion-14055-02.js":"cddd664f6eff55a68fa68398ec89bb928a4347ec56260bc0682131826321515d","atlas/motion-14055-02-small.js":"bd526deb89cc1d9cf0f056315fe202d79fd3d5abbe096ba1875a88dd7434cfa0","images/thumb-14055-02.webp":"6bee54737533f80a053c949da5792471ee50000f9096b97a0eb57530af29adff","atlas/score-8.mp3":"cdc7ed4e7721e6f546dae73eb230cf0fb4ecc1ebd9d4d3bc25c169ad68401c6c","atlas/spatial-8-rest.mp3":"c8de507a950671d286ae41f81cc637d7696dced68cc47de1d9932e830169e2d4","atlas/spatial-8-bass.mp3":"a4100c35d4f70a28ffdaa6ba543ac7fbe6c0bb69f8761a773282b5539b444975","atlas/spatial-8-bed.mp3":"cf6467452ed5c67b6b6c39bcab1370453f14c220fbb835f3e17d0981b38191d3","atlas/spatial-8-focus.mp3":"a3f57a4846cff663ba6e87b01275c40dabef232829a1a9e665df42dfb026f45f","atlas/spatial-8-air.mp3":"27d458b232c538ccb8fca89cc93a8ccf7b67ec5870ecc2ac6ceb027f18e3c34b","atlas/spatial-8-room.flac":"c74e818a0f11c5fcf91f7376087acca0da8740c72251e9c9856d52c6972db3a9","atlas/region-8.js":"540ff2e5eb252b1ac09fa67e406d5f8ce51f95ffdc6db44cc962b9db57c51aee","images/plate-14056-03.webp":"a88a7423f7d4c359c36a28edb7c3499bce25e68a09fac84004ad8b13f4674787","atlas/motion-14056-03.js":"f813c67f9b92bcdf74ff90f86d642a2a9f6d40998dae94918c9227c7e7d552cd","atlas/motion-14056-03-small.js":"7119ead33d34d9682a26f330107af25549ff6de4cf665a1df8882396e66135f6","images/thumb-14056-03.webp":"f519d0844284eb39a0e4aca72a0788e69eb965346b5a13e0b8e2cde6a119ade8","atlas/score-7.mp3":"46275682dc668850a8c52ae65b632fd5e5bfcef8d773e9937592965ce642ca33","atlas/spatial-7-rest.mp3":"c477def6796198f4b97b7084f3a481b7aef7adc8f019b0166ff0557391d1e7c3","atlas/spatial-7-bass.mp3":"0806ce0d09085b9b3e518d584ac3a3c8b74a0e54cce4b7df24976fb36288e0e2","atlas/spatial-7-bed.mp3":"396fc4a89bf3b31d1a2b7612c6f9e184e9d306b40b126e9159d195bfbe0bd11a","atlas/spatial-7-focus.mp3":"2ec0572f248f9af0bda65d7b271d5edf32172fad61e149f0ad2af7d1c941324a","atlas/spatial-7-air.mp3":"afce7dac70fae3518aab64a54e1da3dfbe1758418d44f278acaa7ce3cbd7ba7e","atlas/spatial-7-room.flac":"4cbb8873a94f317162ed2203d7ec0d3de6502acd506a956c3ad9af77a1cb9256","atlas/region-7.js":"1abe0212d7b0c067b66bbd71292211bd2a3a35e09bb1af70bc2a9ad12b4f5fc2","images/plate-14056-02.webp":"6c1be4dcffaae7752b1b1cbdc4966b15e770374de08712620d6c0fe2b186a749","images/thumb-14056-02.webp":"2befeabc7f667db6ef62f17cf3a0b51a1a90c1faf6fd1d546e909aac4a701476","atlas/score-5.mp3":"ef14e7f59b57bfc79de40085d927bb6e68a826ed912e24576ffc73fef502f978","atlas/spatial-5-rest.mp3":"a1137aaa9917391aedfbaccee3d5859e024de178bd0fe9428da38d715f508a1a","atlas/spatial-5-bass.mp3":"a93a0abdfb9b0d83a08c79e530a1cc187df6e525550f65c3a2d437bd63ae2c46","atlas/spatial-5-bed.mp3":"2719c797a6dedf367db70ba7fd73272e684c9a660e6705a9496cd7202b78a6cd","atlas/spatial-5-focus.mp3":"a26f0399a304ed7208577638b9e486a06c1e603696293ae088c2160b21104ff3","atlas/spatial-5-air.mp3":"cd3bbef5926e4cdeb6c9a850ade316fcd10753b6a69b899f38abb4e0e0d47fd0","atlas/spatial-5-room.flac":"df6970f47af0a435aed62a92b9cb0f4b0abadfc0b8328faa248c76e9a985fed0","atlas/region-5.js":"7fd84b4a65865d220c9d042bc0f9264608980428dba2876c5bde1ce2656e6010","images/plate-14055-03.webp":"68c92f46f4e19014dbd07275206edbe54c2bd2e64720bac9d4d4699f4b4276b1","images/thumb-14055-03.webp":"2f1954b7b47f2c9d1c1b62acfa934adbaedf51407b546b18fc9b3d6e0e86b8dd","atlas/score-1.mp3":"7396546cc39a4ebc0ac6b300e35a6b57322ed06847371f9e141317f15f955215","atlas/spatial-1-rest.mp3":"a89faa03e01f777d7b017b4cc55b4a37e6267056714a00e0f487dfe97fa806dd","atlas/spatial-1-bass.mp3":"a84a39f313075ebbbefa8a5c0a0ff38eda393be415cce6261449f667cf41806d","atlas/spatial-1-bed.mp3":"c4ae0c065c43060c992525a2898bf83586d72d07b5bea9932dc03671cdb212aa","atlas/spatial-1-focus.mp3":"60c4d6acec1e3cd554e4809ab3c0b06e286d63780232a0186a66e3d54337f70c","atlas/spatial-1-air.mp3":"8070eaaebf5bc645cdba6b0192e1b8dbfd58b18895bfb79ed1536acb59570d87","atlas/spatial-1-room.flac":"02aec373fbddd94aded45829c9fe03270c64a433c1cbdea4f32faa113d21c209","images/plate-14054-01.webp":"5f327ea75cd645193495275626318ea85406651b8b353f224e88f06c948a5fc1","images/thumb-14054-01.webp":"b1eae257e5aa125e9a150d23df3768c84dad2337006a170693d0765284e0834e","atlas/score-6.mp3":"85b83e2d28ca9dc20b4d854b8beadaee9b10687523d86dc140aa49799f28ec3d","atlas/spatial-6-rest.mp3":"d7a50b757321d6a4de9fb7dfdaf4319f34773f755a406d505a2253167bce5a50","atlas/spatial-6-bass.mp3":"a14f14955039a713187f7ed3ba1e5ba0d8a50bd6f2fd91420f5e61ef874280e1","atlas/spatial-6-bed.mp3":"0f34865c57b6482784b64cf49824021d5adb7ca444d72c2141bdc8542afdafe9","atlas/spatial-6-focus.mp3":"68eae6ad2d5b507cdb4d1f26bdd5af96ca76cd538c63add2399a344a6c831e03","atlas/spatial-6-air.mp3":"f6915482bbac01db26d9023e714e5b8c5591f611091d9a26bb180763b8655a94","atlas/spatial-6-room.flac":"02272811d5b3650a48006150e9b7307d4c29636df9c7d69256db6b4d6e38182b","atlas/region-6.js":"32a11a4ebc018817215c694616bd19057430926f08dac8a2bc8df85ae54e22e9","images/plate-14056-01.webp":"317e7bb1c3e778e9f7785a3dcbcc49b2df174269fa01777e536e7f5f4de8e685","images/thumb-14056-01.webp":"142c26d67852c20c4f1f16b4fd7e734abd8273866d2e6bd6ce97d39c86e30f07","atlas/score-9.mp3":"c991e511566e31fbb7789f11a8b055eadb7e7e8e64eed73af7eb863b7de19960","atlas/spatial-9-rest.mp3":"2d701ce2de46a3e83c6c8b6ea6e67aa44626404ac81a6656f05f52b8dca2d0c1","atlas/spatial-9-bass.mp3":"8d15cdd06f5b0c5d4509fed0ec8c75dc7f375ce4ea4bd18fa891d9932fe0768f","atlas/spatial-9-bed.mp3":"ba45ff3a807db28f9b5afc9a96ce3771dcb69f8de58d72a69cdc8ed8e733f4a3","atlas/spatial-9-focus.mp3":"cd8203030bac8cf546fdc508957c011b3b36864896fc59eaea4dc760deb23c09","atlas/spatial-9-air.mp3":"f5accf78834ad344133d276cd654c869bbb3e577c8430b426323864eff963332","atlas/spatial-9-room.flac":"eb5013e9d17423221b0ef34457020bb6d8c0d9a169054a54247f644a6e98771f","atlas/region-9.js":"6ab69bd117af0352e6ea98cb8a5e6aebd642f23b9eaf55dece4f793f7eafbbd6","images/plate-14057-01.webp":"f4f9f47ee5e710d12f5fcc91c766b7841c11784da379bbd68783c0d04eadc4ce","images/thumb-14057-01.webp":"4502de519aaa2f722b16fdf8a04804218cdfefeef5b721ffd1d3170b15718dbd","images/plate-14057-02.webp":"2c9e0c687a8b0783fd301a5195dea0c33ffecf3381465082599afcd2de1734de","images/thumb-14057-02.webp":"1d36694111a197ac18f1d0870b97496dafef41aa5b403d4cbf74ad7979414c95","images/plate-0009-03.webp":"0573ebced0d747005486b543d01ba5238f48b05cef2570fc0dfe82b07ef6074c","images/thumb-0009-03.webp":"33fc948f0fc66b7f6ee18a08b8e790432863a5b8407e826ecab834293f392d76","images/plate-0009-04.webp":"58556a946ddccef68dd71026840ee669af178bcd60344cdf3cf8245e7d117dbb","images/thumb-0009-04.webp":"de9ccbda92a0532dd5e71316dba432277c3dbbff11e10681bda83a0be650053d","images/plate-0009-05.webp":"db266067d06164f90416097514af18ee32437f21ef8e3f2a3e8ba985b2473f79","images/thumb-0009-05.webp":"c5f7bba4a8f923a886b561ef44f8ccb16224ac4461703195d26b0080bb27e7d2","atlas/score-10.mp3":"a3090a0456819319ebf2e95433bf95698b730da4b97e2eab84a4035111dd0af2","atlas/spatial-10-rest.mp3":"4c2d1d82b3e5bd125ba12feb91ac267ad3673f2ff29623bcc628feca87263a19","atlas/spatial-10-bass.mp3":"3d309e5812b29b935b76981a97944f07b4880ab0f8cb4e231a5e60c925bb106e","atlas/spatial-10-bed.mp3":"f415ea117a5bcda7923d8e3fbf6792e2f61d945d7493a144a7a8012f1c172c3c","atlas/spatial-10-focus.mp3":"428a0ffc4c9d2571b2686be207c0151616632f7e0d1d9925e57186a646929c4f","atlas/spatial-10-air.mp3":"71ee14bdf2ed483482271da6ce7d11b77435d3ebbb95b9e0e4aadd18f9f3f58d","atlas/spatial-10-room.flac":"2f5b5417bdd1c515dfa54269c32811836aed750efab3b48b6b1621189be6c48e","atlas/region-10.js":"b6ebfe082de8a4308bee292d5241fa044dd40a1dbe24087ce542883244bc745e","images/plate-14057-03.webp":"f441ab5dd4e8b7383be5bff45d8ee04001c3f91756b66ee8e39726bc87665efa","images/thumb-14057-03.webp":"b47078b5236c03ffc2f1521d3d9471c0dcb615b0f4f70476a59c9023c4dd73ee","atlas/score-11.mp3":"d5dafb38151ec3af23c0810537bcf7705a2566b7455a9a303cde0d4fd9e5e289","atlas/spatial-11-rest.mp3":"bbeea916a159005083502746f98cf1322d2a259398b707e1b7a9e8d1a3626e87","atlas/spatial-11-bass.mp3":"aef6251ac9c5a1a7469d7646757e7f376d17f3adb580f7e4ea4be6ed76c5b9f3","atlas/spatial-11-bed.mp3":"d4d2d6ed70ea5fbe12f61ae83c24ce498fd70200986f049a3776cbf842bea943","atlas/spatial-11-focus.mp3":"fddea7a14a0fbcf5f054da80d0cc90b947bbfef4a6c6db26ffa7690890dfc0fe","atlas/spatial-11-air.mp3":"4a8f59d61f92fc221555f5270842dd3383ffc0e682e0b38d1916e714f69511a9","atlas/spatial-11-room.flac":"4e0ad498f5bfd396e5bfa8efbcc64049bd943e9cd2d37a3c8f1177dd93cc6bfc","atlas/region-11.js":"549df2460eed405f7a77bbead3cb9073106061051cf9b83e039fa06a5b62cda7","images/plate-0011-01.webp":"663245ae3ab74f276f01e3430cd5991f092ef953410d5efb316bae610d27526e","atlas/motion-0011-01.js":"933010717bcc835b9e4bfca06a3ccab61a2b7c68cacfa72923c7455a303d4471","atlas/motion-0011-01-small.js":"765390546f51cfed4cd65b30ab507ea4b7851d227d6f86a3814ce3b2459d7ca3","images/thumb-0011-01.webp":"78b73f98d0902017801841a82589a28d4c8a2c711dc61c600ed721c75bca3d42","phone.css":"5c5eb9e0f2ecbb4b4f7afbd52e78f9fd86a2318e76a4c32fef0d2b4cda457429","images/touch-icon.png":"054ca2856ce86ca5417aedc1ecbe3eee58903c6b09c4009437e95171a99cce35","images/icon-192.png":"cea931eb0ad9b15ccd339da0acd2303de7fed4971be94bc8d16790409f178dc3","images/icon-512.png":"4461f476ce65701dd176e94e06bdc2ec69abe8a090e830f7ddeb4d3bfe77e60a","manifest.webmanifest":"5d15912dec2ba9588e6182d694104d96224d8830491ef0ac8f1317a4ceeecac6","offline.css":"6a1b1404e3d2d4089c23bf9a8388dc2f246eb2611a9e244988f9b9293f624565","atlas/immersion.js":"1d9e898a2af94897ab8d1b4cde54b6a9d46c07cfe8fee76aa2eddb790b7d5fab","atlas/cues-ui.js":"c295d0e184f75e7c6c5699fd69af23c2498a6945e9664e3cf80a20f808b7f427","atlas/cues-travel.js":"214c63a33c656bc6182dce26ca82957d6610c9f318ffe54c540ba4b1aa5fb15f","offline.js":"a01211ecc38f9c6d359a879460d38f3c6ecf4173e2cdc3457e9b21c3e094f9f7"};
const root=self.registration.scope;
const prefix='yuxiao:'+new URL(root).pathname+':';
const edition=prefix+'c9625a0ac1999d04';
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
        if (stored) {
          // Web audio elements can request a byte range even for cached music.
          const range=req.headers.get('Range');
          if (range && /\.(mp3|flac)$/.test(name)) {
            const match=/^bytes=(\d*)-(\d*)$/.exec(range);
            const data=await stored.blob(),size=data.size;
            const start=match?.[1]?Number(match[1]):Math.max(0,size-Number(match?.[2]));
            const end=match?.[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
            if (!match || start>end || !Number.isFinite(start)) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
            return new Response(data.slice(start,end+1),{status:206,headers:{
              'Content-Type':stored.headers.get('Content-Type'),'Accept-Ranges':'bytes',
              'Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+size
            }});
          }
          return stored;
        }
      }
    } catch { /* Network remains available if storage is denied. */ }
    return fetch(req);
  })());
});
