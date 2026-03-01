
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setMeshShadows } from './shadows'


/*
 *
 *      Minecraft-style Player Character
 *
 *      A Steve-like character built from Babylon.js box meshes:
 *      head, body, left/right arms, left/right legs.
 *      Arms and legs swing when walking.
 *      Rotates to face camera heading direction.
 *      Fades out in first-person (zoom < 1.5).
 *
 */

var scene = noa.rendering.getScene()

// ============================================================
//   Skin-like materials (muted Minecraft Steve palette)
// ============================================================

// Skin color (face/arms) — warm but muted
var skinMat = noa.rendering.makeStandardMaterial('steve_skin')
skinMat.diffuseColor = new Color3(0.56, 0.43, 0.33)
skinMat.ambientColor = new Color3(0.56, 0.43, 0.33)
skinMat.emissiveColor = new Color3(0.08, 0.06, 0.04)
skinMat.specularColor = new Color3(0.05, 0.05, 0.05)

// Shirt (teal/cyan) — muted, not neon
var shirtMat = noa.rendering.makeStandardMaterial('steve_shirt')
shirtMat.diffuseColor = new Color3(0.18, 0.52, 0.52)
shirtMat.ambientColor = new Color3(0.18, 0.52, 0.52)
shirtMat.emissiveColor = new Color3(0.03, 0.08, 0.08)
shirtMat.specularColor = new Color3(0.05, 0.05, 0.05)

// Pants (dark blue/indigo) — muted
var pantsMat = noa.rendering.makeStandardMaterial('steve_pants')
pantsMat.diffuseColor = new Color3(0.18, 0.18, 0.42)
pantsMat.ambientColor = new Color3(0.18, 0.18, 0.42)
pantsMat.emissiveColor = new Color3(0.03, 0.03, 0.06)
pantsMat.specularColor = new Color3(0.05, 0.05, 0.05)

// Hair (dark brown)
var hairMat = noa.rendering.makeStandardMaterial('steve_hair')
hairMat.diffuseColor = new Color3(0.22, 0.15, 0.08)
hairMat.ambientColor = new Color3(0.22, 0.15, 0.08)
hairMat.emissiveColor = new Color3(0.03, 0.02, 0.01)
hairMat.specularColor = new Color3(0.05, 0.05, 0.05)

// Shoes (dark gray)
var shoesMat = noa.rendering.makeStandardMaterial('steve_shoes')
shoesMat.diffuseColor = new Color3(0.22, 0.22, 0.22)
shoesMat.ambientColor = new Color3(0.22, 0.22, 0.22)
shoesMat.emissiveColor = new Color3(0.03, 0.03, 0.03)
shoesMat.specularColor = new Color3(0.05, 0.05, 0.05)

// Eyes (white + dark pupils)
var eyeWhiteMat = noa.rendering.makeStandardMaterial('steve_eye_white')
eyeWhiteMat.diffuseColor = new Color3(0.9, 0.9, 0.9)
eyeWhiteMat.ambientColor = new Color3(0.9, 0.9, 0.9)
eyeWhiteMat.emissiveColor = new Color3(0.10, 0.10, 0.10)
eyeWhiteMat.specularColor = new Color3(0.0, 0.0, 0.0)

var pupilMat = noa.rendering.makeStandardMaterial('steve_pupil')
pupilMat.diffuseColor = new Color3(0.12, 0.06, 0.4)
pupilMat.ambientColor = new Color3(0.12, 0.06, 0.4)
pupilMat.emissiveColor = new Color3(0.02, 0.01, 0.05)
pupilMat.specularColor = new Color3(0.0, 0.0, 0.0)

var mouthMat = noa.rendering.makeStandardMaterial('steve_mouth')
mouthMat.diffuseColor = new Color3(0.28, 0.14, 0.10)
mouthMat.ambientColor = new Color3(0.28, 0.14, 0.10)
mouthMat.emissiveColor = new Color3(0.04, 0.02, 0.01)
mouthMat.specularColor = new Color3(0.0, 0.0, 0.0)


// ============================================================
//   Build the Minecraft character mesh
// ============================================================

