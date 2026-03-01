
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setCreatureShadows } from './shadows'
import { getTerrainHeight, registerCreatureMesh } from './utils'
import { registerCreature, isCreatureEnabled } from './settings'


/*
 *
 *      Giant Butterflies — majestic flying creatures that grab players
 *
 *      Massive, colorful butterflies that soar through the sky.
 *      When a player is nearby, a butterfly swoops down, grabs them
 *      with its legs, and carries them through the air like a
 *      paraglider ride — then gently releases them.
 *
 *      Built from Babylon.js box meshes following the bird pattern.
 *      Uses direct velocity control (no terrain collision).
 *
 */


// ============================================================
//   Butterfly materials
// ============================================================

var scene = noa.rendering.getScene()

// Wing base — vibrant orange-monarch style
var bflyWingMat = noa.rendering.makeStandardMaterial('bfly_wing')
bflyWingMat.diffuseColor = new Color3(0.95, 0.55, 0.05)
bflyWingMat.ambientColor = new Color3(0.95, 0.55, 0.05)
bflyWingMat.emissiveColor = new Color3(0.14, 0.08, 0.01)
bflyWingMat.specularColor = new Color3(0.08, 0.08, 0.08)

// Wing tips — deep black pattern
var bflyWingTipMat = noa.rendering.makeStandardMaterial('bfly_wingtip')
bflyWingTipMat.diffuseColor = new Color3(0.08, 0.08, 0.10)
bflyWingTipMat.ambientColor = new Color3(0.08, 0.08, 0.10)
bflyWingTipMat.emissiveColor = new Color3(0.01, 0.01, 0.01)
bflyWingTipMat.specularColor = new Color3(0.05, 0.05, 0.05)

// Wing spots — white/cream dots on the black edges
var bflySpotMat = noa.rendering.makeStandardMaterial('bfly_spot')
bflySpotMat.diffuseColor = new Color3(0.95, 0.92, 0.85)
bflySpotMat.ambientColor = new Color3(0.95, 0.92, 0.85)
bflySpotMat.emissiveColor = new Color3(0.12, 0.11, 0.10)
bflySpotMat.specularColor = new Color3(0.1, 0.1, 0.1)

// Body — fuzzy dark brown/black
var bflyBodyMat = noa.rendering.makeStandardMaterial('bfly_body')
bflyBodyMat.diffuseColor = new Color3(0.15, 0.12, 0.10)
bflyBodyMat.ambientColor = new Color3(0.15, 0.12, 0.10)
bflyBodyMat.emissiveColor = new Color3(0.02, 0.02, 0.01)
bflyBodyMat.specularColor = new Color3(0.04, 0.04, 0.04)

// Abdomen segments — slightly lighter brown
var bflyAbdomenMat = noa.rendering.makeStandardMaterial('bfly_abdomen')
bflyAbdomenMat.diffuseColor = new Color3(0.25, 0.18, 0.12)
bflyAbdomenMat.ambientColor = new Color3(0.25, 0.18, 0.12)
bflyAbdomenMat.emissiveColor = new Color3(0.03, 0.02, 0.01)
bflyAbdomenMat.specularColor = new Color3(0.04, 0.04, 0.04)

// Antennae — dark
var bflyAntMat = noa.rendering.makeStandardMaterial('bfly_antenna')
bflyAntMat.diffuseColor = new Color3(0.10, 0.08, 0.06)
bflyAntMat.ambientColor = new Color3(0.10, 0.08, 0.06)
bflyAntMat.emissiveColor = new Color3(0.01, 0.01, 0.01)
bflyAntMat.specularColor = new Color3(0.02, 0.02, 0.02)

// Antenna tips — orange to match wings
var bflyAntTipMat = noa.rendering.makeStandardMaterial('bfly_anttip')
bflyAntTipMat.diffuseColor = new Color3(0.90, 0.50, 0.10)
bflyAntTipMat.ambientColor = new Color3(0.90, 0.50, 0.10)
bflyAntTipMat.emissiveColor = new Color3(0.10, 0.06, 0.01)
bflyAntTipMat.specularColor = new Color3(0.06, 0.06, 0.06)

// Eyes — large compound eyes, dark with sheen
var bflyEyeMat = noa.rendering.makeStandardMaterial('bfly_eye')
bflyEyeMat.diffuseColor = new Color3(0.12, 0.15, 0.08)
bflyEyeMat.ambientColor = new Color3(0.12, 0.15, 0.08)
bflyEyeMat.emissiveColor = new Color3(0.02, 0.02, 0.01)
bflyEyeMat.specularColor = new Color3(0.15, 0.15, 0.15)

// Legs — thin dark
var bflyLegMat = noa.rendering.makeStandardMaterial('bfly_leg')
bflyLegMat.diffuseColor = new Color3(0.12, 0.10, 0.08)
bflyLegMat.ambientColor = new Color3(0.12, 0.10, 0.08)
bflyLegMat.emissiveColor = new Color3(0.01, 0.01, 0.01)
bflyLegMat.specularColor = new Color3(0.03, 0.03, 0.03)

