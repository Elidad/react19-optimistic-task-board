# React 19 Optimistic Task Board

A small full stack app: a React 19 front end and a Node API in TypeScript, using made up data.

## Run it

You need Node 22.18 or newer.

```bash
npm install
npm start
```

Then open http://127.0.0.1:3000

## What it shows

* The screen updates at once with `useOptimistic`, then settles on what the server saved
* The server owns the rules for which status can follow which
* Each change carries a version number, so an old screen cannot overwrite newer work
* A failed save rolls the screen back and says so

## Checks

```bash
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
```

## Limits

This is a teaching example. Data lives in memory and there is no sign in.
