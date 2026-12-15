import {type SignupState} from '#/screens/Signup/state'

const BLUESKY_SERVICE_HOSTS = new Set(['bsky.social', 'staging.bsky.dev'])
const BLUESKY_FIRST_PARTY_WEB_HOSTS = new Set([
  'bsky.app',
  'staging.bsky.app',
  'app.staging.bsky.dev',
])

/**
 * Returns true when a web client is hosted on a third-party origin (such as
 * ourskysocial.com) while targeting Bluesky's managed PDS, whose /gate/signup
 * captcha redirects back to bsky.app and cannot return a code cross-origin.
 */
export function isThirdPartyBlueskyCaptchaHost({
  serviceUrl,
  currentHost,
}: {
  serviceUrl: string
  currentHost: string
}): boolean {
  try {
    const serviceHost = new URL(serviceUrl).hostname.toLowerCase()
    const normalizedCurrentHost = currentHost.toLowerCase().split(':')[0]
    return (
      BLUESKY_SERVICE_HOSTS.has(serviceHost) &&
      !BLUESKY_FIRST_PARTY_WEB_HOSTS.has(normalizedCurrentHost)
    )
  } catch {
    return false
  }
}

export type CaptchaFailureReason =
  'state-mismatch' | 'webview-error' | 'http-error'

export type CaptchaError = {
  reason: CaptchaFailureReason
  /** Hostname only - the full URL carries the user's handle. */
  host?: string
  statusCode?: number
  /** Underlying platform error, for logging only. */
  cause?: unknown
}

export type CaptchaWebViewProps = {
  url: string
  stateParam: string
  state?: SignupState
  onComplete: () => void
  onSuccess: (code: string) => void
  onError: (error: CaptchaError) => void
  /** The user is still working on the challenge after a grace period. */
  onSlow?: () => void
  /** A navigation was refused by the host allowlist. */
  onBlockedLoad?: (host: string, isTopFrame: boolean) => void
  /** Called when the user reloads the challenge so parent errors can clear. */
  onReload?: () => void
}
