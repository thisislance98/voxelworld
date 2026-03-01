
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setCreatureShadows } from './shadows'
import { decay, getTerrainHeight, registerCreatureMesh } from './utils'
import { registerCreature, isCreatureEnabled } from './settings'


/*
 *
 *      Animated Pigs that wander around the world
 *
 *      Each pig is a noa entity with physics + movement,
 *      built from Babylon.js box meshes (body, head, legs, snout, ears, tail).
 *      An AI tick drives wandering behavior, and a render-time
 *      system animates the legs for a walking look.
 *
 */


// ============================================================
//   Pig mesh builder
// ============================================================

var scene = noa.rendering.getScene()

// shared materials
var pigBodyMat = noa.rendering.makeStandardMaterial('pig_body')
pigBodyMat.diffuseColor = new Color3(0.93, 0.65, 0.60)
pigBodyMat.ambientColor = new Color3(0.93, 0.65, 0.60)
pigBodyMat.emissiveColor = new Color3(0.12, 0.08, 0.07)
pigBodyMat.specularColor = new Color3(0.1, 0.1, 0.1)

var pigNoseMat = noa.rendering.makeStandardMaterial('pig_nose')
pigNoseMat.diffuseColor = new Color3(0.85, 0.45, 0.42)
pigNoseMat.ambientColor = new Color3(0.85, 0.45, 0.42)
pigNoseMat.emissiveColor = new Color3(0.10, 0.05, 0.05)
pigNoseMat.specularColor = new Color3(0.1, 0.1, 0.1)

var pigHeadMat = noa.rendering.makeStandardMaterial('pig_head')
pigHeadMat.diffuseColor = new Color3(0.96, 0.72, 0.68)
pigHeadMat.ambientColor = new Color3(0.96, 0.72, 0.68)
pigHeadMat.emissiveColor = new Color3(0.12, 0.09, 0.08)
pigHeadMat.specularColor = new Color3(0.1, 0.1, 0.1)

var pigFaceMat = noa.rendering.makeStandardMaterial('pig_face')
pigFaceMat.diffuseColor = new Color3(0.98, 0.78, 0.74)
pigFaceMat.ambientColor = new Color3(0.98, 0.78, 0.74)
pigFaceMat.emissiveColor = new Color3(0.12, 0.10, 0.09)
pigFaceMat.specularColor = new Color3(0.1, 0.1, 0.1)

var pigEyeMat = noa.rendering.makeStandardMaterial('pig_eye')
pigEyeMat.diffuseColor = new Color3(0.15, 0.15, 0.15)
pigEyeMat.ambientColor = new Color3(0.15, 0.15, 0.15)
pigEyeMat.emissiveColor = new Color3(0.02, 0.02, 0.02)
pigEyeMat.specularColor = new Color3(0.0, 0.0, 0.0)

var pigEyeWhiteMat = noa.rendering.makeStandardMaterial('pig_eye_white')
pigEyeWhiteMat.diffuseColor = new Color3(0.95, 0.95, 0.95)
pigEyeWhiteMat.ambientColor = new Color3(0.95, 0.95, 0.95)
pigEyeWhiteMat.emissiveColor = new Color3(0.12, 0.12, 0.12)
pigEyeWhiteMat.specularColor = new Color3(0.1, 0.1, 0.1)


