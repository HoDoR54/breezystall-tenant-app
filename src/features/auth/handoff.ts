import type { AuthSession } from './api'

export interface AuthHandoff {
  tenantSlug: string
  session: AuthSession
}

function base64UrlDecodeJson(encoded: string): unknown {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(base64)
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}

/**
 * The landing site's login form authenticates against the backend, then
 * redirects here with the session in the URL fragment so this app can store
 * it in its own origin. Fragments are never sent to the server.
 */
export function readHandoff(): AuthHandoff | null {
  const encoded = new URLSearchParams(window.location.hash.slice(1)).get('handoff')
  if (!encoded) return null
  try {
    const payload = base64UrlDecodeJson(encoded) as AuthHandoff
    if (!payload?.tenantSlug || !payload?.session) return null
    return payload
  } catch {
    return null
  }
}

export function clearHandoff() {
  window.history.replaceState(null, '', window.location.pathname + window.location.search)
}
