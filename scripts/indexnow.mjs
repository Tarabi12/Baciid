// Tells Bing (and the other IndexNow engines: Yandex, Seznam, Naver) which pages
// exist, so they index baciid.com without a Bing Webmaster account.
// Run after a deploy:  node scripts/indexnow.mjs
// The key file public/<KEY>.txt proves we own the site.
const KEY = "9122c20a258b2ca7d95a624bd40abcee";
const SITE = process.env.SITE_URL || "https://baciid.com";

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (urlList.length === 0) throw new Error("No URLs found in the sitemap");

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList,
  }),
});
console.log(`IndexNow: sent ${urlList.length} URLs, response ${res.status} ${res.statusText}`);
