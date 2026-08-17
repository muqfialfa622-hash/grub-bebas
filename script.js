(function () {
  'use strict';


  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  var loadingScreen = qs('#loading-screen');

  function hideLoadingScreen() {
    if (!loadingScreen) return;
    loadingScreen.classList.add('hidden');
    
    setTimeout(function () {
      loadingScreen.style.display = 'none';
    }, 750);
  }

  window.addEventListener('load', function () {
   
    var delay = prefersReducedMotion ? 100 : 900;
    setTimeout(hideLoadingScreen, delay);
  });
  
  setTimeout(hideLoadingScreen, 4000);

  var navbar = qs('#navbar');
  var hamburger = qs('#hamburger');
  var navLinks = qs('#nav-links');
  var navLinkItems = qsa('.nav-link');

  function updateNavbarScrollState() {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  updateNavbarScrollState();
  window.addEventListener('scroll', updateNavbarScrollState, { passive: true });

  function toggleMenu(forceClose) {
    var willOpen = forceClose === true ? false : !navLinks.classList.contains('open');
    navLinks.classList.toggle('open', willOpen);
    hamburger.classList.toggle('open', willOpen);
    hamburger.setAttribute('aria-expanded', String(willOpen));
    document.body.style.overflow = willOpen ? 'hidden' : '';
  }

  hamburger.addEventListener('click', function () { toggleMenu(); });

  navLinkItems.forEach(function (link) {
    link.addEventListener('click', function () {
      toggleMenu(true);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      toggleMenu(true);
    }
  });

  var sectionsForNav = ['home', 'kenangan', 'perjalanan', 'tentang-gb'].map(function (id) {
    return document.getElementById(id);
  }).filter(Boolean);

  var navObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var id = entry.target.id;
        navLinkItems.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

  sectionsForNav.forEach(function (sec) { navObserver.observe(sec); });

  var canvas = qs('#particle-canvas');
  var ctx = canvas ? canvas.getContext('2d') : null;
  var particles = [];
  var particleCount = 60;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    var count = window.innerWidth < 720 ? 32 : particleCount;
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.6 + 0.4,
        speedY: Math.random() * 0.15 + 0.03,
        speedX: (Math.random() - 0.5) * 0.05,
        alpha: Math.random() * 0.5 + 0.15,
        twinkleSpeed: Math.random() * 0.015 + 0.004,
        twinklePhase: Math.random() * Math.PI * 2
      });
    }
  }

  function drawParticles(time) {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(function (p) {
      var twinkle = Math.sin(time * p.twinkleSpeed + p.twinklePhase) * 0.3 + 0.7;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(200, 210, 255,' + (p.alpha * twinkle) + ')';
      ctx.fill();

      p.y -= p.speedY;
      p.x += p.speedX;
      if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;
    });
    requestAnimationFrame(drawParticles);
  }

  if (canvas && ctx) {
    resizeCanvas();
    createParticles();
    if (!prefersReducedMotion) {
      requestAnimationFrame(drawParticles);
    } else {
      drawParticles(0); 
    }
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        resizeCanvas();
        createParticles();
      }, 200);
    });
  }

  var cursorGlow = qs('#cursor-glow');
  if (cursorGlow && !isTouchDevice && !prefersReducedMotion) {
    var glowX = 0, glowY = 0, curX = 0, curY = 0;
    window.addEventListener('mousemove', function (e) {
      glowX = e.clientX;
      glowY = e.clientY;
      cursorGlow.classList.add('active');
    });
    function animateGlow() {
      curX += (glowX - curX) * 0.12;
      curY += (glowY - curY) * 0.12;
      cursorGlow.style.transform = 'translate(' + curX + 'px,' + curY + 'px) translate(-50%,-50%)';
      requestAnimationFrame(animateGlow);
    }
    animateGlow();
    document.addEventListener('mouseleave', function () { cursorGlow.classList.remove('active'); });
  }

  var revealEls = qsa('.reveal');
  if (prefersReducedMotion) {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  } else if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  var counterEls = qsa('.counter-number[data-count]');

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (prefersReducedMotion) {
      el.textContent = target + suffix;
      return;
    }
    var startTime = null;
    var duration = 1200;
    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(step);
  }

  if (counterEls.length && 'IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counterEls.forEach(function (el) { counterObserver.observe(el); });
  }

  var memoryCards = qsa('.memory-card');
  var lightbox = qs('#lightbox');
  var lightboxBackdrop = qs('#lightbox-backdrop');
  var lightboxClose = qs('#lightbox-close');
  var lightboxPhoto = qs('#lightbox-photo');
  var lightboxNum = qs('#lightbox-num');
  var lightboxTitle = qs('#lightbox-title');
  var lightboxYear = qs('#lightbox-year');
  var lightboxDesc = qs('#lightbox-desc');
  var lastFocusedEl = null;

  var lightbox = qs('#lightbox');
