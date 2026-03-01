
import { noa } from './engine'

import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color'
import { Vector3 } from '@babylonjs/core/Maths/math.vector'
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture'
import { Texture } from '@babylonjs/core/Materials/Textures/texture'

/**
 *
 *      Sun, Moon & Day/Night cycle
 *
 *      - Textured sun disc with radial glow and corona rays
 *      - Textured moon disc with craters, opposite the sun
 *      - Directional light direction tracks the sun position
 *      - Sky color shifts from blue (day) to dark (night)
 *      - Light intensity and color change with sun elevation
 *      - Moon phases cycle every 8 days
 *
 */

var scene = noa.rendering.getScene()
var light = noa.rendering.light

// ============================================================
//   Configuration
// ============================================================

var DAY_LENGTH_SECONDS = 600          // full day/night cycle duration
var SUN_ORBIT_RADIUS = 200            // distance of sun from camera
var SUN_DISC_SIZE = 20                // visual size of the sun disc
var MOON_DISC_SIZE = 16               // visual size of the moon disc

// start at morning (sun rising from the east)
var timeOfDay = 0.20                  // 0..1 where 0.25 = noon, 0.75 = midnight
var dayCount = 0                      // tracks days for moon phases

// exported so other modules (e.g. clouds, stars) can read the current sun state
export var sunState = { elevation: 0 }


// ============================================================
//   Procedural Sun Texture
// ============================================================

function createSunTexture() {
    var size = 256
    var tex = new DynamicTexture('sun_texture', size, scene, false)
    tex.hasAlpha = true
    var ctx = tex.getContext()

    var center = size / 2
    var radius = size / 2

    // clear to transparent
    ctx.clearRect(0, 0, size, size)

    // outer corona glow — soft orange halo
    var coronaGrad = ctx.createRadialGradient(center, center, radius * 0.35, center, center, radius)
    coronaGrad.addColorStop(0, 'rgba(255, 250, 220, 1.0)')
    coronaGrad.addColorStop(0.25, 'rgba(255, 240, 180, 0.9)')
    coronaGrad.addColorStop(0.5, 'rgba(255, 200, 80, 0.4)')
    coronaGrad.addColorStop(0.75, 'rgba(255, 160, 40, 0.1)')
    coronaGrad.addColorStop(1.0, 'rgba(255, 120, 20, 0.0)')
    ctx.fillStyle = coronaGrad
    ctx.fillRect(0, 0, size, size)

    // sun ray spikes — subtle light streaks
    ctx.save()
    ctx.translate(center, center)
    var numRays = 12
    for (var i = 0; i < numRays; i++) {
        var angle = (i / numRays) * Math.PI * 2
        ctx.save()
        ctx.rotate(angle)

        var rayGrad = ctx.createLinearGradient(0, 0, radius * 0.95, 0)
        rayGrad.addColorStop(0, 'rgba(255, 250, 200, 0.25)')
        rayGrad.addColorStop(0.4, 'rgba(255, 230, 140, 0.12)')
        rayGrad.addColorStop(1.0, 'rgba(255, 200, 80, 0.0)')
        ctx.fillStyle = rayGrad

        ctx.beginPath()
        ctx.moveTo(0, -3)
        ctx.lineTo(radius * 0.95, -1)
        ctx.lineTo(radius * 0.95, 1)
        ctx.lineTo(0, 3)
        ctx.closePath()
        ctx.fill()

        ctx.restore()
    }
    ctx.restore()

    // bright core — hot white center fading to warm yellow
    var coreGrad = ctx.createRadialGradient(center, center, 0, center, center, radius * 0.35)
    coreGrad.addColorStop(0, 'rgba(255, 255, 255, 1.0)')
    coreGrad.addColorStop(0.3, 'rgba(255, 255, 240, 1.0)')
    coreGrad.addColorStop(0.6, 'rgba(255, 245, 200, 0.95)')
    coreGrad.addColorStop(0.85, 'rgba(255, 230, 160, 0.7)')
    coreGrad.addColorStop(1.0, 'rgba(255, 220, 120, 0.0)')
    ctx.fillStyle = coreGrad
    ctx.beginPath()
    ctx.arc(center, center, radius * 0.4, 0, Math.PI * 2)
    ctx.fill()

    tex.update()
    return tex
}


// ============================================================
//   Procedural Sun Glow Texture (soft outer halo)
// ============================================================

