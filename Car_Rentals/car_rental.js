/**
 * ================================================================
 * PRAYAGRAJ CAB — Car Rental Pages Script
 * File       : Cars/car_rental.js
 * Depends on : window.PCABFares  (defined in ../fares.js — MUST be
 *              loaded before this file)
 *              ../script.js (global nav/menu/reveal behaviour —
 *              loaded separately, no dependency between the two files)
 *
 * WHAT THIS FILE DOES
 * --------------------
 * 1. Renders the dynamic "fare across every route" table for a single
 *    car (e.g. all of Dzire's fares: Airport, Local, Varanasi, Triangle,
 *    Ayodhya, Gaya, Lucknow) into a container the HTML page provides.
 * 2. Fills in the live price on every "Popular Routes" card by reading
 *    data-route-key / data-car-key attributes already present in the
 *    HTML and looking them up in window.PCABFares.
 * 3. Handles the booking form on every car page: on submit, builds a
 *    formatted message from the form fields and opens WhatsApp
 *    (wa.me) with that message pre-filled, instead of submitting to
 *    a server. No backend is required for this to work.
 *
 * CAR KEY MAP (must match the keys used inside window.PCABFares)
 * ----------------------------------------------------------------
 *   Dzire.html      -> 'dzire'
 *   Amaze.html      -> 'amaze'
 *   HondaCity.html  -> 'honda_city'
 *   Crysta.html     -> 'crysta'
 *   Innova.html     -> 'innova'
 *   Ertiga.html     -> 'ertiga'
 *   Urbania.html    -> 'urbania'
 *   Traveller.html  -> 'traveller'
 * ================================================================
 */

