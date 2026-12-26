// Booking price rules, worked out on the server so the amount charged
// never depends on what the browser sends. js/main.js shows the same
// sums in the booking summary: change both together.
const PARIS_SURCHARGE_CAD = 100;
const DISCOUNT_PERCENT = 10; // Canadian Armed Forces veterans, and youth 16 and under

const toCount = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : 0;
};

// Returns null when more discounts are claimed than there are guests.
// Each guest can only have one discount. Amounts are whole dollars, with
// the discount rounded up so nobody gets less than the full 10%.
function priceBooking({ tour, isParis, guests, veterans, youth }) {
  const veteranCount = toCount(veterans);
  const youthCount = toCount(youth);
  if (veteranCount + youthCount > guests) return null;
  const perPerson = tour.price + (isParis ? (tour.parisSurcharge || PARIS_SURCHARGE_CAD) : 0);
  const fullPrice = perPerson * guests;
  const discount = Math.ceil((perPerson * (veteranCount + youthCount) * DISCOUNT_PERCENT) / 100);
  return { perPerson, fullPrice, discount, subtotal: fullPrice - discount, veterans: veteranCount, youth: youthCount };
}

function discountLabel(veterans, youth) {
  const v = toCount(veterans);
  const y = toCount(youth);
  return [v ? `${v} veteran${v > 1 ? "s" : ""}` : "", y ? `${y} youth` : ""].filter(Boolean).join(", ");
}

module.exports = { priceBooking, discountLabel };
