import { S, salvar } from './state'
import { $, esc, opts } from './utils'
import type { Item, StatusFiltro } from './types'

const CHIPS: [StatusFiltro, string][] = [
  ['todos', 'Todos'],
  ['falta', 'Falta comprar'],
  ['carrinho', 'No carrinho'],
]

const val = (id: string) => $<HTMLSelectElement>(id).value
const msg = (t: string) => {
  $('msg').textContent = t
}
const achar = (id: string) => S.itens.find((i) => String(i.id) === id)

export function fillSelects(): void {
  const c = val('cat'), f = val('forn'), fc = val('fCat'), ff = val('fForn')
  $('cat').innerHTML = opts(S.cats, c)
  $('forn').innerHTML = opts(S.forns, f)
  $('fCat').innerHTML = opts(S.cats, fc, 'Todas as categorias')
  $('fForn').innerHTML = opts(S.forns, ff, 'Todos os fornecedores')
}

function showDates(): void {
  $<HTMLInputElement>('conf').value = S.conferido
  let t = ''
  if (S.conferido) {
    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)
    const n = Math.round((hoje.getTime() - new Date(S.conferido + 'T00:00:00').getTime()) / 864e5)
    t = n === 0 ? 'conferido hoje' : n === 1 ? 'conferido ontem' : n > 1 ? `conferido há ${n} dias` : ''
  }
  $('confInfo').textContent = t
}

const itemHtml = (i: Item): string => `
  <div class="item ${i.ok ? 'done' : ''}">
    <input type="checkbox" class="size-6 cursor-pointer accent-ok" data-id="${i.id}" ${i.ok ? 'checked' : ''} aria-label="No carrinho: ${esc(i.nome)}">
    <div>
      <div class="nm font-semibold">${esc(i.nome)}</div>
      ${i.obs ? `<div class="text-[13px] text-mut">${esc(i.obs)}</div>` : ''}
    </div>
    <div class="flex items-center gap-1">
      <button class="btn btn-sm" data-m="${i.id}" aria-label="Diminuir">−</button>
      <b class="min-w-6 text-center">${i.qtd}</b>
      <button class="btn btn-sm" data-p="${i.id}" aria-label="Aumentar">+</button>
    </div>
    <button class="btn-ico" data-d="${i.id}" aria-label="Excluir ${esc(i.nome)}">✕</button>
    <div class="col-[2/4] max-[620px]:col-[2/-1]">
      <select class="field w-[150px] px-1.5 py-1.5 text-sm max-[620px]:w-full" data-f="${i.id}" aria-label="Fornecedor">${opts(S.forns, i.forn)}</select>
    </div>
  </div>`

export function renderLista(): void {
  const fc = val('fCat'), ff = val('fForn')
  const tot = S.itens.length
  const ok = S.itens.filter((i) => i.ok).length

  $('bar').style.width = tot ? `${(ok / tot) * 100}%` : '0'
  $('stat1').textContent = `${ok} de ${tot} no carrinho`
  $('stat2').textContent = `${tot - ok} faltando comprar`
  $('chips').innerHTML = CHIPS.map(
    ([k, l]) => `<button class="btn chip ${S.status === k ? 'on' : ''}" data-st="${k}">${l}</button>`,
  ).join('')

  const visiveis = S.itens.filter(
    (i) =>
      (!fc || i.cat === fc) &&
      (!ff || i.forn === ff) &&
      (S.status === 'todos' || (S.status === 'carrinho') === i.ok),
  )

  let html = ''
  const nav: string[] = []
  S.cats.forEach((cat, ci) => {
    const its = visiveis.filter((i) => i.cat === cat)
    if (!its.length) return
    nav.push(`<button class="btn nav-btn" data-go="c-${ci}">${esc(cat)}<b>${its.length}</b></button>`)
    html += `<section class="secao" id="c-${ci}">
      <h2 class="secao-titulo">${esc(cat)}<span>${its.filter((i) => i.ok).length}/${its.length}</span></h2>
      ${its.map(itemHtml).join('')}
    </section>`
  })
  $('lista').innerHTML =
    html || '<div class="px-2.5 py-10 text-center text-mut">Nada por aqui. Adicione a primeira peça acima.</div>'
  $('navIn').innerHTML = nav.join('')
  $('nav').hidden = !nav.length

  // resumo do que falta comprar, por fornecedor
  const g: Record<string, Item[]> = {}
  S.itens.filter((i) => !i.ok).forEach((i) => (g[i.forn] ||= []).push(i))
  const ks = Object.keys(g)
  $('resumo').innerHTML = ks.length
    ? `<div class="caixa">
        <h3 class="mb-1.5 font-display text-lg font-bold">Falta comprar, por fornecedor</h3>
        ${ks
          .map(
            (k) => `<div class="flex justify-between border-b border-dashed border-line py-1 text-[15px]">
              <span>${esc(k)}</span>
              <b>${g[k].length} ${g[k].length > 1 ? 'itens' : 'item'} · ${g[k].reduce((a, i) => a + i.qtd, 0)} un.</b>
            </div>`,
          )
          .join('')}
      </div>`
    : ''

  salvar()
  showDates()
}

