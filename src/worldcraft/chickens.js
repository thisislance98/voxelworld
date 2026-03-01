
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setCreatureShadows } from './shadows'
import { decay, smooth, getTerrainHeight, registerCreatureMesh } from './utils'
import { registerCreature, isCreatureEnabled } from './settings'


/*
 *
 *      Animated Chickens that wander and peck around the world
 *
 *      Each chicken is a noa entity with physics + movement,
 *      built from Babylon.js box meshes (body, head, beak, comb,
 *      wattle, wings, legs, tail feathers).
 *      An AI tick drives wandering + pecking behavior, and a
 *      render-time system animates legs, wings, and head bobbing.
 *
 */


// ============================================================
//   Chicken mesh builder
// ============================================================

var scene = noa.rendering.getScene()

// shared materials — white chicken palette
var chickenBodyMat = noa.rendering.makeStandardMaterial('chicken_body')
chickenBodyMat.diffuseColor = new Color3(0.92, 0.90, 0.85)
chickenBodyMat.ambientColor = new Color3(0.92, 0.90, 0.85)
chickenBodyMat.emissiveColor = new Color3(0.12, 0.11, 0.10)
chickenBodyMat.specularColor = new Color3(0.08, 0.08, 0.08)

var chickenBreastMat = noa.rendering.makeStandardMaterial('chicken_breast')
chickenBreastMat.diffuseColor = new Color3(0.95, 0.93, 0.88)
chickenBreastMat.ambientColor = new Color3(0.95, 0.93, 0.88)
chickenBreastMat.emissiveColor = new Color3(0.12, 0.12, 0.11)
chickenBreastMat.specularColor = new Color3(0.08, 0.08, 0.08)

var chickenHeadMat = noa.rendering.makeStandardMaterial('chicken_head')
chickenHeadMat.diffuseColor = new Color3(0.94, 0.92, 0.87)
chickenHeadMat.ambientColor = new Color3(0.94, 0.92, 0.87)
chickenHeadMat.emissiveColor = new Color3(0.12, 0.12, 0.11)
chickenHeadMat.specularColor = new Color3(0.08, 0.08, 0.08)

var chickenCombMat = noa.rendering.makeStandardMaterial('chicken_comb')
chickenCombMat.diffuseColor = new Color3(0.85, 0.15, 0.12)
chickenCombMat.ambientColor = new Color3(0.85, 0.15, 0.12)
chickenCombMat.emissiveColor = new Color3(0.10, 0.02, 0.01)
chickenCombMat.specularColor = new Color3(0.15, 0.15, 0.15)

var chickenWattleMat = noa.rendering.makeStandardMaterial('chicken_wattle')
chickenWattleMat.diffuseColor = new Color3(0.80, 0.12, 0.10)
chickenWattleMat.ambientColor = new Color3(0.80, 0.12, 0.10)
chickenWattleMat.emissiveColor = new Color3(0.10, 0.01, 0.01)
chickenWattleMat.specularColor = new Color3(0.12, 0.12, 0.12)

var chickenBeakMat = noa.rendering.makeStandardMaterial('chicken_beak')
chickenBeakMat.diffuseColor = new Color3(0.88, 0.68, 0.20)
chickenBeakMat.ambientColor = new Color3(0.88, 0.68, 0.20)
chickenBeakMat.emissiveColor = new Color3(0.10, 0.08, 0.02)
chickenBeakMat.specularColor = new Color3(0.1, 0.1, 0.1)

var chickenEyeMat = noa.rendering.makeStandardMaterial('chicken_eye')
chickenEyeMat.diffuseColor = new Color3(0.10, 0.08, 0.06)
chickenEyeMat.ambientColor = new Color3(0.10, 0.08, 0.06)
chickenEyeMat.emissiveColor = new Color3(0.01, 0.01, 0.01)
chickenEyeMat.specularColor = new Color3(0.2, 0.2, 0.2)

var chickenEyeWhiteMat = noa.rendering.makeStandardMaterial('chicken_eye_white')
chickenEyeWhiteMat.diffuseColor = new Color3(0.95, 0.95, 0.95)
chickenEyeWhiteMat.ambientColor = new Color3(0.95, 0.95, 0.95)
chickenEyeWhiteMat.emissiveColor = new Color3(0.12, 0.12, 0.12)
chickenEyeWhiteMat.specularColor = new Color3(0.1, 0.1, 0.1)

