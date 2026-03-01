
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setMeshShadows } from './shadows'


/*
 *
 *      Flocking Birds — boid-based flying creatures
 *
 *      Small birds that fly through the sky in flocks, using
 *      classic boid rules: separation, alignment, and cohesion.
 *      They flap their wings, bank into turns, and orbit
 *      around a wandering flock center point.
 *
 *      Built from Babylon.js box meshes following the pig/digger pattern.
 *      Birds are flying entities — no terrain collision, velocity-driven.
 *
 */


// ============================================================
//   Bird materials
// ============================================================

var scene = noa.rendering.getScene()

// Body — dark blue-gray (like a swallow/starling)
var birdBodyMat = noa.rendering.makeStandardMaterial('bird_body')
birdBodyMat.diffuseColor = new Color3(0.22, 0.28, 0.38)
birdBodyMat.ambientColor = new Color3(0.22, 0.28, 0.38)
birdBodyMat.emissiveColor = new Color3(0.03, 0.04, 0.05)
birdBodyMat.specularColor = new Color3(0.08, 0.08, 0.08)

// Breast — lighter warm gray
var birdBreastMat = noa.rendering.makeStandardMaterial('bird_breast')
birdBreastMat.diffuseColor = new Color3(0.72, 0.68, 0.62)
birdBreastMat.ambientColor = new Color3(0.72, 0.68, 0.62)
birdBreastMat.emissiveColor = new Color3(0.09, 0.08, 0.07)
birdBreastMat.specularColor = new Color3(0.08, 0.08, 0.08)

// Wing — slightly darker blue
var birdWingMat = noa.rendering.makeStandardMaterial('bird_wing')
birdWingMat.diffuseColor = new Color3(0.18, 0.22, 0.32)
birdWingMat.ambientColor = new Color3(0.18, 0.22, 0.32)
birdWingMat.emissiveColor = new Color3(0.02, 0.03, 0.04)
birdWingMat.specularColor = new Color3(0.06, 0.06, 0.06)

// Beak — orange-yellow
var birdBeakMat = noa.rendering.makeStandardMaterial('bird_beak')
birdBeakMat.diffuseColor = new Color3(0.85, 0.60, 0.15)
birdBeakMat.ambientColor = new Color3(0.85, 0.60, 0.15)
birdBeakMat.emissiveColor = new Color3(0.10, 0.07, 0.02)
birdBeakMat.specularColor = new Color3(0.1, 0.1, 0.1)

// Eye — dark
var birdEyeMat = noa.rendering.makeStandardMaterial('bird_eye')
birdEyeMat.diffuseColor = new Color3(0.08, 0.08, 0.08)
birdEyeMat.ambientColor = new Color3(0.08, 0.08, 0.08)
birdEyeMat.emissiveColor = new Color3(0.01, 0.01, 0.01)
birdEyeMat.specularColor = new Color3(0.2, 0.2, 0.2)

// Tail — dark accent
var birdTailMat = noa.rendering.makeStandardMaterial('bird_tail')
birdTailMat.diffuseColor = new Color3(0.15, 0.18, 0.25)
birdTailMat.ambientColor = new Color3(0.15, 0.18, 0.25)
birdTailMat.emissiveColor = new Color3(0.02, 0.02, 0.03)
birdTailMat.specularColor = new Color3(0.06, 0.06, 0.06)


// ============================================================
//   Unique mesh ID counter (all mesh names must be unique)
// ============================================================

var meshCounter = 0
function uid(base) {
    return base + '-' + (meshCounter++)
}


// ============================================================
//   Bird mesh builder
// ============================================================

