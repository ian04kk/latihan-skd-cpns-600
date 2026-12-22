# Online question feed

The website reads `updates.json` when the page opens. It is a separate, additive bank: it does not replace, rewrite, or delete the 600 core questions, the 40 TWK enrichment questions, or the 24 TIU enrichment questions.

## What is synchronized

- The browser fetches the JSON feed with a cache-bypass query.
- Only reviewed items with an accepted rights status (`original`, `permission`, or `open-license`) are loaded.
- Each item must have a unique `ONL-` ID, one of TWK/TIU/TKP, exactly five options, a valid answer index, an explanation, and an HTTPS source link.
- Duplicate IDs and duplicate question stems are skipped in the browser.
- A separate **Pengayaan online** mode appears when at least one valid question is available.
- Source attribution appears beneath each imported question.

## Adding a future update

Append new objects to the `questions` array in `updates.json`. Do not replace the array with a smaller one when publishing an update. Give every new question a new ID (for example, `ONL-016`) and keep the existing records.

Use `rightsStatus: "original"` for newly written questions, `"permission"` only where written permission to reuse the material is held, or `"open-license"` where the source license expressly permits reuse. Each item must be reviewed before publication.

The GitHub Actions workflow checks the schema whenever the feed changes. Once the commit is published and GitHub Pages deploys it, visitors see the additions on their next page load.

## Al Faiz source boundary

Al Faiz is linked as an external learning reference, not scraped. Its published terms restrict copying and redistribution of its website/app content without express written permission. Do not place paid modules, protected question banks, recordings, or copied explanations into this feed without explicit authorization. If authorized material is provided, retain the permission record and cite the approved source.

Public government regulations and other openly reusable sources can be used to create independently worded practice questions, with accurate attribution. The initial feed consists of original questions based on the official SKD competency framework in KepmenPANRB No. 674 Tahun 2026; it is not represented as Al Faiz content.
