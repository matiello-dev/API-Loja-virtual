import { erroHttp } from "./erro.js";

// Um produto da loja. Preço sempre em CENTAVOS (inteiro): 4990 = R$ 49,90.
export class Produto {
  constructor({ id, nome, descricao, preco, categoria, estoque, imagem } = {}) {
    for (const [campo, valor] of Object.entries({ nome, descricao, categoria, imagem })) {
      if (typeof valor !== "string" || valor.trim() === "") {
        throw erroHttp(400, `O campo "${campo}" é obrigatório.`);
      }
    }
    if (!Number.isInteger(preco) || preco <= 0) {
      throw erroHttp(400, "O preço deve ser um inteiro em centavos, maior que zero.");
    }
    if (!Number.isInteger(estoque) || estoque < 0) {
      throw erroHttp(400, "O estoque deve ser um inteiro igual ou maior que zero.");
    }

    this.id = id;
    this.nome = nome.trim();
    this.descricao = descricao.trim();
    this.preco = preco;
    this.categoria = categoria.trim();
    this.estoque = estoque;
    this.imagem = imagem.trim();
  }

  // Garante que a quantidade pedida cabe no estoque.
  conferirEstoque(quantidade) {
    if (quantidade > this.estoque) {
      throw erroHttp(
        400,
        `Estoque insuficiente: há ${this.estoque} unidade(s) de "${this.nome}".`,
      );
    }
  }
}
