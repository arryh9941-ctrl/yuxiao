'use strict';

// The installer pins the browser runtime. Updates may replace catalog data and
// named media only. Neither the manifest nor its scene records are evaluated.
const config = {"files":{"atlas/AtlasSong.ttf":"fffa2154d62c7129d9f7b8a5f2f907595843c3128898100982cac974a050f8d0","atlas/CormorantGaramond.ttf":"7258bf47ec3328c83682a4f85eac94468c900152835a6ab133845524412ddf60","atlas/amber.js":"eccfd4550faed5b53d5a1701e3136b6976e318c4a5f211663a18cc9f1fbb9efb","atlas/atlas-song-OFL.txt":"f0127fd855c62d5a23cfa588bfa5491041a7003b9c51e89cd5f29b967f7003fc","atlas/atlas.css":"1d74522e9b89836669cfbfcfea11adf012b7d92974baa2336b8c09bc00c4a8ad","atlas/atlas.js":"35df4f105fc6c264176378e5cc35130f324672650ff96a1c522912fafdfd3f6b","atlas/blue.js":"06df3e5004df384e1146039d2c0acaab335fabee1dc09317567db79adb9fe210","atlas/compact.js":"314772c87b0ed4be912224e4fcf44b8288add61b66e074bd5ef5cb759fdc14c1","atlas/cormorantgaramond-OFL.txt":"6f5a41d57400577a50aae88475b11f292f3d7de78ee7d5113c69577331d8ad31","atlas/credits.html":"3b5bad9490df7302f95f8a50a8b25dbfa302c0770ed0ee4e2c52cc8614752054","atlas/cues-travel.js":"214c63a33c656bc6182dce26ca82957d6610c9f318ffe54c540ba4b1aa5fb15f","atlas/cues-ui.js":"c295d0e184f75e7c6c5699fd69af23c2498a6945e9664e3cf80a20f808b7f427","atlas/cues.js":"4f76d733965d23f1350d55c86d1b975bdfe2fa701a0969bca51198008021da09","atlas/discovery.css":"9b297d0293f7ef3999c97cee2f5352851b40c631fa3ea329d12d670a08980e26","atlas/discovery.js":"89d358807f4209ee147db2e504b9594d2b70e64386e88e13d3ea479454fcfffc","atlas/exhibition.css":"a5e77984a4e74ba28364703f562052c6ea8af800d31c390d1ebd29981777d8bc","atlas/grey.js":"bf1bdb5dcf7b3710766139e0a2182972c60962b2c05c7b386547a966b5835136","atlas/immersion.js":"bf4ecc94fc9fcd42e789d68bc35f5dbfee1146c91348e2a5ed10c6f874a56a3a","atlas/mesh-worker.js":"0273ec6e5727e8f61d9fa97d6e778ead10bf18b19c648d61f4db972b1923f149","atlas/mineral.js":"428fd1fda49789b5c90515f236b003004c4f57283009e6aa50a6c0dc9de0b1a5","atlas/motion.css":"2404b81c6cf408c1de4209140905fdd3a5442d32dfda918a817def4f875fe2e9","atlas/motion.js":"6699e977edce1afa66220e246df88f97c25c8c9af2aacdd90c775a32032bea9d","atlas/orbit.mp3":"ead0054ca9cf60f1891f86a83fa741143abe44d1e1e554ff31b2bb32947bf722","atlas/paper.js":"ef0d9a40bedd49cb7cecb8164adbebed5632b21d7882c2a7328b9c207ec51c1d","atlas/planet.js":"c673e874c3392643dbcf6da0ab213c6dcc3d1ea736f6cce0b003f129b28abe48","atlas/realm-10.js":"92f2221d853ace3eab680ce2050c04f8615c83cfaee72c3c52852cae61c4a50f","atlas/realm-13.js":"917242067bbe989893bf6c32690f76afe8ac84124f68195f6f8aab2377cf0999","atlas/realm-5.js":"ca24eafe720a94b3e06b0d22afc6773eb6cae2b8e73dbbdbb82fbf53e72bd131","atlas/sound.css":"c8a6d37cdb55d0fc79d40de53a15fd02f4d4f6b8a22ac9078637930ceacae234","atlas/sound.js":"0d01d8e6c65ab1460d9fd3262468bb76bf533e33e70abb10d7973c285f79cbae","atlas/trail.js":"a3c9bd4c328d43943c317084bdf27f92f563f50ef6f7192c700499d566419d8e","atlas/works.js":"665de31a2caa345ab08cdeb2c05f1322e47e9f3fc6c9c1d4f9d409c7015abfd8","atlas/world.js":"c3e4ddcb967a2a7f2b8c5e5e99d5e8f0abfd735312f0f135a850f1b1f9d0aa89","gallery.js":"13d627ee07abf79c4e4e2b3f3b517c1392684e752519483b9a241385d36531b7","images/atlas-mark.png":"df5f1fc970e6fbdc82deac26b3fd8c653192079283024ee53cb8a21eba504263","images/icon-192.png":"cea931eb0ad9b15ccd339da0acd2303de7fed4971be94bc8d16790409f178dc3","images/icon-512.png":"4461f476ce65701dd176e94e06bdc2ec69abe8a090e830f7ddeb4d3bfe77e60a","images/lumen.png":"95abe36d36abcc1be79c23d7cf27261db2e9b62d5b5985df7d508484d4ff8149","images/touch-icon.png":"054ca2856ce86ca5417aedc1ecbe3eee58903c6b09c4009437e95171a99cce35","manifest.webmanifest":"5d15912dec2ba9588e6182d694104d96224d8830491ef0ac8f1317a4ceeecac6","phone.css":"d77b09c88dd8c9924b3f98e285bf41e7497ca86a51ae41ac85c149823fbc1fba","style.css":"39ac565cc323cc73123b682906f7512b0f2df701f27d19653a170b832e6985ce","atlas/fx-1.json":"46b5ce0373e130f5a443c4ac1cfea9ecdceee18c31d43fb2c4afeb9421b620c0","atlas/fx-4.json":"42e1405a26d240496affe082f2a195e9dc054b798c39326b53c431a9bb6fe22a","atlas/fx-5.json":"acdbc27a88a3434b824038006328002eb046ae2fdec80001876c929b304d2169","atlas/fx-6.json":"478bbfc14268549ab9b17544a125987ef4dbe2da38de497fc5bec64340e23030","atlas/fx-7.json":"876d50ddc6515a1d0b83a196483784fcba81b54be46fc7ab8e31304bcbd36621","atlas/fx-8.json":"5f6e15a73fa93a6ee1c33d027f5a87cb5c18378cd8811b5f4830fb73ccb83375","atlas/fx-9.json":"6206266c4b86ff0696c1ce832ecd3d77273c6348d5bbe91a72b23cdfb39ddd67","atlas/fx-10.json":"30d3eb788b178620aa164cea5b3f942addc179676b39344e0851d91c6fde0041","atlas/fx-11.json":"e6461b23c8d9481039dbf9761ac80d9b170ea52bd0ff923cbd2f5067ea024bc0","atlas/fx-ui.json":"54a29f014ec036a36113084535e739dd54490913876ef30466ac11d6811a00a1","atlas/fx-flight.json":"ab43fe0a8beffcd472156a66aee5f486418066eacb5f6e98f202b3374a862811","atlas/scene-worker.js":"c5708ab62bc4178a6cda131e4572f9fe4159ddcd63a338ecb028c6da5155e7e2","runtime.js":"89ef860147320a2963b53d58a446e7b734e34e942f7d7523592ee3c61b5a02ed","packs.js":"95a26b9e818b17fab6b713de195d355f1bd4bc992a7d80f490261016b575dbd7","packs.css":"36f2d735cb979a900758aed243ca3005242403725156a295fa3501877a0f337c","atlas/entry.js":"111c73f6464d92e37bf90f88fdca4436c762208cf7137c0c5788e0defa8803ec","index.html":"37db305e4e964457285f09ccd60c36169520e984bddef91b1340d1cc3fb9495e","portfolio.html":"2c758f03c5b60e5d6c81867d140fc52f2a7a376d713bde7ce07192b4ef5178d3","bridge.js":"1ee9c7c633a8d47c2799bb18bf888738543b30c1d520b43ee61744c44c133704"},"sizes":{"atlas/AtlasSong.ttf":243012,"atlas/CormorantGaramond.ttf":195256,"atlas/amber.js":369810,"atlas/atlas-song-OFL.txt":4499,"atlas/atlas.css":46124,"atlas/atlas.js":109699,"atlas/blue.js":519701,"atlas/compact.js":1248857,"atlas/cormorantgaramond-OFL.txt":4386,"atlas/credits.html":10066,"atlas/cues-travel.js":6907087,"atlas/cues-ui.js":1894702,"atlas/cues.js":1896557,"atlas/discovery.css":5039,"atlas/discovery.js":15113,"atlas/exhibition.css":7635,"atlas/grey.js":387761,"atlas/immersion.js":10776,"atlas/mesh-worker.js":112016,"atlas/mineral.js":1556814,"atlas/motion.css":1863,"atlas/motion.js":20495,"atlas/orbit.mp3":3841964,"atlas/paper.js":13031,"atlas/planet.js":344972,"atlas/realm-10.js":540581,"atlas/realm-13.js":901541,"atlas/realm-5.js":1057258,"atlas/sound.css":2887,"atlas/sound.js":90363,"atlas/trail.js":4401,"atlas/works.js":40,"atlas/world.js":3166003,"gallery.js":20431,"images/atlas-mark.png":30644,"images/icon-192.png":5509,"images/icon-512.png":14411,"images/lumen.png":31239,"images/touch-icon.png":5113,"manifest.webmanifest":343,"phone.css":55486,"style.css":42038,"atlas/fx-1.json":155793,"atlas/fx-4.json":126097,"atlas/fx-5.json":139409,"atlas/fx-6.json":147601,"atlas/fx-7.json":155793,"atlas/fx-8.json":142481,"atlas/fx-9.json":175249,"atlas/fx-10.json":158867,"atlas/fx-11.json":143507,"atlas/fx-ui.json":277979,"atlas/fx-flight.json":273760,"atlas/scene-worker.js":112258,"runtime.js":23014,"packs.js":14115,"packs.css":6427,"atlas/entry.js":523151,"index.html":152079,"portfolio.html":9174,"bridge.js":4365},"key":"MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAo5BMUdMWr30BKIa9qNzIVenN6ebv4a45KTOjR7NPPq0UlfuW13WNu9/r5VkMWDtZOGgyB78wNFt8xMtd0apfz+jkCu6bzlJ9COi1KzoC3E1OwPhGaOUnj7Sh4pmBOd29fxMKyg5QU/Eb/9CZxbAQ+4Z++vHSLomKdBXZ0wIHQm5plD1rknnmzsu3glPyKx4eBDVaSaqN7EQSwzFdL51V0DUz222zNpC18/QjvFNYqcciI6L7O/KmRfkdSVVHY+vYfIqOTbZ8yoym4X/6smnH6Wnet6ex13vtR7OLQ5UXkMwPGEt++OpnBNgzrR3vJNIuHLBZB7dtu+Zshkx+RuFbUtjo8hmP2Oa701JmtmBJATCrvr35Re3a7lc62js/bo6U1bOmPGve2yWzFcACuLoJ9E/eboEHDdFCINi51YK7IbwRqYuJTLIe/pewWPmuegAaS/fDGWK80fC0r+6Cy5JZwjP1Zw3E0wp073f5WXrouQpHtgoxUzis7TcJaUy3E2irAgMBAAE=","version":"e419a3c938c5c14a8047","delivery":{"cdn":"","raw":"https://raw.githubusercontent.com/arryh9941-ctrl/yuxiao/main/"}};
const root = self.registration.scope;
const url = s => new URL(s, root).href;
const prefix = 'yx-v260:' + new URL(root).pathname;
const store = caches.open(prefix);
const internal = url('_yx260/');
const editionKey = internal + 'edition';
const metaKey = internal + 'settings';
const receipt = internal + 'shell';
const mediaKey = (hash, part=0) => internal + 'blocks/' + hash + '/' + part;
const shellKey = hash => internal + 'shell/' + hash;
const quota = 500000000;
const channel = 'https://arryh9941-ctrl.github.io/yuxiao/app/v260/';
// Only routes pinned by the installed HTTPS worker are allowed. No URL is
// accepted from a message, local storage, a redirect or the online catalog.
const routes = [...new Set([config.delivery?.cdn,root,config.delivery?.raw].filter(Boolean))];
const cool = new Map();
let lastRoute = '', retries = 0;
function candidates() {
  const now=Date.now();
  return [...routes].sort((a,b) => Math.max(now,cool.get(a)||0)-Math.max(now,cool.get(b)||0));
}
function routeName(base) {
  return base===config.delivery?.raw?'Raw':base===config.delivery?.cdn?'CDN':'Origin';
}
const sha = /^[0-9a-f]{64}$/;
const kinds = {
  core:/^(?:atlas\/catalog\.json|images\/thumb-[\w-]+\.webp)$/,
  plate:/^images\/plate-[\w-]+\.webp$/,
  scene:/^atlas\/region-\d+\.js$/,
  music:/^atlas\/(?:score-\d+|orbit)\.mp3$/,
  spatial:/^atlas\/spatial-[\w-]+\.(mp3|flac)$/,
  video:/^atlas\/live-[\w-]+\.mp4$/
};
const mime = {js:'text/javascript;charset=utf-8', css:'text/css;charset=utf-8', html:'text/html;charset=utf-8',
  json:'application/json', webmanifest:'application/manifest+json', webp:'image/webp', mp4:'video/mp4',
  mp3:'audio/mpeg', flac:'audio/flac', png:'image/png', ttf:'font/ttf', svg:'image/svg+xml', txt:'text/plain;charset=utf-8'};
