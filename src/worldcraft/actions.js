
import { noa } from './engine'
import { blockIDs, hotbarBlocks } from './registration'
import { getShadowCasterCount } from './shadows'


/*
 *
 *      Controls & hotbar for Minecraft-like interaction
 *
 */


// ============================================================
//   Hotbar state
// ============================================================

var hotbarIndex = 0
var selectedBlockID = hotbarBlocks[0].id
var nameTimeout = null


// ============================================================
//   Build hotbar DOM dynamically with texture icons
// ============================================================

function buildHotbarUI() {
    var container = document.getElementById('hotbar')
    if (!container) return
    container.innerHTML = ''

    hotbarBlocks.forEach(function (block, i) {
        var slot = document.createElement('div')
        slot.className = 'hotbar-slot' + (i === hotbarIndex ? ' selected' : '')

        if (block.isTool) {
            // Tool slot — show emoji
            var tool = document.createElement('div')
            tool.className = 'slot-tool'
            tool.textContent = block.toolEmoji || '🔧'
            slot.appendChild(tool)
        } else {
            // Block slot — show texture or color
            var icon = document.createElement('div')
            icon.className = 'slot-icon'

            if (block.textureURL && block.atlasIndex !== undefined) {
                // Atlas-based texture
                icon.style.backgroundImage = 'url(' + block.textureURL + ')'
                icon.style.backgroundSize = '100% ' + (block.atlasRows * 100) + '%'
                var posY = block.atlasRows > 1
                    ? (block.atlasIndex / (block.atlasRows - 1)) * 100
                    : 0
                icon.style.backgroundPosition = '0 ' + posY + '%'
            } else if (block.textureURL) {
                // Individual texture
                icon.style.backgroundImage = 'url(' + block.textureURL + ')'
                icon.style.backgroundSize = 'cover'
            } else if (block.color) {
                // Color swatch
                icon.style.backgroundColor = block.color
            }

            slot.appendChild(icon)
        }

        container.appendChild(slot)
    })
}


function setHotbarIndex(idx) {
    if (idx < 0) idx = hotbarBlocks.length - 1
    if (idx >= hotbarBlocks.length) idx = 0
    hotbarIndex = idx
    selectedBlockID = hotbarBlocks[idx].id
    updateHotbarUI()
}

function updateHotbarUI() {
    // update DOM hotbar slots
    var slots = document.querySelectorAll('.hotbar-slot')
    slots.forEach(function (slot, i) {
        if (i === hotbarIndex) {
            slot.classList.add('selected')
        } else {
            slot.classList.remove('selected')
        }
    })
    // update selected block name with Minecraft-style fade
    var nameEl = document.getElementById('selected-block-name')
    if (nameEl) {
        nameEl.textContent = hotbarBlocks[hotbarIndex].name
        nameEl.classList.remove('fading')
        // force reflow so transition restarts
        void nameEl.offsetWidth
        if (nameTimeout) clearTimeout(nameTimeout)
        nameTimeout = setTimeout(function () {
            nameEl.classList.add('fading')
        }, 1500)
    }
}


// ============================================================
//   Block breaking (LMB / fire)
// ============================================================

noa.inputs.down.on('fire', function () {
    if (noa.targetedBlock) {
        var pos = noa.targetedBlock.position
        noa.setBlock(0, pos[0], pos[1], pos[2])
    }
})


// ============================================================
//   Block placing (RMB / alt-fire / E)
// ============================================================

noa.inputs.down.on('alt-fire', function () {
    if (noa.targetedBlock && !hotbarBlocks[hotbarIndex].isTool) {
        var pos = noa.targetedBlock.adjacent
        noa.addBlock(selectedBlockID, pos[0], pos[1], pos[2])
    }
})
noa.inputs.bind('alt-fire', 'KeyE')


// ============================================================
//   Pick block (MMB / Q)
// ============================================================

noa.inputs.down.on('mid-fire', function () {
    if (noa.targetedBlock) {
        var pickedID = noa.targetedBlock.blockID
        // find it in hotbar
        for (var i = 0; i < hotbarBlocks.length; i++) {
            if (hotbarBlocks[i].id === pickedID) {
                setHotbarIndex(i)
                return
            }
        }
    }
})
noa.inputs.bind('mid-fire', 'KeyQ')


