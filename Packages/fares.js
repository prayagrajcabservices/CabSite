/**
 * ============================================================
 * PRAYAGRAJ CAB — Central Fare Configuration
 * ============================================================
 *
 * ✏️  HOW TO UPDATE PRICES:
 * Edit the fare values below (numbers only, in ₹).
 * Save the file — all package pages update automatically.
 * No need to touch any HTML file.
 *
 * FARE TYPE: One-way, per cab (not per person).
 * All fares include: AC, driver, fuel.
 * Tolls are extra and borne by the passenger.
 *
 * ============================================================
 */

window.PCABFares = {

  /* ── Vehicle Master List ─────────────────────────────────── */
  vehicles: [
    {
      key:      'dzire',
      name:     'Swift Dzire',
      type:     'Sedan',
      pax:      3,
      bags:     2,
      img:      'DZIRE-160x85.png',
      perKm:    11,
    },
    {
      key:      'amaze',
      name:     'Honda Amaze',
      type:     'Sedan',
      pax:      3,
      bags:     2,
      img:      'AMAZE-160x85.png',
      perKm:    15,
    },
    {
      key:      'honda_city',
      name:     'Honda City',
      type:     'Sedan',
      pax:      3,
      bags:     2,
      img:      'HONDA_CITY-160x85.png',
      perKm:    20,
    },
    {
      key:      'crysta',
      name:     'Innova Crysta',
      type:     'SUV',
      pax:      6,
      bags:     3,
      img:      'INNOVA_CRYSTA-160x85.png',
      perKm:    17,
    },
    {
      key:      'ertiga',
      name:     'Maruti Ertiga',
      type:     'MUV',
      pax:      6,
      bags:     2,
      img:      'ERTIGA-160x85.png',
      perKm:    14,
    },
    {
      key:      'innova',
      name:     'Toyota Innova',
      type:     'SUV',
      pax:      6,
      bags:     3,
      img:      'INNOVA-160x85.png',
      perKm:    15,
    },
    {
      key:      'urbania',
      name:     'Force Urbania',
      type:     'Mini Bus',
      pax:      13,
      bags:     'Large',
      img:      'URBANIA-160x85.png',
      perKm:    30,
    },
    {
      key:      'traveller',
      name:     'Tempo Traveller',
      type:     'Mini Bus',
      pax:      '9–17',
      bags:     'Large',
      img:      'TRAVELER-160x85.png',
      perKm:    25,
    },
  ],

  /* ── Route Fares (ONE-WAY, per cab, in ₹) ───────────────── */
  /* ✏️  UPDATE THESE VALUES WITH YOUR ACTUAL PRICES         */

  routes: {

    /* Airport Pickup / Drop */
    airport: {
      label:      'Prayagraj Airport Pickup / Drop',
      note:       'One-way airport transfer. Includes 30-min free wait. Tolls extra.',
      dzire:      800,
      amaze:      1000,
      honda_city: 1200,
      crysta:     1500,
      ertiga:     1200,
      innova:     1300,
      urbania:    2000,
      traveller:  1800,
    },

    /* Local Sightseeing — full day (8–10 hrs) */
    local: {
      label:      'Prayagraj Local Sightseeing (Full Day)',
      note:       'Full-day hire: 8–10 hours, ~80 km included. Extra km charged at per-km rate. Entry tickets not included.',
      dzire:      4000,
      amaze:      5000,
      honda_city: 6000,
      crysta:     7000,
      ertiga:     5500,
      innova:     6000,
      urbania:    10000,
      traveller:  8000,
    },

    /* Prayagraj → Varanasi */
    varanasi: {
      label:      'Prayagraj → Varanasi (One Way)',
      note:       'Distance: ~265 km · ~3–4 hrs via NH-19 / Purvanchal Expressway. Tolls extra.',
      dzire:      3500,
      amaze:      4500,
      honda_city: 5500,
      crysta:     7000,
      ertiga:     5500,
      innova:     6000,
      urbania:    18000,
      traveller:  14000,
    },

    /* Triangle Tour (Prayagraj → Ayodhya → Varanasi) — 3 day package */
    triangle: {
      label:      'Triangle Tour — Prayagraj → Ayodhya → Varanasi (3 Days)',
      note:       'All-inclusive 3-day package. Covers ~370 km total. Driver night allowance included. Hotel & meals extra. Tolls extra.',
      dzire:      15500,
      amaze:      18000,
      honda_city: 22000,
      crysta:     26000,
      ertiga:     20000,
      innova:     22000,
      urbania:    45000,
      traveller:  35000,
    },

    /* Prayagraj → Ayodhya */
    ayodhya: {
      label:      'Prayagraj → Ayodhya (One Way)',
      note:       'Distance: ~340 km · ~4.5–5 hrs via NH-19. Tolls extra.',
      dzire:      7500,
      amaze:      9500,
      honda_city: 11500,
      crysta:     13500,
      ertiga:     10500,
      innova:     11500,
      urbania:    25000,
      traveller:  20000,
    },

    /* Prayagraj → Gaya + Bodhgaya (2-day package) */
    gaya: {
      label:      'Prayagraj → Gaya & Bodhgaya (2–3 Days)',
      note:       'All-inclusive package. ~270 km to Gaya + 13 km to Bodhgaya. Driver allowance for 2 nights included. Tolls extra.',
      dzire:      13500,
      amaze:      16500,
      honda_city: 20000,
      crysta:     25000,
      ertiga:     19000,
      innova:     21000,
      urbania:    48000,
      traveller:  38000,
    },

    /* Prayagraj → Lucknow */
    lucknow: {
      label:      'Prayagraj → Lucknow (One Way)',
      note:       'Distance: ~406 km · ~5 hrs via NH-30 / Yamuna Expressway. Tolls extra.',
      dzire:      8000,
      amaze:      10000,
      honda_city: 12000,
      crysta:     15000,
      ertiga:     11500,
      innova:     12500,
      urbania:    28000,
      traveller:  22000,
    },

  },

};