var chickenLegMat = noa.rendering.makeStandardMaterial('chicken_leg')
chickenLegMat.diffuseColor = new Color3(0.85, 0.65, 0.18)
chickenLegMat.ambientColor = new Color3(0.85, 0.65, 0.18)
chickenLegMat.emissiveColor = new Color3(0.10, 0.08, 0.02)
chickenLegMat.specularColor = new Color3(0.1, 0.1, 0.1)

var chickenWingMat = noa.rendering.makeStandardMaterial('chicken_wing')
chickenWingMat.diffuseColor = new Color3(0.88, 0.85, 0.78)
chickenWingMat.ambientColor = new Color3(0.88, 0.85, 0.78)
chickenWingMat.emissiveColor = new Color3(0.11, 0.10, 0.09)
chickenWingMat.specularColor = new Color3(0.08, 0.08, 0.08)

var chickenTailMat = noa.rendering.makeStandardMaterial('chicken_tail')
chickenTailMat.diffuseColor = new Color3(0.85, 0.82, 0.75)
chickenTailMat.ambientColor = new Color3(0.85, 0.82, 0.75)
chickenTailMat.emissiveColor = new Color3(0.10, 0.10, 0.09)
chickenTailMat.specularColor = new Color3(0.08, 0.08, 0.08)


// Unique mesh ID counter
var meshCounter = 0
function uid(base) {
    return 'chicken-' + base + '-' + (meshCounter++)
}


