
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setCreatureShadows } from './shadows'
import { decay, smooth, getTerrainHeight, registerCreatureMesh } from './utils'
import { registerCreature, isCreatureEnabled } from './settings'


/*
 *
 *      Flying Horses (Pegasus) with Riders
 *
 *      Majestic winged horses that soar through the sky with
 *      little guys sitting on their backs. They fly in sweeping
 *      arcs, gently rising and descending, with flapping wings
 *      and galloping legs.
 *
 *      Built from Babylon.js box meshes following the pig/digger pattern.
 *
 */


// ============================================================
//   Materials
// ============================================================

var scene = noa.rendering.getScene()

// --- Horse materials ---
var horseBodyMat = noa.rendering.makeStandardMaterial('pegasus_body')
horseBodyMat.diffuseColor = new Color3(0.95, 0.95, 0.98)    // white horse
horseBodyMat.ambientColor = new Color3(0.95, 0.95, 0.98)
horseBodyMat.emissiveColor = new Color3(0.12, 0.12, 0.14)
horseBodyMat.specularColor = new Color3(0.1, 0.1, 0.1)

var horseHeadMat = noa.rendering.makeStandardMaterial('pegasus_head')
horseHeadMat.diffuseColor = new Color3(0.92, 0.90, 0.94)    // slightly off-white head
horseHeadMat.ambientColor = new Color3(0.92, 0.90, 0.94)
horseHeadMat.emissiveColor = new Color3(0.11, 0.10, 0.12)
horseHeadMat.specularColor = new Color3(0.1, 0.1, 0.1)

var horseMuzzleMat = noa.rendering.makeStandardMaterial('pegasus_muzzle')
horseMuzzleMat.diffuseColor = new Color3(0.85, 0.78, 0.80)  // pinkish muzzle
horseMuzzleMat.ambientColor = new Color3(0.85, 0.78, 0.80)
horseMuzzleMat.emissiveColor = new Color3(0.10, 0.09, 0.09)
horseMuzzleMat.specularColor = new Color3(0.1, 0.1, 0.1)

var horseManeMat = noa.rendering.makeStandardMaterial('pegasus_mane')
horseManeMat.diffuseColor = new Color3(0.75, 0.72, 0.82)    // silvery-lavender mane
horseManeMat.ambientColor = new Color3(0.75, 0.72, 0.82)
horseManeMat.emissiveColor = new Color3(0.09, 0.08, 0.10)
horseManeMat.specularColor = new Color3(0.15, 0.15, 0.15)

var horseEyeMat = noa.rendering.makeStandardMaterial('pegasus_eye')
horseEyeMat.diffuseColor = new Color3(0.12, 0.08, 0.18)     // dark purple eyes
horseEyeMat.ambientColor = new Color3(0.12, 0.08, 0.18)
horseEyeMat.emissiveColor = new Color3(0.02, 0.01, 0.03)
horseEyeMat.specularColor = new Color3(0.2, 0.2, 0.2)

var horseEyeWhiteMat = noa.rendering.makeStandardMaterial('pegasus_eye_white')
horseEyeWhiteMat.diffuseColor = new Color3(0.95, 0.95, 0.95)
horseEyeWhiteMat.ambientColor = new Color3(0.95, 0.95, 0.95)
horseEyeWhiteMat.emissiveColor = new Color3(0.12, 0.12, 0.12)
horseEyeWhiteMat.specularColor = new Color3(0.1, 0.1, 0.1)

var horseHoofMat = noa.rendering.makeStandardMaterial('pegasus_hoof')
horseHoofMat.diffuseColor = new Color3(0.30, 0.28, 0.32)    // dark hooves
horseHoofMat.ambientColor = new Color3(0.30, 0.28, 0.32)
horseHoofMat.emissiveColor = new Color3(0.04, 0.03, 0.04)
horseHoofMat.specularColor = new Color3(0.1, 0.1, 0.1)

var wingMat = noa.rendering.makeStandardMaterial('pegasus_wing')
wingMat.diffuseColor = new Color3(0.98, 0.97, 1.0)          // bright white wings
wingMat.ambientColor = new Color3(0.98, 0.97, 1.0)
wingMat.emissiveColor = new Color3(0.14, 0.14, 0.16)
wingMat.specularColor = new Color3(0.15, 0.15, 0.15)

var wingTipMat = noa.rendering.makeStandardMaterial('pegasus_wing_tip')
wingTipMat.diffuseColor = new Color3(0.88, 0.86, 0.95)      // slightly blue wing tips
wingTipMat.ambientColor = new Color3(0.88, 0.86, 0.95)
wingTipMat.emissiveColor = new Color3(0.11, 0.10, 0.12)
wingTipMat.specularColor = new Color3(0.1, 0.1, 0.1)

