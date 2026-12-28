// TEMPORARY: sends one sample booking confirmation to the business inbox,
// then gets deleted. The recipient is fixed, and the idempotency key
// stops repeat calls from sending again.
const { Resend } = require("resend");
const { BUSINESS_EMAIL, bookingConfirmationEmail, sendEmail } = require("./lib/emails");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 404, body: "Not found" };

  const message = bookingConfirmationEmail({
    tourSlug: "vimy-to-victory",
    guests: "2",
    preferredDate: "Tuesday, September 28, 2027",
    preferredDateISO: "2027-09-28",
    departureCity: "Paris",
    fullName: "Test Guest",
    email: BUSINESS_EMAIL,
    subtotalCad: "800",
    depositCad: "240",
    fullPaymentRequired: "false",
  });
  delete message.cc;
  message.subject = `[TEST] ${message.subject}`;
  message.html = `<p style="text-align: center; font-family: sans-serif; font-weight: bold;">This is a test. No booking or payment was made.</p>${message.html}`;

  try {
    await sendEmail(new Resend(process.env.RESEND_API_KEY), message, { idempotencyKey: "test-confirmation-2026-12-28" });
    return { statusCode: 200, body: "Sent" };
  } catch (err) {
    console.error("Test confirmation failed:", err);
    return { statusCode: 502, body: err.message };
  }
};
