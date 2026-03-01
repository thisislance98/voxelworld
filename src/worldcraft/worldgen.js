
import { noa } from './engine'
import { blockIDs } from './registration'


/*
 *
 *      Minecraft-style terrain generation
 *
 *      Features:
 *        - Layered terrain: bedrock → stone → dirt → grass
 *        - Multi-octave height noise (sin/cos fake Perlin)
 *        - Water at fixed sea level
 *        - Sand beaches near water
 *        - Tree structures (trunk + canopy)
 *        - Simple cave carving with 3D noise
 *        - Grass decorations on surface
 *
 */


// ============================================================
//   Constants
// ============================================================

var SEA_LEVEL = 8
var BASE_HEIGHT = 12      // average terrain height
var BEDROCK_LEVEL = -20   // absolute bottom bedrock layer


// ============================================================
//   Noise helpers (sin/cos approximation of Perlin)
// ============================================================

function hash2d(x, z) {
    // deterministic hash for pseudo-random from coords
    var n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453
    return n - Math.floor(n)
}

function hash3d(x, y, z) {
    var n = Math.sin(x * 127.1 + y * 269.5 + z * 311.7) * 43758.5453
    return n - Math.floor(n)
}

// multi-octave 2D noise using sin/cos combinations
function noise2d(x, z) {
    var v = 0
    v += Math.sin(x * 0.05) * 0.5
    v += Math.cos(z * 0.07) * 0.4
    v += Math.sin(x * 0.12 + z * 0.09) * 0.3
    v += Math.cos(x * 0.03 - z * 0.05) * 0.6
    v += Math.sin(x * 0.21 + z * 0.17) * 0.15
    v += Math.cos(x * 0.08 + z * 0.14) * 0.25
    return v
}

// 3D noise for caves
function noise3d(x, y, z) {
    var v = 0
    v += Math.sin(x * 0.08 + y * 0.11) * 0.5
    v += Math.cos(y * 0.09 + z * 0.07) * 0.5
    v += Math.sin(z * 0.06 + x * 0.1) * 0.4
    v += Math.cos(x * 0.15 + y * 0.12 + z * 0.13) * 0.3
    return v
}


// get terrain height at a given x,z
function getHeight(x, z) {
    var h = noise2d(x, z)
    // scale to create hills and valleys
    h = BASE_HEIGHT + h * 8
    // add some gentle large-scale hills
    h += 4 * Math.sin(x * 0.015) * Math.cos(z * 0.012)
    return Math.floor(h)
}

// check if there should be a cave at x,y,z
function isCave(x, y, z) {
    if (y >= SEA_LEVEL) return false      // no caves above sea level
    if (y <= BEDROCK_LEVEL + 1) return false  // no caves in bedrock
    var n = noise3d(x, y, z)
    // caves form where 3D noise exceeds threshold
    return n > 1.2
}

// deterministic tree placement check
function hasTree(x, z) {
    var h = hash2d(x, z)
    // only place trees at grid-aligned positions for spacing
    if (x % 7 !== 0 || z % 7 !== 0) return false
    // ~40% of grid points get a tree
    return h > 0.6
}

// deterministic grass decoration check
function hasGrassDeco(x, z) {
    var h = hash2d(x * 3 + 1, z * 3 + 1)
    return h > 0.80
}


// ============================================================
//   Chunk generation
// ============================================================

function generateChunk(array, cx, cy, cz) {
    var size = array.shape[0]

    for (var i = 0; i < size; i++) {
        var x = cx + i
        for (var k = 0; k < size; k++) {
            var z = cz + k
            var height = getHeight(x, z)

            for (var j = 0; j < size; j++) {
                var y = cy + j
                var block = decideBlock(x, y, z, height)
                if (block) array.set(i, j, k, block)
            }
        }
    }
}


