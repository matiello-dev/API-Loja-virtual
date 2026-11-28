import db from "../database/conexao.js";

// rowid mantém a ordem em que as categorias foram cadastradas no banco.sql.
export function listar() {
  return db.prepare("SELECT id, nome FROM categorias ORDER BY rowid").all();
}
