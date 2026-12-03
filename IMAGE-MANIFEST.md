---
permalink: false
---

# Image matching manifest

## Matched assets

These names are normalized to the corresponding project filename, and the project's `heroImage` now points to the available asset where applicable.

| Project file | Image file |
| --- | --- |
| `pieces/emvystudio.njk` | `images/emvystudio-greyhoodie.jpg` |
| `pieces/gilbertre.njk` | `images/gilbertre.png` |
| `pieces/ld-ogre.njk` | `images/ld-ogre-thumbnail.png` |
| `pieces/ld-pillars.njk` | `images/ld-pillars-1.png` |
| `pieces/scopic.njk` | `images/scopic.png` |
| `pieces/tzn-001.njk` | `images/tzn-001-cd-case.jpg` |
| `pieces/ui-halo.njk` | `images/ui-halo-thumb.png` |
| `pieces/ui-receiver.njk` | `images/ui-receiver-1.png` |
| `pieces/ui-xbox.njk` | `images/ui-xbox-1.png` |
| `pieces/verisimilis.njk` | `images/verisimilis.png` |

The existing `images/pileup1.png` and `images/sproots1.png` also match `pieces/pileup.njk` and `pieces/sproots.njk`.

## Needs confirmation

- `images/r0003302.jpeg`, `images/r0003333.jpeg`, and `images/r0003361.jpeg` show embroidered apparel with related purple-and-green artwork. They may belong to `pieces/tzn-001.njk` (SH!VA), but I have not assigned the first two as project art without confirmation. `r0003361.jpeg` remains the site's Open Graph image.
- `images/untitled.png` is a green graphic reading “untitled” and has no clear matching project file; it remains unassigned.
- No matching image was found for Cemetery. The legacy `.cemetery` CSS rule still refers to a missing asset under `content/images/portfolio/` and was left untouched rather than inventing a replacement.

## Project entries still using placeholder hero paths

No matching image was confidently identified for `hcn-001.njk`, `bumbum.njk`, `burnerphonegoods.njk`, `c7.njk`, `cgc.njk`, `cpg.njk`, `hellore.njk`, `itti.njk`, `ld-cemetery.njk`, `locksmith.njk`, `pacity.njk`, `revue.njk`, or `teambook.njk`.

## URL note

Changing `Pieces/` and mixed-case project filenames to lowercase changes generated project URLs to `/pieces/<lowercase-name>/`. Eleventy-generated internal links follow the new URLs; old externally shared mixed-case URLs may need redirects if they must remain valid.