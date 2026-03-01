
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setCreatureShadows } from './shadows'
import { decay, getTerrainHeight, registerCreatureMesh } from './utils'
import { registerCreature, isCreatureEnabled } from './settings'


/*
 *
 *      Animated Cows that wander around the world
 *
 *      Each cow is a noa entity with physics + movement,
 *      built from Babylon.js box meshes (body, head, legs, horns, udder, spots, tail).
 *      An AI tick drives wandering behavior, and a render-time
 *      system animates the legs for a walking look.
 *
 */


// ============================================================
//   Cow mesh builder
// ============================================================

var scene = noa.rendering.getScene()

// shared materials — brown/white cow palette
var cowBodyMat = noa.rendering.makeStandardMaterial('cow_body')
cowBodyMat.diffuseColor = new Color3(0.45, 0.28, 0.18)
cowBodyMat.ambientColor = new Color3(0.45, 0.28, 0.18)
cowBodyMat.emissiveColor = new Color3(0.06, 0.04, 0.02)
cowBodyMat.specularColor = new Color3(0.08, 0.08, 0.08)

var cowSpotMat = noa.rendering.makeStandardMaterial('cow_spot')
cowSpotMat.diffuseColor = new Color3(0.92, 0.90, 0.85)
cowSpotMat.ambientColor = new Color3(0.92, 0.90, 0.85)
cowSpotMat.emissiveColor = new Color3(0.12, 0.11, 0.10)
cowSpotMat.specularColor = new Color3(0.08, 0.08, 0.08)

var cowHeadMat = noa.rendering.makeStandardMaterial('cow_head')
cowHeadMat.diffuseColor = new Color3(0.50, 0.32, 0.20)
cowHeadMat.ambientColor = new Color3(0.50, 0.32, 0.20)
cowHeadMat.emissiveColor = new Color3(0.07, 0.04, 0.03)
cowHeadMat.specularColor = new Color3(0.08, 0.08, 0.08)

var cowFaceMat = noa.rendering.makeStandardMaterial('cow_face')
cowFaceMat.diffuseColor = new Color3(0.62, 0.48, 0.38)
cowFaceMat.ambientColor = new Color3(0.62, 0.48, 0.38)
cowFaceMat.emissiveColor = new Color3(0.08, 0.06, 0.05)
cowFaceMat.specularColor = new Color3(0.08, 0.08, 0.08)

var cowNoseMat = noa.rendering.makeStandardMaterial('cow_nose')
cowNoseMat.diffuseColor = new Color3(0.55, 0.38, 0.30)
cowNoseMat.ambientColor = new Color3(0.55, 0.38, 0.30)
cowNoseMat.emissiveColor = new Color3(0.07, 0.05, 0.04)
cowNoseMat.specularColor = new Color3(0.1, 0.1, 0.1)

var cowHornMat = noa.rendering.makeStandardMaterial('cow_horn')
cowHornMat.diffuseColor = new Color3(0.85, 0.80, 0.65)
cowHornMat.ambientColor = new Color3(0.85, 0.80, 0.65)
cowHornMat.emissiveColor = new Color3(0.10, 0.10, 0.08)
cowHornMat.specularColor = new Color3(0.15, 0.15, 0.15)

var cowEyeMat = noa.rendering.makeStandardMaterial('cow_eye')
cowEyeMat.diffuseColor = new Color3(0.12, 0.10, 0.08)
cowEyeMat.ambientColor = new Color3(0.12, 0.10, 0.08)
cowEyeMat.emissiveColor = new Color3(0.02, 0.02, 0.01)
cowEyeMat.specularColor = new Color3(0.0, 0.0, 0.0)

var cowEyeWhiteMat = noa.rendering.makeStandardMaterial('cow_eye_white')
cowEyeWhiteMat.diffuseColor = new Color3(0.93, 0.93, 0.93)
cowEyeWhiteMat.ambientColor = new Color3(0.93, 0.93, 0.93)
cowEyeWhiteMat.emissiveColor = new Color3(0.12, 0.12, 0.12)
cowEyeWhiteMat.specularColor = new Color3(0.1, 0.1, 0.1)