function createBirdMesh() {
    var root = new Mesh(uid('bird-root'), scene)
    root.isVisible = false

    // --- Body (chunky, visible from distance) ---
    var body = CreateBox(uid('bird-body'), { width: 0.35, height: 0.28, depth: 0.55 }, scene)
    body.material = birdBodyMat
    body.parent = root
    body.position.y = 0

    // --- Breast (lighter underside) ---
    var breast = CreateBox(uid('bird-breast'), { width: 0.30, height: 0.10, depth: 0.38 }, scene)
    breast.material = birdBreastMat
    breast.parent = root
    breast.position.y = -0.10
    breast.position.z = 0.04

    // --- Head ---
    var head = CreateBox(uid('bird-head'), { width: 0.26, height: 0.24, depth: 0.26 }, scene)
    head.material = birdBodyMat
    head.parent = root
    head.position.y = 0.08
    head.position.z = 0.35

    // --- Beak ---
    var beak = CreateBox(uid('bird-beak'), { width: 0.08, height: 0.06, depth: 0.18 }, scene)
    beak.material = birdBeakMat
    beak.parent = root
    beak.position.y = 0.02
    beak.position.z = 0.52

    // --- Eyes ---
    var eyeL = CreateBox(uid('bird-eye-l'), { width: 0.02, height: 0.08, depth: 0.08 }, scene)
    eyeL.material = birdEyeMat
    eyeL.parent = root
    eyeL.position.set(-0.13, 0.12, 0.42)

    var eyeR = CreateBox(uid('bird-eye-r'), { width: 0.02, height: 0.08, depth: 0.08 }, scene)
    eyeR.material = birdEyeMat
    eyeR.parent = root
    eyeR.position.set(0.13, 0.12, 0.42)

    // --- Wing pivots (invisible parents for flapping animation) ---
    var wingPivotL = new Mesh(uid('bird-wingpivot-l'), scene)
    wingPivotL.isVisible = false
    wingPivotL.parent = root
    wingPivotL.position.set(-0.17, 0.04, 0)

    var wingL = CreateBox(uid('bird-wing-l'), { width: 0.55, height: 0.05, depth: 0.35 }, scene)
    wingL.material = birdWingMat
    wingL.parent = wingPivotL
    wingL.position.x = -0.28  // extend outward from pivot

    var wingPivotR = new Mesh(uid('bird-wingpivot-r'), scene)
    wingPivotR.isVisible = false
    wingPivotR.parent = root
    wingPivotR.position.set(0.17, 0.04, 0)

    var wingR = CreateBox(uid('bird-wing-r'), { width: 0.55, height: 0.05, depth: 0.35 }, scene)
    wingR.material = birdWingMat
    wingR.parent = wingPivotR
    wingR.position.x = 0.28  // extend outward from pivot

    // --- Tail (forked, two small boxes angled out) ---
    var tailCenter = CreateBox(uid('bird-tail-c'), { width: 0.16, height: 0.04, depth: 0.28 }, scene)
    tailCenter.material = birdTailMat
    tailCenter.parent = root
    tailCenter.position.y = 0.02
    tailCenter.position.z = -0.35

    var tailL = CreateBox(uid('bird-tail-l'), { width: 0.08, height: 0.03, depth: 0.16 }, scene)
    tailL.material = birdTailMat
    tailL.parent = root
    tailL.position.set(-0.08, 0.02, -0.48)
    tailL.rotation.y = 0.15

    var tailR = CreateBox(uid('bird-tail-r'), { width: 0.08, height: 0.03, depth: 0.16 }, scene)
    tailR.material = birdTailMat
    tailR.parent = root
    tailR.position.set(0.08, 0.02, -0.48)
    tailR.rotation.y = -0.15

    // Register all child meshes with noa's rendering + shadows
    var allMeshes = root.getChildMeshes()
    allMeshes.forEach(function (m) {
        noa.rendering.addMeshToScene(m)
        setMeshShadows(m, true)
    })

    return {
        root: root,
        wingPivotL: wingPivotL,
        wingPivotR: wingPivotR,
        head: head,
        tailCenter: tailCenter,
    }
}


// ============================================================
//   Bird entity spawning
// ============================================================

var BIRD_WIDTH = 0.4
var BIRD_HEIGHT = 0.3
var FLOCK_SIZE = 12
var SPAWN_RADIUS = 15
var FLY_MIN_Y = 20      // minimum flight altitude (close to treetops)
var FLY_MAX_Y = 40       // maximum flight altitude
var BIRD_SPEED = 8.0      // cruising speed (blocks/sec)
var BIRD_MAX_SPEED = 12.0 // max speed during maneuvers

