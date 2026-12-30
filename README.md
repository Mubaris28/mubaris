# Muhammed Mubaris

Image-based Next.js portfolio. Run `npm ci` and `npm run dev` with Node 24. Run `npm run lint` and `npm run build` for production checks.

Vercel serves the site at the domain root. The Pages workflow sets NEXT_PUBLIC_BASE_PATH to /mubaris and publishes the static out directory. Project IDs match the filenames under public/work and public/retina. Change the order array in app/projects.js to reorder the gallery.