function createPigMesh() {
    // root mesh — noa positions this; use an invisible box as the parent
    var root = new Mesh('pig-root', scene)
    root.isVisible = false

    // --- Body ---
    var body = CreateBox('pig-body', { width: 0.5, height: 0.45, depth: 0.75 }, scene)
    body.material = pigBodyMat
    body.parent = root
    body.position.y = 0.35
    body.position.z = 0

    // --- Head ---
    var head = CreateBox('pig-head', { width: 0.4, height: 0.38, depth: 0.38 }, scene)
    head.material = pigHeadMat
    head.parent = root
    head.position.y = 0.42
    head.position.z = 0.48

    // --- Face plate (lighter area on the front of the head) ---
    var face = CreateBox('pig-face', { width: 0.3, height: 0.3, depth: 0.02 }, scene)
    face.material = pigFaceMat
    face.parent = root
    face.position.set(0, 0.42, 0.68)

    // --- Snout ---
    var snout = CreateBox('pig-snout', { width: 0.22, height: 0.16, depth: 0.1 }, scene)
    snout.material = pigNoseMat
    snout.parent = root
    snout.position.y = 0.36
    snout.position.z = 0.72

    // --- Nostrils (two small dark dots on the snout) ---
    var nostrilL = CreateBox('pig-nostril-l', { width: 0.04, height: 0.04, depth: 0.02 }, scene)
    nostrilL.material = pigEyeMat
    nostrilL.parent = root
    nostrilL.position.set(-0.05, 0.36, 0.78)

    var nostrilR = CreateBox('pig-nostril-r', { width: 0.04, height: 0.04, depth: 0.02 }, scene)
    nostrilR.material = pigEyeMat
    nostrilR.parent = root
    nostrilR.position.set(0.05, 0.36, 0.78)

    // --- Eye whites ---
    var eyeWhiteL = CreateBox('pig-eyew-l', { width: 0.1, height: 0.1, depth: 0.02 }, scene)
    eyeWhiteL.material = pigEyeWhiteMat
    eyeWhiteL.parent = root
    eyeWhiteL.position.set(-0.11, 0.49, 0.68)

    var eyeWhiteR = CreateBox('pig-eyew-r', { width: 0.1, height: 0.1, depth: 0.02 }, scene)
    eyeWhiteR.material = pigEyeWhiteMat
    eyeWhiteR.parent = root
    eyeWhiteR.position.set(0.11, 0.49, 0.68)

    // --- Eye pupils ---
    var eyeL = CreateBox('pig-eye-l', { width: 0.06, height: 0.06, depth: 0.02 }, scene)
    eyeL.material = pigEyeMat
    eyeL.parent = root
    eyeL.position.set(-0.11, 0.49, 0.70)

    var eyeR = CreateBox('pig-eye-r', { width: 0.06, height: 0.06, depth: 0.02 }, scene)
    eyeR.material = pigEyeMat
    eyeR.parent = root
    eyeR.position.set(0.11, 0.49, 0.70)

    // --- Ears ---
    var earL = CreateBox('pig-ear-l', { width: 0.1, height: 0.14, depth: 0.06 }, scene)
    earL.material = pigNoseMat
    earL.parent = root
    earL.position.set(-0.22, 0.56, 0.38)
    earL.rotation.z = 0.3

    var earR = CreateBox('pig-ear-r', { width: 0.1, height: 0.14, depth: 0.06 }, scene)
    earR.material = pigNoseMat
    earR.parent = root
    earR.position.set(0.22, 0.56, 0.38)
    earR.rotation.z = -0.3

    // --- Legs (4) ---
    // Front-left
    var legFL = CreateBox('pig-leg-fl', { width: 0.14, height: 0.22, depth: 0.14 }, scene)
    legFL.material = pigBodyMat
    legFL.parent = root
    legFL.position.set(-0.15, 0.11, 0.22)

    // Front-right
    var legFR = CreateBox('pig-leg-fr', { width: 0.14, height: 0.22, depth: 0.14 }, scene)
    legFR.material = pigBodyMat
    legFR.parent = root
    legFR.position.set(0.15, 0.11, 0.22)

    // Back-left
    var legBL = CreateBox('pig-leg-bl', { width: 0.14, height: 0.22, depth: 0.14 }, scene)
    legBL.material = pigBodyMat
    legBL.parent = root
    legBL.position.set(-0.15, 0.11, -0.22)

    // Back-right
    var legBR = CreateBox('pig-leg-br', { width: 0.14, height: 0.22, depth: 0.14 }, scene)
    legBR.material = pigBodyMat
    legBR.parent = root
    legBR.position.set(0.15, 0.11, -0.22)

    // --- Tail (small curly nub) ---
    var tail = CreateBox('pig-tail', { width: 0.06, height: 0.06, depth: 0.1 }, scene)
    tail.material = pigNoseMat
    tail.parent = root
    tail.position.set(0, 0.42, -0.42)
    tail.rotation.x = -0.4

    registerCreatureMesh(root, [body], setCreatureShadows)

    return {
        root: root,
        legs: { fl: legFL, fr: legFR, bl: legBL, br: legBR },
        head: head,
        tail: tail,
    }
}


// ============================================================
//   Pig entity spawning
// ============================================================

var PIG_WIDTH = 0.55
var PIG_HEIGHT = 0.65
var NUM_PIGS = 8
var SPAWN_RADIUS = 25

// track all pig entities for AI + animation
var pigEntities = []

function spawnPig(px, py, pz) {
    var pigMesh = createPigMesh()

    // use noa's entity helper: position, size, mesh, physics, shadow
    var eid = noa.entities.add(
        [px, py, pz],       // position
        PIG_WIDTH,           // width
        PIG_HEIGHT,          // height
        pigMesh.root,        // mesh
        [0, 0, 0],          // mesh offset
        true,                // doPhysics
        true                 // shadow
    )

    // add movement component so physics forces work
    noa.entities.addComponent(eid, noa.entities.names.movement, {
        maxSpeed: 2,
        moveForce: 12,
        responsiveness: 8,
        runningFriction: 0,
        standingFriction: 2,
        jumpImpulse: 6,
        jumpForce: 6,
        jumpTime: 200,
        airJumps: 0,
    })

    // add terrain collision
    noa.entities.addComponent(eid, noa.entities.names.collideTerrain)

    // track pig data for AI
    var pig = {
        eid: eid,
        mesh: pigMesh,
        walkPhase: Math.random() * Math.PI * 2,  // randomize start phase
        aiTimer: 0,
        aiAction: 'idle',  // 'idle' or 'walk'
        targetHeading: 0,
        idleDuration: 0,
        walkDuration: 0,
    }
    pigEntities.push(pig)
    console.log('[worldcraft] Pig spawned at', px.toFixed(1), py.toFixed(1), pz.toFixed(1), 'eid:', eid)
    return pig
}


