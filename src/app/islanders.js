import { FOLK } from '../fable/people.js'
import { places, byId } from './places.js'
import { icon } from './icons.js'
import './islanders.css'

function personKey(island, who) {
  return island + '-' + who.split(',')[0].toLowerCase().replace(/[^a-z]+/g, '-') + '/'
}

const residents = FOLK.map(([island, , , person]) => ({
  ...person, island, key: personKey(island, person.who),
}))

function linesHeard(log, resident) {
  return log.voices.filter(line => line.startsWith(resident.key)).map(line => line.slice(resident.key.length))
}

export function rememberGreeting(log, greeting) {
  const entry = greeting.id + '/' + greeting.line
  if (log.voices.includes(entry)) return false
  log.voices.push(entry)
  return true
}

export function peopleMet(log, island) {
  return residents.filter(person => (!island || person.island === island) && linesHeard(log, person).length).length
}

export function showIslanders({ sheet, log, island, people, visit, setCaptions, errands }) {
  const islands = places.slice()
  if (log.discoveries.includes('obs-teahouse')) {
    islands.push({ id: 'teahouse', name: 'Cloudtop Teahouse' })
  }
  const choices = islands.map(place => '<option value="' + place.id + '">' + place.name + '</option>').join('')
  const kindnesses = errands?.length ? '<option value="errands">All errands</option>' : ''
  const settings = people ? '<button type="button" class="secondary" id="caption-switch"></button>' : ''
  sheet('islanders', 'Islanders', '<div class="voice-menu"><select aria-label="Choose island" id="voice-island">' +
    choices + kindnesses + '</select>' + settings + '</div>' +
    (kindnesses ? '<button type="button" id="errands-open"></button>' : '') + '<p id="islanders-summary"></p><div class="voice-list"></div>', 'voice-dialog')
  const menu = document.querySelector('#voice-island')
  const list = document.querySelector('.voice-list')
  menu.value = [...menu.options].some(option => option.value === island) ? island : 'haven'
  const open = document.querySelector('#errands-open')
  if (open) {
    const carried = errands.find(e => e.state === 'carried')
    const label = carried ? 'Carrying ' + carried.label + ' for ' + shortName(carried.toWho) :
      'Errands · ' + log.errands.length + ' of ' + errands.length + ' delivered'
    open.textContent = label
    open.insertAdjacentHTML('beforeend', icon('arrow', 14))
    open.onclick = () => { menu.value = 'errands'; render(); menu.focus() }
  }
  if (people) {
    const captions = document.querySelector('#caption-switch')
    const updateCaptionButton = () => {
      captions.setAttribute('aria-pressed', String(log.captions))
      captions.innerHTML = icon('speech', 16) + ' Captions ' + (log.captions ? 'on' : 'off')
    }
    updateCaptionButton()
    captions.onclick = () => { setCaptions(!log.captions); updateCaptionButton() }
  }
  function render() {
    const selected = menu.value
    const locals = residents.filter(person => person.island === selected)
    const paper = !people || selected === 'teahouse'
    const summary = document.querySelector('#islanders-summary')
    list.replaceChildren()
    if (open) open.hidden = selected === 'errands'
    if (selected === 'errands') {
      showErrands({list, summary, errands, people, visit})
      return
    }
    const count = peopleMet(log, selected)
    summary.textContent = paper ? 'Open a name to read a greeting. Light the beacon to hear what changes.' :
      count + (count === 1 ? ' person' : ' people') + ' met here. Stop beside someone to listen. Their words stay in this notebook.'
    for (const resident of locals) {
      const lines = linesHeard(log, resident)
      const met = Boolean(lines.length)
      const row = document.createElement('div')
      row.className = 'voice-row'
      const details = document.createElement('details')
      const heading = document.createElement('summary')
      heading.innerHTML = '<span class="journal-seal' + (met ? ' found' : '') + '">' +
        icon(met ? 'check' : 'speech', 14) + '</span>'
      heading.append(resident.who)
      details.append(heading)
      if (paper) {
        for (const remark of resident.say) {
          const phrase = typeof remark === 'string' ? remark : log.lit.includes(selected) ? remark.lit : remark.dark
          if (phrase && !lines.includes(phrase)) lines.push(phrase)
        }
      }
      for (const line of lines) {
        const quote = document.createElement('blockquote')
        quote.textContent = '“' + line + '”'
        details.append(quote)
      }
      row.append(details)
      const person = people?.find(p => p.id + '/' === resident.key)
      if (person && !paper) {
        const button = document.createElement('button')
        button.className = 'journal-go'
        button.setAttribute('aria-label', 'Visit ' + resident.who)
        button.innerHTML = 'Visit ' + icon('arrow', 13)
        button.onclick = () => visit(person)
        row.append(button)
        if (!met) {
          const hint = document.createElement('p')
          hint.textContent = resident.greeter ? 'Look beside the ferry bell.' :
            resident.walk ? 'Out on a stroll. The walking route follows along.' : 'Visit to hear a greeting.'
          details.append(hint)
        }
      }
      list.append(row)
    }
  }
  menu.onchange = render
  render()
}

const shortName = who => who.split(',')[0]

function showErrands({list, summary, errands, people, visit}) {
  const active = errands.find(e => e.state === 'carried')
  const done = errands.filter(e => e.state === 'done').length
  summary.textContent = done === errands.length ? 'Everything found its way home. The people who asked you to help would love to hear the news.' :
    active ? 'You have ' + active.label + '. Stop beside ' + shortName(active.toWho) + ' at ' + byId[active.toIsland].name + ' to hand it over.' :
      'Visit a sender and stay beside them for a moment. Carry one thing at a time, as slowly as you like.'
  const rank = { carried: 0, waiting: 1, done: 2 }
  for (const task of [...errands].sort((a,b) => rank[a.state] - rank[b.state])) {
    const row = document.createElement('div')
    row.className = 'voice-row handoff'
    row.dataset.errand = task.id
    const held = task.state === 'carried', finished = task.state === 'done'
    const title = document.createElement('div')
    const line = document.createElement('strong')
    line.textContent = held ? 'Carrying ' + task.label : task.label[0].toUpperCase() + task.label.slice(1)
    title.append(line, shortName(task.fromWho) + ' → ' + shortName(task.toWho))
    const source = document.createElement('small')
    source.textContent = finished ? 'Delivered at ' + byId[task.toIsland].name : held ?
      'Bring to ' + byId[task.toIsland].name : 'Pick up at ' + byId[task.fromIsland].name
    title.append(source)
    const tag = document.createElement('span')
    tag.className = 'journal-seal' + (finished ? ' found' : '')
    tag.innerHTML = icon(finished ? 'check' : held ? 'arrow' : 'spark', 14)
    row.append(tag, title)
    if (!active || held) {
      const target = people.find(person => person.id === (held ? task.to : task.from))
      if (target) {
        const button = document.createElement('button')
        button.className = 'journal-go'
        button.innerHTML = (finished ? 'Tell' : 'Visit') + ' ' + icon('arrow',13)
        button.setAttribute('aria-label', (finished ? 'Tell ' : 'Visit ') + target.who)
        button.onclick = () => visit(target)
        row.append(button)
      }
    }
    list.append(row)
  }
}