var lightboxBackdrop = qs('#lightbox-backdrop');
var lightboxClose = qs('#lightbox-close');
var lightboxPhoto = qs('#lightbox-photo');
var lightboxNum = qs('#lightbox-num');
var lightboxTitle = qs('#lightbox-title');
var lightboxYear = qs('#lightbox-year');
var lightboxDesc = qs('#lightbox-desc');
var lastFocusedEl = null;

function openLightbox(card) {
  var photoEl = card.querySelector('.memory-photo');

 
  var photoSrc = photoEl.style.getPropertyValue('--src').trim();

  
  lightboxPhoto.className = 'lightbox-photo';
  lightboxPhoto.style.backgroundImage = '';


  if (photoSrc) {
    lightboxPhoto.style.backgroundImage = photoSrc;
    lightboxPhoto.style.backgroundSize = 'cover';
    lightboxPhoto.style.backgroundPosition = 'center';
    lightboxPhoto.style.backgroundRepeat = 'no-repeat';
  }

  lightboxNum.textContent = 'Kenangan #' + card.getAttribute('data-index');
  lightboxTitle.textContent = card.getAttribute('data-title');
  lightboxYear.textContent = card.getAttribute('data-year');
  lightboxDesc.textContent = card.getAttribute('data-desc');

  lastFocusedEl = document.activeElement;
  lightbox.classList.add('active');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove('active');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';

  if (lastFocusedEl) {
    lastFocusedEl.focus();
  }
}

memoryCards.forEach(function (card) {
  card.addEventListener('click', function () {
    openLightbox(card);
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightboxBackdrop.addEventListener('click', closeLightbox);

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && lightbox.classList.contains('active')) {
    closeLightbox();
  }
});

  memoryCards.forEach(function (card) {
    card.addEventListener('click', function () { openLightbox(card); });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxBackdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  var timelineItems = qsa('.timeline-item');
  var timelineFill = qs('#timeline-fill');
  var timelineWrap = qs('#timeline');

  if (timelineItems.length && 'IntersectionObserver' in window) {
    var timelineObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    }, { threshold: 0.35 });
    timelineItems.forEach(function (item) { timelineObserver.observe(item); });
  } else {
    timelineItems.forEach(function (item) { item.classList.add('in-view'); });
  }

  function updateTimelineFill() {
    if (!timelineWrap || !timelineFill) return;
    var rect = timelineWrap.getBoundingClientRect();
    var viewportH = window.innerHeight;
    var total = rect.height;
    var visible = viewportH * 0.75 - rect.top;
    var pct = Math.max(0, Math.min(1, visible / total));
    timelineFill.style.height = (pct * 100) + '%';
  }
  updateTimelineFill();
  window.addEventListener('scroll', updateTimelineFill, { passive: true });
  window.addEventListener('resize', updateTimelineFill);

  var futureLines = qsa('#future-text p');
  if (futureLines.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    var futureObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var index = futureLines.indexOf(el);
          setTimeout(function () { el.classList.add('in-view'); }, index * 220);
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.4 });
    futureLines.forEach(function (p) { futureObserver.observe(p); });
  } else {
    futureLines.forEach(function (p) { p.classList.add('in-view'); });
  }

  var backToTop = qs('#back-to-top');
  function toggleBackToTop() {
    if (window.scrollY > 500) backToTop.classList.add('visible');
    else backToTop.classList.remove('visible');
  }
  toggleBackToTop();
  window.addEventListener('scroll', toggleBackToTop, { passive: true });
  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  qsa('[data-ripple]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      if (prefersReducedMotion) return;
      var rect = btn.getBoundingClientRect();
      var ripple = document.createElement('span');
      var size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.style.position = btn.style.position || 'relative';
      btn.appendChild(ripple);
      setTimeout(function () { ripple.remove(); }, 650);
    });
  });

})();