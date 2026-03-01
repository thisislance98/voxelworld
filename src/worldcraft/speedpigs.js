
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setCreatureShadows } from './shadows'
import { decay, smooth, getTerrainHeight, registerCreatureMesh } from './utils'
import { registerCreature, isCreatureEnabled } from './settings'


/*
 *
 *      Speed Pigs — Crazy fast pigs with little guys hanging onto their tails!
 *
 *      Each speed pig is a noa entity with souped-up movement speed.
 *      A small humanoid "rider" mesh is attached to the tail,
 *      swinging wildly as the pig sprints around.
 *      The riders flail their legs and arms in panic.
 *
 */


// ============================================================
//   Materials
// ============================================================

var scene = noa.rendering.getScene()

// Speed pig body — slightly golden/wild boar color
var spBodyMat = noa.rendering.makeStandardMaterial('speedpig_body')
spBodyMat.diffuseColor = new Color3(0.85, 0.55, 0.35)
spBodyMat.ambientColor = new Color3(0.85, 0.55, 0.35)
spBodyMat.emissiveColor = new Color3(0.12, 0.07, 0.04)
spBodyMat.specularColor = new Color3(0.1, 0.1, 0.1)

var spHeadMat = noa.rendering.makeStandardMaterial('speedpig_head')
spHeadMat.diffuseColor = new Color3(0.90, 0.62, 0.42)
spHeadMat.ambientColor = new Color3(0.90, 0.62, 0.42)
spHeadMat.emissiveColor = new Color3(0.12, 0.08, 0.05)
spHeadMat.specularColor = new Color3(0.1, 0.1, 0.1)

var spNoseMat = noa.rendering.makeStandardMaterial('speedpig_nose')
spNoseMat.diffuseColor = new Color3(0.78, 0.38, 0.30)
spNoseMat.ambientColor = new Color3(0.78, 0.38, 0.30)
spNoseMat.emissiveColor = new Color3(0.10, 0.05, 0.04)
spNoseMat.specularColor = new Color3(0.1, 0.1, 0.1)

var spEyeMat = noa.rendering.makeStandardMaterial('speedpig_eye')
spEyeMat.diffuseColor = new Color3(0.15, 0.15, 0.15)
spEyeMat.ambientColor = new Color3(0.15, 0.15, 0.15)
spEyeMat.emissiveColor = new Color3(0.02, 0.02, 0.02)
spEyeMat.specularColor = new Color3(0.0, 0.0, 0.0)

var spEyeWhiteMat = noa.rendering.makeStandardMaterial('speedpig_eye_white')
spEyeWhiteMat.diffuseColor = new Color3(0.95, 0.95, 0.95)
spEyeWhiteMat.ambientColor = new Color3(0.95, 0.95, 0.95)
spEyeWhiteMat.emissiveColor = new Color3(0.12, 0.12, 0.12)
spEyeWhiteMat.specularColor = new Color3(0.1, 0.1, 0.1)

// Tail — bright pink so you can see the guy gripping it
var spTailMat = noa.rendering.makeStandardMaterial('speedpig_tail')
spTailMat.diffuseColor = new Color3(0.95, 0.55, 0.50)
spTailMat.ambientColor = new Color3(0.95, 0.55, 0.50)
spTailMat.emissiveColor = new Color3(0.12, 0.07, 0.06)
spTailMat.specularColor = new Color3(0.1, 0.1, 0.1)

// Speed streak marks (red patches on body)
var spStreakMat = noa.rendering.makeStandardMaterial('speedpig_streak')
spStreakMat.diffuseColor = new Color3(0.9, 0.25, 0.15)
spStreakMat.ambientColor = new Color3(0.9, 0.25, 0.15)
spStreakMat.emissiveColor = new Color3(0.14, 0.04, 0.02)
spStreakMat.specularColor = new Color3(0.1, 0.1, 0.1)

// --- Rider materials (the little guy) ---
var riderSkinMat = noa.rendering.makeStandardMaterial('speedpig_rider_skin')
riderSkinMat.diffuseColor = new Color3(0.60, 0.45, 0.35)
riderSkinMat.ambientColor = new Color3(0.60, 0.45, 0.35)
riderSkinMat.emissiveColor = new Color3(0.08, 0.06, 0.04)
riderSkinMat.specularColor = new Color3(0.05, 0.05, 0.05)