const largeShell = /^atlas\/(?:(?:world|cues-travel|region-[\w-]+|realm-[\w-]+|compact|mineral|cues|cues-ui)\.js|orbit\.mp3)$/;
const fault = code => Object.assign(Error(code), {codeName:code});
const reason = error => error?.name === 'QuotaExceededError' ? 'storage' : error?.codeName || 'network';
const getType = path => mime[path.split('.').pop()] || 'application/octet-stream';
const asResponse = bytes => new Response(bytes);
const from64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const hex = async data => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)),
  n => n.toString(16).padStart(2,'0')).join('');
const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
const timers = {};
function duration(type, start) {timers[type] = Math.round(performance.now()-start);}
async function validate(envelope) {
  const started = performance.now();
  try {
    if (typeof envelope?.payload !== 'string' || envelope.payload.length > 2100000) throw fault('integrity');
    const bytes = from64(envelope.payload);
    const alg = {name:'RSASSA-PKCS1-v1_5', hash:'SHA-256'};
    const key = await crypto.subtle.importKey('spki',from64(config.key),alg,false,['verify']);
    if (!await crypto.subtle.verify(alg,key,from64(envelope.signature),bytes)) throw fault('integrity');
    const value = JSON.parse(new TextDecoder().decode(bytes));
    if (value.schema !== 2 || value.minBuild > 20600) throw fault('version');
    if (value.channel !== channel || !Number.isSafeInteger(value.revision) || value.revision <= 0) throw fault('integrity');
    const {files,sizes,types,chunks,chunkSize} = value;
    if (chunkSize !== 262144 || types['atlas/catalog.json'] !== 'core' || !files['atlas/catalog.json']) throw fault('integrity');
    for (const [path, hash] of Object.entries(files)) {
      const type = types[path], n = sizes[path], blocks = chunks?.[path];
      if (!kinds[type]?.test(path) || !sha.test(hash) || !Number.isSafeInteger(n) || n < 1 || n > 64000000) throw fault('integrity');
      if (blocks && (!Array.isArray(blocks) || blocks.length !== Math.ceil(n / chunkSize) || blocks.some(v => !sha.test(v)))) throw fault('integrity');
      if (type === 'video' && !blocks) throw fault('integrity');
    }
    duration('signature', started);
    return value;
  } catch (e) {throw fault(reason(e) === 'version' ? 'version' : 'integrity');}
}

