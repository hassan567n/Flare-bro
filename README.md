# FLARE Browser

**A lightweight, remote-friendly browsing interface concept.** This repository is a community preview, not a full browser engine or an official Samsung product.

## Features
- Search box and URL normalization (Google search for plain text)
- Quick links
- Local recent-link list (stored in browser localStorage)
- Responsive dark/green interface

## Run locally
Open `index.html` in a modern browser. No build step is required.

## Publish a demo with GitHub Pages (Android)
1. Create a GitHub account and a repository named `FLARE-Browser`.
2. In the repository, choose **Add file → Upload files** and upload `index.html`, `flare.css`, and `flare.js` (or upload the complete extracted folder contents).
3. Commit the upload.
4. Open **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
6. Wait for the published Pages URL to appear on that screen.

## Samsung Tizen note
This is a web demo. GitHub Pages does not create a Samsung Tizen installable package. Tizen packaging, signing, device compatibility testing, and supported browser-engine integration require separate development tools and testing. A normal HTML app cannot provide a full independent Chromium engine, and many websites block being embedded.

## License
MIT — see `LICENSE`.
