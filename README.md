# API da Loja com carrinho

Trabalho Final de Programação Orientada a Objetos — back end da loja virtual com carrinho de compras (a API que o app da turma de Desenvolvimento de Aplicativos Móveis consome).

## Integrantes da dupla

- NOME DO INTEGRANTE 1
- NOME DO INTEGRANTE 2

## API publicada

**URL:** https://SEU-SERVICO.onrender.com

Teste rápido: abra `https://SEU-SERVICO.onrender.com/status`.

> No plano grátis do Render o serviço "dorme" e o banco volta ao `data/banco.sql`: os produtos continuam lá, mas as contas cadastradas somem. A primeira requisição depois de um tempo parado pode demorar.

## Tecnologias

Node 22, Express 5, SQLite (`node:sqlite`), `bcryptjs` (hash da senha) e `jsonwebtoken` (token JWT). ES Modules.

## Como rodar o projeto

Precisa do **Node 22 ou mais novo**.

```bash
git clone https://github.com/matiello-dev/API-Loja-virtual.git
cd API-Loja-virtual
npm install
```

Crie o arquivo `.env` na raiz copiando o exemplo e trocando o segredo por uma frase sua:

```bash
cp .env.example .env      # no Windows: copy .env.example .env
```

```env
JWT_SECRET=uma-frase-longa-e-secreta-so-sua
```

O `.env` fica no `.gitignore` e **nunca** vai para o GitHub.

```bash
npm start      # sobe a API em http://localhost:3000
npm run dev    # igual, mas reinicia sozinho ao salvar (nodemon)
npm test       # roda os testes (os 21 obrigatórios do enunciado + extras)
```

O banco `data/banco.db` é criado sozinho na primeira execução a partir de `data/banco.sql` (tabelas + 24 produtos em 9 categorias). Para voltar ao banco do zero, apague `data/banco.db` e suba a API de novo.

## Publicar no Render

1. Suba o código no GitHub (sem o `.env`).
2. No Render: **New → Web Service**, escolha o repositório.
3. Runtime **Node**, *Build Command* `npm install`, *Start Command* `npm start`.
4. Em **Environment**, cadastre `JWT_SECRET` com um segredo de verdade (diferente do `.env.example`).
5. Depois do deploy, confira `/status` e rode os testes obrigatórios na URL `.onrender.com`.

## Como funciona

Cada usuário tem o próprio carrinho e o próprio histórico: a API descobre quem é pelo token (`request.usuario.id`), nunca pela URL nem pelo corpo.

Preços sempre em **centavos** (inteiros): `4990` = R$ 49,90.

### Camadas

```
controller  →  logic  →  model  →  repository  →  SQLite
```

| Pasta | Responsabilidade |
| --- | --- |
| `src/controllers` | Só recebe a requisição e devolve a resposta (status + JSON). |
| `src/logics` | Regras de negócio: estoque, totais, finalizar compra, permissões. |
| `src/model` | Classes `Usuario`, `Produto`, `ItemCarrinho` e `Compra`, com as validações. |
| `src/repositories` | **Único** lugar com SQL. |
| `src/middlewares` | `autenticar`: confere o token JWT. |
| `src/database` | Conexão com o SQLite e execução do `banco.sql`. |

Erros usam `throw new Error` com `erro.status` (ver `src/model/erro.js`) e são tratados no controller (`src/controllers/responderErro.js`), sempre no formato `{ "erro": "mensagem em português" }`.

## Rotas

Só as quatro primeiras são abertas. Todas as outras exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Corpo (JSON) | O que faz | Sucesso |
| --- | --- | --- | --- | --- |
| GET | `/` e `/status` | — | Confere se a API está no ar | 200 |
| POST | `/usuarios` | `{ "nome", "email", "senha" }` | Cria a conta (senha com hash) | 201 |
| POST | `/login` | `{ "email", "senha" }` | Faz login e devolve `{ token, usuario }` | 200 |
| GET | `/produtos` | — | Lista produtos (`?categoria=` e `?busca=`, combináveis) | 200 |
| GET | `/produtos/:id` | — | Detalhes de um produto | 200 |
| GET | `/categorias` | — | Lista as categorias | 200 |
| GET | `/formas-pagamento` | — | Lista as formas de pagamento | 200 |
| GET | `/carrinho` | — | Carrinho do usuário logado (subtotais, quantidade total e total) | 200 |
| POST | `/carrinho/itens` | `{ "produtoId", "quantidade"? }` | Adiciona produto (se já existe, soma a quantidade) | 201 |
| PUT | `/carrinho/itens/:produtoId` | `{ "quantidade" }` | Altera a quantidade | 200 |
| DELETE | `/carrinho/itens/:produtoId` | — | Remove um item | 200 |
| DELETE | `/carrinho` | — | Esvazia o carrinho | 200 |
| POST | `/compras` | `{ "formaPagamento": "pix" }` | Finaliza a compra (`pix`, `cartao` ou `boleto`) | 201 |
| GET | `/compras` | — | Histórico do usuário (mais recente primeiro) | 200 |
| GET | `/compras/:id` | — | Detalhes de uma compra do usuário | 200 |
| POST | `/produtos` | `{ nome, descricao, preco, categoria, estoque, imagem }` | Administração: cadastra produto | 201 |
| PUT | `/produtos/:id` | campos a alterar | Administração: edita produto | 200 |
| DELETE | `/produtos/:id` | — | Administração: remove produto | 200 |

As rotas que mudam o carrinho (POST, PUT e os dois DELETE) devolvem o carrinho atualizado.

### Erros

| Status | Quando |
| --- | --- |
| 400 | Dados inválidos, estoque insuficiente, carrinho vazio, forma de pagamento inválida, categoria inexistente, JSON malformado |
| 401 | Login errado; token ausente, inválido ou expirado |
| 404 | Produto, item do carrinho, compra ou rota não encontrados |
| 409 | E-mail já cadastrado |
| 500 | Erro inesperado na API |

Exemplo: `{ "erro": "Estoque insuficiente: há 5 unidade(s) de \"Livro de React Native\"." }`

## Regras de negócio

- A quantidade de um item no carrinho nunca passa do estoque do produto.
- Ao finalizar a compra: o estoque é conferido de novo, baixado de cada produto, a compra é registrada (com o nome e o preço de cada item **naquele momento**) e o carrinho é esvaziado — tudo numa transação só.
- Se o preço do produto mudar depois, as compras antigas não mudam.
- Compra de outro usuário responde `404`, como se não existisse.
- Não há pagamento real: a compra já nasce `confirmada`.
