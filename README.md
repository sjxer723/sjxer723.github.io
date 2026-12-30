# Jiaxin Song

Personal research homepage: **[sjxer723.github.io](https://sjxer723.github.io/)**.

A static research homepage with publications, news, experience, service, and Markdown posts. GitHub Pages uses Jekyll to build the post index and individual articles.

The homepage presents five user-selected publications at `#research`. The sidebar’s Publication link leads to this section, and the “[all publications]” link beside its heading opens Full publications (`#publications`) as a separate view. Experience (`#experience`) also opens separately, keeping the profile and navigation visible while showing only the requested section in the content area. News, Publication, Service, and the name link return to the homepage. Browser history and direct links preserve the selected view, and links to individual papers open the full list. Without JavaScript, all sections remain available through ordinary anchor links.

The canonical paper records are in `#publication-list`. The selected cards are static copies with unique `selected-publication-*` IDs and `data-publication-id` pointing to the canonical entry. Keep both versions in sync when updating a selected paper. Topic filters apply only to the full publication list.

## Editing

- `index.html`: biography, papers, news, experience, service, and profile links.
- `styles.css`: colors, typography, and responsive layout.
- `script.js`: publication filters, paper summaries, and background effects.
- `theme.js`: restores the saved Day/Night choice before the stylesheet loads and handles the theme switch on the homepage and posts.
- `about/index.html` and `about.html`: redirect earlier About links to the homepage, with a meta-refresh fallback when JavaScript is disabled.
- `assets/`: portrait, cursor, and retained artwork.
- `fonts/`: locally hosted STIX Two Text for body text and headings, plus font assets and licenses from earlier designs.

The top-right sun/moon button switches directly between Day and Night and remembers the choice. Blue-gray links appear in light blue against navy at night and ink blue against white during the day. Theme changes preserve the selected topic and open paper summaries. The terminal remains disabled.

## Writing a post

Create `_posts/YYYY-MM-DD-slug.md`. Use the publication date and a short, hyphenated slug. For example, `_posts/2026-11-30-first-note.md` would appear at `/posts/2026/11/30/first-note/`. Start the file with a title, leave a blank line, and write the body in Markdown.

```markdown
---
title: "My first note"
---

Opening paragraph.

## A question

More text goes here.
```

The page displays the title from the header. An optional `description` appears beneath the title and in the archive. Use `##` for main sections. Two or more main sections get a linked contents list. For a post in another language, add a field such as `lang: zh-CN` beside the title. Store images under `assets/posts/` and reference them with a site-root path such as `![Diagram](/assets/posts/diagram.png)`.

On any article, select **Export PDF**, then **Save as PDF** in the browser’s print dialog. The A4 reading layout uses the current article, including its figures, code highlighting, and links.

Keep work in progress in `_drafts/`. The [example post](_posts/2026-11-30-how-llms-write-loop-invariants.md) shows the Markdown format. To publish a draft, move it to `_posts/` and give it a dated filename. Commit the Markdown file and any images, then push to `main`. GitHub Pages creates its HTML page and lists it under **Posts**, newest first.

## Local preview

With Ruby 3.2 or newer and Bundler installed, run the following commands from the repository.

```sh
bundle install
bundle exec jekyll serve --drafts --port 4173
```

Open the [local Posts page](http://localhost:4173/posts/). Markdown edits rebuild automatically. Omit `--drafts` to preview the published selection.

## Publishing

GitHub Pages builds the root of `main`. Commit the sources and push to update the site. Generated HTML lives in the ignored `_site/` directory during local builds.

The separate `research-site/` directory is the original Sites checkout and is ignored by this GitHub repository.

## Design history

The requested backup of the Minecraft topic blocks is preserved in [backups/minecraft-topic-blocks-2026-10-11](backups/minecraft-topic-blocks-2026-10-11/RESTORE.md). Artwork sources, generation prompts, contact-icon attribution, and portrait notes are recorded in [DESIGN-ASSETS.md](DESIGN-ASSETS.md).
