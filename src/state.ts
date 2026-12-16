import type { Estado } from './types'

// Mesma chave da versão anterior: quem já tinha dados salvos continua com eles.
export const KEY = 'autopecas-lista-v1'
export const SEM = 'Sem fornecedor'
export const SEMCAT = 'Sem categoria'

function carregar(): Estado {
  const s: Estado = {
    cats: ['Freios', 'Suspensão', 'Motor', 'Elétrica', 'Filtros', 'Lubrificantes', 'Iluminação', 'Acessórios'],
    forns: [SEM, 'Fornecedor A', 'Fornecedor B'],
    itens: [],
    conferido: '',
    status: 'todos',
  }
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const p = JSON.parse(raw)
      if (p && Array.isArray(p.itens)) {
        s.itens = p.itens
        if (Array.isArray(p.cats)) s.cats = p.cats
        if (Array.isArray(p.forns)) s.forns = p.forns
        if (typeof p.conferido === 'string') s.conferido = p.conferido
      }
    }
  } catch {
    /* sem armazenamento: começa com os dados padrão */
  }
  // "Sem fornecedor" e "Sem categoria" são o destino dos itens quando algo é excluído
  if (!s.forns.includes(SEM)) s.forns.unshift(SEM)
  if (!s.cats.includes(SEMCAT)) s.cats.push(SEMCAT)
  return s
}

export const S: Estado = carregar()

export function salvar(): void {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ cats: S.cats, forns: S.forns, itens: S.itens, conferido: S.conferido }),
    )
  } catch {
    /* ignora falha de gravação */
  }
}
