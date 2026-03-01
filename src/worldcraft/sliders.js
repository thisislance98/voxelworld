
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setCreatureShadows } from './shadows'
import { blockIDs } from './registration'
import { decay, getTerrainHeight, registerCreatureMesh } from './utils'
import { registerCreature, isCreatureEnabled } from './settings'


/*
 *
 *      Slipping Sliders — humanoid creatures that slide on their stomachs
 *
 *      They look like humans but lie face-down and glide across the surface.
 *      Wherever they slide, the ground turns pink.
 *      Built from Babylon.js box meshes (human body parts oriented prone).
 *
 */


// ============================================================
//   Slider materials — human skin/clothing tones
// ============================================================

var scene = noa.rendering.getScene()

// Skin (face, arms, hands)
var sliderSkinMat = noa.rendering.makeStandardMaterial('slider_skin')
sliderSkinMat.diffuseColor = new Color3(0.72, 0.55, 0.44)
sliderSkinMat.ambientColor = new Color3(0.72, 0.55, 0.44)
sliderSkinMat.emissiveColor = new Color3(0.09, 0.07, 0.05)
sliderSkinMat.specularColor = new Color3(0.08, 0.08, 0.08)

// Shirt (bright green — easy to spot sliding around)
var sliderShirtMat = noa.rendering.makeStandardMaterial('slider_shirt')
sliderShirtMat.diffuseColor = new Color3(0.25, 0.72, 0.35)
sliderShirtMat.ambientColor = new Color3(0.25, 0.72, 0.35)
sliderShirtMat.emissiveColor = new Color3(0.03, 0.09, 0.04)
sliderShirtMat.specularColor = new Color3(0.06, 0.06, 0.06)

// Pants (brown)
var sliderPantsMat = noa.rendering.makeStandardMaterial('slider_pants')
sliderPantsMat.diffuseColor = new Color3(0.42, 0.28, 0.18)
sliderPantsMat.ambientColor = new Color3(0.42, 0.28, 0.18)
sliderPantsMat.emissiveColor = new Color3(0.05, 0.03, 0.02)
sliderPantsMat.specularColor = new Color3(0.06, 0.06, 0.06)

// Hair (dark)
var sliderHairMat = noa.rendering.makeStandardMaterial('slider_hair')
sliderHairMat.diffuseColor = new Color3(0.18, 0.12, 0.06)
sliderHairMat.ambientColor = new Color3(0.18, 0.12, 0.06)
sliderHairMat.emissiveColor = new Color3(0.02, 0.01, 0.01)
sliderHairMat.specularColor = new Color3(0.05, 0.05, 0.05)

// Shoes (dark gray)
var sliderShoeMat = noa.rendering.makeStandardMaterial('slider_shoes')
sliderShoeMat.diffuseColor = new Color3(0.2, 0.2, 0.2)
sliderShoeMat.ambientColor = new Color3(0.2, 0.2, 0.2)
sliderShoeMat.emissiveColor = new Color3(0.02, 0.02, 0.02)
sliderShoeMat.specularColor = new Color3(0.05, 0.05, 0.05)

// Eyes
var sliderEyeWhiteMat = noa.rendering.makeStandardMaterial('slider_eye_white')
sliderEyeWhiteMat.diffuseColor = new Color3(0.92, 0.92, 0.92)
sliderEyeWhiteMat.ambientColor = new Color3(0.92, 0.92, 0.92)
sliderEyeWhiteMat.emissiveColor = new Color3(0.12, 0.12, 0.12)
sliderEyeWhiteMat.specularColor = new Color3(0.05, 0.05, 0.05)

var sliderPupilMat = noa.rendering.makeStandardMaterial('slider_pupil')
sliderPupilMat.diffuseColor = new Color3(0.10, 0.08, 0.06)
sliderPupilMat.ambientColor = new Color3(0.10, 0.08, 0.06)
sliderPupilMat.emissiveColor = new Color3(0.01, 0.01, 0.01)
sliderPupilMat.specularColor = new Color3(0.0, 0.0, 0.0)

// Mouth
var sliderMouthMat = noa.rendering.makeStandardMaterial('slider_mouth')
sliderMouthMat.diffuseColor = new Color3(0.30, 0.15, 0.12)
sliderMouthMat.ambientColor = new Color3(0.30, 0.15, 0.12)
sliderMouthMat.emissiveColor = new Color3(0.04, 0.02, 0.01)
sliderMouthMat.specularColor = new Color3(0.0, 0.0, 0.0)


