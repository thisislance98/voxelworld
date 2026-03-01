
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setCreatureShadows } from './shadows'
import { decay, getTerrainHeight, registerCreatureMesh } from './utils'
import { registerCreature, isCreatureEnabled } from './settings'


/*
 *
 *      Digger Creatures — purple ground-digging mole-like critters
 *
 *      Stout, low-to-the-ground creatures with oversized noses
 *      they use to dig into the terrain. They wander on the surface,
 *      then periodically stop and plunge their nose into the ground,
 *      breaking blocks below them.
 *
 *      Built from Babylon.js box meshes following the pig pattern.
 *
 */


// ============================================================
//   Digger mesh builder
// ============================================================

var scene = noa.rendering.getScene()

// shared materials — purple palette
var diggerBodyMat = noa.rendering.makeStandardMaterial('digger_body')
diggerBodyMat.diffuseColor = new Color3(0.55, 0.25, 0.68)   // medium purple
diggerBodyMat.ambientColor = new Color3(0.55, 0.25, 0.68)
diggerBodyMat.emissiveColor = new Color3(0.07, 0.03, 0.08)
diggerBodyMat.specularColor = new Color3(0.1, 0.1, 0.1)

var diggerBellyMat = noa.rendering.makeStandardMaterial('digger_belly')
diggerBellyMat.diffuseColor = new Color3(0.72, 0.45, 0.82)  // lighter lavender belly
diggerBellyMat.ambientColor = new Color3(0.72, 0.45, 0.82)
diggerBellyMat.emissiveColor = new Color3(0.09, 0.06, 0.10)
diggerBellyMat.specularColor = new Color3(0.1, 0.1, 0.1)

var diggerNoseMat = noa.rendering.makeStandardMaterial('digger_nose')
diggerNoseMat.diffuseColor = new Color3(0.75, 0.35, 0.78)   // pinkish-purple nose
diggerNoseMat.ambientColor = new Color3(0.75, 0.35, 0.78)
diggerNoseMat.emissiveColor = new Color3(0.09, 0.04, 0.10)
diggerNoseMat.specularColor = new Color3(0.15, 0.15, 0.15)

var diggerNoseTipMat = noa.rendering.makeStandardMaterial('digger_nose_tip')
diggerNoseTipMat.diffuseColor = new Color3(0.85, 0.45, 0.55) // pink nose tip
diggerNoseTipMat.ambientColor = new Color3(0.85, 0.45, 0.55)
diggerNoseTipMat.emissiveColor = new Color3(0.10, 0.06, 0.07)
diggerNoseTipMat.specularColor = new Color3(0.2, 0.2, 0.2)

var diggerEyeMat = noa.rendering.makeStandardMaterial('digger_eye')
diggerEyeMat.diffuseColor = new Color3(0.1, 0.1, 0.1)       // dark eyes
diggerEyeMat.ambientColor = new Color3(0.1, 0.1, 0.1)
diggerEyeMat.emissiveColor = new Color3(0.01, 0.01, 0.01)
diggerEyeMat.specularColor = new Color3(0.3, 0.3, 0.3)

var diggerEyeWhiteMat = noa.rendering.makeStandardMaterial('digger_eye_white')
diggerEyeWhiteMat.diffuseColor = new Color3(0.9, 0.9, 0.95)
diggerEyeWhiteMat.ambientColor = new Color3(0.9, 0.9, 0.95)
diggerEyeWhiteMat.emissiveColor = new Color3(0.10, 0.10, 0.12)
diggerEyeWhiteMat.specularColor = new Color3(0.1, 0.1, 0.1)

var diggerClawMat = noa.rendering.makeStandardMaterial('digger_claw')
diggerClawMat.diffuseColor = new Color3(0.35, 0.15, 0.40)    // dark purple claws
diggerClawMat.ambientColor = new Color3(0.35, 0.15, 0.40)
diggerClawMat.emissiveColor = new Color3(0.04, 0.02, 0.05)
diggerClawMat.specularColor = new Color3(0.1, 0.1, 0.1)

var diggerDarkMat = noa.rendering.makeStandardMaterial('digger_dark')
diggerDarkMat.diffuseColor = new Color3(0.38, 0.15, 0.50)    // darker purple accents
diggerDarkMat.ambientColor = new Color3(0.38, 0.15, 0.50)
diggerDarkMat.emissiveColor = new Color3(0.05, 0.02, 0.06)
diggerDarkMat.specularColor = new Color3(0.1, 0.1, 0.1)


