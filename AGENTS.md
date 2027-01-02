# Ummi app

Offline-first progressive web app with tools and information for people in addiction recovery.
Entries are deeply personal, so privacy and never losing a user's data come before new features.
React 19, Vite 8, Zustand, MUI 9, SCSS, GSAP. JavaScript, not TypeScript.

## Commands

- Install: `npm install`
- Dev server: `npm run dev` (port 5174, also visible on the local network)
- Build: `npm run build` (writes `dist/`)
- Test: `npm test` (encryption, passcode, saved entries and content, a few seconds)
- Browser tests: `npm run test:browser` (builds the app and uses it at phone and desktop size, a minute or two).
  Once per computer, first run `npx playwright install chromium`.
- Lint what you changed: `npx eslint src/path/to/File.jsx`

`npm run lint` already reports hundreds of errors and also reads old copies in `.kilo/worktrees/`.
Do not fix unrelated ones. Tests of code and content are in `__tests__/` folders under `src/`.
Browser tests are in `tests/`; import `test` from `tests/app.js`, which blocks the internet and fails on app errors.
GitHub runs both on every push (`.github/workflows/test.yml`).
Never skip or loosen a test to make it pass.

## Conventions

- Components are `.jsx` with a default export, in a folder with a lowercase first letter. Styles go in
  an `.scss` file beside the component, using the CSS variables in `src/scss/globals.css`.
- There are three themes: light, dark and full colour, the default. People choose one under More, Theme. Light and dark are in `src/scss/themes.scss`.
  Use the colour variables, so a style works in all three. `tests/themes.spec.js` fails on faint text in light and dark.
  Peng is always very dark grey.
- Import with the aliases in `vite.config.js`, such as `@components`, `@store` and `@utils`.
- Reuse what is in `src/components/ui/` and `src/components/icons/` before adding a component.
- User-facing text goes in the `strings` object in `src/data/config.js`, not in `src/data/strings.js`.
- The taper planner must never suggest an amount, a date or how often to cut down, not even as a default or
  an example. It works out targets only from what the person enters, shows them all before saving, and always
  shows the warning about fast reduction.
- Never use emojis in the app's text. `npm test` checks the content for them.
- A new activity needs an entry in `src/data/activities.js` and a loader in
  `src/components/activity/activityLoaders.js`. The loader key must equal the activity's `url`.
  Never change existing activity ids, because other code refers to them.
- `src/data/screens.js` lists which activity ids share the Home and More screens and show the tab bar.
- All scroll bars share `src/scss/scrollbars.scss`. Never style one anywhere else, except to hide it.
- Each main feature has its own tour, in `src/data/featureTours.js`, opened from the icon in its title bar.
  When you change a feature's screen or class names, update its tour. `tests/tours.spec.js` checks each step.
- `csp.js` lists the only other sites the app may use. A feature that needs a new one must add it there, and the
  browser tests fail until it does. It only reports for now and blocks nothing.
- React Compiler is not switched on in `vite.config.js`, although the README says it is.

## User data

- Personal data is encrypted in the IndexedDB database `ummi-db`. Follow `src/utils/smallWinsStorage.js`:
  `ensureKey()`, then `encryptJson()`, then `withStore()`. Never store it as plaintext or send it anywhere.
- For one small set of personal data, use an encrypted record in the existing `settings` store with
  `savePrivate()` and `loadPrivate()`, as `src/utils/daysCounterStorage.js` does. It needs no schema change.
- When moving old plaintext, delete it only after the encrypted copy was read back and matches
  (`savePrivateVerified()`).
- "Clear Your Data" and the passcode reset share one list of plaintext keys, `src/utils/plaintextData.js`.
  Add any personal key that is not encrypted there.
- Encrypted settings belong in `src/store/usePrivateStore.js`. `src/store/useAppStore.js` is saved
  unencrypted, so it holds non-sensitive settings only.
- A new store of personal data must also be added to `createMissingStores()` and the completeness check
  in `src/utils/db.js`, to the clearing in `clearIDB()` and `resetPasscode()`, and to the reset on lock in
  `src/main.jsx`. Missing one can lose or expose data.
- Keep encrypted data in a field called `payload`. Passcode changes re-encrypt every record that has one,
  through `reencryptAll()`, and `unlock()` finishes a change that was interrupted.
- Never delete or overwrite a record because it cannot be decrypted. Skip it, or keep a copy.
- Never change `APP_PRF_SALT` or `CIPHER_VERSION`: biometric unlock or existing entries would stop working.
- `src/utils/storage.js` is an unused older copy. Do not import it. `idb-keyval` is legacy storage.

## Definition of done

- ESLint reports nothing new in the files you changed, and you say what you could not test.
- For interface changes, look at the page at phone and desktop width, check the console and run
  `npm run test:browser`. If you change how a screen works on purpose, update its test in the same commit.
- For content changes, run `npm test`.
- For storage or security changes, run `npm test`: nothing may fail. A new
  store of personal data must also be filled in `addPersonalData()` and read in `readPersonalData()` in the test helpers.
- Check biometric unlock by hand on a real device, because the tests cannot.

## Boundaries

- Ask first: new dependencies, changes to `src/sw.js`, the database schema or encryption.
- Never push to `main` or `dev`: both are set up to deploy.
- Never commit `.env` files or keys, and never edit `dist/`.
