import { erroHttp } from "./erro.js";

// Uma linha do carrinho (ou de uma compra): produto + quantidade.
// O subtotal é calculado aqui, nunca guardado no banco.
export class ItemCarrinho {
  constructor({ produtoId, nome, preco, imagem, quantidade }) {
    if (!Number.isInteger(quantidade) || quantidade < 1) {
      throw erroHttp(400, "A quantidade deve ser um número inteiro de 1 ou mais.");
    }

    this.produtoId = produtoId;
    this.nome = nome;
    this.preco = preco;
    this.imagem = imagem;
    this.quantidade = quantidade;
  }

  get subtotal() {
    return this.preco * this.quantidade;
  }

  toJSON() {
    return {
      produtoId: this.produtoId,
      nome: this.nome,
      preco: this.preco,
      imagem: this.imagem,
      quantidade: this.quantidade,
      subtotal: this.subtotal,
    };
  }
}

// Soma quantidade e total de uma lista de ItemCarrinho.
export function totalizar(itens) {
  return {
    quantidadeTotal: itens.reduce((soma, item) => soma + item.quantidade, 0),
    total: itens.reduce((soma, item) => soma + item.subtotal, 0),
  };
}
