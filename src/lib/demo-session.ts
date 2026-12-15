import {clearPersistedQueryStorage} from '#/lib/persisted-query-storage'
import * as persisted from '#/state/persisted'
import {type SessionAccount} from '#/state/session'

/** Only the explicitly configured local web demo may use test-account login. */
export function isLocalDemoAccount(account?: SessionAccount) {
  if (
    !__DEV__ ||
    !process.env.EXPO_PUBLIC_SERVICE_URL ||
    typeof window === 'undefined'
  ) {
    return false
  }
  try {
    return (
      !account || new URL(account.service).origin === window.location.origin
    )
  } catch {
    return false
  }
}

async function activateLocalSession(account: SessionAccount): Promise<void> {
  if (
    !account.handle ||
    !account.accessJwt ||
    !account.refreshJwt ||
    !isLocalDemoAccount(account)
  ) {
    throw new Error('Unexpected local account response')
  }

  const previousAccounts = persisted.get('session').accounts
  const localDids = new Set([
    account.did,
    ...previousAccounts.filter(isLocalDemoAccount).map(a => a.did),
  ])
  await Promise.all([...localDids].map(did => clearPersistedQueryStorage(did)))
  await persisted.write('session', {
    accounts: [
      ...previousAccounts.filter(a => !isLocalDemoAccount(a)),
      account,
    ],
    currentAccount: {did: account.did},
  })
  await persisted.write('onboarding', {step: 'Home'})
  await persisted.write('trendingDisabled', true)
  await persisted.write('trendingVideoDisabled', true)
  window.location.assign('/')
}

async function postLocalAuth(
  endpoint: '/oursky/signup' | '/oursky/login',
  payload: Record<string, string>,
): Promise<SessionAccount> {
  if (!isLocalDemoAccount()) throw new Error('Local environment is not enabled')
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  })
  const body = (await response.json().catch(() => ({}))) as {error?: unknown}
  if (!response.ok) {
    throw new Error(
      typeof body.error === 'string'
        ? body.error
        : 'Authentication request failed',
    )
  }
  return body as SessionAccount
}

export async function signupOurskyLightAccount(params: {
  username: string
  password: string
  displayName?: string
}): Promise<void> {
  const account = await postLocalAuth('/oursky/signup', {
    username: params.username,
    password: params.password,
    displayName: params.displayName || '',
  })
  await activateLocalSession(account)
}

export async function loginOurskyLightAccount(params: {
  username: string
  password: string
}): Promise<void> {
  const account = await postLocalAuth('/oursky/login', {
    username: params.username,
    password: params.password,
  })
  await activateLocalSession(account)
}

/**
 * Obtain a fresh local session and discard obsolete sessions from earlier seeds.
 * Accounts belonging to other servers and general browser preferences are kept.
 */
export async function reconnectDemoAccount(): Promise<void> {
  if (!isLocalDemoAccount()) throw new Error('Local demo is not enabled')

  const response = await fetch('/demo/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({handle: 'alex.test'}),
  })
  if (!response.ok) throw new Error('Local test sign-in failed')
  const account: SessionAccount = await response.json()
  if (account.handle !== 'alex.test') {
    throw new Error('Unexpected local test account')
  }
  await activateLocalSession(account)
}
