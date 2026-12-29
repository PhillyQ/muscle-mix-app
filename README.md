# muscle-mix-app

## Adding a move
1. Add it to `moves.json` and raise `rev` by one. Never lower `rev`: to undo a change, publish the old list with a higher number.
2. Run `node tools/moves.js`. It checks the list with the app's own rules and refreshes the built-in copy in `index.html`.
3. Push. The website and store apps from version 1.1 on load the new list the next time they open. No store review is needed.

`moves.json` is content only. New screens, features or muscles still need a store update.

## Store versions
`STORE_VERSION` in `index.html` is the version the next store build carries. `store-version.json` is the version that is live in each store: the store apps (1.3 on) show an "Update" banner when theirs is older. After a release is public, set that store's number to it and push. Never set it before the store has released that version.