// Minecraft Steve proportions (in blocks: 1 block = ~1 unit)
// Total height is ~1.8 blocks, we scale to match playerHeight
// Head: 8x8x8 px = 0.5 units
// Body: 8x12x4 px = 0.5w x 0.75h x 0.25d
// Arm:  4x12x4 px = 0.25w x 0.75h x 0.25d
// Leg:  4x12x4 px = 0.25w x 0.75h x 0.25d

// get the player entity's ID and dimensions
var eid = noa.playerEntity
var dat = noa.entities.getPositionData(eid)
var w = dat.width    // ~0.6
var h = dat.height   // ~1.4

// Scale factor: map Minecraft's 32-pixel height to our player height
var S = h / 2.0   // scale factor so full character ~= playerHeight

// root mesh (invisible parent — noa positions this)
var root = new Mesh('player-root', scene)
root.isVisible = false

// --- Head ---
var head = CreateBox('player-head', {
    width: 0.5 * S, height: 0.5 * S, depth: 0.5 * S
}, scene)
head.material = skinMat
head.parent = root
head.position.y = 1.5 * S   // on top of body

// --- Hair (top + back + sides of head, slightly larger) ---
var hairTop = CreateBox('player-hair-top', {
    width: 0.52 * S, height: 0.12 * S, depth: 0.52 * S
}, scene)
hairTop.material = hairMat
hairTop.parent = root
hairTop.position.y = 1.78 * S

var hairBack = CreateBox('player-hair-back', {
    width: 0.52 * S, height: 0.5 * S, depth: 0.1 * S
}, scene)
hairBack.material = hairMat
hairBack.parent = root
hairBack.position.y = 1.5 * S
hairBack.position.z = -0.26 * S

var hairLeft = CreateBox('player-hair-side-l', {
    width: 0.08 * S, height: 0.3 * S, depth: 0.52 * S
}, scene)
hairLeft.material = hairMat
hairLeft.parent = root
hairLeft.position.set(-0.26 * S, 1.6 * S, 0)

var hairRight = CreateBox('player-hair-side-r', {
    width: 0.08 * S, height: 0.3 * S, depth: 0.52 * S
}, scene)
hairRight.material = hairMat
hairRight.parent = root
hairRight.position.set(0.26 * S, 1.6 * S, 0)

// --- Eyes ---
var eyeL = CreateBox('player-eye-l', {
    width: 0.08 * S, height: 0.08 * S, depth: 0.02 * S
}, scene)
eyeL.material = eyeWhiteMat
eyeL.parent = root
eyeL.position.set(-0.1 * S, 1.54 * S, 0.26 * S)

var eyeR = CreateBox('player-eye-r', {
    width: 0.08 * S, height: 0.08 * S, depth: 0.02 * S
}, scene)
eyeR.material = eyeWhiteMat
eyeR.parent = root
eyeR.position.set(0.1 * S, 1.54 * S, 0.26 * S)

// --- Pupils ---
var pupilL = CreateBox('player-pupil-l', {
    width: 0.04 * S, height: 0.06 * S, depth: 0.02 * S
}, scene)
pupilL.material = pupilMat
pupilL.parent = root
pupilL.position.set(-0.09 * S, 1.53 * S, 0.28 * S)

var pupilR = CreateBox('player-pupil-r', {
    width: 0.04 * S, height: 0.06 * S, depth: 0.02 * S
}, scene)
pupilR.material = pupilMat
pupilR.parent = root
pupilR.position.set(0.11 * S, 1.53 * S, 0.28 * S)

// --- Mouth ---
var mouth = CreateBox('player-mouth', {
    width: 0.14 * S, height: 0.04 * S, depth: 0.02 * S
}, scene)
mouth.material = mouthMat
mouth.parent = root
mouth.position.set(0, 1.38 * S, 0.26 * S)

// --- Nose ---
var nose = CreateBox('player-nose', {
    width: 0.06 * S, height: 0.06 * S, depth: 0.04 * S
}, scene)
nose.material = skinMat
nose.parent = root
nose.position.set(0, 1.46 * S, 0.27 * S)

// --- Body / Torso ---
var body = CreateBox('player-body', {
    width: 0.5 * S, height: 0.75 * S, depth: 0.25 * S
}, scene)
body.material = shirtMat
body.parent = root
body.position.y = 0.95 * S

