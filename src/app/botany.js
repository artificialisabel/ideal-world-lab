// Botanical plates for the printed seed library and paper edition.
function leaf(c, x, y, dx, dy) {
  c.save()
  c.translate(x, y)
  c.rotate(Math.atan2(dy, dx))
  const length = Math.hypot(dx, dy)
  c.scale(length / 40, length / 40)
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(7, -17, 27, -9, 40, 0)
  c.bezierCurveTo(24, 4, 18, 17, 0, 0)
  c.fillStyle = dx < 0 ? '#477c56' : '#649157'
  c.fill()
  c.strokeStyle = '#345c43'
  c.lineWidth = 1.1
  c.stroke()
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo(12, -3, 36, 0)
  c.moveTo(14, -1)
  c.lineTo(19, -6)
  c.moveTo(9, -1)
  c.lineTo(17, 5)
  c.strokeStyle = '#bfd193'
  c.stroke()
  c.restore()
}

function blossom(c, seed) {
  const { shape, color } = seed
  const pointed = shape.family === 'Star lily'
  const broad = shape.family === 'Poppy'
  const size = shape.family === 'Sunflower' ? 15 : broad ? 10 : 8
  const shade = c.createLinearGradient(0, 0, 0, -39)
  shade.addColorStop(0, color.ink)
  shade.addColorStop(.5, color.petal)
  shade.addColorStop(1, color.edge)
  c.save()
  for (let i = 0; i < shape.petals; i++) {
    c.rotate(Math.PI * 2 / shape.petals)
    const w = shape.breadth * 50, h = 38 - (i % 3) * 1.1
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(-w * .41, -10, -w, -h + 6, 0, -h)
    if (pointed) c.quadraticCurveTo(w, -h + 15, 0, 0)
    else c.bezierCurveTo(w, -h + 1, w * .54, -11, 0, 0)
    c.fillStyle = shade
    c.fill()
    c.strokeStyle = color.ink
    c.lineWidth = 1
    c.stroke()
    c.beginPath()
    c.moveTo(0, -size)
    c.quadraticCurveTo(2, -21, 0, -h + 5)
    c.lineWidth = .72
    c.stroke()
  }
  c.restore()
  c.beginPath()
  c.arc(0, 0, size, 0, 2 * Math.PI)
  c.fillStyle = shape.center
  c.fill()
  c.strokeStyle = '#774327'
  c.stroke()
  for (let i = 0; i < size * 2; i++) {
    const r = Math.sqrt((i + 1) / (size * 2)) * (size - 1.5)
    c.fillStyle = broad || size > 10 ? '#ffc757' : '#9b5827'
    c.beginPath()
    c.arc(Math.cos(i * 2.4) * r, Math.sin(i * 2.4) * r, 1.12, 0, Math.PI * 2)
    c.fill()
  }
}

export function botanicalPlate(canvas, seed, style = 'stem') {
  const c = canvas.getContext('2d')
  if (!c) return
  canvas.width = canvas.height = 240
  c.scale(2, 2)
  if (style === 'flower') {
    c.translate(60, 60)
    c.scale(1.35, 1.35)
    blossom(c, seed)
    return
  }
  const bloom = style !== 'sprout'
  c.beginPath()
  c.moveTo(58, 113)
  c.quadraticCurveTo(56, 86, 63, bloom ? 44 : 81)
  c.strokeStyle = '#315b3c'
  c.lineWidth = 3.5
  c.stroke()
  c.strokeStyle = '#a0ae5e'
  c.lineWidth = 1.5
  c.stroke()
  leaf(c, 58, 102, -38, -16)
  leaf(c, 59, 96, 39, -20)
  if (bloom) {
    leaf(c, 60, 83, -44, -21)
    c.translate(63, 44)
    c.rotate(-.18)
    blossom(c, seed)
  } else {
    c.translate(63, 76)
    c.scale(.26, .26)
    blossom(c, seed)
  }
}

