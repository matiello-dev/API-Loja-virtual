// Todo erro vira JSON com a chave "erro" (o app espera "erro", não "mensagem").
// Erros esperados carregam erro.status (400, 401, 404, 409...).
// Qualquer outro é um erro inesperado: 500, sem vazar detalhes internos.
export function responderErro(error, response) {
  if (error.status) {
    return response.status(error.status).json({ erro: error.message });
  }

  console.error(`Erro inesperado: ${error.stack ?? error.message}`);
  return response.status(500).json({ erro: "Erro interno do servidor. Tente novamente." });
}
