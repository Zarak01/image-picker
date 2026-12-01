export default async function handler(req, res) {
  const { type = "search", query, page = "1" } = req.query;

  const endpoint = type === "random"
    ? "https://api.unsplash.com/photos/random"
    : "https://api.unsplash.com/search/photos";

  const url = new URL(endpoint);

  const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;

  if (type === "random") {
    url.searchParams.set("count", "12");
    url.searchParams.set("query", query || "nature,food,travel");
  } else {
    if (!query) {
      return res.status(400).json({ error: "Query required" });
    }

    url.searchParams.set("query", query);
    url.searchParams.set("page", page);
    url.searchParams.set("per_page", "12");
  }

  try {
    if (!UNSPLASH_ACCESS_KEY) {
    return res.status(500).json({ error: "API not configured" });
    }

    const response = await fetch(url, {
      headers: {
        Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`
      }
    });

    const data = await response.json();

    res.status(response.status).json(data);
  } catch (error) {
    res.status(500).json({ error: "Unable to fetch images" });
  }
}
