// Pages builds provide the repository owner. Local clones use their GitHub origin.
export function githubOwner(owner, remote = '') {
  const candidate = owner || remote.match(/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([^/]+)\/[^/]+\/?$/i)?.[1]
  return candidate && /^[a-z\d][a-z\d-]{0,38}$/i.test(candidate) ? candidate : null
}

// Fetch public information once per build. No account or API access is needed by visitors.
export async function loadOwner(login, request = fetch) {
  if (!login) return null
  const owner = { login }
  const signal = AbortSignal.timeout(5000)
  try {
    const response = await request('https://api.github.com/users/' + login, { signal })
    if (!response.ok) throw new Error('GitHub HTTP ' + response.status)
    const profile = await response.json()
    owner.name = profile.name?.trim()
    if (!profile.avatar_url) return owner
    const url = new URL(profile.avatar_url)
    if (url.origin !== 'https://avatars.githubusercontent.com') return owner
    url.searchParams.set('s', '112')
    const image = await request(url.href, { signal, redirect: 'error' })
    const type = image.headers.get('content-type')?.split(';')[0]
    const extension = new Map([['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp']]).get(type)
    if (image.ok && extension) {
      owner.avatar = { file: 'owner.' + extension, bytes: new Uint8Array(await image.arrayBuffer()) }
    }
  } catch (error) {
    console.warn('Using available GitHub owner details for @' + login + ': ' + error.message)
  }
  return owner
}
