# מפת הקריאה שלי (My Reading Map)

A self-contained, 100% client-side static web app that plots the birthplace of every author whose books you have read on Goodreads onto an interactive 3D globe, alongside reading statistics and a country breakdown.

No server, no database, and no build step required — just plain HTML, CSS, and JavaScript using CDN libraries (`PapaParse` and `globe.gl`), ready to deploy as-is to GitHub Pages.

## Privacy

- **100% client-side:** Your `goodreads_library_export.csv` file and book titles never leave your browser.
- **Minimal external requests:** Only unique author names are sent to the public Wikidata and Wikipedia APIs to look up birthplaces and short biographical summaries.
- **Local caching:** Resolved author data is cached in your browser's `localStorage` under `readingmap:authors` so repeat runs do not re-fetch already-resolved authors. You can clear this cache at any time using the **נקה מטמון** button.

## How to Export Your Library from Goodreads

1. Sign in to [goodreads.com](https://www.goodreads.com/).
2. Go to **My Books** → **Import and export**, or open [https://www.goodreads.com/review/import](https://www.goodreads.com/review/import) directly.
3. Click **Export Library**.
4. Wait for the export to finish, then click the **"Your export from…"** link to download `goodreads_library_export.csv`.
5. Upload that CSV file in the app (via drag & drop or the file picker).

## Limitations

- **Main author only:** Only the primary `Author` column is used; `Additional Authors` are not included.
- **Latest read date only:** Goodreads CSV exports include only the latest read date per book.
- **Unresolved authors:** Authors with no matching Wikidata entry or no birthplace coordinates (`P19` / `P625`) are listed under **מיקום לא ידוע** (location unknown) rather than plotted on the globe.
- **Read shelf only:** Only rows where `Exclusive Shelf` equals `read` are included.

## Deploying to GitHub Pages

1. Push `index.html`, `style.css`, `app.js`, and `README.md` to a public GitHub repository.
2. In your repository on GitHub, open **Settings** → **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Your site will be live at `https://<user>.github.io/<repo>/` within a minute.