var riderShirtMat = noa.rendering.makeStandardMaterial('speedpig_rider_shirt')
riderShirtMat.diffuseColor = new Color3(0.15, 0.55, 0.15)
riderShirtMat.ambientColor = new Color3(0.15, 0.55, 0.15)
riderShirtMat.emissiveColor = new Color3(0.02, 0.08, 0.02)
riderShirtMat.specularColor = new Color3(0.05, 0.05, 0.05)

var riderPantsMat = noa.rendering.makeStandardMaterial('speedpig_rider_pants')
riderPantsMat.diffuseColor = new Color3(0.25, 0.20, 0.45)
riderPantsMat.ambientColor = new Color3(0.25, 0.20, 0.45)
riderPantsMat.emissiveColor = new Color3(0.03, 0.03, 0.06)
riderPantsMat.specularColor = new Color3(0.05, 0.05, 0.05)

var riderHairMat = noa.rendering.makeStandardMaterial('speedpig_rider_hair')
riderHairMat.diffuseColor = new Color3(0.25, 0.18, 0.08)
riderHairMat.ambientColor = new Color3(0.25, 0.18, 0.08)
riderHairMat.emissiveColor = new Color3(0.03, 0.02, 0.01)
riderHairMat.specularColor = new Color3(0.05, 0.05, 0.05)

var riderEyeWhiteMat = noa.rendering.makeStandardMaterial('speedpig_rider_eyew')
riderEyeWhiteMat.diffuseColor = new Color3(0.95, 0.95, 0.95)
riderEyeWhiteMat.ambientColor = new Color3(0.95, 0.95, 0.95)
riderEyeWhiteMat.emissiveColor = new Color3(0.12, 0.12, 0.12)
riderEyeWhiteMat.specularColor = new Color3(0.0, 0.0, 0.0)

var riderMouthMat = noa.rendering.makeStandardMaterial('speedpig_rider_mouth')
riderMouthMat.diffuseColor = new Color3(0.3, 0.1, 0.08)
riderMouthMat.ambientColor = new Color3(0.3, 0.1, 0.08)
riderMouthMat.emissiveColor = new Color3(0.04, 0.01, 0.01)
riderMouthMat.specularColor = new Color3(0.0, 0.0, 0.0)


// ============================================================
//   Speed Pig mesh builder (with rider on tail)
// ============================================================

var meshCounter = 0

