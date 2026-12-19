# Handing a build over for review

How a finished step is given to the product owner to try, as a private link, before it is shipped. The owner needs a link, not instructions to run the project.

## Steps

1. **Gate.** `npm run lint`, `npm test`, `npm run build`, `npm run shots` pass.
2. **Build for relative paths.** The hosted page is not served from `/travel-the-ukraine/`, so build with a relative base into a scratch folder:
   `npx vite build --base=./ --outDir <scratch>/site --emptyOutDir`
3. **Run the end-to-end check on exactly that build.** Serve the folder (`python3 -m http.server <port>` inside it) and run
   `node scripts/e2e-start.mjs http://localhost:<port>/index.html`.
   It drives a real Chrome: start by `Enter`, mouse and touch; language and mute saved across a reload; `Esc` and `P` ignored; blocked storage; a broken route. It exits 1 on any failure.
4. **Publish only the files the page loads.** `index.html`, the built `assets/index-*.js`, `assets/sounds.json`, the two `key-hint-*.webp` images and the sounds named in `Boot.ts` (`UI`, `START_HEALTHY`). Add the `claude:search` meta tag to `index.html`; keep the `<title>` in step with the artifact title. Publish with `publish_files` as a new private artifact (or republish the same slug).
5. **Open the published link** in a real browser and check the console for errors. The artifact frame blocks some capabilities (downloads, service workers, remote hosts), and the game uses none of them.
6. **Give the owner the link** and a list of what cannot be tried yet (stand-ins) and what only the owner can judge (sound, touch feel on a real phone, the look against the reference images).

## Rules

- The link is private to the owner; sharing is the owner's decision.
- Rebuild and republish after every change; the link shows the build it was made from, not the working tree.
- Only the committed outputs of `npm run art` are published; never the files of `travel-art-prepared/`.