// --- Rider materials ---
var riderSkinMat = noa.rendering.makeStandardMaterial('pegasus_rider_skin')
riderSkinMat.diffuseColor = new Color3(0.62, 0.48, 0.38)    // warm skin
riderSkinMat.ambientColor = new Color3(0.62, 0.48, 0.38)
riderSkinMat.emissiveColor = new Color3(0.08, 0.06, 0.05)
riderSkinMat.specularColor = new Color3(0.05, 0.05, 0.05)

var riderTunicMat = noa.rendering.makeStandardMaterial('pegasus_rider_tunic')
riderTunicMat.diffuseColor = new Color3(0.20, 0.35, 0.60)   // blue tunic
riderTunicMat.ambientColor = new Color3(0.20, 0.35, 0.60)
riderTunicMat.emissiveColor = new Color3(0.03, 0.05, 0.08)
riderTunicMat.specularColor = new Color3(0.05, 0.05, 0.05)

var riderPantsMat = noa.rendering.makeStandardMaterial('pegasus_rider_pants')
riderPantsMat.diffuseColor = new Color3(0.28, 0.22, 0.16)   // brown pants
riderPantsMat.ambientColor = new Color3(0.28, 0.22, 0.16)
riderPantsMat.emissiveColor = new Color3(0.04, 0.03, 0.02)
riderPantsMat.specularColor = new Color3(0.05, 0.05, 0.05)

var riderHairMat = noa.rendering.makeStandardMaterial('pegasus_rider_hair')
riderHairMat.diffuseColor = new Color3(0.25, 0.18, 0.10)    // brown hair
riderHairMat.ambientColor = new Color3(0.25, 0.18, 0.10)
riderHairMat.emissiveColor = new Color3(0.03, 0.02, 0.01)
riderHairMat.specularColor = new Color3(0.05, 0.05, 0.05)

var riderBootMat = noa.rendering.makeStandardMaterial('pegasus_rider_boot')
riderBootMat.diffuseColor = new Color3(0.20, 0.15, 0.10)    // dark brown boots
riderBootMat.ambientColor = new Color3(0.20, 0.15, 0.10)
riderBootMat.emissiveColor = new Color3(0.03, 0.02, 0.01)
riderBootMat.specularColor = new Color3(0.05, 0.05, 0.05)

var riderEyeMat = noa.rendering.makeStandardMaterial('pegasus_rider_eye')
riderEyeMat.diffuseColor = new Color3(0.10, 0.10, 0.10)
riderEyeMat.ambientColor = new Color3(0.10, 0.10, 0.10)
riderEyeMat.emissiveColor = new Color3(0.01, 0.01, 0.01)
riderEyeMat.specularColor = new Color3(0.0, 0.0, 0.0)


// ============================================================
//   Unique mesh name counter (each pegasus gets unique names)
// ============================================================

var meshCounter = 0

function uid(base) {
    return base + '-' + meshCounter
}


// ============================================================
//   Pegasus + Rider mesh builder
// ============================================================