function createSpeedPigMesh() {
    var id = meshCounter++

    // Root mesh
    var root = new Mesh('speedpig-root-' + id, scene)
    root.isVisible = false

    // --- Body (slightly bigger and more muscular than normal pig) ---
    var body = CreateBox('speedpig-body-' + id, { width: 0.55, height: 0.5, depth: 0.85 }, scene)
    body.material = spBodyMat
    body.parent = root
    body.position.y = 0.38
    body.position.z = 0

    // Speed streaks on the sides (racing stripes!)
    var streakL = CreateBox('speedpig-streakl-' + id, { width: 0.01, height: 0.12, depth: 0.5 }, scene)
    streakL.material = spStreakMat
    streakL.parent = root
    streakL.position.set(-0.28, 0.42, 0.0)

    var streakR = CreateBox('speedpig-streakr-' + id, { width: 0.01, height: 0.12, depth: 0.5 }, scene)
    streakR.material = spStreakMat
    streakR.parent = root
    streakR.position.set(0.28, 0.42, 0.0)

    // --- Head ---
    var head = CreateBox('speedpig-head-' + id, { width: 0.42, height: 0.40, depth: 0.40 }, scene)
    head.material = spHeadMat
    head.parent = root
    head.position.y = 0.44
    head.position.z = 0.54

    // --- Snout ---
    var snout = CreateBox('speedpig-snout-' + id, { width: 0.24, height: 0.18, depth: 0.12 }, scene)
    snout.material = spNoseMat
    snout.parent = root
    snout.position.y = 0.38
    snout.position.z = 0.78

    // --- Nostrils ---
    var nostrilL = CreateBox('speedpig-nostl-' + id, { width: 0.05, height: 0.05, depth: 0.02 }, scene)
    nostrilL.material = spEyeMat
    nostrilL.parent = root
    nostrilL.position.set(-0.06, 0.38, 0.85)

    var nostrilR = CreateBox('speedpig-nostr-' + id, { width: 0.05, height: 0.05, depth: 0.02 }, scene)
    nostrilR.material = spEyeMat
    nostrilR.parent = root
    nostrilR.position.set(0.06, 0.38, 0.85)

    // --- Eyes (wide open, panicked-looking) ---
    var eyeWhiteL = CreateBox('speedpig-ewl-' + id, { width: 0.12, height: 0.12, depth: 0.02 }, scene)
    eyeWhiteL.material = spEyeWhiteMat
    eyeWhiteL.parent = root
    eyeWhiteL.position.set(-0.12, 0.52, 0.74)

    var eyeWhiteR = CreateBox('speedpig-ewr-' + id, { width: 0.12, height: 0.12, depth: 0.02 }, scene)
    eyeWhiteR.material = spEyeWhiteMat
    eyeWhiteR.parent = root
    eyeWhiteR.position.set(0.12, 0.52, 0.74)

    var eyeL = CreateBox('speedpig-eyel-' + id, { width: 0.06, height: 0.06, depth: 0.02 }, scene)
    eyeL.material = spEyeMat
    eyeL.parent = root
    eyeL.position.set(-0.12, 0.52, 0.76)

    var eyeR = CreateBox('speedpig-eyer-' + id, { width: 0.06, height: 0.06, depth: 0.02 }, scene)
    eyeR.material = spEyeMat
    eyeR.parent = root
    eyeR.position.set(0.12, 0.52, 0.76)

    // --- Ears (flattened back from speed) ---
    var earL = CreateBox('speedpig-earl-' + id, { width: 0.1, height: 0.14, depth: 0.08 }, scene)
    earL.material = spNoseMat
    earL.parent = root
    earL.position.set(-0.24, 0.58, 0.40)
    earL.rotation.z = 0.4
    earL.rotation.x = -0.3  // swept back

    var earR = CreateBox('speedpig-earr-' + id, { width: 0.1, height: 0.14, depth: 0.08 }, scene)
    earR.material = spNoseMat
    earR.parent = root
    earR.position.set(0.24, 0.58, 0.40)
    earR.rotation.z = -0.4
    earR.rotation.x = -0.3  // swept back

    // --- Legs (stocky, powerful) ---
    var legFL = CreateBox('speedpig-lfl-' + id, { width: 0.16, height: 0.26, depth: 0.16 }, scene)
    legFL.material = spBodyMat
    legFL.parent = root
    legFL.position.set(-0.17, 0.12, 0.26)

    var legFR = CreateBox('speedpig-lfr-' + id, { width: 0.16, height: 0.26, depth: 0.16 }, scene)
    legFR.material = spBodyMat
    legFR.parent = root
    legFR.position.set(0.17, 0.12, 0.26)

    var legBL = CreateBox('speedpig-lbl-' + id, { width: 0.16, height: 0.26, depth: 0.16 }, scene)
    legBL.material = spBodyMat
    legBL.parent = root
    legBL.position.set(-0.17, 0.12, -0.26)

    var legBR = CreateBox('speedpig-lbr-' + id, { width: 0.16, height: 0.26, depth: 0.16 }, scene)
    legBR.material = spBodyMat
    legBR.parent = root
    legBR.position.set(0.17, 0.12, -0.26)

    // --- Tail (long and stretched — someone is holding on!) ---
    var tailPivot = new Mesh('speedpig-tailpivot-' + id, scene)
    tailPivot.isVisible = false
    tailPivot.parent = root
    tailPivot.position.set(0, 0.42, -0.44)

    var tail = CreateBox('speedpig-tail-' + id, { width: 0.06, height: 0.06, depth: 0.25 }, scene)
    tail.material = spTailMat
    tail.parent = tailPivot
    tail.position.z = -0.12

    // ========================================================
    //   THE RIDER — a little guy holding onto the tail!
    // ========================================================
    // The rider hangs off the tail pivot, so he swings with it

    var riderPivot = new Mesh('speedpig-riderpivot-' + id, scene)
    riderPivot.isVisible = false
    riderPivot.parent = tailPivot
    riderPivot.position.set(0, 0, -0.28)

    // Rider body/torso (tiny guy — about 0.5 scale of the pig)
    var riderBody = CreateBox('speedpig-rbody-' + id, { width: 0.2, height: 0.25, depth: 0.12 }, scene)
    riderBody.material = riderShirtMat
    riderBody.parent = riderPivot
    riderBody.position.y = 0.0
    riderBody.position.z = -0.06

    // Rider head
    var riderHead = CreateBox('speedpig-rhead-' + id, { width: 0.18, height: 0.18, depth: 0.18 }, scene)
    riderHead.material = riderSkinMat
    riderHead.parent = riderPivot
    riderHead.position.y = 0.20
    riderHead.position.z = -0.06

    // Rider hair
    var riderHair = CreateBox('speedpig-rhair-' + id, { width: 0.19, height: 0.06, depth: 0.19 }, scene)
    riderHair.material = riderHairMat
    riderHair.parent = riderPivot
    riderHair.position.y = 0.30
    riderHair.position.z = -0.06

    // Hair blowing back in the wind
    var riderHairBack = CreateBox('speedpig-rhairb-' + id, { width: 0.16, height: 0.10, depth: 0.12 }, scene)
    riderHairBack.material = riderHairMat
    riderHairBack.parent = riderPivot
    riderHairBack.position.y = 0.26
    riderHairBack.position.z = -0.18

    // Rider eyes (wide with terror)
    var riderEyeWL = CreateBox('speedpig-rewl-' + id, { width: 0.06, height: 0.07, depth: 0.02 }, scene)
    riderEyeWL.material = riderEyeWhiteMat
    riderEyeWL.parent = riderPivot
    riderEyeWL.position.set(-0.05, 0.22, 0.04)

    var riderEyeWR = CreateBox('speedpig-rewr-' + id, { width: 0.06, height: 0.07, depth: 0.02 }, scene)
    riderEyeWR.material = riderEyeWhiteMat
    riderEyeWR.parent = riderPivot
    riderEyeWR.position.set(0.05, 0.22, 0.04)

    var riderPupilL = CreateBox('speedpig-rpl-' + id, { width: 0.03, height: 0.04, depth: 0.02 }, scene)
    riderPupilL.material = spEyeMat
    riderPupilL.parent = riderPivot
    riderPupilL.position.set(-0.05, 0.22, 0.06)

    var riderPupilR = CreateBox('speedpig-rpr-' + id, { width: 0.03, height: 0.04, depth: 0.02 }, scene)
    riderPupilR.material = spEyeMat
    riderPupilR.parent = riderPivot
    riderPupilR.position.set(0.05, 0.22, 0.06)

    // Rider mouth (open, screaming!)
    var riderMouth = CreateBox('speedpig-rmouth-' + id, { width: 0.08, height: 0.06, depth: 0.02 }, scene)
    riderMouth.material = riderMouthMat
    riderMouth.parent = riderPivot
    riderMouth.position.set(0, 0.14, 0.04)

    // Rider arms (stretched forward, gripping the tail)
    var riderArmLPivot = new Mesh('speedpig-ralp-' + id, scene)
    riderArmLPivot.isVisible = false
    riderArmLPivot.parent = riderPivot
    riderArmLPivot.position.set(-0.13, 0.06, 0.0)

    var riderArmL = CreateBox('speedpig-ral-' + id, { width: 0.08, height: 0.22, depth: 0.08 }, scene)
    riderArmL.material = riderSkinMat
    riderArmL.parent = riderArmLPivot
    riderArmL.position.y = 0.11
    riderArmL.rotation.x = -1.2  // arms reaching forward toward tail

    var riderArmRPivot = new Mesh('speedpig-rarp-' + id, scene)
    riderArmRPivot.isVisible = false
    riderArmRPivot.parent = riderPivot
    riderArmRPivot.position.set(0.13, 0.06, 0.0)

    var riderArmR = CreateBox('speedpig-rar-' + id, { width: 0.08, height: 0.22, depth: 0.08 }, scene)
    riderArmR.material = riderSkinMat
    riderArmR.parent = riderArmRPivot
    riderArmR.position.y = 0.11
    riderArmR.rotation.x = -1.2  // arms reaching forward

    // Rider legs (dangling behind)
    var riderLegLPivot = new Mesh('speedpig-rllp-' + id, scene)
    riderLegLPivot.isVisible = false
    riderLegLPivot.parent = riderPivot
    riderLegLPivot.position.set(-0.06, -0.12, -0.06)

    var riderLegL = CreateBox('speedpig-rll-' + id, { width: 0.08, height: 0.22, depth: 0.08 }, scene)
    riderLegL.material = riderPantsMat
    riderLegL.parent = riderLegLPivot
    riderLegL.position.y = -0.11

    var riderLegRPivot = new Mesh('speedpig-rlrp-' + id, scene)
    riderLegRPivot.isVisible = false
    riderLegRPivot.parent = riderPivot
    riderLegRPivot.position.set(0.06, -0.12, -0.06)

    var riderLegR = CreateBox('speedpig-rlr-' + id, { width: 0.08, height: 0.22, depth: 0.08 }, scene)
    riderLegR.material = riderPantsMat
    riderLegR.parent = riderLegRPivot
    riderLegR.position.y = -0.11

    // Register ALL child meshes with noa
    registerCreatureMesh(root, [body], setCreatureShadows)

    return {
        root: root,
        body: body,
        head: head,
        legs: { fl: legFL, fr: legFR, bl: legBL, br: legBR },
        tail: tail,
        tailPivot: tailPivot,
        ears: { l: earL, r: earR },
        rider: {
            pivot: riderPivot,
            head: riderHead,
            body: riderBody,
            mouth: riderMouth,
            hair: riderHairBack,
            armLPivot: riderArmLPivot,
            armRPivot: riderArmRPivot,
            legLPivot: riderLegLPivot,
            legRPivot: riderLegRPivot,
        }
    }
}


