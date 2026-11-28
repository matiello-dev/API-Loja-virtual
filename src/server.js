import express from "express";
import { fileURLToPath } from "node:url";
import { autenticar } from "./middlewares/autenticar.js";
import * as statusController from "./controllers/statusController.js";
import * as usuarioController from "./controllers/usuarioController.js";
import * as produtoController from "./controllers/produtoController.js";
import * as categoriaController from "./controllers/categoriaController.js";
import * as formasPagamentoController from "./controllers/formasPagamentoController.js";
import * as carrinhoController from "./controllers/carrinhoController.js";
import * as compraController from "./controllers/compraController.js";

if (!process.env.JWT_SECRET) {
  console.error("Falta o JWT_SECRET (arquivo .env ou variável de ambiente).");
  process.exit(1);
}

const app = express();
const PORTA = Number(process.env.PORT || 3000);

// CORS liberado: sem o Authorization aqui o app na web não consegue mandar o token.
app.use((request, response, next) => {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (request.method === "OPTIONS") {
    return response.sendStatus(204);
  }
  next();
});

app.use(express.json());


app.get("/status", statusController.verificarStatus);
app.post("/usuarios", usuarioController.cadastrar);
app.post("/login", usuarioController.login);

// ----- Rotas protegidas: o middleware autenticar roda antes de cada uma -----
app.get("/produtos", autenticar, produtoController.listarProdutos);
app.get("/produtos/:id", autenticar, produtoController.obterProduto);
app.get("/categorias", autenticar, categoriaController.listarCategorias);
app.get("/formas-pagamento", autenticar, formasPagamentoController.listarFormasPagamento);

app.get("/carrinho", autenticar, carrinhoController.mostrarCarrinho);
app.post("/carrinho/itens", autenticar, carrinhoController.adicionarItem);
app.put("/carrinho/itens/:produtoId", autenticar, carrinhoController.alterarQuantidade);
app.delete("/carrinho/itens/:produtoId", autenticar, carrinhoController.removerItem);
app.delete("/carrinho", autenticar, carrinhoController.esvaziarCarrinho);

app.post("/compras", autenticar, compraController.finalizarCompra);
app.get("/compras", autenticar, compraController.listarCompras);
app.get("/compras/:id", autenticar, compraController.obterCompra);

// Administração de produtos (cadastrar, editar e remover), também com JWT.
app.post("/produtos", autenticar, produtoController.criarProduto);
app.put("/produtos/:id", autenticar, produtoController.editarProduto);
app.delete("/produtos/:id", autenticar, produtoController.removerProduto);

// Rota que não existe.
app.use((request, response) => {
  response.status(404).json({ erro: `Rota não encontrada: ${request.method} ${request.originalUrl}` });
});

// Erros que o Express levanta antes de chegar num controller (ex.: JSON malformado).
app.use((error, request, response, next) => {
  if (error.type === "entity.parse.failed" || error instanceof SyntaxError) {
    return response.status(400).json({ erro: "JSON malformado." });
  }
  console.error(`Erro inesperado: ${error.stack ?? error.message}`);
  return response.status(500).json({ erro: "Erro interno do servidor. Tente novamente." });
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  app.listen(PORTA, () => {
    console.log(`API disponível em http://localhost:${PORTA}`);
  });
}

export default app;
