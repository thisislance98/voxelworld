# Add New Creature / Mob / Block

Add a new creature, mob, or block type to the Worldcraft voxel game.

## User Input

$ARGUMENTS

If the user hasn't specified what to add, ask them:
- **Type**: creature/mob OR block
- **Name**: e.g. "chicken", "zombie", "gold ore"
- **Brief description**: appearance, behavior, colors

---

## Project Architecture

This is a **noa-engine** voxel game (Minecraft-like) using **Babylon.js** for rendering. All game source lives in `src/worldcraft/`.

### Key Files

| File | Purpose |
|---|---|
| `src/worldcraft/engine.js` | noa engine instantiation, exports `noa` singleton |
| `src/worldcraft/registration.js` | Block/material registration, exports `blockIDs` and `hotbarBlocks` |
| `src/worldcraft/worldgen.js` | Terrain generation using `blockIDs` |
| `src/worldcraft/entities.js` | Player character (Minecraft Steve-style box mesh) |
| `src/worldcraft/utils.js` | **Shared utilities** — `decay()`, `smooth()`, `getTerrainHeight()`, `registerCreatureMesh()` |
| `src/worldcraft/shadows.js` | Shadow system, exports `setCreatureShadows()`, `setMeshShadows()` |
| `src/worldcraft/pigs.js` | Pig mob — reference pattern for passive ground creatures |
| `src/worldcraft/birds.js` | Bird mob — reference pattern for flying boid creatures |
| `src/worldcraft/octopus.js` | Octopus mob — reference pattern for creatures with special abilities + per-instance materials |
| `src/worldcraft/actions.js` | Controls, hotbar, block placing/breaking |
| `src/worldcraft/index.js` | Entry point — imports all modules |

---

## Adding a CREATURE or MOB

Create a new file at `src/worldcraft/<name>.js` following the established pattern from `pigs.js` (ground) or `birds.js` (flying).

### Required Structure (follow this exact pattern)