// Hindwing — slightly different shade for visual depth
var bflyHindMat = noa.rendering.makeStandardMaterial('bfly_hindwing')
bflyHindMat.diffuseColor = new Color3(0.92, 0.48, 0.08)
bflyHindMat.ambientColor = new Color3(0.92, 0.48, 0.08)
bflyHindMat.emissiveColor = new Color3(0.12, 0.06, 0.01)
bflyHindMat.specularColor = new Color3(0.08, 0.08, 0.08)

// Wing vein pattern — darker orange lines
var bflyVeinMat = noa.rendering.makeStandardMaterial('bfly_vein')
bflyVeinMat.diffuseColor = new Color3(0.55, 0.30, 0.05)
bflyVeinMat.ambientColor = new Color3(0.55, 0.30, 0.05)
bflyVeinMat.emissiveColor = new Color3(0.06, 0.03, 0.01)
bflyVeinMat.specularColor = new Color3(0.04, 0.04, 0.04)


// ============================================================
//   Unique mesh ID counter
// ============================================================

var meshCounter = 0
function uid(base) {
    return 'bfly-' + base + '-' + (meshCounter++)
}


// ============================================================
//   Color variation — each butterfly gets a unique tint
// ============================================================

var colorVariants = [
    // [wingHue, hindHue] — variations of monarch butterflies
    { wing: new Color3(0.95, 0.55, 0.05), hind: new Color3(0.92, 0.48, 0.08) },  // classic monarch
    { wing: new Color3(0.30, 0.55, 0.90), hind: new Color3(0.25, 0.45, 0.85) },  // morpho blue
    { wing: new Color3(0.85, 0.20, 0.55), hind: new Color3(0.78, 0.15, 0.48) },  // pink/magenta
    { wing: new Color3(0.20, 0.80, 0.45), hind: new Color3(0.15, 0.72, 0.38) },  // emerald
    { wing: new Color3(0.90, 0.82, 0.15), hind: new Color3(0.85, 0.75, 0.10) },  // golden swallowtail
]


// ============================================================
//   Butterfly mesh builder — GIANT proportioned
// ============================================================

