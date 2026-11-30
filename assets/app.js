/* ============================================================
   Pet Planet Brunette — app.js
   ============================================================
   CONFIGURATION — fill these in before launch
   ============================================================ */

const CONFIG = {
  // Fallback email if the form submission to submit.php fails
  FALLBACK_EMAIL: "brunette@coquitlam.petplanet.ca",

  // 3. Thank-you page for conversion tracking
  THANK_YOU_PAGE: "thank-you.html",

  // 4. GTM / Meta Pixel IDs — injected dynamically so one config change covers all pages
  GTM_IDS: ["GTM-K34XKB59", "GTM-WCBNSWTP"],
  META_PIXEL_ID: "2408756286271482",

  // 5. HubSpot tracking (portal 343526399) and Google Ads tag
  HUBSPOT_SCRIPT: "https://js-na3.hs-scripts.com/343526399.js",
  GOOGLE_ADS_ID: "AW-18583460015",

  // 6. Brunette's own GA4 Google tag (property "Pet Planet Brunette Daycare")
  GOOGLE_TAG_ID: "GTM-P8WGS8DB",
};

/* ============================================================
   TRACKING — GTM + Meta Pixel injected on every page
   ============================================================ */
function injectTracking() {
  // GTM head snippets
  CONFIG.GTM_IDS.forEach(id => {
    const s = document.createElement("script");
    s.innerHTML = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');`;
    document.head.appendChild(s);
    // GTM noscript
    const ns = document.createElement("noscript");
    ns.innerHTML = `<iframe src="https://www.googletagmanager.com/ns.html?id=${id}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`;
    document.body.insertBefore(ns, document.body.firstChild);
  });

  // Meta Pixel
  const mp = document.createElement("script");
  mp.innerHTML = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${CONFIG.META_PIXEL_ID}');fbq('track','PageView');`;
  document.head.appendChild(mp);

  // HubSpot tracking code (also captures website form submissions as contacts)
  if (!document.getElementById("hs-script-loader")) {
    const hs = document.createElement("script");
    hs.id = "hs-script-loader";
    hs.async = true;
    hs.defer = true;
    hs.src = CONFIG.HUBSPOT_SCRIPT;
    document.head.appendChild(hs);
  }

  // Brunette GA4 Google tag
  const gt = document.createElement("script");
  gt.async = true;
  gt.src = `https://www.googletagmanager.com/gtm.js?id=${CONFIG.GOOGLE_TAG_ID}`;
  document.head.appendChild(gt);

  // Google Ads tag
  const ga = document.createElement("script");
  ga.async = true;
  ga.src = `https://www.googletagmanager.com/gtag/js?id=${CONFIG.GOOGLE_ADS_ID}`;
  document.head.appendChild(ga);
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  gtag("js", new Date());
  gtag("config", CONFIG.GOOGLE_ADS_ID);

  // Google Ads conversion: "Submit lead form", counted when the thank-you page loads
  if (location.pathname.includes("thank-you")) {
    // GA4 lead event for the Brunette property (mark generate_lead as a key event in GA4)
    gtag("event", "generate_lead", { form_name: "booking", currency: "CAD", value: 1.0 });
    gtag("event", "conversion", {
      send_to: "AW-18583460015/rxX0CNjcibsdEK-xpJ1F",
      value: 1.0,
      currency: "CAD",
    });
  }
}

/* Push a custom event to GTM dataLayer + fire a Meta Pixel custom event */
function trackEvent(eventName, params = {}) {
  if (window.dataLayer) window.dataLayer.push({ event: eventName, ...params });
  if (window.fbq) fbq("trackCustom", eventName, params);
}

/* ============================================================
   LOCAL BUSINESS SCHEMA — injected on every page
   ============================================================ */
function injectSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Pet Planet Brunette Dog Daycare",
    "description": "Dog daycare, overnight boarding, grooming and spa in Coquitlam, BC. Your dog's first day is free.",
    "url": "https://daycare.petplanet.ca",
    "telephone": "+17783971364",
    "email": "brunette@coquitlam.petplanet.ca",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "822 Brunette Ave",
      "addressLocality": "Coquitlam",
      "addressRegion": "BC",
      "postalCode": "V3K 1C4",
      "addressCountry": "CA"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 49.2265,
      "longitude": -122.8957
    },
    "openingHoursSpecification": [
      { "@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday"], "opens": "06:00", "closes": "19:00" },
      { "@type": "OpeningHoursSpecification", "dayOfWeek": ["Saturday","Sunday"], "opens": "09:00", "closes": "17:00" }
    ],
    "priceRange": "$$",
    "image": "https://daycare.petplanet.ca/wp-content/uploads/2025/09/petplanet_daycare_03-scaled.jpeg",
    "sameAs": ["https://www.facebook.com/PetPlanetHealth/", "https://www.instagram.com/mypetplanethealth/"],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Dog Daycare Services",
      "itemListElement": [
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Dog Daycare" }, "price": "47.00", "priceCurrency": "CAD" },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Overnight Boarding" }, "price": "30.00", "priceCurrency": "CAD" },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Dog Grooming and Spa" }, "price": "35.00", "priceCurrency": "CAD" }
      ]
    }
  };
  const s = document.createElement("script");
  s.type = "application/ld+json";
  s.textContent = JSON.stringify(schema);
  document.head.appendChild(s);
}

