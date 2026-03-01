
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { Color3 } from '@babylonjs/core/Maths/math.color'

import { noa } from './engine'
import { setCreatureShadows } from './shadows'
import { decay, getTerrainHeight, registerCreatureMesh } from './utils'
import { registerCreature, isCreatureEnabled } from './settings'


/*
 *
 *      Bomb Kaboomers — silly hat-wearing critters that waddle around,
 *      jump up and down, and place small bombs when they land!
 *
 *      Short, round, goofy little guys with oversized heads,
 *      stubby legs, big eyes, and ridiculous hats (party hats,
 *      top hats, propeller beanies, etc.). They bounce happily
 *      around the landscape. When they land from a jump, they
 *      place a small bomb entity that detonates after a short fuse,
 *      destroying a small cluster of blocks.
 *
 */


// ============================================================
//   Materials
// ============================================================

var scene = noa.rendering.getScene()

// Body — bright green little dudes
var kaboomerBodyMat = noa.rendering.makeStandardMaterial('kaboomer_body')
kaboomerBodyMat.diffuseColor = new Color3(0.30, 0.75, 0.35)
kaboomerBodyMat.ambientColor = new Color3(0.30, 0.75, 0.35)
kaboomerBodyMat.emissiveColor = new Color3(0.04, 0.10, 0.04)
kaboomerBodyMat.specularColor = new Color3(0.1, 0.1, 0.1)

var kaboomerBellyMat = noa.rendering.makeStandardMaterial('kaboomer_belly')
kaboomerBellyMat.diffuseColor = new Color3(0.55, 0.88, 0.50)
kaboomerBellyMat.ambientColor = new Color3(0.55, 0.88, 0.50)
kaboomerBellyMat.emissiveColor = new Color3(0.07, 0.11, 0.06)
kaboomerBellyMat.specularColor = new Color3(0.1, 0.1, 0.1)

var kaboomerHeadMat = noa.rendering.makeStandardMaterial('kaboomer_head')
kaboomerHeadMat.diffuseColor = new Color3(0.35, 0.80, 0.40)
kaboomerHeadMat.ambientColor = new Color3(0.35, 0.80, 0.40)
kaboomerHeadMat.emissiveColor = new Color3(0.04, 0.10, 0.05)
kaboomerHeadMat.specularColor = new Color3(0.1, 0.1, 0.1)

// Face
var kaboomerEyeWhiteMat = noa.rendering.makeStandardMaterial('kaboomer_eye_white')
kaboomerEyeWhiteMat.diffuseColor = new Color3(0.95, 0.95, 0.95)
kaboomerEyeWhiteMat.ambientColor = new Color3(0.95, 0.95, 0.95)
kaboomerEyeWhiteMat.emissiveColor = new Color3(0.12, 0.12, 0.12)
kaboomerEyeWhiteMat.specularColor = new Color3(0.1, 0.1, 0.1)

var kaboomerPupilMat = noa.rendering.makeStandardMaterial('kaboomer_pupil')
kaboomerPupilMat.diffuseColor = new Color3(0.08, 0.08, 0.08)
kaboomerPupilMat.ambientColor = new Color3(0.08, 0.08, 0.08)
kaboomerPupilMat.emissiveColor = new Color3(0.01, 0.01, 0.01)
kaboomerPupilMat.specularColor = new Color3(0.3, 0.3, 0.3)

var kaboomerMouthMat = noa.rendering.makeStandardMaterial('kaboomer_mouth')
kaboomerMouthMat.diffuseColor = new Color3(0.15, 0.40, 0.15)
kaboomerMouthMat.ambientColor = new Color3(0.15, 0.40, 0.15)
kaboomerMouthMat.emissiveColor = new Color3(0.02, 0.05, 0.02)
kaboomerMouthMat.specularColor = new Color3(0.0, 0.0, 0.0)

// Silly hats
var hatRedMat = noa.rendering.makeStandardMaterial('hat_red')
hatRedMat.diffuseColor = new Color3(0.90, 0.15, 0.15)
hatRedMat.ambientColor = new Color3(0.90, 0.15, 0.15)
hatRedMat.emissiveColor = new Color3(0.12, 0.02, 0.02)
hatRedMat.specularColor = new Color3(0.2, 0.2, 0.2)

var hatYellowMat = noa.rendering.makeStandardMaterial('hat_yellow')
hatYellowMat.diffuseColor = new Color3(0.95, 0.85, 0.15)
hatYellowMat.ambientColor = new Color3(0.95, 0.85, 0.15)
hatYellowMat.emissiveColor = new Color3(0.12, 0.10, 0.02)
hatYellowMat.specularColor = new Color3(0.2, 0.2, 0.2)

var hatBlueMat = noa.rendering.makeStandardMaterial('hat_blue')
hatBlueMat.diffuseColor = new Color3(0.15, 0.30, 0.90)
hatBlueMat.ambientColor = new Color3(0.15, 0.30, 0.90)
hatBlueMat.emissiveColor = new Color3(0.02, 0.04, 0.12)
hatBlueMat.specularColor = new Color3(0.2, 0.2, 0.2)

