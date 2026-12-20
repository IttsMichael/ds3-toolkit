# DS3 Toolkit & Wiki

A fast, client-side Dark Souls III toolkit and text-first wiki for Patch 1.15.2 (Base Game, Ashes of Ariandel, and The Ringed City).

**Live site:** https://ittsmichael.github.io/ds3-toolkit/

## What's included

### Calculator (`/calc/`)
- Attack rating for every weapon, infusion, and upgrade level (one- or two-handed)
- Weapon buffs, spells, rings, motion values, and DPS from in-game attack timings
- Enemy defense and absorption, plus a per-weapon stat optimizer
- Full build planner with shareable build URLs

### Wiki (`/wiki/`)
- Text-first compendium with 1,047 entries across Areas, Bosses, Weapons, Shields, Armor, Items, Rings, Spells, Covenants, NPCs, and Lore/Mechanics
- Instant global search (`Ctrl+K`), automatic cross-links, NPC quest flowcharts, and full per-infusion upgrade tables

Everything runs in the browser—no backend, no accounts, and no tracking.

## Development

Requires Node.js 22.

```sh
npm install
npm run dev     # local dev server
npm test        # unit tests (calculation logic & wiki helpers)
npm run build   # type check and production build into dist/
```

Pushing to `master` runs the tests, builds all entry points, and deploys to GitHub Pages (`.github/workflows/pages.yml`).

## Game data

The JSON in `data/` is extracted from a legally owned PC copy of the game (Patch 1.15.2). Game files are never committed. To regenerate it you need Python 3, the `cryptography` package, and a clone of [soulsmods/Paramdex](https://github.com/soulsmods/Paramdex):

```sh
python extract/extract_params.py "<game_dir>" <paramdex_dir>
python extract/extract_frames.py "<game_dir>"
python extract/build_data.py <paramdex_dir>
```

`<game_dir>` is the `DARK SOULS III/Game` folder. The scripts only read from it.

## Project layout

- `landing/` – shared landing page
- `src/` – calculator, build planner, and calculation engine (`src/calc/`, `src/ui/`)
- `wiki/src/` – wiki frontend
- `data/` & `public/wiki/data/` – extracted game data and wiki JSON
- `extract/` – Python extraction scripts

## Credits

- Extraction and DPS method ported from [heyobi/ds3-frame-dps](https://github.com/heyobi/ds3-frame-dps) (MIT)
- Param layouts and names from [soulsmods/Paramdex](https://github.com/soulsmods/Paramdex)
- Animation event names from [Meowmaritus/DSAnimStudio](https://github.com/Meowmaritus/DSAnimStudio)
- Full credits (including fonts and icons) are listed on the calculator's Credits page

Unofficial fan project, not affiliated with or endorsed by FromSoftware or Bandai Namco. Dark Souls is a trademark of its owners.