```js
// 1. IMPORTS — always need these
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'
import { noa } from './engine'
import { setCreatureShadows } from './shadows'
import { decay, smooth, getTerrainHeight, registerCreatureMesh } from './utils'

// 2. MATERIALS — define shared materials with diffuse + ambient + emissive + specular
// Use noa.rendering.makeStandardMaterial('unique_name')
// ALWAYS set ambientColor = same as diffuseColor
// Keep emissiveColor LOW (0.02-0.14) for subtle fill light
// Keep specularColor LOW (0.0-0.1) for matte Minecraft look
var scene = noa.rendering.getScene()

var bodyMat = noa.rendering.makeStandardMaterial('<name>_body')
bodyMat.diffuseColor = new Color3(r, g, b)
bodyMat.ambientColor = new Color3(r, g, b)   // always matches diffuseColor
bodyMat.emissiveColor = new Color3(r*0.12, g*0.12, b*0.12)
bodyMat.specularColor = new Color3(0.08, 0.08, 0.08)

// 3. MESH BUILDER FUNCTION — returns { root, legs, head, tail, ... }
function create<Name>Mesh() {
    // Root mesh (invisible parent)
    var root = new Mesh('<name>-root', scene)
    root.isVisible = false

    // Body parts using CreateBox with dimensions in ~0.1-0.8 range
    var body = CreateBox('<name>-body', { width: W, height: H, depth: D }, scene)
    body.material = bodyMat
    body.parent = root
    body.position.y = Y  // position relative to root

    // ... more body parts (head, legs, eyes, etc.)

    // CRITICAL: Register with noa + set up shadows using shared utility
    // Pass [body] (or other large meshes) as shadow casters
    // Pass [] for flying creatures too high/small to need shadows
    registerCreatureMesh(root, [body], setCreatureShadows)

    return { root, legs: { fl, fr, bl, br }, head, tail }
}

// 4. ENTITY SPAWNING — use noa.entities.add()
var WIDTH = 0.55   // collision box width
var HEIGHT = 0.65  // collision box height
var NUM = 8        // how many to spawn
var SPAWN_RADIUS = 25

var entities = []

function spawn<Name>(px, py, pz) {
    var mesh = create<Name>Mesh()
    var eid = noa.entities.add(
        [px, py, pz], WIDTH, HEIGHT,
        mesh.root, [0, 0, 0], true, true
    )
    // Add movement component
    noa.entities.addComponent(eid, noa.entities.names.movement, {
        maxSpeed: 2, moveForce: 12, responsiveness: 8,
        runningFriction: 0, standingFriction: 2,
        jumpImpulse: 6, jumpForce: 6, jumpTime: 200, airJumps: 0,
    })
    // Add terrain collision (skip for flying creatures)
    noa.entities.addComponent(eid, noa.entities.names.collideTerrain)

    var entity = {
        eid, mesh,
        walkPhase: Math.random() * Math.PI * 2,
        aiTimer: 0, aiAction: 'idle',
        targetHeading: 0,
    }
    entities.push(entity)
    return entity
}

// 5. DELAYED SPAWN (wait for terrain) — use shared getTerrainHeight
setTimeout(function () {
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var spawned = 0
    for (var attempt = 0; attempt < 100 && spawned < NUM; attempt++) {
        var angle = Math.random() * Math.PI * 2
        var dist = 8 + Math.random() * SPAWN_RADIUS
        var sx = Math.floor(playerPos[0] + Math.cos(angle) * dist)
        var sz = Math.floor(playerPos[2] + Math.sin(angle) * dist)
        var sy = getTerrainHeight(sx, sz, 40)  // use 40 for ground, 50 for flying
        if (sy > 10 && sy < 50) {
            spawn<Name>(sx + 0.5, sy + 0.5, sz + 0.5)
            spawned++
        }
    }
}, 3500)  // stagger after pigs (3000) and diggers (4000)

// 6. AI SYSTEM — tick handler for behavior
function updateAI(entity, dt) {
    entity.aiTimer -= dt
    if (entity.aiTimer <= 0) {
        if (Math.random() < 0.45) {
            entity.aiAction = 'walk'
            entity.targetHeading = Math.random() * Math.PI * 2
            entity.aiTimer = 1500 + Math.random() * 3000
        } else {
            entity.aiAction = 'idle'
            entity.aiTimer = 1000 + Math.random() * 2500
        }
    }
    var moveState = noa.entities.getMovement(entity.eid)
    if (!moveState) return
    if (entity.aiAction === 'walk') {
        moveState.heading = entity.targetHeading
        moveState.running = true
    } else {
        moveState.running = false
    }
}

// 7. ANIMATION SYSTEM — beforeRender handler for visuals
// Use decay() and smooth() from utils for frame-rate-independent animation
function animate(entity, dt) {
    var moveState = noa.entities.getMovement(entity.eid)
    if (!moveState) return
    var legs = entity.mesh.legs
    if (moveState.running) {
        entity.walkPhase += 8 * (dt / 1000)
        var swing = Math.sin(entity.walkPhase) * 0.5
        legs.fl.rotation.x = swing
        legs.br.rotation.x = swing
        legs.fr.rotation.x = -swing
        legs.bl.rotation.x = -swing
        entity.mesh.root.rotation.y = moveState.heading
    } else {
        // Frame-rate-independent decay — ALWAYS use decay() from utils
        var d = decay(0.85, dt)
        legs.fl.rotation.x *= d
        legs.fr.rotation.x *= d
        legs.bl.rotation.x *= d
        legs.br.rotation.x *= d
    }
}

// 8. HOOK INTO ENGINE
noa.on('tick', function (dt) {
    for (var i = entities.length - 1; i >= 0; i--) {
        var e = entities[i]
        var posData = noa.entities.getPositionData(e.eid)
        if (!posData) { entities.splice(i, 1); continue }
        if (posData.position[1] < -50) {
            noa.entities.deleteEntity(e.eid)
            entities.splice(i, 1); continue
        }
        updateAI(e, dt)
    }
})

noa.on('beforeRender', function (dt) {
    for (var i = 0; i < entities.length; i++) {
        animate(entities[i], dt)
    }
})

console.log('[worldcraft] <Name> module loaded!')
```

### Then register in index.js

Add `import './<name>'` to `src/worldcraft/index.js` (after existing creature imports like pigs/diggers).

### Mesh Design Guidelines

- All meshes are built from **boxes** (`CreateBox`) — this is a voxel game
- Optionally use `CreateCylinder` from `@babylonjs/core/Meshes/Builders/cylinderBuilder` (diggers import this)
- Body part sizes typically range from 0.02 (tiny detail) to 0.75 (large body)
- Position parts relative to root; `y=0` is the ground/feet level
- For animated pivots (swinging limbs), create invisible `new Mesh('pivot-name', scene)` parents
- Use `mesh.rotation.z` for ear tilts, `mesh.rotation.x` for leg swing, `mesh.rotation.y` for facing direction
- Assign UNIQUE material names (first arg to `makeStandardMaterial`) — duplicates crash
- ALWAYS set `ambientColor` equal to `diffuseColor` on every material

### Animation Guidelines

