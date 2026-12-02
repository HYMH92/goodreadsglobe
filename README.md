# My Reading Map (מפת הקריאה שלי)

**Live app:** https://hymh92.github.io/goodreadsglobe/

An interactive 3D globe that maps the birthplace of every author you have read on Goodreads, paired with reading stats and an expandable country-by-country breakdown.

100% client-side — plain HTML, CSS, and JavaScript (`PapaParse` + `globe.gl`), with no server, no database, and no build step. Supports **English** (default) and **Hebrew** (`עברית`) via the language toggle.

## Quick Start

1. Open **https://hymh92.github.io/goodreadsglobe/**.
2. Click **Load demo data** to explore immediately with 8 sample authors, **or** upload your own `goodreads_library_export.csv`.
3. Drag, zoom, and click any pin on the globe to inspect the author, birthplace, short bio, and the books you read — or expand any country under **By country** to see its authors and books.

## How to Export Your Library from Goodreads

1. Sign in to [goodreads.com](https://www.goodreads.com/).
2. Open [https://www.goodreads.com/review/import](https://www.goodreads.com/review/import) (**My Books** → **Import and export**).
3. Click **Export Library**.
4. Wait for the export to finish, click the **"Your export from…"** link to download `goodreads_library_export.csv`, and drop it into the app.

## Privacy

- **Your CSV stays in your browser:** Your file and book titles are never uploaded to any server.
- **Minimal lookups:** Only unique author names are sent to the public Wikidata and Wikipedia APIs to fetch birthplaces and short summaries.
- **Local cache:** Results are cached in `localStorage` (`readingmap:authors`) so repeat visits are instant. You can clear it anytime with **Clear cache**.

## Notes & Limitations

- **Read shelf only:** Only books where `Exclusive Shelf` is `read` are included.
- **Main author only:** Uses the primary `Author` column (`Additional Authors` are not included).
- **Unknown locations:** Authors without a Wikidata entry or birthplace coordinates (`P19` / `P625`) are listed under **Location unknown** rather than plotted on the globe.

## Run Locally

No build tools required — clone the repo and open `index.html` in your browser (or serve the folder with any static server, e.g. `python3 -m http.server`).
