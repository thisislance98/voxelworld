
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'
import { Vector3 } from '@babylonjs/core/Maths/math.vector'
import { ParticleSystem } from '@babylonjs/core/Particles/particleSystem'
import { Color4 } from '@babylonjs/core/Maths/math.color'
import { Texture } from '@babylonjs/core/Materials/Textures/texture'

import { noa } from './engine'
import { blockIDs } from './registration'
import { setCreatureShadows } from './shadows'
import { smooth, getTerrainHeight, registerCreatureMesh } from './utils'
import { registerCreature, isCreatureEnabled } from './settings'


/*
 *
 *      Octopus — amphibious camouflaging creature that squirts ink
 *
 *      Lives mostly in water near shorelines. Can crawl onto land.
 *      Blends in with surrounding blocks by changing color dynamically.
 *      When a player gets close, it squirts black ink particles and flees.
 *
 *      Built from Babylon.js box meshes following the pig/digger pattern.
 *
 */


// ============================================================
//   Octopus mesh builder
// ============================================================

var scene = noa.rendering.getScene()

// Shared materials for parts that don't change color (eyes, pupils, suckers)
var octoEyeMat = noa.rendering.makeStandardMaterial('octo_eye')
octoEyeMat.diffuseColor = new Color3(0.95, 0.85, 0.15)
octoEyeMat.ambientColor = new Color3(0.95, 0.85, 0.15)
octoEyeMat.emissiveColor = new Color3(0.15, 0.12, 0.02)
octoEyeMat.specularColor = new Color3(0.3, 0.3, 0.3)

var octoPupilMat = noa.rendering.makeStandardMaterial('octo_pupil')
octoPupilMat.diffuseColor = new Color3(0.05, 0.05, 0.05)
octoPupilMat.ambientColor = new Color3(0.05, 0.05, 0.05)
octoPupilMat.emissiveColor = new Color3(0.01, 0.01, 0.01)
octoPupilMat.specularColor = new Color3(0.0, 0.0, 0.0)

var octoSuckerMat = noa.rendering.makeStandardMaterial('octo_sucker')
octoSuckerMat.diffuseColor = new Color3(0.90, 0.60, 0.55)
octoSuckerMat.ambientColor = new Color3(0.90, 0.60, 0.55)
octoSuckerMat.emissiveColor = new Color3(0.11, 0.07, 0.06)
octoSuckerMat.specularColor = new Color3(0.1, 0.1, 0.1)


// Each octopus gets its own cloned materials for camouflage color changes
var octoInstanceCount = 0

function createInstanceMaterials() {
    var idx = octoInstanceCount++
    var bodyMat = noa.rendering.makeStandardMaterial('octo_body_' + idx)
    bodyMat.diffuseColor = new Color3(0.75, 0.30, 0.25)
    bodyMat.ambientColor = new Color3(0.75, 0.30, 0.25)
    bodyMat.emissiveColor = new Color3(0.09, 0.04, 0.03)
    bodyMat.specularColor = new Color3(0.15, 0.15, 0.15)

    var headMat = noa.rendering.makeStandardMaterial('octo_head_' + idx)
    headMat.diffuseColor = new Color3(0.80, 0.35, 0.28)
    headMat.ambientColor = new Color3(0.80, 0.35, 0.28)
    headMat.emissiveColor = new Color3(0.10, 0.04, 0.03)
    headMat.specularColor = new Color3(0.15, 0.15, 0.15)

    var tentMat = noa.rendering.makeStandardMaterial('octo_tent_' + idx)
    tentMat.diffuseColor = new Color3(0.70, 0.28, 0.22)
    tentMat.ambientColor = new Color3(0.70, 0.28, 0.22)
    tentMat.emissiveColor = new Color3(0.08, 0.03, 0.03)
    tentMat.specularColor = new Color3(0.15, 0.15, 0.15)

    return { bodyMat, headMat, tentMat }
}


