import {useEffect, useState} from 'react'
import {TextInput, View} from 'react-native'
import {Trans, useLingui} from '@lingui/react/macro'

import {
  loginOurskyLightAccount,
  reconnectDemoAccount,
  signupOurskyLightAccount,
} from '#/lib/demo-session'
import {useSession} from '#/state/session'
import {atoms as a, useTheme} from '#/alf'
import {Button, ButtonText} from '#/components/Button'
import {Text} from '#/components/Typography'

type AuthMode = 'signup' | 'login'

/**
 * Local entry point for Oursky Light accounts (username + password)
 * and the seeded development demo account.
 */
export function DemoAccess() {
  const {hasSession} = useSession()
  const t = useTheme()
  const {t: l} = useLingui()
  const [ready, setReady] = useState(false)
  const [mode, setMode] = useState<AuthMode>('signup')
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const enabled = __DEV__ && !!process.env.EXPO_PUBLIC_SERVICE_URL

  useEffect(() => {
    if (!enabled || hasSession) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    async function check() {
      try {
        const response = await fetch('/demo/status')
        const status = (await response.json()) as {ready?: boolean}
        if (!cancelled) {
          setReady(response.ok && status.ready === true)
          if (!status.ready) {
            timer = setTimeout(() => {
              void check()
            }, 2000)
          }
        }
      } catch {
        if (!cancelled) {
          timer = setTimeout(() => {
            void check()
          }, 2000)
        }
      }
    }
    void check()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [enabled, hasSession])

  if (!enabled || hasSession) return null

  const normalizedPreview = username
    .trim()
    .toLowerCase()
    .replace(/^@/, '')
    .replace(/\.test$/, '')

  async function submitAuth() {
    if (busy || !ready) return
    setBusy(true)
    setError('')
    try {
      if (mode === 'signup') {
        await signupOurskyLightAccount({username, password, displayName})
      } else {
        await loginOurskyLightAccount({username, password})
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : l`Could not complete sign-in.`,
      )
      setBusy(false)
    }
  }

  async function signInDemo() {
    if (busy || !ready) return
    setBusy(true)
    setError('')
    try {
      await reconnectDemoAccount()
    } catch {
      setError(l`Could not sign in to the local demo. Please try again.`)
      setBusy(false)
    }
  }

  const inputStyle = [
    a.text_sm,
    a.px_md,
    a.py_sm,
    a.rounded_sm,
    a.border,
    t.atoms.bg_contrast_25,
    t.atoms.border_contrast_medium,
    t.atoms.text,
  ]

  return (
    <View
      testID="demoAccess"
      style={[
        a.fixed,
        a.p_lg,
        a.gap_sm,
        a.rounded_lg,
        a.border,
        t.atoms.bg,
        t.atoms.border_contrast_medium,
        {top: 16, right: 16, width: 340, maxWidth: '92%', zIndex: 10000},
      ]}>
      <Text style={[a.text_md, a.font_bold]}>
        <Trans>Oursky Light</Trans>
      </Text>
      <Text style={[a.text_xs, t.atoms.text_contrast_medium]}>
        <Trans>
          Create a local account or sign in — no Bluesky account needed.
        </Trans>
      </Text>

      <View style={[a.flex_row, a.gap_xs]}>
        <Button
          testID="ourskyModeSignup"
          label={l`Create account`}
          color={mode === 'signup' ? 'primary' : 'secondary'}
          size="small"
          style={a.flex_1}
          disabled={busy}
          onPress={() => {
            setMode('signup')
            setError('')
          }}>
          <ButtonText>
            <Trans>Create account</Trans>
          </ButtonText>
        </Button>
        <Button
          testID="ourskyModeLogin"
          label={l`Sign in`}
          color={mode === 'login' ? 'primary' : 'secondary'}
          size="small"
          style={a.flex_1}
          disabled={busy}
          onPress={() => {
            setMode('login')
            setError('')
          }}>
          <ButtonText>
            <Trans>Sign in</Trans>
          </ButtonText>
        </Button>
      </View>

      <View style={a.gap_xs}>
        <TextInput
          accessibilityLabel="Text input field"
          testID="ourskyUsernameInput"
          value={username}
          onChangeText={setUsername}
          placeholder={l`Username (e.g. andrew)`}
          placeholderTextColor={t.palette.contrast_400}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!busy && ready}
          style={inputStyle}
          onSubmitEditing={submitAuth}
        />
        {mode === 'signup' && normalizedPreview.length > 0 && (
          <Text style={[a.text_xs, t.atoms.text_contrast_medium]}>
            @{normalizedPreview}.test
          </Text>
        )}
        {mode === 'signup' && (
          <TextInput
            accessibilityLabel="Text input field"
            testID="ourskyDisplayNameInput"
            value={displayName}
            onChangeText={setDisplayName}
            placeholder={l`Display name (optional)`}
            placeholderTextColor={t.palette.contrast_400}
            editable={!busy && ready}
            style={inputStyle}
            onSubmitEditing={submitAuth}
          />
        )}
        <TextInput
          accessibilityLabel="Text input field"
          testID="ourskyPasswordInput"
          value={password}
          onChangeText={setPassword}
          placeholder={
            mode === 'signup' ? l`Password (min 8 characters)` : l`Password`
          }
          placeholderTextColor={t.palette.contrast_400}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          editable={!busy && ready}
          style={inputStyle}
          onSubmitEditing={submitAuth}
        />
      </View>

      <Button
        testID="ourskySubmitButton"
        label={mode === 'signup' ? l`Create account` : l`Sign in`}
        color="primary"
        size="large"
        disabled={!ready || busy || !username.trim() || !password}
        onPress={submitAuth}>
        <ButtonText>
          {busy ? (
            mode === 'signup' ? (
              <Trans>Creating account…</Trans>
            ) : (
              <Trans>Signing in…</Trans>
            )
          ) : !ready ? (
            <Trans>Preparing local network…</Trans>
          ) : mode === 'signup' ? (
            <Trans>Create account</Trans>
          ) : (
            <Trans>Sign in</Trans>
          )}
        </ButtonText>
      </Button>

      {!!error && (
        <Text
          testID="ourskyAuthError"
          accessibilityRole="alert"
          style={[a.text_xs, {color: t.palette.negative_500}]}>
          {error}
        </Text>
      )}

      <View
        style={[a.pt_xs, a.border_t, t.atoms.border_contrast_low, a.gap_xs]}>
        <Button
          testID="demoSignInButton"
          label={l`Sign in as demo user`}
          color="secondary"
          size="small"
          disabled={!ready || busy}
          onPress={signInDemo}>
          <ButtonText>
            <Trans>Or continue as Alex Morgan (@alex.test)</Trans>
          </ButtonText>
        </Button>
      </View>
    </View>
  )
}