var hatPurpleMat = noa.rendering.makeStandardMaterial('hat_purple')
hatPurpleMat.diffuseColor = new Color3(0.70, 0.20, 0.85)
hatPurpleMat.ambientColor = new Color3(0.70, 0.20, 0.85)
hatPurpleMat.emissiveColor = new Color3(0.09, 0.02, 0.10)
hatPurpleMat.specularColor = new Color3(0.2, 0.2, 0.2)

var hatWhiteMat = noa.rendering.makeStandardMaterial('hat_white')
hatWhiteMat.diffuseColor = new Color3(0.95, 0.95, 0.95)
hatWhiteMat.ambientColor = new Color3(0.95, 0.95, 0.95)
hatWhiteMat.emissiveColor = new Color3(0.12, 0.12, 0.12)
hatWhiteMat.specularColor = new Color3(0.1, 0.1, 0.1)

var hatBlackMat = noa.rendering.makeStandardMaterial('hat_black')
hatBlackMat.diffuseColor = new Color3(0.12, 0.12, 0.12)
hatBlackMat.ambientColor = new Color3(0.12, 0.12, 0.12)
hatBlackMat.emissiveColor = new Color3(0.02, 0.02, 0.02)
hatBlackMat.specularColor = new Color3(0.1, 0.1, 0.1)

var hatOrangeMat = noa.rendering.makeStandardMaterial('hat_orange')
hatOrangeMat.diffuseColor = new Color3(0.95, 0.55, 0.10)
hatOrangeMat.ambientColor = new Color3(0.95, 0.55, 0.10)
hatOrangeMat.emissiveColor = new Color3(0.12, 0.07, 0.01)
hatOrangeMat.specularColor = new Color3(0.2, 0.2, 0.2)

// Bomb materials
var bombBodyMat = noa.rendering.makeStandardMaterial('bomb_body')
bombBodyMat.diffuseColor = new Color3(0.15, 0.15, 0.18)
bombBodyMat.ambientColor = new Color3(0.15, 0.15, 0.18)
bombBodyMat.specularColor = new Color3(0.3, 0.3, 0.3)

var bombFuseMat = noa.rendering.makeStandardMaterial('bomb_fuse')
bombFuseMat.diffuseColor = new Color3(0.85, 0.70, 0.30)
bombFuseMat.ambientColor = new Color3(0.85, 0.70, 0.30)
bombFuseMat.specularColor = new Color3(0.1, 0.1, 0.1)

var bombSparkMat = noa.rendering.makeStandardMaterial('bomb_spark')
bombSparkMat.diffuseColor = new Color3(1.0, 0.95, 0.3)
bombSparkMat.emissiveColor = new Color3(1.0, 0.7, 0.2)
bombSparkMat.specularColor = new Color3(0.0, 0.0, 0.0)

var explosionMat = noa.rendering.makeStandardMaterial('explosion_flash')
explosionMat.diffuseColor = new Color3(1.0, 0.6, 0.1)
explosionMat.emissiveColor = new Color3(1.0, 0.5, 0.0)
explosionMat.specularColor = new Color3(0.0, 0.0, 0.0)
explosionMat.alpha = 0.8


// ============================================================
//   Hat builders — each returns meshes parented to the head
// ============================================================