let current, candidate, shellReady = false, initialization, previousShell;
let settings = {limit:quota, pinned:[], pending:[], paused:false, touched:{}, savedShell:false};
let state = 'idle', errorCode = '', initial = 0, total = 0;
let wifi = false, unknown = true, networkOwner = null;
const policy = new Map();
const blocks = new Set();
const fetching = new Map(), active = new Set(), work = new Map(), using = new Map();
let serial = Promise.resolve(), job, transientStop = false, lastTouch = 0;
const optional = (path, ed=current) => Object.hasOwn(ed.files,path) && ed.types[path] !== 'core';
const media = (ed=current) => Object.keys(ed.files).filter(k => optional(k,ed));
const count = (path, ed=current) => ed.chunks?.[path]?.length || 1;
const size = (path, i, ed=current) => ed.chunks?.[path] ? Math.min(ed.chunkSize, ed.sizes[path]-i*ed.chunkSize) : ed.sizes[path];
const has = (path, i, ed=current) => blocks.has(mediaKey(ed.files[path], i));
function loaded(path, ed=current) {
  let n = 0;
  for (let i=0; i<count(path,ed); i++) if (has(path,i,ed)) n += size(path,i,ed);
  return n;
}
const complete = (path, ed=current) => loaded(path,ed) === ed.sizes[path];
const remain = () => settings.pending.reduce((n,p) => n + current.sizes[p] - loaded(p),0);
const activePath = (path, delta) => {
  const n = (using.get(path)||0)+delta;
  if (n > 0) using.set(path,n); else using.delete(path);
};
function transition(next, code='') {state = next;errorCode = code;}
function persist() {
  const data = JSON.stringify(settings);
  serial = serial.catch(() => {}).then(async () => (await store).put(metaKey,asResponse(data)));
  return serial;
}
async function json(cache,key) {
  const res = await cache.match(key);
  return res && res.json();
}
const protectedNet = () => navigator.onLine !== false && !['none','cellular','bluetooth','wimax'].includes(navigator.connection?.type);
function permit(session) {
  if (!protectedNet()) return false;
  if (session) return policy.get(session)?.wifi === true;
  return wifi;
}
function ensureAllowed(session) {
  if (!permit(session)) throw fault('wifi');
  if (settings.paused || transientStop) throw fault('paused');
}
function stop() {
  for (const ctl of active) {
    ctl.cancelled=true;
    ctl.abort();
  }
}
function policyFor(session, net) {
  const prev = wifi;
  if (!session) return;
  const allowed = {wifi:protectedNet() && net?.wifi === true, unknown:net?.unknown === true};
  if (!allowed.wifi && prev) {
    stop();
    if (!allowed.unknown || networkOwner === session) policy.clear();
  }
  policy.set(session,allowed);
  networkOwner = session;
  wifi = allowed.wifi;
  unknown = allowed.unknown;
}
navigator.connection?.addEventListener('change', () => {
  cool.clear();
  if (!protectedNet()) {wifi = false;policy.clear();stop();}
});