function createDiggerMesh() {
    var root = new Mesh('digger-root', scene)
    root.isVisible = false

    // --- Body (stout, wide, low) ---
    var body = CreateBox('digger-body', { width: 0.5, height: 0.32, depth: 0.55 }, scene)
    body.material = diggerBodyMat
    body.parent = root
    body.position.y = 0.22
    body.position.z = 0

    // --- Belly (lighter underside, slightly visible) ---
    var belly = CreateBox('digger-belly', { width: 0.44, height: 0.06, depth: 0.48 }, scene)
    belly.material = diggerBellyMat
    belly.parent = root
    belly.position.y = 0.07
    belly.position.z = 0

    // --- Head (round-ish, slightly forward) ---
    var head = CreateBox('digger-head', { width: 0.38, height: 0.32, depth: 0.34 }, scene)
    head.material = diggerBodyMat
    head.parent = root
    head.position.y = 0.32
    head.position.z = 0.36

    // --- THE BIG NOSE (the star of the show!) ---
    // Nose bridge — extends well forward from the head
    var nosePivot = new Mesh('digger-nose-pivot', scene)
    nosePivot.isVisible = false
    nosePivot.parent = root
    nosePivot.position.set(0, 0.28, 0.54)

    var noseBridge = CreateBox('digger-nose-bridge', {
        width: 0.18, height: 0.16, depth: 0.32
    }, scene)
    noseBridge.material = diggerNoseMat
    noseBridge.parent = nosePivot
    noseBridge.position.z = 0.16

    // Nose tip (bulbous end) — bigger and rounder
    var noseTip = CreateBox('digger-nose-tip', {
        width: 0.22, height: 0.20, depth: 0.14
    }, scene)
    noseTip.material = diggerNoseTipMat
    noseTip.parent = nosePivot
    noseTip.position.z = 0.35

    // Nostrils (two dark dots on the tip)
    var nostrilL = CreateBox('digger-nostril-l', { width: 0.05, height: 0.05, depth: 0.02 }, scene)
    nostrilL.material = diggerDarkMat
    nostrilL.parent = nosePivot
    nostrilL.position.set(-0.06, -0.02, 0.43)

    var nostrilR = CreateBox('digger-nostril-r', { width: 0.05, height: 0.05, depth: 0.02 }, scene)
    nostrilR.material = diggerDarkMat
    nostrilR.parent = nosePivot
    nostrilR.position.set(0.06, -0.02, 0.43)

    // Nose wrinkles (ridges on top of the nose)
    var wrinkle1 = CreateBox('digger-wrinkle1', { width: 0.16, height: 0.02, depth: 0.03 }, scene)
    wrinkle1.material = diggerDarkMat
    wrinkle1.parent = nosePivot
    wrinkle1.position.set(0, 0.08, 0.12)

    var wrinkle2 = CreateBox('digger-wrinkle2', { width: 0.14, height: 0.02, depth: 0.03 }, scene)
    wrinkle2.material = diggerDarkMat
    wrinkle2.parent = nosePivot
    wrinkle2.position.set(0, 0.08, 0.22)

    // --- Eyes (small, squinty — moles have bad eyesight) ---
    var eyeWhiteL = CreateBox('digger-eyew-l', { width: 0.08, height: 0.06, depth: 0.02 }, scene)
    eyeWhiteL.material = diggerEyeWhiteMat
    eyeWhiteL.parent = root
    eyeWhiteL.position.set(-0.12, 0.40, 0.54)

    var eyeWhiteR = CreateBox('digger-eyew-r', { width: 0.08, height: 0.06, depth: 0.02 }, scene)
    eyeWhiteR.material = diggerEyeWhiteMat
    eyeWhiteR.parent = root
    eyeWhiteR.position.set(0.12, 0.40, 0.54)

    var eyeL = CreateBox('digger-eye-l', { width: 0.05, height: 0.04, depth: 0.02 }, scene)
    eyeL.material = diggerEyeMat
    eyeL.parent = root
    eyeL.position.set(-0.12, 0.40, 0.56)

    var eyeR = CreateBox('digger-eye-r', { width: 0.05, height: 0.04, depth: 0.02 }, scene)
    eyeR.material = diggerEyeMat
    eyeR.parent = root
    eyeR.position.set(0.12, 0.40, 0.56)

    // --- Ears (small rounded bumps on top of head) ---
    var earL = CreateBox('digger-ear-l', { width: 0.1, height: 0.08, depth: 0.08 }, scene)
    earL.material = diggerBellyMat
    earL.parent = root
    earL.position.set(-0.16, 0.48, 0.32)
    earL.rotation.z = 0.3

    var earR = CreateBox('digger-ear-r', { width: 0.1, height: 0.08, depth: 0.08 }, scene)
    earR.material = diggerBellyMat
    earR.parent = root
    earR.position.set(0.16, 0.48, 0.32)
    earR.rotation.z = -0.3

    // --- Legs (4 stubby legs with big claws for digging) ---
    // Front-left
    var legFL = CreateBox('digger-leg-fl', { width: 0.14, height: 0.16, depth: 0.14 }, scene)
    legFL.material = diggerBodyMat
    legFL.parent = root
    legFL.position.set(-0.18, 0.08, 0.18)

    var clawFL = CreateBox('digger-claw-fl', { width: 0.18, height: 0.04, depth: 0.10 }, scene)
    clawFL.material = diggerClawMat
    clawFL.parent = root
    clawFL.position.set(-0.18, 0.01, 0.22)

    // Front-right
    var legFR = CreateBox('digger-leg-fr', { width: 0.14, height: 0.16, depth: 0.14 }, scene)
    legFR.material = diggerBodyMat
    legFR.parent = root
    legFR.position.set(0.18, 0.08, 0.18)

    var clawFR = CreateBox('digger-claw-fr', { width: 0.18, height: 0.04, depth: 0.10 }, scene)
    clawFR.material = diggerClawMat
    clawFR.parent = root
    clawFR.position.set(0.18, 0.01, 0.22)

    // Back-left
    var legBL = CreateBox('digger-leg-bl', { width: 0.14, height: 0.16, depth: 0.14 }, scene)
    legBL.material = diggerBodyMat
    legBL.parent = root
    legBL.position.set(-0.18, 0.08, -0.18)

    var clawBL = CreateBox('digger-claw-bl', { width: 0.16, height: 0.04, depth: 0.08 }, scene)
    clawBL.material = diggerClawMat
    clawBL.parent = root
    clawBL.position.set(-0.18, 0.01, -0.18)

    // Back-right
    var legBR = CreateBox('digger-leg-br', { width: 0.14, height: 0.16, depth: 0.14 }, scene)
    legBR.material = diggerBodyMat
    legBR.parent = root
    legBR.position.set(0.18, 0.08, -0.18)

    var clawBR = CreateBox('digger-claw-br', { width: 0.16, height: 0.04, depth: 0.08 }, scene)
    clawBR.material = diggerClawMat
    clawBR.parent = root
    clawBR.position.set(0.18, 0.01, -0.18)

    // --- Tail (short, stubby) ---
    var tail = CreateBox('digger-tail', { width: 0.08, height: 0.08, depth: 0.12 }, scene)
    tail.material = diggerBellyMat
    tail.parent = root
    tail.position.set(0, 0.28, -0.32)
    tail.rotation.x = 0.3

    // Register all child meshes with noa's rendering
    registerCreatureMesh(root, [body], setCreatureShadows)

    return {
        root: root,
        legs: { fl: legFL, fr: legFR, bl: legBL, br: legBR },
        head: head,
        nosePivot: nosePivot,
        tail: tail,
    }
}


