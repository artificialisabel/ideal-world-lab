// The build injects 'release' with the edition's digest and local asset paths.
const base = new URL(self.registration.scope)
const prefix = 'common-sky-offline:' + base.pathname + ':'
const cacheName = prefix + release.version
const urls = new Set(release.files.map(file => new URL(file, base).href))
const indexURL = new URL('index.html', base).href

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    try {
      await cache.addAll([...urls].map(url => new Request(url, { cache: 'reload' })))
    } catch (error) {
      await caches.delete(cacheName)
      throw error
    }
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return
  const navigation = event.request.mode === 'navigate' && [base.pathname, new URL(indexURL).pathname].includes(url.pathname)
  url.search = ''
  const key = navigation ? indexURL : url.href
  if (!urls.has(key)) return
  event.respondWith((async () => {
    return (await caches.match(key, {cacheName})) || fetch(event.request)
  })())
})