// --- Left Arm ---
// Pivot is at the shoulder, so we use an invisible pivot mesh
var armLeftPivot = new Mesh('player-arm-l-pivot', scene)
armLeftPivot.isVisible = false
armLeftPivot.parent = root
armLeftPivot.position.set(-0.375 * S, 1.3 * S, 0)

var armLeft = CreateBox('player-arm-l', {
    width: 0.25 * S, height: 0.75 * S, depth: 0.25 * S
}, scene)
armLeft.material = skinMat
armLeft.parent = armLeftPivot
armLeft.position.y = -0.375 * S  // hang down from shoulder pivot

// Shirt sleeve on upper arm
var sleeveLeft = CreateBox('player-sleeve-l', {
    width: 0.26 * S, height: 0.36 * S, depth: 0.26 * S
}, scene)
sleeveLeft.material = shirtMat
sleeveLeft.parent = armLeftPivot
sleeveLeft.position.y = -0.18 * S

// --- Right Arm ---
var armRightPivot = new Mesh('player-arm-r-pivot', scene)
armRightPivot.isVisible = false
armRightPivot.parent = root
armRightPivot.position.set(0.375 * S, 1.3 * S, 0)

var armRight = CreateBox('player-arm-r', {
    width: 0.25 * S, height: 0.75 * S, depth: 0.25 * S
}, scene)
armRight.material = skinMat
armRight.parent = armRightPivot
armRight.position.y = -0.375 * S

var sleeveRight = CreateBox('player-sleeve-r', {
    width: 0.26 * S, height: 0.36 * S, depth: 0.26 * S
}, scene)
sleeveRight.material = shirtMat
sleeveRight.parent = armRightPivot
sleeveRight.position.y = -0.18 * S

// --- Pickaxe (held in right hand) ---
// Materials for the pickaxe
var pickHandleMat = noa.rendering.makeStandardMaterial('pick_handle')
pickHandleMat.diffuseColor = new Color3(0.45, 0.30, 0.15)
pickHandleMat.ambientColor = new Color3(0.45, 0.30, 0.15)
pickHandleMat.emissiveColor = new Color3(0.06, 0.04, 0.02)
pickHandleMat.specularColor = new Color3(0.05, 0.05, 0.05)

var pickHeadMat = noa.rendering.makeStandardMaterial('pick_head')
pickHeadMat.diffuseColor = new Color3(0.55, 0.55, 0.55)
pickHeadMat.ambientColor = new Color3(0.55, 0.55, 0.55)
pickHeadMat.emissiveColor = new Color3(0.08, 0.08, 0.08)
pickHeadMat.specularColor = new Color3(0.15, 0.15, 0.15)

// Handle — a thin vertical stick extending below the hand
var pickHandle = CreateBox('player-pick-handle', {
    width: 0.06 * S, height: 0.55 * S, depth: 0.06 * S
}, scene)
pickHandle.material = pickHandleMat
pickHandle.parent = armRightPivot
pickHandle.position.set(0, -0.72 * S, 0.06 * S)

// Head — a flat wedge across the top of the handle
var pickHeadMesh = CreateBox('player-pick-head', {
    width: 0.30 * S, height: 0.08 * S, depth: 0.06 * S
}, scene)
pickHeadMesh.material = pickHeadMat
pickHeadMesh.parent = armRightPivot
pickHeadMesh.position.set(0, -0.48 * S, 0.06 * S)

// Pointed tip on left side of the pick head
var pickTip = CreateBox('player-pick-tip', {
    width: 0.10 * S, height: 0.06 * S, depth: 0.05 * S
}, scene)
pickTip.material = pickHeadMat
pickTip.parent = armRightPivot
pickTip.position.set(-0.18 * S, -0.48 * S, 0.06 * S)
pickTip.rotation.z = -0.4  // angle the tip downward

// --- Left Leg ---
var legLeftPivot = new Mesh('player-leg-l-pivot', scene)
legLeftPivot.isVisible = false
legLeftPivot.parent = root
legLeftPivot.position.set(-0.125 * S, 0.56 * S, 0)

var legLeft = CreateBox('player-leg-l', {
    width: 0.25 * S, height: 0.56 * S, depth: 0.25 * S
}, scene)
legLeft.material = pantsMat
legLeft.parent = legLeftPivot
legLeft.position.y = -0.28 * S