function createOctopusMesh() {
    var mats = createInstanceMaterials()
    var root = new Mesh('octo-root-' + octoInstanceCount, scene)
    root.isVisible = false

    // --- Head / Mantle (bulbous dome on top) ---
    var head = CreateBox('octo-head-' + octoInstanceCount, {
        width: 0.45, height: 0.35, depth: 0.40
    }, scene)
    head.material = mats.headMat
    head.parent = root
    head.position.y = 0.35
    head.position.z = 0

    // Head dome (rounded top)
    var dome = CreateBox('octo-dome-' + octoInstanceCount, {
        width: 0.38, height: 0.18, depth: 0.34
    }, scene)
    dome.material = mats.headMat
    dome.parent = root
    dome.position.y = 0.52
    dome.position.z = 0

    // --- Body (where tentacles attach, lower section) ---
    var body = CreateBox('octo-body-' + octoInstanceCount, {
        width: 0.40, height: 0.18, depth: 0.35
    }, scene)
    body.material = mats.bodyMat
    body.parent = root
    body.position.y = 0.15
    body.position.z = 0

    // --- Eyes (big, expressive octopus eyes) ---
    var eyeL = CreateBox('octo-eye-l-' + octoInstanceCount, {
        width: 0.12, height: 0.10, depth: 0.04
    }, scene)
    eyeL.material = octoEyeMat
    eyeL.parent = root
    eyeL.position.set(-0.18, 0.38, 0.20)

    var eyeR = CreateBox('octo-eye-r-' + octoInstanceCount, {
        width: 0.12, height: 0.10, depth: 0.04
    }, scene)
    eyeR.material = octoEyeMat
    eyeR.parent = root
    eyeR.position.set(0.18, 0.38, 0.20)

    // Pupils (horizontal slit-like, characteristic of octopus)
    var pupilL = CreateBox('octo-pupil-l-' + octoInstanceCount, {
        width: 0.08, height: 0.04, depth: 0.02
    }, scene)
    pupilL.material = octoPupilMat
    pupilL.parent = root
    pupilL.position.set(-0.18, 0.38, 0.23)

    var pupilR = CreateBox('octo-pupil-r-' + octoInstanceCount, {
        width: 0.08, height: 0.04, depth: 0.02
    }, scene)
    pupilR.material = octoPupilMat
    pupilR.parent = root
    pupilR.position.set(0.18, 0.38, 0.23)

    // --- Eight tentacles (4 front, 4 back) with pivot points for animation ---
    var tentacles = []
    var tentacleAngles = [
        // front tentacles (spread out in front)
        { x: -0.15, z: 0.14, rot: 0.3 },
        { x: -0.06, z: 0.17, rot: 0.1 },
        { x: 0.06, z: 0.17, rot: -0.1 },
        { x: 0.15, z: 0.14, rot: -0.3 },
        // back tentacles (spread behind)
        { x: -0.15, z: -0.14, rot: 0.3 },
        { x: -0.06, z: -0.17, rot: 0.1 },
        { x: 0.06, z: -0.17, rot: -0.1 },
        { x: 0.15, z: -0.14, rot: -0.3 },
    ]

    for (var t = 0; t < 8; t++) {
        var ta = tentacleAngles[t]

        // Pivot at base of tentacle
        var pivot = new Mesh('octo-tent-pivot-' + octoInstanceCount + '-' + t, scene)
        pivot.isVisible = false
        pivot.parent = root
        pivot.position.set(ta.x, 0.10, ta.z)
        pivot.rotation.y = ta.rot

        // Upper segment
        var upper = CreateBox('octo-tent-up-' + octoInstanceCount + '-' + t, {
            width: 0.08, height: 0.14, depth: 0.08
        }, scene)
        upper.material = mats.tentMat
        upper.parent = pivot
        upper.position.y = -0.04

        // Lower segment (thinner tip)
        var lower = CreateBox('octo-tent-lo-' + octoInstanceCount + '-' + t, {
            width: 0.05, height: 0.12, depth: 0.05
        }, scene)
        lower.material = mats.tentMat
        lower.parent = pivot
        lower.position.y = -0.16

        // Sucker dot on underside
        var sucker = CreateBox('octo-sucker-' + octoInstanceCount + '-' + t, {
            width: 0.03, height: 0.03, depth: 0.02
        }, scene)
        sucker.material = octoSuckerMat
        sucker.parent = pivot
        sucker.position.set(0, -0.08, 0.04)

        tentacles.push(pivot)
    }

    // Register all child meshes with noa's rendering
    registerCreatureMesh(root, [head, body], setCreatureShadows)

    return {
        root: root,
        head: head,
        dome: dome,
        body: body,
        tentacles: tentacles,
        mats: mats,
    }
}


