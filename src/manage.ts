import { S, salvar, SEM, SEMCAT } from './state'
import { $, esc } from './utils'
import type { Chave } from './types'

interface Tipo {
  titulo: string
  campo: 'cat' | 'forn' // campo do item que guarda este cadastro
  padrao: string // nome protegido: recebe os itens quando algo é excluído
  ph: string
}

const TIPOS: Record<Chave, Tipo> = {
  cats: { titulo: 'Categorias', campo: 'cat', padrao: SEMCAT, ph: 'Nova categoria' },
  forns: { titulo: 'Fornecedores', campo: 'forn', padrao: SEM, ph: 'Novo fornecedor' },
}

type Alvo = { k: Chave; v: string } | null
let edit: Alvo = null // linha em edição
let pend: Alvo = null // exclusão aguardando confirmação

const msgCad = (t: string) => {
  $('cadMsg').textContent = t
}
const igual = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()
const mesmo = (a: Alvo, k: Chave, v: string) => !!a && a.k === k && a.v === v

function renderCad(): void {
  const secoes = (Object.entries(TIPOS) as [Chave, Tipo][]).map(([k, T]) => {
    const linhas = S[k].map((v) => {
      const n = S.itens.filter((i) => i[T.campo] === v).length
      const info = `<span class="text-[13px] text-mut">${n} ${n === 1 ? 'item' : 'itens'}</span>`

      if (v === T.padrao)
        return `<div class="crow"><span class="nm flex-[1_1_140px] font-semibold">${esc(v)}</span>${info}<span class="text-[13px] text-mut">padrão, não pode ser alterado</span></div>`

      if (mesmo(edit, k, v))
        return `<div class="crow">
          <input id="ed" value="${esc(v)}" autocomplete="off" class="field flex-[1_1_140px]" aria-label="Novo nome">
          <button class="btn btn-pri" data-save="1">Salvar</button>
          <button class="btn" data-cancel="1">Cancelar</button>
        </div>`

      const confirmando = mesmo(pend, k, v)
      return `<div class="crow">
        <span class="nm flex-[1_1_140px] font-semibold">${esc(v)}</span>${info}
        ${confirmando && n ? `<span class="text-[13px] text-mut">${n === 1 ? '1 item vai' : `${n} itens vão`} para ${T.padrao}</span>` : ''}
        <button class="btn" data-edit="${k}" data-v="${esc(v)}">Editar</button>
        <button class="btn btn-dng" data-del="${k}" data-v="${esc(v)}">${confirmando ? 'Confirmar exclusão' : 'Excluir'}</button>
      </div>`
    })
    return `<section class="secao">
      <h2 class="secao-titulo">${T.titulo}<span>${S[k].length}</span></h2>
      <div class="crow">
        <input id="n-${k}" placeholder="${T.ph}" autocomplete="off" class="field flex-[1_1_140px]" aria-label="${T.ph}">
        <button class="btn btn-pri" data-add="${k}">Adicionar</button>
      </div>
      ${linhas.join('')}
    </section>`
  })
  $('cadBody').innerHTML = secoes.join('')
}

function adicionar(k: Chave): void {
  const T = TIPOS[k]
  const campo = $<HTMLInputElement>(`n-${k}`)
  const v = campo.value.trim()
  if (!v) return campo.focus()
  if (S[k].some((x) => igual(x, v))) return msgCad('Já existe um item com esse nome.')
  const a = S[k]
  // categorias: novas entram antes de "Sem categoria", que fica sempre por último
  if (k === 'cats' && a[a.length - 1] === T.padrao) a.splice(a.length - 1, 0, v)
  else a.push(v)
  salvar()
  renderCad()
  msgCad(`Adicionado: ${v}.`)
  $(`n-${k}`).focus()
}

function salvarEdicao(): void {
  if (!edit) return
  const { k, v: velho } = edit
  const T = TIPOS[k]
  const novo = $<HTMLInputElement>('ed').value.trim()
  if (!novo) return msgCad('Digite um nome.')
  if (S[k].some((x) => x !== velho && igual(x, novo))) return msgCad('Já existe um item com esse nome.')
  S[k] = S[k].map((x) => (x === velho ? novo : x))
  S.itens.forEach((i) => {
    if (i[T.campo] === velho) i[T.campo] = novo
  })
  edit = null
  salvar()
  renderCad()
  msgCad('Nome atualizado.')
}

export function abrirCad(): void {
  edit = null
  pend = null
  msgCad('')
  renderCad()
}

export function initCad(): void {
  $('cadBody').addEventListener('click', (e) => {
    const d = (e.target as HTMLElement).dataset
    if (d.add) adicionar(d.add as Chave)
    else if (d.edit) {
      edit = { k: d.edit as Chave, v: d.v ?? '' }
      pend = null
      msgCad('')
      renderCad()
      const x = $<HTMLInputElement>('ed')
      x?.focus()
      x?.select()
    } else if (d.cancel) {
      edit = null
      renderCad()
    } else if (d.save) salvarEdicao()
    else if (d.del) {
      const k = d.del as Chave
      const v = d.v ?? ''
      const T = TIPOS[k]
      const n = S.itens.filter((i) => i[T.campo] === v).length
      // com itens usando o nome, pede um segundo clique para confirmar
      if (n && !mesmo(pend, k, v)) {
        pend = { k, v }
        edit = null
        msgCad('')
        renderCad()
        return
      }
      S[k] = S[k].filter((x) => x !== v)
      S.itens.forEach((i) => {
        if (i[T.campo] === v) i[T.campo] = T.padrao
      })
      pend = null
      salvar()
      renderCad()
      msgCad(`Excluído: ${v}.`)
    }
  })

  $('cadBody').addEventListener('keydown', (e) => {
    const id = (e.target as HTMLElement).id
    if (e.key === 'Enter') {
      if (id === 'ed') salvarEdicao()
      else if (id.startsWith('n-')) adicionar(id.slice(2) as Chave)
    } else if (e.key === 'Escape' && id === 'ed') {
      edit = null
      renderCad()
    }
  })
}
