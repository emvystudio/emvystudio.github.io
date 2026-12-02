---
sessionId: session-261130-164921-jqgk
---

# Requirements

### Goal
Resume development on the existing Eleventy portfolio, first establishing a safe local preview and then addressing the known unfinished or broken areas from the smallest fixes to the largest feature.

### Ordered task list
1. **Fix nested-page asset URLs** — update shared head links so CSS and other root assets load from `/about/` and project detail routes as well as `/`.
2. **Repair broken project image references** — reconcile legacy paths in project pages such as `Pieces/pileup.njk` with the actual `images/` and `content/` assets; do not invent replacement artwork.
3. **Restore registry-driven role rendering** — reconcile `_includes/header.njk` and `_includes/roles.njk` so the role registry is rendered dynamically without discarding the current local edits.
4. **Make feed sorting work** — align the sort controls in `index.njk`/`_includes/feed.njk` with actual client-side behavior instead of relying on query parameters alone.
5. **Stabilize the Pacity draft** — make `Pieces/pacity.njk` use the metadata conventions and page structure of completed entries such as `Pieces/sproots.njk` and `Pieces/pileup.njk`; supply final copy/art separately rather than fabricating it.
6. **Implement client-side category/tag filtering** — make the existing feed controls filter project cards in place, avoiding links to tag pages that are not generated.

### Local preview walkthrough
The repository already has dependencies installed, `package.json` defines an Eleventy `start` script, and `.eleventy.js` normally outputs to `_site/`. Because `_site/` already contains local changes, start the server with an output override from the project root:

```bash
npm start -- --output=/tmp/emvystudio-preview
```

Then open `http://localhost:8080/` in a browser. Save a source file and refresh to confirm the watched rebuild appears. Stop the server with `Ctrl+C`. This keeps generated output out of the modified, tracked `_site/` directory. Do not run `rm -rf _site`, `git reset --hard`, or `npm ci` as part of this startup; none is needed to preview with the existing install.

If the build reports a template error, capture the first error and address that source issue before continuing; do not work around it by deleting generated files or resetting the working tree.

# Technical Design

### Current implementation
- The site is Eleventy 3 with Nunjucks templates. `package.json` provides `npm start` (`npx @11ty/eleventy --serve`) and `npm run build`; `.eleventy.js` configures `_site/` as output and defines project/category collections and role/tag filters.
- Shared page assets are referenced through `_includes/head.njk`. The home feed is assembled from `index.njk` and `_includes/feed.njk`; browser scripts live in `assets/js/script.js`.
- `_includes/roles.njk` exists, but current local edits reportedly disable its include and hard-code a reduced role list. The worktree also has staged/unstaged changes and modified generated output; preserve these while implementing.
- `Pieces/pacity.njk` is an incomplete draft with metadata casing that differs from the lowercase fields consumed by `.eleventy.js`; completed project entries such as `Pieces/sproots.njk` and `Pieces/pileup.njk` are the local format references.

### Key decisions
- Use Eleventy’s `--output` CLI override for local preview, targeting `/tmp/emvystudio-preview`; do not run the default-output build while `_site/` has edits to preserve.
- Implement category/tag browsing as client-side filtering of the existing feed, as selected. Keep card data and filter controls in the current Eleventy-rendered page, and implement filter interactions in the existing browser script rather than creating static tag routes.
- Reconcile existing working-tree changes before editing shared role/feed files; do not replace them with a clean checkout or reset.

### Proposed changes
Address resource paths and broken image references first, then recover registry-driven rendering and working sort controls. Normalize and complete Pacity’s template structure without inventing project-specific prose or images. Finally connect category/tag controls to feed-card filtering and verify empty-result and reset behavior.

# Testing

### Validation approach
- Start Eleventy with `npm start -- --output=/tmp/emvystudio-preview` and verify the site serves at `http://localhost:8080/` without rewriting `_site/`.
- Check the home page, `/about/`, and representative project-detail pages for loaded CSS and images.
- Verify role output follows the role registry, feed sorting changes card order, and category/tag selections filter cards in place with a usable empty state and reset.
- Run a production-style build with a temporary output directory; `npm test` is currently a placeholder that exits with failure, so it is not a meaningful test suite yet.

# Delivery Steps

###   Step 1: Start an isolated local preview
The site serves locally while generated files are written outside the modified `_site/` directory.
- From the project root, run `npm start -- --output=/tmp/emvystudio-preview` using the already installed dependencies.
- Open `http://localhost:8080/` and confirm the page loads; stop the server with `Ctrl+C`.
- If Eleventy reports a build error, retain the first error for diagnosis and do not clean or reset the repository.

###   Step 2: Repair shared assets and project media
Nested pages load their styles and project pages no longer reference missing legacy image locations.
- Update the shared asset references in `_includes/head.njk` to resolve from nested routes.
- Inspect affected project image references, including `Pieces/pileup.njk`, and map them to assets that actually exist.
- Verify the home, about, and representative project pages using a temporary Eleventy output directory.

###   Step 3: Restore data-driven roles and stabilize Pacity
Role rendering uses the existing registry pattern, and the Pacity draft has valid project metadata and template structure.
- Reconcile `_includes/header.njk` and `_includes/roles.njk` with the existing role data and preserve unrelated working-tree edits.
- Align `Pieces/pacity.njk` field names and structure with completed project entries such as `Pieces/sproots.njk` and `Pieces/pileup.njk`.
- Leave final project copy and artwork for the owner to supply; verify the page builds once the draft structure is valid.

###   Step 4: Make feed sorting functional
Each existing feed sort control changes the displayed project-card order consistently.
- Align sort-control state and markup in `index.njk` and `_includes/feed.njk` with the available project data.
- Implement the selected sort behavior in `assets/js/script.js` rather than depending only on static output and query strings.
- Verify each sort option changes order and the active control reflects the selected mode.

###   Step 5: Add client-side category and tag filtering
Visitors can filter the existing project feed by category or tag without navigating to nonexistent tag pages.
- Update `index.njk` and `_includes/feed.njk` to expose filter values on project cards and render accessible filter controls.
- Extend `assets/js/script.js` to apply category/tag selections, combine active filters predictably, and restore all cards when filters are cleared.
- Verify matching results, no-match state, reset behavior, and keyboard-operable controls in the local preview.