function createSunGlowTexture() {
    var size = 256
    var tex = new DynamicTexture('sun_glow_texture', size, scene, false)
    tex.hasAlpha = true
    var ctx = tex.getContext()
    var center = size / 2
    var radius = size / 2

    ctx.clearRect(0, 0, size, size)

    var glowGrad = ctx.createRadialGradient(center, center, 0, center, center, radius)
    glowGrad.addColorStop(0, 'rgba(255, 240, 180, 0.3)')
    glowGrad.addColorStop(0.3, 'rgba(255, 220, 120, 0.15)')
    glowGrad.addColorStop(0.6, 'rgba(255, 180, 60, 0.05)')
    glowGrad.addColorStop(1.0, 'rgba(255, 140, 30, 0.0)')
    ctx.fillStyle = glowGrad
    ctx.fillRect(0, 0, size, size)

    tex.update()
    return tex
}


// ============================================================
//   Procedural Moon Texture
// ============================================================

function createMoonTexture() {
    var size = 256
    var tex = new DynamicTexture('moon_texture', size, scene, false)
    tex.hasAlpha = true
    var ctx = tex.getContext()
    var center = size / 2
    var moonRadius = size * 0.38

    ctx.clearRect(0, 0, size, size)

    // base moon disc — soft grey-white gradient
    var baseGrad = ctx.createRadialGradient(
        center - moonRadius * 0.15, center - moonRadius * 0.15,
        0,
        center, center,
        moonRadius
    )
    baseGrad.addColorStop(0, 'rgba(240, 240, 250, 1.0)')
    baseGrad.addColorStop(0.5, 'rgba(220, 220, 235, 1.0)')
    baseGrad.addColorStop(0.85, 'rgba(200, 200, 218, 1.0)')
    baseGrad.addColorStop(1.0, 'rgba(180, 180, 200, 0.0)')

    ctx.fillStyle = baseGrad
    ctx.beginPath()
    ctx.arc(center, center, moonRadius, 0, Math.PI * 2)
    ctx.fill()

    // subtle surface texture — light noise over the disc
    ctx.globalCompositeOperation = 'multiply'
    for (var i = 0; i < 200; i++) {
        var angle = Math.random() * Math.PI * 2
        var dist = Math.random() * moonRadius * 0.9
        var px = center + Math.cos(angle) * dist
        var py = center + Math.sin(angle) * dist
        var dotSize = 0.5 + Math.random() * 1.5
        var bright = 200 + Math.floor(Math.random() * 40)
        ctx.fillStyle = 'rgba(' + bright + ',' + bright + ',' + (bright + 8) + ',0.3)'
        ctx.beginPath()
        ctx.arc(px, py, dotSize, 0, Math.PI * 2)
        ctx.fill()
    }
    ctx.globalCompositeOperation = 'source-over'

    // craters — darker circles with lighter rims
    var craters = [
        { x: -0.2, y: -0.15, r: 0.18, depth: 0.12 },
        { x: 0.15, y: 0.25, r: 0.14, depth: 0.10 },
        { x: -0.1, y: 0.3, r: 0.10, depth: 0.08 },
        { x: 0.25, y: -0.1, r: 0.08, depth: 0.07 },
        { x: -0.3, y: 0.1, r: 0.06, depth: 0.06 },
        { x: 0.05, y: -0.3, r: 0.11, depth: 0.09 },
        { x: 0.3, y: 0.1, r: 0.07, depth: 0.07 },
        { x: -0.15, y: -0.35, r: 0.05, depth: 0.05 },
        { x: 0.0, y: 0.05, r: 0.13, depth: 0.08 },
        { x: -0.25, y: -0.05, r: 0.09, depth: 0.07 },
    ]

    for (var ci = 0; ci < craters.length; ci++) {
        var c = craters[ci]
        var cx = center + c.x * moonRadius
        var cy = center + c.y * moonRadius
        var cr = c.r * moonRadius

        // crater shadow (darker interior)
        var craterGrad = ctx.createRadialGradient(
            cx + cr * 0.15, cy + cr * 0.15, cr * 0.1,
            cx, cy, cr
        )
        var shadowAlpha = c.depth
        craterGrad.addColorStop(0, 'rgba(140, 140, 160, ' + (shadowAlpha * 1.2) + ')')
        craterGrad.addColorStop(0.6, 'rgba(160, 160, 180, ' + (shadowAlpha * 0.8) + ')')
        craterGrad.addColorStop(1.0, 'rgba(180, 180, 195, 0.0)')
        ctx.fillStyle = craterGrad
        ctx.beginPath()
        ctx.arc(cx, cy, cr, 0, Math.PI * 2)
        ctx.fill()

        // crater rim highlight (lighter edge on upper-left)
        ctx.strokeStyle = 'rgba(235, 235, 245, ' + (shadowAlpha * 0.6) + ')'
        ctx.lineWidth = Math.max(1, cr * 0.15)
        ctx.beginPath()
        ctx.arc(cx, cy, cr * 0.85, Math.PI * 0.9, Math.PI * 1.7)
        ctx.stroke()
    }

    // soft outer glow — moonlight halo
    var glowGrad = ctx.createRadialGradient(center, center, moonRadius * 0.8, center, center, size / 2)
    glowGrad.addColorStop(0, 'rgba(200, 210, 240, 0.15)')
    glowGrad.addColorStop(0.5, 'rgba(180, 190, 230, 0.06)')
    glowGrad.addColorStop(1.0, 'rgba(160, 170, 220, 0.0)')
    ctx.fillStyle = glowGrad
    ctx.fillRect(0, 0, size, size)

    tex.update()
    return tex
}