function createPegasusMesh() {
    meshCounter++

    var root = new Mesh(uid('peg-root'), scene)
    root.isVisible = false

    // =========================
    // HORSE BODY
    // =========================

    // --- Main body (large, elongated) ---
    var body = CreateBox(uid('peg-body'), { width: 0.55, height: 0.50, depth: 0.90 }, scene)
    body.material = horseBodyMat
    body.parent = root
    body.position.y = 0.60
    body.position.z = 0

    // --- Chest (slightly wider front) ---
    var chest = CreateBox(uid('peg-chest'), { width: 0.50, height: 0.44, depth: 0.20 }, scene)
    chest.material = horseBodyMat
    chest.parent = root
    chest.position.y = 0.62
    chest.position.z = 0.42

    // --- Rump ---
    var rump = CreateBox(uid('peg-rump'), { width: 0.52, height: 0.44, depth: 0.18 }, scene)
    rump.material = horseBodyMat
    rump.parent = root
    rump.position.y = 0.60
    rump.position.z = -0.42

    // --- Neck (angled upward) ---
    var neckPivot = new Mesh(uid('peg-neck-pivot'), scene)
    neckPivot.isVisible = false
    neckPivot.parent = root
    neckPivot.position.set(0, 0.80, 0.44)

    var neck = CreateBox(uid('peg-neck'), { width: 0.24, height: 0.45, depth: 0.22 }, scene)
    neck.material = horseBodyMat
    neck.parent = neckPivot
    neck.position.y = 0.20
    neck.position.z = 0.08
    neck.rotation.x = -0.35  // slight forward lean

    // --- Head ---
    var headPivot = new Mesh(uid('peg-head-pivot'), scene)
    headPivot.isVisible = false
    headPivot.parent = neckPivot
    headPivot.position.set(0, 0.40, 0.12)

    var head = CreateBox(uid('peg-head'), { width: 0.26, height: 0.26, depth: 0.38 }, scene)
    head.material = horseHeadMat
    head.parent = headPivot
    head.position.y = 0.02
    head.position.z = 0.18

    // --- Muzzle ---
    var muzzle = CreateBox(uid('peg-muzzle'), { width: 0.20, height: 0.18, depth: 0.16 }, scene)
    muzzle.material = horseMuzzleMat
    muzzle.parent = headPivot
    muzzle.position.y = -0.06
    muzzle.position.z = 0.40

    // --- Nostrils ---
    var nostrilL = CreateBox(uid('peg-nostril-l'), { width: 0.04, height: 0.04, depth: 0.02 }, scene)
    nostrilL.material = horseEyeMat
    nostrilL.parent = headPivot
    nostrilL.position.set(-0.05, -0.06, 0.49)

    var nostrilR = CreateBox(uid('peg-nostril-r'), { width: 0.04, height: 0.04, depth: 0.02 }, scene)
    nostrilR.material = horseEyeMat
    nostrilR.parent = headPivot
    nostrilR.position.set(0.05, -0.06, 0.49)

    // --- Eyes ---
    var eyeWhiteL = CreateBox(uid('peg-eyew-l'), { width: 0.08, height: 0.08, depth: 0.02 }, scene)
    eyeWhiteL.material = horseEyeWhiteMat
    eyeWhiteL.parent = headPivot
    eyeWhiteL.position.set(-0.13, 0.06, 0.28)

    var eyeWhiteR = CreateBox(uid('peg-eyew-r'), { width: 0.08, height: 0.08, depth: 0.02 }, scene)
    eyeWhiteR.material = horseEyeWhiteMat
    eyeWhiteR.parent = headPivot
    eyeWhiteR.position.set(0.13, 0.06, 0.28)

    var eyeL = CreateBox(uid('peg-eye-l'), { width: 0.05, height: 0.06, depth: 0.02 }, scene)
    eyeL.material = horseEyeMat
    eyeL.parent = headPivot
    eyeL.position.set(-0.14, 0.06, 0.29)

    var eyeR = CreateBox(uid('peg-eye-r'), { width: 0.05, height: 0.06, depth: 0.02 }, scene)
    eyeR.material = horseEyeMat
    eyeR.parent = headPivot
    eyeR.position.set(0.14, 0.06, 0.29)

    // --- Ears (pointed up) ---
    var earL = CreateBox(uid('peg-ear-l'), { width: 0.06, height: 0.14, depth: 0.06 }, scene)
    earL.material = horseHeadMat
    earL.parent = headPivot
    earL.position.set(-0.08, 0.20, 0.12)
    earL.rotation.z = 0.2

    var earR = CreateBox(uid('peg-ear-r'), { width: 0.06, height: 0.14, depth: 0.06 }, scene)
    earR.material = horseHeadMat
    earR.parent = headPivot
    earR.position.set(0.08, 0.20, 0.12)
    earR.rotation.z = -0.2

    // --- Mane (blocks along neck and head top) ---
    var mane1 = CreateBox(uid('peg-mane1'), { width: 0.06, height: 0.16, depth: 0.20 }, scene)
    mane1.material = horseManeMat
    mane1.parent = neckPivot
    mane1.position.set(0, 0.35, 0.04)

    var mane2 = CreateBox(uid('peg-mane2'), { width: 0.06, height: 0.14, depth: 0.18 }, scene)
    mane2.material = horseManeMat
    mane2.parent = neckPivot
    mane2.position.set(0, 0.22, 0.02)

    var mane3 = CreateBox(uid('peg-mane3'), { width: 0.06, height: 0.12, depth: 0.14 }, scene)
    mane3.material = horseManeMat
    mane3.parent = headPivot
    mane3.position.set(0, 0.16, 0.08)

    // =========================
    // LEGS (4 with pivots for gallop animation)
    // =========================

    // Front-left leg
    var legFLPivot = new Mesh(uid('peg-legfl-pivot'), scene)
    legFLPivot.isVisible = false
    legFLPivot.parent = root
    legFLPivot.position.set(-0.18, 0.40, 0.30)

    var legFL = CreateBox(uid('peg-leg-fl'), { width: 0.14, height: 0.40, depth: 0.14 }, scene)
    legFL.material = horseBodyMat
    legFL.parent = legFLPivot
    legFL.position.y = -0.20

    var hoofFL = CreateBox(uid('peg-hoof-fl'), { width: 0.12, height: 0.06, depth: 0.14 }, scene)
    hoofFL.material = horseHoofMat
    hoofFL.parent = legFLPivot
    hoofFL.position.y = -0.42

    // Front-right leg
    var legFRPivot = new Mesh(uid('peg-legfr-pivot'), scene)
    legFRPivot.isVisible = false
    legFRPivot.parent = root
    legFRPivot.position.set(0.18, 0.40, 0.30)

    var legFR = CreateBox(uid('peg-leg-fr'), { width: 0.14, height: 0.40, depth: 0.14 }, scene)
    legFR.material = horseBodyMat
    legFR.parent = legFRPivot
    legFR.position.y = -0.20

    var hoofFR = CreateBox(uid('peg-hoof-fr'), { width: 0.12, height: 0.06, depth: 0.14 }, scene)
    hoofFR.material = horseHoofMat
    hoofFR.parent = legFRPivot
    hoofFR.position.y = -0.42

    // Back-left leg
    var legBLPivot = new Mesh(uid('peg-legbl-pivot'), scene)
    legBLPivot.isVisible = false
    legBLPivot.parent = root
    legBLPivot.position.set(-0.18, 0.40, -0.30)

    var legBL = CreateBox(uid('peg-leg-bl'), { width: 0.14, height: 0.40, depth: 0.14 }, scene)
    legBL.material = horseBodyMat
    legBL.parent = legBLPivot
    legBL.position.y = -0.20

    var hoofBL = CreateBox(uid('peg-hoof-bl'), { width: 0.12, height: 0.06, depth: 0.14 }, scene)
    hoofBL.material = horseHoofMat
    hoofBL.parent = legBLPivot
    hoofBL.position.y = -0.42

    // Back-right leg
    var legBRPivot = new Mesh(uid('peg-legbr-pivot'), scene)
    legBRPivot.isVisible = false
    legBRPivot.parent = root
    legBRPivot.position.set(0.18, 0.40, -0.30)

    var legBR = CreateBox(uid('peg-leg-br'), { width: 0.14, height: 0.40, depth: 0.14 }, scene)
    legBR.material = horseBodyMat
    legBR.parent = legBRPivot
    legBR.position.y = -0.20

    var hoofBR = CreateBox(uid('peg-hoof-br'), { width: 0.12, height: 0.06, depth: 0.14 }, scene)
    hoofBR.material = horseHoofMat
    hoofBR.parent = legBRPivot
    hoofBR.position.y = -0.42

    // --- Tail (flowing) ---
    var tailPivot = new Mesh(uid('peg-tail-pivot'), scene)
    tailPivot.isVisible = false
    tailPivot.parent = root
    tailPivot.position.set(0, 0.72, -0.50)

    var tail1 = CreateBox(uid('peg-tail1'), { width: 0.08, height: 0.06, depth: 0.20 }, scene)
    tail1.material = horseManeMat
    tail1.parent = tailPivot
    tail1.position.z = -0.10
    tail1.rotation.x = 0.3

    var tail2 = CreateBox(uid('peg-tail2'), { width: 0.06, height: 0.06, depth: 0.22 }, scene)
    tail2.material = horseManeMat
    tail2.parent = tailPivot
    tail2.position.z = -0.28
    tail2.position.y = -0.06
    tail2.rotation.x = 0.5

    var tail3 = CreateBox(uid('peg-tail3'), { width: 0.05, height: 0.05, depth: 0.18 }, scene)
    tail3.material = horseManeMat
    tail3.parent = tailPivot
    tail3.position.z = -0.44
    tail3.position.y = -0.16
    tail3.rotation.x = 0.7

    // =========================
    // WINGS (with pivots for flapping)
    // =========================

    // Left wing
    var wingLPivot = new Mesh(uid('peg-wingl-pivot'), scene)
    wingLPivot.isVisible = false
    wingLPivot.parent = root
    wingLPivot.position.set(-0.28, 0.82, 0.05)

    // Inner wing section
    var wingLInner = CreateBox(uid('peg-wingl-in'), { width: 0.50, height: 0.06, depth: 0.35 }, scene)
    wingLInner.material = wingMat
    wingLInner.parent = wingLPivot
    wingLInner.position.set(-0.25, 0, 0)

    // Outer wing section (the feathery tip)
    var wingLOuter = CreateBox(uid('peg-wingl-out'), { width: 0.40, height: 0.04, depth: 0.30 }, scene)
    wingLOuter.material = wingTipMat
    wingLOuter.parent = wingLPivot
    wingLOuter.position.set(-0.60, 0, -0.04)

    // Wing feather details
    var wingLFeat1 = CreateBox(uid('peg-wingl-f1'), { width: 0.15, height: 0.03, depth: 0.28 }, scene)
    wingLFeat1.material = wingTipMat
    wingLFeat1.parent = wingLPivot
    wingLFeat1.position.set(-0.82, 0, -0.06)

    // Right wing
    var wingRPivot = new Mesh(uid('peg-wingr-pivot'), scene)
    wingRPivot.isVisible = false
    wingRPivot.parent = root
    wingRPivot.position.set(0.28, 0.82, 0.05)

    var wingRInner = CreateBox(uid('peg-wingr-in'), { width: 0.50, height: 0.06, depth: 0.35 }, scene)
    wingRInner.material = wingMat
    wingRInner.parent = wingRPivot
    wingRInner.position.set(0.25, 0, 0)

    var wingROuter = CreateBox(uid('peg-wingr-out'), { width: 0.40, height: 0.04, depth: 0.30 }, scene)
    wingROuter.material = wingTipMat
    wingROuter.parent = wingRPivot
    wingROuter.position.set(0.60, 0, -0.04)

    var wingRFeat1 = CreateBox(uid('peg-wingr-f1'), { width: 0.15, height: 0.03, depth: 0.28 }, scene)
    wingRFeat1.material = wingTipMat
    wingRFeat1.parent = wingRPivot
    wingRFeat1.position.set(0.82, 0, -0.06)

    // =========================
    // RIDER (little guy sitting on the horse)
    // =========================

    // Rider torso (sitting on top of horse body)
    var riderTorso = CreateBox(uid('peg-rider-torso'), { width: 0.22, height: 0.28, depth: 0.14 }, scene)
    riderTorso.material = riderTunicMat
    riderTorso.parent = root
    riderTorso.position.y = 1.02
    riderTorso.position.z = 0.05

    // Rider head
    var riderHead = CreateBox(uid('peg-rider-head'), { width: 0.18, height: 0.18, depth: 0.18 }, scene)
    riderHead.material = riderSkinMat
    riderHead.parent = root
    riderHead.position.y = 1.24
    riderHead.position.z = 0.05

    // Rider hair
    var riderHair = CreateBox(uid('peg-rider-hair'), { width: 0.19, height: 0.08, depth: 0.19 }, scene)
    riderHair.material = riderHairMat
    riderHair.parent = root
    riderHair.position.y = 1.35
    riderHair.position.z = 0.04

    var riderHairBack = CreateBox(uid('peg-rider-hair-b'), { width: 0.19, height: 0.16, depth: 0.04 }, scene)
    riderHairBack.material = riderHairMat
    riderHairBack.parent = root
    riderHairBack.position.y = 1.27
    riderHairBack.position.z = -0.06

    // Rider eyes
    var riderEyeL = CreateBox(uid('peg-rider-eyel'), { width: 0.04, height: 0.04, depth: 0.02 }, scene)
    riderEyeL.material = riderEyeMat
    riderEyeL.parent = root
    riderEyeL.position.set(-0.05, 1.26, 0.15)

    var riderEyeR = CreateBox(uid('peg-rider-eyer'), { width: 0.04, height: 0.04, depth: 0.02 }, scene)
    riderEyeR.material = riderEyeMat
    riderEyeR.parent = root
    riderEyeR.position.set(0.05, 1.26, 0.15)

    // Rider arms (angled down, holding reins)
    var riderArmL = CreateBox(uid('peg-rider-arml'), { width: 0.08, height: 0.24, depth: 0.08 }, scene)
    riderArmL.material = riderTunicMat
    riderArmL.parent = root
    riderArmL.position.set(-0.16, 0.96, 0.12)
    riderArmL.rotation.x = -0.6  // reaching forward toward neck
    riderArmL.rotation.z = 0.15

    var riderArmR = CreateBox(uid('peg-rider-armr'), { width: 0.08, height: 0.24, depth: 0.08 }, scene)
    riderArmR.material = riderTunicMat
    riderArmR.parent = root
    riderArmR.position.set(0.16, 0.96, 0.12)
    riderArmR.rotation.x = -0.6
    riderArmR.rotation.z = -0.15

    // Rider hands (skin color at end of arms)
    var riderHandL = CreateBox(uid('peg-rider-handl'), { width: 0.06, height: 0.06, depth: 0.06 }, scene)
    riderHandL.material = riderSkinMat
    riderHandL.parent = root
    riderHandL.position.set(-0.16, 0.86, 0.22)

    var riderHandR = CreateBox(uid('peg-rider-handr'), { width: 0.06, height: 0.06, depth: 0.06 }, scene)
    riderHandR.material = riderSkinMat
    riderHandR.parent = root
    riderHandR.position.set(0.16, 0.86, 0.22)

    // Rider legs (straddling the horse)
    var riderLegL = CreateBox(uid('peg-rider-legl'), { width: 0.10, height: 0.22, depth: 0.10 }, scene)
    riderLegL.material = riderPantsMat
    riderLegL.parent = root
    riderLegL.position.set(-0.22, 0.72, 0.05)
    riderLegL.rotation.z = 0.25  // legs spread over horse

    var riderLegR = CreateBox(uid('peg-rider-legr'), { width: 0.10, height: 0.22, depth: 0.10 }, scene)
    riderLegR.material = riderPantsMat
    riderLegR.parent = root
    riderLegR.position.set(0.22, 0.72, 0.05)
    riderLegR.rotation.z = -0.25

    // Rider boots
    var riderBootL = CreateBox(uid('peg-rider-bootl'), { width: 0.09, height: 0.06, depth: 0.12 }, scene)
    riderBootL.material = riderBootMat
    riderBootL.parent = root
    riderBootL.position.set(-0.26, 0.60, 0.05)

    var riderBootR = CreateBox(uid('peg-rider-bootr'), { width: 0.09, height: 0.06, depth: 0.12 }, scene)
    riderBootR.material = riderBootMat
    riderBootR.parent = root
    riderBootR.position.set(0.26, 0.60, 0.05)

    // =========================
    // Register all meshes
    // =========================

    // Flying creature: only body casts shadow
    registerCreatureMesh(root, [body], setCreatureShadows)

    return {
        root: root,
        legs: {
            fl: legFLPivot,
            fr: legFRPivot,
            bl: legBLPivot,
            br: legBRPivot,
        },
        wings: {
            left: wingLPivot,
            right: wingRPivot,
        },
        headPivot: headPivot,
        neckPivot: neckPivot,
        tailPivot: tailPivot,
        riderHead: riderHead,
        riderTorso: riderTorso,
        riderArmL: riderArmL,
        riderArmR: riderArmR,
    }
}


