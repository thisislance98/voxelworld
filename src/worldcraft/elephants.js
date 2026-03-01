
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setCreatureShadows } from './shadows'
import { decay, smooth, getTerrainHeight, registerCreatureMesh } from './utils'
import { registerCreature, isCreatureEnabled } from './settings'


/*
 *
 *      Flying Elephants — Dumbo-style elephants that fly with
 *      their enormous flapping ears!
 *
 *      Big chunky gray elephants with oversized ears that act as wings.
 *      They lumber through the sky in a gentle, lumbering flight,
 *      ears flapping powerfully. They wander at medium altitude,
 *      occasionally trumpeting (bobbing their trunk).
 *
 *      No terrain collision — they are flying creatures.
 *      Velocity-driven physics like birds, but much slower and heavier-feeling.
 *
 */


// ============================================================
//   Elephant materials
// ============================================================

var scene = noa.rendering.getScene()

// Body — classic elephant gray
var elBodyMat = noa.rendering.makeStandardMaterial('elephant_body')
elBodyMat.diffuseColor = new Color3(0.55, 0.53, 0.52)
elBodyMat.ambientColor = new Color3(0.55, 0.53, 0.52)
elBodyMat.emissiveColor = new Color3(0.07, 0.07, 0.06)
elBodyMat.specularColor = new Color3(0.08, 0.08, 0.08)

// Head — slightly lighter gray
var elHeadMat = noa.rendering.makeStandardMaterial('elephant_head')
elHeadMat.diffuseColor = new Color3(0.60, 0.58, 0.56)
elHeadMat.ambientColor = new Color3(0.60, 0.58, 0.56)
elHeadMat.emissiveColor = new Color3(0.08, 0.07, 0.07)
elHeadMat.specularColor = new Color3(0.08, 0.08, 0.08)

// Ear — pinkish-gray inner ear
var elEarMat = noa.rendering.makeStandardMaterial('elephant_ear')
elEarMat.diffuseColor = new Color3(0.68, 0.55, 0.55)
elEarMat.ambientColor = new Color3(0.68, 0.55, 0.55)
elEarMat.emissiveColor = new Color3(0.09, 0.07, 0.07)
elEarMat.specularColor = new Color3(0.06, 0.06, 0.06)

// Ear outer — darker gray
var elEarOuterMat = noa.rendering.makeStandardMaterial('elephant_ear_outer')
elEarOuterMat.diffuseColor = new Color3(0.48, 0.46, 0.45)
elEarOuterMat.ambientColor = new Color3(0.48, 0.46, 0.45)
elEarOuterMat.emissiveColor = new Color3(0.06, 0.06, 0.05)
elEarOuterMat.specularColor = new Color3(0.06, 0.06, 0.06)

// Trunk — slightly darker than body
var elTrunkMat = noa.rendering.makeStandardMaterial('elephant_trunk')
elTrunkMat.diffuseColor = new Color3(0.50, 0.48, 0.47)
elTrunkMat.ambientColor = new Color3(0.50, 0.48, 0.47)
elTrunkMat.emissiveColor = new Color3(0.06, 0.06, 0.06)
elTrunkMat.specularColor = new Color3(0.08, 0.08, 0.08)

// Tusk — creamy white
var elTuskMat = noa.rendering.makeStandardMaterial('elephant_tusk')
elTuskMat.diffuseColor = new Color3(0.92, 0.88, 0.78)
elTuskMat.ambientColor = new Color3(0.92, 0.88, 0.78)
elTuskMat.emissiveColor = new Color3(0.12, 0.11, 0.10)
elTuskMat.specularColor = new Color3(0.15, 0.15, 0.12)

// Eye — dark
var elEyeMat = noa.rendering.makeStandardMaterial('elephant_eye')
elEyeMat.diffuseColor = new Color3(0.10, 0.08, 0.08)
elEyeMat.ambientColor = new Color3(0.10, 0.08, 0.08)
elEyeMat.emissiveColor = new Color3(0.02, 0.02, 0.02)
elEyeMat.specularColor = new Color3(0.20, 0.20, 0.20)