// ============================================================
//   Procedural Moon Glow Texture
// ============================================================

function createMoonGlowTexture() {
    var size = 256
    var tex = new DynamicTexture('moon_glow_texture', size, scene, false)
    tex.hasAlpha = true
    var ctx = tex.getContext()
    var center = size / 2
    var radius = size / 2

    ctx.clearRect(0, 0, size, size)

    var glowGrad = ctx.createRadialGradient(center, center, 0, center, center, radius)
    glowGrad.addColorStop(0, 'rgba(200, 210, 240, 0.18)')
    glowGrad.addColorStop(0.3, 'rgba(180, 195, 235, 0.08)')
    glowGrad.addColorStop(0.6, 'rgba(160, 175, 220, 0.03)')
    glowGrad.addColorStop(1.0, 'rgba(140, 155, 210, 0.0)')
    ctx.fillStyle = glowGrad
    ctx.fillRect(0, 0, size, size)

    tex.update()
    return tex
}


// ============================================================
//   Create the sun mesh
// ============================================================

var sunTexture = createSunTexture()
sunTexture.wrapU = Texture.CLAMP_ADDRESSMODE
sunTexture.wrapV = Texture.CLAMP_ADDRESSMODE

var sunMesh = MeshBuilder.CreatePlane('sun_disc', {
    size: SUN_DISC_SIZE,
    sideOrientation: 2,  // DOUBLESIDE
}, scene)

var sunMat = new StandardMaterial('sun_material', scene)
sunMat.emissiveTexture = sunTexture
sunMat.opacityTexture = sunTexture
sunMat.diffuseColor = new Color3(0, 0, 0)
sunMat.specularColor = new Color3(0, 0, 0)
sunMat.disableLighting = true
sunMat.backFaceCulling = false
sunMat.useAlphaFromDiffuseTexture = true
sunMesh.material = sunMat
sunMesh.isPickable = false
sunMesh.infiniteDistance = true


// ============================================================
//   Sun glow (larger, semi-transparent disc behind)
// ============================================================

var sunGlowTexture = createSunGlowTexture()
sunGlowTexture.wrapU = Texture.CLAMP_ADDRESSMODE
sunGlowTexture.wrapV = Texture.CLAMP_ADDRESSMODE

var glowMesh = MeshBuilder.CreatePlane('sun_glow', {
    size: SUN_DISC_SIZE * 2.5,
    sideOrientation: 2,
}, scene)

var glowMat = new StandardMaterial('sun_glow_material', scene)
glowMat.emissiveTexture = sunGlowTexture
glowMat.opacityTexture = sunGlowTexture
glowMat.diffuseColor = new Color3(0, 0, 0)
glowMat.specularColor = new Color3(0, 0, 0)
glowMat.disableLighting = true
glowMat.alpha = 0.5
glowMat.backFaceCulling = false
glowMesh.material = glowMat
glowMesh.isPickable = false
glowMesh.infiniteDistance = true


// ============================================================
//   Create the moon mesh
// ============================================================

var moonTexture = createMoonTexture()
moonTexture.wrapU = Texture.CLAMP_ADDRESSMODE
moonTexture.wrapV = Texture.CLAMP_ADDRESSMODE

var moonMesh = MeshBuilder.CreatePlane('moon_disc', {
    size: MOON_DISC_SIZE,
    sideOrientation: 2,
}, scene)

