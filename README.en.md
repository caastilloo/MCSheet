<p align="center">
  <img src="src-tauri/icons/128x128.png" width="96" alt="MCSheet">
</p>

<h1 align="center">MCSheet</h1>

<p align="center">
  <b>A technical Minecraft Java cheat sheet to keep open on your second monitor.</b><br>
  Villagers, enchanting, farms, seed map, mods and the numbers you always forget.
</p>

<p align="center">
  <a href="https://github.com/caastilloo/MCSheet/actions/workflows/tests.yml"><img src="https://github.com/caastilloo/MCSheet/actions/workflows/tests.yml/badge.svg" alt="Tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/platform-Windows-0078D6.svg" alt="Windows">
  <img src="https://img.shields.io/badge/Minecraft%20Java-1.20%20to%2026.x-4ade80.svg" alt="Minecraft Java 1.20 to 26.x">
  <a href="README.md"><img src="https://img.shields.io/badge/lang-Español-lightgrey.svg" alt="Español"></a>
</p>

<p align="center">
  <a href="docs/video/mcsheet-promo.mp4"><picture>
    <source srcset="https://github.com/caastilloo/MCSheet/raw/main/docs/img/mcsheet-preview.avif" type="image/avif">
    <img src="docs/img/mcsheet-preview.webp" alt="MCSheet in action" width="900">
  </picture></a><br>
</p>

## Contents

<div align="center">

