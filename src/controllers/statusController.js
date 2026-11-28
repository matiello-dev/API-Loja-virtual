export function verificarStatus(request, response) {
  return response.status(200).json({ mensagem: "API ON" });
}
