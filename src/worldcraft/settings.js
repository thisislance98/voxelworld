

/*
 *
 *      Settings — Global creature toggle system
 *
 *      Provides a registry where creature modules register themselves.
 *      The settings menu UI lets the player turn creatures on/off.
 *      Settings persist to localStorage.
 *
 */


// ============================================================
//   Creature registry & settings state
// ============================================================

var STORAGE_KEY = 'worldcraft_settings'

// Ordered list of registered creatures (for UI display)
var creatureRegistry = []

// Map: creatureKey -> { enabled, displayName, onEnable, onDisable }
var creatures = {}

// Load saved settings from localStorage
var savedSettings = {}
try {
    var raw = localStorage.getItem(STORAGE_KEY)
    if (raw) savedSettings = JSON.parse(raw)
} catch (e) {
    console.warn('[settings] Failed to load saved settings:', e)
}

function saveSettings() {
    try {
        var toSave = {}
        for (var key in creatures) {
            toSave[key] = creatures[key].enabled
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
    } catch (e) {
        console.warn('[settings] Failed to save settings:', e)
    }
}


/**
 * Register a creature type with the settings system.
 *
 * @param {string} key — unique identifier (e.g. 'pigs', 'birds')
 * @param {string} displayName — human-readable name (e.g. 'Pigs', 'Flocking Birds')
 * @param {object} callbacks — { onEnable: function, onDisable: function }
 * @returns {boolean} whether this creature is currently enabled
 */
export function registerCreature(key, displayName, callbacks) {
    // Default to enabled unless explicitly saved as false
    var enabled = savedSettings[key] !== undefined ? savedSettings[key] : true

    creatures[key] = {
        enabled: enabled,
        displayName: displayName,
        onEnable: callbacks.onEnable || function () {},
        onDisable: callbacks.onDisable || function () {},
    }
    creatureRegistry.push(key)

    console.log('[settings] Registered creature:', key, '(' + displayName + ') enabled:', enabled)
    return enabled
}


/**
 * Check if a creature type is currently enabled.
 *
 * @param {string} key — creature identifier
 * @returns {boolean}
 */
export function isCreatureEnabled(key) {
    return creatures[key] ? creatures[key].enabled : true
}


/**
 * Toggle a creature on or off.
 *
 * @param {string} key — creature identifier
 * @param {boolean} enabled — new state
 */
export function setCreatureEnabled(key, enabled) {
    if (!creatures[key]) return

    creatures[key].enabled = enabled
    saveSettings()

    if (enabled) {
        creatures[key].onEnable()
    } else {
        creatures[key].onDisable()
    }

    console.log('[settings] Creature', key, 'set to', enabled ? 'ON' : 'OFF')
}


/**
 * Get the ordered list of registered creature keys.
 */
export function getCreatureKeys() {
    return creatureRegistry.slice()
}


/**
 * Get creature info by key.
 */
export function getCreatureInfo(key) {
    return creatures[key] || null
}


// ============================================================
//   Settings menu state
// ============================================================

var menuOpen = false

export function isMenuOpen() {
    return menuOpen
}

export function setMenuOpen(open) {
    menuOpen = open
}

console.log('[settings] Settings module loaded!')
