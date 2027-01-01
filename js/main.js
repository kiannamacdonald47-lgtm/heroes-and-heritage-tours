// Mark JS as available — CSS only hides [data-reveal] elements when this
// class is present, so content is never lost if JS fails to load.
document.documentElement.classList.add("js");

// Year stamp
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// Homepage hero carousel — auto-advances and crossfades; dots and
// prefers-reduced-motion both just stop the timer, since a static
// first slide is always a complete, valid hero on its own.
const heroCarousel = document.getElementById("heroCarousel");
if (heroCarousel) {
  const slides = Array.from(heroCarousel.querySelectorAll("[data-carousel-slide]"));
  const dots = Array.from(heroCarousel.querySelectorAll("[data-carousel-dot]"));
  let current = 0;
  let timer = null;

  const showSlide = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === current));
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === current);
      dot.setAttribute("aria-pressed", String(i === current));
    });
  };

  const startAutoplay = () => {
    stopAutoplay();
    timer = window.setInterval(() => showSlide(current + 1), 6000);
  };

  const stopAutoplay = () => {
    if (timer) window.clearInterval(timer);
    timer = null;
  };

  if (slides.length > 1) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        showSlide(i);
        if (!prefersReducedMotion) startAutoplay();
      });
    });
    if (!prefersReducedMotion) startAutoplay();
  }
}

// Nav scroll state
const nav = document.getElementById("nav");
if (nav) {
  const onScroll = () => {
    nav.dataset.scrolled = window.scrollY > 8 ? "true" : "false";
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

// Mobile menu toggle
const navToggle = document.getElementById("navToggle");
const mobileMenu = document.getElementById("mobileMenu");
if (navToggle && mobileMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = mobileMenu.dataset.open === "true";
    mobileMenu.dataset.open = isOpen ? "false" : "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    document.body.style.overflow = isOpen ? "" : "hidden";
  });
  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.dataset.open = "false";
      navToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });
}

// Nav "Tours" dropdown — hover works on desktop via CSS; this adds a
// tap/click toggle so touch devices (no hover) can open it too.
document.querySelectorAll(".nav-dropdown").forEach((dropdown) => {
  const trigger = dropdown.querySelector(".nav-dropdown-trigger");
  if (!trigger) return;

  const closeDropdown = () => {
    dropdown.dataset.open = "false";
    trigger.setAttribute("aria-expanded", "false");
  };

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = dropdown.dataset.open === "true";
    document.querySelectorAll(".nav-dropdown").forEach((d) => (d.dataset.open = "false"));
    dropdown.dataset.open = isOpen ? "false" : "true";
    trigger.setAttribute("aria-expanded", String(!isOpen));
  });

  dropdown.querySelectorAll(".nav-dropdown-menu a").forEach((link) => {
    link.addEventListener("click", closeDropdown);
  });
});

document.addEventListener("click", () => {
  document.querySelectorAll(".nav-dropdown").forEach((d) => {
    d.dataset.open = "false";
    const trigger = d.querySelector(".nav-dropdown-trigger");
    if (trigger) trigger.setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".nav-dropdown").forEach((d) => {
      d.dataset.open = "false";
      const trigger = d.querySelector(".nav-dropdown-trigger");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    });
  }
});

// Scroll reveal (progressive enhancement — see CSS: content is visible
// without JS or with prefers-reduced-motion)
const revealTargets = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window && revealTargets.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.dataset.reveal = "true";
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
  );
  revealTargets.forEach((el) => observer.observe(el));
} else {
  revealTargets.forEach((el) => (el.dataset.reveal = "true"));
}

// ============================================================
// FAQ accordion
// ============================================================
document.querySelectorAll(".faq-item").forEach((item) => {
  const question = item.querySelector(".faq-question");
  if (!question) return;
  question.addEventListener("click", () => {
    const isOpen = item.dataset.open === "true";
    item.closest(".faq-list")?.querySelectorAll(".faq-item").forEach((other) => {
      if (other !== item) other.dataset.open = "false";
      other.querySelector(".faq-question")?.setAttribute("aria-expanded", "false");
    });
    item.dataset.open = isOpen ? "false" : "true";
    question.setAttribute("aria-expanded", String(!isOpen));
  });
});

