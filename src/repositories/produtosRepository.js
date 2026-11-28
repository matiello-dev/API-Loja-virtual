import db, { emTransacao } from "../database/conexao.js";

// Lista os produtos, só da categoria quando ela for informada.
export function listar(categoria) {
  if (categoria) {
    return db.prepare("SELECT * FROM produtos WHERE categoria = ? ORDER BY id").all(categoria);
  }
  return db.prepare("SELECT * FROM produtos ORDER BY id").all();
}

// Retorna um produto pelo id ou null quando ele não existe.
export function buscarPorId(id) {
  return db.prepare("SELECT * FROM produtos WHERE id = ?").get(id) ?? null;
}

export function criar({ nome, descricao, preco, categoria, estoque, imagem }) {
  const resultado = db
    .prepare(
      `INSERT INTO produtos (nome, descricao, preco, categoria, estoque, imagem)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(nome, descricao, preco, categoria, estoque, imagem);

  return buscarPorId(Number(resultado.lastInsertRowid));
}

export function atualizar(id, { nome, descricao, preco, categoria, estoque, imagem }) {
  db.prepare(
    `UPDATE produtos
     SET nome = ?, descricao = ?, preco = ?, categoria = ?, estoque = ?, imagem = ?
     WHERE id = ?`,
  ).run(nome, descricao, preco, categoria, estoque, imagem, id);

  return buscarPorId(id);
}

// Remove o produto (e o tira dos carrinhos). As compras antigas não mudam,
// porque guardam a própria cópia do nome e do preço.
export function remover(id) {
  return emTransacao(() => {
    db.prepare("DELETE FROM itens_carrinho WHERE produto_id = ?").run(id);
    return db.prepare("DELETE FROM produtos WHERE id = ?").run(id).changes > 0;
  });
}
