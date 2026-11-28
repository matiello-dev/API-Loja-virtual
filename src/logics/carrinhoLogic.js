import * as carrinhoRepository from "../repositories/carrinhoRepository.js";
import * as produtosRepository from "../repositories/produtosRepository.js";
import { Produto } from "../model/produto.js";
import { ItemCarrinho, totalizar } from "../model/itemCarrinho.js";
import { erroHttp } from "../model/erro.js";
import { paraInteiro } from "../model/validacao.js";

// Subtotal, quantidade total e total são calculados a cada consulta.
export function obterCarrinho(usuarioId) {
  const itens = carrinhoRepository.listarItens(usuarioId).map((linha) => new ItemCarrinho(linha));
  return { usuarioId, itens, ...totalizar(itens) };
}

function exigirProduto(produtoId) {
  const id = paraInteiro(produtoId);
  if (id === null) {
    throw erroHttp(400, "O produtoId precisa ser um número.");
  }

  const linha = produtosRepository.buscarPorId(id);
  if (!linha) {
    throw erroHttp(404, "Produto não encontrado.");
  }
  return new Produto(linha);
}

function exigirQuantidade(quantidade) {
  if (!Number.isInteger(quantidade) || quantidade < 1) {
    throw erroHttp(400, "A quantidade deve ser um número inteiro de 1 ou mais.");
  }
  return quantidade;
}

// Se o produto já está no carrinho, a quantidade soma (sem duplicar o item).
export function adicionarItem(usuarioId, { produtoId, quantidade = 1 } = {}) {
  const quantidadeNova = exigirQuantidade(quantidade);
  const produto = exigirProduto(produtoId);

  const itemAtual = carrinhoRepository.buscarItem(usuarioId, produto.id);
  const quantidadeFinal = (itemAtual?.quantidade ?? 0) + quantidadeNova;

  produto.conferirEstoque(quantidadeFinal);
  carrinhoRepository.salvarItem(usuarioId, produto.id, quantidadeFinal);

  return obterCarrinho(usuarioId);
}

// Troca a quantidade de um item que já está no carrinho.
export function alterarQuantidade(usuarioId, produtoId, { quantidade } = {}) {
  const novaQuantidade = exigirQuantidade(quantidade);
  const produto = exigirProduto(produtoId);

  if (!carrinhoRepository.buscarItem(usuarioId, produto.id)) {
    throw erroHttp(404, "Esse item não está no carrinho.");
  }

  produto.conferirEstoque(novaQuantidade);
  carrinhoRepository.salvarItem(usuarioId, produto.id, novaQuantidade);

  return obterCarrinho(usuarioId);
}

export function removerItem(usuarioId, produtoId) {
  const id = paraInteiro(produtoId);
  if (id === null) {
    throw erroHttp(400, "O produtoId precisa ser um número.");
  }

  if (!carrinhoRepository.buscarItem(usuarioId, id)) {
    throw erroHttp(404, "Esse item não está no carrinho.");
  }

  carrinhoRepository.removerItem(usuarioId, id);
  return obterCarrinho(usuarioId);
}

export function esvaziarCarrinho(usuarioId) {
  carrinhoRepository.esvaziar(usuarioId);
  return obterCarrinho(usuarioId);
}
