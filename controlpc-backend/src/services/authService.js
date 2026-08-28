const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const usuarioModel = require('../models/usuarioModel');
const cargoModel = require('../models/cargoModel');
const AppError = require('../utils/AppError');

const SALT_ROUNDS = 10;

function gerarToken(usuario) {
  return jwt.sign(
    {
      id: usuario.id,
      nome: usuario.nome,
      cargo: usuario.cargo_nome,
      nivel: usuario.cargo_nivel,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

async function login({ email, senha }) {
  if (!email || !senha) {
    throw new AppError('Informe usuário e senha.', 400);
  }

  const usuario = await usuarioModel.buscarPorEmailComSenha(email);
  if (!usuario || !usuario.ativo) {
    throw new AppError('Usuário ou senha inválidos.', 401);
  }

  const senhaCorreta = await bcrypt.compare(senha, usuario.senha_hash);
  if (!senhaCorreta) {
    throw new AppError('Usuário ou senha inválidos.', 401);
  }

  const token = gerarToken(usuario);

  return {
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      cargo: usuario.cargo_nome,
      nivel: usuario.cargo_nivel,
    },
  };
}

// Autocadastro público: sempre entra como Operador (menor nível).
// Promoções de cargo só acontecem por quem tem permissão (ver usuarioService).
async function registrar({ nome, email, senha }) {
  if (!nome || !email || !senha) {
    throw new AppError('Preencha nome, e-mail e senha.', 400);
  }
  if (senha.length < 6) {
    throw new AppError('A senha precisa ter pelo menos 6 caracteres.', 400);
  }

  const jaExiste = await usuarioModel.emailExiste(email);
  if (jaExiste) {
    throw new AppError('Já existe uma conta com esse e-mail.', 409);
  }

  const cargos = await cargoModel.listar();
  const operador = cargos.find((c) => c.nivel === 1);

  const senha_hash = await bcrypt.hash(senha, SALT_ROUNDS);
  const usuario = await usuarioModel.criar({ nome, email, senha_hash, cargo_id: operador.id });

  return login({ email, senha });
}

module.exports = { login, registrar, gerarToken, SALT_ROUNDS };