// ============================================================
//   Digger entity spawning
// ============================================================

var DIGGER_WIDTH = 0.55
var DIGGER_HEIGHT = 0.50
var NUM_DIGGERS = 6
var SPAWN_RADIUS = 30

// track all digger entities for AI + animation
var diggerEntities = []

function spawnDigger(px, py, pz) {
    var diggerMesh = createDiggerMesh()

    var eid = noa.entities.add(
        [px, py, pz],
        DIGGER_WIDTH,
        DIGGER_HEIGHT,
        diggerMesh.root,
        [0, 0, 0],
        true,
        true
    )

    noa.entities.addComponent(eid, noa.entities.names.movement, {
        maxSpeed: 1.8,
        moveForce: 10,
        responsiveness: 8,
        runningFriction: 0,
        standingFriction: 2,
        jumpImpulse: 5,
        jumpForce: 5,
        jumpTime: 200,
        airJumps: 0,
    })

    noa.entities.addComponent(eid, noa.entities.names.collideTerrain)

    var digger = {
        eid: eid,
        mesh: diggerMesh,
        walkPhase: Math.random() * Math.PI * 2,
        aiTimer: 0,
        aiAction: 'idle',       // 'idle', 'walk', 'sniff', 'dig'
        targetHeading: 0,
        idleDuration: 0,
        walkDuration: 0,
        digTimer: 0,            // countdown for dig animation
        digCooldown: 0,         // time before next dig attempt
        noseAngle: 0,           // current nose pitch angle (for dig animation)
        sniffPhase: 0,          // oscillation for sniffing animation
        totalBlocksDug: 0,      // track how much this digger has dug
    }
    diggerEntities.push(digger)
    console.log('[worldcraft] Digger spawned at', px.toFixed(1), py.toFixed(1), pz.toFixed(1), 'eid:', eid)
    return digger
}


