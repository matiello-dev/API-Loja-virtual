import * as formasPagamentoRepository from "../repositories/formasPagamentoRepository.js";

export function listarFormasPagamento() {
  return formasPagamentoRepository.listar();
}
