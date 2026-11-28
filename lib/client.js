/**
 * dsh-purple-accent — client half.
 *
 * Repaints ONLY the reasoning-effort slider in Claude/Codex purple.
 *
 * Scope discipline: Claude Style derives the slider's colour from the shared
 * token `--dsw-alias-brand-primary` (= `--dsh-claude-apex` / `-effort-low|high`
 * declared on `body[data-dsh-claude-style]`), which is also the accent for
 * buttons, links and focus rings. Overwriting that token at `body` level turned
 * the whole UI purple. Instead this file redefines the slider's OWN variables
 * (`--dsh-claude-apex*`, `--dsh-claude-effort-*`) on the slider's containers
 * only. Those names are declared by Claude Style exclusively for the effort
 * picker, so redefining them inside `.dsh-claude-effort` / the composer's
 * `.dsh-claude-model-seat-effort` cannot leak into any other component.
 *
 * Verified against dsh-claude-style 0.21.0 (lib/client.js):
 *   - the dot matrix is a <canvas class="dsh-claude-effort-matrix-canvas"> that
 *     paints from `getComputedStyle(canvas).getPropertyValue('--dsh-claude-apex')`
 *     and `--dsh-claude-apex-flash`, i.e. it inherits the values declared on the
 *     `.dsh-claude-effort` ancestor — no JS write of those names exists;
 *   - the level name ("Max") and the composer seat label take their ink from
 *     `--dsh-claude-effort-ramp`, mixed from `--dsh-claude-effort-low/high`.
 * A variable set on an element beats one inherited from `body`, so no
 * specificity war with the skin is needed — the container declaration wins by
 * cascade rules. The element-level rules below carry an extra `html` ancestor so
 * they outrank the skin's own `!important` knob rules even if the skin's style
 * element happens to load after this one.
 *
 * The style element carries `data-plugin`, because the client module loader
 * claims `<style>` nodes without that attribute and deletes them when the
 * owning plugin's bundle is torn down (same reason dsh-whale-widget sets it).
 */

