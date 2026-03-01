
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setMeshShadows } from './shadows'
import { sunState } from './sun'


/*
 *
 *      Puffy Block Clouds
 *
 *      Voxel-style clouds built from merged box meshes that
 *      drift across the sky and cast shadows on the terrain.
 *
 *      Clouds are spawned in a ring around the player and
 *      recycled when they drift too far away.
 *
 *      IMPORTANT: noa uses a custom octree for rendering.
 *      Meshes must be added via noa.rendering.addMeshToScene()
 *      or they won't appear. Non-parented meshes are automatically
 *      rebased by noa when the origin shifts, so we store world
 *      positions separately and only adjust for drift.
 *
 */


// ============================================================
//   Constants
// ============================================================

var CLOUD_HEIGHT = 55           // y-level clouds float at
var CLOUD_BLOCK_SIZE = 2.5      // size of each cloud voxel
var CLOUD_SPEED = 0.8           // blocks per second drift speed
var CLOUD_WIND_DIR = [1, 0, 0.3]  // wind direction (normalized below)
var CLOUD_SPAWN_RADIUS = 140    // how far out to spawn clouds
var CLOUD_DESPAWN_RADIUS = 180  // when to recycle a cloud
var NUM_CLOUDS = 18             // total number of cloud entities
var CLOUD_OPACITY = 0.92        // slight translucency

// ============================================================
//   Day / Night cloud color presets
// ============================================================

// daytime emissive colors (original values)
var CLOUD_TOP_DAY = { r: 0.85, g: 0.87, b: 0.92 }
var CLOUD_BOT_DAY = { r: 0.65, g: 0.68, b: 0.75 }

// nighttime emissive colors — much darker, slight blue tint
var CLOUD_TOP_NIGHT = { r: 0.08, g: 0.08, b: 0.14 }
var CLOUD_BOT_NIGHT = { r: 0.05, g: 0.05, b: 0.10 }

// sunset/sunrise emissive — warm tones
var CLOUD_TOP_SUNSET = { r: 0.75, g: 0.45, b: 0.35 }
var CLOUD_BOT_SUNSET = { r: 0.55, g: 0.30, b: 0.25 }

function smoothstep(edge0, edge1, x) {
    var t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
    return t * t * (3 - 2 * t)
}

function lerpVal(a, b, t) {
    return a + (b - a) * t
}

// normalize wind direction
var windLen = Math.sqrt(
    CLOUD_WIND_DIR[0] * CLOUD_WIND_DIR[0] +
    CLOUD_WIND_DIR[1] * CLOUD_WIND_DIR[1] +
    CLOUD_WIND_DIR[2] * CLOUD_WIND_DIR[2]
)
var windX = CLOUD_WIND_DIR[0] / windLen
var windZ = CLOUD_WIND_DIR[2] / windLen


// ============================================================
//   Scene setup
// ============================================================

var scene = noa.rendering.getScene()

// cloud material — bright white, mostly unlit for that Minecraft feel
var cloudMat = noa.rendering.makeStandardMaterial('cloud_mat')
cloudMat.diffuseColor = new Color3(1.0, 1.0, 1.0)
cloudMat.specularColor = new Color3(0, 0, 0)
cloudMat.emissiveColor = new Color3(0.85, 0.87, 0.92)
cloudMat.alpha = CLOUD_OPACITY
cloudMat.backFaceCulling = true

// slightly darker material for cloud underside to give depth
var cloudBottomMat = noa.rendering.makeStandardMaterial('cloud_bottom_mat')
cloudBottomMat.diffuseColor = new Color3(0.82, 0.84, 0.88)
cloudBottomMat.specularColor = new Color3(0, 0, 0)
cloudBottomMat.emissiveColor = new Color3(0.65, 0.68, 0.75)
cloudBottomMat.alpha = CLOUD_OPACITY
cloudBottomMat.backFaceCulling = true


// ============================================================
//   Cloud shape generator
// ============================================================

// simple 2d hash for deterministic cloud shapes
function hash(x, z) {
    var n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453
    return n - Math.floor(n)
}

/**
 * Generate a puffy cloud shape as a set of block positions.
 * Returns array of {x, y, z} offsets relative to cloud center.
 */