// ============================================================
//   Slider mesh builder — humanoid lying prone (face-down)
// ============================================================

// Unique mesh ID counter to avoid name collisions between instances
var _meshID = 0

function createSliderMesh() {
    var id = _meshID++
    var root = new Mesh('slider-root-' + id, scene)
    root.isVisible = false

    // The whole humanoid is built inside a "body pivot" that's rotated
    // ~90 degrees on X so the character lies face-down on their belly.
    // The pivot's Y is positioned so the belly sits near ground level.
    var bodyPivot = new Mesh('slider-bodypivot-' + id, scene)
    bodyPivot.isVisible = false
    bodyPivot.parent = root
    bodyPivot.position.y = 0.18          // lift so belly hovers just above ground
    bodyPivot.rotation.x = Math.PI / 2   // lie face-down

    // Scale for humanoid proportions (~1.0 unit tall standing)
    var S = 0.35

    // --- Head ---
    var head = CreateBox('slider-head-' + id, {
        width: 0.5 * S, height: 0.5 * S, depth: 0.5 * S
    }, scene)
    head.material = sliderSkinMat
    head.parent = bodyPivot
    head.position.y = 1.55 * S  // top of body

    // Hair on top of head
    var hairTop = CreateBox('slider-hair-' + id, {
        width: 0.52 * S, height: 0.12 * S, depth: 0.52 * S
    }, scene)
    hairTop.material = sliderHairMat
    hairTop.parent = bodyPivot
    hairTop.position.y = 1.82 * S

    // Hair back
    var hairBack = CreateBox('slider-hairback-' + id, {
        width: 0.52 * S, height: 0.45 * S, depth: 0.1 * S
    }, scene)
    hairBack.material = sliderHairMat
    hairBack.parent = bodyPivot
    hairBack.position.y = 1.55 * S
    hairBack.position.z = 0.24 * S

    // --- Eyes (on the front/bottom of the face when prone) ---
    var eyeWhiteL = CreateBox('slider-eyew-l-' + id, {
        width: 0.08 * S, height: 0.08 * S, depth: 0.02 * S
    }, scene)
    eyeWhiteL.material = sliderEyeWhiteMat
    eyeWhiteL.parent = bodyPivot
    eyeWhiteL.position.set(-0.10 * S, 1.58 * S, -0.26 * S)

    var eyeWhiteR = CreateBox('slider-eyew-r-' + id, {
        width: 0.08 * S, height: 0.08 * S, depth: 0.02 * S
    }, scene)
    eyeWhiteR.material = sliderEyeWhiteMat
    eyeWhiteR.parent = bodyPivot
    eyeWhiteR.position.set(0.10 * S, 1.58 * S, -0.26 * S)

    var pupilL = CreateBox('slider-pupil-l-' + id, {
        width: 0.05 * S, height: 0.05 * S, depth: 0.02 * S
    }, scene)
    pupilL.material = sliderPupilMat
    pupilL.parent = bodyPivot
    pupilL.position.set(-0.10 * S, 1.57 * S, -0.28 * S)

    var pupilR = CreateBox('slider-pupil-r-' + id, {
        width: 0.05 * S, height: 0.05 * S, depth: 0.02 * S
    }, scene)
    pupilR.material = sliderPupilMat
    pupilR.parent = bodyPivot
    pupilR.position.set(0.10 * S, 1.57 * S, -0.28 * S)

    // --- Mouth (happy sliding grin) ---
    var mouth = CreateBox('slider-mouth-' + id, {
        width: 0.16 * S, height: 0.04 * S, depth: 0.02 * S
    }, scene)
    mouth.material = sliderMouthMat
    mouth.parent = bodyPivot
    mouth.position.set(0, 1.42 * S, -0.26 * S)

    // --- Torso ---
    var torso = CreateBox('slider-torso-' + id, {
        width: 0.5 * S, height: 0.75 * S, depth: 0.25 * S
    }, scene)
    torso.material = sliderShirtMat
    torso.parent = bodyPivot
    torso.position.y = 0.95 * S

    // --- Arms (spread out to sides, like a belly-slider pose) ---
    // Left arm pivot at shoulder
    var armLPivot = new Mesh('slider-arml-pivot-' + id, scene)
    armLPivot.isVisible = false
    armLPivot.parent = bodyPivot
    armLPivot.position.set(-0.375 * S, 1.2 * S, 0)

    var armL = CreateBox('slider-arm-l-' + id, {
        width: 0.22 * S, height: 0.65 * S, depth: 0.22 * S
    }, scene)
    armL.material = sliderSkinMat
    armL.parent = armLPivot
    armL.position.y = -0.32 * S

    // Left sleeve
    var sleeveL = CreateBox('slider-sleeve-l-' + id, {
        width: 0.24 * S, height: 0.32 * S, depth: 0.24 * S
    }, scene)
    sleeveL.material = sliderShirtMat
    sleeveL.parent = armLPivot
    sleeveL.position.y = -0.15 * S

    // Right arm pivot at shoulder
    var armRPivot = new Mesh('slider-armr-pivot-' + id, scene)
    armRPivot.isVisible = false
    armRPivot.parent = bodyPivot
    armRPivot.position.set(0.375 * S, 1.2 * S, 0)

    var armR = CreateBox('slider-arm-r-' + id, {
        width: 0.22 * S, height: 0.65 * S, depth: 0.22 * S
    }, scene)
    armR.material = sliderSkinMat
    armR.parent = armRPivot
    armR.position.y = -0.32 * S

    // Right sleeve
    var sleeveR = CreateBox('slider-sleeve-r-' + id, {
        width: 0.24 * S, height: 0.32 * S, depth: 0.24 * S
    }, scene)
    sleeveR.material = sliderShirtMat
    sleeveR.parent = armRPivot
    sleeveR.position.y = -0.15 * S

    // --- Legs (trailing behind when prone) ---
    // Left leg pivot at hip
    var legLPivot = new Mesh('slider-legl-pivot-' + id, scene)
    legLPivot.isVisible = false
    legLPivot.parent = bodyPivot
    legLPivot.position.set(-0.13 * S, 0.56 * S, 0)

    var legL = CreateBox('slider-leg-l-' + id, {
        width: 0.24 * S, height: 0.55 * S, depth: 0.24 * S
    }, scene)
    legL.material = sliderPantsMat
    legL.parent = legLPivot
    legL.position.y = -0.28 * S

    var shoeL = CreateBox('slider-shoe-l-' + id, {
        width: 0.25 * S, height: 0.10 * S, depth: 0.28 * S
    }, scene)
    shoeL.material = sliderShoeMat
    shoeL.parent = legLPivot
    shoeL.position.y = -0.52 * S
    shoeL.position.z = -0.02 * S

    // Right leg pivot at hip
    var legRPivot = new Mesh('slider-legr-pivot-' + id, scene)
    legRPivot.isVisible = false
    legRPivot.parent = bodyPivot
    legRPivot.position.set(0.13 * S, 0.56 * S, 0)

    var legR = CreateBox('slider-leg-r-' + id, {
        width: 0.24 * S, height: 0.55 * S, depth: 0.24 * S
    }, scene)
    legR.material = sliderPantsMat
    legR.parent = legRPivot
    legR.position.y = -0.28 * S

    var shoeR = CreateBox('slider-shoe-r-' + id, {
        width: 0.25 * S, height: 0.10 * S, depth: 0.28 * S
    }, scene)
    shoeR.material = sliderShoeMat
    shoeR.parent = legRPivot
    shoeR.position.y = -0.52 * S
    shoeR.position.z = -0.02 * S

    // Arms start slightly spread out (belly-slide pose)
    armLPivot.rotation.z = 0.4    // arms out to sides
    armRPivot.rotation.z = -0.4

    // Register all child meshes with noa renderer and shadows
    registerCreatureMesh(root, [body], setCreatureShadows)

    return {
        root: root,
        bodyPivot: bodyPivot,
        head: head,
        armLPivot: armLPivot,
        armRPivot: armRPivot,
        legLPivot: legLPivot,
        legRPivot: legRPivot,
        torso: torso,
    }
}


