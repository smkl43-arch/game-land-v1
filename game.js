/**
 * Mini-game — mammoth hunt (click target, spear throw, random rewards)
 */
(function (global) {
  const Nexus = (global.Nexus = global.Nexus || {});
  const Game = (Nexus.Game = {});

  const HITS_PER_MAMMOTH = 3;
  const REWARD_MIN = 250;
  const REWARD_MAX = 500;
  const KILLS_MIN = 3;
  const KILLS_MAX = 6;
  const SPAWN_DELAY = 480;
  const DEATH_DELAY = 520;

  let killsNeeded = 0;
  let killsDone = 0;
  let mammothHp = HITS_PER_MAMMOTH;
  let totalEarned = 0;
  let displayEarned = 0;
  let frozen = false;
  let bound = false;
  let counterRaf = null;

  Game.selectedClass = null;

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function randReward() {
    return randInt(REWARD_MIN, REWARD_MAX);
  }

  function $(id) {
    return document.getElementById(id);
  }

  function formatUsd(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }

  /* Pixel hunter with spear */
  const HUNTER_SVG =
    '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
    '<rect x="28" y="6" width="8" height="6" fill="#0a1520"/>' +
    '<rect x="26" y="10" width="12" height="8" fill="#14283a"/>' +
    '<rect x="30" y="12" width="2" height="2" fill="#00d4ff"/>' +
    '<rect x="34" y="12" width="2" height="2" fill="#00d4ff"/>' +
    '<rect x="24" y="18" width="16" height="14" fill="#1a3048"/>' +
    '<rect x="22" y="20" width="4" height="10" fill="#14283a"/>' +
    '<rect x="38" y="20" width="4" height="10" fill="#14283a"/>' +
    '<rect x="26" y="32" width="6" height="12" fill="#0f2030"/>' +
    '<rect x="32" y="32" width="6" height="12" fill="#0f2030"/>' +
    '<rect x="24" y="42" width="8" height="4" fill="#ff2d78"/>' +
    '<rect x="32" y="42" width="8" height="4" fill="#ff2d78"/>' +
    '<rect x="44" y="14" width="18" height="3" fill="#aaa" transform="rotate(-18 44 14)"/>' +
    '<rect x="58" y="10" width="4" height="4" fill="#00d4ff" transform="rotate(-18 58 10)"/>' +
    '<polygon points="62,8 64,12 60,12" fill="#ff2d78" transform="rotate(-18 62 10)"/>' +
    '</svg>';

  /* Ukrainian-themed mammoth: white top / blue mid / red bottom */
  const MAMMOTH_SVG =
    '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">' +
    '<rect x="20" y="30" width="40" height="11" fill="#f5f5f5" rx="3"/>' +
    '<rect x="22" y="41" width="36" height="11" fill="#0057b7" rx="3"/>' +
    '<rect x="24" y="52" width="32" height="11" fill="#ce2b37" rx="3"/>' +
    '<rect x="34" y="18" width="12" height="14" fill="#f0f0f8" rx="3"/>' +
    '<rect x="30" y="22" width="4" height="3" fill="#1a1a2e"/>' +
    '<rect x="42" y="22" width="4" height="3" fill="#1a1a2e"/>' +
    '<rect x="38" y="28" width="4" height="6" fill="#8a9ab0"/>' +
    '<path d="M18 48 Q8 44 6 36" stroke="#d0d0e0" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<path d="M62 48 Q72 44 74 36" stroke="#d0d0e0" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<rect x="28" y="62" width="6" height="10" fill="#5a4030"/>' +
    '<rect x="36" y="62" width="6" height="10" fill="#5a4030"/>' +
    '<rect x="44" y="62" width="6" height="10" fill="#5a4030"/>' +
    '<rect x="52" y="62" width="6" height="10" fill="#5a4030"/>' +
    '<rect x="14" y="32" width="5" height="14" fill="#f0f0f8" transform="rotate(-25 14 32)"/>' +
    '<rect x="62" y="32" width="5" height="14" fill="#f0f0f8" transform="rotate(25 62 32)"/>' +
    '</svg>';

  function updateHpBar() {
    var fill = $('mammoth-hp');
    if (fill) {
      fill.style.transform = 'scaleX(' + mammothHp / HITS_PER_MAMMOTH + ')';
    }
  }

  function animateTotal(target) {
    var el = $('game-total');
    if (!el) return;
    if (counterRaf) cancelAnimationFrame(counterRaf);
    var from = displayEarned;
    var start = null;
    var dur = 420;
    el.classList.add('bump');
    setTimeout(function () {
      el.classList.remove('bump');
    }, 380);

    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      displayEarned = Math.round(from + (target - from) * eased);
      el.textContent = formatUsd(displayEarned);
      if (p < 1) counterRaf = requestAnimationFrame(step);
      else {
        displayEarned = target;
        el.textContent = formatUsd(target);
        counterRaf = null;
      }
    }
    counterRaf = requestAnimationFrame(step);
  }

  function spawnHitFx() {
    var arena = $('hunt-arena');
    var mammoth = $('game-mammoth');
    if (!arena || !mammoth) return;
    var ar = arena.getBoundingClientRect();
    var mr = mammoth.getBoundingClientRect();
    var burst = document.createElement('div');
    burst.className = 'hunt-hit';
    burst.style.left = mr.left - ar.left + mr.width * 0.35 + 'px';
    burst.style.top = mr.top - ar.top + mr.height * 0.25 + 'px';
    $('game-fx')?.appendChild(burst);
    setTimeout(function () {
      burst.remove();
    }, 360);
  }

  function throwSpear() {
    var hunter = $('game-hunter');
    var mammoth = $('game-mammoth');
    var spears = $('game-spears');
    var arena = $('hunt-arena');
    if (!hunter || !spears || !arena) return;
    hunter.classList.remove('attack');
    void hunter.offsetWidth;
    hunter.classList.add('attack');

    var ar = arena.getBoundingClientRect();
    var hr = hunter.getBoundingClientRect();
    var mr = mammoth ? mammoth.getBoundingClientRect() : hr;
    var dx = mr.left - ar.left - (hr.right - ar.left) + mr.width * 0.35;
    var dy = mr.top - ar.top + mr.height * 0.35 - (hr.bottom - ar.top - hr.height * 0.5);

    var spear = document.createElement('div');
    spear.className = 'hunt-spear fly';
    spear.style.setProperty('--spear-dx', Math.max(60, dx) + 'px');
    spear.style.setProperty('--spear-dy', dy + 'px');
    spears.appendChild(spear);
    setTimeout(function () {
      spear.remove();
      hunter.classList.remove('attack');
    }, 400);
  }

  function showFloatReward(amount) {
    var floats = $('game-floats');
    var mammoth = $('game-mammoth');
    if (!floats || !mammoth) return;
    var fl = document.createElement('div');
    fl.className = 'float-reward';
    fl.textContent = '+$' + amount;
    fl.style.left = '45%';
    fl.style.top = '25%';
    floats.appendChild(fl);
    setTimeout(function () {
      fl.remove();
    }, 1000);
  }

  function resetMammothVisual() {
    var m = $('game-mammoth');
    if (!m) return;
    m.classList.remove('dying', 'hit', 'spawn');
    m.disabled = false;
    void m.offsetWidth;
    m.classList.add('spawn');
  }

  function spawnMammoth() {
    mammothHp = HITS_PER_MAMMOTH;
    updateHpBar();
    resetMammothVisual();
  }

  function onMammothClick() {
    if (frozen || mammothHp <= 0) return;
    if (!Game.selectedClass) Game.init('student');

    throwSpear();

    var m = $('game-mammoth');
    m.classList.remove('hit');
    void m.offsetWidth;
    m.classList.add('hit');
    spawnHitFx();

    mammothHp--;
    updateHpBar();

    if (mammothHp <= 0) {
      m.disabled = true;
      onMammothKilled();
    }
  }

  function onMammothKilled() {
    var reward = randReward();
    totalEarned += reward;
    animateTotal(totalEarned);
    showFloatReward(reward);

    var hstat = $('hstat');
    if (hstat) hstat.textContent = '+$' + reward;

    var m = $('game-mammoth');
    m.classList.add('dying');

    killsDone++;

    setTimeout(function () {
      if (killsDone >= killsNeeded) {
        showPayout();
      } else {
        spawnMammoth();
      }
    }, DEATH_DELAY);
  }

  function showPayout() {
    frozen = true;
    $('hunt-arena')?.classList.add('frozen');
    $('game-hint') && ($('game-hint').style.display = 'none');

    var sum = $('game-payout-sum');
    if (sum) sum.textContent = formatUsd(totalEarned);

    var overlay = $('game-payout');
    if (overlay) {
      overlay.classList.add('on');
      overlay.setAttribute('aria-hidden', 'false');
    }

    var hstat = $('hstat');
    if (hstat) hstat.textContent = 'ВИПЛАТА:OK';
  }

  function startSession() {
    killsNeeded = randInt(KILLS_MIN, KILLS_MAX);
    killsDone = 0;
    totalEarned = 0;
    displayEarned = 0;
    frozen = false;

    var totalEl = $('game-total');
    if (totalEl) totalEl.textContent = '$0';

    $('hunt-arena')?.classList.remove('frozen');
    $('game-payout')?.classList.remove('on');
    $('game-payout')?.setAttribute('aria-hidden', 'true');
    $('game-hint') && ($('game-hint').style.display = '');

    spawnMammoth();
  }

  Game.init = function (cls) {
    Game.selectedClass = cls || 'student';

    var hunter = $('game-hunter');
    if (hunter) hunter.innerHTML = HUNTER_SVG;

    var sprite = $('mammoth-sprite');
    if (sprite) sprite.innerHTML = MAMMOTH_SVG;

    var sub = $('game-sub');
    if (sub && Nexus.classLabels) {
      sub.textContent =
        'Клас: ' + (Nexus.classLabels[cls] || cls) + ' — полюй на мамонтів';
    }

    var hint = $('game-hint');
    if (hint) {
      hint.textContent = 'Натисни на мамонта — кинь спис';
      hint.style.display = '';
    }

    startSession();
  };

  Game.bind = function () {
    if (bound) return;
    bound = true;

    $('game-mammoth')?.addEventListener('click', onMammothClick);

    $('game-payout-btn')?.addEventListener('click', function () {
      Nexus.Scroll?.goTo('sform');
    });
  };
})(typeof window !== 'undefined' ? window : global);