var hatBuilders = [
    // 0: Party hat (cone-like pyramid)
    function buildPartyHat(root, headY) {
        var hatName = 'party'
        // Cone base
        var brim = CreateBox(hatName + '-brim', { width: 0.30, height: 0.04, depth: 0.30 }, scene)
        brim.material = hatRedMat
        brim.parent = root
        brim.position.y = headY + 0.16

        // Cone body (tapered stack of boxes)
        var cone1 = CreateBox(hatName + '-c1', { width: 0.24, height: 0.10, depth: 0.24 }, scene)
        cone1.material = hatRedMat
        cone1.parent = root
        cone1.position.y = headY + 0.23

        var cone2 = CreateBox(hatName + '-c2', { width: 0.18, height: 0.10, depth: 0.18 }, scene)
        cone2.material = hatYellowMat
        cone2.parent = root
        cone2.position.y = headY + 0.33

        var cone3 = CreateBox(hatName + '-c3', { width: 0.10, height: 0.10, depth: 0.10 }, scene)
        cone3.material = hatBlueMat
        cone3.parent = root
        cone3.position.y = headY + 0.43

        // Pom-pom on top
        var pom = CreateBox(hatName + '-pom', { width: 0.08, height: 0.08, depth: 0.08 }, scene)
        pom.material = hatWhiteMat
        pom.parent = root
        pom.position.y = headY + 0.51

        return [brim, cone1, cone2, cone3, pom]
    },

    // 1: Top hat (classic gentleman)
    function buildTopHat(root, headY) {
        var hatName = 'tophat'
        var brim = CreateBox(hatName + '-brim', { width: 0.40, height: 0.03, depth: 0.40 }, scene)
        brim.material = hatBlackMat
        brim.parent = root
        brim.position.y = headY + 0.16

        var crown = CreateBox(hatName + '-crown', { width: 0.26, height: 0.30, depth: 0.26 }, scene)
        crown.material = hatBlackMat
        crown.parent = root
        crown.position.y = headY + 0.33

        // Ribbon band
        var band = CreateBox(hatName + '-band', { width: 0.27, height: 0.04, depth: 0.27 }, scene)
        band.material = hatRedMat
        band.parent = root
        band.position.y = headY + 0.22

        return [brim, crown, band]
    },

    // 2: Propeller beanie
    function buildPropellerBeanie(root, headY) {
        var hatName = 'beanie'
        // Beanie cap
        var cap = CreateBox(hatName + '-cap', { width: 0.32, height: 0.12, depth: 0.32 }, scene)
        cap.material = hatBlueMat
        cap.parent = root
        cap.position.y = headY + 0.20

        // Stripe
        var stripe = CreateBox(hatName + '-stripe', { width: 0.33, height: 0.04, depth: 0.33 }, scene)
        stripe.material = hatYellowMat
        stripe.parent = root
        stripe.position.y = headY + 0.18

        // Propeller hub
        var hub = CreateBox(hatName + '-hub', { width: 0.06, height: 0.06, depth: 0.06 }, scene)
        hub.material = hatWhiteMat
        hub.parent = root
        hub.position.y = headY + 0.30

        // Propeller blades (the pivot will be spun in animation)
        var propPivot = new Mesh(hatName + '-prop-pivot', scene)
        propPivot.isVisible = false
        propPivot.parent = root
        propPivot.position.y = headY + 0.32

        var blade1 = CreateBox(hatName + '-blade1', { width: 0.28, height: 0.02, depth: 0.06 }, scene)
        blade1.material = hatRedMat
        blade1.parent = propPivot

        var blade2 = CreateBox(hatName + '-blade2', { width: 0.06, height: 0.02, depth: 0.28 }, scene)
        blade2.material = hatYellowMat
        blade2.parent = propPivot

        return { meshes: [cap, stripe, hub, blade1, blade2], propPivot: propPivot }
    },

    // 3: Wizard hat (tall, floppy, with stars)
    function buildWizardHat(root, headY) {
        var hatName = 'wizard'
        var brim = CreateBox(hatName + '-brim', { width: 0.42, height: 0.03, depth: 0.42 }, scene)
        brim.material = hatPurpleMat
        brim.parent = root
        brim.position.y = headY + 0.16

        var mid = CreateBox(hatName + '-mid', { width: 0.26, height: 0.18, depth: 0.26 }, scene)
        mid.material = hatPurpleMat
        mid.parent = root
        mid.position.y = headY + 0.28

        var top = CreateBox(hatName + '-top', { width: 0.16, height: 0.16, depth: 0.16 }, scene)
        top.material = hatPurpleMat
        top.parent = root
        top.position.y = headY + 0.44

        var tip = CreateBox(hatName + '-tip', { width: 0.08, height: 0.10, depth: 0.08 }, scene)
        tip.material = hatPurpleMat
        tip.parent = root
        tip.position.y = headY + 0.55
        tip.position.x = 0.04  // slightly tilted/floppy

        // Stars on the hat
        var star1 = CreateBox(hatName + '-star1', { width: 0.05, height: 0.05, depth: 0.02 }, scene)
        star1.material = hatYellowMat
        star1.parent = root
        star1.position.set(0.12, headY + 0.30, -0.14)

        var star2 = CreateBox(hatName + '-star2', { width: 0.04, height: 0.04, depth: 0.02 }, scene)
        star2.material = hatYellowMat
        star2.parent = root
        star2.position.set(-0.08, headY + 0.40, 0.14)

        return [brim, mid, top, tip, star1, star2]
    },

    // 4: Chef hat (tall white poofy thing)
    function buildChefHat(root, headY) {
        var hatName = 'chef'
        var band = CreateBox(hatName + '-band', { width: 0.32, height: 0.06, depth: 0.32 }, scene)
        band.material = hatWhiteMat
        band.parent = root
        band.position.y = headY + 0.18

        var poof1 = CreateBox(hatName + '-poof1', { width: 0.30, height: 0.14, depth: 0.30 }, scene)
        poof1.material = hatWhiteMat
        poof1.parent = root
        poof1.position.y = headY + 0.30

        var poof2 = CreateBox(hatName + '-poof2', { width: 0.28, height: 0.12, depth: 0.28 }, scene)
        poof2.material = hatWhiteMat
        poof2.parent = root
        poof2.position.y = headY + 0.42

        var poof3 = CreateBox(hatName + '-poof3', { width: 0.22, height: 0.08, depth: 0.22 }, scene)
        poof3.material = hatWhiteMat
        poof3.parent = root
        poof3.position.y = headY + 0.50

        return [band, poof1, poof2, poof3]
    },
]


// ============================================================
//   Kaboomer mesh builder
// ============================================================