// ============================================================
//   Slider entity spawning
// ============================================================

var SLIDER_WIDTH = 0.55
var SLIDER_HEIGHT = 0.40   // short collision box — they're lying flat!
var NUM_SLIDERS = 6
var SPAWN_RADIUS = 25

var sliderEntities = []

function spawnSlider(px, py, pz) {
    var mesh = createSliderMesh()

    var eid = noa.entities.add(
        [px, py, pz],
        SLIDER_WIDTH,
        SLIDER_HEIGHT,
        mesh.root,
        [0, 0, 0],
        true,
        true
    )

    // Movement — sliders are fast but low friction (they slide!)
    noa.entities.addComponent(eid, noa.entities.names.movement, {
        maxSpeed: 3,
        moveForce: 15,
        responsiveness: 6,
        runningFriction: 0,
        standingFriction: 0.5,   // very low — they keep sliding!
        jumpImpulse: 5,
        jumpForce: 5,
        jumpTime: 200,
        airJumps: 0,
    })

    noa.entities.addComponent(eid, noa.entities.names.collideTerrain)

    var slider = {
        eid: eid,
        mesh: mesh,
        walkPhase: Math.random() * Math.PI * 2,
        aiTimer: 0,
        aiAction: 'slide',     // 'slide' or 'idle' — they mostly slide!
        targetHeading: Math.random() * Math.PI * 2,
        slideWobble: 0,        // oscillation for body wobble
        lastPaintX: -9999,     // track last painted position to avoid redundant sets
        lastPaintZ: -9999,
        totalPainted: 0,       // how many blocks this slider has painted
    }
    sliderEntities.push(slider)
    console.log('[worldcraft] Slider spawned at', px.toFixed(1), py.toFixed(1), pz.toFixed(1), 'eid:', eid)
    return slider
}


