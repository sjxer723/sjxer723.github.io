# Jiaxin Song

Personal research homepage: **[sjxer723.github.io](https://sjxer723.github.io/)**.

A static website with a biography, publications, topic filters, news, service, and contact links. Built with HTML, CSS, and JavaScript, with no build step or external runtime dependencies.

## Editing

- `index.html`: biography, papers, news, service, and profile links.
- `styles.css`: colors, typography, and responsive layout.
- `script.js`: publication filters, paper summaries, theme switching, and background effects.
- `theme.js`: restores the saved Day/Night choice before the stylesheet loads.
- `about/index.html` and `about.html`: redirect earlier About links to the homepage, with a meta-refresh fallback when JavaScript is disabled.
- `assets/`: portrait, cursor, and retained artwork.
- `fonts/`: locally hosted Source Sans 3 and Silkscreen, with their license files.

The top-right sun/moon button switches directly between Day and Night and remembers the choice. Night uses navy, cyan, and sky blue; Day uses white, charcoal, and teal. Theme changes preserve the selected topic and open paper summaries. The terminal remains disabled.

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