// Eye white
var elEyeWhiteMat = noa.rendering.makeStandardMaterial('elephant_eye_white')
elEyeWhiteMat.diffuseColor = new Color3(0.90, 0.90, 0.88)
elEyeWhiteMat.ambientColor = new Color3(0.90, 0.90, 0.88)
elEyeWhiteMat.emissiveColor = new Color3(0.10, 0.10, 0.10)
elEyeWhiteMat.specularColor = new Color3(0.10, 0.10, 0.10)

// Feet / toenails — darker gray
var elFootMat = noa.rendering.makeStandardMaterial('elephant_foot')
elFootMat.diffuseColor = new Color3(0.40, 0.38, 0.37)
elFootMat.ambientColor = new Color3(0.40, 0.38, 0.37)
elFootMat.emissiveColor = new Color3(0.05, 0.05, 0.04)
elFootMat.specularColor = new Color3(0.06, 0.06, 0.06)

// Tail — same as body
var elTailMat = noa.rendering.makeStandardMaterial('elephant_tail')
elTailMat.diffuseColor = new Color3(0.50, 0.48, 0.47)
elTailMat.ambientColor = new Color3(0.50, 0.48, 0.47)
elTailMat.emissiveColor = new Color3(0.06, 0.06, 0.06)
elTailMat.specularColor = new Color3(0.06, 0.06, 0.06)

// Tail tuft — dark brown
var elTailTuftMat = noa.rendering.makeStandardMaterial('elephant_tail_tuft')
elTailTuftMat.diffuseColor = new Color3(0.25, 0.20, 0.18)
elTailTuftMat.ambientColor = new Color3(0.25, 0.20, 0.18)
elTailTuftMat.emissiveColor = new Color3(0.03, 0.02, 0.02)
elTailTuftMat.specularColor = new Color3(0.04, 0.04, 0.04)


// ============================================================
//   Unique mesh ID counter
// ============================================================

var meshCounter = 0
function uid(base) {
    return base + '-' + (meshCounter++)
}


// ============================================================
//   Elephant mesh builder
// ============================================================

