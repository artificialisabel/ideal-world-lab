// The build injects 'release' with this edition's local asset paths and hashes.
const base = new URL(self.registration.scope)
const prefix = 'common-sky-offline:' + base.pathname + ':'
const cacheName = prefix + release.version
const infoURL = new URL('offline-info.json', base).href
const indexURL = new URL('index.html', base).href
const urls = new Set([...release.files.map((file) => new URL(file, base).href), infoURL])

function editionURL(href, version = release.version) {
  const url = new URL(href)
  url.searchParams.set('edition', version)
  return url.href
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const existed = await caches.has(cacheName)
      const cache = await caches.open(cacheName)
      try {
        // Hosting intermediaries may transform text/html. The offline entry
        // travels as bytes so its integrity matches the original build.
        const entry = await fetch(editionURL(new URL('offline-entry.bin', base)), {
          cache: 'reload',
          integrity: release.integrity['index.html'],
        })
        if (!entry.ok) throw new Error('Offline entry unavailable')
        await cache.put(editionURL(indexURL), new Response(entry.body, {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }))
        await cache.addAll(
          release.files.filter((file) => file !== 'index.html').map(
            (file) =>
              new Request(editionURL(new URL(file, base)), {
                cache: 'reload',
                integrity: release.integrity[file],
              })
          )
        )
        const status = { version: release.version, bytes: release.bytes, installed: Date.now() }
        await cache.put(
          editionURL(infoURL),
          new Response(JSON.stringify(status), { headers: { 'Content-Type': 'application/json' } })
        )
      } catch (error) {
        if (!existed) await caches.delete(cacheName)
        throw error
      }
    })()
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const status = await caches.match(editionURL(infoURL), { cacheName })
      const installed = (await status.json()).installed
      for (const name of await caches.keys()) {
        if (!name.startsWith(prefix) || name === cacheName) continue
        const previous = await caches.match(editionURL(infoURL, name.slice(prefix.length)), {
          cacheName: name,
        })
        // A different worker may already be installing the following edition.
        if (previous && (await previous.json()).installed > installed) continue
        if (!previous && !(await caches.match(infoURL, { cacheName: name }))) continue
        await caches.delete(name)
      }
      await self.clients.claim()
    })()
  )
})

self.addEventListener('message', (event) => {
  if (event.data === 'edition') event.ports[0]?.postMessage(release.version)
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return
  // A visitor opening the download settings can check the current public edition.
  if (url.pathname === new URL(infoURL).pathname && url.searchParams.has('online-edition')) return
  const navigation =
    event.request.mode === 'navigate' && [base.pathname, new URL(indexURL).pathname].includes(url.pathname)
  url.search = ''
  const key = navigation ? indexURL : url.href
  if (!urls.has(key)) return
  event.respondWith(
    (async () => {
      return (await caches.match(editionURL(key), { cacheName })) || fetch(event.request)
    })()
  )
})