function createButterflyMesh(variantIndex) {
    var variant = colorVariants[variantIndex % colorVariants.length]

    // Per-instance wing materials for color variation
    var wingMat = noa.rendering.makeStandardMaterial(uid('wingmat'))
    wingMat.diffuseColor = variant.wing.clone()
    wingMat.ambientColor = variant.wing.clone()
    wingMat.emissiveColor = new Color3(variant.wing.r * 0.14, variant.wing.g * 0.14, variant.wing.b * 0.14)
    wingMat.specularColor = new Color3(0.08, 0.08, 0.08)

    var hindMat = noa.rendering.makeStandardMaterial(uid('hindmat'))
    hindMat.diffuseColor = variant.hind.clone()
    hindMat.ambientColor = variant.hind.clone()
    hindMat.emissiveColor = new Color3(variant.hind.r * 0.12, variant.hind.g * 0.12, variant.hind.b * 0.12)
    hindMat.specularColor = new Color3(0.08, 0.08, 0.08)

    var root = new Mesh(uid('root'), scene)
    root.isVisible = false

    // --- Body (thorax) — thick fuzzy cylinder approximated with box ---
    var thorax = CreateBox(uid('thorax'), { width: 0.35, height: 0.35, depth: 0.6 }, scene)
    thorax.material = bflyBodyMat
    thorax.parent = root
    thorax.position.y = 0

    // --- Abdomen — tapered segments behind thorax ---
    var abd1 = CreateBox(uid('abd1'), { width: 0.30, height: 0.28, depth: 0.4 }, scene)
    abd1.material = bflyAbdomenMat
    abd1.parent = root
    abd1.position.set(0, -0.02, -0.45)

    var abd2 = CreateBox(uid('abd2'), { width: 0.22, height: 0.22, depth: 0.35 }, scene)
    abd2.material = bflyAbdomenMat
    abd2.parent = root
    abd2.position.set(0, -0.04, -0.80)

    var abd3 = CreateBox(uid('abd3'), { width: 0.14, height: 0.14, depth: 0.25 }, scene)
    abd3.material = bflyBodyMat
    abd3.parent = root
    abd3.position.set(0, -0.05, -1.05)

    // --- Head ---
    var head = CreateBox(uid('head'), { width: 0.28, height: 0.28, depth: 0.25 }, scene)
    head.material = bflyBodyMat
    head.parent = root
    head.position.set(0, 0.05, 0.42)

    // --- Eyes (large compound) ---
    var eyeL = CreateBox(uid('eyeL'), { width: 0.08, height: 0.16, depth: 0.16 }, scene)
    eyeL.material = bflyEyeMat
    eyeL.parent = root
    eyeL.position.set(-0.16, 0.08, 0.45)

    var eyeR = CreateBox(uid('eyeR'), { width: 0.08, height: 0.16, depth: 0.16 }, scene)
    eyeR.material = bflyEyeMat
    eyeR.parent = root
    eyeR.position.set(0.16, 0.08, 0.45)

    // --- Antennae ---
    var antL = CreateBox(uid('antL'), { width: 0.03, height: 0.03, depth: 0.55 }, scene)
    antL.material = bflyAntMat
    antL.parent = root
    antL.position.set(-0.08, 0.22, 0.65)
    antL.rotation.x = -0.5
    antL.rotation.z = -0.2

    var antTipL = CreateBox(uid('antTipL'), { width: 0.06, height: 0.06, depth: 0.06 }, scene)
    antTipL.material = bflyAntTipMat
    antTipL.parent = root
    antTipL.position.set(-0.14, 0.46, 0.88)

    var antR = CreateBox(uid('antR'), { width: 0.03, height: 0.03, depth: 0.55 }, scene)
    antR.material = bflyAntMat
    antR.parent = root
    antR.position.set(0.08, 0.22, 0.65)
    antR.rotation.x = -0.5
    antR.rotation.z = 0.2

    var antTipR = CreateBox(uid('antTipR'), { width: 0.06, height: 0.06, depth: 0.06 }, scene)
    antTipR.material = bflyAntTipMat
    antTipR.parent = root
    antTipR.position.set(0.14, 0.46, 0.88)

    // --- GIANT WINGS (pivoted for flapping) ---

    // LEFT FOREWING
    var wingPivotFL = new Mesh(uid('wpFL'), scene)
    wingPivotFL.isVisible = false
    wingPivotFL.parent = root
    wingPivotFL.position.set(-0.17, 0.12, 0.1)

    // Main forewing panel
    var wingFL = CreateBox(uid('wFL'), { width: 1.6, height: 0.04, depth: 1.2 }, scene)
    wingFL.material = wingMat
    wingFL.parent = wingPivotFL
    wingFL.position.set(-0.85, 0, 0.15)

    // Black edge on forewing
    var wingEdgeFL = CreateBox(uid('weFL'), { width: 1.65, height: 0.05, depth: 0.18 }, scene)
    wingEdgeFL.material = bflyWingTipMat
    wingEdgeFL.parent = wingPivotFL
    wingEdgeFL.position.set(-0.85, 0.01, 0.80)

    // Wing tip black
    var wingTipFL = CreateBox(uid('wtFL'), { width: 0.30, height: 0.05, depth: 1.2 }, scene)
    wingTipFL.material = bflyWingTipMat
    wingTipFL.parent = wingPivotFL
    wingTipFL.position.set(-1.72, 0.01, 0.15)

    // White spots on the black edge
    var spotFL1 = CreateBox(uid('spFL1'), { width: 0.10, height: 0.05, depth: 0.10 }, scene)
    spotFL1.material = bflySpotMat
    spotFL1.parent = wingPivotFL
    spotFL1.position.set(-1.40, 0.02, 0.82)

    var spotFL2 = CreateBox(uid('spFL2'), { width: 0.08, height: 0.05, depth: 0.08 }, scene)
    spotFL2.material = bflySpotMat
    spotFL2.parent = wingPivotFL
    spotFL2.position.set(-1.10, 0.02, 0.82)

    // Vein pattern on forewing
    var veinFL = CreateBox(uid('vnFL'), { width: 0.04, height: 0.05, depth: 1.0 }, scene)
    veinFL.material = bflyVeinMat
    veinFL.parent = wingPivotFL
    veinFL.position.set(-0.65, 0.02, 0.2)

    // LEFT HINDWING (slightly smaller, rounder shape)
    var wingHL = CreateBox(uid('wHL'), { width: 1.3, height: 0.04, depth: 0.9 }, scene)
    wingHL.material = hindMat
    wingHL.parent = wingPivotFL
    wingHL.position.set(-0.70, -0.01, -0.65)

    // Hindwing black edge
    var wingEdgeHL = CreateBox(uid('weHL'), { width: 1.35, height: 0.05, depth: 0.14 }, scene)
    wingEdgeHL.material = bflyWingTipMat
    wingEdgeHL.parent = wingPivotFL
    wingEdgeHL.position.set(-0.70, 0.0, -1.12)

    // Hindwing spots
    var spotHL1 = CreateBox(uid('spHL1'), { width: 0.08, height: 0.05, depth: 0.08 }, scene)
    spotHL1.material = bflySpotMat
    spotHL1.parent = wingPivotFL
    spotHL1.position.set(-0.90, 0.01, -1.12)

    // RIGHT FOREWING
    var wingPivotFR = new Mesh(uid('wpFR'), scene)
    wingPivotFR.isVisible = false
    wingPivotFR.parent = root
    wingPivotFR.position.set(0.17, 0.12, 0.1)

    var wingFR = CreateBox(uid('wFR'), { width: 1.6, height: 0.04, depth: 1.2 }, scene)
    wingFR.material = wingMat
    wingFR.parent = wingPivotFR
    wingFR.position.set(0.85, 0, 0.15)

    var wingEdgeFR = CreateBox(uid('weFR'), { width: 1.65, height: 0.05, depth: 0.18 }, scene)
    wingEdgeFR.material = bflyWingTipMat
    wingEdgeFR.parent = wingPivotFR
    wingEdgeFR.position.set(0.85, 0.01, 0.80)

    var wingTipFR = CreateBox(uid('wtFR'), { width: 0.30, height: 0.05, depth: 1.2 }, scene)
    wingTipFR.material = bflyWingTipMat
    wingTipFR.parent = wingPivotFR
    wingTipFR.position.set(1.72, 0.01, 0.15)

    var spotFR1 = CreateBox(uid('spFR1'), { width: 0.10, height: 0.05, depth: 0.10 }, scene)
    spotFR1.material = bflySpotMat
    spotFR1.parent = wingPivotFR
    spotFR1.position.set(1.40, 0.02, 0.82)

    var spotFR2 = CreateBox(uid('spFR2'), { width: 0.08, height: 0.05, depth: 0.08 }, scene)
    spotFR2.material = bflySpotMat
    spotFR2.parent = wingPivotFR
    spotFR2.position.set(1.10, 0.02, 0.82)

    var veinFR = CreateBox(uid('vnFR'), { width: 0.04, height: 0.05, depth: 1.0 }, scene)
    veinFR.material = bflyVeinMat
    veinFR.parent = wingPivotFR
    veinFR.position.set(0.65, 0.02, 0.2)

    // RIGHT HINDWING
    var wingHR = CreateBox(uid('wHR'), { width: 1.3, height: 0.04, depth: 0.9 }, scene)
    wingHR.material = hindMat
    wingHR.parent = wingPivotFR
    wingHR.position.set(0.70, -0.01, -0.65)

    var wingEdgeHR = CreateBox(uid('weHR'), { width: 1.35, height: 0.05, depth: 0.14 }, scene)
    wingEdgeHR.material = bflyWingTipMat
    wingEdgeHR.parent = wingPivotFR
    wingEdgeHR.position.set(0.70, 0.0, -1.12)

    var spotHR1 = CreateBox(uid('spHR1'), { width: 0.08, height: 0.05, depth: 0.08 }, scene)
    spotHR1.material = bflySpotMat
    spotHR1.parent = wingPivotFR
    spotHR1.position.set(0.90, 0.01, -1.12)

    // --- LEGS (6 legs — 3 pairs, used for grabbing) ---
    // Front legs (small, tucked)
    var legFL = CreateBox(uid('legFL'), { width: 0.03, height: 0.45, depth: 0.03 }, scene)
    legFL.material = bflyLegMat
    legFL.parent = root
    legFL.position.set(-0.12, -0.28, 0.20)
    legFL.rotation.x = 0.3
    legFL.rotation.z = -0.2

    var legFR = CreateBox(uid('legFR'), { width: 0.03, height: 0.45, depth: 0.03 }, scene)
    legFR.material = bflyLegMat
    legFR.parent = root
    legFR.position.set(0.12, -0.28, 0.20)
    legFR.rotation.x = 0.3
    legFR.rotation.z = 0.2

    // Mid legs (longer, main grabbers)
    var legML = CreateBox(uid('legML'), { width: 0.04, height: 0.6, depth: 0.04 }, scene)
    legML.material = bflyLegMat
    legML.parent = root
    legML.position.set(-0.15, -0.35, -0.05)
    legML.rotation.z = -0.15

    var legMR = CreateBox(uid('legMR'), { width: 0.04, height: 0.6, depth: 0.04 }, scene)
    legMR.material = bflyLegMat
    legMR.parent = root
    legMR.position.set(0.15, -0.35, -0.05)
    legMR.rotation.z = 0.15

    // Hind legs
    var legBL = CreateBox(uid('legBL'), { width: 0.03, height: 0.5, depth: 0.03 }, scene)
    legBL.material = bflyLegMat
    legBL.parent = root
    legBL.position.set(-0.13, -0.30, -0.30)
    legBL.rotation.x = -0.2
    legBL.rotation.z = -0.2

    var legBR = CreateBox(uid('legBR'), { width: 0.03, height: 0.5, depth: 0.03 }, scene)
    legBR.material = bflyLegMat
    legBR.parent = root
    legBR.position.set(0.13, -0.30, -0.30)
    legBR.rotation.x = -0.2
    legBR.rotation.z = 0.2

    // Register all child meshes with noa
    // Flying creatures: no shadow casting (too high)
    registerCreatureMesh(root, [], setCreatureShadows)

    return {
        root: root,
        wingPivotFL: wingPivotFL,
        wingPivotFR: wingPivotFR,
        head: head,
        thorax: thorax,
        legs: {
            fl: legFL, fr: legFR,
            ml: legML, mr: legMR,
            bl: legBL, br: legBR,
        },
        antTipL: antTipL,
        antTipR: antTipR,
    }
}