// Reject interrupted responses and never append a 200 response to a partial file.
async function retrieve(path, options={}) {
  const {range, hash, large, session, envelope, low, base=root, limit, fast} = options;
  if (large) ensureAllowed(session);
  const abort = new AbortController();
  const start = performance.now();
  if (large) active.add(abort);
  let timeout;
  const arm = ms => {
    clearTimeout(timeout);
    timeout=setTimeout(() => abort.abort(),ms);
  };
  arm(fast ? 5000 : 16000);
  try {
    const address = new URL(path,base).href + (hash ? '?v=' + hash.slice(0,16) : '');
    const res = await fetch(address, {headers:range ? {Range:range} : {}, cache:envelope ? 'no-store' : 'default',
      signal:abort.signal, credentials:'omit', redirect:'error', referrerPolicy:'no-referrer', priority:low ? 'low' : 'auto'});
    duration('firstByte',start);
    if (res.status === 404 && envelope) throw fault('preview');
    if (res.status !== 200 && !(range && res.status === 206)) throw fault('network');
    if (large) ensureAllowed(session);
    // Limit decoded bytes as well as Content-Length. A long transfer that
    // is still progressing should not restart every 22 seconds.
    const cap = limit || (envelope ? 2100000 : config.sizes[path]);
    if (!cap || !res.body) throw fault('network');
    const reader=res.body.getReader(), parts=[];
    let length=0;
    while (true) {
      arm(fast ? 5500 : 14000);
      const {value,done}=await reader.read();
      if (done) break;
      if (large) ensureAllowed(session);
      length+=value.byteLength;
      if (length>cap) throw fault('integrity');
      if (fast && performance.now()-start>5000 && length<96000*(performance.now()-start)/1000) throw fault('network');
      parts.push(value);
    }
    const bytes=new Uint8Array(length);
    let at=0;
    for(const part of parts){bytes.set(part,at);at+=part.byteLength;}
    const data=bytes.buffer;
    duration('transfer',start);
    if (large) ensureAllowed(session);
    return {data,status:res.status,range:res.headers.get('Content-Range'),elapsed:performance.now()-start};
  } catch (e) {
    abort.abort();
    if (abort.cancelled) throw fault('paused');
    if (large) ensureAllowed(session);
    throw e;
  } finally {clearTimeout(timeout);active.delete(abort);}
}
async function catalog() {
  const start = performance.now();
  const {data} = await retrieve('edition.json',{envelope:true});
  let payload;
  try {payload=JSON.parse(new TextDecoder().decode(data));} catch {throw fault('integrity');}
  const ed = await validate(payload);
  duration('check',start);
  return {payload,ed};
}
async function commit(next) {
  await (await store).put(editionKey,asResponse(JSON.stringify(next.payload)));
  current = next.ed;
  settings.pinned = settings.pinned.filter(p => optional(p) && complete(p));
  settings.pending = settings.pending.filter(p => optional(p));
}
async function boot() {
  const cache = await store;
  const [record, meta, keys, done] = await Promise.all([json(cache,editionKey),json(cache,metaKey),cache.keys(),json(cache,receipt)]);
  previousShell = done?.version;
  shellReady = previousShell === config.version;
  for (const req of keys) if (req.url.startsWith(internal + 'blocks/')) blocks.add(req.url);
  const cached = new Set(keys.map(req => req.url));
  for (const [path,hash] of Object.entries(config.files)) if (cached.has(shellKey(hash))) shell.add(path);
  if (shell.size !== Object.keys(config.files).length) shellReady=false;
  if (meta) settings = meta;
  if (record) current = await validate(record);
  else {
    const first=await catalog();
    await part(first.ed,'atlas/catalog.json',0);
    await commit(first);
  }
  settings.pinned = settings.pinned.filter(p => optional(p));
  settings.pending = settings.pending.filter(p => optional(p));
  if (shellReady && !mandatory(current).every(p => complete(p))) shellReady=false;
  if (settings.pending.length || (settings.savedShell && !shellReady)) {
    total = missing();
    transition(settings.paused ? 'paused' : 'waiting');
  }
}
function init() {
  return initialization ||= boot().catch(e => {initialization=null;throw e;});
}

