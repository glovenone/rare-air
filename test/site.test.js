import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { googleAdsenseClient } from "../src/site-config.js";
import { locales, localizedPath, resolveLocale } from "../public/locales.js";

test("published search pages have consistent metadata and working local links", async () => {
  const sitemap = await readFile("public/sitemap.xml", "utf8");
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]));
  assert.equal(urls.length, locales.length * 11);
  assert.equal(new Set(urls.map(String)).size, urls.length);
  const titles = new Set();
  const descriptions = new Set();

  for (const url of urls) {
    const html = (await readFile(resolve("public", `.${url.pathname}`, "index.html"), "utf8")).replaceAll("\r\n", "\n");
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    const description = html.match(/name="description"\s+content="([^"]+)"/)?.[1];
    assert.ok(title && !titles.has(title), `Unique title for ${url}`);
    assert.ok(description && !descriptions.has(description), `Unique description for ${url}`);
    titles.add(title);
    descriptions.add(description);
    const language = resolveLocale(url.pathname.split("/")[1]);
    assert.ok(html.includes(`<html lang="${language.tag}" dir="${language.direction}">`));
    const basePath = localizedPath(url.pathname, "en");
    for (const locale of locales) {
      assert.ok(html.includes(`hreflang="${locale.tag}" href="${url.origin}${localizedPath(basePath, locale.code)}"`));
    }
    assert.equal([...html.matchAll(/hreflang="/g)].length, locales.length + 1, `All languages and x-default for ${url}`);
    assert.doesNotMatch(html, /hreflang="(?:hi|bn|ur)"/);
    assert.ok(html.includes(`rel="canonical" href="${url}"`) ||
      html.includes(`rel="canonical"\n      href="${url}"`), `Canonical for ${url}`);
    assert.match(html, /name="twitter:card" content="summary_large_image"/);
    assert.ok(html.includes(`${url.origin}/art/flight-preview.jpg`));
    assert.equal(
      html.split(`<meta name="google-adsense-account" content="${googleAdsenseClient}">`).length - 1,
      1,
      `One AdSense verification tag for ${url}`,
    );
    assert.doesNotMatch(html, /<script\b[^>]*src=["'][^"']*(?:googlesyndication|doubleclick)/i);
    assert.doesNotMatch(html, /<ins\b[^>]*class=["'][^"']*adsbygoogle/i);

    for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const data = JSON.parse(match[1]);
      assert.equal(data["@context"], "https://schema.org");
    }
    const mode = {"/english-vocabulary/":"english", "/multiplayer-trivia/":"multiplayer", "/games-like-krillion/":"practice"}[basePath];
    if (mode) assert.ok(html.includes('href="' + localizedPath("/", language.code) + "#" + mode + '"'), basePath);
    if (basePath === "/krillion-unlimited/") {
      const target = localizedPath("/", language.code) + "#practice";
      assert.ok(html.includes('class="guide-cta" href="' + target + '"'), target);
    }
    if (basePath !== "/") {
      assert.equal([...html.matchAll(/<h1[ >]/g)].length, 1, `Guide heading for ${url}`);
    }
    for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
      const path = new URL(href, url).pathname;
      const target = path.endsWith("/") ? `${path}index.html` : path;
      assert.ok((await stat(resolve("public", `.${target}`))).isFile(), `Local resource ${href} on ${url}`);
    }
  }
  assert.ok((await stat("public/art/flight-preview.jpg")).size < 100_000);
  assert.equal(
    (await readFile("public/ads.txt", "utf8")).replaceAll("\r\n", "\n"),
    `google.com, ${googleAdsenseClient.slice(3)}, DIRECT, f08c47fec0942fa0\n`,
  );
});
