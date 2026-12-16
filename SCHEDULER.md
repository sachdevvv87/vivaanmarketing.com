# Scheduling blog posts

Posts can be set to go live at a set time without anyone at a laptop.

## How it works

- Posts waiting to go live sit on the `scheduled` branch, in `queue/<slug>/`.
  GitHub Pages serves only `master`, so nothing in the queue is on the site.
- Every 30 minutes, `.github/workflows/publish-scheduled.yml` checks the queue.
  For each post whose `publishAt` time has passed, it copies the post into
  `master`, runs `node build.mjs` and `node validate.mjs`, pushes, and removes
  the post from the queue. If a check fails, nothing is pushed and GitHub
  emails the repo owner.
- GitHub can start a scheduled run some minutes late. To publish what is due
  right away, open Actions, pick "Publish scheduled posts" and press Run workflow.

## Queue a post

On the `scheduled` branch, add a folder `queue/<slug>/` with:

```
queue/<slug>/publish.json
queue/<slug>/site/src/posts/<slug>.mjs
queue/<slug>/site/assets/blog/<slug>/featured.png   (and any inside images)
```

`publish.json`:

```json
{ "publishAt": "2026-12-14T10:00:00+05:30", "title": "Post title" }
```

A time with no offset is read as India time. The post file is a module with
`export default { slug, title, h1, description, excerpt, kicker, datePublished,
dateLabel, readMinutes, image, imageAlt, intro, bodyBeforeFaq, bodyAfterFaq, faqs }`,
the same fields `src/blog.mjs` reads. The first live post also turns on the
/blog/ page and the Blog link in the menu.

- Move a post: edit `publishAt` in its `publish.json`.
- Cancel a post: delete its folder from the queue.
- The queue will not overwrite a file already on the site unless
  `publish.json` has `"replace": true`.

## Keep in mind

- This repo is public, so anyone who looks at the `scheduled` branch on GitHub
  can read a queued post before it goes live.
- GitHub turns off scheduled runs in a public repo after 60 days with no
  commits. Each publish counts as a commit. If it is ever turned off, the
  Actions tab shows a button to turn it back on.
