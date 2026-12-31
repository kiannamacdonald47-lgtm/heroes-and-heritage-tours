const currentTours = require("../../../src/_data/tours.js");
const retiredTours = require("./retired-tours.js");

const { discountLabel } = require("./pricing");
const { travellersFromMetadata } = require("./travellers");

const tours = [...currentTours, ...retiredTours];

const BUSINESS_EMAIL = "Bookings@heroesandheritagetours.ca";
const FROM_ADDRESS = "Heroes and Heritage Tours <bookings@heroesandheritagetours.ca>";
const SITE_URL = "https://heroesandheritagetours.ca";
const BALANCE_DUE_DAYS_BEFORE_TOUR = 21;

const PARIS_TRAIN_INSTRUCTIONS = "Please arrive at Paris Gare du Nord for the morning TGV train to Arras. Once you arrive at Arras, proceed to the main entrance of the train station, where your battlefield guide will meet you.";
const FALLBACK_MEETING_POINT = "We will confirm your meeting point and departure time by email before your tour. If you have any questions in the meantime, just reply to this email.";

const escapeHtml = (value) =>
  String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// The meeting point and extra note come from each tour in the CMS. Only
// tours that offer a Paris departure get the Paris train instructions
// instead, when the guest chose Paris.
function meetingInstructions(record) {
  const tour = tours.find((t) => t.slug === record.tourSlug) || {};
  const isParisDeparture = tour.parisAvailable && record.departureCity === "Paris";
  const point = isParisDeparture ? (tour.parisMeetingPoint || PARIS_TRAIN_INSTRUCTIONS) : (tour.meetingPoint || FALLBACK_MEETING_POINT);
  return [point, tour.partnerNote, tour.emailNote].filter(Boolean).join(" ");
}

const money = (value) => `$${Number(value || 0).toLocaleString("en-CA")} CAD`;

const row = (label, value) =>
  `<tr><td style="padding: 6px 0; color: #56503F; vertical-align: top;">${escapeHtml(label)}</td><td style="padding: 6px 0; font-weight: bold; text-align: right;">${escapeHtml(value)}</td></tr>`;

function balanceDueDate(tourDateISO) {
  const due = new Date(`${tourDateISO}T00:00:00`);
  due.setDate(due.getDate() - BALANCE_DUE_DAYS_BEFORE_TOUR);
  return due.toLocaleDateString("en-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

// Built from the Stripe Checkout metadata of a completed booking, plus
// the CMS-managed tour content for duration and inclusions.
function bookingConfirmationEmail(metadata) {
  const tour = tours.find((t) => t.slug === metadata.tourSlug) || {};
  const tourName = metadata.tourName || tour.name || "Your tour";
  const paidInFull = metadata.fullPaymentRequired === "true";
  const subtotal = parseInt(metadata.subtotalCad, 10) || 0;
  const paid = parseInt(metadata.depositCad, 10) || 0;
  const discount = parseInt(metadata.discountCad, 10) || 0;

  const details = [
    row("Tour", tourName),
    row("Date", metadata.preferredDate),
    row("Departs from", metadata.departureCity || tour.departureCity || "Arras"),
    tour.duration ? row("Duration", tour.duration) : "",
    row("Guests", metadata.guests),
    discount ? row("Full price", money(metadata.fullPriceCad)) : "",
    discount ? row(`10% discount (${discountLabel(metadata.veterans, metadata.youth)})`, `-${money(discount)}`) : "",
    row("Tour total", money(subtotal)),
    row("Paid today", money(paid)),
    paidInFull ? "" : row("Balance remaining", money(Math.max(0, subtotal - paid))),
    paidInFull ? "" : row("Balance due by", balanceDueDate(metadata.preferredDateISO)),
  ].join("");

  const inclusions = (tour.inclusions || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("");

  // Names only: dates of birth are left out of email to guests.
  const travellers = travellersFromMetadata(metadata).map((t) => `<li>${escapeHtml(t.name)}</li>`).join("");

  const html = `<div style="font-family: -apple-system, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #211C15; line-height: 1.6;">
    <h1 style="font-size: 20px; color: #8A1C24; margin-bottom: 16px;">Thank you for your booking</h1>
    <p>Hi ${escapeHtml(metadata.fullName)},</p>
    <p>We have received your payment and your booking details are below.</p>
    <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">${details}</table>
    <h2 style="font-size: 16px; margin-bottom: 8px;">Meeting details</h2>
    <p style="background: #F4EEE1; border-left: 3px solid #8A1C24; padding: 14px 18px; font-weight: 600;">${escapeHtml(meetingInstructions(metadata))}</p>
    ${travellers ? `<h2 style="font-size: 16px; margin-bottom: 8px;">Names for your train tickets</h2><ul style="padding-left: 20px;">${travellers}</ul><p>Please check these match each traveller's passport or ID. If anything needs correcting, just reply to this email.</p>` : ""}
    ${inclusions ? `<h2 style="font-size: 16px; margin-bottom: 8px;">What's included</h2><ul style="padding-left: 20px;">${inclusions}</ul>` : ""}
    ${paidInFull ? "" : "<p>We will email you a secure link to pay your balance before it is due.</p>"}
    <p><a href="${SITE_URL}/tours/${encodeURIComponent(metadata.tourSlug)}" style="color: #8A1C24;">View the full tour itinerary</a><br>
    <a href="${SITE_URL}/terms.html" style="color: #8A1C24;">Terms and cancellation policy</a></p>
    <p>If you have any questions, just reply to this email.</p>
    <p>Thank you,<br>Heroes and Heritage Tours</p>
  </div>`;

  return {
    from: FROM_ADDRESS,
    to: metadata.email,
    cc: BUSINESS_EMAIL,
    subject: `Booking confirmation: ${tourName}`,
    html,
  };
}

// Resend reports most failures in the returned object rather than by
// throwing, so turn those into real errors the caller can log.
async function sendEmail(resend, message, options) {
  const { error } = await resend.emails.send(message, options);
  if (error) throw new Error(`Resend: ${error.message || error.name}`);
}

module.exports = {
  BUSINESS_EMAIL,
  FROM_ADDRESS,
  meetingInstructions,
  bookingConfirmationEmail,
  sendEmail,
};
