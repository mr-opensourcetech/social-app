import {useCallback, useEffect, useMemo, useState} from 'react'
import {ActivityIndicator, Linking, Platform, View} from 'react-native'
import ReactNativeDeviceAttest from 'react-native-device-attest'
import {Trans, useLingui} from '@lingui/react/macro'
import {nanoid} from 'nanoid/non-secure'

import {createFullHandle} from '#/lib/strings/handles'
import {logger} from '#/logger'
import {useSignupContext} from '#/screens/Signup/state'
import {CaptchaWebView} from '#/screens/Signup/StepCaptcha/CaptchaWebView'
import {
  type CaptchaError,
  isThirdPartyBlueskyCaptchaHost,
} from '#/screens/Signup/StepCaptcha/CaptchaWebView.shared'
import {atoms as a, useTheme} from '#/alf'
import {Admonition} from '#/components/Admonition'
import {Button, ButtonIcon, ButtonText} from '#/components/Button'
import {SquareArrowTopRight_Stroke2_Corner0_Rounded as ExternalLinkIcon} from '#/components/icons/Square'
import {Text} from '#/components/Typography'
import {useAnalytics} from '#/analytics'
import {GCP_PROJECT_ID, IS_ANDROID, IS_IOS, IS_NATIVE, IS_WEB} from '#/env'
import {BackNextButtons} from '../BackNextButtons'

const BLUESKY_SIGNUP_URL = 'https://bsky.app'

const CAPTCHA_PATH =
  IS_WEB || GCP_PROJECT_ID === 0
    ? '/gate/signup'
    : '/gate/signup/attempt-attest'

/**
 * How long to block the challenge on attestation before giving up and loading
 * it unattested. The gate endpoint serves a standard challenge when no token is
 * present, so proceeding is always better than holding the user on a spinner.
 */
const ATTEST_TIMEOUT = 10_000

/** Matches the challenge height so swapping the spinner out doesn't jump. */
const STEP_MIN_HEIGHT = 510

type Attestation = {
  token?: string
  payload?: string
}

/** Resolves empty when unavailable - the gate serves a standard challenge. */
async function generateAttestation(): Promise<Attestation> {
  logger.debug('trying to generate attestation token...')
  try {
    if (IS_IOS) {
      logger.debug('starting to generate devicecheck token...')
      const token = await ReactNativeDeviceAttest.getDeviceCheckToken()
      logger.debug(`generated devicecheck token: ${token}`)
      return {token}
    }

    const {token, payload} =
      await ReactNativeDeviceAttest.getIntegrityToken('signup')
    return {token, payload: base64UrlEncode(payload)}
  } catch (err) {
    const e = err as Error
    logger.error(e)
    return {}
  }
}

export function StepCaptcha({onPressSignIn}: {onPressSignIn?: () => void}) {
  if (IS_WEB) {
    return <StepCaptchaInner onPressSignIn={onPressSignIn} />
  } else {
    return <StepCaptchaNative />
  }
}

