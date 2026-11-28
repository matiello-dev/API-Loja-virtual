# API Loja Virtual

API REST de uma loja virtual com gerenciamento de usuários, autenticação, catálogo de produtos, categorias, carrinho de compras e finalização de compras. Projeto desenvolvido como trabalho final de Programação Orientada a Objetos (POO).

## Integrantes

- João Paulo
- Gabriel Mederico

## Tecnologias utilizadas

- **Node.js** — ambiente de execução JavaScript (versão 22 ou superior).
- **Express 5** — criação das rotas e gerenciamento das requisições HTTP.
- **SQLite** — banco de dados local, utilizando o módulo `node:sqlite` do Node.js.
- **JWT (jsonwebtoken)** — autenticação por token.
- **bcryptjs** — geração e verificação de hashes de senhas.
- **Nodemon** — reinicialização automática durante o desenvolvimento.

## Funcionalidades

- Cadastro de usuários e autenticação por e-mail e senha.
- Armazenamento de senhas com hash.
- Autenticação das rotas protegidas por JWT.
- Listagem, consulta, cadastro, edição e remoção de produtos.
- Listagem de categorias e formas de pagamento.
- Consulta e gerenciamento do carrinho de cada usuário.
- Controle de quantidade e conferência de estoque.
- Finalização de compras a partir dos itens do carrinho.
- Consulta do histórico de compras e dos detalhes de uma compra.
- Rota para verificar se a API está ativa.

## Estrutura do projeto

```text
API-Loja-virtual/
├── data/
│   └── banco.sql
├── src/
│   ├── controllers/
│   │   ├── carrinhoController.js
│   │   ├── categoriaController.js
│   │   ├── compraController.js
│   │   ├── formasPagamentoController.js
│   │   ├── produtoController.js
│   │   ├── responderErro.js
│   │   ├── statusController.js
│   │   └── usuarioController.js
│   ├── database/
│   │   └── conexao.js
│   ├── logics/
│   │   ├── carrinhoLogic.js
│   │   ├── categoriasLogic.js
│   │   ├── comprasLogic.js
│   │   ├── formasPagamentoLogic.js
│   │   ├── produtosLogic.js
│   │   └── usuarioLogic.js
│   ├── middlewares/
│   │   └── autenticar.js
│   ├── model/
│   │   ├── compra.js
│   │   ├── erro.js
│   │   ├── itemCarrinho.js
│   │   ├── produto.js
│   │   ├── usuario.js
│   │   └── validacao.js
│   ├── repositories/
│   │   ├── carrinhoRepository.js
│   │   ├── categoriasRepository.js
│   │   ├── comprasRepository.js
│   │   ├── formasPagamentoRepository.js
│   │   ├── produtosRepository.js
│   │   └── usuarioRepository.js
│   └── server.js
├── .env
├── .gitignore
└── package.json
```

O banco de dados é criado no diretório `data/` pelo módulo `src/database/conexao.js`. O script `data/banco.sql` cria as tabelas e insere os dados iniciais quando a API é iniciada.

## Como executar

### Pré-requisitos

- Node.js 22 ou superior.
- npm.

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
cd API-Loja-virtual
```

Substitua `URL_DO_REPOSITORIO` pelo endereço do repositório Git.

### 2. Instalar as dependências

```bash
npm install
```

### 3. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto e configure:

```env
JWT_SECRET=coloque_uma_chave_secreta_forte_aqui
PORT=3000
```

`JWT_SECRET` é obrigatório para iniciar a API. Utilize uma chave longa e aleatória. Não publique o arquivo `.env` no GitHub.

### 4. Iniciar o servidor

Modo normal:

```bash
npm start
```

Modo de desenvolvimento:

```bash
npm run dev
```

A API ficará disponível, por padrão, em:

```text
http://localhost:3000
```

O banco SQLite é armazenado em `data/banco.db`. O script `data/banco.sql` é executado na inicialização para garantir a criação das tabelas e dos dados iniciais.

## Autenticação

As rotas de cadastro e login são públicas. Após realizar o login, a API retorna um token JWT válido por **1 hora**.

Nas demais rotas protegidas, envie o token no cabeçalho:

```http
Authorization: Bearer SEU_TOKEN
```

O identificador do usuário é obtido a partir do token. Assim, as operações de carrinho e compras são associadas ao usuário autenticado.

## Endpoints

Base URL local: `http://localhost:3000`

