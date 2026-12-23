# Ship Explorer

My portfolio as a small sailing game. You steer a boat, look for five islands,
and each one tells you something about me: school, university, work, free time
and how to contact me. There are also crates, barrels and buoys to ram for extra
points.

Play it here: [interactive-portfolio-self-eight.vercel.app](https://interactive-portfolio-self-eight.vercel.app/)

It runs on desktop and phones, in English and Italian. It is built with
[Three.js](https://threejs.org/) and [Vite](https://vitejs.dev/).

If you would rather read a normal page, there is one at
[mjp-three.vercel.app](https://mjp-three.vercel.app/).

## Controls

| Key | Action |
| --- | --- |
| `W` / `↑` | Forward |
| `S` / `↓` | Reverse |
| `A` / `←` | Steer left |
| `D` / `→` | Steer right |

On a phone, use the joystick at the bottom left. Landscape works best.

The compass at the top has a marker for each island. Once you have found all
five, the game is complete and you can keep sailing.

## Running it

You need Node.js 18 or later.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # writes the static site to dist/
npm run preview  # serves the build locally
npm test         # waves and compass
```

Vite stays on version 5 because newer versions need a newer Node. The build uses
relative paths, so `dist/` can be hosted in any folder.

## Where things are

```
public/
  models/              personal.glb (me) and statue.glb (fallback figure)
  textures/            normal map for the water
src/
  main.js              scene setup and game loop
  style.css
  core/
    Input.js           keyboard and touch input
    waves.js           the swell, used by both the shader and the boat
    loadModel.js       loads a .glb and scales it
  world/
    Environment.js     sky, water, sun, fog and lights
    Islands.js         terrain, monuments, collisions
  entities/
    Boat.js            boat mesh and physics
    Wake.js            foam behind the boat
    Destructibles.js   floating objects and debris
  ui/                  landing screen, compass, info panel, score, joystick
    i18n.js            interface text in both languages
  data/
    islands.js         island text, links and positions
```

## How it works

**Sea.** The water is Three's `Water` add-on, which is flat, so I patch its shader
to add a swell. The waves are listed once, in the `WAVES` table in `waves.js`. The
shader and the boat physics both read that table, and a test checks that they
agree. The sea mesh follows the boat, with more detail near it.

**Boat.** The boat is made from basic shapes. It has momentum and drag, turns
according to its speed, and tilts with the waves under the hull.

**Islands.** Each entry in `islands.js` sets the monument, the vegetation, the
colour, the position and the text. `Islands.js` builds the island from that and
shows its panel when you get close.

**Wake.** The foam reuses a fixed set of flat shapes instead of creating new ones.

**Slow devices.** The game lowers its resolution when the graphics chip can't keep up.

## Making your own

Most of what you need to change is in `src/data/islands.js`:

- `monument`: `'statue'`, `'lighthouse'`, `'university'`, `'gear'` or `'controller'`
- `model`: path to your own `.glb` in `public/models/`, used instead of the monument
- `biome`: `'tropical'` (palms), `'rocky'` (boulders) or `'pine'` (firs)
- `accent`: colour of the beacon and the monument details
- `position`: `{ x, z }`
- `links`: buttons under the text, `{ href, en, it }`
- `content.en` and `content.it`: `eyebrow`, `title` and `description`

The rest of the interface text is in `src/ui/i18n.js`. Points are set by
`ISLAND_POINTS` in `src/main.js` and `points` in `src/entities/Destructibles.js`.

## Credits and licences

- [Three.js](https://github.com/mrdoob/three.js), MIT License.
- `waternormals.jpg` comes from the Three.js examples.
- `statue.glb` is the "Xbot" model from the Three.js examples, originally from
  Adobe Mixamo. It is only a fallback. If you don't want to redistribute it,
  delete it and the game draws a simple figure instead.
- `personal.glb` is my own model.

The project code is © Mattia Jorgen Prugnoli. Third-party files keep their own licences.