/* ============================================================
   MOBILE NAV
   ============================================================ */
function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", nav.classList.contains("open"));
    });

    // Close nav when any link is tapped (important for mobile UX)
    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }
}

/* ============================================================
   BOOKING CALENDAR
   Meet & Greet slots aligned to store hours:
   Mon–Fri 6 AM–7 PM  → evaluation slots 9 AM–5 PM
   Sat–Sun 9 AM–5 PM  → evaluation slots 10 AM–3 PM
   Bookable window: tomorrow through 30 days out.
   ============================================================ */
const SLOTS = {
  weekday: ["9:00 AM","10:00 AM","11:00 AM","1:00 PM","2:00 PM","3:00 PM","4:00 PM","5:00 PM"],
  weekend: ["10:00 AM","11:00 AM","12:00 PM","1:00 PM","2:00 PM","3:00 PM"]
};

const state = { viewYear: 0, viewMonth: 0, selectedDate: null, selectedSlot: null };

function startOfDay(d) { const c = new Date(d); c.setHours(0,0,0,0); return c; }
function bookableRange() {
  const min = startOfDay(new Date()); min.setDate(min.getDate()+1);
  const max = startOfDay(new Date()); max.setDate(max.getDate()+30);
  return { min, max };
}

function initBookingWidget() {
  const today = new Date();
  state.viewYear = today.getFullYear();
  state.viewMonth = today.getMonth();
  document.getElementById("calPrev").addEventListener("click", () => shiftMonth(-1));
  document.getElementById("calNext").addEventListener("click", () => shiftMonth(1));
  renderCalendar();
  const form = document.getElementById("bookingForm");
  if (form) form.addEventListener("submit", submitBooking);
}

function shiftMonth(delta) {
  state.viewMonth += delta;
  if (state.viewMonth < 0) { state.viewMonth = 11; state.viewYear -= 1; }
  if (state.viewMonth > 11) { state.viewMonth = 0; state.viewYear += 1; }
  renderCalendar();
}

function renderCalendar() {
  const grid = document.getElementById("calGrid");
  const label = document.getElementById("calMonth");
  const { min, max } = bookableRange();
  const first = new Date(state.viewYear, state.viewMonth, 1);
  label.textContent = first.toLocaleDateString("en-CA", { month:"long", year:"numeric" });
  document.getElementById("calPrev").disabled = new Date(state.viewYear, state.viewMonth, 1) <= new Date(min.getFullYear(), min.getMonth(), 1);
  document.getElementById("calNext").disabled = new Date(state.viewYear, state.viewMonth, 1) >= new Date(max.getFullYear(), max.getMonth(), 1);
  grid.innerHTML = "";
  ["Su","Mo","Tu","We","Th","Fr","Sa"].forEach(d => {
    const el = document.createElement("div"); el.className = "cal-dow"; el.textContent = d; grid.appendChild(el);
  });
  for (let i = 0; i < first.getDay(); i++) {
    const pad = document.createElement("button"); pad.className = "cal-day empty"; pad.disabled = true; grid.appendChild(pad);
  }
  const daysInMonth = new Date(state.viewYear, state.viewMonth+1, 0).getDate();
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(state.viewYear, state.viewMonth, day);
    const btn = document.createElement("button");
    btn.className = "cal-day"; btn.type = "button"; btn.textContent = day;
    const inRange = date >= min && date <= max;
    btn.disabled = !inRange;
    if (state.selectedDate && date.getTime() === state.selectedDate.getTime()) btn.classList.add("selected");
    if (inRange) btn.addEventListener("click", () => selectDate(date));
    grid.appendChild(btn);
  }
}

function selectDate(date) {
  state.selectedDate = startOfDay(date); state.selectedSlot = null;
  renderCalendar(); renderSlots(); updateSummary();
  trackEvent("booking_date_selected", { date: date.toISOString().slice(0,10) });
}

function renderSlots() {
  const wrapEl = document.getElementById("slotWrap");
  const gridEl = document.getElementById("slotGrid");
  const labelEl = document.getElementById("slotDateLabel");
  if (!state.selectedDate) { wrapEl.classList.add("hidden"); return; }
  wrapEl.classList.remove("hidden");
  const dow = state.selectedDate.getDay();
  const slots = (dow === 0 || dow === 6) ? SLOTS.weekend : SLOTS.weekday;
  labelEl.textContent = state.selectedDate.toLocaleDateString("en-CA", { weekday:"long", month:"long", day:"numeric" });
  gridEl.innerHTML = "";
  slots.forEach(time => {
    const btn = document.createElement("button");
    btn.className = "slot"; btn.type = "button"; btn.textContent = time;
    if (state.selectedSlot === time) btn.classList.add("selected");
    btn.addEventListener("click", () => {
      state.selectedSlot = time; renderSlots(); updateSummary();
      trackEvent("booking_time_selected", { time });
      document.getElementById("bookingSummary").scrollIntoView({ behavior:"smooth", block:"center" });
    });
    gridEl.appendChild(btn);
  });
}