async function putPart(ed,path,i,data) {
  const key = mediaKey(ed.files[path],i);
  const cache = await store;
  await cache.put(key,asResponse(data));
  blocks.add(key);
}
async function invalidate(path,ed=current) {
  const cache = await store;
  for (let i=0; i<count(path,ed); i++) {
    const key = mediaKey(ed.files[path],i);
    if (blocks.delete(key)) await cache.delete(key);
  }
  delete settings.touched[ed.files[path]];
}
function touch(path,ed) {
  if (!optional(path,ed)) return;
  const now = Date.now();
  settings.touched[ed.files[path]] = now;
  if (now-lastTouch > 10000) {lastTouch = now;persist().catch(() => {});}
}
async function trim(clear=false) {
  if (!clear && !settings.limit) return;
  const paths = media().filter(p => !settings.pinned.includes(p) && !settings.pending.includes(p) && loaded(p));
  let bytes = paths.reduce((sum,p) => sum+loaded(p),0);
  const floor = clear ? 0 : settings.limit;
  if (bytes <= floor) return;
  const when = p => settings.touched[current.files[p]] || 0;
  for (const p of paths.sort((a,b) => when(a)-when(b))) {
    if (!clear && using.has(p)) continue;
    const n = loaded(p);
    await invalidate(p);
    bytes -= n;
    if (bytes <= floor) break;
  }
  await persist();
}
async function downloadPart(ed,path,i,session,low,last) {
  const hash = ed.files[path], piece = ed.chunks?.[path];
  const offset = i * ed.chunkSize, end = last*ed.chunkSize+size(path,last,ed)-1;
  const range = piece ? 'bytes='+offset+'-'+end : null;
  const large = optional(path,ed);
  const order = large ? candidates() : [...new Set([root,...routes])];
  const single=order.length===1;
  if (single) order.push(root);
  for (const [attempt,base] of order.entries()) {
    try {
      const packet = await retrieve(path, {hash,range,large,session,low,base,
        limit:ed.sizes[path],fast:large && !single && attempt===0});
      const started = performance.now();
      const success=()=>{
        duration('verify',started);
        if(!large)return;
        lastRoute=routeName(base);
        if (packet.elapsed>4200 && packet.data.byteLength*1000<96000*packet.elapsed) cool.set(base,Date.now()+30000);
      };
      if (packet.status === 206) {
        // Raw hides Content-Range from CORS. Accept only exactly the requested
        // signed blocks there. Never relax a visible but incorrect header.
        const hidden=base===config.delivery?.raw && packet.range===null && piece;
        if ((!hidden && packet.range !== 'bytes '+offset+'-'+end+'/'+ed.sizes[path]) || packet.data.byteLength !== end-offset+1) throw fault('integrity');
        for (let n=i; n<=last; n++) {
          const start=(n-i)*ed.chunkSize;
          const data=packet.data.slice(start,start+ed.chunkSize);
          if (await hex(data) !== piece[n]) throw fault('integrity');
          if (large) ensureAllowed(session);
          await putPart(ed,path,n,data);
        }
        success();
        return {data:packet.data,offset};
      }
      if (packet.data.byteLength !== ed.sizes[path] || await hex(packet.data) !== hash) throw fault('integrity');
      if (large) ensureAllowed(session);
      if (!piece) {
        await putPart(ed,path,0,packet.data);
        success();
        return {data:packet.data,offset:0};
      }
      for (let n=0; n<piece.length; n++) {
        const a=n*ed.chunkSize;
        await putPart(ed,path,n,packet.data.slice(a,a+ed.chunkSize));
      }
      success();
      return {data:packet.data,offset:0};
    } catch (e) {
      if (!['network','integrity'].includes(reason(e))) throw e;
      if (large) {
        ensureAllowed(session);
        cool.set(base,Date.now()+45000);
      }
      if (attempt+1===order.length || (single && reason(e)==='integrity')) throw e;
      retries++;
      if(single)await wait(300);
    }
  }
}
async function part(ed,path,i,session,low=false,max=i) {
  const key = mediaKey(ed.files[path],i);
  touch(path,ed);
  if (blocks.has(key)) {
    const hit = await (await store).match(key);
    if (hit) {
      const data = await hit.arrayBuffer();
      if (data.byteLength === size(path,i,ed) && await hex(data) === (ed.chunks?.[path]?.[i] || ed.files[path])) return data;
      await (await store).delete(key);
    }
    blocks.delete(key);
  }
  if (optional(path,ed)) ensureAllowed(session);
  if (!fetching.has(key)) {
    // The first playback block is sent alone. Later reads and offline saves
    // amortize high-latency requests across consecutive signed blocks. Every
    // block can still be shared independently, verified, resumed or discarded.
    const keys = [key];
    const width = low ? 6 : 2;
    while (i + keys.length <= max && keys.length < width) {
      const k=mediaKey(ed.files[path],i+keys.length);
      if (blocks.has(k) || fetching.has(k)) break;
      keys.push(k);
    }
    const request=downloadPart(ed,path,i,session,low,i+keys.length-1)
      .finally(() => {for (const k of keys) fetching.delete(k);});
    for (const k of keys) fetching.set(k,request);
  }
  const {data,offset} = await fetching.get(key);
  const start = i*ed.chunkSize-offset;
  return data.slice(start,start+size(path,i,ed));
}


