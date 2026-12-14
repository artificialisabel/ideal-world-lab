// A visitor chooses whether to download the complete world. All locations,
// post, books, textures and renderers belong to the same versioned edition.
export function mountOfflineControl(parent) {
  if (!import.meta.env.PROD || !window.isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) return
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
  let registration, downloaded = false

  function installed() {
    downloaded = true
    status.textContent = registration?.waiting ? 'A new edition is ready for your next visit.' : 'The complete archipelago is on this device.'
    button.textContent = 'Remove download'
    button.disabled = false
  }
  function available(size) {
    downloaded = false
    status.textContent = size ? 'Download the world and atlas · ' + size + ' MB' : 'Download the world and atlas to this device.'
    button.textContent = 'Save offline'
    button.disabled = false
  }
  function waitForInstall(reg) {
    const worker = reg.installing || reg.waiting || reg.active
    if (!worker) throw new Error('The offline download could not start.')
    return new Promise((resolve,reject) => {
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
        registration = await navigator.serviceWorker.register(workerURL, {scope: base.href, updateViaCache: 'none'})
        await waitForInstall(registration)
        installed()
      }
    } catch {
      status.textContent = downloaded ? 'The download is still on this device.' : 'Download incomplete. Check your connection and available storage.'
      button.textContent = downloaded ? 'Remove download' : 'Try again'
      button.disabled = false
    }
  }
  ;(async () => {
    try {
      const reg = await navigator.serviceWorker.getRegistration(base.href)
      const worker = reg?.active || reg?.waiting || reg?.installing
      if (reg?.scope === base.href && worker?.scriptURL === workerURL) {
        registration = reg
        if (!reg.active) {
          button.textContent = 'Saving…'
          status.textContent = 'Downloading the islands, skies, and flight deck.'
          await waitForInstall(reg)
        }
        installed()
        return
      }
      const response = await fetch(new URL('offline-info.json', base))
      const {bytes} = await response.json()
      available((bytes/1e6).toFixed(1))
    } catch {
      available()
    }
  })()
}
