const toggle = document.querySelector('header .menu')
const links = document.getElementById('links')
function showMenu(open) {
  links.classList.toggle('open', open)
  toggle.setAttribute('aria-expanded', String(open))
}
toggle.addEventListener('click', () => showMenu(!links.classList.contains('open')))
links.addEventListener('click', () => showMenu(false))
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && links.classList.contains('open')) {
    showMenu(false)
    toggle.focus()
  }
})