// ============================================================
//   Camouflage system — sample surrounding blocks and blend
// ============================================================

// Map block IDs to approximate colors for camouflage blending
var blockColors = {}
var blockColorsInitialized = false
function initBlockColors() {
    blockColors[blockIDs.grass] = { r: 0.35, g: 0.65, b: 0.20 }
    blockColors[blockIDs.dirt] = { r: 0.55, g: 0.38, b: 0.22 }
    blockColors[blockIDs.stone] = { r: 0.50, g: 0.50, b: 0.50 }
    blockColors[blockIDs.water] = { r: 0.30, g: 0.50, b: 0.90 }
    blockColors[blockIDs.sand] = { r: 0.82, g: 0.75, b: 0.52 }
    blockColors[blockIDs.wood] = { r: 0.45, g: 0.30, b: 0.15 }
    blockColors[blockIDs.leaves] = { r: 0.20, g: 0.55, b: 0.15 }
    blockColors[blockIDs.bedrock] = { r: 0.20, g: 0.20, b: 0.20 }
    blockColorsInitialized = true
}

function sampleSurroundingColor(x, y, z) {
    if (!blockColorsInitialized) initBlockColors()

    var totalR = 0, totalG = 0, totalB = 0
    var count = 0

    // Sample blocks in a 3x3x3 area around the octopus
    for (var dx = -1; dx <= 1; dx++) {
        for (var dy = -2; dy <= 0; dy++) {
            for (var dz = -1; dz <= 1; dz++) {
                var bx = Math.floor(x) + dx
                var by = Math.floor(y) + dy
                var bz = Math.floor(z) + dz
                var blockId = noa.getBlock(bx, by, bz)
                if (blockId !== 0 && blockColors[blockId]) {
                    var c = blockColors[blockId]
                    totalR += c.r
                    totalG += c.g
                    totalB += c.b
                    count++
                }
            }
        }
    }

    if (count === 0) {
        // Default: ocean blue-ish if nothing around
        return { r: 0.30, g: 0.45, b: 0.70 }
    }

    return {
        r: totalR / count,
        g: totalG / count,
        b: totalB / count,
    }
}

function lerpColor(current, target, t) {
    return {
        r: current.r + (target.r - current.r) * t,
        g: current.g + (target.g - current.g) * t,
        b: current.b + (target.b - current.b) * t,
    }
}

function applyColor(mats, color) {
    var r = color.r, g = color.g, b = color.b
    mats.bodyMat.diffuseColor.set(r * 0.92, g * 0.92, b * 0.92)
    mats.bodyMat.ambientColor.set(r * 0.92, g * 0.92, b * 0.92)
    mats.bodyMat.emissiveColor.set(r * 0.12, g * 0.12, b * 0.12)

    mats.headMat.diffuseColor.set(r, g, b)
    mats.headMat.ambientColor.set(r, g, b)
    mats.headMat.emissiveColor.set(r * 0.13, g * 0.13, b * 0.13)

    mats.tentMat.diffuseColor.set(r * 0.85, g * 0.85, b * 0.85)
    mats.tentMat.ambientColor.set(r * 0.85, g * 0.85, b * 0.85)
    mats.tentMat.emissiveColor.set(r * 0.10, g * 0.10, b * 0.10)
}


// ============================================================
//   Ink squirt system — black particle burst
// ============================================================

