/* ============================================================
   PRAYAGRAJ CAB — Global JavaScript
   Shared across ALL pages | Cloudflare Static Site
   ============================================================ */

(function () {
  'use strict';

  /* ─── Navbar: scroll effect ─── */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ─── Mobile menu toggle ─── */
  const ham = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  if (ham && mobileNav) {
    ham.addEventListener('click', () => {
      ham.classList.toggle('open');
      mobileNav.classList.toggle('open');
      document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
    });
    // Close on link click
    mobileNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        ham.classList.remove('open');
        mobileNav.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
    // Close on outside click
    document.addEventListener('click', e => {
      if (!ham.contains(e.target) && !mobileNav.contains(e.target)) {
        ham.classList.remove('open');
        mobileNav.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  /* ─── Hero Slider ─── */
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.dot');
  let current = 0;
  let autoTimer = null;

  function goTo(index) {
    slides.forEach((s, i) => s.classList.toggle('active', i === index));
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
    current = index;
  }

  function next() { goTo((current + 1) % slides.length); }
  function prev() { goTo((current - 1 + slides.length) % slides.length); }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(next, 5500);
  }

  if (slides.length) {
    goTo(0);
    startAuto();
    dots.forEach((d, i) => d.addEventListener('click', () => { goTo(i); startAuto(); }));
    const sa = document.querySelector('.sarrow-next');
    const sp = document.querySelector('.sarrow-prev');
    if (sa) sa.addEventListener('click', () => { next(); startAuto(); });
    if (sp) sp.addEventListener('click', () => { prev(); startAuto(); });
  }

  /* ─── Fleet Tab Switcher ─── */
  const ftabs = document.querySelectorAll('.ftab');
  const fpanels = document.querySelectorAll('.fleet-panel');
  ftabs.forEach(tab => {
    tab.addEventListener('click', () => {
      ftabs.forEach(t => t.classList.remove('active'));
      fpanels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const target = document.getElementById('panel-' + tab.dataset.tab);
      if (target) target.classList.add('active');
    });
  });

  /* ─── Scroll Reveal (IntersectionObserver) ─── */
  const revealEls = document.querySelectorAll('.reveal, .reveal-l, .reveal-r');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.10 });
    revealEls.forEach(el => obs.observe(el));
  } else {
    // Fallback for older browsers
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ─── Counter Animation ─── */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '+';
    let current = 0;
    const step = Math.ceil(target / 55);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current.toLocaleString('en-IN') + suffix;
      if (current >= target) clearInterval(timer);
    }, 28);
  }

  const counters = document.querySelectorAll('[data-target]');
  if (counters.length && 'IntersectionObserver' in window) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { animateCounter(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => co.observe(c));
  }

  /* ─── Booking Form Handler ─── */
  const bookForm = document.getElementById('bookingForm');

  if (bookForm) {
    bookForm.addEventListener('submit', e => {
      e.preventDefault();

      const btn = bookForm.querySelector('.fsub');
      const original = btn.textContent;

      // 🔹 Get form values (match your input IDs)
      const inputs = bookForm.querySelectorAll('input');

      const name = inputs[0]?.value || '';
      const phone = inputs[1]?.value || '';
      const pickup = inputs[2]?.value || '';
      const drop = inputs[3]?.value || '';
      const date = inputs[4]?.value || '';
      const passengers = inputs[5]?.value || '';

      const car = bookForm.querySelector('select')?.value || '';

      // 🔹 WhatsApp message
      const message = `🚖 *New Cab Booking*

👤 Name: ${name}
📞 Phone: ${phone}
📍 Pickup: ${pickup}
📍 Drop: ${drop}
📅 Date: ${date}
👥 Passengers: ${passengers}
🚗 Car Type: ${car}`;

      const encodedMsg = encodeURIComponent(message);

      // 🔥 Replace with your number
      const whatsappNumber = "919219881996";

      const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodedMsg}`;

      // 🔹 UI behavior (same as your original)
      btn.disabled = true;
      btn.textContent = '⏳ Processing...';

      setTimeout(() => {
        btn.textContent = '✅ Booking Confirmed! We\'ll call you shortly.';
        btn.style.background = 'linear-gradient(135deg,#22c55e,#16a34a)';

        // 🔥 Open WhatsApp
        window.open(whatsappURL, '_blank');

        setTimeout(() => {
          btn.textContent = original;
          btn.style.background = '';
          btn.disabled = false;
          bookForm.reset();
        }, 4000);

      }, 1200);
    });
  }

  /* ─── Active nav link ─── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(a => {
    const href = a.getAttribute('href');
    if (href && href.includes(currentPage)) a.classList.add('active');
  });

  /* ─── Smooth scroll for anchor links ─── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80;
        window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
      }
    });
  });

  /* ─── Lazy-load images (native + polyfill) ─── */
  if ('loading' in HTMLImageElement.prototype) {
    // Browser supports native lazy loading — nothing to do
  } else {
    const lazyImgs = document.querySelectorAll('img[loading="lazy"]');
    if ('IntersectionObserver' in window) {
      const lo = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            const img = e.target;
            if (img.dataset.src) img.src = img.dataset.src;
            lo.unobserve(img);
          }
        });
      });
      lazyImgs.forEach(img => lo.observe(img));
    } else {
      lazyImgs.forEach(img => { if (img.dataset.src) img.src = img.dataset.src; });
    }
  }

})();
