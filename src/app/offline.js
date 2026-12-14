// A visitor chooses whether to download the complete world. All locations,
// post, books, textures and renderers belong to the same versioned edition.
export function mountOfflineControl(parent) {
  if (
    !import.meta.env.PROD ||
    !window.isSecureContext ||
    !('serviceWorker' in navigator) ||
    !('caches' in window)
  )
    return
  const base = new URL('./', document.baseURI)
  const workerURL = new URL('sky-worker.js', base).href
  const cachePrefix = 'common-sky-offline:' + base.pathname + ':'
  const section = document.createElement('div')
  section.className = 'offline-copy'
  const description = document.createElement('div')
  const title = document.createElement('strong')
  title.textContent = 'Offline flight'
  const status = document.createElement('small')
  status.setAttribute('role', 'status')
  const button = document.createElement('button')
  button.className = 'secondary'
  button.disabled = true
  button.textContent = 'Checking…'
  description.append(title, status)
  section.append(description, button)
  parent.append(section)
  let registration,
    downloaded = false,
    currentRelease
  async function publicEdition() {
    const url = new URL('offline-info.json', base)
    url.searchParams.set('online-edition', String(Date.now()))
    const response = await fetch(url, { cache: 'no-store' })
    if (!response.ok) throw new Error('Edition unavailable')
    return response.json()
  }
  function register(version) {
    const script = new URL(workerURL)
    if (version) script.searchParams.set('edition', version)
    return navigator.serviceWorker.register(script.href, { scope: base.href, updateViaCache: 'none' })
  }
  async function lookForUpdate(reg) {
    if (reg.waiting || !navigator.onLine) return
    try {
      const installedInfo = await (await fetch(new URL('offline-info.json', base))).json()
      const latest = await publicEdition()
      if (
        installedInfo.version === latest.version ||
        !downloaded ||
        registration !== reg ||
        !section.isConnected
      )
        return
      const update = document.createElement('button')
      update.className = 'quiet-link'
      update.textContent = 'Download update'
      description.append(update)
      update.onclick = async () => {
        update.disabled = true
        try {
          registration = await register(latest.version)
          await waitForInstall(registration)
          installed()
          update.remove()
        } catch {
          status.textContent = 'The current download is available. Try updating again when connected.'
          update.disabled = false
        }
      }
    } catch {}
  }

  function installed() {
    downloaded = true
    status.textContent = registration?.waiting
      ? 'New edition downloaded. Close all Common Sky tabs to use it.'
      : 'The complete archipelago is on this device.'
    button.textContent = 'Remove download'
    button.disabled = false
  }
  function available(size) {
    downloaded = false
    status.textContent = size
      ? 'Download the world and atlas · ' + size + ' MB'
      : 'Download the world and atlas to this device.'
    button.textContent = 'Save offline'
    button.disabled = false
  }
  function waitForInstall(reg) {
    const worker = reg.installing || reg.waiting || reg.active
    if (!worker) throw new Error('The offline download could not start.')
    return new Promise((resolve, reject) => {
      function changed() {
        if (worker.state === 'activated' || (worker.state === 'installed' && reg.active)) {
          worker.removeEventListener('statechange', changed)
          resolve()
        } else if (worker.state === 'redundant') {
          worker.removeEventListener('statechange', changed)
          reject(new Error('The world did not finish downloading.'))
        }
      }
      worker.addEventListener('statechange', changed)
      changed()
    })
  }
  button.onclick = async () => {
    button.disabled = true
    try {
      if (downloaded) {
        await registration.unregister()
        for (const key of await caches.keys()) if (key.startsWith(cachePrefix)) await caches.delete(key)
        registration = undefined
        available()
      } else {
        button.textContent = 'Saving…'
        status.textContent = 'Downloading the islands, skies, and flight deck.'
        registration = await register(currentRelease)
        await waitForInstall(registration)
        installed()
      }
    } catch {
      status.textContent = downloaded
        ? 'The download is still on this device.'
        : 'Download incomplete. Check your connection and available storage.'
      button.textContent = downloaded ? 'Remove download' : 'Try again'
      button.disabled = false
    }
  }
  ;(async () => {
    try {
      const reg = await navigator.serviceWorker.getRegistration(base.href)
      const worker = reg?.active || reg?.waiting || reg?.installing
      if (
        reg?.scope === base.href &&
        worker &&
        new URL(worker.scriptURL).pathname === new URL(workerURL).pathname
      ) {
        registration = reg
        if (!reg.active) {
          button.textContent = 'Saving…'
          status.textContent = 'Downloading the islands, skies, and flight deck.'
          await waitForInstall(reg)
        }
        installed()
        void lookForUpdate(reg)
        return
      }
      const { bytes, version } = await publicEdition()
      currentRelease = version
      available((bytes / 1e6).toFixed(1))
    } catch {
      available()
    }
  })()
}
