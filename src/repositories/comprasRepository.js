import db, { emTransacao } from "../database/conexao.js";

const COLUNAS_COMPRA = `
  id,
  usuario_id AS usuarioId,
  quantidade_total AS quantidadeTotal,
  total,
  forma_pagamento AS formaPagamento,
  status,
  criada_em AS criadaEm
`;

// Compras do usuário, da mais recente para a mais antiga.
export function listar(usuarioId) {
  return db
    .prepare(`SELECT ${COLUNAS_COMPRA} FROM compras WHERE usuario_id = ? ORDER BY criada_em DESC, id DESC`)
    .all(usuarioId);
}

// Uma compra do usuário pelo id, ou null (inclusive se for de outro usuário).
export function buscarPorId(id, usuarioId) {
  return (
    db
      .prepare(`SELECT ${COLUNAS_COMPRA} FROM compras WHERE id = ? AND usuario_id = ?`)
      .get(id, usuarioId) ?? null
  );
}

export function listarItens(compraId) {
  return db
    .prepare(
      `SELECT produto_id AS produtoId, nome, preco, imagem, quantidade
       FROM itens_compra
       WHERE compra_id = ?
       ORDER BY produto_id`,
    )
    .all(compraId);
}

// Grava a compra, baixa o estoque e esvazia o carrinho numa transação só.
// Devolve o id da compra, ou null se o estoque não deu (nada é salvo).
export function registrar(compra) {
  return emTransacao(() => {
    const baixarEstoque = db.prepare(
      "UPDATE produtos SET estoque = estoque - ? WHERE id = ? AND estoque >= ?",
    );

    for (const item of compra.itens) {
      if (baixarEstoque.run(item.quantidade, item.produtoId, item.quantidade).changes === 0) {
        throw new SemEstoque();
      }
    }

    const resultado = db
      .prepare(
        `INSERT INTO compras (usuario_id, quantidade_total, total, forma_pagamento, status, criada_em)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        compra.usuarioId,
        compra.quantidadeTotal,
        compra.total,
        compra.formaPagamento,
        compra.status,
        compra.criadaEm,
      );
    const compraId = Number(resultado.lastInsertRowid);

    const inserirItem = db.prepare(
      `INSERT INTO itens_compra (compra_id, produto_id, nome, preco, imagem, quantidade)
       VALUES (?, ?, ?, ?, ?, ?)`,
    );
    for (const item of compra.itens) {
      inserirItem.run(compraId, item.produtoId, item.nome, item.preco, item.imagem, item.quantidade);
    }

    db.prepare("DELETE FROM itens_carrinho WHERE usuario_id = ?").run(compra.usuarioId);
    return compraId;
  });
}

class SemEstoque extends Error {}

export function eSemEstoque(erro) {
  return erro instanceof SemEstoque;
}
