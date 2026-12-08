# Kinara Capital recruitment portal — React prototype

Independent portfolio demonstration, migrated from V1.8. Not an official recruitment website.

## Run locally
Requires Node.js 18+ (Node 22 recommended) and npm.

```sh
npm install
npm run dev
```
Open the URL printed by Vite. For deployment: `npm run build`, then deploy `dist/` to a static host. Hash navigation requires no server rewrite rules.

## Structure
- `src/main.jsx`: application shell, hash navigation and shared job state
- `src/pages/`: public listings, application, admin management/editor, technical proposal
- `src/components/Common.jsx`: reusable form and job detail components
- `src/utils/jobs.js`: sample jobs and local storage persistence
- `src/utils/validation.js`: original candidate validation and file signature checks, attached to form refs
- `src/styles.css`: original V1.8 styling

The technical proposal is static trusted HTML carried over from V1.8. Candidate submissions are simulated; no personal data is transmitted or stored. Admin has no authentication; job changes are local to the browser. The resume link still points to the portfolio. SQL has not been executed against MySQL. Source modules were syntax-checked using TypeScript transpilation; dependency installation, Vite build and browser testing remain pending because npm packages were unavailable offline.