// Each response starts at the first authenticated block requested by the decoder.
// A cancel never discards valid blocks, so seeking and resuming are cheap.
function bounds(header,n) {
  if (header == null) return [0,n-1];
  const m = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!m || (!m[1] && !m[2])) return;
  const a = m[1] ? Number(m[1]) : Math.max(0,n-Number(m[2]));
  const b = m[1] && m[2] ? Math.min(n-1,Number(m[2])) : n-1;
  if (a <= b && a < n) return [a,b];
}
function fileResponse(ed,path,req,client) {
  const len = ed.sizes[path], header = req.headers.get('Range');
  const span = bounds(header,len);
  if (!span) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+len}});
  const [a,b] = span;
  const unit = ed.chunks?.[path] ? ed.chunkSize : len;
  const first = Math.floor(a/unit), last = Math.floor(b/unit);
  if (optional(path,ed) && (!permit(client) || settings.paused || transientStop)) {
    for (let i=first;i<=last;i++) if (!has(path,i,ed)) return new Response(null,{status:503});
  }
  const headers = {'Content-Type':ed.types[path] === 'scene' ? 'text/plain;charset=utf-8' : getType(path),
    'Accept-Ranges':'bytes', 'Content-Length':String(b-a+1), 'X-Content-Type-Options':'nosniff', 'Cache-Control':'no-store'};
  if (header) headers['Content-Range'] = 'bytes '+a+'-'+b+'/'+len;
  const status = header ? 206 : 200;
  if (req.method === 'HEAD') return new Response(null,{status,headers});
  let index = first, finished = false;
  activePath(path,1);
  const finish = () => {
    if (finished) return;
    finished=true;
    activePath(path,-1);
    trim().catch(() => {});
  };
  return new Response(new ReadableStream({
    async pull(controller) {
      if (finished) return;
      try {
        const i = index++;
        const data = await part(ed,path,i,client,false,i===first ? i : last);
        if (finished) return;
        controller.enqueue(new Uint8Array(data.slice(Math.max(0,a-i*unit),Math.min(unit,b-i*unit+1))));
        if (i === last) {controller.close();finish();}
      } catch (e) {if (!finished) controller.error(e);finish();}
    },
    cancel: finish
  }),{status,headers});
}

const shell = new Set();
const mandatory = ed => Object.keys(ed.files).filter(k => ed.types[k] === 'core');
const shellRemaining = () => shellReady ? 0 :
  Object.keys(config.files).filter(k => !shell.has(k)).reduce((n,p) => n+config.sizes[p],0) +
  mandatory(current).filter(p => !complete(p)).reduce((n,p) => n+current.sizes[p],0);
