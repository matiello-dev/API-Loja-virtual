import * as categoriasRepository from "../repositories/categoriasRepository.js";

export function listarCategorias() {
  return categoriasRepository.listar();
}