// ============================================================
//   Initial pig spawn (delayed to let terrain generate)
// ============================================================

function removeAllPigs() {
    for (var i = pigEntities.length - 1; i >= 0; i--) {
        noa.entities.deleteEntity(pigEntities[i].eid)
    }
    pigEntities.length = 0
    console.log('[worldcraft] All pigs removed')
}

function spawnAllPigs() {
    if (!isCreatureEnabled('pigs')) return
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var spawned = 0

    for (var attempt = 0; attempt < 100 && spawned < NUM_PIGS; attempt++) {
        var angle = Math.random() * Math.PI * 2
        var dist = 8 + Math.random() * SPAWN_RADIUS
        var sx = Math.floor(playerPos[0] + Math.cos(angle) * dist)
        var sz = Math.floor(playerPos[2] + Math.sin(angle) * dist)
        var sy = getTerrainHeight(sx, sz)

        if (sy > 10 && sy < 50) {
            spawnPig(sx + 0.5, sy + 0.5, sz + 0.5)
            spawned++
        }
    }

    console.log('[worldcraft] Spawned', spawned, 'pigs')
}

registerCreature('pigs', 'Pigs', {
    onEnable: function () { spawnAllPigs() },
    onDisable: function () { removeAllPigs() },
})

setTimeout(function () {
    spawnAllPigs()
}, 3000)


// ============================================================
//   Pig AI — simple wandering behavior
// ============================================================

function updatePigAI(pig, dt) {
    pig.aiTimer -= dt

    if (pig.aiTimer <= 0) {
        // pick a new action
        if (Math.random() < 0.45) {
            // walk in a random direction
            pig.aiAction = 'walk'
            pig.targetHeading = Math.random() * Math.PI * 2
            pig.walkDuration = 1500 + Math.random() * 3000
            pig.aiTimer = pig.walkDuration
        } else {
            // idle / stand still
            pig.aiAction = 'idle'
            pig.idleDuration = 1000 + Math.random() * 2500
            pig.aiTimer = pig.idleDuration
        }
    }

    // get movement state
    var moveState = noa.entities.getMovement(pig.eid)
    if (!moveState) return

    if (pig.aiAction === 'walk') {
        moveState.heading = pig.targetHeading
        moveState.running = true

        // occasionally try to jump (e.g. if stuck on a block)
        var physState = noa.entities.getPhysics(pig.eid)
        if (physState && physState.body) {
            var vel = physState.body.velocity
            var speed = Math.sqrt(vel[0] * vel[0] + vel[2] * vel[2])
            // if moving very slowly while trying to walk, maybe jump
            if (speed < 0.3 && Math.random() < 0.05) {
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

var LEG_SWING_SPEED = 8   // radians per second
var LEG_SWING_ANGLE = 0.5  // max swing angle in radians

function animatePig(pig, dt) {
    var moveState = noa.entities.getMovement(pig.eid)
    if (!moveState) return

    var legs = pig.mesh.legs

    if (moveState.running) {
        // advance walk phase
        pig.walkPhase += LEG_SWING_SPEED * (dt / 1000)

        var swing = Math.sin(pig.walkPhase) * LEG_SWING_ANGLE

        // front legs swing opposite to back legs (diagonal gait)
        legs.fl.rotation.x = swing
        legs.br.rotation.x = swing
        legs.fr.rotation.x = -swing
        legs.bl.rotation.x = -swing

        // subtle head bob
        pig.mesh.head.position.y = 0.42 + Math.sin(pig.walkPhase * 2) * 0.02

        // wiggle tail
        pig.mesh.tail.rotation.y = Math.sin(pig.walkPhase * 3) * 0.3

        // rotate mesh to face heading direction
        pig.mesh.root.rotation.y = moveState.heading
    } else {
        // smoothly return legs to neutral
        var decay85 = decay(0.85, dt)
        legs.fl.rotation.x *= decay85
        legs.fr.rotation.x *= decay85
        legs.bl.rotation.x *= decay85
        legs.br.rotation.x *= decay85

        // idle tail wiggle
        pig.walkPhase += 1.5 * (dt / 1000)
        pig.mesh.tail.rotation.y = Math.sin(pig.walkPhase * 2) * 0.15
    }
}


// ============================================================
//   Main tick & render hooks
// ============================================================

// AI update every tick
noa.on('tick', function (dt) {
    for (var i = pigEntities.length - 1; i >= 0; i--) {
        var pig = pigEntities[i]

        // check if entity still exists
        var posData = noa.entities.getPositionData(pig.eid)
        if (!posData) {
            // entity was removed — clean up
            pigEntities.splice(i, 1)
            continue
        }

        // remove pigs that fell into the void
        if (posData.position[1] < -50) {
            noa.entities.deleteEntity(pig.eid)
            pigEntities.splice(i, 1)
            continue
        }

        updatePigAI(pig, dt)
    }
})

// animation update every render frame
noa.on('beforeRender', function (dt) {
    for (var i = 0; i < pigEntities.length; i++) {
        animatePig(pigEntities[i], dt)
    }
})

console.log('[worldcraft] Pig module loaded!')
