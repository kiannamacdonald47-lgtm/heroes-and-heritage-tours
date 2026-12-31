// Names and dates of birth for everyone on a Paris departure, needed to
// buy the train tickets. Stripe allows 50 metadata keys per payment and
// each traveller takes one, which is what sets the limit. js/main.js and
// the guests field in src/book-paris.njk use the same number.
const MAX_TRAVELLERS = 25;

const clean = (value) => String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, 80);

function isBirthDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !isNaN(date) && date.toISOString().slice(0, 10) === value && value >= "1900-01-01" && date <= new Date();
}

// Returns null unless there is one complete entry for every guest.
function parseTravellers(list, guests) {
  if (!Array.isArray(list) || list.length !== guests || guests > MAX_TRAVELLERS) return null;
  const travellers = list.map((t) => ({
    firstName: clean(t && t.firstName),
    lastName: clean(t && t.lastName),
    birthDate: t && t.birthDate,
  }));
  return travellers.every((t) => t.firstName && t.lastName && isBirthDate(t.birthDate)) ? travellers : null;
}

// One key per traveller, readable as is in the Stripe dashboard.
function travellersToMetadata(travellers) {
  return Object.fromEntries(
    travellers.map((t, i) => [`traveller${i + 1}`, `${t.firstName} ${t.lastName} | born ${t.birthDate}`])
  );
}

function travellersFromMetadata(metadata) {
  const travellers = [];
  for (let i = 1; metadata[`traveller${i}`]; i++) {
    const [name, birthDate = ""] = metadata[`traveller${i}`].split(" | born ");
    travellers.push({ name, birthDate });
  }
  return travellers;
}

module.exports = { MAX_TRAVELLERS, parseTravellers, travellersToMetadata, travellersFromMetadata };
