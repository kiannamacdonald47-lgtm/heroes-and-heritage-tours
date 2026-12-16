// TEMPORARY: sends one sample booking confirmation, then gets deleted.
// Only the two addresses matching these hashes can receive it, and the
// idempotency key stops repeat calls from sending again.
const crypto = require("crypto");
const { Resend } = require("resend");
const { bookingConfirmationEmail, sendEmail } = require("./lib/emails");

const ALLOWED = [
  "e73e09ecbbb8ec031f7e42e11b8bfa4c01564852621e6c0e83eed98e2c2d7843",
  "9fc5390be20aef9fc2eea0c486ed92e77086fc992e4b3eee07937a19a0ebf6dd",
];
const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");

exports.handler = async (event) => {
  const to = String((event.queryStringParameters || {}).to || "").toLowerCase();
  const index = ALLOWED.indexOf(hash(to));
  if (event.httpMethod !== "POST" || index === -1) return { statusCode: 404, body: "Not found" };

  const message = bookingConfirmationEmail({
    tourSlug: "vimy-110-day-tour",
    tourName: "Vimy 110 Anniversary Day Tour",
    guests: "2",
    preferredDate: "Friday, April 9, 2027",
    preferredDateISO: "2027-04-09",
    departureCity: "Arras",
    fullName: "Test Guest",
    email: to,
    subtotalCad: "498",
    depositCad: "149",
    fullPaymentRequired: "false",
  });
  delete message.cc;
  message.subject = `[TEST] ${message.subject}`;
  message.html = `<p style="text-align: center; font-family: sans-serif; font-weight: bold;">This is a test. No booking or payment was made.</p>${message.html}`;

  try {
    await sendEmail(new Resend(process.env.RESEND_API_KEY), message, { idempotencyKey: `test-confirmation-${index}` });
    return { statusCode: 200, body: "Sent" };
  } catch (err) {
    console.error("Test confirmation failed:", err);
    return { statusCode: 502, body: err.message };
  }
};