// ============================================================
// Gallery lightbox
// ============================================================
const galleryItems = Array.from(document.querySelectorAll("[data-gallery-item]"));
const lightbox = document.getElementById("lightbox");
if (galleryItems.length && lightbox) {
  const lightboxImg = lightbox.querySelector("img");
  const lightboxCaption = lightbox.querySelector(".lightbox-caption");
  const closeBtn = lightbox.querySelector(".lightbox-close");
  const prevBtn = lightbox.querySelector(".lightbox-prev");
  const nextBtn = lightbox.querySelector(".lightbox-next");
  let currentIndex = 0;
  let visibleItems = galleryItems;

  const openLightbox = (index) => {
    visibleItems = galleryItems.filter((el) => el.offsetParent !== null);
    currentIndex = visibleItems.indexOf(index);
    if (currentIndex === -1) currentIndex = 0;
    updateLightbox();
    lightbox.dataset.open = "true";
    document.body.style.overflow = "hidden";
    closeBtn?.focus();
  };

  const updateLightbox = () => {
    const el = visibleItems[currentIndex];
    if (!el || !lightboxImg) return;
    lightboxImg.src = el.dataset.full || el.querySelector("img").src;
    lightboxImg.alt = el.querySelector("img").alt || "";
    if (lightboxCaption) lightboxCaption.textContent = el.dataset.caption || "";
  };

  const closeLightbox = () => {
    lightbox.dataset.open = "false";
    document.body.style.overflow = "";
  };

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => openLightbox(item));
  });

  closeBtn?.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  prevBtn?.addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
    updateLightbox();
  });
  nextBtn?.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % visibleItems.length;
    updateLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (lightbox.dataset.open !== "true") return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") prevBtn?.click();
    if (e.key === "ArrowRight") nextBtn?.click();
  });
}

// Gallery filters
const filterButtons = document.querySelectorAll("[data-gallery-filter]");
if (filterButtons.length) {
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.galleryFilter;
      filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      document.querySelectorAll("[data-gallery-item]").forEach((item) => {
        const match = filter === "all" || item.dataset.tour === filter;
        item.style.display = match ? "" : "none";
      });
    });
  });
}