// ============================================================
//   Initial digger spawn (delayed for terrain generation)
// ============================================================

function removeAllDiggers() {
    for (var i = diggerEntities.length - 1; i >= 0; i--) {
        noa.entities.deleteEntity(diggerEntities[i].eid)
    }
    diggerEntities.length = 0
    console.log('[worldcraft] All diggers removed')
}

function spawnAllDiggers() {
    if (!isCreatureEnabled('diggers')) return
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var spawned = 0

    for (var attempt = 0; attempt < 100 && spawned < NUM_DIGGERS; attempt++) {
        var angle = Math.random() * Math.PI * 2
        var dist = 10 + Math.random() * SPAWN_RADIUS
        var sx = Math.floor(playerPos[0] + Math.cos(angle) * dist)
        var sz = Math.floor(playerPos[2] + Math.sin(angle) * dist)
        var sy = getTerrainHeight(sx, sz, 40)

        if (sy > 10 && sy < 50) {
            spawnDigger(sx + 0.5, sy + 0.5, sz + 0.5)
            spawned++
        }
    }

    console.log('[worldcraft] Spawned', spawned, 'diggers')
}

registerCreature('diggers', 'Diggers', {
    onEnable: function () { spawnAllDiggers() },
    onDisable: function () { removeAllDiggers() },
})

setTimeout(function () {
    spawnAllDiggers()
}, 4000)  // slightly after pigs


// ============================================================
//   Digger AI — wander, sniff, and dig!
// ============================================================

// Blocks that diggers won't dig (water, bedrock, wood, leaves)
var UNDIGGABLE = null  // will be set on first use from blockIDs

function isDiggable(blockId) {
    if (blockId === 0) return false  // air
    // Lazy-init the undiggable set (avoids import order issues)
    if (!UNDIGGABLE) {
        // We'll just allow digging of most natural blocks
        // The digger won't dig bedrock (very deep) or water (fluid)
        UNDIGGABLE = new Set()
        // Check what block is at the dig position — if it's water or air, skip
    }
    return blockId !== 0  // dig anything that's not air (physics prevents bedrock depth)
}

function canDig(x, y, z) {
    var b = noa.getBlock(x, y, z)
    // Don't dig air, water, or bedrock
    return b !== 0 && b !== 4 && b !== 8
}

function performDig(digger) {
    var posData = noa.entities.getPositionData(digger.eid)
    if (!posData) return

    var pos = posData.position
    // Dig at the block directly below the digger's feet, and one block ahead
    // in the direction the digger is facing (nose-first digging!)
    var heading = digger.targetHeading
    var cosH = Math.cos(heading)
    var sinH = Math.sin(heading)
    var centerX = Math.floor(pos[0] + cosH * 0.3)
    var centerZ = Math.floor(pos[2] + sinH * 0.3)
    var digY = Math.floor(pos[1]) - 1  // block beneath feet

    var dugThisDig = 0

    // Dig a small crater: center block + adjacent blocks + depth
    for (var dy = 0; dy >= -2; dy--) {
        var y = digY + dy
        // Center column always dug
        if (canDig(centerX, y, centerZ)) {
            noa.setBlock(0, centerX, y, centerZ)
            dugThisDig++
        }

        // On the top layer, also dig adjacent blocks for a wider hole
        if (dy >= -1) {
            // Dig block in front (nose direction)
            var fwdX = Math.floor(pos[0] + cosH * 1.2)
            var fwdZ = Math.floor(pos[2] + sinH * 1.2)
            if (canDig(fwdX, y, fwdZ)) {
                noa.setBlock(0, fwdX, y, fwdZ)
                dugThisDig++
            }

            // Dig neighboring blocks for a wider hole
            for (var dx = -1; dx <= 1; dx++) {
                for (var dz = -1; dz <= 1; dz++) {
                    if (dx === 0 && dz === 0) continue  // already dug center
                    // Only dig ~half the neighbors for a natural look
                    if (Math.abs(dx) + Math.abs(dz) > 1) continue
                    if (canDig(centerX + dx, y, centerZ + dz)) {
                        noa.setBlock(0, centerX + dx, y, centerZ + dz)
                        dugThisDig++
                    }
                }
            }
        }
    }

    digger.totalBlocksDug += dugThisDig

    if (digger.totalBlocksDug % 10 === 0 || dugThisDig >= 5) {
        console.log('[worldcraft] Digger', digger.eid, 'dug', dugThisDig, 'blocks! Total:', digger.totalBlocksDug)
    }
}