// ============================================================
//   Speed Pig entity spawning
// ============================================================

var SP_WIDTH = 0.6
var SP_HEIGHT = 0.7
var NUM_SPEED_PIGS = 5
var SPAWN_RADIUS = 30

var speedPigEntities = []

function spawnSpeedPig(px, py, pz) {
    var mesh = createSpeedPigMesh()

    var eid = noa.entities.add(
        [px, py, pz],
        SP_WIDTH,
        SP_HEIGHT,
        mesh.root,
        [0, 0, 0],
        true,
        true
    )

    // FAST movement — these pigs are SPEED DEMONS
    noa.entities.addComponent(eid, noa.entities.names.movement, {
        maxSpeed: 7,          // ~3.5x faster than normal pigs!
        moveForce: 35,        // strong acceleration
        responsiveness: 12,
        runningFriction: 0,
        standingFriction: 2,
        jumpImpulse: 8,
        jumpForce: 8,
        jumpTime: 200,
        airJumps: 0,
    })

    noa.entities.addComponent(eid, noa.entities.names.collideTerrain)

    var entity = {
        eid: eid,
        mesh: mesh,
        walkPhase: Math.random() * Math.PI * 2,
        riderPhase: Math.random() * Math.PI * 2,
        aiTimer: 0,
        aiAction: 'sprint',   // these pigs SPRINT by default
        targetHeading: Math.random() * Math.PI * 2,
        turnTimer: 0,
    }
    speedPigEntities.push(entity)
    console.log('[worldcraft] Speed Pig spawned at', px.toFixed(1), py.toFixed(1), pz.toFixed(1), 'eid:', eid)
    return entity
}