(function () {
  'use strict';

  /* WhatsApp business number used for all "send to WhatsApp" actions.
     Must match the number used everywhere else on the site. */
  var WHATSAPP_NUMBER = '919219881996';

  /* Friendly labels for each route key, used when building the
     per-car fare table and the WhatsApp message text. */
  var ROUTE_LABELS = {
    airport:   'Airport Pickup / Drop',
    local:     'Local Sightseeing (Full Day)',
    varanasi:  'Prayagraj to Varanasi',
    triangle:  'Triangle Tour (3 Days)',
    ayodhya:   'Prayagraj to Ayodhya',
    gaya:      'Prayagraj to Gaya and Bodhgaya',
    lucknow:   'Prayagraj to Lucknow'
  };

  /* Order in which routes should appear in the per-car fare table. */
  var ROUTE_ORDER = ['airport', 'local', 'varanasi', 'triangle', 'ayodhya', 'gaya', 'lucknow'];


  /* ------------------------------------------------------------
     SECTION 1 - PER-CAR FARE TABLE
     Renders a table showing ONE car's fare across every route.
     Call once per page, e.g.:
       renderCarFareTable('dzire', 'fare-table-container');
     ------------------------------------------------------------ */
  function renderCarFareTable(carKey, containerId) {
    applyPublishedFareOverrides();
    var container = document.getElementById(containerId);
    if (!container) return;

    if (!window.PCABFares || !window.PCABFares.routes) {
      showFareError(container);
      return;
    }

    var routes = window.PCABFares.routes;
    var rowsHtml = '';

    ROUTE_ORDER.forEach(function (routeKey) {
      var route = routes[routeKey];
      if (!route) return;

      var fare = route[carKey];
      var priceText = fare ? ('\u20B9' + Number(fare).toLocaleString('en-IN')) : 'Call us';
      var label = ROUTE_LABELS[routeKey] || route.label || routeKey;
      var note = route.note || '';

      rowsHtml +=
        '<tr>' +
          '<td>' + escapeHtml(label) + '</td>' +
          '<td style="font-size:.78rem;color:var(--muted)">' + escapeHtml(note) + '</td>' +
          '<td class="fare-price-cell">' + priceText + '</td>' +
        '</tr>';
    });

    if (!rowsHtml) {
      showFareError(container);
      return;
    }

    container.innerHTML =
      '<div class="fare-update-notice">' +
        '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>' +
        'Prices updated in real-time from <code>fares.js</code> &middot; Call <a href="tel:+' + WHATSAPP_NUMBER + '">+91 ' + formatPhone(WHATSAPP_NUMBER) + '</a> to confirm.' +
      '</div>' +
      '<div class="fare-table-scroll">' +
        '<table class="fare-table" aria-label="Fare table">' +
          '<thead><tr><th>Route</th><th>Details</th><th>Fare (One Way)</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
      '</div>' +
      '<div class="fare-note">Fares shown are one-way, per cab, AC and driver included. Tolls are extra and paid by the passenger. Confirm exact fare at the time of booking.</div>' +
      '<div class="fare-cta-strip">' +
        '<a href="../booking.html" class="fare-book-btn">Book at This Rate</a>' +
        '<a href="tel:+' + WHATSAPP_NUMBER + '" class="fare-call-btn">Confirm Fare by Call</a>' +
      '</div>';
  }

  /* Fallback shown if fares.js failed to load or the car key is missing.
     Never leaves the loading spinner spinning forever. */
  function showFareError(container) {
    container.innerHTML =
      '<div class="fare-note" style="border-left-color:#dc2626">' +
        'Fares are temporarily unavailable. Please call ' +
        '<a href="tel:+' + WHATSAPP_NUMBER + '">+91 ' + formatPhone(WHATSAPP_NUMBER) + '</a> for current pricing.' +
      '</div>';
  }


  /* ------------------------------------------------------------
     SECTION 2 - ROUTE CARD PRICE INJECTION
     Finds every <span class="route-fare" data-route-key="..."
     data-car-key="..."> on the page and fills in the live price
     from window.PCABFares. Used by the "Popular Routes" cards.
     ------------------------------------------------------------ */
  function injectRouteCardFares() {
    applyPublishedFareOverrides();
    var spans = document.querySelectorAll('.route-fare');
    if (!spans.length) return;

    spans.forEach(function (span) {
      var routeKey = span.getAttribute('data-route-key');
      var carKey = span.getAttribute('data-car-key');
      var fare = getFare(routeKey, carKey);
      span.textContent = fare ? ('\u20B9' + Number(fare).toLocaleString('en-IN')) : 'Call us';
    });
  }

  function applyPublishedFareOverrides() {
    var published = window.PCABPublishedContent;
    if (!published || !window.PCABFares) return;
    (published.vehicles || []).forEach(function (vehicle) {
      var key = vehicle.id === 'honda-city' ? 'honda_city' : vehicle.id;
      var target = window.PCABFares.vehicles.find(function (item) { return item.key === key; });
      if (target) { target.perKm = Number(vehicle.rate); target.img = vehicle.image; }
    });
    (published.routeFares || []).forEach(function (item) {
      var route = window.PCABFares.routes[item.id];
      if (route) Object.keys(item.fares || {}).forEach(function (id) { route[id === 'honda-city' ? 'honda_city' : id] = Number(item.fares[id]); });
    });
  }

  /* Safe lookup into window.PCABFares.routes[routeKey][carKey] */
  function getFare(routeKey, carKey) {
    if (!window.PCABFares || !window.PCABFares.routes) return null;
    var route = window.PCABFares.routes[routeKey];
    if (!route) return null;
    return route[carKey] || null;
  }


  /* ------------------------------------------------------------
     SECTION 3 - BOOKING FORM -> WHATSAPP
     Intercepts the form submit, builds a readable message from the
     filled-in fields, and opens WhatsApp (wa.me) with that message
     pre-filled. No backend/server is involved - this is a pure
     client-side "click to chat" handoff.
     ------------------------------------------------------------ */
  function initBookingForm() {
    var form = document.querySelector('.car-booking-form-el');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name     = getValue(form, 'cbf-name');
      var phone    = getValue(form, 'cbf-phone');
      var from     = getValue(form, 'cbf-from');
      var to       = getValue(form, 'cbf-to');
      var date     = getValue(form, 'cbf-date');
      var pax      = getValue(form, 'cbf-pax');
      var carName  = getValue(form, 'cbf-car');   /* read-only field, pre-filled per page */
      var notes    = getValue(form, 'cbf-notes');

      /* Basic required-field check (name + phone are mandatory) */
      if (!name || !phone) {
        flashRequiredFields(form, name, phone);
        return;
      }

      var message = buildWhatsAppMessage({
        name: name, phone: phone, from: from, to: to,
        date: date, pax: pax, carName: carName, notes: notes
      });

      var waUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);

      /* Show a brief inline success note, then hand off to WhatsApp */
      var successBox = form.querySelector('.cbf-success');
      if (successBox) successBox.classList.add('show');

      window.open(waUrl, '_blank', 'noopener');

      /* Reset the visible fields (but keep the locked car-type field) */
      setTimeout(function () {
        form.reset();
        var carField = form.querySelector('[name="cbf-car"]');
        if (carField) carField.value = carName; /* restore locked value after reset() clears it */
        if (successBox) successBox.classList.remove('show');
      }, 4000);
    });
  }

  /* Reads a form field value by name attribute, trimmed */
  function getValue(form, fieldName) {
    var el = form.querySelector('[name="' + fieldName + '"]');
    return el ? el.value.trim() : '';
  }

  /* Adds a temporary red outline to required fields left empty,
     so the user can see exactly what's missing without an alert() */
  function flashRequiredFields(form, name, phone) {
    var nameEl = form.querySelector('[name="cbf-name"]');
    var phoneEl = form.querySelector('[name="cbf-phone"]');
    [ [nameEl, name], [phoneEl, phone] ].forEach(function (pair) {
      var el = pair[0], val = pair[1];
      if (el && !val) {
        el.style.borderColor = '#ef4444';
        setTimeout(function () { el.style.borderColor = ''; }, 2000);
      }
    });
  }

  /* Builds the plain-text WhatsApp message from the form fields */
  function buildWhatsAppMessage(d) {
    var lines = [];
    lines.push('Hi Prayagraj Cab! I would like to book a cab.');
    lines.push('');
    lines.push('Name: ' + d.name);
    lines.push('Phone: ' + d.phone);
    if (d.carName) lines.push('Car: ' + d.carName);
    if (d.from)    lines.push('From: ' + d.from);
    if (d.to)      lines.push('To: ' + d.to);
    if (d.date)    lines.push('Date: ' + d.date);
    if (d.pax)     lines.push('Passengers: ' + d.pax);
    if (d.notes)   lines.push('Notes: ' + d.notes);
    lines.push('');
    lines.push('Please confirm availability and fare. Thank you!');
    return lines.join('\n');
  }


  /* ------------------------------------------------------------
     SECTION 4 - SMALL HELPERS
     ------------------------------------------------------------ */

  /* Escapes a string for safe insertion into innerHTML */
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /* Formats a 12-digit "91XXXXXXXXXX" string as "9XXXX XXXXX" for display */
  function formatPhone(fullNumber) {
    var local = fullNumber.slice(2); /* strip leading "91" */
    return local.slice(0, 5) + ' ' + local.slice(5);
  }


  /* ------------------------------------------------------------
     SECTION 5 - INIT
     Reads the car key from the fare table container's data-car
     attribute, then wires up everything else. Runs after fares.js
     and the DOM are both ready.
     ------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    var fareContainer = document.getElementById('fare-table-container');
    if (fareContainer) {
      var carKey = fareContainer.getAttribute('data-car');
      if (carKey) renderCarFareTable(carKey, 'fare-table-container');
    }

    injectRouteCardFares();
    initBookingForm();
  });

  window.addEventListener('pcab:content-updated', function () {
    var fareContainer = document.getElementById('fare-table-container');
    if (fareContainer) {
      var carKey = fareContainer.getAttribute('data-car');
      if (carKey) renderCarFareTable(carKey, 'fare-table-container');
    }
    injectRouteCardFares();
  });

})();