// ============================================================
//   Butterfly entity spawning
// ============================================================

var BFLY_WIDTH = 0.6
var BFLY_HEIGHT = 0.5
var NUM_BUTTERFLIES = 5
var SPAWN_RADIUS = 30

var FLY_MIN_Y = 18
var FLY_MAX_Y = 50
var BFLY_SPEED = 2.5
var BFLY_MAX_SPEED = 5.0

// Grab mechanic constants
var GRAB_DETECT_RANGE = 12       // how far to detect the player
var GRAB_SWOOP_RANGE = 2.5       // how close to actually grab
var CARRY_HEIGHT_ABOVE = 3.0     // how high above player to fly when carrying
var CARRY_DURATION = 8000        // how long to carry (ms)
var RELEASE_COOLDOWN = 15000     // cooldown before same butterfly can grab again
var GRAB_APPROACH_SPEED = 4.0    // speed when swooping to grab

var butterflyEntities = []

// Track if player is currently grabbed (only one butterfly at a time)
var playerGrabbed = false
var grabberEntity = null


function spawnButterfly(px, py, pz, variantIndex) {
    var mesh = createButterflyMesh(variantIndex)

    var eid = noa.entities.add(
        [px, py, pz],
        BFLY_WIDTH,
        BFLY_HEIGHT,
        mesh.root,
        [0, 0, 0],
        true,    // doPhysics
        false    // no entity shadow
    )

    // Disable gravity — butterflies fly!
    var physState = noa.entities.getPhysics(eid)
    if (physState && physState.body) {
        physState.body.gravityMultiplier = 0
    }

    var butterfly = {
        eid: eid,
        mesh: mesh,
        variantIndex: variantIndex,

        // Velocity
        vx: (Math.random() - 0.5) * 2,
        vy: 0.3,
        vz: (Math.random() - 0.5) * 2,

        // Flight
        heading: Math.random() * Math.PI * 2,
        pitch: 0,
        speed: BFLY_SPEED,

        // Wing animation
        flapPhase: Math.random() * Math.PI * 2,
        flapSpeed: 7.0 + Math.random() * 3.0,   // butterflies flap fast

        // Gentle floating
        floatPhase: Math.random() * Math.PI * 2,

        // AI state
        aiState: 'wander',     // 'wander', 'approach', 'swooping', 'carrying', 'releasing'
        aiTimer: 0,
        wanderTarget: { x: px, y: py, z: pz },

        // Grab state
        grabCooldown: 5000,    // initial cooldown before first grab attempt
        carryTimer: 0,
        releaseGlideY: 0,     // target Y for gentle release

        // Wander direction change
        wanderChangeTimer: 0,
    }

    butterflyEntities.push(butterfly)
    console.log('[worldcraft] Giant butterfly spawned at',
        px.toFixed(1), py.toFixed(1), pz.toFixed(1),
        'variant:', variantIndex, 'eid:', eid)
    return butterfly
}


