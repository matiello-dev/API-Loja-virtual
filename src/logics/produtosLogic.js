import * as produtosRepository from "../repositories/produtosRepository.js";
import * as categoriasRepository from "../repositories/categoriasRepository.js";
import { Produto } from "../model/produto.js";
import { erroHttp } from "../model/erro.js";
import { paraInteiro } from "../model/validacao.js";

function exigirCategoriaExistente(categoria) {
  if (!categoriasRepository.listar().some((c) => c.id === categoria)) {
    throw erroHttp(400, "Categoria inválida.");
  }
}

// Filtra por ?categoria= e ?busca= (podem ser combinados).
// A busca ignora maiúsculas e minúsculas, inclusive em letras com acento.
export function listarProdutos({ categoria, busca } = {}) {
  if (categoria !== undefined && categoria !== "") {
    if (typeof categoria !== "string") throw erroHttp(400, "Categoria inválida.");
    exigirCategoriaExistente(categoria);
  }

  let produtos = produtosRepository.listar(categoria || undefined);

  if (typeof busca === "string" && busca.trim() !== "") {
    const termo = busca.trim().toLowerCase();
    produtos = produtos.filter((produto) => produto.nome.toLowerCase().includes(termo));
  }

  return produtos;
}

export function buscarPorId(id) {
  const numero = paraInteiro(id);
  const produto = numero === null ? null : produtosRepository.buscarPorId(numero);

  if (!produto) {
    throw erroHttp(404, "Produto não encontrado.");
  }
  return produto;
}

// ----- Administração de produtos -----

export function criarProduto(body = {}) {
  const produto = new Produto(body);
  exigirCategoriaExistente(produto.categoria);
  return produtosRepository.criar(produto);
}

// Aceita envio parcial: o que não vier no corpo continua como estava.
export function editarProduto(id, body = {}) {
  const atual = buscarPorId(id);
  const { nome, descricao, preco, categoria, estoque, imagem } = { ...atual, ...body };

  const produto = new Produto({ nome, descricao, preco, categoria, estoque, imagem });
  exigirCategoriaExistente(produto.categoria);
  return produtosRepository.atualizar(atual.id, produto);
}

export function removerProduto(id) {
  const produto = buscarPorId(id);
  produtosRepository.remover(produto.id);
  return produto;
}