// Boid tuning parameters
var SEPARATION_DIST = 2.5     // how close before they push apart
var SEPARATION_WEIGHT = 3.0   // strength of push-apart force
var ALIGNMENT_WEIGHT = 1.2    // tendency to match flock heading
var COHESION_WEIGHT = 0.8     // tendency to move toward flock center
var WANDER_WEIGHT = 0.6       // random wandering force
var NEIGHBOR_DIST = 12.0      // how far to look for flock neighbors

// Track all bird entities
var birdEntities = []

// Flock center — a wandering target point the flock loosely orbits
var flockCenter = { x: 0, y: 35, z: 0 }
var flockCenterTimer = 0
var flockCenterHeading = 0


function spawnBird(px, py, pz) {
    var mesh = createBirdMesh()

    // Create entity — doPhysics=true but we'll manually control velocity
    var eid = noa.entities.add(
        [px, py, pz],
        BIRD_WIDTH,
        BIRD_HEIGHT,
        mesh.root,
        [0, 0, 0],
        true,    // doPhysics (for velocity integration)
        false    // no shadow on entity itself (meshes have it)
    )

    // NOTE: We do NOT add collideTerrain — birds fly through the sky!
    // We also don't add movement component; we control velocity directly.

    // CRITICAL: Disable gravity immediately so birds don't fall before first tick
    var physState = noa.entities.getPhysics(eid)
    if (physState && physState.body) {
        physState.body.gravityMultiplier = 0
    }

    console.log('[worldcraft] Bird spawned at', px.toFixed(1), py.toFixed(1), pz.toFixed(1), 'eid:', eid)

    var bird = {
        eid: eid,
        mesh: mesh,
        // Velocity vector — start with strong forward velocity
        vx: Math.cos(Math.random() * Math.PI * 2) * BIRD_SPEED,
        vy: (Math.random() - 0.5) * 0.5,
        vz: Math.sin(Math.random() * Math.PI * 2) * BIRD_SPEED,
        // Current speed
        speed: BIRD_SPEED,
        // Wing flap phase
        flapPhase: Math.random() * Math.PI * 2,
        flapSpeed: 8 + Math.random() * 4,   // flaps per second (varied per bird)
        // Gliding state
        isGliding: false,
        glideTimer: 0,
        // Banking angle for turns
        bankAngle: 0,
        // Heading (yaw)
        heading: Math.random() * Math.PI * 2,
        // Pitch
        pitch: 0,
    }
    birdEntities.push(bird)
    return bird
}


// ============================================================
//   Initial spawn (delayed for terrain)
// ============================================================

setTimeout(function () {
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    // Spawn flock center right above the player so they're immediately visible
    flockCenter.x = playerPos[0] + (Math.random() - 0.5) * 8
    flockCenter.y = playerPos[1] + 8 + Math.random() * 10  // 8-18 blocks above player
    flockCenter.z = playerPos[2] + (Math.random() - 0.5) * 8

    // Clamp to flight bounds
    if (flockCenter.y < FLY_MIN_Y) flockCenter.y = FLY_MIN_Y
    if (flockCenter.y > FLY_MAX_Y) flockCenter.y = FLY_MAX_Y

    for (var i = 0; i < FLOCK_SIZE; i++) {
        var angle = Math.random() * Math.PI * 2
        var dist = 2 + Math.random() * SPAWN_RADIUS * 0.4
        var sx = flockCenter.x + Math.cos(angle) * dist
        var sz = flockCenter.z + Math.sin(angle) * dist
        var sy = flockCenter.y + (Math.random() - 0.5) * 4
        spawnBird(sx, sy, sz)
    }

    console.log('[worldcraft] Spawned', FLOCK_SIZE, 'flocking birds near player at',
        'flock center:', flockCenter.x.toFixed(1), flockCenter.y.toFixed(1), flockCenter.z.toFixed(1))
}, 4500)  // after diggers


// ============================================================
//   Flock center wandering
// ============================================================

