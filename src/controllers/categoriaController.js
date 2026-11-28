import * as categoriasLogic from "../logics/categoriasLogic.js";
import { responderErro } from "./responderErro.js";

export function listarCategorias(request, response) {
  try {
    return response.status(200).json(categoriasLogic.listarCategorias());
  } catch (error) {
    return responderErro(error, response);
  }
}
