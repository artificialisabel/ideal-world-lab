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

export function showIslanders({ sheet, log, island, people, visit, setCaptions }) {
  const islands = places.slice()
  if (log.discoveries.includes('obs-teahouse')) {
    islands.push({ id: 'teahouse', name: 'Cloudtop Teahouse' })
  }
  const choices = islands.map(place => '<option value="' + place.id + '">' + place.name + '</option>').join('')
  const settings = people ? '<button type="button" class="secondary" id="caption-switch"></button>' : ''
  sheet('islanders', 'Islanders', '<div class="voice-menu"><select aria-label="Choose island" id="voice-island">' +
    choices + '</select>' + settings + '</div><p id="islanders-summary"></p><div class="voice-list"></div>', 'voice-dialog')
  const menu = document.querySelector('#voice-island')
  const list = document.querySelector('.voice-list')
  menu.value = byId[island] ? island : 'haven'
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
    const count = peopleMet(log, selected)
    summary.textContent = paper ? 'Open a name to read a greeting. Light the beacon to hear what changes.' :
      count + (count === 1 ? ' person' : ' people') + ' met here. Stop beside someone to listen. Their words stay in this notebook.'
    list.replaceChildren()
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
