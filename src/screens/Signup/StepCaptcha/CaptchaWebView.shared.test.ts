import {describe, expect, it} from '@jest/globals'

import {isThirdPartyBlueskyCaptchaHost} from './CaptchaWebView.shared'

describe('isThirdPartyBlueskyCaptchaHost', () => {
  it('returns true for third-party web hosts targeting bsky.social', () => {
    expect(
      isThirdPartyBlueskyCaptchaHost({
        serviceUrl: 'https://bsky.social',
        currentHost: 'ourskysocial.com',
      }),
    ).toBe(true)

    expect(
      isThirdPartyBlueskyCaptchaHost({
        serviceUrl: 'https://bsky.social',
        currentHost: 'localhost:8081',
      }),
    ).toBe(true)
  })

  it('returns false for first-party Bluesky web hosts', () => {
    expect(
      isThirdPartyBlueskyCaptchaHost({
        serviceUrl: 'https://bsky.social',
        currentHost: 'bsky.app',
      }),
    ).toBe(false)

    expect(
      isThirdPartyBlueskyCaptchaHost({
        serviceUrl: 'https://staging.bsky.dev',
        currentHost: 'app.staging.bsky.dev',
      }),
    ).toBe(false)
  })

  it('returns false for custom PDS providers', () => {
    expect(
      isThirdPartyBlueskyCaptchaHost({
        serviceUrl: 'https://pds.example.com',
        currentHost: 'ourskysocial.com',
      }),
    ).toBe(false)
  })

  it('returns false when serviceUrl is invalid', () => {
    expect(
      isThirdPartyBlueskyCaptchaHost({
        serviceUrl: 'not-a-url',
        currentHost: 'ourskysocial.com',
      }),
    ).toBe(false)
  })
})
