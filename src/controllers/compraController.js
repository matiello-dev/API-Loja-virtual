import * as comprasLogic from "../logics/comprasLogic.js";
import { responderErro } from "./responderErro.js";

export function finalizarCompra(request, response) {
  try {
    const { formaPagamento } = request.body ?? {};
    const compra = comprasLogic.finalizarCompra(request.usuario.id, formaPagamento);
    return response.status(201).json(compra);
  } catch (error) {
    return responderErro(error, response);
  }
}

export function listarCompras(request, response) {
  try {
    return response.status(200).json(comprasLogic.listarCompras(request.usuario.id));
  } catch (error) {
    return responderErro(error, response);
  }
}

export function obterCompra(request, response) {
  try {
    return response
      .status(200)
      .json(comprasLogic.buscarCompra(request.params.id, request.usuario.id));
  } catch (error) {
    return responderErro(error, response);
  }
}