// Create a simple white pixel texture for particles
var inkTexture = null
function getInkTexture() {
    if (inkTexture) return inkTexture
    // Create a tiny dynamic texture for ink particles
    var size = 4
    var canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    var ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
    ctx.fill()
    inkTexture = new Texture(canvas.toDataURL(), scene, false, false)
    return inkTexture
}

function squirtInk(entity) {
    var posData = noa.entities.getPositionData(entity.eid)
    if (!posData) return

    var pos = posData.position

    // Create particle system for ink cloud
    var ps = new ParticleSystem('ink-' + entity.eid + '-' + Date.now(), 60, scene)
    ps.particleTexture = getInkTexture()

    // Emit from the octopus position
    ps.emitter = new Vector3(pos[0], pos[1] + 0.3, pos[2])
    ps.minEmitBox = new Vector3(-0.2, -0.1, -0.2)
    ps.maxEmitBox = new Vector3(0.2, 0.3, 0.2)

    // Black/dark ink colors
    ps.color1 = new Color4(0.0, 0.0, 0.0, 1.0)
    ps.color2 = new Color4(0.1, 0.05, 0.15, 0.9)
    ps.colorDead = new Color4(0.05, 0.02, 0.08, 0.0)

    // Particle sizes
    ps.minSize = 0.15
    ps.maxSize = 0.4

    // Lifespan
    ps.minLifeTime = 0.8
    ps.maxLifeTime = 2.0

    // Emission rate — burst then stop
    ps.emitRate = 80
    ps.manualEmitCount = 60

    // Velocity — spread outward
    ps.direction1 = new Vector3(-1.5, 0.5, -1.5)
    ps.direction2 = new Vector3(1.5, 1.5, 1.5)

    // Slow down quickly (ink cloud hangs in the air)
    ps.minEmitPower = 0.5
    ps.maxEmitPower = 1.5

    // Gravity — ink drifts down slowly
    ps.gravity = new Vector3(0, -0.5, 0)

    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD

    ps.disposeOnStop = true
    ps.targetStopDuration = 2.5

    ps.start()

    console.log('[worldcraft] Octopus', entity.eid, 'squirted ink at',
        pos[0].toFixed(1), pos[1].toFixed(1), pos[2].toFixed(1))
}


// ============================================================
//   Octopus entity spawning
// ============================================================

var OCTO_WIDTH = 0.50
var OCTO_HEIGHT = 0.55
var NUM_OCTOPUS = 6
var SPAWN_RADIUS = 30
var SEA_LEVEL = 8

var octopusEntities = []

function isWaterAt(x, y, z) {
    var block = noa.getBlock(Math.floor(x), Math.floor(y), Math.floor(z))
    return block === blockIDs.water
}

function spawnOctopus(px, py, pz) {
    var mesh = createOctopusMesh()

    var eid = noa.entities.add(
        [px, py, pz],
        OCTO_WIDTH,
        OCTO_HEIGHT,
        mesh.root,
        [0, 0, 0],
        true,
        true
    )

    noa.entities.addComponent(eid, noa.entities.names.movement, {
        maxSpeed: 1.5,
        moveForce: 8,
        responsiveness: 6,
        runningFriction: 0,
        standingFriction: 2,
        jumpImpulse: 4,
        jumpForce: 4,
        jumpTime: 200,
        airJumps: 0,
    })

    noa.entities.addComponent(eid, noa.entities.names.collideTerrain)

    var entity = {
        eid: eid,
        mesh: mesh,
        walkPhase: Math.random() * Math.PI * 2,
        aiTimer: 0,
        aiAction: 'idle',      // 'idle', 'swim', 'walk', 'flee'
        targetHeading: 0,
        inWater: false,
        // Camouflage state
        currentColor: { r: 0.75, g: 0.30, b: 0.25 },
        targetColor: { r: 0.75, g: 0.30, b: 0.25 },
        camoTimer: 0,
        camoUpdateInterval: 1500,  // update camouflage target every 1.5s
        // Ink state
        inkCooldown: 0,
        inkSquirted: false,
        // Flee state
        fleeTimer: 0,
        fleeHeading: 0,
    }
    octopusEntities.push(entity)
    console.log('[worldcraft] Octopus spawned at',
        px.toFixed(1), py.toFixed(1), pz.toFixed(1), 'eid:', eid)
    return entity
}