// ============================================================
//   Pegasus entity spawning
// ============================================================

var PEG_WIDTH = 0.70
var PEG_HEIGHT = 1.40
var NUM_PEGASUS = 5
var SPAWN_RADIUS = 35
var FLY_MIN_HEIGHT = 25      // minimum flying altitude
var FLY_MAX_HEIGHT = 55      // maximum flying altitude

var pegasusEntities = []

function spawnPegasus(px, py, pz) {
    var pegMesh = createPegasusMesh()

    // Create entity — doPhysics = true but we'll override Y velocity for flying
    var eid = noa.entities.add(
        [px, py, pz],
        PEG_WIDTH,
        PEG_HEIGHT,
        pegMesh.root,
        [0, 0, 0],
        true,       // doPhysics
        true        // shadow
    )

    // Add movement component (flying — high max speed)
    noa.entities.addComponent(eid, noa.entities.names.movement, {
        maxSpeed: 4,
        moveForce: 18,
        responsiveness: 6,
        runningFriction: 0,
        standingFriction: 0.5,
        jumpImpulse: 0,
        jumpForce: 0,
        jumpTime: 0,
        airJumps: 0,
    })

    // NO collideTerrain — they fly through the air!
    // (They'll fly above the terrain)

    var pegasus = {
        eid: eid,
        mesh: pegMesh,
        wingPhase: Math.random() * Math.PI * 2,
        gallopPhase: Math.random() * Math.PI * 2,
        aiTimer: 0,
        aiAction: 'fly',
        targetHeading: Math.random() * Math.PI * 2,
        targetAltitude: py,
        flySpeed: 2.5 + Math.random() * 2.0,
        bankAngle: 0,          // leaning into turns
        verticalVel: 0,        // for smooth altitude changes
        circleCenter: [px, pz], // for circling behavior
        circleRadius: 8 + Math.random() * 12,
        circleAngle: Math.random() * Math.PI * 2,
        circleSpeed: 0.3 + Math.random() * 0.4,  // radians per second
        riderBobPhase: Math.random() * Math.PI * 2,
    }

    pegasusEntities.push(pegasus)
    console.log('[worldcraft] Pegasus spawned at', px.toFixed(1), py.toFixed(1), pz.toFixed(1), 'eid:', eid)
    return pegasus
}


