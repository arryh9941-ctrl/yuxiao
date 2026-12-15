'use strict';
// Shared by Earth and the portfolio. Identity never depends on titles or display order.
const frameNotes = new Map([
  ['14054-01',[54,'雪原上低头的银发少女','A silver-haired figure on a snowfield']],
  ['14055-01',[51,'水面上的人物与遗迹间的羽蛇','A feathered serpent in sunlit ruins']],
  ['14055-02',[51,'细雨与闪电中的神庙','Rain and lightning at the temple']],
  ['14055-03',[60,'古老石阶上的红色披风','A red cape on ancient steps']],
  ['14056-01',[50,'金色宝藏中举起酒杯的红衣人','A crowned figure in red raising a golden cup']],
  ['14056-02',[50,'蓝焰照亮的夜色与拱门','Blue flames lighting a gateway at night']],
  ['14056-03',[50,'披着白色斗篷的人俯瞰沙漠城邦','A white cloak overlooking a desert city']],
  ['14057-01',[49,'在银色队列间回眸','A glance back among ranks of silver']],
  ['14057-02',[54,'晨光里的城墙与骑队','Horse riders and city walls in morning light']],
  ['14057-03',[50,'从人群缝隙间望向战场','A view of the field through a crowd']]
]);

function describeFrame(work,index,lang) {
  const text = frameNotes.get(work.frames[index])?.[1+lang] || work.descriptions?.[index]?.[lang];
  return work.name[lang]+' · '+(text || (lang?'Image ':'画面 ')+(index+1));
}

const AtlasTrail = (() => {
  const key = 'yuxiao-trail-v2', legacy = 'yuxiao-journey-1';
  function create(works,notify = () => {},host = window) {
    const valid = new Set(works.map(w => w.id));
    let storage, durable = false;
    for (const type of ['localStorage','sessionStorage']) {
      try {
        const db = host[type];
        db.setItem(key+'-probe','1');
        db.removeItem(key+'-probe');
        storage=db;
        durable=type==='localStorage';
        break;
      } catch {}
    }
    const unique = list => Array.isArray(list) ? [...new Set(list.filter(id=>valid.has(id)))] : [];
    function read() {
      try {
        const data = JSON.parse(storage?.getItem(key) || '{}');
        return { viewed:unique(data.viewed), route:unique(data.route),
          past:Array.isArray(data.past) ? data.past.map(unique).filter(a=>a.length) : [] };
      } catch { return {viewed:[],route:[],past:[]}; }
    }
    let state=read();
    function persist() {
      try { storage?.setItem(key,JSON.stringify(state)); }
      catch {
        durable=false;
        try { storage=host.sessionStorage; storage.setItem(key,JSON.stringify(state)); }
        catch { storage=null; }
      }
    }
    function commit() { persist(); notify(); }
    // A V1 read marker only proves a photo was displayed.
    try {
      const old = unique(JSON.parse(host.sessionStorage.getItem(legacy)));
      if (old.length) {
        state.viewed=unique([...state.viewed,...old]);
        persist();
      }
      if (storage) host.sessionStorage.removeItem(legacy);
    } catch {}
    function record(kind,id) {
      if (!valid.has(id)) return;
      if (storage) state=read();
      if (state[kind].includes(id)) return;
      state[kind].push(id);
      commit();
    }
    host.addEventListener('storage',e=>{
      if (storage && (e.key===key || e.key===null)) { state=read(); notify(); }
    });
    host.addEventListener('pageshow',e=>{
      if (storage && e.persisted) { state=read(); notify(); }
    });
    return {
      get durable() { return durable; },
      get current() { return state.route.slice(); },
      get past() { return state.past.map(route=>route.slice()); },
      get history() { return unique([...state.past.flat(),...state.route]); },
      get viewed() { return new Set(state.viewed); },
      arrive(id) { record('route',id); },
      view(id) { record('viewed',id); },
      restart() {
        if (storage) state=read();
        if (!state.route.length) return;
        state.past.push(state.route);
        state.route=[];
        commit();
      },
      clear() {
        state={viewed:[],route:[],past:[]};
        // Remove both copies so a later change of storage backend cannot
        // bring a deleted route back.
        for (const name of ['localStorage','sessionStorage']) {
          try { host[name].removeItem(key); } catch {}
        }
        try { host.sessionStorage.removeItem(legacy); } catch {}
        commit();
      }
    };
  }
  return {create,describeFrame};
})();
if (typeof module!=='undefined') module.exports=AtlasTrail;
