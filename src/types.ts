export interface Item {
  id: number
  nome: string
  cat: string
  forn: string
  qtd: number
  obs: string
  ok: boolean // já está no carrinho
}

export type StatusFiltro = 'todos' | 'falta' | 'carrinho'

export interface Estado {
  cats: string[]
  forns: string[]
  itens: Item[]
  conferido: string // data "vendas conferidas até" (AAAA-MM-DD)
  status: StatusFiltro
}

export type Chave = 'cats' | 'forns'
