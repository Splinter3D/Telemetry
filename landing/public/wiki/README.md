# Wiki Content Guide

This guide explains how to maintain wiki content in this project.

Important rule: always update both languages (`fr` and `en`) in the same change, and follow the steps in chronological order.

## Folder structure

```text
public/wiki/
  fr/
    sidebar.json
    01-getting-started/
      bienvenue.md
      deploiement.md
    02-guides/
      composants.md
  en/
    sidebar.json
    01-getting-started/
      welcome.md
```

- Content is loaded from Markdown files (`.md`).
- Sidebar navigation is driven by `sidebar.json` in each language.
- Category folders can keep numeric prefixes for ordering (for example: `01-`, `02-`).

## Before you start

1. Identify what you are changing:
- New page
- New category
- Existing page update

2. Prepare both language targets:
- French file path in `public/wiki/fr/...`
- English file path in `public/wiki/en/...`

3. Keep category ordering consistent between languages.

## A) Create a new page (chronological steps)

1. Choose the category folder.
- Example: `01-getting-started`

2. Create the Markdown file in French.
- Example: `public/wiki/fr/01-getting-started/new-topic.md`

3. Create the matching Markdown file in English.
- Example: `public/wiki/en/01-getting-started/new-topic.md`

4. Add front matter at the top of both files.

```md
---
title: "Page title"
updatedAt: "March 16, 2026"
description: "Short description"
---
```

5. Write content using headings (`##`, `###`).
- `##` and `###` are used to build the right-side "On this page" table of contents.

6. Update `sidebar.json` in French.
- Add the page inside the correct category with a stable `id` (e.g. `{"id": "new-topic", "title": "...", "slug": "nouveau-sujet"}`).

7. Update `sidebar.json` in English.
- Add the equivalent page in the equivalent category with the same `id` (e.g. `{"id": "new-topic", "title": "...", "slug": "new-topic"}`).
- This `id` allows the frontend to automatically navigate to the translated page when changing language.

8. Verify navigation and page rendering.
- Open the page from the wiki UI.
- Confirm left menu link, center content, and right table of contents.

## B) Create a new category (chronological steps)

1. Create the category folder in French.
- Example: `public/wiki/fr/03-advanced`

2. Create the same category folder in English.
- Example: `public/wiki/en/03-advanced`

3. Add at least one Markdown page in each folder.
- Example:
  - `public/wiki/fr/03-advanced/overview.md`
  - `public/wiki/en/03-advanced/overview.md`

4. Update French sidebar.
- File: `public/wiki/fr/sidebar.json`
- Add a new category object with `id`, `title`, and `pages`.

5. Update English sidebar.
- File: `public/wiki/en/sidebar.json`
- Add the matching category object.

6. Keep category IDs and page slugs aligned between `fr` and `en`.

7. Validate order and links.
- Numeric prefixes define order (`01-`, `02-`, `03-`, ...).

## C) Modify an existing page (chronological steps)

1. Update the French Markdown file.
2. Update the English Markdown file with equivalent meaning.
3. Update `updatedAt` in both files.
4. If title or slug changed, update both sidebars (`fr/sidebar.json` and `en/sidebar.json`).
5. Validate in UI that links, headings, and table of contents still work.

## Editing rules and quality checks

1. Always keep both languages in sync.
2. Keep headings structured (`##` then `###`) for clean TOC generation.
3. Keep slugs stable when possible to avoid broken links.
4. Use clear titles and short descriptions in front matter.
5. After any change, run the app and test the exact page path.

## Quick checklist before merging

- [ ] French and English files both updated
- [ ] `fr/sidebar.json` updated if needed
- [ ] `en/sidebar.json` updated if needed
- [ ] New category/page order is correct
- [ ] Page loads directly from URL
- [ ] Left navigation, center content, and right TOC all look correct
