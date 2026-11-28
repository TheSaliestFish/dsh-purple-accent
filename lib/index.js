/**
 * dsh-purple-accent — host half.
 *
 * This plugin has no host behaviour: the whole fix is client-side CSS injected
 * by ./client.js. A real cordis entry point is kept so the bundle can be loaded
 * and shows up in the loader log.
 */

export const name = 'purple-accent'

export const inject = []

export function apply(ctx) {
  ctx?.logger?.('purple-accent')?.info?.(
    'dsh-purple-accent loaded: effort slider repainted in purple (client-side CSS)',
  )
}
