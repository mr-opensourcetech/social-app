import {useCallback, useEffect, useState} from 'react'
import {ActivityIndicator, StyleSheet, View} from 'react-native'
import {Trans, useLingui} from '@lingui/react/macro'

import {atoms as a, useTheme} from '#/alf'
import {Admonition} from '#/components/Admonition'
import {Button, ButtonIcon, ButtonText} from '#/components/Button'
import {ArrowRotateCounterClockwise_Stroke2_Corner0_Rounded as RefreshIcon} from '#/components/icons/Arrow'
import {Text} from '#/components/Typography'
import {type CaptchaWebViewProps} from './CaptchaWebView.shared'

const REDIRECT_HOST = new URL(window.location.href).host

/**
 * How long someone can work on a challenge before we consider it slow.
 */
const SLOW_THRESHOLD = 30e3

/**
 * How long to wait before showing a reload hint if the iframe is still loading.
 */
const LOAD_HINT_THRESHOLD = 12e3

/**
 * Module scope because React Compiler cannot lower an optional chain inside a
 * `try`, and this one has to stay in the `try` - reading `location` on a
 * cross-origin frame throws.
 */
function getFrameHref(frame: HTMLIFrameElement | null): string | undefined {
  return frame?.contentWindow?.location.href
}

export function CaptchaWebView({
  url,
  stateParam,
  onSuccess,
  onError,
  onSlow,
  onReload,
}: CaptchaWebViewProps) {
  const {t: l} = useLingui()
  const t = useTheme()
  const [attempt, setAttempt] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isSlowLoad, setIsSlowLoad] = useState(false)

  useEffect(() => {
    const slowTimeout = setTimeout(() => {
      onSlow?.()
    }, SLOW_THRESHOLD)

    return () => {
      clearTimeout(slowTimeout)
    }
  }, [onSlow, attempt])

  useEffect(() => {
    if (!isLoading) {
      return
    }
    const hintTimeout = setTimeout(() => {
      setIsSlowLoad(true)
    }, LOAD_HINT_THRESHOLD)

    return () => {
      clearTimeout(hintTimeout)
    }
  }, [isLoading, attempt])

  const handleReload = () => {
    setIsLoading(true)
    setIsSlowLoad(false)
    setAttempt(prev => prev + 1)
    onReload?.()
  }

  const onLoad = useCallback(() => {
    setIsLoading(false)
    setIsSlowLoad(false)

    const frame: HTMLIFrameElement = document.getElementById(
      'captcha-iframe',
    ) as HTMLIFrameElement

    try {
      const href = getFrameHref(frame)
      if (!href) return
      const urlp = new URL(href)

      // This shouldn't happen with CORS protections, but for good measure
      if (urlp.host !== REDIRECT_HOST) return

      const code = urlp.searchParams.get('code')
      const stateMismatch = urlp.searchParams.get('state') !== stateParam
      if (stateMismatch) {
        onError({reason: 'state-mismatch', host: urlp.host})
        return
      }
      if (!code) {
        onError({reason: 'state-mismatch', host: urlp.host})
        return
      }
      onSuccess(code)
    } catch (e) {
      // We don't actually want to record an error here, because this will happen quite a bit. We will only be able to
      // get the href of the iframe if it's on our domain, so all the hcaptcha requests will throw here, although it's
      // harmless. Our other indicators of time-to-complete and back press should be more reliable in catching issues.
    }
  }, [stateParam, onSuccess, onError])

  return (
    <View style={[a.flex_1, a.gap_md]}>
      <View
        style={[
          a.flex_1,
          a.relative,
          a.rounded_md,
          a.overflow_hidden,
          {minHeight: 440},
        ]}>
        {isLoading && (
          <View
            testID="captchaLoadingOverlay"
            style={[
              a.absolute,
              a.inset_0,
              a.align_center,
              a.justify_center,
              a.gap_md,
              a.p_lg,
              t.atoms.bg_contrast_25,
              a.z_10,
            ]}>
            <ActivityIndicator size="large" />
            <Text style={[a.text_sm, t.atoms.text_contrast_medium]}>
              <Trans>Loading verification challenge…</Trans>
            </Text>
          </View>
        )}
        <iframe
          key={attempt}
          src={url}
          title={l`Human verification challenge`}
          style={styles.iframe}
          id="captcha-iframe"
          onLoad={onLoad}
        />
      </View>

      {isSlowLoad && (
        <Admonition type="warning">
          <Trans>
            The verification challenge is taking longer than expected to load.
            Try reloading it below.
          </Trans>
        </Admonition>
      )}

      <View style={[a.flex_row, a.justify_end]}>
        <Button
          testID="reloadCaptchaBtn"
          label={l`Reload verification challenge`}
          color="secondary"
          size="small"
          onPress={handleReload}>
          <ButtonIcon icon={RefreshIcon} position="left" />
          <ButtonText>
            <Trans>Reload challenge</Trans>
          </ButtonText>
        </Button>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  iframe: {
    flex: 1,
    width: '100%',
    minHeight: 440,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
})
