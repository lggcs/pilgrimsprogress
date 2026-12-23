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