function decideBlock(x, y, z, height) {
    // above terrain surface
    if (y > height) {
        // grass decoration on surface
        if (y === height + 1 && height > SEA_LEVEL + 1) {
            if (hasGrassDeco(x, z)) return blockIDs.grassDeco
        }
        // water fills below sea level
        if (y <= SEA_LEVEL) return blockIDs.water
        return 0  // air
    }

    // bedrock at the very bottom
    if (y <= BEDROCK_LEVEL) return blockIDs.bedrock

    // cave carving
    if (isCave(x, y, z)) {
        // fill caves below sea level with water
        if (y <= SEA_LEVEL) return blockIDs.water
        return 0  // air
    }

    // surface layer
    if (y === height) {
        // beach sand near water level
        if (height <= SEA_LEVEL + 2 && height >= SEA_LEVEL - 2) {
            return blockIDs.sand
        }
        return blockIDs.grass
    }

    // sub-surface: dirt layer (3 blocks deep)
    if (y > height - 4) {
        if (height <= SEA_LEVEL + 2 && height >= SEA_LEVEL - 2) {
            return blockIDs.sand  // sand under beaches
        }
        return blockIDs.dirt
    }

    // deep underground: stone
    return blockIDs.stone
}


// ============================================================
//   Tree generation (post-pass) — multiple tree types
// ============================================================

// Tree type enum (deterministic from position)
var TREE_OAK = 0
var TREE_TALL_OAK = 1
var TREE_BIRCH = 2
var TREE_SPRUCE = 3
var TREE_BUSH = 4

function getTreeType(x, z) {
    var h = hash2d(x * 7 + 13, z * 7 + 37)
    if (h < 0.25) return TREE_OAK
    if (h < 0.40) return TREE_TALL_OAK
    if (h < 0.58) return TREE_BIRCH
    if (h < 0.80) return TREE_SPRUCE
    return TREE_BUSH
}

// helper: set a block in the chunk array (bounds-checked)
function setBlock(array, i, j, k, size, blockID) {
    if (i < 0 || i >= size || j < 0 || j >= size || k < 0 || k >= size) return
    var current = array.get(i, j, k)
    if (current === blockIDs.wood) return  // don't overwrite trunks
    if (current === 0 || current === blockIDs.grassDeco) {
        array.set(i, j, k, blockID)
    }
}

function setTrunk(array, i, j, k, size) {
    if (i < 0 || i >= size || j < 0 || j >= size || k < 0 || k >= size) return
    array.set(i, j, k, blockIDs.wood)
}

// Max reach of tree canopy beyond trunk position (tall oak/spruce have radius 3)
var TREE_CANOPY_REACH = 4

function addTrees(array, cx, cy, cz) {
    var size = array.shape[0]

    // Scan a wider area so trees whose trunk is in a neighboring chunk
    // still get their canopy blocks placed into THIS chunk
    for (var i = -TREE_CANOPY_REACH; i < size + TREE_CANOPY_REACH; i++) {
        var x = cx + i
        for (var k = -TREE_CANOPY_REACH; k < size + TREE_CANOPY_REACH; k++) {
            var z = cz + k

            if (!hasTree(x, z)) continue

            var height = getHeight(x, z)
            if (height <= SEA_LEVEL + 2) continue

            var treeType = getTreeType(x, z)

            switch (treeType) {
                case TREE_OAK:
                    buildOakTree(array, cx, cy, cz, size, x, z, i, k, height)
                    break
                case TREE_TALL_OAK:
                    buildTallOakTree(array, cx, cy, cz, size, x, z, i, k, height)
                    break
                case TREE_BIRCH:
                    buildBirchTree(array, cx, cy, cz, size, x, z, i, k, height)
                    break
                case TREE_SPRUCE:
                    buildSpruceTree(array, cx, cy, cz, size, x, z, i, k, height)
                    break
                case TREE_BUSH:
                    buildBushTree(array, cx, cy, cz, size, x, z, i, k, height)
                    break
            }
        }
    }
}


