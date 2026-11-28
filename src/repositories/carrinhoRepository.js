import db from "../database/conexao.js";

export function listarItens(usuarioId) {
  return db
    .prepare(
      `SELECT
         produtos.id AS produtoId,
         produtos.nome,
         produtos.preco,
         produtos.imagem,
         itens_carrinho.quantidade
       FROM itens_carrinho
       JOIN produtos ON produtos.id = itens_carrinho.produto_id
       WHERE itens_carrinho.usuario_id = ?
       ORDER BY produtos.id`,
    )
    .all(usuarioId);
}

export function buscarItem(usuarioId, produtoId) {
  return (
    db
      .prepare(
        "SELECT produto_id AS produtoId, quantidade FROM itens_carrinho WHERE usuario_id = ? AND produto_id = ?",
      )
      .get(usuarioId, produtoId) ?? null
  );
}

// Insere o item ou troca a quantidade se ele já estiver no carrinho.
export function salvarItem(usuarioId, produtoId, quantidade) {
  db.prepare(
    `INSERT INTO itens_carrinho (usuario_id, produto_id, quantidade) VALUES (?, ?, ?)
     ON CONFLICT (usuario_id, produto_id) DO UPDATE SET quantidade = excluded.quantidade`,
  ).run(usuarioId, produtoId, quantidade);
}

export function removerItem(usuarioId, produtoId) {
  db.prepare("DELETE FROM itens_carrinho WHERE usuario_id = ? AND produto_id = ?").run(
    usuarioId,
    produtoId,
  );
}

export function esvaziar(usuarioId) {
  db.prepare("DELETE FROM itens_carrinho WHERE usuario_id = ?").run(usuarioId);
}