// ============================================================
//   Delayed spawn (wait for terrain)
// ============================================================

function removeAllPegasus() {
    for (var i = pegasusEntities.length - 1; i >= 0; i--) {
        noa.entities.deleteEntity(pegasusEntities[i].eid)
    }
    pegasusEntities.length = 0
    console.log('[worldcraft] All pegasus removed')
}

function spawnAllPegasus() {
    if (!isCreatureEnabled('pegasus')) return
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var spawned = 0

    for (var attempt = 0; attempt < 100 && spawned < NUM_PEGASUS; attempt++) {
        var angle = Math.random() * Math.PI * 2
        var dist = 12 + Math.random() * SPAWN_RADIUS
        var sx = playerPos[0] + Math.cos(angle) * dist
        var sz = playerPos[2] + Math.sin(angle) * dist
        var sy = FLY_MIN_HEIGHT + Math.random() * (FLY_MAX_HEIGHT - FLY_MIN_HEIGHT)

        spawnPegasus(sx, sy, sz)
        spawned++
    }

    console.log('[worldcraft] Spawned', spawned, 'flying horses with riders')
}

registerCreature('pegasus', 'Pegasus', {
    onEnable: function () { spawnAllPegasus() },
    onDisable: function () { removeAllPegasus() },
})

setTimeout(function () {
    spawnAllPegasus()
}, 4500)


