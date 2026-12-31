const Stripe = require("stripe");
const tours = require("../../src/_data/tours.js");
const { bookingsStore, getRecord, isClosed, isTakenByPartner } = require("./lib/bookings");

const { priceBooking, discountLabel } = require("./lib/pricing");
const { parseTravellers, travellersToMetadata } = require("./lib/travellers");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return { statusCode: 500, body: "Stripe is not configured on this site yet." };
  }

  let data;
  try {
    data = JSON.parse(event.body || "{}");
  } catch (err) {
    return { statusCode: 400, body: "Invalid request body." };
  }

  const tour = tours.find((t) => t.slug === data.tourSlug);
  if (!tour || (tour.bookingMethod === "email" && !tour.appointmentOnly)) {
    return { statusCode: 400, body: "This tour isn't available for online booking." };
  }

  const guests = Math.max(1, parseInt(data.guests, 10) || 1);
  const fullName = (data.fullName || "").trim();
  const email = (data.email || "").trim();
  const isIsoDate = /^\d{4}-\d{2}-\d{2}$/.test(data.preferredDateISO || "");
  if (!fullName || !email || !data.preferredDate || !isIsoDate) {
    return { statusCode: 400, body: "Missing required booking details." };
  }

  try {
    const store = bookingsStore();
    const record = await getRecord(store, tour.slug, data.preferredDateISO);
    const partner = tour.sharesDatesWith ? await getRecord(store, tour.sharesDatesWith, data.preferredDateISO) : null;
    if (isClosed(record) || isTakenByPartner(partner)) {
      return { statusCode: 409, body: "This date isn't available. Please choose another date." };
    }
  } catch (err) {
    console.error("Availability check error:", err);
    return { statusCode: 500, body: "Could not check availability. Please try again." };
  }

  // Departure city is never trusted verbatim from the client — Paris only
  // applies when the tour actually offers it, and only Paris/Arras are
  // valid values; anything else falls back to the tour's default city.
  const departureCity = (data.departureCity === "Paris" && tour.parisAvailable) ? "Paris" : (tour.departureCity || "Arras");
  const isParis = departureCity === "Paris";

  // Paris departures include train tickets, which are bought by name.
  const travellers = isParis ? parseTravellers(data.travellers, guests) : [];
  if (!travellers) {
    return { statusCode: 400, body: "Please give the name and date of birth of every traveller for the train tickets." };
  }

  const parsedDate = new Date(`${data.preferredDateISO}T00:00:00`);
  if (isNaN(parsedDate)) {
    return { statusCode: 400, body: "Invalid preferred date." };
  }

  // Guard the run-day restriction server-side too — the calendar UI
  // already prevents picking an unavailable date, but this is the only
  // place that can't be bypassed by a direct API call (e.g. Flanders
  // Fields from Paris only runs Tuesdays).
  if (Array.isArray(tour.fixedDates) && tour.fixedDates.length && !tour.fixedDates.includes(data.preferredDateISO)) {
    return { statusCode: 400, body: "This tour only runs on its scheduled departure date." };
  }
  const effectiveRunDays = (isParis && tour.parisRunDays && tour.parisRunDays.length) ? tour.parisRunDays : tour.runDays;
  const isFixedDate = Array.isArray(tour.fixedDates) && tour.fixedDates.length > 0;
  // One-off dates opened outside the weekly schedule.
  const isExtraDate = Array.isArray(tour.extraDates) && tour.extraDates.includes(data.preferredDateISO);
  if (!isFixedDate && !isExtraDate && effectiveRunDays && effectiveRunDays.length && !effectiveRunDays.includes(parsedDate.getDay())) {
    return { statusCode: 400, body: "This tour doesn't run on the selected date for this departure city." };
  }

  const price = priceBooking({ tour, isParis, guests, veterans: data.veterans, youth: data.youth });
  if (!price) {
    return { statusCode: 400, body: "There are more discounts than guests on this booking." };
  }
  const { subtotal } = price;
  const discountNote = price.discount ? ` · 10% off for ${discountLabel(price.veterans, price.youth)}` : "";

  // Tours departing within 21 days must be paid in full — there's no
  // time left to collect a balance payment before departure.
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysUntilTour = Math.round((parsedDate - today) / 86400000);
  if (tour.minNoticeDays && daysUntilTour < tour.minNoticeDays) {
    return { statusCode: 400, body: `This tour needs at least ${tour.minNoticeDays} days' notice. Please choose a later date or contact us.` };
  }
  const fullPaymentRequired = daysUntilTour < 21;
  const deposit = fullPaymentRequired ? subtotal : Math.round(subtotal * 0.3);

  const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
  const siteUrl = process.env.URL || "https://heroesandheritagetours.ca";

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      payment_method_types: ["card"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "cad",
            unit_amount: deposit * 100,
            product_data: {
              name: `${tour.name}: ${fullPaymentRequired ? "full payment" : "30% deposit"}`,
              description: `${guests} guest${guests > 1 ? "s" : ""} · Departs ${departureCity} · Preferred date: ${data.preferredDate}${discountNote}`,
            },
          },
        },
      ],
      metadata: {
        tourSlug: tour.slug,
        tourName: tour.name,
        guests: String(guests),
        preferredDate: data.preferredDate,
        preferredDateISO: data.preferredDateISO,
        departureCity,
        fullName,
        email,
        phone: data.phone || "",
        age: data.age || "",
        country: data.country || "",
        province: data.province || "",
        familyResearch: (data.familyResearch || "").slice(0, 400),
        notes: (data.notes || "").slice(0, 400),
        fullPriceCad: String(price.fullPrice),
        discountCad: String(price.discount),
        veterans: String(price.veterans),
        youth: String(price.youth),
        subtotalCad: String(subtotal),
        depositCad: String(deposit),
        fullPaymentRequired: String(fullPaymentRequired),
        ...travellersToMetadata(travellers),
      },
      // Session metadata above doesn't automatically appear on the
      // resulting Payment — Stripe's Payments list and payment detail
      // page read from the PaymentIntent instead, so the same summary
      // is set here too, including a description that shows directly
      // in the Payments list without needing to click in.
      payment_intent_data: {
        description: `${tour.name} · Departs ${departureCity} · ${guests} guest${guests > 1 ? "s" : ""} · ${data.preferredDate}`,
        metadata: {
          tourSlug: tour.slug,
          tourName: tour.name,
          guests: String(guests),
          preferredDate: data.preferredDate,
          departureCity,
          fullName,
          email,
          phone: data.phone || "",
        },
      },
      success_url: `${siteUrl}/booking-confirmed.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/${isParis ? "book-paris.html" : "booking/"}?canceled=true&tour=${encodeURIComponent(tour.slug)}`,
    });

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: session.url }),
    };
  } catch (err) {
    console.error("Stripe Checkout Session error:", err);
    return { statusCode: 502, body: "Could not start checkout. Please try again or contact us directly." };
  }
};