// --- Standard Oak: medium trunk (4-6), round-ish canopy ---
function buildOakTree(array, cx, cy, cz, size, x, z, i, k, height) {
    var trunkHeight = 4 + Math.floor(hash2d(x + 5, z + 5) * 3)  // 4-6

    for (var t = 1; t <= trunkHeight; t++) {
        setTrunk(array, i, (height + t) - cy, k, size)
    }

    var canopyBase = height + trunkHeight - 1
    var canopyTop = height + trunkHeight + 2
    for (var ly = canopyBase; ly <= canopyTop; ly++) {
        var lj = ly - cy
        var radius = (ly === canopyTop) ? 1 : 2

        for (var dx = -radius; dx <= radius; dx++) {
            for (var dz = -radius; dz <= radius; dz++) {
                if (Math.abs(dx) === radius && Math.abs(dz) === radius) {
                    if (ly === canopyTop) continue
                    if (hash2d(x + dx, z + dz) > 0.5) continue
                }
                setBlock(array, i + dx, lj, k + dz, size, blockIDs.leaves)
            }
        }
    }
}


// --- Tall Oak: tall trunk (7-10), large round canopy with branches ---
function buildTallOakTree(array, cx, cy, cz, size, x, z, i, k, height) {
    var trunkHeight = 7 + Math.floor(hash2d(x + 11, z + 23) * 4)  // 7-10

    for (var t = 1; t <= trunkHeight; t++) {
        setTrunk(array, i, (height + t) - cy, k, size)
    }

    // branch stubs at mid-trunk for visual interest
    var branchY = height + Math.floor(trunkHeight * 0.6)
    var branchDir = Math.floor(hash2d(x + 3, z + 9) * 4)
    var bdx = [1, -1, 0, 0][branchDir]
    var bdz = [0, 0, 1, -1][branchDir]
    setTrunk(array, i + bdx, (branchY) - cy, k + bdz, size)
    setBlock(array, i + bdx * 2, (branchY) - cy, k + bdz * 2, size, blockIDs.leaves)
    setBlock(array, i + bdx * 2, (branchY + 1) - cy, k + bdz * 2, size, blockIDs.leaves)

    // large canopy
    var canopyBase = height + trunkHeight - 2
    var canopyTop = height + trunkHeight + 3
    for (var ly = canopyBase; ly <= canopyTop; ly++) {
        var lj = ly - cy
        var distFromCenter = Math.abs(ly - (canopyBase + 2))
        var radius
        if (distFromCenter === 0) radius = 3
        else if (distFromCenter === 1) radius = 3
        else if (distFromCenter === 2) radius = 2
        else radius = 1

        for (var dx = -radius; dx <= radius; dx++) {
            for (var dz = -radius; dz <= radius; dz++) {
                // round edges
                var dist2 = dx * dx + dz * dz
                if (dist2 > radius * radius + 1) continue
                // random holes for organic look
                if (dist2 === radius * radius && hash2d(x + dx * 3, z + dz * 3) > 0.6) continue
                setBlock(array, i + dx, lj, k + dz, size, blockIDs.leaves)
            }
        }
    }
}


// --- Birch: thin, tall trunk (6-9), small narrow canopy ---
function buildBirchTree(array, cx, cy, cz, size, x, z, i, k, height) {
    var trunkHeight = 6 + Math.floor(hash2d(x + 17, z + 31) * 4)  // 6-9

    for (var t = 1; t <= trunkHeight; t++) {
        setTrunk(array, i, (height + t) - cy, k, size)
    }

    // narrow, elongated canopy
    var canopyBase = height + Math.floor(trunkHeight * 0.5)
    var canopyTop = height + trunkHeight + 2
    for (var ly = canopyBase; ly <= canopyTop; ly++) {
        var lj = ly - cy
        var distFromTop = canopyTop - ly
        var radius
        if (distFromTop <= 1) radius = 1
        else if (distFromTop <= 3) radius = 2
        else radius = 1

        for (var dx = -radius; dx <= radius; dx++) {
            for (var dz = -radius; dz <= radius; dz++) {
                // diamond shape instead of square for birch
                if (Math.abs(dx) + Math.abs(dz) > radius + 1) continue
                // skip some leaves for airy look
                if (Math.abs(dx) === radius && Math.abs(dz) === radius) continue
                if (dx === 0 && dz === 0) {
                    // always place leaves at trunk pos above trunk
                    if (ly > height + trunkHeight) {
                        setBlock(array, i, lj, k, size, blockIDs.leaves)
                    }
                    continue
                }
                if (hash2d(x + dx * 5 + ly, z + dz * 5 + ly) > 0.85) continue
                setBlock(array, i + dx, lj, k + dz, size, blockIDs.leaves)
            }
        }
    }
    // top leaf cap
    setBlock(array, i, (canopyTop + 1) - cy, k, size, blockIDs.leaves)
}