// ============================================================
//   Flying AI — sweeping arcs through the sky
// ============================================================

function updatePegasusAI(peg, dt) {
    peg.aiTimer -= dt

    var posData = noa.entities.getPositionData(peg.eid)
    if (!posData) return
    var pos = posData.position

    // Get physics body to control velocity directly
    var physState = noa.entities.getPhysics(peg.eid)
    if (!physState || !physState.body) return
    var body = physState.body

    // Disable gravity for flying
    body.gravityMultiplier = 0

    if (peg.aiTimer <= 0) {
        // Pick new flight behavior
        var rand = Math.random()
        if (rand < 0.6) {
            // Circle / orbit
            peg.aiAction = 'circle'
            peg.circleCenter = [pos[0], pos[2]]
            peg.circleRadius = 8 + Math.random() * 15
            peg.circleSpeed = (0.3 + Math.random() * 0.5) * (Math.random() < 0.5 ? 1 : -1)
            peg.targetAltitude = FLY_MIN_HEIGHT + Math.random() * (FLY_MAX_HEIGHT - FLY_MIN_HEIGHT)
            peg.aiTimer = 5000 + Math.random() * 8000
        } else if (rand < 0.85) {
            // Straight fly in a direction
            peg.aiAction = 'fly'
            peg.targetHeading = Math.random() * Math.PI * 2
            peg.targetAltitude = FLY_MIN_HEIGHT + Math.random() * (FLY_MAX_HEIGHT - FLY_MIN_HEIGHT)
            peg.flySpeed = 2.5 + Math.random() * 2.5
            peg.aiTimer = 3000 + Math.random() * 5000
        } else {
            // Glide / hover (slow, gentle)
            peg.aiAction = 'glide'
            peg.targetAltitude = pos[1] + (Math.random() - 0.5) * 8
            peg.targetAltitude = Math.max(FLY_MIN_HEIGHT, Math.min(FLY_MAX_HEIGHT, peg.targetAltitude))
            peg.aiTimer = 2000 + Math.random() * 3000
        }
    }

    // --- Altitude control (smooth approach to target) ---
    var altDiff = peg.targetAltitude - pos[1]
    peg.verticalVel = altDiff * 0.8  // smooth approach
    peg.verticalVel = Math.max(-3, Math.min(3, peg.verticalVel))  // clamp

    // Apply vertical velocity
    body.velocity[1] = peg.verticalVel

    // --- Horizontal flight ---
    var moveState = noa.entities.getMovement(peg.eid)
    if (!moveState) return

    switch (peg.aiAction) {
        case 'circle':
            // Move in a circle
            peg.circleAngle += peg.circleSpeed * (dt / 1000)
            var targetX = peg.circleCenter[0] + Math.cos(peg.circleAngle) * peg.circleRadius
            var targetZ = peg.circleCenter[1] + Math.sin(peg.circleAngle) * peg.circleRadius

            // Face toward movement direction (tangent to circle)
            var dx = targetX - pos[0]
            var dz = targetZ - pos[2]
            peg.targetHeading = Math.atan2(dx, dz)

            // Move toward the target point on the circle
            var dist = Math.sqrt(dx * dx + dz * dz)
            if (dist > 0.1) {
                body.velocity[0] = (dx / dist) * peg.flySpeed
                body.velocity[2] = (dz / dist) * peg.flySpeed
            }

            // Bank into the turn
            peg.bankAngle = -peg.circleSpeed * 0.6
            break

        case 'fly':
            // Fly straight in a direction
            body.velocity[0] = Math.sin(peg.targetHeading) * peg.flySpeed
            body.velocity[2] = Math.cos(peg.targetHeading) * peg.flySpeed

            // Reduce bank
            peg.bankAngle *= decay(0.95, dt)
            break

        case 'glide':
            // Slow gentle flight
            moveState.running = false
            var glideDecay98 = decay(0.98, dt)
            body.velocity[0] *= glideDecay98
            body.velocity[2] *= glideDecay98

            peg.bankAngle *= decay(0.95, dt)
            break
    }

    // Keep them from flying too far from the player
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var dxP = pos[0] - playerPos[0]
    var dzP = pos[2] - playerPos[2]
    var distToPlayer = Math.sqrt(dxP * dxP + dzP * dzP)
    if (distToPlayer > 60) {
        // Turn back toward player
        peg.targetHeading = Math.atan2(-dxP, -dzP)
        peg.aiAction = 'fly'
        peg.aiTimer = 3000
        peg.flySpeed = 3
    }
}