window.__ModuleLoader__.load({
  id: 'dsh-purple-accent',
  factory: () => {
    var STYLE_ID = 'dsh-purple-accent-style'

    // Claude / Codex purple family.
    // PURPLE / PURPLE_LIGHT stay plain hex: the skin's matrix canvas parses the
    // computed value of `--dsh-claude-apex*` with its own colour reader, so the
    // two values the JS sees must not depend on `color-mix()` support there.
    // PURPLE_LIGHT is the skin's own formula precomputed:
    // color-mix(in srgb, #8b7ad0 52%, #ffffff).
    var PURPLE = '#8b7ad0'
    var PURPLE_LIGHT = '#c2bae7'
    // The level ramp is pure CSS (color-mix → hsl(from …)), so it keeps the
    // skin's light/dark behaviour by mixing against the same host tokens.
    var PURPLE_RAMP_LOW = 'color-mix(in oklch, #8b7ad0 68%, var(--dsw-alias-bg-layer-3, #2a2731))'
    var PURPLE_RAMP_HIGH = 'color-mix(in oklch, #8b7ad0 82%, var(--dsw-alias-label-primary, #f0eef1))'

    // The two places Claude Style mounts the effort picker: the popover panel
    // and the composer's effort seat/trigger. The panel is listed first so the
    // variables are already in force on its own box as well as on the slider.
    var PANEL = 'body[data-dsh-claude-style] .dsh-claude-effort-popover'
    var SEAT = 'body[data-dsh-claude-style] .dsh-claude-effort'
    var BUTTON = 'body[data-dsh-claude-style] .dsh-claude-model-seat-effort'
    // Element-level guards: one extra `html` element beats the skin's rules at
    // equal class count instead of relying on stylesheet order.
    var ROOT_HIGH = 'html body[data-dsh-claude-style]'

    var parts = []

    // 1. Re-declare the slider's own variables on the slider subtree only.
    //    `--dsh-claude-apex` paints the matrix cells and the knob glow,
    //    `--dsh-claude-apex-flash` the brightest cells,
    //    `--dsh-claude-effort-low/high` feed the tint ramp of the value text.
    parts.push([
      PANEL + ',',
      SEAT + ',',
      BUTTON + ' {',
      '  --dsh-claude-apex: ' + PURPLE + ' !important;',
      '  --dsh-claude-apex-flash: ' + PURPLE_LIGHT + ' !important;',
      '  --dsh-claude-effort-low: ' + PURPLE_RAMP_LOW + ' !important;',
      '  --dsh-claude-effort-high: ' + PURPLE_RAMP_HIGH + ' !important;',
      '}'
    ].join('\n'))

    // 2. The apex knob: the skin paints it (and its glow) from `--dsh-claude-apex`
    //    with `!important`; repeating the mix here keeps the purple even if a
    //    future build hard-codes the colour on the element itself.
    parts.push([
      ROOT_HIGH + ' .dsh-claude-effort[data-apex] .dsh-claude-effort-knob {',
      '  background: color-mix(in srgb, var(--dsh-claude-apex) 22%, var(--dsw-static-neutral-bluish-00, #ffffff)) !important;',
      '  box-shadow: 0 0 10px color-mix(in srgb, var(--dsh-claude-apex) 80%, transparent),',
      '              0 0 0 1px color-mix(in srgb, var(--dsh-claude-apex) 35%, transparent) !important;',
      '}'
    ].join('\n'))

    // 3. The non-apex track (models without a "max" rung): fill, ticks and focus
    //    ring follow the same purple instead of the neutral grey, so the whole
    //    control reads as one accent.
    parts.push([
      ROOT_HIGH + ' .dsh-claude-effort-fill {',
      '  background: color-mix(in srgb, ' + PURPLE + ' 30%, transparent) !important;',
      '}'
    ].join('\n'))

    parts.push([
      ROOT_HIGH + ' .dsh-claude-effort-tick {',
      '  background: color-mix(in srgb, ' + PURPLE + ' 42%, transparent) !important;',
      '}'
    ].join('\n'))

    parts.push([
      ROOT_HIGH + ' .dsh-claude-effort-track:focus-visible {',
      '  outline-color: ' + PURPLE + ' !important;',
      '}'
    ].join('\n'))

    // 4. Older builds drew the matrix as DOM squares instead of a canvas; keep
    //    the rule so either build reads purple.
    parts.push([
      ROOT_HIGH + ' .dsh-claude-effort-matrix-sq {',
      '  background-color: ' + PURPLE + ' !important;',
      '}'
    ].join('\n'))

    var CSS = parts.join('\n\n') + '\n'

    function mount() {
      var doc = document
      var host = doc.head || doc.documentElement
      if (!host) return false
      var existing = doc.getElementById(STYLE_ID)
      if (existing !== null) {
        if (existing.textContent !== CSS) existing.textContent = CSS
        // Keep it last so an equal-specificity skin rule cannot win by order.
        if (host.lastElementChild !== existing) host.appendChild(existing)
        return true
      }
      var el = doc.createElement('style')
      el.id = STYLE_ID
      el.setAttribute('data-plugin', 'dsh-purple-accent')
      el.textContent = CSS
      host.appendChild(el)
      return true
    }

    function scheduleMount() {
      if (mount()) return
      var tries = 0
      var timer = setInterval(function () {
        tries += 1
        if (mount() || tries >= 100) clearInterval(timer)
      }, 100)
    }

    // Prerequisite: every selector above is scoped to
    // `body[data-dsh-claude-style]`, so this accent is meaningless without the
    // Claude Style skin. Stay unmounted until that attribute appears, and drop
    // the style element again if the skin goes away.
    function claudeStylePresent() {
      return document.body.hasAttribute('data-dsh-claude-style')
    }

    function start() {
      scheduleMount()
      var observer = new MutationObserver(function () {
        if (claudeStylePresent()) {
          scheduleMount()
          return
        }
        var el = document.getElementById(STYLE_ID)
        if (el !== null) el.remove()
      })
      observer.observe(document.body, { attributes: true, attributeFilter: ['data-dsh-claude-style'] })
      return observer
    }

    // The client module loader hands this object to `ctx.plugin()`, so it must be
    // a real plugin shape. Returning a bare `{}` makes that call throw
    // `invalid plugin, expect object with an "apply" method, received object`,
    // which takes the whole client boot down ("Failed to load plugins").
    function apply() {
      var observer = null
      if (claudeStylePresent()) observer = start()
      else {
        observer = new MutationObserver(function () {
          if (!claudeStylePresent()) return
          observer.disconnect()
          observer = start()
        })
        observer.observe(document.body, { attributes: true, attributeFilter: ['data-dsh-claude-style'] })
      }
      return function () {
        if (observer !== null) observer.disconnect()
        var el = document.getElementById(STYLE_ID)
        if (el !== null) el.remove()
      }
    }

    return { name: 'purple-accent', apply }
  }
})