function createChickenMesh() {
    var root = new Mesh(uid('root'), scene)
    root.isVisible = false

    // --- Body (round, compact — chickens are small) ---
    var body = CreateBox(uid('body'), { width: 0.30, height: 0.25, depth: 0.35 }, scene)
    body.material = chickenBodyMat
    body.parent = root
    body.position.y = 0.28
    body.position.z = 0

    // --- Breast (lighter front) ---
    var breast = CreateBox(uid('breast'), { width: 0.26, height: 0.18, depth: 0.02 }, scene)
    breast.material = chickenBreastMat
    breast.parent = root
    breast.position.set(0, 0.26, 0.18)

    // --- Head ---
    var head = CreateBox(uid('head'), { width: 0.18, height: 0.18, depth: 0.18 }, scene)
    head.material = chickenHeadMat
    head.parent = root
    head.position.y = 0.46
    head.position.z = 0.22

    // --- Comb (red crest on top) ---
    var comb = CreateBox(uid('comb'), { width: 0.04, height: 0.10, depth: 0.12 }, scene)
    comb.material = chickenCombMat
    comb.parent = root
    comb.position.set(0, 0.58, 0.22)

    // --- Wattle (red dangly bit under beak) ---
    var wattle = CreateBox(uid('wattle'), { width: 0.04, height: 0.08, depth: 0.04 }, scene)
    wattle.material = chickenWattleMat
    wattle.parent = root
    wattle.position.set(0, 0.34, 0.32)

    // --- Beak ---
    var beak = CreateBox(uid('beak'), { width: 0.06, height: 0.04, depth: 0.10 }, scene)
    beak.material = chickenBeakMat
    beak.parent = root
    beak.position.set(0, 0.43, 0.35)

    // --- Eye whites ---
    var eyeWhiteL = CreateBox(uid('eyew-l'), { width: 0.02, height: 0.06, depth: 0.06 }, scene)
    eyeWhiteL.material = chickenEyeWhiteMat
    eyeWhiteL.parent = root
    eyeWhiteL.position.set(-0.10, 0.49, 0.26)

    var eyeWhiteR = CreateBox(uid('eyew-r'), { width: 0.02, height: 0.06, depth: 0.06 }, scene)
    eyeWhiteR.material = chickenEyeWhiteMat
    eyeWhiteR.parent = root
    eyeWhiteR.position.set(0.10, 0.49, 0.26)

    // --- Eye pupils ---
    var eyeL = CreateBox(uid('eye-l'), { width: 0.02, height: 0.04, depth: 0.04 }, scene)
    eyeL.material = chickenEyeMat
    eyeL.parent = root
    eyeL.position.set(-0.11, 0.49, 0.26)

    var eyeR = CreateBox(uid('eye-r'), { width: 0.02, height: 0.04, depth: 0.04 }, scene)
    eyeR.material = chickenEyeMat
    eyeR.parent = root
    eyeR.position.set(0.11, 0.49, 0.26)

    // --- Wings (flat, angled down slightly) ---
    var wingL = CreateBox(uid('wing-l'), { width: 0.04, height: 0.16, depth: 0.22 }, scene)
    wingL.material = chickenWingMat
    wingL.parent = root
    wingL.position.set(-0.17, 0.30, -0.02)
    wingL.rotation.z = 0.15

    var wingR = CreateBox(uid('wing-r'), { width: 0.04, height: 0.16, depth: 0.22 }, scene)
    wingR.material = chickenWingMat
    wingR.parent = root
    wingR.position.set(0.17, 0.30, -0.02)
    wingR.rotation.z = -0.15

    // --- Legs (thin, 2 legs — chickens are bipedal!) ---
    var legL = CreateBox(uid('leg-l'), { width: 0.04, height: 0.16, depth: 0.04 }, scene)
    legL.material = chickenLegMat
    legL.parent = root
    legL.position.set(-0.07, 0.08, 0.02)

    var legR = CreateBox(uid('leg-r'), { width: 0.04, height: 0.16, depth: 0.04 }, scene)
    legR.material = chickenLegMat
    legR.parent = root
    legR.position.set(0.07, 0.08, 0.02)

    // --- Feet (wider than legs) ---
    var footL = CreateBox(uid('foot-l'), { width: 0.08, height: 0.02, depth: 0.10 }, scene)
    footL.material = chickenLegMat
    footL.parent = root
    footL.position.set(-0.07, 0.01, 0.04)

    var footR = CreateBox(uid('foot-r'), { width: 0.08, height: 0.02, depth: 0.10 }, scene)
    footR.material = chickenLegMat
    footR.parent = root
    footR.position.set(0.07, 0.01, 0.04)

    // --- Tail feathers (angled upward) ---
    var tailMain = CreateBox(uid('tail-main'), { width: 0.10, height: 0.14, depth: 0.08 }, scene)
    tailMain.material = chickenTailMat
    tailMain.parent = root
    tailMain.position.set(0, 0.38, -0.22)
    tailMain.rotation.x = -0.5

    var tailTop = CreateBox(uid('tail-top'), { width: 0.06, height: 0.10, depth: 0.06 }, scene)
    tailTop.material = chickenBodyMat
    tailTop.parent = root
    tailTop.position.set(0, 0.46, -0.26)
    tailTop.rotation.x = -0.6

    registerCreatureMesh(root, [body], setCreatureShadows)

    return {
        root: root,
        legs: { l: legL, r: legR },
        wings: { l: wingL, r: wingR },
        head: head,
        beak: beak,
        wattle: wattle,
        comb: comb,
        tailMain: tailMain,
    }
}


// ============================================================
//   Chicken entity spawning
// ============================================================

var CHICKEN_WIDTH = 0.35
var CHICKEN_HEIGHT = 0.50
var NUM_CHICKENS = 8
var SPAWN_RADIUS = 25

var chickenEntities = []

function spawnChicken(px, py, pz) {
    var chickenMesh = createChickenMesh()

    var eid = noa.entities.add(
        [px, py, pz],
        CHICKEN_WIDTH,
        CHICKEN_HEIGHT,
        chickenMesh.root,
        [0, 0, 0],
        true,
        true
    )

    noa.entities.addComponent(eid, noa.entities.names.movement, {
        maxSpeed: 2.5,
        moveForce: 10,
        responsiveness: 12,
        runningFriction: 0,
        standingFriction: 2,
        jumpImpulse: 5,
        jumpForce: 5,
        jumpTime: 150,
        airJumps: 0,
    })

    noa.entities.addComponent(eid, noa.entities.names.collideTerrain)

    var chicken = {
        eid: eid,
        mesh: chickenMesh,
        walkPhase: Math.random() * Math.PI * 2,
        aiTimer: 0,
        aiAction: 'idle',     // 'idle', 'walk', 'peck'
        targetHeading: 0,
        idleDuration: 0,
        walkDuration: 0,
        peckTimer: 0,
        peckPhase: 0,
    }
    chickenEntities.push(chicken)
    console.log('[worldcraft] Chicken spawned at', px.toFixed(1), py.toFixed(1), pz.toFixed(1), 'eid:', eid)
    return chicken
}


