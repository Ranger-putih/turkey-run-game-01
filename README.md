# Thanksgiving Farm Escape — turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Ranger-putih/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Ranger-putih/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete, original turkey escape game for make.fun's **"Make the best turkey escape game"** bounty ($250, 20 paid places). The farmer wants you for Thanksgiving dinner — run 1000 m across the farmyard to the forest gate before he catches you.

## Play

Serve `game/` with any static server and open it in desktop Chrome — no build step, no network, no files outside `game/`:

```sh
node serve.ts
# → http://localhost:8080
```

| Control | Action |
| --- | --- |
| `Space` / `↑` / click | Jump (over fences, hay bales and the hot oven) |
| `↓` | Slide under the farmer's thrown carving knives |
| `←` / `→` | Dawdle / hurry (hurrying opens the gap to the farmer) |
| `P` / `Esc` | Pause |

## The run

- **The chase:** the farmer runs behind you. Dawdle, wade through mud or take a hit and he closes in — let him touch you and dinner is served.
- **Hazards:** the hot oven, fences, hay bales, mud puddles that grab your feet, and carving knives the farmer hurls at head height (slide under them — jumping into one hurts).
- **Pickups:** corn (+10), rare golden feathers (+50), very rare hearts (+1 life).
- **Goal:** reach the forest gate at **1000 m** to escape. 3 lives; a hit costs one and a brief moment of invulnerability.
- **Screens:** title, run with HUD (score / distance / lives + progress to the gate), and an end screen — **ESCAPED** or **CAUGHT** — with restart.
- **Sound:** fully synthesised WebAudio effects (wing flaps, pickups, the farmer's alarm, the escape fanfare). No audio files.

## Structure

Vanilla Canvas 2D, one clear job per file under `game/src/`:

| File | Job |
| --- | --- |
| `main.js` | Boot, fixed-step loop, screens |
| `config.js` | Tuning numbers + autumn palette |
| `input.js` | Keyboard + pointer actions |
| `random.js` | Seeded RNG (splitmix32) |
| `world.js` | Rules: spawning, collisions, chase, win/lose |
| `turkey.js` | The turkey: jump/slide physics + drawing |
| `farmer.js` | The farmer: chase, knife throws + drawing |
| `hazards.js` | Oven, fence, hay, mud, knives + drawing |
| `collectibles.js` | Corn, golden feather, heart + drawing |
| `render.js` | Farm, sky, forest gate, panels |
| `hud.js` | Score / distance / lives + warnings |
| `audio.js` | Synthesised WebAudio effects |
| `shots.js` | Deterministic screenshot scenes |

Screenshots are staged deterministically with `?shot=title|chase|jump|end&seed=7` — see `shots.json`. `main.ts` hands the entry in (`MAKEFUN_OUTPUT_DIR=out node main.ts`), writing `dossier.json` via `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
