# Review Changed Code for Reuse, Quality, and Efficiency

Review all changed files for reuse, quality, and efficiency. Fix any issues found.

## Phase 1: Identify Changes

Run `git diff` (or `git diff HEAD` if there are staged changes) to see what changed. If there are no git changes, review the most recently modified files that the user mentioned or that you edited earlier in this conversation.

## Phase 2: Launch Three Review Agents in Parallel

Use the Agent tool to launch all three agents concurrently in a single message. Pass each agent the full diff so it has the complete context.

### Agent 1: Code Reuse Review

For each change:

1. **Check `src/worldcraft/utils.js` first** — it contains shared utilities (`decay`, `smooth`, `getTerrainHeight`, `registerCreatureMesh`) that should be used across all creature files.
2. **Search for existing utilities and helpers** that could replace newly written code. Use Grep to find similar patterns elsewhere in the codebase.
3. **Flag any new function that duplicates existing functionality.** Suggest the existing function to use instead.
4. **Flag any inline logic that could use an existing utility** — hand-rolled `Math.pow(factor, dt / 16.67)` should use `decay()` or `smooth()` from utils; hand-rolled `getTerrainHeight` should use the shared one; mesh registration boilerplate should use `registerCreatureMesh()`.

### Agent 2: Code Quality Review

Review the same changes for hacky patterns:

1. **Frame-rate dependent animation**: any `*= 0.85` or `* 0.1` without `decay()`/`smooth()` from utils
2. **Redundant state**: state that duplicates existing state, cached values that could be derived
3. **Copy-paste with slight variation**: near-duplicate code blocks that should be unified
4. **Material ambientColor mismatch**: ambientColor should ALWAYS equal diffuseColor in this codebase
5. **Debug code left in**: `window._*` globals, periodic `console.log` timers, `// TEMPORARY` comments
6. **Missing mesh registration**: forgetting `registerCreatureMesh()` or `noa.rendering.addMeshToScene()`

### Agent 3: Efficiency Review

Review the same changes for efficiency:

1. **Redundant per-frame work**: DOM lookups, `Math.pow` computations, or array iterations that could be cached
2. **Missing visibility guards**: setting mesh visibility every frame without checking if it changed
3. **Unnecessary Object allocations**: `Object.keys()` for existence checks, new arrays in hot loops
4. **Hot-path bloat**: new blocking work added to `tick` or `beforeRender` handlers

## Phase 3: Fix Issues

Wait for all three agents to complete. Aggregate their findings and fix each issue directly. If a finding is a false positive or not worth addressing, note it and move on.

When done, briefly summarize what was fixed (or confirm the code was already clean).

## Phase 4: Update Skills if Needed

After fixing issues, check if any of the patterns or conventions discovered should be captured in the project's slash commands. If the `/add-creature` skill template is outdated (e.g., missing new utilities, wrong shadow API), update `.claude/commands/add-creature.md` accordingly. Update CLAUDE.md if new conventions were established.
