// dung: await __nav(el)  -> do thoi gian chuyen man sau khi bam mot link dieu huong
window.__nav = async el => { const t0 = performance.now(); let first = 0, last = t0, muts = 0; const lts = []; let po; try { po = new PerformanceObserver(l => lts.push(...l.getEntries())); po.observe({entryTypes: ['longtask']}); } catch (e) {}
  const mo = new MutationObserver(m => { const now = performance.now(); if (!first) first = now; last = now; muts += m.length; }); mo.observe(document.body, {subtree: true, childList: true});
  const u0 = location.href; el.click();
  const frame = await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(performance.now() - t0))));
  await new Promise(r => { const iv = setInterval(() => { const now = performance.now(); if ((now - last > 500 && now - t0 > 600) || now - t0 > 10000) { clearInterval(iv); r(); } }, 50); });
  mo.disconnect(); if (po) po.disconnect();
  return {from: new URL(u0).pathname, to: location.pathname + location.hash, firstFrame: Math.round(frame), firstChange: first ? Math.round(first - t0) : null, settled: Math.round(last - t0), muts, longTaskMs: Math.round(lts.reduce((s,e) => s + e.duration, 0)), timedOut: performance.now() - t0 > 10000}; };
'ok'
