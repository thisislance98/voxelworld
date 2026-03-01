
import { noa } from './engine'

import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent'
import '@babylonjs/core/Rendering/depthRendererSceneComponent'
import { CascadedShadowGenerator } from '@babylonjs/core/Lights/Shadows/cascadedShadowGenerator'


/**
 *
 *      Shadow setup for Minecraft-like world
 *      (adapted from testbed shadows.js)
 *
 */

var scene = noa.rendering.scene
var light = noa.rendering.light
var camera = noa.rendering.camera

// change lighting so shadows show up better (kept moderate for color contrast)
light.diffuse.set(0.6, 0.6, 0.6)
scene.ambientColor.set(0.25, 0.25, 0.28)

// basic shadow generator
var gen = new CascadedShadowGenerator(1024, light, false, camera)
gen.shadowMaxZ = 100
gen.forceBackFacesOnly = true
gen.transparencyShadow = false
gen.lambda = 0.7
gen.darkness = 0.4


// listener to hear when terrain or block meshes are added/removed
noa.on('addingTerrainMesh', (mesh) => {
    setMeshShadows(mesh, true)
})
noa.on('removingTerrainMesh', (mesh) => {
    setMeshShadows(mesh, false)
})


// handler to add/remove shadows to a mesh
var HAS_SHADOWS = 'noa_demo_has_shadows'

export function setMeshShadows(mesh, shadows = false) {
    if (!mesh.metadata) mesh.metadata = {}

    var hasShadows = !!mesh.metadata[HAS_SHADOWS]
    if (shadows === hasShadows) return
    if (shadows) {
        gen.addShadowCaster(mesh, true)
        if (!mesh.isAnInstance) mesh.receiveShadows = true
        mesh.metadata[HAS_SHADOWS] = true
        mesh.resetDrawCache()
    } else {
        gen.removeShadowCaster(mesh, true)
        if (!mesh.isAnInstance) mesh.receiveShadows = false
        mesh.metadata[HAS_SHADOWS] = false
    }
}


/**
 * For creature sub-meshes: receive shadows only (no shadow casting).
 * This is much cheaper than full shadow casting — the shadow map
 * doesn't need to include these meshes.
 */
export function setMeshReceiveShadowsOnly(mesh) {
    if (!mesh.metadata) mesh.metadata = {}
    if (!mesh.isAnInstance) mesh.receiveShadows = true
}


/**
 * Helper for creature mesh registration.
 * Only the listed "big" meshes cast + receive shadows.
 * All other child meshes only receive shadows (no casting).
 * This dramatically cuts shadow caster count.
 *
 * @param {Mesh} root      — creature root mesh
 * @param {Mesh[]} casters — the 1-3 biggest meshes that should cast shadows
 */
export function setCreatureShadows(root, casters) {
    var casterSet = new Set(casters)
    var allMeshes = root.getChildMeshes()
    for (var i = 0; i < allMeshes.length; i++) {
        var m = allMeshes[i]
        if (casterSet.has(m)) {
            setMeshShadows(m, true)
        } else {
            setMeshReceiveShadowsOnly(m)
        }
    }
}


// Expose shadow caster count for diagnostics
export function getShadowCasterCount() {
    return gen.getShadowMap().renderList.length
}