var cowUdderMat = noa.rendering.makeStandardMaterial('cow_udder')
cowUdderMat.diffuseColor = new Color3(0.90, 0.72, 0.68)
cowUdderMat.ambientColor = new Color3(0.90, 0.72, 0.68)
cowUdderMat.emissiveColor = new Color3(0.10, 0.08, 0.07)
cowUdderMat.specularColor = new Color3(0.1, 0.1, 0.1)

var cowLegMat = noa.rendering.makeStandardMaterial('cow_leg')
cowLegMat.diffuseColor = new Color3(0.40, 0.25, 0.15)
cowLegMat.ambientColor = new Color3(0.40, 0.25, 0.15)
cowLegMat.emissiveColor = new Color3(0.05, 0.03, 0.02)
cowLegMat.specularColor = new Color3(0.08, 0.08, 0.08)

var cowHoofMat = noa.rendering.makeStandardMaterial('cow_hoof')
cowHoofMat.diffuseColor = new Color3(0.20, 0.15, 0.10)
cowHoofMat.ambientColor = new Color3(0.20, 0.15, 0.10)
cowHoofMat.emissiveColor = new Color3(0.03, 0.02, 0.01)
cowHoofMat.specularColor = new Color3(0.1, 0.1, 0.1)

var cowEarMat = noa.rendering.makeStandardMaterial('cow_ear')
cowEarMat.diffuseColor = new Color3(0.55, 0.35, 0.25)
cowEarMat.ambientColor = new Color3(0.55, 0.35, 0.25)
cowEarMat.emissiveColor = new Color3(0.07, 0.04, 0.03)
cowEarMat.specularColor = new Color3(0.08, 0.08, 0.08)

// Unique mesh ID counter
var meshCounter = 0
function uid(base) {
    return 'cow-' + base + '-' + (meshCounter++)
}