function createElephantMesh() {
    var root = new Mesh(uid('eleph-root'), scene)
    root.isVisible = false

    // --- Body (big barrel) ---
    var body = CreateBox(uid('eleph-body'), { width: 0.70, height: 0.55, depth: 0.85 }, scene)
    body.material = elBodyMat
    body.parent = root
    body.position.y = 0.10

    // --- Head (large, boxy) ---
    var head = CreateBox(uid('eleph-head'), { width: 0.50, height: 0.48, depth: 0.45 }, scene)
    head.material = elHeadMat
    head.parent = root
    head.position.y = 0.18
    head.position.z = 0.55

    // --- Forehead bump ---
    var forehead = CreateBox(uid('eleph-forehead'), { width: 0.36, height: 0.14, depth: 0.20 }, scene)
    forehead.material = elHeadMat
    forehead.parent = root
    forehead.position.y = 0.40
    forehead.position.z = 0.50

    // --- Trunk (3 segments cascading down) ---
    var trunkPivot = new Mesh(uid('eleph-trunkpivot'), scene)
    trunkPivot.isVisible = false
    trunkPivot.parent = root
    trunkPivot.position.set(0, 0.10, 0.76)

    var trunk1 = CreateBox(uid('eleph-trunk1'), { width: 0.18, height: 0.20, depth: 0.16 }, scene)
    trunk1.material = elTrunkMat
    trunk1.parent = trunkPivot
    trunk1.position.y = -0.10

    var trunk2 = CreateBox(uid('eleph-trunk2'), { width: 0.14, height: 0.18, depth: 0.13 }, scene)
    trunk2.material = elTrunkMat
    trunk2.parent = trunkPivot
    trunk2.position.y = -0.26
    trunk2.position.z = 0.04

    var trunk3 = CreateBox(uid('eleph-trunk3'), { width: 0.10, height: 0.14, depth: 0.10 }, scene)
    trunk3.material = elTrunkMat
    trunk3.parent = trunkPivot
    trunk3.position.y = -0.38
    trunk3.position.z = 0.10

    // --- Tusks ---
    var tuskL = CreateBox(uid('eleph-tusk-l'), { width: 0.05, height: 0.22, depth: 0.05 }, scene)
    tuskL.material = elTuskMat
    tuskL.parent = root
    tuskL.position.set(-0.14, -0.04, 0.72)
    tuskL.rotation.x = 0.3
    tuskL.rotation.z = 0.15

    var tuskR = CreateBox(uid('eleph-tusk-r'), { width: 0.05, height: 0.22, depth: 0.05 }, scene)
    tuskR.material = elTuskMat
    tuskR.parent = root
    tuskR.position.set(0.14, -0.04, 0.72)
    tuskR.rotation.x = 0.3
    tuskR.rotation.z = -0.15

    // --- Eyes ---
    var eyeWhiteL = CreateBox(uid('eleph-eyew-l'), { width: 0.02, height: 0.08, depth: 0.08 }, scene)
    eyeWhiteL.material = elEyeWhiteMat
    eyeWhiteL.parent = root
    eyeWhiteL.position.set(-0.255, 0.26, 0.68)

    var eyeWhiteR = CreateBox(uid('eleph-eyew-r'), { width: 0.02, height: 0.08, depth: 0.08 }, scene)
    eyeWhiteR.material = elEyeWhiteMat
    eyeWhiteR.parent = root
    eyeWhiteR.position.set(0.255, 0.26, 0.68)

    var eyeL = CreateBox(uid('eleph-eye-l'), { width: 0.02, height: 0.05, depth: 0.05 }, scene)
    eyeL.material = elEyeMat
    eyeL.parent = root
    eyeL.position.set(-0.265, 0.26, 0.70)

    var eyeR = CreateBox(uid('eleph-eye-r'), { width: 0.02, height: 0.05, depth: 0.05 }, scene)
    eyeR.material = elEyeMat
    eyeR.parent = root
    eyeR.position.set(0.265, 0.26, 0.70)

    // --- EARS (massive! Flat like airplane wings — these are what make them fly!) ---
    // Left ear pivot — attached at the top-side of the head
    var earPivotL = new Mesh(uid('eleph-earpivot-l'), scene)
    earPivotL.isVisible = false
    earPivotL.parent = root
    earPivotL.position.set(-0.28, 0.28, 0.45)

    // Outer ear (darker, larger) — FLAT horizontal wing shape
    var earOuterL = CreateBox(uid('eleph-ear-outer-l'), { width: 0.55, height: 0.04, depth: 0.50 }, scene)
    earOuterL.material = elEarOuterMat
    earOuterL.parent = earPivotL
    earOuterL.position.x = -0.28
    earOuterL.position.y = 0

    // Inner ear (pinkish, slightly smaller) — flat on top of outer ear
    var earInnerL = CreateBox(uid('eleph-ear-inner-l'), { width: 0.42, height: 0.02, depth: 0.38 }, scene)
    earInnerL.material = elEarMat
    earInnerL.parent = earPivotL
    earInnerL.position.x = -0.28
    earInnerL.position.y = 0.025
    earInnerL.position.z = 0

    // Right ear pivot
    var earPivotR = new Mesh(uid('eleph-earpivot-r'), scene)
    earPivotR.isVisible = false
    earPivotR.parent = root
    earPivotR.position.set(0.28, 0.28, 0.45)

    var earOuterR = CreateBox(uid('eleph-ear-outer-r'), { width: 0.55, height: 0.04, depth: 0.50 }, scene)
    earOuterR.material = elEarOuterMat
    earOuterR.parent = earPivotR
    earOuterR.position.x = 0.28
    earOuterR.position.y = 0

    var earInnerR = CreateBox(uid('eleph-ear-inner-r'), { width: 0.42, height: 0.02, depth: 0.38 }, scene)
    earInnerR.material = elEarMat
    earInnerR.parent = earPivotR
    earInnerR.position.x = 0.28
    earInnerR.position.y = 0.025
    earInnerR.position.z = 0

    // --- Legs (stubby, dangling in flight) ---
    var legFL = CreateBox(uid('eleph-leg-fl'), { width: 0.18, height: 0.30, depth: 0.18 }, scene)
    legFL.material = elFootMat
    legFL.parent = root
    legFL.position.set(-0.22, -0.30, 0.25)

    var legFR = CreateBox(uid('eleph-leg-fr'), { width: 0.18, height: 0.30, depth: 0.18 }, scene)
    legFR.material = elFootMat
    legFR.parent = root
    legFR.position.set(0.22, -0.30, 0.25)

    var legBL = CreateBox(uid('eleph-leg-bl'), { width: 0.18, height: 0.30, depth: 0.18 }, scene)
    legBL.material = elFootMat
    legBL.parent = root
    legBL.position.set(-0.22, -0.30, -0.25)

    var legBR = CreateBox(uid('eleph-leg-br'), { width: 0.18, height: 0.30, depth: 0.18 }, scene)
    legBR.material = elFootMat
    legBR.parent = root
    legBR.position.set(0.22, -0.30, -0.25)

    // --- Tail ---
    var tail = CreateBox(uid('eleph-tail'), { width: 0.06, height: 0.06, depth: 0.22 }, scene)
    tail.material = elTailMat
    tail.parent = root
    tail.position.set(0, 0.05, -0.50)
    tail.rotation.x = 0.4

    // Tail tuft
    var tailTuft = CreateBox(uid('eleph-tail-tuft'), { width: 0.08, height: 0.08, depth: 0.06 }, scene)
    tailTuft.material = elTailTuftMat
    tailTuft.parent = root
    tailTuft.position.set(0, -0.02, -0.62)

    // Register all child meshes with noa's rendering
    // Elephants fly low, so only the body casts shadow (keeps shadow map light)
    registerCreatureMesh(root, [body], setCreatureShadows)

    return {
        root: root,
        earPivotL: earPivotL,
        earPivotR: earPivotR,
        trunkPivot: trunkPivot,
        head: head,
        tail: tail,
        tailTuft: tailTuft,
        legs: { fl: legFL, fr: legFR, bl: legBL, br: legBR },
    }
}


