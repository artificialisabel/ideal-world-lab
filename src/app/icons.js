const paths = {
  paw: '<ellipse cx="4" cy="10" rx="1.6" ry="2.4"/><ellipse cx="9" cy="5.5" rx="1.6" ry="2.4"/><ellipse cx="15" cy="5.5" rx="1.6" ry="2.4"/><ellipse cx="20" cy="10" rx="1.6" ry="2.4"/><path d="M5 18c0-2 5-7 7-7s7 5 7 7c0 5-5 2-7 2s-7 3-7-2Z"/>',
  music: '<path d="M9 17V5l12-3v12M9 9l12-3"/><ellipse cx="5.5" cy="17.5" rx="3.5" ry="2.6"/><ellipse cx="17.5" cy="14.5" rx="3.5" ry="2.6"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="1"/>',
  undo: '<path d="m8 5-6 6 6 6m-6-6h13a6 6 0 0 1 6 6v2"/>',
  speech: '<path d="M7 4h10a5 5 0 0 1 5 5v4a5 5 0 0 1-5 5h-6l-6 4v-4.4A5 5 0 0 1 2 13V9a5 5 0 0 1 5-5ZM7 9h10M7 13h6"/>',
  sprout: '<path d="M12 21v-6c0-6 3-10 10-11 0 6-2 10-10 10ZM12 17C6 17 2 14 2 8c6 0 10 3 10 9ZM5 21h14"/>',
  drop: '<path d="M5 14a7 7 0 1 0 14 0c0-3-4-8-7-12-3 4-7 9-7 12ZM8.5 14.5a3.5 3.5 0 0 0 3 3"/>',
  flower: '<circle cx="12" cy="12" r="3"/><path d="M8.3 6.3c-1-6 8.4-6 7.4 0 5.6-3 9 5.4 3 7.2 5 4.3-2.6 10.3-6.7 5.2-4.1 5.1-11.7-.9-6.7-5.2-6-1.8-2.6-10.2 3-7.2Z"/>',
  ferry: '<path d="M2 8c0-3 4.1-5.5 10-5.5S22 5 22 8s-4.1 5-10 5S2 11 2 8Zm3.5 4 2.4 5m10.6-5-2.4 5M5 17h14l-2.5 3H8Z"/>',
  link: '<path d="m10 13 4-4m-5 6-2 2a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m2 1 2-2a3.5 3.5 0 0 1 5 5l-4 4a3.5 3.5 0 0 1-5 0"/>',
  mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
  plane: '<path d="m22 2-6.3 19-3.8-8.9L3 8.3 22 2Z"/><path d="m11.9 12.1 5-5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  enter: '<path d="M4 12h14m-6-6 6 6-6 6"/>',
  map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16"/>',
  book: '<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
  sound: '<path d="m3 9 4 0 5-4v14l-5-4H3V9Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="m3 9 4 0 5-4v14l-5-4H3V9Zm13 1 5 5m0-5-5 5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.1 2c-1.4.8-1.7 1.5-1.7 2.5m0 3h.01"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  wind: '<path d="M2 9h13a3 3 0 1 0-3-3M2 13h17a2.5 2.5 0 1 0-2.5-2.5M4 17h8a2.5 2.5 0 1 1-2.5 2.5"/>',
  spark: '<path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  play: '<path d="m8 5 11 7-11 7V5Z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16.5 7.5-2.8 6.2-6.2 2.8 2.8-6.2 6.2-2.8Z"/>',
  eye: '<path d="M2 12s3.8-6.5 10-6.5 10 6.5 10 6.5-3.8 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  camera: '<path d="M3 7h4l2-3h6l2 3h4v13H3V7Z"/><circle cx="12" cy="13" r="3.5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  home: '<path d="m3 10 9-7 9 7m-16-1v12h14V9M9 21v-8h6v8"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6"/>',
  mouse: '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 3v6"/>',
  up: '<path d="m6 14 6-6 6 6"/>',
  down: '<path d="m6 10 6 6 6-6"/>',
  reset: '<path d="M3 4v6h6M4 9a8 8 0 1 1-.1 6"/>',
  cameraOrbit: '<ellipse cx="12" cy="13" rx="10" ry="5"/><circle cx="12" cy="11" r="3"/><path d="m17 4 3 3-3 3"/>',
}
export function icon(name, size = 20) {
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name] || '')+'</svg>'
}
export const wings = '<svg viewBox="0 0 62 34" aria-hidden="true" fill="currentColor"><path d="M1 6c8 2 15 2 23 1l5 7c-12 1-21-1-28-8Zm8 10c6 1 12 1 18 0l3 5c-9 2-15 0-21-5Zm11 9 9-1 2 4c-4 1-8 0-11-3ZM61 6c-8 2-15 2-23 1l-5 7c12 1 21-1 28-8Zm-8 10c-6 1-12 1-18 0l-3 5c9 2 15 0 21-5ZM42 25l-9-1-2 4c4 1 8 0 11-3Z"/><path d="M31 2 36 8l-5 10-5-10 5-6Z"/></svg>'
export function fillIcons(parent = document) {
  parent.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size) || 20) })
}
