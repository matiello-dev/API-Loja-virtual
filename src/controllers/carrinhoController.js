import * as carrinhoLogic from "../logics/carrinhoLogic.js";
import { responderErro } from "./responderErro.js";

// O id do usuário vem SEMPRE de request.usuario.id (do token), nunca da URL nem do corpo.

export function mostrarCarrinho(request, response) {
  try {
    return response.status(200).json(carrinhoLogic.obterCarrinho(request.usuario.id));
  } catch (error) {
    return responderErro(error, response);
  }
}

export function adicionarItem(request, response) {
  try {
    const carrinho = carrinhoLogic.adicionarItem(request.usuario.id, request.body ?? {});
    return response.status(201).json(carrinho);
  } catch (error) {
    return responderErro(error, response);
  }
}

export function alterarQuantidade(request, response) {
  try {
    const carrinho = carrinhoLogic.alterarQuantidade(
      request.usuario.id,
      request.params.produtoId,
      request.body ?? {},
    );
    return response.status(200).json(carrinho);
  } catch (error) {
    return responderErro(error, response);
  }
}

export function removerItem(request, response) {
  try {
    const carrinho = carrinhoLogic.removerItem(request.usuario.id, request.params.produtoId);
    return response.status(200).json(carrinho);
  } catch (error) {
    return responderErro(error, response);
  }
}

export function esvaziarCarrinho(request, response) {
  try {
    return response.status(200).json(carrinhoLogic.esvaziarCarrinho(request.usuario.id));
  } catch (error) {
    return responderErro(error, response);
  }
}