// ============================================================
//   Initial slider spawn (delayed for terrain)
// ============================================================

function removeAllSliders() {
    for (var i = sliderEntities.length - 1; i >= 0; i--) {
        noa.entities.deleteEntity(sliderEntities[i].eid)
    }
    sliderEntities.length = 0
    console.log('[worldcraft] All sliders removed')
}

function spawnAllSliders() {
    if (!isCreatureEnabled('sliders')) return
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var spawned = 0

    for (var attempt = 0; attempt < 100 && spawned < NUM_SLIDERS; attempt++) {
        var angle = Math.random() * Math.PI * 2
        var dist = 8 + Math.random() * SPAWN_RADIUS
        var sx = Math.floor(playerPos[0] + Math.cos(angle) * dist)
        var sz = Math.floor(playerPos[2] + Math.sin(angle) * dist)
        var sy = getTerrainHeight(sx, sz, 40)

        if (sy > 10 && sy < 50) {
            spawnSlider(sx + 0.5, sy + 0.5, sz + 0.5)
            spawned++
        }
    }

    console.log('[worldcraft] Spawned', spawned, 'sliders')
}

registerCreature('sliders', 'Sliders', {
    onEnable: function () { spawnAllSliders() },
    onDisable: function () { removeAllSliders() },
})

setTimeout(function () {
    spawnAllSliders()
}, 3500)


// ============================================================
//   Paint the ground pink — the slider's signature move
// ============================================================

function paintGroundPink(slider) {
    var posData = noa.entities.getPositionData(slider.eid)
    if (!posData) return

    var pos = posData.position
    var bx = Math.floor(pos[0])
    var bz = Math.floor(pos[2])

    // Only paint if we've moved to a new block position
    if (bx === slider.lastPaintX && bz === slider.lastPaintZ) return

    slider.lastPaintX = bx
    slider.lastPaintZ = bz

    // Find the surface block below the slider's feet
    var by = Math.floor(pos[1]) - 1

    var blockBelow = noa.getBlock(bx, by, bz)

    // Only paint solid, non-water, non-pink blocks
    if (blockBelow !== 0 && blockBelow !== 4 && blockBelow !== blockIDs.pink) {
        noa.setBlock(blockIDs.pink, bx, by, bz)
        slider.totalPainted++

        if (slider.totalPainted % 20 === 0) {
            console.log('[worldcraft] Slider', slider.eid, 'has painted', slider.totalPainted, 'blocks pink!')
        }
    }
}


// ============================================================
//   Slider AI — mostly sliding, occasionally pausing
// ============================================================