// ============================================================
//   Spawn near water / shorelines
// ============================================================

function removeAllOctopuses() {
    for (var i = octopusEntities.length - 1; i >= 0; i--) {
        noa.entities.deleteEntity(octopusEntities[i].eid)
    }
    octopusEntities.length = 0
    console.log('[worldcraft] All octopuses removed')
}

function spawnAllOctopuses() {
    if (!isCreatureEnabled('octopus')) return
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var spawned = 0

    for (var attempt = 0; attempt < 200 && spawned < NUM_OCTOPUS; attempt++) {
        var angle = Math.random() * Math.PI * 2
        var dist = 8 + Math.random() * SPAWN_RADIUS
        var sx = Math.floor(playerPos[0] + Math.cos(angle) * dist)
        var sz = Math.floor(playerPos[2] + Math.sin(angle) * dist)
        var sy = getTerrainHeight(sx, sz, 40)

        var isNearWater = (sy >= SEA_LEVEL - 2 && sy <= SEA_LEVEL + 4)
        if (isNearWater && sy > 0 && sy < 50) {
            var spawnY = Math.max(sy, SEA_LEVEL)
            spawnOctopus(sx + 0.5, spawnY + 0.5, sz + 0.5)
            spawned++
        }
    }

    console.log('[worldcraft] Spawned', spawned, 'octopuses')
}

registerCreature('octopus', 'Octopus', {
    onEnable: function () { spawnAllOctopuses() },
    onDisable: function () { removeAllOctopuses() },
})

setTimeout(function () {
    spawnAllOctopuses()
}, 4500)


// ============================================================
//   Octopus AI — swim, walk, camouflage, ink defense
// ============================================================

function getDistToPlayer(pos) {
    var ppos = noa.entities.getPositionData(noa.playerEntity).position
    var dx = ppos[0] - pos[0]
    var dy = ppos[1] - pos[1]
    var dz = ppos[2] - pos[2]
    return Math.sqrt(dx * dx + dy * dy + dz * dz)
}

function getHeadingAwayFromPlayer(pos) {
    var ppos = noa.entities.getPositionData(noa.playerEntity).position
    // Direction FROM player TO octopus (away from player)
    var dx = pos[0] - ppos[0]
    var dz = pos[2] - ppos[2]
    return Math.atan2(dz, dx) - Math.PI / 2   // noa heading convention
}