- **ALWAYS** use `decay(factor, dt)` for multiplicative decay (e.g. leg settling, rotation dampening)
- **ALWAYS** use `smooth(factor, dt)` for interpolation toward a target (e.g. banking, posture smoothing)
- **NEVER** use raw `*= 0.85` or `* 0.1` — these are frame-rate dependent
- Common decay factors: `0.85` (fast settle), `0.90` (medium), `0.95` (slow/heavy)
- Common smooth factors: `0.05` (slow/heavy), `0.10` (medium), `0.15` (snappy)

### Shadow Guidelines

- **Ground creatures**: pass `[body]` to `registerCreatureMesh` — only body casts shadow
- **Flying creatures (high altitude)**: pass `[]` — no shadow casting (too high/small)
- **Flying creatures (low altitude)**: pass `[body]` — body casts shadow (e.g. elephants, pegasus)

### AI Behavior Ideas

- **Passive**: wander + idle (like pigs)
- **Special ability**: sniff → dig cycle (like diggers — they break blocks with `noa.setBlock(0, x, y, z)`)
- **Hostile**: track player position via `noa.entities.getPositionData(noa.playerEntity).position`
- **Flying**: skip `collideTerrain`, set gravity to 0, control velocity directly (like birds)
- **Jumping**: set `moveState.jumping = true` when stuck (speed < threshold)
- **Camouflage**: sample surrounding blocks and change material colors (like octopus)

---

## Adding a BLOCK

Modify `src/worldcraft/registration.js` to add the new block.

### Steps

1. **Register material(s)** — choose ONE approach:

   ```js
   // Color-based (simple):
   reg.registerMaterial('gold', { color: [0.95, 0.78, 0.15] })

   // Texture-based (import a PNG from src/textures/):
   import goldURL from '../textures/gold.png'
   reg.registerMaterial('gold', { textureURL: goldURL })

   // Atlas-based (if adding to terrain_atlas.png):
   reg.registerMaterial('gold', { textureURL: atlasURL, atlasIndex: N })
   ```

2. **Register the block** — add after existing block registrations:

   ```js
   // Simple block (same material all sides):
   blockIDs.gold = reg.registerBlock(_id++, { material: 'gold' })

   // Multi-face block (top, bottom, sides):
   blockIDs.myBlock = reg.registerBlock(_id++, {
       material: ['top_mat', 'bottom_mat', 'side_mat'],
   })

   // Transparent / fluid / non-solid — see block property reference below
   ```

3. **Add to hotbar** (if placeable by player) — add to the `hotbarBlocks` array:

   ```js
   { id: blockIDs.gold, name: 'Gold' },
   ```

4. **Add to worldgen** (if spawns naturally) — modify `src/worldcraft/worldgen.js`:
   - Import: `import { blockIDs } from './registration'` (already imported)
   - Add generation logic in `decideBlock()` function using Y-level, noise, or `hash2d`

### Block Property Reference

| Property | Type | Description |
|---|---|---|
| `material` | string or [top, bottom, sides] | Material name(s) |
| `opaque` | boolean (default true) | Whether light passes through |
| `solid` | boolean (default true) | Whether entities collide with it |
| `fluid` | boolean (default false) | Whether it acts as fluid (swimming) |
| `blockMesh` | Mesh | Custom mesh instead of cube |
| `onCustomMeshCreate` | function(mesh) | Position/rotate custom mesh instances |

### Material Options Reference

| Property | Type | Description |
|---|---|---|
| `color` | [r, g, b] or [r, g, b, a] | Flat color (0-1 range) |
| `textureURL` | string (imported URL) | Texture file path |
| `atlasIndex` | number | Sub-tile index in atlas texture |
| `texHasAlpha` | boolean | Texture has transparency |

---

## Testing Checklist

After adding content:
1. Run `npx vite --port 3000` and verify in browser
2. For creatures: confirm they spawn, walk around, animate, and don't fall through terrain
3. For blocks: confirm they appear in hotbar (if added), can be placed and broken
4. Check browser console for errors — common issues:
   - Duplicate material names → crash
   - Missing texture import → invisible block
   - Forgetting `registerCreatureMesh()` → invisible creature with no shadows
   - Missing import in `index.js` → module never loads
   - Using raw `*= 0.85` instead of `decay(0.85, dt)` → frame-rate dependent animation

## Important Constraints

- **NEVER touch port 4001** — use port 3000 or another port for dev server
- All mesh names must be UNIQUE strings (first arg to CreateBox, CreateCylinder, etc.)
- All material names must be UNIQUE strings (first arg to makeStandardMaterial)
- Creature files are self-contained modules — they self-register via `noa.on('tick', ...)` and `noa.on('beforeRender', ...)`
- Block IDs auto-increment via `_id++` — just add new blocks at the end
- Textures go in `src/textures/` as PNG files
- Use `var` throughout (not `let`/`const`) — this is the codebase convention
