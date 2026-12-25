// Enhance the readable, fully expanded HTML with filters and chapter navigation.
function bindPanels(id) {
  const section = document.getElementById(id)
  const controls = [...section.querySelectorAll('button[aria-controls]')]
  const panels = controls.map(b => document.getElementById(b.getAttribute('aria-controls')))
  function activate(i, clicked) {
    controls.forEach((b,k) => {
      b.setAttribute('aria-pressed', String(i === k))
      panels[k].hidden = k !== i
    })
    if (clicked && panels[i].getBoundingClientRect().bottom > window.innerHeight)
      panels[i].scrollIntoView({block: 'nearest'})
  }
  controls.forEach((btn,i) => btn.addEventListener('click', () => activate(i,true)))
  const next = section.querySelector('.next')
  if (next) next.addEventListener('click', () =>
    activate((panels.findIndex(p => !p.hidden) + 1) % panels.length, true))
  activate(0,false)
  section.classList.add('interactive')
}
bindPanels('research')
bindPanels('journey')
const filters = [...document.querySelectorAll('[data-filter]')]
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(b => b.setAttribute('aria-pressed',String(b === button)))
  document.querySelectorAll('[data-area]').forEach(p => {
    p.hidden = button.dataset.filter !== 'all' && p.dataset.area !== button.dataset.filter
  })
}))
document.querySelector('.filters').hidden = false
document.querySelector('.lang').addEventListener('click', e => {
  if (/^#(cv|research|papers|journey|service)$/.test(location.hash)) e.currentTarget.hash = location.hash
})
