# RepoLens

A guided React learning project for looking up public GitHub repositories
and saving favorites in the browser.

## Features

- Search and clear a separate list of local demo repositories.
- Look up a public GitHub repository using owner/repo.
- Display its name, description when available, and star count.
- Show input validation, loading, HTTP error and network error states.
- Add favorites, prevent duplicate IDs, and remove favorites.
- Persist favorites in localStorage with guarded reading and writing.

## Stack

React, JavaScript, Vite, CSS, ESLint, Vitest, jsdom,
React Testing Library and user-event.

## Run locally

Developed locally using Node.js 24.8.0 and npm 11.10.0.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Checks

```bash
npm test
npm run lint
npm run build
```

Preview the local production build:

```bash
npm run preview
```

## Tests

Currently 11 automated tests cover:

- Repository card rendering, zero stars and a null description.
- Demo search, clearing and unmatched searches.
- Invalid lookup input without a network request.
- Successful lookup and request URL.
- HTTP 404 and rejected network requests.
- Restoring a saved favorite and persisting its removal.
- Recovery from malformed saved JSON.
- Clearing whitespace-only search input.

Lookup tests mock fetch rather than calling GitHub.
Tests run in jsdom, not a real browser.

## Limitations

- Favorites are browser-local, not an account or database backup.
- GitHub availability and API rate limits can affect real lookups.
- Demo search does not search GitHub or filter favorites.
- Automated coverage does not yet include adding duplicate favorites,
  pending-request controls, retry recovery or all storage failure cases.
- Basic manual responsive and keyboard checks are not a full
  accessibility or cross-browser audit.

## Project status

Built step by step with AI-guided explanations and debugging.
This is a learning project, not a production-readiness claim.
