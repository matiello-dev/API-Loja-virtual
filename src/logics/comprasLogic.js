import * as comprasRepository from "../repositories/comprasRepository.js";
import * as formasPagamentoRepository from "../repositories/formasPagamentoRepository.js";
import * as produtosRepository from "../repositories/produtosRepository.js";
import * as carrinhoLogic from "./carrinhoLogic.js";
import { Compra } from "../model/compra.js";
import { ItemCarrinho } from "../model/itemCarrinho.js";
import { Produto } from "../model/produto.js";
import { erroHttp } from "../model/erro.js";
import { paraInteiro } from "../model/validacao.js";

// Monta a Compra (com os itens) a partir da linha do banco.
function montarCompra(linha) {
  const itens = comprasRepository.listarItens(linha.id).map((item) => new ItemCarrinho(item));
  return new Compra({ ...linha, itens });
}

export function finalizarCompra(usuarioId, formaPagamento) {
  const formaValida = formasPagamentoRepository
    .listar()
    .some((forma) => forma.id === formaPagamento);
  if (!formaValida) {
    throw erroHttp(400, "Forma de pagamento inválida. Use pix, cartao ou boleto.");
  }

  const { itens } = carrinhoLogic.obterCarrinho(usuarioId);
  if (itens.length === 0) {
    throw erroHttp(400, "O carrinho está vazio.");
  }

  // Confere o estoque de novo: ele pode ter mudado desde que o item entrou no carrinho.
  for (const item of itens) {
    const linha = produtosRepository.buscarPorId(item.produtoId);
    if (!linha) {
      throw erroHttp(400, `O produto "${item.nome}" não está mais disponível.`);
    }
    new Produto(linha).conferirEstoque(item.quantidade);
  }

  const compra = new Compra({ usuarioId, itens, formaPagamento });

  try {
    compra.id = comprasRepository.registrar(compra);
  } catch (erro) {
    if (comprasRepository.eSemEstoque(erro)) {
      throw erroHttp(400, "Estoque insuficiente para finalizar a compra.");
    }
    throw erro;
  }

  return compra;
}

// Da mais recente para a mais antiga.
export function listarCompras(usuarioId) {
  return comprasRepository.listar(usuarioId).map(montarCompra);
}

// Compra de outro usuário responde 404, como se não existisse.
export function buscarCompra(id, usuarioId) {
  const numero = paraInteiro(id);
  const linha = numero === null ? null : comprasRepository.buscarPorId(numero, usuarioId);

  if (!linha) {
    throw erroHttp(404, "Compra não encontrada.");
  }
  return montarCompra(linha);
}