// ============================================================
//   Initial chicken spawn (delayed to let terrain generate)
// ============================================================

function removeAllChickens() {
    for (var i = chickenEntities.length - 1; i >= 0; i--) {
        noa.entities.deleteEntity(chickenEntities[i].eid)
    }
    chickenEntities.length = 0
    console.log('[worldcraft] All chickens removed')
}

function spawnAllChickens() {
    if (!isCreatureEnabled('chickens')) return
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var spawned = 0

    for (var attempt = 0; attempt < 100 && spawned < NUM_CHICKENS; attempt++) {
        var angle = Math.random() * Math.PI * 2
        var dist = 8 + Math.random() * SPAWN_RADIUS
        var sx = Math.floor(playerPos[0] + Math.cos(angle) * dist)
        var sz = Math.floor(playerPos[2] + Math.sin(angle) * dist)
        var sy = getTerrainHeight(sx, sz)

        if (sy > 10 && sy < 50) {
            spawnChicken(sx + 0.5, sy + 0.5, sz + 0.5)
            spawned++
        }
    }

    console.log('[worldcraft] Spawned', spawned, 'chickens')
}

registerCreature('chickens', 'Chickens', {
    onEnable: function () { spawnAllChickens() },
    onDisable: function () { removeAllChickens() },
})

setTimeout(function () {
    spawnAllChickens()
}, 3400)


// ============================================================
//   Chicken AI — wander and peck behavior
// ============================================================

