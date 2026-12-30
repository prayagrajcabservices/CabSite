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
    const setMobileMenuOpen = isOpen => {
      ham.classList.toggle('open', isOpen);
      ham.setAttribute('aria-expanded', String(isOpen));
      mobileNav.classList.toggle('open', isOpen);
      if (isOpen) {
        const navbarBottom = document.querySelector('.navbar')?.getBoundingClientRect().bottom ?? 76;
        mobileNav.style.top = `${Math.max(0, navbarBottom)}px`;
      }
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };
    ham.addEventListener('click', () => {
      setMobileMenuOpen(!mobileNav.classList.contains('open'));
    });
    // Close on link click
    mobileNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        setMobileMenuOpen(false);
      });
    });
    // Close on outside click
    document.addEventListener('click', e => {
      if (!ham.contains(e.target) && !mobileNav.contains(e.target)) {
        setMobileMenuOpen(false);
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

      if (!bookForm.reportValidity()) return;

      const getValue = id => bookForm.querySelector(`#${id}`)?.value.trim() || '';
      const detailedForm = bookForm.querySelector('#fname') !== null;
      const selectedCar = detailedForm
        ? bookForm.querySelector('input[name="carSelect"]:checked')?.value || 'Not selected'
        : getValue('bcar') || 'Not selected';

      const fields = detailedForm ? {
        name: getValue('fname'),
        phone: getValue('fphone'),
        email: getValue('femail'),
        tripType: getValue('tripType'),
        pickup: getValue('ffrom'),
        drop: getValue('fto'),
        date: getValue('fdate'),
        time: getValue('ftime'),
        returnDate: getValue('freturn'),
        passengers: getValue('fpax'),
        luggage: getValue('fluggage'),
        notes: getValue('fnotes')
      } : {
        name: getValue('bname'),
        phone: getValue('bphone'),
        pickup: getValue('bfrom'),
        drop: getValue('bto'),
        date: getValue('bdate'),
        passengers: getValue('bpax')
      };

      const message = [
        '*New Cab Booking*',
        `Name: ${fields.name}`,
        `Phone: ${fields.phone}`,
        fields.email && `Email: ${fields.email}`,
        fields.tripType && `Trip type: ${fields.tripType}`,
        `Pickup: ${fields.pickup}`,
        `Drop: ${fields.drop}`,
        `Date: ${fields.date}`,
        fields.time && `Time: ${fields.time}`,
        fields.returnDate && `Return date: ${fields.returnDate}`,
        `Passengers: ${fields.passengers}`,
        fields.luggage && `Luggage: ${fields.luggage}`,
        `Car: ${selectedCar}`,
        fields.notes && `Notes: ${fields.notes}`
      ].filter(Boolean).join('\n');

      const whatsappURL = `https://wa.me/919219881996?text=${encodeURIComponent(message)}`;

      // Open directly during the submit gesture so browsers allow the WhatsApp tab.
      window.open(whatsappURL, '_blank', 'noopener,noreferrer');

      const btn = bookForm.querySelector('[type="submit"]');
      if (btn) {
        const original = btn.innerHTML;
        btn.textContent = 'WhatsApp opened — tap Send to request booking';
        window.setTimeout(() => { btn.innerHTML = original; }, 5000);
      }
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
        const offset = 160;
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

  /* Published admin content is optional: static pages remain usable when the CMS is not configured. */
  async function applyPublishedContent() {
    try {
      const response = await fetch('/api/content', { cache: 'no-store' });
      if (!response.ok) return;
      const content = await response.json();
      window.PCABPublishedContent = content;
      const vehicles = Array.isArray(content.vehicles) ? content.vehicles : [];
      const fullSizeVehicleImages = {
        'honda-city': 'https://prayagrajcab.com/assets/images/HONDA-CITY_487x334.png',
        crysta: 'https://prayagrajcab.com/assets/images/INOVA_CRYSTA-487x334.png',
        urbania: 'https://prayagrajcab.com/assets/images/Urbania_487x334.png',
        traveller: 'https://prayagrajcab.com/assets/images/Traveller_487x334.png'
      };
      const vehicleImageFor = vehicle => {
        const image = String(vehicle?.image || '').trim();
        return /160x85/i.test(image) ? fullSizeVehicleImages[vehicle.id] || image : image;
      };
      const legacyVehicleKey = id => id === 'honda-city' ? 'honda_city' : id;
      if (window.PCABFares) {
        vehicles.forEach(vehicle => {
          const current = window.PCABFares.vehicles?.find(item => item.key === legacyVehicleKey(vehicle.id));
          if (current) { current.perKm = Number(vehicle.rate); current.img = vehicleImageFor(vehicle); }
        });
        (content.routeFares || []).forEach(route => {
          const target = window.PCABFares.routes?.[route.id];
          if (target) Object.entries(route.fares || {}).forEach(([vehicleId, amount]) => { target[legacyVehicleKey(vehicleId)] = Number(amount); });
        });
      }
      const vehicleFor = text => {
        const value = String(text || '').toLowerCase();
        return vehicles.find(vehicle => value.includes(String(vehicle.name).toLowerCase())) ||
          vehicles.find(vehicle => value.includes(String(vehicle.id).replace(/-/g, ' '))) || null;
      };

      document.querySelectorAll('.car-card').forEach(card => {
        const vehicle = vehicleFor(card.querySelector('h3,.car-pick-name')?.textContent || '');
        if (!vehicle) return;
        const price = card.querySelector('.car-price');
        if (price?.firstChild) price.firstChild.nodeValue = `₹${Number(vehicle.rate).toLocaleString('en-IN')} `;
      });
      document.querySelectorAll('.car-pick-item').forEach(item => {
        const vehicle = vehicleFor(item.querySelector('.car-pick-name')?.textContent || '');
        if (!vehicle) return;
        const price = item.querySelector('.car-pick-price');
        if (price?.firstChild) price.firstChild.nodeValue = `₹${Number(vehicle.rate).toLocaleString('en-IN')}`;
        const clickLabel = item.getAttribute('onclick');
        if (clickLabel) item.setAttribute('onclick', clickLabel.replace(/'₹[\d,]+\/km'/, `'₹${vehicle.rate}/km'`));
      });
      document.querySelectorAll('#bcar option').forEach(option => {
        const vehicle = vehicleFor(option.textContent);
        if (vehicle) option.textContent = option.textContent.replace(/₹[\d,]+(?=\s*\/\s*km)/i, `₹${Number(vehicle.rate).toLocaleString('en-IN')}`);
      });

      const file = location.pathname.split('/').pop()?.toLowerCase() || '';
      const carPageIds = { 'dzire.html': 'dzire', 'amaze.html': 'amaze', 'hondacity.html': 'honda-city', 'crysta.html': 'crysta', 'innova.html': 'innova', 'ertiga.html': 'ertiga', 'urbania.html': 'urbania', 'traveller.html': 'traveller' };
      const heroVehicle = vehicles.find(item => item.id === carPageIds[file]);
      if (heroVehicle) {
        const rate = document.querySelector('.car-hero-rate');
        if (rate?.firstChild) rate.firstChild.nodeValue = `₹${Number(heroVehicle.rate).toLocaleString('en-IN')}`;
      }
      document.querySelectorAll('img[alt]').forEach(img => {
        const vehicle = vehicleFor(img.alt);
        const image = vehicle && vehicleImageFor(vehicle);
        if (image) img.src = image;
      });
      document.querySelectorAll('.dropdown a,.mobile-nav a,.nav-links a').forEach(link => {
        const vehicle = vehicleFor(link.textContent);
        if (!vehicle) return;
        const walker = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (/₹[\d,]+\s*\/\s*km/i.test(node.nodeValue)) node.nodeValue = node.nodeValue.replace(/₹[\d,]+(?=\s*\/\s*km)/i, `₹${Number(vehicle.rate).toLocaleString('en-IN')}`);
        }
      });

      const packages = Array.isArray(content.packages) ? content.packages : [];
      const packageFor = text => {
        const value = String(text || '').toLowerCase();
        return packages.find(item => value.includes(String(item.name).toLowerCase())) ||
          packages.find(item => value.includes(String(item.id).replace(/-/g, ' '))) || null;
      };
      document.querySelectorAll('.pkg-price').forEach(price => {
        const container = price.closest('article,.pkg-card') || price.parentElement;
        const item = packageFor(container?.textContent);
        if (!item) return;
        const textNode = [...price.childNodes].find(node => node.nodeType === Node.TEXT_NODE);
        if (textNode) textNode.nodeValue = `${item.fare} `;
      });
      const packagePageIds = { 'local.html': 'local', 'varansi.html': 'varanasi', 'triangle.html': 'triangle', 'ayodhya.html': 'ayodhya', 'gaya.html': 'gaya', 'lucknow.html': 'lucknow', 'airport.html': 'airport' };
      const pagePackage = packages.find(item => item.id === packagePageIds[file]);
      const fareMeta = document.querySelector('.pkg-hero-meta .phm-item:nth-child(2)');
      const fareText = fareMeta && [...fareMeta.childNodes].find(node => node.nodeType === Node.TEXT_NODE);
      if (pagePackage && fareText) fareText.nodeValue = ` ${pagePackage.fare}`;
      document.querySelectorAll('.price-table tr').forEach(row => {
        const label = row.querySelector('td:first-child')?.textContent || '';
        const item = packageFor(label);
        const value = row.querySelector('td:nth-child(2)');
        if (item && value) value.textContent = item.fare;
      });
      window.dispatchEvent(new CustomEvent('pcab:content-updated'));
    } catch (error) {
      // The static website remains the fallback if Pages Functions or D1 are unavailable.
    }
  }

  applyPublishedContent();

})();