// ============================================================
// Booking form — tour + date + pricing summary
// ============================================================
const bookingForm = document.getElementById("bookingForm");
if (bookingForm) {
  // window.TOUR_DATA is injected by booking.njk at build time from the
  // CMS-managed tours.json — falls back to a static copy only if that
  // script tag is ever missing (e.g. a page built outside Eleventy).
  const TOUR_LIST = window.TOUR_DATA || [
    { slug: "vimy-to-victory", name: "Vimy to Victory Day Tour", price: 320, runDays: [2, 5, 0], departureCity: "Arras" },
    { slug: "in-flanders-fields", name: "In Flanders Fields Tour", price: 420, runDays: [1, 4], departureCity: "Arras" },
    { slug: "signature-2-day", name: "The Signature: 2 Day Canadian Tour", price: 740, runDays: [1, 4], departureCity: "Arras" },
  ];

  const TOURS = {};
  const RUN_DAYS = {};
  TOUR_LIST.forEach((t) => {
    TOURS[t.slug] = { name: t.name, price: t.price, departureCity: t.departureCity, parisAvailable: t.parisAvailable, parisSurcharge: t.parisSurcharge, parisRunDays: t.parisRunDays, fixedDates: t.fixedDates || [], extraDates: t.extraDates || [], minNoticeDays: t.minNoticeDays || 0, otherDaysOnRequest: /on request/i.test(t.scheduleFull || "") };
    RUN_DAYS[t.slug] = t.runDays;
  });

  const PARIS_SURCHARGE_CAD = 100;

  const tourRadios = bookingForm.querySelectorAll('input[name="tour"]');
  const guestsInput = document.getElementById("guests");
  const veteransInput = document.getElementById("veterans");
  const youthInput = document.getElementById("youth");
  const summaryTour = document.getElementById("summaryTour");
  const summaryGuests = document.getElementById("summaryGuests");
  const summaryPerPerson = document.getElementById("summaryPerPerson");
  const summarySubtotal = document.getElementById("summarySubtotal");
  const summaryDeposit = document.getElementById("summaryDeposit");
  const summaryDepositLabel = document.getElementById("summaryDepositLabel");
  const summaryBalanceNote = document.getElementById("summaryBalanceNote");
  const dateHint = document.getElementById("dateAvailabilityHint");
  const dateInput = document.getElementById("preferredDate");
  const departureField = document.getElementById("departureField");
  const departureCityField = document.getElementById("departureCityField");
  const parisTuesdayHint = document.getElementById("parisTuesdayHint");
  const departureRadios = bookingForm.querySelectorAll('input[name="depart"]');

  const getSelectedDeparture = () => {
    // book-paris.njk forces Paris for the whole page via this attribute
    // — no toggle exists there, so there's nothing to read.
    if (bookingForm.dataset.forceDeparture) return bookingForm.dataset.forceDeparture;
    const tourKey = getSelectedTour();
    if (!tourKey || !TOURS[tourKey] || !TOURS[tourKey].parisAvailable) return "arras";
    const checked = Array.from(departureRadios).find((r) => r.checked);
    return checked ? checked.value : "arras";
  };

  // Shows/hides the Arras/Paris toggle depending on whether the
  // currently selected tour offers a Paris departure, and resets the
  // choice back to Arras whenever the tour changes so a Paris pick
  // never silently carries over to a tour that doesn't offer it.
  const updateDepartureVisibility = () => {
    const tourKey = getSelectedTour();
    const tour = tourKey && TOURS[tourKey];
    const offersParis = !!(tour && tour.parisAvailable);
    if (departureField) departureField.hidden = !offersParis;
    // Every radio card resets to its own Arras price whenever the tour
    // selection changes — only the newly-selected tour's card (if it
    // offers Paris) gets updated again by updateSummary() below, so a
    // previously Paris-toggled card never shows a stale Paris price
    // after the user has moved on to a different tour.
    bookingForm.querySelectorAll(".radio-card-price[data-price-arras]").forEach((el) => {
      el.textContent = `$${Number(el.dataset.priceArras).toLocaleString()} CAD / person`;
    });
    if (!offersParis) {
      departureRadios.forEach((r) => { r.checked = r.value === "arras"; });
      if (departureCityField) departureCityField.value = "Arras";
      if (parisTuesdayHint) parisTuesdayHint.hidden = true;
    }
  };

  // Bookings made within 21 days of departure must be paid in full —
  // there's no time left to collect a balance payment before the tour.
  const FULL_PAYMENT_WINDOW_DAYS = 21;
  const daysUntil = (iso) => {
    if (!iso) return null;
    const target = new Date(iso + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target - today) / 86400000);
  };

  const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const formatDisplay = (date) => `${DAY_NAMES[date.getDay()]}, ${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;

  // A tour with exactly one upcoming fixed departure (e.g. a one-off
  // anniversary day) has nothing to pick, so the date is preselected.
  const singleFixedDate = (tour) => {
    if (!tour || !tour.fixedDates) return null;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const upcoming = tour.fixedDates.filter((iso) => new Date(`${iso}T00:00:00`) >= todayStart);
    return upcoming.length === 1 ? upcoming[0] : null;
  };

  const getSelectedTour = () => {
    const checked = Array.from(tourRadios).find((r) => r.checked);
    return checked ? checked.value : null;
  };

  const updateSummary = () => {
    const tourKey = getSelectedTour();
    const guests = Math.max(1, parseInt(guestsInput?.value || "1", 10) || 1);
    if (!tourKey) return;
    const tour = TOURS[tourKey];
    const departure = getSelectedDeparture();
    const isParis = tour.parisAvailable && departure === "paris";
    const perPerson = tour.price + (isParis ? (tour.parisSurcharge || PARIS_SURCHARGE_CAD) : 0);
    // Same sums as netlify/functions/lib/pricing.js, which sets the real charge.
    const veterans = Math.max(0, parseInt(veteransInput?.value || "0", 10) || 0);
    const youth = Math.max(0, parseInt(youthInput?.value || "0", 10) || 0);
    const tooMany = veterans + youth > guests;
    youthInput?.setCustomValidity(tooMany ? "Veterans and guests 16 or under can't add up to more than your number of guests." : "");
    const discounted = tooMany ? 0 : veterans + youth;
    const discount = Math.ceil((perPerson * discounted * 10) / 100);
    const subtotal = perPerson * guests - discount;
    const discountRow = document.getElementById("summaryDiscountRow");
    if (discountRow) {
      discountRow.hidden = !discount;
      document.getElementById("summaryDiscountLabel").textContent = `10% off × ${discounted}`;
      document.getElementById("summaryDiscount").textContent = `−$${discount.toLocaleString()} CAD`;
    }
    const days = daysUntil(dateInput?.dataset.iso);
    const fullPaymentRequired = days !== null && days < FULL_PAYMENT_WINDOW_DAYS;
    const amountDueNow = fullPaymentRequired ? subtotal : Math.round(subtotal * 0.3);

    if (departureCityField) departureCityField.value = isParis ? "Paris" : (tour.departureCity || "Arras");
    if (parisTuesdayHint) parisTuesdayHint.hidden = !(isParis && tour.parisRunDays && tour.parisRunDays.length);

    // Keep the small price tag on the selected tour's radio card in sync
    // with the departure choice too, not just the summary panel to the
    // right — otherwise a guest arriving with Paris pre-selected (e.g.
    // via a tour page's toggle) sees a card that still says the Arras
    // price while the summary already reflects the Paris one.
    const priceTag = bookingForm.querySelector(`.radio-card-price[data-tour-price-slug="${tourKey}"]`);
    if (priceTag && tour.parisAvailable) {
      priceTag.textContent = `$${perPerson.toLocaleString()} CAD / person`;
    }

    if (summaryTour) summaryTour.textContent = tour.name;
    if (summaryGuests) summaryGuests.textContent = String(guests);
    if (summaryPerPerson) summaryPerPerson.textContent = `$${perPerson.toLocaleString()} CAD`;
    if (summarySubtotal) summarySubtotal.textContent = `$${subtotal.toLocaleString()} CAD`;
    if (summaryDeposit) summaryDeposit.textContent = `$${amountDueNow.toLocaleString()} CAD`;
    if (summaryDepositLabel) summaryDepositLabel.textContent = fullPaymentRequired ? "Full payment due now" : "Deposit due now (30%)";
    if (summaryBalanceNote) {
      summaryBalanceNote.textContent = fullPaymentRequired
        ? "Your tour departs within 21 days, so full payment is due now. Inclusions vary by tour: please refer to the individual tour page."
        : "Remaining balance is due 21 days before your tour. Inclusions vary by tour: please refer to the individual tour page.";
    }

    if (dateHint) {
      const effectiveRunDays = (isParis && tour.parisRunDays && tour.parisRunDays.length) ? tour.parisRunDays : RUN_DAYS[tourKey];
      const days = effectiveRunDays.map((d) => DAY_NAMES[d]).join(", ");
      const onlyDate = singleFixedDate(tour);
      dateHint.textContent = onlyDate
        ? `${tour.name} departs ${tour.departureCity} on ${formatDisplay(new Date(`${onlyDate}T00:00:00`))} only. This date is selected for you.`
        : (tour.fixedDates && tour.fixedDates.length)
        ? `${tour.name} runs on fixed departure dates from ${tour.departureCity}. Choose one on the calendar below.`
        : `${tour.name} departs ${isParis ? "Paris" : tour.departureCity} every ${days}.${tour.otherDaysOnRequest ? " Other days available on request." : ""}`;
    }
  };

  tourRadios.forEach((radio) => radio.addEventListener("change", () => {
    updateDepartureVisibility();
    updateSummary();
  }));
  departureRadios.forEach((radio) => radio.addEventListener("change", updateSummary));
  [guestsInput, veteransInput, youthInput].forEach((input) => input?.addEventListener("input", updateSummary));

  // Pre-select tour from ?tour=slug when arriving from a tour detail page
  const searchParams = new URLSearchParams(window.location.search);
  const preselect = searchParams.get("tour");
  if (preselect && TOURS[preselect]) {
    const match = bookingForm.querySelector(`input[name="tour"][value="${preselect}"]`);
    if (match) match.checked = true;
  }
  updateDepartureVisibility();
  updateSummary();

  // Paris page only: one name + date of birth row per guest, for the
  // train tickets. Rows are added or removed as the guest count changes,
  // so anything already typed is kept.
  const travellerRows = document.getElementById("travellerRows");
  if (travellerRows) {
    const MAX_TRAVELLERS = 25;
    const now = new Date();
    const todayISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const syncTravellers = () => {
      const count = Math.min(MAX_TRAVELLERS, Math.max(1, parseInt(guestsInput?.value || "1", 10) || 1));
      while (travellerRows.children.length > count) travellerRows.lastElementChild.remove();
      while (travellerRows.children.length < count) {
        const n = travellerRows.children.length + 1;
        const row = document.createElement("fieldset");
        row.className = "traveller-row";
        row.innerHTML = `
          <legend>Traveller ${n}</legend>
          <div class="form-grid form-grid--3">
            <div class="form-field">
              <label for="travellerFirst${n}">First name <span class="required-mark">*</span></label>
              <input type="text" id="travellerFirst${n}" name="travellerFirst" maxlength="80" pattern=".*\\S.*" autocomplete="off" required>
            </div>
            <div class="form-field">
              <label for="travellerLast${n}">Last name <span class="required-mark">*</span></label>
              <input type="text" id="travellerLast${n}" name="travellerLast" maxlength="80" pattern=".*\\S.*" autocomplete="off" required>
            </div>
            <div class="form-field">
              <label for="travellerBirth${n}">Date of birth <span class="required-mark">*</span></label>
              <input type="date" id="travellerBirth${n}" name="travellerBirth" min="1900-01-01" max="${todayISO}" autocomplete="off" required>
            </div>
          </div>`;
        travellerRows.appendChild(row);
      }
    };
    guestsInput?.addEventListener("input", syncTravellers);
    syncTravellers();
  }

  // Returning from a canceled Stripe Checkout: let the guest know their
  // details weren't lost and they can pick up where they left off.
  if (searchParams.get("canceled") === "true") {
    const status = document.getElementById("bookingStatus");
    if (status) {
      status.textContent = "Checkout was canceled, no payment was taken. Review your details below and try again whenever you're ready.";
      status.dataset.visible = "true";
    }
  }

  // ==========================================================
  // Interactive calendar — only lets guests click dates that
  // actually match the selected tour's recurring schedule, so
  // there's no way to submit a date the tour doesn't run on.
  // ==========================================================
  const calGrid = document.getElementById("calGrid");
  const calMonthLabel = document.getElementById("calMonthLabel");
  const calPrev = document.getElementById("calPrev");
  const calNext = document.getElementById("calNext");

  if (calGrid && calMonthLabel && calPrev && calNext && dateInput) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let viewYear = today.getFullYear();
    let viewMonth = today.getMonth();
    let selectedISO = null;

    // Dates an admin has closed, per tour, so the calendar can grey them out.
    const availabilityCache = {};
    const fetchAvailability = (tourKey) => {
      if (!tourKey || availabilityCache[tourKey]) return;
      availabilityCache[tourKey] = { closed: [] };
      fetch(`/.netlify/functions/get-availability?tourSlug=${encodeURIComponent(tourKey)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (json) availabilityCache[tourKey] = json;
          if (tourKey === getSelectedTour()) showNextDeparture();
          renderCalendar();
          updateSummary();
        })
        .catch(() => {});
    };

    // Fixed-date tours (e.g. a one-off anniversary departure): open the
    // calendar on the month of the next departure instead of today's.
    // A tour with a single departure skips the calendar entirely and has
    // its date selected, unless an admin has closed that date.
    const calendarBox = calGrid.closest(".booking-calendar");
    const showNextDeparture = () => {
      const tourKey = getSelectedTour();
      const tour = TOURS[tourKey];
      const next = tour && tour.fixedDates && tour.fixedDates.filter((iso) => new Date(`${iso}T00:00:00`) >= today).sort()[0];
      if (next) {
        viewYear = Number(next.slice(0, 4));
        viewMonth = Number(next.slice(5, 7)) - 1;
      }
      const only = singleFixedDate(tour);
      const closedDates = (availabilityCache[tourKey] && availabilityCache[tourKey].closed) || [];
      const preselect = only && !closedDates.includes(only);
      if (calendarBox) calendarBox.style.display = preselect ? "none" : "";
      if (preselect) {
        selectedISO = only;
        dateInput.value = formatDisplay(new Date(`${only}T00:00:00`));
        dateInput.dataset.iso = only;
      } else if (only && selectedISO === only) {
        selectedISO = null;
        dateInput.value = "";
        delete dateInput.dataset.iso;
      }
    };

    const renderCalendar = () => {
      const tourKey = getSelectedTour();
      const tour = tourKey && TOURS[tourKey];
      const isParis = tour && tour.parisAvailable && getSelectedDeparture() === "paris";
      const runDays = (isParis && tour.parisRunDays && tour.parisRunDays.length) ? tour.parisRunDays : (RUN_DAYS[tourKey] || []);
      const closedDates = (availabilityCache[tourKey] && availabilityCache[tourKey].closed) || [];
      calMonthLabel.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;

      const firstOfMonth = new Date(viewYear, viewMonth, 1);
      const startOffset = firstOfMonth.getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      calGrid.innerHTML = "";

      for (let i = 0; i < startOffset; i++) {
        const empty = document.createElement("span");
        empty.className = "booking-calendar-day booking-calendar-day--empty";
        calGrid.appendChild(empty);
      }

      for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(viewYear, viewMonth, d);
        const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const earliest = new Date(today);
        earliest.setDate(earliest.getDate() + ((tour && tour.minNoticeDays) || 0));
        const isPast = date < earliest;
        const isClosedDate = closedDates.includes(iso);
        const onSchedule = (tour && tour.fixedDates && tour.fixedDates.length)
          ? tour.fixedDates.includes(iso)
          : runDays.includes(date.getDay()) || !!(tour && tour.extraDates.includes(iso));
        const available = onSchedule && !isPast && !isClosedDate;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = String(d);
        btn.className = "booking-calendar-day " + (available ? "booking-calendar-day--available" : "booking-calendar-day--unavailable");
        if (!available) btn.disabled = true;
        if (iso === selectedISO) btn.classList.add("booking-calendar-day--selected");
        let label = formatDisplay(date);
        if (!available) label += ", not available";
        btn.setAttribute("aria-label", label);

        if (available) {
          btn.addEventListener("click", () => {
            selectedISO = iso;
            dateInput.value = formatDisplay(date);
            dateInput.dataset.iso = iso;
            renderCalendar();
            updateSummary();
          });
        }

        calGrid.appendChild(btn);
      }

      calPrev.disabled = viewYear === today.getFullYear() && viewMonth === today.getMonth();
    };

    calPrev.addEventListener("click", () => {
      viewMonth -= 1;
      if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
      renderCalendar();
    });
    calNext.addEventListener("click", () => {
      viewMonth += 1;
      if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
      renderCalendar();
    });

    // Changing tour clears the selected date (a different tour may run
    // on different days) and re-renders against the new schedule.
    tourRadios.forEach((radio) => radio.addEventListener("change", () => {
      selectedISO = null;
      dateInput.value = "";
      delete dateInput.dataset.iso;
      fetchAvailability(getSelectedTour());
      showNextDeparture();
      renderCalendar();
      updateSummary();
    }));

    // Changing the departure city can change which days the tour runs
    // (e.g. Flanders Fields from Paris is Tuesdays only), so the
    // calendar needs to clear the selected date and re-render too.
    departureRadios.forEach((radio) => radio.addEventListener("change", () => {
      selectedISO = null;
      dateInput.value = "";
      delete dateInput.dataset.iso;
      renderCalendar();
      updateSummary();
    }));

    fetchAvailability(getSelectedTour());
    showNextDeparture();
    renderCalendar();
  } else if (dateInput && dateInput.type === "date") {
    // Appointment-booking page: the date has already been agreed by
    // email, so guests type it in directly rather than picking from an
    // availability calendar.
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dateInput.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    dateInput.addEventListener("change", () => {
      if (dateInput.value) {
        dateInput.dataset.iso = dateInput.value;
        dateInput.dataset.display = formatDisplay(new Date(`${dateInput.value}T00:00:00`));
      } else {
        delete dateInput.dataset.iso;
        delete dateInput.dataset.display;
      }
      updateSummary();
    });
  }

  // Step navigation (visual only — single-page form, steps are sections)
  const steps = bookingForm.querySelectorAll("[data-step]");
  const stepIndicators = document.querySelectorAll(".booking-step");
  const nextButtons = bookingForm.querySelectorAll("[data-step-next]");
  const backButtons = bookingForm.querySelectorAll("[data-step-back]");

  const showStep = (index) => {
    steps.forEach((step, i) => {
      step.style.display = i === index ? "" : "none";
    });
    stepIndicators.forEach((el, i) => {
      el.dataset.active = String(i === index);
    });
    window.scrollTo({ top: bookingForm.offsetTop - 120, behavior: "smooth" });
  };

  let currentStep = 0;
  if (steps.length) showStep(0);

  nextButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const currentFields = steps[currentStep]?.querySelectorAll("input, select, textarea");
      let valid = true;
      currentFields?.forEach((field) => {
        if (!field.checkValidity()) {
          valid = false;
        }
      });
      if (!valid) {
        steps[currentStep]?.querySelectorAll("input, select, textarea").forEach((f) => {
          if (!f.checkValidity()) f.reportValidity();
        });
        return;
      }
      currentStep = Math.min(currentStep + 1, steps.length - 1);
      showStep(currentStep);
    });
  });

  backButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentStep = Math.max(currentStep - 1, 0);
      showStep(currentStep);
    });
  });

  bookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!bookingForm.checkValidity()) {
      bookingForm.reportValidity();
      return;
    }
    const status = document.getElementById("bookingStatus");
    const submitBtn = bookingForm.querySelector('button[type="submit"]');
    const formData = new FormData(bookingForm);
    const lastNames = formData.getAll("travellerLast");
    const birthDates = formData.getAll("travellerBirth");
    const travellers = formData.getAll("travellerFirst").map((firstName, i) => ({ firstName, lastName: lastNames[i], birthDate: birthDates[i] }));

    if (submitBtn) submitBtn.disabled = true;
    if (status) {
      status.textContent = "Redirecting you to secure checkout...";
      status.dataset.visible = "true";
    }

    try {
      const response = await fetch("/.netlify/functions/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tourSlug: formData.get("tour"),
          preferredDate: dateInput?.dataset.display || formData.get("preferredDate"),
          preferredDateISO: dateInput?.dataset.iso || "",
          guests: formData.get("guests"),
          veterans: formData.get("veterans"),
          youth: formData.get("youth"),
          familyResearch: formData.get("familyResearch"),
          fullName: formData.get("fullName"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          age: formData.get("age"),
          country: formData.get("country"),
          province: formData.get("province"),
          departureCity: formData.get("departureCity"),
          notes: formData.get("notes"),
          travellers,
        }),
      });

      if (!response.ok) throw new Error(await response.text());
      const { url } = await response.json();
      if (!url) throw new Error("No checkout URL returned.");
      window.location.href = url;
    } catch (err) {
      console.error("Checkout error:", err);
      if (submitBtn) submitBtn.disabled = false;
      if (status) {
        status.textContent = "We couldn't start checkout just now. Please try again, or contact us directly and we'll take your booking by hand.";
        status.dataset.visible = "true";
      }
    }
  });
}

