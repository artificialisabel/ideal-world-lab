import { createHash } from 'node:crypto'
import { copyFile, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../dist/', import.meta.url))
async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const children = await Promise.all(
    entries.map((entry) => {
      const file = path.join(directory, entry.name)
      return entry.isDirectory() ? listFiles(file) : [path.relative(root, file).split(path.sep).join('/')]
    })
  )
  return children.flat().sort()
}
const offlineEntry = 'offline-entry.bin'
await copyFile(path.join(root, 'index.html'), path.join(root, offlineEntry))
const files = (await listFiles(root)).filter((file) => !['sky-worker.js', 'offline-info.json', offlineEntry].includes(file))
const hash = createHash('sha256')
const integrity = {}
let bytes = 0
for (const file of files) {
  const contents = await readFile(path.join(root, file))
  hash.update(file).update(contents)
  integrity[file] = 'sha256-' + createHash('sha256').update(contents).digest('base64')
  bytes += contents.byteLength
}
const worker = await readFile(new URL('./offline-worker.js', import.meta.url), 'utf8')
hash.update(worker)
const version = hash.digest('hex').slice(0, 16)
const manifest = JSON.stringify({ version, bytes, files, integrity })
await writeFile(path.join(root, 'sky-worker.js'), 'const release = ' + manifest + '\n' + worker)
await writeFile(path.join(root, 'offline-info.json'), JSON.stringify({ version, bytes }))
console.log(
  'Offline edition includes ' + files.length + ' local files (' + (bytes / 1024 / 1024).toFixed(1) + ' MiB).'
)
