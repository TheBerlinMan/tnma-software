# Portfolio

Plain HTML/CSS/JS portfolio site linking out to projects I've built. No dependencies — open `index.html` directly or serve it with any static file server. The only build step is `scripts/stamp-date.js`, which stamps the "Last updated" date on deploy (see [Deploy](#deploy)).

## Adding a new project

Copy this block inside `<section class="project-grid">` in `index.html`, then update the image, title, description, and link:

```html
<article class="card" style="--tint: #cbc07a; --tint-fg: #1b1b1e">
  <div class="card-image-wrap">
    <img class="card-image" src="assets/images/project-6.svg" alt="Cover image for Project Six" loading="lazy" />
  </div>
  <div class="card-body">
    <div class="card-head">
      <div class="card-title-row">
        <h2 class="card-title">Project Six</h2>
        <a class="icon-link" href="https://github.com/example/project-six" target="_blank" rel="noopener" aria-label="View Project Six source on GitHub">
          <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
        </a>
      </div>
      <a class="card-url" href="https://example.com" target="_blank" rel="noopener">example.com</a>
    </div>
    <p class="card-description">Short description of the project.</p>
    <p class="card-deployed">Deployed: <time datetime="2026-01-31">Jan 31, 2026</time></p>
  </div>
</article>
```

- `--tint` is the project's color and fills the card. `--tint-fg` is the text on it: `#1b1b1e` on light colors, `#ffffff` on dark ones.
- Leave out the GitHub `icon-link` if the source isn't public.
- `card-deployed` is the date the project first went live. It stays at the bottom of the card.

- On phones the cover becomes a small square, cropped from its centre. If the logo ends up too small or off-centre, set `style="--thumb-scale: 1.9; --thumb-position: 68% 50%"` on the `<img>`.

Drop a cover image (ideally 640x360 or 16:9) into `assets/images/`.

## Contact form

The envelope in the header opens a form (`contact.js`) that sends to [tnma-form-relay](https://github.com/TheBerlinMan/tnma-form-relay), form id `tnma-software-contact`. The relay only accepts it from `https://software.tnma.me`, so it can't send from a local or preview copy.

## Local preview

```
npx serve .
```

## Deploy

Deploys on Vercel — connect the repo or run `vercel` from this directory (install the CLI first with `npm i -g vercel`). `vercel.json` runs `npm run build` before each deploy, which stamps today's date into the "Last updated" line in `index.html`.
