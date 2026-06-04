/**
 * App bootstrap: HUD, modal, form, particles, cursor, delegated events
 */
(function (global) {
  const Nexus = (global.Nexus = global.Nexus || {});

  function $(id) {
    return document.getElementById(id);
  }

  /* ——— HUD clock ——— */
  function tickHud() {
    var n = new Date();
    var el = $('htime');
    if (el) {
      el.textContent = [n.getHours(), n.getMinutes()]
        .map(function (x) {
          return String(x).padStart(2, '0');
        })
        .join(':');
    }
  }

  /* ——— Player modal ——— */
  function showPlayer(i) {
    var p = Nexus.players[i];
    if (!p) return;
    var modal = $('player-modal');
    if (!modal) return;
    $('pm-avatar').innerHTML = '<div style="width:64px;height:64px">' + Nexus.avatarSVGs[i] + '</div>';
    $('pm-name').textContent = p.name;
    $('pm-role').textContent = p.role;
    $('pm-quote').textContent = '"' + p.quote + '"';
    var statsEl = $('pm-stats');
    statsEl.innerHTML = p.stats
      .map(function (row) {
        return (
          '<div class="pm-stat-row">' +
          '<span class="pm-stat-k">' +
          row[0] +
          '</span>' +
          '<span class="pm-stat-v" style="color:' +
          p.color +
          '">' +
          row[1] +
          '</span></div>'
        );
      })
      .join('');
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    $('player-modal')?.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  /* ——— Class select ——— */
  function selectClass(card, cls) {
    document.querySelectorAll('.cls-card').forEach(function (c) {
      c.classList.remove('sel');
    });
    card.classList.add('sel');
    Nexus.Game.init(cls);
    $('prof-ok')?.classList.add('on');
    var hstat = $('hstat');
    if (hstat) hstat.textContent = 'КЛАС:' + (Nexus.classLabels[cls] || cls).toUpperCase();
    Nexus.Onboard.afterClassSelect();
  }

  /* ——— Particles (reduced count for performance) ——— */
  function makeParticles(id, count) {
    var c = $(id);
    if (!c || c.dataset.filled) return;
    c.dataset.filled = '1';
    var colors = ['#ff2d78', '#b400ff', '#00d4ff'];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var p = document.createElement('div');
      p.className = 'pt';
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDuration = Math.random() * 7 + 4 + 's';
      p.style.animationDelay = Math.random() * 6 + 's';
      p.style.setProperty('--d', Math.random() * 60 - 30 + 'px');
      p.style.background = colors[(Math.random() * colors.length) | 0];
      var sz = Math.random() * 2 + 1;
      p.style.width = p.style.height = sz + 'px';
      frag.appendChild(p);
    }
    c.appendChild(frag);
  }

  /* ——— Custom cursor (desktop) ——— */
  function initCursor() {
    if (global.matchMedia('(pointer:coarse)').matches) return;
    var dot = $('cursor-dot');
    var ring = $('cursor-ring');
    if (!dot || !ring) return;
    document.body.classList.add('has-cursor');
    var mx = 0,
      my = 0,
      rx = 0,
      ry = 0;
    document.addEventListener(
      'mousemove',
      function (e) {
        mx = e.clientX;
        my = e.clientY;
        dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0) translate(-50%,-50%)';
      },
      { passive: true }
    );
    function loop() {
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      ring.style.transform =
        'translate3d(' + rx + 'px,' + ry + 'px,0) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    document.body.addEventListener(
      'mouseover',
      function (e) {
        var t = e.target.closest('a,button,.team-card,.cls-card,.hunt-mammoth');
        if (t) ring.classList.add('hover');
      },
      { passive: true }
    );
    document.body.addEventListener(
      'mouseout',
      function (e) {
        var t = e.target.closest('a,button,.team-card,.cls-card,.hunt-mammoth');
        if (t) ring.classList.remove('hover');
      },
      { passive: true }
    );
  }

  /* ——— Card hover via CSS where possible; light scale on team cards ——— */
  function initCardHover() {
    if (typeof gsap === 'undefined') return;
    document.querySelectorAll('.team-card:not(.team-card-vip)').forEach(function (card) {
      card.addEventListener(
        'mouseenter',
        function () {
          gsap.to(card, { scale: 1.04, duration: 0.35, ease: 'power2.out', force3D: true });
        },
        { passive: true }
      );
      card.addEventListener(
        'mouseleave',
        function () {
          gsap.to(card, { scale: 1, duration: 0.35, ease: 'power2.out', force3D: true });
        },
        { passive: true }
      );
    });
  }

  /* ——— Form ——— */
  function initForm() {
    var form = $('app-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var name = $('f-name');
      var phone = $('f-phone');
      var tg = $('f-tg');
      var age = $('f-age');

      function setErr(id, input, msg) {
        $(id).textContent = msg;
        input.classList.toggle('invalid', !!msg);
        if (msg) ok = false;
      }

      setErr('err-name', name, name.value.trim().length < 2 ? "Введіть ім'я (мін. 2 символи)" : '');
      var ph = phone.value.replace(/\s/g, '');
      setErr('err-phone', phone, ph.length < 10 ? 'Введіть коректний номер' : '');
      var tgVal = tg.value.trim();
      setErr('err-tg', tg, tgVal.length < 3 ? 'Введіть Telegram (@username)' : '');
      var ageN = parseInt(age.value, 10);
      setErr('err-age', age, !ageN || ageN < 16 || ageN > 99 ? 'Вік від 16 до 99' : '');

      if (!ok) return;

      $('form-success')?.classList.add('on');
      form.querySelector('.form-submit').disabled = true;
      $('hstat').textContent = 'ЗАЯВКА:OK';
      console.log('Application:', {
        name: name.value.trim(),
        phone: ph,
        telegram: tgVal,
        age: ageN,
        class: Nexus.Game.selectedClass,
      });
    });
  }

  /* ——— Delegated clicks ——— */
  function initDelegates() {
    document.body.addEventListener('click', function (e) {
      var goBtn = e.target.closest('[data-go]');
      if (goBtn) {
        e.preventDefault();
        Nexus.Scroll?.goTo(goBtn.getAttribute('data-go'));
        return;
      }

      var teamCard = e.target.closest('.team-card[data-player]');
      if (teamCard) {
        showPlayer(parseInt(teamCard.getAttribute('data-player'), 10));
        return;
      }

      var clsCard = e.target.closest('.cls-card[data-class]');
      if (clsCard) {
        selectClass(clsCard, clsCard.getAttribute('data-class'));
        return;
      }

      if (e.target.closest('#btn-start-earn')) {
        Nexus.Scroll?.goTo('sgame');
        return;
      }

      if (e.target.id === 'player-modal') closeModal();
      if (e.target.closest('.pm-close')) closeModal();
    });

  }

  function init() {
    tickHud();
    setInterval(tickHud, 1000);

    var reducedMotion = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var isMobile = global.matchMedia('(max-width:767px)').matches;
    if (!reducedMotion) {
      makeParticles('pt0', isMobile ? 10 : 18);
      makeParticles('ptf', isMobile ? 12 : 22);
    }

    initDelegates();
    initForm();
    Nexus.Game.bind();

    if (Nexus.Scroll.init()) {
      initCursor();
      initCardHover();
      Nexus.Onboard.init();
    } else {
      global.addEventListener('scroll', function () {
        Nexus.Scroll.onScrollMetrics();
      }, { passive: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  Nexus.showPlayer = showPlayer;
  Nexus.closeModal = closeModal;
  global.showPlayer = showPlayer;
  global.closeModal = closeModal;
  global.goTo = function (id) {
    Nexus.Scroll?.goTo(id);
  };
  global.selectClass = selectClass;
})(typeof window !== 'undefined' ? window : global);
