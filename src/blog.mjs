// Blog posts. Each post is a plain object; blogPage() turns it into a page for build.mjs.
import { readdir } from "node:fs/promises";
import { SITE, BRAND, breadcrumbs, faqBlock, faqSchema } from "./layout.mjs";

const HOME = { name: "Home", url: "/" };
const BLOG = { name: "Blog", url: "/blog/" };

// Posts live one per file in src/posts/<slug>.mjs, each with `export default { ... }`.
// A post shows only when its publishAt time has passed (ISO time with offset,
// for example "2026-12-14T10:00:00+05:30"). Posts waiting to go live are kept on
// the `scheduled` branch, not here: see SCHEDULER.md.
const POSTS_DIR = new URL("./posts/", import.meta.url);
const loaded = [];
for (const f of (await readdir(POSTS_DIR).catch(() => [])).filter((f) => f.endsWith(".mjs")).sort()) {
  loaded.push((await import(new URL(f, POSTS_DIR).href)).default);
}
const NOW = Date.now();
export const POSTS = loaded
  .filter((p) => !p.publishAt || Date.parse(p.publishAt) <= NOW)
  .sort((a, b) => (b.publishAt || b.datePublished).localeCompare(a.publishAt || a.datePublished));

function postUrl(p) {
  return "/blog/" + p.slug + "/";
}

function imgUrl(p, file) {
  return "/assets/blog/" + p.slug + "/" + file;
}

function blogPage(p) {
  const path = postUrl(p);
  const trail = [HOME, BLOG, { name: p.title, url: path }];
  const article = {
    "@type": "BlogPosting",
    "@id": SITE + path + "#article",
    headline: p.title,
    description: p.description,
    image: SITE + imgUrl(p, p.image),
    datePublished: p.datePublished,
    dateModified: p.datePublished,
    author: { "@id": SITE + "/#org" },
    publisher: { "@id": SITE + "/#org" },
    mainEntityOfPage: { "@id": SITE + path + "#page" },
    isPartOf: { "@id": SITE + "/blog/#blog" },
    inLanguage: "en",
  };
  return {
    path,
    trail,
    title: p.title,
    description: p.description,
    og: "article",
    ogImage: SITE + imgUrl(p, p.image),
    ogImageAlt: p.imageAlt,
    ogImageType: "image/png",
    publishedTime: p.datePublished,
    schema: [article, faqSchema(p.faqs)],
    body:
      '<article class="post">' +
      '<div class="page-hero post-hero">' +
      breadcrumbs([HOME, BLOG, { name: p.title }]) +
      '<div class="container"><div class="page-hero-inner">' +
      '<p class="kicker">' + p.kicker + "</p>" +
      "<h1>" + p.h1 + "</h1>" +
      '<p class="post-meta">By ' + BRAND + ' <span aria-hidden="true">&middot;</span> <time datetime="' + p.datePublished + '">' + p.dateLabel + "</time>" +
      ' <span aria-hidden="true">&middot;</span> ' + p.readMinutes + " min read</p>" +
      "</div></div></div>" +
      '<div class="container"><div class="prose post-body">' +
      '<figure class="post-fig post-featured"><img src="' + imgUrl(p, p.image) + '" alt="' + p.imageAlt + '" width="1200" height="630" fetchpriority="high" decoding="async"></figure>' +
      p.intro +
      p.bodyBeforeFaq +
      "<h2>Frequently Asked Questions</h2>" +
      faqBlock(p.faqs) +
      p.bodyAfterFaq +
      "</div></div>" +
      "</article>",
  };
}

function blogHub(posts) {
  return {
    path: "/blog/",
    trail: [HOME, BLOG],
    title: "Blog | AI Search Visibility and B2B SaaS Marketing",
    description:
      "Practical guides on AI search visibility, answer engine optimization and B2B SaaS SEO, written for marketing teams that want to be named in AI answers.",
    schema: [
      {
        "@type": "Blog",
        "@id": SITE + "/blog/#blog",
        name: BRAND + " Blog",
        url: SITE + "/blog/",
        publisher: { "@id": SITE + "/#org" },
        blogPost: posts.map((p) => ({ "@id": SITE + postUrl(p) + "#article" })),
        inLanguage: "en",
      },
    ],
    body:
      '<div class="page-hero">' +
      breadcrumbs([HOME, { name: "Blog" }]) +
      '<div class="container"><div class="page-hero-inner">' +
      '<p class="kicker">Blog</p>' +
      "<h1>Guides for the AI answer era</h1>" +
      '<p class="sub">How B2B SaaS teams get named when buyers ask ChatGPT, Perplexity and Google AI Overviews about their category.</p>' +
      "</div></div></div>" +
      '<section class="tight"><div class="container"><div class="post-list">' +
      posts
        .map(
          (p) =>
            '<a class="post-card" href="' + postUrl(p) + '">' +
            '<img src="' + imgUrl(p, p.image) + '" alt="' + p.imageAlt + '" width="1200" height="630" loading="lazy" decoding="async">' +
            '<span class="post-card-text"><span class="kicker">' + p.kicker + "</span>" +
            "<h2>" + p.title + "</h2><p>" + p.excerpt + "</p>" +
            '<span class="post-meta"><time datetime="' + p.datePublished + '">' + p.dateLabel + "</time> &middot; " + p.readMinutes + " min read</span></span></a>"
        )
        .join("") +
      "</div></div></section>",
  };
}

export const blogPages = POSTS.length ? [blogHub(POSTS), ...POSTS.map(blogPage)] : [];
export const blogPosts = POSTS.map((p) => ({ url: SITE + postUrl(p), title: p.title, description: p.description }));
