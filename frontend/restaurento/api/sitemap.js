const SITE_URL = "https://restaurento.mithulmj.online";
const DEFAULT_API_BASE_URL = "https://api.restaurento.mithulmj.online/api/v1";

const escapeXml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const formatDateIso = (dateInput) => {
  if (!dateInput) return new Date().toISOString().split("T")[0];
  const parsed = new Date(dateInput);
  return Number.isNaN(parsed.getTime())
    ? new Date().toISOString().split("T")[0]
    : parsed.toISOString().split("T")[0];
};

const fetchPublicRestaurants = async (apiBaseUrl) => {
  const collected = [];
  const maxPages = 5;

  for (let page = 1; page <= maxPages; page++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    try {
      const response = await fetch(
        `${apiBaseUrl.replace(/\/$/, "")}/dashboard?page=${page}&limit=100`,
        { signal: controller.signal }
      );
      clearTimeout(timeout);

      if (!response.ok) break;
      const data = await response.json();
      const restaurants = Array.isArray(data?.restaurants) ? data.restaurants : [];
      collected.push(...restaurants);

      if (!data?.pagination?.hasNextPage) break;
    } catch {
      clearTimeout(timeout);
      break;
    }
  }

  return collected;
};

export default async function handler(req, res) {
  const today = new Date().toISOString().split("T")[0];
  const apiBaseUrl = process.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;

  const urls = [
    { loc: `${SITE_URL}/`, lastmod: today, changefreq: "daily", priority: "1.0" },
    { loc: `${SITE_URL}/landing`, lastmod: today, changefreq: "weekly", priority: "0.9" },
  ];

  const restaurants = await fetchPublicRestaurants(apiBaseUrl);
  const seenIds = new Set();

  for (const restaurant of restaurants) {
    const id = restaurant?._id ? String(restaurant._id) : "";
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);

    urls.push({
      loc: `${SITE_URL}/restaurants/${encodeURIComponent(id)}`,
      lastmod: formatDateIso(restaurant.updatedAt),
      changefreq: "daily",
      priority: "0.8",
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${escapeXml(entry.changefreq)}</changefreq>
    <priority>${escapeXml(entry.priority)}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400"
  );
  return res.status(200).send(xml);
}
