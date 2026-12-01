// ===== Netzwerk: PeerJS (WebRTC, kostenloser öffentlicher Vermittlungsserver) =====
// Für lokale Tests gibt es einen BroadcastChannel-Ersatz (?transport=bc)
const PEER_PREFIX = 'susosaurus-geom-';

class BCPeer {
  constructor(id) {
    this.id = id || 'bc' + U.code(8); this.h = {}; this.conns = {};
    this.ch = new BroadcastChannel('susosaurus-bc');
    this.ch.onmessage = e => this._msg(e.data);
    setTimeout(() => this._emit('open', this.id), 20);
  }
  on(ev, fn) { this.h[ev] = fn; }
  _emit(ev, ...a) { this.h[ev] && this.h[ev](...a); }
  connect(to) {
    const c = new BCConn(this, to, U.code(10)); this.conns[c.cid] = c;
    this.ch.postMessage({ k: 'conn', from: this.id, to, cid: c.cid });
    c._timer = setTimeout(() => { if (!c.open) this._emit('error', { type: 'peer-unavailable' }); }, 3000);
    return c;
  }
  _msg(m) {
    if (m.to !== this.id) return;
    if (m.k === 'conn') {
      const c = new BCConn(this, m.from, m.cid); this.conns[m.cid] = c; this._emit('connection', c);
      this.ch.postMessage({ k: 'ack', from: this.id, to: m.from, cid: m.cid }); setTimeout(() => c._emit('open'), 0);
    } else if (m.k === 'ack') { const c = this.conns[m.cid]; if (c) { clearTimeout(c._timer); c._emit('open'); } }
    else if (m.k === 'data') { const c = this.conns[m.cid]; c && c._emit('data', m.d); }
    else if (m.k === 'close') { const c = this.conns[m.cid]; if (c) { delete this.conns[m.cid]; c._emit('close'); } }
  }
  destroy() { for (const c of Object.values(this.conns)) c.close(); this.ch.close(); }
}
class BCConn {
  constructor(p, remote, cid) { this.p = p; this.peer = remote; this.cid = cid; this.h = {}; this.open = false; }
  on(ev, fn) { this.h[ev] = fn; }
  _emit(ev, ...a) { if (ev === 'open') this.open = true; this.h[ev] && this.h[ev](...a); }
  send(d) { this.p.ch.postMessage({ k: 'data', from: this.p.id, to: this.peer, cid: this.cid, d }); }
  close() { this.p.ch.postMessage({ k: 'close', from: this.p.id, to: this.peer, cid: this.cid }); }
}

const Net = {
  transport: new URLSearchParams(location.search).get('transport') === 'bc' ? 'bc' : 'peerjs',
  loadLib() {
    if (this.transport === 'bc' || window.Peer) return Promise.resolve();
    const urls = ['https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];
    return new Promise((res, rej) => {
      const tryNext = i => {
        if (i >= urls.length) return rej(new Error('PeerJS konnte nicht geladen werden (Internet?)'));
        const s = document.createElement('script'); s.src = urls[i]; s.onload = () => res(); s.onerror = () => tryNext(i + 1);
        document.head.appendChild(s);
      };
      tryNext(0);
    });
  },
  makePeer(id) { return this.transport === 'bc' ? new BCPeer(id) : (id ? new Peer(id, { debug: 1 }) : new Peer({ debug: 1 })); },
  connect(peer, id) { return this.transport === 'bc' ? peer.connect(id) : peer.connect(id, { reliable: true, serialization: 'json' }); },
};
