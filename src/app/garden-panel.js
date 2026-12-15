import './garden.css'
import { icon } from './icons.js'
import { byId } from './places.js'
import { varieties, gardenHash, pollinate, gardenName } from './seeds.js'
import { botanicalPlate, drawGardenPrint, gardenPrint } from './botany.js'

function plate(seed, style = 'stem') {
  return '<canvas aria-hidden="true" data-botanical="' + seed.id + '" data-style="' + style + '"></canvas>'
}

function bedLabel(bed) {
  return bed ? varieties[bed.seed].name + (bed.bloom ? ' in bloom' : ' sprout') : 'Empty bed'
}

function renderArt(parent) {
  for (const canvas of parent.querySelectorAll('canvas[data-botanical]')) {
    botanicalPlate(canvas, varieties[canvas.dataset.botanical], canvas.dataset.style)
  }
}

function header() {
  return '<div class="garden-top"><h2 id="panel-title">' + icon('sprout', 27) +
    '<span>Common Garden</span></h2><div class="garden-tools">' +
    '<button id="seeds-open" class="secondary">' + icon('book', 16) +
    '<span>Seed library</span> <b></b></button>' +
    '<button id="garden-share" class="secondary">' + icon('link', 16) + ' Share</button>' +
    '<button class="close-sheet" aria-label="Close garden">' + icon('close', 17) + '</button></div></div>'
}

