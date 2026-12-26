const { bookingsStore, isClosed, isTakenByPartner } = require("./lib/bookings");
const tours = require("../../src/_data/tours.js");

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const tourSlug = event.queryStringParameters && event.queryStringParameters.tourSlug;
  if (!tourSlug) {
    return { statusCode: 400, body: "Missing tourSlug." };
  }

  try {
    const store = bookingsStore();
    const closed = new Set();
    const collect = async (slug, isUnavailable) => {
      const { blobs } = await store.list({ prefix: `${slug}__` });
      for (const { key } of blobs) {
        const record = await store.get(key, { type: "json" });
        if (isUnavailable(record)) closed.add(key.slice(slug.length + 2));
      }
    };
    await collect(tourSlug, isClosed);
    const tour = tours.find((t) => t.slug === tourSlug);
    if (tour && tour.sharesDatesWith) await collect(tour.sharesDatesWith, isTakenByPartner);

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      body: JSON.stringify({ closed: [...closed].sort() }),
    };
  } catch (err) {
    console.error("get-availability error:", err);
    return { statusCode: 500, body: "Could not load availability." };
  }
};