export function initLista(): void {
  // adicionar item
  const adicionar = () => {
    const nome = $<HTMLInputElement>('produto').value.trim()
    if (!nome) {
      $('produto').focus()
      msg('Digite o nome da peça para adicionar.')
      return
    }
    S.itens.push({
      id: Date.now() + Math.random(),
      nome,
      cat: val('cat'),
      forn: val('forn'),
      qtd: Math.max(1, parseInt($<HTMLInputElement>('qtd').value) || 1),
      obs: $<HTMLInputElement>('obs').value.trim(),
      ok: false,
    })
    $<HTMLInputElement>('produto').value = ''
    $<HTMLInputElement>('obs').value = ''
    $<HTMLInputElement>('qtd').value = '1'
    msg('Peça adicionada.')
    $('produto').focus()
    renderLista()
  }
  $('addBtn').onclick = adicionar
  $('produto').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') adicionar()
  })

  // quantidade e excluir item
  $('lista').addEventListener('click', (e) => {
    const { m, p, d } = (e.target as HTMLElement).dataset
    if (m) {
      const i = achar(m)
      if (!i) return
      i.qtd = Math.max(1, i.qtd - 1)
    } else if (p) {
      const i = achar(p)
      if (!i) return
      i.qtd++
    } else if (d) {
      S.itens = S.itens.filter((x) => String(x.id) !== d)
    } else return
    renderLista()
  })

  // carrinho (checkbox) e troca de fornecedor
  $('lista').addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement & HTMLSelectElement
    if (t.dataset.id) {
      const i = achar(t.dataset.id)
      if (i) i.ok = t.checked
    } else if (t.dataset.f) {
      const i = achar(t.dataset.f)
      if (i) i.forn = t.value
    }
    renderLista()
  })

  // filtros
  $('chips').onclick = (e) => {
    const st = (e.target as HTMLElement).dataset.st as StatusFiltro | undefined
    if (st) {
      S.status = st
      renderLista()
    }
  }
  $('fCat').onchange = $('fForn').onchange = renderLista

  // barra de categorias: rola até a seção
  $('navIn').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    const alvo = b && document.getElementById(b.dataset.go ?? '')
    if (alvo) alvo.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })

  // remover itens que já estão no carrinho (pede confirmação)
  const btnLimpa = $('limpaOk')
  const rotuloLimpa = 'Remover itens no carrinho'
  btnLimpa.onclick = () => {
    const n = S.itens.filter((i) => i.ok).length
    if (!n) return msg('Nenhum item marcado no carrinho.')
    if (!btnLimpa.dataset.c) {
      btnLimpa.dataset.c = '1'
      btnLimpa.textContent = `Confirmar: remover ${n} item(ns)`
      setTimeout(() => {
        delete btnLimpa.dataset.c
        btnLimpa.textContent = rotuloLimpa
      }, 4000)
      return
    }
    S.itens = S.itens.filter((i) => !i.ok)
    delete btnLimpa.dataset.c
    btnLimpa.textContent = rotuloLimpa
    msg('Itens do carrinho removidos.')
    renderLista()
  }

  // copiar lista agrupada por fornecedor
  $('copiar').onclick = () => {
    const g: Record<string, Item[]> = {}
    S.itens.filter((i) => !i.ok).forEach((i) => (g[i.forn] ||= []).push(i))
    const txt = Object.keys(g)
      .map((k) => `${k}:\n` + g[k].map((i) => `- ${i.qtd}x ${i.nome}${i.obs ? ` (${i.obs})` : ''}`).join('\n'))
      .join('\n\n')
    if (!txt) return msg('Não há itens faltando comprar.')
    const falha = () => msg('Não foi possível copiar automaticamente.')
    try {
      navigator.clipboard
        .writeText(txt)
        .then(() => msg('Lista copiada. Cole no WhatsApp ou e-mail do fornecedor.'), falha)
    } catch {
      falha()
    }
  }

  // vendas conferidas até
  $('conf').onchange = () => {
    S.conferido = $<HTMLInputElement>('conf').value
    salvar()
    showDates()
  }
  $('hoje').onclick = () => {
    const d = new Date()
    S.conferido = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10)
    salvar()
    showDates()
  }
}