// ============================================================
//   Elephant entity spawning
// ============================================================

var ELEPHANT_WIDTH = 0.75
var ELEPHANT_HEIGHT = 0.90
var NUM_ELEPHANTS = 5
var SPAWN_RADIUS = 30
var FLY_MIN_Y = 18       // lower than birds — majestic low flyers
var FLY_MAX_Y = 42
var ELEPHANT_SPEED = 2.2  // slow, lumbering flight
var ELEPHANT_MAX_SPEED = 3.5

// Track all elephant entities
var elephantEntities = []

// Herd center — elephants loosely orbit a wandering center
var herdCenter = { x: 0, y: 28, z: 0 }
var herdCenterTimer = 0
var herdCenterHeading = 0


function spawnElephant(px, py, pz) {
    var mesh = createElephantMesh()

    var eid = noa.entities.add(
        [px, py, pz],
        ELEPHANT_WIDTH,
        ELEPHANT_HEIGHT,
        mesh.root,
        [0, 0, 0],
        true,    // doPhysics
        false    // no entity shadow (meshes have shadows)
    )

    // No collideTerrain — they fly!
    // No movement component — we drive velocity directly

    var elephant = {
        eid: eid,
        mesh: mesh,
        // Velocity
        vx: (Math.random() - 0.5) * 1.5,
        vy: 0,
        vz: (Math.random() - 0.5) * 1.5,
        speed: ELEPHANT_SPEED,
        // Ear flap phase
        flapPhase: Math.random() * Math.PI * 2,
        flapSpeed: 3.5 + Math.random() * 1.5,  // slower flap than birds — big heavy ears
        // Trunk swing phase
        trunkPhase: Math.random() * Math.PI * 2,
        // Trumpeting (trunk bob animation)
        isTrumpeting: false,
        trumpetTimer: 0,
        // Banking angle
        bankAngle: 0,
        // Heading (yaw)
        heading: Math.random() * Math.PI * 2,
        // Pitch
        pitch: 0,
        // Leg dangle phase
        legPhase: Math.random() * Math.PI * 2,
    }
    elephantEntities.push(elephant)
    console.log('[worldcraft] Flying elephant spawned at', px.toFixed(1), py.toFixed(1), pz.toFixed(1))
    return elephant
}


// ============================================================
//   Initial spawn (delayed for terrain)
// ============================================================

