/**
 * 2-step onboarding: locked scan (step 1) → CTA (step 2)
 */
(function (global) {
  const Nexus = (global.Nexus = global.Nexus || {});
  const Onboard = (Nexus.Onboard = {});

  let pending = false;
  let running = false;
  let step1Done = false;
  let startScheduled = false;

  function delay(ms) {
    return new Promise(function (r) {
      setTimeout(r, ms);
    });
  }

  function setBarScale(el, pct) {
    if (!el) return;
    el.style.transform = 'scaleX(' + pct / 100 + ')';
  }

  function resetScanUI() {
    ['sb1', 'sb2', 'sb3', 'mpf'].forEach(function (id) {
      setBarScale(document.getElementById(id), 0);
    });
    ['sp1', 'sp2', 'sp3', 'mpp'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.textContent = '0%';
    });
    document.getElementById('adone')?.classList.remove('on');
    document.querySelectorAll('.scan-item').forEach(function (i) {
      i.classList.remove('scan-active');
    });
  }

  function animScanBar(fillId, pctId, target, duration) {
    return new Promise(function (resolve) {
      const fill = document.getElementById(fillId);
      const pct = document.getElementById(pctId);
      const item = fill?.closest('.scan-item');
      if (!fill) {
        resolve();
        return;
      }
      item?.classList.add('scan-active');
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var v = Math.round(eased * target);
        setBarScale(fill, v);
        if (pct) pct.textContent = v + '%';
        if (p < 1) requestAnimationFrame(step);
        else {
          item?.classList.remove('scan-active');
          resolve();
        }
      }
      requestAnimationFrame(step);
    });
  }

  function animMainProgress(duration) {
    return new Promise(function (resolve) {
      const fill = document.getElementById('mpf');
      const pct = document.getElementById('mpp');
      if (!fill) {
        resolve();
        return;
      }
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var v = Math.round(eased * 100);
        setBarScale(fill, v);
        if (pct) pct.textContent = v + '%';
        if (p < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
  }

  async function runAnalysis() {
    if (running || step1Done) return;
    running = true;
    resetScanUI();

    const box = document.getElementById('s4-box');
    const hstat = document.getElementById('hstat');
    box?.classList.add('scanning');
    if (hstat) hstat.textContent = 'СКАНУВАННЯ...';

    await animScanBar('sb1', 'sp1', 87, 820);
    await animScanBar('sb2', 'sp2', 94, 820);
    await animScanBar('sb3', 'sp3', 79, 820);
    await animMainProgress(900);

    document.getElementById('adone')?.classList.add('on');
    if (hstat) hstat.textContent = 'АНАЛІЗ:OK';
    box?.classList.remove('scanning');

    await delay(1000);

    step1Done = true;
    running = false;
    pending = false;
    Nexus.Scroll?.unlock();
    Nexus.Scroll?.goTo('s5');
  }

  function startStep1() {
    if (!pending || step1Done || running || startScheduled) return;
    startScheduled = true;
    Nexus.Scroll?.lockToPanel('s4');
    var s4 = document.getElementById('s4');
    if (s4) {
      s4.querySelectorAll('.rv,.rv-l').forEach(function (el) {
        el.classList.add('on');
      });
    }
    var panels = Nexus.Scroll?.getPanels?.() || [];
    var idx = panels.findIndex(function (p) {
      return p.id === 's4';
    });
    if (idx >= 0 && Nexus.Scroll) {
      /* force panel visible */
    }
    runAnalysis();
  }

  Onboard.afterClassSelect = function () {
    pending = true;
    step1Done = false;
    startScheduled = false;
    setTimeout(function () {
      Nexus.Scroll?.goTo('s4');
      setTimeout(startStep1, 1650);
    }, 900);
  };

  Onboard.init = function () {
    /* backup ScrollTrigger — only if timeout path missed */
    if (typeof ScrollTrigger === 'undefined' || !Nexus.Scroll) return;
    var panels = Nexus.Scroll.getPanels();
    var s4i = panels.findIndex(function (p) {
      return p.id === 's4';
    });
    var spacer = document.getElementById('depth-spacer');
    if (!spacer || s4i < 0) return;
    ScrollTrigger.create({
      trigger: spacer,
      start: function () {
        return (s4i + 0.15) / panels.length * 100 + '% top';
      },
      end: function () {
        return (s4i + 0.85) / panels.length * 100 + '% top';
      },
      onEnter: function () {
        if (pending && !step1Done && !running) startStep1();
      },
      once: true,
    });
  };
})(typeof window !== 'undefined' ? window : global);