function updateDiggerAI(digger, dt) {
    digger.aiTimer -= dt

    // Handle dig cooldown separately
    if (digger.digCooldown > 0) {
        digger.digCooldown -= dt
    }

    if (digger.aiTimer <= 0) {
        // Pick a new action
        var rand = Math.random()

        if (rand < 0.55 && digger.digCooldown <= 0) {
            // SNIFF then DIG — the main attraction!
            digger.aiAction = 'sniff'
            digger.aiTimer = 800  // sniff for 0.8s, then dig
            digger.sniffPhase = 0
        } else if (rand < 0.85) {
            // Walk around (shorter walks so they dig again sooner)
            digger.aiAction = 'walk'
            digger.targetHeading = Math.random() * Math.PI * 2
            digger.walkDuration = 800 + Math.random() * 1500
            digger.aiTimer = digger.walkDuration
        } else {
            // Idle / stand still (brief pause)
            digger.aiAction = 'idle'
            digger.idleDuration = 400 + Math.random() * 800
            digger.aiTimer = digger.idleDuration
        }
    }

    var moveState = noa.entities.getMovement(digger.eid)
    if (!moveState) return

    switch (digger.aiAction) {
        case 'walk':
            moveState.heading = digger.targetHeading
            moveState.running = true

            // Try jumping if stuck
            var physState = noa.entities.getPhysics(digger.eid)
            if (physState && physState.body) {
                var vel = physState.body.velocity
                var speed = Math.sqrt(vel[0] * vel[0] + vel[2] * vel[2])
                if (speed < 0.2 && Math.random() < 0.06) {
                    moveState.jumping = true
                } else {
                    moveState.jumping = false
                }
            }
            break

        case 'sniff':
            // Stand still and sniff the ground
            moveState.running = false
            moveState.jumping = false
            digger.sniffPhase += dt * 0.012

            // After sniffing, transition to digging
            if (digger.aiTimer <= 0) {
                digger.aiAction = 'dig'
                digger.digTimer = 800   // dig for 0.8s
                digger.aiTimer = 800
            }
            break

        case 'dig':
            moveState.running = false
            moveState.jumping = false
            digger.digTimer -= dt

            // Perform the actual dig halfway through the animation
            if (digger.digTimer <= 400 && digger.digTimer > 400 - dt - 1) {
                performDig(digger)
            }

            if (digger.aiTimer <= 0) {
                digger.aiAction = 'idle'
                digger.aiTimer = 300 + Math.random() * 400
                digger.digCooldown = 1000 + Math.random() * 2000  // wait 1-3s before next dig
            }
            break

        default:  // idle
            moveState.running = false
            moveState.jumping = false
            break
    }
}


// ============================================================
//   Animation system
// ============================================================

var LEG_SWING_SPEED = 9
var LEG_SWING_ANGLE = 0.5

