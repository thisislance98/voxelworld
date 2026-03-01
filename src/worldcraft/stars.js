
import { noa } from './engine'
import { sunState } from './sun'

import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData'
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { Color3 } from '@babylonjs/core/Maths/math.color'

/**
 *
 *      Stars at Night
 *
 *      - 300 stars scattered across a sphere around the camera
 *      - Each star is a small quad facing inward (toward camera)
 *      - Size and color variation for realism
 *      - Fades in at dusk, full brightness at night, fades out at dawn
 *      - Subtle twinkling effect via vertex color animation
 *      - Uses infiniteDistance so stars stay fixed in the sky
 *
 */


// ============================================================
//   Configuration
// ============================================================

var NUM_STARS = 300
var STAR_SPHERE_RADIUS = 185       // slightly inside sun orbit (200)
var MIN_STAR_SIZE = 0.3
var MAX_STAR_SIZE = 1.3
var TWINKLE_UPDATE_INTERVAL = 80   // ms between twinkle updates (perf)


// ============================================================
//   Seeded random for deterministic star placement
// ============================================================

function mulberry32(a) {
    return function () {
        a |= 0
        a = a + 0x6D2B79F5 | 0
        var t = Math.imul(a ^ a >>> 15, 1 | a)
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
        return ((t ^ t >>> 14) >>> 0) / 4294967296
    }
}

var rand = mulberry32(12345)


// ============================================================
//   Build star geometry — one mesh, many quads
// ============================================================

var scene = noa.rendering.getScene()

var positions = []
var indices = []
var normals = []
var colors = []
var vertCount = 0

// Store per-star data for twinkling
var starBaseColors = []    // base RGB per star
var starTwinkle = []       // { phase, speed } per star

for (var i = 0; i < NUM_STARS; i++) {

    // Random point on unit sphere (uniform distribution)
    var theta = rand() * Math.PI * 2
    var phi = Math.acos(2 * rand() - 1)

    var cx = STAR_SPHERE_RADIUS * Math.sin(phi) * Math.cos(theta)
    var cy = STAR_SPHERE_RADIUS * Math.cos(phi)
    var cz = STAR_SPHERE_RADIUS * Math.sin(phi) * Math.sin(theta)

    // Random size — mostly small, a few large bright ones
    var sizeRoll = rand()
    var size
    if (sizeRoll < 0.55) size = MIN_STAR_SIZE + rand() * 0.2         // small
    else if (sizeRoll < 0.85) size = 0.5 + rand() * 0.4              // medium
    else size = 0.9 + rand() * (MAX_STAR_SIZE - 0.9)                 // large

    // Brightness
    var brightness = 0.4 + rand() * 0.6

    // Color variation: white, warm yellow, cool blue
    var colorRoll = rand()
    var cr, cg, cb
    if (colorRoll < 0.65) {
        // white
        cr = brightness
        cg = brightness
        cb = brightness * 0.95
    } else if (colorRoll < 0.82) {
        // warm yellow/orange
        cr = brightness
        cg = brightness * 0.85
        cb = brightness * 0.6
    } else {
        // cool blue
        cr = brightness * 0.75
        cg = brightness * 0.85
        cb = brightness
    }

    starBaseColors.push(cr, cg, cb)
    starTwinkle.push({
        phase: rand() * Math.PI * 2,
        speed: 0.5 + rand() * 2.5,
    })


    // ---- Build a quad facing toward the sphere center ----

    // Normal pointing inward (toward camera at center)
    var nx = -cx, ny = -cy, nz = -cz
    var len = Math.sqrt(nx * nx + ny * ny + nz * nz)
    nx /= len; ny /= len; nz /= len

    // Tangent via cross product with world up
    var upX = 0, upY = 1, upZ = 0
    if (Math.abs(ny) > 0.99) { upX = 1; upY = 0; upZ = 0 }

    var tx = ny * upZ - nz * upY
    var ty = nz * upX - nx * upZ
    var tz = nx * upY - ny * upX
    var tlen = Math.sqrt(tx * tx + ty * ty + tz * tz)
    tx /= tlen; ty /= tlen; tz /= tlen

    // Bitangent
    var bx = ny * tz - nz * ty
    var by = nz * tx - nx * tz
    var bz = nx * ty - ny * tx

    var hs = size / 2

    // 4 corners of the quad
    positions.push(
        cx - tx * hs - bx * hs, cy - ty * hs - by * hs, cz - tz * hs - bz * hs,
        cx + tx * hs - bx * hs, cy + ty * hs - by * hs, cz + tz * hs - bz * hs,
        cx + tx * hs + bx * hs, cy + ty * hs + by * hs, cz + tz * hs + bz * hs,
        cx - tx * hs + bx * hs, cy - ty * hs + by * hs, cz - tz * hs + bz * hs
    )

    // Normals — all point inward
    for (var j = 0; j < 4; j++) {
        normals.push(nx, ny, nz)
    }

    // Vertex colors (RGBA)
    for (var j = 0; j < 4; j++) {
        colors.push(cr, cg, cb, 1)
    }

    // Indices — two triangles per quad
    var bi = vertCount
    indices.push(bi, bi + 1, bi + 2, bi, bi + 2, bi + 3)
    vertCount += 4
}