// ============================================================
//   Animation system — wings, legs, rider bobbing
// ============================================================

var WING_FLAP_SPEED = 5      // flaps per second
var WING_FLAP_ANGLE = 0.7    // max flap angle in radians
var GALLOP_SPEED = 7          // leg cycle speed
var GALLOP_ANGLE = 0.6        // leg swing amplitude

function animatePegasus(peg, dt) {
    var dtSec = dt / 1000
    var mesh = peg.mesh

    // --- Wing flapping ---
    peg.wingPhase += WING_FLAP_SPEED * dtSec * Math.PI * 2

    // Wings flap with a nice ease — more time at the top, quick downstroke
    var flapAngle = Math.sin(peg.wingPhase) * WING_FLAP_ANGLE
    // Add a bit of asymmetry for a more natural feel
    var downstrokeBias = Math.sin(peg.wingPhase) > 0 ? 0.15 : 0

    mesh.wings.left.rotation.z = flapAngle + downstrokeBias
    mesh.wings.right.rotation.z = -(flapAngle + downstrokeBias)

    // --- Galloping legs ---
    peg.gallopPhase += GALLOP_SPEED * dtSec

    var frontSwing = Math.sin(peg.gallopPhase) * GALLOP_ANGLE
    var backSwing = Math.sin(peg.gallopPhase + Math.PI * 0.3) * GALLOP_ANGLE

    mesh.legs.fl.rotation.x = frontSwing
    mesh.legs.fr.rotation.x = -frontSwing * 0.8  // slightly offset
    mesh.legs.bl.rotation.x = backSwing
    mesh.legs.br.rotation.x = -backSwing * 0.8

    // --- Body orientation ---
    // Face heading direction
    mesh.root.rotation.y = peg.targetHeading

    // Bank into turns
    var targetBank = peg.bankAngle || 0
    var currentBank = mesh.root.rotation.z || 0
    var smoothFactor05 = smooth(0.05, dt)
    mesh.root.rotation.z = currentBank + (targetBank - currentBank) * smoothFactor05

    // Slight pitch based on vertical velocity
    var targetPitch = -peg.verticalVel * 0.06
    var currentPitch = mesh.root.rotation.x || 0
    mesh.root.rotation.x = currentPitch + (targetPitch - currentPitch) * smoothFactor05

    // --- Head bob ---
    mesh.headPivot.rotation.x = Math.sin(peg.wingPhase * 0.5) * 0.08

    // --- Tail flow ---
    mesh.tailPivot.rotation.x = 0.3 + Math.sin(peg.wingPhase * 0.7) * 0.15
    mesh.tailPivot.rotation.y = Math.sin(peg.wingPhase * 0.4) * 0.2

    // --- Rider bobbing ---
    peg.riderBobPhase += 4 * dtSec
    var riderBob = Math.sin(peg.riderBobPhase) * 0.015
    mesh.riderHead.position.y = 1.24 + riderBob
    mesh.riderTorso.position.y = 1.02 + riderBob * 0.5

    // Rider leans slightly with the horse's movement
    mesh.riderTorso.rotation.x = Math.sin(peg.wingPhase * 0.5) * 0.04
}


// ============================================================
//   Main tick & render hooks
// ============================================================

noa.on('tick', function (dt) {
    for (var i = pegasusEntities.length - 1; i >= 0; i--) {
        var peg = pegasusEntities[i]

        var posData = noa.entities.getPositionData(peg.eid)
        if (!posData) {
            pegasusEntities.splice(i, 1)
            continue
        }

        // Remove if somehow fell way too low
        if (posData.position[1] < -50) {
            noa.entities.deleteEntity(peg.eid)
            pegasusEntities.splice(i, 1)
            continue
        }

        updatePegasusAI(peg, dt)
    }
})

noa.on('beforeRender', function (dt) {
    for (var i = 0; i < pegasusEntities.length; i++) {
        animatePegasus(pegasusEntities[i], dt)
    }
})

console.log('[worldcraft] Flying horses (Pegasus) with riders module loaded!')
