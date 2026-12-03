# Emvy Studio — Eleventy Portfolio

This repository contains the **source code** for the Emvy Studio portfolio site, built with **Eleventy (11ty)** and deployed automatically via **GitHub Actions**.

---

## 🧭 Branch Strategy (Very Important)

### `11ty-restructure` — SOURCE OF TRUTH ✅
- All development happens here
- This is the branch you edit, commit, and push
- GitHub Actions builds this branch
- The live site is generated from this branch

### `main` — DEPLOY TARGET / LEGACY ⚠️
- Do **not** manually edit
- Do **not** merge into unless intentionally resetting history
- Used only as a deployment target in the past
- Considered legacy / frozen

### `gh-pages`
- Auto-managed by GitHub Pages
- Never touch manually

---

## 🚀 Deployment Workflow (How the site goes live)

1. You commit and push to `11ty-restructure`
2. GitHub Actions runs:
   - installs dependencies
   - builds Eleventy
   - outputs static files to `_site`
3. The built site is deployed automatically
4. The site updates live

You **do not** need to:
- merge into `main`
- run any deploy commands locally
- touch `_site` manually

---

## 🛠 Local Development Setup

### Requirements
- Node.js 18+ (20 recommended)
- npm
- Git

### First-time setup
```bash
git clone git@github.com:emvystudio/emvystudio.github.io.git
cd emvystudio.github.io
git checkout 11ty-restructure
npm install
```

### Run local dev server
```bash
npm start
```

This runs Eleventy in watch/serve mode.

### One-off production build (local)
```bash
rm -rf _site
npm ci
npx @11ty/eleventy
```

---

## 📁 Project Structure

```
/
├─ pieces/              # Project entries (content)
├─ _includes/           # Layouts, templates, partials
├─ _data/               # Global data + registries
├─ assets/              # Source CSS, JS, images
├─ _site/               # Build output (DO NOT EDIT)
├─ .github/workflows/   # GitHub Actions
├─ .eleventy.js
├─ README.md
├─ RECOVERY.md
```

## 👁️ Project Visibility

Use `_data/projectVisibility.json` to temporarily hide projects without moving or deleting their source files. `hiddenCategories` contains exact category names, and `hiddenProjects` contains project filename stems without extensions (for example, `cgc`). Hidden projects are omitted from the feed, filter options, and generated project pages; remove an entry from the list to make it visible again.

The current configuration hides the `Client Work` category.

---

## 🧠 Key Rules (Read This Twice)

- Never edit `_site/`
- Never merge blindly
- Always check your branch before working:
  ```bash
  git branch --show-current
  ```
- If something feels wrong, stop and check `RECOVERY.md`

---

## 🧪 Useful Commands

```bash
git status
git log --oneline --decorate
git diff
```

---

## 🆘 When Things Break

➡️ **Read `RECOVERY.md` first.**  
It contains the exact steps to restore a known-good state safely.

---

## 📝 Notes

This repo intentionally separates:
- **source content**
- **generated output**
- **deployment logic**

This keeps the site stable and recoverable.

Future changes should preserve this structure.

---

_Last updated: 2026_