function createCowMesh() {
    var root = new Mesh(uid('root'), scene)
    root.isVisible = false

    // --- Body (large, rectangular — cows are bigger than pigs) ---
    var body = CreateBox(uid('body'), { width: 0.6, height: 0.55, depth: 0.95 }, scene)
    body.material = cowBodyMat
    body.parent = root
    body.position.y = 0.52
    body.position.z = 0

    // --- White spots on body ---
    var spot1 = CreateBox(uid('spot1'), { width: 0.25, height: 0.22, depth: 0.30 }, scene)
    spot1.material = cowSpotMat
    spot1.parent = root
    spot1.position.set(0.18, 0.60, 0.12)

    var spot2 = CreateBox(uid('spot2'), { width: 0.20, height: 0.18, depth: 0.25 }, scene)
    spot2.material = cowSpotMat
    spot2.parent = root
    spot2.position.set(-0.16, 0.55, -0.20)

    var spot3 = CreateBox(uid('spot3'), { width: 0.15, height: 0.14, depth: 0.18 }, scene)
    spot3.material = cowSpotMat
    spot3.parent = root
    spot3.position.set(0.10, 0.68, -0.08)

    // --- Head ---
    var head = CreateBox(uid('head'), { width: 0.42, height: 0.40, depth: 0.40 }, scene)
    head.material = cowHeadMat
    head.parent = root
    head.position.y = 0.60
    head.position.z = 0.58

    // --- Face (lighter muzzle area) ---
    var face = CreateBox(uid('face'), { width: 0.32, height: 0.22, depth: 0.02 }, scene)
    face.material = cowFaceMat
    face.parent = root
    face.position.set(0, 0.52, 0.79)

    // --- Nose / Muzzle ---
    var nose = CreateBox(uid('nose'), { width: 0.26, height: 0.16, depth: 0.10 }, scene)
    nose.material = cowNoseMat
    nose.parent = root
    nose.position.y = 0.50
    nose.position.z = 0.82

    // --- Nostrils ---
    var nostrilL = CreateBox(uid('nostril-l'), { width: 0.05, height: 0.04, depth: 0.02 }, scene)
    nostrilL.material = cowEyeMat
    nostrilL.parent = root
    nostrilL.position.set(-0.06, 0.50, 0.88)

    var nostrilR = CreateBox(uid('nostril-r'), { width: 0.05, height: 0.04, depth: 0.02 }, scene)
    nostrilR.material = cowEyeMat
    nostrilR.parent = root
    nostrilR.position.set(0.06, 0.50, 0.88)

    // --- Eye whites ---
    var eyeWhiteL = CreateBox(uid('eyew-l'), { width: 0.10, height: 0.10, depth: 0.02 }, scene)
    eyeWhiteL.material = cowEyeWhiteMat
    eyeWhiteL.parent = root
    eyeWhiteL.position.set(-0.14, 0.66, 0.79)

    var eyeWhiteR = CreateBox(uid('eyew-r'), { width: 0.10, height: 0.10, depth: 0.02 }, scene)
    eyeWhiteR.material = cowEyeWhiteMat
    eyeWhiteR.parent = root
    eyeWhiteR.position.set(0.14, 0.66, 0.79)

    // --- Eye pupils ---
    var eyeL = CreateBox(uid('eye-l'), { width: 0.06, height: 0.06, depth: 0.02 }, scene)
    eyeL.material = cowEyeMat
    eyeL.parent = root
    eyeL.position.set(-0.14, 0.66, 0.81)

    var eyeR = CreateBox(uid('eye-r'), { width: 0.06, height: 0.06, depth: 0.02 }, scene)
    eyeR.material = cowEyeMat
    eyeR.parent = root
    eyeR.position.set(0.14, 0.66, 0.81)

    // --- Horns ---
    var hornL = CreateBox(uid('horn-l'), { width: 0.06, height: 0.16, depth: 0.06 }, scene)
    hornL.material = cowHornMat
    hornL.parent = root
    hornL.position.set(-0.18, 0.82, 0.50)
    hornL.rotation.z = 0.35
    hornL.rotation.x = -0.15

    var hornR = CreateBox(uid('horn-r'), { width: 0.06, height: 0.16, depth: 0.06 }, scene)
    hornR.material = cowHornMat
    hornR.parent = root
    hornR.position.set(0.18, 0.82, 0.50)
    hornR.rotation.z = -0.35
    hornR.rotation.x = -0.15

    // --- Ears ---
    var earL = CreateBox(uid('ear-l'), { width: 0.14, height: 0.08, depth: 0.06 }, scene)
    earL.material = cowEarMat
    earL.parent = root
    earL.position.set(-0.24, 0.70, 0.50)
    earL.rotation.z = 0.4

    var earR = CreateBox(uid('ear-r'), { width: 0.14, height: 0.08, depth: 0.06 }, scene)
    earR.material = cowEarMat
    earR.parent = root
    earR.position.set(0.24, 0.70, 0.50)
    earR.rotation.z = -0.4

    // --- Legs (4 tall legs — cows have longer legs than pigs) ---
    // Front-left
    var legFL = CreateBox(uid('leg-fl'), { width: 0.14, height: 0.35, depth: 0.14 }, scene)
    legFL.material = cowLegMat
    legFL.parent = root
    legFL.position.set(-0.18, 0.17, 0.30)

    var hoofFL = CreateBox(uid('hoof-fl'), { width: 0.15, height: 0.06, depth: 0.16 }, scene)
    hoofFL.material = cowHoofMat
    hoofFL.parent = root
    hoofFL.position.set(-0.18, 0.02, 0.30)

    // Front-right
    var legFR = CreateBox(uid('leg-fr'), { width: 0.14, height: 0.35, depth: 0.14 }, scene)
    legFR.material = cowLegMat
    legFR.parent = root
    legFR.position.set(0.18, 0.17, 0.30)

    var hoofFR = CreateBox(uid('hoof-fr'), { width: 0.15, height: 0.06, depth: 0.16 }, scene)
    hoofFR.material = cowHoofMat
    hoofFR.parent = root
    hoofFR.position.set(0.18, 0.02, 0.30)

    // Back-left
    var legBL = CreateBox(uid('leg-bl'), { width: 0.14, height: 0.35, depth: 0.14 }, scene)
    legBL.material = cowLegMat
    legBL.parent = root
    legBL.position.set(-0.18, 0.17, -0.30)

    var hoofBL = CreateBox(uid('hoof-bl'), { width: 0.15, height: 0.06, depth: 0.16 }, scene)
    hoofBL.material = cowHoofMat
    hoofBL.parent = root
    hoofBL.position.set(-0.18, 0.02, -0.30)

    // Back-right
    var legBR = CreateBox(uid('leg-br'), { width: 0.14, height: 0.35, depth: 0.14 }, scene)
    legBR.material = cowLegMat
    legBR.parent = root
    legBR.position.set(0.18, 0.17, -0.30)

    var hoofBR = CreateBox(uid('hoof-br'), { width: 0.15, height: 0.06, depth: 0.16 }, scene)
    hoofBR.material = cowHoofMat
    hoofBR.parent = root
    hoofBR.position.set(0.18, 0.02, -0.30)

    // --- Udder ---
    var udder = CreateBox(uid('udder'), { width: 0.18, height: 0.10, depth: 0.20 }, scene)
    udder.material = cowUdderMat
    udder.parent = root
    udder.position.set(0, 0.26, -0.18)

    // --- Tail ---
    var tail = CreateBox(uid('tail'), { width: 0.05, height: 0.05, depth: 0.22 }, scene)
    tail.material = cowBodyMat
    tail.parent = root
    tail.position.set(0, 0.58, -0.55)
    tail.rotation.x = -0.3

    // Tail tuft
    var tailTuft = CreateBox(uid('tail-tuft'), { width: 0.08, height: 0.08, depth: 0.06 }, scene)
    tailTuft.material = cowEyeMat
    tailTuft.parent = root
    tailTuft.position.set(0, 0.52, -0.66)

    registerCreatureMesh(root, [body], setCreatureShadows)

    return {
        root: root,
        legs: { fl: legFL, fr: legFR, bl: legBL, br: legBR },
        head: head,
        tail: tail,
        tailTuft: tailTuft,
    }
}


