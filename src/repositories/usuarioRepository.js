import db from "../database/conexao.js";

export function buscarPorEmail(email) {
  return db.prepare("SELECT * FROM usuarios WHERE email = ?").get(email) ?? null;
}

export function buscarPorId(id) {
  return db.prepare("SELECT id, nome, email FROM usuarios WHERE id = ?").get(id) ?? null;
}

export function criar({ nome, email, senha }) {
  const resultado = db
    .prepare("INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)")
    .run(nome, email, senha);

  return { id: Number(resultado.lastInsertRowid), nome, email };
}