const missing = () => remain() + (settings.savedShell ? shellRemaining() : 0);
async function shellFile(path,client,background=false) {
  const cache = await store;
  const hash = config.files[path];
  const key = shellKey(hash);
  let data, valid;
  if (shell.has(path)) {
    const cached = await cache.match(key);
    if (cached) {
      data = await cached.arrayBuffer();
      valid = await hex(data) === hash;
    }
  }
  if (!valid) {
    const result = await retrieve(path, {large:background || largeShell.test(path),session:client, low:background,hash});
    data = result.data;
    if (await hex(data) !== hash) throw fault('integrity');
    try {
      await cache.put(key,asResponse(data));
      shell.add(path);
    } catch (e) {if (background) throw e;}
  }
  // Synchronous XHR can bypass a worker. On controlled pages put the active,
  // verified JSON into the trusted boot script as a quoted JSON string. The
  // original inlined snapshot remains the offline fallback on first visit.
  if (!background && (path === 'runtime.js' || path === 'atlas/entry.js')) {
    const name='atlas/catalog.json', ed=current;
    if (complete(name,ed)) {
      const bytes=await part(ed,name,0);
      if (await hex(bytes)===ed.files[name]) {
        const text=new TextDecoder().decode(bytes);
        const marker='/*YX_CURRENT*/';
        const payload='JSON.parse('+JSON.stringify(text)+') || ';
        data=new TextEncoder().encode(new TextDecoder().decode(data).replace(marker,()=>payload));
      }
    }
  }
  return new Response(data,{headers:{'Content-Type':getType(path),'Content-Length':String(data.byteLength),
    'X-Content-Type-Options':'nosniff'}});
}
async function prepareCore(ed,saving=false) {
  const paths=mandatory(ed);
  await parallelPair(async running => {
    while (running() && paths.length) {
      const path=paths.shift();
      if (saving) ensureAllowed();
      const data = await part(ed,path,0);
      if (await hex(data) !== ed.files[path]) {await invalidate(path,ed);throw fault('integrity');}
    }
  });
}
async function parallelPair(worker) {
  // Do not release ownership to a new job until both workers have stopped.
  let failure;
  const run=async()=>{
    try {await worker(()=>!failure);}
    catch(e){failure ||= e;}
  };
  await Promise.all([run(),run()]);
  if (failure) throw failure;
}
async function saveShell() {
  if (shellReady) return;
  ensureAllowed();
  await prepareCore(current,true);
  const paths = Object.keys(config.files).filter(path => !shell.has(path));
  const fill = async running => {
    while (running() && paths.length) {
      ensureAllowed();
      await shellFile(paths.shift(),null,true);
    }
  };
  await parallelPair(fill);
  await (await store).put(receipt,asResponse(JSON.stringify({version:config.version})));
  shellReady = true;
}
async function getAsset(path,client,low=false) {
  if (complete(path)) return;
  ensureAllowed(client);
  if (!work.has(path)) {
    const ed = current;
    activePath(path,1);
    work.set(path,(async () => {
      if (low && client) await wait(80);
      for (let i=0;i<count(path,ed);i++) {
        if (ed !== current) throw fault('version');
        if (has(path,i,ed)) continue;
        ensureAllowed(client);
        if (low) while (active.size > 1) {ensureAllowed(client);await wait(120);}
        await part(ed,path,i,client,low,count(path,ed)-1);
      }
    })().finally(() => {
      activePath(path,-1);
      work.delete(path);
      trim().catch(() => {});
    }));
  }
  return work.get(path);
}
function list(params) {
  const {scope,id} = params;
  const items = media().filter(path => scope === 'all' ||
    (scope === 'role' && Number(id)>0 && current.groups[path] === Number(id)) ||
    (['video','spatial'].includes(scope) && current.types[path] === scope));
  if (!items.length) throw fault('version');
  return items;
}
function resetProgress() {total=missing();initial=Date.now();}
function launch(event,mode,handler) {
  if (job) return;
  transition(mode);
  const task = job = Promise.resolve().then(handler).catch(e => {
    if (state !== mode) return;
    if (settings.paused) transition('paused');
    else if (!permit() && mode === 'busy') transition('waiting');
    else transition('error',reason(e));
  }).finally(() => {
    if (task === job) job=null;
  });
  event.waitUntil(task);
}
function resume(event) {
  if (job) return;
  if (!settings.pending.length && (!settings.savedShell || shellReady)) {transition('idle');return;}
  if (settings.paused) {transition('paused');return;}
  if (!permit()) {transition('waiting');return;}
  launch(event,'busy',async () => {
    if (settings.savedShell) await saveShell();
    const claimed=new Set();
    await parallelPair(async running => {
      while (running() && settings.pending.length && state === 'busy') {
        ensureAllowed();
        const path=settings.pending.find(p=>!claimed.has(p));
        if (!path) return;
        claimed.add(path);
        await getAsset(path,null,true);
        if (state !== 'busy') return;
        if (complete(path)) {
          if (!settings.pinned.includes(path)) settings.pinned.push(path);
          settings.pending = settings.pending.filter(p => p !== path);
          await persist();
        }
        claimed.delete(path);
      }
    });
    if (state === 'busy') {await persist();transition('idle');}
  });
}
async function verify() {
  const started = performance.now();
  const cache = await store;
  let failed = 0;
  for (const path of media()) {
    const ed = current;
    if (!loaded(path)) continue;
    const bytes = complete(path) ? new Uint8Array(ed.sizes[path]) : null;
    let corrupt = false;
    for (let i=0; i<count(path,ed); i++) {
      if (!has(path,i,ed)) continue;
      const cached = await cache.match(mediaKey(ed.files[path],i));
      const data = cached && await cached.arrayBuffer();
      const hash = ed.chunks?.[path]?.[i] || ed.files[path];
      if (!data || await hex(data) !== hash) {corrupt = true;break;}
      if (bytes) bytes.set(new Uint8Array(data),i*ed.chunkSize);
    }
    if (corrupt || (bytes && await hex(bytes) !== ed.files[path])) {
      await invalidate(path);
      settings.pinned = settings.pinned.filter(p => p !== path);
      failed++;
    }
  }
  await persist();
  duration('verify',started);
  if (failed) throw fault('integrity');
  transition('idle');
}
async function report(client) {
  const permission = policy.get(client);
  const ready = media().filter(path => complete(path));
  const sum = paths => paths.reduce((n,p) => n+loaded(p),0);
  const saved = ready.filter(p => settings.pinned.includes(p));
  let free = -1;
  try {
    const estimate = await navigator.storage.estimate();
    if (estimate.quota > 0) free = Math.max(0,estimate.quota-estimate.usage);
  } catch {}
  const bytes = Math.max(0,total-missing());
  const speed = state === 'busy' && initial ? Math.floor(bytes*1000/Math.max(1000,Date.now()-initial)) : 0;
  return {state,shellReady,shellMissing:shellRemaining(),wifi:permit(client),unknown:permission?.unknown ?? true,free,ready,saved,used:sum(media()),pinned:sum(saved),
    limit:settings.limit, revision:current.revision, bytes,total,speed, error:errorCode || undefined,
    diag:[lastRoute,'Retry '+retries,...Object.entries(timers).map(([k,v]) => k+' '+v+'ms')].filter(Boolean).join(' · ')};
}
async function handle(event) {
  const {op,params={},net} = event.data;
  const client = event.source.id;
  policyFor(client,net);
  await init();
  if (op === 'status' || op === 'wifi') {
    if (state === 'waiting' && permit(client)) resume(event);
    if (state === 'busy' && !permit()) transition('waiting');
  } else if (op === 'get') {
    if (!optional(params.path)) throw fault('version');
    if (permit(client) && !settings.paused) {
      event.waitUntil(getAsset(params.path,client,params.low === '1').catch(() => {}));
    }
  } else if (op === 'pause' || op === 'cancel') {
    settings.paused = op === 'pause';
    if (!settings.paused) {
      settings.pending=[];
      settings.savedShell = shellReady;
      total=0;
    }
    transition(settings.paused ? 'paused' : 'idle');
    if (op === 'cancel') transientStop=true;
    stop();
    try {
      // Resolve a cancellation only after the former queue loses ownership.
      // A following Verify or Check must never silently join the stale job.
      if (op === 'cancel') await Promise.allSettled([job,...work.values(),...fetching.values()]);
      await persist();
    } finally {if (op === 'cancel') transientStop=false;}
  } else if (op === 'resume' || op === 'save') {
    if (job && ['idle','paused','waiting'].includes(state)) await job;
    if (job && state !== 'busy') return report(client);
    settings.paused=false;
    if (op === 'save') {
      const targets = list(params);
      settings.pending = [...new Set([...settings.pending,...targets])];
      settings.savedShell=true;
      resetProgress();
    }
    await persist();
    resume(event);
  } else if (op === 'limit') {
    const n = Number(params.bytes);
    if (![0,300000000,500000000,1000000000].includes(n)) throw fault('version');
    settings.limit = n;
    await trim();await persist();
  } else if (op === 'clear') {
    transientStop=true;
    stop();
    try {await Promise.allSettled([...work.values(),...fetching.values()]);await trim(true);}
    finally {transientStop=false;}
  } else if (op === 'unpin') {
    settings.pinned=[];
    await persist();
  } else if (op === 'verify') {
    launch(event,'verifying',verify);
  } else if (op === 'check') {
    launch(event,'checking',async () => {
      const next = await catalog();
      candidate = next.ed.revision > current.revision ? next : null;
      transition(candidate ? 'available' : 'current');
    });
  } else if (op === 'apply') {
    if (!candidate || candidate.ed.revision <= current.revision) throw fault('version');
    launch(event,'checking',async () => {
      const start=performance.now();
      await prepareCore(candidate.ed);
      const old = current;
      await commit(candidate);
      candidate=null;
      await persist();
      for (const path of Object.keys(old.files)) {
        if (!Object.values(current.files).includes(old.files[path])) await invalidate(path,old);
      }
      duration('apply',start);
      transition('updated');
    });
  } else throw fault('version');
  return report(client);
}