function updateOctopusAI(entity, dt) {
    var posData = noa.entities.getPositionData(entity.eid)
    if (!posData) return
    var pos = posData.position

    // Check if in water
    entity.inWater = isWaterAt(pos[0], pos[1], pos[2]) ||
                     isWaterAt(pos[0], pos[1] - 0.3, pos[2])

    // Update ink cooldown
    if (entity.inkCooldown > 0) entity.inkCooldown -= dt

    // Update camouflage
    entity.camoTimer -= dt
    if (entity.camoTimer <= 0) {
        entity.targetColor = sampleSurroundingColor(pos[0], pos[1], pos[2])
        entity.camoTimer = entity.camoUpdateInterval
    }
    // Smoothly interpolate toward target camouflage color (frame-rate independent)
    var camoSmooth = smooth(0.03, dt)
    entity.currentColor = lerpColor(entity.currentColor, entity.targetColor, camoSmooth)
    applyColor(entity.mesh.mats, entity.currentColor)

    // Check player proximity for ink defense
    var distToPlayer = getDistToPlayer(pos)
    var INK_TRIGGER_DIST = 5.0
    var INK_COOLDOWN = 8000  // 8 seconds between ink squirts

    if (distToPlayer < INK_TRIGGER_DIST && entity.inkCooldown <= 0) {
        // Squirt ink and flee!
        squirtInk(entity)
        entity.inkCooldown = INK_COOLDOWN
        entity.aiAction = 'flee'
        entity.fleeTimer = 2500 + Math.random() * 1500
        entity.fleeHeading = getHeadingAwayFromPlayer(pos)
        entity.aiTimer = entity.fleeTimer
        return
    }

    // Timer-based AI transitions
    entity.aiTimer -= dt

    if (entity.aiAction === 'flee') {
        entity.fleeTimer -= dt
        if (entity.fleeTimer <= 0) {
            entity.aiAction = 'idle'
            entity.aiTimer = 500
        }
    }

    if (entity.aiTimer <= 0 && entity.aiAction !== 'flee') {
        var rand = Math.random()
        if (entity.inWater) {
            // In water: mostly swim around
            if (rand < 0.65) {
                entity.aiAction = 'swim'
                entity.targetHeading = Math.random() * Math.PI * 2
                entity.aiTimer = 1500 + Math.random() * 3000
            } else {
                entity.aiAction = 'idle'
                entity.aiTimer = 800 + Math.random() * 2000
            }
        } else {
            // On land: walk slowly, try to find water
            if (rand < 0.50) {
                entity.aiAction = 'walk'
                entity.targetHeading = Math.random() * Math.PI * 2
                entity.aiTimer = 1000 + Math.random() * 2000
            } else {
                entity.aiAction = 'idle'
                entity.aiTimer = 600 + Math.random() * 1500
            }
        }
    }

    // Apply movement
    var moveState = noa.entities.getMovement(entity.eid)
    if (!moveState) return

    switch (entity.aiAction) {
        case 'swim':
            moveState.heading = entity.targetHeading
            moveState.running = true
            moveState.jumping = false
            // Buoyancy: if in water, occasionally push upward
            var physState = noa.entities.getPhysics(entity.eid)
            if (physState && physState.body && entity.inWater) {
                // gentle upward force to simulate swimming / buoyancy
                if (pos[1] < SEA_LEVEL + 0.5) {
                    physState.body.velocity[1] = Math.max(physState.body.velocity[1], 1.0)
                }
            }
            break

        case 'walk':
            moveState.heading = entity.targetHeading
            moveState.running = true
            // Slower on land
            moveState.maxSpeed = 1.0
            // Jump if stuck
            var physWalk = noa.entities.getPhysics(entity.eid)
            if (physWalk && physWalk.body) {
                var vel = physWalk.body.velocity
                var speed = Math.sqrt(vel[0] * vel[0] + vel[2] * vel[2])
                if (speed < 0.2 && Math.random() < 0.04) {
                    moveState.jumping = true
                } else {
                    moveState.jumping = false
                }
            }
            break

        case 'flee':
            moveState.heading = entity.fleeHeading
            moveState.running = true
            // Flee fast!
            moveState.maxSpeed = 3.0
            // Jump obstacles while fleeing
            var physFlee = noa.entities.getPhysics(entity.eid)
            if (physFlee && physFlee.body) {
                var velf = physFlee.body.velocity
                var speedf = Math.sqrt(velf[0] * velf[0] + velf[2] * velf[2])
                if (speedf < 0.3 && Math.random() < 0.1) {
                    moveState.jumping = true
                } else {
                    moveState.jumping = false
                }
                // Extra push in water when fleeing
                if (entity.inWater && pos[1] < SEA_LEVEL + 0.5) {
                    physFlee.body.velocity[1] = Math.max(physFlee.body.velocity[1], 1.5)
                }
            }
            break

        default: // idle
            moveState.running = false
            moveState.jumping = false
            // Buoyancy when idle in water — don't sink
            if (entity.inWater) {
                var physIdle = noa.entities.getPhysics(entity.eid)
                if (physIdle && physIdle.body && pos[1] < SEA_LEVEL) {
                    physIdle.body.velocity[1] = Math.max(physIdle.body.velocity[1], 0.5)
                }
            }
            break
    }
}


// ============================================================
//   Animation system
// ============================================================

