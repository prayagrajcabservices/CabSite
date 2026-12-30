/**
 * ================================================================
 * PRAYAGRAJ CAB — Global Site Script
 * File   : script.js
 * Loaded : on every page, BEFORE page-specific scripts (fares.js,
 *          car_rental.js, pkg-script.js, etc.)
 *
 * WHAT THIS FILE DOES
 * --------------------
 * 1. Sticky navbar shadow-on-scroll
 * 2. Mobile hamburger menu open/close
 * 3. Hero slider (homepage only — no-ops elsewhere)
 * 4. Fleet tab switcher (homepage only — no-ops elsewhere)
 * 5. Scroll-reveal animations (.reveal / .reveal-l / .reveal-r)
 * 6. Animated stat counters (elements with [data-target])
 * 7. Generic booking form success-state handler (#bookingForm,
 *    only used on pages that still POST locally rather than to
 *    WhatsApp — car rental pages use their own handler instead)
 * 8. Active nav-link highlighting based on current URL
 * 9. Smooth scroll for same-page anchor links
 * 10. Native lazy-load fallback for older browsers
 *
 * This file is intentionally framework-free and defensive: every
 * section checks that its target elements exist before doing
 * anything, so this single script is safe to include on every
 * page of the site regardless of which sections that page has.
 * ================================================================
 */