var moonMat = new StandardMaterial('moon_material', scene)
moonMat.emissiveTexture = moonTexture
moonMat.opacityTexture = moonTexture
moonMat.diffuseColor = new Color3(0, 0, 0)
moonMat.specularColor = new Color3(0, 0, 0)
moonMat.disableLighting = true
moonMat.backFaceCulling = false
moonMat.useAlphaFromDiffuseTexture = true
moonMesh.material = moonMat
moonMesh.isPickable = false
moonMesh.infiniteDistance = true
moonMesh.setEnabled(false)


// ============================================================
//   Moon glow
// ============================================================

var moonGlowTexture = createMoonGlowTexture()
moonGlowTexture.wrapU = Texture.CLAMP_ADDRESSMODE
moonGlowTexture.wrapV = Texture.CLAMP_ADDRESSMODE

var moonGlowMesh = MeshBuilder.CreatePlane('moon_glow', {
    size: MOON_DISC_SIZE * 2.2,
    sideOrientation: 2,
}, scene)

var moonGlowMat = new StandardMaterial('moon_glow_material', scene)
moonGlowMat.emissiveTexture = moonGlowTexture
moonGlowMat.opacityTexture = moonGlowTexture
moonGlowMat.diffuseColor = new Color3(0, 0, 0)
moonGlowMat.specularColor = new Color3(0, 0, 0)
moonGlowMat.disableLighting = true
moonGlowMat.alpha = 0.4
moonGlowMat.backFaceCulling = false
moonGlowMesh.material = moonGlowMat
moonGlowMesh.isPickable = false
moonGlowMesh.infiniteDistance = true
moonGlowMesh.setEnabled(false)


// ============================================================
//   Sky color presets
// ============================================================

var SKY_DAY = { r: 0.52, g: 0.80, b: 0.92 }
var SKY_SUNSET = { r: 0.85, g: 0.45, b: 0.25 }
var SKY_NIGHT = { r: 0.10, g: 0.10, b: 0.22 }
var SKY_DAWN = { r: 0.70, g: 0.50, b: 0.40 }


// ============================================================
//   Helper: lerp colors
// ============================================================

function lerpColor(a, b, t) {
    return {
        r: a.r + (b.r - a.r) * t,
        g: a.g + (b.g - a.g) * t,
        b: a.b + (b.b - a.b) * t,
    }
}

function smoothstep(edge0, edge1, x) {
    var t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
    return t * t * (3 - 2 * t)
}


// ============================================================
//   Update loop — runs every frame
// ============================================================

var prevTimeOfDay = timeOfDay