function generateCloudShape(seed) {
    var blocks = []
    // cloud dimensions in blocks
    var cloudW = 3 + Math.floor(hash(seed, seed * 7) * 5)      // 3-7 wide
    var cloudD = 3 + Math.floor(hash(seed * 3, seed * 11) * 4)  // 3-6 deep
    var cloudH = 1 + Math.floor(hash(seed * 5, seed * 13) * 2)  // 1-2 tall

    var cx = Math.floor(cloudW / 2)
    var cz = Math.floor(cloudD / 2)

    for (var x = 0; x < cloudW; x++) {
        for (var z = 0; z < cloudD; z++) {
            // use a puffy ellipse test with some randomness
            var dx = (x - cx) / (cloudW / 2)
            var dz = (z - cz) / (cloudD / 2)
            var dist = dx * dx + dz * dz

            // base layer — fill most of the ellipse
            if (dist < 0.85 + hash(seed + x, seed + z) * 0.4) {
                blocks.push({ x: x - cx, y: 0, z: z - cz })

                // puff up — add blocks on top for puffy look
                for (var y = 1; y <= cloudH; y++) {
                    // top layers are smaller (more puffy)
                    var shrink = y * 0.35
                    if (dist < 0.55 - shrink + hash(seed + x + y, seed + z + y) * 0.45) {
                        blocks.push({ x: x - cx, y: y, z: z - cz })
                    }
                }
            }
        }
    }

    return blocks
}


// ============================================================
//   Cloud mesh builder
// ============================================================

/**
 * Build a single cloud as a collection of box meshes.
 * Each box is unparented and added individually to the noa scene
 * so that noa's octree picks them up and origin-rebase works.
 *
 * Returns an array of child meshes (for later disposal + shadow removal).
 */
function createCloudMeshes(seed, worldX, worldY, worldZ) {
    var shape = generateCloudShape(seed)

    // find the min y to identify bottom blocks
    var minY = Infinity
    for (var i = 0; i < shape.length; i++) {
        if (shape[i].y < minY) minY = shape[i].y
    }

    var meshes = []
    for (var i = 0; i < shape.length; i++) {
        var b = shape[i]
        var box = CreateBox('cloud-' + seed + '-' + i, {
            size: CLOUD_BLOCK_SIZE,
        }, scene)

        // use darker material for bottom-facing blocks
        box.material = (b.y === minY) ? cloudBottomMat : cloudMat

        // position in WORLD coordinates
        // addMeshToScene will convert to local for us
        box.position.set(
            worldX + b.x * CLOUD_BLOCK_SIZE,
            worldY + b.y * CLOUD_BLOCK_SIZE,
            worldZ + b.z * CLOUD_BLOCK_SIZE
        )

        // add to noa's scene octree as dynamic (not static, since clouds move)
        noa.rendering.addMeshToScene(box, false)

        // enable shadow casting
        setMeshShadows(box, true)

        meshes.push(box)
    }

    return meshes
}


// ============================================================
//   Cloud manager
// ============================================================

var clouds = []   // { meshes[], worldX, worldY, worldZ, seed }

function spawnCloud(forcePosition) {
    var seed = Math.floor(Math.random() * 100000)

    // decide world position
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var x, z

    if (forcePosition) {
        x = forcePosition[0]
        z = forcePosition[1]
    } else {
        var angle = Math.random() * Math.PI * 2
        var dist = CLOUD_SPAWN_RADIUS * (0.3 + Math.random() * 0.7)
        x = playerPos[0] + Math.cos(angle) * dist
        z = playerPos[2] + Math.sin(angle) * dist
    }

    // height variation
    var yOff = (Math.random() - 0.5) * 6
    var worldY = CLOUD_HEIGHT + yOff

    var meshes = createCloudMeshes(seed, x, worldY, z)

    var cloud = {
        meshes: meshes,
        worldX: x,
        worldY: worldY,
        worldZ: z,
        seed: seed,
    }
    clouds.push(cloud)
    console.log('[clouds] spawned cloud', seed, 'at world', x.toFixed(1), worldY.toFixed(1), z.toFixed(1),
        'blocks:', meshes.length)
    return cloud
}


function despawnCloud(index) {
    var cloud = clouds[index]
    for (var i = 0; i < cloud.meshes.length; i++) {
        setMeshShadows(cloud.meshes[i], false)
        cloud.meshes[i].dispose()
    }
    clouds.splice(index, 1)
}


// ============================================================
//   Initial cloud spawn (spread across the sky)
// ============================================================

setTimeout(function () {
    console.log('[clouds] Spawning', NUM_CLOUDS, 'clouds...')
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position

    for (var i = 0; i < NUM_CLOUDS; i++) {
        var angle = (i / NUM_CLOUDS) * Math.PI * 2 + Math.random() * 0.5
        var dist = 20 + Math.random() * (CLOUD_SPAWN_RADIUS - 20)
        var cx = playerPos[0] + Math.cos(angle) * dist
        var cz = playerPos[2] + Math.sin(angle) * dist
        spawnCloud([cx, cz])
    }

    console.log('[clouds] Done spawning', clouds.length, 'clouds')
}, 1500)


// ============================================================
//   Cloud movement & recycling — runs every render frame
// ============================================================