// ============================================================
// Contact form — submits to Netlify Forms (data-netlify="true"
// on the <form> tag is what registers it at build/deploy time).
// ============================================================
const contactForm = document.getElementById("contactForm");
if (contactForm) {
  // Pre-select tour from ?tour=slug when arriving from a tour detail page
  const contactTourSelect = document.getElementById("tourInterest");
  const preselectTour = new URLSearchParams(window.location.search).get("tour");
  if (contactTourSelect && preselectTour) {
    const match = Array.from(contactTourSelect.options).find((o) => o.value === preselectTour);
    if (match) contactTourSelect.value = preselectTour;
  }

  const encodeForm = (data) =>
    Object.keys(data)
      .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(data[key])}`)
      .join("&");

  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = document.getElementById("formStatus");
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const data = Object.fromEntries(new FormData(contactForm).entries());
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encodeForm(data),
      });
      if (!response.ok) throw new Error(`Form submission failed with status ${response.status}`);
      if (status) {
        status.textContent = "Thank you, your message has been sent. We'll reply within one business day.";
        status.dataset.visible = "true";
      }
      // Google Ads conversion "Contact form enquiry": only after Netlify accepts
      // the message, and not for bots that fill the hidden field. No customer
      // details are sent.
      if (typeof gtag === "function" && !data.botField) {
        gtag("event", "conversion", {
          send_to: "AW-18441015433/5GQjCPb0p9odEImhrtlE",
          value: 1.0,
          currency: "CAD",
        });
      }
      contactForm.reset();
    } catch (err) {
      console.error("Contact form submission error:", err);
      if (status) {
        status.textContent = "We couldn't send your message just now. Please try again, or email us directly.";
        status.dataset.visible = "true";
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// ============================================================
// Homepage email capture form — submits to Netlify Forms, same
// pattern as the contact form.
// ============================================================
const emailCaptureForm = document.getElementById("emailCaptureForm");
if (emailCaptureForm) {
  const encodeSignupForm = (data) =>
    Object.keys(data)
      .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(data[key])}`)
      .join("&");

  emailCaptureForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = document.getElementById("signupStatus");
    if (!emailCaptureForm.checkValidity()) {
      emailCaptureForm.reportValidity();
      return;
    }
    const submitBtn = emailCaptureForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const data = Object.fromEntries(new FormData(emailCaptureForm).entries());
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encodeSignupForm(data),
      });
      if (!response.ok) throw new Error(`Form submission failed with status ${response.status}`);
      if (status) {
        status.textContent = "Thank you, you're on the list.";
        status.dataset.visible = "true";
      }
      emailCaptureForm.reset();
    } catch (err) {
      console.error("Tour list signup error:", err);
      if (status) {
        status.textContent = "We couldn't sign you up just now. Please try again, or contact us directly.";
        status.dataset.visible = "true";
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// Hide dated banners once their booking deadline has passed
document.querySelectorAll("[data-hide-after]").forEach((el) => {
  if (new Date() > new Date(el.dataset.hideAfter + "T23:59:59")) el.hidden = true;
});