/* ============================================================
   FARE TABLE RENDERER
   Call this on each package page:
   renderFareTable('varanasi', 'fare-table-wrap', '../assets/images/')
   ============================================================ */

window.renderFareTable = function(routeKey, containerId, imgBasePath) {
  imgBasePath = imgBasePath || '../assets/images/';

  const published = window.PCABPublishedContent;
  if (published) {
    (published.vehicles || []).forEach(vehicle => {
      const target = window.PCABFares.vehicles.find(item => item.key === (vehicle.id === 'honda-city' ? 'honda_city' : vehicle.id));
      if (target) { target.perKm = Number(vehicle.rate); target.img = vehicle.image; }
    });
    (published.routeFares || []).forEach(item => {
      const route = window.PCABFares.routes[item.id];
      if (route) Object.entries(item.fares || {}).forEach(([id, fare]) => { route[id === 'honda-city' ? 'honda_city' : id] = Number(fare); });
    });
  }

  const container = document.getElementById(containerId);
  if (!container) return;
  container.dataset.routeKey = routeKey;
  container.dataset.imgBasePath = imgBasePath;

  const route    = window.PCABFares.routes[routeKey];
  const vehicles = window.PCABFares.vehicles;
  if (!route) { container.innerHTML = '<p>Fare data not available.</p>'; return; }

  /* Type badge colour */
  const badgeClass = { 'Sedan': 'fare-badge-sedan', 'MUV': 'fare-badge-suv', 'SUV': 'fare-badge-suv', 'Mini Bus': 'fare-badge-bus' };

  const rows = vehicles.map(v => {
    const fare   = route[v.key];
    const price  = fare ? '₹' + fare.toLocaleString('en-IN') : 'Call us';
    const bClass = badgeClass[v.type] || 'fare-badge-sedan';
    const imageSrc = /^https?:\/\//i.test(v.img) ? v.img : imgBasePath + v.img;
    return `
      <tr>
        <td>
          <img class="fare-car-img" src="${imageSrc}" alt="${v.name}" loading="lazy"/>
          <strong class="fare-car-name">${v.name}</strong>
        </td>
        <td><span class="fare-badge ${bClass}">${v.type}</span></td>
        <td>${v.pax}</td>
        <td>${v.bags}</td>
        <td>✔ AC</td>
        <td class="fare-price-cell">${price}</td>
      </tr>`;
  }).join('');

  container.innerHTML = `
    <div class="table-scroll">
      <table class="fare-table">
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Type</th>
            <th>Pax</th>
            <th>Bags</th>
            <th>AC</th>
            <th>Fare (One Way)</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="fare-note">${route.note}</div>
    <div class="fare-cta-strip">
      <a href="../booking.html" class="fare-book-btn">🚕 Book at This Rate</a>
      <a href="tel:+919219881996" class="fare-call-btn">📞 Confirm Fare by Call</a>
    </div>`;
};

window.addEventListener('pcab:content-updated', function() {
  const container = document.getElementById('fare-table-wrap');
  if (container?.dataset.routeKey) window.renderFareTable(container.dataset.routeKey, container.id, container.dataset.imgBasePath);
});