// ============================================================
//   Delayed spawn (after terrain loads)
// ============================================================

function removeAllSpeedPigs() {
    for (var i = speedPigEntities.length - 1; i >= 0; i--) {
        noa.entities.deleteEntity(speedPigEntities[i].eid)
    }
    speedPigEntities.length = 0
    console.log('[worldcraft] All speed pigs removed')
}

function spawnAllSpeedPigs() {
    if (!isCreatureEnabled('speedpigs')) return
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var spawned = 0

    for (var attempt = 0; attempt < 100 && spawned < NUM_SPEED_PIGS; attempt++) {
        var angle = Math.random() * Math.PI * 2
        var dist = 10 + Math.random() * SPAWN_RADIUS
        var sx = Math.floor(playerPos[0] + Math.cos(angle) * dist)
        var sz = Math.floor(playerPos[2] + Math.sin(angle) * dist)
        var sy = getTerrainHeight(sx, sz, 40)

        if (sy > 10 && sy < 50) {
            spawnSpeedPig(sx + 0.5, sy + 0.5, sz + 0.5)
            spawned++
        }
    }

    console.log('[worldcraft] Spawned', spawned, 'speed pigs!')
}

registerCreature('speedpigs', 'Speed Pigs', {
    onEnable: function () { spawnAllSpeedPigs() },
    onDisable: function () { removeAllSpeedPigs() },
})

