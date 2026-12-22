# Ship Explorer 🌊⛵

An interactive portfolio you **sail through**. Instead of scrolling a page, you
pilot a little sailboat across an open sea and discover islands — each one a
milestone of my journey, marked by its own monument. Get close to an island to
reveal its story and the links behind it. Find all five to complete the game, and
ram the floating crates and buoys for bonus points.

Built with [Three.js](https://threejs.org/) and [Vite](https://vitejs.dev/).

> Made by **Mattia Jorgen Prugnoli** — Developer & Computer Engineer.
> Portfolio: [mjp-three.vercel.app](https://mjp-three.vercel.app/) · GitHub: [@iTzMattyz](https://github.com/iTzMattyz)

---

## ✨ Features

- **Sail a sea with real waves** — the swell moves the water itself, and the boat,
  the foam and everything afloat ride it. Physically-based sunset `Sky`, `Water` shader, atmospheric fog, and sky reflections on the boat and monuments.
- **Arcade boat physics** with momentum, drag, speed-sensitive steering, wave
  bobbing (pitch & roll), and a smooth chase camera.
- **Foam wake** that trails the boat in a V as it moves.
- **Five themed islands**, each with a distinct hand-built monument
  (lighthouse, university building, gears, game controller) or a loaded 3D model
  (a bronze/real figure on a pedestal), plus a glowing beacon to find it from afar.
- **Proximity info panels** that fade in when you approach an island, with links to
  the project, course or contact page it talks about.
- **Compass** with a marker per island, pointing to the ones still to find.
- **Adaptive resolution** — slow graphics chips render fewer pixels.
- **Destroyable objects** (buoys, barrels, crates) scattered across the sea that
  burst into debris when rammed.
- **Scoring & completion** — find every island to complete the game, then roam
  freely; smashed objects are bonus points.
- **Bilingual** (English / Italiano) chosen on a landing screen.
- **Desktop & mobile** — keyboard on desktop, an analog touch joystick on phones.

## 🎮 Controls

**Desktop**
| Key | Action |
| --- | --- |
| `W` / `↑` | Throttle forward |
| `S` / `↓` | Reverse |
| `A` / `←` | Steer left |
| `D` / `→` | Steer right |

**Mobile** — a virtual joystick appears bottom-left. Push up to accelerate, pull
down to reverse, left/right to steer (landscape recommended).

## 🚀 Getting started

Requires **Node.js 18+** and npm.

```bash
npm install      # install dependencies
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # production build → dist/
npm run preview  # preview the production build locally
npm test         # check that the wave shader and boat physics agree
```

> **Vite version note:** Vite is pinned to `^5` because newer Vite (6+/8) needs
> Node 20.19+/22.12+. On a newer Node you can bump Vite freely.

## 🌐 Deployment

`vite build` emits a static site to `dist/`. The Vite `base` is set to `./`
(relative paths), so the build works from any subfolder — including **GitHub
Pages**, **Vercel**, or **Netlify**. Just publish the `dist/` folder (or point
the host at the repo and use the `build` command above).

## 🗂️ Project structure

```
shipexplorer/
├─ index.html              # markup: canvas mount, loader, landing, HUD, popups
├─ vite.config.js          # base:'./' so it deploys anywhere
├─ public/
│  ├─ textures/waternormals.jpg   # normal map for the Water shader
│  └─ models/
│     ├─ personal.glb       # the author's model → "This is Me" island
│     └─ statue.glb         # fallback humanoid (recolored bronze)
└─ src/
   ├─ main.js              # bootstraps renderer/scene/camera + the game loop
   ├─ style.css            # all UI styling (HUD, landing, popups, joystick)
   ├─ core/
   │  ├─ Input.js          # keyboard + touch axes (throttle / steer)
   │  ├─ waves.js          # the swell: one table drives both the shader and the physics
   │  └─ loadModel.js      # GLTFLoader wrapper + fit-to-height helper
   ├─ world/
   │  ├─ Environment.js    # Sky, Water, sun, fog, lights, env reflections
   │  └─ Islands.js        # terrain, monuments, beacons, proximity & collision
   ├─ entities/
   │  ├─ Boat.js           # sailboat mesh + arcade physics + bobbing
   │  ├─ Wake.js           # pooled foam-puff trail
   │  └─ Destructibles.js  # floating targets + debris bursts
   ├─ ui/
   │  ├─ i18n.js           # UI strings (en / it)
   │  ├─ Landing.js        # language picker / start screen
   │  ├─ Compass.js        # strip with a marker per island
   │  ├─ InfoPanel.js      # proximity panel + discovery counter
   │  ├─ Score.js          # score HUD + "Game Completed" popup
   │  └─ Joystick.js       # analog touch joystick (Pointer Events)
   └─ data/
      └─ islands.js        # ← EDIT THIS: all island content & placement
```

## 🛠️ How it works

- **Rendering** — `main.js` sets up a `WebGLRenderer` (ACES tone mapping), a
  perspective camera, and a `setAnimationLoop` that each frame updates the boat,
  wake, destructibles, islands, environment, and chase camera, then renders.
- **The sea** — `Environment.js` uses Three's `Sky` and `Water` add-ons, and patches
  the flat `Water` shader with the swell from `waves.js`. The sea mesh follows the
  boat, detailed in the middle and coarse at the horizon. The sky
  is baked into an environment map (`PMREMGenerator`) so metallic surfaces
  reflect it. Fog colour is matched to the horizon haze.
- **The boat** — `Boat.js` builds a sailboat from primitives (pinched hull,
  cabin, mast, billowed sails, rigging, rudder). Physics are decoupled from the
  mesh: throttle integrates speed with drag, steering scales with speed and
  inverts in reverse, and the hull samples the swell to bob and tilt.
- **Islands are data-driven** — every island in `data/islands.js` declares a
  monument type, biome, accent colour, world position, and bilingual text.
  `Islands.js` builds the terrain, the matching monument (or a loaded `.glb`),
  scenery props, a light beacon, and handles proximity detection + collision.
- **Wake & destructibles** — `Wake.js` drops a recycled pool of flat foam quads
  behind the moving boat. `Destructibles.js` scatters floaters clear of islands
  and the start point; ramming one hides it, spawns falling/spinning debris, and
  awards points.
- **Scoring** — discovering an island (`InfoPanel` first-sight callback) and
  destroying an object both feed `Score.js`, which updates the HUD. `main.js` shows
  the completion popup once all islands are found and the last panel is closed.
- **Localization** — `i18n.js` holds chrome strings; islands carry their own
  `en`/`it` copy. The landing screen sets the language, applied to every
  `[data-i18n]` element and the open info panel.
- **Input** — `Input.js` merges keyboard and the touch `Joystick.js` into two
  normalized axes, so the same boat code serves desktop and mobile.

## 🎨 Customizing it for yourself

Almost everything lives in **`src/data/islands.js`**. For each island you can set:

- `monument`: `'statue' | 'lighthouse' | 'university' | 'gear' | 'controller'`
- `model`: a path to your own `.glb` in `public/models/` (overrides the built-in
  monument; auto-scaled and grounded). On the `statue` island it stands on a
  pedestal in its real materials.
- `biome`: `'tropical'` (palms) · `'rocky'` (boulders) · `'pine'` (firs)
- `accent`: hex colour for the beacon + monument highlights
- `position`: `{ x, z }` in the world
- `links`: buttons under the text, `{ href, en, it }`
- `content.en` / `content.it`: `eyebrow`, `title`, `description`

UI/chrome wording is in **`src/ui/i18n.js`**. Scoring values are constants in
`src/main.js` (`ISLAND_POINTS`) and `src/entities/Destructibles.js` (`points`,
`count`). The waves are the `WAVES` table in `src/core/waves.js`.

## 📜 Credits & licenses

- **[Three.js](https://github.com/mrdoob/three.js)** — MIT License.
- **`waternormals.jpg`** — from the Three.js examples.
- **`public/models/statue.glb`** — the "Xbot" rig from the Three.js examples
  (originally Adobe Mixamo); used only as a fallback figure. If you don't want to
  redistribute it, delete the file — the app falls back to a procedural figure.
- **`public/models/personal.glb`** — the author's own model.

Project code © Mattia Jorgen Prugnoli. Reuse of third-party assets is subject to
their respective licenses noted above.
