// DRAWDOWN — head-to-head online play. Peer to peer through WebRTC (PeerJS). The room maker (host) runs the
// one true battle; the friend sends orders and receives the battle state 10 times a second.
import { app, setGame, handleEvents, startDemo, radio } from './main.js';
import { Game, applySnapshot } from './sim.js';
import { builtinMap } from './maps.js';
import * as Screens from './screens.js';

const PREFIX = 'drawdown-v1-', CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
let st = null;

function loadPeer(cb, ui) {
  if (window.Peer) return cb();
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';
  s.onload = cb; s.onerror = () => { st.status = 'Could not load online play. Check your internet connection.'; ui(st); };
  document.head.appendChild(s);
}
export function leave() {
  if (!st) return;
  try { st.conn?.send({ t: 'bye' }); } catch (e) {}
  try { st.peer?.destroy(); } catch (e) {}
  clearInterval(st.beat); st = null; app.net = null;
}
function wire(c, ui) {
  st.conn = c;
  c.on('open', () => {
    st.lastRx = Date.now();
    c.send({ t: 'hello', faction: st.faction });
    clearInterval(st.beat);
    st.beat = setInterval(() => { if (!st) return; send({ t: 'ping' }); if (Date.now() - st.lastRx > 8000) lost(); }, 1000);
  });
  c.on('data', (d) => { if (!st) return; st.lastRx = Date.now(); onData(d, ui); });
  c.on('close', lost); c.on('error', lost);
}
function send(m) { try { if (st?.conn?.open) st.conn.send(m); } catch (e) {} }
function lost() {
  if (!st) return;
  const inGame = !!app.net;
  leave();
  if (inGame && app.game && !app.game.over) { app.paused = true; Screens.showResult({ win: false, title: 'Connection lost', text: 'Your friend left or the connection dropped.' }); }
}
export function hostRoom(faction, ui) {
  leave();
  st = { role: 'host', faction, status: 'Making a room…', map: 'saltbrush' }; ui(st);
  loadPeer(() => {
    let code = ''; for (let i = 0; i < 4; i++) code += CHARS[(Math.random() * CHARS.length) | 0];
    st.code = code;
    const peer = new window.Peer(PREFIX + code, { debug: 0 }); st.peer = peer;
    peer.on('open', () => { st.status = 'Room ready. Send this code to your friend.'; ui(st); });
    peer.on('connection', (c) => { if (st.conn) { try { c.close(); } catch (e) {} return; } wire(c, ui); });
    peer.on('error', (e) => { if (e.type === 'unavailable-id') hostRoom(faction, ui); else { st.status = 'Online problem: ' + e.type + '. Try again.'; ui(st); } });
  }, ui);
}
export function joinRoom(code, faction, ui) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  leave();
  st = { role: 'guest', faction, status: code.length === 4 ? 'Looking for room ' + code + '…' : 'Type the 4-letter code first.' }; ui(st);
  if (code.length !== 4) return;
  loadPeer(() => {
    const peer = new window.Peer({ debug: 0 }); st.peer = peer;
    peer.on('open', () => wire(peer.connect(PREFIX + code, { reliable: true, serialization: 'json' }), ui));
    peer.on('error', (e) => { st.status = e.type === 'peer-unavailable' ? 'No room called ' + code + '.' : 'Online problem: ' + e.type; ui(st); });
  }, ui);
}
function setupFor(map, hostF, guestF) {
  return { players: [{ faction: hostF, name: 'Host' }, { faction: guestF, name: 'Guest' }], seed: 4242, fog: true };
}
export function startHost(state) {
  if (!st || !st.friend) return;
  const map = builtinMap(state.map);
  const setup = setupFor(map, st.faction, st.friend.faction);
  send({ t: 'start', map: state.map, setup });
  begin('host', map, setup);
}
function begin(role, map, setup) {
  Screens.close();
  const g = new Game(map, role === 'host' ? setup : { ...setup, buildBases: false });
  app.mission = null;
  setGame(g, role === 'host' ? 0 : 1, [], 'online');
  const me = g.players[role === 'host' ? 0 : 1].start || map.starts[role === 'host' ? 0 : 1];
  if (me) app.view.focus(me.x, me.z, true);
  app.net = {
    role, outbox: [], snapAt: performance.now(),
    send: (m) => send(m),
    sendSnap: () => { send({ t: 'snap', s: g.snapshot(1), ev: app.net.outbox.splice(0) }); },
  };
  app.onEnd = (win) => Screens.showResult({ win, title: win ? 'You win' : 'You lose', text: win ? 'Your friend\'s base has fallen.' : 'Your base has fallen.' });
  radio('radio', 'Connected. Good luck.');
}
function onData(d, ui) {
  if (!d || typeof d !== 'object') return;
  switch (d.t) {
    case 'hello':
      if (st.role === 'host') { st.friend = { faction: d.faction === 'halcyon' ? 'halcyon' : 'union' }; st.status = 'Your friend joined (' + (st.friend.faction === 'union' ? 'Union' : 'Halcyon') + '). Pick a map and start.'; ui(st); }
      else { st.status = 'Connected. Waiting for the host to start…'; ui(st); }
      break;
    case 'start':
      if (st.role === 'guest') begin('guest', builtinMap(String(d.map)), d.setup);
      break;
    case 'cmd':
      if (st.role === 'host' && app.game && d.c && typeof d.c === 'object') { d.c.p = 1; app.game.cmd(d.c); }
      break;
    case 'snap':
      if (st.role === 'guest' && app.game && app.net) {
        const g = app.game;
        applySnapshot(g, d.s);
        const me = g.players[1]; if (d.s.Q) { me.queues = d.s.Q.queues; me.ready = d.s.Q.ready; }
        app.net.snapAt = performance.now();
        handleEvents(d.ev || []);
      }
      break;
    case 'bye': lost(); break;
  }
}