function updateSliderAI(slider, dt) {
    slider.aiTimer -= dt

    if (slider.aiTimer <= 0) {
        var rand = Math.random()

        if (rand < 0.70) {
            // SLIDE — they love to slide!
            slider.aiAction = 'slide'
            slider.targetHeading = Math.random() * Math.PI * 2
            slider.aiTimer = 2000 + Math.random() * 4000
        } else {
            // Brief pause — catch their breath
            slider.aiAction = 'idle'
            slider.aiTimer = 500 + Math.random() * 1500
        }
    }

    var moveState = noa.entities.getMovement(slider.eid)
    if (!moveState) return

    if (slider.aiAction === 'slide') {
        moveState.heading = slider.targetHeading
        moveState.running = true

        // Paint the ground pink while sliding
        paintGroundPink(slider)

        // Jump if stuck
        var physState = noa.entities.getPhysics(slider.eid)
        if (physState && physState.body) {
            var vel = physState.body.velocity
            var speed = Math.sqrt(vel[0] * vel[0] + vel[2] * vel[2])
            if (speed < 0.25 && Math.random() < 0.06) {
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
//   Animation — sliding wobble, arm paddling, leg drag
// ============================================================

function animateSlider(slider, dt) {
    var moveState = noa.entities.getMovement(slider.eid)
    if (!moveState) return

    var mesh = slider.mesh

    if (slider.aiAction === 'slide' && moveState.running) {
        slider.slideWobble += 6 * (dt / 1000)

        // Body sways side-to-side while sliding
        mesh.bodyPivot.rotation.z = Math.sin(slider.slideWobble) * 0.08

        // Arms paddle in alternating swimming motion
        var armSwing = Math.sin(slider.slideWobble * 2) * 0.4
        mesh.armLPivot.rotation.x = armSwing
        mesh.armRPivot.rotation.x = -armSwing
        // Keep arms spread out to sides
        mesh.armLPivot.rotation.z = 0.4 + Math.sin(slider.slideWobble) * 0.1
        mesh.armRPivot.rotation.z = -0.4 - Math.sin(slider.slideWobble) * 0.1

        // Legs trail behind with gentle kick
        var legKick = Math.sin(slider.slideWobble * 1.5) * 0.15
        mesh.legLPivot.rotation.x = legKick
        mesh.legRPivot.rotation.x = -legKick

        // Head bobs slightly
        mesh.head.position.y = 0.35 * 1.55 + Math.sin(slider.slideWobble * 2) * 0.01

        // Face movement direction
        mesh.root.rotation.y = moveState.heading
    } else {
        // Idle — settle down, gentle breathing
        slider.slideWobble += 1.5 * (dt / 1000)

        // Gentle body sway (breathing)
        var decay92 = decay(0.92, dt)
        mesh.bodyPivot.rotation.z *= decay92
        mesh.bodyPivot.rotation.z += Math.sin(slider.slideWobble * 2) * 0.005

        // Arms relax to resting position
        var decay88 = decay(0.88, dt)
        mesh.armLPivot.rotation.x *= decay88
        mesh.armRPivot.rotation.x *= decay88
        mesh.armLPivot.rotation.z = 0.4 + Math.sin(slider.slideWobble) * 0.03
        mesh.armRPivot.rotation.z = -0.4 - Math.sin(slider.slideWobble) * 0.03

        // Legs settle
        mesh.legLPivot.rotation.x *= decay88
        mesh.legRPivot.rotation.x *= decay88
    }
}


// ============================================================
//   Main tick & render hooks
// ============================================================

noa.on('tick', function (dt) {
    for (var i = sliderEntities.length - 1; i >= 0; i--) {
        var slider = sliderEntities[i]

        var posData = noa.entities.getPositionData(slider.eid)
        if (!posData) {
            sliderEntities.splice(i, 1)
            continue
        }

        // Remove sliders that fell into void
        if (posData.position[1] < -50) {
            noa.entities.deleteEntity(slider.eid)
            sliderEntities.splice(i, 1)
            continue
        }

        updateSliderAI(slider, dt)
    }
})

noa.on('beforeRender', function (dt) {
    for (var i = 0; i < sliderEntities.length; i++) {
        animateSlider(sliderEntities[i], dt)
    }
})

console.log('[worldcraft] Slipping Sliders module loaded!')
