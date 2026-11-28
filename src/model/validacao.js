// Converte para inteiro quando o valor é um número inteiro (ou texto só com
// dígitos, como vem de uma URL). Devolve null quando não for.
export function paraInteiro(valor) {
  if (typeof valor === "string" && /^-?\d+$/.test(valor.trim())) {
    valor = Number(valor);
  }
  return Number.isInteger(valor) ? valor : null;
}