function createKaboomerMesh(hatIndex) {
    var root = new Mesh('kaboomer-root', scene)
    root.isVisible = false

    // --- Body (round-ish, short and stout) ---
    var body = CreateBox('kab-body', { width: 0.35, height: 0.28, depth: 0.30 }, scene)
    body.material = kaboomerBodyMat
    body.parent = root
    body.position.y = 0.22

    // Belly (lighter patch on front)
    var belly = CreateBox('kab-belly', { width: 0.22, height: 0.18, depth: 0.02 }, scene)
    belly.material = kaboomerBellyMat
    belly.parent = root
    belly.position.set(0, 0.22, -0.16)

    // --- Head (big and round — oversized for goofiness) ---
    var headY = 0.48
    var head = CreateBox('kab-head', { width: 0.34, height: 0.30, depth: 0.32 }, scene)
    head.material = kaboomerHeadMat
    head.parent = root
    head.position.y = headY

    // --- Big goofy eyes ---
    var eyeWhiteL = CreateBox('kab-eyew-l', { width: 0.12, height: 0.12, depth: 0.02 }, scene)
    eyeWhiteL.material = kaboomerEyeWhiteMat
    eyeWhiteL.parent = root
    eyeWhiteL.position.set(-0.08, headY + 0.02, -0.17)

    var eyeWhiteR = CreateBox('kab-eyew-r', { width: 0.12, height: 0.12, depth: 0.02 }, scene)
    eyeWhiteR.material = kaboomerEyeWhiteMat
    eyeWhiteR.parent = root
    eyeWhiteR.position.set(0.08, headY + 0.02, -0.17)

    var pupilL = CreateBox('kab-pupil-l', { width: 0.06, height: 0.07, depth: 0.02 }, scene)
    pupilL.material = kaboomerPupilMat
    pupilL.parent = root
    pupilL.position.set(-0.07, headY + 0.01, -0.19)

    var pupilR = CreateBox('kab-pupil-r', { width: 0.06, height: 0.07, depth: 0.02 }, scene)
    pupilR.material = kaboomerPupilMat
    pupilR.parent = root
    pupilR.position.set(0.09, headY + 0.01, -0.19)

    // --- Big silly grin ---
    var mouth = CreateBox('kab-mouth', { width: 0.16, height: 0.04, depth: 0.02 }, scene)
    mouth.material = kaboomerMouthMat
    mouth.parent = root
    mouth.position.set(0, headY - 0.08, -0.17)

    // Grin corners (angled up)
    var grinL = CreateBox('kab-grin-l', { width: 0.04, height: 0.03, depth: 0.02 }, scene)
    grinL.material = kaboomerMouthMat
    grinL.parent = root
    grinL.position.set(-0.09, headY - 0.06, -0.17)

    var grinR = CreateBox('kab-grin-r', { width: 0.04, height: 0.03, depth: 0.02 }, scene)
    grinR.material = kaboomerMouthMat
    grinR.parent = root
    grinR.position.set(0.09, headY - 0.06, -0.17)

    // --- Stubby little arms ---
    var armL = CreateBox('kab-arm-l', { width: 0.10, height: 0.16, depth: 0.10 }, scene)
    armL.material = kaboomerBodyMat
    armL.parent = root
    armL.position.set(-0.22, 0.22, 0)

    var armR = CreateBox('kab-arm-r', { width: 0.10, height: 0.16, depth: 0.10 }, scene)
    armR.material = kaboomerBodyMat
    armR.parent = root
    armR.position.set(0.22, 0.22, 0)

    // --- Stubby little legs ---
    var legL = CreateBox('kab-leg-l', { width: 0.12, height: 0.12, depth: 0.12 }, scene)
    legL.material = kaboomerBodyMat
    legL.parent = root
    legL.position.set(-0.10, 0.06, 0)

    var legR = CreateBox('kab-leg-r', { width: 0.12, height: 0.12, depth: 0.12 }, scene)
    legR.material = kaboomerBodyMat
    legR.parent = root
    legR.position.set(0.10, 0.06, 0)

    // Little feet (slightly bigger than legs, sticking out front)
    var footL = CreateBox('kab-foot-l', { width: 0.14, height: 0.04, depth: 0.16 }, scene)
    footL.material = kaboomerBellyMat
    footL.parent = root
    footL.position.set(-0.10, 0.01, -0.02)

    var footR = CreateBox('kab-foot-r', { width: 0.14, height: 0.04, depth: 0.16 }, scene)
    footR.material = kaboomerBellyMat
    footR.parent = root
    footR.position.set(0.10, 0.01, -0.02)

    // --- Build the silly hat ---
    var propPivot = null
    var hatResult = hatBuilders[hatIndex](root, headY)

    // The propeller beanie returns an object with a propPivot
    if (hatResult && hatResult.propPivot) {
        propPivot = hatResult.propPivot
    }

    // Register all meshes
    registerCreatureMesh(root, [body], setCreatureShadows)

    return {
        root: root,
        head: head,
        armL: armL,
        armR: armR,
        legL: legL,
        legR: legR,
        propPivot: propPivot,
    }
}