// ============================================================
//   Create the mesh
// ============================================================

var starMesh = new Mesh('stars', scene)
var vertexData = new VertexData()
vertexData.positions = new Float32Array(positions)
vertexData.indices = indices
vertexData.normals = new Float32Array(normals)
vertexData.colors = new Float32Array(colors)
vertexData.applyToMesh(starMesh, true)   // updatable = true for twinkling


// ============================================================
//   Material — emissive, unlit, uses vertex colors
// ============================================================

var starMat = new StandardMaterial('star_material', scene)
starMat.emissiveColor = new Color3(1, 1, 1)
starMat.diffuseColor = new Color3(0, 0, 0)
starMat.specularColor = new Color3(0, 0, 0)
starMat.disableLighting = true
starMat.backFaceCulling = false
starMat.alpha = 0
starMesh.hasVertexAlpha = false
starMesh.material = starMat
starMesh.isPickable = false
starMesh.infiniteDistance = true

// render behind everything else
starMesh.renderingGroupId = 0


// ============================================================
//   Helper
// ============================================================

function smoothstep(edge0, edge1, x) {
    var t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
    return t * t * (3 - 2 * t)
}


// ============================================================
//   Update loop — visibility, position, twinkling
// ============================================================

var lastTwinkleUpdate = 0

noa.on('beforeRender', function (dt) {
    var elev = sunState.elevation

    // ---- Star visibility based on sun elevation ----
    // Stars fade in as sun dips below horizon, full at deep night
    var starAlpha = 0
    if (elev < -0.15) {
        // full night — stars fully visible
        starAlpha = 1.0
    } else if (elev < 0.05) {
        // transition zone: dusk/dawn
        starAlpha = smoothstep(0.05, -0.15, elev)
    }

    starMesh.setEnabled(starAlpha > 0.01)
    if (starAlpha <= 0.01) return

    starMat.alpha = starAlpha

    // ---- Keep stars centered on camera ----
    var camPos = noa.camera._localGetPosition()
    starMesh.position.set(camPos[0], camPos[1], camPos[2])

    // ---- Twinkle animation (throttled for performance) ----
    var now = performance.now()
    if (now - lastTwinkleUpdate > TWINKLE_UPDATE_INTERVAL) {
        lastTwinkleUpdate = now

        var time = now / 1000
        var colorsArray = starMesh.getVerticesData(VertexBuffer.ColorKind)
        if (!colorsArray) return

        for (var i = 0; i < NUM_STARS; i++) {
            var tw = starTwinkle[i]
            // oscillate brightness 0.55 .. 1.0
            var flicker = 0.55 + 0.45 * Math.sin(time * tw.speed + tw.phase)

            var baseR = starBaseColors[i * 3]
            var baseG = starBaseColors[i * 3 + 1]
            var baseB = starBaseColors[i * 3 + 2]

            // Each star has 4 vertices (quad), 4 floats each (RGBA)
            var offset = i * 16
            for (var v = 0; v < 4; v++) {
                var vi = offset + v * 4
                colorsArray[vi] = baseR * flicker
                colorsArray[vi + 1] = baseG * flicker
                colorsArray[vi + 2] = baseB * flicker
                // alpha stays 1
            }
        }

        starMesh.setVerticesData(VertexBuffer.ColorKind, colorsArray, true)
    }
})


console.log('[worldcraft] Stars loaded! (' + NUM_STARS + ' stars)')
