/*
 * RL 27 online: two players, one private room, a direct line between them.
 *
 * PeerJS (rl27-peerjs.min.js, loaded only when somebody goes online) introduces
 * the two browsers through its free public server. After that everything goes
 * straight from one to the other. There is no list of rooms, no chat, no
 * accounts: without the five letter code nobody can find you.
 */
(function (root) {
  'use strict';
  var K = root.RL27DuelCore, doc = root.document, here = doc.currentScript && doc.currentScript.src || 'js/rl27-net.js'; if (!K || root.RL27Net) return;
  var PRE = 'rl27-one-', peer = null, link = null, on = null, beat = 0, seen = 0, loading = null, turn = 0;
  var api = root.RL27Net = {server: null, host: host, join: join, send: send, close: close, get open() { return !!(link && link.open); }, get quiet() { return seen ? Date.now() - seen : 0; }, code: ''};
  function lib() { return loading || (loading = root.Peer ? Promise.resolve() : new Promise(function (ok, no) { var s = doc.createElement('script'); s.src = here.replace('rl27-net.js', 'rl27-peerjs.min.js'); s.onload = ok; s.onerror = function () { loading = null; s.remove(); no(Error('offline')); }; doc.head.appendChild(s); })); }
  function code() { return K.code(root.crypto.getRandomValues(new Uint8Array(5)).map(function (b) { return b & 31; }).map(function (b) { return b > 30 ? 0 : b; })); }
  function make(id) { var o = Object.assign({debug: 0}, api.server || {}); return id ? new root.Peer(id, o) : new root.Peer(o); }
  function why(e) { var t = e && e.type; return t === 'peer-unavailable' ? 'NO ROOM WITH THAT CODE' : t === 'unavailable-id' ? 'taken' : t === 'browser-incompatible' ? 'THIS BROWSER CANNOT PLAY ONLINE' : t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed' ? 'CANNOT REACH THE ONLINE SERVER' : 'COULD NOT CONNECT'; }
  // on: {room(code), join(), data(msg), left(), fail(text)}
  function host(h) { close(); on = h; var mine = ++turn; lib().then(function () { if (mine === turn) up(mine, 0); }, function () { if (mine === turn) fail('CANNOT REACH THE ONLINE SERVER'); }); }
  function up(mine, tries) {
    var c = code(), p = peer = make(PRE + c); p.on('open', function () { if (mine === turn) { api.code = c; if (on) on.room(c); } });
    p.on('connection', function (l) { if (mine !== turn || link) { l.on('open', function () { try { l.send({k: 'full'}); } catch (_) {} root.setTimeout(function () { l.close(); }, 400); }); return; } wire(l, mine); });
    p.on('error', function (e) { if (mine !== turn) return; var t = why(e); if (t === 'taken' && tries < 4) { p.destroy(); return up(mine, tries + 1); } if (!link || !link.open) fail(t); });
    p.on('disconnected', function () { if (mine === turn && !p.destroyed && !(link && link.open)) root.setTimeout(function () { if (mine === turn && !p.destroyed && p.disconnected) try { p.reconnect(); } catch (_) {} }, 1500); });
  }
  function join(c, h) {
    close(); on = h; var mine = ++turn; api.code = c;
    lib().then(function () { if (mine !== turn) return; var p = peer = make(); p.on('open', function () { if (mine === turn && !link) wire(p.connect(PRE + c, {reliable: false, serialization: 'json'}), mine); }); p.on('error', function (e) { if (mine === turn && !(link && link.open)) fail(why(e)); }); root.setTimeout(function () { if (mine === turn && !(link && link.open)) fail('COULD NOT CONNECT'); }, 20000); }, function () { if (mine === turn) fail('CANNOT REACH THE ONLINE SERVER'); });
  }
  function wire(l, mine) {
    link = l; l.on('open', function () { if (mine !== turn) return; seen = Date.now(); root.clearInterval(beat); beat = root.setInterval(function () { send({k: 'hi'}); if (Date.now() - seen > 14000) gone(mine); }, 1000); if (on) on.join(); });
    l.on('data', function (m) { if (mine !== turn || link !== l) return; seen = Date.now(); if (!m || typeof m !== 'object' || typeof m.k !== 'string') return; if (m.k === 'full') return fail('THAT ROOM IS FULL'); if (m.k === 'bye') return gone(mine); if (m.k !== 'hi' && on) on.data(m); });
    l.on('close', function () { if (link === l) gone(mine); }); l.on('error', function () { if (link === l) { if (l.open) gone(mine); else { link = null; if (on) fail('COULD NOT CONNECT'); } } });
  }
  function send(m) { if (link && link.open) try { link.send(m); return true; } catch (_) {} return false; }
  function gone(mine) { if (mine !== turn) return; var h = on; shut(); if (h) h.left(); }
  function fail(t) { var h = on; shut(); if (h) h.fail(t); }
  function shut() { turn++; root.clearInterval(beat); beat = 0; seen = 0; var l = link, p = peer; link = peer = on = null; api.code = ''; try { if (l) l.close(); } catch (_) {} root.setTimeout(function () { try { if (p) p.destroy(); } catch (_) {} }, 300); }
  function close() { send({k: 'bye'}); if (peer || link) shut(); else turn++; }
  root.addEventListener('pagehide', function () { send({k: 'bye'}); });
})(typeof window !== 'undefined' ? window : globalThis);
