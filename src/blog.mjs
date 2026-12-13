// Blog hub and post pages. Each post lives in src/posts/<slug>.mjs, generated
// from the approved draft. Newest post first in POSTS.
import { SITE, BRAND, AUDIT_URL, breadcrumbs, faqBlock, faqSchema, secHead, icon } from "./layout.mjs";
import whyCompetitorsCited from "./posts/why-competitors-get-cited-in-ai-answers.mjs";

const HOME = { name: "Home", url: "/" };
const BLOG = { name: "Blog", url: "/blog/" };

export const POSTS = [whyCompetitorsCited];

function postSchema(p) {
  return {
    "@type": "BlogPosting",
    "@id": SITE + p.path + "#article",
    headline: p.title,
    description: p.description,
    datePublished: p.date,
    dateModified: p.date,
    author: { "@id": SITE + "/#org" },
    publisher: { "@id": SITE + "/#org" },
    mainEntityOfPage: { "@id": SITE + p.path + "#page" },
    isPartOf: { "@id": SITE + "/blog/#blog" },
    image: SITE + "/assets/social-card.jpg",
    keywords: [p.keyword].concat(p.keywords ? p.keywords.split(",").map((k) => k.trim()) : []),
    articleSection: p.kicker,
    wordCount: p.words,
    inLanguage: "en",
  };
}

function postPage(p) {
  const body = p.body.replace("%%FAQ%%", faqBlock(p.faqs));
  return {
    path: p.path,
    og: "article",
    trail: [HOME, BLOG, { name: p.h1.split(":")[0], url: p.path }],
    title: p.title,
    description: p.description,
    schema: [postSchema(p), faqSchema(p.faqs)],
    body:
      '<div class="page-hero post-hero">' +
      breadcrumbs([HOME, BLOG, { name: p.h1.split(":")[0] }]) +
      '<div class="container"><div class="page-hero-inner">' +
      '<p class="kicker">' + p.kicker + "</p>" +
      "<h1>" + p.h1 + "</h1>" +
      '<p class="sub">' + p.summary + "</p>" +
      '<p class="post-meta">Published <time datetime="' + p.date + '">' + p.humanDate + "</time> by the " + BRAND + " team. " + p.mins + " min read.</p>" +
      "</div></div></div>" +
      '<section class="tight end-pad"><div class="container"><article class="prose post">' +
      body +
      "</article></div></section>",
  };
}

const hub = {
  path: "/blog/",
  trail: [HOME, BLOG],
  title: "Vivaan Marketing Blog on AI Search Visibility for B2B SaaS",
  description:
    "Practical guides that help B2B SaaS teams get their brand cited in ChatGPT and Google AI Overviews and close the citation gap with competitors",
  schema: [
    {
      "@type": "Blog",
      "@id": SITE + "/blog/#blog",
      name: BRAND + " Blog",
      url: SITE + "/blog/",
      publisher: { "@id": SITE + "/#org" },
      inLanguage: "en",
      blogPost: POSTS.map((p) => ({ "@id": SITE + p.path + "#article" })),
    },
  ],
  body:
    '<div class="page-hero">' +
    breadcrumbs([HOME, { name: "Blog" }]) +
    '<div class="container"><div class="page-hero-inner">' +
    '<p class="kicker">Blog</p>' +
    "<h1>Getting Cited When Buyers Ask AI</h1>" +
    '<p class="sub">Guides for B2B SaaS teams on how ChatGPT, Perplexity and Google AI Overviews choose which brands to name, and what to change so yours is one of them.</p>' +
    '<div class="cta-row"><a class="btn big" href="' + AUDIT_URL + '">Get Your Free Audit</a>' +
    '<a class="link-arrow" href="/services/">See all services</a></div>' +
    "</div></div></div>" +
    '<section class="tight end-pad"><div class="container">' +
    secHead("Latest", "Latest posts", "", true) +
    '<div class="cards">' +
    POSTS.map(
      (p) =>
        '<a class="card" href="' + p.path + '">' +
        '<span class="chip">' + icon("aeo") + "</span>" +
        "<h3>" + p.h1 + "</h3><p>" + p.summary + "</p>" +
        '<span class="go">' + p.humanDate + ", " + p.mins + " min read</span></a>"
    ).join("") +
    "</div></div></section>",
};

export const blogPages = [hub].concat(POSTS.map(postPage));
