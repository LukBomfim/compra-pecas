import './style.css'
import { fillSelects, initLista, renderLista } from './list'
import { abrirCad, initCad } from './manage'
import { $ } from './utils'

// Duas "páginas" no mesmo arquivo: a lista e #cadastros
function rota(): void {
  const cad = location.hash === '#cadastros'
  $('vLista').hidden = cad
  $('vCad').hidden = !cad
  if (cad) {
    $('nav').hidden = true
    abrirCad()
  } else {
    fillSelects()
    renderLista()
  }
  window.scrollTo(0, 0)
}

initLista()
initCad()
$('gerir').onclick = () => {
  location.hash = 'cadastros'
}
$('voltar').onclick = () => {
  location.hash = 'lista'
}
addEventListener('hashchange', rota)
rota()