// ============================================================
//   Delayed spawn
// ============================================================

function removeAllButterflies() {
    for (var i = butterflyEntities.length - 1; i >= 0; i--) {
        noa.entities.deleteEntity(butterflyEntities[i].eid)
    }
    butterflyEntities.length = 0
    console.log('[worldcraft] All butterflies removed')
}

function spawnAllButterflies() {
    if (!isCreatureEnabled('butterflies')) return
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var spawned = 0

    for (var attempt = 0; attempt < 100 && spawned < NUM_BUTTERFLIES; attempt++) {
        var angle = Math.random() * Math.PI * 2
        var dist = 10 + Math.random() * SPAWN_RADIUS
        var sx = playerPos[0] + Math.cos(angle) * dist
        var sz = playerPos[2] + Math.sin(angle) * dist
        var sy = getTerrainHeight(Math.floor(sx), Math.floor(sz))

        if (sy > 5 && sy < 45) {
            var spawnY = sy + 8 + Math.random() * 12
            spawnButterfly(sx, spawnY, sz, spawned)
            spawned++
        }
    }

    console.log('[worldcraft] Spawned', spawned, 'giant butterflies')
}

registerCreature('butterflies', 'Butterflies', {
    onEnable: function () { spawnAllButterflies() },
    onDisable: function () { removeAllButterflies() },
})

setTimeout(function () {
    spawnAllButterflies()
}, 5000)  // after birds


// ============================================================
//   AI system — wandering + player detection + grab/carry
// ============================================================

