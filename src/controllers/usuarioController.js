import * as usuarioLogic from "../logics/usuarioLogic.js";
import { responderErro } from "./responderErro.js";

export async function cadastrar(request, response) {
  try {
    const usuario = await usuarioLogic.cadastrar(request.body ?? {});
    return response.status(201).json(usuario);
  } catch (error) {
    return responderErro(error, response);
  }
}

export async function login(request, response) {
  try {
    const resultado = await usuarioLogic.login(request.body ?? {});
    return response.status(200).json(resultado);
  } catch (error) {
    return responderErro(error, response);
  }
}