var TENTACLE_WAVE_SPEED = 4
var TENTACLE_WAVE_AMP = 0.4

function animateOctopus(entity, dt) {
    var moveState = noa.entities.getMovement(entity.eid)
    if (!moveState) return

    var tentacles = entity.mesh.tentacles
    var isMoving = moveState.running

    // Advance animation phase
    if (isMoving) {
        entity.walkPhase += TENTACLE_WAVE_SPEED * (dt / 1000)
    } else {
        entity.walkPhase += 1.5 * (dt / 1000)  // gentle idle wave
    }

    // Animate tentacles with wave motion
    for (var t = 0; t < tentacles.length; t++) {
        var pivot = tentacles[t]
        var offset = t * 0.8  // phase offset per tentacle

        if (isMoving) {
            // Active movement: tentacles wave and push
            var wave = Math.sin(entity.walkPhase + offset) * TENTACLE_WAVE_AMP
            pivot.rotation.x = wave + 0.2  // slight backward curl
            pivot.rotation.z = Math.sin(entity.walkPhase * 0.7 + offset) * 0.15
        } else {
            // Idle: gentle swaying
            var idleWave = Math.sin(entity.walkPhase * 2 + offset) * 0.15
            pivot.rotation.x = idleWave + 0.1
            pivot.rotation.z = Math.sin(entity.walkPhase + offset * 1.3) * 0.08
        }
    }

    // Head bob
    if (isMoving) {
        entity.mesh.head.position.y = 0.35 + Math.sin(entity.walkPhase * 2) * 0.03
        entity.mesh.dome.position.y = 0.52 + Math.sin(entity.walkPhase * 2) * 0.03
    } else {
        // Breathing: gentle rise and fall
        var breath = Math.sin(entity.walkPhase * 1.5) * 0.015
        entity.mesh.head.position.y = 0.35 + breath
        entity.mesh.dome.position.y = 0.52 + breath
    }

    // Flatten when fleeing (ink squid jet propulsion look)
    if (entity.aiAction === 'flee') {
        entity.mesh.body.scaling.y = 0.7
        entity.mesh.head.scaling.y = 0.8
        entity.mesh.dome.scaling.y = 0.7
    } else {
        // Restore (frame-rate independent)
        var restoreSmooth = smooth(0.1, dt)
        entity.mesh.body.scaling.y += (1.0 - entity.mesh.body.scaling.y) * restoreSmooth
        entity.mesh.head.scaling.y += (1.0 - entity.mesh.head.scaling.y) * restoreSmooth
        entity.mesh.dome.scaling.y += (1.0 - entity.mesh.dome.scaling.y) * restoreSmooth
    }

    // Face movement direction
    if (isMoving) {
        entity.mesh.root.rotation.y = moveState.heading
    }

    // In water: flatten body slightly (like swimming posture)
    var postureSmooth = smooth(0.05, dt)
    if (entity.inWater && !isMoving) {
        entity.mesh.root.rotation.x += (0.1 - entity.mesh.root.rotation.x) * postureSmooth
    } else {
        entity.mesh.root.rotation.x += (0.0 - entity.mesh.root.rotation.x) * postureSmooth
    }
}


// ============================================================
//   Main tick & render hooks
// ============================================================

noa.on('tick', function (dt) {
    for (var i = octopusEntities.length - 1; i >= 0; i--) {
        var entity = octopusEntities[i]

        var posData = noa.entities.getPositionData(entity.eid)
        if (!posData) {
            octopusEntities.splice(i, 1)
            continue
        }

        // Remove if fell into void
        if (posData.position[1] < -50) {
            noa.entities.deleteEntity(entity.eid)
            octopusEntities.splice(i, 1)
            continue
        }

        updateOctopusAI(entity, dt)
    }
})

noa.on('beforeRender', function (dt) {
    for (var i = 0; i < octopusEntities.length; i++) {
        animateOctopus(octopusEntities[i], dt)
    }
})

console.log('[worldcraft] Octopus module loaded!')