export function gardenPanel(root, { library, visitor, scene, close, chime, walk, goHome, saveCard, wear }) {
  const store = library.garden(visitor)
  let garden = store.snapshot(), packets = library.packets()
  let selected = Math.max(0, garden.beds.findIndex(bed => !bed))
  let view = visitor ? 'welcome' : 'bed'
  let newPacket = null
  const find = selector => root.querySelector(selector)
  root.innerHTML = header() +
    '<div class="garden-board" role="group" aria-label="Garden beds">' +
    '<div class="garden-sign"><span></span><strong></strong></div>' +
    '<div class="garden-plots"></div><button class="hud-button" id="garden-keepsakes">' +
    icon('flower', 17) + ' Print &amp; crown</button></div>' +
    '<section class="garden-drawer" aria-label="Garden tools">' +
    '<div class="garden-page"></div><div class="garden-foot"><button class="quiet-link"></button>' +
    '<span role="status" id="garden-status"></span></div></section>'
  const board = find('.garden-board'), page = find('.garden-page'), status = find('#garden-status')
  const ledger = find('#seeds-open')
  const plots = garden.beds.map((_, i) => {
    const button = document.createElement('button')
    button.className = 'garden-plot'
    button.dataset.bed = i
    button.onclick = () => selectBed(i)
    find('.garden-plots').append(button)
    return button
  })
  const leave = find('.garden-foot button')
  leave.textContent = visitor ? 'My garden' : walk ? 'Walk here' : 'Leave garden'
  leave.onclick = visitor ? goHome : walk || close
  find('.close-sheet').onclick = close
  find('#garden-share').onclick = () => show('share')
  ledger.onclick = () => show(view === 'library' ? 'bed' : 'library')
  find('#garden-keepsakes').onclick = () => show('keepsakes')
  if (scene) scene.open(board, plots)
  else board.classList.add('paper-garden')

  function selectBed(index) {
    selected = index
    show('bed', 'Bed ' + (index + 1) + ' · ' + bedLabel(garden.beds[index]))
  }

  function sign() {
    const count = garden.beds.filter(bed => bed?.bloom).length
    find('.garden-sign span').textContent = visitor ? 'Visiting garden' : 'Canopy Orchard'
    find('.garden-sign strong').textContent = garden.name || count + ' of 6 beds in bloom'
  }

  function drawBeds() {
    sign()
    find('#garden-keepsakes').hidden = !garden.beds.every(bed => bed?.bloom)
    ledger.querySelector('b').textContent = packets.length + '/25'
    plots.forEach((button, i) => {
      const bed = garden.beds[i], label = bedLabel(bed)
      button.setAttribute('aria-pressed', String(i === selected))
      button.setAttribute('aria-label', 'Bed ' + (i + 1) + ', ' + label)
      button.title = label
      const picture = !scene && bed ? plate(varieties[bed.seed], bed.bloom ? 'stem' : 'sprout') : ''
      const hint = bed ? bed.bloom ? '' : icon('drop', 13) : '+'
      button.innerHTML = picture + '<span>' + (i + 1) + (hint ? ' ' + hint : '') + '</span>'
    })
    if (!scene) renderArt(board)
  }

  function setBed(bed, type, message) {
    const saved = store.setBed(selected, bed)
    garden = store.snapshot()
    scene?.change(garden.beds, type ? { type, index: selected } : null)
    if (bed) chime(byId[varieties[bed.seed].shape.island].pitch)
    const finished = type === 'water' && garden.beds.every(plant => plant?.bloom)
    show(finished ? 'keepsakes' : 'bed', saved ? message : 'Kept in this tab until you leave.')
  }

  function plant(seed) {
    setBed({ seed: seed.id, bloom: false }, 'plant', 'Planted in bed ' + (selected + 1))
  }

  function water(bed) {
    setBed({ ...bed, bloom: true }, 'water', varieties[bed.seed].name + ' in bloom')
  }

  function keep(ids) {
    let saved = true
    for (const id of ids) {
      if (!library.keepSeed(id)) saved = false
    }
    packets = library.packets()
    return saved
  }

  function collect(seed, donor) {
    const saved = keep([seed.id])
    newPacket = seed
    if (donor !== undefined) scene?.change(garden.beds, { type: 'bee', index: selected, donor })
    chime(byId[seed.color.island].pitch * 1.5)
    show('packet', saved ? 'Seed saved to your library.' : 'Kept in this tab until you leave.')
  }

  function hasPacket(id) {
    return packets.some(packet => packet.id === id)
  }

  function pageTitle(kicker, heading, text) {
    page.innerHTML = '<div class="garden-kicker">' + kicker + '</div><h3 tabindex="-1">' + heading +
      '</h3>' + (text ? '<p>' + text + '</p>' : '')
  }

  function action(label, handler, glyph = '', primary = false) {
    const button = document.createElement('button')
    button.className = primary ? 'primary' : 'secondary'
    button.innerHTML = (glyph ? icon(glyph, 16) : '') + label
    button.onclick = handler
    page.append(button)
    return button
  }

  function packetGrid() {
    const list = document.createElement('div')
    list.className = 'seed-rack'
    for (const seed of packets) {
      const button = document.createElement('button')
      button.dataset.plant = seed.id
      button.setAttribute('aria-label', 'Plant ' + seed.name)
      button.style.setProperty('--pigment', seed.color.ink)
      button.innerHTML = plate(seed) + '<span>' + seed.name + '</span>'
      button.onclick = () => plant(seed)
      list.append(button)
    }
    page.append(list)
  }

  function showBed() {
    const bed = garden.beds[selected]
    const label = 'Bed ' + (selected + 1) + ' of 6'
    if (!bed) {
      pageTitle(label, 'Plant a seed', 'Choose a packet. There’s enough for everyone.')
      packetGrid()
      return
    }
    const seed = varieties[bed.seed]
    pageTitle(label + ' · ' + (bed.bloom ? 'In bloom' : 'Sprout'), seed.name, seed.shape.note)
    const specimen = document.createElement('div')
    specimen.className = 'garden-specimen'
    specimen.innerHTML = plate(seed) + '<span>' + byId[seed.shape.island].name + '</span>'
    page.insertBefore(specimen, page.querySelector('p'))
    if (!bed.bloom) {
      action('Water the bed', () => water(bed), 'drop', true).id = 'water-bed'
    } else {
      if (!hasPacket(seed.id)) action('Collect these seeds', () => collect(seed), 'sprout', true)
      const offered = new Set()
      const donors = garden.beds.flatMap((other, index) => {
        if (!other?.bloom || index === selected) return []
        const id = pollinate(bed.seed, other.seed)
        if (hasPacket(id) || offered.has(id)) return []
        offered.add(id)
        return [{ index, packet: varieties[id] }]
      })
      if (donors.length) {
        action('Cross-pollinate', () => showDonors(donors), 'flower', true).id = 'cross-pollinate'
      } else {
        const tip = document.createElement('p')
        tip.className = 'garden-hint'
        tip.textContent = packets.length === 25 ? 'You’ve grown the whole seed library.' :
          'Grow a different color nearby. A bee can bring it to this flower to make a new seed.'
        page.append(tip)
        const next = garden.beds.findIndex(other => !other?.bloom)
        if (next >= 0) action('Tend bed ' + (next + 1), () => selectBed(next), 'arrow', true)
      }
    }
    action('Compost plant', () => show('compost')).className = 'quiet-link garden-compost'
  }

  function showDonors(donors) {
    view = 'donors'
    pageTitle('Bed ' + (selected + 1), 'Choose pollen', 'The bee brings color from another bed. Your flower gives the new seed its shape.')
    for (const { index, packet } of donors) {
      const button = action('Bed ' + (index + 1) + ' ' + icon('arrow', 14) + ' ' + packet.name,
        () => collect(packet, index))
      button.dataset.donor = index
      button.insertAdjacentHTML('afterbegin', plate(packet, 'flower'))
    }
    back()
    finishPage()
  }

  function back() {
    action('Back to bed ' + (selected + 1), () => selectBed(selected), 'left')
  }

  function showPacket() {
    const seed = newPacket
    pageTitle('Seed library · ' + packets.length + ' of 25', seed.name, 'You can plant this variety in any empty bed, including your garden at home.')
    page.querySelector('p').insertAdjacentHTML('beforebegin', '<div class="garden-specimen">' + plate(seed) + '</div>')
    const free = garden.beds.findIndex(bed => !bed)
    if (free >= 0) action('Plant in bed ' + (free + 1), () => { selected = free; plant(seed) }, 'sprout', true)
    action('View seed library', () => show('library'), 'book')
    back()
  }

  function showLibrary() {
    pageTitle('Seed library', packets.length + ' of 25 varieties', 'Find a flower shape along each row and a color down each column. Select a variety for its recipe.')
    const book = document.createElement('div')
    book.className = 'seed-book'
    for (const seed of varieties) {
      const button = document.createElement('button')
      const known = hasPacket(seed.id)
      button.innerHTML = plate(seed, 'flower')
      button.className = known ? 'known-seed' : 'missing-seed'
      button.title = seed.name
      button.setAttribute('aria-label', seed.name + (known ? ', collected' : ', find recipe'))
      button.dataset.recipe = seed.id
      button.onclick = () => showRecipe(seed, known)
      book.append(button)
    }
    page.append(book)
    if (library.crown()) action('Remove flower crown', () => changeCrown(null, 'library'), 'flower')
    back()
  }

  function changeCrown(beds, next) {
    const saved = library.wear(beds)
    wear(beds)
    if (beds) chime(523.25)
    const message = beds ? 'Astra is wearing your flowers.' : 'Flower crown removed.'
    show(next, saved ? message : 'Kept in this tab until you leave.')
  }

  function showKeepsakes() {
    pageTitle('Six beds in bloom', 'A full garden', 'Wear these six flowers on Astra’s helmet or save a print for your postcard album.')
    const title = garden.name || 'The Common Garden'
    const art = document.createElement('canvas')
    art.className = 'garden-print'
    art.setAttribute('role', 'img')
    const seeds = garden.beds.map(bed => varieties[bed.seed])
    art.setAttribute('aria-label', title + ' · ' + seeds.map(seed => seed.name).join(', '))
    drawGardenPrint(art, title, seeds)
    page.append(art)
    const matching = library.crown()?.every((bed, i) => bed.seed === garden.beds[i].seed)
    action(matching ? 'Remove flower crown' : 'Wear flower crown',
      () => changeCrown(matching ? null : garden.beds, 'keepsakes'), 'flower', true).id = 'wear-crown'
    const print = action('Save botanical print', () => saveCard(print, () => gardenPrint(art, title),
      message => { status.textContent = message }), 'download')
    print.id = 'save-garden-print'
    back()
  }

  function showRecipe(seed, known) {
    view = 'recipe'
    pageTitle(known ? 'In your seed library' : 'Seed recipe', seed.name, seed.native ? seed.shape.note :
      'Grow a ' + seed.shape.family.toLowerCase() + ' and a ' + seed.color.hue.toLowerCase() +
      ' ' + seed.color.family.toLowerCase() + '. Select the ' + seed.shape.family.toLowerCase() +
      ' and bring it pollen from the ' + seed.color.family.toLowerCase() + '.')
    page.querySelector('p').insertAdjacentHTML('beforebegin', '<div class="garden-specimen">' + plate(seed) + '</div>')
    const free = garden.beds[selected] ? garden.beds.findIndex(bed => !bed) : selected
    if (known && free >= 0) action('Plant in bed ' + (free + 1), () => { selected = free; plant(seed) }, 'sprout', true)
    action('Seed library', () => show('library'), 'left')
    finishPage()
  }

  function showGuest() {
    const available = new Set(garden.beds.filter(bed => bed?.bloom && !hasPacket(bed.seed)).map(bed => bed.seed))
    pageTitle('From a fellow gardener', 'A plot to share', 'This is your copy. Pick a bed, grow something and send a link back. Your home garden is separate.')
    if (available.size) action('Collect new seeds (' + available.size + ')', () => {
      const saved = keep(available)
      show('library', saved ? 'Seeds added to your library.' : 'Kept in this tab until you leave.')
    }, 'sprout', true)
    action('Tend this garden', () => selectBed(selected), 'arrow', !available.size)
  }

  function showShare() {
    pageTitle('Garden exchange', 'Pass it on', 'The link carries a copy of all six beds. A friend can collect the flowers’ seeds, grow new ones and send you a fresh link.')
    page.insertAdjacentHTML('beforeend', '<label class="garden-field">Garden name<input id="garden-name" maxlength="32" placeholder="The Common Garden"></label>')
    const input = find('#garden-name')
    input.value = garden.name
    const link = document.createElement('input')
    link.readOnly = true
    link.setAttribute('aria-label', 'Garden link')
    link.onfocus = () => link.select()
    const url = new URL(location.href)
    url.search = ''
    function update() {
      url.hash = gardenHash(garden)
      link.value = url.href
      sign()
    }
    input.oninput = () => {
      garden.name = gardenName(input.value)
      const saved = store.rename(garden.name)
      status.textContent = saved ? '' : 'Name kept in this tab.'
      update()
    }
    update()
    action('Copy garden link', async () => {
      try {
        await navigator.clipboard.writeText(link.value)
        status.textContent = 'Link copied.'
      } catch {
        link.focus()
        link.select()
        status.textContent = 'Select and copy the link.'
      }
    }, 'link', true).id = 'copy-garden'
    page.append(link)
    back()
  }

  function finishPage() {
    renderArt(page)
    page.scrollTop = 0
    if (!root.contains(document.activeElement)) page.querySelector('h3').focus({ preventScroll: true })
  }

  function show(next, message = '') {
    view = next
    status.textContent = message
    drawBeds()
    if (view === 'welcome') showGuest()
    else if (view === 'packet') showPacket()
    else if (view === 'share') showShare()
    else if (view === 'library') showLibrary()
    else if (view === 'keepsakes') showKeepsakes()
    else if (view === 'compost') {
      pageTitle('Bed ' + (selected + 1), 'Make room?', 'Composting clears this bed. The packets in your seed library are yours to keep.')
      action('Clear this bed', () => setBed(null, null, 'Composted. The bed is ready.'), 'sprout', true)
      back()
    } else showBed()
    finishPage()
  }

  function receive(event) {
    if (!library.ownsKey(event.key)) return
    garden = store.snapshot()
    packets = library.packets()
    scene?.change(garden.beds)
    show(view === 'share' ? 'share' : 'bed', 'Garden updated in another tab.')
  }
  window.addEventListener('storage', receive)
  scene?.change(garden.beds)
  show(view)
  return () => {
    window.removeEventListener('storage', receive)
    scene?.close(library.garden().snapshot().beds)
  }
}
