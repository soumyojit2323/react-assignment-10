# Frame Finder

A responsive movie discovery app built with React and Vite. Search movie titles, view detailed credits and ratings, browse pages of results, and keep a local watchlist.

## Run locally

```sh
npm install
npm run dev
```

By default, the app uses a bundled demo catalog so search, details, and favorites work without an API account. To use live OMDb data, copy `.env.example` to `.env.local` and add your API key:

```sh
VITE_OMDB_API_KEY=your_omdb_api_key
```

Vite embeds `VITE_` variables in the client bundle. Treat the key as public and use an API key intended for browser-side use.

## Production

```sh
npm run build
npm run preview
```

Deploy to Netlify or Vercel with the included configuration files. Set `VITE_OMDB_API_KEY` in the deployment platform's environment variables to enable live OMDb search; leaving it unset enables the demo catalog.
