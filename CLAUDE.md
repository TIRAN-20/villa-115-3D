# Villa 115: website and 3D tour

A homepage (`index.html`) and a walkable three.js tour (`tour.html`) of a real rental villa. `npm run dev` to run, `npm run build` to build. The owner deploys `main` on Vercel.

## Where things are

- `src/home/`: the homepage. `config.js` holds the booking contacts, `data.js` the days, floor plan and seasons, `openTour` in `home.js` puts the tour in the page
- `tools/photos.mjs`: `node tools/photos.mjs FOLDER` turns `NN-name.jpg` files into the two sizes in `public/photos/`. If the sizes change, change the `srcset` widths in `index.html` and `home.js` too
- `tools/hero.sh`: `sh tools/hero.sh WIDE.mp4 TALL.mp4` makes the homepage's opening videos and their stills in `public/hero/`: wide for landscape screens, tall for portrait ones
- `src/main.js`: the tour's camera, controls and frame loop, and `still()`, which freezes one exact moment
- `src/files.js`: downloads the shapes and pictures. Phones get the half-size pictures in `public/villa/phone/`
- `src/world.js`: builds the villa: materials, glass, mirrors, water, sky, and what each room reflects. `order` stops walls speckling through each other
- `src/post.js`: the HDR path, tone mapped once at the end. New full-screen passes go in here
- `src/villa.js`, `src/nav.js`, `src/plan.js`: rooms and stops, where a visitor can walk, the floor plan
- `src/surfaces.js`: the table `M` picks maps and strengths for each material
- `src/greenery.js`: plants, trees and grass, instanced and seeded. `cull` picks what each room can see
- `src/sun.js`: `LOOK` sets exposure, contrast and sky tint for each zone, `STRENGTH` and `WARM` the sun
- `src/ao.js`: small shadows. `src/reflect.js`: floor, pool and glass. `src/air.js`: sun rays and haze
- `src/motion.js`: breeze, fans, pool light, dust. `MOVE` sets every strength
- `src/film.js`: `FILM` sets exposure, contrast, vignette and grain; `TRUE` holds the real colours measured in the photos
- `tools/pack.mjs`: makes `public/villa/` and `src/model.json` from the original model, which is kept in the older repository `villa-115-website-` (`public/assets`). Never edit those files by hand
- `tools/shot.mjs`: pictures of any stop: `npm run shot -- --at living,pool`

## Rules

- This is a real rental. Never add furniture, rooms, views or features it doesn't have.
- Don't change controls, camera positions, room sizes, the floor plan or where things stand.
- The tour only walks. The owner took out the dollhouse, guided tour, photo comparison and before/after switch: don't bring them back.
- Always daytime. No evening mode or rain.
- Keep it light: watch the download (about 8 MB, 4 MB on phones) and graphics memory with every change.
- Aim for 60 fps on a laptop and 30 on a phone. Use a lighter version on phones.
- Never use `Math.random` or the clock for visuals. Use `rng(seed)` and `time`.
- The tour only redraws when `wake()` is called. Wake it only for effects that are really moving.
- Respect the visitor's "reduced motion" setting (`calm` in `src/main.js`).
- The tour must keep working inside the homepage and on its own page.

## After a visual change

Run `npm run shot` before and after, and look at both pictures yourself.

## Look of the pages

- The photos carry the colour. Everything round them is plain: pale plaster background, near-black text, one deep pool green for buttons, sizes and the chosen item. The colours are the variables at the top of `src/home/home.css` and `src/style.css`; keep the two the same.
- One typeface, Instrument Sans, in 400 and 500, and 700 for the opening headline only. No capitals for labels, no coloured words in headings, no pills, badges, glows or gradients (the one shade is under the hero text, so it can be read).
- The opening video plays straight away: the owner doesn't want it revealed or covered. Only the words over it are animated, once and quietly
- The one special detail is the measuring line with the real room size, under the room photos and on the floor plan. Sizes come from `ROOMS` in `src/villa.js`.
- Plain words that are true of this villa. No full stop after headings, labels and buttons.
