# CarIntel

Auction intelligence overlay for Manheim Australia listing pages: market value from your own comps, max bid, margin, deal score, timing chain or belt, and known issues.

## Files
- `app.js`: the overlay script (loaded by the bookmarklet)
- `index.html`: installer page with the bookmarklet button
- `data/models.json`: timing chain or belt and known issues, keyed by make, model, years and engine
- `data/comps-template.csv`: column layout for your comparable sales sheet

## Privacy
Fees, comps, notes and any API keys stay in your browser (localStorage). Do not commit them here: the repo is public.