// ============================================================
//   Cow entity spawning
// ============================================================

var COW_WIDTH = 0.65
var COW_HEIGHT = 0.85
var NUM_COWS = 6
var SPAWN_RADIUS = 30

var cowEntities = []

function spawnCow(px, py, pz) {
    var cowMesh = createCowMesh()

    var eid = noa.entities.add(
        [px, py, pz],
        COW_WIDTH,
        COW_HEIGHT,
        cowMesh.root,
        [0, 0, 0],
        true,
        true
    )

    noa.entities.addComponent(eid, noa.entities.names.movement, {
        maxSpeed: 1.5,
        moveForce: 14,
        responsiveness: 6,
        runningFriction: 0,
        standingFriction: 2,
        jumpImpulse: 6,
        jumpForce: 6,
        jumpTime: 200,
        airJumps: 0,
    })

    noa.entities.addComponent(eid, noa.entities.names.collideTerrain)

    var cow = {
        eid: eid,
        mesh: cowMesh,
        walkPhase: Math.random() * Math.PI * 2,
        aiTimer: 0,
        aiAction: 'idle',
        targetHeading: 0,
        idleDuration: 0,
        walkDuration: 0,
    }
    cowEntities.push(cow)
    console.log('[worldcraft] Cow spawned at', px.toFixed(1), py.toFixed(1), pz.toFixed(1), 'eid:', eid)
    return cow
}


// ============================================================
//   Initial cow spawn (delayed to let terrain generate)
// ============================================================

function removeAllCows() {
    for (var i = cowEntities.length - 1; i >= 0; i--) {
        noa.entities.deleteEntity(cowEntities[i].eid)
    }
    cowEntities.length = 0
    console.log('[worldcraft] All cows removed')
}

function spawnAllCows() {
    if (!isCreatureEnabled('cows')) return
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var spawned = 0

    for (var attempt = 0; attempt < 100 && spawned < NUM_COWS; attempt++) {
        var angle = Math.random() * Math.PI * 2
        var dist = 8 + Math.random() * SPAWN_RADIUS
        var sx = Math.floor(playerPos[0] + Math.cos(angle) * dist)
        var sz = Math.floor(playerPos[2] + Math.sin(angle) * dist)
        var sy = getTerrainHeight(sx, sz)

        if (sy > 10 && sy < 50) {
            spawnCow(sx + 0.5, sy + 0.5, sz + 0.5)
            spawned++
        }
    }

    console.log('[worldcraft] Spawned', spawned, 'cows')
}