setTimeout(function () {
    spawnAllSpeedPigs()
}, 3800)  // stagger after other creatures


// ============================================================
//   Speed Pig AI — frantic sprinting behavior
// ============================================================

function updateSpeedPigAI(entity, dt) {
    entity.aiTimer -= dt
    entity.turnTimer -= dt

    if (entity.aiTimer <= 0) {
        // Speed pigs mostly sprint, occasionally pause to catch breath
        var roll = Math.random()
        if (roll < 0.75) {
            // SPRINT! Pick a direction and GO
            entity.aiAction = 'sprint'
            entity.targetHeading = Math.random() * Math.PI * 2
            entity.aiTimer = 2000 + Math.random() * 4000
        } else if (roll < 0.90) {
            // Brief pause — pig is panting
            entity.aiAction = 'idle'
            entity.aiTimer = 500 + Math.random() * 1000  // very short idle
        } else {
            // PANIC SPRINT — even faster direction changes
            entity.aiAction = 'panic'
            entity.targetHeading = Math.random() * Math.PI * 2
            entity.aiTimer = 1000 + Math.random() * 2000
        }
    }

    // Occasionally swerve while running (chaotic movement)
    if (entity.turnTimer <= 0 && (entity.aiAction === 'sprint' || entity.aiAction === 'panic')) {
        entity.targetHeading += (Math.random() - 0.5) * 1.2
        entity.turnTimer = 300 + Math.random() * 600
    }

    var moveState = noa.entities.getMovement(entity.eid)
    if (!moveState) return

    if (entity.aiAction === 'sprint') {
        moveState.heading = entity.targetHeading
        moveState.running = true

        // Jump over obstacles
        var physState = noa.entities.getPhysics(entity.eid)
        if (physState && physState.body) {
            var vel = physState.body.velocity
            var speed = Math.sqrt(vel[0] * vel[0] + vel[2] * vel[2])
            if (speed < 1.0 && Math.random() < 0.15) {
                moveState.jumping = true
            } else {
                moveState.jumping = false
            }
        }
    } else if (entity.aiAction === 'panic') {
        moveState.heading = entity.targetHeading
        moveState.running = true
        // Extra frantic jumping
        if (Math.random() < 0.08) {
            moveState.jumping = true
        } else {
            moveState.jumping = false
        }
    } else {
        moveState.running = false
        moveState.jumping = false
    }
}


// ============================================================
//   Animation — pig legs + rider flailing
// ============================================================

var LEG_SPEED = 18          // super fast leg animation
var LEG_ANGLE = 0.7         // big leg swings
var RIDER_SWING_SPEED = 12  // how fast the rider flails

