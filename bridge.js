'use strict';
(() => {
  // No transfer is authorized by effectiveType. A fast cellular connection
  // often reports "4g" on desktop and Wi-Fi, and vice versa.
  const key = 'yx-web-network-v260:' + new URL('./', location.href).pathname;
  const connection = navigator.connection;
  const api = navigator.serviceWorker;
  let consent = false, registration;
  try { consent = sessionStorage.getItem(key) === '1'; } catch {}
  function consentForTab(value) {
    consent = value;
    try { if (value) sessionStorage.setItem(key, '1'); else sessionStorage.removeItem(key); } catch {}
  }
  function net() {
    const kind = connection?.type || 'unknown';
    if (!navigator.onLine || ['cellular', 'none', 'bluetooth', 'wimax'].includes(kind)) {
      return {wifi: false, unknown: false};
    }
    if (kind === 'wifi' || kind === 'ethernet') return {wifi: true, unknown: false};
    return {wifi: consent, unknown: !consent};
  }
  const unavailable = error => ({wifi:false, unknown:false, free:-1, used:0, pinned:0, limit:500000000,
    ready:[], saved:[], state:'error', bytes:0, total:0, revision:0, error});
  function call(worker, op, params) {
    return new Promise((resolve, reject) => {
      const {port1, port2} = new MessageChannel();
      const timeout = setTimeout(() => {port1.close();reject(Error('network'));}, 12000);
      port1.onmessage = e => {clearTimeout(timeout);port1.close();resolve(e.data);};
      worker.postMessage({type:'yx-packs',op,params,net:net()}, [port2]);
    });
  }
  async function install() {
    const worker = new URL('sw.js', location.href);
    const reg = api.controller?.scriptURL === worker.href
      ? await api.getRegistration() : await api.register(worker.href, {scope:'./', updateViaCache:'none'});
    if (api.controller?.scriptURL !== worker.href) {
      await new Promise((resolve, reject) => {
        const finish = ok => {
          clearTimeout(id);
          api.removeEventListener('controllerchange', inspect);
          if (ok) resolve(); else reject(Error('network'));
        };
        const inspect = () => {
          if (api.controller?.scriptURL === worker.href) finish(true);
        };
        const id = setTimeout(() => finish(false), 20000);
        api.addEventListener('controllerchange', inspect);
        inspect();
      });
    }
    // Establish the current tab's network policy before resolving the first RPC.
    await call(api.controller, 'status', {});
    window.dispatchEvent(new Event('yx-browser-ready'));
    return reg;
  }
  const setup = () => registration ||= install().catch(error => {registration = null;throw error;});
  window.yxBrowser = async (op='status', params={}) => {
    if (!api || !isSecureContext || !/^https?:$/.test(location.protocol)) return unavailable('unsupported');
    if (op === 'wifi' && net().unknown) consentForTab(true);
    try {
      const reg = await setup();
      if (op === 'check' && net().wifi) reg?.update().catch(() => {});
      return await call(api.controller, op, params);
    } catch { return unavailable('network'); }
  };
  api?.addEventListener('message', event => {
    if (event.data?.type !== 'yx-network-probe' || !event.ports[0]) return;
    if (event.source?.scriptURL === new URL('sw.js',location.href).href) event.ports[0].postMessage(net());
  });
  function changed() {
    consentForTab(false);
    if (api?.controller) call(api.controller, 'status', {}).catch(() => {});
    window.dispatchEvent(new Event('yx-network'));
  }
  // Chromium fires "change" as its bandwidth estimate improves during a
  // transfer. Only physical transport and saver changes revoke a tab grant.
  let lastTransport = connection?.type, lastSaver = connection?.saveData;
  connection?.addEventListener('change', () => {
    if (lastTransport === connection.type && lastSaver === connection.saveData) return;
    lastTransport = connection.type;
    lastSaver = connection.saveData;
    changed();
  });
  window.addEventListener('offline', changed);
  window.addEventListener('online', changed);
  window.addEventListener('pageshow', e => {
    if (e.persisted && api?.controller) call(api.controller, 'status', {}).catch(() => {});
  });
  if (api && isSecureContext && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {setTimeout(() => setup().catch(() => {}), 600);}, {once:true});
  }
})();
