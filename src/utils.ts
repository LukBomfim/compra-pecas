export const $ = <T extends HTMLElement = HTMLElement>(id: string): T =>
  document.getElementById(id) as T

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ESC[c])

/** Monta as <option> de um <select>. `todos` adiciona a opção "vazia" (ex.: Todas as categorias). */
export const opts = (arr: string[], sel?: string, todos?: string): string =>
  (todos ? `<option value="">${todos}</option>` : '') +
  arr.map((x) => `<option ${x === sel ? 'selected' : ''}>${esc(x)}</option>`).join('')