function askClient(client) {
  return new Promise(resolve => {
    const {port1,port2}=new MessageChannel();
    const timeout=setTimeout(() => {port1.close();resolve(false);},1300);
    port1.onmessage=e=>{
      clearTimeout(timeout);port1.close();
      if (e.data?.wifi) policyFor(client.id,e.data);
      resolve(e.data?.wifi);
    };
    client.postMessage({type:'yx-network-probe'},[port2]);
  });
}
async function install() {
  await init();
  // Never replace a complete offline shell with an incomplete runtime.
  // If the browser lost permission during install the existing worker stays live.
  if (previousShell && previousShell !== config.version && settings.savedShell && !shellReady) {
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    await Promise.all(windows.filter(c => c.url.startsWith(root)).map(askClient));
    ensureAllowed();
    await saveShell();
  }
}
async function activate() {
  await init();
  // Activation waits for the prior worker's clients to leave. Only our own
  // obsolete hash-addressed shell entries can be removed at this point.
  const cache=await store, live=new Set(Object.values(config.files).map(shellKey));
  for (const req of await cache.keys()) {
    if (req.url.startsWith(internal+'shell/') && !live.has(req.url)) await cache.delete(req);
  }
  await self.clients.claim();
}
self.addEventListener('install',event => event.waitUntil(install()));
self.addEventListener('activate',event => event.waitUntil(activate()));
self.addEventListener('message',event => {
  if (event.data?.type !== 'yx-packs' || !event.source?.url.startsWith(root) || !event.ports[0]) return;
  event.waitUntil(handle(event).then(status => event.ports[0].postMessage(status)).catch(async e => {
    const fallback = current ? await report(event.source.id) : {wifi:false,unknown:false,ready:[],saved:[],free:-1,
      limit:quota,used:0,pinned:0,total:0,bytes:0,revision:0};
    event.ports[0].postMessage({...fallback,state:'error',error:reason(e)});
  }));
});
self.addEventListener('fetch',event => {
  const req=event.request;
  if (!req.url.startsWith(root) || !['GET','HEAD'].includes(req.method)) return;
  const path = req.url.slice(root.length).split(/[?#]/,1)[0] || 'index.html';
  const known = Object.hasOwn(config.files,path);
  if (!known && !Object.values(kinds).some(pattern => pattern.test(path))) return;
  event.respondWith((async () => {
    try {
      await init();
      if (event.clientId && !policy.has(event.clientId) && (optional(path) || largeShell.test(path))) {
        const source=await self.clients.get(event.clientId);
        if (source && source.url.startsWith(root)) await askClient(source);
      }
      if (Object.hasOwn(current.files,path)) return fileResponse(current,path,req,event.clientId);
      if (known) return await shellFile(path,event.clientId);
      return new Response(null,{status:404});
    } catch (e) {return new Response(null,{status:503, headers:{'X-Worlds-Error':reason(e)}});}
  })());
});