noa.on('beforeRender', function (dt) {
    // advance time of day
    prevTimeOfDay = timeOfDay
    timeOfDay += (dt / 1000) / DAY_LENGTH_SECONDS
    if (timeOfDay > 1) {
        timeOfDay -= 1
        dayCount++
    }

    // sun angle: 0 = east horizon, 0.25 = zenith, 0.5 = west horizon, 0.75 = nadir
    var sunAngle = timeOfDay * Math.PI * 2

    // sun position on a circular orbit (in the XY plane, Z is depth)
    // the orbit plane is tilted slightly so the sun doesn't go straight overhead
    var sunX = Math.cos(sunAngle) * SUN_ORBIT_RADIUS
    var sunY = Math.sin(sunAngle) * SUN_ORBIT_RADIUS
    var sunZ = Math.sin(sunAngle) * SUN_ORBIT_RADIUS * 0.3  // slight tilt

    // moon is opposite the sun (180 degrees)
    var moonX = -sunX
    var moonY = -sunY
    var moonZ = -sunZ

    // get camera local position to anchor the sun relative to camera
    var camPos = noa.camera._localGetPosition()

    // position sun mesh relative to camera
    sunMesh.position.set(
        camPos[0] + sunX,
        camPos[1] + sunY,
        camPos[2] + sunZ
    )
    glowMesh.position.copyFrom(sunMesh.position)

    // position moon mesh relative to camera (opposite side)
    moonMesh.position.set(
        camPos[0] + moonX,
        camPos[1] + moonY,
        camPos[2] + moonZ
    )
    moonGlowMesh.position.copyFrom(moonMesh.position)

    // billboard: make sun and moon always face the camera
    sunMesh.billboardMode = 7   // BILLBOARDMODE_ALL
    glowMesh.billboardMode = 7
    moonMesh.billboardMode = 7
    moonGlowMesh.billboardMode = 7

    // --------------------------------------------------------
    //   Update directional light to come FROM the sun
    // --------------------------------------------------------
    var dirX = -sunX
    var dirY = -sunY
    var dirZ = -sunZ
    var len = Math.sqrt(dirX * dirX + dirY * dirY + dirZ * dirZ)
    light.direction.set(dirX / len, dirY / len, dirZ / len)

    // sun elevation: 0 at horizon, 1 at zenith, -1 at nadir
    var sunElevation = Math.sin(sunAngle)
    sunState.elevation = sunElevation

    // moon elevation (opposite of sun)
    var moonElevation = -sunElevation

    // --------------------------------------------------------
    //   Light intensity & color based on sun elevation
    // --------------------------------------------------------
    if (sunElevation > 0.1) {
        // daytime
        var dayFactor = smoothstep(0.1, 0.3, sunElevation)
        light.diffuse.set(
            0.55 + 0.20 * dayFactor,
            0.55 + 0.15 * dayFactor,
            0.50 + 0.20 * dayFactor
        )
        light.intensity = 0.55 + 0.30 * dayFactor
        scene.ambientColor.set(0.25, 0.25, 0.28)
    } else if (sunElevation > -0.1) {
        // sunrise/sunset transition
        var t = (sunElevation + 0.1) / 0.2  // 0..1
        light.diffuse.set(
            0.65 * t + 0.25 * (1 - t),
            0.35 * t + 0.2 * (1 - t),
            0.2 * t + 0.25 * (1 - t)
        )
        light.intensity = 0.35 + 0.20 * t
        scene.ambientColor.set(0.20, 0.20, 0.24)
    } else {
        // nighttime — moonlit feel, slightly cool-tinted
        light.diffuse.set(0.22, 0.24, 0.38)
        light.intensity = 0.28
        scene.ambientColor.set(0.18, 0.18, 0.24)
    }

    // --------------------------------------------------------
    //   Sun disc color — warm yellow in day, red at sunset
    // --------------------------------------------------------
    if (sunElevation > 0.15) {
        sunMat.emissiveColor.set(1.0, 1.0, 1.0)
        glowMat.alpha = 0.5
    } else if (sunElevation > -0.05) {
        // sunset/sunrise — tint the sun reddish by tinting emissive
        var t2 = smoothstep(-0.05, 0.15, sunElevation)
        sunMat.emissiveColor.set(1.0, 0.6 + 0.4 * t2, 0.3 + 0.7 * t2)
        glowMat.alpha = 0.35 + 0.15 * t2
    }

    // hide sun when below horizon
    sunMesh.setEnabled(sunElevation > -0.05)
    glowMesh.setEnabled(sunElevation > -0.08)

    // --------------------------------------------------------
    //   Moon visibility — show when sun is below horizon
    // --------------------------------------------------------
    var moonVisible = moonElevation > -0.08
    var moonAlpha = 1.0

    if (moonElevation < 0.05) {
        // fade in/out near horizon
        moonAlpha = smoothstep(-0.08, 0.05, moonElevation)
    }

    moonMesh.setEnabled(moonVisible && moonAlpha > 0.01)
    moonGlowMesh.setEnabled(moonVisible && moonAlpha > 0.01)

    if (moonVisible) {
        moonMat.alpha = moonAlpha
        moonGlowMat.alpha = 0.4 * moonAlpha
    }

    // --------------------------------------------------------
    //   Sky color
    // --------------------------------------------------------
    var sky
    if (sunElevation > 0.3) {
        // full day
        sky = SKY_DAY
    } else if (sunElevation > 0.05) {
        // dawn/dusk transition to day
        var t3 = smoothstep(0.05, 0.3, sunElevation)
        sky = lerpColor(SKY_DAWN, SKY_DAY, t3)
    } else if (sunElevation > -0.05) {
        // sunset/sunrise band
        var t4 = smoothstep(-0.05, 0.05, sunElevation)
        sky = lerpColor(SKY_NIGHT, SKY_SUNSET, t4)
    } else if (sunElevation > -0.2) {
        // transition to night
        var t5 = smoothstep(-0.2, -0.05, sunElevation)
        sky = lerpColor(SKY_NIGHT, SKY_NIGHT, t5)
    } else {
        // full night
        sky = SKY_NIGHT
    }

    scene.clearColor.set(sky.r, sky.g, sky.b, 1)
})


console.log('[worldcraft] Sun & Moon with day/night cycle loaded!')
