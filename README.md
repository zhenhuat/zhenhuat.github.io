# Zhenhua Tang — Academic homepage

GitHub Pages serves the committed static files. The site has no runtime build dependencies.
The homepage and English CV are generated with Python 3.9+ (standard library only).

## Update the site

1. Edit `publications.json` for papers. Keep each existing `id` stable for incoming links.
   The year controls sorting and follows the conference year or journal online year.
   Set `issue_year` when a journal's formal issue is in a different year. BibTeX uses that year.
   Use author names in publication order. Mark corresponding authorship with `corresponding`.
   The site counts first and corresponding authorship once per paper.
2. Add confirmed resource URLs to `links` in display order. The first URL is the paper title link.
   For accepted work, use `accepted` until final publication data is available.
   Use `selected` for the filter and `feature` for a homepage spotlight (name, heading, research summary).
3. Edit `templates/index.html` for news and biography, `templates/experience.html` for the shared timeline, project, service and awards, and `templates/cv.html` for CV-specific content. Refresh the update dates on both pages.
4. Run `python build.py` from the repository directory. Include both generated pages, `index.html` and `cv.html`, in the same commit as the source changes.
5. Preview with `python -m http.server 8765 --bind 127.0.0.1`. Check filters, deep links, figure dialogs, dark mode, mobile widths, and the A4 print view of the CV.

Ctrl/Command + K opens the section and paper finder. The map uses the existing MapMyVisitors script in `site-config.js` and lives in the footer. Only use a public widget URL for this site.