function animateSpeedPig(entity, dt) {
    var moveState = noa.entities.getMovement(entity.eid)
    if (!moveState) return

    var mesh = entity.mesh
    var legs = mesh.legs
    var rider = mesh.rider

    if (moveState.running) {
        // === PIG LEGS (super fast) ===
        entity.walkPhase += LEG_SPEED * (dt / 1000)
        var swing = Math.sin(entity.walkPhase) * LEG_ANGLE

        legs.fl.rotation.x = swing
        legs.br.rotation.x = swing
        legs.fr.rotation.x = -swing
        legs.bl.rotation.x = -swing

        // Head bobs frantically
        mesh.head.position.y = 0.44 + Math.sin(entity.walkPhase * 2) * 0.04

        // Ears flap from wind
        mesh.ears.l.rotation.x = -0.3 + Math.sin(entity.walkPhase * 1.5) * 0.2
        mesh.ears.r.rotation.x = -0.3 + Math.sin(entity.walkPhase * 1.5 + 0.5) * 0.2

        // Face the direction of movement
        mesh.root.rotation.y = moveState.heading

        // === TAIL (swings wildly with rider weight) ===
        mesh.tailPivot.rotation.x = Math.sin(entity.walkPhase * 0.8) * 0.3 - 0.15
        mesh.tailPivot.rotation.y = Math.sin(entity.walkPhase * 1.3) * 0.4

        // === RIDER ANIMATION (flailing in terror!) ===
        entity.riderPhase += RIDER_SWING_SPEED * (dt / 1000)

        // Rider swings side to side on the tail
        rider.pivot.rotation.z = Math.sin(entity.riderPhase * 0.7) * 0.4
        // Rider bounces up and down
        rider.pivot.position.y = Math.sin(entity.riderPhase * 1.5) * 0.06

        // Rider legs kick wildly
        rider.legLPivot.rotation.x = Math.sin(entity.riderPhase * 1.2) * 0.8
        rider.legRPivot.rotation.x = Math.sin(entity.riderPhase * 1.2 + Math.PI) * 0.8

        // Rider arms shake (gripping for dear life, slight wiggle)
        rider.armLPivot.rotation.z = Math.sin(entity.riderPhase * 2.0) * 0.25
        rider.armRPivot.rotation.z = Math.sin(entity.riderPhase * 2.0 + 1.0) * 0.25

        // Rider head looks around in panic
        rider.head.rotation.y = Math.sin(entity.riderPhase * 0.9) * 0.3
        rider.head.rotation.z = Math.sin(entity.riderPhase * 1.1) * 0.15

        // Hair blows back harder when moving
        rider.hair.position.z = -0.18 - Math.abs(Math.sin(entity.riderPhase * 0.5)) * 0.06

        // Mouth opens wider when bouncing (screaming!)
        var mouthScale = 1.0 + Math.abs(Math.sin(entity.riderPhase * 1.8)) * 0.5
        rider.mouth.scaling.y = mouthScale

    } else {
        // === IDLE (pig catching its breath) ===

        // Legs settle
        var decay85 = decay(0.85, dt)
        legs.fl.rotation.x *= decay85
        legs.fr.rotation.x *= decay85
        legs.bl.rotation.x *= decay85
        legs.br.rotation.x *= decay85

        // Slow breathing motion on body
        entity.walkPhase += 2 * (dt / 1000)

        // Tail droops a bit
        var decay90 = decay(0.9, dt)
        var smooth10 = smooth(0.1, dt)
        mesh.tailPivot.rotation.x = mesh.tailPivot.rotation.x * decay90 + 0.1 * smooth10
        mesh.tailPivot.rotation.y *= decay90

        // Rider settles but still looks nervous
        entity.riderPhase += 3 * (dt / 1000)
        rider.pivot.rotation.z = rider.pivot.rotation.z * decay90 + Math.sin(entity.riderPhase) * 0.05
        rider.legLPivot.rotation.x *= decay90
        rider.legRPivot.rotation.x *= decay90
        var decay92 = decay(0.92, dt)
        rider.armLPivot.rotation.z *= decay92
        rider.armRPivot.rotation.z *= decay92
        rider.head.rotation.y = Math.sin(entity.riderPhase * 0.5) * 0.15  // nervously looking around

        // Mouth relaxes
        var mouthSmooth = smooth(0.1, dt)
        rider.mouth.scaling.y = rider.mouth.scaling.y * (1 - mouthSmooth) + 1.0 * mouthSmooth
    }
}


// ============================================================
//   Main tick & render hooks
// ============================================================

noa.on('tick', function (dt) {
    for (var i = speedPigEntities.length - 1; i >= 0; i--) {
        var entity = speedPigEntities[i]

        var posData = noa.entities.getPositionData(entity.eid)
        if (!posData) {
            speedPigEntities.splice(i, 1)
            continue
        }

        // Remove if fell into void
        if (posData.position[1] < -50) {
            noa.entities.deleteEntity(entity.eid)
            speedPigEntities.splice(i, 1)
            continue
        }

        updateSpeedPigAI(entity, dt)
    }
})

noa.on('beforeRender', function (dt) {
    for (var i = 0; i < speedPigEntities.length; i++) {
        animateSpeedPig(speedPigEntities[i], dt)
    }
})

console.log('[worldcraft] Speed Pig module loaded! (with tail riders)')
