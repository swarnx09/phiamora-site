# Phiamora website

- `public/`: the website (served by Firebase Hosting)
  - `index.html`, `assets/`: the public site. Content loads from Firestore.
  - `admin/`: the admin portal at `/admin`, where every piece of content is edited.
- `firestore.rules`: server-side security rules (who may change what).
- `firebase.json`: hosting settings and security headers.
- `.github/workflows/deploy.yml`: deploys automatically on every push to `main`.

Setup and deployment: see **DEPLOY.md**. Security details: see **SECURITY.md**.

Note: `public/firebase-config.js` is a placeholder. The real values are written in during deployment from GitHub repository variables.

## 3D design
- `public/assets/js/fx3d.js`: hero globe and contact-section ring (plain canvas, no libraries). Pauses off-screen and in background tabs.
- Admin → **Hero → Right side of the hero**: globe on/off (off = classic feature card).
- Admin → **Menu, sections & settings → 3D effects**: carousel, tilted panels, raised tiles, hover tilt and ring on/off.
- Visitors whose device asks for reduced motion always get the flat, still layout.
- Services: add, edit, reorder or remove them in Admin → **Services**. The carousel and its name tabs update automatically.
