import { erroHttp } from "./erro.js";

// Regras para um Usuário existir. A senha chega aqui em texto puro,
// só para ser validada; quem guarda é o hash (logic + repository).
export class Usuario {
  constructor({ nome, email, senha } = {}) {
    if (typeof nome !== "string" || nome.trim() === "") {
      throw erroHttp(400, "Informe o nome.");
    }
    if (typeof email !== "string" || !email.includes("@")) {
      throw erroHttp(400, "Informe um e-mail válido.");
    }
    if (typeof senha !== "string" || senha.length < 6) {
      throw erroHttp(400, "A senha deve ter pelo menos 6 caracteres.");
    }

    this.nome = nome.trim();
    this.email = email.trim().toLowerCase();
    this.senha = senha;
  }
}
