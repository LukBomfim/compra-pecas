# Lista de compras – Autopeças

Sistema para organizar as compras de reposição do estoque: itens por categoria, fornecedor por item, controle do que já foi para o carrinho e data das vendas conferidas.

**Stack:** Vite + TypeScript + Tailwind CSS v4 (sem framework).

## Como rodar

```bash
npm install
npm run dev      # desenvolvimento em http://localhost:5173
npm run build    # confere os tipos (tsc) e gera a pasta dist/
npm run preview  # abre o resultado do build
```

Precisa do Node.js 20 ou mais novo.

## Estrutura

```
index.html        estrutura das duas páginas (lista e cadastros)
src/
  main.ts         inicialização e troca de página (#cadastros)
  list.ts         página da lista: itens, filtros, barra de categorias, resumo
  manage.ts       página de categorias e fornecedores (adicionar, renomear, excluir)
  state.ts        dados, valores padrão, leitura e gravação no navegador
  types.ts        tipos TypeScript (Item, Estado...)
  utils.ts        funções auxiliares
  style.css       Tailwind, cores (claro/escuro) e classes de componentes
```

## Publicar na Vercel

1. Suba o projeto para o GitHub (a pasta `node_modules` e a `dist` já estão no `.gitignore`).
2. Na Vercel, importe o repositório. Ela detecta o Vite sozinha:
   Build Command `npm run build` e Output Directory `dist`.

## Sobre os dados

Os dados ficam salvos no **navegador** (localStorage) e são separados por endereço de site, aparelho e navegador. A chave usada é `autopecas-lista-v1`, a mesma da versão em arquivo único. Se mudar o endereço do site, a lista começa vazia.

## Cores

As cores ficam em variáveis no topo de `src/style.css` (`--acc` é o amarelo de destaque). O tema escuro segue a configuração do aparelho.
