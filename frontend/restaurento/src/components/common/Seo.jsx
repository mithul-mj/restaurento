import { useEffect } from "react";

const DEFAULT_IMAGE = "https://restaurento.mithulmj.online/log.png";

const upsertMeta = (attrName, attrValue, content) => {
  const existing = Array.from(
    document.head.querySelectorAll(`meta[${attrName}="${attrValue}"]`)
  );

  if (content === null || content === undefined) {
    existing.forEach((node) => node.remove());
    return;
  }

  const target = existing[0] || document.createElement("meta");
  target.setAttribute(attrName, attrValue);
  target.setAttribute("content", String(content));
  if (!existing[0]) {
    document.head.appendChild(target);
  }
  existing.slice(1).forEach((dup) => dup.remove());
};

const upsertCanonical = (url) => {
  const existing = Array.from(
    document.head.querySelectorAll('link[rel="canonical"]')
  );

  if (!url) {
    existing.forEach((node) => node.remove());
    return;
  }

  const target = existing[0] || document.createElement("link");
  target.setAttribute("rel", "canonical");
  target.setAttribute("href", url);
  if (!existing[0]) {
    document.head.appendChild(target);
  }
  existing.slice(1).forEach((dup) => dup.remove());
};

/**
 * Direct document.head manager for per-route metadata, canonical URLs, and JSON-LD.
 * Updates existing static head tags in place to avoid React 19 duplicate-tag hoisting.
 */
const Seo = ({
  title,
  description,
  canonical,
  robots = "index, follow",
  ogUrl,
  ogTitle,
  ogDescription,
  ogImage = DEFAULT_IMAGE,
  twitterTitle,
  twitterDescription,
  twitterImage,
  jsonLd = null,
}) => {
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    if (title) {
      document.title = title;
    }

    const titles = Array.from(document.head.querySelectorAll("title"));
    if (titles.length > 1) {
      titles.slice(1).forEach((dup) => dup.remove());
    }

    if (description !== undefined) {
      upsertMeta("name", "description", description);
    }
    upsertMeta("name", "robots", robots);

    if (canonical !== undefined) {
      upsertCanonical(canonical);
    }

    const resolvedUrl = ogUrl || canonical;
    if (resolvedUrl) {
      upsertMeta("property", "og:url", resolvedUrl);
      upsertMeta("name", "twitter:url", resolvedUrl);
    }

    if (ogTitle || title) {
      upsertMeta("property", "og:title", ogTitle || title);
      upsertMeta("name", "twitter:title", twitterTitle || ogTitle || title);
    }

    if (ogDescription || description) {
      upsertMeta("property", "og:description", ogDescription || description);
      upsertMeta(
        "name",
        "twitter:description",
        twitterDescription || ogDescription || description
      );
    }

    const resolvedImage = twitterImage || ogImage;
    if (ogImage) {
      upsertMeta("property", "og:image", ogImage);
    }
    if (resolvedImage) {
      upsertMeta("name", "twitter:image", resolvedImage);
    }
  }, [
    title,
    description,
    canonical,
    robots,
    ogUrl,
    ogTitle,
    ogDescription,
    ogImage,
    twitterTitle,
    twitterDescription,
    twitterImage,
  ]);

  useEffect(() => {
    const existingJsonLd = document.head.querySelectorAll(
      'script[type="application/ld+json"][data-seo-jsonld="true"]'
    );
    existingJsonLd.forEach((node) => node.remove());

    if (!jsonLdString) return undefined;

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-seo-jsonld", "true");
    script.textContent = jsonLdString;
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [jsonLdString]);

  return null;
};

export default Seo;
