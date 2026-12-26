(function () {
  'use strict';
  const PG = (window.PG = window.PG || {});
  PG.VERSION = '0.1.0-slice';
  PG.W = 480;
  PG.H = 270;
  PG.TILE = 16;
  PG.debug = /[?&]debug/.test(location.search);

  // Dev entry: ?zone=act1.slough drops straight into a zone so a fix deep in the
  // act can be re-tested on a phone without replaying the earlier zones.
  PG.devZone = (function () {
    const m = /[?&]zone=([a-z0-9_.]+)/i.exec(location.search || '');
    return m ? m[1] : null;
  })();

  // A deep scene needs the flags it is gated on and a place to stand near it:
  // ?zone=act3.vanity&flags=faithfulCondemned&at=96,11 puts the dreamer at the
  // ring so the sentence can be re-tested without replaying the whole fair.
  PG.devFlags = (function () {
    const m = /[?&]flags=([a-z0-9_.,]+)/i.exec(location.search || '');
    return m ? m[1].split(',').filter(Boolean) : [];
  })();
  PG.devAt = (function () {
    const m = /[?&]at=(\d+),(\d+)/.exec(location.search || '');
    return m ? { x: parseInt(m[1], 10), y: parseInt(m[2], 10) } : null;
  })();

  // Diagnostics when the game is served over http: a crash message is hard to
  // read on a phone, so mirror errors and progress into the dev server's log.
  PG.trace = function (msg) {
    try {
      if (typeof fetch !== 'function') return;
      if (!/^https?:$/.test(location.protocol)) return;
      fetch('__log', {
        method: 'POST',
        body: String(msg).slice(0, 4000),
        keepalive: true
      }).catch(function () {});
    } catch (e) {
      /* diagnostics must never break the game */
    }
  };

  PG.fail = function (err) {
    const box = document.getElementById('crash');
    const text = document.getElementById('crash-text');
    if (!box || !text) return;
    text.textContent = (err && (err.stack || err.message)) || String(err);
    PG.trace('ERROR ' + text.textContent);
    box.hidden = false;
    if (!PG.fail.wired) {
      PG.fail.wired = true;
      document.getElementById('crash-reload').onclick = () => location.reload();
      document.getElementById('crash-export').onclick = () => {
        if (PG.save) PG.save.export();
      };
    }
  };

  window.addEventListener('error', (e) => PG.fail(e.error || e.message));
  window.addEventListener('unhandledrejection', (e) => PG.fail(e.reason));
})();