(function () {
  'use strict';

  /* ──────────────────────────────────────────────────────────
     1. STICKY NAVBAR — add shadow once the page is scrolled
     ────────────────────────────────────────────────────────── */
  var navbar = document.querySelector('.navbar');
  if (navbar) {
    var onScroll = function () {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }


  /* ──────────────────────────────────────────────────────────
     2. MOBILE MENU — hamburger toggle + outside-click + link-click close
     ────────────────────────────────────────────────────────── */
  var hamburger = document.getElementById('hamburger');
  var mobileNav = document.getElementById('mobileNav');

  if (hamburger && mobileNav) {
    var toggleMenu = function () {
      var isOpen = mobileNav.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    hamburger.addEventListener('click', toggleMenu);

    /* Close the menu when any link inside it is clicked */
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    /* Close the menu on outside click */
    document.addEventListener('click', function (e) {
      if (!mobileNav.classList.contains('open')) return;
      if (hamburger.contains(e.target) || mobileNav.contains(e.target)) return;
      mobileNav.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });

    /* Close on Escape key */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }


  /* ──────────────────────────────────────────────────────────
     3. HERO SLIDER — homepage only. Safely no-ops if .slide
        elements aren't present on the current page.
     ────────────────────────────────────────────────────────── */
  var slides = document.querySelectorAll('.slide');
  var dots   = document.querySelectorAll('.dot');

  if (slides.length) {
    var current   = 0;
    var autoTimer = null;

    var goTo = function (index) {
      slides.forEach(function (s, i) { s.classList.toggle('active', i === index); });
      dots.forEach(function (d, i) { d.classList.toggle('active', i === index); });
      current = index;
    };
    var next = function () { goTo((current + 1) % slides.length); };
    var prev = function () { goTo((current - 1 + slides.length) % slides.length); };
    var startAuto = function () {
      clearInterval(autoTimer);
      autoTimer = setInterval(next, 5500);
    };

    goTo(0);
    startAuto();

    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { goTo(i); startAuto(); });
    });

    var arrowNext = document.querySelector('.sarrow-next');
    var arrowPrev = document.querySelector('.sarrow-prev');
    if (arrowNext) arrowNext.addEventListener('click', function () { next(); startAuto(); });
    if (arrowPrev) arrowPrev.addEventListener('click', function () { prev(); startAuto(); });
  }


  /* ──────────────────────────────────────────────────────────
     4. FLEET TAB SWITCHER — homepage Sedan/SUV/Mini Bus tabs.
        Safely no-ops if .ftab elements aren't present.
     ────────────────────────────────────────────────────────── */
  var fleetTabs   = document.querySelectorAll('.ftab');
  var fleetPanels = document.querySelectorAll('.fleet-panel');

  fleetTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      fleetTabs.forEach(function (t) { t.classList.remove('active'); });
      fleetPanels.forEach(function (p) { p.classList.remove('active'); });
      tab.classList.add('active');
      var targetId = 'panel-' + tab.dataset.tab;
      var target = document.getElementById(targetId);
      if (target) target.classList.add('active');
    });
  });


  /* ──────────────────────────────────────────────────────────
     5. SCROLL REVEAL — fades/slides elements in as they enter
        the viewport. Targets .reveal, .reveal-l, .reveal-r
     ────────────────────────────────────────────────────────── */
  var revealEls = document.querySelectorAll('.reveal, .reveal-l, .reveal-r');

  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });

      revealEls.forEach(function (el) { revealObserver.observe(el); });
    } else {
      /* Older browsers without IntersectionObserver support: show immediately */
      revealEls.forEach(function (el) { el.classList.add('visible'); });
    }
  }


  /* ──────────────────────────────────────────────────────────
     6. ANIMATED STAT COUNTERS — elements like
        <div class="stat-num" data-target="5000" data-suffix="+">0</div>
     ────────────────────────────────────────────────────────── */
  var counters = document.querySelectorAll('[data-target]');

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-target'), 10);
    if (isNaN(target)) return;
    var suffix  = el.getAttribute('data-suffix') || '+';
    var current = 0;
    var step    = Math.max(1, Math.ceil(target / 55));

    var timer = setInterval(function () {
      current = Math.min(current + step, target);
      el.textContent = current.toLocaleString('en-IN') + suffix;
      if (current >= target) clearInterval(timer);
    }, 28);
  }

  if (counters.length) {
    if ('IntersectionObserver' in window) {
      var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });

      counters.forEach(function (c) { counterObserver.observe(c); });
    } else {
      counters.forEach(animateCounter);
    }
  }


  /* ──────────────────────────────────────────────────────────
     7. GENERIC BOOKING FORM HANDLER — only used by the legacy
        #bookingForm on the homepage/booking page (NOT the car
        rental pages, which post to WhatsApp via car_rental.js
        and use the .car-booking-form-el class instead — see
        Cars/car_rental.js Section 3 for that separate handler).
     ────────────────────────────────────────────────────────── */
  var bookingForm = document.getElementById('bookingForm');

  if (bookingForm) {
    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = bookingForm.querySelector('.fsub, .form-submit, [type="submit"]');
      if (!btn) return;

      var originalText = btn.textContent;
      var originalBg   = btn.style.background;

      btn.textContent = '✓ Booking Confirmed!';
      btn.style.background = '#2a9d3e';

      setTimeout(function () {
        btn.textContent = originalText;
        btn.style.background = originalBg;
        bookingForm.reset();
      }, 3000);
    });
  }


  /* ──────────────────────────────────────────────────────────
     8. ACTIVE NAV LINK — highlights the current page in both
        the desktop dropdown and mobile nav, based on filename.
        (Pages can still set class="active" manually too — this
        is just a safety net for any link that was missed.)
     ────────────────────────────────────────────────────────── */
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';

  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(function (link) {
    var href = link.getAttribute('href');
    if (href && href.indexOf(currentPage) !== -1 && currentPage !== '') {
      link.classList.add('active');
    }
  });


  /* ──────────────────────────────────────────────────────────
     9. SMOOTH SCROLL — for any same-page anchor link, e.g.
        <a href="#car-booking-form">
     ────────────────────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      var target;
      try {
        target = document.querySelector(href);
      } catch (err) {
        return; /* invalid selector, e.g. href="#" alone */
      }
      if (!target) return;

      e.preventDefault();
      var navOffset = 80; /* roughly the sticky navbar height */
      var top = target.getBoundingClientRect().top + window.pageYOffset - navOffset;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });


  /* ──────────────────────────────────────────────────────────
     10. LAZY-LOAD FALLBACK — for browsers without native
         loading="lazy" support (rare, but defensive)
     ────────────────────────────────────────────────────────── */
  if (!('loading' in HTMLImageElement.prototype)) {
    var lazyImgs = document.querySelectorAll('img[loading="lazy"]');

    if ('IntersectionObserver' in window && lazyImgs.length) {
      var imgObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var img = entry.target;
            if (img.dataset.src) img.src = img.dataset.src;
            imgObserver.unobserve(img);
          }
        });
      });
      lazyImgs.forEach(function (img) { imgObserver.observe(img); });
    } else {
      lazyImgs.forEach(function (img) {
        if (img.dataset.src) img.src = img.dataset.src;
      });
    }
  }

})();
