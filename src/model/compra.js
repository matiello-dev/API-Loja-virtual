import { erroHttp } from "./erro.js";
import { totalizar } from "./itemCarrinho.js";

// Uma compra finalizada. Os itens guardam nome e preço DO MOMENTO da compra.
// Não há pagamento real: ela já nasce "confirmada".
export class Compra {
  constructor({ id, usuarioId, itens, formaPagamento, status = "confirmada", criadaEm }) {
    if (!Array.isArray(itens) || itens.length === 0) {
      throw erroHttp(400, "O carrinho está vazio.");
    }
    if (typeof formaPagamento !== "string" || formaPagamento.trim() === "") {
      throw erroHttp(400, "Informe a forma de pagamento.");
    }

    this.id = id;
    this.usuarioId = usuarioId;
    this.itens = itens;
    this.formaPagamento = formaPagamento;
    this.status = status;
    this.criadaEm = criadaEm ?? new Date().toISOString();
  }

  get quantidadeTotal() {
    return totalizar(this.itens).quantidadeTotal;
  }

  get total() {
    return totalizar(this.itens).total;
  }

  toJSON() {
    return {
      id: this.id,
      usuarioId: this.usuarioId,
      itens: this.itens,
      quantidadeTotal: this.quantidadeTotal,
      total: this.total,
      formaPagamento: this.formaPagamento,
      status: this.status,
      criadaEm: this.criadaEm,
    };
  }
}
