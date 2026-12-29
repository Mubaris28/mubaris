# Muhammed Mubaris

Next.js and TypeScript portfolio for GitHub Pages. Use Node 24 and npm.

## Local development

Run `npm ci` and `npm run dev`. Open http://localhost:3000.

Edit the project list in `app/projects.ts`, résumé details in `app/profile.ts` and section copy in `app/page.tsx`. Project screenshots live in `public/projects`. Replace `public/resume.pdf` when the résumé changes.

## Release

Run `npm run lint`, `npm run typecheck` and `npm run build`. A push to main builds the static export with `NEXT_PUBLIC_BASE_PATH=/mubaris` and publishes the contents of `out` through GitHub Actions. Keep the Pages source set to GitHub Actions.
