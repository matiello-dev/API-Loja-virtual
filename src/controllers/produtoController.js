import * as produtosLogic from "../logics/produtosLogic.js";
import { responderErro } from "./responderErro.js";

export function listarProdutos(request, response) {
  try {
    return response.status(200).json(produtosLogic.listarProdutos(request.query));
  } catch (error) {
    return responderErro(error, response);
  }
}

export function obterProduto(request, response) {
  try {
    return response.status(200).json(produtosLogic.buscarPorId(request.params.id));
  } catch (error) {
    return responderErro(error, response);
  }
}

// ----- Administração (também exigem token) -----

export function criarProduto(request, response) {
  try {
    return response.status(201).json(produtosLogic.criarProduto(request.body ?? {}));
  } catch (error) {
    return responderErro(error, response);
  }
}

export function editarProduto(request, response) {
  try {
    return response
      .status(200)
      .json(produtosLogic.editarProduto(request.params.id, request.body ?? {}));
  } catch (error) {
    return responderErro(error, response);
  }
}

export function removerProduto(request, response) {
  try {
    produtosLogic.removerProduto(request.params.id);
    return response.status(200).json({ mensagem: "Produto removido." });
  } catch (error) {
    return responderErro(error, response);
  }
}