function drawSprig(c, x, y, seed, lean) {
  c.save()
  c.translate(x, y)
  c.scale(3.28, 3.28)
  c.rotate(lean)
  c.beginPath()
  c.moveTo(1, 76)
  c.bezierCurveTo(6, 49, -7, 22, 0, 0)
  c.lineWidth = 2.9
  c.strokeStyle = '#344c36'
  c.stroke()
  c.lineWidth = 1.1
  c.strokeStyle = '#779354'
  c.stroke()
  leaf(c, 2, 68, -35, -20)
  leaf(c, 1, 59, 42, -19)
  leaf(c, -1, 46, -43, -19)
  leaf(c, -2, 42, 27, -21)
  c.rotate(lean * 2 - .2)
  blossom(c, seed)
  c.restore()
}

function flowerRule(c, y) {
  c.strokeStyle = '#9c8a63'
  c.lineWidth = 1.75
  for (const direction of [-1, 1]) {
    c.beginPath()
    c.moveTo(620 + direction * 77, y)
    c.lineTo(620 + direction * 530, y)
    c.stroke()
    leaf(c, 620 + direction * 16, y, direction * 48, -12)
    leaf(c, 620 + direction * 16, y, direction * 39, 11)
  }
  c.fillStyle = '#ae482e'
  c.beginPath()
  c.arc(620, y, 10, 0, Math.PI * 2)
  c.fill()
}

export function drawGardenPrint(canvas, title, flowers) {
  canvas.width = 1240
  canvas.height = 1520
  const c = canvas.getContext('2d')
  const paper = c.createLinearGradient(0, 0, 1240, 1520)
  paper.addColorStop(0, '#faf4dd')
  paper.addColorStop(.48, '#fffbee')
  paper.addColorStop(1, '#f1ebce')
  c.fillStyle = paper
  c.fillRect(0, 0, 1240, 1520)
  c.strokeStyle = '#3f6050'
  c.lineWidth = 4
  c.strokeRect(36, 36, 1168, 1448)
  c.lineWidth = 1.5
  c.strokeRect(48, 48, 1144, 1424)

  c.textAlign = 'center'
  c.font = '500 21px "IBM Plex Mono", monospace'
  c.fillStyle = '#904529'
  c.fillText('C A N O P Y   O R C H A R D     /     S E E D   L I B R A R Y', 620, 129)
  c.font = 'italic 94px "Instrument Serif", Georgia, serif'
  c.fillStyle = '#254839'
  c.fillText(title, 620, 243, 1040)
  flowerRule(c, 304)
  flowers.forEach((seed, i) => {
    const x = 260 + i % 3 * 360, y = 495 + Math.floor(i / 3) * 489
    drawSprig(c, x, y, seed, (i % 3 - 1) * -.075)
    c.fillStyle = '#203e36'
    c.font = '48px "Instrument Serif", Georgia, serif'
    c.fillText(seed.name, x, y + 305, 316)
    c.fillStyle = seed.color.ink
    c.font = '500 17px "IBM Plex Mono", monospace'
    c.fillText('BED 0' + (i + 1), x, y + 342)
  })
  flowerRule(c, 1382)
  c.fillStyle = '#365b4d'
  c.font = 'italic 35px "Instrument Serif", Georgia, serif'
  c.fillText('Common Sky   ·   Astra & Fable', 620, 1442)
}

export async function gardenPrint(canvas, title) {
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Unable to print garden')
  const small = document.createElement('canvas')
  small.width = 310
  small.height = 380
  small.getContext('2d').drawImage(canvas, 0, 0, 310, 380)
  const thumbnail = await new Promise(resolve => small.toBlob(resolve, 'image/webp', .84))
  return { blob, thumbnail: thumbnail || blob, title, island: 'orchard', light: 'Botanical print',
    filename: 'Common Sky — ' + title.replace(/[\\/:*?"<>|]/g, '-') + '.png' }
}