function updateButterflyAI(bfly, dt) {
    var posData = noa.entities.getPositionData(bfly.eid)
    if (!posData) return
    var pos = posData.position
    var dtSec = dt / 1000

    // Reduce grab cooldown
    if (bfly.grabCooldown > 0) {
        bfly.grabCooldown -= dt
    }

    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var dxP = playerPos[0] - pos[0]
    var dyP = playerPos[1] - pos[1]
    var dzP = playerPos[2] - pos[2]
    var distToPlayer = Math.sqrt(dxP * dxP + dyP * dyP + dzP * dzP)
    var horizDistToPlayer = Math.sqrt(dxP * dxP + dzP * dzP)

    // ---- State machine ----

    if (bfly.aiState === 'wander') {
        // Gentle wandering — butterfly-like erratic but graceful flight
        bfly.wanderChangeTimer -= dt
        if (bfly.wanderChangeTimer <= 0) {
            // Pick new wander target loosely near player
            var wanderAngle = Math.random() * Math.PI * 2
            var wanderDist = 10 + Math.random() * 20
            bfly.wanderTarget.x = playerPos[0] + Math.cos(wanderAngle) * wanderDist
            bfly.wanderTarget.z = playerPos[2] + Math.sin(wanderAngle) * wanderDist
            bfly.wanderTarget.y = FLY_MIN_Y + Math.random() * (FLY_MAX_Y - FLY_MIN_Y)
            bfly.wanderChangeTimer = 3000 + Math.random() * 5000
        }

        // Steer toward wander target
        var toTargetX = bfly.wanderTarget.x - pos[0]
        var toTargetY = bfly.wanderTarget.y - pos[1]
        var toTargetZ = bfly.wanderTarget.z - pos[2]
        var toTargetDist = Math.sqrt(toTargetX * toTargetX + toTargetY * toTargetY + toTargetZ * toTargetZ)

        if (toTargetDist > 1) {
            var steerStr = 1.5
            bfly.vx += (toTargetX / toTargetDist) * steerStr * dtSec
            bfly.vy += (toTargetY / toTargetDist) * steerStr * dtSec
            bfly.vz += (toTargetZ / toTargetDist) * steerStr * dtSec
        }

        // Add butterfly-like erratic flutter
        bfly.floatPhase += dtSec * 2.5
        bfly.vy += Math.sin(bfly.floatPhase) * 0.8 * dtSec
        bfly.vx += Math.sin(bfly.floatPhase * 1.3) * 0.4 * dtSec

        // Check if we should start approaching player
        if (!playerGrabbed && bfly.grabCooldown <= 0 && distToPlayer < GRAB_DETECT_RANGE && distToPlayer > GRAB_SWOOP_RANGE) {
            bfly.aiState = 'approach'
            console.log('[worldcraft] Butterfly', bfly.eid, 'noticed player! Approaching...')
        }

    } else if (bfly.aiState === 'approach') {
        // Fly toward the player from above
        var targetAboveX = playerPos[0]
        var targetAboveY = playerPos[1] + CARRY_HEIGHT_ABOVE + 1
        var targetAboveZ = playerPos[2]

        var toAboveX = targetAboveX - pos[0]
        var toAboveY = targetAboveY - pos[1]
        var toAboveZ = targetAboveZ - pos[2]
        var distAbove = Math.sqrt(toAboveX * toAboveX + toAboveY * toAboveY + toAboveZ * toAboveZ)

        if (distAbove > 0.5) {
            var approachStr = GRAB_APPROACH_SPEED
            bfly.vx += (toAboveX / distAbove) * approachStr * dtSec
            bfly.vy += (toAboveY / distAbove) * approachStr * dtSec
            bfly.vz += (toAboveZ / distAbove) * approachStr * dtSec
        }

        // Cancel if player moved too far or another butterfly grabbed
        if (playerGrabbed || distToPlayer > GRAB_DETECT_RANGE * 1.5) {
            bfly.aiState = 'wander'
            bfly.grabCooldown = 5000
            console.log('[worldcraft] Butterfly', bfly.eid, 'lost interest, returning to wander')
        }

        // Transition to swoop when close enough above
        if (horizDistToPlayer < 3 && pos[1] > playerPos[1] + 1) {
            bfly.aiState = 'swooping'
            console.log('[worldcraft] Butterfly', bfly.eid, 'swooping down to grab!')
        }

    } else if (bfly.aiState === 'swooping') {
        // Dive down toward the player
        var swoopX = playerPos[0] - pos[0]
        var swoopY = (playerPos[1] + 1.5) - pos[1]  // target just above player head
        var swoopZ = playerPos[2] - pos[2]
        var swoopDist = Math.sqrt(swoopX * swoopX + swoopY * swoopY + swoopZ * swoopZ)

        if (swoopDist > 0.3) {
            var swoopStr = 6.0
            bfly.vx = (swoopX / swoopDist) * swoopStr * 0.7
            bfly.vy = (swoopY / swoopDist) * swoopStr
            bfly.vz = (swoopZ / swoopDist) * swoopStr * 0.7
        }

        // Check for grab
        if (swoopDist < GRAB_SWOOP_RANGE && !playerGrabbed) {
            bfly.aiState = 'carrying'
            bfly.carryTimer = CARRY_DURATION
            playerGrabbed = true
            grabberEntity = bfly

            // Disable player gravity during carry
            var playerPhys = noa.entities.getPhysics(noa.playerEntity)
            if (playerPhys && playerPhys.body) {
                playerPhys.body.gravityMultiplier = 0
            }

            console.log('[worldcraft] Butterfly', bfly.eid, 'GRABBED the player! Carrying for', (CARRY_DURATION/1000), 'seconds')
        }

        // Cancel if too far
        if (playerGrabbed || distToPlayer > 8) {
            if (bfly.aiState === 'swooping') {
                bfly.aiState = 'wander'
                bfly.grabCooldown = 8000
            }
        }

    } else if (bfly.aiState === 'carrying') {
        // Carry the player! Fly in a sweeping path
        bfly.carryTimer -= dt

        // Graceful carrying flight — sweep in gentle arcs
        bfly.floatPhase += dtSec * 1.2
        var carryHeading = bfly.heading + Math.sin(bfly.floatPhase * 0.5) * 0.02

        // Move the butterfly forward in a gentle path
        var carrySpeed = 3.5
        bfly.vx = Math.sin(carryHeading) * carrySpeed
        bfly.vz = Math.cos(carryHeading) * carrySpeed

        // Gentle altitude changes — soar up and down like a real paraglider
        var targetY = FLY_MIN_Y + 5 + Math.sin(bfly.floatPhase * 0.3) * 5
        var groundY = getTerrainHeight(Math.floor(pos[0]), Math.floor(pos[2]))
        if (targetY < groundY + 5) targetY = groundY + 5

        bfly.vy = (targetY - pos[1]) * 1.5

        // Slowly rotate heading for a big sweeping circle
        bfly.heading += 0.3 * dtSec

        // Move the player along with the butterfly
        var playerPhys = noa.entities.getPhysics(noa.playerEntity)
        if (playerPhys && playerPhys.body) {
            playerPhys.body.velocity[0] = bfly.vx
            playerPhys.body.velocity[1] = bfly.vy
            playerPhys.body.velocity[2] = bfly.vz
            playerPhys.body.gravityMultiplier = 0
        }

        // Time to release?
        if (bfly.carryTimer <= 0) {
            bfly.aiState = 'releasing'
            bfly.releaseGlideY = pos[1]
            console.log('[worldcraft] Butterfly', bfly.eid, 'releasing player gently...')
        }

        // Also allow player to break free by jumping
        var moveState = noa.entities.getMovement(noa.playerEntity)
        if (moveState && moveState.jumping) {
            bfly.aiState = 'releasing'
            bfly.releaseGlideY = pos[1]
            console.log('[worldcraft] Player broke free from butterfly', bfly.eid, '!')
        }

    } else if (bfly.aiState === 'releasing') {
        // Gently separate — butterfly flies up, player glides down softly
        playerGrabbed = false
        grabberEntity = null

        // Re-enable player gravity but softly
        var playerPhys = noa.entities.getPhysics(noa.playerEntity)
        if (playerPhys && playerPhys.body) {
            // Set a very gentle downward velocity for safe landing
            playerPhys.body.velocity[1] = -2.0
            playerPhys.body.gravityMultiplier = 0.3  // slow gravity for paraglider float-down
        }

        // Gradually restore full gravity over time
        setTimeout(function () {
            var pp = noa.entities.getPhysics(noa.playerEntity)
            if (pp && pp.body) {
                pp.body.gravityMultiplier = 0.6
            }
        }, 1500)

        setTimeout(function () {
            var pp = noa.entities.getPhysics(noa.playerEntity)
            if (pp && pp.body) {
                pp.body.gravityMultiplier = 1.0
            }
        }, 3000)

        // Butterfly flies upward and away
        bfly.vy = 3.0
        bfly.vx = Math.sin(bfly.heading + 0.5) * 3
        bfly.vz = Math.cos(bfly.heading + 0.5) * 3

        bfly.aiState = 'wander'
        bfly.grabCooldown = RELEASE_COOLDOWN

        console.log('[worldcraft] Butterfly', bfly.eid, 'release complete, cooldown:', (RELEASE_COOLDOWN/1000), 's')
    }

    // ---- Clamp velocity ----
    var maxSpd = (bfly.aiState === 'swooping') ? BFLY_MAX_SPEED * 1.5 : BFLY_MAX_SPEED
    var speed = Math.sqrt(bfly.vx * bfly.vx + bfly.vy * bfly.vy + bfly.vz * bfly.vz)
    if (speed > maxSpd) {
        var scale = maxSpd / speed
        bfly.vx *= scale
        bfly.vy *= scale
        bfly.vz *= scale
        speed = maxSpd
    } else if (speed < 0.5 && bfly.aiState === 'wander') {
        bfly.vx = Math.sin(bfly.heading) * BFLY_SPEED
        bfly.vz = Math.cos(bfly.heading) * BFLY_SPEED
        speed = BFLY_SPEED
    }
    bfly.speed = speed

    // ---- Altitude bounds ----
    if (pos[1] < FLY_MIN_Y && bfly.aiState === 'wander') {
        bfly.vy += (FLY_MIN_Y - pos[1]) * 2.0 * dtSec
    } else if (pos[1] > FLY_MAX_Y && bfly.aiState === 'wander') {
        bfly.vy += (FLY_MAX_Y - pos[1]) * 2.0 * dtSec
    }

    // Avoid terrain
    var groundY = getTerrainHeight(Math.floor(pos[0]), Math.floor(pos[2]))
    var clearance = pos[1] - groundY
    if (clearance < 4 && bfly.aiState !== 'swooping' && bfly.aiState !== 'carrying') {
        bfly.vy += (4 - clearance) * 3.0 * dtSec
    }

    // ---- Update heading from velocity ----
    var hSpeed = Math.sqrt(bfly.vx * bfly.vx + bfly.vz * bfly.vz)
    if (hSpeed > 0.2) {
        bfly.heading = Math.atan2(bfly.vx, bfly.vz)
    }
    bfly.pitch = Math.atan2(-bfly.vy, hSpeed)

    // ---- Apply velocity to physics ----
    var physState = noa.entities.getPhysics(bfly.eid)
    if (physState && physState.body) {
        physState.body.velocity[0] = bfly.vx
        physState.body.velocity[1] = bfly.vy
        physState.body.velocity[2] = bfly.vz
        physState.body.gravityMultiplier = 0
    }
}


