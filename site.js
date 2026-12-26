// Photos and all article text remain available without JavaScript.
const highlights = document.querySelector('#research')
if (highlights) {
  const buttons = [...highlights.querySelectorAll('button[aria-controls]')]
  const panels = buttons.map(b => document.getElementById(b.getAttribute('aria-controls')))
  function select(i, clicked) {
    buttons.forEach((b, k) => {
      b.setAttribute('aria-pressed', String(i === k))
      panels[k].hidden = k !== i
    })
    if (clicked) panels[i].scrollIntoView({block: 'nearest'})
  }
  buttons.forEach((b, i) => b.addEventListener('click', () => select(i, true)))
  select(0, false)
}

const collection = document.querySelector('.collection')
if (collection) {
  const controls = collection.querySelector('.tools')
  const buttons = [...controls.querySelectorAll('[data-filter]')]
  const search = controls.querySelector('input')
  const empty = collection.querySelector('.empty')
  const rows = [...collection.querySelectorAll('[data-area]')]
  const language = document.querySelector('.lang')
  const normalize = s => s.normalize('NFKC').toLowerCase()
  const index = rows.map(row => normalize([row.dataset.index, row.textContent, row.dataset.key,
    row.dataset.area === 'cup' ? '競技 ロボカップ RoboCup@Home SIGVerse' : '',
    row.dataset.area === 'vr' ? 'VR' : '', '稲邑 哲也 稲邑哲也'].join(' ')))
  const url = new URL(location.href)
  const params = url.searchParams
  let topic = params.get('topic')
  if (!buttons.some(b => b.dataset.filter === topic)) topic = 'all'
  let paper = params.get('paper')
  if (!rows.some(row => row.dataset.key === paper)) paper = null
  search.value = paper ? '' : params.get('q') || ''
  if (paper) topic = 'all'

  function refresh() {
    const terms = normalize(search.value).trim().split(/\s+/)
    buttons.forEach(b => b.setAttribute('aria-pressed', String(!paper && b.dataset.filter === topic)))
    let count = 0
    rows.forEach((row, i) => {
      row.hidden = paper ? row.dataset.key !== paper :
        (topic !== 'all' && row.dataset.area !== topic) || !terms.every(t => index[i].includes(t))
      if (!row.hidden) count++
    })
    collection.querySelector('.total').textContent = count + (count === rows.length ? '' : ' / ' + rows.length)
    empty.hidden = count > 0
    for (const [key, value] of Object.entries({topic: topic !== 'all' && topic, q: search.value, paper})) {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    language.search = url.search
    if (location.href !== url.href) history.replaceState(null, '', url)
  }
  buttons.forEach(b => b.addEventListener('click', () => {
    topic = b.dataset.filter
    paper = null
    if (topic === 'all') search.value = ''
    refresh()
  }))
  search.addEventListener('input', () => { paper = null; refresh() })
  empty.querySelector('button').addEventListener('click', () => {
    buttons[0].click()
    search.focus()
  })
  controls.hidden = false
  refresh()
  if (paper || topic !== 'all' || search.value) collection.scrollIntoView({block: 'start'})
}

// Keep old bookmarks usable after the move to directory URLs.
if (highlights) {
  const legacy = {cv:'cv', service:'cv', research:'research', papers:'publications', journey:'journey'}
  const key = location.hash.slice(1).toLowerCase()
  if (Object.prototype.hasOwnProperty.call(legacy, key)) location.replace('./' + legacy[key] + '/')
}

// Keep direct image links available when modal dialogs are unsupported.
const viewer = document.querySelector('.viewer')
if (viewer && typeof viewer.showModal === 'function') {
  const steps = [...viewer.querySelectorAll('[data-step]')]
  const count = viewer.querySelector('.viewer-count')
  const display = viewer.querySelector('figure')
  let frames = []
  let current = 0
  function showFrame(i) {
    current = (i + frames.length) % frames.length
    const frame = frames[current]
    const photo = frame.querySelector('img').cloneNode()
    photo.loading = 'eager'
    display.replaceChildren(photo, frame.querySelector('figcaption').cloneNode(true))
    count.textContent = frames.length > 1 ? (current + 1) + ' / ' + frames.length : ''
    steps.forEach(button => { button.hidden = frames.length < 2 })
    viewer.scrollTop = 0
  }
  document.querySelectorAll('.study-media').forEach(group => {
    const photos = [...group.querySelectorAll('figure')]
    photos.forEach((frame, i) => {
      frame.hidden = i > 0
      const link = frame.querySelector('a')
      link.setAttribute('aria-haspopup', 'dialog')
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        frames = photos
        showFrame(i)
        viewer.showModal()
      })
    })
  })
  steps.forEach(button => button.addEventListener('click', () => showFrame(current + Number(button.dataset.step))))
  viewer.addEventListener('keydown', event => {
    if (frames.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    showFrame(current + (event.key === 'ArrowLeft' ? -1 : 1))
  })
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return
    const rect = viewer.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) viewer.close()
  })
}
