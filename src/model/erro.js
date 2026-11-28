// Cria um Error com o status HTTP que o controller vai devolver.
// Uso: throw erroHttp(404, "Produto não encontrado.");
export function erroHttp(status, mensagem) {
  const erro = new Error(mensagem);
  erro.status = status;
  return erro;
}
