/**
 * Nói chuyện giữa vài người đứng gần nhau: mỗi cặp một kết nối thẳng. Mic tắt sẵn; bấm nút mới xin quyền.
 * Kèm kênh 'ball' không xếp hàng, không gửi lại, cho cú đánh. Không ghi âm, không gửi tiếng qua máy chủ phòng.
 * `signal(to, data)` gửi lời bắt tay qua máy chủ phòng; khi nhận thì gọi `hear(from, data)`.
 */
export class Circle {
  constructor({ me, signal, ice = [], onBall = () => {}, onState = () => {} }) { Object.assign(this, { me, signal, ice, onBall, onState }); this.peers = new Map(); this.mic = null; this.quiet = new Set(); }
  /** Gọi trong lúc người dùng bấm nút, không thì trình duyệt chặn tiếng */
  async openMic() {
    this.audio ??= new AudioContext(); await this.audio.resume();
    this.mic ??= (await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } })).getAudioTracks()[0];
    this.mic.enabled = true;
    for (const p of this.peers.values()) await p.voice.sender.replaceTrack(this.mic);
  }
  /** Tắt nhanh giữa câu; `drop` thì trả hẳn mic, đèn mic của máy tắt theo */
  async closeMic(drop = false) { if (!this.mic) return; this.mic.enabled = false; if (drop) { this.mic.stop(); this.mic = null; for (const p of this.peers.values()) await p.voice.sender.replaceTrack(null); } }
  /** Bắt tay. Chỉ số lớn hơn được mở lời, nên hai bên gọi cùng lúc cũng không kẹt; số nhỏ cần nối lại thì nhờ. */
  meet(id) {
    if (this.peers.has(id)) return this.peers.get(id);
    const pc = new RTCPeerConnection({ iceServers: this.ice }), leads = this.me > id;
    const p = { pc, leads, gain: null, turn: Promise.resolve() };
    this.peers.set(id, p);
    if (leads) pc.onnegotiationneeded = () => this.offer(id, p);
    pc.onicecandidate = ({ candidate }) => this.signal(id, { candidate });
    pc.onconnectionstatechange = () => { this.onState(id, pc.connectionState); if (pc.connectionState === 'failed') { if (leads) pc.restartIce(); else this.signal(id, { again: true }); } };
    p.ball = pc.createDataChannel('ball', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 }); p.ball.binaryType = 'arraybuffer';
    p.ball.onmessage = (e) => this.onBall(id, e.data);
    // Đường tiếng do bên mở lời tạo; bên kia nhận nó ở ontrack, nếu không sẽ thành hai đường
    pc.ontrack = ({ track, transceiver }) => { transceiver.direction = 'sendrecv'; p.voice = transceiver; if (this.mic) transceiver.sender.replaceTrack(this.mic); this.play(id, p, track); };
    p.voice = { sender: { replaceTrack: async () => {} } };
    if (leads) { p.voice = pc.addTransceiver(this.mic ?? 'audio', { direction: 'sendrecv' }); }
    return p;
  }
  play(id, p, track) {
    this.audio ??= new AudioContext(); const stream = new MediaStream([track]);
    // Chrome chỉ cho tiếng từ xa vào WebAudio khi có một thẻ audio đang giữ nó
    p.el = Object.assign(new Audio(), { srcObject: stream, muted: true }); p.el.play().catch(() => {});
    p.gain = this.audio.createGain(); p.gain.gain.value = this.quiet.has(id) ? 0 : 1; p.pan = this.audio.createStereoPanner(); p.meter = this.audio.createAnalyser();
    this.audio.createMediaStreamSource(stream).connect(p.meter).connect(p.gain).connect(p.pan).connect(this.audio.destination);
  }
  async offer(id, p) { await p.pc.setLocalDescription(); this.signal(id, { sdp: p.pc.localDescription }); }
  /** Từng lời một, đúng thứ tự tới */
  hear(id, data) { const p = this.meet(id); return (p.turn = p.turn.then(() => this.take(id, p, data)).catch((e) => console.warn('bắt tay hỏng', id, e.message))); }
  async take(id, { pc, leads }, { sdp, candidate, again }) {
    if (again && leads) return pc.restartIce();
    if (sdp && (sdp.type === 'offer') === leads) return; // không đúng vai thì bỏ
    if (sdp) { await pc.setRemoteDescription(sdp); if (!leads) { await pc.setLocalDescription(); this.signal(id, { sdp: pc.localDescription }); } }
    else if (candidate) await pc.addIceCandidate(candidate);
  }
  /** Xa thì nhỏ dần: trong 2 m nghe trọn, ngoài 12 m im. `side` -1 trái, 1 phải. */
  place(id, metres, side = 0) { const p = this.peers.get(id); if (!p?.gain) return; const k = this.quiet.has(id) ? 0 : Math.min(1, Math.max(0, (12 - metres) / 10)) ** 2; p.gain.gain.setTargetAtTime(k, this.audio.currentTime, 0.08); p.pan.pan.setTargetAtTime(side * 0.6, this.audio.currentTime, 0.08); }
  silence(id, on = true) { if (on) this.quiet.add(id); else this.quiet.delete(id); if (on && this.peers.get(id)?.gain) this.peers.get(id).gain.gain.value = 0; }
  /** Cú đánh gửi ba lần, cách nhau 15 ms; bên nhận bỏ bản lặp theo số thứ tự */
  strike(id, buf) { for (const wait of [0, 15, 30]) setTimeout(() => { const c = this.peers.get(id)?.ball; if (c?.readyState === 'open') c.send(buf); }, wait); }
  part(id) { const p = this.peers.get(id); if (!p) return; p.pc.close(); if (p.el) p.el.srcObject = null; this.peers.delete(id); }
  /** Đi qua trạm trung chuyển hay thẳng, và trễ khứ hồi */
  async route(id) { const s = await this.peers.get(id)?.pc.getStats(); if (!s) return null; const t = [...s.values()].find((r) => r.type === 'transport'), pair = t && s.get(t.selectedCandidatePairId); return pair ? { relay: s.get(pair.localCandidateId)?.candidateType === 'relay' || s.get(pair.remoteCandidateId)?.candidateType === 'relay', rttMs: Math.round((pair.currentRoundTripTime ?? 0) * 1000) } : null; }
}
