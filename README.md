# Jiaxin Song

Personal research homepage: **[sjxer723.github.io](https://sjxer723.github.io/)**.

A static website with a biography, publications, topic filters, news, experience, service, and contact links. Built with HTML, CSS, and JavaScript, with no build step or external runtime dependencies.

The homepage presents five user-selected publications at `#research`. The sidebar’s Publication link leads to this section, and the “[all publications]” link beside its heading opens Full publications (`#publications`) as a separate view. Experience (`#experience`) also opens separately, keeping the profile and navigation visible while showing only the requested section in the content area. News, Publication, Service, and the name link return to the homepage. Browser history and direct links preserve the selected view, and links to individual papers open the full list. Without JavaScript, all sections remain available through ordinary anchor links.

The canonical paper records are in `#publication-list`. The selected cards are static copies with unique `selected-publication-*` IDs and `data-publication-id` pointing to the canonical entry. Keep both versions in sync when updating a selected paper. Topic filters apply only to the full publication list.

## Editing

- `index.html`: biography, papers, news, experience, service, and profile links.
- `styles.css`: colors, typography, and responsive layout.
- `script.js`: publication filters, paper summaries, theme switching, and background effects.
- `theme.js`: restores the saved Day/Night choice before the stylesheet loads.
- `about/index.html` and `about.html`: redirect earlier About links to the homepage, with a meta-refresh fallback when JavaScript is disabled.
- `assets/`: portrait, cursor, and retained artwork.
- `fonts/`: locally hosted STIX Two Text for body text and headings, plus font assets and licenses from earlier designs.

The top-right sun/moon button switches directly between Day and Night and remembers the choice. Blue-gray links appear in light blue against navy at night and ink blue against white during the day. Theme changes preserve the selected topic and open paper summaries. The terminal remains disabled.

## Local preview

From this repository, run:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [localhost:4173](http://localhost:4173/).

## Publishing

GitHub Pages publishes the root of `main`. The `.nojekyll` file serves the existing static files without Jekyll processing. Commit and push website changes to update the published page.

The separate `research-site/` directory is the original Sites checkout and is ignored by this GitHub repository.

## Design history

The requested backup of the Minecraft topic blocks is preserved in [backups/minecraft-topic-blocks-2026-10-11](backups/minecraft-topic-blocks-2026-10-11/RESTORE.md). Artwork sources, generation prompts, contact-icon attribution, and portrait notes are recorded in [DESIGN-ASSETS.md](DESIGN-ASSETS.md).
