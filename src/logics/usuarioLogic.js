import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Usuario } from "../model/usuario.js";
import { erroHttp } from "../model/erro.js";
import * as usuarioRepository from "../repositories/usuarioRepository.js";

export async function cadastrar(body) {
  const usuario = new Usuario(body);

  if (usuarioRepository.buscarPorEmail(usuario.email)) {
    throw erroHttp(409, "Já existe uma conta com esse e-mail.");
  }

  // 10 = custo do hash: quanto maior, mais lento para um atacante testar senhas.
  const senha = await bcrypt.hash(usuario.senha, 10);

  // O repository devolve só id, nome e e-mail: a senha nunca sai daqui.
  return usuarioRepository.criar({ nome: usuario.nome, email: usuario.email, senha });
}

export async function login({ email, senha } = {}) {
  if (typeof email !== "string" || typeof senha !== "string" || !email || !senha) {
    throw erroHttp(400, "Informe e-mail e senha.");
  }

  const usuario = usuarioRepository.buscarPorEmail(email.trim().toLowerCase());
  const senhaConfere = usuario && (await bcrypt.compare(senha, usuario.senha));

  // Mesma mensagem para e-mail e senha errados: não contamos qual dos dois errou.
  if (!senhaConfere) {
    throw erroHttp(401, "E-mail ou senha inválidos.");
  }

  const token = jwt.sign({ id: usuario.id, nome: usuario.nome }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });

  return { token, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email } };
}

// Usado pelo middleware: o token é válido, mas a conta ainda existe?
// (No plano grátis do Render o banco volta ao início e os usuários somem.)
export function usuarioExiste(id) {
  return usuarioRepository.buscarPorId(id) !== null;
}