function updateChickenAI(chicken, dt) {
    chicken.aiTimer -= dt

    if (chicken.aiTimer <= 0) {
        var rand = Math.random()
        if (rand < 0.35) {
            // walk in a random direction — chickens are quick and erratic
            chicken.aiAction = 'walk'
            chicken.targetHeading = Math.random() * Math.PI * 2
            chicken.walkDuration = 800 + Math.random() * 2000
            chicken.aiTimer = chicken.walkDuration
        } else if (rand < 0.65) {
            // peck at the ground
            chicken.aiAction = 'peck'
            chicken.peckTimer = 600 + Math.random() * 1200
            chicken.aiTimer = chicken.peckTimer
            chicken.peckPhase = 0
        } else {
            // idle / stand still
            chicken.aiAction = 'idle'
            chicken.idleDuration = 500 + Math.random() * 1500
            chicken.aiTimer = chicken.idleDuration
        }
    }

    var moveState = noa.entities.getMovement(chicken.eid)
    if (!moveState) return

    if (chicken.aiAction === 'walk') {
        moveState.heading = chicken.targetHeading
        moveState.running = true

        // chickens occasionally jump randomly (they're flighty!)
        var physState = noa.entities.getPhysics(chicken.eid)
        if (physState && physState.body) {
            var vel = physState.body.velocity
            var speed = Math.sqrt(vel[0] * vel[0] + vel[2] * vel[2])
            if (speed < 0.3 && Math.random() < 0.08) {
                moveState.jumping = true
            } else if (Math.random() < 0.02) {
                // random jump even when not stuck — chickens are jumpy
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
//   Animation system
// ============================================================

var LEG_SWING_SPEED = 12   // fast little legs
var LEG_SWING_ANGLE = 0.6
var WING_FLAP_ANGLE = 0.3

function animateChicken(chicken, dt) {
    var moveState = noa.entities.getMovement(chicken.eid)
    if (!moveState) return

    var legs = chicken.mesh.legs
    var wings = chicken.mesh.wings

    switch (chicken.aiAction) {
        case 'walk':
            chicken.walkPhase += LEG_SWING_SPEED * (dt / 1000)

            var swing = Math.sin(chicken.walkPhase) * LEG_SWING_ANGLE

            // bipedal gait — legs alternate
            legs.l.rotation.x = swing
            legs.r.rotation.x = -swing

            // head bob (forward and back — classic chicken strut)
            chicken.mesh.head.position.z = 0.22 + Math.sin(chicken.walkPhase) * 0.04
            chicken.mesh.head.position.y = 0.46 + Math.sin(chicken.walkPhase * 2) * 0.015

            // wings flap slightly while running
            wings.l.rotation.z = 0.15 + Math.sin(chicken.walkPhase * 2) * WING_FLAP_ANGLE * 0.3
            wings.r.rotation.z = -0.15 - Math.sin(chicken.walkPhase * 2) * WING_FLAP_ANGLE * 0.3

            // body rocks side to side
            chicken.mesh.root.rotation.z = Math.sin(chicken.walkPhase) * 0.06

            // tail wag
            chicken.mesh.tailMain.rotation.y = Math.sin(chicken.walkPhase * 2) * 0.15

            // face heading direction
            chicken.mesh.root.rotation.y = moveState.heading
            break

        case 'peck':
            // pecking animation — head bobs down rhythmically
            chicken.peckPhase += dt * 0.008

            var peckBob = Math.abs(Math.sin(chicken.peckPhase * 6))
            // head dips down on each peck
            chicken.mesh.head.position.y = 0.46 - peckBob * 0.14
            chicken.mesh.head.position.z = 0.22 + peckBob * 0.08
            // beak points downward
            chicken.mesh.beak.position.y = 0.43 - peckBob * 0.14
            chicken.mesh.beak.position.z = 0.35 + peckBob * 0.06

            // legs settle
            var peckDecay90 = decay(0.9, dt)
            legs.l.rotation.x *= peckDecay90
            legs.r.rotation.x *= peckDecay90

            // wings relaxed
            wings.l.rotation.z = 0.15
            wings.r.rotation.z = -0.15

            // wattle swings with pecking
            chicken.mesh.wattle.position.y = 0.34 - peckBob * 0.08

            // tail twitches
            chicken.mesh.tailMain.rotation.y = Math.sin(chicken.peckPhase * 8) * 0.1

            break

        default: // idle
            // smoothly return legs to neutral
            var idleDecay85 = decay(0.85, dt)
            legs.l.rotation.x *= idleDecay85
            legs.r.rotation.x *= idleDecay85

            // head returns to neutral
            var smoothFactor = smooth(0.1, dt)
            chicken.mesh.head.position.y += (0.46 - chicken.mesh.head.position.y) * smoothFactor
            chicken.mesh.head.position.z += (0.22 - chicken.mesh.head.position.z) * smoothFactor
            chicken.mesh.beak.position.y += (0.43 - chicken.mesh.beak.position.y) * smoothFactor
            chicken.mesh.beak.position.z += (0.35 - chicken.mesh.beak.position.z) * smoothFactor
            chicken.mesh.wattle.position.y += (0.34 - chicken.mesh.wattle.position.y) * smoothFactor

            // idle head tilt (chickens look around)
            chicken.walkPhase += 1.5 * (dt / 1000)
            chicken.mesh.head.rotation.z = Math.sin(chicken.walkPhase * 2) * 0.15

            // wings relaxed
            wings.l.rotation.z = 0.15
            wings.r.rotation.z = -0.15

            // gentle body sway
            chicken.mesh.root.rotation.z *= decay(0.9, dt)

            // lazy tail
            chicken.mesh.tailMain.rotation.y = Math.sin(chicken.walkPhase) * 0.08
            break
    }
}


// ============================================================
//   Main tick & render hooks
// ============================================================

noa.on('tick', function (dt) {
    for (var i = chickenEntities.length - 1; i >= 0; i--) {
        var chicken = chickenEntities[i]

        var posData = noa.entities.getPositionData(chicken.eid)
        if (!posData) {
            chickenEntities.splice(i, 1)
            continue
        }

        if (posData.position[1] < -50) {
            noa.entities.deleteEntity(chicken.eid)
            chickenEntities.splice(i, 1)
            continue
        }

        updateChickenAI(chicken, dt)
    }
})

noa.on('beforeRender', function (dt) {
    for (var i = 0; i < chickenEntities.length; i++) {
        animateChicken(chickenEntities[i], dt)
    }
})

console.log('[worldcraft] Chicken module loaded!')