function removeAllElephants() {
    for (var i = elephantEntities.length - 1; i >= 0; i--) {
        noa.entities.deleteEntity(elephantEntities[i].eid)
    }
    elephantEntities.length = 0
    console.log('[worldcraft] All elephants removed')
}

function spawnAllElephants() {
    if (!isCreatureEnabled('elephants')) return
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    herdCenter.x = playerPos[0] + (Math.random() - 0.5) * 15
    herdCenter.y = FLY_MIN_Y + Math.random() * (FLY_MAX_Y - FLY_MIN_Y) * 0.5
    herdCenter.z = playerPos[2] + (Math.random() - 0.5) * 15

    for (var i = 0; i < NUM_ELEPHANTS; i++) {
        var angle = Math.random() * Math.PI * 2
        var dist = Math.random() * SPAWN_RADIUS * 0.4
        var sx = herdCenter.x + Math.cos(angle) * dist
        var sz = herdCenter.z + Math.sin(angle) * dist
        var sy = herdCenter.y + (Math.random() - 0.5) * 8
        spawnElephant(sx, sy, sz)
    }

    console.log('[worldcraft] Spawned', NUM_ELEPHANTS, 'flying elephants!')
}

registerCreature('elephants', 'Flying Elephants', {
    onEnable: function () { spawnAllElephants() },
    onDisable: function () { removeAllElephants() },
})

setTimeout(function () {
    spawnAllElephants()
}, 5000)  // after birds (4500)


// ============================================================
//   Herd center wandering
// ============================================================

function updateHerdCenter(dt) {
    herdCenterTimer -= dt
    if (herdCenterTimer <= 0) {
        herdCenterHeading += (Math.random() - 0.5) * 1.2
        herdCenterTimer = 4000 + Math.random() * 6000
    }

    // Slowly drift the herd center
    var driftSpeed = 1.0 * (dt / 1000)
    herdCenter.x += Math.cos(herdCenterHeading) * driftSpeed
    herdCenter.z += Math.sin(herdCenterHeading) * driftSpeed

    // Gently vary altitude
    herdCenter.y += Math.sin(Date.now() * 0.0002) * 0.015

    // Clamp altitude
    if (herdCenter.y < FLY_MIN_Y) herdCenter.y = FLY_MIN_Y + 2
    if (herdCenter.y > FLY_MAX_Y) herdCenter.y = FLY_MAX_Y - 2

    // Keep near the player
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var dx = playerPos[0] - herdCenter.x
    var dz = playerPos[2] - herdCenter.z
    var dist = Math.sqrt(dx * dx + dz * dz)
    if (dist > 50) {
        herdCenter.x += (dx / dist) * 0.4
        herdCenter.z += (dz / dist) * 0.4
    }
}


// ============================================================
//   Elephant AI — gentle herd flying
// ============================================================

