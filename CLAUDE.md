# Worldcraft — Claude Code Project Guide

## Project Overview

Worldcraft is a Minecraft-inspired voxel game built with the **noa-engine** and **Babylon.js**. It features textured blocks, layered terrain, trees, caves, water, creatures with AI behaviors, shadows, and a hotbar UI.

All game source lives in `src/worldcraft/`.

## Key Architecture

| File | Purpose |
|---|---|
| `src/worldcraft/engine.js` | noa engine singleton — exports `noa` |
| `src/worldcraft/registration.js` | Block/material registration — exports `blockIDs`, `hotbarBlocks` |
| `src/worldcraft/worldgen.js` | Procedural terrain generation |
| `src/worldcraft/utils.js` | **Shared utilities** — `decay()`, `smooth()`, `getTerrainHeight()`, `registerCreatureMesh()` |
| `src/worldcraft/shadows.js` | Shadow system — exports `setCreatureShadows()`, `setMeshShadows()`, `getShadowCasterCount()` |
| `src/worldcraft/entities.js` | Player character (Steve-style mesh + first-person pickaxe) |
| `src/worldcraft/actions.js` | Input handling, hotbar, block placing/breaking, FPS display |
| `src/worldcraft/index.js` | Entry point — imports all modules |
| `src/worldcraft/index.html` | HTML shell with UI elements |

### Creature Files (self-contained modules)

| File | Type | Behavior |
|---|---|---|
| `pigs.js` | Ground passive | Wander + idle, reference pattern for ground creatures |
| `cows.js` | Ground passive | Wander + idle, larger body |
| `chickens.js` | Ground passive | Wander + peck behavior |
| `diggers.js` | Ground active | Sniff + dig cycle, breaks blocks |
| `kaboomers.js` | Ground active | Explosive creatures with propeller hats |
| `sliders.js` | Ground active | Sliding/skating movement |
| `speedpigs.js` | Ground active | Fast-moving pigs with sprint behavior |
| `birds.js` | Flying boid | Flocking behavior (separation/alignment/cohesion) |
| `elephants.js` | Flying (low) | Dumbo-style flying with ear flaps |
| `pegasus.js` | Flying | Winged horse with fly/glide states |
| `butterflies.js` | Flying | Small fluttering creatures |
| `octopus.js` | Amphibious | Camouflage + ink defense, per-instance materials |

### Environment

| File | Purpose |
|---|---|
| `sun.js` | Animated sun disc |
| `stars.js` | Starfield background |
| `clouds.js` | Cloud layer |

## Critical Conventions

### Code Style
- Use `var` throughout (not `let`/`const`) — this is the established codebase convention
- No TypeScript, no JSX — plain ES module JavaScript with Babylon.js imports
- Build with Vite: `npx vite build` or dev server: `npx vite --port 3000`

### Animation (Frame-Rate Independence)
**ALWAYS** use utilities from `src/worldcraft/utils.js` for time-dependent animation:
- `decay(factor, dt)` — for multiplicative decay: `value *= decay(0.85, dt)`
- `smooth(factor, dt)` — for target interpolation: `value += (target - value) * smooth(0.1, dt)`
- **NEVER** use raw `*= 0.85` or `* 0.1` — these are frame-rate dependent

### Materials
- Always set `ambientColor` equal to `diffuseColor` on every material
- Keep `emissiveColor` low (0.02-0.14) for subtle fill
- Keep `specularColor` low (0.0-0.15) for matte Minecraft look
- All material names must be globally unique

### Creature Mesh Registration
Always use the shared helper from `utils.js`:
```js
import { registerCreatureMesh } from './utils'
import { setCreatureShadows } from './shadows'

registerCreatureMesh(root, [body], setCreatureShadows)  // ground creatures
registerCreatureMesh(root, [], setCreatureShadows)       // flying (high altitude)
```

### Terrain Height
Use the shared `getTerrainHeight(x, z, maxY)` from `utils.js`:
- Default `maxY=50` works for flying creatures
- Pass `40` for ground creatures: `getTerrainHeight(sx, sz, 40)`

### Shadows
- Ground creatures: only body mesh casts shadows (pass `[body]` to `registerCreatureMesh`)
- Flying high (birds, butterflies): no shadow casting (pass `[]`)
- Flying low (elephants): body casts shadow (pass `[body]`)
- Player entity uses `setMeshShadows()` directly (all meshes cast)

## Port Restrictions

- **NEVER use port 4001** — it is reserved
- Use port 3000 for the dev server: `npx vite --port 3000`

## Build & Test

```bash
npx vite --port 3000          # Dev server
npx vite build                 # Production build to docs/
```

## Slash Commands (Skills)

Claude Code has these project-specific skills available. **When completing tasks, check if any skill files need updating to reflect new patterns or conventions — update them proactively.**

### `/add-creature` — Add New Creature / Mob / Block
- **Location:** `.claude/commands/add-creature.md`
- **Purpose:** Step-by-step guide + code template for adding new creatures or blocks to the game
- **Contains:** Full annotated creature template using utils.js, shadow setup, AI patterns, block registration guide, testing checklist
- **When to update:** When creature patterns change, new utilities are added to utils.js, or shadow/registration APIs change

### `/simplify` — Code Review and Cleanup
- **Location:** `.claude/commands/simplify.md`
- **Purpose:** Three-agent parallel review (reuse, quality, efficiency) of changed code, then fix all issues
- **Contains:** Specific patterns to check for in this codebase (frame-rate independence, utils usage, material conventions, debug code)
- **When to update:** When new anti-patterns are discovered or new shared utilities are added

### `/learn` — Task Evaluation and Learning Extraction
- **Location:** `~/.claude/commands/learn.md` (global)
- **Purpose:** Self-evaluate completed tasks, extract project-specific learnings, save to `.claude/skills/`
- **When to use:** After completing significant tasks to capture patterns and gotchas

## Maintaining Skills

**Skills should be kept up to date.** When you:
- Add new shared utilities to `utils.js` → update `/add-creature` template
- Change shadow or registration APIs → update `/add-creature` template
- Discover new anti-patterns → update `/simplify` checklist
- Establish new conventions → update this CLAUDE.md

If a skill's template code no longer matches the codebase patterns, fix it proactively.
