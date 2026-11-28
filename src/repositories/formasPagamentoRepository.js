import db from "../database/conexao.js";

export function listar() {
  return db.prepare("SELECT id, nome FROM formas_pagamento ORDER BY rowid").all();
}
