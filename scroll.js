/**
 * 3D depth scroll — Lenis + GSAP ScrollTrigger
 * Throttled updates via requestAnimationFrame
 */
(function (global) {
  const Nexus = (global.Nexus = global.Nexus || {});
  const Scroll = (Nexus.Scroll = {});

  const isMobile = global.matchMedia('(max-width:767px)').matches;
  const depthCfg = {
    farZ: isMobile ? -1100 : -1900,
    nearZ: isMobile ? 620 : 980,
    tiltIn: isMobile ? 5 : 9,
    blurAmt: isMobile ? 0 : 5,
  };

  let lenis = null;
  let depthPanels = [];
  let activeDepthIndex = -1;
  let scrollLocked = false;
  let lockedPanelIndex = -1;
  let lockedScrollY = 0;
  let depthRafPending = false;

  Scroll.lenis = null;
  Scroll.scrollLocked = false;
  Scroll.lockedPanelIndex = -1;

  function getMaxDepthScroll() {
    const spacer = document.getElementById('depth-spacer');
    if (!spacer) return 0;
    return Math.max(0, spacer.offsetHeight - global.innerHeight);
  }

  function getDepthProgress() {
    const max = getMaxDepthScroll();
    const y = lenis ? lenis.scroll : global.scrollY;
    return max > 0 ? y / max : 0;
  }

  function applyDepthState(panel, lp) {
    const c = depthCfg;
    let z, opacity, scale, rotX, blur;

    if (lp <= -1) {
      z = c.farZ;
      opacity = 0;
      scale = 0.76;
      rotX = c.tiltIn;
      blur = c.blurAmt;
    } else if (lp < 0) {
      const t = lp + 1;
      z = c.farZ * (1 - t);
      opacity = Math.pow(t, 0.85);
      scale = 0.76 + t * 0.24;
      rotX = c.tiltIn * (1 - t);
      blur = c.blurAmt * (1 - t);
    } else if (lp <= 0.5) {
      z = 0;
      opacity = 1;
      scale = 1;
      rotX = 0;
      blur = 0;
    } else if (lp < 1.25) {
      const t = Math.min(1, (lp - 0.5) / 0.75);
      z = c.nearZ * t;
      opacity = Math.max(0, 1 - t * 1.15);
      scale = 1 + t * 0.1;
      rotX = -4 * t;
      blur = 0;
    } else {
      z = c.nearZ;
      opacity = 0;
      scale = 1.1;
      rotX = -4;
      blur = 0;
    }

    if (typeof gsap === 'undefined') return;
    gsap.set(panel, {
      z,
      opacity,
      scale,
      rotationX: rotX,
      filter: blur > 0.1 ? 'blur(' + blur + 'px)' : 'none',
      transformOrigin: '50% 48%',
      force3D: true,
    });

    const bg = panel.querySelector('.px-bg');
    const ptl = panel.querySelector('.ptl');
    const content = panel.querySelector('.px-content');
    if (bg) {
      const bgZ = -140 + Math.max(-0.5, Math.min(1, lp)) * 90;
      gsap.set(bg, { z: bgZ, scale: 1.08 + Math.max(0, -lp) * 0.04, force3D: true });
    }
    if (ptl) gsap.set(ptl, { z: -70 + Math.max(0, lp) * 40, force3D: true });
    if (content) gsap.set(content, { z: 35 + Math.max(0, 0.5 - Math.abs(lp - 0.25)) * 70, force3D: true });
  }

  function setActiveDepthPanel(index) {
    if (index === activeDepthIndex || index < 0 || index >= depthPanels.length) return;
    activeDepthIndex = index;
    depthPanels.forEach(function (p, i) {
      p.classList.toggle('is-active', i === index);
      p.style.zIndex = i === index ? depthPanels.length + 2 : i + 1;
    });

    const panel = depthPanels[index];
    panel.querySelectorAll('.rv,.rv-l').forEach(function (el) {
      el.classList.add('on');
    });
    panel.querySelectorAll('.gs-reveal').forEach(function (el, gi) {
      global.setTimeout(function () {
        el.classList.add('revealed');
      }, gi * 55);
    });
  }

  function updateDepthFromScroll() {
    if (scrollLocked && lockedPanelIndex >= 0) {
      const progress = lockedPanelIndex + 0.35;
      depthPanels.forEach(function (panel, i) {
        applyDepthState(panel, progress - i);
      });
      setActiveDepthPanel(lockedPanelIndex);
      return;
    }
    const progress = getDepthProgress() * depthPanels.length;
    depthPanels.forEach(function (panel, i) {
      applyDepthState(panel, progress - i);
    });
    const idx = Math.max(0, Math.min(depthPanels.length - 1, Math.floor(progress + 0.35)));
    setActiveDepthPanel(idx);
  }

  function scheduleDepthUpdate() {
    if (depthRafPending) return;
    depthRafPending = true;
    requestAnimationFrame(function () {
      depthRafPending = false;
      updateDepthFromScroll();
    });
  }

  Scroll.onScrollMetrics = function (scrollY) {
    const y = scrollY ?? (lenis ? lenis.scroll : global.scrollY);
    const total = getMaxDepthScroll();
    const prog = document.getElementById('prog');
    if (prog) prog.style.width = (total > 0 ? (y / total) * 100 : 0) + '%';
    if (y > 80) document.getElementById('hud')?.classList.add('on');
    const hint = document.getElementById('depth-scroll-hint');
    if (hint) hint.style.opacity = y > 60 ? '0' : '';
  };

  Scroll.goTo = function (id) {
    const index = depthPanels.findIndex(function (p) {
      return p.id === id;
    });
    if (index < 0) return;
    const max = getMaxDepthScroll();
    const target = ((index + 0.3) / depthPanels.length) * max;
    if (lenis) {
      lenis.scrollTo(target, {
        duration: 1.55,
        easing: function (t) {
          return Math.min(1, 1.001 - Math.pow(2, -10 * t));
        },
      });
    } else {
      global.scrollTo({ top: target, behavior: 'smooth' });
    }
  };

  Scroll.lockToPanel = function (panelId) {
    const idx = depthPanels.findIndex(function (p) {
      return p.id === panelId;
    });
    if (idx < 0) return;
    lockedPanelIndex = idx;
    Scroll.lockedPanelIndex = idx;
    const max = getMaxDepthScroll();
    lockedScrollY = (idx / depthPanels.length) * max + 2;
    scrollLocked = true;
    Scroll.scrollLocked = true;
    document.documentElement.classList.add('scroll-locked');
    if (lenis) {
      lenis.scrollTo(lockedScrollY, { immediate: true });
      lenis.stop();
    } else {
      global.scrollTo(0, lockedScrollY);
    }
    updateDepthFromScroll();
  };

  Scroll.unlock = function () {
    scrollLocked = false;
    lockedPanelIndex = -1;
    Scroll.scrollLocked = false;
    Scroll.lockedPanelIndex = -1;
    document.documentElement.classList.remove('scroll-locked');
    if (lenis) lenis.start();
  };

  function preventScrollInput(e) {
    if (scrollLocked) e.preventDefault();
  }

  Scroll.init = function () {
    if (typeof gsap === 'undefined' || typeof Lenis === 'undefined') return false;

    gsap.registerPlugin(ScrollTrigger);
    depthPanels = gsap.utils.toArray('.depth-layer');
    const spacer = document.getElementById('depth-spacer');
    if (!spacer || !depthPanels.length) return false;

    document.documentElement.style.setProperty('--depth-count', depthPanels.length);
    spacer.style.height = depthPanels.length * 100 + 'vh';
    document.body.classList.add('depth-mode');

    depthPanels.forEach(function (panel, i) {
      gsap.set(panel, { zIndex: i + 1, force3D: true });
      applyDepthState(panel, -i);
    });
    applyDepthState(depthPanels[0], 0);
    activeDepthIndex = -1;
    setActiveDepthPanel(0);

    lenis = new Lenis({
      duration: 1.45,
      easing: function (t) {
        return Math.min(1, 1.001 - Math.pow(2, -10 * t));
      },
      smoothWheel: true,
      touchMultiplier: isMobile ? 1.4 : 1.15,
      wheelMultiplier: 0.9,
    });
    Scroll.lenis = lenis;

    ScrollTrigger.scrollerProxy(document.documentElement, {
      scrollTop: function (value) {
        if (arguments.length) lenis.scrollTo(value, { immediate: true });
        return lenis.scroll;
      },
      getBoundingClientRect: function () {
        return { top: 0, left: 0, width: innerWidth, height: innerHeight };
      },
    });
    ScrollTrigger.defaults({ scroller: document.documentElement });

    lenis.on('scroll', function () {
      if (scrollLocked) {
        lenis.scrollTo(lockedScrollY, { immediate: true });
        scheduleDepthUpdate();
        return;
      }
      ScrollTrigger.update();
      Scroll.onScrollMetrics(lenis.scroll);
      scheduleDepthUpdate();
    });

    gsap.ticker.add(function (time) {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    ScrollTrigger.create({
      trigger: spacer,
      start: 'top top',
      end: 'bottom bottom',
      scrub: isMobile ? 0.55 : 0.9,
      invalidateOnRefresh: true,
      onUpdate: scheduleDepthUpdate,
    });

    gsap.to('#depth-stage', {
      rotationX: isMobile ? -1.2 : -2.5,
      ease: 'none',
      scrollTrigger: {
        trigger: spacer,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    });

    global.addEventListener('wheel', preventScrollInput, { passive: false });
    global.addEventListener('touchmove', preventScrollInput, { passive: false });

    ScrollTrigger.refresh();
    updateDepthFromScroll();
    Scroll.onScrollMetrics(0);
    document.documentElement.classList.add('depth-ready');
    return true;
  };

  Scroll.getPanels = function () {
    return depthPanels;
  };
})(typeof window !== 'undefined' ? window : global);