export function StepCaptchaNative() {
  const ax = useAnalytics()
  const {dispatch} = useSignupContext()
  const [attestation, setAttestation] = useState<Attestation>()

  useEffect(() => {
    let cancelled = false
    let timer: NodeJS.Timeout | undefined

    const timeout = new Promise<'timeout'>(resolve => {
      timer = setTimeout(() => resolve('timeout'), ATTEST_TIMEOUT)
    })

    void Promise.race([generateAttestation(), timeout]).then(result => {
      if (timer) clearTimeout(timer)
      if (cancelled) return

      if (result === 'timeout') {
        ax.metric('signup:attestTimeout', {})
        setAttestation({})
      } else {
        setAttestation(result)
      }
    })

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [ax])

  const onBackPress = useCallback(() => {
    ax.metric('signup:captchaBackPress', {phase: 'attesting'})
    dispatch({type: 'prev'})
  }, [ax, dispatch])

  if (!attestation) {
    return (
      <>
        <View style={[a.gap_lg, a.pt_lg]}>
          <View
            style={[
              a.w_full,
              a.align_center,
              a.justify_center,
              {minHeight: STEP_MIN_HEIGHT},
            ]}>
            <ActivityIndicator size="large" />
          </View>
        </View>
        <BackNextButtons hideNext onBackPress={onBackPress} />
      </>
    )
  }

  return (
    <StepCaptchaInner token={attestation.token} payload={attestation.payload} />
  )
}

function StepCaptchaInner({
  token,
  payload,
  onPressSignIn,
}: {
  token?: string
  payload?: string
  onPressSignIn?: () => void
}) {
  const {t: l} = useLingui()
  const ax = useAnalytics()
  const theme = useTheme()
  const {state, dispatch} = useSignupContext()

  const [completed, setCompleted] = useState(false)
  const [forceEmbeddedCaptcha, setForceEmbeddedCaptcha] = useState(false)

  const currentWebHost =
    IS_WEB && typeof window !== 'undefined' ? window.location.host : ''
  const isThirdPartyBlueskyWeb =
    IS_WEB &&
    isThirdPartyBlueskyCaptchaHost({
      serviceUrl: state.serviceUrl,
      currentHost: currentWebHost,
    })
  const showBlueskyHandoff = isThirdPartyBlueskyWeb && !forceEmbeddedCaptcha

  const fullHandle = createFullHandle(state.handle, state.userDomain)

  const stateParam = useMemo(() => nanoid(15), [])
  const url = useMemo(() => {
    const newUrl = new URL(state.serviceUrl)
    newUrl.pathname = CAPTCHA_PATH
    newUrl.searchParams.set('handle', fullHandle)
    newUrl.searchParams.set('state', stateParam)
    newUrl.searchParams.set('colorScheme', theme.name)

    if (IS_NATIVE && token) {
      newUrl.searchParams.set('platform', Platform.OS)
      newUrl.searchParams.set('token', token)
      if (IS_ANDROID && payload) {
        newUrl.searchParams.set('payload', payload)
      }
    }

    return newUrl.href
  }, [state.serviceUrl, fullHandle, stateParam, theme.name, token, payload])

  const onSuccess = useCallback(
    (code: string) => {
      setCompleted(true)
      ax.metric('signup:captchaSuccess', {})
      dispatch({
        type: 'submit',
        task: {verificationCode: code, mutableProcessed: false},
      })
    },
    [ax, dispatch],
  )

  const onError = useCallback(
    (error: CaptchaError) => {
      dispatch({
        type: 'setError',
        value: l`Error receiving captcha response.`,
      })
      ax.metric('signup:captchaFailure', {
        reason: error.reason,
        host: error.host,
        statusCode: error.statusCode,
      })
      logger.error('Signup: captcha response error', {
        safeMessage: error.cause ?? error.reason,
      })
    },
    [l, ax, dispatch],
  )

  /*
   * Records latency without showing an error or counting against the failure rate.
   */
  const onSlow = useCallback(() => {
    ax.metric('signup:captchaSlow', {})
  }, [ax])

  const onBlockedLoad = useCallback(
    (host: string, isTopFrame: boolean) => {
      ax.metric('signup:captchaBlockedLoad', {host, isTopFrame})
    },
    [ax],
  )

  const onReload = useCallback(() => {
    dispatch({type: 'clearError'})
  }, [dispatch])

  const onBackPress = useCallback(() => {
    ax.metric('signup:captchaBackPress', {phase: 'challenge'})
    dispatch({type: 'prev'})
  }, [ax, dispatch])

  const onPressOpenBluesky = () => {
    if (IS_WEB && typeof window !== 'undefined') {
      window.open(BLUESKY_SIGNUP_URL, '_blank', 'noopener,noreferrer')
    } else {
      void Linking.openURL(BLUESKY_SIGNUP_URL)
    }
  }

  if (showBlueskyHandoff) {
    return (
      <>
        <View style={[a.gap_lg, a.pt_lg]}>
          <View
            testID="blueskyHandoffCard"
            style={[
              a.gap_md,
              a.p_lg,
              a.rounded_md,
              a.border,
              theme.atoms.bg_contrast_25,
              theme.atoms.border_contrast_low,
            ]}>
            <Text style={[a.text_lg, a.font_semi_bold, theme.atoms.text]}>
              <Trans>Finish creating your Bluesky account</Trans>
            </Text>
            <Text
              style={[
                a.text_sm,
                a.leading_snug,
                theme.atoms.text_contrast_medium,
              ]}>
              <Trans>
                Bluesky’s human verification step only completes on bsky.app.
                Create your account there, then come right back and sign in to
                Oursky with your new handle and password.
              </Trans>
            </Text>
            {!!state.handle && (
              <View
                style={[
                  a.p_md,
                  a.rounded_sm,
                  a.border,
                  theme.atoms.bg,
                  theme.atoms.border_contrast_low,
                  a.gap_2xs,
                ]}>
                <Text
                  style={[
                    a.text_xs,
                    a.font_semi_bold,
                    theme.atoms.text_contrast_medium,
                  ]}>
                  <Trans>Your chosen handle</Trans>
                </Text>
                <Text style={[a.text_md, a.font_semi_bold, theme.atoms.text]}>
                  @{fullHandle}
                </Text>
              </View>
            )}
            <View style={[a.gap_sm, a.pt_xs]}>
              <Button
                testID="createOnBlueskyBtn"
                label={l`Continue on bsky.app`}
                color="primary"
                size="large"
                onPress={onPressOpenBluesky}>
                <ButtonText>
                  <Trans>Continue on bsky.app</Trans>
                </ButtonText>
                <ButtonIcon icon={ExternalLinkIcon} position="right" />
              </Button>
              {onPressSignIn && (
                <Button
                  testID="switchToSignInBtn"
                  label={l`Sign in to Oursky`}
                  color="secondary"
                  size="large"
                  onPress={onPressSignIn}>
                  <ButtonText>
                    <Trans>I already created it – Sign in</Trans>
                  </ButtonText>
                </Button>
              )}
            </View>
          </View>
          <View style={[a.align_start]}>
            <Button
              testID="tryEmbeddedCaptchaBtn"
              label={l`Try embedded verification anyway`}
              color="secondary"
              variant="ghost"
              size="small"
              onPress={() => setForceEmbeddedCaptcha(true)}>
              <ButtonText>
                <Trans>Try embedded verification anyway</Trans>
              </ButtonText>
            </Button>
          </View>
        </View>
        <BackNextButtons
          hideNext
          isLoading={state.isLoading}
          onBackPress={onBackPress}
        />
      </>
    )
  }

  return (
    <>
      <View style={[a.gap_lg, a.pt_lg]}>
        {isThirdPartyBlueskyWeb && (
          <Admonition type="info">
            <Trans>
              Embedded verification for bsky.social may not redirect back to
              Oursky. If it stalls after completing the challenge, use the
              bsky.app handoff instead.
            </Trans>
          </Admonition>
        )}
        <View
          style={[
            a.w_full,
            a.overflow_hidden,
            {minHeight: STEP_MIN_HEIGHT},
            completed && [a.align_center, a.justify_center],
          ]}>
          {!completed ? (
            <CaptchaWebView
              url={url}
              stateParam={stateParam}
              state={state}
              onComplete={() => setCompleted(true)}
              onSuccess={onSuccess}
              onError={onError}
              onSlow={onSlow}
              onBlockedLoad={onBlockedLoad}
              onReload={onReload}
            />
          ) : (
            <ActivityIndicator size="large" />
          )}
        </View>
        {isThirdPartyBlueskyWeb && (
          <View style={[a.align_start]}>
            <Button
              testID="backToBlueskyHandoffBtn"
              label={l`Back to bsky.app handoff`}
              color="secondary"
              variant="ghost"
              size="small"
              onPress={() => setForceEmbeddedCaptcha(false)}>
              <ButtonText>
                <Trans>Back to bsky.app handoff</Trans>
              </ButtonText>
            </Button>
          </View>
        )}
        {!!state.error && <Admonition type="error">{state.error}</Admonition>}
      </View>
      <BackNextButtons
        hideNext
        isLoading={state.isLoading}
        onBackPress={onBackPress}
      />
    </>
  )
}

function base64UrlEncode(data: string): string {
  const encoder = new TextEncoder()
  const bytes = encoder.encode(data)

  const binaryString = String.fromCharCode(...bytes)
  const base64 = btoa(binaryString)

  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/[=]/g, '')
}