// ============================================================
//   Wing flap & body animation
// ============================================================

function animateButterfly(bfly, dt) {
    var dtSec = dt / 1000
    var mesh = bfly.mesh

    // ---- Wing flapping ----
    // Butterflies have a distinctive slow, deep flap
    bfly.flapPhase += bfly.flapSpeed * dtSec

    // Deep flap with a distinctive "snap up, float down" pattern
    var rawFlap = Math.sin(bfly.flapPhase)
    // Sharpen the upstroke, slow the downstroke — butterfly-like
    var flapAngle = rawFlap > 0
        ? Math.pow(rawFlap, 0.6) * 1.0    // Up stroke — wings go up to ~60 degrees
        : rawFlap * 0.5                     // Down stroke — less dramatic

    // When carrying, flap harder (more effort!)
    if (bfly.aiState === 'carrying') {
        flapAngle *= 1.3
        bfly.flapSpeed = 10.0 + Math.sin(bfly.flapPhase * 0.2) * 1.0  // work harder
    } else {
        bfly.flapSpeed = 7.0 + Math.random() * 0.04  // gentle
    }

    mesh.wingPivotFL.rotation.z = flapAngle
    mesh.wingPivotFR.rotation.z = -flapAngle

    // ---- Body rotation ----
    // Face direction of travel
    mesh.root.rotation.y = bfly.heading

    // Body pitch — tilt slightly with vertical movement
    var targetPitch = bfly.pitch * 0.4
    mesh.root.rotation.x = targetPitch

    // Gentle body bob — butterflies bob a lot
    var bodyBob = Math.sin(bfly.flapPhase) * 0.06
    mesh.thorax.position.y = bodyBob

    // ---- Leg animation ----
    if (bfly.aiState === 'carrying') {
        // Legs spread and curled down — gripping the player!
        mesh.legs.ml.rotation.x = 0.6
        mesh.legs.mr.rotation.x = 0.6
        mesh.legs.fl.rotation.x = 0.5
        mesh.legs.fr.rotation.x = 0.5
        mesh.legs.bl.rotation.x = 0.4
        mesh.legs.br.rotation.x = 0.4
        // Legs curl inward slightly
        mesh.legs.ml.rotation.z = 0.3
        mesh.legs.mr.rotation.z = -0.3
    } else if (bfly.aiState === 'swooping') {
        // Legs extending down to grab
        mesh.legs.ml.rotation.x = 0.8
        mesh.legs.mr.rotation.x = 0.8
        mesh.legs.fl.rotation.x = 0.7
        mesh.legs.fr.rotation.x = 0.7
        mesh.legs.ml.rotation.z = 0.1
        mesh.legs.mr.rotation.z = -0.1
    } else {
        // Normal flight — legs tucked
        var legTuck = 0.3 + Math.sin(bfly.flapPhase * 0.5) * 0.05
        mesh.legs.fl.rotation.x = legTuck
        mesh.legs.fr.rotation.x = legTuck
        mesh.legs.ml.rotation.x = legTuck
        mesh.legs.mr.rotation.x = legTuck
        mesh.legs.bl.rotation.x = legTuck * 0.8
        mesh.legs.br.rotation.x = legTuck * 0.8
        mesh.legs.ml.rotation.z = -0.15
        mesh.legs.mr.rotation.z = 0.15
    }

    // ---- Antenna bob ----
    var antBob = Math.sin(bfly.flapPhase * 1.5) * 0.03
    mesh.antTipL.position.y = 0.46 + antBob
    mesh.antTipR.position.y = 0.46 - antBob
}


