// Đo độ mượt khi chạm, dán vào ô chạy JavaScript của trang thật rồi bấm nút chơi 10 cái. Chỉ đọc, không đổi gì.
// in ra: từ lúc ngón tay chạm tới khung hình kế tiếp mất bao lâu, và khung hình chậm nhất trong 0,4 giây sau mỗi cú chạm
(() => {
  const taps = [];
  let before = performance.now();
  let watch = null;
  const loop = (t) => {
    if (watch) { watch.worst = Math.max(watch.worst, t - before); if (t - watch.at > 400) watch = null; }
    before = t;
    if (taps.length < 10 || watch) requestAnimationFrame(loop);
    else {
      removeEventListener('pointerdown', down, true);
      const mid = (l) => l.sort((a, b) => a - b)[Math.floor(l.length / 2)].toFixed(0);
      const say = `Chạm tới khung kế tiếp: giữa ${mid(taps.map((x) => x.wait))} ms, chậm nhất ${Math.max(...taps.map((x) => x.wait)).toFixed(0)} ms. Khung chậm nhất sau chạm: giữa ${mid(taps.map((x) => x.worst))} ms, tệ nhất ${Math.max(...taps.map((x) => x.worst)).toFixed(0)} ms. Khung 17 ms là 60 hình mỗi giây`;
      window.__doCham = say;
      console.log(say);
    }
  };
  const down = (e) => {
    if (taps.length >= 10) return;
    const tap = { at: performance.now(), wait: 0, worst: 0 };
    taps.push(tap);
    watch = tap;
    // Sau khung kế tiếp đã vẽ xong
    requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => { tap.wait = performance.now() - e.timeStamp; }; c.port2.postMessage(0); });
  };
  addEventListener('pointerdown', down, true);
  requestAnimationFrame(loop);
  return 'Đang đo, bấm 10 cái';
})();
