
/**
 *
 *      Instantiate the noa engine with Minecraft-like settings
 *
 */

import { Engine } from 'noa-engine'

export var noa = new Engine({
    debug: true,
    showFPS: false,
    inverseY: false,
    inverseX: false,
    chunkSize: 32,
    chunkAddDistance: [3.5, 2],
    chunkRemoveDistance: [4.5, 3],
    blockTestDistance: 10,
    playerStart: [0.5, 28, 0.5],
    playerHeight: 1.4,
    playerWidth: 0.6,
    playerAutoStep: true,
    playerShadowComponent: false,
    useAO: true,
    AOmultipliers: [0.92, 0.8, 0.5],
    reverseAOmultiplier: 1.0,
    manuallyControlChunkLoading: false,
    originRebaseDistance: 10,
    lightVector: [0.6, -1, -0.4],
})

// first-person camera by default
noa.camera.zoomDistance = 0

// double the default mouse look speed (default is 10)
noa.camera.sensitivityX = 20
noa.camera.sensitivityY = 20

// reduce movement momentum — increase standing friction so player stops quickly
var movState = noa.entities.getMovement(noa.playerEntity)
movState.standingFriction = 4
movState.responsiveness = 25

// allow double jump but not triple or more
// (debug mode sets airJumps to 999, so we override it here)
movState.airJumps = 1

// sky blue background
var scene = noa.rendering.getScene()
scene.clearColor.set(0.52, 0.80, 0.92, 1)

// subtle ambient so shadows aren't pitch black (kept moderate to preserve color contrast)
scene.ambientColor.set(0.25, 0.25, 0.28)