function updateElephantAI(elephant, dt) {
    var posData = noa.entities.getPositionData(elephant.eid)
    if (!posData) return
    var pos = posData.position

    var dtSec = dt / 1000

    // ---- Loose herd forces (simpler than full boids) ----
    var steerX = 0, steerY = 0, steerZ = 0

    // Separation from other elephants
    for (var i = 0; i < elephantEntities.length; i++) {
        var other = elephantEntities[i]
        if (other.eid === elephant.eid) continue
        var otherPos = noa.entities.getPositionData(other.eid)
        if (!otherPos) continue
        var oPos = otherPos.position

        var dx = oPos[0] - pos[0]
        var dy = oPos[1] - pos[1]
        var dz = oPos[2] - pos[2]
        var dist = Math.sqrt(dx * dx + dy * dy + dz * dz)

        // Separation — elephants are big, keep distance
        if (dist < 4.0 && dist > 0.01) {
            var pushStrength = (4.0 - dist) / 4.0
            steerX -= (dx / dist) * pushStrength * 2.5
            steerY -= (dy / dist) * pushStrength * 2.5
            steerZ -= (dz / dist) * pushStrength * 2.5
        }

        // Mild cohesion with nearby herd members
        if (dist < 20.0 && dist > 4.0) {
            steerX += (dx / dist) * 0.3
            steerY += (dy / dist) * 0.3
            steerZ += (dz / dist) * 0.3
        }
    }

    // Steer toward herd center
    var toHerdX = herdCenter.x - pos[0]
    var toHerdY = herdCenter.y - pos[1]
    var toHerdZ = herdCenter.z - pos[2]
    var toHerdDist = Math.sqrt(toHerdX * toHerdX + toHerdY * toHerdY + toHerdZ * toHerdZ)
    if (toHerdDist > 1) {
        var herdPull = Math.min(toHerdDist * 0.04, 1.0)
        steerX += (toHerdX / toHerdDist) * herdPull
        steerY += (toHerdY / toHerdDist) * herdPull
        steerZ += (toHerdZ / toHerdDist) * herdPull
    }

    // Gentle random wander
    steerX += (Math.random() - 0.5) * 0.4
    steerY += (Math.random() - 0.5) * 0.15
    steerZ += (Math.random() - 0.5) * 0.4

    // Altitude bounds
    if (pos[1] < FLY_MIN_Y) {
        steerY += (FLY_MIN_Y - pos[1]) * 2.0
    } else if (pos[1] > FLY_MAX_Y) {
        steerY += (FLY_MAX_Y - pos[1]) * 2.0
    }

    // Avoid terrain
    var groundY = getTerrainHeight(Math.floor(pos[0]), Math.floor(pos[2]))
    var clearance = pos[1] - groundY
    if (clearance < 6) {
        steerY += (6 - clearance) * 3.0
    }

    // Apply steering to velocity (damped for heavy feel)
    elephant.vx += steerX * dtSec * 0.8
    elephant.vy += steerY * dtSec * 0.8
    elephant.vz += steerZ * dtSec * 0.8

    // Dampen — elephants feel heavy, slow to change direction
    var dampXZ = decay(0.995, dt)
    var dampY = decay(0.99, dt)
    elephant.vx *= dampXZ
    elephant.vy *= dampY
    elephant.vz *= dampXZ

    // Clamp speed
    var speed = Math.sqrt(elephant.vx * elephant.vx + elephant.vy * elephant.vy + elephant.vz * elephant.vz)
    if (speed > ELEPHANT_MAX_SPEED) {
        var scale = ELEPHANT_MAX_SPEED / speed
        elephant.vx *= scale
        elephant.vy *= scale
        elephant.vz *= scale
        speed = ELEPHANT_MAX_SPEED
    } else if (speed < ELEPHANT_SPEED * 0.4) {
        if (speed > 0.01) {
            var boost = (ELEPHANT_SPEED * 0.4) / speed
            elephant.vx *= boost
            elephant.vy *= boost
            elephant.vz *= boost
            speed = ELEPHANT_SPEED * 0.4
        } else {
            elephant.vx = Math.cos(elephant.heading) * ELEPHANT_SPEED
            elephant.vz = Math.sin(elephant.heading) * ELEPHANT_SPEED
            speed = ELEPHANT_SPEED
        }
    }
    elephant.speed = speed

    // Derive heading and pitch from velocity
    var hSpeed = Math.sqrt(elephant.vx * elephant.vx + elephant.vz * elephant.vz)
    if (hSpeed > 0.05) {
        elephant.heading = Math.atan2(elephant.vx, elephant.vz)
    }
    elephant.pitch = Math.atan2(-elephant.vy, hSpeed) * 0.5  // damped pitch

    // Trumpeting — occasional trunk raise
    elephant.trumpetTimer -= dt
    if (elephant.trumpetTimer <= 0) {
        if (elephant.isTrumpeting) {
            elephant.isTrumpeting = false
            elephant.trumpetTimer = 5000 + Math.random() * 10000
        } else if (Math.random() < 0.2) {
            elephant.isTrumpeting = true
            elephant.trumpetTimer = 800 + Math.random() * 1500
        } else {
            elephant.trumpetTimer = 3000 + Math.random() * 5000
        }
    }

    // Apply velocity to physics body
    var physState = noa.entities.getPhysics(elephant.eid)
    if (physState && physState.body) {
        physState.body.velocity[0] = elephant.vx
        physState.body.velocity[1] = elephant.vy
        physState.body.velocity[2] = elephant.vz

        // Disable gravity — they fly with their ears!
        physState.body.gravityMultiplier = 0
    }
}


