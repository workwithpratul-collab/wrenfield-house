# Wrenfield House (concept)
A website, a room planner and a lunch diary for a fictional assisted living house in Lancaster, Pennsylvania. Nothing typed on the site leaves the browser.

- `npm install`, then `npm run dev` to work on it, `npm run check` before publishing, `npm run test:browser` for the browser tests.
- Prices, room sizes, furniture sizes, help, menu and rules: `src/domain/house.js`. Pages: `pages/`.
- Pictures: rendered in Blender from `tools/homes/homes.py`, gathered by `tools/homes/gather.py`.
- Read `docs/HANDOVER.md` before a real house uses any of this.
