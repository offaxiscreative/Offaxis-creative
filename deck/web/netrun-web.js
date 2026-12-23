/* Netrun Deck web edition.
   Replaces Claude's database with Firebase, and adds the join gate and table tools.
   The app itself still calls window.claude.use('db' | 'user' | 'assets'), so index.html stays the same app. */
(function () {
  'use strict';
  var CFG = window.NETRUN_CONFIG || {};
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/netrun-web\.js.*$/, '');
  var LS = { handle: 'nw-handle', joined: 'nw-joined', later: 'nw-save-later' };
  var ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  var ls = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var newCode = function () { var a = new Uint32Array(6); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (n) { return ALPHA[n % ALPHA.length]; }).join(''); };
  var cleanCode = function (s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); };
  var cleanHandle = function (s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 24); };
  var gmEmail = String(CFG.gmEmail || '').trim().toLowerCase();
  var configured = !!(CFG.firebase && CFG.firebase.apiKey && CFG.firebase.projectId && gmEmail && gmEmail.indexOf('@') > 0);

  /* ---------- demo mode: /deck/?demo ----------
     For visitors with no table to join. The same app runs on a database that lives only in this tab:
     no Firebase, no sign-in, nothing saved, nothing sent to the real table. A small tray stands in for the GM. */
  // the marker can arrive as ?demo or #demo: some hosts and in-app browsers drop one or the other
  // demo.html sets window.NETRUN_DEMO, so the demo never depends on the address surviving a redirect
  var FLAG = window.NETRUN_DEMO === true;
  var DEMO = FLAG || /[?&]demo\b/.test(location.search) || /^#demo\b/.test(location.hash);
  if (DEMO && !FLAG) { try { history.replaceState(null, '', location.pathname + '?demo'); } catch (e) { try { location.hash = ''; } catch (e2) {} } }
  function demo() {
    var UID = 'demo-you', store = {}, subs = [];
    var clone = function (v) { return v == null ? v : JSON.parse(JSON.stringify(v)); };
    var meta = { fromCache: false, hasPendingWrites: false };
    var snap = function (p) { var has = Object.prototype.hasOwnProperty.call(store, p); return { id: p.split('/').pop(), path: p, exists: has, metadata: meta, data: function () { return has ? clone(store[p]) : undefined; } }; };
    var inCol = function (p, col) { return p.indexOf(col + '/') === 0 && p.slice(col.length + 1).indexOf('/') < 0; };
    var field = function (o, k) { return k.split('.').reduce(function (a, x) { return a == null ? a : a[x]; }, o); };
    var run = function (q) {
      var docs = Object.keys(store).filter(function (p) { return inCol(p, q.col); }).filter(function (p) {
        return q.f.every(function (w) { var v = field(store[p], w[0]), x = w[2];
          return w[1] === '==' ? v === x : w[1] === '!=' ? v !== x : w[1] === '<' ? v < x : w[1] === '<=' ? v <= x : w[1] === '>' ? v > x : w[1] === '>=' ? v >= x : w[1] === 'in' ? x.indexOf(v) >= 0 : w[1] === 'array-contains' ? (v || []).indexOf(x) >= 0 : true; });
      });
      if (q.o) docs.sort(function (a, b) { var x = field(store[a], q.o[0]), y = field(store[b], q.o[0]); return (x < y ? -1 : x > y ? 1 : 0) * (q.o[1] === 'desc' ? -1 : 1); });
      if (q.n) docs = docs.slice(0, q.n);
      docs = docs.map(snap);
      return { docs: docs, size: docs.length, empty: !docs.length, metadata: meta, forEach: function (fn) { docs.forEach(fn); } };
    };
    var later = function (fn) { setTimeout(fn, 0); };
    var changed = function (p) { later(function () { subs.slice().forEach(function (s) { if (s.off) return; if (s.doc ? s.doc === p : inCol(p, s.q.col)) s.fn(s.doc ? snap(s.doc) : run(s.q)); }); gm(p); }); };
    var sub = function (s) { subs.push(s); later(function () { if (!s.off) s.fn(s.doc ? snap(s.doc) : run(s.q)); }); return function () { s.off = true; subs = subs.filter(function (x) { return x !== s; }); }; };
    var setPath = function (o, k, v) { var ks = k.split('.'), last = ks.pop(); ks.forEach(function (x) { if (o[x] == null || typeof o[x] !== 'object') o[x] = {}; o = o[x]; }); o[last] = v; };
    var ok = function (v) { return Promise.resolve(v); };
    function doc(p) {
      return {
        id: p.split('/').pop(), path: p,
        get: function () { return ok(snap(p)); },
        set: function (d, o) { store[p] = o && o.merge ? Object.assign({}, store[p] || {}, clone(d)) : clone(d); changed(p); return ok(); },
        update: function (d) { if (!store[p]) { var e = new Error('No document to update'); e.code = 'not-found'; return Promise.reject(e); } var c = clone(d); Object.keys(c).forEach(function (k) { setPath(store[p], k, c[k]); }); changed(p); return ok(); },
        delete: function () { delete store[p]; changed(p); return ok(); },
        onSnapshot: function (n) { return sub({ doc: p, fn: n }); },
        collection: function (c) { return query({ col: p + '/' + c, f: [] }); }
      };
    }
    function query(q) {
      var w = function (ch) { var n = { col: q.col, f: q.f.slice(), o: q.o, n: q.n }; ch(n); return query(n); };
      return {
        where: function (a, b, c) { return w(function (n) { n.f.push([a, b, c]); }); },
        orderBy: function (a, b) { return w(function (n) { n.o = [a, b]; }); },
        limit: function (x) { return w(function (n) { n.n = x; }); },
        get: function () { return ok(run(q)); },
        onSnapshot: function (n) { return sub({ q: q, fn: n }); },
        doc: function (id) { return doc(q.col + '/' + (id || 'd' + Math.random().toString(36).slice(2, 10))); },
        add: function (d) { var r = this.doc(); return r.set(d).then(function () { return r; }); }
      };
    }
    store['world/state'] = { stores: {}, session: 1 };

    /* the stand-in GM: answers a scan request the way the GM's tablet would */
    var world = function (fn) { var W = clone(store['world/state']) || { stores: {} }; fn(W); doc('world/state').set(W); };
    var asked = 0, answered = 0;
    function gm(p) {
      if (p !== 'reqs/' + UID) return;
      var r = store[p]; if (!r) return;
      if (!r.roll && r.at !== asked) {                       // 1. request arrives: ask for the roll
        asked = r.at;
        setTimeout(function () { if (store[p] && store[p].at === asked) world(function (W) { (W.rollAsk = W.rollAsk || {})[UID] = { kind: r.action, at: Date.now() }; }); }, 1400);
      } else if (r.roll && r.roll.at !== answered) {         // 2. roll arrives: rule on it
        answered = r.roll.at;
        var total = r.roll.total, pass = r.action === 'hack' ? true : total >= 12;
        setTimeout(function () {
          world(function (W) { (W.notices = W.notices || {})[UID] = { kind: r.action, ok: pass, roll: total, at: Date.now() }; });
          doc(p).delete();
          if (r.action === 'hack') {                          // 3. approved hack: once the player taps past the approval, send the mini game to the phone
            var go = function () {
              if (location.hash !== '#deck') return; removeEventListener('hashchange', go);
              setTimeout(function () { world(function (W) { W.push = { to: UID, game: ['breach', 'slip', 'run'][Math.floor(Math.random() * 3)], ice: 'corp', roll: total, at: Date.now() }; }); }, 500);
            };
            addEventListener('hashchange', go);
          }
        }, 1500);
      }
    }

    window.claude = { use: function (n) { return ok({
      db: { doc: doc, collection: function (p) { return query({ col: p, f: [] }); } },
      user: { id: function () { return ok(UID); }, isOwner: function () { return ok(false); } },
      assets: { upload: function (blob) { return shrink(blob).then(function (url) { return { id: 'img' + Date.now().toString(36), url: url, sizeBytes: url.length, contentType: 'image/jpeg' }; }); }, delete: function () { return ok(); }, list: function () { return ok({ assets: [], usage: {} }); } }
    }[n] || null); } };

    /* the tray */
    function tray() {
      var st = document.createElement('style');
      st.textContent =
        '#nwDemo{position:sticky;top:0;z-index:8000;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 8px;padding:6px 8px 6px 14px;padding-top:max(6px,env(safe-area-inset-top));background:rgba(8,8,10,.94);border-bottom:1px solid var(--line,#29292f);font:600 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.12em;color:#b3b3bb;white-space:nowrap}' +
        '#nwDemo b{color:#5fe6ff;font-weight:700}#nwDemo div{display:flex;gap:6px}' +
        '@media(max-width:560px){#nwDemo{padding-left:8px}#nwDemo span{width:100%;padding:2px 2px 0}#nwDemo div{width:100%}#nwDemo button{flex:1;padding:0 6px}}' +
        '#nwDemo button{font:inherit;letter-spacing:.1em;min-height:36px;padding:0 12px;border:1px solid #7657ff;background:#6a4cf5;color:#fff;cursor:pointer;transition:transform 150ms cubic-bezier(.32,.72,0,1)}' +
        '#nwDemo button:active{transform:scale(.96)}#nwDemo button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
        '#nwDemoNote{position:fixed;left:50%;top:calc(max(6px,env(safe-area-inset-top)) + 84px);transform:translateX(-50%);width:max-content;z-index:8000;max-width:calc(100vw - 32px);padding:10px 14px;background:#101012;border:1px solid #7657ff;color:#f1f1ef;font:500 13px/1.4 system-ui,sans-serif;text-align:center}' +
        '#nwDemoNote[hidden]{display:none}';
      document.head.appendChild(st);
      var bar = document.createElement('div'); bar.id = 'nwDemo'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Demo controls');
      bar.innerHTML = '<span><b>DEMO</b> · NOTHING IS SAVED</span><div><button type="button" id="nwDemoHack">SIMULATE A HACK</button><button type="button" id="nwDemoShop">OPEN THE SHOP</button></div>';
      var note = document.createElement('div'); note.id = 'nwDemoNote'; note.hidden = true; note.setAttribute('role', 'status');
      document.body.insertBefore(bar, document.body.firstChild); document.body.appendChild(note);
      var nt, say = function (t) { note.textContent = t; note.hidden = false; clearTimeout(nt); nt = setTimeout(function () { note.hidden = true; }, 4200); };
      var ready = function () { var d = store['decks/' + UID]; return d && d.v === 3 && d.stage !== 'new' && !(d.pending && d.pending.length); };
      document.getElementById('nwDemoShop').addEventListener('click', function () {
        if (!ready()) return say('Finish setting up your character first. Then this opens the vendors.');
        if (typeof window.rollStock !== 'function') return say('The shop could not be opened in this demo.');
        if (location.hash !== '#deck' && location.hash !== '') location.hash = 'deck';
        world(function (W) { W.stores = W.stores || {}; ['rip', 'net', 'gun', 'mkt'].forEach(function (k) { if (!(W.stores[k] && W.stores[k].open)) W.stores[k] = { open: true, shown: window.rollStock(k, 14), at: Date.now() }; }); });
        setTimeout(function () { var t = document.querySelector('[role="tab"][data-t="shops"]'); if (t) { t.click(); setTimeout(function () { window.scrollTo(0, Math.max(0, t.getBoundingClientRect().top + window.scrollY - bar.offsetHeight - 12)); }, 80); } }, 250);
        say('At the table the GM opens the vendors from the tablet. Spend your eddies.');
      });
      document.getElementById('nwDemoHack').addEventListener('click', function () {
        if (!ready()) return say('Finish setting up your character first. Then this plays a hack on the door terminal.');
        say('At the table you would tap your phone on a prop. Pick [HACK] on the scan.');
        location.hash = 'scan-terminal';
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tray); else tray();
  }
  if (DEMO) { demo(); return; }

  /* ---------- load Firebase ---------- */
  function script(src) {
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('load ' + src)); }; document.head.appendChild(s); });
  }
  var V = '?v=11.10.0';
  var fbReady = !configured ? Promise.reject(new Error('not configured')) :
    script(BASE + 'vendor/firebase-app-compat.js' + V)
      .then(function () { return Promise.all([script(BASE + 'vendor/firebase-auth-compat.js' + V), script(BASE + 'vendor/firebase-firestore-compat.js' + V)]); })
      .then(function () {
        var app = firebase.initializeApp(CFG.firebase);
        var auth = firebase.auth(), fs = firebase.firestore();
        if (CFG.emulator) { auth.useEmulator('http://127.0.0.1:9099'); fs.useEmulator('127.0.0.1', 8080); }
        return { app: app, auth: auth, fs: fs };
      });
  fbReady.catch(function () {});

  /* ---------- session: who you are at this table ---------- */
  var resolveSession, session = new Promise(function (r) { resolveSession = r; });
  var S = { uid: null, isGM: false, user: null };

  var isGMUser = function (u) { return !!(u && !u.isAnonymous && u.email && u.email.toLowerCase() === gmEmail); };

  /* ---------- gate UI ---------- */
  var gate, gateBody;
  function css() {
    var st = document.createElement('style');
    st.textContent =
      '#nwGate{position:fixed;inset:0;z-index:9000;background:var(--bg,#08080a);overflow:auto;display:flex;justify-content:center;padding:max(24px,env(safe-area-inset-top)) 20px max(24px,env(safe-area-inset-bottom))}' +
      '#nwGate[hidden]{display:none}' +
      '#nwGate .nw-in{width:100%;max-width:440px;margin:auto 0;animation:nwIn 220ms cubic-bezier(.2,.8,.2,1)}' +
      '@keyframes nwIn{from{opacity:0;transform:translateY(10px)}}' +
      '#nwGate h1{font-size:clamp(44px,12vw,64px);margin:0 0 14px}' +
      '#nwGate p{color:var(--gray,#b3b3bb);margin:0 0 20px;font-size:16px;line-height:1.5}' +
      '#nwGate label{display:block;margin:0 0 18px}#nwGate label .lab{display:block}' +
      '#nwGate input{width:100%;height:60px;border:1px solid var(--line,#29292f);background:var(--panel,#101012);color:var(--ink,#f1f1ef);padding:0 16px;font:20px var(--sans);-webkit-user-select:text;user-select:text}' +
      '#nwGate input.code{font:600 28px var(--mono);letter-spacing:10px;text-transform:uppercase}' +
      '#nwGate input:focus{border-color:var(--pu,#7657ff);outline:none}' +
      '#nwGate .btn{width:100%;min-height:60px}' +
      '#nwGate .err{min-height:24px;margin:-6px 0 14px;color:var(--hot,#ff3b5c);font:14px var(--mono)}' +
      '#nwGate .err.shake{animation:nwShake 260ms cubic-bezier(.36,.07,.19,.97)}' +
      '@keyframes nwShake{20%{transform:translateX(-7px)}45%{transform:translateX(6px)}70%{transform:translateX(-3px)}100%{transform:none}}' +
      '#nwGate .fine{font-size:14px;color:var(--dim,#a3a3ac);margin:14px 0 0}' +
      '#nwGate .alt{display:flex;flex-direction:column;gap:4px;margin-top:26px;border-top:1px solid var(--line,#29292f);padding-top:14px}' +
      '#nwGate .link{min-height:48px;text-align:left;color:var(--put,#9a85ff);font:14px var(--mono);letter-spacing:1px;text-transform:uppercase}' +
      '#nwGate .spin{width:28px;height:28px;border:2px solid var(--line,#29292f);border-top-color:var(--pu,#7657ff);animation:nwSpin 700ms linear infinite;margin:0 0 18px}' +
      '@keyframes nwSpin{to{transform:rotate(1turn)}}' +
      '.nw-card{margin:0 0 18px}.nw-card h2{font-size:clamp(28px,4vw,40px);margin:0 0 6px}' +
      '.nw-inv{display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr);gap:20px;align-items:center;margin:14px 0}' +
      '@media(max-width:640px){.nw-inv{grid-template-columns:minmax(0,1fr)}}' +
      '.nw-qr{background:#fff;padding:10px;aspect-ratio:1;max-width:220px}.nw-qr svg{display:block;width:100%;height:100%}' +
      '.nw-code{font:700 clamp(40px,8vw,64px)/1 var(--mono);letter-spacing:.14em;color:var(--ink);margin:4px 0 10px;user-select:text;-webkit-user-select:text}' +
      '.nw-row{display:flex;flex-wrap:wrap;gap:10px}.nw-row .btn{min-height:48px;flex:1 1 150px}' +
      '.nw-state{display:inline-flex;align-items:center;gap:8px;font:13px var(--mono);letter-spacing:1.5px;text-transform:uppercase}' +
      '.nw-state i{width:9px;height:9px;background:#7be38a}.nw-state.lock i{background:var(--hot)}' +
      '.nw-pl{list-style:none;margin:10px 0 0;padding:0;border-top:1px solid var(--line)}' +
      '.nw-pl li{display:flex;align-items:center;gap:12px;min-height:56px;border-bottom:1px solid var(--line);padding:6px 0}' +
      '.nw-pl b{flex:1;font-weight:600}.nw-pl small{font:12px var(--mono);color:var(--dim)}' +
      '.nw-pl button{min-height:44px;padding:0 14px;border:1px solid var(--line);font:12px var(--mono);letter-spacing:1px;text-transform:uppercase;color:var(--gray)}' +
      '.nw-pl button.arm{border-color:var(--hot);color:var(--hot)}' +
      '.nw-save{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;margin:0 0 16px;border-color:var(--pu)!important}' +
      '.nw-save p{flex:1 1 240px;margin:0;font-size:15px;color:var(--gray)}.nw-save .btn{min-height:48px}' +
      '.nw-saverow{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;margin:0 0 14px;padding:6px 0;border-bottom:1px solid var(--line);font-size:14px;color:var(--dim)}' +
      '.nw-saverow button{min-height:44px;padding:0 4px;color:var(--put);font:13px var(--mono);letter-spacing:1px;text-transform:uppercase}' +
      '.nw-big{position:fixed;inset:0;z-index:9500;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4vh;padding:4vh;animation:nwIn 200ms ease-out}' +
      '.nw-big .nw-qr{width:min(62vh,80vw);max-width:none}.nw-big .nw-code{font-size:min(12vh,14vw);margin:0}' +
      '.nw-big p{margin:0;color:var(--gray);font:min(3vh,18px) var(--mono);letter-spacing:2px;text-transform:uppercase;text-align:center}' +
      '.nw-big button{position:absolute;top:16px;right:16px;min-height:48px;padding:0 16px;border:1px solid var(--line);font:13px var(--mono);letter-spacing:1px;text-transform:uppercase}';
    document.head.appendChild(st);
  }
  function mountGate() {
    if (gate) return;
    gate = document.createElement('div'); gate.id = 'nwGate'; gate.setAttribute('role', 'dialog'); gate.setAttribute('aria-modal', 'true');
    gateBody = document.createElement('div'); gateBody.className = 'nw-in';
    gate.appendChild(gateBody); document.body.appendChild(gate);
  }
  function showGate(html, focusSel) {
    mountGate(); gate.hidden = false;
    var fresh = document.createElement('div'); fresh.className = 'nw-in'; fresh.innerHTML = html;
    gate.replaceChild(fresh, gateBody); gateBody = fresh;
    var f = focusSel && gateBody.querySelector(focusSel); if (f) setTimeout(function () { f.focus(); }, 60);
  }
  function hideGate() { if (gate) gate.hidden = true; }
  var tableName = esc(CFG.tableName || 'Netrun Deck');

  function viewLoading(msg) {
    showGate('<div class="spin" aria-hidden="true"></div><p class="sig">' + esc(msg || 'Connecting') + '</p>');
  }
  function viewSetup() {
    showGate('<p class="sig">Setup needed</p><h1>Almost <em>live</em></h1><p>This deck isn\'t connected to its database yet. Fill in <b>web/firebase-config.js</b> with your Firebase project and GM email, as the setup guide shows.</p>');
  }
  function viewOffline() {
    showGate('<p class="sig">No connection</p><h1>Signal <em>lost</em></h1><p>Couldn\'t reach the table. Check your Wi-Fi or data, then try again.</p><button class="btn go" id="nwRetry">Try again</button>');
    gateBody.querySelector('#nwRetry').onclick = function () { location.reload(); };
  }
  function viewJoin(opts) {
    opts = opts || {};
    var q = new URLSearchParams(location.search);
    var code = cleanCode(opts.code || q.get('code') || '');
    var handle = ls.get(LS.handle) || '';
    var head = opts.removed
      ? '<p class="sig">Disconnected</p><h1>You\'re <em>out</em></h1><p>The GM removed you from ' + tableName + '. Ask them for the table code to get back in. Your character is still saved.</p>'
      : '<p class="sig">' + tableName + '</p><h1>Join the <em>table</em></h1><p>Enter the code from the GM\'s screen and pick your street name.</p>';
    showGate(head +
      '<form id="nwJoin" novalidate>' +
      '<label><span class="lab">Table code</span><input class="code" id="nwCode" name="code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" value="' + esc(code) + '" aria-describedby="nwErr"></label>' +
      '<label><span class="lab">Your handle</span><input id="nwHandle" name="handle" maxlength="24" autocomplete="nickname" autocapitalize="words" spellcheck="false" placeholder="Vex" value="' + esc(handle) + '" aria-describedby="nwErr"></label>' +
      '<p class="err" id="nwErr" role="alert"></p>' +
      '<button class="btn go" id="nwGo" type="submit">Jack in</button>' +
      '<p class="fine">Saves your handle and character so the table can play. The GM can see every deck, so keep personal info out of your notes.</p>' +
      '</form>' +
      '<div class="alt"><button class="link" id="nwHasSave">Saved a character before? Sign in with Google</button><button class="link" id="nwGM">GM sign in</button></div>',
      code ? '#nwHandle' : '#nwCode');
    var f = gateBody.querySelector('#nwJoin'), ci = gateBody.querySelector('#nwCode'), hi = gateBody.querySelector('#nwHandle');
    ci.addEventListener('input', function () { var p = ci.selectionStart, v = cleanCode(ci.value); if (ci.value !== v) { ci.value = v; try { ci.setSelectionRange(p, p); } catch (e) {} } });
    f.onsubmit = function (e) { e.preventDefault(); join(cleanCode(ci.value), cleanHandle(hi.value)); };
    gateBody.querySelector('#nwGM').onclick = function () { googleSignIn('gm'); };
    gateBody.querySelector('#nwHasSave').onclick = function () { googleSignIn('player'); };
  }
  function err(msg) {
    var el = gateBody && gateBody.querySelector('#nwErr'); if (!el) return;
    el.textContent = msg; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    var b = gateBody.querySelector('#nwGo'); if (b) { b.disabled = false; b.textContent = 'Jack in'; }
  }
  function viewNotGM(email) {
    showGate('<p class="sig">Wrong account</p><h1>Not the <em>GM</em></h1><p>' + esc(email) + ' isn\'t the GM account for this table. Sign in with the GM\'s Google account, or join as a player with the table code.</p>' +
      '<button class="btn go" id="nwAgain">Try another account</button><div class="alt"><button class="link" id="nwBack">Join as a player instead</button></div>');
    gateBody.querySelector('#nwAgain').onclick = function () { googleSignIn('gm'); };
    gateBody.querySelector('#nwBack').onclick = function () { fbReady.then(function (fb) { return fb.auth.signOut(); }).then(function () { viewJoin(); }); };
  }
  function viewNoSave() {
    showGate('<p class="sig">No character found</p><h1>Nothing <em>saved</em></h1><p>That Google account doesn\'t have a character at this table yet. Join with the table code to start one. You can save it to Google from your deck afterwards.</p><button class="btn go" id="nwBack">Join with a code</button>');
    gateBody.querySelector('#nwBack').onclick = function () { fbReady.then(function (fb) { return fb.auth.signOut(); }).then(function () { viewJoin(); }); };
  }

  /* ---------- actions ---------- */
  function friendly(e) {
    var c = e && e.code || '';
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return null;
    if (c === 'auth/popup-blocked') return 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.';
    if (c === 'auth/network-request-failed' || c === 'unavailable') return 'No connection. Check your Wi-Fi or data.';
    if (c === 'auth/unauthorized-domain') return 'This web address isn\'t approved for sign-in yet. The GM needs to add it in Firebase.';
    if (c === 'auth/operation-not-allowed' || c === 'auth/admin-restricted-operation') return 'Sign-in isn\'t switched on yet. The GM needs to turn it on in Firebase.';
    return 'Something went wrong. Try again.';
  }
  function join(code, handle) {
    if (code.length !== 6) return err('The table code is 6 characters.');
    if (!handle) return err('Pick a handle so the table knows who you are.');
    var b = gateBody.querySelector('#nwGo'); b.disabled = true; b.textContent = 'Jacking in…';
    ls.set(LS.handle, handle);
    fbReady.then(function (fb) {
      var u = fb.auth.currentUser;
      return (u ? Promise.resolve({ user: u }) : fb.auth.signInAnonymously()).then(function (cred) {
        var uid = cred.user.uid;
        return fb.fs.doc('members/' + uid).set({ handle: handle, code: code, at: Date.now() }).then(function () {
          ls.set(LS.joined, '1');
          enter(fb, cred.user, false);
        }, function (e) {
          if (e && e.code === 'permission-denied') {
            return fb.fs.doc('public/table').get().then(function (p) {
              if (p.exists && p.data().locked) err('The table is locked right now. Ask the GM to open joining.');
              else err('That code doesn\'t match. Check the GM\'s screen.');
            }, function () { err('That code doesn\'t match. Check the GM\'s screen.'); });
          }
          err(friendly(e) || 'Try again.');
        });
      });
    }).catch(function (e) { err(friendly(e) || 'Try again.'); });
  }
  function googleSignIn(mode) {
    fbReady.then(function (fb) {
      var p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      return fb.auth.signInWithPopup(p).then(function (cred) {
        var u = cred.user;
        if (mode === 'gm') { if (isGMUser(u)) return enter(fb, u, true); return viewNotGM(u.email); }
        if (isGMUser(u)) return enter(fb, u, true);
        return fb.fs.doc('members/' + u.uid).get().then(function (m) {
          if (m.exists) { ls.set(LS.joined, '1'); return enter(fb, u, false); }
          viewNoSave();
        }, function () { viewNoSave(); });
      });
    }).catch(function (e) { var m = friendly(e); if (m) { if (gateBody.querySelector('#nwErr')) err(m); else viewJoin(); } });
  }

  var entered = false;
  function enter(fb, u, gm) {
    if (entered && (S.uid !== u.uid || S.isGM !== gm || !gm)) { location.reload(); return; }
    S.uid = u.uid; S.isGM = gm; S.user = u;
    var go = gm ? bootGM(fb) : Promise.resolve();
    return go.then(function () {
      if (!entered) { entered = true; resolveSession(S); }
      var q = new URLSearchParams(location.search);
      if (q.has('code')) { q.delete('code'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); }
      hideGate();
      if (gm) mountGMTools(fb); else { watchMembership(fb); mountSaveBanner(fb); prefillHandle(); }
    }).catch(function (e) { viewLoading('Could not set up the table. ' + (friendly(e) || '')); });
  }
  function bootGM(fb) {
    var cfg = fb.fs.doc('config/table'), pub = fb.fs.doc('public/table');
    return Promise.all([cfg.get(), pub.get()]).then(function (r) {
      var w = [];
      if (!r[0].exists) w.push(cfg.set({ code: newCode(), at: Date.now() }));
      if (!r[1].exists) w.push(pub.set({ locked: false, name: CFG.tableName || 'Netrun Deck' }));
      return Promise.all(w);
    });
  }
  var memberUnsub = null;
  function watchMembership(fb) {
    if (memberUnsub) memberUnsub();
    var seen = false;
    memberUnsub = fb.fs.doc('members/' + S.uid).onSnapshot(function (s) {
      if (s.exists) { seen = true; return; }
      if (s.metadata.fromCache) return;
      if (seen || ls.get(LS.joined)) viewJoin({ removed: true });
    }, function () { viewJoin({ removed: true }); });
  }

  /* ---------- player: keep the handle from the join screen ---------- */
  function prefillHandle() {
    var h = ls.get(LS.handle); if (!h) return;
    var tries = 0, t = setInterval(function () {
      var el = document.getElementById('nHandle');
      if (el && !el.value) { el.value = h; el.dispatchEvent(new Event('input', { bubbles: true })); }
      if (el || ++tries > 40) clearInterval(t);
    }, 250);
  }

  /* ---------- player: save character to Google ---------- */
  function linkGoogle(fb) {
    var u = fb.auth.currentUser; if (!u || !u.isAnonymous) return Promise.resolve();
    var p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    return u.linkWithPopup(p).then(function () {
      var b = document.getElementById('nwSave'); if (b) b.remove();
      toast('Saved. Sign in with Google on any phone to get it back.');
      var t = document.querySelector('#dkTabs [aria-selected="true"]'); if (t) t.click();
    }, function (e) {
      if (e && (e.code === 'auth/credential-already-in-use' || e.code === 'auth/email-already-in-use')) toast('That Google account already has a character here. Pick a different one.');
      else { var m = friendly(e); if (m) toast(m); }
    });
  }
  function mountSaveBanner(fb) {
    var u = fb.auth.currentUser;
    window.NETRUN_SAVE = { saved: function () { var x = fb.auth.currentUser; return !!(x && !x.isAnonymous); }, save: function () { return linkGoogle(fb); } };
    if (!u || !u.isAnonymous) return;
    var host = document.getElementById('dkMain'); if (!host || document.getElementById('nwSave')) return;
    var c = document.createElement('div'); c.id = 'nwSave';
    var slim = function () {
      c.className = 'nw-saverow';
      c.innerHTML = '<span>Your character is only on this phone.</span><button id="nwLink">Save with Google</button>';
      c.querySelector('#nwLink').onclick = function () { linkGoogle(fb); };
    };
    if (ls.get(LS.later) === '1') slim();
    else {
      c.className = 'card nw-save';
      c.innerHTML = '<p><b style="color:var(--ink)">Your character lives on this phone only.</b> Save it to Google to keep it if you switch phones or clear your browser.</p>' +
        '<button class="btn go" id="nwLink">Save with Google</button><button class="btn" id="nwLater">Later</button>';
      c.querySelector('#nwLater').onclick = function () { ls.set(LS.later, '1'); slim(); };
      c.querySelector('#nwLink').onclick = function () { linkGoogle(fb); };
    }
    host.insertBefore(c, host.firstChild);
  }
  function toast(m) { var t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 3200); }

  /* ---------- GM: invite, lock, players ---------- */
  var gmMounted = false;
  function joinURL(code) { return location.origin + location.pathname + '?code=' + code; }
  function qrSVG(text) {
    if (typeof qrcode !== 'function') return '';
    var q = qrcode(0, 'M'); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }
  function mountGMTools(fb) {
    if (gmMounted) return; gmMounted = true;
    var crew = document.getElementById('crew'); if (!crew) return;
    var card = document.createElement('div'); card.className = 'card nw-card'; card.id = 'nwTable';
    card.innerHTML = '<p class="sig">Your table</p><h2>' + tableName + '</h2>' +
      '<div class="nw-inv"><div class="nw-qr" id="nwQr" role="img" aria-label="QR code to join the table"></div>' +
      '<div><p class="lab" style="margin:0">Table code</p><div class="nw-code" id="nwCodeTxt">······</div>' +
      '<p class="nw-state" id="nwState" aria-live="polite"><i></i><span>Open to join</span></p>' +
      '<div class="nw-row" style="margin-top:12px"><button class="btn go" id="nwShow">Show on screen</button><button class="btn" id="nwCopy">Copy invite link</button></div>' +
      '<div class="nw-row" style="margin-top:10px"><button class="btn" id="nwLock">Lock joining</button><button class="btn" id="nwNew">New code</button></div></div></div>' +
      '<p class="lab" style="margin:18px 0 0">Players <span id="nwCount"></span></p><ul class="nw-pl" id="nwPl"></ul>' +
      '<p class="lab" id="nwEmpty" style="margin:12px 0 0">No one has joined yet. Put the code on screen and they\'ll show up here.</p>' +
      '<div class="nw-row" style="margin-top:14px"><button class="link btn" id="nwOut" style="flex:0 0 auto">Sign out</button></div>';
    crew.insertBefore(card, crew.firstChild);
    var code = '', locked = false;
    var $ = function (id) { return card.querySelector('#' + id); };
    fb.fs.doc('config/table').onSnapshot(function (s) {
      code = s.exists ? s.data().code : '';
      $('nwCodeTxt').textContent = code || '······';
      $('nwQr').innerHTML = code ? qrSVG(joinURL(code)) : '';
    });
    fb.fs.doc('public/table').onSnapshot(function (s) {
      locked = !!(s.exists && s.data().locked);
      $('nwState').className = 'nw-state' + (locked ? ' lock' : '');
      $('nwState').lastChild.textContent = locked ? 'Locked. No new players' : 'Open to join';
      $('nwLock').textContent = locked ? 'Open joining' : 'Lock joining';
    });
    $('nwLock').onclick = function () { fb.fs.doc('public/table').set({ locked: !locked }, { merge: true }).catch(function () { toast('Could not change that. Try again.'); }); };
    var arm = 0;
    $('nwNew').onclick = function () {
      if (Date.now() - arm > 3000) { arm = Date.now(); $('nwNew').textContent = 'Tap again to change'; setTimeout(function () { $('nwNew').textContent = 'New code'; }, 3000); return; }
      arm = 0; $('nwNew').textContent = 'New code';
      fb.fs.doc('config/table').set({ code: newCode(), at: Date.now() }).then(function () { toast('New code made. Players already in stay in.'); }, function () { toast('Could not make a new code. Try again.'); });
    };
    $('nwCopy').onclick = function () {
      var url = joinURL(code);
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { toast('Invite link copied'); }, function () { prompt('Copy this invite link', url); });
    };
    $('nwShow').onclick = function () {
      var b = document.createElement('div'); b.className = 'nw-big'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Join code on screen');
      b.innerHTML = '<button>Close</button><div class="nw-qr">' + qrSVG(joinURL(code)) + '</div><div class="nw-code">' + esc(code) + '</div><p>Scan, or go to ' + esc(location.host + location.pathname) + '</p>';
      var close = function () { b.remove(); document.removeEventListener('keydown', k); };
      var k = function (e) { if (e.key === 'Escape') close(); };
      b.querySelector('button').onclick = close; document.addEventListener('keydown', k); document.body.appendChild(b);
    };
    $('nwOut').onclick = function () { fb.auth.signOut().then(function () { location.reload(); }); };
    var armed = {};
    fb.fs.collection('members').onSnapshot(function (q) {
      var list = q.docs.map(function (d) { var x = d.data(); return { id: d.id, h: x.handle || 'Runner', at: x.at || 0 }; }).sort(function (a, b) { return a.at - b.at; });
      $('nwCount').textContent = list.length ? '(' + list.length + ')' : '';
      $('nwEmpty').hidden = !!list.length;
      $('nwPl').innerHTML = list.map(function (p) {
        return '<li><b>' + esc(p.h) + '</b><small>' + (p.at ? new Date(p.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '') + '</small><button data-rm="' + esc(p.id) + '">Remove</button></li>';
      }).join('');
    });
    $('nwPl').onclick = function (e) {
      var b = e.target.closest('button[data-rm]'); if (!b) return;
      var id = b.dataset.rm;
      if (!armed[id] || Date.now() - armed[id] > 3000) { armed[id] = Date.now(); b.textContent = 'Tap to remove'; b.classList.add('arm'); setTimeout(function () { if (b.isConnected) { b.textContent = 'Remove'; b.classList.remove('arm'); } }, 3000); return; }
      delete armed[id];
      fb.fs.doc('profiles/' + id).delete().catch(function () {});
      fb.fs.doc('members/' + id).delete().then(function () { toast('Removed. Their character is kept if they rejoin.'); }, function () { toast('Could not remove them. Try again.'); });
    };
  }

  /* ---------- window.claude stand-in ---------- */
  function mapErr(e) { if (e && e.code === 'permission-denied') { var x = new Error(e.message); x.code = 'invalid_argument'; throw x; } throw e; }
  function wrapDoc(r) {
    return {
      id: r.id, path: r.path,
      get: function () { return r.get(); },
      set: function (d, o) { return (o ? r.set(d, o) : r.set(d)).catch(mapErr); },
      update: function (d) { return r.update(d).catch(mapErr); },
      delete: function () { return r.delete().catch(mapErr); },
      onSnapshot: function (n, e) { return r.onSnapshot(n, e); },
      collection: function (c) { return wrapQuery(r.collection(c)); }
    };
  }
  function wrapQuery(q) {
    return {
      where: function (a, b, c) { return wrapQuery(q.where(a, b, c)); },
      orderBy: function (a, b) { return wrapQuery(q.orderBy(a, b)); },
      limit: function (n) { return wrapQuery(q.limit(n)); },
      get: function () { return q.get(); },
      onSnapshot: function (n, e) { return q.onSnapshot(n, e); },
      doc: function (id) { return wrapDoc(id ? q.doc(id) : q.doc()); },
      add: function (d) { return q.add(d).then(wrapDoc, mapErr); }
    };
  }
  function shrink(blob) {
    return new Promise(function (res, rej) {
      var img = new Image(), u = URL.createObjectURL(blob);
      img.onload = function () {
        var w = 320, h = 400, c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h); URL.revokeObjectURL(u);
        res(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = function () { URL.revokeObjectURL(u); rej(new Error('image')); };
      img.src = u;
    });
  }
  var api = session.then(function () { return fbReady; }).then(function (fb) {
    return {
      db: { doc: function (p) { return wrapDoc(fb.fs.doc(p)); }, collection: function (p) { return wrapQuery(fb.fs.collection(p)); } },
      user: { id: function () { return Promise.resolve(S.uid); }, isOwner: function () { return Promise.resolve(S.isGM); } },
      assets: {
        upload: function (blob) { return shrink(blob).then(function (url) { return { id: 'img' + Date.now().toString(36), url: url, sizeBytes: url.length, contentType: 'image/jpeg' }; }); },
        delete: function () { return Promise.resolve(); },
        list: function () { return Promise.resolve({ assets: [], usage: {} }); }
      }
    };
  });
  window.claude = { use: function (n) { return api.then(function (a) { return a[n] || null; }); } };

  /* ---------- start ---------- */
  function start() {
    css(); mountGate();
    if (!configured) return viewSetup();
    viewLoading('Connecting');
    var slow = setTimeout(viewOffline, 15000);
    fbReady.then(function (fb) {
      var first = true;
      fb.auth.onAuthStateChanged(function (u) {
        if (!first) return; first = false; clearTimeout(slow);
        if (!u) return viewJoin();
        if (isGMUser(u)) return enter(fb, u, true);
        fb.fs.doc('members/' + u.uid).get().then(function (m) {
          if (m.exists) enter(fb, u, false); else viewJoin({ removed: !!ls.get(LS.joined) });
        }, function (e) {
          if (e && e.code === 'permission-denied') viewJoin({ removed: !!ls.get(LS.joined) }); else viewOffline();
        });
      });
    }, function () { clearTimeout(slow); viewOffline(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