function updateFlockCenter(dt) {
    flockCenterTimer -= dt
    if (flockCenterTimer <= 0) {
        // Pick a new wander direction for the flock center
        flockCenterHeading += (Math.random() - 0.5) * 1.5
        flockCenterTimer = 3000 + Math.random() * 5000
    }

    // Drift the flock center at a good pace so birds keep moving
    var driftSpeed = 4.0 * (dt / 1000)
    flockCenter.x += Math.cos(flockCenterHeading) * driftSpeed
    flockCenter.z += Math.sin(flockCenterHeading) * driftSpeed

    // Gently vary altitude
    flockCenter.y += Math.sin(Date.now() * 0.0003) * 0.02

    // Clamp altitude
    if (flockCenter.y < FLY_MIN_Y) flockCenter.y = FLY_MIN_Y + 1
    if (flockCenter.y > FLY_MAX_Y) flockCenter.y = FLY_MAX_Y - 1

    // Keep flock center loosely near the player
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var dx = playerPos[0] - flockCenter.x
    var dz = playerPos[2] - flockCenter.z
    var playerDist = Math.sqrt(dx * dx + dz * dz)
    if (playerDist > 60) {
        // Steer flock center back toward player
        flockCenter.x += (dx / playerDist) * 0.5
        flockCenter.z += (dz / playerDist) * 0.5
    }
}


// ============================================================
//   Boid flocking AI
// ============================================================