// ============================================================
//   Number keys 1-8 for hotbar selection
// ============================================================

for (var n = 0; n < 8; n++) {
    (function (idx) {
        var name = 'hotbar-' + (idx + 1)
        noa.inputs.bind(name, 'Digit' + (idx + 1))
        noa.inputs.down.on(name, function () {
            setHotbarIndex(idx)
        })
    })(n)
}


// ============================================================
//   Scroll to zoom OR cycle hotbar
// ============================================================

noa.on('tick', function () {
    var scroll = noa.inputs.pointerState.scrolly
    if (scroll === 0) return

    if (noa.camera.zoomDistance > 0) {
        // when zoomed out, scroll controls zoom
        noa.camera.zoomDistance += (scroll > 0) ? 1 : -1
        if (noa.camera.zoomDistance < 0) noa.camera.zoomDistance = 0
        if (noa.camera.zoomDistance > 15) noa.camera.zoomDistance = 15
    } else {
        // when in first person, scroll cycles hotbar
        setHotbarIndex(hotbarIndex + ((scroll > 0) ? 1 : -1))
    }
})


// ============================================================
//   Zoom toggle with Z key
// ============================================================

noa.inputs.bind('zoom', 'KeyZ')
noa.inputs.down.on('zoom', function () {
    if (noa.camera.zoomDistance === 0) {
        noa.camera.zoomDistance = 8
    } else {
        noa.camera.zoomDistance = 0
    }
})


// ============================================================
//   Sprint (Left Shift)
// ============================================================

noa.inputs.bind('sprint', 'ShiftLeft')

var NORMAL_SPEED = 10
var SPRINT_SPEED = 18
var SPRINT_MOVE_FORCE = 50

var normalMoveForce = 30

noa.inputs.down.on('sprint', function () {
    var moveState = noa.entities.getMovement(noa.playerEntity)
    if (moveState) {
        moveState.maxSpeed = SPRINT_SPEED
        moveState.moveForce = SPRINT_MOVE_FORCE
        console.log('[worldcraft] Sprint ON — maxSpeed:', SPRINT_SPEED)
    }
})

noa.inputs.up.on('sprint', function () {
    var moveState = noa.entities.getMovement(noa.playerEntity)
    if (moveState) {
        moveState.maxSpeed = NORMAL_SPEED
        moveState.moveForce = normalMoveForce
        console.log('[worldcraft] Sprint OFF — maxSpeed:', NORMAL_SPEED)
    }
})


// ============================================================
//   Pause (P)
// ============================================================

noa.inputs.bind('pause', 'KeyP')
var paused = false
noa.inputs.down.on('pause', function () {
    paused = !paused
    noa.setPaused(paused)
})


// ============================================================
//   FPS counter
// ============================================================

var fpsFrameCount = 0
var fpsLastTime = performance.now()
var fpsUpdateInterval = 500  // update display every 500ms

noa.on('afterRender', function () {
    fpsFrameCount++
    var now = performance.now()
    var elapsed = now - fpsLastTime
    if (elapsed >= fpsUpdateInterval) {
        var fps = Math.round(fpsFrameCount / elapsed * 1000)
        fpsFrameCount = 0
        fpsLastTime = now

        var el = document.querySelector('#fps-counter .fps-value')
        if (el) {
            el.textContent = fps
            el.className = 'fps-value'
            if (fps < 30) {
                el.classList.add('fps-low')
            } else if (fps < 50) {
                el.classList.add('fps-medium')
            }
        }

        // Show mesh/draw call stats
        var statsEl = document.getElementById('fps-stats')
        if (statsEl) {
            var scene = noa.rendering.getScene()
            var totalMeshes = scene.meshes.length
            var activeMeshes = scene.getActiveMeshes().length
            var shadowCasters = getShadowCasterCount()
            statsEl.textContent = activeMeshes + '/' + totalMeshes + ' meshes · ' + shadowCasters + ' shadows'
        }
    }
})


// ============================================================
//   Initialize UI on load
// ============================================================

setTimeout(function () {
    buildHotbarUI()
    updateHotbarUI()
}, 100)
