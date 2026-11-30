# Archived mining and earlier book artwork

Research now uses simple HTML topic filters without textures, cracks, hit counts, or mining animation. The complete former implementation is preserved in [the Minecraft topic-block backup](backups/minecraft-topic-blocks-2026-10-11/RESTORE.md). The asset records and prompts below document historical artwork.

The grass-block face, transparent crack overlay, diamond ore, book spread, paper block, and paper-surface crop are retained as historical assets and are not displayed by the current topic controls. The grass texture was copied unchanged from Minecraft Java 1.12.2; the other artwork was created with built-in ImageGen. The archived implementation uses a separate CSS texture layer with low saturation, reduced contrast, and theme-specific brightness; Canvas fragments use the same filter.

| Asset | Saved path | Dimensions |
| --- | --- | --- |
| Archived grass-and-dirt face | [grass-block.png](assets/grass-block.png) | 16 × 16 RGBA (opaque) |
| Earlier diamond-ore face | [ore-surface.png](assets/ore-surface.png) | 1254 × 1254 RGB |
| Blank book spread | [book-panel.png](assets/book-panel.png) | 1509 × 907 RGBA |
| Original paper block (texture source) | [paper-block.png](assets/paper-block.png) | 144 × 144 RGBA |
| Earlier paper surface | [paper-surface.png](assets/paper-surface.png) | 74 × 62 RGBA |
| Crack overlay | [block-cracks.png](assets/block-cracks.png) | 128 × 128 RGBA |

All three archived topic buttons use `grass-block.png`, with the same scale, alignment, border, and label treatment. The fracture overlay is darkened and slightly thickened in CSS; it deepens across three hits and stays visible after mining. Topic names are the only visible text on the compact blocks. Hit counts remain available through accessible labels and status announcements. The historical paper surface was cropped from `paper-block.png` using pixel bounds `(18, 57, 92, 119)`.

## Classic grass texture source

The texture is Mojang's `assets/minecraft/textures/blocks/grass_side.png`, copied unchanged from the official Minecraft Java 1.12.2 client archive. Minecraft assets belong to Mojang/Microsoft; this site is unofficial.