// Shoe
var shoeLeft = CreateBox('player-shoe-l', {
    width: 0.26 * S, height: 0.12 * S, depth: 0.28 * S
}, scene)
shoeLeft.material = shoesMat
shoeLeft.parent = legLeftPivot
shoeLeft.position.y = -0.53 * S
shoeLeft.position.z = 0.02 * S

// --- Right Leg ---
var legRightPivot = new Mesh('player-leg-r-pivot', scene)
legRightPivot.isVisible = false
legRightPivot.parent = root
legRightPivot.position.set(0.125 * S, 0.56 * S, 0)

var legRight = CreateBox('player-leg-r', {
    width: 0.25 * S, height: 0.56 * S, depth: 0.25 * S
}, scene)
legRight.material = pantsMat
legRight.parent = legRightPivot
legRight.position.y = -0.28 * S

var shoeRight = CreateBox('player-shoe-r', {
    width: 0.26 * S, height: 0.12 * S, depth: 0.28 * S
}, scene)
shoeRight.material = shoesMat
shoeRight.parent = legRightPivot
shoeRight.position.y = -0.53 * S
shoeRight.position.z = 0.02 * S


// ============================================================
//   Register child meshes with noa's scene + enable shadows
// ============================================================

var allPlayerMeshes = root.getChildMeshes()
allPlayerMeshes.forEach(function (m) {
    noa.rendering.addMeshToScene(m)
    setMeshShadows(m, true)
})


// ============================================================
//   Attach to noa player entity
// ============================================================

// offset of mesh relative to the entity's "position" (at its feet)
// zero offset so character feet are on the ground
var offset = [0, 0, 0]

// add "mesh" component to the player entity
noa.entities.addComponent(eid, noa.entities.names.mesh, {
    mesh: root,
    offset: offset,
})


// ============================================================
//   Walking animation, rotation, and zoom-based visibility
// ============================================================

var walkPhase = 0
var ARM_SWING_SPEED = 8      // radians per second
var ARM_SWING_ANGLE = 0.7    // max swing angle
var LEG_SWING_ANGLE = 0.6
var HEAD_BOB_AMOUNT = 0.02
var SPRINT_SPEED_MULT = 1.6  // animation speed multiplier when sprinting
var FADE_CUTOFF = 1.5        // hide character when zoom below this

noa.on('beforeRender', function (dt) {
    var moveState = noa.entities.getMovement(eid)
    if (!moveState) return

    // ---- Rotate character to face camera heading ----
    root.rotation.y = noa.camera.heading

    // ---- Hide/show character based on zoom (first-person fix) ----
    var zoom = noa.camera.currentZoom
    var shouldShow = (zoom >= FADE_CUTOFF)
    allPlayerMeshes.forEach(function (m) {
        if (m.isVisible !== undefined) {
            noa.rendering.setMeshVisibility(m, shouldShow)
        }
    })

    // ---- Walking animation ----
    var isMoving = moveState.running
    var isSprinting = moveState.maxSpeed > 12

    if (isMoving) {
        var speedMult = isSprinting ? SPRINT_SPEED_MULT : 1
        walkPhase += ARM_SWING_SPEED * speedMult * (dt / 1000)

        var armSwing = Math.sin(walkPhase) * ARM_SWING_ANGLE
        var legSwing = Math.sin(walkPhase) * LEG_SWING_ANGLE

        // Arms swing opposite to legs
        armLeftPivot.rotation.x = armSwing
        armRightPivot.rotation.x = -armSwing
        legLeftPivot.rotation.x = -legSwing
        legRightPivot.rotation.x = legSwing

        // Subtle head bob
        head.position.y = 1.5 * S + Math.sin(walkPhase * 2) * HEAD_BOB_AMOUNT
        hairTop.position.y = 1.78 * S + Math.sin(walkPhase * 2) * HEAD_BOB_AMOUNT
    } else {
        // Smoothly return to neutral pose
        armLeftPivot.rotation.x *= 0.85
        armRightPivot.rotation.x *= 0.85
        legLeftPivot.rotation.x *= 0.85
        legRightPivot.rotation.x *= 0.85
    }
})

console.log('[worldcraft] Minecraft-style player character loaded!')