function updateBirdAI(bird, dt) {
    var posData = noa.entities.getPositionData(bird.eid)
    if (!posData) return
    var pos = posData.position

    var dtSec = dt / 1000

    // ---- Boid forces ----
    var sepX = 0, sepY = 0, sepZ = 0   // separation
    var aliX = 0, aliY = 0, aliZ = 0   // alignment
    var cohX = 0, cohY = 0, cohZ = 0   // cohesion
    var neighborCount = 0

    for (var i = 0; i < birdEntities.length; i++) {
        var other = birdEntities[i]
        if (other.eid === bird.eid) continue

        var otherPos = noa.entities.getPositionData(other.eid)
        if (!otherPos) continue
        var oPos = otherPos.position

        var dx = oPos[0] - pos[0]
        var dy = oPos[1] - pos[1]
        var dz = oPos[2] - pos[2]
        var dist = Math.sqrt(dx * dx + dy * dy + dz * dz)

        if (dist < NEIGHBOR_DIST && dist > 0.01) {
            neighborCount++

            // Cohesion — accumulate neighbor positions
            cohX += oPos[0]
            cohY += oPos[1]
            cohZ += oPos[2]

            // Alignment — accumulate neighbor velocities
            aliX += other.vx
            aliY += other.vy
            aliZ += other.vz

            // Separation — push away from very close neighbors
            if (dist < SEPARATION_DIST) {
                var pushStrength = (SEPARATION_DIST - dist) / SEPARATION_DIST
                sepX -= (dx / dist) * pushStrength
                sepY -= (dy / dist) * pushStrength
                sepZ -= (dz / dist) * pushStrength
            }
        }
    }

    // Compute steering forces
    var steerX = 0, steerY = 0, steerZ = 0

    if (neighborCount > 0) {
        // Cohesion: steer toward center of neighbors
        cohX = cohX / neighborCount - pos[0]
        cohY = cohY / neighborCount - pos[1]
        cohZ = cohZ / neighborCount - pos[2]
        steerX += cohX * COHESION_WEIGHT
        steerY += cohY * COHESION_WEIGHT
        steerZ += cohZ * COHESION_WEIGHT

        // Alignment: match average neighbor velocity
        aliX /= neighborCount
        aliY /= neighborCount
        aliZ /= neighborCount
        steerX += (aliX - bird.vx) * ALIGNMENT_WEIGHT
        steerY += (aliY - bird.vy) * ALIGNMENT_WEIGHT
        steerZ += (aliZ - bird.vz) * ALIGNMENT_WEIGHT

        // Separation
        steerX += sepX * SEPARATION_WEIGHT
        steerY += sepY * SEPARATION_WEIGHT
        steerZ += sepZ * SEPARATION_WEIGHT
    }

    // Steer toward flock center (gentle pull)
    var toFlockX = flockCenter.x - pos[0]
    var toFlockY = flockCenter.y - pos[1]
    var toFlockZ = flockCenter.z - pos[2]
    var toFlockDist = Math.sqrt(toFlockX * toFlockX + toFlockY * toFlockY + toFlockZ * toFlockZ)
    if (toFlockDist > 1) {
        var flockPull = Math.min(toFlockDist * 0.05, 1.5)
        steerX += (toFlockX / toFlockDist) * flockPull
        steerY += (toFlockY / toFlockDist) * flockPull
        steerZ += (toFlockZ / toFlockDist) * flockPull
    }

    // Random wander (small jitter for liveliness)
    steerX += (Math.random() - 0.5) * WANDER_WEIGHT
    steerY += (Math.random() - 0.5) * WANDER_WEIGHT * 0.3
    steerZ += (Math.random() - 0.5) * WANDER_WEIGHT

    // Altitude bounds — strong correction if too low or too high
    if (pos[1] < FLY_MIN_Y) {
        steerY += (FLY_MIN_Y - pos[1]) * 2.0
    } else if (pos[1] > FLY_MAX_Y) {
        steerY += (FLY_MAX_Y - pos[1]) * 2.0
    }

    // Avoid terrain — check block below and steer up if close to ground
    var groundY = getTerrainHeightFast(Math.floor(pos[0]), Math.floor(pos[2]))
    var clearance = pos[1] - groundY
    if (clearance < 5) {
        steerY += (5 - clearance) * 3.0
    }

    // Apply steering to velocity
    bird.vx += steerX * dtSec
    bird.vy += steerY * dtSec
    bird.vz += steerZ * dtSec

    // Clamp speed
    var speed = Math.sqrt(bird.vx * bird.vx + bird.vy * bird.vy + bird.vz * bird.vz)
    if (speed > BIRD_MAX_SPEED) {
        var scale = BIRD_MAX_SPEED / speed
        bird.vx *= scale
        bird.vy *= scale
        bird.vz *= scale
        speed = BIRD_MAX_SPEED
    } else if (speed < BIRD_SPEED * 0.5) {
        // Don't let them get too slow
        if (speed > 0.01) {
            var boost = (BIRD_SPEED * 0.5) / speed
            bird.vx *= boost
            bird.vy *= boost
            bird.vz *= boost
            speed = BIRD_SPEED * 0.5
        } else {
            // Near zero — give a nudge forward
            bird.vx = Math.cos(bird.heading) * BIRD_SPEED
            bird.vz = Math.sin(bird.heading) * BIRD_SPEED
            speed = BIRD_SPEED
        }
    }
    bird.speed = speed

    // Derive heading and pitch from velocity
    var hSpeed = Math.sqrt(bird.vx * bird.vx + bird.vz * bird.vz)
    if (hSpeed > 0.1) {
        bird.heading = Math.atan2(bird.vx, bird.vz)
    }
    bird.pitch = Math.atan2(-bird.vy, hSpeed)

    // Gliding logic — occasionally glide with wings spread
    bird.glideTimer -= dt
    if (bird.glideTimer <= 0) {
        if (bird.isGliding) {
            bird.isGliding = false
            bird.glideTimer = 2000 + Math.random() * 4000
        } else if (Math.random() < 0.3 && bird.vy > -1) {
            // Start gliding if not descending fast
            bird.isGliding = true
            bird.glideTimer = 800 + Math.random() * 2000
        } else {
            bird.glideTimer = 1000 + Math.random() * 2000
        }
    }

    // Apply velocity to physics body
    var physState = noa.entities.getPhysics(bird.eid)
    if (physState && physState.body) {
        physState.body.velocity[0] = bird.vx
        physState.body.velocity[1] = bird.vy
        physState.body.velocity[2] = bird.vz

        // Disable gravity for birds
        physState.body.gravityMultiplier = 0
    }
}


// ============================================================
//   Terrain height helper (lightweight)
// ============================================================

function getTerrainHeightFast(x, z) {
    for (var y = 50; y > 0; y--) {
        if (noa.getBlock(x, y, z) !== 0) return y + 1
    }
    return 15
}