- [Official version metadata](https://piston-meta.mojang.com/v1/packages/832d95b9f40699d4961394dcf6cf549e65f15dc5/1.12.2.json)
- [Official client archive](https://piston-data.mojang.com/v1/objects/0f275bc1547d01fa5f56ba34bdc87d981ee12daf/client.jar)
- Client archive SHA-1 verified before extraction: `0f275bc1547d01fa5f56ba34bdc87d981ee12daf`.

## Earlier ore texture prompt

Generated with the built-in image-generation tool. The prompt requested a 16 × 16 logical grid; the delivered texture has approximately 20 visible coarse cells per side. It is original Minecraft-inspired artwork, retained as a historical asset and no longer displayed.

```text
Use case: stylized-concept.
Asset type: opaque seamless ore-face tile for three compact topic buttons on a Minecraft-inspired research website.
Primary request: one ORIGINAL Minecraft-inspired classic pixel-art ore texture, a single flat front-facing square tile, edge-to-edge across the entire image. It is a texture sheet tile, not an object.
Style and composition: a strict 16-by-16 logical pixel grid enlarged with crisp nearest-neighbor square pixels. Every pixel is a solid flat color. Classic blocky medium gray stone face with irregular chunky scattered ore clusters, around 5 to 7 modest clusters distributed across the tile. Stone texture details must stay low contrast because real HTML topic labels will be placed over this image. No small high-resolution grain. Uniform scale.
Shared stone palette: limited gray stone colors centered around #6b736c, #818a80, #a2aa9c; subtle irregular large pixel patches. Use few colors.
Constraints: square, opaque, flat, seamless tile. No perspective cube, scene, isolated object, borders, transparency, bevels, cast shadows, gradients, text, paper, pages, labels, icons, logo, or watermark. Do not copy the exact official Minecraft game asset. No vector circles. No smooth drawing.
Subject: original diamond ore face. Ore accent palette: controlled bright cyan and turquoise, #45c9c0, #77e2d8, #318f91. Ore clusters must be small blocky irregular cyan crystal patches embedded in the stone, made from the same large square logical pixels, with clear distinct cyan highlights.
```

## Book panel prompt

```text
Use case: stylized-concept
Asset type: transparent open-book UI panel background for a Minecraft-inspired academic website
Primary request: one original flat straight-on open book with a wide 3:2 spread, in crisp chunky Minecraft-like pixel art.
Scene/backdrop: genuinely transparent empty space outside the book.
Subject: two equal very large blank warm ivory pages, thin brown cover/rim, subtle pale center fold, restrained shadows contained within the book.
Style/medium: clean voxel-inspired pixel art; large uniform flat ivory surfaces, crisp square pixels, no antialiasing, no perspective. Straight-on orthographic view with a simple rectangular silhouette.
Composition/framing: landscape 3:2 overall book spread; book fills nearly all image bounds. Two equally sized page areas occupy almost all of the book. Outer brown cover/rim occupies no more than 4% of width and height; center fold occupies no more than 3% of spread width. Keep page areas perfectly empty and practical for real HTML text. Keep pages flat, square, spacious and uniform ivory; left and right page have equal dimensions. Transparent outside only.
Color palette: warm ivory pages, slightly darker cream edges, thin restrained warm brown cover rim, very pale center fold.
Constraints: exactly one open book; genuinely transparent alpha outside the book. No perspective, text, icons, writing, lines, ornaments, decoration, watermark, hands, people, objects or scenery. No dramatic lighting, large shadows, dark page areas, curled pages, or thick borders.
```

## Paper block prompt

```text
Use case: stylized-concept
Asset type: transparent paper-block sprite for a Minecraft-inspired academic website
Primary request: one original Minecraft-like small cubic block made from a stack of cream paper/pages.
Scene/backdrop: genuinely transparent empty background.
Subject: a compact cube of stacked cream paper with a slight isometric top and narrow right side. Dominant large flat front face, with a few restrained brown page-edge outlines.
Style/medium: clean voxel pixel art on a strict 32x32 logical pixel grid, enlarged as chunky crisp blocks with no antialiasing. A simple cubic silhouette recognizable at 72px.
Composition/framing: square canvas with a single centered paper block filling most of it and a small transparent margin. Front face dominates; narrow top and right side show that this is a cube made from stacked paper.
Color palette: pale warm ivory and cream paper, slightly darker cream side, restrained brown page-edge outlines; limited flat colors.
Constraints: exactly one paper block sprite, genuinely transparent alpha outside. No text, icons, hands, people, background, surrounding surface, shadow outside the sprite, frame, glow, watermark or other objects.
```

## Crack overlay prompt

```text
Use case: stylized-concept
Asset type: transparent pixel crack overlay for a Minecraft-inspired paper block mining interaction
Primary request: only a simple pixelated block fracture pattern in dark brown/charcoal on true transparent background.
Scene/backdrop: genuinely transparent empty canvas with no material or block behind the cracks.
Subject: sparse connected staircase cracks spreading from the center into 4 to 5 branches. The central connected fracture branches step diagonally and vertically in clean right-angle pixel stairs, with a few short branch twigs.
Style/medium: crisp flat pixel art on a strict 32x32 logical pixel grid, enlarged as clean chunky blocks with no antialiasing. Dark brown/charcoal lines only.
Composition/framing: square canvas; central fracture pattern with approximately four logical pixels of transparent margin at every edge. Clear lines with logical thickness of 1 to 2 pixels. Keep the pattern sparse so most of the canvas is transparent.
Color palette: one or two dark brown/charcoal flat colors, fully visible lines.
Constraints: cracks only with genuine transparent alpha everywhere else. No block, paper, wall, surface, background, rectangular panel, text, frame, glow, shadows, watermark, hand or other object. No continuous outer border.
```


## Contact icons

GitHub, Google Scholar, and LinkedIn are inline SVG paths from [Simple Icons](https://github.com/simple-icons/simple-icons). GitHub and Google Scholar were retrieved from the develop branch on 2026-10-12; LinkedIn uses version 13.21.0. The email envelope is drawn directly in SVG. All four use the page's current text color and share a 22px default size.

Source SVGs:

- [GitHub](https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/github.svg)
- [Google Scholar](https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/googlescholar.svg)
- [LinkedIn](https://raw.githubusercontent.com/simple-icons/simple-icons/13.21.0/icons/linkedin.svg)

The Simple Icons CC0 license is included in `assets/SimpleIcons-LICENSE.txt`.


## Current profile photograph

`assets/jiaxin-song.jpg` comes from the user-provided photograph `WechatIMG1215.jpg`. The square original is exported as a 512px JPEG for the website, displayed at 136px on desktop, 80px on tablets, and 160px on phones up to 600px wide with the existing thin border. On phones, the portrait occupies its own row above the name and affiliation. The page uses the alt text Portrait of Jiaxin Song and removes the sample caption. The circular CSS frame fits the original square image with object-fit: contain. The image uses its original framing without scale or offset; only the circular mask shapes its perimeter. The crop is controlled by layout CSS; the photograph asset is retained for later adjustments.

## Experience institution logos

The Experience section uses local image assets in `assets/experience/` for AWS, MIT, and UC Santa Barbara. News reuses the AWS and MIT marks inline.

- `aws.svg` uses the wordmark and orange smile from the [AWS homepage](https://aws.amazon.com/). The lettering switches to white in night mode.
- The earlier Amazon wordmarks, `amazon.svg` and `amazon-night.svg`, are retained from the previous design. The 2024 wordmark came from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Amazon_2024.svg) and was checked against the [Amazon Press Center logo](https://press.aboutamazon.com/logos?p=4).
- `mit.svg`: the current logo path from the stylesheet of the [MIT Brand Guide](https://brand.mit.edu/logos-marks/mit-logo). The original black mark appears in day mode; CSS displays the white version in night mode without changing its geometry.
- `ucsb-square.png`: the original 800 × 800 navy-and-white UCSB square avatar, provided through the [UC Santa Barbara brand resources](https://brand.ucsb.edu/social-media/resources) and [public avatar download folder](https://ucsb.box.com/v/visual-identity-sm-avatar). The source filename is `ucsb-profile-avatar-linkedin@2x.png`. It is displayed at 64px with its original colors, square shape, and full framing in both themes. The earlier `ucsb-seal.gif` from the [university seal page](https://brand.ucsb.edu/visual-identity/university-marks/seal) and `ucsb.svg` from the [primary wordmark page](https://brand.ucsb.edu/visual-identity/university-marks/primary-wordmark) are retained but no longer displayed.

The logos link to their institutions' websites. Accessible link labels identify the destination; decorative image alt text is empty because the institution name is already displayed beside each logo. No generated logo artwork is used.

## Archived temporary portrait sample

`assets/portrait-sample.jpg` is a fictional sample headshot created with the built-in ImageGen tool for layout review. It is not a portrait of Jiaxin Song. The generated square PNG was exported as a 512px JPEG for the website; the original remains in the ImageGen output directory. This sample is no longer referenced by the page; it is retained with its generation prompt for the design history.

Final generation prompt:

```text
Use case: photorealistic-natural
Asset type: temporary square portrait photograph for an academic homepage layout preview
Primary request: a natural, believable sample headshot of one fictional adult researcher, not a depiction of Jiaxin Song or any identifiable real person.
Scene/backdrop: simple softly blurred warm gray background, quiet and uncluttered.
Subject: an adult in their late twenties with dark hair, wearing a plain charcoal casual shirt, relaxed posture and a slight friendly smile.
Style/medium: understated editorial portrait photography with realistic skin texture and ordinary human details.
Composition/framing: square image, head and upper shoulders centered, face entirely visible, a little breathing room above the hair; crop readable at a small 136px website avatar size.
Lighting/mood: soft natural window light, approachable and calm.
Color palette: subdued neutral gray and charcoal, natural skin tones, restrained saturation to suit both a dark forest charcoal website and a white day theme.
Constraints: exactly one person; no text, logos, watermark, illustration, pixel-art effects, frame, props, or dramatic studio lighting.
```
