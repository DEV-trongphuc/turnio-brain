(async () => {
  const nav = performance.getEntriesByType('navigation')[0] || {};
  const paints = Object.fromEntries(performance.getEntriesByType('paint').map(p => [p.name, Math.round(p.startTime)]));
  const obs = type => new Promise(res => { let en = []; try { const po = new PerformanceObserver(l => { en = en.concat(l.getEntries()); }); po.observe({type, buffered: true}); setTimeout(() => { po.disconnect(); res(en); }, 400); } catch (e) { res([]); } });
  const [lcp, ls, lt] = await Promise.all([obs('largest-contentful-paint'), obs('layout-shift'), obs('longtask')]);
  const res = performance.getEntriesByType('resource');
  const kind = r => r.initiatorType === 'fetch' || r.initiatorType === 'xmlhttprequest' ? 'api' : /\.(js|mjs)(\?|$)/.test(r.name) ? 'js' : /\.css(\?|$)/.test(r.name) ? 'css' : /\.(png|jpe?g|webp|avif|gif|svg|ico)(\?|$)/.test(r.name) ? 'img' : /\.(woff2?|ttf|otf)(\?|$)/.test(r.name) ? 'font' : /\.(glb|gltf|bin|hdr|ktx2|wasm|drc)(\?|$)/.test(r.name) ? '3d' : r.initiatorType;
  const by = {}; for (const r of res) { const k = kind(r); by[k] = by[k] || {n:0, kb:0, rawKb:0, cached:0}; by[k].n++; by[k].kb += r.transferSize/1024; by[k].rawKb += r.decodedBodySize/1024; if (r.transferSize === 0 && r.decodedBodySize > 0) by[k].cached++; }
  for (const k in by) { by[k].kb = Math.round(by[k].kb); by[k].rawKb = Math.round(by[k].rawKb); }
  const short = u => { try { const x = new URL(u); return (x.origin === location.origin ? '' : x.host) + x.pathname.slice(-60); } catch (e) { return u.slice(-60); } };
  const big = [...res].sort((a,b) => b.decodedBodySize - a.decodedBodySize).slice(0,8).map(r => [short(r.name), Math.round(r.decodedBodySize/1024), Math.round(r.transferSize/1024), Math.round(r.duration)]);
  const slow = [...res].sort((a,b) => b.duration - a.duration).slice(0,8).map(r => [short(r.name), Math.round(r.duration), Math.round(r.startTime)]);
  const lastRes = res.reduce((m,r) => Math.max(m, r.responseEnd), 0);
  const L = lcp[lcp.length-1];
  return JSON.stringify({ url: location.pathname, type: nav.type, ttfb: Math.round(nav.responseStart), domInteractive: Math.round(nav.domInteractive), dcl: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd), docKb: Math.round((nav.transferSize||0)/1024), docCached: nav.transferSize === 0, proto: nav.nextHopProtocol, paints,
    lcp: L ? {t: Math.round(L.startTime), size: L.size, el: L.element ? L.element.tagName + '.' + String(L.element.className).slice(0,40) : null, url: L.url ? short(L.url) : null} : null,
    cls: Math.round(ls.filter(e => !e.hadRecentInput).reduce((s,e) => s+e.value, 0)*1000)/1000, longTasks: {n: lt.length, total: Math.round(lt.reduce((s,e) => s+e.duration, 0)), max: Math.round(lt.reduce((m,e) => Math.max(m,e.duration), 0))},
    resN: res.length, lastResEnd: Math.round(lastRes), by, big, slow, now: Math.round(performance.now()), mem: performance.memory ? Math.round(performance.memory.usedJSHeapSize/1048576) : null, vis: document.visibilityState, conn: navigator.connection ? {type: navigator.connection.effectiveType, rtt: navigator.connection.rtt, down: navigator.connection.downlink} : null, cores: navigator.hardwareConcurrency, ram: navigator.deviceMemory });
})()