// ============================================================
//   Bomb mesh builder
// ============================================================

function createBombMesh() {
    var root = new Mesh('bomb-root', scene)
    root.isVisible = false

    // Round-ish bomb body
    var bombBody = CreateBox('bomb-body', { width: 0.22, height: 0.22, depth: 0.22 }, scene)
    bombBody.material = bombBodyMat
    bombBody.parent = root
    bombBody.position.y = 0.11

    // Top nub where fuse goes
    var nub = CreateBox('bomb-nub', { width: 0.08, height: 0.06, depth: 0.08 }, scene)
    nub.material = bombBodyMat
    nub.parent = root
    nub.position.y = 0.24

    // Fuse (thin vertical stick)
    var fuse = CreateBox('bomb-fuse', { width: 0.03, height: 0.12, depth: 0.03 }, scene)
    fuse.material = bombFuseMat
    fuse.parent = root
    fuse.position.y = 0.32
    fuse.rotation.z = 0.3  // slightly tilted

    // Spark at the end of fuse
    var spark = CreateBox('bomb-spark', { width: 0.06, height: 0.06, depth: 0.06 }, scene)
    spark.material = bombSparkMat
    spark.parent = root
    spark.position.y = 0.38
    spark.position.x = 0.03

    registerCreatureMesh(root, [bombBody], setCreatureShadows)

    return {
        root: root,
        spark: spark,
        fuse: fuse,
    }
}


// ============================================================
//   Explosion visual effect
// ============================================================

function createExplosionEffect(x, y, z) {
    // A brief expanding flash mesh
    var root = new Mesh('explosion-root', scene)
    root.isVisible = false
    root.position.set(x, y, z)

    var flash = CreateBox('explosion-flash', { width: 0.5, height: 0.5, depth: 0.5 }, scene)
    flash.material = explosionMat
    flash.parent = root

    noa.rendering.addMeshToScene(flash)
    noa.rendering.addMeshToScene(root)

    var lifeTime = 0
    var maxLife = 400  // ms

    var effect = {
        root: root,
        flash: flash,
        lifeTime: lifeTime,
        maxLife: maxLife,
        done: false,
    }
    activeExplosions.push(effect)
    return effect
}


// ============================================================
//   Bomb entity tracking & detonation
// ============================================================

var activeBombs = []
var activeExplosions = []
var BOMB_FUSE_TIME = 2000  // 2 seconds before detonation
var BOMB_BLAST_RADIUS = 2  // blocks radius for destruction

function placeBomb(x, y, z) {
    var bombMesh = createBombMesh()

    var eid = noa.entities.add(
        [x, y + 0.1, z],
        0.22,           // width
        0.22,           // height
        bombMesh.root,
        [0, 0, 0],
        true,           // physics
        false           // no shadow (it's small)
    )

    // Give the bomb some physics so it sits on the ground
    noa.entities.addComponent(eid, noa.entities.names.collideTerrain)

    var bomb = {
        eid: eid,
        mesh: bombMesh,
        fuseTimer: BOMB_FUSE_TIME,
        sparkPhase: 0,
        detonated: false,
    }
    activeBombs.push(bomb)
    console.log('[worldcraft] Bomb placed at', x.toFixed(1), y.toFixed(1), z.toFixed(1))
    return bomb
}

function detonateBomb(bomb) {
    if (bomb.detonated) return
    bomb.detonated = true

    var posData = noa.entities.getPositionData(bomb.eid)
    if (!posData) return

    var pos = posData.position
    var cx = Math.floor(pos[0])
    var cy = Math.floor(pos[1])
    var cz = Math.floor(pos[2])

    console.log('[worldcraft] KABOOM at', cx, cy, cz)

    // Create explosion visual
    createExplosionEffect(pos[0], pos[1] + 0.5, pos[2])

    // Destroy blocks in a small radius (spherical pattern)
    var r = BOMB_BLAST_RADIUS
    for (var dx = -r; dx <= r; dx++) {
        for (var dy = -r; dy <= r; dy++) {
            for (var dz = -r; dz <= r; dz++) {
                var dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
                if (dist <= r) {
                    var bx = cx + dx
                    var by = cy + dy
                    var bz = cz + dz
                    var blockId = noa.getBlock(bx, by, bz)
                    // Don't destroy water, bedrock, or air
                    if (blockId !== 0 && blockId !== 4 && blockId !== 8) {
                        noa.setBlock(0, bx, by, bz)
                    }
                }
            }
        }
    }

    // Remove bomb entity
    noa.entities.deleteEntity(bomb.eid)

    // Dispose bomb mesh
    bomb.mesh.root.getChildMeshes().forEach(function (m) { m.dispose() })
    bomb.mesh.root.dispose()
}


// ============================================================
//   Kaboomer entity spawning
// ============================================================

var KABOOMER_WIDTH = 0.40
var KABOOMER_HEIGHT = 0.55
var NUM_KABOOMERS = 5
var SPAWN_RADIUS = 30

var kaboomerEntities = []

