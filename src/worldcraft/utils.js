
import { noa } from './engine'


/*
 *
 *      Shared utility functions for worldcraft
 *
 *      Frame-rate-independent animation helpers,
 *      terrain queries, and creature mesh registration.
 *
 */


// ============================================================
//   Frame-rate-independent animation helpers
// ============================================================

// Reference frame time (60fps)
var REF_DT = 16.67

/**
 * Frame-rate-independent exponential decay toward zero.
 * Use as: value *= decay(factor, dt)
 *
 * @param {number} factor — per-frame decay at 60fps (e.g. 0.85 means lose 15% per frame)
 * @param {number} dt — frame delta in ms
 * @returns {number} the decay multiplier for this frame
 */
export function decay(factor, dt) {
    return Math.pow(factor, dt / REF_DT)
}

/**
 * Frame-rate-independent smoothing toward a target.
 * Use as: value += (target - value) * smooth(factor, dt)
 *
 * @param {number} factor — per-frame lerp fraction at 60fps (e.g. 0.1 means move 10% closer)
 * @param {number} dt — frame delta in ms
 * @returns {number} the interpolation factor for this frame
 */
export function smooth(factor, dt) {
    return 1 - Math.pow(1 - factor, dt / REF_DT)
}


// ============================================================
//   Terrain height query (shared across all creature files)
// ============================================================

/**
 * Get the terrain surface height at (x, z) by scanning downward.
 * Returns the Y coordinate just above the topmost solid block.
 *
 * @param {number} x — world X (integer)
 * @param {number} z — world Z (integer)
 * @param {number} [maxY=50] — starting Y to scan from (higher = checks more blocks)
 * @returns {number} surface Y, or 15 as default if no solid found
 */
export function getTerrainHeight(x, z, maxY) {
    if (maxY === undefined) maxY = 50
    for (var y = maxY; y > 0; y--) {
        if (noa.getBlock(x, y, z) !== 0) return y + 1
    }
    return 15
}


// ============================================================
//   Creature mesh registration
// ============================================================

/**
 * Register all child meshes of a creature root with noa's rendering,
 * and set up shadow casting for the specified meshes.
 *
 * @param {Mesh} root — creature root mesh
 * @param {Mesh[]} shadowCasters — meshes that should cast shadows (others receive only)
 * @param {function} setCreatureShadows — the shadow setup function from shadows.js
 */
export function registerCreatureMesh(root, shadowCasters, setCreatureShadows) {
    var allMeshes = root.getChildMeshes()
    for (var i = 0; i < allMeshes.length; i++) {
        noa.rendering.addMeshToScene(allMeshes[i])
    }
    setCreatureShadows(root, shadowCasters)
}
