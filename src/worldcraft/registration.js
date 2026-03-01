
import { Texture } from '@babylonjs/core/Materials/Textures/texture'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder'
import { Matrix } from '@babylonjs/core/Maths/math'

import { noa } from './engine'
export var blockIDs = {}

/*
 *
 *      Register Minecraft-like block types
 *
 */

var scene = noa.rendering.getScene()
var reg = noa.registry
var _id = 1


// ============================================================
//   Texture atlas imports
// ============================================================

import atlasURL from '../textures/terrain_atlas.png'
import stoneURL from '../textures/stone.png'
import grassDecoURL from '../textures/grass_deco.png'
import oakBarkURL from '../textures/oak_bark.png'
import oakLogTopURL from '../textures/oak_log_top.png'
import oakLeavesURL from '../textures/oak_leaves.png'


// ============================================================
//   Atlas-based materials (grass, grass-side, dirt, stone)
// ============================================================

reg.registerMaterial('grass_top', { textureURL: atlasURL, atlasIndex: 0 })
reg.registerMaterial('grass_side', { textureURL: atlasURL, atlasIndex: 1 })
reg.registerMaterial('dirt', { textureURL: atlasURL, atlasIndex: 2 })
reg.registerMaterial('stone_atlas', { textureURL: atlasURL, atlasIndex: 3 })

// standalone stone texture
reg.registerMaterial('stone', { textureURL: stoneURL })


// ============================================================
//   Color-based materials
// ============================================================

reg.registerMaterial('water', { color: [0.3, 0.5, 0.9, 0.65] })
reg.registerMaterial('sand', { color: [0.82, 0.75, 0.52] })
reg.registerMaterial('wood_top', { textureURL: oakLogTopURL })
reg.registerMaterial('wood_side', { textureURL: oakBarkURL })
reg.registerMaterial('leaves', { textureURL: oakLeavesURL, texHasAlpha: true })
reg.registerMaterial('bedrock', { color: [0.2, 0.2, 0.2] })


// ============================================================
//   Block registrations
// ============================================================

// 1: Grass block — different faces
blockIDs.grass = reg.registerBlock(_id++, {
    material: ['grass_top', 'dirt', 'grass_side'],  // top, bottom, sides
})

// 2: Dirt
blockIDs.dirt = reg.registerBlock(_id++, { material: 'dirt' })

// 3: Stone
blockIDs.stone = reg.registerBlock(_id++, { material: 'stone_atlas' })

// 4: Water — semi-transparent fluid
blockIDs.water = reg.registerBlock(_id++, {
    material: 'water',
    fluid: true,
})

// 5: Sand
blockIDs.sand = reg.registerBlock(_id++, { material: 'sand' })

// 6: Wood/Log — brown sides, lighter top/bottom
blockIDs.wood = reg.registerBlock(_id++, {
    material: ['wood_top', 'wood_top', 'wood_side'],  // top, bottom, sides
})

// 7: Leaves — partially transparent green
blockIDs.leaves = reg.registerBlock(_id++, {
    material: 'leaves',
    opaque: false,
})

// 8: Bedrock
blockIDs.bedrock = reg.registerBlock(_id++, { material: 'bedrock' })

// 9: Standalone stone (using standalone texture)
blockIDs.stoneAlt = reg.registerBlock(_id++, { material: 'stone' })


// ============================================================
//   Grass decoration (custom mesh block)
// ============================================================

var grassMesh = (() => {
    var testMat = noa.rendering.makeStandardMaterial('grass_deco_mat')
    testMat.diffuseTexture = new Texture(grassDecoURL, scene, {
        samplingMode: Texture.NEAREST_SAMPLINGMODE,
        noMipmap: true,
    })
    testMat.emissiveColor.set(0.3, 0.3, 0.3)
    testMat.diffuseTexture.hasAlpha = true
    var plane = CreatePlane('grass_deco', {
        sideOrientation: Mesh.DOUBLESIDE,
    }, scene)
    plane.material = testMat
    return plane
})()

blockIDs.grassDeco = reg.registerBlock(_id++, {
    blockMesh: grassMesh,
    opaque: false,
    solid: false,
    onCustomMeshCreate: (mesh) => {
        mesh.position.y = 0.47
        mesh.rotation.y = Math.random() * 6.28
    },
})


// ============================================================
//   Pink block — left behind by Slipping Sliders
// ============================================================

reg.registerMaterial('pink', { color: [0.95, 0.55, 0.70] })
blockIDs.pink = reg.registerBlock(_id++, { material: 'pink' })


// ============================================================
//   Hotbar block list for placement
// ============================================================

export var hotbarBlocks = [
    { id: -1, name: 'Pickaxe', isTool: true, toolEmoji: '⛏' },
    { id: blockIDs.grass, name: 'Grass', textureURL: atlasURL, atlasIndex: 0, atlasRows: 4 },
    { id: blockIDs.dirt, name: 'Dirt', textureURL: atlasURL, atlasIndex: 2, atlasRows: 4 },
    { id: blockIDs.stone, name: 'Stone', textureURL: atlasURL, atlasIndex: 3, atlasRows: 4 },
    { id: blockIDs.sand, name: 'Sand', color: '#D1C084' },
    { id: blockIDs.wood, name: 'Wood', textureURL: oakLogTopURL },
    { id: blockIDs.leaves, name: 'Leaves', textureURL: oakLeavesURL },
    { id: blockIDs.bedrock, name: 'Bedrock', color: '#333333' },
]