function spawnKaboomer(px, py, pz) {
    var hatIndex = Math.floor(Math.random() * hatBuilders.length)
    var mesh = createKaboomerMesh(hatIndex)

    var eid = noa.entities.add(
        [px, py, pz],
        KABOOMER_WIDTH,
        KABOOMER_HEIGHT,
        mesh.root,
        [0, 0, 0],
        true,
        true
    )

    noa.entities.addComponent(eid, noa.entities.names.movement, {
        maxSpeed: 2.5,
        moveForce: 14,
        responsiveness: 10,
        runningFriction: 0,
        standingFriction: 2,
        jumpImpulse: 8,
        jumpForce: 8,
        jumpTime: 250,
        airJumps: 0,
    })

    noa.entities.addComponent(eid, noa.entities.names.collideTerrain)

    var kaboomer = {
        eid: eid,
        mesh: mesh,
        hatIndex: hatIndex,
        walkPhase: Math.random() * Math.PI * 2,
        aiTimer: 0,
        aiAction: 'idle',      // 'idle', 'walk', 'jump_prep', 'jumping', 'landed'
        targetHeading: 0,
        wasInAir: false,        // track if we were airborne last tick
        justLanded: false,      // true the tick we land
        bombCooldown: 0,        // cooldown between bomb placements
        jumpPrepTimer: 0,       // wind-up before jump
        celebrateTimer: 0,      // little celebration after landing
        totalBombsPlaced: 0,
        propellerSpeed: 0,      // for beanie hat animation
        squashAmount: 0,        // squash & stretch effect
        bouncePhase: 0,         // idle bounce animation
    }
    kaboomerEntities.push(kaboomer)

    var hatName = ['Party Hat', 'Top Hat', 'Propeller Beanie', 'Wizard Hat', 'Chef Hat'][hatIndex]
    console.log('[worldcraft] Kaboomer spawned at', px.toFixed(1), py.toFixed(1), pz.toFixed(1),
        'wearing:', hatName, 'eid:', eid)
    return kaboomer
}


// ============================================================
//   Initial spawn (delayed for terrain generation)
// ============================================================

function removeAllKaboomers() {
    for (var i = kaboomerEntities.length - 1; i >= 0; i--) {
        noa.entities.deleteEntity(kaboomerEntities[i].eid)
    }
    kaboomerEntities.length = 0
    console.log('[worldcraft] All kaboomers removed')
}

function spawnAllKaboomers() {
    if (!isCreatureEnabled('kaboomers')) return
    var playerPos = noa.entities.getPositionData(noa.playerEntity).position
    var spawned = 0

    for (var attempt = 0; attempt < 100 && spawned < NUM_KABOOMERS; attempt++) {
        var angle = Math.random() * Math.PI * 2
        var dist = 10 + Math.random() * SPAWN_RADIUS
        var sx = Math.floor(playerPos[0] + Math.cos(angle) * dist)
        var sz = Math.floor(playerPos[2] + Math.sin(angle) * dist)
        var sy = getTerrainHeight(sx, sz, 40)

        if (sy > 10 && sy < 50) {
            spawnKaboomer(sx + 0.5, sy + 0.5, sz + 0.5)
            spawned++
        }
    }

    console.log('[worldcraft] Spawned', spawned, 'Bomb Kaboomers!')
}

registerCreature('kaboomers', 'Kaboomers', {
    onEnable: function () { spawnAllKaboomers() },
    onDisable: function () { removeAllKaboomers() },
})

setTimeout(function () {
    spawnAllKaboomers()
}, 5000)  // after pigs and diggers


// ============================================================
//   Kaboomer AI — waddle, jump, and place bombs!
// ============================================================