noa.on('beforeRender', function (dt) {
    if (clouds.length === 0) return

    var dtSec = dt / 1000
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var moveX = windX * CLOUD_SPEED * dtSec
    var moveZ = windZ * CLOUD_SPEED * dtSec

    // --------------------------------------------------------
    //   Update cloud material colors based on sun elevation
    // --------------------------------------------------------
    var elev = sunState.elevation
    var topR, topG, topB, botR, botG, botB, alpha

    if (elev > 0.2) {
        // full day — bright white clouds
        topR = CLOUD_TOP_DAY.r; topG = CLOUD_TOP_DAY.g; topB = CLOUD_TOP_DAY.b
        botR = CLOUD_BOT_DAY.r; botG = CLOUD_BOT_DAY.g; botB = CLOUD_BOT_DAY.b
        alpha = CLOUD_OPACITY
    } else if (elev > 0.0) {
        // sunrise/sunset transition — warm tones blending to day
        var t = smoothstep(0.0, 0.2, elev)
        topR = lerpVal(CLOUD_TOP_SUNSET.r, CLOUD_TOP_DAY.r, t)
        topG = lerpVal(CLOUD_TOP_SUNSET.g, CLOUD_TOP_DAY.g, t)
        topB = lerpVal(CLOUD_TOP_SUNSET.b, CLOUD_TOP_DAY.b, t)
        botR = lerpVal(CLOUD_BOT_SUNSET.r, CLOUD_BOT_DAY.r, t)
        botG = lerpVal(CLOUD_BOT_SUNSET.g, CLOUD_BOT_DAY.g, t)
        botB = lerpVal(CLOUD_BOT_SUNSET.b, CLOUD_BOT_DAY.b, t)
        alpha = CLOUD_OPACITY
    } else if (elev > -0.15) {
        // dusk/dawn — transition from sunset to night
        var t2 = smoothstep(-0.15, 0.0, elev)
        topR = lerpVal(CLOUD_TOP_NIGHT.r, CLOUD_TOP_SUNSET.r, t2)
        topG = lerpVal(CLOUD_TOP_NIGHT.g, CLOUD_TOP_SUNSET.g, t2)
        topB = lerpVal(CLOUD_TOP_NIGHT.b, CLOUD_TOP_SUNSET.b, t2)
        botR = lerpVal(CLOUD_BOT_NIGHT.r, CLOUD_BOT_SUNSET.r, t2)
        botG = lerpVal(CLOUD_BOT_NIGHT.g, CLOUD_BOT_SUNSET.g, t2)
        botB = lerpVal(CLOUD_BOT_NIGHT.b, CLOUD_BOT_SUNSET.b, t2)
        alpha = lerpVal(0.75, CLOUD_OPACITY, t2)
    } else {
        // full night — dark clouds
        topR = CLOUD_TOP_NIGHT.r; topG = CLOUD_TOP_NIGHT.g; topB = CLOUD_TOP_NIGHT.b
        botR = CLOUD_BOT_NIGHT.r; botG = CLOUD_BOT_NIGHT.g; botB = CLOUD_BOT_NIGHT.b
        alpha = 0.75
    }

    cloudMat.emissiveColor.set(topR, topG, topB)
    cloudMat.diffuseColor.set(topR, topG, topB)
    cloudMat.alpha = alpha
    cloudBottomMat.emissiveColor.set(botR, botG, botB)
    cloudBottomMat.diffuseColor.set(botR, botG, botB)
    cloudBottomMat.alpha = alpha

    for (var i = clouds.length - 1; i >= 0; i--) {
        var cloud = clouds[i]

        // drift with wind — move each box mesh in local coords
        for (var j = 0; j < cloud.meshes.length; j++) {
            cloud.meshes[j].position.x += moveX
            cloud.meshes[j].position.z += moveZ
        }

        // track world position for distance checks
        cloud.worldX += moveX
        cloud.worldZ += moveZ

        // check if cloud is too far from player
        var dx = cloud.worldX - playerPos[0]
        var dz = cloud.worldZ - playerPos[2]
        var distSq = dx * dx + dz * dz

        if (distSq > CLOUD_DESPAWN_RADIUS * CLOUD_DESPAWN_RADIUS) {
            despawnCloud(i)

            // spawn new cloud on the upwind side
            var angle = Math.random() * Math.PI * 2
            var spawnDist = CLOUD_SPAWN_RADIUS * (0.8 + Math.random() * 0.2)
            var sx = playerPos[0] - windX * spawnDist + Math.sin(angle) * 40
            var sz = playerPos[2] - windZ * spawnDist + Math.cos(angle) * 40
            spawnCloud([sx, sz])
        }
    }
})


// expose for debugging
window.__clouds = clouds

console.log('[clouds] Cloud module loaded!')
