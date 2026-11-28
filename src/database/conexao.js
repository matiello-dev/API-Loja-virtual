
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const pastaDados = path.join(process.cwd(), "data");
const caminhoBanco = path.join(pastaDados, "banco.db");
const caminhoScript = path.join(pastaDados, "banco.sql");

fs.mkdirSync(pastaDados, { recursive: true });

const db = new DatabaseSync(caminhoBanco);
db.exec(fs.readFileSync(caminhoScript, "utf-8"));


export function emTransacao(operacoes) {
  db.exec("BEGIN");
  try {
    const resultado = operacoes();
    db.exec("COMMIT");
    return resultado;
  } catch (erro) {
    db.exec("ROLLBACK");
    throw erro;
  }
}

export default db;