// ============================================================
//   Ear flap, trunk, and leg animation
// ============================================================

function animateElephant(elephant, dt) {
    var dtSec = dt / 1000
    var mesh = elephant.mesh

    // --- Ear flapping (the key animation — big powerful flaps!) ---
    elephant.flapPhase += elephant.flapSpeed * dtSec

    // Powerful, slightly asymmetric flap cycle
    var flapAngle = Math.sin(elephant.flapPhase) * 0.9  // big ~50-degree ear swing
    // Add a sharper upstroke for that "lift" feel
    var flapModified = flapAngle + Math.sin(elephant.flapPhase * 2) * 0.15

    // Left ear: positive rotation.z swings wing tip (-X) downward
    // Right ear: positive rotation.z swings wing tip (+X) upward
    // So BOTH use the same sign to flap in sync (both up / both down)
    mesh.earPivotL.rotation.z = flapModified
    mesh.earPivotR.rotation.z = flapModified

    // --- Trunk animation ---
    elephant.trunkPhase += 2.0 * dtSec
    if (elephant.isTrumpeting) {
        // Trumpet — trunk curls up dramatically
        mesh.trunkPivot.rotation.x = -0.6 + Math.sin(elephant.trunkPhase * 4) * 0.2
    } else {
        // Gentle sway while flying
        mesh.trunkPivot.rotation.x = 0.2 + Math.sin(elephant.trunkPhase) * 0.15
        mesh.trunkPivot.rotation.y = Math.sin(elephant.trunkPhase * 0.7) * 0.1
    }

    // --- Body rotation: heading + pitch + bank ---
    // Match pig/cow/chicken pattern: rotation.y = heading (no negation)
    mesh.root.rotation.y = elephant.heading

    // Gentle pitch tilt
    mesh.root.rotation.x = elephant.pitch * 0.4

    // Bank into turns (less than birds — elephants are stately)
    var facingX = Math.sin(elephant.heading)
    var facingZ = Math.cos(elephant.heading)
    var cross = elephant.vx * facingZ - elephant.vz * facingX
    var targetBank = -cross * 0.15
    targetBank = Math.max(-0.3, Math.min(0.3, targetBank))
    elephant.bankAngle += (targetBank - elephant.bankAngle) * smooth(0.05, dt)  // slow, heavy banking
    mesh.root.rotation.z = elephant.bankAngle

    // --- Leg dangling animation (legs sway gently in flight) ---
    elephant.legPhase += 1.5 * dtSec
    var legSway = Math.sin(elephant.legPhase) * 0.15
    mesh.legs.fl.rotation.x = 0.2 + legSway
    mesh.legs.br.rotation.x = 0.2 + legSway
    mesh.legs.fr.rotation.x = 0.2 - legSway
    mesh.legs.bl.rotation.x = 0.2 - legSway

    // --- Tail swish ---
    mesh.tail.rotation.y = Math.sin(elephant.trunkPhase * 1.3) * 0.25
    mesh.tailTuft.rotation.y = Math.sin(elephant.trunkPhase * 1.3 + 0.3) * 0.35

    // --- Subtle body bob from ear flapping ---
    mesh.root.position.y = Math.sin(elephant.flapPhase) * 0.04
}


// ============================================================
//   Main tick & render hooks
// ============================================================

noa.on('tick', function (dt) {
    if (elephantEntities.length > 0) {
        updateHerdCenter(dt)
    }

    for (var i = elephantEntities.length - 1; i >= 0; i--) {
        var el = elephantEntities[i]

        var posData = noa.entities.getPositionData(el.eid)
        if (!posData) {
            elephantEntities.splice(i, 1)
            continue
        }

        // Remove elephants that got too far out of bounds
        if (posData.position[1] < -50 || posData.position[1] > 120) {
            noa.entities.deleteEntity(el.eid)
            elephantEntities.splice(i, 1)
            continue
        }

        updateElephantAI(el, dt)
    }
})

noa.on('beforeRender', function (dt) {
    for (var i = 0; i < elephantEntities.length; i++) {
        animateElephant(elephantEntities[i], dt)
    }
})

console.log('[worldcraft] Flying elephants module loaded!')