// ============================================================
//   Main tick & render hooks
// ============================================================

var bflyDebugTimer = 0

noa.on('tick', function (dt) {
    bflyDebugTimer += dt
    if (bflyDebugTimer > 8000 && butterflyEntities.length > 0) {
        bflyDebugTimer = 0
        var b = butterflyEntities[0]
        var pd = noa.entities.getPositionData(b.eid)
        if (pd) {
            var p = pd.position
            console.log('[worldcraft] Butterfly status:', butterflyEntities.length, 'alive |',
                'bfly0:', p[0].toFixed(1), p[1].toFixed(1), p[2].toFixed(1),
                'state:', b.aiState,
                '| playerGrabbed:', playerGrabbed)
        }
    }

    for (var i = butterflyEntities.length - 1; i >= 0; i--) {
        var bfly = butterflyEntities[i]

        var posData = noa.entities.getPositionData(bfly.eid)
        if (!posData) {
            // If this butterfly was carrying player, release them
            if (grabberEntity === bfly) {
                playerGrabbed = false
                grabberEntity = null
                var pp = noa.entities.getPhysics(noa.playerEntity)
                if (pp && pp.body) pp.body.gravityMultiplier = 1.0
            }
            butterflyEntities.splice(i, 1)
            continue
        }

        // Remove if out of bounds
        if (posData.position[1] < -50 || posData.position[1] > 120) {
            if (grabberEntity === bfly) {
                playerGrabbed = false
                grabberEntity = null
                var pp = noa.entities.getPhysics(noa.playerEntity)
                if (pp && pp.body) pp.body.gravityMultiplier = 1.0
            }
            noa.entities.deleteEntity(bfly.eid)
            butterflyEntities.splice(i, 1)
            continue
        }

        updateButterflyAI(bfly, dt)
    }
})

noa.on('beforeRender', function (dt) {
    for (var i = 0; i < butterflyEntities.length; i++) {
        animateButterfly(butterflyEntities[i], dt)
    }
})

console.log('[worldcraft] Giant butterflies module loaded!')