function animateDigger(digger, dt) {
    var moveState = noa.entities.getMovement(digger.eid)
    if (!moveState) return

    var legs = digger.mesh.legs
    var nosePivot = digger.mesh.nosePivot

    switch (digger.aiAction) {
        case 'walk':
            // Walking animation — legs swing, nose bobs slightly
            digger.walkPhase += LEG_SWING_SPEED * (dt / 1000)
            var swing = Math.sin(digger.walkPhase) * LEG_SWING_ANGLE

            legs.fl.rotation.x = swing
            legs.br.rotation.x = swing
            legs.fr.rotation.x = -swing
            legs.bl.rotation.x = -swing

            // Head bob
            digger.mesh.head.position.y = 0.32 + Math.sin(digger.walkPhase * 2) * 0.015

            // Nose sways slightly while walking
            nosePivot.rotation.x = Math.sin(digger.walkPhase * 2) * 0.08
            nosePivot.rotation.y = Math.sin(digger.walkPhase) * 0.05

            // Tail wag
            digger.mesh.tail.rotation.y = Math.sin(digger.walkPhase * 3) * 0.25

            // Face movement direction
            digger.mesh.root.rotation.y = moveState.heading
            break

        case 'sniff':
            // Sniffing animation — nose bobs up and down rapidly
            var sniffBob = Math.sin(digger.sniffPhase * 15) * 0.15
            nosePivot.rotation.x = sniffBob

            // Whole body hunches down slightly
            digger.mesh.head.position.y = 0.30 + Math.sin(digger.sniffPhase * 15) * 0.01

            // Legs settle to neutral
            var sniffDecay90 = decay(0.9, dt)
            legs.fl.rotation.x *= sniffDecay90
            legs.fr.rotation.x *= sniffDecay90
            legs.bl.rotation.x *= sniffDecay90
            legs.br.rotation.x *= sniffDecay90

            // Tail twitches excitedly
            digger.mesh.tail.rotation.y = Math.sin(digger.sniffPhase * 20) * 0.4
            break

        case 'dig':
            // DIGGING animation — nose plunges down into the ground!
            var digProgress = 1.0 - (digger.digTimer / 800)  // 0 to 1

            // Nose pitches sharply downward (plunging into ground)
            var nosePitch
            if (digProgress < 0.4) {
                // Wind up — raise nose slightly
                nosePitch = -0.3 * (digProgress / 0.4)
            } else if (digProgress < 0.6) {
                // PLUNGE — nose goes straight down
                var plungeT = (digProgress - 0.4) / 0.2
                nosePitch = -0.3 + 1.8 * plungeT  // swing from -0.3 to +1.5 rad (pointing down)
            } else {
                // Pull back up
                var recoverT = (digProgress - 0.6) / 0.4
                nosePitch = 1.5 * (1.0 - recoverT)
            }
            nosePivot.rotation.x = nosePitch

            // Body rocks forward during dig
            var bodyRock = Math.sin(digProgress * Math.PI) * 0.2
            digger.mesh.head.position.y = 0.32 - bodyRock * 0.3

            // Front legs brace, back legs push
            legs.fl.rotation.x = -bodyRock * 0.5
            legs.fr.rotation.x = -bodyRock * 0.5
            legs.bl.rotation.x = bodyRock * 0.8
            legs.br.rotation.x = bodyRock * 0.8

            // Tail sticks up when digging
            digger.mesh.tail.rotation.x = 0.3 + bodyRock * 0.5
            break

        default:  // idle
            // Gently return to neutral
            var idleDecay85 = decay(0.85, dt)
            legs.fl.rotation.x *= idleDecay85
            legs.fr.rotation.x *= idleDecay85
            legs.bl.rotation.x *= idleDecay85
            legs.br.rotation.x *= idleDecay85

            // Nose returns to neutral
            var currentNose = nosePivot.rotation.x
            nosePivot.rotation.x = currentNose * decay(0.9, dt)

            // Gentle idle breathing — nose twitches
            digger.walkPhase += 1.5 * (dt / 1000)
            nosePivot.rotation.x += Math.sin(digger.walkPhase * 3) * 0.03

            // Lazy tail sway
            digger.mesh.tail.rotation.y = Math.sin(digger.walkPhase * 1.5) * 0.12
            break
    }
}


// ============================================================
//   Main tick & render hooks
// ============================================================

// AI update every tick
noa.on('tick', function (dt) {
    for (var i = diggerEntities.length - 1; i >= 0; i--) {
        var digger = diggerEntities[i]

        var posData = noa.entities.getPositionData(digger.eid)
        if (!posData) {
            diggerEntities.splice(i, 1)
            continue
        }

        // remove diggers that fell into the void
        if (posData.position[1] < -50) {
            noa.entities.deleteEntity(digger.eid)
            diggerEntities.splice(i, 1)
            continue
        }

        updateDiggerAI(digger, dt)
    }
})

// animation update every render frame
noa.on('beforeRender', function (dt) {
    for (var i = 0; i < diggerEntities.length; i++) {
        animateDigger(diggerEntities[i], dt)
    }
})

console.log('[worldcraft] Digger creature module loaded!')