registerCreature('cows', 'Cows', {
    onEnable: function () { spawnAllCows() },
    onDisable: function () { removeAllCows() },
})

setTimeout(function () {
    spawnAllCows()
}, 3200)


// ============================================================
//   Cow AI — simple wandering behavior (slower than pigs)
// ============================================================

function updateCowAI(cow, dt) {
    cow.aiTimer -= dt

    if (cow.aiTimer <= 0) {
        if (Math.random() < 0.40) {
            // walk in a random direction — cows walk more slowly
            cow.aiAction = 'walk'
            cow.targetHeading = Math.random() * Math.PI * 2
            cow.walkDuration = 2000 + Math.random() * 4000
            cow.aiTimer = cow.walkDuration
        } else {
            // idle / stand still — cows idle for longer
            cow.aiAction = 'idle'
            cow.idleDuration = 2000 + Math.random() * 4000
            cow.aiTimer = cow.idleDuration
        }
    }

    var moveState = noa.entities.getMovement(cow.eid)
    if (!moveState) return

    if (cow.aiAction === 'walk') {
        moveState.heading = cow.targetHeading
        moveState.running = true

        var physState = noa.entities.getPhysics(cow.eid)
        if (physState && physState.body) {
            var vel = physState.body.velocity
            var speed = Math.sqrt(vel[0] * vel[0] + vel[2] * vel[2])
            if (speed < 0.3 && Math.random() < 0.04) {
                moveState.jumping = true
            } else {
                moveState.jumping = false
            }
        }
    } else {
        moveState.running = false
        moveState.jumping = false
    }
}


// ============================================================
//   Leg animation system
// ============================================================

var LEG_SWING_SPEED = 6   // slower gait than pigs
var LEG_SWING_ANGLE = 0.4

function animateCow(cow, dt) {
    var moveState = noa.entities.getMovement(cow.eid)
    if (!moveState) return

    var legs = cow.mesh.legs

    if (moveState.running) {
        cow.walkPhase += LEG_SWING_SPEED * (dt / 1000)

        var swing = Math.sin(cow.walkPhase) * LEG_SWING_ANGLE

        // diagonal gait
        legs.fl.rotation.x = swing
        legs.br.rotation.x = swing
        legs.fr.rotation.x = -swing
        legs.bl.rotation.x = -swing

        // subtle head bob
        cow.mesh.head.position.y = 0.60 + Math.sin(cow.walkPhase * 2) * 0.02

        // tail sway
        cow.mesh.tail.rotation.y = Math.sin(cow.walkPhase * 2) * 0.2

        // face heading direction
        cow.mesh.root.rotation.y = moveState.heading
    } else {
        // smoothly return legs to neutral
        var decay85 = decay(0.85, dt)
        legs.fl.rotation.x *= decay85
        legs.fr.rotation.x *= decay85
        legs.bl.rotation.x *= decay85
        legs.br.rotation.x *= decay85

        // idle tail swish
        cow.walkPhase += 1.0 * (dt / 1000)
        cow.mesh.tail.rotation.y = Math.sin(cow.walkPhase * 1.5) * 0.15
    }
}


// ============================================================
//   Main tick & render hooks
// ============================================================

noa.on('tick', function (dt) {
    for (var i = cowEntities.length - 1; i >= 0; i--) {
        var cow = cowEntities[i]

        var posData = noa.entities.getPositionData(cow.eid)
        if (!posData) {
            cowEntities.splice(i, 1)
            continue
        }

        if (posData.position[1] < -50) {
            noa.entities.deleteEntity(cow.eid)
            cowEntities.splice(i, 1)
            continue
        }

        updateCowAI(cow, dt)
    }
})

noa.on('beforeRender', function (dt) {
    for (var i = 0; i < cowEntities.length; i++) {
        animateCow(cowEntities[i], dt)
    }
})

console.log('[worldcraft] Cow module loaded!')