// ============================================================
//   Wing flap & banking animation
// ============================================================

function animateBird(bird, dt) {
    var dtSec = dt / 1000
    var mesh = bird.mesh

    // --- Wing flapping ---
    if (bird.isGliding) {
        // Gliding — wings spread level, gentle dip
        var glideAngle = Math.sin(Date.now() * 0.002) * 0.05 - 0.1  // slight downward angle
        mesh.wingPivotL.rotation.z = glideAngle
        mesh.wingPivotR.rotation.z = -glideAngle
    } else {
        // Flapping
        bird.flapPhase += bird.flapSpeed * dtSec
        var flapAngle = Math.sin(bird.flapPhase) * 0.7  // ~40 degree flap
        mesh.wingPivotL.rotation.z = flapAngle
        mesh.wingPivotR.rotation.z = -flapAngle
    }

    // --- Body rotation: heading + pitch + bank ---
    // Yaw — face direction of travel (same as pig pattern)
    mesh.root.rotation.y = bird.heading

    // Pitch — tilt up/down based on vertical velocity
    var targetPitch = -bird.pitch * 0.6  // nose down when descending
    mesh.root.rotation.x = targetPitch

    // Bank — tilt into turns
    // Compute angular velocity (change in heading) for banking
    var prevHeading = bird._prevHeading || bird.heading
    var headingDelta = bird.heading - prevHeading
    // Normalize to [-PI, PI]
    if (headingDelta > Math.PI) headingDelta -= Math.PI * 2
    if (headingDelta < -Math.PI) headingDelta += Math.PI * 2
    bird._prevHeading = bird.heading
    var targetBank = headingDelta * -8  // bank proportional to turn rate
    targetBank = Math.max(-0.7, Math.min(0.7, targetBank))
    bird.bankAngle += (targetBank - bird.bankAngle) * 0.15
    mesh.root.rotation.z = bird.bankAngle

    // --- Head bob (subtle) ---
    if (!bird.isGliding) {
        mesh.head.position.y = 0.08 + Math.sin(bird.flapPhase * 2) * 0.01
    }

    // --- Tail pitch follows body pitch slightly delayed ---
    mesh.tailCenter.rotation.x = bird.pitch * 0.3
}


// ============================================================
//   Main tick & render hooks
// ============================================================

var birdDebugTimer = 0

noa.on('tick', function (dt) {
    // Update flock center
    if (birdEntities.length > 0) {
        updateFlockCenter(dt)
    }

    // Periodic debug logging
    birdDebugTimer += dt
    if (birdDebugTimer > 5000 && birdEntities.length > 0) {
        birdDebugTimer = 0
        var b = birdEntities[0]
        var pd = noa.entities.getPositionData(b.eid)
        if (pd) {
            var p = pd.position
            console.log('[worldcraft] Bird flock status:', birdEntities.length, 'alive |',
                'bird0 pos:', p[0].toFixed(1), p[1].toFixed(1), p[2].toFixed(1),
                '| flock center:', flockCenter.x.toFixed(1), flockCenter.y.toFixed(1), flockCenter.z.toFixed(1))
        }
    }

    // Update each bird
    for (var i = birdEntities.length - 1; i >= 0; i--) {
        var bird = birdEntities[i]

        var posData = noa.entities.getPositionData(bird.eid)
        if (!posData) {
            console.log('[worldcraft] Bird', bird.eid, 'lost position data, removing')
            birdEntities.splice(i, 1)
            continue
        }

        // Remove birds that somehow got too far or fell
        if (posData.position[1] < -50 || posData.position[1] > 120) {
            console.log('[worldcraft] Bird', bird.eid, 'out of bounds at Y:', posData.position[1].toFixed(1), ', removing')
            noa.entities.deleteEntity(bird.eid)
            birdEntities.splice(i, 1)
            continue
        }

        updateBirdAI(bird, dt)
    }
})

noa.on('beforeRender', function (dt) {
    for (var i = 0; i < birdEntities.length; i++) {
        animateBird(birdEntities[i], dt)
    }
})

console.log('[worldcraft] Flocking birds module loaded!')