| Método | Rota | Autenticação | Descrição |
|---|---|---:|---|
| GET | `/status` | Não | Verifica se a API está ativa |
| POST | `/usuarios` | Não | Cadastra um usuário |
| POST | `/login` | Não | Realiza login e retorna JWT |
| GET | `/produtos` | Sim | Lista produtos |
| GET | `/produtos/:id` | Sim | Consulta um produto |
| POST | `/produtos` | Sim | Cadastra um produto |
| PUT | `/produtos/:id` | Sim | Atualiza um produto |
| DELETE | `/produtos/:id` | Sim | Remove um produto |
| GET | `/categorias` | Sim | Lista categorias |
| GET | `/formas-pagamento` | Sim | Lista formas de pagamento |
| GET | `/carrinho` | Sim | Consulta o carrinho do usuário |
| POST | `/carrinho/itens` | Sim | Adiciona produto ao carrinho |
| PUT | `/carrinho/itens/:produtoId` | Sim | Altera a quantidade de um item |
| DELETE | `/carrinho/itens/:produtoId` | Sim | Remove um item do carrinho |
| DELETE | `/carrinho` | Sim | Esvazia o carrinho |
| POST | `/compras` | Sim | Finaliza uma compra |
| GET | `/compras` | Sim | Lista as compras do usuário |
| GET | `/compras/:id` | Sim | Consulta uma compra do usuário |

### Exemplos de requisições

#### Cadastrar usuário

`POST /usuarios`

```json
{
  "nome": "João",
  "email": "joao@email.com",
  "senha": "senha123"
}
```

#### Fazer login

`POST /login`

```json
{
  "email": "joao@email.com",
  "senha": "senha123"
}
```

A resposta contém o token e os dados públicos do usuário. Utilize o token nas próximas requisições protegidas.

#### Listar produtos

`GET /produtos`

Também é possível filtrar por categoria e pesquisar pelo nome:

```text
GET /produtos?categoria=eletronicos
GET /produtos?busca=mouse
GET /produtos?categoria=eletronicos&busca=mouse
```

#### Cadastrar produto

`POST /produtos`

```json
{
  "nome": "Monitor",
  "descricao": "Monitor LED",
  "preco": 79990,
  "categoria": "eletronicos",
  "estoque": 10,
  "imagem": "https://exemplo.com/monitor.jpg"
}
```

**Importante:** os preços são informados em centavos. Por exemplo, `79990` representa R$ 799,90.

#### Adicionar item ao carrinho

`POST /carrinho/itens`

```json
{
  "produtoId": 1,
  "quantidade": 2
}
```

Se a quantidade for omitida, o valor padrão será `1`. Se o produto já estiver no carrinho, a quantidade será somada à existente.

#### Alterar quantidade de um item

`PUT /carrinho/itens/1`

```json
{
  "quantidade": 3
}
```

#### Finalizar compra

`POST /compras`

```json
{
  "formaPagamento": "pix"
}
```

As formas de pagamento cadastradas inicialmente são `pix`, `cartao` e `boleto`. A compra exige que o carrinho tenha itens e que exista estoque suficiente.

## Banco de dados

O projeto utiliza SQLite por meio do módulo nativo `node:sqlite`, disponível na versão de Node.js exigida pelo projeto.

O script `data/banco.sql` define as tabelas:

- `usuarios`
- `categorias`
- `formas_pagamento`
- `produtos`
- `itens_carrinho`
- `compras`
- `itens_compra`

O script também insere categorias, formas de pagamento e produtos de exemplo. Os preços são armazenados em centavos. As tabelas são criadas com `CREATE TABLE IF NOT EXISTS` e os registros iniciais usam `INSERT OR IGNORE`, evitando recriar tabelas existentes ou duplicar os registros iniciais.

## Organização da arquitetura

O projeto separa as responsabilidades em camadas:

- **Controllers:** recebem as requisições HTTP e enviam as respostas.
- **Logics:** implementam as regras de negócio e validações.
- **Repositories:** realizam as operações de leitura e escrita no banco de dados.
- **Models:** representam entidades e concentram validações relacionadas aos dados.
- **Middlewares:** executam verificações antes de determinadas rotas, como a autenticação JWT.
- **Database:** configura e disponibiliza a conexão com o SQLite.

## Testes

O `package.json` declara o comando:

```bash
npm test
```

Esse comando executa os testes Node.js encontrados no padrão `tests/**/*.test.js`. Verifique se a pasta de testes está presente no projeto antes de executar.

---

**Projeto acadêmico — Trabalho Final de Programação Orientada a Objetos (POO).**

Desenvolvido por **João Paulo** e **Gabriel Matiello**.
