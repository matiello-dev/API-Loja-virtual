import * as formasPagamentoLogic from "../logics/formasPagamentoLogic.js";
import { responderErro } from "./responderErro.js";

export function listarFormasPagamento(request, response) {
  try {
    return response.status(200).json(formasPagamentoLogic.listarFormasPagamento());
  } catch (error) {
    return responderErro(error, response);
  }
}
