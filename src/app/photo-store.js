const databaseName = 'common-sky-postcards'
let connection

function openDatabase() {
  if (!connection) {
    connection = new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1)
      request.onupgradeneeded = () => {
        const db = request.result
        db.createObjectStore('cards', { keyPath: 'id' }).createIndex('taken', ['taken', 'id'])
        db.createObjectStore('prints')
      }
      request.onsuccess = () => {
        const db = request.result
        db.onversionchange = () => {
          db.close()
          connection = undefined
        }
        resolve(db)
      }
      request.onerror = () => {
        connection = undefined
        reject(request.error)
      }
    })
  }
  return connection
}

async function transaction(stores, mode, operation) {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode)
    let result
    tx.oncomplete = () => resolve(result)
    tx.onerror = tx.onabort = () => reject(tx.error || new Error('Album unavailable'))
    operation(tx, (value) => {
      result = value
    })
  })
}

export async function keepPhoto({ blob, thumbnail, title, island, light, filename }) {
  const id = crypto.randomUUID()
  // Byte buffers also work in browsers that restrict storing Blob objects in
  // private sessions. Older albums may still contain Blob records.
  const [bytes, preview] = await Promise.all([blob.arrayBuffer(), thumbnail.arrayBuffer()])
  const card = {
    id,
    taken: Date.now(),
    thumbnail: preview,
    thumbnailType: thumbnail.type,
    title,
    island,
    light,
    filename,
    note: '',
  }
  return transaction(['cards', 'prints'], 'readwrite', (tx, set) => {
    tx.objectStore('prints').add({ bytes, type: blob.type }, id)
    tx.objectStore('cards').add(card)
    set(card)
  })
}

export function albumPage(before = null, count = 9) {
  return transaction('cards', 'readonly', (tx, set) => {
    const cards = []
    const index = tx.objectStore('cards').index('taken')
    const cursor = index.openCursor(before === null ? null : IDBKeyRange.upperBound(before), 'prev')
    cursor.onsuccess = () => {
      const row = cursor.result
      if (!row || cards.length === count) {
        set({ cards, next: row ? row.key : null })
        return
      }
      const card = row.value
      if (!(card.thumbnail instanceof Blob))
        card.thumbnail = new Blob([card.thumbnail], { type: card.thumbnailType || 'image/webp' })
      cards.push(card)
      row.continue()
    }
  })
}

export function getPrint(id) {
  return transaction('prints', 'readonly', (tx, set) => {
    const request = tx.objectStore('prints').get(id)
    request.onsuccess = () => {
      const value = request.result
      set(value instanceof Blob || !value ? value : new Blob([value.bytes], { type: value.type }))
    }
  })
}

export function putNote(id, note) {
  return transaction('cards', 'readwrite', (tx, set) => {
    const store = tx.objectStore('cards'),
      request = store.get(id)
    request.onsuccess = () => {
      const card = request.result
      if (!card) {
        set(false)
        return
      }
      card.note = note
      store.put(card)
      set(true)
    }
  })
}

export function removePhoto(id) {
  return transaction(['cards', 'prints'], 'readwrite', (tx) => {
    tx.objectStore('cards').delete(id)
    tx.objectStore('prints').delete(id)
  })
}
