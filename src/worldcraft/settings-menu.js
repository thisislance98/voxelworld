

import { noa } from './engine'
import {
    getCreatureKeys,
    getCreatureInfo,
    isCreatureEnabled,
    setCreatureEnabled,
    isMenuOpen,
    setMenuOpen,
} from './settings'


/*
 *
 *      Settings Menu UI Controller
 *
 *      Wires up the settings gear button, overlay panel,
 *      and creature toggle switches. Opens/closes the menu
 *      and syncs toggle state with the settings registry.
 *
 */


// ============================================================
//   DOM references
// ============================================================

var settingsBtn = document.getElementById('settings-btn')
var overlay = document.getElementById('settings-overlay')
var closeBtn = document.getElementById('settings-close-btn')
var doneBtn = document.getElementById('settings-done-btn')
var togglesContainer = document.getElementById('creature-toggles')


// ============================================================
//   Build creature toggle rows
// ============================================================

/**
 * Rebuild the creature toggles list from the registry.
 * Called each time the menu opens to pick up any newly registered creatures.
 */
function buildCreatureToggles() {
    if (!togglesContainer) return
    togglesContainer.innerHTML = ''

    var keys = getCreatureKeys()
    for (var i = 0; i < keys.length; i++) {
        var key = keys[i]
        var info = getCreatureInfo(key)
        if (!info) continue

        var row = document.createElement('div')
        row.className = 'creature-toggle'

        var nameSpan = document.createElement('span')
        nameSpan.className = 'creature-toggle-name'
        nameSpan.textContent = info.displayName
        row.appendChild(nameSpan)

        var toggle = document.createElement('label')
        toggle.className = 'toggle-switch'

        var checkbox = document.createElement('input')
        checkbox.type = 'checkbox'
        checkbox.checked = info.enabled
        checkbox.dataset.creatureKey = key

        checkbox.addEventListener('change', function () {
            var k = this.dataset.creatureKey
            setCreatureEnabled(k, this.checked)
            console.log('[settings-menu] Toggled', k, 'to', this.checked)
        })

        var track = document.createElement('div')
        track.className = 'toggle-track'

        var knob = document.createElement('div')
        knob.className = 'toggle-knob'

        track.appendChild(knob)
        toggle.appendChild(checkbox)
        toggle.appendChild(track)
        row.appendChild(toggle)

        togglesContainer.appendChild(row)
    }
}


// ============================================================
//   Open / close menu
// ============================================================

function openMenu() {
    setMenuOpen(true)
    buildCreatureToggles()
    overlay.classList.add('open')
    settingsBtn.classList.add('active')

    // Release pointer lock so the player can interact with UI
    if (document.pointerLockElement) {
        document.exitPointerLock()
    }

    console.log('[settings-menu] Menu opened')
}

function closeMenu() {
    setMenuOpen(false)
    overlay.classList.remove('open')
    settingsBtn.classList.remove('active')
    console.log('[settings-menu] Menu closed')
}

function toggleMenu() {
    if (isMenuOpen()) {
        closeMenu()
    } else {
        openMenu()
    }
}


// ============================================================
//   Event listeners
// ============================================================

if (settingsBtn) {
    settingsBtn.addEventListener('click', function (e) {
        e.stopPropagation()
        toggleMenu()
    })
}

if (closeBtn) {
    closeBtn.addEventListener('click', function (e) {
        e.stopPropagation()
        closeMenu()
    })
}

if (doneBtn) {
    doneBtn.addEventListener('click', function (e) {
        e.stopPropagation()
        closeMenu()
    })
}

// Close on Escape key
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isMenuOpen()) {
        closeMenu()
        e.preventDefault()
        e.stopPropagation()
    }
})

// Close when clicking overlay background (not the panel)
if (overlay) {
    overlay.addEventListener('click', function (e) {
        if (e.target === overlay) {
            closeMenu()
        }
    })
}


console.log('[settings-menu] Settings menu UI loaded!')
