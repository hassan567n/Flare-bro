# FLARE Browser v5 — Admin/Monitoring demo

This is a **front-end prototype**. The demo admin credentials shown in the UI (`admin / flare-demo-123`) are intentionally public and are NOT secure authentication. Data is stored only in this browser's localStorage/sessionStorage, so no admin receives users' searches and blocking only applies within this local preview.

For real centralized authentication, reporting, account bans and domain policy, deploy a backend (e.g. Firebase Auth + Firestore or Supabase), enforce access server-side, use HTTPS, and disclose exactly what telemetry is collected. Never store passwords in localStorage or collect them in client-side admin forms.

GitHub Pages can host only the static preview; it cannot run a private server backend.
\nLocal demo admin sign-in is configured as requested. Important: credentials are embedded in client-side JavaScript, so this is not secure authentication and anyone who downloads the source can discover them. Do not deploy this as a real admin panel; use Firebase Authentication and server-enforced rules for production.\n