function updateKaboomerAI(kab, dt) {
    kab.aiTimer -= dt
    if (kab.bombCooldown > 0) kab.bombCooldown -= dt
    if (kab.celebrateTimer > 0) kab.celebrateTimer -= dt

    // --- Check landing detection ---
    var physState = noa.entities.getPhysics(kab.eid)
    var isInAir = true
    if (physState && physState.body) {
        // noa physics body — check if resting on ground
        isInAir = !physState.body.resting[1]  // resting[1] < 0 means resting on ground below
        if (physState.body.resting[1] < 0) isInAir = false
    }

    // Detect the moment of landing
    if (kab.wasInAir && !isInAir) {
        kab.justLanded = true

        // Place a bomb on landing!
        if (kab.bombCooldown <= 0 && kab.aiAction === 'jumping') {
            var posData = noa.entities.getPositionData(kab.eid)
            if (posData) {
                var pos = posData.position
                placeBomb(pos[0], pos[1], pos[2])
                kab.totalBombsPlaced++
                kab.bombCooldown = 6000 + Math.random() * 8000  // 6-14s between bombs
                console.log('[worldcraft] Kaboomer', kab.eid, 'has placed', kab.totalBombsPlaced, 'bombs!')
            }
            kab.aiAction = 'landed'
            kab.celebrateTimer = 600
            kab.aiTimer = 600
            kab.squashAmount = 1.0  // squash on landing
        }
    } else {
        kab.justLanded = false
    }
    kab.wasInAir = isInAir

    // --- State machine ---
    var moveState = noa.entities.getMovement(kab.eid)
    if (!moveState) return

    if (kab.aiTimer <= 0) {
        var rand = Math.random()

        if (rand < 0.35) {
            // Prepare to jump!
            kab.aiAction = 'jump_prep'
            kab.jumpPrepTimer = 400 + Math.random() * 300
            kab.aiTimer = kab.jumpPrepTimer
            kab.targetHeading = Math.random() * Math.PI * 2
        } else if (rand < 0.70) {
            // Waddle around
            kab.aiAction = 'walk'
            kab.targetHeading = Math.random() * Math.PI * 2
            kab.aiTimer = 1200 + Math.random() * 2000
        } else {
            // Idle — look around
            kab.aiAction = 'idle'
            kab.aiTimer = 600 + Math.random() * 1500
        }
    }

    switch (kab.aiAction) {
        case 'walk':
            moveState.heading = kab.targetHeading
            moveState.running = true
            moveState.jumping = false
            break

        case 'jump_prep':
            // Stand still and crouch (wind up)
            moveState.running = false
            moveState.jumping = false
            kab.jumpPrepTimer -= dt

            if (kab.jumpPrepTimer <= 0) {
                // JUMP!
                kab.aiAction = 'jumping'
                moveState.heading = kab.targetHeading
                moveState.running = true
                moveState.jumping = true
                kab.aiTimer = 2000  // max time in jumping state
            }
            break

        case 'jumping':
            moveState.heading = kab.targetHeading
            moveState.running = true
            // Stop requesting jump after a short time (let physics handle it)
            if (isInAir) {
                moveState.jumping = false
            }
            break

        case 'landed':
            // Brief celebration after landing
            moveState.running = false
            moveState.jumping = false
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

var LEG_WADDLE_SPEED = 10
var LEG_WADDLE_ANGLE = 0.6
var ARM_FLAP_SPEED = 12
var ARM_FLAP_ANGLE = 0.8

function animateKaboomer(kab, dt) {
    var mesh = kab.mesh
    var dtSec = dt / 1000

    // Squash & stretch decay
    if (kab.squashAmount > 0) {
        kab.squashAmount *= decay(0.90, dt)
        if (kab.squashAmount < 0.01) kab.squashAmount = 0
    }

    // Apply squash (compress Y, expand X/Z)
    var squashY = 1.0 - kab.squashAmount * 0.3
    var squashXZ = 1.0 + kab.squashAmount * 0.15
    mesh.root.scaling.set(squashXZ, squashY, squashXZ)

    // Propeller beanie spin
    if (mesh.propPivot) {
        if (kab.aiAction === 'jumping' || kab.aiAction === 'walk') {
            kab.propellerSpeed = Math.min(kab.propellerSpeed + dtSec * 15, 20)
        } else {
            kab.propellerSpeed *= decay(0.95, dt)
        }
        mesh.propPivot.rotation.y += kab.propellerSpeed * dtSec
    }

    // Face movement direction
    var moveState = noa.entities.getMovement(kab.eid)
    if (moveState) {
        mesh.root.rotation.y = moveState.heading + Math.PI
    }

    switch (kab.aiAction) {
        case 'walk':
            // Happy waddling
            kab.walkPhase += LEG_WADDLE_SPEED * dtSec
            var legSwing = Math.sin(kab.walkPhase) * LEG_WADDLE_ANGLE

            mesh.legL.rotation.x = legSwing
            mesh.legR.rotation.x = -legSwing

            // Arms swing opposite to legs
            mesh.armL.rotation.x = -legSwing * 0.5
            mesh.armR.rotation.x = legSwing * 0.5

            // Body sway (side to side)
            mesh.root.rotation.z = Math.sin(kab.walkPhase) * 0.08

            // Head bob
            mesh.head.position.y = 0.48 + Math.sin(kab.walkPhase * 2) * 0.02
            break

        case 'jump_prep':
            // Crouch down — legs bend, body lowers
            var prepProgress = 1.0 - (kab.jumpPrepTimer / 500)
            prepProgress = Math.min(prepProgress, 1.0)

            // Squish down
            var crouch = prepProgress * 0.15
            mesh.head.position.y = 0.48 - crouch
            mesh.legL.rotation.x = prepProgress * 0.3
            mesh.legR.rotation.x = prepProgress * 0.3

            // Arms pull back
            mesh.armL.rotation.x = prepProgress * 0.5
            mesh.armR.rotation.x = prepProgress * 0.5
            mesh.armL.rotation.z = -prepProgress * 0.3
            mesh.armR.rotation.z = prepProgress * 0.3

            // Excited wiggle
            mesh.root.rotation.z = Math.sin(prepProgress * 20) * 0.05
            break

        case 'jumping':
            // In the air — arms flap wildly, legs dangle
            kab.walkPhase += ARM_FLAP_SPEED * dtSec
            var flap = Math.sin(kab.walkPhase) * ARM_FLAP_ANGLE

            mesh.armL.rotation.z = -0.5 + flap
            mesh.armR.rotation.z = 0.5 - flap
            mesh.armL.rotation.x = 0
            mesh.armR.rotation.x = 0

            // Legs dangle
            mesh.legL.rotation.x = 0.2
            mesh.legR.rotation.x = 0.2

            // Head looks down slightly
            mesh.head.position.y = 0.46
            break

        case 'landed':
            // Brief celebration bounce
            kab.bouncePhase += dtSec * 15
            var celebBounce = Math.sin(kab.bouncePhase) * 0.05 * (kab.celebrateTimer / 600)

            mesh.head.position.y = 0.48 + Math.abs(celebBounce)

            // Arms wave in celebration
            mesh.armL.rotation.z = -0.8 + Math.sin(kab.bouncePhase * 2) * 0.4
            mesh.armR.rotation.z = 0.8 - Math.sin(kab.bouncePhase * 2) * 0.4
            mesh.armL.rotation.x = 0
            mesh.armR.rotation.x = 0

            // Legs neutral
            var landedDecay85 = decay(0.85, dt)
            var landedDecay90 = decay(0.90, dt)
            mesh.legL.rotation.x *= landedDecay85
            mesh.legR.rotation.x *= landedDecay85
            mesh.root.rotation.z *= landedDecay90
            break

        default:  // idle
            // Gentle idle bounce
            kab.bouncePhase += dtSec * 3
            var idleBounce = Math.sin(kab.bouncePhase) * 0.01

            var idleDecay85 = decay(0.85, dt)
            var idleDecay90 = decay(0.90, dt)
            mesh.head.position.y = 0.48 + idleBounce
            mesh.legL.rotation.x *= idleDecay85
            mesh.legR.rotation.x *= idleDecay85
            mesh.armL.rotation.x *= idleDecay85
            mesh.armR.rotation.x *= idleDecay85
            mesh.armL.rotation.z *= idleDecay85
            mesh.armR.rotation.z *= idleDecay85
            mesh.root.rotation.z *= idleDecay90
            break
    }
}


// ============================================================
//   Bomb tick & explosion animation
// ============================================================

function updateBombs(dt) {
    for (var i = activeBombs.length - 1; i >= 0; i--) {
        var bomb = activeBombs[i]

        if (bomb.detonated) {
            activeBombs.splice(i, 1)
            continue
        }

        // Check entity still exists
        var posData = noa.entities.getPositionData(bomb.eid)
        if (!posData) {
            activeBombs.splice(i, 1)
            continue
        }

        bomb.fuseTimer -= dt
        bomb.sparkPhase += dt * 0.02

        // Spark flicker
        var sparkScale = 0.8 + Math.sin(bomb.sparkPhase * 15) * 0.4
        bomb.mesh.spark.scaling.set(sparkScale, sparkScale, sparkScale)

        // Bomb pulsing as fuse gets shorter (faster near end)
        var urgency = 1.0 - (bomb.fuseTimer / BOMB_FUSE_TIME)
        var pulseSpeed = 5 + urgency * 20
        var pulseAmount = 1.0 + Math.sin(bomb.sparkPhase * pulseSpeed) * urgency * 0.1
        bomb.mesh.root.scaling.set(pulseAmount, pulseAmount, pulseAmount)

        // DETONATE!
        if (bomb.fuseTimer <= 0) {
            detonateBomb(bomb)
        }
    }
}

function updateExplosions(dt) {
    for (var i = activeExplosions.length - 1; i >= 0; i--) {
        var exp = activeExplosions[i]
        exp.lifeTime += dt

        if (exp.lifeTime >= exp.maxLife) {
            // Clean up
            exp.flash.dispose()
            exp.root.dispose()
            activeExplosions.splice(i, 1)
            continue
        }

        // Expand and fade
        var progress = exp.lifeTime / exp.maxLife
        var scale = 0.5 + progress * 2.5
        exp.flash.scaling.set(scale, scale, scale)

        // Fade out
        if (exp.flash.material) {
            exp.flash.material.alpha = (1.0 - progress) * 0.8
        }
    }
}


// ============================================================
//   Main tick & render hooks
// ============================================================

noa.on('tick', function (dt) {
    // Update kaboomers
    for (var i = kaboomerEntities.length - 1; i >= 0; i--) {
        var kab = kaboomerEntities[i]

        var posData = noa.entities.getPositionData(kab.eid)
        if (!posData) {
            kaboomerEntities.splice(i, 1)
            continue
        }

        if (posData.position[1] < -50) {
            noa.entities.deleteEntity(kab.eid)
            kaboomerEntities.splice(i, 1)
            continue
        }

        updateKaboomerAI(kab, dt)
    }

    // Update bombs
    updateBombs(dt)
})

noa.on('beforeRender', function (dt) {
    for (var i = 0; i < kaboomerEntities.length; i++) {
        animateKaboomer(kaboomerEntities[i], dt)
    }
    updateExplosions(dt)
})

console.log('[worldcraft] Bomb Kaboomer module loaded!')