// --- Spruce: conical evergreen, tall (7-12) ---
function buildSpruceTree(array, cx, cy, cz, size, x, z, i, k, height) {
    var trunkHeight = 7 + Math.floor(hash2d(x + 41, z + 53) * 6)  // 7-12

    for (var t = 1; t <= trunkHeight; t++) {
        setTrunk(array, i, (height + t) - cy, k, size)
    }

    // conical canopy from top down
    var tipY = height + trunkHeight + 1
    // leaf at very top
    setBlock(array, i, tipY - cy, k, size, blockIDs.leaves)

    // layers of leaves getting wider toward the bottom
    var layerStart = height + Math.floor(trunkHeight * 0.35)
    for (var ly = tipY - 1; ly >= layerStart; ly--) {
        var lj = ly - cy
        var fromTop = tipY - ly
        // radius grows as we go down, with zigzag pattern
        var radius = Math.floor(fromTop / 2) + 1
        if (radius > 3) radius = 3
        // every other layer is slightly narrower for spruce look
        if (fromTop % 2 === 0) radius = Math.max(1, radius - 1)

        for (var dx = -radius; dx <= radius; dx++) {
            for (var dz = -radius; dz <= radius; dz++) {
                // diamond-ish shape
                if (Math.abs(dx) + Math.abs(dz) > radius + 1) continue
                // skip some outer corners
                if (Math.abs(dx) === radius && Math.abs(dz) === radius) {
                    if (hash2d(x + dx + ly, z + dz + ly) > 0.3) continue
                }
                setBlock(array, i + dx, lj, k + dz, size, blockIDs.leaves)
            }
        }
    }
}


// --- Bush/Shrub: very short (1-2 trunk), round leaf blob ---
function buildBushTree(array, cx, cy, cz, size, x, z, i, k, height) {
    var trunkHeight = 1 + Math.floor(hash2d(x + 71, z + 83) * 2)  // 1-2

    for (var t = 1; t <= trunkHeight; t++) {
        setTrunk(array, i, (height + t) - cy, k, size)
    }

    // compact leaf ball
    var centerY = height + trunkHeight + 1
    var radius = 1 + Math.floor(hash2d(x + 19, z + 29) * 2)  // 1-2
    for (var dy = -radius; dy <= radius; dy++) {
        for (var dx = -radius; dx <= radius; dx++) {
            for (var dz = -radius; dz <= radius; dz++) {
                // sphere check
                if (dx * dx + dy * dy + dz * dz > radius * radius + 1) continue
                // random removal for organic feel
                if (dx * dx + dy * dy + dz * dz === radius * radius + 1) {
                    if (hash2d(x + dx + dy, z + dz + dy) > 0.4) continue
                }
                setBlock(array, i + dx, (centerY + dy) - cy, k + dz, size, blockIDs.leaves)
            }
        }
    }
}


// ============================================================
//   World event handler with chunk queue (like testbed)
// ============================================================

var requestQueue = []

noa.world.on('worldDataNeeded', function (id, array, x, y, z) {
    requestQueue.push({ id, array, x, y, z })
})

setInterval(function () {
    for (var n = 0; n < 10; n++) {
        if (requestQueue.length === 0) return
        var req = requestQueue.shift()

        // skip generating very high or very low chunks
        if (req.y < BEDROCK_LEVEL - 32 || req.y > 80) {
            var fillVoxel = (req.y >= 80) ? 0 : blockIDs.stone
            noa.world.setChunkData(req.id, req.array, null, fillVoxel)
            continue
        }

        // generate terrain
        generateChunk(req.array, req.x, req.y, req.z)

        // add trees as a second pass
        addTrees(req.array, req.x, req.y, req.z)

        // pass finished data to engine
        noa.world.setChunkData(req.id, req.array)
    }
}, 10)