function updateSummary() {
  const el = document.getElementById("bookingSummary");
  if (!el) return;
  if (state.selectedDate && state.selectedSlot) {
    el.textContent = "Free first visit: " + state.selectedDate.toLocaleDateString("en-CA", { weekday:"long", month:"long", day:"numeric" }) + " at " + state.selectedSlot;
    el.classList.remove("hidden");
  } else if (state.selectedDate) {
    el.textContent = "Now choose a time for " + state.selectedDate.toLocaleDateString("en-CA", { weekday:"long", month:"long", day:"numeric" });
    el.classList.remove("hidden");
  } else {
    el.classList.add("hidden");
  }
}

async function submitBooking(e) {
  e.preventDefault();
  const form = e.target;
  if (!state.selectedDate || !state.selectedSlot) {
    alert("Please pick a date and time first."); return;
  }
  const payload = {
    source: "petplanet-brunette-website",
    request_type: "free_first_visit",
    utm_source: getUTM("utm_source"),
    utm_medium: getUTM("utm_medium"),
    utm_campaign: getUTM("utm_campaign"),
    utm_content: getUTM("utm_content"),
    visit_date: state.selectedDate.toISOString().slice(0,10),
    visit_time: state.selectedSlot,
    parent_name: form.parentName.value.trim(),
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    city: form.city ? form.city.value.trim() : "",
    service: form.service ? form.service.value : "",
    notes: form.notes.value.trim(),
    submitted_at: new Date().toISOString()
  };
  const submitBtn = form.querySelector("button[type=submit]");
  submitBtn.disabled = true; submitBtn.textContent = "Sending request...";

  // Fire conversion events BEFORE redirect
  trackEvent("booking_submitted", { visit_date: payload.visit_date });
  if (window.fbq) fbq("track", "Lead", { content_name: "Free First Visit Booking", currency: "CAD", value: 0 });
  if (window.dataLayer) window.dataLayer.push({ event: "conversion", send_to: "booking_free_visit" });

  let delivered = false;

  try {
    const res = await fetch("submit.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    delivered = res.ok;
  } catch(err) { delivered = false; }

  if (!delivered) {
    const body = encodeURIComponent("Free first visit request\n\n" + Object.entries(payload).map(([k,v]) => k+": "+v).join("\n"));
    window.open("mailto:"+CONFIG.FALLBACK_EMAIL+"?subject=NEW%20WEBSITE%20LEAD&body="+body, "_blank");
  }
  // Redirect to thank-you page for conversion tracking
  sessionStorage.setItem("pp_booking", JSON.stringify(payload));
  window.location.href = CONFIG.THANK_YOU_PAGE;
}

/* ============================================================
   CONTACT FORM
   ============================================================ */
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      source: "petplanet-brunette-contact-form",
      utm_source: getUTM("utm_source"),
      utm_medium: getUTM("utm_medium"),
      utm_campaign: getUTM("utm_campaign"),
      name: form.contactName.value.trim(),
      email: form.contactEmail.value.trim(),
      phone: form.contactPhone.value.trim(),
      subject: form.contactSubject.value,
      message: form.contactMessage.value.trim(),
      submitted_at: new Date().toISOString()
    };
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Sending...";
    trackEvent("contact_form_submitted", { subject: payload.subject });
    if (window.fbq) fbq("track", "Contact");
    try {
      await fetch("submit.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch(err) {}
    document.getElementById("contactFormWrap").classList.add("hidden");
    document.getElementById("contactConfirm").classList.remove("hidden");
  });
}

/* ============================================================
   UTM PARAMETER CAPTURE
   Reads UTMs from URL and stores in sessionStorage so they
   persist across page navigations and attach to every form submission.
   ============================================================ */
function captureUTMs() {
  const params = new URLSearchParams(window.location.search);
  ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","gclid","fbclid"].forEach(k => {
    if (params.get(k)) sessionStorage.setItem(k, params.get(k));
  });
}
function getUTM(key) { return sessionStorage.getItem(key) || ""; }

/* ============================================================
   THANK-YOU PAGE — reads booking from sessionStorage
   ============================================================ */
function initThankYou() {
  const el = document.getElementById("thankYouDetail");
  if (!el) return;
  try {
    const b = JSON.parse(sessionStorage.getItem("pp_booking"));
    if (b) {
      el.textContent = "Your free first visit is confirmed for " +
        new Date(b.visit_date + "T12:00:00").toLocaleDateString("en-CA", { weekday:"long", month:"long", day:"numeric" }) +
        " at " + b.visit_time + ". We will send a confirmation to " + b.email + ".";
      sessionStorage.removeItem("pp_booking");
    }
  } catch(e) {}
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  captureUTMs();
  injectTracking();
  injectSchema();
  initNav();
  if (document.getElementById("calGrid")) initBookingWidget();
  initContactForm();
  initThankYou();
});