| About MCSheet | Using it | For developers |
|---|---|---|
| [Why it exists](#why-it-exists) | [Installation](#installation) | [How it works](#how-it-works) |
| [What it does](#what-it-does) | [Shortcuts](#shortcuts) | [Development](#development) |
| [Limitations](#limitations) | [Legal notice](#legal-notice) | [Credits](#credits) |

</div>

## Why it exists

When I play technical Minecraft I always end up with ten browser tabs open: the wiki to check what a villager sells, a calculator for the anvil order, ChunkBase to find a structure, YouTube to find a farm that works in my version... MCSheet puts all of that in one window you can keep on top of the game, with just enough information to glance at and keep playing.

It is not a beginner's guide. It is made for people who already know how to play and just need to remember something.

## What it does

### Villagers
What each profession buys and sells, with prices and levels. There is a summary view with the important trades of each villager and a per-level view with all of them. The data comes straight from the game files.

### Enchanting
Pick an item and the best enchantments are already selected (you can change them). On the right it works out the **optimal anvil order**: it tries every possible combination and tells you which book goes with which, how many levels each step costs and the total, without any step reaching "Too Expensive".

### Farms and machines
More than 100 farms, machines, dupers and builds, with their difficulty and an approximate rate (~X/h). It does not explain how to build them: it sends you straight to **Planet Minecraft schematics** and **YouTube videos filtered by your version**. Huge farms (iron, bamboo, TNT tree farms...) have their own filter.

### Seed map
Type the seed and see the biomes and structures of the Overworld, the Nether and the End, like ChunkBase but inside the app and offline. Villages, temples, mansions, monuments, ancient cities, trial chambers, strongholds, bastions, End cities, slime chunks... Clicking a structure copies its `/tp`. It has shortcuts to the world spawn and the nearest stronghold, and it understands coordinates pasted from F3.

### Mods
The most used Fabric mods for technical play (Litematica, Carpet, MiniHUD, Tweakeroo, Sodium...) with their downloads, whether they are client or server side and whether **they already have a build for your game version**, checked live on Modrinth.

### Reference
Mob cap, useful keys, redstone component delays, technical concepts, every villager's job block and four calculators: Nether coordinates, chunk and region, ticks and comparator signal.

### Made to sit next to the game
- **Global search** (Ctrl K): type "sticks", "mending" or "observer" and get the answer directly.
- **Always on top**: with the pin the window stays above the game.
- **Ctrl + Shift + M** shows or hides it even while you are in Minecraft.
- Choose your **Java version** (1.20 to 26.x) and whatever does not exist in it is hidden: the mace, the spear, trial chambers, farms that stopped working...
- In **Spanish and English**, with the official in-game names in each language.
- Adjustable interface size and an option to open it when Windows starts.

## Installation

1. Download the `MCSheet_x.y.z_x64-setup.exe` installer from the [latest release](https://github.com/caastilloo/MCSheet/releases/latest).
2. Run it. The installer is not signed, so Windows may show *"Windows protected your PC"*: click **More info → Run anyway**.
3. The first time it opens it downloads the game textures from Mojang's servers (it takes a few seconds). After that it works offline, except for the Mods section.

Requirements: Windows 10 or 11.

## Shortcuts

| Key | What it does |
|---|---|
| `Ctrl K` | Open search |
| `Ctrl Shift M` | Show or hide the app, also from inside the game (can be turned off in settings) |
| `+` / `-` / `0` | On the map, zoom in, zoom out and go back to 0, 0 |

## How it works

It is a desktop app built with **Tauri 2**: the interface in React and TypeScript, and the native side in Rust.

| Part | What it does |
|---|---|
| `src-tauri/src/lib.rs` | Downloads the official `client.jar` the first time, extracts only the textures in use and serves them to the interface through its own protocol (`mc://`). It also registers the global shortcut and the start with Windows option. |
| `src-tauri/src/map.rs` | Seed map commands: biomes in tiles, structures, strongholds, spawn and slime chunks. |
| `src-tauri/cubiomes` | [cubiomes](https://github.com/Cubitect/cubiomes), the C library that replicates Minecraft world generation. It is compiled together with the app by `build.rs`. |
| `src/data` | Game data (trades, enchantments, biomes, Spanish and English names) generated from Mojang's jar with `npm run game-data`, plus the hand written data (farms, reference, mods). |
| `src/lib/anvil.ts` | Optimal anvil order with dynamic programming over every subset of books. |
| `src/lib/mapView.ts` | Map engine: draws on a canvas in tiles requested from Rust depending on the zoom, with a cache. |
| `src/pages` | One page per module. |

Some decisions:

- **The textures are not bundled.** They belong to Mojang, so the app downloads them from Mojang's servers on your computer and they are never redistributed. That is also why the installer is small.
- **Names come from the game itself**, from the `es_es` and `en_us` language files, so they match exactly what you see in game.
- **The map works offline**: cubiomes generates everything on your computer and nothing is sent anywhere.

## Development

Requirements: Node.js 22 or newer, [Rust](https://rustup.rs/) and the Visual Studio C++ build tools (Tauri needs them and they also compile cubiomes).

```bash
npm install
npm run app          # opens the app in development mode
npm test             # interface tests (anvil, search, data, translations)
npm run lint         # oxlint
npm run release      # builds the installer in src-tauri/target/release/bundle
npm run game-data    # regenerates the game data from Mojang's jar
```

The map tests are in Rust (`cargo test` inside `src-tauri`) and check that world generation works for every version the app offers.

Layout:

```
src/              interface (React)
  pages/          one file per module
  components/     shared pieces (top bar, search, settings, welcome...)
  data/           game data and hand written data
  lib/            logic (anvil, search, languages, versions, map...)
src-tauri/        native side (Rust) and map generator (cubiomes)
scripts/          game data generation
tests/            tests
```

## Limitations

- **Minecraft Java only**, 1.20 to 26.x. No Bedrock.
- **Only tested on Windows.** Tauri also builds for macOS and Linux, but I have not tried them.
- **Farm rates are approximate.** They depend a lot on the design, the size and the loaded chunks.
- **The map uses 1.21.4 generation for later versions**, because that is as far as cubiomes goes. If a new version changes biome generation, the map may not match exactly.

## Legal notice

MCSheet is a personal project. **NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.** Minecraft is a trademark of Mojang AB. Game textures and names are downloaded from Mojang's official servers on each user's computer and are not included in this repository or in the installer.

## Credits

- Map generation by [cubiomes](https://github.com/Cubitect/cubiomes) from Cubitect (MIT).
- Mod data from the public [Modrinth](https://modrinth.com/) API.
- Built with [Tauri](https://tauri.app/), [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [Motion](https://motion.dev/) and [shadcn/ui](https://ui.shadcn.com/) components.
- Icons by [Lucide](https://lucide.dev/) (ISC) and the [Inter](https://rsms.me/inter/) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/) typefaces (SIL Open Font License).
